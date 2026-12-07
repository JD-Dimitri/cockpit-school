"""R3DI — personnages articulés (07/12/2026, legacy-ext/humains.ts) : chargement des modèles glTF (Quaternius UAL, CC0), clips
d'animation, personnage cloné avec squelette et animation qui avance, couleurs par région, marcheurs articulés sur la passerelle.
Option SHOT=dossier : image de contrôle (studio : équipage et passagers).

Usage : python3 tests/e2e_humains.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, sys, base64
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
SHOT = os.environ.get('SHOT')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a320:full-fw:guide')
    fr = None
    for _ in range(60):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!MI && GD.on && !!window.__PS_HUMAN__"): break
        except Exception: pass
    fr.evaluate("__PS_HUMAN__.load()")
    for _ in range(40):
        pg.wait_for_timeout(500)
        if fr.evaluate("__PS_HUMAN__.ready() || __PS_HUMAN__.H.st < 0"): break
    check('modèles glTF chargés (homme, femme, animations)', fr.evaluate("__PS_HUMAN__.ready() && !!__PS_HUMAN__.H.tpl.m && !!__PS_HUMAN__.H.tpl.f"), fr.evaluate("__PS_HUMAN__.H.st"))
    n = fr.evaluate("Object.keys(__PS_HUMAN__.H.clips).length")
    need = ['Walk_Loop', 'Walk_Formal_Loop', 'Idle_Loop', 'Sitting_Idle_Loop', 'Sitting_Enter', 'Walk_Carry_Loop', 'Idle_TalkingPhone_Loop']
    miss = fr.evaluate(f"{need}.filter(k=>!__PS_HUMAN__.H.clips[k])")
    check(f'animations disponibles ({n}), dont marche, attente, assis, téléphone', n >= 18 and not miss, miss)
    r = fr.evaluate("""(()=>{ const h=__PS_HUMAN__.make({sex:'f', crew:true}); let sk=null; h.obj.traverse(o=>{ if(o.isSkinnedMesh&&o.userData.body) sk=o; }); h.play('Walk_Loop',0);
      const bone=sk.skeleton.bones.find(b=>/thigh|upperleg/i.test(b.name)) || sk.skeleton.bones[5]; const q0=bone.quaternion.clone(); h.mixer.update(0.35); const moved=1-Math.abs(q0.dot(bone.quaternion));
      return {bones:sk.skeleton.bones.length, reg:!!sk.geometry.attributes.aReg, moved:moved, skin:sk.material.skinning}; })()""")
    check('personnage cloné : squelette, régions colorées, animation qui fait bouger les jambes', r['bones'] > 40 and r['reg'] and r['moved'] > 1e-4 and r['skin'], r)
    fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; goStep(GD.steps.findIndex(s=>s.emb==='crew')); })()")
    pg.wait_for_timeout(9000)
    r = fr.evaluate("(()=>{ const W=__PS_BRIDGE__.B.walkers.filter(w=>w.g&&w.g.visible); return {n:W.length, art:W.filter(w=>w.g.userData.h).length}; })()")
    check('passerelle : marcheurs articulés (équipage)', r['n'] > 0 and r['art'] == r['n'], r)
    if SHOT:
        data = fr.evaluate("""(()=>{ const sc=new THREE.Scene(); sc.background=new THREE.Color(0xdfe6ec); sc.add(new THREE.HemisphereLight(0xffffff,0x8a8070,0.9)); const d=new THREE.DirectionalLight(0xffffff,0.9); d.position.set(3,6,5); sc.add(d);
          const fl=new THREE.Mesh(new THREE.PlaneGeometry(20,20), new THREE.MeshStandardMaterial({color:0x2c3440, roughness:0.9})); fl.rotation.x=-Math.PI/2; sc.add(fl);
          const L=[{sex:'m',crew:true,pilot:true,a:'Idle_Loop'},{sex:'f',crew:true,a:'Idle_Talking_Loop'},{sex:'m',a:'Walk_Loop',seed:0.2},{sex:'f',a:'Idle_TalkingPhone_Loop',seed:0.6},{sex:'m',a:'Walk_Carry_Loop',seed:0.8},{sex:'f',a:'Idle_LookAround_Loop',seed:0.35}];
          const H=L.map((o,i)=>{ const h=__PS_HUMAN__.make(o); h.play(o.a,0); h.obj.position.set((i-2.5)*0.85,0,-(i%2)*0.6); h.obj.rotation.y=(i<2?0.4:-0.2); sc.add(h.obj); h.mixer.update(0.8+i*0.3); return h; });
          const cam=new THREE.PerspectiveCamera(35, 1280/800, 0.1, 100); cam.position.set(0,1.6,6.2); cam.lookAt(0,1.0,0);
          renderer.setRenderTarget(null); renderer.autoClear=true; renderer.render(sc,cam); const u=renderer.domElement.toDataURL('image/png'); renderer.autoClear=false; return u; })()""")
        open(f'{SHOT}/humains_studio.png', 'wb').write(base64.b64decode(data.split(',')[1]))
    check('aucune erreur JavaScript', not errs, errs[:2])
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
