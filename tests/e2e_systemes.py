"""Petits appareils : toutes les commandes (Learjet 60, H125, S-76, R44, Cessna 172) et leurs effets (06/12/2026).

Usage : python3 tests/e2e_systemes.py   (FRONT_URL, par défaut http://localhost:8766/)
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
def go(b, ac, mi):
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
            if fr and fr.evaluate("!!MI && $('menu').hidden && !!window.__PS_SYS__"): break
        except Exception: pass
    pg.wait_for_timeout(1500); fr.evaluate("buildOVH(); buildPED()"); pg.wait_for_timeout(400)
    return c, fr, errs
items = "GD.steps.flatMap(s=>(s.items||[]).map(i=>i[0])).join(' | ')"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c, fr, errs = go(b, 'lj60', 'full-fw'); print('— Learjet 60')
    t = fr.evaluate("document.getElementById('ovh-c').innerText + ' ' + document.getElementById('ped').innerText")
    check('nouvelles commandes (AVIONICS, STBY PUMP, HYD PUMP, PRESS SOURCE, PAX OXY, THRUST REV ARM, WX RADAR)', all(x in t for x in ['AVIONICS', 'STBY PUMP L', 'HYD PUMP L', 'PRESS SOURCE', 'PAX OXY', 'THRUST REV ARM', 'WX RADAR', 'XFLOW']))
    it = fr.evaluate(items)
    check('procédure : STBY PUMP avant le démarrage, puis HYD, AVIONICS, PRESS SOURCE', all(x in it for x in ['STBY PUMP L et R ON', 'HYD PUMP L et R ON', 'AVIONICS ON', 'PRESS SOURCE BOTH']) and it.index('STBY PUMP') < it.index('ENG START R'), it[:200])
    r = fr.evaluate("""(()=>{ const t=(p)=>{ S.eng=[false,false]; S.n2=[0.2,0]; SYS.batt1=true; SYS.start1=true; SYS.thr1='IDLE'; SYS.stbyPL=p; paused=true; for(let i=0;i<80;i++) engStep(0.5); return S.eng[0]; }; return [t(false), t(true)]; })()""")
    check('démarrage impossible sans STBY PUMP, possible avec', r == [False, True], r)
    r = fr.evaluate("""(async()=>{ S.onGround=false; S.alt=35000*FT; SYS.pressSrc='OFF'; __PS_SYS__.cab=30000; __PS_SYS__.msg={}; await new Promise(z=>setTimeout(z,1300)); const a=__PS_SYS__.cab; SYS.pressSrc='BOTH'; __PS_SYS__.cab=8000; await new Promise(z=>setTimeout(z,1200)); const b=__PS_SYS__.cab; return [a,b]; })()""")
    check('pressurisation coupée : la cabine monte ; en marche : ≤ 8 000 ft', r[0] > 30000 and r[1] <= 8000, r)
    r = fr.evaluate("""(()=>{ S.onGround=true; S.alt=elevAt(S.lat,S.lon); S.eng=[false,false]; SYS.hydPL=SYS.hydPR=SYS.auxHyd=false; const f0=S.flap; pedSet('flapL','20'); const blocked=S.flap===f0; SYS.auxHyd=true; pedSet('flapL','20'); return [blocked, S.flap!==f0]; })()""")
    check('volets : bloqués sans pression hydraulique, mobiles avec AUX HYD', r == [True, True], r)
    r = fr.evaluate("""(async()=>{ S.eng=[false,false]; SYS.batt1=true; SYS.avMaster=true; __PS_SYS__.batt=0.01; S.onGround=false; AP.on=true; await new Promise(z=>setTimeout(z,1300)); return [AP.on, hasPower()]; })()""")
    check('batterie épuisée sans génératrice : plus de courant, pilote automatique coupé', r == [False, False], r)
    check('indications (batterie, altitude cabine)', 'CABIN ALT' in fr.evaluate("(document.getElementById('ps-ind')||{}).textContent||''"))
    check('aucune erreur JavaScript', not errs, errs[:2]); c.close()
    for ac, mi, need, item in (('h125', 'full-rw', ['FUEL PUMP', 'HYD TEST', 'CRANK', 'AVIONICS'], 'FUEL PUMP ON'), ('s76', 'full-rw', ['HYD 1', 'BOOST 1', 'INV 1', 'PITOT HEAT'], 'BOOST 1 et 2 ON'),
                               ('r44', 'full-rw', ['CARB HEAT', 'FUEL VALVE', 'AVIONICS'], None), ('c172', 'full-c172', ['CABIN HEAT', 'CABIN AIR', 'ELT', 'PANEL LT'], None)):
        c, fr, errs = go(b, ac, mi); print('—', ac)
        t = fr.evaluate("document.getElementById('ovh-c').innerText")
        check('nouvelles commandes : ' + ', '.join(need), all(x in t for x in need), t[:200])
        if item: check('procédure : « ' + item + ' » avant le démarrage', item in fr.evaluate(items))
        check('aucune erreur JavaScript', not errs, errs[:2]); c.close()
    b.close()
print(f'{ok}/{ok + ko}')
