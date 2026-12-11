"""Test : météo à l'échelle du pays de départ et d'arrivée (demande du 06/12/2026 15:35).

« LA MÉTÉO DOIT ÊTRE SUR UNE GRANDE PARTIE DE LA CARTE DE FRANCE, OU DU PAYS DUQUEL DÉCOLLE OU ATTERRIT L'AVION. »
Vérifie : zone « pays » (France : contour ; autres : disque), cellules radar réparties sur le pays, dessin sur la carte de
position en vol et sur la TEMSI, emplacement « à l'arrivée » limité au pays d'arrivée, imprévus restés locaux, météo réelle sans zone.
Usage : FRONT_URL=http://localhost:8767/ THREE_PATH=… python3 tests/e2e_meteo_pays.py
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
THREE = os.environ.get('THREE_PATH', str(ROOT.parent / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)

# villes de France (dans la zone) et hors de France (hors zone) [coordonnées de référence]
FR_IN = {'Lyon': (45.76, 4.84), 'Bordeaux': (44.84, -0.58), 'Strasbourg': (48.58, 7.75), 'Brest': (48.39, -4.49), 'Lille': (50.63, 3.06), 'Marseille': (43.30, 5.37), 'Toulouse': (43.60, 1.44)}
FR_OUT = {'Londres': (51.51, -0.13), 'Madrid': (40.42, -3.70), 'Turin': (45.07, 7.69), 'Francfort': (50.11, 8.68)}
VOLS = (('a350', 'a350-ory-run', 'LFPO', 'FMEE', ['France', 'La Réunion']), ('a320', 'jfk-cdg', 'KJFK', 'LFPG', ['États-Unis (région)', 'France']))
SETUP = """(ks)=>{ const M=__PS_WXMOD__; M.set().forEach(k=>{ if(k!=='jour'&&k!=='nuit') M.toggle(k); }); ks.forEach(k=>M.toggle(k)); M.setLoc(null); return M.set(); }"""
PAYS = """()=>__PS_WXMOD__.regions().filter(r=>r.pays).map(r=>({n:r.pays,k:r.k,ks:r.ks,r:r.r,poly:!!r.poly}))"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi, dep, dest, pays in VOLS:
        c = b.new_context(viewport={'width': 1280, 'height': 800})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script(PREP_EXIT)
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.removeItem('ps-meteo');localStorage.removeItem('ps-wxset')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:free')
        fr = None
        for _ in range(80):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!window.__PS_WXMOD__ && !!window.__PS_PAYS__ && !!MI && !!ATC.dep"): break
            except Exception: pass
        pg.wait_for_timeout(1500)
        print(f'— {ac} {mi} ({dep} → {dest})', flush=True)
        check('vol chargé', fr.evaluate("[ATC.dep, MI.dest]") == [dep, dest], fr.evaluate("[ATC.dep, MI.dest]"))
        fr.evaluate(SETUP, ['orage', 'pluie']); pg.wait_for_timeout(500)
        P = fr.evaluate(PAYS)
        check(f'orage + pluie : une zone par pays ({", ".join(pays)})', sorted(x['n'] for x in P) == sorted(pays), P)
        check('zone pays : phénomène principal = orage, liste = orage et pluie', all(x['k'] == 'orage' and x['ks'] == ['orage', 'pluie'] for x in P), P)
        check('France : contour du pays (pas un petit disque)', any(x['n'] == 'France' and x['poly'] for x in P), P)
        hit = fr.evaluate("(pts)=>{ const r=__PS_WXMOD__.regions().find(x=>x.pays==='France'); const o={}; for (const k in pts) o[k]=__PS_PAYS__.hit(r, pts[k][0], pts[k][1]); return o; }", {**FR_IN, **FR_OUT})
        check('France : Lyon, Bordeaux, Strasbourg, Brest, Lille, Marseille, Toulouse dans la zone', all(hit[k] for k in FR_IN), hit)
        check('France : Londres, Madrid, Turin, Francfort hors de la zone', not any(hit[k] for k in FR_OUT), hit)
        cl = fr.evaluate("""()=>{ const r=__PS_WXMOD__.regions().find(x=>x.pays==='France'); const C=WXR.cells.filter(c=>c.ps && __PS_PAYS__.hit(r,c.lat,c.lon));
          let s=0; for (const a of C) for (const b of C) s=Math.max(s, gcKm(a.lat,a.lon,b.lat,b.lon)); return {n:C.length, conv:C.filter(c=>!c.strat).length, strat:C.filter(c=>c.strat).length, span:Math.round(s)}; }""")
        check('radar : orages et pluie répartis sur la France (≥ 10 cellules)', cl['n'] >= 10 and cl['conv'] >= 6 and cl['strat'] >= 5, cl)
        check('radar : cellules étalées sur plus de 600 km', cl['span'] > 600, cl)
        lr = fr.evaluate("""()=>{ const r=__PS_WXMOD__.regions().find(x=>x.pays && x.pays!=='France'); if(!r) return null; const C=WXR.cells.filter(c=>c.ps && __PS_PAYS__.hit(r,c.lat,c.lon)); return {n:C.length, r:r.r}; }""")
        check(f'radar : cellules aussi sur {pays[0] if pays[0] != "France" else pays[1]}', lr and lr['n'] >= 4, lr)
        # carte de position en vol : crochet du moteur appelé avec un contexte 2D enregistreur
        mp = fr.evaluate("""()=>{ const T=[]; let paths=0, pts=0; const g={save(){},restore(){},beginPath(){paths++},closePath(){},moveTo(){pts++},lineTo(){pts++},arc(){pts++},fill(){},stroke(){},setLineDash(){},fillText(t){T.push(t)},strokeText(){},
          set globalAlpha(v){}, set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set font(v){}, set textAlign(v){}};
          const r=__PS_WXMOD__.regions().find(x=>x.pays==='France'), kpp=3, P=(la,lo)=>[640+(lo-r.lon)*111*Math.cos(r.lat*Math.PI/180)/kpp, 400-(la-r.lat)*111/kpp];
          __PS_MAPWX__(g,P,kpp,1280,800); return {paths, pts, T}; }""")
        check('carte en vol : contour de la France tracé (≥ 20 points) avec l\'étiquette « Météo France »', mp['pts'] >= 20 and any(t.startswith('Météo France : Orages (CB), Pluie') for t in mp['T']), mp)
        fr.evaluate("DOCS.open('temsi')"); pg.wait_for_timeout(700)
        t = fr.evaluate("(()=>{ const v=document.querySelector('#docv'); return {n:v.querySelectorAll('.ps-pays').length, t:[...v.querySelectorAll('text')].map(x=>x.textContent).join(' | ')}; })()")
        check('TEMSI : zone pays dessinée et légendée', t['n'] >= 1 and 'Météo France' in t['t'], {'n': t['n'], 't': t['t'][:200]})
        fr.evaluate("DOCS.close()")
        # emplacement « à l'arrivée » : seulement le pays d'arrivée ; METAR du départ inchangé
        Z = fr.evaluate("(()=>{ const Z=APTS[MI.dest]; __PS_WXMOD__.setLoc({k:'dest', lat:Z.lat, lon:Z.lon}); return 1; })()"); pg.wait_for_timeout(500)
        P2 = fr.evaluate(PAYS)
        arr = pays[1]
        check(f'emplacement « à l\'arrivée » : seulement la zone {arr}', [x['n'] for x in P2] == [arr], P2)
        mt = fr.evaluate("({dep:(WXS.met[ATC.dep]||{}).raw||'', dest:(WXS.met[MI.dest]||{}).raw||''})")
        check('METAR : orage à l\'arrivée, départ inchangé', 'TS' in mt['dest'] and 'TS' not in mt['dep'], mt)
        fr.evaluate("__PS_WXMOD__.setLoc(null)")
        # imprévu : reste local (pas de zone pays ajoutée)
        fr.evaluate("__PS_WXMOD__.imprevu('ts-dest')"); pg.wait_for_timeout(400)
        ex = fr.evaluate("(()=>{ const E=__PS_WXMOD__.extras(); const R=__PS_WXMOD__.regions().filter(r=>r.ex); return {n:E.length, r:E.map(e=>e.r), pays:R.filter(r=>r.pays).length}; })()")
        check('imprévu « orage à destination » : zone locale (< 200 km), sans zone pays', ex['n'] == 1 and ex['r'][0] < 200 and ex['pays'] == 0, ex)
        fr.evaluate("__PS_WXMOD__.clearImprevus()")
        # météo réelle : aucune zone
        fr.evaluate(SETUP, []); pg.wait_for_timeout(300)
        check('météo réelle : aucune zone pays', fr.evaluate(PAYS) == [], fr.evaluate(PAYS))
        check('aucune erreur JavaScript', not errs, errs[:3])
        c.close()
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
sys.exit(0 if ko == 0 else 1)
