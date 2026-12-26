"""Imprévus météo et incidents techniques : conformité (demandes de l'auteur du 26/12/2026, 07:14 à 07:25).

 1. table : chaque imprévu, incident météo et panne du simulateur a une ligne complète (appareil, radio, équipage, cabine, suite) ;
 2. avion : calme = rien ne bouge ; orage puis tempête = roulis, tangage et altitude réellement perturbés, de plus en plus ; décrochage vrai (nez et aile qui tombent, altitude perdue) ;
 3. équipage : copilote mains sur les commandes, masques en cas de fumée ; reprise en main si l'élève ne corrige pas ;
 4. cabine : masque sur le nez et la bouche (moins de 3 cm), mains des passagers jamais dans le vide devant eux ;
 5. démonstration de sécurité : poignets droits, mains à leur place ;
 6. météo : la pluie cesse avant le nuage, à la désactivation comme à l'activation dans l'ordre inverse ;
 7. tracteur : conducteur articulé, deux mains sur le volant.

Usage : python3 tests/e2e_imprevus.py [appareils séparés par des virgules]   (serveur local 8766, THREE_PATH vers three.min.js r128)
"""
import json, os, sys
from playwright.sync_api import sync_playwright

URL = os.environ.get('URL', 'http://localhost:8766/')
THREE = os.environ.get('THREE_PATH', 'frontend/node_modules/three/build/three.min.js')
MISSION = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
checks = []
def ok(c, nom, detail=''):
    checks.append(bool(c)); print(('✔ ' if c else '✘ ') + nom + ('' if c or detail == '' else ' — ' + str(detail)[:400]), flush=True)

VOL = """()=>{ const D=APTS[MI.dest]||APTS.LFPG, bas=A.kind==='rw'||ACK==='c172', i=GD.steps.findIndex(s=>/Croisi|Navigation|Montée/.test(s.ph)); window.FORCE=1; if(i>0&&GD.i!==i) JUMP(i,'guide');
 S.lat=D.lat+(bas?.25:.9); S.lon=D.lon+.25; S.alt=elevAt(S.lat,S.lon)+(bas?900:3200); S.onGround=false; S.gear=false; S.psi=Math.PI; S.th=.03; S.ph=S.gam=0; S.V=bas?52:150; S.ve=0; S.vn=-S.V; S.vu=0; S.eng[0]=S.eng[1]=true;
 if(ACK==='c172'){ S.fuel=60; SYS.mags='BOTH'; SYS.mix='RICH'; SYS.fuelSel='BOTH'; SYS.bat1=true; GD.primed=true; if(S.n2)S.n2[0]=1; } paused=false; PATCH.lat=999; }"""
