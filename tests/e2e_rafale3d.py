"""Rafale : cellule et poste en vraie 3D, dimensions publiées, avion posé sur le pont, équipe et avions parqués sur le pont, verrière et élevons articulés.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_rafale3d.py"""
import os, sys
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(os.environ.get('THREE_PATH', R + '/frontend/node_modules/three/build/three.min.js')).read(); KO = []
def ok(n, v, d=''): print(('OK ' if v else 'ECHEC ') + n + (' : ' + str(d) if d != '' else ''), flush=True); v or KO.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 900, 'height': 600}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript')); g = c.new_page(); g.set_default_timeout(200000); E = []; g.on('pageerror', lambda e: E.append(str(e)[:200])); g.goto(os.environ.get('FRONT_URL', 'http://localhost:8766/') + '#/simulateur'); f = None
    for _ in range(120):
        g.wait_for_timeout(1000); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f and f.evaluate('!!window.__PS_RAFALE__&&!!window.__PS_RAF3D__&&!!window.__PS_CORPS__'): break
        except Exception: pass
    f.evaluate("()=>{selAC='rafale';selMI='rafale-pa-pa';startMission();setView('ext')}"); f.wait_for_function('()=>!!window.__PS_PA3D__'); g.wait_for_timeout(9000)
    r = f.evaluate("""()=>{const U=MODEL.userData.raf,q=MODEL.quaternion.clone(),p=MODEL.position.clone();MODEL.quaternion.identity();MODEL.position.set(0,0,0);MODEL.updateMatrixWorld(true);const B=new THREE.Box3(),t=new THREE.Box3();MODEL.traverse(o=>{if(!o.isMesh||o.userData.__ext3d)return;for(let a=o;a&&a!==MODEL;a=a.parent)if(!a.visible||a.name&&/equip|crew|echelle|escal/i.test(a.name))return;let r=0;for(let a=o;a&&a!==MODEL;a=a.parent)if(U.ab.some(z=>z.includes(a))||a.isSprite)r=1;if(r)return;o.geometry.computeBoundingBox();t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);B.union(t)});MODEL.quaternion.copy(q);MODEL.position.copy(p);MODEL.updateMatrixWorld(true);
      const d=__PS_RAFALE__.PA;return {err:__PS_RAF3D__.err,b:[B.min.x,B.max.x,B.min.y,B.max.y,B.min.z,B.max.z],pont:d.mesh.position.y+d.deck,simple:d.simple,hors:__PS_PA3D__.surPont(),pa:__PS_PA3D__.err,ext:MODEL.userData.raf3d,gond:U.el1.length===2&&U.el1[0].userData.gond,oeil:A.eye[1]-A.yOff}}""")
    B = r['b']; ok('cellule détaillée, sans erreur', r['ext'] == 1 and not r['err'], r['err']); ok('longueur 15,30 m à 3 % près', abs(B[5] - B[4] - 15.3) < .46, round(B[5] - B[4], 2)); ok('envergure 10,90 m à 3 % près', abs(B[1] - B[0] - 10.9) < .33, round(B[1] - B[0], 2)); ok('hauteur 5,30 m à 3 % près', abs(B[3] - B[2] - 5.3) < .16, round(B[3] - B[2], 2))
    ok('roues au niveau du sol', abs(B[2] + 1.95) < .03, round(B[2], 3)); ok('pont au niveau des roues', abs(r['pont']) < .02, round(r['pont'], 3)); ok('navire détaillé, sans erreur', not r['simple'] and not r['pa'], r['pa']); ok('équipe et avions parqués sur le pont', r['hors'] == 0, r['hors']); ok('œil du pilote au-dessus de l\'axe', abs(r['oeil'] - 1.02) < .01)
    r = f.evaluate("""()=>{const P=__PS_RAFALE__.PA,m=P.mesh,ray=new THREE.Raycaster(),L=[],h=[];m.updateMatrixWorld(true);scene.traverseVisible(o=>{if(!o.isMesh||o.name==='sillage')return;for(let q=o;q;q=q.parent)if(q===m||q===MODEL)return;L.push(o)});ray.far=5000;
      [[-60,0],[60,0],[0,-200],[-200,60],[250,-100]].forEach(q=>{const w=m.localToWorld(new THREE.Vector3(q[0],0,q[1]));ray.set(new THREE.Vector3(w.x,300,w.z),new THREE.Vector3(0,-1,0));const i=ray.intersectObjects(L,false)[0];h.push(i?+(i.point.y-m.position.y).toFixed(2):99)});
      const A0=__PS_RAFALE__.axe?__PS_RAFALE__.axe():null,b=__PS_PA3D__.bordG;let s=[];if(A0&&b)for(let k=7;k<=167;k+=4){const x=A0.x0+A0.dx*k+A0.dz*10.7,z=A0.z0+A0.dz*k-A0.dx*10.7;s.push(x-b(z))}
      return {h,piste:s.length?+Math.min(...s).toFixed(2):null,err:window.__PS_PAX__?__PS_PAX__.err:'absent',sil:!!m.getObjectByName('sillage'),num:m.children.length&&(()=>{let n=0;m.traverse(o=>{if(o.name==='marque-coque')n++});return n})()}}""")
    ok('mer au niveau de la flottaison autour du navire', all(-1.5 < v < .6 for v in r['h']), r['h']); ok('piste oblique contenue dans le pont', r['piste'] is not None and r['piste'] > 0, r['piste']); ok('îlot, sillage et marques de coque', not r['err'] and r['sil'] and r['num'] == 2, r['err'])
    f.evaluate("()=>setView('ck')"); g.wait_for_timeout(5000); r = f.evaluate("()=>[__PS_POSTER__.err,!!__PS_POSTER__.g,__PS_RAFALE__.err,__PS_RAFALE__.ckg.children.filter(o=>o.name==='rafale-ecran'&&o.visible).length]"); ok('poste détaillé, sans erreur', r[1] and not r[0] and not r[2], r); ok('trois écrans', r[3] == 3)
    ok('aucune erreur JavaScript', not E, E[:2]); b.close()
print(f'{len(KO)} échec(s)' if KO else 'TOUT PASSE'); sys.exit(1 if KO else 0)
