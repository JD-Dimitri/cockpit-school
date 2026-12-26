"""Coupes, couches en oignon et scanner : 10 appareils, chaque zone et chaque couche s'ouvrent. python3 tests/e2e_coupes.py (CAPTURES)"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/') + '/'; CAP = os.environ.get('CAPTURES'); ok = ko = 0
def t(c, m):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (1280, 360):
        c = b.new_context(viewport={'width': w, 'height': 900}); c.add_init_script('window.__PT_DEMO__=true'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        for a in ('a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'h125', 'r44', 's76', 'rafale'):
            z = 0; mal = []
            for v in ('milieu', 'roues', 'largeur', 'queue'):
                g.goto('about:blank'); g.goto(f'{U}#/cours/aeronef/{a}/coupes:{v}'); g.wait_for_selector('.cx-fiche'); P = g.locator('.cx .ae-puces button')
                for i in range(P.count()):
                    P.nth(i).click(); n = P.nth(i).inner_text().split('. ', 1)[1]
                    if g.locator('.cx-fiche h3').inner_text() != n or g.locator('.cx-z.sel').count() != 1 or len(g.locator('.cx-fiche p').inner_text()) < 5: mal.append(v + ' ' + n)
                    z += 1
                if CAP: P.nth(2).click(); g.locator('.cx').screenshot(path=f'{CAP}/cp_{w}_{a}_{v}.png')
            g.goto('about:blank'); g.goto(f'{U}#/cours/aeronef/{a}/coupes:oignon'); g.wait_for_selector('.cx-oi'); O = g.locator('.cx .ae-puces button'); k = 0; nO = O.count()
            for i in range(O.count()):
                O.nth(i).click(); L = g.locator('.cx-liste button').count(); k += L
                for j in range(L):
                    if g.locator('.cx-c.ote').count() != j or not g.locator('.cx-fiche h3').inner_text().startswith(f'Couche {j} : '): mal.append(f'oignon {i} {j}')
                    if j < L - 1: g.get_by_role('button', name='Retirer la couche').click()
                if CAP and i == 0: g.get_by_role('button', name='Remettre').click(click_count=1); g.get_by_role('button', name='Remettre').click(); g.get_by_role('button', name='Remettre').click(); g.locator('.cx').screenshot(path=f'{CAP}/cp_{w}_{a}_oignon.png')
            g.goto('about:blank'); g.goto(f'{U}#/cours/aeronef/{a}/coupes:scanner'); g.wait_for_selector('.cx-cur'); s = set(); ded = set()
            for q in range(60):
                s |= {x.split('. ', 1)[1] for x in g.locator('.cx-tr .ae-puces button').all_inner_texts()}
                for x in range(g.locator('.cx-tr .cx-liste, .cx-tr .ae-puces button').count() and g.locator('.cx-tr > div:not(.st-ded) .ae-puces button').count()):
                    g.locator('.cx-tr > div .ae-puces button').nth(x).click(); ded |= set(g.locator('.st-ded h3').all_inner_texts())
                    if CAP and 'À l\'intérieur : Toilettes' in ded and not os.path.exists(f'{CAP}/dw_{w}_{a}.png'): g.locator('.cx').screenshot(path=f'{CAP}/dw_{w}_{a}.png')
                if CAP and q == 9: g.locator('.cx').screenshot(path=f'{CAP}/cp_{w}_{a}_scanner.png')
                g.get_by_role('button', name='Tranche suivante').click()
            att = {'ligne': {'Cuisine (galley)', 'Toilettes', 'Siège passager'}, 'autre': set()}['ligne' if a in ('a320', 'a330', 'a350', 'b777') else 'autre'] | ({'Repos de l\'équipage'} if a in ('a330', 'a350', 'b777') else set())
            t({'À l\'intérieur : ' + x for x in att} <= ded and ded, f'{w} px, {a} : scanner, détail de {len(ded)} éléments {sorted(x[16:] for x in ded)}')
            t(not mal and z > 15 and k > 20 and len(s) >= 8, f'{w} px, {a} : {z} zones, {nO} objets, {k} couches, {len(s)} éléments vus au scanner {mal[:3]}'); t(g.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), f'{w} px, {a} : pas de débordement')
        t(not er, f'{w} px : aucune erreur {er[:1]}'); c.close()
    b.close()
print(f'\n{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
