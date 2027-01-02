"""Documents de départ figés pendant le vol ; imprévus et incidents dans une fiche à part, puis dans le rapport de fin de vol (auteur, 26/12/2026 17:05). python3 tests/e2e_documents_vol.py [avions]"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); ok = ko = 0
PAR = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 'c172': 'full-c172', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw'}
def t(c, m):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, flush=True)
with sync_playwright() as p:
    for a in sys.argv[1:] or list(PAR):
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 1000, 'height': 760}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(f'{U}/#/simulateur/go:{a}:{PAR[a]}:guide'); g.wait_for_timeout(8000); f = [x for x in g.frames if x != g.main_frame][0]; f.wait_for_function("([a,m])=>window.__PS_RECAP__&&__PS_RECAP__.v&&__PS_RECAP__.v.ac===a&&window.DOCS&&DOCS.D.maj&&window.__PS_WXMOD__&&ACK===a&&MI===MISSIONS[m]", arg=[a, PAR[a]]); E = f.evaluate
        G = "k=>{ const r=DOCS.D[k].gen(DOCS.ctx()); return String(r.txt||r.html||'').replace(/<[^>]+>/g,' '); }"
        g.wait_for_timeout(2500); K = E("()=>['ofp','fpl','route','fuel','loadsheet','perf','app','metar','temsi','wintem','vents','notam','techlog'].filter(k=>DOCS.D[k])"); D0 = {k: E(G, k) for k in K}
        t('restent valables' in E(G, 'maj'), f'{a} : avant tout imprévu, fiche vide')
        E("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); const d=APTS[MI.dest], s=APTS[DOCS.ctx().dep]||d; S.lat=(s.lat+d.lat)/2+0.02; S.lon=(s.lon+d.lon)/2; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+(A.kind==='rw'||ACK==='c172'?500:9000); S.V=A.kind==='rw'||ACK==='c172'?50:230; paused=false; }"); g.wait_for_timeout(2500)
        n = E("()=>{ const M=__PS_WXMOD__; M.imprevu(M.IMP[0][0]); return M.IMP[0][1]; }"); g.wait_for_timeout(600); vu0 = E("()=>/inscrit dans la fiche/i.test(document.body.innerText)"); g.wait_for_timeout(2900); o = E(G, 'maj')
        t(n in o and '1 événement ' in o, f'{a} : un imprévu ({n}) → inscrit dans la fiche tout de suite')
        vu = vu0
        for _ in range(24):      # l'avis reste quelques secondes : on regarde souvent
            vu = vu or E("()=>/imprévus et incidents \\(1\\)|inscrit dans la fiche/i.test(document.body.innerText)")
            if vu: break
            g.wait_for_timeout(250)
        t(vu, f"{a} : le pilote est averti à l'écran")
        m = E("()=>{ const M=__PS_WXMOD__; M.imprevu(M.IMP[1][0]); const f=FAILS.find(x=>/^M|Moteur/.test(x.g))||FAILS[0]; FAIL[f.id]=1; return [M.IMP[1][1],f.n]; }"); g.wait_for_timeout(3500); L = {k: E(G, k) for k in K}
        mq = [k for k in K if L[k] != D0[k]]; t(not mq, f'{a} : trois événements, les {len(K)} documents du départ restent identiques {mq}')
        r = E(G, 'maj'); t(all(q in r for q in [n] + m) and 'Distance restante' in r and 'Carburant à bord' in r and 'NaN' not in r and 'undefined' not in r, f'{a} : fiche complète, distance, temps et carburant recalculés')
        alt = E("()=>{ const k=Object.keys(APTS).find(k=>k!==MI.dest&&k!==DOCS.ctx().dep&&!APTS[k].heli&&(APTS[k].rw||[]).length); MI.dest=k; return k; }"); g.wait_for_timeout(3000); r = E(G, 'maj'); t('Déroutement' in r and alt in r, f'{a} : déroutement vers {alt} inscrit'); r = E(G, 'rapport'); t(all(q in r for q in [n] + m) and 'décidé' in r and 'Déroutement' in r and 'pas terminé' in r, f'{a} : rapport de fin de vol, vécu et décisions'); t(E(G, 'ofp') == D0['ofp'], f'{a} : le plan de vol du départ ne change pas après le déroutement')
        E("()=>DOCS.open('maj')"); g.wait_for_timeout(900)
        if CAP: g.screenshot(path=f'{CAP}/maj_{a}.png')
        E("()=>__PS_ORDRE__()"); h = c.new_page(); h.goto(f'{U}/#/cours/aeronef/{a}/ordre:0:dossier'); h.wait_for_selector('.ae-vol'); t(n in h.inner_text('section.ae'), f'{a} : le cours « ordre réel » montre les modifications de ce vol')
        t(not er and not E('__PS_RECAP__.err'), f"{a} : aucune erreur {er[:1]} {E('__PS_RECAP__.err')[:200]}"); b.close()
print(f'\n{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
