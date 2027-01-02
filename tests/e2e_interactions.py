"""Interaction augmentée (29/12/2026) : un pilote sort du poste pour manger et revient, plateaux servis à chacun, lavage des mains aux toilettes, équipements que l'on touche, soute.
Usage : FRONT_URL=http://localhost:PORT/ [SHOT=dossier] python3 tests/e2e_interactions.py [a320 c172 …]"""
import base64, os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/').rstrip('/'); SHOT = os.environ.get('SHOT')
VOLS = {'a320': 'full-fw', 'a350': 'full-a350', 'a330': 'full-a330', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 'c172': 'full-c172', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw'}
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
IMG = """([p,q,fov])=>{const T=THREE,g=__PS_CAB2__.seats.g,W=520,H=380,rt=new T.WebGLRenderTarget(W,H),px=new Uint8Array(W*H*4),cam=new T.PerspectiveCamera(fov,W/H,.05,60);rt.texture.encoding=renderer.outputEncoding;g.updateWorldMatrix(true,true);cam.position.copy(g.localToWorld(new T.Vector3(...p)));cam.up.set(0,1,0).transformDirection(g.matrixWorld);cam.lookAt(g.localToWorld(new T.Vector3(...q)));cam.updateMatrixWorld();
 renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,px);renderer.setRenderTarget(null);rt.dispose();const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),m=x.createImageData(W,H);for(let y=0;y<H;y++)m.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);for(let i=3;i<m.data.length;i+=4)m.data[i]=255;x.putImageData(m,0,0);return c.toDataURL()}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac in (sys.argv[1:] or ['a320', 'c172']):
        c = b.new_context(viewport={'width': 560, 'height': 400}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('sim-leg','off')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(200000); errs = []; g.on('pageerror', lambda e: errs.append(str(e)[:200])); g.goto(URL + f'/#/simulateur/go:{ac}:{VOLS[ac]}:free'); f = None
        for _ in range(200):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&GD.steps.length>3&&!!window.__PS_INTER__"): break
            except Exception: pass
        E = f.evaluate; print('—', ac); g.wait_for_timeout(3000)
        def img(n, a, q, fov=50):
            if SHOT: open(f'{SHOT}/{ac}_{n}.png', 'wb').write(base64.b64decode(E(IMG, [a, q, fov]).split(',')[1]))
        def att(js, n=160, dt=400):
            for _ in range(n):
                r = E(js)
                if r: return r
                g.wait_for_timeout(dt)
            return None
        # 31/12/2026 : debout dans l'allée, on arrête les gens qui marchent (moncorps.ts). Ici, caméra libre : personne n'attend l'observateur.
        E("()=>{JUMP(GD.steps.findIndex(s=>/Croisière|Vent arrière|Tour de piste|Transit/.test(s.ph+s.t)),'guide');setView('cab');if(window.__PS_MOI__)__PS_MOI__.mode='libre'}"); att("()=>!!(__PS_CAB2__.seats&&__PS_CAB2__.seats.k===ACK)"); g.wait_for_timeout(4000); E("()=>{SYS.belts=false;const d=new Date(simMs);simMs=Date.UTC(d.getUTCFullYear(),5,21,Math.round((12-S.lon/15+24)%24),0)}"); gros = ac in ('a320', 'a350', 'a330', 'b777')
        if gros:
            att("()=>__PS_HUMAN__.ready()&&Object.keys(__PS_CAB2__.art).length>5"); fl = E("()=>__PS_CAB2__.seats.floor"); za = E("()=>__PS_AMEN__.zA"); ax = E("()=>__PS_AMEN__.aisles[0]")
            check('le copilote quitte le poste pour manger', E("()=>__PS_INTER__.sortir('fo','repas')") is True, E("()=>__PS_INTER__.log")); check('le commandant ne peut pas sortir en même temps', E("()=>__PS_INTER__.sortir('cap','repas')") is False)
            r = att("()=>{const e=__PS_INTER__.E[0];return e&&e.ph==='va'&&e.h&&[e.x,e.z]}"); check('il passe la porte et marche dans la cabine', r); r and img('1_sort', [r[0] + .2, fl + 1.6, r[1] + 2.3], [r[0], fl + 1, r[1]])
            r = att("()=>{const e=__PS_INTER__.E[0];return e&&e.ph==='mange'&&e.cale&&[e.s.x,e.s.z,!!e.pl]}"); check('il s\'assoit devant son plateau', r and r[2], r); g.wait_for_timeout(4000)
            if r: d = E("()=>{const e=__PS_INTER__.E[0],g=__PS_CAB2__.seats.g,b=e.h.rig.B.spine_03.getWorldPosition(new THREE.Vector3());return g.worldToLocal(b).z-e.s.z}"); check(f'son dos est devant le dossier, pas dedans ({d:.2f} m)', d < .26 or E("()=>!!__PS_INTER__.E[0].s.strap"), d); img('2_mange', [r[0] + .7, fl + 1.5, r[1] - 1.25], [r[0], fl + .95, r[1]])
            E("()=>{__PS_INTER__.E[0].t=1e6}"); check('il débarrasse, revient et reprend son siège au poste', att("()=>__PS_INTER__.E.length===0&&!(__PS_POSTE_CREW__.sorti||{}).fo", 260), E("()=>[__PS_INTER__.E.map(e=>[e.ph,e.t]),__PS_INTER__.err]"))
            # service, un passager après l'autre
            E("()=>{__PS_VIE__.rateTrip=0;__PS_VIE__.startService('dîner');const v=__PS_VIE__.svc;v.carts.forEach(c=>{c.i=2;c.z=v.rows[2]-.95})}")
            r = att("()=>{const c=__PS_VIE__.svc.carts[0];return c.pnc.length===2&&c.L&&c.L[c.j]&&c.u>.3&&c.u<.8&&c.tr&&c.tr.visible&&[c.xa,c.z,!!(c.pnc[1].h.gest)]}", 400, 150); check('l\'hôtesse ou le steward tend le plateau à un passager précis', r and r[2], r); r and img('3_service', [r[0] - .1, fl + 1.75, r[1] - 1.5], [r[0], fl + 1.0, r[1] + 1.2], 62)
            r = att("()=>__PS_VIE__.svc.served>=5&&Object.keys(__PS_VIE__.served).length", 300); att("()=>{const g=__PS_CAB2__.seats.g;return g.getObjectByName('tablettes').count>=g.getObjectByName('plateaux').count}", 20); T = E("()=>{const g=__PS_CAB2__.seats.g;return [g.getObjectByName('plateaux').count,g.getObjectByName('tablettes').count]}"); check(f'plateaux posés sur des tablettes dépliées ({T})', r and T[0] >= 5 and T[1] >= T[0], (r, T)); E("()=>{const v=__PS_VIE__.svc;v.carts.forEach(c=>{c.i=v.rows.length})}"); att("()=>!__PS_VIE__.svc")
            # toilettes
            E("()=>{const V=__PS_VIE__,C=__PS_CAB2__;for(const p of C.list)if(V.onAisle(p.id)&&V.spawn(p.id))break}")
            r = att("()=>{const w=__PS_VIE__.W[0];if(w&&w.ph==='dedans'&&w.L.ang<.05&&w.h.obj.visible===false){w.t=Math.max(w.t,w.stay-13);window.__cache=1}return w&&w.lave&&w.h.obj.visible&&w.L.ang>.8&&[w.L.x,w.L.z,w.L.sd,w.L.z0,!!window.__cache]}", 400, 200); check('toilettes : porte fermée et personne cachée, puis lavage des mains visible au lavabo', r and r[4], r); r and img('4_lavabo', [r[0] + r[2] * .25, fl + 1.65, r[1] + .2], [r[0] - r[2] * .9, fl + 1.05, r[3] + .2], 78)
            check('elle ou il regagne sa place', att("()=>__PS_VIE__.W.length===0", 300), '')
            n = E("""()=>{const I=__PS_INTER__,g=__PS_CAB2__.seats.g,R={};const V=(o,q)=>I.toucher({object:o,point:q||o.getWorldPosition(new THREE.Vector3()),instanceId:3});const T={};g.traverse(o=>{if(o.userData.typ&&!T[o.userData.typ])T[o.userData.typ]=o});['four','casier','cafe','chariot'].forEach(t=>{if(T[t])R[t]=V(T[t])});
              const L=__PS_AMEN__.lav[0];const P=(x,y,z)=>g.localToWorld(new THREE.Vector3(x,y,z)),fl=__PS_CAB2__.seats.floor;let m=null;L.m.traverse(o=>{if(!m&&o.isMesh)m=o});R.porte=V(m,P(L.x-L.sd*.36,fl+1,L.z));R.eau=V(m,P(L.xi,fl+.95,L.z0+.1));R.chasse=V(m,P(L.xi,fl+.4,L.z));const s=__PS_SIEGES__;R.dossier=V(s.lots[s.lots.length-1].d,P(0,fl+1.2,-99));R.ecran=V(s.ecrans.m);R.coffre=__PS_BOARDING__.bins.length?V(__PS_BOARDING__.bins[0].door):'';return R}""")
            check(f'tout répond au toucher : {", ".join(sorted(set(n.values())))}', all(n.values()) and len(n) >= 10, n)
        check('la soute ou le coffre s\'ouvre à la vue', E("()=>__PS_INTER__.aller('soute')&&!!__PS_INTER__.sou")); g.wait_for_timeout(2500); E("()=>{__PS_INTER__.piv.filter(o=>o.typ==='toile').forEach((o,i)=>o.c=i%3?0:1)}"); g.wait_for_timeout(2500)
        if SHOT: g.add_style_tag(content='body *:not(iframe):not(:has(iframe)){visibility:hidden!important}'); g.screenshot(path=f'{SHOT}/{ac}_5_soute.png')
        v = E("()=>{const o=__PS_INTER__.sou.userData.pv.userData.inter;o.f();return [S.onGround,__PS_INTER__.sou.userData.c]}"); check('en vol, la porte de soute reste verrouillée', v[0] or v[1] == 0, v); E("()=>__PS_INTER__.aller('soute')"); e = E("()=>[__PS_INTER__.err,(window.__PS_VIE__||{}).err,__PS_MVT__.err]"); check('aucune erreur', not errs and not any(e), (errs[:2], e)); c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
