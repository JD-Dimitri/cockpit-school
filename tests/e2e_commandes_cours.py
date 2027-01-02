"""Cours « Boutons, manettes et écrans » : dix appareils, quatre parties, ordinateur et téléphone. FRONT_URL (défaut http://localhost:8766) : python3 tests/e2e_commandes_cours.py"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); ko = []
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (1280, 360):
        c = b.new_context(viewport={'width': w, 'height': 820}); c.add_init_script('window.__PT_DEMO__=true'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); L = lambda: g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 1
        g.goto(U + '/#/cours/commandes'); g.wait_for_selector('.bm-porte'); A = [h.split('/')[-2] for h in g.eval_on_selector_all('.ae-cartes a', 'L=>L.map(a=>a.getAttribute("href"))')]; ok(len(A) == 10 and L(), f'{w} px : dix appareils, encadré de la porte', A)
        for a in A:
            r = []; g.goto(f'{U}/#/cours/commandes/{a}/zones'); g.wait_for_selector(f'.bm-ac a[href*="/{a}/"][aria-current]')
            for z in range(5):
                g.locator('.bm-dz').nth(z).click(); g.evaluate("document.querySelector('.bm-noms').open=true"); g.locator('.bm-noms .ae-b').first.click(); g.wait_for_selector('.bm-rouge'); g.locator('.bm-tente').click()
                r.append((g.locator('.bm-zone .bm-img img').evaluate('i=>i.decode().then(()=>i.naturalWidth>300)'), g.locator('.bm-rouge dd').count() >= 2, g.locator('.bm-vert').count() == 1, g.locator('.bm-comp li').count() == 9, L()))
            ok(all(all(x) for x in r), f'{w} px, {a} : cinq zones, image, encadré vert, encadré rouge, neuf autres appareils', r)
            n = g.locator('.bm-bande button').count(); g.locator('.bm-bande button').nth(3).click(); g.locator('.bm-gestes button').first.click(); g.wait_for_selector('.bm-suite'); ok(g.locator('.bm-suite li').count() == 5 and n >= 6, f'{w} px, {a} : ligne du vol, deux gestes avant et deux après')
            g.goto(f'{U}/#/cours/commandes/{a}/checklist'); g.wait_for_selector('.bm-tab tbody tr'); s = []
            for k in range(g.locator('.ae-ph-n button').count()): g.locator('.ae-ph-n button').nth(k).click(); g.locator('.bm-tab tbody tr td button').last.click(); s.append(g.locator('.bm-tab tr.fait').count() >= 1 and L())
            ok(all(s), f'{w} px, {a} : check-list des {len(s)} étapes', s); g.goto(f'{U}/#/cours/commandes/{a}/organigramme'); g.wait_for_selector('.bm-org path', state='attached'); g.locator('.bm-org>div').nth(2).locator('button').last.click(); g.wait_for_timeout(120); ok(g.locator('.bm-org path').count() > 0 and g.locator('.bm-dfl tbody tr').count() > 0 and L(), f'{w} px, {a} : organigramme relié')
        g.goto(U + '/#/cours/commandes/a320/auto'); g.locator('.bm-cmd .p').click(); t0 = g.locator('.bm-ann small').inner_text(); g.wait_for_timeout(8500); ok(g.locator('.bm-ann small').inner_text() != t0, f'{w} px : le vol automatique avance seul'); g.locator('.bm-cmd .p').click()
        for _ in range(110): g.locator('.bm-cmd [aria-label="Geste suivant"]').click()
        ok(g.locator('.bm-fin').count() == 1 and L(), f'{w} px : le vol automatique va jusqu\'au bout'); g.goto(U + '/#/cours/commandes/a320/zones:elac1'); g.wait_for_selector('.bm-cmp select'); g.locator('.bm-cmp select').select_option('a350'); ok(g.locator('.bm-3 section').count() == 3 and g.locator('.bm-3 li').count() > 3, f'{w} px : A320 et A350 comparés')
        ok(not er, f'{w} px : aucune erreur', er[:3]); c.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
