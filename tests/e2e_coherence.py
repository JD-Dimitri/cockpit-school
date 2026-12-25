"""Cohérence de chaque parcours (auteur, 25/12/2026 10:20) : sol, étapes, dialogues, plan de vol, documents.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_coherence.py [parcours…]"""
import os, re, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else str(d)[:600], flush=True)
P = [('a320', 'full-fw'), ('a320', 'full-fw-ret'), ('b777', 'full-777-af'), ('b777', 'full-777-uu'), ('b777', 'full-777-af-ret'), ('b777', 'full-777-uu-ret'), ('a350', 'full-350'), ('a350', 'full-350-ret'), ('a330', 'full-330'), ('a330', 'full-330-ret'),
     ('lj60', 'full-lj60-ele'), ('lj60', 'full-lj60-pbi'), ('lj60', 'full-lj60-teb'), ('lj60', 'full-lj60-nce'), ('s76', 'full-rw'), ('h125', 'full-rw'), ('r44', 'full-rw'), ('s76', 'full-rw-ret'), ('c172', 'full-c172'), ('c172', 'c172-nav'), ('c172', 'sp-photo'), ('h125', 'sp-evasan'), ('h125', 'sp-feu'),
     ('b777', 'af-cdg-run'), ('b777', 'af-run-ory'), ('a350', 'a350-ory-run'), ('a330', 'ss-run-ory'), ('rafale', 'rafale-lfrj-lfrj'), ('rafale', 'rafale-lfrj-pa'), ('rafale', 'rafale-pa-lfrj'),
     ('a320', 'jfk-cdg'), ('a320', 'cdg-jfk'), ('h125', 'heli-ny'), ('r44', 'heli-cdg'), ('b777', 'uu-cdg-run'), ('b777', 'uu-run-cdg'), ('b777', 'af-run-cdg'), ('b777', 'af-ory-run'), ('a350', 'a350-run-ory'), ('a330', 'ss-ory-run'), ('c172', 'c172-local'),
     ('rafale', 'rafale-pa-pa'), ('rafale', 'rafale-pa-app'), ('rafale', 'rafale-lfrj-app'), ('rafale', 'rafale-montee')]
if sys.argv[1:]: P = [p for p in P if p[1] in sys.argv[1:] or p[0] in sys.argv[1:]]
SOL = r"""()=>{ const o={n:0,haut:-9,bas:9,av:+(S.alt-elevAt(S.lat,S.lon)).toFixed(3),pire:null}, RC=new THREE.Raycaster(), M=[PATCH.mesh,__PS_MONDE__.aire.m].filter(Boolean); world.updateMatrixWorld(true);
  const code=MI.dep||Object.keys(APTS).filter(k=>k!=='PA91').sort((a,b)=>gcKm(S.lat,S.lon,APTS[a].lat,APTS[a].lon)-gcKm(S.lat,S.lon,APTS[b].lat,APTS[b].lon))[0], a=APTS[code]; o.code=code; if(gcKm(S.lat,S.lon,a.lat,a.lon)>9) return o;
  const pts=[[S.lat,S.lon]]; (a.rw||[]).forEach(r=>{ for(let i=0;i<=20;i++) pts.push([r[2]+(r[4]-r[2])*i/20,r[3]+(r[5]-r[3])*i/20]); }); if(GN[code]) GN[code].n.forEach((n,i)=>{ if(i%6===0) pts.push([n[0],n[1]]); });
  const im=new THREE.Matrix4().copy(world.matrixWorld);
  pts.forEach(q=>{ const e=ecef(q[0],q[1],a.elev+400), g=ecef(q[0],q[1],a.elev), A=new THREE.Vector3(...e).applyMatrix4(im), B=new THREE.Vector3(...g).applyMatrix4(im), L=A.distanceTo(B); M.forEach(m=>m.material.side=THREE.DoubleSide); RC.set(A,B.clone().sub(A).normalize()); RC.camera=camera; const h=RC.intersectObjects(M,false)[0]; if(!h){ o.trou=(o.trou||0)+1; return; } const d=L-h.distance; o.n++; if(d>o.haut){o.haut=d;} if(d<o.bas){o.bas=d;o.pire=q;} });
  M.forEach(m=>m.material.side=THREE.FrontSide); return o; }"""
