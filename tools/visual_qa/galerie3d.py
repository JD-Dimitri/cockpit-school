"""Galerie 3D : chaque appareil vu de l'avant, de l'arrière, de côté et en vol, son poste, sa cabine et l'embarquement (auteur, 28/12/2026 19:59).
Servir frontend/dist (FRONT_URL), puis : python3 tools/visual_qa/galerie3d.py SORTIE [appareil…] ; VUES='avant arriere poste' pour n'en refaire que certaines. Captures prises dans le simulateur, sans retouche."""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True); W, H = 1280, 800
MI = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 'c172': 'full-c172', 'rafale': 'rafale-montee', 'rsd': 'rafale-rsd', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw'}
VUES = os.environ.get('VUES', 'poste plafond place2 vol avant arriere cote cabine cabine2 embarquement bord').split()
NU = "()=>{ if(document.getElementById('nu')) return; const s=document.createElement('style'); s.id='nu'; s.textContent='body>*{visibility:hidden!important}canvas,#stage,#stage canvas{visibility:visible!important}#ckc,#ck,#ck *{opacity:0!important}'; document.head.appendChild(s); }"
# caméra libre autour de l'appareil : angle depuis le nez, hauteur, recul en longueurs d'appareil
CAM = """([az,el,k])=>{ const M=MODEL, b=new THREE.Box3(), v=new THREE.Vector3(); M.updateMatrixWorld(true); const L=((A.ext&&(A.ext.len||A.ext.rotor))||20)*(ACK==='c172'?1.35:A.kind==='rw'?0.85:1), d=L*k; window.__CAM=[az,el,d]; if(!window.__PCG){ window.__PCG=placeCamera; placeCamera=function(){ const r=__PCG.apply(this,arguments); if(window.__CAM){ const [a,e,D]=__CAM, o=new THREE.Vector3(-Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)).multiplyScalar(D); const q=new THREE.Euler().setFromQuaternion(qAtt,'YXZ'); o.applyAxisAngle(new THREE.Vector3(0,1,0),q.y); const c=MODEL.position.clone(); camera.position.copy(c).add(o); camera.up.set(0,1,0); camera.lookAt(c); camera.fov=42; camera.updateProjectionMatrix(); if(MODEL) MODEL.visible=true; } return r; }; } }"""
def main():
    D = json.loads((OUT / 'galerie.json').read_text()) if (OUT / 'galerie.json').exists() else {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for ac in sys.argv[2:] or list(MI):
            c = b.new_context(viewport={'width': W, 'height': H}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('sim-leg','off');localStorage.setItem('ps-aiguille-gps','0')}catch(e){}"); g = c.new_page(); g.set_default_timeout(180000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:120])); g.goto(f'{U}/#/simulateur/go:{'rafale' if ac == 'rsd' else ac}:{MI[ac]}:guide'); f = None
            for _ in range(300):
                g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
                try:
                    if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!MODEL&&(ACK==='rafale'||!!window.__PS_CAB2__)"): break
                except Exception: pass
            g.wait_for_timeout(7000); E = f.evaluate; E(NU); g.add_style_tag(content='body *:not(iframe):not(:has(iframe)){visibility:hidden!important}')
            E("()=>{ const d=new Date(simMs); simMs=Date.UTC(d.getUTCFullYear(),5,21,Math.round(15-S.lon/15),0); try{BR.close()}catch(e){} document.querySelectorAll('#ps-prep [data-close]').forEach(x=>x.click()); }")
            def prend(n, att=3500): g.wait_for_timeout(att); g.screenshot(path=str(OUT / f'{ac}_{n}.png'), timeout=180000); D.setdefault(ac, {})[n] = E("()=>[Math.round(S.alt),Math.round(S.V*1.944),S.onGround,view]"); print(ac, n, D[ac][n], er[-1:], flush=True)
            def etape(r): return E("r=>{ const i=GD.steps.findIndex(s=>new RegExp(r,'i').test(s.ph+' | '+s.t)); if(i>=0) JUMP(i,'guide'); return i; }", r)
            def tour(az, el, k): E("()=>{ setView('ext'); paused=true; }"); E(CAM, [az, el, k])
            sol = [('avant', .55, .13, .95), ('arriere', 2.65, .16, .95), ('cote', 1.5708, .06, 1.0)]
            if 'embarquement' in VUES and etape('Embarquement') >= 0:
                g.wait_for_timeout(1500); E("()=>{ window.__CAM=null; paused=false; try{ __PS_EMB__.watch('pax'); }catch(e){} }"); prend('embarquement', 3000 if ac in ('c172', 'h125', 'r44') else 9000); prend('embarquement2', 7000)
                if 'bord' in VUES and ac in ('a320', 'a330', 'a350', 'b777', 'lj60'): E("()=>{ setView('cab'); LK.ty=LK.yaw=0; }"); prend('bord', 14000)
            if ac not in ('rafale', 'rsd') and etape('visite ext|Arrivée au parking') >= 0: g.wait_for_timeout(2500)
            for n, a, e, k in sol:
                if n in VUES: tour(*((1.15, .13, .85) if ac in ('a330', 'a350') and n == 'avant' else (a, e, k))); prend(n)
            E("()=>{ window.__CAM=null; paused=false; }")
            for n in ('cabine', 'cabine2'):
                if n in VUES and ac not in ('rafale', 'rsd'): etape('Croisière|Vent arrière|Tour de piste|Transit'); g.wait_for_timeout(3000); E("()=>setView('cab')"); E("k=>{ LK.ty=LK.yaw=k; }", 0 if n == 'cabine' else 1.1); prend(n, 9000)
            etape('Croisière|Vent arrière|Tour de piste|Virage serré|Observation'); g.wait_for_timeout(3500)
            for n, y, q, z in (('poste', -.28, -.14, .72), ('plafond', -.5, .9, .75), ('place2', -.7, -.2, .8)):
                if n in VUES: q = 1.3 if n == 'plafond' and ac in ('lj60', 's76', 'h125') else q; y = 0 if ac in ('rafale', 'rsd') and n == 'poste' else -y if ac in ('s76', 'h125', 'r44') else y; E("([y,q,z])=>{ window.__CAM=null; setView('ck'); paused=true; LK.ty=LK.yaw=y; LK.tp=LK.pitch=q; LK.tz=LK.zoom=z; }", [y, q, z]); prend(n, 5000)
            if 'vol' in VUES: tour(.75, .10, 1.0); prend('vol', 5000); tour(2.5, .22, 1.05); prend('vol2', 4000)
            if 'haut' in VUES:
                E("()=>{ S.alt=15240; S.onGround=false; S.gear=false; S.V=290; S.gam=0; S.th=.05; S.ph=0; S.thr=1; S.eng=[true,true]; }"); tour(2.4, .03, 1.5); prend('haut', 6000); E("()=>{ window.__CAM=null; setView('ck'); paused=true; LK.ty=LK.yaw=0; LK.tp=LK.pitch=.02; LK.tz=LK.zoom=.8; }"); prend('hautposte', 5000)
            c.close(); (OUT / 'galerie.json').write_text(json.dumps(D, ensure_ascii=False))
        b.close()
main()
