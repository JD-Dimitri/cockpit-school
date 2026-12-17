import json
from playwright.sync_api import sync_playwright
THREE='/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'
ok=[];bad=[]
def chk(c,m):
    (ok if c else bad).append(m); print(('OK ' if c else 'KO ')+m, flush=True)
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
    fr=[f for f in pg.frames if f!=pg.main_frame][0]; E=fr.evaluate; E(PREP_EXIT); pg.wait_for_timeout(1500)
    vis=E("[...document.querySelectorAll('#bar > button')].filter(b=>b.offsetParent).map(b=>b.id)"); print(vis)
    chk(vis==['b-back','b-tabs','b-jump'],'barre : Retour, Menu, 🧭 Étapes visibles')
    E("setView('walk')"); pg.wait_for_timeout(800); E("GD.walk.x=-60; GD.walk.z=-60"); pg.wait_for_timeout(500)
    a=E("JSON.stringify([GD.walk.x,GD.walk.z,GD.walk.yaw])"); E("IN.kb.arrowright=true"); pg.wait_for_timeout(800); E("IN.kb.arrowright=false"); pg.wait_for_timeout(300); b2=E("JSON.stringify([GD.walk.x,GD.walk.z,GD.walk.yaw])")
    a=json.loads(a); b2=json.loads(b2); print(a,b2)
    chk(abs(b2[0]-a[0])<0.05 and abs(b2[1]-a[1])<0.05 and b2[2]<a[2]-0.2,'marche : flèche droite = tourne sur soi-même vers la droite, sans se déplacer')
    E("GD.walk.x=-60; GD.walk.z=-60"); pg.wait_for_timeout(300); a=json.loads(E("JSON.stringify([GD.walk.x,GD.walk.z,GD.walk.yaw])")); E("IN.kb.arrowup=true"); pg.wait_for_timeout(800); E("IN.kb.arrowup=false"); pg.wait_for_timeout(300); b2=json.loads(E("JSON.stringify([GD.walk.x,GD.walk.z,GD.walk.yaw])"))
    import math
    d=(b2[0]-a[0])*(-math.sin(a[2]))+(b2[1]-a[1])*(-math.cos(a[2])); chk(d>0.3,'marche : flèche haut = avance dans le sens du regard (%.2f m)'%d)
    chk(not errs,'aucune erreur '+str(errs[:2]))
    print('BILAN',len(ok),'/',len(ok)+len(bad)); b.close()
