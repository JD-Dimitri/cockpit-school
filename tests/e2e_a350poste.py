"""A350 : poste conforme à l'A350 (PRIM / SEC, 2 circuits hydrauliques, 4 génératrices, MFD et KCCU), A320 inchangé.

Usage : python3 tests/e2e_a350poste.py   (FRONT_URL, par défaut http://localhost:8766/)
"""
import os, pathlib
from playwright.sync_api import sync_playwright
THREE = str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
def open_(b, ac, mi):
    c = b.new_context(viewport={'width': 1600, 'height': 900})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:guide')
    fr = None
    for _ in range(60):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!MI && $('menu').hidden"): break
        except Exception: pass
    pg.wait_for_timeout(1500); fr.evaluate("buildA320()"); pg.wait_for_timeout(500)
    return c, pg, fr, errs
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c, pg, fr, errs = open_(b, 'a350', 'full-350')
    print('— A350')
    t = fr.evaluate("document.getElementById('ovh-c').innerText")
    check('PRIM 1, 2, 3 et SEC 1, 2, 3 ; plus d\'ELAC ni de FAC', all(x in t for x in ['PRIM 1', 'PRIM 2', 'PRIM 3', 'SEC 1', 'SEC 2', 'SEC 3']) and 'ELAC' not in t and 'FAC 1' not in t)
    check('hydraulique : 4 pompes moteur (vert, jaune), 2 pompes électriques, pas de PTU ni de bleu', all(x in t for x in ['ENG 1 PUMP A', 'ENG 1 PUMP B', 'ENG 2 PUMP A', 'ENG 2 PUMP B', 'G ELEC PUMP', 'Y ELEC PUMP']) and 'PTU' not in t and 'BLUE' not in t)
    check('électricité : GEN 1A, 1B, 2A, 2B, BAT EMER, APU BAT, EXT A / B ; plus d\'IDG', all(x in t for x in ['GEN 1A', 'GEN 1B', 'GEN 2A', 'GEN 2B', 'BAT EMER', 'APU BAT', 'EXT A', 'EXT B']) and 'IDG' not in t)
    check('NO MOBILE, pas de N1 MODE', 'NO MOBILE' in t and 'N1 MODE' not in t)
    m = fr.evaluate("(document.querySelector('.a350mfd')||{}).innerText||''")
    check('MFD et KCCU au lieu du MCDU (onglets FMS, ATCCOM, SURV ; touches NAVAID, FUEL&LOAD, SEC INDEX)', all(x in m for x in ['FMS', 'ATCCOM', 'SURV', 'NAVAID', 'FUEL&LOAD', 'SEC INDEX', 'KCCU']), m[:120])
    r = fr.evaluate("(async()=>{ SYS.g1A=false; SYS.g1B=true; await new Promise(z=>setTimeout(z,400)); const a=SYS.gen1; SYS.g1A=true; await new Promise(z=>setTimeout(z,400)); const b=SYS.gen1; SYS.g1A=SYS.g1B=false; return [a,b]; })()")
    check('côté 1 alimenté tant qu\'une des deux génératrices marche (GEN 1 OFF seulement si 1A et 1B sont OFF)', r == [False, True], r)
    r = fr.evaluate("(async()=>{ SYS.prim1=true; SYS.prim2=true; SYS.prim3=false; await new Promise(z=>setTimeout(z,400)); const a=[SYS.elac1,SYS.elac2]; SYS.prim3=true; await new Promise(z=>setTimeout(z,400)); const b=[SYS.elac1,SYS.elac2]; SYS.prim1=SYS.prim2=SYS.prim3=false; return [a,b]; })()")
    check('loi dégradée seulement si les 3 PRIM sont coupés', r == [[True, False], [True, True]], r)
    check('aucune erreur JavaScript', not errs, errs[:2])
    c.close()
    c, pg, fr, errs = open_(b, 'a320', 'full-fw')
    print('— A320')
    t = fr.evaluate("document.getElementById('ovh-c').innerText")
    check('A320 inchangé : ELAC, FAC, PTU, IDG, MCDU', all(x in t for x in ['ELAC 1', 'FAC 1', 'PTU', 'IDG 1']) and not fr.evaluate("!!document.querySelector('.a350mfd')"))
    c.close(); b.close()
print(f'{ok}/{ok + ko}')
