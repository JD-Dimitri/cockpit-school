"""Paroles écrites et paroles prononcées ensemble, dans les parcours de chaque appareil et par plusieurs météos (auteur, 27/12/2026 22:34).
La synthèse vocale est remplacée par une fausse voix qui émet les vrais événements, à 14 caractères par seconde ; on compare ce qui est dit à ce qui est affiché.
Servir frontend/dist (FRONT_URL), puis : python3 tests/e2e_voix_texte.py [appareil…]"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); ko = []
MI = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
FAUX = """window.__PT_DEMO__=true;(function(){ try{localStorage.removeItem('ps-son')}catch(e){}
 class U extends EventTarget{ constructor(t){ super(); this.text=t||''; this.lang='';this.pitch=this.rate=this.volume=1;this.voice=null; } }
 ['start','end','error','boundary'].forEach(k=>{ Object.defineProperty(U.prototype,'on'+k,{ configurable:true, get(){return this['_'+k]||null}, set(f){ if(this['_'+k]) this.removeEventListener(k,this['_'+k]); this['_'+k]=f; if(f) this.addEventListener(k,f); } }); });
 var q=[],cur=null,t=0; window.__DITS=[];
 function nx(){ if(cur||!q.length) return; cur=q.shift(); var u=cur; t=setTimeout(function(){ if(cur!==u) return; u.dispatchEvent(new Event('start')); var o={t:u.text,vol:u.volume,a:performance.now(),b:0,c:u.__cat||'',vu:0,n:0}; __DITS.push(o); window.__EC=o; t=setTimeout(function(){ if(cur!==u) return; o.b=performance.now(); window.__EC=null; cur=null; u.dispatchEvent(new Event('end')); nx(); }, Math.max(600,u.text.length*70)); },60); }
 var proto={ speak(u){ q.push(u); nx(); }, cancel(){ q=[]; clearTimeout(t); if(window.__EC){ __EC.b=performance.now(); __EC.coupe=1; window.__EC=null; } cur=null; }, getVoices(){ return [{name:'Thomas',lang:'fr-FR',voiceURI:'t'},{name:'Amelie',lang:'fr-FR',voiceURI:'a'},{name:'Daniel',lang:'en-GB',voiceURI:'d'}]; }, resume(){}, pause(){}, addEventListener(){}, removeEventListener(){}, paused:false, pending:false };
 Object.defineProperty(proto,'speaking',{configurable:true,get(){return !!cur}});
 Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,writable:true,value:U}); Object.defineProperty(window,'speechSynthesis',{configurable:true,writable:true,value:Object.create(proto)});
})();"""
VEILLE = """()=>{ const N=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/flight level/g,'fl').replace(/\\b([a-z]) (?=[a-z]\\b)/g,'$1').replace(/[^a-z0-9]+/g,' ').trim();
  const vis=e=>{ if(!e||e.hidden) return false; const c=getComputedStyle(e), r=e.getBoundingClientRect(); return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.15&&r.width>4; };
  window.__AV=[]; let prev={}, der={};
  setInterval(()=>{ const T={}; ['ps-nar','ps-eq','ps-conv','ps-st','atcsub','ps-introv'].forEach(i=>{ const e=document.getElementById(i); if(vis(e)) T[i]=N(e.textContent); });
    const o=window.__EC, now=performance.now();
    if(o&&o.vol>0&&now-o.a>350&&o.t.trim()&&!document.hidden){ const m=N(o.t).split(' ').filter(w=>w.length>3), tout=Object.values(T).join(' '), k=m.length?m.filter(w=>tout.indexOf(w)>=0).length/m.length:1; o.n++; if(k>=0.6) o.vu++; else if(!o.sans){ const q=document.getElementById('atcsub'); o.sans=[Math.round(now-o.a),q&&q.hidden,q&&q.textContent.slice(0,60),Object.keys(T).join()]; } }
    /* un texte de dialogue qui change doit être en train d'être dit */
    ['ps-nar','ps-conv'].forEach(i=>{ const x=T[i], revu=x&&x===der[i]; /* même texte, masqué un instant par un panneau : il a déjà été contrôlé à son arrivée */ if(x) der[i]=x; if(x&&x!==prev[i]&&!revu){ const t0=now, tx=x; setTimeout(()=>{ if(prev[i]!==tx) return;   /* étape changée : le texte a été retiré avec la voix */ const e=window.__EC, L=e?[e]:[]; const d=__DITS.filter(z=>z.a>=t0-1500&&z.a<=t0+900).concat(L); const m=tx.split(' ').filter(w=>w.length>4); const bon=d.some(z=>{ const s=N(z.t).split(' ').filter(w=>w.length>4); return !s.length||s.filter(w=>tx.indexOf(w)>=0).length/s.length>=0.5; }); if(!bon&&__AV.length<20) __AV.push([i,tx.slice(0,120)]); },900); } prev[i]=x; }); },60); }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    for ac in sys.argv[1:] or ['a320', 'c172', 'h125']:
        c = b.new_context(viewport={'width': 1000, 'height': 640}); c.add_init_script(FAUX); g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
        g.goto(f'{U}/#/simulateur/go:{ac}:{MI[ac] or "full-fw"}:guide'); f = None
        for _ in range(240):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!window.__PS_RETOUR__"): break
            except Exception: pass
        E = f.evaluate; E("()=>{ try{ SND.unlock&&SND.unlock(); }catch(e){} SND.on=true; ATC.voice=true; paused=false; renderer.render=function(){}; }"); E(VEILLE); g.wait_for_timeout(14000)   # présentation du vol
        n = E("GD.steps.length"); L = [x for x in range(1, n - 1)]; pas = max(1, len(L) // 7)
        for j, k in enumerate(L[::pas]):
            if j == 2: E("()=>{ try{ __PS_METEO_APPLY__('orage') }catch(e){} }")
            if j == 4: E("()=>{ try{ __PS_METEO_APPLY__('neige') }catch(e){} }")
            E(f"()=>{{ try{{ if(__PS_ENQ__.rep) __PS_RETOUR__.aller({k},'guide'); else JUMP({k},'guide'); }}catch(e){{}} }}"); g.wait_for_timeout(6500)
            # trois voix demandées à la fois : cabine, radio, équipage. Chacune doit être écrite quand elle est dite.
            E("()=>{ try{ SND.say('pnc','Mesdames et messieurs, nous traversons une zone agitée, regagnez vos places.',{sub:'Annonce cabine'}); atcLog('ATC',ATC.curSt||null,'Speedbird two four, continue present heading, report established.','Continuez au cap actuel.'); speak('Speedbird two four, continue present heading, report established.'); }catch(e){} }"); g.wait_for_timeout(9000)
        # conversation vue de l'extérieur, et réaction à la météo : le texte n'est jamais écrit avec une voix coupée
        E("()=>{ __PS_CONV__.stop('essai'); speechSynthesis.cancel(); __PS_NAR_STOP__(); paused=false; setView('ext'); window.__D0=__DITS.length; __PS_CONV__.run({where:'Essai dehors',pair:[{n:'A',sex:'f',lab:'Une passagère',vol:0.8},{n:'B',sex:'m',lab:'Un passager',vol:0.8}],lines:[[0,'Regarde la neige sur les ailes.'],[1,'Ils vont les dégivrer avant de partir.']]}); }")
        for _ in range(130):
            g.wait_for_timeout(500)
            if E("__DITS.slice(__D0).filter(o=>/neige sur les ailes|dégivrer avant/.test(o.t)&&o.b).length>=2"): break
        x = E("__DITS.slice(__D0).filter(o=>/neige sur les ailes|dégivrer avant/.test(o.t)).map(o=>o.vol)"); print('OK   ' if len(x) == 2 and min(x) > 0 else 'ÉCHEC', f'{ac} : vue de l\'extérieur, la conversation écrite est aussi prononcée', x, flush=True); None if len(x) == 2 and min(x) > 0 else ko.append('dehors')
        d = E("__DITS.filter(o=>o.b&&o.vol>0&&o.t.trim()&&o.n>5)"); mq = [x for x in d if x['vu'] / x['n'] < 0.8]
        muet = E('__PS_SON__.muet'); print(ac, 'muet' if muet else 'voix', len(d), 'phrases dites :', {k: sum(1 for x in d if x['c'] == k) for k in {x['c'] for x in d}}, flush=True)
        ok = lambda c, m, dd='': (print('OK   ' if c else 'ÉCHEC', m, '' if c else dd, flush=True), None if c else ko.append(m))
        ok(len(d) > 8, f'{ac} : des phrases sont dites', len(d)); ok(not mq, f'{ac} : chaque phrase dite est écrite pendant qu\'elle est dite', [(x['c'], x['t'][:70], round(x['vu'] / x['n'], 2), x.get('sans')) for x in mq[:8]])
        av = E("__AV"); ok(not av, f'{ac} : aucun texte affiché avant ou sans sa voix', av[:6]); ok(not er and not E("__PS_SON__.err"), f'{ac} : aucune erreur', (er[:3], E("__PS_SON__.err"))); c.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
