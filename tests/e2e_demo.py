"""GO_PUBLIC_DEMO : démonstration publique sans compte.

Build de démonstration (`node build.mjs --demo` → frontend/dist-demo, servi sur DEMO_URL) :
- navigation privée, sans cookie : la page « COCKPIT SCHOOL — Découvrir l'aviation autrement » s'ouvre, avec l'avertissement ;
- toute autre adresse (admin, développeur, simulateur, cours, profil) ramène à #/demo ;
- les cours complets (académie, PDF) ne sont pas publiés ; aucune requête d'écriture n'est envoyée ;
- « Lancer la démonstration » ouvre le vol A320 guidé ; le poste 3D s'affiche (image WebGL non vide) ; PC et téléphone.
Site normal (FRONT_URL, serveur Symfony SIMULÉ) : #/demo est public, les pages réservées restent fermées.
"""
import os, pathlib, sys, time
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from serveur_simule import serveur

DEMO = os.environ.get('DEMO_URL', 'http://localhost:8767/')
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
ROOT = pathlib.Path(__file__).resolve().parent.parent
CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
THREE = os.environ.get('THREE_PATH', str(ROOT / 'frontend/node_modules/three/build/three.min.js'))
OUT = pathlib.Path(__file__).resolve().parent / 'out' / 'demo'; OUT.mkdir(parents=True, exist_ok=True)
checks = []
def check(name, cond, detail=''):
    checks.append(bool(cond)); print(('✔ ' if cond else '✘ ') + name + (f' — {detail}' if detail and not cond else ''))

