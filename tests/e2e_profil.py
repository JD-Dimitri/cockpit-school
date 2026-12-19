"""Mon profil pilote : choix explicite de l'avatar, sauvegarde, même personnage dans tout le parcours. Servir frontend/dist sur 8766, puis : python3 tests/e2e_profil.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import e2e_monde as M
from e2e_monde import ok, OUT, N, THREE, URL
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for nom, av in (('Claire', 'm'), ('Paul', 'f')):      # prénom et avatar volontairement croisés : le prénom ne décide pas
        c = b.new_context(viewport={'width': 1000, 'height': 760}); c.route('**/three.min.js', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); pg = c.new_page(); E = []; pg.on('pageerror', lambda e: E.append(str(e)[:200]))
        pg.goto(URL + '#/profil'); pg.wait_for_selector('.profil form'); pg.wait_for_timeout(700); ok(pg.locator('.profil form button').is_disabled(), 'rien n\'est présélectionné : il faut choisir son personnage'); pg.fill('.profil input[autocomplete=name]', nom); ok(pg.locator('input[name=avatar]:checked').count() == 0, f'le prénom « {nom} » ne choisit aucun avatar')
        pg.check(f'input[name=avatar][value={av}]'); pg.locator('.profil form button').click(); pg.wait_for_timeout(500); ok('cet appareil' in pg.inner_text('.profil [role=status]'), 'profil enregistré, lieu annoncé'); pg.screenshot(path=str(OUT / f'profil_{av}.png'), full_page=True); ok('ni licence' in pg.inner_text('.profil'), 'limite affichée : ni licence, ni qualification')
        pg.goto(URL + '#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000); f = [x for x in pg.frames if x != pg.main_frame][0]; J = lambda s: json.loads(f.evaluate('JSON.stringify(' + s + ')')); ok(J("[__PS_CREW__().cdb,__PS_SEXE__(__PS_CREW__().cdb)]") == [nom, av], 'équipage : le commandant est l\'élève'); ok(J('__PS_SALLE__.pilot') == {'name': nom, 'sex': av}, 'salle de préparation : même personnage', J('__PS_SALLE__.pilot')); ok(J('__PS_SALLE__.hanche') == [0, .6, .745], 'assis sur la chaise, dossier derrière lui')
        f.evaluate("document.getElementById('ps-prep').style.display='none'; try{ goStep(1) }catch(e){}; setView('walk')"); pg.wait_for_timeout(5000); w = f.evaluate("(()=>{ let r=null; scene.traverseVisible(o=>{ if(!r&&o.userData&&o.userData.psHuman&&o.userData.sex) r=o.userData.sex; }); const m=window.__PS_MARCHE__||window.__PS_WALK__||{}; return [r,m.sex||m.sx||null,m.name||null]; })()"); ok(av in w or nom in w, f'visite extérieure : même personnage {w}', w); pg.screenshot(path=str(OUT / f'profil_visite_{av}.png')); ok(not E, 'aucune erreur JavaScript', E); c.close()
    b.close()
print(f'{N[1]}/{sum(N)} vérifications'); sys.exit(1 if N[0] else 0)
