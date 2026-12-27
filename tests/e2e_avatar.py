"""Avatar de l'élève : description, photo analysée sur l'appareil, puis même personnage dans la salle, la marche et le poste, à la place choisie.
La « photo » d'essai est un rendu d'un personnage du projet (modèle CC0) : aucune personne réelle. Servir frontend/dist sur 8766, puis : python3 tests/e2e_avatar.py [a320,c172…]"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import e2e_monde as M
from e2e_monde import ok, OUT, N, THREE, URL
from playwright.sync_api import sync_playwright
FIX = pathlib.Path(__file__).parent / 'fixtures/avatar_photo.jpg'
LISTE = (sys.argv[1] if len(sys.argv) > 1 else 'a320').split(',')
OUT.mkdir(exist_ok=True)
MISSION = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 'c172': 'full-c172', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'rafale': 'rafale-lfrj-pa'}
LOCAL = ('http://localhost', 'http://127.0.0.1', 'blob:', 'data:')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1100, 'height': 850}); c.route('**/three.min.js', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); pg.set_default_timeout(120000); E, Q = [], []; pg.on('pageerror', lambda e: E.append(str(e)[:200])); pg.on('request', lambda r: Q.append((r.method, r.url)))
    rendu = lambda: pg.wait_for_function("+(document.querySelector('.ava-3')||{dataset:{}}).dataset.im>2")
    pg.goto(URL + '#/profil'); pg.wait_for_selector('.profil form'); pg.wait_for_timeout(600); ok('Choisis d\'abord homme ou femme' in pg.inner_text('.ava'), 'le personnage de départ se choisit d\'abord, rien n\'est deviné')
    pg.fill('.profil input[autocomplete=name]', 'Dimitri'); pg.check('input[name=avatar][value=m]'); rendu(); ok(pg.locator('.ava-3 canvas').count() == 1, 'aperçu 3D du personnage affiché')
    # description
    pg.locator('input[name=av-teint]').nth(6).check(); pg.select_option('#av-coupe', 'none'); pg.select_option('#av-barbe', 'courte'); pg.select_option('#av-lun', 'vue'); pg.locator('#av-taille').fill('186'); pg.locator('.ava summary').click(); pg.locator('#av-machoire').fill('0.6'); pg.wait_for_timeout(1500)
    pg.locator('.profil form .pc-b[class="pc-b"]').last.click(); pg.wait_for_timeout(600); d = pg.evaluate("JSON.parse(localStorage.getItem('ps-pref-profil'))"); a = d.get('apparence') or {}
    ok([a.get('coupe'), a.get('barbe'), a.get('lunettes'), a.get('taille'), a.get('forme', {}).get('machoire')] == ['none', 'courte', 'vue', 186, 0.6], 'homme, crâne rasé, barbe courte, lunettes, 1,86 m : enregistrés', a); ok(len(json.dumps(d)) < 8192, 'profil sous la limite du serveur')
    pg.reload(); pg.wait_for_selector('#av-coupe'); pg.wait_for_function("document.querySelector('#av-coupe').value==='none'"); ok(True, 'apparence retrouvée au retour'); pg.locator('.ava').screenshot(path=str(OUT / 'avatar_formulaire.png'))
    # photo
    def photo(f): pg.set_input_files('#ava-ph', f); pg.wait_for_function("(document.querySelector('.ava-m')||{}).textContent&&!/^Analyse/.test(document.querySelector('.ava-m').textContent)&&!document.querySelector('#ava-ph').disabled"); return pg.inner_text('.ava-m')
    n0 = len(Q); vide = {'name': 'mur.png', 'mimeType': 'image/png', 'buffer': __import__('base64').b64decode(pg.evaluate("(()=>{const c=document.createElement('canvas');c.width=c.height=400;const g=c.getContext('2d');g.fillStyle='#8899aa';g.fillRect(0,0,400,400);return c.toDataURL('image/png').split(',')[1]})()"))}
    ok('Aucun visage' in photo(vide), 'photo sans visage : message clair'); ok('ne peut pas être lue' in photo({'name': 'x.png', 'mimeType': 'image/png', 'buffer': b'abc'}), 'fichier illisible : message clair')
    ok('Visage trouvé' in photo(str(FIX)), 'visage trouvé sur la photo'); ok(pg.input_value('#av-coupe') == 'none', 'crâne rasé reconnu et proposé'); ok('à vérifier' in pg.inner_text('.ava-a'), 'propositions annoncées comme à vérifier')
    envois = [q for q in Q[n0:] if q[0] != 'GET' or not q[1].startswith(LOCAL)]; ok(not envois, 'la photo n\'est envoyée nulle part', envois[:3])
    pg.click('text=Poser mon vrai visage'); pg.wait_for_timeout(1500); v = pg.evaluate("JSON.parse(localStorage.getItem('ps-visage')||'null')"); ok(bool(v) and v['sexe'] == 'm' and v['img'].startswith('data:image/'), 'visage posé, gardé sur l\'appareil'); ok('ps-visage' not in json.dumps(pg.evaluate("JSON.parse(localStorage.getItem('ps-pref-profil'))")) and not pg.evaluate("(localStorage.getItem('ps-pref-profil')||'').includes('data:image/webp')"), 'il n\'est pas dans le profil du compte')
    pg.locator('.ava').screenshot(path=str(OUT / 'avatar_photo.png'))
    # dans le simulateur, aux deux places
    for ac in LISTE:
        for role, siege, autre, rang in (('cdb', 'cap', 'fo', 4), ('opl', 'fo', 'cap', 3)):
            pg.goto('about:blank'); pg.goto(URL + '#/profil'); pg.wait_for_selector('#av-coupe'); pg.wait_for_timeout(500); pg.select_option('.profil form select:has(option[value=opl])', role); pg.locator('.profil form .pc-b[class="pc-b"]').last.click(); pg.wait_for_timeout(500)
            pg.goto('about:blank'); pg.goto(URL + f'#/simulateur/go:{ac}:{MISSION[ac]}:guide'); f = None
            for _ in range(160):
                pg.wait_for_timeout(500); f = next((x for x in pg.frames if x != pg.main_frame), None)
                try:
                    if f and f.evaluate("!!(window.__PS_HUMAN__&&__PS_HUMAN__.ready()&&window.__PS_AVATAR__&&window.__PS_PROFIL__)"): break
                except Exception: pass
            H = "(__PS_HUMAN__.H.mix.filter(h=>h.obj.userData.avatar).map(h=>[h.obj.userData.uniform&&h.obj.userData.uniform.rank,h.obj.userData.avatar.coupe]))"
            for k in range(60):
                if f.evaluate("!!(window.__PS_SALLE__&&__PS_SALLE__.pilot)"): break
                if k == 20: f.evaluate("()=>{try{__PS_PREP_OPEN__()}catch(e){}}")
                pg.wait_for_timeout(500)
            pg.wait_for_timeout(1500); ok(f.evaluate("__PS_SALLE__.pilot && __PS_SALLE__.pilot.name") == 'Dimitri' and any(x[1] == 'none' for x in f.evaluate(H)), f'{ac} {role} : salle de préparation, avatar de l\'élève', f.evaluate(H)); 
            f.evaluate("()=>{document.getElementById('ps-prep').style.display='none';try{goStep(1)}catch(e){};setView('walk')}"); pg.wait_for_timeout(4000); pg.wait_for_timeout(1); ok(f.evaluate("!!(__PS_MARCHE__.h&&__PS_MARCHE__.h.obj.userData.avatar)"), f'{ac} {role} : visite extérieure, avatar de l\'élève')
            f.evaluate("setView('ck')"); r = None
            for _ in range(60):
                pg.wait_for_timeout(700); r = f.evaluate("(()=>{const C=window.__PS_HUB__&&__PS_HUB__.crew;const A=C&&C.art;return A?[!!(A.cap&&A.cap.obj.userData.avatar),!!(A.fo&&A.fo.obj.userData.avatar)]:null})()")
                if r: break
            ok(r == [role == 'cdb' or ac in ('h125', 'r44'), role == 'opl' and ac not in ('h125', 'r44')], f'{ac} {role} : dans le poste, l\'avatar est à la bonne place, et là seulement', r)
    # effacer
    pg.goto('about:blank'); pg.goto(URL + '#/profil'); pg.wait_for_selector('#av-coupe'); pg.click('text=Retirer mon visage'); ok(pg.evaluate("localStorage.getItem('ps-visage')") is None, 'visage effacé de l\'appareil'); ok(not E, 'aucune erreur JavaScript', E); b.close()
print(f'{N[1]}/{sum(N)} vérifications'); sys.exit(1 if N[0] else 0)
