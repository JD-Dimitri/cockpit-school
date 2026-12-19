"""Aperçus des deux pilotes standard du simulateur (modèles déjà présents, CC0), rendus par le moteur : frontend/assets/avatars/pilote-{m,f}.webp.
Servir frontend/dist sur 8766, puis : python3 tools/avatars.py"""
import base64, io, pathlib, sys
R = pathlib.Path(__file__).resolve().parents[1]; sys.path.insert(0, str(R / 'tests')); import e2e_monde as M
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c, pg, f, E = M.ouvrir(b)
    for _ in range(40):
        if f.evaluate("!!window.__PS_HUMAN__&&(__PS_HUMAN__.ready()||(__PS_HUMAN__.load(),false))"): break
        pg.wait_for_timeout(500)
    for s in 'mf':
        d = f.evaluate("""s=>{ const T=THREE, r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); r.setSize(420,640); r.outputEncoding=renderer.outputEncoding; const sc=new T.Scene(); sc.add(new T.HemisphereLight(0xffffff,0x9aa4ad,1.0)); const l=new T.DirectionalLight(0xffffff,.8); l.position.set(1.5,3,3); sc.add(l);
          const h=__PS_HUMAN__.make({sex:s,crew:true,pilot:true,seed:.37,rank:4}); h.play('Idle_Loop',0); h.mixer.update(.3); sc.add(h.obj); h.obj.rotation.y=.25; h.obj.updateMatrixWorld(true); const cam=new T.PerspectiveCamera(24,420/640,.1,20); cam.position.set(0,1.05,4.9); cam.lookAt(0,.93,0); r.render(sc,cam); r.render(sc,cam); return r.domElement.toDataURL('image/png'); }""", s)
        Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).save(R / f'frontend/assets/avatars/pilote-{s}.webp', quality=86)
    b.close()
