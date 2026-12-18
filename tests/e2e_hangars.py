"""Lot bâtiments, B65 (hangars.ts) : hangars OpenStreetMap avec baie de porte laissée ouverte dans la façade, vantaux coulissants
en télescope, charpente intérieure, ouverture automatique quand l'avion approche au sol. KJFK (parcours A320).
Servir frontend/dist sur le port 8766 (FRONT_URL pour un autre), puis : python3 tests/e2e_hangars.py
"""
import os, json
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1000, 'height': 640})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(16000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); document.getElementById('menu').hidden=true; })()")
    for _ in range(30):
        if E("!!window.__PS_HANG__ && __PS_HANG__.built.KJFK>0"): break
        pg.wait_for_timeout(500)
    info = json.loads(E("JSON.stringify({n:__PS_HANG__.built.KJFK, osm:__PS_OSMR__.AP.KJFK.B.filter(b=>b.t===2).length, dr:__PS_OSMR__.AP.KJFK.B.filter(b=>b.t===2&&b.dr).length, err:__PS_HANG__.err})"))
    print('   ', info)
    check(info['n'] >= 5 and info['n'] == info['dr'], f"KJFK : {info['n']} hangars OpenStreetMap équipés d'une porte (sur {info['osm']} hangars)")
    E("""(()=>{ const H=__PS_HANG__.list.filter(h=>h.k==='KJFK').sort((a,b)=>b.w-a.w)[0]; window.__H=H;
      window.__ray=()=>{ H.g.updateMatrixWorld(true); const P=H.g.localToWorld(new THREE.Vector3(0,H.hd*0.5,H.sideZ*60)), Q=H.g.localToWorld(new THREE.Vector3(0,H.hd*0.5,-H.sideZ*10));
        const rc=new THREE.Raycaster(P,Q.clone().sub(P).normalize(),0,400); rc.camera=camera; const h=rc.intersectObject(__PS_OSMR__.view.g.KJFK,true)[0]; return h?h.distance:null; }; })()""")
    h = json.loads(E("JSON.stringify({w:__H.w, hd:__H.hd, d:__H.depth, nL:__H.leaves.length, nT:__H.nT})"))
    check(h['nL'] >= 4 and h['nL'] % 2 == 0 and h['nT'] >= 3, f"plus grand hangar : baie {h['w']:.0f} m × {h['hd']:.1f} m, {h['nL']} vantaux, {h['nT']} fermes de charpente")
    E("__PS_HANG__.set(__H.id,false); __H.f=0; __H.leaves.forEach(L=>L.g.position.x=L.closed)")
    r0 = E("__ray()")
    check(r0 is not None and 55 < r0 < 61, f'porte fermée : le regard s\'arrête sur les vantaux ({r0 and round(r0, 1)} m pour 60 m)')
    E("__PS_HANG__.set(__H.id,true)")
    # course volontairement lente (≈ 0,25 m/s par vantail [ESTIMÉ], 3 min pour 90 m) : on attend que la baie se dégage au centre
    for _ in range(80):
        if E("Math.abs(__H.leaves[__H.leaves.length/2].g.position.x-__H.leaves[__H.leaves.length/2].closed)") > 3: break
        pg.wait_for_timeout(500)
    f1 = E("__H.f"); r1 = E("__ray()"); x = json.loads(E("JSON.stringify(__H.leaves.map(L=>+L.g.position.x.toFixed(1)))"))
    check(0 < f1 < 1 and r1 and r1 > 60 + h['d'] * 0.6, f"porte qui s'ouvre (course {f1:.2f}) : on voit au fond du hangar ({r1 and round(r1)} m)")
    moved = [abs(a - b) > 3 for a, b in zip(x, json.loads(E("JSON.stringify(__H.leaves.map(L=>L.closed))")))]
    check(moved[len(moved) // 2 - 1] and moved[len(moved) // 2], f'les vantaux centraux partent les premiers, vers les deux côtés ({x})')
    # ouverture automatique : avion au sol devant la porte, puis éloigné
    E("""(()=>{ __PS_HANG__.set(__H.id,null); const o=__PS_OSMR__.AP.KJFK, R=Math.PI/180*6371000; const x=__H.x+__H.nx*120, y=__H.y+__H.ny*120;
      paused=true; S.onGround=true; S.V=0; S.lat=o.la+y/R; S.lon=o.lo+x/o.kx; })()""")
    pg.wait_for_timeout(2500)
    check(E("__H.tgt") == 1, 'avion au sol à 120 m de la porte : le hangar s\'ouvre')
    E("(()=>{ S.lat+=0.02; })()"); pg.wait_for_timeout(2500)
    check(E("__H.tgt") == 0, 'avion éloigné : la porte se referme')
    check(not errs and not E("__PS_HANG__.err"), f'aucune erreur ({errs[:2]})')
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
