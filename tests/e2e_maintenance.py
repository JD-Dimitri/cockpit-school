"""Maintenance du site (02/01/2027) : serveur simulé (visiteur, élève, administrateur) et version hors ligne ; téléphone et PC, sept langues, trois thèmes.
Le vrai serveur est contrôlé par backend/tests/Controller/MaintenanceControllerTest.php."""
import json, sys
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8766/'; CAP = sys.argv[2] if len(sys.argv) > 2 else ''; N = [0, 0]
def ok(c, t, d=''): N[bool(c)] += 1; print('OK   ' if c else 'ÉCHEC', t, '' if c else d, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(); er = []
    def page(w, role, ferme, **ls):
        c = b.new_context(viewport={'width': w, 'height': 800}, is_mobile=w < 700); c.add_init_script(';'.join(f"localStorage.setItem('{k}','{v}')" for k, v in {'cs-lang': 'fr', **ls}.items())); E = {'e': {'active': ferme, 'message': '', 'retour': None, 'depuis': None}, 'posts': []}
        def api(r):
            q = r.request; a = q.url.split('/api/')[1]; j = lambda s, d: r.fulfill(status=s, content_type='application/json', body=json.dumps(d))
            if a == 'health': return j(200, {'status': 'ok'})
            if a == 'maintenance': return j(200, E['e'])
            if a == 'me': return j(200, {'email': 'x@example.org', 'name': 'X', 'admin': role == 'admin'}) if role else j(401, {})
            if a == 'admin/maintenance': d = q.post_data_json; E['posts'].append(d); E['e'] = {**E['e'], **d}; return j(200, E['e'])
            if E['e']['active'] and role != 'admin': return j(503, {'error': 'maintenance', 'maintenance': E['e']})
            return j(200, {'eleves': [], 'suggestions': []})
        c.route('**/api/**', api); g = c.new_page(); g.on('pageerror', lambda e: er.append(str(e)[:200])); return g, E
    vu = lambda g: g.locator('.mt h1').count() == 1
    for w in (360, 1366):
        g, E = page(w, None, True); g.goto(U + '#/'); g.wait_for_selector('.mt h1'); x = g.inner_text('.mt-shell')
        ok('COCKPIT SCHOOL · PLANE SIMULATOR' in x and 'aérospatiale' in x.lower() and g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, f'{w} px, visiteur : la page remplace le site', x[:200]); ok(g.locator('.ma-bandeau').count() == 0, f'{w} px, visiteur : aucun bouton d\'administrateur')
        ok(all(g.locator(f'.mt-top {s}').is_visible() for s in ('.ui-toggle', '.design-toggle', '.son-site')) and g.locator('.lang-cur').is_visible(), f'{w} px : thème, design, son et drapeau présents')
        g.locator('.mt-pied a').click(); g.wait_for_timeout(500); ok(not vu(g) and '#/connexion' in g.url, f'{w} px : l\'administrateur peut se connecter')
        g.goto(U + '#/contact'); g.wait_for_selector('.mt h1'); E['e'] = {**E['e'], 'active': False}; g.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); g.wait_for_timeout(700); ok(not vu(g), f'{w} px : la page se rouvre toute seule')
        g.context.close(); g, E = page(w, 'eleve', True); g.goto(U + '#/cours'); g.wait_for_selector('.mt h1'); ok(g.locator('.ma-bandeau').count() == 0, f'{w} px, élève : page de maintenance'); g.context.close()
        g, E = page(w, 'admin', False); g.goto(U + '#/admin'); g.wait_for_selector('.ma textarea'); CAP and g.screenshot(path=f'{CAP}/admin_{w}.png'); g.fill('.ma textarea', 'Nouveaux vols <b>en route</b>'); g.fill('.ma input', '2027-02-01T18:00'); g.get_by_role('button', name='Mettre le site en maintenance').click(); g.wait_for_selector('.mt h1', timeout=3000)
        x = g.inner_text('.mt'); ok(len(E['posts']) == 1 and E['posts'][0]['active'] and '<b>en route</b>' in x and '18:00' in x, f'{w} px, administrateur : un clic, la page se lance, message et date affichés', x[:300]); CAP and g.screenshot(path=f'{CAP}/maint_{w}.png')
        g.get_by_role('button', name='Entrer dans l\'administration').click(); g.wait_for_selector('.ma-on'); ok(not vu(g) and g.locator('.ma-bandeau').count() == 1, f'{w} px, administrateur : il travaille dans le site fermé, bandeau visible'); g.reload(); g.wait_for_selector('.ma-on'); ok(not vu(g), f'{w} px : choix gardé après rechargement')
        g.get_by_role('button', name='Rouvrir le site').first.click(); g.wait_for_timeout(500); ok(E['posts'][-1]['active'] is False and not vu(g) and g.locator('.ma-bandeau').count() == 0, f'{w} px : site rouvert'); g.context.close()
    T = set()
    for l in ('fr', 'en', 'de', 'it', 'es', 'ja', 'ar'):
        for d, ui in (('1', 'clair'), ('2', 'sombre'), ('3', 'sombre')):
            g, E = page(360, None, True, **{'cs-lang': l, 'cs-design': d, 'cs-ui': ui}); g.goto(U + '#/'); g.wait_for_selector('.mt h1'); g.wait_for_timeout(150); T.add(g.inner_text('.mt h1')); s = g.evaluate('document.documentElement.scrollWidth-innerWidth'); s > 0 and ok(False, f'{l}, thème {d} : rien ne dépasse', s); g.context.close()
    ok(len(T) == 7, 'sept langues, rien ne dépasse', T)
    c = b.new_context(viewport={'width': 390, 'height': 844}); c.add_init_script('window.__PT_DEMO__=true'); g = c.new_page(); g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(U + '#/admin'); g.get_by_role('button', name='Mettre le site en maintenance').click(); g.wait_for_selector('.mt h1'); g.reload(); g.wait_for_selector('.mt h1'); g.get_by_role('button', name='Rouvrir le site').click(); g.wait_for_selector('#contenu'); ok(not vu(g), 'hors ligne : essai sur cet appareil, fermer puis rouvrir')
    ok(not er, 'aucune erreur', er[:3]); b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
