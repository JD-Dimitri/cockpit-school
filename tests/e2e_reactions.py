"""Paroles selon la situation (auteur, 25/12/2026 11:12, 11:13, 11:17, 11:18) : tous les parcours en vol et tous les appareils.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_reactions.py [appareils…]"""
import os, re, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else str(d)[:900], flush=True)
P = [('b777', 'full-777-af'), ('a320', 'full-fw'), ('a350', 'full-350'), ('a330', 'full-330-ret'), ('lj60', 'full-lj60-nce'), ('c172', 'c172-nav'), ('h125', 'full-rw'), ('r44', 'full-rw'), ('s76', 'full-rw'), ('rafale', 'rafale-lfrj-lfrj')]
if sys.argv[1:]: P = [p for p in P if p[0] in sys.argv[1:]]
FAM = {'b777': 'ligne', 'a320': 'ligne', 'a350': 'ligne', 'a330': 'ligne', 'lj60': 'jet', 'c172': 'ecole', 'h125': 'heli', 'r44': 'heli', 's76': 'heli', 'rafale': 'chasse'}
IMP = ['orage-route', 'grains', 'cat', 'givre', 'fog-dest', 'ts-dest', 'ws-dest', 'xwind-dest', 'snow-dest']
# l'avion en vol à la fraction f du trajet, stable
VOL = """(f)=>{ const d=MI.dep&&APTS[MI.dep]||S, D=MI.dest&&APTS[MI.dest]||S, q=gcFrac(d.lat,d.lon,D.lat+(D===d?.3:0),D.lon,f), alt=A.kind==='rw'?2000:ACK==='c172'?3500:ACK==='rafale'?20000:35000;
  Object.assign(S,{lat:q[0],lon:q[1],alt:alt*FT,V:A.kind==='rw'?60:ACK==='c172'?55:230,onGround:false,gear:false,flap:0,gam:0,ph:0,psi:brg(q[0],q[1],D.lat,D.lon)*D2R,pbrake:false,pushed:true}); if(A.kind==='fw'){ AP.on=true; AP.alt=alt; AP.lat='NAV'; AP.ath=true; } ATC.flown=true; paused=false; const i=GD.steps?GD.steps.findIndex(s=>/Croisière|Transit/.test(s.ph)):-1; if(GD.on&&i>=0) GD.i=i; PATCH.lat=999; return [q[0],q[1]]; }"""
