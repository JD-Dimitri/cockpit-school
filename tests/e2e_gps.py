"""Échanges à chaque point GPS (05/12/2026) : points intermédiaires du plan de vol, annonce copilote / commandant, compte rendu de
position au contrôle (VHF ou liaison de données), sur les parcours aller et retour.

Usage : python3 tests/e2e_gps.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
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
    for ac, mi in (('a320', 'full-fw'), ('b777', 'full-777-af'), ('a350', 'full-350')):
        c = b.new_context(viewport={'width': 1366, 'height': 768})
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
                if fr and fr.evaluate("!!MI && $('menu').hidden && !!window.__PS_GPS__ && !!window.FPLN"): break
            except Exception: pass
        pg.wait_for_timeout(2500)
        r = fr.evaluate("({n:FPLN.pts.length, names:FPLN.pts.map(p=>p[2]), dense:!!FPLN.dense, dep:ATC.dep, dest:MI.dest})")
        print(f'— {ac} {r["dep"]} → {r["dest"]}')
        check('points GPS intermédiaires ajoutés au plan de vol', r['dense'] and r['n'] >= 5, r)
        # passage d'un point en vol
        fr.evaluate("""(()=>{ paused=true; S.onGround=false; const P=FPLN.pts[3]; S.lat=P[0]; S.lon=P[1]; S.alt=35000*FT; S.V=240; FPLN.i=4; window.__N0__=ATC.log.length; })()""")
        pg.wait_for_timeout(16000)
        L = fr.evaluate("ATC.log.slice(window.__N0__).map(l=>l.who+': '+l.en)")
        eq = fr.evaluate("(window.__PS_EQ__&&__PS_EQ__.log||[]).map(l=>l.join(': ')).join(' | ')") if fr.evaluate("!!window.__PS_EQ__") else ''
        check('copilote : point passé, niveau, prochain point et heure estimée', 'Passing ' in eq or any('Passing' in x for x in L) or 'Point ' in fr.evaluate("document.body.innerText"), eq[-200:])
        check('compte rendu de position au contrôle (VHF ou liaison de données)', any(('position' in x.lower() or 'ADS-C' in x) for x in L), L)
        check('réponse du contrôle', any(x.startswith('ATC') or x.startswith('CPDLC') for x in L), L)
        check('aucune erreur JavaScript', not errs, errs[:2])
        c.close()
    b.close()
print(f'{ok}/{ok + ko}')
