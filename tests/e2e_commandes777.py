"""Boeing 777 : chaque commande du poste agit sur l'avion, chaque voyant dit l'état réel.
Servir frontend/dist sur 8766 (ou FRONT_URL), puis : python3 tests/e2e_commandes777.py"""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); T3 = (pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js').read_text(encoding='utf-8'); ko = []
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 1000, 'height': 640}); c.add_init_script("window.__PT_DEMO__=true"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript'))
    g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(U + '/#/simulateur/go:b777:full-777-af:guide'); f = None
    for _ in range(240):
        g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!window.__PS_C777__"): break
        except Exception: pass
    E = f.evaluate; g.wait_for_timeout(8000)
    E("()=>{try{__PS_NAR_STOP__()}catch(e){} try{document.querySelector('#ps-prep [data-close]').click()}catch(e){} const q=document.getElementById('brief');if(q)q.hidden=true; window.FORCE=1; JUMP(GD.steps.findIndex(s=>/Montée|Croisi/.test(s.ph)),'guide')}"); g.wait_for_timeout(6000)
    E("()=>{ setView('ck'); AP.on=true; S.onGround=false; S.gear=false; if(S.alt<3000) S.alt=3000; if(S.V<150) S.V=170; window.__PAS=(n)=>{ for(let i=0;i<n;i++){ engStep(0.1); sys320(0.1); hyStep(0.1); gpwsStep(); } } }"); g.wait_for_timeout(6000)
    n = E("()=>({t:__PS_B777__.ctl.length, f:__PS_B777__.ctl.filter(c=>c.niv==='f').length, l:__PS_B777__.ctl.filter(c=>c.niv==='l').length, m:__PS_C777__.manque, lie:__PS_B777__.ctl.filter(c=>c.lie).length})"); print(n)
    ok(n['t'] > 300 and not n['m'] and n['f'] + n['l'] == n['t'], f"{n['t']} pièces à toucher : {n['f']} commandes et {n['l']} voyants, aucune sans effet", n['m'])
    # chaque commande : le résultat annoncé, lu dans les systèmes, change. Trois commandes ont besoin d'une situation : au sol, ou autre choix fait avant.
    r = E("""()=>{ const Q=__PS_B777__, D=__PS_C777__.D, out=[]; paused=true; const lu=o=>{ try{ return o.r() }catch(e){ return 'ERREUR '+e } };
      for(const c of Q.ctl.filter(c=>c.lie&&c.lie.f)){ const n=c.lie.n, sol=/SECONDARY|tiller/.test(n), g0=S.onGround, v0=S.V; D.sq=''; D.wtest=0;
        if(sol){ S.onGround=true; S.V=0; S.pushed=false; SYS.extAvail=true; } if(/Écran du bas/.test(n)) D.page=/: ENG/.test(n)?'HYD':'ENG'; if(/micro VHF L/.test(n)) D.mic.L=D.mic.R='PA'; if(/^Radio . : VHF L/.test(n)) D.radio.L=D.radio.R='HF R'; if(/ : WX$/.test(n)) SYS.wxMode='MAP'; if(/NOZZLE/.test(n)) Q.LOC.ja=true;
        const a=lu(c.lie); let b=a; for(let k=0;k<3&&b===a;k++){ if(/AILERON/.test(n)) D.ailT=[/gauche/.test(n)?'R':'L',performance.now()]; c.m.userData.p3.f(); if(!sol) __PAS(/TEMP|TRIM AIR|SIDE|FWD$|Chauffage|Vanne/.test(n)?60:3); b=lu(c.lie); }
        if(a===b||/ERREUR|undefined|NaN/.test(a+b)) out.push([n,a,b]); S.onGround=g0; S.V=v0; } return out }""")
    ok(not r, 'chaque commande change le résultat lu dans l\'avion', r)
    # conséquences : ce que ferait le vrai avion
    E("""()=>{ window.__R=()=>{ for(const k in __PS_C777__.DEF) __PS_B777__.LOC[k]=__PS_C777__.DEF[k]; ['gen1','gen2','idg1','idg2','hydG','hydY','hydB','ptu','bl1','bl2','pack1','pack2','cpMode','fpL1','fpL2','fpR1','fpR2','rat','oxyMask','btie','bat1','bat2','apuAvail','apuMaster','extPwr'].forEach(k=>SYS[k]=false); SYS.grav='RANGÉE'; SYS.master1=SYS.master2=true; S.eng=[true,true]; S.n2=[1,1]; S.onGround=false; S.gear=false; S.V=170; S.alt=4000; S.gam=0; S.ph=0; AP.on=true; S.thr=0.8; const D=__PS_C777__.D; D.altv=false; D.stab=[false,false]; D.ail=0; D.til=0; D.imb=0; D.evac=false; D.page='ENG'; SYS.rTrim=0; SYS.sdBrt=SYS.pfdBrtL=SYS.pfdBrtR=SYS.ndBrtL=SYS.ndBrtR=8; D.int={L:1,R:1}; __PAS(20); } }""")
    def cas(m, js): v = E("()=>{ __R(); const L=__PS_B777__.LOC, D=__PS_C777__.D, W=()=>S320.warns.map(w=>w.t);" + js + "}"); ok(v is True, m, v)
    cas('les deux alternateurs débrayés : la génératrice de secours alimente l\'avion', "SYS.idg1=SYS.idg2=true; __PAS(20); const a=E320.ac1; L.bgL=L.bgR=false; __PAS(20); return a==='BACKUP'&&!E320.ac1&&W().includes('ELEC GEN DRIVE L')||[a,E320.ac1,W()]")
    cas('pompe principale gauche coupée : la pompe à la demande prend le relais, puis plus rien', "SYS.hydG=true; __PAS(5); const a=E320.G; L.dl=0; __PAS(5); return a===3000&&E320.G===0&&W().includes('HYD PRESS SYS L')||[a,E320.G,W()]")
    cas('circuit central perdu : le train ne descend plus, la descente de secours le sort', "SYS.hydB=SYS.ptu=true; L.d1=L.d2=0; __PAS(5); S.gear=true; HYX.gearLocked=false; __PAS(5); const a=S.gear; __PS_C777__.T['Descente de secours du train'].f(); __PAS(5); return a===false&&S.gear===true||[a,S.gear,E320.B]")
    cas('éolienne de secours : elle rend la pression au circuit central', "SYS.hydB=SYS.ptu=true; L.d1=L.d2=0; __PAS(5); const a=E320.B; SYS.rat=true; __PAS(5); return a===0&&E320.B===2500||[a,E320.B]")
    cas('vidange en vol : le carburant et la masse baissent ensemble', "L.ja=L.jl=L.jr=true; S.fuel=90000; __PAS(1); const f0=S.fuel, m0=S.mass; __PAS(600); const f=f0-S.fuel, m=m0-S.mass; return f>2000&&f<3000&&Math.abs(f-m)<1||[f,m]")
    cas('intercommunication ouverte et pompes gauches coupées : le réservoir gauche reste plein', "L.xf=true; SYS.fpL1=SYS.fpL2=true; S.ff=8000; __PAS(3000); return E320.L-E320.R>500||[E320.L,E320.R]")
    cas('moteur coupé : le compensateur de poussée garde l\'avion droit, sans lui il part', "AP.on=false; S.eng=[true,false]; SYS.master2=false; __PAS(1); let p=S.psi; for(let i=0;i<50;i++) sys320(0.1); const a=Math.abs(S.psi-p); L.tac=false; p=S.psi; for(let i=0;i<50;i++) sys320(0.1); const b=Math.abs(S.psi-p); return b>a*8&&b>0.05||[a,b]")
    cas('calculateurs coupés : commandes en mode direct', "L.pfc=false; __PAS(3); return lawNow(A)==='direct'&&W().includes('PRI FLIGHT COMPUTERS')||[lawNow(A),W()]")
    cas('vannes d\'isolement fermées et prélèvement gauche coupé : le groupe d\'air gauche s\'arrête', "SYS.bl1=true; __PAS(3); const a=E320.packs[0]; L.is0=false; __PAS(3); return a===true&&E320.packs[0]===false||[a,E320.packs]")
    cas('vitre sans chauffage en air froid : elle givre, puis dégivre', "S.alt=9000; D.P.v1=false; __PAS(3000); const a=D.givre[1]; D.P.v1=true; __PAS(300); return a>0.3&&D.givre[1]<a||[a,D.givre[1]]")
    cas('volets de secours : ils sortent sans le levier ni l\'hydraulique', "SYS.hydB=SYS.ptu=true; L.d1=L.d2=0; S.flap=0; HYX.lastFlap=0; D.altv=true; L.af=2; __PAS(140); return S.flap>=2||S.flap")
    cas('démarrage à la main : carburant trop tôt refusé, puis démarrage réussi', "S.onGround=true; S.V=0; L.auto=false; S.eng=[true,false]; S.n2=[1,0]; SYS.engMode='IGN START'; SYS.master2=true; __PAS(3); const a=SYS.master2; __PAS(200); const n=S.n2[1]; SYS.master2=true; __PAS(500); return a===false&&n>=0.2&&S.eng[1]===true||[a,n,S.eng]")
    cas('sortie d\'air à la main : l\'altitude de la cabine monte', "E320.cab=3000; SYS.cpMode=true; L.ovFWD=1; const a=E320.cab; __PAS(300); return E320.cab>a+200||[a,E320.cab]")
    # clavier du CDU
    cas('clavier du CDU : les lettres touchées s\'écrivent, DEL efface', "S320.mcdu.sp=''; const q=__PS_B777__.ctl.find(c=>c.n==='CDU gauche : clavier'), t=(x,y)=>q.f({uv:{x:x/0.15+0.5,y:(y+0.05)/0.17+0.5}}); t(-0.0015,-0.0115); t(0.0133,-0.0115); const a=S320.mcdu.sp; t(0.028,-0.109); return a==='AB'&&S320.mcdu.sp===''||[a,S320.mcdu.sp]")
    # écrans : les douze pages se dessinent, toutes différentes
    v = E("""()=>{ __R(); const c=document.createElement('canvas'); c.width=c.height=400; const g=c.getContext('2d'), vu={}; for(const p of ['ENG','STAT','ELEC','HYD','FUEL','AIR','DOOR','GEAR','FCTL','COM','NAV','CHKL']){ __PS_C777__.D.page=p; g.clearRect(0,0,400,400); drawSD(g,0,0,400,400); vu[c.toDataURL().length+':'+c.toDataURL().slice(-400,-40)]=p; } return [Object.keys(vu).length,__PS_C777__.err] }"""); ok(v == [12, ''], 'écran du bas : douze pages dessinées, toutes différentes', v)
    ok(not E("__PS_C777__.err") and not E("__PS_B777__.err"), 'aucune erreur dans les systèmes', E("[__PS_C777__.err,__PS_B777__.err]"))
    ok(not er, 'aucune erreur JavaScript', er[:3]); b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
