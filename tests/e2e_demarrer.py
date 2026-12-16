"""Test « Démarrer au 1er toucher » (demandes de l'auteur du 15/12 19:07 et du 16/12/2026 10:38).

Version autonome, téléphone (tactile, processeur ralenti) : UN SEUL toucher, donné dès que le bouton est visible, donc pendant le
chargement du moteur, doit suffire : écran de départ fermé, menu des appareils visible et utilisable, introduction absente.
Usage : STANDALONE=/chemin/standalone.html python3 tests/e2e_demarrer.py
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
F = pathlib.Path(os.environ['STANDALONE']).resolve(); ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
ST = """(()=>{const i=document.getElementById('intro'), m=document.getElementById('menu'), e=document.elementFromPoint(innerWidth/2,innerHeight/2);
 return {start:!!document.getElementById('ps-start'), intro:!!(i&&!i.hidden), menu:!!(m&&!m.hidden), top:!!(e&&e.closest('#menu')), z:e&&(e.id||e.className)}})()"""
PROBE = """(()=>{ window.__T0=performance.now(); if(window.top===window) return; addEventListener('click',()=>{ window.__ENG=typeof window.BR; },true); })()"""
NOSTORE = "Object.defineProperty(window,'localStorage',{get(){ throw new DOMException('bloqué','SecurityError'); }});"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for name, early, store in (('toucher pendant le chargement', True, True), ('toucher pendant le chargement, stockage bloqué (aperçu de fichier)', True, False), ('toucher après le chargement', False, True)):
        c = b.new_context(viewport={'width': 412, 'height': 780}, has_touch=True, is_mobile=True, device_scale_factor=1)
        c.route('http*://**', lambda r: r.abort())
        c.add_init_script(PROBE + (';' + NOSTORE if not store else ''))
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        cdp = c.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        pg.goto(F.as_uri() + '#/simulateur', wait_until='commit', timeout=120000)
        fr = None
        for _ in range(1200):
            fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!document.querySelector('#ps-start [data-start]')"): break
            except Exception: pass
            pg.wait_for_timeout(50)
        if not early: fr.wait_for_function("!!(window.BR&&BR.launchMode&&window.__PS_COLL__)", timeout=120000)
        ready = fr.evaluate("!!window.__PS_COLL__")
        box = fr.locator('#ps-start [data-start]').bounding_box(timeout=60000); pg.touchscreen.tap(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
        fr.wait_for_function("!!(window.BR&&BR.launchMode&&window.__PS_COLL__)", timeout=120000); pg.wait_for_timeout(6000)
        s = fr.evaluate(ST); print('   ', name, '· moteur prêt au toucher :', ready, flush=True)
        check(name + ' : menu ouvert dès le 1er toucher', not s['start'] and not s['intro'] and s['menu'] and s['top'], s)
        if early and store: check('le toucher a bien eu lieu avant la fin du chargement', not ready)
        c.close()
    b.close()
print(f'{ok} réussis, {ko} échoués'); sys.exit(1 if ko else 0)
