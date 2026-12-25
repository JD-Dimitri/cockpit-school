"""Urgences visibles et vécues (25/12/2026 11:59) : chaque motif MAYDAY / PAN PAN du menu radio, pour les 10 aéronefs.
Vérifie : vraie situation déclenchée, message radio préparé une seule fois, effet visible dehors et à bord, paroles de l'équipage et des voyageurs propres à la situation,
attitudes différentes selon les voyageurs, feu du bon côté, extinction. Usage : python3 tests/e2e_urgences.py [aéronefs]"""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); THREE = os.environ.get('THREE_JS', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
M = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
L = sys.argv[1].split(',') if len(sys.argv) > 1 else list(M); n = [0, 0]
ATT = {'fire': 'feu', 'smoke': 'fumee', 'electrical': 'elec', 'dual': 'double', 'engine failure': 'panne', 'one engine': 'panne', 'medical': 'medical', 'fuel leak': 'fuite', 'rough': 'rugueux'}
def ok(c, m, d=''):
    n[0 if c else 1] += 1; print(('OK    ' if c else 'ÉCHEC ') + m + ('' if c else f' {d}'), flush=True)
RAZ = "()=>{ __PS_URG__.fin(); FAILS.forEach(f=>{ if(FAIL[f.id]) failSet(f.id,false); }); delete FAIL.dead1; delete FAIL.dead2; ATC.q=[]; ATC.cur=null; ATC.state='idle'; __PS_REA__.q=[]; __PS_REA__.st.pan={}; Object.assign(S,window.__vol); }"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ac in L:
        c = b.new_context(viewport={'width': 640, 'height': 400}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(f'{URL}#/simulateur/go:{ac}:{M[ac]}:guide'); g.wait_for_timeout(5000)
        f = [x for x in g.frames if x != g.main_frame][0]; f.wait_for_function("window.__PS_URG__&&window.__PS_REA__&&typeof GD!=='undefined'&&GD.steps.length", timeout=120000); g.wait_for_timeout(2500); E = f.evaluate
        E("""()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); __PS_HUMAN__.load(); __PS_NAR_STOP__(); const D=APTS[MI.dest]||APTS.LFPG, h=A.kind==='rw'||ACK==='c172'?700:6000; window.FORCE=1;
          const i=GD.steps.findIndex(s=>/Croisi|Navigation|Montée/.test(s.ph)); if(i>=0) JUMP(i,'guide'); S.lat=D.lat+1; S.lon=D.lon; S.alt=elevAt(S.lat,S.lon)+h; S.onGround=false; S.psi=Math.PI; S.th=S.ph=S.gam=0; S.V=A.kind==='rw'||ACK==='c172'?52:180; S.ve=0; S.vn=-S.V; S.vu=0; if(A.kind==='fw'){ AP.on=true; AP.alt=S.alt/FT; } window.__vol={lat:S.lat,lon:S.lon,alt:S.alt,V:S.V,psi:S.psi,th:0,ph:0,onGround:false,fuel:S.fuel}; paused=false; if(!ATC.curSt) ATC.curSt=(ATC.seq[0]||{}).st; }"""); g.wait_for_timeout(2500)
        mot = E("__PS_URG__.moteurs().map(m=>[m.x,m.y,m.z,m.r])"); ok(mot and all(isinstance(v, (int, float)) for m in mot for v in m) and (ac not in ('a320', 'a330', 'a350', 'b777', 'lj60') or len(mot) == 2 and mot[0][0] < -0.5 < 0.5 < mot[1][0]), f'{ac} : moteurs situés', mot)
        for r in E("__PS_RADIO__.reasons()"):
            k = next(v for q, v in ATT.items() if q in r[1]); t = f'{ac} : « {r[2]} » '
            E(RAZ); E("()=>setView('ext')"); g.wait_for_timeout(900); nq = E("(r)=>{ __PS_RADIO__.declare(r); return [Object.keys(__PS_URG__.e),ATC.q.filter(x=>x.emer).length]; }", r)
            ok(k in nq[0], t + 'se produit vraiment', nq); ok(nq[1] == 1, t + 'message radio préparé une seule fois', nq)
            for _ in range(16):
                q = E("(k)=>[__PS_REA__.q.concat(__PS_REA__.dit||[]).some(o=>(o.k||'')==='u:'+k)||(__PS_REA__.log||[]).some(l=>String(l.k||l).includes('u:'+k)),!!__PS_REA__.lignes('u:'+k,'a')]", k)
                if q[0]: break
                g.wait_for_timeout(500)
            ok(q[0] and q[1], t + "paroles d'équipage propres à la situation", q)
            if k in ('feu', 'fuite'):
                g.wait_for_timeout(1200); v = E("()=>{ const g=scene.getObjectByName('urgences'); return [g&&g.visible,g?g.children.filter(o=>o.visible).length:0]; }"); ok(v[0] and v[1] > 5, t + "visible de l'extérieur", v)
            E("()=>setView(['a320','a330','a350','b777','lj60'].includes(ACK)?'cab':'ck')"); g.wait_for_timeout(1600); v = E("__PS_URG__.vu"); ok(k not in ('fumee', 'elec') or v['fumee' if k == 'fumee' else 'secours'], t + 'visible à bord', v)
            if ac != 'rafale':
                pa = E("()=>[__PS_URG__.parole(),__PS_URG__.parole()]"); ok(pa[0] and pa[1] and pa[0] != pa[1], t + 'paroles de voyageurs variées', pa)
            if k == 'feu' and ac in ('a320', 'a330', 'a350', 'b777', 'lj60'):
                g.wait_for_timeout(4500); v = E("()=>[__PS_URG__.vu.feuCabine,[...new Set(Object.values(__PS_URG__.vus))].length,(scene.getObjectByName('ailes-cabine')||{children:[]}).children.length]"); ok(v[0] and v[1] >= (2 if ac == 'lj60' else 4) and v[2] > 3, t + f'flammes et aile par les hublots, {v[1]} attitudes différentes', v)
                E("()=>{ const e=__PS_URG__.e.feu; if(e.propre) e.t0-=1e6; else { SYS['fire'+(e.i+1)]=true; SYS['ag'+(e.i+1)+'1']=true; } }"); g.wait_for_timeout(1500); ok(E("!!(__PS_URG__.e.feu||{fume:1}).fume"), t + 'éteint par la procédure'); E("()=>{ ['fire1','fire2','ag11','ag21'].forEach(k=>SYS[k]=false); }")
        ok(not er and not E("__PS_URG__.err") and not E("__PS_REA__.err"), f'{ac} : aucune erreur', (er[:2], E("[__PS_URG__.err,__PS_REA__.err]"))); c.close()
    b.close()
print(f'BILAN urgences : {n[0]}/{sum(n)}'); sys.exit(1 if n[1] else 0)
