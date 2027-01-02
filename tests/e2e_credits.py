"""Page « Crédits et licences » (auteur, 27/12/2026 13:11) : publique, complète, lisible sur téléphone, présente dans la démonstration.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_credits.py ; CAPTURES=dossier"""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from serveur_simule import serveur
R = pathlib.Path(__file__).resolve().parent.parent; U = os.environ.get('FRONT_URL', 'http://localhost:8766/'); D = json.loads((R / 'frontend/src/credits.json').read_text(encoding='utf-8')); CAP = os.environ.get('CAPTURES'); ok = []
def t(c, n, d=''): ok.append(bool(c)); print(('OK    ' if c else 'ÉCHEC ') + n, '' if c else d)
with sync_playwright() as p:
    b = p.chromium.launch()
    for l, h, ui in ((390, 844, 'sombre'), (1280, 800, 'clair')):
        c = b.new_context(viewport={'width': l, 'height': h}); serveur(c, connecte=False); er = []; g = c.new_page(); g.on('pageerror', lambda e: er.append(str(e)[:150]))
        g.goto(U); g.wait_for_selector('.ft-liens'); g.evaluate("u=>localStorage.setItem('cs-ui',u)", ui); g.locator('.ft-liens a[href="#/credits"]').click(); g.wait_for_selector('.credits h1')
        t(g.url.endswith('#/credits'), f'{l} : page ouverte sans compte depuis le pied de page', g.url)
        x = g.locator('.credits').inner_text(); m = [r['nom'] for r in D['ressources'] if r['nom'] not in x or r['auteur'] not in x] + [q['titre'] for q in D['photos'] if q['titre'] not in x]
        t(not m, f'{l} : {len(D["ressources"])} ressources et {len(D["photos"])} photos affichées', str(m[:3]))
        t(g.evaluate('()=>document.documentElement.scrollWidth<=innerWidth'), f'{l} : rien ne déborde'); t(not er, f'{l} : aucune erreur', str(er))
        if CAP: g.evaluate('()=>scrollTo(0,0)'); g.wait_for_timeout(500); g.screenshot(path=f'{CAP}/credits_{l}.png'); g.locator('#cr-cartes').scroll_into_view_if_needed(); g.evaluate("()=>document.getElementById('cr-cartes').scrollIntoView()"); g.wait_for_timeout(300); g.screenshot(path=f'{CAP}/credits_{l}_b.png')
        c.close()
    b.close()
print(f'{sum(ok)}/{len(ok)} vérifications'); sys.exit(0 if all(ok) else 1)
