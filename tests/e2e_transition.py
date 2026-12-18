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
        pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(16000)
        fr=[f for f in pg.frames if f!=pg.main_frame][0]; E=fr.evaluate; E(PREP_EXIT); E("window.FF=true"); pg.wait_for_timeout(1500)
        for k in range(30):
            if E("!!document.getElementById('ps-back')"): break
            pg.wait_for_timeout(250)
        i0=E("GD.i"); print('i0',i0,E("__PS_TRANS__.count"),E("JSON.stringify(__PS_TRANS__.hist)")); chk(E("!!document.getElementById('ps-back') && document.getElementById('ps-back').disabled"),tag+' : bouton « ← Retour » présent, désactivé à la première étape')
        E("__PS_TRANS__.markUser(); document.getElementById('g-next').click()"); pg.wait_for_timeout(250)
        st=E("JSON.stringify({d:getComputedStyle(document.getElementById('ps-trans')).display, on:document.getElementById('ps-trans').classList.contains('on'), s:__PS_TRANS__.state, bf:getComputedStyle(document.getElementById('ps-trans')).backdropFilter})"); print(st)
        chk('"d":"flex"' in st and '"on":true' in st,tag+' : étape suivante → écran flouté, icône d\'avion')
        pg.wait_for_timeout(200); pg.screenshot(path=f'/tmp/outputs/transition-{tag}.png')
        for k in range(40):
            pg.wait_for_timeout(250)
            if E("__PS_TRANS__.state")=='IDLE': break
        chk(E("__PS_TRANS__.state")=='IDLE' and E("getComputedStyle(document.getElementById('ps-trans')).display")=='none',tag+' : scène révélée, plus de flou (%s ms)'%E("__PS_TRANS__.last&&__PS_TRANS__.last.ms"))
        i1=E("GD.i"); chk(i1>=i0+1,tag+f' : étape {i0} → {i1} (au-delà de +1 : progression automatique du moteur, autoTick)')
        # aller directement à l'étape 5 par la liste (bouton numéro)
        E("(()=>{ __PS_TRANS__.markUser(); const b=[...document.querySelectorAll('#guide button')].find(x=>x.textContent.trim()==='5'); if(b) b.click(); else __PS_TRANS__.navigateToStep(5); })()"); 
        for k in range(40):
            pg.wait_for_timeout(250)
            if E("__PS_TRANS__.state")=='IDLE' and E("GD.i")==5: break
        chk(E("GD.i")==5,tag+' : sélection directe de l\'étape 5 (même transition, %d transitions)'%E("__PS_TRANS__.count"))
        E("S.psi=1.234; S.lat=S.lat")  # état modifié à l'étape 5
        snap5=E("S.psi")
        E("__PS_TRANS__.markUser(); document.getElementById('ps-back').click()"); pg.wait_for_timeout(300)
        chk(E("getComputedStyle(document.getElementById('ps-trans')).display")=='flex',tag+' : « ← Retour » utilise la même transition')
        for k in range(40):
            pg.wait_for_timeout(250)
            if E("__PS_TRANS__.state")=='IDLE': break
        chk(E("GD.i")==i1,tag+f' : retour à l\'étape réellement visitée avant ({E("GD.i")}, attendu {i1})')
        E("__PS_TRANS__.markUser(); document.getElementById('ps-back').click()"); 
        for k in range(40):
            pg.wait_for_timeout(250)
            if E("__PS_TRANS__.state")=='IDLE' and k>2: break
        chk(E("GD.i")==i0 and E("document.getElementById('ps-back').disabled"),tag+f' : deuxième retour → étape {i0}, bouton désactivé')
        # double clic ignoré
        cnt=E("__PS_TRANS__.count")
        E("__PS_TRANS__.markUser(); document.getElementById('g-next').click()"); fr.locator('#g-next').click(force=True) if False else None
        E("__PS_TRANS__.markUser(); document.getElementById('g-next')&&document.getElementById('g-next').click()")
        for k in range(40):
            pg.wait_for_timeout(250)
            if E("__PS_TRANS__.state")=='IDLE' and k>2: break
        chk(E("__PS_TRANS__.count")==cnt+1,tag+' : double clic ignoré pendant la transition (une seule transition)')
        chk(not errs and not E("__PS_TRANS__.err"),tag+' : aucune erreur '+str(errs[:2])+E("__PS_TRANS__.err"))
        c.close()
    print('BILAN',len(ok),'/',len(ok)+len(bad)); b.close()
