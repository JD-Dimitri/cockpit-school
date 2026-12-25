"""Postes de pilotage (25/12/2026 20:27 à 21:16 : « l'hélicoptère semble vide aux pieds », « du vide devant le cockpit du Rafale », « procède de même pour tous les avions »).
Des rayons partent de l'œil du pilote vers le bas, sur 360° : chacun doit toucher une pièce du poste (ou une vitre basse d'hélicoptère). On vérifie aussi que les commandes bougent,
que l'ancien poste ne se superpose plus, l'absence d'erreur et la fermeture des tuyères du Rafale. Usage : python3 tests/e2e_postes.py [appareils]"""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); THREE = os.environ.get('THREE_JS', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); n = [0, 0]
M = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
def ok(c, m, d=''):
    n[0 if c else 1] += 1; print(('OK    ' if c else 'ÉCHEC ') + m + ('' if c else f' {d}'), flush=True)
VIDE = """()=>{ const T=THREE, L=[], H=__PS_HELICO__; scene.updateMatrixWorld(true); const f=o=>{ if(!o.visible) return; if(o.isMesh&&!o.isSkinnedMesh){ const m=Array.isArray(o.material)?o.material[0]:o.material; if(m&&m.visible!==false&&(o.name==='vitrage'||!(m.transparent&&m.opacity<.5))) L.push(o); } o.children.forEach(f); };
  scene.children.filter(o=>o.userData.poste||o===CK3D.G||o===P3D.P).forEach(f); const e=new T.Vector3(...A.eye).applyQuaternion(qAtt), rc=new T.Raycaster(), V=[]; let vit=0, N=0; rc.far=6;
  for(let p=-85;p<=-28;p+=3) for(let y=-180;y<180;y+=5){ const cp=Math.cos(p*D2R), d=new T.Vector3(Math.sin((y+.7)*D2R)*cp,Math.sin(p*D2R),-Math.cos((y+.7)*D2R)*cp).applyQuaternion(qAtt); rc.set(e,d); rc.near=.02; const h=rc.intersectObjects(L,false)[0]; N++; if(!h) V.push([p,y]); else if(h.object.name==='vitrage') vit++; }
  return {N, vide:V.length, ex:V.slice(0,8), vit, pieces:L.length}; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ac in (sys.argv[1:] or list(M)):
        c = b.new_context(viewport={'width': 900, 'height': 560}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://**', lambda r: r.fallback() if 'cdnjs' in r.request.url else r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(120000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
        g.goto(f'{URL}#/simulateur/go:{ac}:{M[ac]}:guide'); g.wait_for_timeout(5000); f = [x for x in g.frames if x != g.main_frame][0]; f.wait_for_function("window.__PS_HELICO__&&typeof GD!=='undefined'&&GD.steps.length", timeout=120000); E = f.evaluate
        E("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); try{__PS_NAR_STOP__()}catch(e){} setView('ck'); }"); g.wait_for_timeout(5000)
        for _ in range(20):
            if E("()=>view==='ck'&&$('menu').hidden&&(ACK==='rafale'?!!__PS_HELICO__.raf:__PS_HELICO__.k===ACK)"): break
            g.wait_for_timeout(1000)
        g.wait_for_timeout(1500); v = E(VIDE); heli = ac in ('h125', 'r44', 's76')
        ok(v['vide'] == 0, f"{ac} : aucun vide sous l'horizon du poste ({v['N']} regards, {v['pieces']} pièces" + (f", {v['vit']} par les vitres basses)" if heli else ')'), v); ok(v['vit'] > 20 if heli else v['vit'] < 120, f'{ac} : vitres basses conformes au type', v['vit'])
        r = E("""()=>new Promise(R=>{ const H=__PS_HELICO__, P=()=>JSON.stringify([H.cyc,H.col,H.ped,H.yok].map(L=>(L||[]).map(o=>[o.rotation.x,o.rotation.z,o.position.z].map(x=>+x.toFixed(3))))).concat(H.rf?JSON.stringify([H.rf.m.rotation.x,H.rf.g.position.z]):''); const a=P(), t0=performance.now(), f0=renderer.info.render.frame; const id=setInterval(()=>{ IN.pitch=.8; IN.roll=.8; IN.yaw=.9; if(A.kind==='rw') S.coll=.9; else S.thr=.9; if(renderer.info.render.frame-f0>24||performance.now()-t0>25000){ clearInterval(id); const b=P(); R({bouge:a!==b, err:[H.err,(window.__PS_RAFALE__||{}).err], anc:A.kind==='rw'&&CK3D.G.visible}); } },15); })""")
        ok(r['bouge'], f'{ac} : les commandes du poste suivent la simulation', r); ok(not any(r['err']) and not r['anc'] and not er, f'{ac} : sans erreur, ancien poste effacé', (r, er[:2]))
        if ac == 'rafale':
            q = E("""()=>{ setView('ext'); placeCamera(); const M0=[]; MODEL.updateMatrixWorld(true); MODEL.traverse(o=>{ if(o.isMesh&&o.visible&&!(o.material.transparent&&o.material.opacity<.9)) M0.push(o); }); const rc=new THREE.Raycaster(); let N=0, vide=0; for(const s of [-1,1]) for(let r=0;r<=.44;r+=.055) for(let a=0;a<6.28;a+=.4){ const O=new THREE.Vector3(s*.45+r*Math.cos(a),-.05+r*Math.sin(a),12).applyMatrix4(MODEL.matrixWorld), D=new THREE.Vector3(0,0,-1).transformDirection(MODEL.matrixWorld); rc.set(O,D); const h=rc.intersectObjects(M0,false)[0]; N++; if(!h||h.distance>6.6) vide++; } return {N,vide}; }"""); ok(q['vide'] == 0, f"rafale : tuyères fermées, on ne voit plus au travers ({q['N']} regards)", q)
        c.close()
    b.close()
print(f'{n[0]} OK, {n[1]} échec(s)'); sys.exit(1 if n[1] else 0)
