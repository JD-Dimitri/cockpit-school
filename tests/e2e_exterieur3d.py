"""Lot S4 « avion vu de l'extérieur » (exterieur3d.ts) : volets, becs, spoilers, ailerons construits sur l'aile réelle et animés ;
train qui rentre progressivement ; fumée des pneus au toucher ; feux de jour ; caméras cinéma ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_exterieur3d.py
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
        fr.evaluate("document.getElementById('menu').hidden=true; setView('ext');"); pg.wait_for_timeout(1500)
        X = fr.evaluate("({w:__PS_EXT3D__.wings, p:__PS_EXT3D__.panels.length})")
        check(X['w'] == 2 and X['p'] >= 12, f'{AC} : deux ailes trouvées, gouvernes construites ({X})')
        fr.evaluate("paused=true; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+800*FT; S.gear=true; S.flap=A.flaps.length-1; S.spoil=true; IN.roll=0.8;")
        pg.wait_for_timeout(12000)
        st = fr.evaluate("__PS_EXT3D__.state")
        check(st['flap'] > 25 and st['slat'] > 0.9, f'{AC} : volets et becs sortis au cran maxi ({st})')
        check(st['spoiler'] > 0.4 and abs(st['aileron']) > 0.3 and st['visible'] >= 8, f'{AC} : spoilers en vol et ailerons braqués')
        fr.evaluate("S.gear=false; S.flap=0; S.spoil=false; IN.roll=0;"); pg.wait_for_timeout(4000)
        mid = fr.evaluate("__PS_EXT3D__.gearP")
        pg.wait_for_timeout(9000)
        g = fr.evaluate("({p:__PS_EXT3D__.gearP, vis:MODEL.userData.gear?MODEL.userData.gear.visible:null, st:__PS_EXT3D__.state})")
        check(0 < mid < 1 and g['p'] < 0.05 and g['vis'] is False, f'{AC} : train qui rentre progressivement ({mid:.2f} puis {g["p"]:.2f})')
        check(g['st']['visible'] == 0, f'{AC} : avion lisse, aucun panneau visible')
        day = fr.evaluate("(()=>{ SYS.navLt='ON'; placeCamera(); const L=MODEL.userData.L; return {night:SKY.u.night.value, port:L.port.visible}; })()")
        check(day['night'] > 0.3 or day['port'], f'{AC} : feux de navigation allumés de jour ({day})')
        fr.evaluate("S.gear=true; paused=false"); pg.wait_for_timeout(9000)
        fr.evaluate("S.onGround=true; S.V=70; placeCamera();"); pg.wait_for_timeout(600)
        check(fr.evaluate("__PS_EXT3D__.smoke.length") > 0, f'{AC} : fumée des pneus au toucher')
        fr.evaluate("__PS_EXT3D__.setCam(2)"); pg.wait_for_timeout(500)
        check(abs(fr.evaluate("LK.yaw") - 3.1416) < 0.01 and fr.evaluate("view") == 'ext', f'{AC} : caméra cinéma « Face »')
        e = fr.evaluate("__PS_EXT3D__.err")
        check(not e and not errs, f'{AC} : aucune erreur ({e} {errs[:1]})')
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