VILLES = {'LFPG': 'Paris|Roissy', 'LFPO': 'Paris|Orly', 'LFPB': 'Paris', 'FMEE': 'Réunion|Mafate|Cilaos|Neiges|lagon|Fournaise', 'KJFK': 'New York|Manhattan|Brooklyn|Kennedy|Times Square', 'KTEB': 'New York', 'KPBI': 'Palm Beach|Everglades', 'MYEH': 'Eleuthera|Bahamas', 'LFMN': 'Nice', 'KAUS': 'Austin', 'LFPN': 'Paris|Toussus', 'KJRB': 'New York|Manhattan', 'JFKH': 'New York|Manhattan|Kennedy'}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ac, mi in P:
        c = b.new_context(viewport={'width': 320, 'height': 200}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route(re.compile('aviationweather|elevation-tiles|wikimedia'), lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(URL + f'#/simulateur/go:{ac}:{mi}:guide'); g.wait_for_timeout(8000); E = [x for x in g.frames if x != g.main_frame][0].evaluate; t = f'{ac} {mi} : '
        E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); __PS_HUMAN__.load(); })()"); g.wait_for_timeout(1500)
        if not E("typeof MI!=='undefined'&&!!MI&&MI===MISSIONS['%s']" % mi): ok(False, t + 'parcours lancé', E("MI&&MI.n")); c.close(); continue
        s = E(SOL)
        if E("S.onGround") and s.get('n'): ok(s['haut'] <= 0.01 and s['bas'] >= -0.12 and not s.get('trou') and abs(s['av']) < 0.02, t + f"{s['code']} : pistes, voies et avion au niveau du terrain ({s['n']} points, terrain de {s['bas']*100:.0f} à {s['haut']*100:.0f} cm)", s)
        # plan de vol, documents, radio, météo
        d = E("""()=>{ const c=DOCS.ctx(), F=window.FPLN&&FPLN.pts, L=F&&F[F.length-1], D=APTS[MI.dest]; const T={}; ['ofp','fpl','metar','plan','route'].forEach(k=>{ try{ const g=DOCS.D[k]&&DOCS.D[k].gen(c); T[k]=(g&&(g.txt||g.html)||'')+''; }catch(e){ T[k]='ERREUR '+e.message; } }); return { dep:c.dep, dest:c.dest, mdest:MI.dest, mdep:MI.dep, fin:L&&D?gcKm(L[0],L[1],D.lat,D.lon):null, npts:F?F.length:0, T:Object.fromEntries(Object.entries(T).map(([k,v])=>[k,[v.length,v.includes(c.dep),v.includes(c.dest),v.startsWith('ERREUR')?v:'']])), met:[!!(WXS.met[c.dep]),!!(WXS.met[c.dest])], conv:__PS_CONV__.info().destN }; }""")
        ok(d['dest'] == d['mdest'] and (not d['mdep'] or d['dep'] == d['mdep']), t + f"documents au nom du parcours ({d['dep']} → {d['dest']})", d)
        ok(d['fin'] is None or d['fin'] < 12, t + f"plan de vol jusqu'à destination ({d['npts']} points)", d)
        bad = [k for k, v in d['T'].items() if v[3] or v[0] and k in ('ofp', 'fpl', 'metar') and not (v[1] and v[2])]; ok(not bad, t + 'plan de vol, OFP et météo citent départ et arrivée', (bad, d['T']))
        # dialogues, à chaque phase
        r = E("""()=>{ const C=__PS_CONV__, out={}, sauv=__PS_COH__.phase; for(const ph of 'ASRMVDTP'){ __PS_COH__.phase=()=>ph; const I=Object.assign(C.info(),{ph,mi:'%s',ctl:'Contrôle'}); const K=ACK==='rafale'?['raf']:MI===MISSIONS['sp-evasan']?['evasan']:MI===MISSIONS['sp-feu']?['feu']:MI===MISSIONS['sp-photo']?['photo']:ACK==='c172'?['ga']:A.kind==='rw'?['heli']:['pax','pil']; out[ph]=[]; for(const k of K){ C.vol={}; for(let i=0;i<60;i++){ const d=C.talk(k,I); if(!d) break; out[ph].push(k+'§'+d.map(l=>l[1]).join(' | ')); } } } __PS_COH__.phase=sauv; C.vol={}; return out; }""" % mi)
        tout = [x for v in r.values() for x in v]; mauv = [x for x in tout if re.search(r'\{\w+\}|undefined|null|NaN', x)]
        for k, v in VILLES.items():
            if k not in (d['dest'], d['dep']) and not any(set(v.split('|')) & set(VILLES.get(z, '').split('|')) for z in (d['dest'], d['dep'])): mauv += [x for x in tout if re.search(v, x) and not re.search('Rambouillet|Versailles', x)]
        if d['dest'] == 'LFPO': mauv += [x for x in tout if 'Roissy' in x]
        ok(not mauv, t + f'dialogues au bon endroit ({len(tout)} dialogues)', mauv[:4])
        AV = 'coffre au-dessus|devis de masse définitif|NOTAM du départ|toboggans|dernier comptage|passagers sont tous là|Qui est aux commandes'; h = [x for ph in 'RMVDTP' for x in r[ph] if re.search(AV, x)] + [x for ph in 'ASRMV' for x in r[ph] if re.search('On est arrivés|récupère les bagages|mission terminée|On descend', x)]
        ok(not h, t + 'dialogues au bon moment', h[:4]); 
        # passage d'une étape à l'autre pendant l'embarquement
        if E("GD.on&&GD.steps.some(s=>s.emb==='crew')"):
            for k in ('crew', 'pax'):
                if not E("GD.steps.some(s=>s.emb==='%s')" % k): continue
                E("(()=>{ try{ localStorage.removeItem(__PS_EMB__.key()) }catch(e){} __PS_EMB__.E.done={crew:%s,pax:false}; window.FORCE=1; GD.i=GD.steps.findIndex(s=>s.emb==='%s'); renderGuide(); __PS_EMB__.start('%s'); setView('emb'); })()" % ('true' if k == 'pax' else 'false', k, k)); g.wait_for_timeout(6000); n0 = E("__PS_COH__.monde()")
                E("""(()=>{ const k=GD.steps.findIndex((s,i)=>i>GD.i&&/Mise en route|Roulage|Décollage/.test(s.ph)); JUMP(k,'guide'); if(GD.i!==k) goStep(k); })()"""); g.wait_for_timeout(1500)
                z = E("({m:__PS_COH__.monde(),i:GD.i,ph:GD.steps[GD.i].ph,w:__PS_BRIDGE__.B.walkers.length,g:__PS_BRIDGE__.ground().length,p:__PS_COH__.phase(),done:__PS_EMB__.E.done.%s,vis:(()=>{let n=0;const B=__PS_BRIDGE__.B;B.g&&B.g.traverse(o=>{if(o.isSkinnedMesh)n++});return n})()})" % k)
                ok(n0 and not z['m'] and not z['w'] and not z['g'] and not z['vis'] and z['done'], t + f"{'équipage' if k == 'crew' else 'passagers'} : personne ne reste dehors à l'étape « {z['ph']} »", (n0, z))
                E("(()=>{ const i=GD.steps.findIndex(s=>s.emb==='%s'); GD.i=i; })()" % k)
        e = E("[__PS_COH__.err,__PS_CONV__.err,__PS_BRIDGE__.B.err||'',__PS_MONDE__.err==='tuiles indisponibles'?'':__PS_MONDE__.err]"); ok(not any(e) and not er, t + 'aucune erreur', (e, er[:2])); c.close()
    b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
