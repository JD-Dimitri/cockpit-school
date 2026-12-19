"""Tout le monde est habillé : le programme de rendu réellement compilé de chaque corps (proche ou figé) contient les vêtements (19/12/2026).
Servir frontend/dist sur 8766, puis : python3 tests/e2e_habillage.py [appareils]"""
import base64, os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = pathlib.Path(__file__).parent / 'out'; OUT.mkdir(exist_ok=True); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
KS = sys.argv[1:] or ['a320', 'a350', 'b777', 'lj60', 's76', 'h125', 'r44', 'c172']
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 320, 'height': 200})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); pg = c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a350:full-350:guide'); pg.wait_for_timeout(12000); E = [f for f in pg.frames if f != pg.main_frame][0].evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); document.getElementById('menu').hidden=true; __PS_HUMAN__.load(); })()")
    for k in KS:
        E("(k=>{S.onGround=false;S.alt=elevAt(S.lat,S.lon)+35000*FT;S.V=200;paused=true;ACK=k;A=AC[k];CABIN.build(k);setView('cab');})", k)
        for _ in range(40):
            if E("__PS_HUMAN__.ready()&&Object.keys(__PS_CAB2__.art||{}).length>0&&__PS_CAB2__.seats.k===ACK"): break
            pg.wait_for_timeout(700)
        pg.wait_for_timeout(5000)
        r = E("""(()=>{ const G=__PS_CAB2__.seats.g, o={corps:0,nus:[],figes:0,fnus:0,compiles:0}; renderer.render(scene,camera);
          G.traverse(m=>{ if(!m.isMesh) return; const fige=m.name==='personnes-figees', corps=fige?/Superhero/i.test(m.material.name||''):!!m.userData.body; if(!corps) return; let v=true; for(let q=m;q;q=q.parent) if(!q.visible) v=false; if(!v) return;
            if(fige) o.figes+=m.count; else o.corps++; const P=renderer.properties.get(m.material).currentProgram||renderer.properties.get(m.material).program; let src=''; try{ src=renderer.getContext().getShaderSource(P.fragmentShader)||''; }catch(e){}
            if(src) o.compiles++; const hab=!!m.geometry.attributes.aCut&&(!src||/uCols/.test(src)); if(!hab){ if(fige) o.fnus+=m.count; else o.nus.push(m.material.name); } }); return o; })()""")
        ok(r['corps'] + r['figes'] > 0 and r['compiles'] > 0 and not r['nus'] and not r['fnus'], f"{k} : {r['corps']} personnes proches et {r['figes']} éloignées, toutes habillées", r)
        if k in ('a320', 'b777'):
            img = E("""(()=>{ const G=__PS_CAB2__.seats.g, fl=__PS_CAB2__.seats.floor, L=__PS_CAB2__.list, z=L[Math.floor(L.length*0.6)].s.z; placeCamera(0.016); G.updateMatrixWorld(true); camera.position.copy(G.localToWorld(new THREE.Vector3(__PS_CAB2__.seats.aisles[0],fl+1.65,z))); camera.up.set(0,1,0); camera.lookAt(G.localToWorld(new THREE.Vector3(__PS_CAB2__.seats.aisles[0]+0.7,fl+0.8,z+2.2))); camera.updateMatrixWorld(true); renderer.setSize(960,600,false); camera.aspect=1.6; camera.updateProjectionMatrix(); renderer.clear(); renderer.render(scene,camera); const u=renderer.domElement.toDataURL('image/jpeg',0.85); renderer.setSize(320,200,false); return u; })()"""); (OUT / f'habillage_{k}.jpg').write_bytes(base64.b64decode(img.split(',')[1]))
    ok(not er, 'aucune erreur', er[:2]); b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
