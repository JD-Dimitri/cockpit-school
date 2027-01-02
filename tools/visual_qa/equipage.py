"""Hôtesses et stewards à la porte et dans l'allée du 777, vus dans la vraie cabine. Usage : python3 tools/visual_qa/equipage.py SORTIE.png"""
import base64, io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 700, 'height': 480}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('sim-leg','off')}catch(e){}")
    g = c.new_page(); g.set_default_timeout(280000); g.goto(URL.rstrip('/') + '/#/simulateur/go:b777:full-777-af:free'); f = None
    for _ in range(300):
        g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&GD.steps.length>3&&!!window.__PS_VISAGE__"): break
        except Exception: pass
    f.evaluate("()=>{JUMP(GD.steps.findIndex(s=>/Croisière/.test(s.ph+s.t)),'guide');const d=new Date(simMs);simMs=Date.UTC(d.getUTCFullYear(),5,21,Math.round((13-S.lon/15+24)%24),0);setView('cab');if(window.__PS_MOI__)__PS_MOI__.mode='libre'}")
    for _ in range(60):
        g.wait_for_timeout(1500)
        if f.evaluate("()=>Object.keys(__PS_CAB2__.art||{}).length>5"): break
    f.evaluate("()=>{SYS.belts=false;__PS_VIE__.startService&&__PS_VIE__.startService()}")
    L = []
    for _ in range(50):
        g.wait_for_timeout(1500)
        L = f.evaluate("()=>{const o=[];scene.traverse(q=>{if(q.userData&&q.userData.uniform&&!q.userData.uniform.pilot&&q.visible)o.push([q.uuid,q.userData.graine,q.userData.action||''])});return o}")
        if len(L) >= 3: break
    g.wait_for_timeout(2000)
    R = f.evaluate("""()=>{const o=[],T=THREE,V=[];scene.traverse(q=>{if(q.userData&&q.userData.uniform&&!q.userData.uniform.pilot)V.push(q)});for(const q of V.slice(0,6)){let b=null;q.traverse(x=>{if(x.isBone&&x.name==='Head')b=x});if(!b)continue;const P=b.getWorldPosition(new T.Vector3()),F=new T.Vector3(0,0,1).transformDirection(q.matrixWorld);P.y-=.22;const k=new T.PerspectiveCamera(36,.75,.05,400);k.position.copy(P).addScaledVector(F,1.35);k.position.y+=.08;k.lookAt(P);const R=renderer,s=R.getSize(new T.Vector2()),r=R.getPixelRatio();R.setPixelRatio(1);R.setSize(390,520,false);R.render(scene,k);o.push(R.domElement.toDataURL('image/jpeg',.92));R.setPixelRatio(r);R.setSize(s.x,s.y,false)}return o}""")
    W = Image.new('RGB', (394 * max(1, len(R)), 520), 'white')
    for i, u in enumerate(R): W.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))), (i * 394, 0))
    W.save(sys.argv[1]); print(L, f.evaluate("()=>[__PS_VISAGE__.err,__PS_ACC__&&__PS_ACC__.err]") if f.evaluate("()=>!!window.__PS_ACC__") else ''); b.close()
