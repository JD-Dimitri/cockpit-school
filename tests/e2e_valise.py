"""STAB-002 : prendre, soulever et ranger la valise. Le geste complet (u = 0 → 1) est balayé pas à pas sur chaque avion à coffres :
une main au moins tient la valise de la saisie à la poussée, les deux pendant le levage, jamais plus de 5 cm d'écart ; la valise n'est lâchée
que posée sur le rebord du coffre ; elle ne passe pas sous le plancher ; puis le passager rejoint sa rangée et s'assoit.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_valise.py [appareils]"""
import base64, os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = pathlib.Path(__file__).parent / 'out'; OUT.mkdir(exist_ok=True); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
KS = sys.argv[1:] or ['a320', 'a350', 'b777']
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 320, 'height': 200})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); pg = c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a350:full-350:guide'); pg.wait_for_timeout(12000); E = [f for f in pg.frames if f != pg.main_frame][0].evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); document.getElementById('menu').hidden=true; __PS_HUMAN__.load(); })()")
    for k in KS:
        E("(k=>{S.onGround=true;S.V=0;paused=true;ACK=k;A=AC[k];CABIN.build(k);setView('cab');})", k)
        for _ in range(30):
            if E("__PS_HUMAN__.ready()&&Object.keys(__PS_CAB2__.art||{}).length>0&&__PS_CAB2__.seats.k===ACK"): break
            pg.wait_for_timeout(700)
        E("""(()=>{ const L=__PS_CAB2__.list.filter((p,i)=>i%9===0).slice(0,6).map(p=>({n:p.n,s:p.id,bag:true})); __PS_BRIDGE__.board('pax',L,1.5,2); window.__M=null; window.__IMG={}; window.__V=null; const r3=x=>Math.round(x*100)/100;
          /* balayage complet du geste dans une seule image : u = 0 → 1 */
          window.__IV=setInterval(()=>{ const W=__PS_BOARDING__.W.find(W=>W.load&&W.bag&&W.h&&W.h.rig&&W.u>0); if(!W||window.__M) return; window.__M=[]; const u0=W.u,t0=W.t; W.t=20;
            const g=n=>W.h.rig.B[n].getWorldPosition(new THREE.Vector3()), fl=__PS_CAB2__.seats.floor;
            for(let u=0;u<=1.0001;u+=0.05){ W.u=Math.min(1,u); W.pas=__PS_BOARDING__.ez(0.48,0.62,W.u)*__PS_BOARDING__.pasDe(W,W.bin); W.g.position.x=W.x+W.pas; W.g.updateMatrixWorld(true); W.h.mixer.update(0); __PS_CORPS__.solve(W.h); const o={u:r3(W.u),n:W.load.tenue,e:r3(W.load.ecart),gl:r3(W.load.glisse||0),y:r3(W.bag.position.y-fl),dx:r3(W.bag.position.x-W.x),sh:r3(Math.min(g('upperarm_l').y,g('upperarm_r').y)-Math.min(g('foot_l').y,g('foot_r').y)),ap:r3(W.load.appui||0),yb:r3(W.bin.yb-fl),x0:r3(W.bin.x-W.x),dz:r3(W.bag.position.z-W.z),viol:W.h.rig.viol.length};
              window.__M.push(o); if([0.25,0.45,0.65,0.85].some(x=>Math.abs(x-u)<0.01)){ const G=__PS_CAB2__.seats.g, s=Math.sign(W.bin.x-W.x), cam=G.localToWorld(new THREE.Vector3(W.x-s*0.35,fl+1.45,W.z+(ACK==='a320'?2.1:-2.1))); placeCamera(0.016); G.updateMatrixWorld(true); camera.position.copy(cam); camera.up.set(0,1,0); camera.lookAt(G.localToWorld(new THREE.Vector3(W.x+s*0.35,fl+1.15,W.z))); camera.updateMatrixWorld(true); renderer.setSize(640,480,false); camera.aspect=4/3; camera.updateProjectionMatrix(); renderer.clear(); renderer.render(scene,camera); (window.__IMG=window.__IMG||{})[r3(u)]=renderer.domElement.toDataURL('image/jpeg',0.85); } } W.u=u0; W.t=t0; window.__V=W; renderer.setSize(320,200,false); },100); })()""")
        for _ in range(60):
            pg.wait_for_timeout(1500)
            if E("!!window.__M&&window.__M.length>20"): break
        M = E("window.__M") or []; E("clearInterval(window.__IV)")
        for u, img in (E("window.__IMG") or {}).items(): (OUT / f'valise_{k}_{u}.jpg').write_bytes(base64.b64decode(img.split(',')[1]))
        if not M: ok(False, f'{k} : geste observé'); continue
        t = [m for m in M if 0.02 <= m['u'] <= 0.901]; d2 = [m for m in M if 0.48 <= m['u'] <= 0.901]; fin = M[-1]
        ok(all(m['n'] >= 1 for m in t), f'{k} : toujours une main au moins sur la valise, de la saisie à la poussée', [m for m in t if m['n'] < 1])
        ok(all(m['n'] == 2 for m in d2), f'{k} : deux mains pendant le levage et la poussée', [m for m in d2 if m['n'] != 2])
        ok(max(m['e'] for m in t) <= 0.05, f'{k} : écart main-valise ≤ 5 cm sur tout le geste (max {max(m["e"] for m in t):.2f} m)', [m for m in t if m['e'] > 0.05])
        ok(min(m['y'] for m in M) >= -0.01, f'{k} : jamais sous le plancher'); ok(fin['ap'] >= -0.05 and fin['gl'] <= 0.45, f'{k} : lâchée quand elle repose sur le rebord du coffre (moitié engagée à {fin["ap"]:.2f} m près, glissade {fin["gl"]:.2f} m)', fin)
        ok(max(abs(M[i + 1]['y'] - M[i]['y']) for i in range(len(M) - 1)) < 0.45, f'{k} : montée continue, sans saut'); ok(sum(m['viol'] for m in M) <= 3, f'{k} : pas de bras à travers le corps', [m for m in M if m['viol']])
        for _ in range(60):
            if E("['assis','assoit'].includes(__V.ph)"): break
            pg.wait_for_timeout(1500)
        r = E("({ph:__V.ph,bag:!!__V.bag,n:__V.bin.contents.includes(__V),busy:__V.bin.busy===__V,dz:Math.abs(__V.z-__V.seat.z),cible:!!(__V.h&&__V.h.lift)})"); ok(r['ph'] in ('assis', 'assoit') and not r['bag'] and r['n'] and not r['busy'] and not r['cible'], f'{k} : valise au coffre, mains libres, passager assis à sa rangée', r)
        e = E("[__PS_BOARDING__.err,__PS_CORPS__.err]"); ok(not any(e) and not er, f'{k} : aucune erreur', (e, er[:2]))
    b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
