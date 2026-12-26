"""Qui est-ce ? Toucher une personne → nom, siège, document, plan ; toucher une place → caméra sur la personne. Passagers et équipage.
python3 tests/e2e_qui.py [avions] (FRONT_URL, dossier CAPTURES facultatif)"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES')
PAR = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172'}
ok = ko = 0
def t(c, m):
    global ok, ko
    if c: ok += 1; print('OK  ', m, flush=True)
    else: ko += 1; print('ÉCHEC', m, flush=True)
with sync_playwright() as p:
    for a in (sys.argv[1:] or list(PAR)):
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 900, 'height': 640})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(f'{FRONT}/#/simulateur/go:{a}:{PAR[a]}:guide'); g.wait_for_timeout(8000); f = [x for x in g.frames if x != g.main_frame][0]
        f.wait_for_function("([a,m])=>window.__PS_QUI__&&window.__PS_CAB2__&&window.__PS_HUMAN__&&typeof GD!=='undefined'&&GD.steps.length&&ACK===a&&MI===MISSIONS[m]", arg=[a, PAR[a]]); E = f.evaluate; E("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); __PS_HUMAN__.load(); }"); f.wait_for_function('__PS_HUMAN__.ready()')   # attendre le bon appareil : le moteur s'ouvre d'abord sur l'A320
        def cap(n):
            if CAP: g.screenshot(path=f'{CAP}/qui_{a}_{n}.png')
        def toucher(q, marche=False):  # touche la personne la plus visible à l'écran, avec un vrai pointeur
            P = E("""(q)=>{ const b=renderer.domElement.getBoundingClientRect(), n={}, PL=__PS_QUI__.presents(); for(let y=b.top+70;y<b.bottom-60;y+=22) for(let x=b.left+20;x<b.right-20;x+=22){ if(document.elementFromPoint(x,y)!==renderer.domElement) continue; const p=__PS_QUI__.sous(x,y,PL); if(p&&(q==='eq')===p.eq){ const k=p.n; (n[k]=n[k]||[]).push([x,y]); } } const L=Object.entries(n).sort((u,v)=>v[1].length-u[1].length)[0]; const r=L?[L[0],L[1][Math.floor(L[1].length/2)]]:null; if(r&&%s){ for(const k of ['pointerdown','pointerup']) renderer.domElement.dispatchEvent(new PointerEvent(k,{bubbles:true,cancelable:true,clientX:r[1][0],clientY:r[1][1],pointerId:1})); } return r; }""" % ('true' if marche else 'false'), q)
            if marche: g.wait_for_timeout(400); return P and P[0]   # sans carte graphique, l'image met plus d'une seconde : la personne a avancé avant qu'un clic extérieur n'arrive
            if not P: return None
            o = f.frame_element().bounding_box(); g.mouse.click(o['x'] + P[1][0], o['y'] + P[1][1]); g.wait_for_timeout(400); return P[0]
        vol = "()=>{ S.onGround=false; S.alt=elevAt(S.lat,S.lon)+2500; S.V=A.kind==='rw'||ACK==='c172'?50:140; paused=true; }"
        ie = E("()=>GD.steps.findIndex(s=>s.t.startsWith('Embarquement des passagers'))")
        if ie >= 0:   # à l'embarquement : passagers qui marchent, sur la passerelle ou le parking
            E("(i)=>{ window.RSEL=2; goStep(i); __PS_EMB__.finish('crew',true); goStep(i); if(!__PS_EMB__.E.run) __PS_EMB__.start('pax'); __PS_EMB__.watch('pax'); }", ie); n = None
            for _ in range(20):
                g.wait_for_timeout(1500); W = E("()=>__PS_QUI__.presents().filter(p=>!p.eq&&/passerelle|parking/.test(p.lieu)).map(p=>[p.n,p.s,p.lieu])")
                if W: n = toucher('pax', True)
                if n: break
            t(n and f.locator('#ps-qui h3').count() and f.locator('#ps-qui h3').inner_text() == n, f"{a} : à l'embarquement, toucher un passager qui marche affiche son nom ({n})"); cap('0_embarquement')
            if W:
                q = W[-1]; E("()=>{ __PS_QUI__.fermer(); }"); E("(q)=>{ __PS_EMB__.seatMap(q[1]); const g=document.querySelector(`#ps-seatmap [data-s=\"${q[1]}\"]`); g.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); }", q)
                for _ in range(24):   # il peut passer de la passerelle à l'allée à ce moment-là : la caméra le retrouve
                    g.wait_for_timeout(500)
                    if E("(q)=>!!(__PS_QUI__.f&&__PS_QUI__.f.q&&__PS_QUI__.f.q.n===q[0])", q): break
                t(E("(q)=>!!(__PS_QUI__.f&&__PS_QUI__.f.q&&__PS_QUI__.f.q.n===q[0])", q), f"{a} : sa place sur le plan mène à lui {q}"); cap('0_suivi'); E("()=>__PS_QUI__.arret()")
        E(vol); E("()=>setView('cab')"); g.wait_for_timeout(9000); [g.wait_for_timeout(1000) for _ in range(15) if not E("(q)=>!!__PS_QUI__.trouve({n:q.n,s:q.s,eq:true})||/aux commandes/.test(__PS_QUI__.msg||'')", pil)]; n = toucher('pax')
        if not n: print('     ', a, ': aucun passager dans le champ au départ de la vue cabine')
        if n and E('__PS_EMB__.pax().length') and E("__PS_QUI__.presents().some(p=>!p.eq)"):
            t(n and f.locator('#ps-qui h3').count() and f.locator('#ps-qui h3').inner_text() == n, f'{a} : toucher un passager affiche son nom ({n})'); cap('1_passager')
            if f.locator('#ps-qui').count():
                s = f.locator('#ps-qui p b').first.inner_text(); f.locator('#ps-qui [data-q=plan]').click(); g.wait_for_timeout(500)
                t(f.locator('.ps-qui-d tr.s').count() == 1 and n in f.locator('.ps-qui-d tr.s').inner_text(), f'{a} : sa ligne est surlignée dans le document'); t(n in f.locator('#ps-seatmap .info').inner_text(), f'{a} : sa place ({s}) est montrée sur le plan vu du dessus'); cap('2_plan')
                q = E("""()=>{ const L=__PS_EMB__.pax().filter(p=>p.s&&!p.anon), P=__PS_QUI__.presents().filter(p=>!p.eq).map(p=>p.s), v=L.filter(p=>P.includes(p.s)); return v[Math.floor(v.length*0.7)]||L[0]; }""")
                E("(q)=>document.querySelector(`#ps-seatmap [data-s=\"${q.s}\"]`).dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))", q); g.wait_for_timeout(2500); t(E("(q)=>!!(__PS_QUI__.f&&__PS_QUI__.f.q&&__PS_QUI__.f.q.n===q.n)", q) and f.locator('#ps-quiv').count() == 1, f"{a} : toucher une place mène à la personne ({q['n']}, {q['s']})"); cap('3_vue'); E("()=>__PS_QUI__.arret()")
        else: print('     ', a, ': aucun passager au manifeste ou en cabine')
        E("()=>{ const o=document.getElementById('ps-qui'); if(o) o.remove(); const w=document.getElementById('ps-seatmap'); if(w) w.remove(); }")
        r = E("()=>{ const L=__PS_EMB__.crew(); return L.map(p=>[p.n,p.s]); }"); pil = E("()=>{ const L=__PS_EMB__.crew(); return L.find(p=>/copilote|opl/i.test(p.s))||L[0]; }"); E("(q)=>__PS_QUI__.aller({n:q.n,s:q.s,eq:true})", pil); g.wait_for_timeout(9000); [g.wait_for_timeout(1000) for _ in range(15) if not E("(q)=>!!__PS_QUI__.trouve({n:q.n,s:q.s,eq:true})||/aux commandes/.test(__PS_QUI__.msg||'')", pil)]
        if not E("(q)=>!!__PS_QUI__.trouve({n:q.n,s:q.s,eq:true})", pil): t(E("()=>/aux commandes/.test(__PS_QUI__.msg||'')"), f"{a} : pilote non dessiné ({pil['n']}) : l'élève est prévenu que c'est sa place")
        elif E("()=>!!(__PS_POSTE_CREW__.art&&(__PS_POSTE_CREW__.art.fo||__PS_POSTE_CREW__.art.cap))"): t(E("(q)=>!!(__PS_QUI__.f&&__PS_QUI__.f.q&&__PS_QUI__.f.q.n===q.n)", pil), f"{a} : l'équipage aussi ({pil['n']}, {pil['s']})"); cap('4_equipage')
        else: print('     ', a, ': pas de second pilote visible au poste')
        E("()=>__PS_QUI__.arret()"); E("(q)=>__PS_QUI__.plan({n:q.n,s:q.s,eq:true})", pil); g.wait_for_timeout(400); t(f.locator('.ps-qui-d tr.s').count() == 1 and f.locator('.ps-qe,.ps-qp').count() >= min(1, len(r)), f'{a} : document et plan de l\'équipage ({len(r)} membres)'); cap('5_plan_equipage')
        t(not E('__PS_QUI__.err') and not er, f"{a} : aucune erreur {E('__PS_QUI__.err')[:200]} {er[:1]}"); b.close()
print(f'\n{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
