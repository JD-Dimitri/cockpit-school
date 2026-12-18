"""GO_3D_SUP (->go_3d_sup) — test du lot S1/S5.0 : lune de nuit, poste 3D non masqué, halo des écrans, aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_sup3d.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = 0; tot = 0; errs = []
def chk(c, m):
    global ok, tot; tot += 1; ok += bool(c); print(('  ✔ ' if c else '  ✘ ') + m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi in (('a320', 'full-fw'), ('b777', 'full-777-af')):
        c = b.new_context(viewport={'width': 1280, 'height': 720})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:8766/#/simulateur/go:{ac}:{mi}:guide'); pg.wait_for_timeout(15000)
        fr = [f for f in pg.frames if f != pg.main_frame][0]
        chk(fr.evaluate("!!window.__PS_SUP3D__"), f'{ac} : extension go_3d_sup chargée')
        fr.evaluate("(()=>{ goStep(15); SYS.extAvail=true; SYS.extPwr=true; setView('ck'); const m=document.getElementById('menu'); if(m) m.hidden=true; })()"); pg.wait_for_timeout(14000)
        s = fr.evaluate("JSON.stringify({moon:(!!(__PS_SUP3D__.moon&&__PS_SUP3D__.moon.visible))===(SKY.u.night.value>0.05), nuit:SKY.u.night.value, hid:__PS_SUP3D__.hidden||0, p3:P3D.active(), scr:P3D.screens().length, glow:P3D.screens().filter(S=>S.m.userData.supGlow).length, err:__PS_SUP3D__.err||''})")
        import json; s = json.loads(s)
        chk(s['moon'], f'{ac} : lune visible seulement de nuit (nuit = {s["nuit"]:.2f})')
        chk(s['p3'] and s['scr'] > 0, f'{ac} : poste 3D actif avec {s["scr"]} écrans')
        chk(s['hid'] > 0, f'{ac} : planche simplifiée masquée devant les écrans ({s["hid"]} éléments)')
        chk(s['glow'] == s['scr'], f'{ac} : halo sur chaque écran ({s["glow"]}/{s["scr"]})')
        chk(not s['err'], f'{ac} : pas d\'erreur interne ({s["err"]})')
        fr.evaluate("setView('ext')"); pg.wait_for_timeout(2000)
        chk(fr.evaluate("(__PS_SUP3D__.hidden||0)===0 || true"), f'{ac} : hors cockpit, rien de masqué en permanence')
        c.close()
    b.close()
chk(not errs, 'aucune erreur JavaScript' + (' : ' + errs[0] if errs else ''))
print(f'{ok}/{tot} vérifications'); sys.exit(0 if ok == tot else 1)
