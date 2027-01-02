"""Cours développeur : vrais blocs de code, flèches rouges pointillées, points X, liens observés ou schémas (19/12/2026)."""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from serveur_simule import serveur
ROOT = pathlib.Path(__file__).resolve().parent.parent; URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = ROOT / 'tests/out'; OUT.mkdir(exist_ok=True); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d)
D = json.loads((ROOT / 'backend/content/developpeur/cours.json').read_text(encoding='utf-8'))
faux = [k for k, b in D['blocs'].items() if '\n'.join((ROOT / b['fichier']).read_text(encoding='utf-8').split('\n')[b['de'] - 1:b['a']]).replace(' ', '').find(b['code'].replace(' ', '')) < 0]
ok(not faux, f'{len(D["blocs"])} blocs identiques au code source, aux lignes annoncées', faux)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((1366, 900), (390, 844)):
        c = b.new_context(viewport={'width': w, 'height': h}); serveur(c, admin=True); pg = c.new_page(); E = []; pg.on('pageerror', lambda e: E.append(str(e)))
        pg.goto(URL + '#/cours'); pg.wait_for_selector('.foot'); pg.locator('.foot .ft-admin').click(); pg.locator('.admin .dev-o a', has_text='Cours développeur').click(); pg.wait_for_selector('.cd section')
        ok(pg.locator('.cd section').count() == 5, f'{w} px : cinq chaînes dans Admin → Documentation'); mauvais = []
        for ch in D['chaines']:
            s = pg.locator(f'[data-chaine="{ch["id"]}"]')
            for i, l in enumerate(ch['liens']):
                s.locator('.cd-n button').nth(i).click(); bl = s.locator('.cd-b'); ids = [bl.nth(j).get_attribute('data-bloc') for j in (0, 1)]
                txt = s.inner_text(); m = s.locator('mark').count()
                if ids != [l['de'], l['vers']] or l['explication'] not in txt or (m < 2 if l['statut'] == 'observé' else m > 0) or D['blocs'][l['de']]['fichier'] not in txt: mauvais.append((ch['id'], i, ids, m))
        ok(not mauvais, f'{w} px : chaque X montre ses deux blocs, fichier, lignes, données et explication ; nom commun surligné si le lien est observé', mauvais)
        st = pg.evaluate("(()=>{const f=document.querySelector('.cd-fl'),s=getComputedStyle(f,'::before');return [s.borderTopStyle,s.borderLeftStyle,s.borderTopColor,s.borderLeftColor]})()"); ok('dashed' in st[:2] and 'rgb(255, 90, 78)' in st[2:], f'{w} px : flèche rouge et pointillée', st)
        o = pg.evaluate('document.documentElement.scrollWidth-innerWidth'); ok(o <= 1, f'{w} px : pas de défilement horizontal', o); pg.evaluate("document.querySelector('[data-chaine=react]').scrollIntoView()"); pg.screenshot(path=str(OUT / f'coursdev_{w}.png'))
        pg.locator('.back').first.click(); pg.wait_for_timeout(300); ok(pg.evaluate('location.hash') == '#/admin', f'{w} px : Retour'); ok(not E, f'{w} px : aucune erreur', E[:2]); c.close()
    b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
