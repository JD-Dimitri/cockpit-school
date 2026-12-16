"""Test de la photo du Rafale M dans sa fiche (demande de l'auteur, 16/12/2026 12:47) : version autonome, hors ligne, téléphone et PC.
Usage : STANDALONE=/chemin/standalone.html python3 tests/e2e_fiche_photo.py
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
F = pathlib.Path(os.environ['STANDALONE']).resolve().as_uri(); OUT = pathlib.Path(__file__).resolve().parent / 'out'; OUT.mkdir(exist_ok=True); ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
J = "(()=>{const i=document.querySelector('#ps-fiche img'),c=document.querySelector('#ps-fiche figcaption'),r=i&&i.getBoundingClientRect(),w=document.querySelector('#ps-fiche .w');return i?{w:i.naturalWidth,ok:i.complete,h:Math.round(r.height),in:r.right<=innerWidth,top:r.bottom<=innerHeight,alt:i.alt,c:c.textContent,a:!!c.querySelector('a'),over:w.scrollWidth>w.clientWidth+1}:null})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for tag, w, h in (('tel', 412, 780), ('pc', 1280, 800)):
        c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=tag == 'tel', has_touch=tag == 'tel'); c.route('http*://**', lambda r: r.abort()); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(F + '#/simulateur', wait_until='commit'); fr = None
        for _ in range(240):
            fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!window.__PS_FICHE__&&!!window.__PS_COLL__"): break
            except Exception: pass
            pg.wait_for_timeout(250)
        fr.locator('#ps-start [data-start]').click(); pg.wait_for_timeout(1500); fr.locator('[data-ac="rafale"]').first.click(); pg.wait_for_timeout(1500)
        r = fr.evaluate(J); check(f'[{tag}] fiche Rafale : photo affichée hors ligne, entière à l\'écran', r and r['ok'] and r['w'] == 800 and r['in'] and r['top'] and not r['over'], r)
        check(f'[{tag}] auteur et licence cités, pas de mention « générée »', r and 'David Mora' in r['c'] and 'domaine public' in r['c'] and r['a'] and 'générée' not in r['c'], r); pg.screenshot(path=str(OUT / f'fiche_rafale_{tag}.png'))
        fr.evaluate("__PS_FICHE__('a320')"); r = fr.evaluate(J); check(f'[{tag}] fiche A320 inchangée (illustration générée)', r and 'générée' in r['c'] and not r['a'], r); check(f'[{tag}] aucune erreur', not errs, errs[:2]); c.close()
    b.close()
print(f'{ok} réussis, {ko} échoués'); sys.exit(1 if ko else 0)
