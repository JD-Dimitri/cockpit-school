"""Salle de préparation du vol (06/12/2026) : ouverture au début du parcours complet, 7 tâches, réponses vérifiées sur les données
du vol, correction, validation, départ vers l'avion ; PC et téléphone.

Usage : python3 tests/e2e_preparation.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
SHOT = os.environ.get('SHOT')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi, W, H in (('b777', 'full-777-af', 1366, 768), ('a320', 'full-fw', 390, 844)):
        c = b.new_context(viewport={'width': W, 'height': H})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:guide')
        fr = None
        for _ in range(60):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!MI && $('menu').hidden && !!window.__PS_PREP__"): break
            except Exception: pass
        pg.wait_for_timeout(2500)
        print(f'— {ac} {W}×{H}')
        check('salle de préparation ouverte au début du parcours', fr.evaluate("getComputedStyle(document.getElementById('ps-prep')).display==='block'"))
        T = fr.evaluate("__PS_PREP__.T().map(t=>[t[0],t[2],t[3].q.map(q=>[q[0],q[2]])])")
        check('7 tâches, durée de référence ≈ 2 h', len(T) == 7 and 110 <= sum(t[1] for t in T) <= 130, [t[0] for t in T])
        check('toutes les réponses attendues sont calculées', all(q[1] not in (None, '') for t in T for q in t[2]), T)
        if SHOT: pg.screenshot(path=f'{SHOT}/prep_{ac}.png')
        check('deux façons de préparer proposées', fr.locator('#ps-prep [data-mode]').count() == 2 and not fr.locator('#ps-prep .gr').is_visible()); fr.evaluate("document.querySelector('#ps-prep [data-mode=libre]').click()"); pg.wait_for_timeout(300); pg.set_default_timeout(120000)
        fr.evaluate('()=>{renderer.render=()=>{}}')      # la 3D derrière la page ne sert pas à la suite
        # mauvaise réponse puis bonnes réponses
        tid, q0 = T[0][0], T[0][2][0]
        fr.fill(f'[data-q="{tid}.{q0[0]}"]', '1'); fr.click(f'[data-v="{tid}.{q0[0]}"]'); pg.wait_for_timeout(200)
        check('mauvaise réponse → « À revoir »', 'À revoir' in fr.inner_text('#ps-prep'))
        fr.click(f'[data-c="{tid}.{q0[0]}"]'); pg.wait_for_timeout(100)
        check('« Voir la correction » donne la méthode', fr.evaluate(f"getComputedStyle(document.querySelector('[data-cor=\"{tid}.{q0[0]}\"]')).display")=='block')
        for t in T:
            fr.click(f'#ps-prep [data-t="{t[0]}"]'); pg.wait_for_timeout(150)
            for q in t[2]:
                fr.fill(f'[data-q="{t[0]}.{q[0]}"]', str(q[1])); fr.click(f'[data-v="{t[0]}.{q[0]}"]'); pg.wait_for_timeout(120)
            fr.click('#ps-prep [data-ok]'); pg.wait_for_timeout(150)
        check('7 tâches validées', fr.evaluate("Object.keys(__PS_PREP__.done).length") == 7)
        # outil ouvert depuis la salle puis retour
        fr.click('#ps-prep [data-t="fuel"]'); pg.wait_for_timeout(150); fr.click('#ps-prep [data-b="0"]'); pg.wait_for_timeout(500)
        check('document ouvert par-dessus, bouton de retour visible', fr.evaluate("getComputedStyle(document.getElementById('ps-prep')).display==='none' && getComputedStyle(document.getElementById('ps-prepback')).display==='block'"))
        fr.click('#ps-prepback'); pg.wait_for_timeout(300)
        check('retour à la salle', fr.evaluate("getComputedStyle(document.getElementById('ps-prep')).display==='block'"))
        fr.click('#ps-prep [data-go]'); pg.wait_for_timeout(800)
        r = fr.evaluate("({i:GD.i, open:getComputedStyle(document.getElementById('ps-prep')).display, dlg:document.body.innerText.includes('Durée réelle')})")
        check('préparation terminée → étape suivante (ou rappel de la durée réelle de l\'étape)', r['open'] == 'none' and (r['i'] >= 1 or r['dlg']), r)
        check('aucune erreur JavaScript', not errs, errs[:2])
        c.close()
    b.close()
print(f'{ok}/{ok + ko}')
