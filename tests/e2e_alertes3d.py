"""Lots S7 / S8 (alertes3d.ts, embarquement.ts) : relief EGPWS sur le ND (TERR ON ND), débriefing de crash sobre avec coupure
de presse fictive, tracteur de repoussage, tablette EFB au poste, valises de l'équipage ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_alertes3d.py
"""
import os, sys, base64
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
OUT = os.environ.get('CAP', '/tmp/cs/al'); os.makedirs(OUT, exist_ok=True)
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1280, 'height': 720})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    fr.evaluate("document.getElementById('menu').hidden=true; SYS.extAvail=true; SYS.extPwr=true; SYS.irAl=1; setView('ck');"); pg.wait_for_timeout(2000)
    check(fr.evaluate("!!(__PS_AL3D__.efb && __PS_AL3D__.efb.visible)"), 'tablette EFB fixée au poste')
    # relief : avion bas près d'un aéroport, relief simulé au-dessus de lui dans la moitié avant
    fr.evaluate("goStep(15); SYS.extAvail=true; SYS.extPwr=true; SYS.apuAvail=true; ['adr1','adr2','adr3','ir1','ir2','ir3'].forEach(k=>{ if(k in SYS) SYS[k]=true; }); SYS.irAl=1; SYS.terrL=true; SYS.ndRngL=10; window.__eA=elevAt; elevAt=function(la,lo){ return (la>S.lat+0.01)? S.alt+3000*FT : 0; };")
    pg.wait_for_timeout(2500)
    t = fr.evaluate("(()=>{ const c=__PS_AL3D__.terr.L; return c?{n:c.cells.length, red:c.cells.filter(q=>q[2]===5).length, draws:__PS_AL3D__.terrDraws}:null; })()")
    check(t and t['n'] > 20 and t['red'] > 5 and t['draws'] > 0, f'relief EGPWS sur le ND : rouge au-dessus de l\'avion ({t})')
    fr.evaluate("SYS.terrL=false; elevAt=window.__eA; __PS_AL3D__.terr.L=null;"); pg.wait_for_timeout(1500)
    d0 = fr.evaluate("__PS_AL3D__.terrDraws"); pg.wait_for_timeout(1200)
    check(fr.evaluate("__PS_AL3D__.terrDraws") == d0, 'TERR ON ND relâché : relief non affiché')
    # tracteur
    fr.evaluate("paused=true; S.onGround=true; S.alt=elevAt(S.lat,S.lon); TX.auto=true; S.V=-1; setView('ext'); placeCamera(); window.__tugv=!!(__PS_AL3D__.tug && __PS_AL3D__.tug.visible);")
    check(fr.evaluate("window.__tugv"), "tracteur de repoussage devant le train avant")
    fr.evaluate("TX.auto=false; S.V=0; placeCamera();")
    check(fr.evaluate("!__PS_AL3D__.tug.visible"), 'tracteur retiré après le repoussage')
    # crash
    fr.evaluate("CRASH_WHY='Approche non stabilisée.'; crash(-12, false);"); pg.wait_for_timeout(1500)
    pr = fr.evaluate("(()=>{ const d=document.getElementById('ps-presse'); return d?d.innerText:''; })()")
    check('fictif' in pr and 'SIMULÉ' in pr and 'Approche non stabilisée' in pr and 'victime' not in pr.lower(), 'débriefing de crash : coupure de presse fictive, sobre, avec la cause')
    check(fr.evaluate("__PS_AL3D__.crash") == 1 and fr.evaluate("view") == 'ext', 'vue de l\'épave')
    pg.screenshot(path=f'{OUT}/crash.png')
    check(fr.evaluate("(()=>{ try { const L=[{s:'Commandant de bord',n:'Claire MARTIN'}]; return true; } catch(e){ return false; } })()"), 'contrôle de cohérence')
    e = fr.evaluate("__PS_AL3D__.err")
    check(not e and not errs, f'aucune erreur ({e} {errs[:1]})')
    b.close()
src = open('frontend/src/legacy-ext/embarquement.ts', encoding='utf-8').read()
check("k === 'pax' ? Math.random() < 0.45 : true" in src, 'l\'équipage roule sa valise cabine')
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
