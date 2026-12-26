"""Vol simulé A320 New York ⇄ Paris avec escale à Gander : carburant possible, mention visible, plein, second vol, décollage et arrivée. python3 tests/e2e_escale.py"""
import json, os, sys
from playwright.sync_api import sync_playwright
T3 = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); ok = ko = 0
def t(c, m, d=''):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
def pret(g, mi, ac='a320'):
    for _ in range(140):
        g.wait_for_timeout(700); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f.evaluate("([m,a])=>!!window.__PS_ESC__&&!!window.__PS_RECAP__&&!!window.DOCS&&!!DOCS.D.ofp.__esc&&MI===MISSIONS[m]&&ACK===a&&(!MI.full||GD.steps.length>10)&&!paused|0", [mi, ac]) is not None and f.evaluate("m=>MI===MISSIONS[m]", mi): break
        except Exception: pass
    g.wait_for_timeout(3000); f.evaluate("()=>{const q=document.querySelector('#ps-prep [data-close]');if(q)q.click();const b=document.getElementById('brief');if(b)b.hidden=true}"); return f
def saute(g, f, re):
    i = f.evaluate("r=>GD.steps.findIndex(s=>new RegExp(r).test(s.t))", re); f.evaluate("i=>JUMP(i,'guide')", i)
    for _ in range(60):
        g.wait_for_timeout(700)
        if f.evaluate("i=>GD.i===i&&!window.FF", i): break
    g.wait_for_timeout(1500); return i
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for l, h, A, B, but, ap in ((900, 640, 'full-fw', 'full-fw-2', 'Paris', 'LFPG'), (412, 860, 'full-fw-ret', 'full-fw-ret-2', 'New York', 'KJFK')):
        c = b.new_context(viewport={'width': l, 'height': h}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=T3, content_type='application/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(120000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:a320:{A}:guide'); f = pret(g, A); E = f.evaluate
        cap = lambda k: CAP and g.screenshot(path=f'{CAP}/escale_{A}_{k}.png')
        t(E("()=>MI.dest==='CYQX'&&!LS.short&&LS.ok.tow&&LS.ok.lw&&LS.ok.zfw&&LS.ok.cg&&LS.block<=18730"), f'{A} : devis dans les limites', E("()=>JSON.stringify([LS.block,LS.ok,LS.tow])"))
        t(E("()=>/VOL SIMULÉ/.test((document.getElementById('ps-simu')||{}).textContent)&&/VOL SIMULÉ/.test(GD.steps[0].txt)&&/VOL SIMULÉ/.test(DOCS.D.ofp.gen(DOCS.ctx()).txt)"), f'{A} : « vol simulé » à l\'écran, au briefing et sur le plan de vol')
        E("()=>__PS_ESC__.expliquer()"); g.wait_for_timeout(300); cap('1_explication'); r = E("()=>{const o=document.getElementById('ps-simud'),q=o.getBoundingClientRect(),x=[o.innerText,q.left>=0&&q.right<=innerWidth&&q.top>=0&&q.bottom<=innerHeight];o.querySelector('button').click();return x}"); t(r[1] and 'A321LR' in r[0] and 'A320' in r[0], f'{A} : explication lisible, dans l\'écran')
        s = E("()=>ATC.seq.map(x=>x.k+':'+x.st)"); t(any('YQX_TWR' in x for x in s) and not any('PARIS' in x and x.startswith('pa') for x in s), f'{A} : le contrôle suit la route vers Gander', str(s))
        i = saute(g, f, 'Après l.atterrissage'); f0 = E("()=>S.fuel"); t(E("()=>S.onGround&&gcKm(S.lat,S.lon,APTS.CYQX.lat,APTS.CYQX.lon)<6") and f0 < 7000, f'{A} : posé à Gander, reste {round(f0)} kg')
        saute(g, f, 'Escale à Gander'); g.wait_for_timeout(1500); v = E("()=>[GD.steps[GD.i].items.map(x=>!!x[1]()),S.fuel,__PS_ESC__.besoin().total]"); t(v[1] < v[2] and not v[0][3], f'{A} : à l\'escale, plein encore à faire ({round(v[1])} sur {v[2]} kg)')
        E("()=>{GD.steps[GD.i].items.slice(0,3).forEach(x=>x[2]())}"); g.wait_for_timeout(4000); w = E("()=>S.fuel"); t(w > v[1], f'{A} : la jauge monte ({round(v[1])} → {round(w)} kg)'); cap('2_plein')
        E("()=>GD.steps[GD.i].items[3][2]()"); g.wait_for_timeout(1500); t(E("()=>GD.steps[GD.i].items.every(x=>x[1]())&&Math.abs(S.fuel-__PS_ESC__.besoin().total)<5"), f'{A} : plein terminé')
        E("()=>{if(GD.i<GD.steps.length-1)goStep(GD.i+1)}"); g.wait_for_timeout(9000); t(E("()=>GD.i===GD.steps.length-1&&!__PS_SORTIE__.ph&&!__PS_SORTIE__.n&&!__PS_EMB__.E.debHow"), f'{A} : personne ne descend pendant l\'escale', E("()=>JSON.stringify([GD.i,__PS_SORTIE__.ph,__PS_SORTIE__.n,__PS_EMB__.E.debHow])")); cap('3_suite')
        E("()=>document.querySelector('.ps-suite').click()"); f = pret(g, B); E = f.evaluate
        t(E("d=>MI.dep==='CYQX'&&MI.dest===d&&!LS.short&&LS.block<=18730&&LS.ok.tow&&LS.ok.lw&&LS.ok.cg", ap), f'{B} : second vol lancé, carburant possible', E("()=>JSON.stringify([LS.block,LS.ok,LS.tow,LS.lw])"))
        t(E("()=>S.onGround&&!S.eng[0]&&SYS.apuAvail&&!SYS.bat1&&SYS.ir1==='NAV'&&__PS_EMB__.E.done.pax&&!GD.steps.some(s=>/Embarquement|batteries|inertielles/.test(s.t))"), f'{B} : avion sous tension, voyageurs déjà à bord')
        s = E("()=>ATC.seq.map(x=>x.st+' '+x.k)"); t(any('YQX_TWR to' in x for x in s) and any(('BREST' if ap == 'LFPG' else 'ZNY') in x for x in s), f'{B} : contrôle de Gander puis {but}', str(s))
        saute(g, f, 'Démarrage du moteur 1'); t(E("()=>!S.eng[0]&&S.eng[1]&&S.fuel>LS.block*0.95"), f'{B} : redémarrage, un moteur après l\'autre'); cap('4_redemarrage')
        saute(g, f, 'Before Takeoff'); d = E("()=>[S.eng[0]&&S.eng[1],S.onGround,gcKm(S.lat,S.lon,48.9484,-54.5602)]"); t(d[0] and d[1] and d[2] < 0.6, f'{B} : aligné piste 21 à Gander', str(d)); cap('5_decollage')
        saute(g, f, 'Croisière'); t(E("()=>!S.onGround&&S.fuel>2800&&S.fuel<18000"), f'{B} : en croisière'); cap('6_croisiere')
        saute(g, f, "^Atterrissage"); t(E("d=>gcKm(S.lat,S.lon,APTS[d].lat,APTS[d].lon)<40&&S.fuel>2500", ap), f'{B} : en finale à {but}'); cap('7_finale')
        saute(g, f, 'Mission terminée'); t(E("d=>S.onGround&&gcKm(S.lat,S.lon,APTS[d].lat,APTS[d].lon)<8", ap), f'{B} : arrivé à {but}')
        x = E("()=>[__PS_ESC__.err,__PS_SAUT__.err]"); t(not er and not any(x), f'{A} : aucune erreur', str([er[:3], x])); 
        if os.environ.get('DUMP') and A == 'full-fw': json.dump(E("()=>{const o={};for(const k in MISSIONS){const m=MISSIONS[k];if(!m.simule&&!/^(jfk-cdg|cdg-jfk)$/.test(k))continue;const q={};for(const z in m)if(typeof m[z]!=='function')q[z]=m[z];q.start=m.start();o[k]=q}return o}"), open(os.environ['DUMP'], 'w'), ensure_ascii=False)
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
