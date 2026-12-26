"""Ombres au sol (auteur, 26/12/2026 20:28) : l'ombre affichée est comparée, point par point, à un rayon lancé du sol vers le soleil.
Usage : python3 tests/e2e_ombres.py [autonome.html]   (sinon http://localhost:8766)"""
import os, sys
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(R + '/frontend/node_modules/three/build/three.min.js').read()
B = 'file://' + os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else 'http://localhost:8766/'
CAS = [('a320', 'full-fw', 20, 'A320, New York, après-midi'), ('a320', 'full-fw', 14, 'A320, New York, matin'), ('rafale', 'rafale-lfrj-lfrj', 15, 'Rafale, Landivisiau'), ('c172', 'c172-local', 16, 'Cessna 172')]
ko = []
def ok(c, t):
    print(('OK   ' if c else 'ÉCHEC'), t, flush=True)
    if not c: ko.append(t)
JS = """()=>{ const O=__PS_OMBRE__, s=SKY.u.sun.value.clone().normalize(); O.net(); const W=512, rt=new THREE.WebGLRenderTarget(W,W), k=new THREE.PerspectiveCamera(20,1,1,5000), ray=new THREE.Raycaster(); k.position.set(0,420,0.01); k.lookAt(0,0,0); k.updateMatrixWorld(); O.voile.layers.enable(12); k.layers.set(12);
 const cc=renderer.getClearColor(new THREE.Color()).clone(), ca=renderer.getClearAlpha(); renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff,1); renderer.clear(); const ac=renderer.autoClear; renderer.autoClear=true; renderer.render(scene,k); const px=new Uint8Array(W*W*4); renderer.readRenderTargetPixels(rt,0,0,W,W,px); renderer.setRenderTarget(null); renderer.setClearColor(cc,ca); renderer.autoClear=ac;
 const L=[]; const vis=MODEL.visible; MODEL.visible=true; scene.updateMatrixWorld(true); scene.traverse(o=>{ if(o.isMesh && (o.layers.mask&(3<<9))){ let q=o,v=true; while(q){ if(q.visible===false) v=false; q=q.parent; } if(v) L.push(o); } }); L.forEach(o=>{ const m=o.material; [].concat(m).forEach(x=>{ if(x.__s===undefined){ x.__s=x.side; x.side=2; } }); });
 let bon=0, n=0, om=0, faux=[]; const r=Math.max(A.ext.len,A.ext.span)*0.9+6, v=new THREE.Vector3(), d=new THREE.Vector3(0,-1,0); for(let i=0;i<34;i++) for(let j=0;j<34;j++){ const x=(i/33*2-1)*r, z=(j/33*2-1)*r; ray.layers.enableAll(); ray.near=0; ray.far=1e4; ray.set(v.set(x,400,z).clone(),d); const h=ray.intersectObject(O.voile)[0]; if(!h) continue; const lit=q=>{ ray.set(q,s); ray.near=0.06; ray.far=800; return ray.intersectObjects(L).length>0; }; const p=h.point.clone(); const c=lit(p); /* bord flou : un point est jugé seulement si ses voisins sont du même côté */ const e=Math.min(0.7,A.ext.len*0.035); if([[e,0],[-e,0],[0,e],[0,-e]].some(a=>lit(p.clone().add(new THREE.Vector3(a[0],0,a[1])))!==c)) continue; const q=p.clone().project(k), a=Math.round((q.x+1)/2*W), b=Math.round((q.y+1)/2*W); let som=0; for(let t=-1;t<=1;t++) for(let u=-1;u<=1;u++) som+=px[((b+u)*W+a+t)*4]; const f=som/9<255*(1-0.5*0.62*O.force); n++; if(c) om++; if(f===c) bon++; else faux.push([+x.toFixed(1),+z.toFixed(1),c,Math.round(som/9)]); }
 L.forEach(o=>[].concat(o.material).forEach(x=>{ if(x.__s!==undefined){ x.side=x.__s; delete x.__s; } })); MODEL.visible=vis; return {n,om,bon,faux:faux.slice(0,6),err:O.err,h:Math.asin(s.y)*R2D,f:O.force,cast:O.n}; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi, h, nom in CAS:
        c = b.new_context(viewport={'width': 900, 'height': 600}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript'))
        g = c.new_page(); g.set_default_timeout(240000); E = []; g.on('pageerror', lambda e: E.append(str(e)[:200])); g.goto(B + f'#/simulateur/go:{ac}:{mi}:guide'); g.wait_for_timeout(14000); f = [x for x in g.frames if x != g.main_frame][0]
        f.evaluate("h=>{try{document.querySelector('#ps-prep [data-close]').click()}catch(e){} const d=new Date(simMs);simMs=Date.UTC(d.getUTCFullYear(),5,20,h);for(const k in WXS.met)WXS.met[k].clouds=[];setView('walk')}", h); g.wait_for_timeout(7000)
        u = f.evaluate(JS); ok(not u['err'] and u['n'] > 300 and u['om'] >= 6 and u['bon'] / u['n'] >= 0.95, f"{nom} : soleil à {u['h']:.0f}°, {u['bon']}/{u['n']} points du sol justes ({u['om']} à l'ombre), {u['cast']} objets, écarts {u['faux'][:3]} {u['err']}")
        if h == 14:
            f.evaluate("()=>{const d=new Date(simMs);simMs=Date.UTC(d.getUTCFullYear(),5,20,5)}"); g.wait_for_timeout(5000); q = f.evaluate("()=>[SKY.u.sun.value.y,__PS_OMBRE__.force,__PS_OMBRE__.voile.visible]"); ok(q[0] < 0 and q[1] == 0 and not q[2], f'nuit : soleil couché, aucune ombre {q}')
            f.evaluate("()=>{const d=new Date(simMs);simMs=Date.UTC(d.getUTCFullYear(),5,20,16);for(const k in WXS.met)WXS.met[k].clouds=[{cov:'OVC',ft:1500}]}"); g.wait_for_timeout(5000); q = f.evaluate("()=>__PS_OMBRE__.force"); ok(0 < q < 0.2, f'ciel couvert : ombre presque effacée ({q:.2f})')
        ok(not E, f'{nom} : aucune erreur de page {E[:2]}'); c.close()
    b.close()
print('ÉCHECS :', ko) if ko else print('Tout passe.')
sys.exit(1 if ko else 0)
