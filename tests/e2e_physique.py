"""Physique du marcheur (physique.ts) : obstacles à hauteur d'homme (train, moteurs, passerelle, aérogare) bloquants,
passage libre sous le fuselage et les ailes, points du tour avion toujours atteignables, aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_physique.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
TEST = """(()=>{ const PH=__PS_PHYS__; PH.build(); const v=new THREE.Vector3();
  const L2W=(x,z)=>{ v.set(x,MODEL.position.y,z); MODEL.localToWorld(v); return [v.x,v.z]; };
  const W2L=(x,z)=>{ v.set(x,MODEL.position.y,z); MODEL.worldToLocal(v); return [v.x,v.z]; };
  const inside=(x,z)=>PH.boxes.some(b=>x>b[0]+0.01&&x<b[1]-0.01&&z>b[2]+0.01&&z<b[3]-0.01);
  const save={x:GD.walk.x,z:GD.walk.z}; const kb=Object.assign({},IN.kb);
  // 1) au centre de la plus petite boîte (train, moteur, jambe de passerelle…) : le marcheur est repoussé dehors
  const b=PH.boxes.slice().sort((a,c)=>(a[1]-a[0])*(a[3]-a[2])-(c[1]-c[0])*(c[3]-c[2]))[0];
  let w=L2W((b[0]+b[1])/2,(b[2]+b[3])/2); GD.walk.x=w[0]; GD.walk.z=w[1]; walkStep(0.016); let l=W2L(GD.walk.x,GD.walk.z); const pushed=!inside(l[0],l[1]);
  // 2) marcher droit vers un moteur pendant 6 s : jamais à l'intérieur
  let into=false; const e=PH.boxes.slice().sort((a,c)=>Math.abs((a[0]+a[1])/2)-Math.abs((c[0]+c[1])/2))[0];
  w=L2W((e[0]+e[1])/2,(e[2]+e[3])/2-6); GD.walk.x=w[0]; GD.walk.z=w[1];
  const t=L2W((e[0]+e[1])/2,(e[2]+e[3])/2); GD.walk.yaw=Math.atan2(-(t[0]-w[0]),-(t[1]-w[1]))-LK.yaw; IN.kb.z=true;
  for(let i=0;i<360;i++){ walkStep(1/60); l=W2L(GD.walk.x,GD.walk.z); if(inside(l[0],l[1])) into=true; } IN.kb.z=false;
  // 3) points du tour avion : chacun a une position libre à moins de 4 m
  const pts=(WALKPTS[ACK]||[]).map(p=>{ const q=m2l(p[0],p[1]); for(let r=0;r<=4;r+=0.5) for(let a=0;a<6.28;a+=0.4){ const ll=W2L(q[0]+r*Math.cos(a),q[1]+r*Math.sin(a)); if(!inside(ll[0],ll[1])) return true; } return false; });
  GD.walk.x=save.x; GD.walk.z=save.z; Object.assign(IN.kb,kb);
  return {n:PH.boxes.length, pushed, into, pts:pts.length, reach:pts.filter(Boolean).length, err:PH.err, hits:PH.hits}; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for AC, MI in (('a320', 'full-fw'), ('b777', 'full-777-af')):
        c = b.new_context(viewport={'width': 1000, 'height': 600})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:8766/#/simulateur/go:{AC}:{MI}:guide'); pg.wait_for_timeout(15000)
        fr = [f for f in pg.frames if f != pg.main_frame][0]
        fr.evaluate("goStep(3)"); pg.wait_for_timeout(2500)
        check(fr.evaluate("view") == 'walk', f'{AC} : tour avion en vue marche')
        r = fr.evaluate(TEST); print('   ', r)
        check(r['n'] >= 8, f'{AC} : obstacles à hauteur d\'homme trouvés ({r["n"]})')
        check(r['pushed'], f'{AC} : placé dans un obstacle, le marcheur en est sorti')
        check(not r['into'], f'{AC} : en marchant vers un moteur, jamais à l\'intérieur')
        check(r['pts'] > 0 and r['reach'] == r['pts'], f'{AC} : points du tour atteignables ({r["reach"]}/{r["pts"]})')
        check(not r['err'] and not errs, f'{AC} : aucune erreur ({r["err"]} {errs[:1]})')
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
