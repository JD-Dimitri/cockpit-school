"""Sons d'ambiance au poste de stationnement (07/12/2026, legacy-ext/ambiance.ts) : chaque générateur s'exécute sans erreur,
le camion avitailleur tourne pendant la préparation au sol, le contexte « embarquement » est reconnu.

Usage : python3 tests/e2e_ambiance.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    c = b.new_context(viewport={'width': 1280, 'height': 800})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a320:full-fw:guide')
    fr = None
    for _ in range(60):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!MI && GD.on && !!window.__PS_AMB2__"): break
        except Exception: pass
    pg.mouse.click(640, 400)
    fr.evaluate("(()=>{ try{ SND.unlock&&SND.unlock(); }catch(e){} })()"); pg.wait_for_timeout(2500)
    check('audio prêt', fr.evaluate("!!(window.SND&&SND.ready&&SND.ctx)"))
    for k in ('belt', 'beeper', 'pa', 'bin', 'buckle'):
        r = fr.evaluate(f"(()=>{{ try{{ __PS_AMB2__.{k}(); return 'ok'; }}catch(e){{ return String(e); }} }})()")
        check(f'générateur « {k} » sans erreur', r == 'ok', r)
    check('au poste, en préparation : camion avitailleur en marche', fr.evaluate("!!__PS_AMB2__.T.truck && __PS_AMB2__.T.ctx==='poste'"), fr.evaluate("__PS_AMB2__.T.ctx"))
    fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; goStep(GD.steps.findIndex(s=>s.emb==='pax')); })()"); pg.wait_for_timeout(2500)
    check('embarquement des passagers : contexte reconnu (coffres, ceintures)', fr.evaluate("__PS_AMB2__.T.ctx") == 'embarquement', fr.evaluate("__PS_AMB2__.T.ctx"))
    check('aucune erreur JavaScript', not errs, errs[:2])
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