RAZ = "(()=>{ const R=__PS_REA__; __PS_CONV__.stop('test'); __PS_WXMOD__.clearImprevus(); R.q=[]; R.log.length=0; R.st={}; ATC.q=[]; WXR.cells.length=0; WXR.dev=0; AP.wxOff=0; R.lire(); })()"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ac, mi in P:
        c = b.new_context(viewport={'width': 420, 'height': 260}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route(re.compile('aviationweather|elevation-tiles|wikimedia'), lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(URL + f'#/simulateur/go:{ac}:{mi}:guide'); g.wait_for_timeout(9000); E = [f for f in g.frames if f != g.main_frame][0].evaluate; t = f'{ac} · {mi} : '
        E("(()=>{ const x=document.querySelector('#ps-prep [data-close]'); if(x) x.click(); __PS_NAR_STOP__(); __PS_CONV__.set(true); setView('ck'); })()"); g.wait_for_timeout(1200)
        fa = E("__PS_REA__.fam()"); ok(fa == FAM[ac], t + f'équipage « {fa} »')
        # chaque situation a des paroles pour cet équipage, sans trou
        r = E("""()=>{ const R=__PS_REA__, out=[]; for(const k in R.T) for(const m of ['a','loin','g','e','s']) if(R.T[k][m]&&!R.lignes(k,m)) out.push(k+'/'+m); return out; }"""); ok(not r, t + 'une parole pour chaque situation', r)
        E(VOL, 0.12); g.wait_for_timeout(1500)
        for k in IMP:
            E(RAZ); E(VOL, 0.12); lance = E("k=>!!__PS_WXMOD__.imprevu(k)", k); E("__PS_REA__.lire()"); 
            for _ in range(12):
                g.wait_for_timeout(500)
                if E("k=>__PS_REA__.log.some(o=>o.k===k)||__PS_REA__.q.some(o=>o.k===k)", k): break
            g.wait_for_timeout(300)
            z = E("()=>({q:__PS_REA__.q.concat().map(o=>o.k),l:__PS_REA__.log.map(o=>[o.k,o.m,o.L.join(' ')]),atc:ATC.q.map(x=>x.k),err:__PS_REA__.err})")
            tout = z['q'] + [x[0] for x in z['l']]; mauv = [x for x in z['l'] if re.search(r'\{|undefined|NaN|null', x[2])]
            ok(lance and k in tout and not mauv and not z['err'], t + f'imprévu « {k} » : réaction', (lance, z))
            if z['l'] and ac in ('b777', 'c172', 'h125', 'rafale') and k in ('orage-route', 'cat'): print('       ', z['l'][0][2])
        # huit imprévus à la fois : la plus dangereuse d'abord, une parole à la fois ; annulation dans l'ordre inverse
        E(RAZ); E(VOL, 0.12); E("""()=>{ const M=__PS_WXMOD__; M.mode('instructeur'); %s.forEach((k,i)=>{ const e=M.imprevu(k); if(e) e.id=k+'-'+i; }); window.__ord=M.extras().map(e=>e.id); __PS_REA__.lire(); }""" % IMP[:8])
        d = E("()=>{ __PS_REA__.q.forEach(o=>o.t=performance.now()); return __PS_REA__.q.map(o=>o.k).length; }"); ok(d >= 5, t + f'huit imprévus à la fois : {d} paroles en file')
        a = E("()=>new Promise(f=>{ const v=[]; __PS_WXMOD__.annuler('imp',(id)=>{ if(id==null) f([v,__ord,__PS_WXMOD__.extras().length]); else v.push(id); },120); })"); rg = E("(L)=>L.map(id=>{ const M=__PS_WXMOD__, d=M.IMP.find(x=>id.indexOf(x[0])===0); return Math.min(...d[2].map(M.rang)); })", a[0]); ok(sorted(rg) == rg and sorted(a[0]) == sorted(a[1]) and a[2] == 0, t + 'annulation dans l\'ordre naturel : tempête et orage, turbulence, givre et pluie, vent, brouillard', (a, rg))
        a = E("""()=>{ const M=__PS_WXMOD__; M.applySet(['tempete','pluie']); const o=['foudre','ws','piste','turb'].filter(k=>M.available().includes(k)); o.forEach(k=>{ if(!__PS_INC__.on[k]) M.incToggle(k); }); const n=M.ordre(); return new Promise(f=>{ const v=[]; M.annuler('inc',id=>{ if(id==null) f([v,n,Object.keys(__PS_INC__.on),M.set()]); else v.push(id); },100); }); }"""); rg = E("(L)=>L.map(__PS_WXMOD__.rang)", a[0]); ok(sorted(rg) == rg and len(a[0]) == 4 and not a[2] and 'tempete' in a[3], t + 'incidents décochés dans l\'ordre naturel, météo préparée gardée', (a, rg))
        # annonces d'arrivée : rafale descendante loin de la destination, puis vraie descente
        if fa == 'ligne':
            E("__PS_WXMOD__.mode('coherent')"); E(RAZ); E(VOL, 0.08); loin = E("[__PS_PRES__(),Math.round(gcKm(S.lat,S.lon,APTS[MI.dest].lat,APTS[MI.dest].lon))]"); E(VOL, 0.985); pres = E("[__PS_PRES__(),Math.round(gcKm(S.lat,S.lon,APTS[MI.dest].lat,APTS[MI.dest].lon))]")
            ok(not loin[0] and pres[0], t + f'annonce d\'arrivée refusée à {loin[1]} km, permise à {pres[1]} km', (loin, pres))
        # la radio suit la position après un saut
        if ac in ('b777', 'a350', 'a320'):
            E(VOL, 0.55); E("(()=>{ ATC.q=[]; ATC.state='idle'; ATC.cur=null; __PS_REA__.accordRadio(true); })()"); s = E("ATC.curSt"); ok(s and not re.search('TWR|GND|DEL', s), t + f'organisme de contrôle à mi-route : {s}', s)
        # près de La Réunion après un saut d'étape : plus aucun organisme européen
        if ac == 'b777':
            E("()=>{ ATC.curSt='MRS'; const k=GD.steps.findIndex(s=>s.ph==='Descente'); window.FORCE=1; JUMP(k-1,'guide'); S.lat=-19.8; S.lon=54.04; S.alt=32258*FT; PATCH.lat=999; JUMP(k,'guide'); ATC.log.length=0; }"); g.wait_for_timeout(9000)
            s = E("[ATC.curSt,ATC.log.map(l=>l.en).join(' | ')]"); ok(re.match('RUN|FMMM', s[0] or '') and 'Marseille' not in s[1], t + f'près de La Réunion : {s[0]}, plus de Marseille', s)
        e = E("[__PS_REA__.err,__PS_CONV__.err,__PS_COH__.err]"); ok(not any(e) and not er, t + 'aucune erreur', (e, er[:2])); c.close()
    b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
