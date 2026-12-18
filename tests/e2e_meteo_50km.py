"""Test : « toute situation météo doit couvrir au minimum un rayon de 50 km dont l'avion est le centre » et visualisation cohérente
(demande de l'auteur du 13/12/2026 11:08, capture : neige par −2 °C avec grosses gouttes sur le pare-brise, ciel bleu, cumulonimbus).

Vérifie : rayon minimal 50 km de toutes les zones ; zone de 50 km centrée sur l'avion au moment du choix, puis fixe au sol (17:32) ; absente si l'avion est hors de
la météo choisie ; sans orage choisi, aucune cellule orageuse du moteur à moins de 50 km (rendues avec la météo réelle) ; à l'avion :
neige sans pluie ni orage ; ciel couvert et nuages gris ; flocons posés (pas de gouttes) sur le pare-brise ; aucun flocon à moins de 9 m.
Usage : FRONT_URL=http://localhost:8767/ THREE_PATH=… python3 tests/e2e_meteo_50km.py
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
SET = "(ks)=>{ const M=__PS_WXMOD__; M.set().forEach(k=>{ if(k!=='jour'&&k!=='nuit') M.toggle(k); }); ks.forEach(k=>M.toggle(k)); return M.set(); }"
FOL = "(()=>{ const f=__PS_WXMOD__.regions().find(r=>r.follow); return f?{r:f.r, d:gcKm(f.lat,f.lon,S.lat,S.lon), k:f.k}:null; })()"
NAT = "WXR.cells.filter(c=>!c.ps&&!c.strat&&gcKm(c.lat,c.lon,S.lat,S.lon)<50+c.r).length"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 390, 'height': 844})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script(PREP_EXIT)
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.removeItem('ps-wxset')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:b777:full-777-af:guide')
    fr = None
    for _ in range(80):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!window.__PS_WXMOD__ && !!window.__PS_PAYS__ && !!MI && GD.steps.length>5"): break
        except Exception: pass
    i = fr.evaluate("GD.steps.findIndex(s=>/Démarrage du moteur 1/.test(s.t))"); fr.evaluate(f"goStep({i})"); pg.wait_for_timeout(1500)
    n0 = fr.evaluate("WXR.cells.filter(c=>!c.ps&&!c.strat).length + __PS_PAYS__.stash().length")   # ciel dégagé par défaut (14/12) : certaines cellules sont déjà mises de côté
    fr.evaluate(SET, ['neige']); pg.wait_for_timeout(2500)
    R = fr.evaluate("__PS_WXMOD__.regions().map(r=>({k:r.k,r:r.r,at:r.at}))")
    check('toutes les zones (hors sillage) ont au moins 50 km de rayon', all(r['r'] >= 50 for r in R if r['k'] != 'sillage'), R)
    f = fr.evaluate(FOL)
    check('zone de 50 km centrée sur l\'avion (neige)', f and f['r'] == 50 and f['d'] < 1 and f['k'] == 'neige', f)
    fr.evaluate("S.lat += 0.225"); pg.wait_for_timeout(2600)   # ≈ 25 km vers le nord
    f = fr.evaluate(FOL)
    check('l\'avion se déplace de 25 km : la zone reste fixe au sol, l\'avion quitte son centre (précision du 13/12 17:32)', f and 24 < f['d'] < 26, f)
    fr.evaluate("__PS_WXMOD__.toggle('neige'); __PS_WXMOD__.toggle('neige')"); pg.wait_for_timeout(1500)
    f = fr.evaluate(FOL)
    check('nouveau choix de météo : nouvelle zone centrée sur la position actuelle de l\'avion', f and f['d'] < 1, f)
    fr.evaluate("S.lat -= 0.225"); fr.evaluate("__PS_WXMOD__.toggle('neige'); __PS_WXMOD__.toggle('neige')"); pg.wait_for_timeout(2600)
    check('sans orage choisi : aucune cellule orageuse du moteur à moins de 50 km', fr.evaluate(NAT) == 0, fr.evaluate(NAT))
    wx = fr.evaluate("SND.wxHere()")
    check('à l\'avion : neige, sans pluie ni orage (−2 °C)', wx['snow'] > 0.05 and wx['rain'] == 0 and not wx['ts'], wx)
    fr.evaluate("setView('ck')"); pg.wait_for_timeout(4000)
    sk = fr.evaluate("({fogFar:scene.fog.far, wet:__PS_CIEL3D__.wet, dens:null, snow:__PS_WX3D__.snow, drops:__PS_WX3D__.drops})")
    check('ciel couvert gris et visibilité réduite sous la neige (≤ 8,5 km)', sk['fogFar'] <= 8500 and sk['wet'] < 1, sk)
    check('pare-brise : flocons posés (pas de gouttes d\'eau)', sk['snow'] > 0 and sk['drops'] > 0 and sk['drops'] <= 260, sk)
    near = fr.evaluate("""(()=>{ const sc=scene.children.filter(o=>o.isPoints&&o.visible&&o.renderOrder===5); let n=0, m=1e9; for (const P of sc) { const a=P.geometry.attributes.position.array; for (let j=0;j<a.length;j+=3){ if(a[j+1]<-1e4) continue; const d=Math.hypot(a[j]-camera.position.x,a[j+1]-camera.position.y,a[j+2]-camera.position.z); n++; m=Math.min(m,d); } } return {n, min:m}; })()""")
    check('aucun flocon à moins de 9 m de l\'œil (plus de grosses « bulles »)', near['n'] > 50 and near['min'] >= 8.9, near)
    fr.evaluate("__PS_WXMOD__.setLoc({k:'dest', lat:APTS[MI.dest].lat, lon:APTS[MI.dest].lon})"); pg.wait_for_timeout(2600)
    check('météo choisie à l\'arrivée seulement : pas de zone sur l\'avion au départ', fr.evaluate(FOL) is None, fr.evaluate(FOL))
    fr.evaluate("__PS_WXMOD__.setLoc(null)"); fr.evaluate(SET, ['orage']); pg.wait_for_timeout(2600)
    f = fr.evaluate(FOL)
    check('orage choisi : zone de 50 km centrée sur l\'avion « orage »', f and f['k'] == 'orage' and f['d'] < 1, f)
    fr.evaluate(SET, []); pg.wait_for_timeout(2600)
    check('météo réelle : pas de zone, cellules du moteur rendues', fr.evaluate(FOL) is None and fr.evaluate("WXR.cells.filter(c=>!c.ps&&!c.strat).length") == n0, (fr.evaluate(FOL), n0, fr.evaluate("WXR.cells.filter(c=>!c.ps&&!c.strat).length")))
    check('aucune erreur JavaScript', not errs, errs[:3])
    b.close()
print(f'\n{ok}/{ok + ko} vérifications')
sys.exit(0 if ko == 0 else 1)
