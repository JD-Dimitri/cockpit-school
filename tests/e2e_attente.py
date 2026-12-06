"""Sous-étapes « Attendre » de la check-list (06/12/2026, legacy-ext/attente.ts) : « Moteur 2 stabilisé » dit ce qui manque
(ex. APU BLEED OFF) ou l'avancement (N2 %, secondes restantes) ; un appui corrige la condition ou accélère le temps.

Usage : python3 tests/e2e_attente.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 390, 'height': 844})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a320:full-fw:guide')
    fr = None
    for _ in range(60):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!MI && GD.steps && GD.steps.length>5 && !!window.__PS_WAIT__"): break
        except Exception: pass
    ie = fr.evaluate("GD.steps.findIndex(s=>/Démarrage du moteur 2/.test(s.t))")
    fr.evaluate(f"""(()=>{{ for(let i=0;i<{ie};i++) (GD.steps[i].items||[]).forEach(it=>{{ try{{ if(!it[1]() && it[2]) it[2](); }}catch(e){{}} }}); goStep({ie});
      GD.steps[{ie}].items.slice(0,2).forEach(it=>{{ try{{ if(!it[1]() && it[2]) it[2](); }}catch(e){{}} }}); SYS.apuBl=false; CKL.open(); }})()""")
    pg.wait_for_timeout(3500)
    row = "[...document.querySelectorAll('#ckl button.it.miss')].find(b=>/Moteur 2 stabilis/.test(b.textContent))"
    t = fr.evaluate(f"(()=>{{ const b={row}; return b?b.textContent:''; }})()")
    check('ligne « Moteur 2 stabilisé » : condition manquante affichée (APU BLEED OFF)', 'bloqué' in t and 'APU BLEED' in t, t)
    fr.evaluate(f"{row}.click()"); pg.wait_for_timeout(600)
    check('appui : APU BLEED remis sur ON', fr.evaluate("SYS.apuBl===true"))
    pg.wait_for_timeout(6000)
    t = fr.evaluate(f"(()=>{{ const b={row}; return b?b.textContent:''; }})()")
    check('démarrage en cours : N2 et secondes restantes affichés', 'démarrage en cours' in t and 'N2' in t and ' s ' in t, t)
    fr.evaluate(f"{row}.click()"); pg.wait_for_timeout(1200)
    check('appui : temps accéléré', fr.evaluate("rate") >= 4, fr.evaluate("rate"))
    for _ in range(40):
        pg.wait_for_timeout(1000)
        if fr.evaluate("S.eng[1]"): break
    check('moteur 2 stabilisé, sous-étape cochée', fr.evaluate(f"S.eng[1] && GD.steps[{ie}].items[2][1]()"))
    pg.wait_for_timeout(1200)
    check('retour au rythme choisi après la stabilisation', fr.evaluate("!window.__PS_ACCEL__ && rate <= 6"), fr.evaluate("rate"))
    check('aucune erreur JavaScript', not errs, errs[:2])
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
