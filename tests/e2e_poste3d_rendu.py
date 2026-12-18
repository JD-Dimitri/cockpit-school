"""Lot S5 (poste3drendu.ts + équipage de hublots.ts) : poste 3D ombré et texturé, manettes de poussée qui suivent la poussée,
levier de volets et d'aérofreins animés, copilote articulé assis dans son siège avec casque et galons ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_poste3d_rendu.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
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
        fr.evaluate("__PS_HUMAN__.load(); document.getElementById('menu').hidden=true; setView('ck')"); pg.wait_for_timeout(5000)
        R = fr.evaluate("({m:__PS_P3R__.meshes, e:__PS_P3R__.edges, l:__PS_P3R__.levers.length, f:!!__PS_P3R__.flap, s:!!__PS_P3R__.sb, p3d:P3D.active()})")
        check(R['p3d'] and R['m'] >= 15 and R['e'] >= 10, f'{AC} : poste 3D ombré et texturé ({R})')
        check(R['l'] >= 2 and R['f'] and R['s'], f'{AC} : manettes, levier de volets et d\'aérofreins présents')
        fr.evaluate("S.thr=0; S.flap=0; S.spoil=false; placeCamera()"); a = fr.evaluate("__PS_P3R__.state")
        fr.evaluate("S.thr=1; S.flap=A.flaps.length-1; S.spoil=true; placeCamera()"); z = fr.evaluate("__PS_P3R__.state")
        check(abs(a['lever'] - z['lever']) > 0.5, f'{AC} : manettes qui suivent la poussée ({a["lever"]} → {z["lever"]})')
        check(z['flap'] > a['flap'] and z['sb'] > a['sb'], f'{AC} : leviers de volets et d\'aérofreins animés')
        cr = fr.evaluate("""(()=>{ const ca=__PS_HUB__.crew.art; if(!ca||!ca.fo) return null; let head=null; ca.fo.obj.traverse(o=>{ if(o.isBone&&o.name==='Head') head=o; });
          const p=new THREE.Vector3(); ca.fo.obj.getWorldPosition(p); return {kit: head?head.children.filter(o=>!o.isBone).length:0, vis: ca.fo.obj.visible, sex: __PS_HUB__.crew.sex}; })()""")
        check(cr and cr['vis'] and cr['kit'] >= 1, f'{AC} : copilote articulé visible avec casque-micro ({cr})')
        e = fr.evaluate("__PS_P3R__.err")
        check(not e and not errs, f'{AC} : aucune erreur ({e} {errs[:1]})')
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
