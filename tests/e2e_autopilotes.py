"""Panneaux de pilote automatique : KAP 140 (Cessna 172) et Collins Pro Line 4 (Learjet 60) branchés sur le pilote automatique.

Usage : python3 tests/e2e_autopilotes.py   (sert frontend/dist, FRONT_URL par défaut http://localhost:8766/)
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
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi, need in (('c172', 'full-c172', ['AP', 'HDG', 'NAV', 'APR', 'REV', 'ALT', 'UP', 'DN', 'ARM', 'BARO']), ('lj60', 'full-fw', ['HDG', 'NAV', 'APR', 'BC', '1/2 BANK', 'ALT', 'VS', 'SPD', 'YD', 'AP', 'AP/YD DISC'])):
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
                if fr and fr.evaluate("!!MI && $('menu').hidden && !!window.__PS_APX__"): break
            except Exception: pass
        pg.wait_for_timeout(1500)
        print(f'— {ac}')
        lab = fr.evaluate("[...document.querySelectorAll('#fcu.apx [data-x]')].map(b=>b.textContent.trim())")
        check('panneau propre à l\'appareil (' + ', '.join(need) + ')', all(x in lab for x in need), lab)
        x = lambda k: fr.evaluate(f"__PS_APX__.cmd('{k}')")
        x('ap'); check('AP au sol : refusé', fr.evaluate("AP.on") is False)
        fr.evaluate("paused=true; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+4000*FT; S.V=70; S.vu=2.5")
        x('ap'); check('AP engagé en vol (ROL + VS)', fr.evaluate("AP.on && __PS_APX__.vert==='VS'"))
        x('hdg'); check('HDG : cap sélectionné, voyant', fr.evaluate("AP.lat==='HDG' && document.querySelector('#fcu [data-x=hdg]').classList.contains('on')"))
        x('alt'); check('ALT : altitude actuelle tenue', fr.evaluate("AP.althold && Math.abs(AP.alt-S.alt/FT)<30"))
        if ac == 'c172':
            a0 = fr.evaluate("AP.alt"); x('up'); check('UP en ALT : +20 ft', fr.evaluate("AP.alt") == a0 + 20)
            x('alt+'); x('arm'); check('ARM : capture armée, écran « ARM »', fr.evaluate("__PS_APX__.arm && document.getElementById('kap-lcd').textContent.includes('ARM')"))
        else:
            x('alt+'); x('alt+'); x('spd'); check('SPD : montée vers l\'altitude affichée', fr.evaluate("__PS_APX__.vert==='SPD' && AP.vs>0 && AP.alt>S.alt/FT"))
            x('yd'); x('half'); check('YD et 1/2 BANK : voyants', fr.evaluate("document.querySelector('#fcu [data-x=yd]').classList.contains('on') && document.querySelector('#fcu [data-x=half]').classList.contains('on')"))
            x('disc'); check('AP/YD DISC : tout désengagé', fr.evaluate("!AP.on && !SYS.yd"))
        fr.evaluate("S.onGround=true; S.alt=elevAt(S.lat,S.lon); paused=false")
        check('aucune erreur JavaScript', not errs, errs[:2])
        c.close()
    # les autres appareils gardent leur panneau
    b.close()
print(f'{ok}/{ok + ko}')
