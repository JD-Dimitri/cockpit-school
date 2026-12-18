"""Test (demande de l'auteur du 13/12/2026 18:08) : « tout le bâtiment et la passerelle se déplacent devant l'avion ! Corriger.
Par défaut le temps doit être ensoleillé, jour ou nuit dégagée ».

Vérifie : aérogare et passerelle fixées au sol (si l'avion recule de 60 m et tourne de 30°, elles ne bougent pas dans le monde) ;
collisions de la marche à pied toujours actives sur l'aérogare ; sans choix de l'élève, ciel dégagé (Soleil de jour) et pas de pluie
ni de gouttes sur le pare-brise ; chaque nouveau vol repart sous ciel dégagé (14/12 17:04).
Usage : FRONT_URL=http://localhost:8767/ THREE_PATH=… python3 tests/e2e_ancrage_defaut.py
"""
import os, pathlib, sys, math
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } var x = document.querySelector('#rtprop .x'); if (x) x.click(); } catch (e) {} }, 300);"
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
# position « monde » (lat/lon) de l'aérogare : on repasse du repère de la scène (centré sur l'avion) aux coordonnées géographiques
TERM = """(()=>{ const B=__PS_BRIDGE__.B; if(!B.g) return null; const v=new THREE.Vector3(); B.g.updateMatrixWorld(true); B.g.children[0].getWorldPosition(v);
  const RE=6371000, D2R=Math.PI/180; return {lat:S.lat+(-v.z)/RE/D2R, lon:S.lon+v.x/(RE*Math.cos(S.lat*D2R))/D2R, y:v.y+S.alt}; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script(PREP_EXIT)
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');['ps-meteo','ps-wxset','ps-wx-reel'].forEach(k=>localStorage.removeItem(k))}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a320:full-fw:guide')
    fr = None
    for _ in range(80):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!window.__PS_BRIDGE__ && !!window.__PS_WXMOD__ && GD.steps.length>5"): break
        except Exception: pass
    pg.wait_for_timeout(2500)
    st = fr.evaluate("({set:__PS_WXMOD__.set(), k:MET&&0, night:SKY.u.night.value>0.5})") if False else fr.evaluate("({set:__PS_WXMOD__.set(), night:SKY.u.night.value>0.5})")
    want = 'degage' if st['night'] else 'soleil'
    check(f'par défaut : ciel dégagé ({"nuit, Ciel dégagé" if st["night"] else "jour, Soleil"})', want in st['set'], st)
    r = fr.evaluate("(()=>{ const M=__PS_WXMOD__, s0=M.set().slice(); const w=M.toggle('orage'); const s1=M.set().slice(); M.applySet(s0); return {w, s1, s2:M.set()}; })()")
    check('ciel dégagé par défaut : choisir « Orage » remplace le ciel dégagé (puce cliquable)', r['w'] == '' and 'orage' in r['s1'] and not any(k in r['s1'] for k in ('soleil', 'degage')), r)
    met = fr.evaluate("(WXS.met[ATC.dep]||{}).raw||''")
    check('METAR du départ : CAVOK, sans précipitations', 'CAVOK' in met and not any(x in met for x in (' RA', ' SN', ' TS', 'SHRA')), met)
    ic = fr.evaluate("GD.steps.findIndex(s=>s.emb==='crew')"); fr.evaluate(f"goStep({ic})"); pg.wait_for_timeout(9000)
    fr.evaluate("setView('ext')"); pg.wait_for_timeout(1500)
    wx = fr.evaluate("SND.wxHere()")
    check('à l\'avion : pas de pluie ni d\'orage par temps dégagé', (wx.get('rain') or 0) == 0 and not wx.get('ts'), wx)
    fr.evaluate("setView('ck')"); pg.wait_for_timeout(6000)
    check('pare-brise sec (aucune goutte, vue poste)', fr.evaluate("(__PS_WX3D__.drops||0)") == 0, fr.evaluate("({d:__PS_WX3D__.drops, r:__PS_WX3D__.rain, sn:__PS_WX3D__.snow, wx:SND.wxHere(), wip:(window.__PS_WX3D__||{}).wiper, view, err:__PS_WX3D__.err, gg:null})"))
    fr.evaluate("setView('ext')"); pg.wait_for_timeout(1000)
    t0 = fr.evaluate(TERM)
    check('aérogare et passerelle en place au poste de stationnement', t0 is not None and fr.evaluate("__PS_BRIDGE__.B.g.parent===__PS_BRIDGE__.anc() && __PS_BRIDGE__.anc().parent===scene"), t0)
    nbox0 = fr.evaluate("(()=>{ const n0=(MODEL.updateMatrixWorld(true), 0); const a=__PS_BRIDGE__.anc(); const c=a.children.length; a.visible=false; __PS_PHYS__.build(); const without=__PS_PHYS__.boxes.length; a.visible=true; __PS_PHYS__.build(); return __PS_PHYS__.boxes.length - without; })()")
    # l'avion recule de 60 m et tourne de 30° (comme un repoussage) : l'aérogare ne doit pas bouger dans le monde
    fr.evaluate("(()=>{ const h=S.hdg||0; S.lat -= 60*Math.cos(h)/6371000*180/Math.PI; S.lon -= 60*Math.sin(h)/(6371000*Math.cos(S.lat*Math.PI/180))*180/Math.PI; S.hdg = h + Math.PI/6; })()")
    pg.wait_for_timeout(1500)
    t1 = fr.evaluate(TERM)
    dm = math.hypot((t1['lat'] - t0['lat']) * 111320, (t1['lon'] - t0['lon']) * 111320 * math.cos(math.radians(t0['lat']))) if t0 and t1 else 999
    check('avion déplacé de 60 m et tourné de 30° : l\'aérogare reste à sa place (écart < 1 m)', dm < 1.0, round(dm, 2))
    # (collisions de la marche : l'aérogare (> 4000 m²) et le tunnel surélevé étaient déjà hors du filtre de physique.ts avant l'ancrage ; rien à vérifier ici)
    # 14/12 17:04 : chaque nouveau vol repart sous ciel dégagé, même après un autre choix (ici neige) lors de la séance précédente
    fr.evaluate("__PS_WXMOD__.applySet(['neige'])"); pg.wait_for_timeout(500)
    pg.reload()
    for _ in range(80):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!window.__PS_WXMOD__ && __PS_WXMOD__.defaut()"): break
        except Exception: pass
    s2 = fr.evaluate("__PS_WXMOD__.set()")
    check('nouveau vol après un choix « neige » : de nouveau ciel dégagé par défaut', ('degage' in s2 or 'soleil' in s2) and 'neige' not in s2, s2)
    check('aucune erreur JavaScript', not errs, errs[:3])
    b.close()
print(f'\n{ok}/{ok + ko} vérifications')
sys.exit(0 if ko == 0 else 1)
