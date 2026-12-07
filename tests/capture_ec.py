"""Commande ->cap_ec (07/12/2026) : captures d'écran de la passerelle, de l'équipage, des passagers (marche et assis), de l'avion et du cockpit (A320).
Usage : servir frontend/dist sur le port 8766, puis python3 tests/capture_ec.py [dossier]  (par défaut /tmp/cs/cap)
"""
import sys, os
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/cs/cap'
os.makedirs(OUT, exist_ok=True)
import base64
from playwright.sync_api import sync_playwright
import pathlib
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
SNAP = """(o)=>{ const W=__PS_BRIDGE__.B.walkers.filter(w=>w.g&&w.g.visible); const v=new THREE.Vector3(), t=new THREE.Vector3();
  if(o.mode==='walker'){ if(!W.length) return null; W[o.i%W.length].g.getWorldPosition(t); } else { MODEL.localToWorld(t.set(o.tx,o.ty,o.tz)); }
  const cam=camera.clone(); cam.fov=o.fov||50; cam.aspect=innerWidth/innerHeight; cam.near=0.05; cam.updateProjectionMatrix();
  if(o.mode==='walker'){ const g=W[o.i%W.length].g, yaw=g.rotation.y, side=o.side||0; const back=new THREE.Vector3(Math.sin(yaw)*o.back + Math.cos(yaw)*side, o.up, Math.cos(yaw)*o.back - Math.sin(yaw)*side).applyQuaternion(MODEL.quaternion); cam.position.copy(t).add(back); const up=new THREE.Vector3(0,1,0).applyQuaternion(MODEL.quaternion); cam.up.copy(up); cam.lookAt(t.clone().add(up.multiplyScalar(0.95))); }
  else { MODEL.localToWorld(v.set(o.cx,o.cy,o.cz)); cam.position.copy(v); cam.lookAt(t); }
  const hid=[]; scene.traverse(q=>{ if(q.isSprite&&q.visible){ q.visible=false; hid.push(q); } }); const amb=new THREE.AmbientLight(0xffffff, o.boost||0); scene.add(amb);
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(skyScene,cam); renderer.clearDepth(); renderer.render(scene,cam); const url=renderer.domElement.toDataURL('image/jpeg',0.9); hid.forEach(q=>q.visible=true); scene.remove(amb); return url; }"""
CANV = """()=>{ renderer.setRenderTarget(null); renderer.clear(); renderer.render(skyScene,camera); renderer.clearDepth(); renderer.render(scene,camera); return renderer.domElement.toDataURL('image/jpeg',0.9); }"""
CUR = """(boost)=>{ const amb=new THREE.AmbientLight(0xffffff, boost||0); scene.add(amb); renderer.setRenderTarget(null); renderer.clear();
  renderer.render(skyScene,camera); renderer.clearDepth(); renderer.render(scene,camera); const url=renderer.domElement.toDataURL('image/jpeg',0.9); scene.remove(amb); return url; }"""
def save(d, n):
    if d: open(f'{OUT}/{n}.jpg','wb').write(base64.b64decode(d.split(',')[1])); print('ok', n)
    else: print('rien', n)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':1280,'height':720}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg=c.new_page(); pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(16000)
    fr=[f for f in pg.frames if f!=pg.main_frame][0]
    fr.evaluate("__PS_HUMAN__.load()"); pg.wait_for_timeout(4000)
    fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; goStep(GD.steps.findIndex(s=>s.emb==='crew')); setView('ext'); })()")
    pg.wait_for_timeout(4000)
    G = fr.evaluate("(()=>{ const g=__PS_BRIDGE__.B.geo; return g; })()"); print(G)
    # vue d'ensemble : de face-gauche, au-dessus du tarmac
    save(fr.evaluate(SNAP, {'mode':'pt','tx':G['xr']*0.5,'ty':G['yf'],'tz':G['zd']-5,'cx':G['xr']-14,'cy':G['g']+9,'cz':G['zd']+16,'fov':55,'boost':0.35}), '1_passerelle_ensemble')
    # montée de l'équipage : le premier marcheur suivi dans la passerelle, de face puis de dos, à quelques secondes d'intervalle
    for k, back in enumerate((-2.6, 2.6, -2.6)):
        pg.wait_for_timeout(5000)
        save(fr.evaluate(SNAP, {'mode':'walker','i':0,'back':back,'up':1.55,'side':0.35,'fov':58,'boost':0.3}), f'2_equipage_marche_{k}')
    save(fr.evaluate(SNAP, {'mode':'pt','tx':-G['R'],'ty':G['yf']+1,'tz':G['zd'],'cx':G['xr']*0.35,'cy':G['g']+2.2,'cz':G['zd']+9,'fov':45,'boost':0.35}), '3_cabine_passerelle_porte')
    fr.evaluate("(()=>{ const ip=GD.steps.findIndex(s=>s.emb==='pax'); goStep(ip); })()"); pg.wait_for_timeout(12000)
    for k in range(2):
        save(fr.evaluate(SNAP, {'mode':'walker','i':k*3,'back':-2.2,'up':1.5,'side':0.3,'fov':55,'boost':0.3}), f'4_passagers_marche_{k}')
        pg.wait_for_timeout(2000)
    # avion entier vu de l'extérieur (trois quarts avant gauche, à hauteur d'homme)
    save(fr.evaluate(SNAP, {'mode':'pt','tx':0,'ty':G['g']+3,'tz':0,'cx':-30,'cy':G['g']+4,'cz':38,'fov':50,'boost':0.3}), '5_avion_exterieur')
    # passagers assis dans la cabine (conformes au plan de cabine)
    fr.evaluate("setView('cab')")
    for _ in range(30):
        pg.wait_for_timeout(1000)
        if fr.evaluate("Object.keys((window.__PS_CAB2__||{}).art||{}).length > 0"): break
    pg.wait_for_timeout(2500); save(fr.evaluate(CANV), '6_cabine_passagers_assis')
    # cockpit
    fr.evaluate("setView('ck')"); pg.wait_for_timeout(4000)
    save(fr.evaluate(CANV), '7_cockpit')
    b.close()
