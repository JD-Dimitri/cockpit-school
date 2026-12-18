"""Test des aéroports réels (OpenStreetMap) : conversion, rendu, collisions, poste au contact, passerelle, mention de la source.

ATTENTION : les bâtiments de ce test sont FICTIFS (aérogare en U, tour, hangar), au format de réponse d'Overpass. Ils servent à
vérifier la chaîne de traitement sans réseau ; ils ne sont jamais livrés dans le simulateur.
Usage : FRONT_URL=http://localhost:8766/ THREE_PATH=… python3 tests/e2e_aeroport_reel.py
"""
import json, math, os, pathlib, re, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]
THREE = os.environ.get('THREE_PATH', str(ROOT / 'frontend/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = ROOT / 'tests/out'; OUT.mkdir(exist_ok=True)
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } var x = document.querySelector('#rtprop .x'); if (x) x.click(); } catch (e) {} }, 300);"
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
K = math.pi / 180 * 6371000
def ll(la, lo, e, n): return {'lat': la + n / K, 'lon': lo + e / (K * math.cos(math.radians(la)))}
def poly(la, lo, h, uw):
    """points (u devant, w à droite) autour d'un poste → géométrie fermée"""
    a = math.radians(h); g = [ll(la, lo, math.sin(a) * u + math.cos(a) * w, math.cos(a) * u - math.sin(a) * w) for u, w in uw]
    return g + g[:1]
leg = (ROOT / 'legacy/plane-trajectories.html').read_text(encoding='utf-8'); i = leg.index('window.__GN=') + 12
GN = json.JSONDecoder().raw_decode(leg[i:])[0]
# postes reliés au réseau de roulage principal (les autres sont écartés par le moteur : aucun itinéraire possible)
adj = {}
for a in GN['KJFK']['a']: adj.setdefault(a[0], []).append(a[1]); adj.setdefault(a[1], []).append(a[0])
used, seen = set(), set()
for s0 in adj:
    if s0 in seen: continue
    comp, todo = {s0}, [s0]
    while todo:
        for w in adj[todo.pop()]:
            if w not in comp: comp.add(w); todo.append(w)
    seen |= comp; used = max(used, comp, key=len)
P = next(p for p in GN['KJFK']['p'] if p[3] >= 32 and p[1] in used and math.dist(GN['KJFK']['n'][p[1]][:2], (40.6413, -73.7781)) < 0.02)
la, lo = GN['KJFK']['n'][P[1]][:2]; h = P[2]
U = [(-40, -90), (-40, -60), (31, -60), (31, 60), (-40, 60), (-40, 90), (60, 90), (60, -90)]
W = lambda i, g, **t: {'type': 'way', 'id': i, 'geometry': g, 'tags': t}
jfk = [W(1, poly(la, lo, h, U), building='terminal', aeroway='terminal', **{'building:levels': '5'}),
       W(2, poly(la, lo, h, [(90, 0), (90, 10), (100, 10), (100, 0)]), building='yes', aeroway='control_tower', height='98 m'),
       W(3, poly(la, lo, h, [(200, 0), (200, 80), (260, 80), (260, 0)]), building='hangar'),
       W(4, poly(la, lo, h, [(31, -40), (10, -35)])[:2], aeroway='jet_bridge')]
fla, flo = -20.8925, 55.5195
ree = [W(5, poly(fla, flo, 200, [(50, -80), (50, 80), (80, 80), (80, -80)]), building='yes', aeroway='terminal', height='12'),
       W(6, poly(fla, flo, 200, [(-60, 0), (40, 0)])[:2], aeroway='parking_position', ref='T1')]
