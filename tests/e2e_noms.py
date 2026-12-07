"""Noms des passagers sur tous les documents (07/12/2026 07:48) : liste nominative complète jusqu'au nombre de passagers, la même
dans le manifeste, le devis de masse (répartition nominative par zone) et l'écran d'embarquement ; A320 et B777.

Usage : python3 tests/e2e_noms.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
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
TXT = "(id)=>{ DOCS.open(id); const v=document.querySelector('#docv'); return ((v.querySelector('pre:not([hidden])')||{}).textContent||v.textContent||''); }"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi in (('a320', 'full-fw'), ('b777', 'full-777-af')):
        c = b.new_context(viewport={'width': 1280, 'height': 800})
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
                if fr and fr.evaluate("!!MI && !!window.DOCS && !!window.__PS_EMB__"): break
            except Exception: pass
        print(f'— {ac}')
        r = fr.evaluate("(()=>{ const c=DOCS.ctx(); const L=(c.crew.paxl||'').split('\\n').filter(Boolean); return {n:L.length, pax:+c.crew.pax, names:L.map(l=>l.split(' · ')[0])}; })()")
        check(f'liste nominative complète : {r["n"]} noms pour {r["pax"]} passagers, sans « sans nom »', r['n'] == r['pax'] and r['n'] > 0, (r['n'], r['pax']))
        man = fr.evaluate(TXT, 'manifest'); ld = fr.evaluate(TXT, 'loadsheet')
        miss_m = [n for n in r['names'] if n not in man]; miss_l = [n for n in r['names'] if n not in ld]
        check('manifeste : tous les noms', not miss_m, miss_m[:3])
        check('devis de masse : répartition nominative par zone, tous les noms', 'RÉPARTITION NOMINATIVE' in ld and not miss_l, miss_l[:3])
        emb = fr.evaluate("__PS_EMB__.pax().map(p=>p.n)")
        check('écran d\'embarquement : mêmes noms, aucun passager sans nom', emb == r['names'] and not any('sans nom' in x for x in emb), (len(emb), emb[:2]))
        check('aucune erreur JavaScript', not errs, errs[:2])
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
