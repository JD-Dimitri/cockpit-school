"""Salle de préparation 3D (salle3d.ts) : canevas inséré, images rendues, commandant assis présent, changement de vue, aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_salle3d.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for AC, MI in (('a320', 'full-fw'), ('b777', 'full-777-af')):
        c = b.new_context(viewport={'width': 1280, 'height': 720})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:8766/#/simulateur/go:{AC}:{MI}:guide'); pg.wait_for_timeout(16000)
        fr = [f for f in pg.frames if f != pg.main_frame][0]
        fr.evaluate("__PS_HUMAN__&&__PS_HUMAN__.load()"); pg.wait_for_timeout(4000)
        fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R){ R.style.display='block'; } })()"); pg.wait_for_timeout(4000)
        st = fr.evaluate("({c:!!document.getElementById('ps-salle3d'), s:window.__PS_SALLE__||null})")
        s = st['s'] or {}
        check(st['c'], f'{AC} : canevas de la salle inséré')
        check((s.get('frames') or 0) > 0, f'{AC} : images rendues ({s.get("frames")})')
        check(bool(s.get('pilot')) and s['pilot'].get('sex') in ('f', 'm'), f'{AC} : commandant assis présent ({s.get("pilot")})')
        cam0 = s.get('cam')
        fr.evaluate("document.getElementById('ps-salle3d').click()"); pg.wait_for_timeout(800)
        check(fr.evaluate("__PS_SALLE__.cam") != cam0, f'{AC} : le toucher change de vue')
        check(not s.get('err') and not [e for e in errs if 'salle' in e.lower()], f'{AC} : aucune erreur ({s.get("err")})')
        c.close()
    b.close()
print(f'{ok}/{ok + ko}')
sys.exit(1 if ko else 0)
