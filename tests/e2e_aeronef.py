"""Cours « Présentation générale de l'aéronef » : dix appareils, cinq parties, ordinateur et téléphone. Servir frontend/dist sur 8766 (URL)."""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('URL', 'http://localhost:8766/'); ok = ko = 0
def t(c, m):
    global ok, ko
    if c: ok += 1; print('✔', m)
    else: ko += 1; print('✘', m)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (1280, 360):
        c = b.new_context(viewport={'width': w, 'height': 800}); c.add_init_script('window.__PT_DEMO__=true'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.goto(U + '#/cours/aeronef'); g.wait_for_selector('.ae-cartes'); t(g.locator('.ae-cartes a').count() == 10 and g.locator('.ae-fam').count() == 4, f'{w} px : 10 aéronefs, familles séparées')
        for a in ('a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'h125', 'r44', 's76', 'rafale'):
            r = []
            for m in ('vues', 'equipements', 'inverse', 'cabine', 'ordre'):
                g.goto(U + f'#/cours/aeronef/{a}/{m}'); g.wait_for_selector(f'.ae-m a[href$="{a}/{m}"][aria-current]'); g.wait_for_timeout(150); r.append(g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 1)
                if m == 'equipements':
                    for z in range(1, 6): g.locator('.ae-zs button').nth(z - 1).click(); g.locator('.ae-b').first.click(); r.append(g.locator('.ae-fiche dt').count() == 6)
                    g.wait_for_timeout(350); r.append(g.locator('.av-fil.on').count() > 0)
                if m == 'inverse': g.locator('.ae-puces button').nth(7).click(); r.append(g.locator('.ae-b.rouge').count() > 0)
                if m == 'ordre':
                    n = g.locator('.ae-ph-n button').count(); vus = 0
                    for k in range(n): g.locator('.ae-ph-n button').nth(k).click(); r.append(g.locator('.ae-b.rouge').count() > 0); vus += 1
                    r.append(vus == n)
            t(all(r), f'{w} px, {a} : cinq parties, zones 1 à 5, fiche, effet, sens inverse, phases {r if not all(r) else ""}')
        g.goto(U + '#/cours/aeronef/a320/ordre:1'); g.wait_for_selector('.ae-doc tr.sel'); g.wait_for_timeout(300); t(g.locator('.ae-ecr tr.sel').inner_text().split() == ['FROM', '/', 'TO', 'KJFK', '/', 'LFPG'] and g.locator('.ae-lien path').count() >= 1, f'{w} px : la valeur du document arrive dans la bonne case, avec la flèche')
        g.goto(U + '#/cours/aeronef/a320/equipements:tcas'); g.wait_for_selector('.ae-fiche'); g.get_by_text("Voir l'année 1986").click(); g.wait_for_timeout(500); t('/cours/histoire/XA-JED' in g.url, f'{w} px : l\'origine mène à la bonne année de l\'Histoire')
        t(not er, f'{w} px : aucune erreur {er[:2]}'); c.close()
    b.close()
print(f'\n{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
