"""Encyclopédie des aéronefs : liste, recherche, filtres, fiches, jauges ; un aéronef recensé n'est jamais annoncé comme modélisé (27/12/2026)."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8766/'; CAP = sys.argv[2] if len(sys.argv) > 2 else ''; N = [0, 0]
D = json.loads((pathlib.Path(__file__).resolve().parents[1] / 'data/aeronefs-monde.json').read_text()); A = D['aeronefs']
def ok(c, t, d=''): N[bool(c)] += 1; print('OK   ' if c else 'ÉCHEC', t, '' if c else d)
with sync_playwright() as p:
    b = p.chromium.launch(); er = []
    for w, ui in ((360, 'sombre'), (1200, 'clair')):
        cx = b.new_context(viewport={'width': w, 'height': 800}); cx.add_init_script(f"window.__PT_DEMO__=true;localStorage.setItem('cs-ui','{ui}')"); g = cx.new_page(); g.on('pageerror', lambda e: er.append(str(e)[:200]))
        va = lambda h: (g.goto(U + '#/' + h), g.wait_for_timeout(1200)); n = lambda: g.inner_text('.reg-n'); va('cours/aeronefs')
        ok(n() == f'{len(A)} aéronefs', f'{w} px : tous les aéronefs sont comptés', n()); ok(g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 1, f'{w} px : pas de défilement horizontal')
        if CAP: g.screenshot(path=f'{CAP}/registre_{w}.png')
        g.fill('.reg-o input', 'concorde'); g.wait_for_timeout(200); ok(g.locator('.reg-l li').count() == 1, f'{w} px : recherche par nom'); g.fill('.reg-o input', 'zzz'); g.wait_for_timeout(200); ok('Aucun' in n(), f'{w} px : recherche sans résultat expliquée'); g.fill('.reg-o input', '')
        S = g.locator('.reg-o select'); S.nth(0).select_option('pionnier'); g.wait_for_timeout(200); k = sum(a['c'] == 'pionnier' for a in A); ok(g.locator('.reg-l li').count() == k, f'{w} px : filtre par catégorie'); S.nth(0).select_option('')
        S.nth(1).select_option('fonctionnel'); g.wait_for_timeout(200); ok(g.locator('.reg-l li').count() == 10, f'{w} px : dix aéronefs pilotables, pas un de plus', g.locator('.reg-l li').count())
        va('cours/aeronefs/boeing-777-300er'); t = g.inner_text('.reg-f'); ok("validation visuelle de l'auteur" in t and g.locator('.reg-f a.btn').count() == 3, f'{w} px : fiche du 777, validation indiquée')
        if CAP: g.screenshot(path=f'{CAP}/registre_fiche_{w}.png')
        va('cours/aeronefs/safran-patroller'); t = g.inner_text('.reg-f'); ok('Caractéristiques sourcées' in t and '8,50 m' in t and 'Recensé' in t and g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 1, f'{w} px : drone, caractéristiques et sources', t[:200])
        for k in ('lanceur', 'spatial', 'drone'): va('cours/aeronefs'); g.locator('.reg-o select').nth(1).select_option(''); g.locator('.reg-o select').nth(0).select_option(k); g.wait_for_timeout(200); ok(n().split()[0] == str(sum(a['c'] == k for a in A)) and n().split()[0] != '0', f'{w} px : catégorie {k}', n())
        va('cours/aeronefs/airbus-a380-800'); t = g.inner_text('.reg-f'); ok('Recensé' in t and 'Modèle extérieur\nà faire' in t and g.locator('.reg-f a.btn').count() == 1, f"{w} px : l'A380 est seulement recensé", t[:300])
    ok(not er, 'aucune erreur', er[:2]); b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
