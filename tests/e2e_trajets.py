"""Trajets du code (24/12/2026) : schéma animé projet → écran → frontend → backend → base → écran, pour toutes les pages et la 3D.
Chaque trajet est parcouru étape par étape sur PC et téléphone : fichier, extrait, flèche présente et dans le cadre, sens, écran final."""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from serveur_simule import serveur
ROOT = pathlib.Path(__file__).resolve().parent.parent; URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = ROOT / 'tests/out'; OUT.mkdir(exist_ok=True); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d)
D = json.loads((ROOT / 'backend/content/developpeur/cours.json').read_text(encoding='utf-8')); T = D['trajets']
ETAT = """()=>{const q=s=>document.querySelector('.tj '+s),s=q('.tj-s').getBoundingClientRect(),a=q('.tj-a'),r=a&&a.getBoundingClientRect();
 return {fic:q('.tj-f.on')?.textContent,chemin:q('.tj-x .cd-f code').textContent,txt:q('.tj-tx').textContent,mark:document.querySelectorAll('.tj-x pre mark').length,a:!!a,vert:!!q('.tj-a.v'),anim:a&&getComputedStyle(a).animationName,
 dedans:r&&r.left>=s.left-4&&r.right<=s.right+4&&r.top>=s.top-28&&r.bottom<=s.bottom+4,long:a&&a.getTotalLength(),ligne:!!q('.tj-l'),m:q('.tj-m').textContent,ok:!!q('.tj-m.ok'),large:document.documentElement.scrollWidth-innerWidth}}"""
RANG = 'PEFBD'
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((1366, 900), (390, 844)):
        c = b.new_context(viewport={'width': w, 'height': h}); serveur(c, admin=True); pg = c.new_page(); E = []; pg.on('pageerror', lambda e: E.append(str(e)))
        pg.goto(URL + '#/admin/documentation/cours'); pg.wait_for_selector('.tj'); mauvais = []; n = 0
        ok(pg.locator('.tj-q option').count() == len(T), f'{w} px : {len(T)} trajets proposés')
        for t in T:
            pg.locator('.tj-q select').select_option(t['id'])
            for i, e in enumerate(t['etapes']):
                pg.locator('.tj-n button').nth(i).click(); s = pg.evaluate(ETAT); f = D['blocs'][e['bloc']]['fichier']; n += 1; fin = i == len(t['etapes']) - 1
                ret = e['de'] != 'P' and RANG.index(e['vers']) < RANG.index(e['de'])
                if not (s['fic'] == f.split('/')[-1] and s['chemin'] == f and s['txt'] == e['texte'] and bool(s['mark']) == bool(e['preuve']) and s['a'] and s['dedans'] and s['long'] > 14 and s['ligne'] and s['anim'] == 'tj-av'
                        and s['vert'] == ret and s['m'] == (t['apres'] if fin else t['avant']) and s['ok'] == fin and s['large'] <= 1): mauvais.append((t['id'], i + 1, s))
        ok(not mauvais, f'{w} px : {n} étapes, chacune avec son fichier, son extrait, sa flèche animée dans le cadre et le bon sens', mauvais[:3])
        for route, tid in (('contact', 'contact'), ('cours/maths', 'feuilles'), ('cours/p1/avion', 'cours'), ('cours/meteo', 'cours'), ('trafic/LFPG', 'trafic'), ('', 'entree')):
            pg.goto(URL + '#/' + route); pg.wait_for_selector('.foot'); pg.wait_for_timeout(150); ok(pg.locator('.foot .ft-code').count() == 0, f'{w} px : #/{route}, pas de lien vers le code en pied de page'); pg.goto(URL + '#/admin'); pg.locator('.dev-der').click(); pg.wait_for_selector('.tj')
            ok(pg.locator('.tj').get_attribute('data-trajet') == tid, f'{w} px : code de la dernière page ouverte, depuis Admin : #/{route} → {tid}', pg.locator('.tj').get_attribute('data-trajet'))
        pg.locator('.tj-q select').select_option('contact'); pg.clock.install(); pg.locator('.tj-c .go').click()
        for _ in range(12): pg.clock.run_for(9000); pg.wait_for_timeout(30)
        ok(pg.locator('.tj-m.ok').count() == 1 and 'revoir' in pg.locator('.tj-c .go').inner_text().lower(), f'{w} px : Lecture va seule jusqu\'à l\'écran final, puis propose Revoir')
        ok(not E, f'{w} px : aucune erreur', E[:2]); c.close()
    c = b.new_context(reduced_motion='reduce'); serveur(c, admin=True); pg = c.new_page(); pg.goto(URL + '#/admin/documentation/cours/boucle'); pg.wait_for_selector('.tj-a', state='attached')
    ok(pg.evaluate("getComputedStyle(document.querySelector('.tj-a')).animationName") == 'none', 'mouvement réduit : flèche fixe'); b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
