"""Calculatrice, Convertisseur et Aviation : blocs séparables, déplaçables, « Rendre visible » dans tous les espaces (19/12/2026)."""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = pathlib.Path(__file__).parent / 'out'; OUT.mkdir(exist_ok=True); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    def ctx(w, h):
        c = b.new_context(viewport={'width': w, 'height': h}); c.route('**/three.min.js', lambda r: r.fulfill(path=THREE, content_type='text/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); return c
    c = ctx(1440, 820); pg = c.new_page(); E = []; pg.on('pageerror', lambda e: E.append(str(e)[:200]))
    go = lambda h: (pg.goto(URL + h), pg.wait_for_timeout(900)); P = lambda t: pg.locator(f'.calc-pane[data-tool="{t}"]'); W = pg.locator('.sim-calc-window'); tabs = lambda: W.locator('.cc-tab').all_inner_texts()
    go('#/cours'); go('#/'); go('#/cours'); pg.get_by_role('link', name='🧮 Calculatrice et formules').first.click(); pg.wait_for_timeout(400)
    ok(tabs() == ['Calculatrice', 'Convertisseur', 'Aviation'], 'fenêtre commune : trois onglets', tabs())
    for nom in ('Calculatrice', 'Convertisseur', 'Aviation'): W.locator('.cc-tab', has_text=nom).click(); ok(W.get_by_role('button', name='Rendre visible').count() == 1 and W.get_by_role('button', name='Séparer').count() == 1, f'{nom} : boutons « Rendre visible » et « Séparer »')
    bx = W.bounding_box(); pg.mouse.move(bx['x'] + 40, bx['y'] + 16); pg.mouse.down(); pg.mouse.move(bx['x'] - 260, bx['y'] + 70, steps=6); pg.mouse.up(); b2 = W.bounding_box(); ok(abs(b2['x'] - bx['x'] + 300) < 3, 'fenêtre commune déplaçable', (bx, b2))
    W.locator('.cc-tab', has_text='Calculatrice').click(); W.get_by_role('button', name='Séparer').click(); pg.wait_for_timeout(200)
    ok(P('calculator').count() == 1 and tabs() == ['Convertisseur', 'Aviation'], 'Calculatrice séparée ; les deux autres restent ensemble', tabs())
    W.locator('.cc-tab', has_text='Convertisseur').click(); W.get_by_role('button', name='Rendre visible').click(); pg.wait_for_timeout(200); W.get_by_role('button', name='Séparer').click(); pg.wait_for_timeout(300)
    ok(pg.locator('.calc-pane').count() == 3 and W.count() == 0, 'trois blocs séparés, fenêtre commune refermée', (pg.locator('.calc-pane').count(), W.count()))
    r = [P(t).bounding_box() for t in ('calculator', 'converter', 'aviation')]; ok(all(r[i]['x'] + r[i]['width'] <= r[i + 1]['x'] for i in (0, 1)), 'posés côte à côte, sans recouvrement', r); pg.screenshot(path=str(OUT / 'blocs_1_separes.png'))
    # déplacement, butée au bord, taille
    def tire(t, dx, dy): q = P(t).bounding_box(); pg.mouse.move(q['x'] + 30, q['y'] + 16); pg.mouse.down(); pg.mouse.move(q['x'] + 30 + dx, q['y'] + 16 + dy, steps=8); pg.mouse.up(); return q, P(t).bounding_box()
    q, s = tire('calculator', 520, 90); ok(abs(s['x'] - q['x'] - 520) < 3 and abs(s['y'] - q['y'] - 90) < 3, 'Calculatrice posée ailleurs', (q, s)); q, s = tire('converter', 3000, 3000); ok(s['x'] + s['width'] <= 1440 and s['y'] + s['height'] <= 820, 'un bloc ne peut pas sortir de l\'écran', s)
    P('calculator').locator('.cc-calculator').focus(); pg.keyboard.type('672+133'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); ok('805' in P('calculator').locator('.cc-display').inner_text(), 'calcul 672+133 = 805 dans le bloc séparé')
    P('calculator').get_by_role('button', name='Rendre visible').click(); ok(P('calculator').get_by_role('button', name='Toujours visible').get_attribute('aria-pressed') == 'true', 'Calculatrice rendue visible')
    q = P('converter').bounding_box(); pg.mouse.move(q['x'] + q['width'] - 4, q['y'] + q['height'] - 4); pg.mouse.down(); pg.mouse.move(q['x'] + q['width'] - 44, q['y'] + q['height'] - 94, steps=6); pg.mouse.up(); pg.wait_for_timeout(200); s = P('converter').bounding_box(); ok(abs(s['width'] - q['width'] + 40) < 6 and abs(s['height'] - q['height'] + 90) < 6, 'taille réglable par le coin', (q, s))
    place = {t: P(t).bounding_box() for t in ('calculator', 'converter')}
    # tous les espaces ; Aviation n'est pas rendue visible : elle se ferme au changement d'espace
    perdu = []
    for e in ('', 'admin/documentation', 'admin', 'profil', 'parcours', 'missions', 'aeroports', 'appareils', 'trafic', 'connexion', 'cours/p1', 'simulateur'):
        pg.evaluate(f"location.hash='#/{e}'"); pg.wait_for_timeout(900)
        if not all(P(t).count() == 1 and P(t).is_visible() and P(t).bounding_box() == place[t] for t in place): perdu.append(e)
    ok(not perdu, 'Calculatrice et Convertisseur gardés à la même place dans les 12 espaces', perdu); ok(P('aviation').count() == 0, 'Aviation, non rendue visible, fermée au changement d\'espace'); ok('805' in P('calculator').locator('.cc-display').inner_text(), 'le calcul en cours n\'est pas perdu')
    # au-dessus du cadre du simulateur : déplacement et premier plan
    q, s = tire('calculator', -300, 60); ok(abs(s['x'] - q['x'] + 300) < 3, 'déplacement au-dessus du simulateur', (q, s)); el = pg.evaluate("([x,y])=>!!document.elementFromPoint(x,y).closest('.calc-pane')", [s['x'] + 60, s['y'] + 200]); ok(el, 'bloc au premier plan du simulateur'); pg.screenshot(path=str(OUT / 'blocs_2_simulateur.png'))
    # en vol : séparer un bloc, fermer la fenêtre commune, le vol reprend et le bloc reste
    pg.goto(URL + '#/simulateur/go:a320:full-fw:guide'); pg.reload(); f = None
    for _ in range(120):
        pg.wait_for_timeout(500); f = next((x for x in pg.frames if x != pg.main_frame), None)
        try:
            if f and f.evaluate("document.getElementById('menu').hidden && !!window.__PS_CALC__"): break
        except Exception: pass
    ok(P('calculator').count() == 1 and P('converter').count() == 1, 'blocs retrouvés après rechargement de la page, en vol')
    f.evaluate("document.getElementById('b-calcx').click()"); pg.wait_for_timeout(700); ok(tabs() == ['Aviation'] and f.evaluate('paused'), 'en vol : il ne reste qu\'Aviation dans la fenêtre commune, vol en pause', tabs())
    W.get_by_role('button', name='Rendre visible').click(); pg.wait_for_timeout(900); ok(pg.locator('.calc-pane').count() == 3 and not f.evaluate('paused'), 'les trois blocs visibles en vol, vol repris'); av = f.evaluate("JSON.stringify([S.thr,view])"); P('calculator').locator('.cc-calculator').focus(); pg.keyboard.type('12*3'); ok(f.evaluate("JSON.stringify([S.thr,view])") == av, 'la frappe ne touche pas au vol'); pg.screenshot(path=str(OUT / 'blocs_3_vol.png'))
    f.evaluate("document.getElementById('b-calcx').click()"); t = 0
    while t < 40 and (pg.wait_for_timeout(300) or True) and (W.count() or f.evaluate('paused')): t += 1   # échange de messages page ↔ moteur : attente de l'état final (12 s au plus)
    ok(W.count() == 0 and not f.evaluate('paused'), 'bouton Calculatrice avec trois blocs déjà posés : pas de fenêtre vide, pas de pause bloquée', (W.count(), f.evaluate('paused')))
    P('aviation').get_by_role('button', name='Regrouper').click(); P('converter').locator('.x').click(); pg.wait_for_timeout(200); ok(pg.locator('.calc-pane').count() == 1, 'Regrouper et ✕ retirent le bloc')
    pg.set_viewport_size({'width': 900, 'height': 600}); pg.wait_for_timeout(300); s = P('calculator').bounding_box(); ok(s['x'] + s['width'] <= 900 and s['y'] + s['height'] <= 600, 'fenêtre du navigateur réduite : bloc ramené dans l\'écran', s); ok(not E, 'aucune erreur JavaScript', E[:2]); c.close()
    c = ctx(390, 844); pg = c.new_page(); pg.goto(URL + '#/cours'); pg.wait_for_timeout(900); pg.goto(URL + '#/'); pg.goto(URL + '#/cours'); pg.wait_for_timeout(900); pg.get_by_role('link', name='🧮 Calculatrice et formules').first.click(); pg.wait_for_timeout(300); s = pg.locator('.sim-calc-window').bounding_box(); ok(s['width'] == 390 and s['height'] == 844 and pg.locator('.calc-bar').count() == 0, 'téléphone : plein écran comme avant', s); b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