tmp = pathlib.Path(tempfile.mkdtemp())
for k, e in (('KJFK', jfk), ('FMEE', ree)): (tmp / f'{k}.json').write_text(json.dumps({'osm3s': {'timestamp_osm_base': '2000-01-01T00:00:00Z'}, 'elements': e}))
r = subprocess.run([sys.executable, str(ROOT / 'tools/osm/convert_osm.py'), '--overpass-seul', '--out', str(tmp / 'a.json')], env={**os.environ, 'OSM_DIR': str(tmp)}, capture_output=True, text=True)
D = json.loads((tmp / 'a.json').read_text()) if r.returncode == 0 else {}
check('conversion : 2 aéroports, les autres absents', set(D) == {'KJFK', 'FMEE'}, r.stderr[-300:] or list(D))
B = D['KJFK']['b']; check('hauteurs : 5 niveaux = 16 m [ESTIMÉ], tour 98 m, hangar par défaut', [b[:4] for b in B] == [[1, 160, 0, 1], [3, 980, 0, 0], [2, 140, 0, 1]], [b[:4] for b in B])
check('poste tracé en ligne : nez vers l\'aérogare', len(D['FMEE']['s']) == 1 and abs(D['FMEE']['s'][0][3] - 200) <= 1, D['FMEE']['s'])
def run(p, data, label):
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 1280, 'height': 800})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script(PREP_EXIT + "window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}" + (f'window.__PT_OSM__={json.dumps(data)};' if data is not None else ''))
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(URL + '#/simulateur/go:a320:full-fw:guide'); fr = None
    for _ in range(120):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!window.__PS_BRIDGE__ && !!window.__PS_COLL__ && GD.steps.length>5"): break
        except Exception: pass
    pg.wait_for_timeout(3000); return b, pg, fr, errs
with sync_playwright() as p:
    b, pg, fr, errs = run(p, {}, 'sans')
    n0 = fr.evaluate("OBS.filter(o=>gcKm(o.lat,o.lon,40.6413,-73.7781)<3.5).length"); check('sans données : décor générique conservé, aucune mention', n0 > 3 and fr.evaluate("document.getElementById('ps-osm-c').hidden"), n0)
    check('sans données : aucune erreur', not errs, errs[:3]); b.close()
    b, pg, fr, errs = run(p, D, 'avec')
    check('décor générique retiré autour de l\'aéroport réel', fr.evaluate("OBS.filter(o=>gcKm(o.lat,o.lon,40.6413,-73.7781)<3.5).length") == 0)
    check('décor générique conservé ailleurs (Roissy)', fr.evaluate("OBS.filter(o=>gcKm(o.lat,o.lon,49.0097,2.5479)<4).length") > 3)
    v = fr.evaluate("({k:Object.keys(__PS_OSMR__.view.g), t:__PS_OSMR__.view.tri, e:__PS_OSMR__.view.err})"); check('bâtiments construits', 'KJFK' in v['k'] and v['t'] > 20 and not v['e'], v)
    d = fr.evaluate(f"({{d:gcKm(S.lat,S.lon,{la},{lo})*1000, g:GD.stands.KJFK&&GD.stands.KJFK.gate}})"); check('avion garé au poste au contact', d['d'] < 3, d)
    a = math.radians(h)
    def at(u, w, alt, R=0.35): return fr.evaluate(f"(()=>{{const h=__PS_HULL__.obsHit({math.sin(a)*u+math.cos(a)*w},{-(math.cos(a)*u-math.sin(a)*w)},{R},{alt}); return h&&{{pen:h.pen,n:h.n,t:h.b.t}}}})()")
    check('piéton : libre dans le creux du U', at(0, 40, 'null') is None, at(0, 40, 'null'))
    q = at(32, 0, 'null'); check('piéton : bloqué par la façade, repoussé vers l\'avion', q and q['n'][0] * math.sin(a) - q['n'][1] * math.cos(a) < -0.99, q)
    check('caméra : bloquée dans l\'aérogare, libre au-dessus du toit', at(45, 0, 'S.alt+5') is not None and at(45, 0, 'S.alt+20') is None)
    check('passerelle fixe : on passe dessous, pas au travers', at(20, -37.4, 'null') is None and (at(20, -37.4, 'S.alt+5') or {}).get('t') == 4, at(20, -37.4, 'S.alt+5'))
    check('avion au poste : pas en collision', at(0, 0, 'S.alt', 17.9) is None, at(0, 0, 'S.alt', 17.9)); check('avion contre l\'aérogare : collision', at(25, 0, 'S.alt', 17.9) is not None)
    ic = fr.evaluate("GD.steps.findIndex(s=>s.emb==='crew')"); fr.evaluate(f"goStep({ic})"); pg.wait_for_timeout(9000); fr.evaluate("setView('ext')"); pg.wait_for_timeout(2500)
    w = fr.evaluate("(()=>{const B=__PS_BRIDGE__.B; if(!B.g||!B.wall) return null; const v=__PS_BRIDGE__.anc().localToWorld(new THREE.Vector3(B.wall[0],0,B.wall[1])); const o=__PS_OSMR__.AP.KJFK,c=__PS_OSMR__.xy(o,S.lat,S.lon); return Math.min(...o.B.filter(b=>b.t===1).map(b=>__PS_OSMR__.dist(b,c[0]+v.x,c[1]-v.z).d));})()")
    check('passerelle d\'embarquement : part de la façade réelle', w is not None and w < 0.3, w)
    m = fr.evaluate("(()=>{const e=document.getElementById('ps-osm-c'); return {h:e.hidden,t:e.textContent}})()"); check('mention © OpenStreetMap visible', not m['h'] and 'ODbL' in m['t'], m)
    r = fr.evaluate("(()=>{const s=MISSIONS['full-777-af-ret'].start(); return {lat:s.lat,lon:s.lon,h:s.hdg}})()"); e = poly(fla, flo, 200, [(6, 0)])[0]
    check('La Réunion : départ au poste au contact', math.dist((r['lat'], r['lon']), (e['lat'], e['lon'])) < 3e-5 and abs(r['h'] - 200) <= 1, (r, e))
    pg.screenshot(path=str(OUT / 'aeroport_reel_fictif.png')); check('aucune erreur', not errs, errs[:3]); b.close()
