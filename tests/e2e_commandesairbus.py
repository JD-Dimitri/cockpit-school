"""A320, A330neo, A350 : chaque commande du poste agit, chaque voyant dit l'état réel.
Servir frontend/dist sur 8766 (ou FRONT_URL), puis : python3 tests/e2e_commandesairbus.py [a320 a330 a350]"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); T3 = (pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js').read_text(encoding='utf-8'); ko = []
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac in (sys.argv[1:] or ['a320', 'a330', 'a350']):
        c = b.new_context(viewport={'width': 1000, 'height': 640}); c.add_init_script("window.__PT_DEMO__=true"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript'))
        g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(U + f'/#/cours/aeronef/{ac}/ordre'); g.wait_for_selector('main .pv-sim'); g.locator('main .ae-ph-n ~ .pv-sim, main .pv-sim').last.click(); f = None
        for _ in range(240):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!window.__PS_CAIR__"): break
            except Exception: pass
        E = f.evaluate; g.wait_for_timeout(8000)
        E("()=>{try{__PS_NAR_STOP__()}catch(e){} try{document.querySelector('#ps-prep [data-close]').click()}catch(e){} const q=document.getElementById('brief');if(q)q.hidden=true; window.FORCE=1; JUMP(GD.steps.findIndex(s=>/Croisi/.test(s.ph)),'guide')}"); g.wait_for_timeout(5000)
        E("()=>{ setView('ck'); AP.on=true; S.onGround=false; S.gear=false; if(S.alt<3000) S.alt=3000; if(S.V<150) S.V=170; S.eng=[true,true]; S.n2=[1,1]; SYS.master1=SYS.master2=true; window.__PAS=(n)=>{ for(let i=0;i<n;i++){ simMs+=100; engStep(0.1); sys320(0.1); hyStep(0.1); } }; window.__Q=()=>__PS_POSTES7__[ACK]; }"); g.wait_for_timeout(6000)
        n = E("()=>({ac:ACK,t:__Q().ctl.length, f:__Q().ctl.filter(c=>c.niv==='f').length, l:__Q().ctl.filter(c=>c.niv==='l').length, m:__PS_CAIR__.manque})"); ok(n['ac'] == ac and n['t'] > 300 and not n['m'] and n['f'] + n['l'] == n['t'], f"{ac} : {n['t']} pièces à toucher, {n['f']} commandes et {n['l']} voyants, aucune sans effet", n)
        # chaque commande : le résultat annoncé, lu dans les systèmes, change (au sol pour celles qui n'agissent qu'au sol)
        r = E("""()=>{ const Q=__Q(), D=__PS_CAIR__.D, out=[]; paused=true; const lu=o=>{ try{ return o.r() }catch(e){ return 'ERREUR '+e } };
          for(const c of Q.ctl.filter(c=>c.lie&&c.lie.f)){ const n=c.lie.n, sol=/train avant|GND CTL|CVR ERASE|HYD LEAK|Appel MECH|FADEC/.test(n), g0=S.onGround, v0=S.V, e0=S.eng.slice();
            if(sol){ S.onGround=true; S.V=0; S.pbrake=true; if(/GND CTL|FADEC/.test(n)){ S.eng=[false,false]; S.n2=[0,0]; } } if(/émettre sur|RESET/.test(n)){ D.mic={1:'x',2:'x',3:'x'}; if(/RESET/.test(n)) D.appel={n:1,q:'x',t:simMs}; } const m=n.match(/^(?:RMP|Radio) (\\d) : (VHF1|VHF2|VHF3|HF1|HF2|VOR|ILS|MLS|ADF|SEL)$/); if(m){ D.rmp[m[1]].on=true; D.rmp[m[1]].nav=true; D.rmp[m[1]].r=m[2]==='HF1'?'HF2':'HF1'; } if(/KCCU/.test(n)){ S320.mcdu.sp=''; S320.mcdu.msg=null; if(/ : page /.test(n)) S320.mcdu.page=/INIT/.test(n)?'PERF':'INIT'; }
            // la radio de vol peut avoir réglé la même fréquence des deux côtés : on tourne d'abord le bouton « en attente », comme un pilote
            const e=n.match(/^((?:RMP|Radio) \\d) : échanger les fréquences$/); if(e){ const x=(lu(c.lie).match(/Active (.+), attente (.+)/)||[]); if(x[1]&&x[1]===x[2]){ const w=Q.ctl.find(o=>o.lie&&o.lie.n===e[1]+' : fréquence en attente'); if(w) w.m.userData.p3.f(); } }
            const a=lu(c.lie); let b=a; for(let k=0;k<3&&b===a;k++){ c.m.userData.p3.f(); if(!/RESET/.test(n)) __PAS(/^AFT$/.test(n)?60:3); b=lu(c.lie); }
            if(a===b||/ERREUR|undefined|NaN/.test(a+b)) out.push([n,a,b]); S.onGround=g0; S.V=v0; if(sol){ S.eng=e0; S.n2=[1,1]; S.pbrake=false; } } return out }"""); ok(not r, f"{ac} : chaque commande change le résultat lu dans l'avion", r)
        # conséquences
        v = E("""()=>{ S.eng=[true,false]; S.n2=[1,0]; S.onGround=true; S.V=0; ['pack1','pack2','bl1','bl2','fire1','fire2'].forEach(k=>SYS[k]=false); SYS.xbl='AUTO'; SYS.apuBl=true; SYS.engMode='IGN START'; SYS.master2=false; SYS.ms1=false; SYS.ms2=true; __PAS(200); const a=S.n2[1], x=S.eng[1]; SYS.master2=true; __PAS(500); const r=[a>=0.2&&!x,S.eng[1]]; SYS.ms2=false; S.onGround=false; S.V=170; return r }"""); ok(v == [True, True], f'{ac} : démarrage à la main, la vanne lance le moteur puis MASTER ouvre le carburant', v)
        v = E("""(k)=>{ S320.mcdu.sp=''; S320.mcdu.msg=null; const q=__Q().ctl.find(c=>/ : clavier$/.test(c.n)), t=(x,y)=>q.f({uv:k?{x:x/0.15+0.5,y:(y-0.488)/0.078+0.5}:{x:x/0.148+0.5,y:(y+0.0455)/0.165+0.5}}); if(k){ t(-0.0552,0.4884); t(0.0138,0.4736); } else { t(0.0005,-0.0215); t(0.0147,-0.0215); } return S320.mcdu.sp }""", ac == 'a350'); ok(v == 'AB', f"{ac} : clavier, les lettres touchées s'écrivent", v)
        ok(not E("__PS_CAIR__.err") and not E("__Q().err"), f'{ac} : aucune erreur dans les systèmes', E("[__PS_CAIR__.err,__Q().err]")); ok(not er, f'{ac} : aucune erreur JavaScript', er[:3]); c.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
