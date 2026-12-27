"""Vus de dehors, les pilotes se voient-ils vraiment à l'image ? Pour chaque appareil : rendu avec et sans l'équipage, sous quatre angles, et compte des pixels qui changent.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_pilotes_visibles.py [DOSSIER_IMAGES] [appareils…]"""
import base64, os, sys
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(os.environ.get('THREE_PATH', R + '/frontend/node_modules/three/build/three.min.js')).read(); a = sys.argv[1:]; O = a.pop(0) if a and '/' in a[0] else None; O and os.makedirs(O, exist_ok=True)
MI = {'rafale': 'rafale-lfrj-app', 'r44': 'full-rw', 'h125': 'full-rw', 's76': 'full-rw'}; KO = []
JS = """()=>{const C=__PS_POSTE_CREW__,W=900,H=600,out=[],P=C.pos;placeCamera(.016);const e=P.fo?[(P.cap[0]+P.fo[0])/2,P.cap[1]+.75,P.cap[2]]:[P.cap[0],P.cap[1]+.75,P.cap[2]],L=Math.max(3.2,A.ext.len*.12);C.g.updateMatrixWorld(true);const pr=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(W,H,false);const G=GD&&GD.markers,gv=G&&G.visible;if(G)G.visible=false;
[['gauche',-1,.22,-.75],['droite',1,.22,-.75],['face',.05,.12,-1.3],['dessus',.3,.9,-.8]].forEach(v=>{const k=new THREE.PerspectiveCamera(36,W/H,.1,3e7),t=new THREE.Vector3(...e),q=t.clone().add(new THREE.Vector3(v[1]*L*1.2,v[2]*L,v[3]*L));C.g.localToWorld(t);C.g.localToWorld(q);k.position.copy(q);k.up.set(0,1,0).applyQuaternion(qAtt);k.lookAt(t);k.updateMatrixWorld();const im=on=>{const vv=C.g.visible;C.g.visible=on&&vv;const ac=renderer.autoClear;renderer.autoClear=false;renderer.clear();SKY.mesh.position.copy(k.position);renderer.render(skyScene,k);renderer.clearDepth();MODEL.visible=true;renderer.render(scene,k);renderer.autoClear=ac;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(renderer.domElement,0,0);C.g.visible=vv;return [g.getImageData(0,0,W,H).data,c]},a=im(true),b=im(false);let n=0;for(let i=0;i<a[0].length;i+=4)if(Math.abs(a[0][i]-b[0][i])+Math.abs(a[0][i+1]-b[0][i+1])+Math.abs(a[0][i+2]-b[0][i+2])>24)n++;out.push([v[0],n,a[1].toDataURL('image/jpeg',.9)])});if(G)G.visible=gv;renderer.setPixelRatio(pr);resize();return {v:C.g.visible,n:[C.art&&!!C.art.cap,C.art&&!!C.art.fo],out,wins:__PS_HUB__.EX().wins.length}}"""
with sync_playwright() as p:
    for ac in a or ['rafale', 'a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'r44', 'h125', 's76']:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 900, 'height': 600}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript')); g = c.new_page(); g.set_default_timeout(200000)
        if ac == 'rafale':
            g.goto('http://localhost:8766/#/simulateur'); f = None
            for _ in range(100):
                g.wait_for_timeout(1000); f = next((x for x in g.frames if x != g.main_frame), None)
                try:
                    if f and f.evaluate('!!window.__PS_RAFALE__&&!!window.__PS_CORPS__&&!!window.__PS_HUB__'): break
                except Exception: pass
            f.evaluate("m=>{selAC='rafale';selMI=m;startMission()}", MI[ac])
        else: g.goto(f'http://localhost:8766/#/simulateur/go:{ac}:{MI.get(ac, "full-fw")}:guide:@croisiere'); g.wait_for_timeout(14000); f = [x for x in g.frames if x != g.main_frame][0]
        f.evaluate("()=>{const d=new Date(simMs);d.setUTCHours(0,0,0,0);simMs=+d+(((11-S.lon/15)%24+24)%24)*36e5;S.eng=S.eng.map(()=>true);setView('ext');__PS_HUMAN__.load()}")
        try: f.wait_for_function("()=>__PS_POSTE_CREW__.art&&__PS_POSTE_CREW__.art.cap", timeout=60000)
        except Exception: pass
        g.wait_for_timeout(1500); f.evaluate("()=>setView('ext')"); g.wait_for_timeout(1500); assert f.evaluate('view') == 'ext'; r = f.evaluate(JS); N = {k: n for k, n, _ in r['out']}; vu = f.evaluate('ACK') == ac and r['v'] and N['face'] > 150 and max(N['gauche'], N['droite']) > 150; print(('OK ' if vu else 'ECHEC ') + ac, N, r['n'], 'vitres', r['wins'], flush=True); vu or KO.append(ac)
        if O: [open(f'{O}/{ac}_{k}.jpg', 'wb').write(base64.b64decode(u.split(',')[1])) for k, _, u in r['out']]
        b.close()
print('Échecs : ' + ', '.join(KO) if KO else 'Tout passe.'); sys.exit(1 if KO else 0)
