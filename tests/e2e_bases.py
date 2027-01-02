"""Bases de lancement : Kourou et Kennedy, sur téléphone et PC ; chaque fusée citée a sa fiche, chaque source est dans la bibliographie (02/01/2027)."""
import json, pathlib, re, sys
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8766/'; CAP = sys.argv[2] if len(sys.argv) > 2 else ''; N = [0, 0]; R = pathlib.Path(__file__).resolve().parents[1]
def ok(c, t, d=''): N[bool(c)] += 1; print('OK   ' if c else 'ÉCHEC', t, '' if c else d)
T = (R / 'frontend/src/pages/Bases.tsx').read_text(); ids = {a['id'] for a in json.loads((R / 'data/aeronefs-monde.json').read_text())['aeronefs']}; S = {s['u'] for s in json.loads((R / 'frontend/src/sources.json').read_text())['s']}
f = set(re.findall(r"\['((?:arianespace|nasa|spacex)-[a-z0-9-]+)'", T)); ok(f and f <= ids, f'{len(f)} fusées ont une fiche', f - ids); u = set(re.findall(r"'(https://[^']+)'", T)); ok(u and u <= S, f'{len(u)} sources dans la bibliographie', u - S)
with sync_playwright() as p:
    b = p.chromium.launch(); er = []
    for w, ui in ((360, 'sombre'), (1200, 'clair')):
        c = b.new_context(viewport={'width': w, 'height': 800}); c.add_init_script(f"window.__PT_DEMO__=true;localStorage.setItem('cs-ui','{ui}')"); g = c.new_page(); g.on('pageerror', lambda e: er.append(str(e)[:200]))
        for h, m in (('', 'Starship'), ('/kourou', 'Portique mobile'), ('/kennedy', '3 664 883')):
            g.goto(U + '#/cours/bases' + h); g.wait_for_selector('.bl h1'); g.wait_for_timeout(400); x = g.locator('.bl').text_content(); ok(m in x and g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 1, f'{w} px : page {h or "/"}', x[:160])
            if CAP: g.screenshot(path=f'{CAP}/bases_{w}{h.replace("/", "_")}.png', full_page=True)
    ok(not er, 'aucune erreur', er[:2]); b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
