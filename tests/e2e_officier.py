"""Module « Préparation scientifique officier » et lecteur PDF : chapitres, bouton compris / pas compris, rapport, volumes (demandes de l'auteur, 27/12/2026 08:35 et 08:38)."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8766/'; R = pathlib.Path(__file__).resolve().parents[1]; N = [0, 0]
def ok(c, t, d=''): N[bool(c)] += 1; print('OK   ' if c else 'ÉCHEC', t, '' if c else d)
with sync_playwright() as p:
    b = p.chromium.launch(); er = []
    for w in (360, 1200):
        cx = b.new_context(viewport={'width': w, 'height': 800}); cx.add_init_script('window.__PT_DEMO__=true'); g = cx.new_page(); g.on('pageerror', lambda e: er.append(str(e)[:200])); va = lambda h: (g.goto(U + '#/' + h), g.wait_for_timeout(1200))
        va('cours/officier'); A = json.loads((R / 'data/academy-5.json').read_text()); L = g.locator('a[href*="cours/"]').evaluate_all("a=>a.map(x=>x.getAttribute('href'))"); t = g.inner_text('main, #root')
        ok(all(m in t for m in ('Mathématiques', 'Physique', 'Chimie')), f'{w} px : les matières sont annoncées'); ok(g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 1, f'{w} px : pas de défilement horizontal')
        ok(len({h for h in L if '/' in h}) >= 50, f'{w} px : chapitres accessibles', len(set(L)))
        lien = next(h for h in L if h.count('/') >= 3 and 'volume' not in h); g.goto(U + lien); g.wait_for_timeout(1500); ok(len(g.inner_text('main, #root')) > 3000, f'{w} px : un chapitre est rédigé', lien)
        q = g.get_by_role('button', name='Pas compris'); ok(q.count() >= 1, f'{w} px : bouton « Pas compris »')
        if q.count(): q.first.click(); g.wait_for_timeout(300); va('cours/officier'); ok('pas compris' in g.inner_text('main, #root').lower(), f'{w} px : le rapport garde le chapitre à revoir')
        va('cours/pdf'); I = json.loads((R / 'data/pdf/index.json').read_text()); t = g.inner_text('main, #root'); m = [v['id'] for v in I if v['title'].split(' · ')[-1] not in t]; ok(not m, f'{w} px : les {len(I)} volumes sont dans le lecteur', m[:4])
    ok(not er, 'aucune erreur', er[:2]); b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
