"""Vol et tour de contrôle : quatre situations, échanges écrits, contrôle qui informe l'équipage à chaque imprévu ou incident, fiche du vol. python3 tests/e2e_tour_controle.py [appareils]"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); ok = ko = 0
PAR = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 'c172': 'full-c172', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'rafale': 'rafale-lfrj-pa'}
def t(c, m):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for a in sys.argv[1:] or list(PAR):
        c = b.new_context(viewport={'width': 900, 'height': 640}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(120000); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(f'{U}/#/simulateur/go:{a}:{PAR[a]}:guide'); f = None
        for _ in range(140):
            g.wait_for_timeout(700); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f.evaluate("([a,m])=>!!window.__PS_TOURC__&&!!window.__PS_SCENES__&&!!window.__PS_RECAP__&&!!__PS_RECAP__.v&&__PS_RECAP__.v.ac===a&&window.DOCS&&!!DOCS.D.maj&&ACK===a&&MI===MISSIONS[m]", [a, PAR[a]]): break
            except Exception: pass
        E = f.evaluate; g.wait_for_timeout(2500); E("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); const b=document.getElementById('brief'); if(b) b.hidden=true; }")
        t(E("()=>!!document.getElementById('b-tourc')"), f'{a} : bouton Tour dans la barre'); E("()=>__PS_TOURC__.ouvrir()")
        for k, sol in (('avant', True), ('croisiere', False), ('arrivee', False), ('apres', True)):
            r = E("(k)=>{ __PS_TOURC__.aller(k, true); return __PS_TOURC__.etape(k); }", k); g.wait_for_timeout(2600); q = E("()=>[GD.i,S.onGround,__PS_TOURC__.lignes.length,document.querySelectorAll('#ps-tc li').length,GD.steps[GD.i].t]")
            t(r >= 0 and q[0] == r and q[1] == sol and q[2] >= 2 and q[3] == q[2], f'{a} « {k} » : étape {q[0]} ({q[4]}), {"au sol" if q[1] else "en vol"}, {q[2]} messages')
            if CAP and a in ('a350', 'h125') and k in ('avant', 'croisiere'): g.screenshot(path=f'{CAP}/tour_{a}_{k}.png')
        E("()=>__PS_TOURC__.aller('croisiere', true)")
        for _ in range(30):
            g.wait_for_timeout(500)
            if E("()=>!S.onGround&&GD.i===__PS_TOURC__.etape('croisiere')"): break
        g.wait_for_timeout(1500); n = E("()=>{ const M=__PS_WXMOD__; M.imprevu(M.IMP[0][0]); return M.IMP[0][1]; }"); g.wait_for_timeout(3500); m = E("()=>{ const f=FAILS.find(x=>/^M|Moteur/.test(x.g)&&(!window.failAvail||failAvail(x)))||FAILS[0]; FAIL[f.id]=1; return f.n; }"); g.wait_for_timeout(1500)
        for _ in range(40):      # le contrôle répond toutes les secondes ; machine lente : on attend sa réponse
            if E("()=>/Terrain le plus proche/.test((__PS_TOURC__.der||{}).ctl||'')"): break
            g.wait_for_timeout(500)
        d = E("()=>{ const r=DOCS.D.maj.gen(DOCS.ctx()); return [String(r.html).replace(/<[^>]+>/g,' '), __PS_TOURC__.der, __PS_TOURC__.err, document.getElementById('ps-tc').innerText]; }")
        t(d[1] and n in d[0] and d[0].count("Le contrôle informe l'équipage") >= 2, f"{a} : imprévu puis incident ({m}), le contrôle informe l'équipage, inscrit dans la fiche"); t('Terrain le plus proche' in d[1]['ctl'] and 'km' in d[1]['ctl'] and 'NaN' not in d[0] + d[3] and 'undefined' not in d[0] + d[3], f"{a} : {d[1]['ctl'][:150]}")
        t(E("()=>![...document.querySelectorAll('body *')].some(e=>e.children.length===0||/Commandant/.test(e.textContent)&&e.textContent.length<400?/Commandant[^:]*: ?« Mayday reçu/.test(e.textContent):false)"), f"{a} : l'équipage ne répète pas la phrase du contrôle à son compte")
        t(('passagers' in d[0].lower()) == (a != 'rafale') or a == 'rafale', f"{a} : {'l équipage informe les passagers' if a != 'rafale' else 'pilote seul'}"); 
        if CAP and a in ('a350', 'h125'): g.screenshot(path=f'{CAP}/tour_{a}_incident.png')
        t(not d[2] and not er, f'{a} : aucune erreur {d[2]} {er[:1]}'); c.close()
    b.close()
print(f'\n{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