# vol simulé pas à pas, sans affichage : 90 s
RUN = """([sec,wx,inc,ap,stall])=>{ paused=true; const M=__PS_WXMOD__, D=__PS_DEST__, FW=A.kind==='fw', bas=!FW||ACK==='c172'; crashed=null; M.user(); Object.keys(__PS_INC__.on).forEach(k=>delete __PS_INC__.on[k]); M.applySet(wx); inc.forEach(k=>{ if(!__PS_INC__.on[k]&&M.available().includes(k)) M.incToggle(k); });
 S.alt=elevAt(S.lat,S.lon)+(bas?5000:14000)*FT; if(FW){ S.V=ACK==='c172'?52:180; S.thr=ACK==='c172'?.8:.6; } S.gam=S.ph=0; S.th=.04; S.onGround=false; S.flap=0; AP.gamHold=0; AP.on=ap&&(FW||A.afcs); AP.ath=AP.on&&FW&&ACK!=='c172'; AP.alt=S.alt/FT; AP.spd=ACK==='c172'?100:270; AP.lat='HDG'; AP.hdg=S.psi*57.3; if(!FW){ AP.althold=true; S.nr=1; S.ve=0; S.vn=-40; S.vu=0; }
 Object.assign(D,{s:0,dec:null,ass:null,ev:null,alt:0,gT:0,decN:0,evN:0}); D.log.length=0; const r={ph:0,th:0,a0:S.alt/FT,am:1e9,aM:0,dec:0,ass:0,pdec:0,ndec:9}, dt=1/50; let k=0, tr=stall;
 for(let t=0;t<sec&&!crashed;t+=dt){ if(tr&&t>2){ AP.on=AP.ath=false; S.thr=0; S.V=Math.max(ACK==='c172'?25:38,S.V-6*dt*3); S.th+=5/57.3*dt; AP.gamHold=.12; if(D.dec) tr=false; } wxStep(dt); engStep(dt); if(typeof sys320==='function') sys320(dt); if(FW) fwStep(dt); else rwStep(dt); if(++k%12===0){ D.lire(); D.auto(); }
  r.ph=Math.max(r.ph,Math.abs(S.ph*57.3)); r.th=Math.max(r.th,Math.abs(S.th*57.3)); r.am=Math.min(r.am,S.alt/FT); r.aM=Math.max(r.aM,S.alt/FT); if(D.dec){ r.dec+=dt; r.pdec=Math.max(r.pdec,Math.abs(S.ph*57.3)); r.ndec=Math.min(r.ndec,S.th*57.3); } if(D.ass) r.ass=1; }
 r.crash=!!crashed; r.err=D.err; for(const q in r) if(typeof r[q]==='number') r[q]=+r[q].toFixed(1); crashed=null; M.applySet([]); Object.keys(__PS_INC__.on).forEach(k=>delete __PS_INC__.on[k]); D.s=0; D.dec=D.ass=null; return r; }"""
OS = "const B={}; h.obj.traverse(o=>{ if(o.isBone) B[o.name]=o; }); const W=n=>B[n].getWorldPosition(new THREE.Vector3());"
POIGNET = """(h)=>{ """ + OS + """ return ['l','r'].map(s=>{ const f=W('hand_'+s).sub(W('lowerarm_'+s)).normalize(), g=W('middle_01_'+s).sub(W('hand_'+s)).normalize(); return Math.round(Math.acos(Math.max(-1,Math.min(1,f.dot(g))))*57.3); }); }"""

