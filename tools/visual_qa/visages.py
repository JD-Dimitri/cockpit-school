"""Planche de visages : vingt-quatre personnes vues de près, même lumière, même cadrage. Sert à comparer deux versions.
Usage : FRONT_URL=… python3 tools/visual_qa/visages.py SORTIE.png [calme|sourire]"""
import base64, os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = sys.argv[1]; MODE = sys.argv[2] if len(sys.argv) > 2 else 'calme'
JS = """async (mode)=>{const T=THREE,HU=__PS_HUMAN__,V=__PS_VISAGE__,S0=new T.Scene();S0.background=new T.Color(0xcfd5dc);S0.add(new T.HemisphereLight(0xffffff,0x8a8378,0.85));const L=new T.DirectionalLight(0xffffff,0.45);L.position.set(0.8,1.6,2.2);S0.add(L);
 const W=330,H=380,C=document.createElement('canvas');C.width=W*6;C.height=H*4;const x=C.getContext('2d'),R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.outputEncoding=renderer.outputEncoding;R.toneMapping=renderer.toneMapping;R.toneMappingExposure=renderer.toneMappingExposure;R.physicallyCorrectLights=renderer.physicallyCorrectLights;const cam=new T.PerspectiveCamera(22,W/H,.05,20);
 const g=[.04,.13,.21,.34,.46,.58,.67,.72,.79,.86,.91,.97];if(mode==='pnc'){const Q=[...HU.PNC.f.map(s=>['f',s]),...HU.PNC.m.map(s=>['m',s])],w=380,h2=620;C.width=w*Q.length;C.height=h2;R.setSize(w,h2);cam.aspect=w/h2;cam.fov=30;cam.updateProjectionMatrix();for(let i=0;i<Q.length;i++){const h=HU.make({sex:Q[i][0],crew:true,seed:Q[i][1]});S0.add(h.obj);h.play('Idle_Loop',0);h.mixer.update(.4);h.visForce={sou:.55,ouv:0,sur:0,tri:0,fro:0,peu:0,pau:0,n:'accueil'};for(let k=0;k<50;k++)V.frame(h,1/30);h.vis.E2.x=.05;h.obj.updateMatrixWorld(true);let b=null;h.obj.traverse(q=>{if(q.isBone&&q.name==='Head')b=q});const p=b.getWorldPosition(new T.Vector3()),f=new T.Vector3(0,0,1).transformDirection(h.obj.matrixWorld);p.y-=.19;cam.position.copy(p).addScaledVector(f,1.55).add(new T.Vector3(.18,-.02,0));cam.lookAt(p);for(let k=0;k<3;k++){await new Promise(r=>setTimeout(r,60));R.render(S0,cam)}x.drawImage(R.domElement,i*w,0);S0.remove(h.obj);HU.drop(h)}return C.toDataURL('image/png')}
 for(let i=0;i<24;i++){const h=HU.make({sex:(i/6|0)%2?'m':'f',seed:i<12?g[(i*5)%12]:(.017+i*.3819)%1});if(!h)return null;S0.add(h.obj);h.play&&h.play('Idle_Loop',0);h.mixer.update(.4);if(mode==='sourire')h.visForce={sou:.85,ouv:0,sur:0,tri:0,fro:0,peu:0,pau:0,n:'joie'};for(let k=0;k<50;k++)V.frame(h,1/30);h.vis&&(h.vis.E2.x=Math.min(h.vis.E2.x,.08));h.obj.updateMatrixWorld(true);let b=null;h.obj.traverse(q=>{if(q.isBone&&q.name==='Head')b=q});
  const p=b.getWorldPosition(new T.Vector3()),f=new T.Vector3(0,0,1).transformDirection(h.obj.matrixWorld);p.y+=.085;cam.position.copy(p).addScaledVector(f,.95).add(new T.Vector3(0,-.13,0)).add(new T.Vector3(i%3===2?.34:0,0,0));cam.lookAt(p);for(let k=0;k<3;k++){await new Promise(r=>setTimeout(r,60));R.render(S0,cam)}x.drawImage(R.domElement,(i%6)*W,(i/6|0)*H);S0.remove(h.obj);HU.drop(h)}return C.toDataURL('image/png')}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 640, 'height': 420}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('sim-leg','off')}catch(e){}")
    g = c.new_page(); g.set_default_timeout(200000); g.goto(URL.rstrip('/') + '/#/simulateur/go:c172:c172-local:free'); f = None
    for _ in range(200):
        g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&!!window.__PS_VISAGE__"): break
        except Exception: pass
    f.evaluate("()=>{paused=true;__PS_HUMAN__.load()}"); f.wait_for_function("()=>__PS_HUMAN__.ready()"); g.wait_for_timeout(1500)
    d = f.evaluate(JS, MODE); open(OUT, 'wb').write(base64.b64decode(d.split(',')[1])); print(OUT, f.evaluate('()=>__PS_VISAGE__.err')); b.close()
