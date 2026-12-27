"""Quitter un vol et y revenir (auteur, 27/12/2026 20:02) : réinitialiser, ou garder ; au retour, reprendre, supprimer ou choisir un autre vol.
Servir frontend/dist sur 8766 (ou FRONT_URL), puis : python3 tests/e2e_quitter.py"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); T3 = (pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js').read_text(encoding='utf-8'); ko = []
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 390, 'height': 780}); c.add_init_script("window.__PT_DEMO__=true"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript'))
    g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:160]))
    def cadre(cond, n=200):
        for _ in range(n):
            g.wait_for_timeout(300); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate(cond): return f
            except Exception: pass
        return None
    def va(h): g.goto('about:blank'); g.goto(U + '/#/' + h)
    VOL = "()=>!!window.__PS_QUIT__&&__PS_QUIT__.enVol()"; BOITE = "()=>!!document.getElementById('ps-quit')"
    va('simulateur/go:c172:full-c172:guide'); f = cadre("()=>!!window.__PS_QUIT__&&__PS_QUIT__.enVol()&&GD.on&&GD.steps.length>5"); f.evaluate("()=>{try{__PS_NAR_STOP__()}catch(e){}JUMP(4,'guide')}"); g.wait_for_timeout(2500); e0 = f.evaluate("GD.i")
    retour = "()=>document.getElementById('b-back').click()"
    f.evaluate(retour); g.wait_for_timeout(500); t = f.inner_text('#ps-quit') if f.evaluate(BOITE) else ''; ok('Quitter ce vol ?' in t and 'Quitter, je reviendrai' in t and 'Quitter et réinitialiser' in t and 'Cessna 172' in t and f'étape {e0} ' in t, 'quitter : la boîte nomme l\'avion, l\'étape, et propose les deux choix', t)
    if CAP: g.screenshot(path=CAP + '/quitter_1.png')
    f.click('#ps-quit [data-q=rester]'); g.wait_for_timeout(300); ok(f.evaluate(VOL) and not f.evaluate("paused"), 'rester : le vol continue')
    f.evaluate(retour); f.click('#ps-quit [data-q=garder]'); g.wait_for_timeout(1500); ok(f.evaluate("()=>!document.getElementById('menu').hidden&&!!localStorage.getItem('ps-vol-garde')") and not f.evaluate(BOITE), 'je reviendrai : vol gardé, retour à la liste, sans boîte tout de suite'); ok('Vol gardé' in f.inner_text('#ps-garde'), 'la liste montre le vol gardé')
    va('simulateur'); f = cadre("()=>!!document.querySelector('#ps-start [data-start]')&&!!document.querySelector('#ps-aero .av')"); ok(not f.evaluate(BOITE), 'page Démarrer : pas encore de boîte'); f.evaluate("()=>document.querySelector('#ps-start [data-start]').click()"); f = cadre(BOITE, 100); t = f.inner_text('#ps-quit') if f else ''; ok('Tu voulais revenir à ce vol' in t and 'Cessna 172' in t and 'Reprendre ce vol' in t and 'supprimer' in t.lower() and 'autre vol' in t, 'au retour : la boîte rappelle le vol et donne trois choix', t)
    if CAP: g.screenshot(path=CAP + '/quitter_2.png')
    f.click('#ps-quit [data-q=reprendre]'); f = cadre(f"()=>__PS_QUIT__.enVol()&&ACK==='c172'&&GD.on&&GD.i==={e0}", 60); ok(bool(f), f'reprendre : même avion, étape {e0}')
    # vol quitté sans le bouton : gardé quand même
    f = f or cadre(VOL); g.wait_for_timeout(6500); g.evaluate("()=>{location.hash='#/cours/meteo'}"); g.wait_for_timeout(800); va('simulateur'); f = cadre("()=>!!document.querySelector('#ps-start [data-start]')&&!!document.querySelector('#ps-aero .av')"); f.evaluate("()=>document.querySelector('#ps-start [data-start]').click()"); f = cadre(BOITE, 100); ok(bool(f), 'quitté par une autre page : le vol est gardé aussi')
    f.evaluate("()=>localStorage.setItem('cs-temoin','1')"); f.click('#ps-quit [data-q=supprimer]'); f = cadre("()=>!!document.querySelector('#ps-start [data-start]')&&!!document.querySelector('#ps-aero .av')"); ok(f and f.evaluate("()=>!localStorage.getItem('ps-vol-garde')&&!localStorage.getItem('ps-vol-auto')&&localStorage.getItem('cs-temoin')==='1'"), 'supprimer : vol effacé, simulateur neuf, le reste gardé'); f.evaluate("()=>document.querySelector('#ps-start [data-start]').click()"); g.wait_for_timeout(2500); ok(not f.evaluate(BOITE) and not f.evaluate("()=>!!document.getElementById('ps-garde')"), 'plus aucune boîte')
    ok(not er, 'aucune erreur JavaScript', er[:3]); b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
