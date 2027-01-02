"""Montée à bord et descente, tous appareils : pieds sur les marches, poignée de la valise dans la main, bruits de pas = poses de pied.
Mesures prises à chaque image, après la pose finale du corps (24/12/2026, demandes de 18:57, 19:17 et 19:18).
Servir frontend/dist sur 8766, puis : python3 tests/e2e_acces_bord.py [appareils]"""
import json, os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
AV = {'lj60': 'full-lj60-ele', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj', 'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af'}
SOL = ['lj60', 's76', 'h125', 'r44', 'c172', 'rafale']; KS = sys.argv[1:] or list(AV)
JS = r"""(()=>{ const P=performance.now.bind(performance); let V=null; performance.now=()=>V==null?P():V; const _r=renderer.render.bind(renderer); renderer.render=function(){};
 window.__run=(ms,pas)=>new Promise(ok=>{ if(V==null)V=P(); const end=V+ms; const f=()=>{ V+=pas||33; V>=end?ok(V):requestAnimationFrame(f); }; requestAnimationFrame(f); });
 const M=window.__M={marche:0,n:0,nm:0,sac:0,sacN:0,roue:0,sans:0,pas:[],gl:[],saut:0,vmax:0,ph:{},vus:0}, PS=__PS_PAS__, fr=PS.frame, v=()=>new THREE.Vector3(); PS.log=[]; const mem=new Map(); let last=0;
 PS.frame=function(h,now){ const nb=PS.log.length; fr(h,now); const g=h.obj.parent; if(!g||!g.visible) return; const B=h.__b||(h.__b=(()=>{const o={};h.obj.traverse(x=>{if(x.isBone)o[x.name]=x});return o})()); if(!B.foot_l) return; M.n++;
  if(h.acc){ M.ph[h.acc.assise!=null?'assise':'marches']=1; if(h.acc.assise==null&&h.acc.k>=1){ M.nm++; if(h.acc.ecart>M.marche){ M.marche=h.acc.ecart; M.uM=h.acc.u; } } }
  const bag=g.children.find(c=>c.userData.bag&&c.visible); if(bag&&!h.lift){ const e=__PS_ACCES__.ecartPoignee(h); if(!e) M.sans++; else { M.sacN++; M.sac=Math.max(M.sac,e.main); if(!e.porte) M.roue=Math.max(M.roue,Math.abs(e.roue)); } }
  const y={}; for(const s of ['l','r']) y[s]=h.obj.worldToLocal(B['foot_'+s].getWorldPosition(v())); const m=mem.get(h)||{lo:{l:9,r:9},hi:{l:-9,r:-9}}; const mar=/Walk/.test(h.clip||'')&&!h.acc&&h.pv&&h.pv.v>0.25;
  for(let i=nb;i<PS.log.length;i++){ const q=PS.log[i]; M.pas.push({s:q.s,y:y[q.s].y,z:y[q.s].z,z2:y[q.s==='l'?'r':'l'].z,acc:!!h.acc,v:h.pv?h.pv.v:0,id:h.obj.uuid,t:now,surf:q.surf}); }
  if(mar) M.vmax=Math.max(M.vmax,h.pv.v); if(mar&&m.f&&now>m.t){ const w={}; for(const s of ['l','r']) w[s]=g.parent.worldToLocal(B['foot_'+s].getWorldPosition(v())); const s=y.l.y<y.r.y?'l':'r', dt=(now-m.t)/1000; if(m.bas===s) M.gl.push(Math.hypot(w[s].x-m.f[s].x,w[s].z-m.f[s].z)/dt/h.pv.v); m.f=w; m.bas=s; } else if(mar){ m.f={}; for(const s of ['l','r']) m.f[s]=g.parent.worldToLocal(B['foot_'+s].getWorldPosition(v())); m.bas=null; } else m.f=null;
  if(m.p&&h.acc){ M.saut=Math.max(M.saut,g.position.distanceTo(m.p)); } m.p=h.acc?g.position.clone():null; m.t=now; mem.set(h,m); }; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for k in KS:
        c = b.new_context(viewport={'width': 320, 'height': 200}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(URL + f'#/simulateur/go:{k}:{AV[k]}:guide'); g.wait_for_timeout(9000); E = [x for x in g.frames if x != g.main_frame][0].evaluate
        E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); const m=document.getElementById('menu'); if(m) m.hidden=true; __PS_HUMAN__.load(); })()")
        for _ in range(60):
            if E("__PS_HUMAN__.ready()"): break
            g.wait_for_timeout(500)
        E(JS); sol = k in SOL
        for sens in ('équipage monte', 'passagers montent', 'passagers descendent'):
            E("(()=>{ const M=__M; Object.assign(M,{marche:0,n:0,nm:0,sac:0,sacN:0,roue:0,sans:0,pas:[],gl:[],saut:0,vmax:0,ph:{}}); __PS_PAS__.log.length=0; setView('emb'); })()")
            E("""s=>{ const C=[{n:'Cdt Marc Durand',s:'Commandant de bord',bag:true},{n:'Opl Claire Martin',s:'Copilote',f:1,bag:true}], L=[{n:'M. Paul Petit',s:'2A',bag:true},{n:'Mme Emma Roux',s:'2B',bag:true},{n:'M. Louis Blanc',s:'3A'}];
              if(s==='passagers descendent'){ /* situation d'arrivée : au départ, coherence.ts fait rentrer ceux qui descendraient */ ATC.flown=true; GD.on=false; if(window.__PS_SORTIE__) __PS_SORTIE__.vu=0; } if(s==='passagers descendent') __PS_BRIDGE__.deplane(ACK==='rafale'?C.slice(0,1):L,3); else __PS_BRIDGE__.replay(s==='équipage monte'?'crew':'pax',s==='équipage monte'?C:L,4,9); }""", sens)
            E("__run(42000)"); M = E("__M"); t = f'{k}, {sens} : '
            if not M['n']: ok(False, t + 'personnages présents'); continue
            if sol: ok(M['nm'] > 20 and M['marche'] <= 0.03, t + f'pieds posés sur les marches (écart max {M["marche"]*100:.1f} cm, {M["nm"]} mesures)', M.get('uM')); ok(M['saut'] < 0.12, t + f'pas de saut du corps ({M["saut"]:.2f} m par image)')
            if M['sacN'] or M['sans']: ok(M['sans'] == 0 and M['sac'] <= 0.01 and M['roue'] <= 0.03, t + f'poignée dans la main ({M["sacN"]} mesures, écart max {M["sac"]*100:.1f} cm, roues à {M["roue"]*100:.1f} cm du sol)', M['sans'])
            elif k not in ('h125', 'r44', 'c172', 'rafale'): ok(False, t + 'valises présentes')
            W = [q for q in M['pas'] if not q['acc']]; bad = [q for q in W if q['z'] < q['z2'] - 0.05 and q['v'] > 0.4 or q['y'] > 0.2]
            ok(len(W) >= 4 and len(bad) <= max(1, 0.03 * len(W)), t + f'chaque bruit de pas = un pied qui se pose devant ({len(W)} pas, {len(bad)} hors tolérance)', bad[:3])
            by = {}
            for q in W: by.setdefault(q['id'], []).append(q['s'])
            alt = [sum(a == b_ for a, b_ in zip(v, v[1:])) for v in by.values()]; ok(sum(alt) <= max(1, 0.04 * len(W)), t + 'gauche et droite alternent', alt)
            if W: ok(M['vmax'] <= 2.2, t + f'allure de marche, sans bond ({M["vmax"]:.1f} m/s au plus)')
            if M['gl']: G = sorted(M['gl']); ok(G[len(G) // 2] < 0.35, t + f'le pied posé ne glisse pas (médiane {G[len(G)//2]*100:.0f} % de la vitesse)')
            E("__PS_BRIDGE__.clear&&__PS_BRIDGE__.clear()")
        e = E("[__PS_ACCES__.err,__PS_PAS__.err,__PS_BRIDGE__.B.err||'',__PS_CORPS__.err||'']"); ok(not any(e) and not er, f'{k} : aucune erreur', (e, er[:2])); c.close()
    b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
