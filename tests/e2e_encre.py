"""Passage d'un thème à l'autre comme une encre (maquette J3DS V12) : 1 ↔ 2, sombre ↔ clair, appui répété, animations réduites, repli, simulateur.
Servir frontend/dist sur le port 8766 (ou FRONT_URL), puis : python3 tests/e2e_encre.py [dossier de captures]"""
import io, os, pathlib, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; n = [0, 0]
T3 = pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js'
def ok(c, m, d=''): n[0 if c else 1] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
ANIM = "()=>document.getAnimations().filter(a=>(a.effect.pseudoElement||'')==='::view-transition-new(root)')"
FIGE = "(t)=>{const L=(" + ANIM + ")();L.forEach(a=>{a.pause();a.currentTime=t});return L.map(a=>[a.animationName,a.effect.getTiming().duration])}"
FIN = "()=>document.getAnimations().forEach(a=>{if((a.effect.pseudoElement||'').startsWith('::view-transition'))a.finish()})"
ETAT = "()=>[document.documentElement.dataset.design,document.documentElement.dataset.ui,localStorage.getItem('cs-design'),localStorage.getItem('cs-ui')]"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); E = []
    def page(w, h, tel=False, **k):
        c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=tel, has_touch=tel, **k); c.add_init_script("window.__PT_DEMO__=true")
        if T3.exists(): c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3.read_text(encoding='utf-8'), content_type='text/javascript'))
        g = c.new_page(); g.set_default_timeout(30000); g.on('pageerror', lambda e: E.append(str(e)[:200])); return g
    def attend(g): g.wait_for_function("()=>!!document.documentElement.dataset.encre"); g.wait_for_function("()=>(" + ANIM + ")().length>0")
    def libre(g): g.evaluate(FIN); g.wait_for_function("()=>!document.documentElement.dataset.encre")
    for w, h, tel in ((1280, 800, False), (390, 844, True)):
        g = page(w, h, tel); q = 'téléphone' if tel else 'PC'; g.goto(URL + '#/cours/ateliers'); g.wait_for_selector('.ae-cartes'); g.wait_for_timeout(700)
        if tel:
            g.locator('.nav-burger').click(); m = g.evaluate("()=>{const n=document.querySelector('#nav-main').getBoundingClientRect(),v=getComputedStyle(document.querySelector('.nav-voile'));return [n.left,innerWidth-n.right,n.height,v.backdropFilter,Math.min(...[...document.querySelectorAll('#nav-main a,#nav-main .ui-toggle,#nav-main .design-toggle button')].map(x=>x.getBoundingClientRect().height))]}")
            ok(abs(m[0] - m[1]) < 2 and 490 <= m[2] <= 540 and 'blur' in m[3] and m[4] >= 40, f'téléphone : panneau centré, {m[2]:.0f} px de haut (sept entrées), page floue, boutons de {m[4]:.0f} px au moins', m)
        bt = lambda s: g.locator(s).locator('visible=true').first; avant = g.screenshot()
        bt('.design-toggle button:has-text("2")').click(); attend(g); a = g.evaluate(FIGE, 1200 if tel else 1300); g.wait_for_timeout(250); milieu = g.screenshot(); ok(a == [[x, 2400 if tel else 2600] for x in ('encre-left', 'encre-net')], f'{q} : 1 → 2, nuage lent et flou venant de la gauche', a); libre(g); g.wait_for_timeout(300); apres = g.screenshot()
        ok(milieu != avant and milieu != apres and avant != apres, f'{q} : au milieu, ni le thème 1 ni le thème 2 seul'); ok(g.evaluate(ETAT) == ['hud', 'sombre', '2', 'sombre'], f'{q} : thème 2 posé et gardé', g.evaluate(ETAT))
        if OUT: OUT.mkdir(parents=True, exist_ok=True); [(OUT / f'encre_{q}_{k}.png').write_bytes(x) for k, x in (('1_avant', avant), ('2_milieu', milieu), ('3_apres', apres))]
        bt('.design-toggle button:has-text("1")').click(); attend(g); ok(g.evaluate(FIGE, 100)[0][0] == 'encre-right', f'{q} : 2 → 1, encre venant de la droite'); libre(g); ok(g.evaluate(ETAT)[0] == 'luxe', f'{q} : retour au thème 1')
        bt('.design-toggle button:has-text("3")').click(); attend(g); ok(g.evaluate(FIGE, 100)[0][0] == 'encre-left', f'{q} : 1 → 3 (noir et or), même encre'); libre(g); ok(g.evaluate(ETAT) == ['or', 'sombre', '3', 'sombre'], f'{q} : thème 3 posé et gardé', g.evaluate(ETAT)); bt('.design-toggle button:has-text("1")').click(); attend(g); ok(g.evaluate(FIGE, 100)[0][0] == 'encre-right', f'{q} : 3 → 1, même encre'); libre(g)
        ok(not g.locator('#cs-air').count(), f'{q} : pas d\'air chaud entre deux thèmes sombres')
        bt('.ui-toggle').click(); attend(g); g.wait_for_selector('#cs-air', state='attached'); libre(g); ok(g.evaluate(ETAT)[1] == 'clair', f'{q} : sombre → clair, même encre')
        # air chaud derrière le nuage (auteur, 28/12/2026 18:54) : la page est réfractée, le souffle file vers la gauche, puis tout disparaît
        g.wait_for_function("()=>{const a=document.getElementById('cs-air');return a&&/url/.test(a.style.backdropFilter)}"); X = "()=>{const i=document.querySelector('#cs-chaleur feImage');return i?+i.getAttribute('x'):-1e9}"; x0 = g.evaluate(X); g.wait_for_timeout(500); x1 = g.evaluate(X)
        ok(x1 < x0 and g.evaluate("()=>{const a=document.getElementById('cs-air');return !a||getComputedStyle(a).pointerEvents==='none'}"), f'{q} : air chaud vers la gauche, sans bloquer la page', (x0, x1)); g.wait_for_selector('#cs-air', state='detached'); ok(not g.locator('#cs-chaleur').count(), f'{q} : page nette après le souffle')
        bt('.design-toggle button:has-text("2")').click(); attend(g); libre(g); ok(g.evaluate(ETAT) == ['hud', 'sombre', '2', 'sombre'], f'{q} : clair → 2 en un seul passage', g.evaluate(ETAT)); ok(bt('.ui-toggle').get_attribute('aria-checked') == 'false', f'{q} : l\'interrupteur suit')
        z = g.evaluate("()=>{const b=[...document.querySelectorAll('.design-toggle button')].find(x=>x.offsetParent&&x.textContent==='1');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));return document.documentElement.dataset.encre||''}"); ok(z == 'right', f'{q} : le bouton répond dès que le doigt se pose', z); attend(g); libre(g); g.wait_for_timeout(1600)
        bt('.design-toggle button:has-text("2")').click(); attend(g); libre(g); g.wait_for_timeout(1600)
        # appui pendant le passage : il s'accélère, puis le dernier choix est joué
        bt('.design-toggle button:has-text("1")').click(); attend(g); g.evaluate("()=>[...document.querySelectorAll('.ui-toggle')].find(x=>x.offsetParent).click()"); v = g.evaluate("async()=>{const a=(" + ANIM + ")()[0];await a.ready;return a.playbackRate}")   # la vitesse change à l'image suivante
        g.wait_for_function("()=>document.documentElement.dataset.ui==='clair'"); libre(g); ok(v == 4 and g.evaluate(ETAT)[:2] == ['luxe', 'clair'], f'{q} : deuxième appui, passage accéléré puis dernier choix joué', (v, g.evaluate(ETAT)))
        
        if tel:
            g.locator('.nav-voile').click(position={'x': 20, 'y': 800}); ok(not g.locator('.nav-voile').count(), 'téléphone : toucher la page floue ferme le panneau')
        g.reload(); g.wait_for_timeout(800); ok(g.evaluate(ETAT)[:2] == ['luxe', 'clair'] and not g.evaluate("document.documentElement.dataset.encre||''"), f'{q} : choix retrouvé après rechargement, sans encre'); g.context.close()
    g = page(1000, 700, reduced_motion='reduce'); g.goto(URL + '#/cours/ateliers'); g.wait_for_selector('.ae-cartes'); g.locator('.design-toggle button', has_text='2').locator('visible=true').first.click(); ok(g.evaluate(ETAT)[0] == 'hud' and not g.evaluate("document.documentElement.dataset.encre||''"), 'animations réduites : changement immédiat'); g.context.close()
    g = page(1000, 700); g.add_init_script("delete Document.prototype.startViewTransition"); g.goto(URL + '#/cours/ateliers'); g.wait_for_selector('.ae-cartes'); g.locator('.design-toggle button', has_text='2').locator('visible=true').first.click(); ok(g.evaluate(ETAT)[0] == 'hud' and g.evaluate("document.documentElement.classList.contains('encre-fondu')"), 'navigateur ancien : fondu des couleurs'); g.context.close()
    # simulateur : le menu 🎨 passe par la même encre
    g = page(1100, 750); g.goto(URL + '#/simulateur/sys:a320'); g.wait_for_timeout(9000); f = [x for x in g.frames if x != g.main_frame][0]; f.wait_for_function('()=>!!window.__PS_THEMES__'); g.evaluate("()=>{window.__vu=0;new MutationObserver(()=>{if(document.documentElement.dataset.encre)window.__vu++}).observe(document.documentElement,{attributes:true})}"); f.evaluate("()=>{__PS_THEMES__.menu();[...document.querySelectorAll('#ps-thm button')].find(b=>/grad/i.test(b.textContent)).click()}"); g.wait_for_function('()=>window.__vu>0'); g.wait_for_function("()=>!document.documentElement.dataset.encre"); ok(f.evaluate("document.body.classList.contains('th-grade')"), 'simulateur : menu 🎨 avec la même encre')
    ok(not E, 'aucune erreur JavaScript', E[:4]); b.close()
print(f'{n[0]}/{sum(n)} vérifications'); sys.exit(1 if n[1] else 0)