def ouvre(b, ac):
    c = b.new_context(viewport={'width': 1100, 'height': 680}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e))); g.set_default_timeout(120000); g.goto(URL + f'#/simulateur/go:{ac}:{MISSION[ac]}:guide'); g.wait_for_timeout(4000)
    f = next(x for x in g.frames if x != g.main_frame); f.wait_for_function("window.__PS_CONF__&&window.__PS_PIL__&&window.__PS_HUMAN__&&typeof GD!=='undefined'&&GD.steps.length", timeout=120000)
    for _ in range(10):
        g.wait_for_timeout(800)
        if f.evaluate("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q&&q.getClientRects().length){ q.click(); return true;} return false; }"): break
    f.evaluate("()=>{ __PS_HUMAN__.load(); try{__PS_NAR_STOP__()}catch(e){} }"); return c, g, f.evaluate, errs

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for n, ac in enumerate((sys.argv[1] if len(sys.argv) > 1 else 'a320').split(',')):
        c, g, E, errs = ouvre(b, ac); t = ac + ' · '; ligne = ac in ('a320', 'a350', 'a330', 'b777'); avion = ac not in ('r44', 'h125', 's76')
        if n == 0:
            m = E("""()=>{ const C=__PS_CONF__, M=__PS_WXMOD__, v=c=>c&&['n','av','ra','eq','pa','su'].every(k=>c[k]&&c[k].length>2)&&(typeof c.ra==='string'?c.ra==='moteur'||c.ra.length>20:c.ra.length===3); return { imp:M.IMP.map(x=>x[0]).filter(k=>!v(C.meteo[k])), inc:M.INCS.map(x=>x[0]).filter(k=>!v(C.meteo[k])), pan:FAILS.map(f=>f.id).filter(k=>!v(C.pannes[k])), muet:FAILS.filter(f=>!f.atc&&C.pannes[f.id]&&C.pannes[f.id].ra==='moteur').map(f=>f.id), sansdial:M.IMP.map(x=>x[0]).concat(M.INCS.map(x=>x[0])).filter(k=>!__PS_REA__.T[k]), n:[M.IMP.length,M.INCS.length,FAILS.length] }; }""")
            ok(not (m['imp'] or m['inc'] or m['pan'] or m['muet'] or m['sansdial']), f"table complète : {m['n'][0]} imprévus, {m['n'][1]} incidents météo, {m['n'][2]} pannes", m)
        E(VOL); g.wait_for_timeout(1200)
        calme = E('(' + RUN + ')', [60, ['degage'], [], True, False]); orage = E('(' + RUN + ')', [90, ['orage'], [], True, False]); temp = E('(' + RUN + ')', [90, ['tempete', 'tcu'], ['ws', 'turb'], True, False])
        ok(calme['ph'] < 3 and not calme['crash'] and not calme['dec'], t + f"temps calme : avion stable (roulis {calme['ph']}°)", calme)
        ok(orage['ph'] > 10 and orage['aM'] - orage['am'] > 60 and not orage['err'], t + f"orage : roulis {orage['ph']}°, altitude à {orage['aM'] - orage['am']:.0f} ft près", orage)
        ok(temp['ph'] > 20 and temp['th'] > 4 and temp['aM'] - temp['am'] > 150, t + f"tempête et cisaillement : roulis {temp['ph']}°, assiette {temp['th']}°, altitude {temp['aM'] - temp['am']:.0f} ft", temp)
        if ac != 'c172': ok(not temp['crash'], t + 'tempête en altitude : l\'équipage garde l\'appareil en vol', temp)
        if avion and ac != 'rafale':
            d = E('(' + RUN + ')', [70, ['degage'], [], False, True]); ok(d['dec'] > 2 and d['pdec'] > 12 and d['ndec'] < 4 and d['a0'] - d['am'] > 150, t + f"décrochage vrai : aile à {d['pdec']}°, nez à {d['ndec']}°, {d['a0'] - d['am']:.0f} ft perdus", d); ok(d['ass'] and not d['crash'], t + 'sans action de l\'élève, l\'autre pilote reprend et récupère', d)
        # équipage du poste
        E(VOL); E("()=>{ setView('ck'); AP.on=false; __PS_WXMOD__.applySet(['orage']); }"); g.wait_for_timeout(3000 if ac == 'rafale' else 6000)
        if ac not in ('r44', 'h125', 'rafale'):
            r = E("()=>{ const h=__PS_POSTE_CREW__.art&&__PS_POSTE_CREW__.art.fo; if(!h) return null; return [!!h.targets&&!!h.targets.pil,h.prise,(" + POIGNET + ")(h),__PS_PIL__.err]; }"); ok(r and r[0] and not r[3] and max(r[2]) < 75, t + 'l\'autre pilote tient les commandes', r)
            g.wait_for_timeout(5000); d = E("()=>{ const h=__PS_POSTE_CREW__.art.fo; " + OS + " return ['l','r'].map(s=>{ const f=h.targets&&h.targets['arm_'+s]; const p=f&&f(h); return p?+(p.distanceTo(W('hand_'+s))*100).toFixed(1):null; }); }"); ok(d and max(x or 0 for x in d) < 6, t + f'ses mains touchent les commandes (écart {d} cm)', d)
        if ligne or ac == 'lj60':
            E("()=>{ const f=FAILS.find(x=>x.id==='avioSmk'); if(failAvail(f)) failSet('avioSmk',true); else __PS_URG__.declarer(['mayday','smoke in the cockpit','fumée']); }"); g.wait_for_timeout(7500)
            r = E("()=>{ const h=__PS_POSTE_CREW__.art.fo, V=__PS_MASK__.visage(h); let m=null; h.obj.traverse(o=>{ if(o.name==='masque-pilote') m=o; }); return [!!m, m?+(m.getWorldPosition(new THREE.Vector3()).distanceTo(V.p)*100).toFixed(1):99, __PS_MASK__.err, document.getElementById('ps-masque-cdb')?.style.display]; }"); ok(r[0] and r[1] < 1 and not r[2] and r[3] == '', t + 'fumée : masque et lunettes sur les deux pilotes', r)
            E("()=>{ failSet('avioSmk',false); __PS_URG__.fin(); }")
        if ligne or ac == 'lj60':
            E("()=>{ __PS_WXMOD__.applySet([]); S.alt=33000*FT; S.V=225; AP.on=true; AP.alt=33000; failSet(ACK==='lj60'?'ljDep':'depress',true); }"); r = None
            for _ in range(90):
                g.wait_for_timeout(1000); r = E("()=>[Math.round(__PS_MASK__.cabine||0),__PS_MASK__.on,__PS_MASK__.portesPoste||0,+(__PS_MASK__.t||0).toFixed(1),__PS_MASK__.err]")
                if r[1] and r[2]: break
            ok(r[1] and r[2] >= 1 and not r[4], t + f'dépressurisation rapide : masques des pilotes et des passagers (cabine {r[0]} ft)', r); E("()=>{ failSet(ACK==='lj60'?'ljDep':'depress',false); try{E320.cab=4000}catch(e){} __PS_MASK__.remettre(); __PS_URG__.fin(); }"); E(VOL)
        # cabine
        if ligne:
            E("()=>{ __PS_WXMOD__.applySet([]); __PS_DEST__.s=0; AP.on=true; setView('cab'); }"); g.wait_for_timeout(13000)
            r = E("""()=>{ const L=Object.values(__PS_CAB2__.art), bad=[]; let n=0; L.forEach(h=>{ if(h.obj.userData.seatFloor==null||h.targets||h.gest) return; """ + OS + """ const loc=v=>h.obj.worldToLocal(v), sh=loc(W('upperarm_r')), g=loc(W('calf_r')); ['l','r'].forEach(s=>{ n++; const m=loc(W('hand_'+s)), c=loc(W('thigh_'+s)), k=loc(W('calf_'+s)); const u=(m.z-c.z)/(k.z-c.z), y=c.y+(k.y-c.y)*Math.max(0,Math.min(1,u)); if(m.y-y>0.30||m.z>k.z+0.16) bad.push([h.obj.userData.seat,s,+(m.y-y).toFixed(2),+(m.z-k.z).toFixed(2),(h.rig.pick||{})[s]||'',h.obj.userData.graine]); }); }); return [n,bad]; }"""); ok(r[0] >= 10 and len(r[1]) <= r[0] * 0.05, t + f'{r[0]} mains de passagers posées (cuisse ou accoudoir), {len(r[1])} dans le vide', r)
            E("()=>{ if(ACK==='a320') SYS.oxyMask=true; else window.__fc=setInterval(()=>{ E320.cab=16000; },15); }")
            for _ in range(45):
                g.wait_for_timeout(1000)
                if E("()=>__PS_MASK__.t>9.5"): break
            r = E("()=>{ const H=__PS_MASK__.hooks(), o=[]; Object.values(H).forEach(k=>{ if(k.st.ph!=='porte') return; const V=__PS_MASK__.visage(k.h); o.push(+(k.cup.getWorldPosition(new THREE.Vector3()).distanceTo(V.p)*100).toFixed(1)); }); return [o.length,o.length?Math.max(...o):99,__PS_MASK__.err,Object.keys(__PS_CAB2__.loins||{}).length,__PS_MASK__.etat(),paused,!!crashed,S.onGround,view]; }"); ok(r[0] > 8 and r[1] < 3 and not r[2] and r[3] > 10, t + f'masques sur le nez et la bouche : {r[0]} passagers proches (écart {r[1]} cm), {r[3]} éloignés', r)
            E("()=>{ clearInterval(window.__fc); SYS.oxyMask=false; __PS_MASK__.remettre(); }")
            for _ in range(8):
                if E("()=>__PS_SECU__.lancer()"): break
                g.wait_for_timeout(2000)
            mx = []; D0 = E("()=>[__PS_SECU__.debuts,__PS_SECU__.etapes]")
            for i, k in enumerate(D0[1]):
                a = D0[0][i]; z = D0[0][i + 1] if i + 1 < len(D0[0]) else a + 12
                for u in (0.3, 0.7):
                    for _ in range(2): E(f"()=>{{ __PS_SECU__.t0=performance.now()-{(a + (z - a) * u) * 1000}; }}"); g.wait_for_timeout(900)
                    mx += [[k, u] + q for q in E("()=>__PS_SECU__.pnc.map(" + POIGNET + ")")]
            pire = max(max(q[2], q[3]) for q in mx); ok(len(mx) > 20 and pire <= 95, t + f'démonstration : {len(mx)} poses, poignet le plus plié {pire}° ({max(mx, key=lambda q: max(q[2], q[3]))[:2]})', sorted(mx, key=lambda q: -max(q[2], q[3]))[:4])
            E("()=>{ __PS_SECU__.t0=-1e9; }")
        if n == 0:
            r = E("""async()=>{ const M=__PS_WXMOD__, o=[]; M.user(); M.applySet(['pluie','nuageux','vent','tempete']); const pl=()=>o.push(M.set().slice()); await new Promise(f=>{ let t=0; const iv=setInterval(()=>{ const s=M.set().join(); if(!o.length||o[o.length-1].join()!==s) pl(); if(++t>600) { clearInterval(iv); f(); } },60); M.annuler('tout',id=>{ if(id==null){ pl(); clearInterval(iv); f(); } }); }); return o; }""")
            def perd(k): return next((i for i, s in enumerate(r) if k not in s), 99)
            ok(perd('tempete') < perd('pluie') < perd('vent') < perd('nuageux') <= len(r) - 1, 'météo défaite dans l\'ordre : tempête, pluie, vent, nuages, ciel dégagé', r)
            suite = """async([k,fini])=>{ const M=__PS_WXMOD__, o=[]; M.clic(k); await new Promise(f=>{ let n=0; const iv=setInterval(()=>{ const s=M.set().join('+'); if(o[o.length-1]!==s) o.push(s); if(++n>250||fini.every(x=>x[0]==='!'?!M.set().includes(x.slice(1)):M.set().includes(x))){ clearInterval(iv); f(); } },60); }); return o; }"""
            E("()=>__PS_WXMOD__.applySet([])"); r = E(suite, ['pluie', ['pluie']]); ok(len(r) >= 2 and any('nuageux' in x and 'pluie' not in x for x in r[:-1]) and 'pluie' in r[-1], 'pluie cochée : le nuage se forme d\'abord', r)
            r = E(suite, ['nuageux', ['!nuageux']]); ok(any('nuageux' in x and 'pluie' not in x for x in r) and 'nuageux' not in r[-1], 'nuage décoché : la pluie cesse d\'abord', r)
        if ligne:
            E("()=>{ setView('ext'); paused=true; S.onGround=true; S.alt=elevAt(S.lat,S.lon); TX.auto=true; S.V=-1; }"); g.wait_for_timeout(5000)
            r = E("()=>{ const h=__PS_PIL__.conducteur, t=__PS_AL3D__.tug; if(!h||!t) return null; " + OS + " const w=t.userData.volant.getWorldPosition(new THREE.Vector3()); return ['l','r'].map(s=>+W('middle_01_'+s).distanceTo(w).toFixed(2)); }"); ok(r and max(r) < 0.27, t + 'tracteur : conducteur articulé, deux mains sur le volant', r)
        r = E("()=>[__PS_DEST__.err,__PS_PIL__.err,__PS_CONF__.err,__PS_MASK__.err,__PS_SECU__?.err,__PS_CORPS__.err,__PS_URG__.err].filter(Boolean)"); ok(not r and not errs, t + 'aucune erreur', (r, errs[:2])); c.close()
    b.close()
print(f'{sum(checks)}/{len(checks)} vérifications'); sys.exit(0 if all(checks) else 1)
