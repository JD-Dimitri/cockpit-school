"""Vue du sol (05/12/2026) : observateur au sol qui suit l'appareil, au sol et en vol, sur PC et téléphone.

Usage : python3 tests/e2e_vuesol.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
SHOT = os.environ.get('SHOT')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, W, H in (('a320', 1366, 768), ('h125', 390, 844)):
        c = b.new_context(viewport={'width': W, 'height': H})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        mi = 'full-fw' if ac == 'a320' else 'full-rw'
        pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:guide')
        fr = None
        for _ in range(60):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!MI && $('menu').hidden && !!window.__PS_SOL__"): break
            except Exception: pass
        print(f'— {ac} {W}×{H}')
        check('bouton « Vue du sol » présent', fr.evaluate("!!document.getElementById('b-sol')"))
        fr.evaluate("document.getElementById('b-sol').click()"); pg.wait_for_timeout(1500)
        r = fr.evaluate("({v:view, vis:MODEL&&MODEL.visible, d:Math.hypot(camera.position.x,camera.position.z), y:camera.position.y, ck:$('ck').hidden})")
        check('au sol : observateur à 100–400 m, avion visible, cockpit masqué', r['v'] == 'sol' and r['vis'] and 100 < r['d'] < 400 and r['ck'], r)
        if SHOT: pg.screenshot(path=f'{SHOT}/sol_{ac}_sol.png')
        r = fr.evaluate("""(()=>{ const s0={alt:S.alt,g:S.onGround}; paused=true; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+3000*FT; __PS_SOL__.o=null; placeCamera();
            const o={d:Math.hypot(camera.position.x,camera.position.z), y:camera.position.y, fov:camera.fov}; S.alt=s0.alt; S.onGround=s0.g; __PS_SOL__.o=null; paused=false; return o; })()""")
        check('en vol à 3 000 ft : observateur au sol, sous et devant (caméra ≈ 900 m plus bas)', r['y'] < -800 and r['d'] > 1000 and 1 <= r['fov'] <= 70, r)
        fr.evaluate("document.querySelector('#bar [data-v=\"ext\"]').click()"); pg.wait_for_timeout(500)
        check('retour en vue extérieure', fr.evaluate("view") == 'ext')
        check('aucune erreur JavaScript', not errs, errs[:2])
        c.close()
    b.close()
print(f'{ok}/{ok + ko}')
