"""Plans trois vues à l'encre des fiches descriptives (profil, face, dessus), tirés des modèles 3D du projet ou des volumes simplifiés de tools/fiches/anciens.ts.
Aucune image extérieure. Trois passes sans perspective (normales, profondeur, couleur), puis contours et hachures.
Servir frontend/dist (FRONT_URL) pour les appareils pilotables, puis : python3 tools/fiches/plans.py SORTIE [identifiant…]
Sortie : <id>_profil|face|dessus.webp (encre noire sur fond transparent) et plans.json (taille réelle du cadre, en mètres)."""
import base64, json, os, pathlib, subprocess, sys
import cv2, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[2]; OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True); U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); L = 1200; SUR = 2
MI = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
PASSES = """([axe,LP,garde])=>{ const T=THREE, M=window.SUJET, r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:true}); r.setPixelRatio(1); const s=new T.Scene(); const par=M.parent; const pos=M.position.clone(),q=M.quaternion.clone(); s.add(M); M.position.set(0,0,0); M.quaternion.set(0,0,0,1); const vis0=M.visible; M.visible=true; M.updateMatrixWorld(true);
 const B=new T.Box3(), L=[], b=new T.Box3(), cache=[]; M.traverse(o=>{ if(o===M) return; const m=Array.isArray(o.material)?o.material[0]:o.material; if(o.isSprite||o.isLine||o.isPoints||o.isSkinnedMesh||o.isLight||(o.isMesh&&m&&(m.isShaderMaterial&&m.transparent||m.blending===T.AdditiveBlending||(m.transparent&&m.opacity<0.12)||(axe==='x'&&m.transparent&&m.map)))) { if(o.visible){ cache.push(o); o.visible=false; } } });
 M.traverseVisible(o=>{ if(!o.isMesh||!o.geometry) return; if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if(garde&&(b.max.x-b.min.x>garde||b.max.z-b.min.z>garde||b.max.y-b.min.y>garde)){ cache.push(o); o.visible=false; return; } B.union(b); L.push([o,o.material]); });
 const c=B.getCenter(new T.Vector3()), t=B.getSize(new T.Vector3()), V=(a,b2,d)=>new T.Vector3(a,b2,d), lon=axe==='x'?t.x:t.z, lar=axe==='x'?t.z:t.x, ar=axe==='x'?V(1,0,0):V(0,0,1), cote=axe==='x'?V(0,0,1):V(-1,0,0), k=LP/Math.max(lon,lar,t.y)*0.97, O={t:[lon,lar,t.y],k,v:{}};
 for(const [n,w,h,oe,up] of [['profil',lon,t.y,cote,V(0,1,0)],['face',lar,t.y,ar.clone().negate(),V(0,1,0)],['dessus',lon,lar,V(0,1,0),axe==='x'?V(0,0,-1):V(1,0,0)]]){ const mg=6, pw=Math.ceil(w*k)+2*mg, ph=Math.ceil(h*k)+2*mg, W=pw/k, H=ph/k, D=Math.max(lon,lar,t.y)*1.2, cam=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,0.01,D*2); cam.up.copy(up); cam.position.copy(c).addScaledVector(oe,D); cam.lookAt(c); cam.updateMatrixWorld(true); r.setSize(pw,ph,false); r.setClearColor(0,0); const P=[];
  const nm=new T.MeshNormalMaterial({side:T.DoubleSide}), dm=new T.MeshDepthMaterial({side:T.DoubleSide,depthPacking:T.RGBADepthPacking}); dm.blending=T.NoBlending; const bm=new Map();
  r.outputEncoding=T.LinearEncoding; for(const p of [0,1,2]){ L.forEach(([o,m])=>{ if(p===0) o.material=nm; else if(p===1) o.material=dm; else { const f=m=>{ if(!bm.has(m)) bm.set(m,new T.MeshBasicMaterial({color:m.color?m.color.clone():0xffffff,map:m.map||null,vertexColors:!!m.vertexColors,side:T.DoubleSide,transparent:false,alphaTest:0})); return bm.get(m); }; o.material=Array.isArray(m)?m.map(f):f(m); } }); r.render(s,cam); P.push(r.domElement.toDataURL('image/png')); } O.v[n]={w:W,h:H,D:2*D,P}; }
 L.forEach(([o,m])=>o.material=m); cache.forEach(o=>o.visible=true); M.position.copy(pos); M.quaternion.copy(q); M.visible=vis0; if(par) par.add(M); r.dispose(); return O; }"""
