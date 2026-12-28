"""Planches du chapitre « Boutons, manettes et écrans » : chaque zone du poste, prise dans le simulateur du projet (aucune photo).
Avions de ligne : plafond, pylône et planche de bord vus bien en face (projection sans perspective), avec la place exacte de chaque commande.
Autres appareils et zones 3 et 5 : vue du poste. Servir frontend/dist (FRONT_URL), puis : python3 tools/planches_poste.py SORTIE [appareil…]"""
import io, json, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
MI = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
LIGNE = {'a320', 'a330', 'a350', 'b777'}
# zone : (lacet, tangage, grossissement) du regard
V = {'a320': {3: (0.95, -0.75, 1), 5: (0, -0.52, 0.55)}, 'a330': {3: (0.95, -0.75, 1), 5: (0, -0.52, 0.55)}, 'a350': {3: (0.95, -0.75, 1), 5: (0, -0.52, 0.55)}, 'b777': {3: (0.95, -0.75, 1), 5: (0, -0.52, 0.55)},
     'lj60': {1: (-0.75, 0.62, 0.75), 2: (-0.55, -0.75, 1.1), 3: (0.05, -0.5, 1.5), 4: (-0.2, -0.22, 1.15), 5: (0, -0.62, 0.7)}, 'c172': {1: (-0.3, 0.55, 0.9), 2: (-0.5, -0.45, 1.6), 3: (0.05, -0.5, 1.6), 4: (-0.15, -0.2, 1.4), 5: (0, -0.78, 0.7)},
     'h125': {1: (0.45, 0.85, 1.2), 2: (0.5, -0.65, 1.3), 3: (-0.8, -0.6, 1), 4: (0.25, -0.2, 1.6), 5: (0, -0.78, 0.7)}, 'r44': {1: (0.4, 0.6, 0.9), 2: (0.5, -0.65, 1.3), 3: (-0.8, -0.6, 1), 4: (0.4, -0.2, 1.6), 5: (0, -0.78, 0.7)},
     's76': {1: (0.6, 0.95, 1.1), 2: (0.7, -0.75, 1.1), 3: (-0.8, -0.6, 1), 4: (0.35, -0.12, 1.3), 5: (0, -0.78, 0.7)}, 'rafale': {1: (0, 0.35, 0.8), 2: (0, -0.75, 1.2), 3: (0.75, -0.75, 1.1), 4: (0, -0.22, 1.2), 5: (0, -1.0, 0.9)}}
PREP = """()=>{ let k=GD.steps.findIndex(s=>/^(cruise|hCruise|pattern)$/.test(s.fly||'')||/Circuit|Transit/.test(s.ph)); JUMP(Math.max(1,k),'guide'); const d=new Date(simMs); simMs=Date.UTC(d.getUTCFullYear(),5,21,Math.round(12-S.lon/15),0);
 const s=document.createElement('style'); s.textContent='body>*{visibility:hidden!important}canvas,#stage,#stage canvas{visibility:visible!important}#ckc,#ck,#ck *{opacity:0!important}'; document.head.appendChild(s);
 /* le poste se lit mieux sans personne dedans */ const r0=renderer.render; renderer.render=function(a,b){ const h=[]; a.traverse&&a.traverseVisible(o=>{ if(o.isSkinnedMesh||/crew|pilot|jambe|bras|mains?$|corps|avatar/i.test(o.name||'')) h.push(o); }); h.forEach(o=>o.visible=false); const x=r0.apply(this,arguments); h.forEach(o=>o.visible=true); return x; }; }"""
