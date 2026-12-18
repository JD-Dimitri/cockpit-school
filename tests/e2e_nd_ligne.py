"""Ligne jaune de route sur tous les ND (demande de l'auteur du 18/12/2026) : A320, A350, B777, Learjet 60,
modes ARC, ROSE NAV et PLAN. Les C172, S-76, H125 et R44 n'ont pas de ND dans le simulateur.
Servir frontend/dist sur le port 8766 (FRONT_URL), puis : python3 tests/e2e_nd_ligne.py"""
import os
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
ok = ko = 0
def check(c, m):
    global ok, ko
    if c: ok += 1; print('OK  ', m)
    else: ko += 1; print('ÉCHEC', m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1280, 'height': 800})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    for ac in ['a320', 'a350', 'b777', 'lj60']:
        got = fr.evaluate("""(k=>{ selAC=k; selMI=Object.keys(MISSIONS).find(x=>typeof MISSIONS[x].start==='function'&&MISSIONS[x].ac===k)||Object.keys(MISSIONS).find(x=>typeof MISSIONS[x].start==='function'&&(!MISSIONS[x].kind||MISSIONS[x].kind===AC[k].kind))||'jfk-cdg';
          startMission(); document.querySelectorAll('#ps-prep [data-close]').forEach(b=>b.click()); S.onGround=false; S.alt=elevAt(S.lat,S.lon)+8000*FT; S.V=120; setView('ck'); return ACK; })""", ac)
        pg.wait_for_timeout(2500)
        for m in ['ARC', 'ROSE NAV', 'PLAN']:
            fr.evaluate(f"SYS.ndModeL='{m}'; SYS.ndModeR='{m}';"); n0 = fr.evaluate("__PS_INSTR__.trkLine||0"); pg.wait_for_timeout(2000)
            n = fr.evaluate("__PS_INSTR__.trkLine||0") - n0
            check(got == ac and n > 0, f'{ac} · {m} : ligne jaune tracée ({n} images)')
    check(not errs and not fr.evaluate("__PS_INSTR__.err"), f'aucune erreur ({errs[:2]})')
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
