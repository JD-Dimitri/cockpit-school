"""Fiches descriptives des aéronefs dans un navigateur : liste, fiche moderne, papier d'autrefois, boutons, son du réacteur, téléphone. FRONT_URL ; python3 tests/e2e_fiches.py [captures]"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/') + '/'; CAP = sys.argv[1] if len(sys.argv) > 1 else None; n = [0, 0]
def ok(c, m, d=''): n[0 if c else 1] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for w, h in ((1300, 900), (390, 844)):
        c = b.new_context(viewport={'width': w, 'height': h}); c.add_init_script("window.__PT_DEMO__=true"); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:160])); large = []
        def va(x, s):
            g.goto(f'{U}#/{x}'); g.wait_for_selector(s); g.wait_for_timeout(350)
            if g.evaluate('document.documentElement.scrollWidth>innerWidth+1'): large.append(x)
        va('cours', '.pc-home'); ok(g.locator('a[href="#/cours/fiches"]').count() >= 1, f'{w} px : la page est dans COURS'); va('cours/fiches', '.fi-l'); ok(g.locator('.fi-l li').count() == 10 and g.locator('.fa-porte').count() == 1, f'{w} px : dix fiches et la porte des historiques')
        g.fill('.fi-q input', 'a380'); g.wait_for_timeout(200); ok(g.locator('.reg-l li').count() == 1 and 'Technique' in g.inner_text('.reg-l'), f'{w} px : recherche', g.inner_text('.reg-l')[:80]); g.locator('.reg-l a').click(); g.wait_for_selector('.fi-sec'); ok('560' in g.inner_text('.fi-sec') or '575' in g.inner_text('.fi-sec'), f"{w} px : l'A380 a ses masses")
        for a in ('a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'rafale', 'h125', 'r44', 's76'): va('cours/fiches/' + a, '.fi-vues'); (g.locator('.fi-encre').count() == 5 and g.locator('.fi-sec .kv').count() >= 7) or large.append(a + ' incomplet')
        va('cours/fiches/historiques', '.fa-l'); ok(g.locator('.fa-l li').count() == 20, f'{w} px : vingt machines'); L = g.locator('.fa-l a').evaluate_all("L=>L.map(a=>a.getAttribute('href').slice(2))")
        if CAP: g.screenshot(path=f'{CAP}/fa_{w}.png', full_page=True)
        for x in L: va(x, '.fa-car')
        f = g.evaluate("()=>getComputedStyle(document.querySelector('.fa h1')).fontFamily+document.fonts.check('20px \"Abril Fatface\"')"); ok('Abril' in f and 'true' in f, f"{w} px : lettres d'imprimerie d'époque", f); ok(not large, f'{w} px : 30 fiches entières, rien ne déborde', large[:4])
        va('cours/fiches/bleriot-bleriot-xi', '.fi-ech'); g.locator('.fi-ech select').select_option('b777'); ok('777' in g.inner_text('.fi-bar'), f'{w} px : comparaison à la même échelle'); g.locator('.fa-btn').first.click(); g.wait_for_selector('.vh'); ok('Manche' in g.inner_text('h1'), f'{w} px : la fiche mène au vol historique')
        for x, s in (('appareils/a320', '.ac'), ('cours/aeronefs/douglas-dc-3', '.reg-f'), ('cours/aeronef/c172', '.ae'), ('cours/commandes/a320', '.bm'), ('cours/ateliers/a320/moteurs', '.ae')): va(x, s); ok(g.locator('a.fi-b', has_text="Voir la fiche détaillée de l'aéronef").count() == 1, f'{w} px : bouton dans {x}')
        va('cours/fiches/rafale', '.fi-son'); q = g.locator('.fi-son button'); q.click(); g.wait_for_timeout(3600); ok(q.inner_text().lower().startswith('arrêter') and 'Plein gaz' in g.inner_text('.fi-son li.ici'), f'{w} px : le réacteur se fait entendre, étape affichée', g.inner_text('.fi-son')[:60]); q.click(); ok(q.inner_text().lower().startswith('écouter') and not g.locator('.fi-son li.ici').count(), f'{w} px : le son s\'arrête'); va('cours/fiches/a320', '.fi-sec'); ok(not g.locator('.fi-son').count(), f'{w} px : bouton du réacteur seulement sur le Rafale')
        if w > 800:   # bruit de l'air chaud : réglage gardé
            s = g.locator('.ui-son').locator('visible=true').first; s.click(); ok(s.get_attribute('aria-pressed') == 'false' and g.evaluate("localStorage.getItem('cs-son-theme')") == '0', 'bruit du changement de thème : on peut le couper'); s.click(); ok(g.evaluate("localStorage.getItem('cs-son-theme')") == '1', 'et le remettre')
        ok(not er, f'{w} px : aucune erreur', er[:2]); c.close()
    b.close()
print(f'{n[0]}/{sum(n)} vérifications'); sys.exit(1 if n[1] else 0)