PLAT = """([ac,o])=>{ const Q=__PS_POSTES7__[ac]; let cam=null; const R=THREE.Raycaster.prototype, s0=R.setFromCamera; R.setFromCamera=function(n,c){ if(c.isOrthographicCamera) cam=c; return s0.apply(this,arguments); }; const mx=innerWidth/2; for(let y=80;y<innerHeight&&!cam;y+=40) Q.viser(mx,y); R.setFromCamera=s0; if(!cam) return null;
 const P1=Q.pt[o], vis=(x,y)=>!!Q.viser(x,y); let x0=0,x1=innerWidth-1,y1=innerHeight-1,cy=0; for(let y=20;y<innerHeight;y+=20) if(vis(mx,y)){cy=y;break;} while(x0<mx&&!vis(x0,cy+5)) x0+=2; while(x1>mx&&!vis(x1,cy+5)) x1-=2; let y0=cy; while(y0>0&&vis(mx,y0-1)) y0--; while(y1>y0&&!vis(mx,y1)) y1-=2;
 const v=new THREE.Vector3(), B=new THREE.Box3(), L=[], dans=o0=>{ for(let q=o0;q;q=q.parent) if(q===P1) return true; return false; }, boite=m=>{ /* coins de la pièce elle-même : le pavé droit de la scène débordait sur les voisines */ const a=[9,9,-9,-9]; m.updateWorldMatrix(true,true); m.traverse(q=>{ if(!q.geometry) return; if(!q.geometry.boundingBox) q.geometry.computeBoundingBox(); B.copy(q.geometry.boundingBox); for(let i=0;i<8;i++){ v.set(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z).applyMatrix4(q.matrixWorld).project(cam); a[0]=Math.min(a[0],v.x);a[1]=Math.min(a[1],-v.y);a[2]=Math.max(a[2],v.x);a[3]=Math.max(a[3],-v.y); } }); return a.map(z=>+((z+1)/2).toFixed(4)); };
 Q.ctl.forEach(c=>{ if(c.m&&dans(c.m)) L.push([c.n,...boite(c.m)]); }); if(o==='planche') P3D.screens().forEach(s=>L.push(['ÉCRAN '+(s.m.userData.p3||{}).label,...boite(s.m)])); return [[x0,y0,x1-x0,y1-y0],L]; }"""
def sauver(png, nom, rect=None, larg=1200):
    im = Image.open(io.BytesIO(png)).convert('RGB')
    if rect: im = im.crop((rect[0], rect[1], rect[0] + rect[2], rect[1] + rect[3]))
    if im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    im.save(f'{OUT}/{nom}.webp', quality=74, method=6); return [im.width, im.height]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    SEUL = [int(z) for z in os.environ.get('ZONES', '').split()]   # ZONES='3 5' : refaire seulement ces zones
    for ac in sys.argv[2:] or list(MI):
        c = b.new_context(viewport={'width': 1500, 'height': 1100}); c.add_init_script("window.__PT_DEMO__=true"); g = c.new_page(); g.set_default_timeout(120000); g.goto(f'{U}/#/simulateur/go:{ac}:{MI[ac]}:guide'); f = None
        for _ in range(240):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!window.__PS_RETOUR__"): break
            except Exception: pass
        g.wait_for_timeout(5000); g.add_style_tag(content='body *:not(iframe):not(:has(iframe)){visibility:hidden!important}'); E = f.evaluate; E(PREP); g.wait_for_timeout(4000); R = json.load(open(f'{OUT}/{ac}.json', encoding='utf8')) if SEUL else {}
        if ac in LIGNE and not SEUL:
            E("()=>{ P3D.on=false; }"); g.wait_for_timeout(3000)
            for o, z in (('plafond', 1), ('console', 2), ('planche', 4)):
                E(f"__PS_POSTES7__['{ac}'].onglet('{o}')"); g.wait_for_timeout(5000); r = E(PLAT, [ac, o]); t = sauver(g.screenshot(timeout=120000), f'{ac}_{z}', r[0], 1500 if z == 4 else 1027); R[str(z)] = {'t': t, 'p': r[1]}
            E("()=>{ P3D.on=true; }"); g.wait_for_timeout(2500)
        g.set_viewport_size({'width': 1200, 'height': 800}); g.wait_for_timeout(1500)
        for z, (y, q, zo) in V[ac].items():
            if SEUL and z not in SEUL: continue
            E("([y,q,z])=>{ setView('ck'); paused=true; const t=()=>{ LK.ty=LK.yaw=y; LK.tp=LK.pitch=q; LK.tz=LK.zoom=z; try{ovhPinned=false}catch(e){} }; t(); clearInterval(window.__R); window.__R=setInterval(t,60); }", [y, q, zo]); g.wait_for_timeout(3500); R[str(z)] = {'t': sauver(g.screenshot(timeout=120000), f'{ac}_{z}', None, 1100), 'p': []}
        json.dump(R, open(f'{OUT}/{ac}.json', 'w', encoding='utf8'), ensure_ascii=False); print(ac, {z: (x['t'], len(x['p'])) for z, x in R.items()}, flush=True); c.close()
    b.close()
