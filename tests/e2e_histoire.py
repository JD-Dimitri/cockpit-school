"""Histoire : années, filtres, recherche, décisions reliées aux équipements. python3 tests/e2e_histoire.py (FRONT_URL, CAPTURES)"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/') + '/'; CAP = os.environ.get('CAPTURES'); ok = ko = 0
def t(c, m):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (1280, 360):
        c = b.new_context(viewport={'width': w, 'height': 800}); c.add_init_script('window.__PT_DEMO__=true'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        def cap(n):
            if CAP: g.screenshot(path=f'{CAP}/hist_{w}_{n}.png')
        def large(): return g.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        g.goto(U + '#/cours/histoire'); g.wait_for_selector('.ha-dc'); g.locator('#tous').scroll_into_view_if_needed(); t(g.locator('.ha-dc a').count() > 90, f"{w} px : {g.locator('.ha-dc a').count()} années"); t(large(), f'{w} px : pas de débordement (frise)'); cap('1_annees')
        g.locator('.ha-dc a', has_text='1996').click(); g.wait_for_selector('.ha-l'); t('annee-1996' in g.url and g.locator('.ha-dec').count() >= 1, f'{w} px : 1996, décisions et équipements affichés'); cap('2_annee')
        g.locator('.ha-dec summary').first.click(); L = g.locator('.ha-eq a').first; h = L.get_attribute('href'); t('/cours/aeronef/' in h, f'{w} px : lien vers l\'équipement {h}'); L.click(); g.wait_for_selector('.ae-fiche'); t(True, f'{w} px : la fiche de l\'équipement s\'ouvre'); g.go_back(); g.wait_for_selector('.ha-l')
        g.get_by_role('button', name='Incidents').click(); g.wait_for_timeout(300); t(g.locator('.ha-t').all_inner_texts() and all(x == 'Incident' for x in g.locator('.ha-t').all_inner_texts()), f'{w} px : filtre « Incidents »'); t(large(), f'{w} px : pas de débordement (année)'); g.locator('.ha-l').first.scroll_into_view_if_needed(); cap('3_incidents')
        g.goto(U + '#/cours/histoire/decisions'); g.wait_for_selector('.ha-dec'); t(g.locator('.ha-dec article').count() >= 25, f"{w} px : {g.locator('.ha-dec article').count()} décisions"); t(large(), f'{w} px : pas de débordement (décisions)'); cap('4_decisions')
        if w == 1280:
            g.goto(U + '#/cours/histoire/recherche'); g.wait_for_timeout(500); g.fill('input[type=search]', 'concorde gonesse'); g.wait_for_function("!document.querySelector('form button[type=submit]').disabled"); g.locator('form button[type=submit]').click(); g.wait_for_function("document.querySelectorAll('.ha-l').length>0", timeout=90000); t('CONCORDE' in g.inner_text('body').upper(), 'recherche dans toutes les années : Concorde, Gonesse'); cap('5_recherche')
        t(not er, f'{w} px : aucune erreur {er[:1]}'); c.close()
    b.close()
print(f'\n{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
