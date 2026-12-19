"""Passagers assis (cabine A350) : pieds posés au plancher, aucun membre dans les accoudoirs, le dossier ou le plancher, assise
seulement comprimée (≤ 4 cm, coussin), teintes de peau variées. Mesure sur les sommets réellement déformés par le squelette
(tests/assis_penetration.js). Servir frontend/dist sur le port 8766 (FRONT_URL), puis : python3 tests/e2e_assis.py"""
import os
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assis_penetration.js')).read()
ok = ko = 0
def check(c, m):
    global ok, ko
    if c: ok += 1; print('OK  ', m)
    else: ko += 1; print('ÉCHEC', m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 900, 'height': 600})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a350:full-350:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); document.getElementById('menu').hidden=true; __PS_HUMAN__.load(); S.onGround=false; S.alt=elevAt(S.lat,S.lon)+35000*FT; S.V=240; paused=true; setView('cab'); })()")
    for _ in range(60):
        if E("__PS_HUMAN__.ready() && Object.keys(__PS_CAB2__.art||{}).length>4"): break
        pg.wait_for_timeout(1000)
    pg.wait_for_timeout(3000)
    R = E(JS)
    check(len(R) >= 4, f'{len(R)} passagers assis mesurés')
    for x in R:
        print('   ', x['id'], 'peau', x['skin'], 'pieds', x['ymin'], x['cnt'], x['dep2'])
        check(-0.012 <= x['ymin'] <= 0.03, f"{x['id']} : pieds posés au plancher (point bas {x['ymin']} m)")
        check(x['cnt']['armL'] + x['cnt']['armR'] + x['cnt']['back'] + x['cnt']['floor'] == 0, f"{x['id']} : rien dans les accoudoirs, le dossier ni le plancher")
        check(x['dep2']['cush'] <= 0.04, f"{x['id']} : coussin comprimé de {x['dep2']['cush']} m au plus")
    check(len(set(x['skin'] for x in R)) >= 3, f"teintes de peau variées ({sorted(set(x['skin'] for x in R))})")
    # caméra dans un corps : on amène la tête d'un passager sur l'œil de la caméra ; son corps n'est plus dessiné, puis il revient
    E("""(()=>{ const id=Object.keys(__PS_CAB2__.art)[0], h=__PS_CAB2__.art[id], o=h.obj, hd=o.getObjectByName('Head'); const c=camera.getWorldPosition(new THREE.Vector3()), q=hd.getWorldPosition(new THREE.Vector3());
       window.__CH={h, p0:o.position.clone()}; const d=o.parent.worldToLocal(c.clone()).sub(o.parent.worldToLocal(q.clone())); o.position.add(d); paused=false; })()""")
    pg.wait_for_timeout(2500)
    r = E("[!!__CH.h.camHid, __CH.h.cmesh? __CH.h.cmesh.filter(m=>m.visible).length : -1, Object.values(__PS_CAB2__.art).filter(h=>h!==__CH.h && h.camHid).length]")
    print('   caméra dans un corps', r)
    check(r[0] and r[1] == 0, f'œil de la caméra dans une tête : ce corps n\'est pas dessiné ({r})')
    E("__CH.h.obj.position.copy(__CH.p0)"); pg.wait_for_timeout(2500)
    r = E("[!!__CH.h.camHid, __CH.h.cmesh.filter(m=>m.visible).length]")
    check(not r[0] and r[1] > 0, f'caméra ressortie : le passager est de nouveau visible ({r})')
    check(not errs, f'aucune erreur ({errs[:2]})')
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
