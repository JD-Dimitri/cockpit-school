"""Site découpé (auteur, 27/12/2026 08:05) : l'accueil ne télécharge que ce qu'il lui faut, une seule langue à la fois, les modèles 3D
seulement dans le simulateur ; et la version autonome (un seul fichier) s'ouvre toujours sans serveur ni réseau.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_decoupage.py [version autonome .html]"""
import os, re, sys, pathlib
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); AUTO = sys.argv[1] if len(sys.argv) > 1 else None
ok = []
def check(n, c, d=''): ok.append(bool(c)); print(('✔ ' if c else '✘ ') + n + (f' — {d}' if d else ''), flush=True)
GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
PAGES = ['cours', 'cours/plan', 'cours/documentaire', 'cours/tour', 'cours/ecoute', 'cours/calculs', 'cours/histoire', 'cours/aeronef', 'cours/ateliers', 'cours/labo', 'cours/notions', 'cours/anatomie', 'cours/extreme',
         'cours/meteo', 'cours/pdf', 'contact', 'accueil', 'appareils', 'missions', 'aeroports', 'trafic', 'parcours', 'profil', 'demo', 'admin', 'connexion', 'inscription']
def moteur(pg):
    """Attend les personnages 3D dans le cadre du simulateur ; rend leur état (2 = chargés)."""
    for _ in range(90):
        for f in pg.frames[1:]:
            try:
                st = f.evaluate("window.__PS_HUMAN__ ? (__PS_HUMAN__.load(), __PS_HUMAN__.H.st) : 0")
                if st in (2, -1): return st, f
            except Exception: pass
        pg.wait_for_timeout(1000)
    return 0, None
with sync_playwright() as p:
    b = p.chromium.launch(args=GL)
    c = b.new_context(viewport={'width': 412, 'height': 900}, locale='fr-FR'); c.add_init_script("window.__PT_DEMO__=true"); pg = c.new_page()
    T = pathlib.Path(__file__).parent.parent / 'frontend/node_modules/three/build/three.min.js'   # même version que le CDN (r128)
    if T.exists(): c.route('**/cdnjs.cloudflare.com/**three.min.js', lambda r: r.fulfill(path=str(T), content_type='application/javascript'))
    vus, err, rate = [], [], []
    def rep(r):
        n = r.url.replace(URL, '')
        if r.url.startswith(URL):
            vus.append(n.split('?')[0])
            if r.status >= 400 and not n.startswith('api/'): rate.append(n)
    pg.on('response', rep); pg.on('pageerror', lambda e: err.append(str(e)[:160]))
    pg.goto(URL); pg.wait_for_selector('.foot'); pg.wait_for_timeout(1500)
    code = [v for v in set(vus) if v.endswith('.js')]; poids = sum((pathlib.Path(__file__).parent.parent / 'frontend/dist' / v).stat().st_size for v in code)
    check('accueil : moins de 1,5 Mo de code (19,8 Mo avant le découpage)', 0 < poids < 1.5e6, f'{poids / 1e6:.2f} Mo en {len(code)} fichiers')
    check('accueil : ni modèle 3D, ni simulateur, ni dictionnaire', not [v for v in vus if v.endswith('.glb') or re.search(r'm/(en|de|it|es|ja|ar|Simulator|Courses)-', v)])
    n0 = len(vus); pg.evaluate("localStorage.setItem('cs-lang','en')"); pg.goto(URL + '#/contact'); pg.reload(); pg.wait_for_selector('.foot'); pg.wait_for_timeout(1500)
    dic = sorted({m.group(1) for v in vus[n0:] if (m := re.search(r'm/(en|de|it|es|ja|ar)-', v))}); check('anglais choisi : un seul dictionnaire téléchargé', dic == ['en'], str(dic))
    pg.evaluate("localStorage.setItem('cs-lang','fr')"); pg.goto(URL); pg.reload(); pg.wait_for_selector('.foot'); vide = []
    for r in PAGES:
        pg.goto(URL + '#/' + r)
        try: pg.wait_for_function("(() => { const m = document.querySelector('main'); return m && m.innerText.trim().length > 60 && !/^\\s*Chargement/.test(m.innerText); })()", timeout=20000)
        except Exception: vide.append(r)
    check(f'{len(PAGES)} pages chargées à la demande s\'affichent', not vide, ', '.join(vide))
    pg.goto(URL + '#/simulateur'); st, f = moteur(pg); check('simulateur : personnages 3D lus dans des fichiers séparés', st == 2 and any(v.endswith('.glb') for v in vus), f'état {st}')
    check('aucun fichier manquant', not rate, ', '.join(rate[:5])); check('aucune erreur de script', not err, ' | '.join(err[:3])); c.close()
    if AUTO:
        c = b.new_context(viewport={'width': 412, 'height': 900}, locale='fr-FR', offline=True); pg = c.new_page(); err2 = []; loc = []
        pg.on('pageerror', lambda e: err2.append(str(e)[:160])); pg.on('request', lambda r: loc.append(r.url) if r.url.startswith('file:') and not r.url.split('#')[0].endswith('.html') else None)
        U = pathlib.Path(AUTO).resolve().as_uri(); pg.goto(U); pg.wait_for_selector('.foot', timeout=60000)
        for r in ('cours/anatomie', 'cours/ateliers', 'cours/meteo'):
            pg.goto(U + '#/' + r); pg.wait_for_timeout(2500); check(f'autonome, hors ligne : {r}', len(pg.locator('main').inner_text()) > 200)
        pg.goto(U + '#/simulateur'); st, f = moteur(pg); check('autonome, hors ligne : simulateur et personnages 3D', st == 2, f'état {st}')
        check('autonome : aucun fichier voisin demandé', not [u for u in loc if '/api/' not in u], ', '.join(u[-60:] for u in loc[:3])); check('autonome : aucune erreur de script', not err2, ' | '.join(err2[:3]))
    b.close()
print(f'{sum(ok)}/{len(ok)}'); sys.exit(0 if all(ok) else 1)
