"""Pieds sur le sol, en tout lieu (auteur, 25/12/2026 11:51). Pour chaque personne debout, un rayon descend du genou : la première surface pleine et à peu près horizontale (moins de 45°) est le sol réel ; une paroi (fuselage au seuil de la porte) n'est pas un sol ;
la semelle la plus basse doit y être (−0,8 à +2,5 cm). Servir frontend/dist sur 8766, puis : python3 tests/e2e_sol.py"""
import os, re, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else str(d)[:700], flush=True)
MES = r"""()=>{ const CT=__PS_CONTACT__, out=[], RC=new THREE.Raycaster(), V=()=>new THREE.Vector3(); RC.camera=camera; scene.updateMatrixWorld(true);
  const vis=o=>{ for(let p=o;p;p=p.parent) if(p.visible===false) return false; return true; }, humain=o=>{ for(let p=o;p;p=p.parent) if(p.userData&&(p.userData.psHuman||p.userData.bag||p.userData.pers)) return true; return false; };
  const M=[]; scene.traverse(o=>{ if((o.isMesh||o.isInstancedMesh)&&!o.isSkinnedMesh&&o.geometry&&o.material&&vis(o)&&!humain(o)&&!(o.material.transparent&&o.material.opacity<.4)) M.push(o); });
  __PS_HUMAN__.H.mix.forEach(h=>{ if(!h.obj.parent||!vis(h.obj)||h.acc||h.obj.userData.seatFloor!=null||h.obj.userData.psSeatAnchor||/Sitting/.test(h.clip||'')) return; const d=CT.bas(h,true); if(!d) return; const up=V().set(0,1,0).transformDirection(h.obj.parent.matrixWorld), s=d.l<d.r?'l':'r', sole=h.smB['ball_'+s].getWorldPosition(V()), an=h.smB['foot_'+s].getWorldPosition(V()), low=Math.min(d.l,d.r);
    const o0=h.obj.localToWorld(V().set(0,0,0)), base=o0.dot(up)+low*1, k=an.clone().addScaledVector(up,.45); RC.set(k,up.clone().negate()); RC.far=1.6; const S=M.map(m=>m.material.side); M.forEach(m=>{ if(!Array.isArray(m.material)) m.material.side=2; }); let hit=null; try{ hit=RC.intersectObjects(M,false).filter(x=>x.distance>.12&&(!x.face||Math.abs(x.face.normal.clone().transformDirection(x.object.matrixWorld).dot(up))>.7))[0]; }catch(e){} M.forEach((m,i)=>{ if(!Array.isArray(m.material)) m.material.side=S[i]; });
    out.push([h.clip,+((hit?base-hit.point.dot(up):NaN)*100).toFixed(1),hit?(hit.object.name||hit.object.parent&&hit.object.parent.name||hit.object.geometry.type):'aucun sol']); }); return out; }"""
def ouvrir(b, route, w=700, h=420):
    c = b.new_context(viewport={'width': w, 'height': h}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route(re.compile('aviationweather|elevation-tiles|wikimedia'), lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(URL + '#/simulateur/go:' + route + ':guide'); g.wait_for_timeout(9000); E = [f for f in g.frames if f != g.main_frame][0].evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); __PS_HUMAN__.load(); __PS_NAR_STOP__(); __PS_CONV__.set(false); })()"); g.wait_for_timeout(4500); return c, g, E, er
def mesure(g, E, nom, n=8, pas=900, mini=1):
    L = []
    for _ in range(n): g.wait_for_timeout(pas); L += E(MES)
    v = [x for x in L if x[1] == x[1] and x[1] is not None]; mauv = [x for x in v if not -0.8 <= x[1] <= 2.5]
    ok(len(v) >= mini and len(mauv) <= len(v) * 0.02, f'{nom} : {len(v)} mesures, semelle de {min([x[1] for x in v] or [0])} à {max([x[1] for x in v] or [0])} cm du sol', (len(mauv), mauv[:6], [x for x in L if x not in v][:3]))
EMB = "(k)=>{ try{localStorage.removeItem(__PS_EMB__.key())}catch(e){} __PS_EMB__.E.done={crew:k==='pax',pax:false}; window.FORCE=1; GD.i=GD.steps.findIndex(s=>s.emb===k); renderGuide(); __PS_EMB__.start(k); setView('emb'); }"
SEUL = sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for r in ('b777:full-777-af', 'a320:full-fw', 'a350:full-350', 'a330:full-330', 'lj60:full-lj60-nce', 'c172:full-c172', 's76:full-rw', 'h125:full-rw', 'r44:full-rw', 'rafale:rafale-lfrj-lfrj'):
        if SEUL and r.split(':')[0] not in SEUL: continue
        c, g, E, er = ouvrir(b, r); ac = r.split(':')[0]
        if E("GD.steps.some(s=>s.emb==='pax')"):
            E(EMB, 'pax'); g.wait_for_timeout(2500); mesure(g, E, ac + ' · accès (passerelle ou tarmac)', 9, mini=0 if ac == 'c172' else 1)   # C172 : tout l'accès se fait sur les marches (e2e_acces_bord)
            if ac in ('b777', 'a320', 'a350', 'a330'): E("setInterval(()=>{ if(view!=='cab') setView('cab'); },200)"); g.wait_for_timeout(9000); mesure(g, E, ac + ' · cabine, embarquement', 9)
        w = E("GD.steps.findIndex(s=>s.walk)")
        if w >= 0:
            c.close(); c, g, E, er = ouvrir(b, r); E("k=>{ window.FORCE=1; GD.i=k-1; goStep(k); setView('walk'); }", w); g.wait_for_timeout(2500); E("()=>{ const z=GD.walk.z; let t=0; setInterval(()=>{ t+=.05; GD.walk.z=z+Math.sin(t*.5)*3; },50); }"); mesure(g, E, ac + ' · tour de l\'appareil à pied', 5)
        e = E("[__PS_CONTACT__.err,__PS_CORPS__.err]"); ok(not any(e) and not er, ac + ' · aucune erreur', (e, er[:2])); c.close()
    b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
