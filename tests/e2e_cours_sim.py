"""Du cours à la simulation : le bouton ouvre toujours l'appareil du cours (auteur, 27/12/2026 20:00 : depuis un cours sur le Rafale, un autre vol démarrait).
Servir frontend/dist sur 8766 (ou FRONT_URL), puis : python3 tests/e2e_cours_sim.py [appareils à lancer pour de vrai]"""
import os, pathlib, re, sys, urllib.parse
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); T3 = (pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js').read_text(encoding='utf-8'); ko = []
AC = ['a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'rafale', 's76', 'h125', 'r44']
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
LIENS = "()=>[...document.querySelectorAll('main a[href^=\"#/simulateur/\"]')].map(a=>decodeURIComponent(a.getAttribute('href')))"
de = lambda L: {re.match(r'#/simulateur/(?:go|ac|sys):([a-z0-9]+)', h).group(1) for h in L if re.match(r'#/simulateur/(go|ac|sys):', h)}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    def page():
        c = b.new_context(viewport={'width': 1000, 'height': 800}); c.add_init_script("window.__PT_DEMO__=true"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript')); g = c.new_page(); g.set_default_timeout(90000); return g
    g = page(); g.goto(U + '/#/cours')
    def va(h, s='main h1'): g.evaluate("h=>{location.hash=h}", h); g.wait_for_selector(s); g.wait_for_timeout(350); return g.evaluate(LIENS)
    for a in AC:
        mal = []
        for m in ('vues', 'equipements', 'inverse', 'ordre', 'ordre:1'):
            L = va(f'#/cours/aeronef/{a}/{m}'); n = g.locator('.ae-ph-n button').count()
            for k in range(n if m == 'ordre' else 0):
                g.locator('.ae-ph-n button').nth(k).click(); g.wait_for_timeout(40); L += g.evaluate(LIENS)
            if de(L) - {a}: mal.append((m, de(L)))
        L = va(f'#/cours/ateliers/{a}'); mal += [('ateliers', de(L))] if de(L) - {a} else []; ok(not mal, f'{a} : tous les boutons de ses cours ouvrent cet appareil', mal)
    for h in ('extreme/g-rafale', 'extreme/catapulte'): L = va('#/cours/' + h); r = [x for x in L if ':rafale:' in x]; ok(L and ':rafale:' in L[0] and len(r) == 3, f'{h} : le bandeau et les deux chapitres du Rafale ouvrent le Rafale', L)
    va('#/cours/aeronefs/' + {'rafale': 'dassault-rafale'}.get('rafale')); g.wait_for_timeout(600)
    # pour de vrai : on touche le bouton, l'avion du vol est celui du cours
    for a in (sys.argv[1:] or ['rafale', 'b777', 'r44']):
        g = page(); g.goto(U + f'/#/cours/aeronef/{a}/ordre'); g.wait_for_selector('main .pv-sim'); g.locator('main .ae-ph-n ~ .pv-sim, main .pv-sim').last.click(); r = None
        for _ in range(120):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try: r = f.evaluate("()=>document.getElementById('menu').hidden?[ACK,GD.on]:null")
            except Exception: r = None
            if r: break
        ok(r and r[0] == a, f'{a} : le vol lancé depuis le cours est bien sur cet appareil', r); g.context.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
