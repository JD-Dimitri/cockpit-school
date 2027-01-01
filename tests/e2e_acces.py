"""F41 : sans compte, seuls l'accueil public et les pages du compte s'ouvrent ; après connexion, tout est accessible.

Serveur Symfony SIMULÉ (tests/serveur_simule.py) : le vrai contrôle d'accès est fait par Symfony
(access_control, testé par PHPUnit : DataControllerTest::testEverythingButAccountPagesNeedsLogin).
Version autonome (FRONT_URL=file://…) : « démonstration hors ligne », tout ouvert avec un bandeau.
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from serveur_simule import serveur

URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
ROOT = pathlib.Path(__file__).resolve().parent.parent
CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
THREE = os.environ.get('THREE_PATH', str(ROOT.parent / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
OUT = pathlib.Path(__file__).resolve().parent / 'out'; OUT.mkdir(exist_ok=True)
checks = []
def check(name, cond, detail=''):
    checks.append(bool(cond)); print(('✔ ' if cond else '✘ ') + name + (f' — {detail}' if detail and not cond else ''))

RESERVE = ['parcours', 'simulateur', 'cours/p1/avion', 'appareils/a320', 'missions', 'aeroports', 'trafic', 'imprimer/p1']
protected_req = lambda u: '/api/data/' in u or '/api/moteur' in u or '/data/' in u or '/legacy/' in u

with sync_playwright() as p:
    if URL.startswith('file:'):
        b = p.chromium.launch(); pg = b.new_page()
        pg.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        pg.goto(URL + '#/parcours'); pg.wait_for_selector('.pcard')
        check('autonome : bandeau « démonstration hors ligne »', 'démonstration hors ligne' in pg.inner_text('.demo'))
        # menu du 22/12/2026 (décision de l'auteur, 21:45) : Entrée, Cours, Simulateur, Contact, compte
        check('autonome : menu complet', pg.locator('header nav a').count() == 6)
        b.close()
    else:
        for W, H, tag in ((1280, 800, 'pc'), (390, 844, 'tel')):
            b = p.chromium.launch(); ctx = b.new_context(viewport={'width': W, 'height': H})
            ctx.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
            # three.js r128 (même fichier que le CDN) servi localement : cdnjs n'est pas joignable d'ici
            ctx.route(CDN, lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
            ctx.route('https://aviationweather.gov/**', lambda r: r.abort())
            etat = serveur(ctx, connecte=False)
            pg = ctx.new_page(); reqs = []; errs = []
            pg.on('request', lambda r: reqs.append(r.url)); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(URL + '#/'); pg.wait_for_selector('.welcome')
            check(f'[{tag}] hors connexion : accueil public (présentation, sans simulateur)', 'Créer un compte' in pg.locator('.welcome .cta').text_content() and pg.locator('iframe').count() == 0)
            nav = [a.strip() for a in pg.locator('header nav a').all_text_contents()]
            # 22/12/2026 (auteur, 21:45) : l'Entrée (introduction) et Contact (suggestions) sont ouverts sans compte
            # 23/12/2026 (GO_PUBLIC_DEMO) : lien « Démo » ajouté au menu public — démonstration ouverte sans compte
            check(f'[{tag}] hors connexion : menu de l\'auteur (01/01/2027), dans l\'ordre', nav == ['Entrée', "L'Équipe", 'Cours', 'Simulateur', 'Contact', 'Connexion'], str(nav))
            check(f'[{tag}] hors connexion : Démo et inscription gardées en pied de page', pg.locator('.foot a[href="#/demo"]').count() == 1 and pg.locator('.foot a[href="#/inscription"]').count() == 1)
            pg.screenshot(path=str(OUT / f'pro_accueil_public_{tag}.png'), full_page=True)
            for r in RESERVE:
                pg.goto(URL + '#/' + r); pg.wait_for_url('**#/connexion', timeout=5000)
                pg.wait_for_selector('#login-email')
            check(f'[{tag}] hors connexion : {len(RESERVE)} pages réservées → page de connexion', True)
            check(f'[{tag}] hors connexion : aucune donnée ni moteur demandés', not [u for u in reqs if protected_req(u)], str([u for u in reqs if protected_req(u)][:3]))
            pg.goto(URL + '#/mot-de-passe-oublie'); ok1 = pg.wait_for_selector('#fg-email') is not None
            pg.goto(URL + '#/inscription'); ok2 = pg.wait_for_selector('#reg-name') is not None
            check(f'[{tag}] mot de passe oublié et inscription restent ouverts', ok1 and ok2 and '#/inscription' in pg.url)
            # connexion → retour à la page demandée
            pg.goto(URL + '#/cours/p1/avion'); pg.wait_for_url('**#/connexion')
            pg.fill('#login-email', 'eleve@example.org'); pg.fill('input[name=password]', 'Vol2026secret'); pg.click('button[type=submit]')
            pg.wait_for_url('**#/cours/p1/avion'); pg.wait_for_selector('.titlebar')
            check(f'[{tag}] connexion → retour à la page demandée (cours p1)', "L'avion et ses parties" in pg.inner_text('main'))
            nav = [a.strip() for a in pg.locator('header nav a').all_text_contents()]
            # 22/12/2026 (auteur, 21:45) : ENTRÉE · COURS · SIMULATEUR · CONTACT · compte
            check(f'[{tag}] connecté : menu complet et nom de l\'élève', nav[:5] == ['Entrée', "L'Équipe", 'Cours', 'Simulateur', 'Contact'] and len(nav) == 6 and nav[-1].endswith('Élève test'), str(nav))
            n_moteur = len([u for u in reqs if u.endswith('/api/moteur')])
            pg.goto(URL + '#/simulateur'); pg.wait_for_selector('.sim iframe')
            pg.wait_for_timeout(500)
            check(f'[{tag}] connecté : simulateur chargé depuis le serveur (/api/moteur)', len([u for u in reqs if u.endswith('/api/moteur')]) > n_moteur and pg.locator('.sim iframe').get_attribute('srcdoc') is not None)
            pg.goto(URL + '#/'); pg.wait_for_selector('.page h1')
            check(f'[{tag}] connecté : accueil complet', pg.locator('.welcome').count() == 0)
            # déconnexion
            pg.goto(URL + '#/connexion'); pg.click('text=Se déconnecter'); pg.wait_for_selector('.welcome')
            pg.goto(URL + '#/missions'); pg.wait_for_url('**#/connexion')
            check(f'[{tag}] déconnexion : retour à l\'accueil public, pages de nouveau fermées', not etat['connecte'])
            check(f'[{tag}] aucune erreur JavaScript', not errs, '; '.join(errs[:2]))
            b.close()
        # sans serveur du tout : rien ne s'ouvre, message clair à la connexion
        b = p.chromium.launch(); pg = b.new_page(); reqs = []
        pg.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        pg.on('request', lambda r: reqs.append(r.url))
        pg.goto(URL + '#/simulateur'); pg.wait_for_url('**#/connexion'); pg.wait_for_selector('.notice')
        check('sans serveur : simulateur fermé, « serveur pas joignable » à la connexion', 'pas joignable' in pg.inner_text('.notice'))
        check('sans serveur : aucune donnée ni moteur chargés', not [u for u in reqs if protected_req(u)])
        b.close()
print(f'{sum(checks)}/{len(checks)} vérifications')
sys.exit(0 if all(checks) else 1)
