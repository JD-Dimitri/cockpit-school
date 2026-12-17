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
        vis=E("[...document.querySelectorAll('#bar > button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim())"); print(vis)
        chk(vis==['← Retour','☰ Menu'],tag+' : barre réduite à « ← Retour » et « ☰ Menu »')
        pg.screenshot(path=f'/tmp/outputs/barre-{tag}.png')
        E("document.getElementById('b-tabs').click()"); pg.wait_for_timeout(500)
        vis2=E("[...document.querySelectorAll('#bar > button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim())"); print(len(vis2), vis2[:12])
        chk(len(vis2)>15 and any('Carte' in v for v in vis2) and any('Accueil' in v for v in vis2),tag+' : « ☰ Menu » déplie les onglets (%d), dont Carte et Accueil'%len(vis2))
        pg.screenshot(path=f'/tmp/outputs/menu-{tag}.png')
        E("document.getElementById('b-map').click()"); pg.wait_for_timeout(700)
        chk(not E("__PS_MENUBAR__.open"),tag+' : un onglet choisi referme le menu')
        chk(not errs,tag+' : aucune erreur '+str(errs[:2]))
        c.close()
    print('BILAN',len(ok),'/',len(ok)+len(bad)); b.close()
