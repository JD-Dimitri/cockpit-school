"""Visages et vie des personnages (29/12/2026) : même personne de loin et de près, paupières, sourire et émotions selon la situation, visages d'enfant,
mouvements des passagers assis, dormeurs sous leur plaid la nuit ; la vie à bord (service, toilettes) reste active.
Usage : FRONT_URL=http://localhost:PORT/ python3 tests/e2e_visages.py [a320 b777]"""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); VOLS = {'a320': 'full-fw', 'b777': 'full-777-af'}
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac in (sys.argv[1:] or ['a320']):
        c = b.new_context(viewport={'width': 640, 'height': 420}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('sim-leg','off')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(200000); errs = []; g.on('pageerror', lambda e: errs.append(str(e)[:200])); g.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' and 'shader' in m.text.lower() else None)
        g.goto(URL.rstrip('/') + f'/#/simulateur/go:{ac}:{VOLS[ac]}:free'); f = None
        for _ in range(200):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&GD.steps.length>3&&!!window.__PS_VISAGE__"): break
            except Exception: pass
        print('—', ac); g.wait_for_timeout(3000)
        f.evaluate("()=>{JUMP(GD.steps.findIndex(s=>/Croisière/.test(s.ph+s.t)),'guide');const d=new Date(simMs);simMs=Date.UTC(d.getUTCFullYear(),5,21,Math.round((1-S.lon/15+24)%24),0);setView('cab')}")
        for _ in range(80):
            g.wait_for_timeout(1500)
            if f.evaluate("()=>Object.keys(__PS_CAB2__.art||{}).length>8"): break
        r = f.evaluate("""()=>{const C=__PS_CAB2__,HU=__PS_HUMAN__,bad=[];let n=0;for(const id in C.art){const h=C.art[id],p=C.list.find(q=>q.id===id);if(!p)continue;n++;const f=/f$/.test(p.k),e=/^c/.test(p.k),s=h.obj.userData.graine;let c=null;h.obj.traverse(o=>{if(o.userData.body&&o.material.userData.cols)c=o.material.userData.cols.map(x=>x.getHex())});const T=HU.teintes(s,f,false,false,e),w=[T.top,T.pants,T.skin,T.shoes];if(!c||w.some((x,i)=>x!==c[i]))bad.push(id)}
          return {n,bad,vie:!!(window.__PS_VIE__&&__PS_VIE__.startService&&__PS_VIE__.spawn),nuit:__PS_SIEGES__.nuit(),dort:C.list.filter(p=>p.s.quoi==='dort').length,plaid:C.list.filter(C.sousPlaid).length,tot:C.list.filter(C.couvert).length,enf:C.list.filter(p=>/^c/.test(p.k)&&C.couvert(p)).length}}""")
        check(f"mêmes teintes de loin et de près ({r['n']} personnes proches)", r['n'] > 8 and not r['bad'], r['bad'][:4])
        check('la vie à bord (service, toilettes) reste active', r['vie'])
        check(f"la nuit : {r['dort']} dormeurs, {r['plaid']} sous un plaid, {r['tot']} entièrement couverts, aucun enfant couvert", r['nuit'] and r['dort'] > 0 and 0 < r['tot'] < r['plaid'] and not r['enf'], r)
        r = f.evaluate("""()=>{const HU=__PS_HUMAN__,V=__PS_VISAGE__,o={};for(const [n,x] of [['femme',{sex:'f',seed:.3}],['homme',{sex:'m',seed:.3}],['fille',{sex:'f',seed:.3,child:1}],['garcon',{sex:'m',seed:.3,child:1}]]){const h=HU.make(x);if(!h||!h.vis){o[n]=null;continue}let hair=0;h.obj.traverse(q=>{if(q.isMesh)hair++});
            const J=(u)=>{Object.assign(h.obj.userData,u);return V.humeur(h,performance.now())};const calme=J({sleep:false,activity:'calme'}),dort=J({sleep:true}),acc=J({sleep:false,activity:'accueil'});h.brace=true;const peur=J({});h.brace=false;h.dial={role:'parle',k:1,emo:{n:'contentement',k:1}};const parle=J({activity:'calme'});h.dial=null;
            let max=0,cl=V.stats.clins;for(let k=0;k<600;k++){V.frame(h,1/60);max=Math.max(max,h.vis.E2.x)}o[n]={dort:dort.pau,acc:acc.sou,peur:peur.peu,parle:parle.sou,max,cl:V.stats.clins-cl,cle:Object.keys(V.GEO).length};HU.drop(h)}o.err=V.err;return o}""")
        for n in ('femme', 'homme', 'fille', 'garcon'):
            x = r[n]; check(f'{n} : cligne des yeux ({x and x["cl"]} fois en 10 s), dort les yeux fermés, sourit à l\'accueil, a peur en position de sécurité, sourit en parlant content', x and x['cl'] >= 2 and x['max'] > .9 and x['dort'] == 1 and x['acc'] >= .7 and x['peur'] >= .9 and x['parle'] >= .7, x)
        A = "()=>{const C=__PS_CAB2__,o={},v=new THREE.Vector3();for(const id in C.art){const h=C.art[id];let b=null;h.obj.traverse(q=>{if(q.isBone&&q.name==='Head')b=q});if(!b||C.list.find(p=>p.id===id).s.quoi==='dort')continue;v.set(0,0,1).transformDirection(b.matrixWorld);o[id]=v.toArray()}return o}"
        a = f.evaluate(A); m = {}
        for _ in range(6):
            g.wait_for_timeout(2500); q = f.evaluate(A)
            for i in a:
                if i in q: m[i] = max(m.get(i, 0), sum((x - y) ** 2 for x, y in zip(a[i], q[i])) ** .5)
        check(f'les passagers éveillés bougent la tête ({sum(v > .03 for v in m.values())} sur {len(m)} en 15 s)', m and sum(v > .03 for v in m.values()) >= .7 * len(m), m)
        e = f.evaluate("()=>[__PS_VISAGE__.err,__PS_MVT__.err,__PS_CORPS__.err,__PS_VIE__.err]"); check('aucune erreur', not errs and not any(e), (errs[:2], e)); c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