def contexte(b, W, H):
    ctx = b.new_context(viewport={'width': W, 'height': H}, is_mobile=W < 500, has_touch=W < 500)  # contexte neuf = navigation privée
    ctx.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    ctx.route(CDN, lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    ctx.route('https://aviationweather.gov/**', lambda r: r.abort())
    return ctx

def image_3d(pg):
    """Écart-type de luminance du canevas WebGL du moteur (0 = image vide)."""
    f = pg.frame_locator('.sim iframe')
    return pg.evaluate("""() => { const d = document.querySelector('.sim iframe').contentDocument; const cs = [...d.querySelectorAll('canvas')];
      let best = 0; for (const c of cs) { if (c.width < 200) continue; try { const t = document.createElement('canvas'); t.width = 64; t.height = 40;
      const g = t.getContext('2d'); g.drawImage(c, 0, 0, 64, 40); const px = g.getImageData(0, 0, 64, 40).data; let s = 0, s2 = 0, n = 0;
      for (let i = 0; i < px.length; i += 4) { const l = (px[i] + px[i+1] + px[i+2]) / 3; s += l; s2 += l * l; n++; }
      best = Math.max(best, Math.sqrt(s2 / n - (s / n) ** 2)); } catch (e) {} } return best; }""")

# périmètre des fichiers livrés : tests/perimetre_demo.mjs
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    for W, H, tag in ((1366, 800, 'pc'), (390, 844, 'tel')):
        ctx = contexte(b, W, H); pg = ctx.new_page()
        ecritures = []
        pg.on('request', lambda r: r.method in ('POST', 'PUT', 'PATCH', 'DELETE') and ecritures.append(r.method + ' ' + r.url))
        pg.goto(DEMO); pg.wait_for_selector('.demo-page h1')
        check(f'{tag} : adresse racine → #/demo', pg.url.endswith('#/demo'), pg.url)
        check(f'{tag} : titre', pg.inner_text('.demo-page h1') == "COCKPIT SCHOOL — Découvrir l'aviation autrement")
        check(f'{tag} : avertissement « sans certification »', 'sans certification aéronautique' in pg.inner_text('.demo-avert'))
        check(f'{tag} : bouton « Lancer la démonstration »', pg.locator('a.btn', has_text='Lancer la démonstration').count() == 1)
        check(f'{tag} : extrait de cours', 'portance' in pg.inner_text('.demo-cours'))
        check(f'{tag} : aucun cookie', ctx.cookies() == [])
        check(f'{tag} : pas de lien de connexion', pg.locator('a[href="#/connexion"]').count() == 0)
        check(f'{tag} : pas de défilement horizontal', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
        if tag == 'pc':
            pg.screenshot(path=str(OUT / f'demo_{tag}_1_page.png'))
        else:
            pg.screenshot(path=str(OUT / f'demo_{tag}_1_page.png'))
            pg.screenshot(path=str(OUT / f'demo_{tag}_1b_page_complete.png'), full_page=True)
        for r in ['admin', 'developpeur', 'simulateur', 'cours/p1/avion', 'profil', 'parcours', 'connexion']:
            pg.goto('about:blank'); pg.goto(DEMO + '#/' + r)  # chargement neuf (visiteur qui saisit l'adresse)
            try: pg.wait_for_function("location.hash === '#/demo'", timeout=8000)
            except Exception: pass
            check(f'{tag} : #/{r} → démonstration', pg.url.endswith('#/demo'), pg.url)
        for f in ['data/academy.json', 'data/qcm-themes.json', 'data/glossary.json', 'data/pdf/maths.pdf', 'etudes/LEARJET_ETUDE_PRO.html', 'app.js.map']:
            st = pg.request.get(DEMO + f).status
            check(f'{tag} : {f} non publié', st == 404, str(st))
        # vol guidé (visite) puis poste de pilotage
        pg.goto(DEMO + '#/demo'); pg.wait_for_selector('a.btn')
        pg.click('a.btn'); pg.wait_for_selector('.sim iframe', timeout=20000)
        check(f'{tag} : #/demo/visite', pg.url.endswith('#/demo/visite'))
        ok = False
        for _ in range(60):
            time.sleep(1)
            try:
                ok = pg.evaluate("() => { const w = document.querySelector('.sim iframe').contentWindow; return w.eval('typeof MI!==\\'undefined\\' && !!MI') && w.document.getElementById('menu').hidden; }")
            except Exception: ok = False
            if ok: break
        check(f'{tag} : vol A320 lancé (visite guidée)', ok)
        time.sleep(4)
        sd = image_3d(pg)
        check(f'{tag} : image 3D non vide (visite)', sd > 4, f'écart-type {sd:.1f}')
        check(f'{tag} : retour et avertissement visibles en vol', 'Retour à la démonstration' in pg.inner_text('.demo-bandeau') and 'sans certification' in pg.inner_text('.demo-bandeau').lower())
        pg.screenshot(path=str(OUT / f'demo_{tag}_2_visite.png'))
        pg.goto(DEMO + '#/demo/cockpit'); pg.wait_for_selector('.sim iframe', timeout=20000)
        ok = False
        for _ in range(60):
            time.sleep(1)
            try:
                ok = pg.evaluate("() => { const w = document.querySelector('.sim iframe').contentWindow; return w.eval('typeof MI!==\\'undefined\\' && !!MI') && w.document.getElementById('menu').hidden; }")
            except Exception: ok = False
            if ok: break
        if ok:
            # vue cockpit (touche C du moteur), puis regard vers les instruments
            pg.evaluate("() => { const w = document.querySelector('.sim iframe').contentWindow; try { w.eval(\"if (typeof setView==='function') setView('ck'); else view='ck';\"); } catch (e) {} }")
            time.sleep(5)
        vue = pg.evaluate("() => { try { return document.querySelector('.sim iframe').contentWindow.eval('view'); } catch (e) { return '?'; } }")
        check(f'{tag} : poste de pilotage 3D ouvert', ok and vue == 'ck', f'lancé {ok}, vue {vue}')
        sd = image_3d(pg)
        check(f'{tag} : image du poste non vide', sd > 4, f'écart-type {sd:.1f}')
        # interaction : glisser pour regarder autour de soi
        box = pg.locator('.sim iframe').bounding_box()
        try:
            pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); pg.mouse.down()
            pg.mouse.move(box['x'] + box['width'] / 2 + 120, box['y'] + box['height'] / 2 + 30, steps=8); pg.mouse.up()
        except Exception: pass
        time.sleep(1.5)
        pg.screenshot(path=str(OUT / f'demo_{tag}_3_cockpit.png'))
        check(f'{tag} : aucune requête d\'écriture', ecritures == [], ', '.join(ecritures[:3]))
        ctx.close()
    # site normal : la démonstration est publique, le reste reste réservé
    ctx = contexte(b, 1280, 800); serveur(ctx, connecte=False); pg = ctx.new_page()
    pg.goto(URL + '#/demo'); pg.wait_for_selector('.demo-page h1', timeout=15000)
    check('site : #/demo public', True)
    for r in ['admin', 'developpeur', 'simulateur']:
        pg.goto('about:blank'); pg.goto(URL + '#/' + r)
        try: pg.wait_for_function("location.hash === '#/connexion'", timeout=8000)
        except Exception: pass
        check(f'site : #/{r} reste réservé', pg.url.endswith('#/connexion'), pg.url)
    ctx.close(); b.close()

print(f'{sum(checks)}/{len(checks)}')
sys.exit(0 if all(checks) else 1)
