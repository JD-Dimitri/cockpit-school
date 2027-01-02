"""PHY — aucune précipitation dans un volume fermé. Pour chaque appareil, cockpit puis cabine : la scène limitée à 6 m est rendue
sur fond noir puis blanc ; un pixel identique est une pièce opaque du poste, et il doit rester identique avec et sans précipitations.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_precipitations.py [a320 ...]   (PREF=avant pour nommer les captures)"""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE_P = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); OUT = pathlib.Path(__file__).parent / 'out'; PREF = os.environ.get('PREF', 'apres'); N = [0, 0]; URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
MIS = {'c172': 'c172-local', 'h125': 'sp-evasan', 's76': 'heli-ny', 'r44': 'full-rw', 'b777': 'full-777-af', 'a350': 'full-350', 'rafale': 'rafale-lfrj-lfrj'}
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
MES = r"""()=>{ placeCamera(); const gl=renderer.getContext(), W=gl.drawingBufferWidth, H=gl.drawingBufferHeight, P=[]; scene.traverse(o=>{ if(((o.isLineSegments||o.isPoints)&&o.renderOrder===5)||(o.isMesh&&o.renderOrder===30&&o.geometry.parameters&&o.geometry.parameters.width===1.9)) P.push(o); });
 const shot=()=>{ renderer.autoClear=false; renderer.clear(); renderer.render(skyScene,camera); renderer.clearDepth(); renderer.render(scene,camera); const b=new Uint8Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b); return b; };
 const vis=P.map(o=>o.visible), a=shot(); P.forEach(o=>o.visible=false); const b=shot(); P.forEach((o,i)=>o.visible=vis[i]);
 const far=camera.far, cc=new THREE.Color(); renderer.getClearColor(cc); const al=renderer.getClearAlpha(); P.forEach(o=>o.visible=false); camera.far=6; camera.updateProjectionMatrix();
 const fond=h=>{ renderer.setClearColor(h,1); renderer.clear(); renderer.render(scene,camera); const z=new Uint8Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,z); return z; }; const f0=fond(0x000000), f1=fond(0xffffff); camera.far=far; camera.updateProjectionMatrix(); renderer.setClearColor(cc,al); P.forEach((o,i)=>o.visible=vis[i]);
 let op=0,bad=0,vue=0,tot=0; for(let y=3;y<H-3;y+=4) for(let x=3;x<W-3;x+=4){ const c=(y*W+x)*4, df=(q,r,k)=>Math.abs(q[k]-r[k])+Math.abs(q[k+1]-r[k+1])+Math.abs(q[k+2]-r[k+2]); let same=true; for(const k of [c,c+4,c-4,c+4*W,c-4*W]) if(df(f0,f1,k)>6) same=false; const d=df(a,b,c); tot++; if(same){ op++; if(d>14) bad++; } else if(df(f0,f1,c)>300&&d>14) vue++; }
 return {op,bad,vue,tot,wip:SYS.wiper===undefined&&SYS.wiperL===undefined?null:1}; }"""
def photo(f, nom):
    import base64
    d = f.evaluate("()=>{ placeCamera(); renderer.autoClear=false; renderer.clear(); renderer.render(skyScene,camera); renderer.clearDepth(); renderer.render(scene,camera); return renderer.domElement.toDataURL('image/jpeg',.85); }"); (OUT / nom.replace('.png', '.jpg')).write_bytes(base64.b64decode(d.split(',')[1]))
def mesure(f):
    r = {'op': 0, 'bad': 0, 'vue': 0}
    for _ in range(4):
        m = f.evaluate(MES); r = {k: r[k] + m[k] for k in ('op', 'bad', 'vue')}; f.page.wait_for_timeout(250)
    return r
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ac in (sys.argv[1:] or ['a320', 'a350', 'b777', 'lj60', 'c172', 'rafale', 'h125', 's76', 'r44']):
        c = b.new_context(viewport={'width': 1000, 'height': 600}); c.route('**/three.min.js', lambda r: r.fulfill(path=THREE_P, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
        pg.goto(f'{URL}#/simulateur/go:{ac}:{MIS.get(ac, "full-fw")}:guide'); pg.wait_for_timeout(13000); f = [x for x in pg.frames if x != pg.main_frame][0]; reel = f.evaluate('ACK')
        if reel != ac: ok(False, f'{ac} : appareil chargé', reel); c.close(); continue
        f.evaluate("document.getElementById('menu').hidden=true; paused=true; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+1500*FT; S.V=60; simMs=Date.UTC(2026,5,21,11); setView('ck')")
        for nom, wx in (('pluie', '{rain:1,ts:false}'), ('neige', '{rain:0,snow:1,temp:-3}'), ('grêle', '{rain:.4,hail:1,ts:true}')):
            f.evaluate("SND.wxHere=wxHere=function(){ return %s; }" % wx); pg.wait_for_timeout(2200); m = mesure(f); ok(m['op'] > 300 and m['bad'] == 0, f'{ac} cockpit, {nom} : {m["op"]} points opaques, aucun traversé ; {m["vue"]} points de vitre mouillés', m)
            if nom != 'neige': ok(m['vue'] > 15, f'{ac} cockpit, {nom} : les précipitations restent visibles à travers la vitre', m)
            if nom == 'pluie': photo(f, f'precip_{PREF}_{ac}_ck.png')
        f.evaluate("SND.wxHere=wxHere=function(){ return {rain:1,ts:false}; }; setView('cab')"); pg.wait_for_timeout(3000)
        if f.evaluate("view") == 'cab':
            m = mesure(f); d = f.evaluate("""()=>{ const a=__PS_WXV__.rain.geometry.attributes.position.array; let n=0,v=0; for(let i=0;i<a.length;i+=6){ if(a[i+1]<-1e4) continue; v++; if(__PS_WXV__.dansCoque([a[i],a[i+1],a[i+2],a[i+3],a[i+4],a[i+5]])) n++; } return [n,v]; }""")
            # quelques points peuvent changer devant une pièce extérieure proche (aile, mât) : la goutte est alors dehors, ce que prouve le compte des particules
            ok(d[0] == 0 and m['bad'] <= m['op'] * 1e-4, f'{ac} cabine, pluie : aucune des {d[1]} gouttes dans la coque ; {m["bad"]} point(s) changé(s) sur {m["op"]}', (m, d)); photo(f, f'precip_{PREF}_{ac}_cab.png')
        ok(not errs, f'{ac} : aucune erreur JavaScript', errs[:2]); c.close()
    b.close()
print(f'{N[1]}/{sum(N)} vérifications'); sys.exit(1 if N[0] else 0)
