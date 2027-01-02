import json
from playwright.sync_api import sync_playwright
THREE='/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'
ok=[];bad=[]
def chk(c,m):
    (ok if c else bad).append(m); print(('OK ' if c else 'KO ')+m, flush=True)
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for vp in [{'width':1280,'height':800},{'width':390,'height':844}]:
        mob=vp['width']<500; tag='mobile' if mob else 'PC'
        c=b.new_context(viewport=vp, **({'device_scale_factor':2,'is_mobile':True,'has_touch':True} if mob else {})); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
        fr=[f for f in pg.frames if f!=pg.main_frame][0]; E=fr.evaluate; E(PREP_EXIT); pg.wait_for_timeout(1500)
        chk(E("!!document.getElementById('b-theme')"),tag+' : bouton « 🎨 Thème » dans la barre')
        E("__PS_THEMES__.menu()"); pg.wait_for_timeout(300)
        opts=E("[...document.querySelectorAll('#ps-thm button')].map(b=>[b.textContent,b.disabled])"); print(opts)
        chk(any('Militaire' in o[0] and o[1] for o in opts),tag+' : « Militaire » grisé hors Rafale')
        E("__PS_THEMES__.menu()")
        E("__PS_THEMES__.apply('grade')"); pg.wait_for_timeout(900)
        chk(E("document.body.classList.contains('th-grade') && getComputedStyle(document.getElementById('hud')||document.body).backgroundImage.includes('23, 24, 27')"),tag+' : thème « Pilote gradé » : panneaux noirs liserés or (choix de l\'auteur, thème repris depuis)')
        pg.screenshot(path=f'/tmp/outputs/theme-grade-{tag}.png')
        E("ACK='rafale'; A=AC.rafale"); pg.wait_for_timeout(900); E("__PS_THEMES__.apply('militaire')"); pg.wait_for_timeout(900)
        chk(E("document.body.classList.contains('th-mil')"),tag+' : thème « Militaire » sur le Rafale')
        pg.screenshot(path=f'/tmp/outputs/theme-militaire-{tag}.png')
        E("ACK='a320'; A=AC.a320"); [pg.wait_for_timeout(800) for _ in range(8) if E("document.body.classList.contains('th-mil')")]
        chk(not E("document.body.classList.contains('th-mil')"),tag+' : retour à un autre appareil → plus de camouflage')
        E("ACK='rafale'; A=AC.rafale"); pg.wait_for_timeout(1600)
        chk(E("document.body.classList.contains('th-mil')"),tag+' : de nouveau sur le Rafale → camouflage rétabli (choix mémorisé)')
        E("__PS_THEMES__.apply('luxe')")
        chk(not errs,tag+' : aucune erreur '+str(errs[:2]))
        c.close()
    print('BILAN',len(ok),'/',len(ok)+len(bad)); b.close()
