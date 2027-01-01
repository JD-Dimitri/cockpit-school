"""Passagers du 777 en croisière, vus de face dans la vraie cabine (lumière du jeu). Usage : python3 tools/visual_qa/passagers.py DOSSIER"""
import base64, os, pathlib, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); D = pathlib.Path(sys.argv[1]); D.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 900, 'height': 560}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('sim-leg','off')}catch(e){}")
    g = c.new_page(); g.set_default_timeout(280000); g.goto(URL.rstrip('/') + '/#/simulateur/go:b777:full-777-af:free'); f = None
    for _ in range(300):
        g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&GD.steps.length>3&&!!window.__PS_VISAGE__"): break
        except Exception: pass
    f.evaluate("()=>{JUMP(GD.steps.findIndex(s=>/Croisière/.test(s.ph+s.t)),'guide');const d=new Date(simMs);simMs=Date.UTC(d.getUTCFullYear(),5,21,Math.round((13-S.lon/15+24)%24),0);setView('cab')}")
    for _ in range(80):
        g.wait_for_timeout(1500)
        if f.evaluate("()=>Object.keys(__PS_CAB2__.art||{}).length>8"): break
    g.wait_for_timeout(2500)
    L = f.evaluate("""()=>{const C=__PS_CAB2__,o=[],T=THREE;for(const id in C.art){const h=C.art[id],p=C.list.find(q=>q.id===id);if(!p||p.s.quoi==='dort')continue;let b=null;h.obj.traverse(q=>{if(q.isBone&&q.name==='Head')b=q});const P=b.getWorldPosition(new T.Vector3()),F=new T.Vector3(0,0,1).transformDirection(h.obj.matrixWorld);P.y+=.07;const k=new T.PerspectiveCamera(26,1.2,.05,400);k.position.copy(P).addScaledVector(F,.82);k.position.y+=.05;k.lookAt(P);
      const R=renderer,s=R.getSize(new T.Vector2()),r=R.getPixelRatio();R.setPixelRatio(1);R.setSize(480,400,false);R.render(scene,k);o.push([id,p.k,R.domElement.toDataURL('image/jpeg',.9)]);R.setPixelRatio(r);R.setSize(s.x,s.y,false);if(o.length>11)break}return o}""")
    from PIL import Image; import io
    W = Image.new('RGB', (4 * 484, -(-len(L) // 4) * 404), 'white')
    for i, (_, _, u) in enumerate(L): W.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))), ((i % 4) * 484, (i // 4) * 404))
    W.save(D / 'passagers_777.png'); print(len(L), [x[1] for x in L], f.evaluate("()=>__PS_VISAGE__.err")); b.close()
