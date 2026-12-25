"""Rendu réaliste des outils du cockpit (rendu2d.ts + poste3drendu.ts) : planche 2D avec cadres d'écran, vis, touches de cadre,
lunettes chromées, grain de tôle, reflets ; poste 3D avec mini-manches (Airbus) ou manches à cornes (autres avions) qui suivent
les commandes, vitre sur les écrans ; lisibilité des écrans conservée ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_rendu_cockpit.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
PREP = "(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; try{ goStep(15); }catch(e){} SYS.extAvail=true; SYS.extPwr=true; SYS.apuAvail=true; SYS.irAl=1; ['adr1','adr2','adr3','ir1','ir2','ir3'].forEach(k=>{ if(k in SYS) SYS[k]=true; }); setView('ck'); })()"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for AC, MI, kind in (('a320', 'full-fw', 'ecrans'), ('b777', 'full-777-af', 'ecrans'), ('c172', 'full-c172', 'cadrans')):
        c = b.new_context(viewport={'width': 1280, 'height': 720})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:8766/#/simulateur/go:{AC}:{MI}:guide'); pg.wait_for_timeout(15000)
        fr = [f for f in pg.frames if f != pg.main_frame][0]
        fr.evaluate(PREP); pg.wait_for_timeout(4000)
        r = fr.evaluate("(()=>{ drawCockpit(); return {f:__PS_R2D__.frames, r:__PS_R2D__.rects.length, c:__PS_R2D__.circ.length, e:__PS_R2D__.err}; })()")
        check(r['f'] > 0 and (r['r'] >= 4 if kind == 'ecrans' else r['c'] >= 6), f'{AC} : planche 2D réaliste ({r})')
        # lisibilité : le centre d'un écran ou d'un cadran n'est pas recouvert par la tôle (pixel sombre conservé)
        dark = fr.evaluate("""(()=>{ const R=__PS_R2D__, q=R.rects[0]||null, cc=R.circ[0]||null, d=CK.cv.width/CK.w, g=CK.cv.getContext('2d');
          const x=q?q[0]+4:cc[0]-cc[2]*0.5, y=q?q[1]+q[3]-6:cc[1]+cc[2]*0.45; const px=g.getImageData(Math.round(x*d),Math.round(y*d),1,1).data; return px[0]+px[1]+px[2]; })()""")
        check(dark < 200, f'{AC} : fond des écrans / cadrans resté sombre (lisibilité) ({dark})')
        eq = fr.evaluate("({s:__PS_P3R__.eq.sticks.length, y:__PS_P3R__.eq.yokes.length, g:__PS_P3R__.eq.glass.length})")
        want = 'sticks' if AC == 'a320' else 'yokes'
        check((eq['s'] == 2 and eq['y'] == 0) if want == 'sticks' else (eq['y'] == 2 and eq['s'] == 0), f'{AC} : {"mini-manches" if want == "sticks" else "manches à cornes"} en 3D ({eq})')
        check(eq['g'] >= 1, f'{AC} : vitre sur les écrans du poste 3D')
        fr.evaluate("(()=>{ AP.on=false; for(let k=0;k<12;k++){ IN.roll=1; placeCamera(); const t=performance.now(); while(performance.now()-t<25); } })()")   # douze images : le manche est amorti
        rot = fr.evaluate("(()=>{ const E=__PS_P3R__.eq; return E.sticks.length?E.sticks[0].userData.grip.rotation.z:E.yokes[0].userData.wheel.rotation.z; })()")
        fr.evaluate("IN.roll=0")
        check(abs(rot) > 0.08, f'{AC} : le manche suit la commande de roulis ({rot:.2f})')
        e = fr.evaluate("__PS_P3R__.err || __PS_R2D__.err")
        check(not e and not errs, f'{AC} : aucune erreur ({e} {errs[:1]})')
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
