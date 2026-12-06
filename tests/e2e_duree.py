"""Bouton « étape suivante » (06/12/2026 20:54) : il passe toujours à l'étape suivante, sans boîte « Durée réelle de l'étape »
qui bloquait le passage (auparavant ×n ne réagissait pas et la boîte revenait).

Usage : python3 tests/e2e_duree.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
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
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 673, 'height': 721})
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
            if fr and fr.evaluate("!!MI && GD.on && GD.steps && GD.steps.length>5 && !!window.DUR_INFO"): break
        except Exception: pass
    fr.evaluate("(()=>{ const p=document.getElementById('prep'); if(p) p.hidden=true; (GD.steps[0].items||[]).forEach(it=>{ try{ if(!it[1]() && it[2]) it[2](); }catch(e){} }); CKL.open(); })()")
    pg.wait_for_timeout(1500)
    left = fr.evaluate("DUR_LEFT()")
    i0 = fr.evaluate("GD.i")
    lab = fr.evaluate("(()=>{ const b=[...document.querySelectorAll('#ckl button')].find(b=>/étape suivante/i.test(b.textContent)); if(b){ b.click(); return b.textContent; } return ''; })()")
    pg.wait_for_timeout(1200)
    r = fr.evaluate("({i:GD.i, dlg:!!document.getElementById('durdlg')})")
    check(f'« Étape terminée : étape suivante » passe à l\'étape suivante (durée réelle restante {int(left)} s ignorée)', lab and r['i'] == i0 + 1 and not r['dlg'], (lab, i0, r))
    fr.evaluate("(GD.steps[GD.i].items||[]).forEach(it=>{ try{ if(!it[1]() && it[2]) it[2](); }catch(e){} }); goStep(GD.i+1)"); pg.wait_for_timeout(800)
    check('goStep(étape suivante) : passage immédiat, sans boîte', fr.evaluate("GD.i") == i0 + 2 and not fr.evaluate("!!document.getElementById('durdlg')"))
    check('aucune erreur JavaScript', not errs, errs[:2])
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
