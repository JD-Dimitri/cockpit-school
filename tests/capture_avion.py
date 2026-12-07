"""Commande ->cap_ec (07/12/2026 14:04 et 14:06) : captures de l'avion (avant, arrière, gauche, droite, en vol, décollage,
atterrissage), de la cabine passagers (3 vues) et de la salle de préparation (3 vues).
Servir frontend/dist sur le port 8766, puis : python3 tests/capture_avion.py [dossier] [avion route]   (défaut : /tmp/cs/av a320 full-fw)
"""
import sys, os, base64
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/cs/av'
AC = sys.argv[2] if len(sys.argv) > 2 else 'a320'
MI = sys.argv[3] if len(sys.argv) > 3 else 'full-fw'
os.makedirs(OUT, exist_ok=True)
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
SHOT = """(o)=>{ const t=new THREE.Vector3(), v=new THREE.Vector3(); MODEL.updateMatrixWorld(true);
  MODEL.localToWorld(t.set(o.tx||0,o.ty||0,o.tz||0)); MODEL.localToWorld(v.set(o.cx,o.cy,o.cz));
  const cam=camera.clone(); cam.fov=o.fov||45; cam.aspect=innerWidth/innerHeight; cam.near=0.1; cam.far=2e5; cam.updateProjectionMatrix(); cam.position.copy(v); cam.up.set(0,1,0); cam.lookAt(t);
  const hid=[]; scene.traverse(q=>{ if(q.isSprite&&q.visible){ q.visible=false; hid.push(q); } });
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(skyScene,cam); renderer.clearDepth(); renderer.render(scene,cam); const u=renderer.domElement.toDataURL('image/jpeg',0.9); hid.forEach(q=>q.visible=true); return u; }"""
CUR = """()=>{ renderer.setRenderTarget(null); renderer.clear(); renderer.render(skyScene,camera); renderer.clearDepth(); renderer.render(scene,camera); return renderer.domElement.toDataURL('image/jpeg',0.9); }"""
def save(d, n):
    open(f'{OUT}/{n}.jpg', 'wb').write(base64.b64decode(d.split(',')[1])); print('ok', n)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1280, 'height': 720})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); pg.goto(f'http://localhost:8766/#/simulateur/go:{AC}:{MI}:guide'); pg.wait_for_timeout(16000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    fr.evaluate("__PS_HUMAN__&&__PS_HUMAN__.load()"); pg.wait_for_timeout(4000)
    # ---------- salle de préparation (3 vues) ----------
    fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R){ R.style.display='block'; R.scrollTop=0; } })()"); pg.wait_for_timeout(3500)
    for i in range(3):
        el = pg.frame_locator('iframe').locator('#ps-salle3d')
        if el.count():
            el.screenshot(path=f'{OUT}/prep_{i+1}.jpg', quality=90); print('ok prep', i + 1)
            fr.evaluate("document.getElementById('ps-salle3d').click()"); pg.wait_for_timeout(1200)
        else: print('pas de canevas salle')
    pg.screenshot(path=f'{OUT}/prep_ecran_complet.jpg', quality=85)
    print('salle', fr.evaluate("JSON.stringify({f:__PS_SALLE__.frames, p:__PS_SALLE__.pilot, e:__PS_SALLE__.err})"))
    fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; const m=document.getElementById('menu'); if(m) m.hidden=true; setView('ext'); })()"); pg.wait_for_timeout(3000)
    # ---------- avion au sol : avant, arrière, gauche, droite ----------
    L = {'a320': 37.6, 'a350': 66.8, 'b777': 63.7, 'lj60': 17.9, 'c172': 8.3}.get(AC, 40)
    d = L * 1.15; print('longueur avion', L)
    # Au poste de stationnement, le nez est tourné vers l'aérogare (z local négatif) : la vue avant se prend entre le nez et l'aérogare, grand angle.
    for n, cam, fov in (('avant', (5, 3.2, -(L * 0.5 + 6)), 78), ('arriere', (0, 3, d), 45), ('gauche', (-d, 3, 0), 45), ('droite', (d, 3, 0), 45), ('trois_quarts', (-d * 0.7, 6, d * 0.7), 45)):
        save(fr.evaluate(SHOT, {'tx': 0, 'ty': 2.5, 'tz': 0, 'cx': cam[0], 'cy': cam[1], 'cz': cam[2], 'fov': fov}), 'sol_' + n)
    # ---------- phases de vol (état figé pour la photo) ----------
    def phase(alt_ft, gear, flap, th, name, cam):
        fr.evaluate(f"""(()=>{{ paused=true; S.onGround={'false' if alt_ft > 0 else 'true'}; S.alt=elevAt(S.lat,S.lon)+{alt_ft}*FT; S.gear={'true' if gear else 'false'}; S.flap={flap}; if('th' in S) S.th={th}; if('gam' in S) S.gam={th}*0.5; S.V=Math.max(S.V||0,75); placeCamera(); }})()""")
        pg.wait_for_timeout(1500)
        save(fr.evaluate(SHOT, {'tx': 0, 'ty': 2, 'tz': 0, 'cx': cam[0], 'cy': cam[1], 'cz': cam[2], 'fov': 40}), name)
    phase(6000, False, 0, 0.03, 'vol_croisiere', (-d * 0.8, 8, d * 0.5))
    phase(120, True, 2, 0.24, 'vol_decollage', (-d * 0.9, -4, -d * 0.4))
    phase(40, True, 3, 0.06, 'vol_atterrissage', (-d * 0.6, -2, d * 0.9))
    fr.evaluate("paused=false")
    # ---------- cabine passagers (3 vues) ----------
    fr.evaluate("setView('cab')")
    for _ in range(30):
        pg.wait_for_timeout(1000)
        if fr.evaluate("Object.keys((window.__PS_CAB2__||{}).art||{}).length > 0"): break
    for i, (yw, pt) in enumerate(((0, -0.12), (0.6, -0.2), (-0.6, -0.2))):
        fr.evaluate(f"LK.yaw={yw}; LK.pitch={pt}; placeCamera();"); pg.wait_for_timeout(2500)
        save(fr.evaluate(CUR), f'cabine_{i+1}')
    b.close()
