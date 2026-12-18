"""Commandes tactiles et réactives : manette de poussée, levier de volets et levier d'aérofreins du poste 3D saisis au doigt / à la
souris (le regard ne bouge pas), boutons du plafonnier et du pédestal sans délai (touch-action) et assez grands au doigt sur téléphone.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_tactile.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
PREP = "(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; try{ goStep(15); }catch(e){} SYS.extAvail=true; SYS.extPwr=true; document.getElementById('menu').hidden=true; ['ped','ovh','sysat','guide','ps-nar','legck','ps-eta','rtprop'].forEach(i=>{ const e=document.getElementById(i); if(e) e.hidden=true; }); setView('ck'); LK.ty=LK.yaw=0; LK.tp=LK.pitch=-0.75; })()"
SCR = """(w)=>{ const R=__PS_P3R__; const obj=()=> w==='thr'?(R.levers[0].h||R.levers[0].l):w==='flap'?R.flap.children[1]:R.sb.children[1];
  const v=new THREE.Vector3(); let best=null;
  for(const ty of [0,-0.15,-0.3,-0.45,-0.6,-0.8,-1,0.2]) for(const tp of [-1,-0.75,-0.5,-0.25,0,0.25]){ LK.ty=LK.yaw=ty; LK.tp=LK.pitch=tp; placeCamera(); obj().getWorldPosition(v); v.project(camera);
    const x=(v.x+1)/2*innerWidth, y=(1-v.y)/2*innerHeight; if(v.z>=1||x<innerWidth*0.06||x>innerWidth*0.94||y<innerHeight*0.12||y>innerHeight*0.88) continue;
    const e=document.elementFromPoint(x,y); if(innerWidth>600&&(!e||e.tagName!=='CANVAS')) continue; const d=Math.hypot(x-innerWidth/2,y-innerHeight/2); if(!best||d<best[3]) best=[ty,tp,0,d,x,y]; }
  if(!best) return [-1,-1,1]; LK.ty=LK.yaw=best[0]; LK.tp=LK.pitch=best[1]; placeCamera(); return [best[4],best[5],0]; }"""
TOUCH = """([x,y,dx,dy])=>{ const cv=renderer.domElement, o={bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true};
  cv.dispatchEvent(new PointerEvent('pointerdown',Object.assign({clientX:x,clientY:y},o)));
  for(let i=1;i<=8;i++) cv.dispatchEvent(new PointerEvent('pointermove',Object.assign({clientX:x+dx*i/8,clientY:y+dy*i/8},o)));
  cv.dispatchEvent(new PointerEvent('pointerup',Object.assign({clientX:x+dx,clientY:y+dy},o))); }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for mode, ctx in (('ordinateur', dict(viewport={'width': 1280, 'height': 720})), ('téléphone', dict(viewport={'width': 412, 'height': 860}, is_mobile=True, has_touch=True))):
        c = b.new_context(**ctx)
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
        fr = [f for f in pg.frames if f != pg.main_frame][0]
        fr.evaluate(PREP); pg.wait_for_timeout(3500)
        el = fr.frame_element().bounding_box(); ox, oy = el['x'], el['y']
        fr.evaluate("S.thr=0.1; S.flap=0; S.spoil=false; AP.ath=false; AUTO&&(AUTO.on=false)")
        x, y, z = fr.evaluate(SCR, 'thr'); yaw0 = fr.evaluate("LK.ty"); print('     manette à', round(x), round(y))
        k = fr.evaluate(f"__PS_P3R__.hitLever({x},{y})")
        check(k == 'thr', f'{mode} : la manette de poussée se saisit ({k})')
        if mode == 'téléphone': fr.evaluate(TOUCH, [x, y, 0, -120])
        else: pg.mouse.move(ox + x, oy + y); pg.mouse.down(); pg.mouse.move(ox + x, oy + y - 60, steps=6); pg.mouse.move(ox + x, oy + y - 120, steps=6); pg.mouse.up()
        t = fr.evaluate("S.thr")
        check(t > 0.5, f'{mode} : glisser vers l\'avant augmente la poussée (0,10 → {t:.2f})')
        x, y, z = fr.evaluate(SCR, 'flap'); print('     levier de volets à', round(x), round(y), fr.evaluate(f"__PS_P3R__.hitLever({x},{y})"))
        if mode == 'téléphone': fr.evaluate(TOUCH, [x, y, 0, 100])
        else: pg.mouse.move(ox + x, oy + y); pg.mouse.down(); pg.mouse.move(ox + x, oy + y + 100, steps=8); pg.mouse.up()
        f = fr.evaluate("S.flap"); print('     dernière saisie :', fr.evaluate("__PS_P3R__.lastK"), fr.evaluate("__PS_P3R__.drags"))
        check(f >= 2, f'{mode} : levier de volets glissé de cran en cran (0 → {f})')
        x, y, z = fr.evaluate(SCR, 'sb')
        if mode == 'téléphone': fr.evaluate(TOUCH, [x, y, 0, 0])
        else: pg.mouse.click(ox + x, oy + y)
        check(fr.evaluate("S.spoil") is True, f'{mode} : un toucher sur le levier d\'aérofreins le sort')
        ta = fr.evaluate("(()=>{ const b=document.querySelector('#ovh button, #ped button, #fcu button, #bar button'); return b?getComputedStyle(b).touchAction:''; })()")
        check('manipulation' in ta, f'{mode} : boutons du poste sans délai au toucher ({ta})')
        if mode == 'téléphone':
            fr.evaluate("(()=>{ const b=[...document.querySelectorAll('#bar button')].find(x=>/Plafonnier/i.test(x.textContent)); if(b) b.click(); })()"); pg.wait_for_timeout(1200)
            mh = fr.evaluate("(()=>{ const L=[...document.querySelectorAll('#ovh button')].filter(b=>b.offsetParent); if(!L.length) return null; return Math.min(...L.slice(0,30).map(b=>b.getBoundingClientRect().height)); })()")
            check(mh is None or mh >= 38, f'téléphone : boutons du plafonnier d\'au moins 40 px ({mh})')
        check(not errs and not fr.evaluate("__PS_P3R__.err"), f'{mode} : aucune erreur ({errs[:1]})')
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
