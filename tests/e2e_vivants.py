"""Vues extérieures réalistes (07/12/2026 14:40) : à travers le pare-brise, pilote et copilote articulés qui bougent ; derrière les
hublots proches, de vrais passagers assis animés ; hublots ronds découpés du seul côté visible ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_vivants.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
FIX = """(o)=>{ const e=A.eye; if(o.off){ window.__PS_CAMHOOK__=null; return; }
  const T=new THREE.Vector3(o.t[0],e[1]+o.t[1],e[2]+o.t[2]).applyQuaternion(qAtt), C=new THREE.Vector3(o.c[0],e[1]+o.c[1],e[2]+o.c[2]).applyQuaternion(qAtt);
  window.__PS_CAMHOOK__=function(){ camera.position.copy(C); camera.up.set(0,1,0); camera.lookAt(T); if(o.fov){ camera.fov=o.fov; camera.updateProjectionMatrix(); } }; }"""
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
        fr.evaluate("__PS_HUMAN__.load(); document.getElementById('menu').hidden=true; setView('ext')"); pg.wait_for_timeout(3000)
        sd = fr.evaluate("A.eye[0]<0?-1:1")
        fr.evaluate(FIX, {'t': [sd * 1.9, -0.9, 10], 'c': [sd * 6, -0.6, 7]}); pg.wait_for_timeout(6000)
        r = fr.evaluate("""(()=>{ const H=__PS_HUB__, E=H.EX(), ca=H.crew.art||{}; const t0=ca.cap?ca.cap.mixer.time:0;
          return { live:H.live.on.length, moving:H.live.on.filter(a=>a.h&&a.h.mixer).length, cap:!!ca.cap, fo:!!ca.fo, crewVis:!!(H.crew.g&&H.crew.g.visible),
            silh:!!(H.crew.cap&&H.crew.cap.visible), front:E.planes.every(o=>o.material.side===THREE.FrontSide), round:E.planes.every(o=>o.geometry.type==='CircleGeometry'),
            near:E.nearCol===true, err:window.__PS_HUBERR__||'' }; })()""")
        print('   ', r)
        check(r['live'] > 0 and r['moving'] == r['live'], f'{AC} : passagers articulés derrière les hublots proches ({r["live"]})')
        check(r['cap'] and r['fo'] and r['crewVis'] and not r['silh'], f'{AC} : pilote et copilote articulés visibles, silhouettes fixes masquées')
        t1 = fr.evaluate("__PS_HUB__.crew.art.cap.mixer.time"); pg.wait_for_timeout(1500); t2 = fr.evaluate("__PS_HUB__.crew.art.cap.mixer.time")
        check(t2 > t1, f'{AC} : le pilote bouge (animation qui avance {t1:.2f} → {t2:.2f})')
        check(r['front'] and r['round'], f'{AC} : hublots ronds, découpés du seul côté visible')
        check(r['near'], f'{AC} : nez sans tache sombre autour du pare-brise (couleurs de près)')
        fr.evaluate(FIX, {'off': True}); fr.evaluate("LK.zoom=8"); pg.wait_for_timeout(2500)
        check(fr.evaluate("__PS_HUB__.live.on.length") == 0, f'{AC} : loin de l\'avion, passagers articulés libérés')
        check(not r['err'] and not errs, f'{AC} : aucune erreur ({r["err"]} {errs[:1]})')
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
