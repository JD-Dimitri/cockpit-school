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
        fr=[f for f in pg.frames if f!=pg.main_frame][0]; E=fr.evaluate
        E(PREP_EXIT); E("__PS_HUMAN__.load()"); pg.wait_for_timeout(3000)
        E("(()=>{ const b=document.getElementById('b-bat'); if(b) b.click(); })()"); pg.wait_for_timeout(3000)
        chk(E("__PS_INT__.on"),tag+' : dans l\'aérogare')
        us=E("(()=>{ const c=getComputedStyle(document.getElementById('ps-intui')); return c.userSelect||c.webkitUserSelect; })()"); print('us',us); chk(us=='none',tag+' : commandes sans sélection de texte (pas de « Copier » à l\'appui long)')
        # marche libre : 25 s en tournant, sans rester bloqué
        E("__PS_INT__.key.f=1; __PS_INT__.key.run=true; window.__T=setInterval(()=>{ __PS_INT__.p.yaw+=0.9; },2500)"); pg.wait_for_timeout(25000); E("clearInterval(__T); __PS_INT__.key.f=0; __PS_INT__.key.run=false")
        chk(E("(__PS_INT__.blocked||0)")<3,tag+' : marche libre 25 s en tournant, pas de blocage durable (%.1f s)'%E("(__PS_INT__.blocked||0)"))
        # coincé dans un obstacle : on s'en dégage
        E("(()=>{ const o=__PS_INT__.built.OB[0]; __PS_INT__.p.x=o.x; __PS_INT__.p.y=o.y; __PS_INT__.key.f=1; })()"); pg.wait_for_timeout(3000); E("__PS_INT__.key.f=0")
        chk(E("__PS_INT__.walkable(__PS_INT__.p.x,__PS_INT__.p.y)"),tag+' : coincé dans un banc : il s\'en dégage')
        # saut
        E("__PS_INT__.p.z=0; __PS_INT__.p.air=false"); E("document.querySelector('#ps-intui [data-a=jump]').click()"); pg.wait_for_timeout(1700); z1=E("__PS_INT__.p.zmax||0")
        chk(z1>0.05 and E("__PS_INT__.p.z")<0.01 and not E("!!__PS_INT__.dead"),tag+' : saut (%.2f m) puis retombe sur ses pieds'%z1)
        # tour, ascenseur, vigie, fenêtre, chute
        E("document.querySelector('#ps-intui [data-a=tour]').click()"); pg.wait_for_timeout(800)
        tw=json.loads(E("JSON.stringify(__PS_INT__.built.tw?{h:__PS_INT__.built.tw.b.h,top:__PS_INT__.built.tw.top}:null)")); print(tw)
        chk(bool(tw),tag+' : tour de contrôle du plan OpenStreetMap trouvée (%s)'%tw)
        E("document.querySelector('#ps-intui [data-a=lift]').click()"); pg.wait_for_timeout(2500)
        chk(E("__PS_INT__.p.z")>8,tag+' : ascenseur → vigie à %.0f m'%E("__PS_INT__.p.z"))
        E("__PS_INT__.fp=true; __PS_INT__.p.pitch=-0.25"); pg.wait_for_timeout(1500); pg.screenshot(path=f'/tmp/outputs/vigie-{tag}.png'); E("__PS_INT__.fp=false")
        E("(()=>{ const w=__PS_INT__.built.tw.win; __PS_INT__.p.yaw=Math.atan2(-w.nx,-w.ny); __PS_INT__.key.f=1; })()"); pg.wait_for_timeout(3000); E("__PS_INT__.key.f=0")
        chk(not E("!!__PS_INT__.dead") and E("__PS_INT__.p.z")>8,tag+' : fenêtre fermée : la vitre l\'arrête, il reste à la vigie')
        E("document.querySelector('#ps-intui [data-a=win]').click()"); pg.wait_for_timeout(300)
        chk(E("__PS_INT__.built.tw.win.open"),tag+' : fenêtre de la vigie ouverte')
        E("(()=>{ const w=__PS_INT__.built.tw.win; __PS_INT__.p.x=w.x+w.nx*1.0; __PS_INT__.p.y=w.y+w.ny*1.0; __PS_INT__.p.yaw=Math.atan2(-w.nx,-w.ny); __PS_INT__.key.f=1; })()"); pg.wait_for_timeout(400); E("document.querySelector('#ps-intui [data-a=jump]').click()"); pg.wait_for_timeout(9000); E("__PS_INT__.key.f=0")
        d=json.loads(E("JSON.stringify(__PS_INT__.dead||null)")); print(d)
        chk(bool(d) and d['h']>10,tag+' : saut par la fenêtre ouverte : chute mortelle (%s)'%d)
        chk(E("!!document.getElementById('ps-dead') && getComputedStyle(document.getElementById('ps-dead')).display==='flex'"),tag+' : écran « ☠ Chute mortelle »')
        pg.screenshot(path=f'/tmp/outputs/chute-{tag}.png')
        E("(()=>{ const b=document.querySelector('#ps-dead [data-r]'); if(b) b.click(); return 1; })()"); pg.wait_for_timeout(800)
        chk(not E("!!__PS_INT__.dead") and E("__PS_INT__.p.z")<0.5,tag+' : « Recommencer » : au pied de la tour')
        # suivre l'avion depuis la vigie : le regard vise l'avion ; l'avion bouge pendant qu'on reste dans le bâtiment
        E("__PS_INT__.p.z=0"); E("document.querySelector('#ps-intui [data-a=lift]').click()"); pg.wait_for_timeout(800)
        E("document.querySelector('#ps-intui [data-a=follow]').click()"); E("S.onGround=true; S.V=60*KT; S.thr=1; paused=false; crashed=null"); pg.wait_for_timeout(2500)
        ang=E("(()=>{ const mp=new THREE.Vector3(); MODEL.getWorldPosition(mp); const d=mp.sub(camera.position).normalize(), f=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion); return Math.acos(Math.max(-1,Math.min(1,d.dot(f))))*180/Math.PI; })()")
        chk(ang<3 and E("__PS_INT__.on"),tag+' : « ✈ Suivre l\'avion » : on regarde l\'avion depuis le bâtiment (écart %.1f°), on reste dedans'%ang)
        pg.screenshot(path=f'/tmp/outputs/vigie-avion-{tag}.png')
        chk(not errs and not E("__PS_INT__.err"),tag+' : aucune erreur '+str(errs[:2])+str(E("__PS_INT__.err")))
        c.close()
    print('BILAN',len(ok),'/',len(ok)+len(bad)); b.close()
