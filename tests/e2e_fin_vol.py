"""Fin de vol (25/12/2026 12:52 et 12:54), 10 aéronefs : passagers puis équipage sortent, poste vide ; chronomètre affichable ; récapitulatif sans puis avec événements ; rappel au vol suivant ;
plus de bandeau peint « 250 · 270 · 35000 · −1000 », en 3D comme en 2D. Usage : python3 tests/e2e_fin_vol.py [aéronefs]"""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); THREE = os.environ.get('THREE_JS', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
M = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
L = sys.argv[1].split(',') if len(sys.argv) > 1 else list(M); n = [0, 0]
def ok(c, m, d=''):
    n[0 if c else 1] += 1; print(('OK    ' if c else 'ÉCHEC ') + m + ('' if c else f' {d}'), flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ac in L:
        c = b.new_context(viewport={'width': 900, 'height': 600}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(f'{URL}#/simulateur/go:{ac}:{M[ac]}:guide'); g.wait_for_timeout(5000)
        f = [x for x in g.frames if x != g.main_frame][0]; f.wait_for_function("window.__PS_RECAP__&&__PS_RECAP__.v&&window.__PS_HUMAN__&&typeof GD!=='undefined'&&GD.steps.length", timeout=120000); g.wait_for_timeout(2000); E = f.evaluate
        E("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); __PS_HUMAN__.load(); __PS_NAR_STOP__(); paused=false; window.FORCE=1; }")
        # chronomètre
        E("__PS_CHRONO__.voir(true)"); g.wait_for_timeout(700); a = E("[document.getElementById('ps-chrono').hidden,__PS_CHRONO__.reel]"); g.wait_for_timeout(1500); r = E("()=>{ const o=[__PS_CHRONO__.reel,/\\d\\d:\\d\\d:\\d\\d/.test(document.querySelector('#ps-chrono b').textContent),!!document.getElementById('b-chrono')]; __PS_CHRONO__.voir(false); return [...o,document.getElementById('ps-chrono').hidden]; }")
        ok(not a[0] and r[0] > a[1] and r[1] and r[2] and r[3], f'{ac} : chronomètre affiché, il avance, il se masque', (a, r))
        # bandeau peint
        if ac != 'rafale':
            E("()=>{ const i=GD.steps.findIndex(s=>/Croisi|Montée|Navigation/.test(s.ph)); if(i>0) JUMP(i,'guide'); setView('ck'); }"); res = []
            for mode in (True, False):
                E("(m)=>{ P3D.on=m; }", mode); g.wait_for_timeout(2600)
                res.append(E("()=>{ let peint=0, fen=0; if(CK3D.G.children[0]) CK3D.G.traverse(o=>{ const q=o.isMesh&&o.geometry.parameters; let v=o.visible,x=o.parent; while(x){ v=v&&x.visible; x=x.parent; } if(q&&Math.abs(q.height-.09)<1e-3&&Math.abs(q.depth-.02)<1e-3&&o.visible) peint++; if(/^fen_/.test(o.name)&&!/cadre/.test(o.name)&&o.visible) fen++; }); return [peint,fen]; }"))
            att = 4 if ac in ('a320', 'a330', 'a350', 'b777') else 0
            ok(all(q[0] == 0 and q[1] >= att for q in res), f'{ac} : aucun bandeau peint, panneau réel, écrans 3D et 2D', res); E("()=>{ P3D.on=true; }")
        # vol sans événement
        d = E("()=>{ const v=__PS_RECAP__.v; __PS_RECAP__.tick(); return [__PS_RECAP__.donnees().normal,__PS_RECAP__.html(__PS_RECAP__.donnees()).includes('Vol normal')]; }"); ok(d == [True, True], f'{ac} : récapitulatif par défaut, sans imprévu', d)
        # événements ajoutés
        E("()=>{ __PS_WXMOD__.mode('instructeur'); __PS_WXMOD__.imprevu('orage-route'); __PS_INC__.on.turb=1; __PS_RECAP__.tick(); if(A.kind==='fw'&&ACK!=='rafale'&&ACK!=='c172'){ AP.on=true; __PS_RECAP__.tick(); AP.alt+=2000; } else SYS.belts='ESSAI'+Date.now(); __PS_RECAP__.tick(); SYS.belts='ON'; __PS_RECAP__.tick(); __PS_URG__.e.medical={k:'medical',propre:1,t0:performance.now()}; __PS_RECAP__.tick(); }")
        d = E("()=>{ const q=__PS_RECAP__.donnees(), h=__PS_RECAP__.html(q); return [q.normal,q.imp.length,q.inc.length,q.pan.length,q.imp[0]&&q.imp[0].mes.length,h.includes('Un orage se forme'),h.includes('Turbulence'),h.includes('Urgence médicale'),h.includes('Mesures prises'),h.includes('À faire pour le vol suivant'),q.suite.length]; }")
        ok(d[0] is False and d[1] == 1 and d[2] >= 1 and d[3] == 1 and d[4] >= 1 and all(d[5:10]) and d[10] >= 4, f'{ac} : imprévu, incident et urgence cités, avec mesures et suites', d)
        E("()=>{ __PS_WXMOD__.annuler('imp',null,0); __PS_WXMOD__.annuler('inc',null,0); __PS_URG__.fin(); window.FORCE=1; const k=GD.steps.findIndex(s=>s.emb==='deb'); JUMP(k>=0?k:GD.steps.length-1,'guide'); }"); g.wait_for_timeout(2500)
        s = E("[__PS_SORTIE__.ph,S.onGround,Math.abs(S.V)]"); E("()=>{ if(!S.onGround){ S.onGround=true; S.alt=elevAt(S.lat,S.lon); } S.V=0; S.ve=S.vn=S.vu=0; S.pbrake=true; }")
        for _ in range(45):
            if E("__PS_SORTIE__.ph") not in ('', 'voyageurs'): break
            g.wait_for_timeout(5000)
        s = E("()=>[__PS_SORTIE__.n,__PS_SORTIE__.total,__PS_SORTIE__.ph,(__PS_CAB2__&&__PS_CAB2__.list||[]).filter(p=>!__PS_BOARDING__.hidden(p.id)).length]"); ok(s[0] == s[1] and s[2] and s[3] == 0, f'{ac} : {s[1]} voyageurs sortis, cabine vide', s)
        E("()=>{ window.FORCE=1; if(GD.i<GD.steps.length-1) goStep(GD.steps.length-1); setView('ck'); }")
        for _ in range(20):
            if E("__PS_SORTIE__.ph") == 'vide': break
            g.wait_for_timeout(2000)
        g.wait_for_timeout(800); s = E("()=>[__PS_SORTIE__.ph,!!(__PS_HUB__.crew.g&&__PS_HUB__.crew.g.visible),(__PS_SORTIE__.eq||[]).length]"); ok(s[0] == 'vide' and not s[1] and s[2] > 0, f'{ac} : équipage sorti, poste vide', s)
        E("()=>{ window.FORCE=1; goStep(GD.steps.length); }")
        for _ in range(30):
            g.wait_for_timeout(500)
            if E("!!document.getElementById('ps-recap')"): break
        s = E("()=>{ const r=document.getElementById('ps-recap'); return [!!r,r&&r.innerText.includes('Récapitulatif du vol'),!!localStorage.getItem('ps-suite-'+ACK),__PS_CHRONO__.fin]; }"); ok(s == [True, True, True, 1], f'{ac} : récapitulatif affiché à la fin du parcours', s)
        E("()=>{ document.querySelector('#ps-recap [data-r=x]').click(); __PS_RECAP__.rappel(); }"); s = E("()=>{ const q=document.getElementById('ps-recap-b'); const t=q&&q.textContent; if(q) q.click(); return [t,(document.getElementById('ps-recap')||{innerText:''}).innerText.slice(0,80)]; }"); ok(s[0] and 'précédent' in s[0] and 'Suites du vol précédent' in s[1], f'{ac} : rappel au début du vol suivant', s)
        v = E("[__PS_RECAP__.err,__PS_SORTIE__.err,__PS_CHRONO__.err||'']"); ok(not er and not any(v), f'{ac} : aucune erreur', (er[:2], v)); c.close()
    b.close()
print(f'BILAN fin de vol : {n[0]}/{sum(n)}'); sys.exit(1 if n[1] else 0)