def lire(u): return cv2.imdecode(np.frombuffer(base64.b64decode(u.split(',')[1]), np.uint8), cv2.IMREAD_UNCHANGED)
def encre(P, D, k):
    n, d, c = [lire(u) for u in P]; a = (n[..., 3] > 127).astype(np.float32); N = n[..., :3].astype(np.float32) / 127.5 - 1; N[a == 0] = 0
    z = (d[..., 2].astype(np.float32) / 256 / 256 / 256 * 0 + d[..., 2].astype(np.float32) + d[..., 1].astype(np.float32) * 256 + d[..., 0].astype(np.float32) * 65536)   # recomposé ci-dessous
    z = (d[..., 2].astype(np.float64) / 255 / 256**3 + d[..., 1].astype(np.float64) / 255 / 256**2 + d[..., 0].astype(np.float64) / 255 / 256 + d[..., 3].astype(np.float64) / 255).astype(np.float32) * D; z[a == 0] = D
    g = lambda x: np.maximum(np.abs(cv2.filter2D(x, -1, np.array([[0, 0, 0], [0, -1, 1], [0, 0, 0]], np.float32))), np.abs(cv2.filter2D(x, -1, np.array([[0, 0, 0], [0, -1, 0], [0, 1, 0]], np.float32))))
    lap = np.maximum(np.abs(cv2.filter2D(z, -1, np.array([[0, 0, 0], [1, -2, 1], [0, 0, 0]], np.float32))), np.abs(cv2.filter2D(z, -1, np.array([[0, 1, 0], [0, -2, 0], [0, 1, 0]], np.float32))))
    en = np.clip((g(N).max(2) - 0.16) / 0.5, 0, 1); ez = np.clip((lap - 0.03) / 0.08, 0, 1); es = g(a); C = cv2.cvtColor(c[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; C = cv2.GaussianBlur(C, (0, 0), 1.0); ec = np.clip((g(C) - 0.035) / 0.12, 0, 1) * a * (cv2.erode(a, np.ones((5, 5))) > 0)
    tr = np.maximum.reduce([en * 0.8 * a, ez * 0.95, es, ec * 0.7]); gros = cv2.dilate(es, np.ones((3, 3), np.float32)); tr = np.maximum(cv2.dilate(tr, np.ones((2, 2), np.float32)), gros)
    lum = np.clip(N[..., 2] * -0.35 + N[..., 1] * 0.75 + N[..., 0] * 0.55, 0, 1); som = np.clip(0.78 - lum, 0, 1) * a; H, W = a.shape; y, x = np.mgrid[0:H, 0:W].astype(np.float32); per = 9.0; ph = np.abs(((x * 0.35 + y) % per) / per - 0.5) * 2; ha = np.clip((ph - (1 - som * 0.75)) * per / 2, 0, 1) * a * 0.55
    al = np.maximum(tr, ha) * 255; al = np.maximum(al, a * 10); al = cv2.resize(al, (W // SUR, H // SUR), interpolation=cv2.INTER_AREA); im = np.zeros(al.shape + (4,), np.uint8); im[..., 3] = np.clip(al, 0, 255); return im
def garder(id, O, J, reel=None):
    J[id] = {'t': [round(x, 2) for x in O['t']], 'v': {}}
    for n, v in O['v'].items(): im = encre(v['P'], v['D'], O['k']); Image.fromarray(im, 'RGBA').save(OUT / f'{id}_{n}.webp', quality=20, alpha_quality=55, method=6); J[id]['v'][n] = [im.shape[1], im.shape[0], round(v['w'], 3), round(v['h'], 3)]
    print(id, 'modèle (longueur, envergure, hauteur) :', J[id]['t'], '· publié :', reel or '—', flush=True)
def main():
    J = json.loads((OUT / 'plans.json').read_text()) if (OUT / 'plans.json').exists() else {}; Q = sys.argv[2:]
    js = subprocess.run([str(R / 'frontend/node_modules/.bin/esbuild'), str(R / 'tools/fiches/rendu.ts'), '--bundle', '--format=iife', '--loader:.webp=empty', '--loader:.jpg=empty', '--loader:.glb=empty', '--loader:.svg=text', '--alias:three=' + str(R / 'frontend/node_modules/three')], capture_output=True, text=True, check=True).stdout
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); g = b.new_page(); g.set_default_timeout(180000); g.set_content('<body></body>'); g.add_script_tag(content=js)
        for id in g.evaluate('IDS'):
            if Q and id not in Q: continue
            r = g.evaluate('id=>CHARGER(id)', id); print('échelle', [round(x, 2) for x in g.evaluate('window.ECART||[]')]) if r else None; garder(id, g.evaluate(PASSES, ['x', L * SUR, 0]), J, r)
        g.close()
        for ac, mi in MI.items():
            if Q and ac not in Q: continue
            c = b.new_context(viewport={'width': 640, 'height': 420}); c.add_init_script("window.__PT_DEMO__=true"); g = c.new_page(); g.set_default_timeout(180000); g.goto(f'{U}/#/simulateur/go:{ac}:{mi}:guide'); f = None
            for _ in range(300):
                g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
                try:
                    if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&MODEL.children.length>0"): break
                except Exception: pass
            g.wait_for_timeout(9000); f.evaluate("()=>{ paused=true; window.THREE=THREE; window.SUJET=MODEL; }"); garder(ac, f.evaluate(PASSES, ['z', L * SUR, 90]), J); c.close()
        b.close()
    (OUT / 'plans.json').write_text(json.dumps(J, ensure_ascii=False, separators=(',', ':')) + '\n')
main()
