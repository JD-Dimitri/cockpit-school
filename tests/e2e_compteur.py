"""Compteur de vitesse (SPEEDOMETER V3) dans le simulateur : fermé au départ, ouvert par « ☰ Menu », mêmes valeurs que airdata()
pour chaque appareil, limites, survitesse, distance, nouveau vol, pause, choix retenu, anglais, téléphone, aucune erreur.

Usage : python3 tests/e2e_compteur.py [pc|tel|en|ac0|ac1]   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, re, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
THREE = os.environ.get('THREE_PATH', str(ROOT / 'frontend/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
OUT = ROOT / 'tests/out/compteur'; OUT.mkdir(parents=True, exist_ok=True)
res = []
def check(n, c, d=''):
    res.append(bool(c)); print(('  ✔ ' if c else '  ✘ ') + n + ('' if c else f' — {d}'), flush=True)
def num(t): return float(re.sub(r'[^0-9,\-]', '', t.replace('−', '-')).replace(',', '.') or 'nan')
LIRE = "(()=>{ const o={}; document.querySelectorAll('#ps-cpt [data-e]').forEach(e=>o[e.dataset.e]=e.textContent); o.alerte=!!document.querySelector('#ps-cpt .sv-alert'); o.ad=airdata(); return o; })()"
VOL = """([k, v, alt]) => { selAC = k; selMI = AC[k].kind === 'fw' ? 'jfk-cdg' : 'heli-ny'; startMission(); paused = true; const m = document.getElementById('menu'); m.hidden = true;
  S.onGround = false; S.alt = alt; S.V = v; S.gam = 0.02; S.ve = v; S.vn = 0; S.vu = 2; }"""

def ouvrir(b, W, H, langue='fr'):
    c = b.new_context(viewport={'width': W, 'height': H}, is_mobile=W < 500, has_touch=W < 500)
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    if langue != 'fr': c.add_init_script(f"try{{localStorage.setItem('cs-lang','{langue}')}}catch(e){{}}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a320:jfk-cdg:free')
    fr = None
    for _ in range(120):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!window.__PS_CPT__ && !!MI && !!document.getElementById('b-compteur')"): break
        except Exception: pass
    pg.wait_for_timeout(6000)  # le lancement du parcours se termine (il rouvre et referme des écrans)
    return c, pg, fr, errs

def frais(fr):
    """Attend deux lectures du compteur : le rendu 3D logiciel ralentit les minuteries, un délai fixe lirait une ancienne valeur."""
    n = fr.evaluate('__PS_CPT__.n'); fr.wait_for_function('n => __PS_CPT__.n >= n + 2', arg=n, timeout=20000)

def commun(pg, fr, tag):
    fr.evaluate(VOL, ['a320', 128, 1500])
    pg.wait_for_timeout(500)
    check(f'{tag} : fermé au départ', fr.evaluate("document.getElementById('ps-cpt').hidden"))
    # Le chargement 3D logiciel bloque parfois la page plusieurs secondes : clics du DOM, comme e2e_menubar.py, après ouverture constatée.
    fr.evaluate("document.getElementById('b-tabs').click()"); fr.wait_for_function("__PS_MENUBAR__.open && document.getElementById('b-compteur').offsetHeight >= 40", timeout=20000)
    fr.evaluate("document.getElementById('b-compteur').click()"); fr.wait_for_function('!__PS_MENUBAR__.open && !document.getElementById("ps-cpt").hidden', timeout=20000); frais(fr)
    check(f'{tag} : « 🧭 Compteur » du menu ouvre le panneau', fr.locator('#ps-cpt').is_visible())
    r = fr.evaluate("(()=>{ const r=document.getElementById('ps-cpt').getBoundingClientRect(), b=document.getElementById('bar').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, innerWidth, b.top]; })()")
    check(f'{tag} : panneau dans l\'écran, au-dessus de la barre', r[0] >= 0 and r[1] >= 0 and r[2] <= r[4] and r[3] <= r[5], r)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None, args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    quoi = sys.argv[1:] or ['pc', 'ac0', 'ac1', 'tel', 'en']   # parties indépendantes
    for lot in (0, 1):
        if f'ac{lot}' not in quoi: continue
        c, pg, fr, errs = ouvrir(b, 640, 480); fr.evaluate(VOL, ['a320', 128, 1500]); fr.evaluate('__PS_CPT__.basculer(true)'); frais(fr)
        cles = fr.evaluate("Object.keys(AC)")[lot::2]; print('  appareils :', cles)
        for k in cles:
            fw = fr.evaluate("k => AC[k].kind === 'fw'", k); lent = k == 'c172'
            fr.evaluate(VOL, [k, 50 if lent or not fw else 128, 600 if not fw else 1500]); frais(fr)
            v = fr.evaluate(LIRE); a = v['ad']
            ok = abs(num(v['ias']) - max(0, a['cas'])) <= 1 and abs(num(v['gs']) - a['gs']) <= 1 and abs(num(v['alt']) - a['alt']) <= 1 and abs(num(v['vz']) - a['vs']) <= 6 and abs(num(v['mach']) - a['M']) <= 0.006 and abs(num(v['big']) - max(0, a['cas'])) <= 1
            check(f'{k} : vitesses, altitude, V/S et Mach = airdata()', ok, v)
            check(f'{k} : arc de limite au cadran, pas d\'alerte', fr.evaluate("!!document.querySelector('#ps-cpt .sv-over')") and not v['alerte'], v)
            fr.evaluate("(()=>{ S.V = (A.kind === 'fw' ? A.Vmo : A.Vne) * KT * 1.25; })()"); frais(fr); v = fr.evaluate(LIRE)
            check(f'{k} : survitesse signalée', v['alerte'] and fr.evaluate('overspeed()'), v)
        check(f'lot {lot} : aucune erreur JavaScript', not errs, errs[:3]); c.close()
    if 'pc' in quoi:
        c, pg, fr, errs = ouvrir(b, 1366, 800); commun(pg, fr, 'pc')
        # distance en temps simulé, pause, nouveau vol
        fr.evaluate(VOL, ['a320', 128, 1500]); frais(fr)
        d0 = num(fr.evaluate(LIRE)['dist']); fr.evaluate("window.__t0 = simMs; window.__tenir = setInterval(() => { S.V = 128; S.gam = 0; S.alt = 1500; S.onGround = false; crashed = null; }, 20); paused = false")
        for _ in range(6): fr.evaluate("simMs += 30000"); frais(fr)
        fr.evaluate("paused = true; clearInterval(window.__tenir)"); frais(fr)
        bl, gs, dt = fr.evaluate("[__PS_CPT__.bilan(), airdata().gs * KT, (simMs - window.__t0) / 1000]"); d1 = num(fr.evaluate(LIRE)['dist'])
        check('distance : vitesse sol × temps simulé (plus de 3 min)', d0 == 0 and dt >= 180 and abs(bl['distance'] - gs * dt) < 0.05 * gs * dt and abs(d1 - bl['distance'] / 1852) < 0.06, (d0, d1, bl, gs, dt))
        fr.evaluate("simMs += 30000"); frais(fr); check('pause : la distance ne bouge plus', num(fr.evaluate(LIRE)['dist']) == d1)
        fr.evaluate(VOL, ['a320', 128, 1500]); frais(fr); check('nouveau départ : distance à zéro', num(fr.evaluate(LIRE)['dist']) == 0)
        fr.evaluate("document.querySelector('#ps-cpt [data-p=sol]').click()"); frais(fr); v = fr.evaluate(LIRE); check('cadran sur la vitesse sol', abs(num(v['big']) - v['ad']['gs']) <= 1, v)
        fr.evaluate("window.__a = JSON.stringify([S.V, S.alt, S.lat, S.lon])"); fr.evaluate("document.querySelector('#ps-cpt [data-p=indiquee]').click()"); frais(fr)
        check('le compteur ne modifie pas le vol', fr.evaluate("window.__a === JSON.stringify([S.V, S.alt, S.lat, S.lon])"))
        q = fr.locator('#ps-cpt .cpt-h span').bounding_box(); x0 = fr.evaluate("document.getElementById('ps-cpt').getBoundingClientRect().left")
        pg.mouse.move(q['x'] + 8, q['y'] + 8); pg.mouse.down(); pg.mouse.move(q['x'] + 308, q['y'] + 48, steps=5); pg.mouse.up(); frais(fr)
        x1 = fr.evaluate("document.getElementById('ps-cpt').getBoundingClientRect().left"); check('déplaçable par son titre, sans passer sous la barre', abs(x0 + 300 - x1) < 3 and fr.evaluate("document.getElementById('ps-cpt').getBoundingClientRect().bottom <= document.getElementById('bar').getBoundingClientRect().top"), (x0, x1))
        pg.wait_for_timeout(400); pg.screenshot(path=str(OUT / 'pc.png'))
        fr.evaluate(VOL, ['h125', 50, 600]); pg.wait_for_timeout(900); pg.screenshot(path=str(OUT / 'pc_h125.png'))
        fr.evaluate("document.getElementById('menu').hidden = false"); fr.wait_for_function("document.getElementById('ps-cpt').hidden", timeout=20000); check('masqué sur l\'écran d\'accueil', True); fr.evaluate("document.getElementById('menu').hidden = true")
        check('compteur sans erreur interne', fr.evaluate("__PS_CPT__.err") == '', fr.evaluate("__PS_CPT__.err"))
        check('ouverture retenue', fr.evaluate("JSON.parse(localStorage.getItem('ps-compteur')).open") is True)
        fr.wait_for_function("!document.getElementById('ps-cpt').hidden", timeout=20000); fr.evaluate("document.querySelector('#ps-cpt .cpt-x').click()"); check('✕ ferme le panneau', fr.evaluate("document.getElementById('ps-cpt').hidden"))
        check('pc : aucune erreur JavaScript', not errs, errs[:3]); c.close()
    if 'tel' in quoi:
        c, pg, fr, errs = ouvrir(b, 390, 844); commun(pg, fr, 'téléphone')
        t = fr.evaluate("[...document.querySelectorAll('#ps-cpt button')].map(b=>{const r=b.getBoundingClientRect();return Math.min(r.height, 99)})"); check('téléphone : boutons d\'au moins 44 px', min(t) >= 44, t)
        check('téléphone : rien ne déborde du panneau', fr.evaluate("(()=>{const p=document.getElementById('ps-cpt');return p.scrollWidth<=p.clientWidth})()"))
        pg.screenshot(path=str(OUT / 'tel.png'))
        check('téléphone : aucune erreur JavaScript', not errs, errs[:3]); c.close()
    if 'en' in quoi:
        c, pg, fr, errs = ouvrir(b, 640, 480, 'en'); fr.evaluate(VOL, ['a320', 128, 1500]); fr.evaluate('__PS_CPT__.basculer(true)'); frais(fr)
        try: fr.wait_for_function("/Ground speed/.test(document.getElementById('ps-cpt').textContent) && /knots/.test(document.querySelector('#ps-cpt [data-e=gs]').textContent)", timeout=20000); en = True
        except Exception: en = False
        check('anglais : libellés et unités traduits', en, fr.evaluate("document.getElementById('ps-cpt').innerText")[:400]); check('anglais : aucune erreur JavaScript', not errs, errs[:3]); c.close()
    b.close()
print(f'{sum(res)}/{len(res)} vérifications'); sys.exit(0 if all(res) else 1)
