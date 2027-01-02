"""Espaces Développeur et Admin, bouton « ← Retour » (demandes de l'auteur, 19/12/2026).

Admin → Documentation (24/12/2026 19:01) : « Comment ce projet a été réalisé ? » (17 parties) et Cours développeur ; COURS = aviation seulement.
Admin : seulement e-mail, prénom, date d'inscription ; un élève est refusé (403), documentation comprise ; anciennes adresses renvoyées.
Retour : sur toutes les pages sauf l'accueil ; page précédente du site, ou niveau au-dessus si la page est ouverte directement.
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from serveur_simule import serveur

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
AUTONOME = URL.startswith('file:')
OUT = ROOT / 'tests/out'; OUT.mkdir(exist_ok=True)
checks = []
def check(name, cond, detail=''):
    checks.append(bool(cond)); print(('✔ ' if cond else '✘ ') + name + (f' — {detail}' if detail and not cond else ''))

with sync_playwright() as p:
    b = p.chromium.launch()
    if not AUTONOME:
        app = ''.join(f.read_text(encoding='utf-8') for f in [ROOT / 'frontend/dist/app.js', *(ROOT / 'frontend/dist/m').glob('*.js')])
        check('le texte de la documentation n\'est pas dans le code de l\'interface (servi par l\'API seulement)', 'Le volet entrepreneurial' not in app)
        c = b.new_context(viewport={'width': 1280, 'height': 800}); serveur(c, admin=False); pg = c.new_page()
        pg.goto(URL + '#/parcours'); pg.wait_for_selector('.top nav a')
        # 22/12/2026 (auteur, 21:45) : le lien Admin est en pied de page
        check('élève : pas de lien « Admin » (menu ni pied de page)', pg.locator('.top nav a[href="#/admin"], .foot a[href="#/admin"]').count() == 0)
        pg.goto(URL + '#/admin'); pg.wait_for_timeout(800)
        check('élève : #/admin → « Espace réservé aux administrateurs »', 'réservé aux administrateurs' in pg.locator('main').inner_text())
        check('élève : aucun lien vers le cours développeur ni la documentation', pg.locator('a[href*="developpeur"], a[href*="documentation"], .ft-code').count() == 0)
        for r in ('developpeur', 'cours/developpeur', 'admin/documentation', 'admin/documentation/cours/contact'):
            pg.goto(URL + '#/' + r); pg.wait_for_timeout(500); check(f'élève : #/{r} refusé', 'réservé aux administrateurs' in pg.locator('main').inner_text() and pg.locator('.dev-doc').count() == 0)
        st = pg.evaluate("Promise.all(['doc','cours'].map(x=>fetch('/api/developpeur/'+x).then(r=>r.status)))"); check('élève : 403 sur /api/developpeur/doc et /cours', st == [403, 403], str(st))
        for r in ('cours', 'cours/p1', 'cours/meteo', 'cours/histoire'):
            pg.goto(URL + '#/' + r); pg.wait_for_timeout(500); check(f'COURS (#/{r}) : aviation seulement', 'Cours développeur' not in pg.locator('main').inner_text())
        c.close()
        c = b.new_context(); serveur(c, connecte=False); pg = c.new_page(); pg.goto(URL); pg.wait_for_selector('.foot')
        check('visiteur : pas de lien vers la documentation', pg.locator('.foot .ft-code, .foot .ft-admin').count() == 0)
        pg.goto(URL + '#/inscription'); pg.wait_for_selector('.back'); pg.locator('.back').first.click(); pg.wait_for_timeout(400)
        check('visiteur : Retour fonctionne aussi sur la page d\'inscription', pg.evaluate('location.hash') in ('', '#/'), pg.evaluate('location.hash')); c.close()
    for w, h in ((1280, 800), (390, 844)):
        c = b.new_context(viewport={'width': w, 'height': h})
        if not AUTONOME: serveur(c, admin=True)
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        tag = ('autonome' if AUTONOME else 'administrateur') + f' ({w} px)'
        # 22/12/2026 22:07 (auteur) : sur téléphone, le menu est dans un panneau fermé par défaut (« ☰ Menu ») : liens présents, pas visibles
        pg.goto(URL + '#/parcours'); pg.wait_for_selector('.top nav a', state='attached')
        link = pg.locator('.foot a[href="#/admin"]'); check(f'{tag} : lien « Admin » en pied de page (décision du 22/12/2026)', link.count() == 1 and pg.locator('.top nav a[href="#/admin"]').count() == 0)
        link.click(); pg.wait_for_selector('.admin h1'); pg.wait_for_timeout(400); txt = pg.locator('main').inner_text()
        check(f'{tag} : Admin → Documentation : deux entrées', [x.strip() for x in pg.locator('.admin .dev-o a').all_inner_texts()] == ['Comment ce projet a été réalisé ?', 'Cours développeur'])
        check(f'{tag} : maintenance annoncée « à venir », sans faux bouton', 'À venir' in txt and pg.locator('.admin button').count() == 0)
        if AUTONOME: check(f'{tag} : liste des élèves annoncée comme indisponible hors ligne', 'pas dans la version hors ligne' in txt)
        else:
            check(f'{tag} : trois colonnes seulement (e-mail, prénom, date)', [x.strip().lower() for x in pg.locator('.admin th').all_inner_texts()] == ['e-mail', 'prénom', "date d'inscription"], str(pg.locator('.admin th').all_inner_texts()))
            check(f'{tag} : élève listé', 'eleve@example.org' in txt and '18/12/2026' in txt)
            pg.locator('.admin input').fill('admin@'); check(f'{tag} : recherche', pg.locator('.admin tbody tr').count() == 1)
        pg.screenshot(path=str(OUT / f'admin_{w}.png'))
        pg.locator('.admin .dev-o a[href="#/admin/documentation"]').click(); pg.wait_for_selector('.dev-doc h1')
        t = pg.locator('.dev-doc h1').inner_text(); n = pg.locator('.dev-doc h2').count()
        check(f'{tag} : Documentation « Comment ce projet a été réalisé ? », 17 parties', t == 'Comment ce projet a été réalisé ?' and n == 17, f'{t} / {n}')
        txt = pg.locator('.dev-doc').inner_text()
        check(f'{tag} : tout le bloc est présent (3D, météo, tests, entrepreneurial, commandes, glossaire)', all(k in txt for k in ('Scène', 'Caméra', 'requestAnimationFrame', 'brkEff', 'OpenSky', 'PHPUnit', 'Le volet entrepreneurial', 'app:admin:create', 'RGPD')))
        y0 = pg.evaluate('scrollY'); pg.locator('.dev-doc .toc a', has_text='Glossaire').click(); pg.wait_for_timeout(900)
        check(f'{tag} : le sommaire fait défiler jusqu\'à la partie, l\'adresse reste #/admin/documentation', pg.evaluate('scrollY') > y0 + 500 and pg.evaluate('location.hash') == '#/admin/documentation')
        pg.evaluate('scrollTo(0,0)'); pg.screenshot(path=str(OUT / f'developpeur_{w}.png'))
        # Retour : historique du site, dans l'ordre
        pg.locator('.back').first.click(); pg.wait_for_timeout(400); a1 = pg.evaluate('location.hash')
        pg.locator('.back').first.click(); pg.wait_for_timeout(400); a2 = pg.evaluate('location.hash')
        check(f'{tag} : Retour remonte page par page (Documentation → Admin → Parcours)', (a1, a2) == ('#/admin', '#/parcours'), str((a1, a2)))
        for r, v in (('developpeur', '#/admin/documentation'), ('cours/developpeur', '#/admin/documentation/cours'), ('cours/developpeur/contact', '#/admin/documentation/cours/contact')):
            pg.goto(URL + '#/' + r); pg.wait_for_timeout(500); check(f'{tag} : ancienne adresse #/{r} → {v}', pg.evaluate('location.hash') == v, pg.evaluate('location.hash'))
        manque, large = [], []
        for r in ('simulateur', 'cours', 'cours/p1', 'parcours', 'missions', 'aeroports', 'appareils', 'trafic', 'connexion', 'admin', 'admin/documentation', 'profil'):
            pg.goto(URL + '#/' + r); pg.wait_for_timeout(500); e = pg.locator('.retour-page .back').first
            if not (e.count() == 1 and e.is_visible()): manque.append(r)
            o = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
            if o > 1: large.append((r, o))
        check(f'{tag} : Retour visible sur les 12 pages', not manque, str(manque)); check(f'{tag} : pas de défilement horizontal', not large, str(large))
        pg.goto(URL + '#/'); pg.wait_for_timeout(300); check(f'{tag} : pas de Retour sur l\'accueil', pg.locator('.back').count() == 0)
        q = c.new_page(); q.goto(URL + '#/cours/p1'); q.wait_for_selector('.back'); q.wait_for_timeout(600); h0 = q.evaluate('location.hash'); q.locator('.back').first.click(); q.wait_for_timeout(500)
        check(f'{tag} : page ouverte directement → Retour remonte d\'un niveau sans quitter le site', q.evaluate('location.hash') == '#/cours', h0 + ' → ' + q.evaluate('location.hash'))
        check(f'{tag} : aucune erreur JavaScript', not errs, str(errs[:2])); c.close()
    b.close()

print(f'{sum(checks)}/{len(checks)} vérifications')
sys.exit(0 if all(checks) else 1)
