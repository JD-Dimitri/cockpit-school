"""Durée du vol (05/12/2026) : temps réel (1 h = 1 h) ou accéléré (1 h = 10 min), plus d'« Étapes courtes » ; bouton plein écran sur PC.

Usage : python3 tests/e2e_duree.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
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
    for W, H in ((1366, 768), (390, 844)):
        c = b.new_context(viewport={'width': W, 'height': H})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL + '#/simulateur/go:b777:full-777-af:guide')
        fr = None
        for _ in range(60):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!MI && $('menu').hidden && !!window.__PS_TPS__"): break
            except Exception: pass
        print(f'— {W}×{H}')
        pg.wait_for_timeout(1500)
        o = fr.evaluate("[...document.querySelectorAll('#b-rate option')].map(o=>o.value+'='+o.textContent)")
        check('deux durées seulement : temps réel et 1 h = 10 min', len(o) == 2 and 'Temps réel' in o[0] and '10 min' in o[1], o)
        check('par défaut : temps réel, durées réelles (×1)', fr.evaluate("$('b-rate').value==='real' && window.DUR_ON===true && rate===1"), fr.evaluate("[$('b-rate').value, window.DUR_ON, rate]"))
        fr.evaluate("(()=>{const s=$('b-rate'); s.value='6'; s.dispatchEvent(new Event('change'));})()"); pg.wait_for_timeout(2500)
        r = fr.evaluate("rate")
        check('1 h = 10 min : ×6 (au sol, arrêté), rattrapage jusqu\'à ×9 au plus', 6 <= r <= 9, r)
        t = fr.evaluate("($('ps-eta')||{}).innerText||''")
        check('bandeau : temps restant en durée réelle « 1 h = 10 min »', '1 h = 10 min' in t or not t, t)
        fr.evaluate("(()=>{const s=$('b-rate'); s.value='real'; s.dispatchEvent(new Event('change'));})()"); pg.wait_for_timeout(1000)
        check('retour au temps réel : ×1', fr.evaluate("rate") == 1)
        fs = fr.evaluate("!!document.getElementById('b-fs') && getComputedStyle(document.getElementById('b-fs')).display!=='none'")
        check(('PC : bouton plein écran présent' if W > 700 else 'téléphone : pas de bouton plein écran'), fs == (W > 700), fs)
        check('aucune erreur JavaScript', not errs, errs[:2])
        c.close()
    b.close()
print(f'{ok}/{ok + ko}')