# ---------- vraies données livrées : départs libres et trajets de roulage sans bâtiment ----------
R = json.loads((ROOT / 'frontend/assets/osm/aeroports.json').read_text(encoding='utf-8'))
check('données livrées : les 7 aéroports', set(R) == {'LFPG', 'KJFK', 'KJRB', 'FMEE', 'LFPO', 'LFPN', 'LFRJ'}, list(R))
with sync_playwright() as p:
    b, pg, fr, errs = run(p, None, 'réel')
    r = fr.evaluate("""(()=>{const O=__PS_OSMR__,bad=[],taxi=[],s0=[S.lat,S.lon],k0=ACK,hit=(k,e)=>O.hit(0,0,__PS_HULL__.RAD[k]||8,e); let n=0;
      for(const id in MISSIONS){const m=MISSIONS[id]; if(!m.start) continue; const ks=m.ac?[m.ac]:m.acs||(/777/.test(id)?['b777']:/350/.test(id)?['a350']:/172/.test(id)?['c172']:m.fw?['a320','b777','a350']:['h125','s76']);
        for(const k of ks){ if(!AC[k]) continue; ACK=k;A=AC[k];GD.stands={}; let s; try{ s=m.start(); }catch(e){ continue; } if(!s) continue; const o=O.at(s.lat,s.lon); if(!o) continue; n++; S.lat=s.lat;S.lon=s.lon; if(hit(k,APTS[o.k].elev)) bad.push(id+' '+k); }}
      for(const [k,c,rw] of [['a320','KJFK','31L'],['b777','KJFK','31L'],['a320','LFPG','08L'],['b777','LFPG','26R'],['a350','LFPG','26R']]){ ACK=k;A=AC[k];GD.stands={}; const rt=gnRoute(c,standOf(c).node,holdFor(c,rw),false); let h=0; if(!rt){ taxi.push(c+' sans route'); continue; }
        for(let i=0;i<rt.path.length-1;i++){const a=GN[c].n[rt.path[i]],b=GN[c].n[rt.path[i+1]],q=Math.ceil(gcKm(a[0],a[1],b[0],b[1])*100); for(let j=0;j<=q;j++){S.lat=a[0]+(b[0]-a[0])*j/q;S.lon=a[1]+(b[1]-a[1])*j/q; if(hit(k,APTS[c].elev)) h++;}} if(h) taxi.push(c+' '+k+' '+h); }
      ACK=k0;A=AC[k0];S.lat=s0[0];S.lon=s0[1]; return {n,bad,taxi,e:O.view.err};})()""")
    check(f"départs des missions : aucun dans un bâtiment ({r['n']} cas)", r['n'] > 15 and not r['bad'], r['bad']); check('roulage automatique : aucun trajet à travers un bâtiment', not r['taxi'], r['taxi']); check('vraies données : aucune erreur', not errs and not r['e'], (errs[:3], r['e'])); b.close()
print(f'{ok} réussis, {ko} échoués'); sys.exit(1 if ko else 0)
