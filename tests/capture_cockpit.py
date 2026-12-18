"""GO_3D_SUP — captures du cockpit (planche 2D + poste 3D) et du ciel de nuit, pour juger le rendu.
Usage : servir frontend/dist sur le port 8766, puis python3 tests/capture_cockpit.py [dossier] [avion]  (par défaut /tmp/cs/ck, a320)
"""
import sys, os, base64, pathlib
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/cs/ck'
AC = sys.argv[2] if len(sys.argv) > 2 else 'a320'
os.makedirs(OUT, exist_ok=True)
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
CUR = """(o)=>{ if(o.pitch!==undefined){ LK.pitch=o.pitch; LK.yaw=o.yaw||0; placeCamera(); }
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(skyScene,camera); renderer.clearDepth(); renderer.render(scene,camera);
  return renderer.domElement.toDataURL('image/jpeg',0.9); }"""
def save(d, n):
    open(f'{OUT}/{n}.jpg', 'wb').write(base64.b64decode(d.split(',')[1])); print('ok', n)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1280, 'height': 720})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); pg.goto(f'http://localhost:8766/#/simulateur/go:{AC}:full-fw:guide'); pg.wait_for_timeout(16000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; try{ goStep(15); SYS.extAvail=true; SYS.extPwr=true; SYS.apuAvail=true; ['adr1','adr2','adr3','ir1','ir2','ir3'].forEach(k=>{ if(k in SYS) SYS[k]=true; }); }catch(e){} setView('ck'); })()"); pg.wait_for_timeout(9000)
    print('alimentation', fr.evaluate("typeof hasPower==='function'?hasPower():'?'"))
    print('nuit', fr.evaluate("SKY.u.night.value"), 'lune', fr.evaluate("!!(window.__PS_SUP3D__&&__PS_SUP3D__.moon&&__PS_SUP3D__.moon.visible)"))
    pg.screenshot(path=f'{OUT}/1_cockpit_ecran_complet.jpg', quality=88); print('ok 1_cockpit_ecran_complet')
    save(fr.evaluate(CUR, {'pitch': 0, 'yaw': 0}), '2_poste3d_face')
    save(fr.evaluate(CUR, {'pitch': -0.35, 'yaw': 0}), '3_poste3d_planche')
    save(fr.evaluate(CUR, {'pitch': 0.35, 'yaw': 2.6}), '4_ciel_lune')
    save(fr.evaluate(CUR, {'pitch': -0.25, 'yaw': -1.0}), '5_copilote')
    save(fr.evaluate(CUR, {'pitch': -0.7, 'yaw': -0.35}), '6_piedestal')
    b.close()
