"""Mains : démonstration de sécurité (les deux mains ne se traversent jamais) et équipage de conduite (poignet plié de 30° au plus sur une commande).
Mesure sur les os des mains pendant toute la démonstration. Servir frontend/dist sur 8766 (FRONT_URL) : python3 tests/e2e_mains.py [avions]"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
PAR = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
AV = sys.argv[1:] or list(PAR); ok = ko = 0
SEG = """(h)=>{const V=()=>new THREE.Vector3(),pt=s=>{const o=[];h.obj.traverse(b=>{if(b.isBone&&new RegExp('^(hand|index_0[123]|middle_0[123]|ring_0[123]|pinky_0[123]|thumb_0[123])_'+s+'$').test(b.name))o.push(b.getWorldPosition(V()))});return o};h.obj.updateMatrixWorld(true);const a=pt('l'),b=pt('r');let m=9;a.forEach(p=>b.forEach(q=>m=Math.min(m,p.distanceTo(q))));return m}"""
def check(c, m):
    global ok, ko
    if c: ok += 1; print('OK  ', m)
    else: ko += 1; print('ÉCHEC', m)
with sync_playwright() as p:
    for a in AV:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 800, 'height': 500})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); pg.goto(f'{FRONT}/#/simulateur/go:{a}:{PAR[a]}:guide'); pg.wait_for_timeout(9000); g = [f for f in pg.frames if f != pg.main_frame][0]; g.wait_for_function("window.__PS_SECU__&&window.__PS_PIL__&&window.__PS_HUMAN__&&typeof GD!=='undefined'", timeout=90000); E = g.evaluate
        E("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); document.getElementById('menu').hidden=true; __PS_HUMAN__.load(); }"); g.wait_for_function('__PS_HUMAN__.ready()', timeout=90000)
        if a in ('a320', 'a330', 'a350', 'b777'):
            E("()=>setView('cab')"); pg.wait_for_timeout(5000)
            for _ in range(20):
                if E("()=>__PS_SECU__.lancer()"): break
                pg.wait_for_timeout(2000)
            r = E("()=>[__PS_SECU__.debuts,__PS_SECU__.etapes]"); pire = [9, '']
            for i, k in enumerate(r[1]):
                D = (r[0][i + 1] - r[0][i]) if i + 1 < len(r[0]) else 8
                for u in (.05, .2, .35, .5, .65, .8, .92):
                    for w in (260, 260):
                        E(f"()=>{{__PS_SECU__.t0=performance.now()-{(r[0][i] + u * D) * 1000}}}"); pg.wait_for_timeout(w)
                    m = E("()=>{const f=" + SEG + "; return Math.min(...__PS_SECU__.pnc.slice(0,1).map(f))}")
                    if m < pire[0]: pire = [round(m, 3), f'{k} {int(u * 100)} %']
            check(pire[0] >= 0.022, f'{a} : mains de la démonstration jamais l\'une dans l\'autre (écart minimal {pire[0]} m entre os, {pire[1]})')
        E("()=>{ S.onGround=false; S.alt=elevAt(S.lat,S.lon)+(A.kind==='rw'||ACK==='c172'?500:3000); S.V=A.kind==='rw'||ACK==='c172'?52:150; S.eng[0]=S.eng[1]=true; setView('ck'); window.__iv=setInterval(()=>{AP.on=false;S.ph=0;S.th=.03;S.alt=Math.max(S.alt,elevAt(S.lat,S.lon)+300)},50); paused=false; }"); pg.wait_for_timeout(9000)
        # le geste met quelques images à finir : on lit la pose une fois posée (deux lectures égales), au seuil inchangé
        M = 0
        for _ in range(20):
            av, M = M, E("""()=>{const V=()=>new THREE.Vector3(),h=(__PS_POSTE_CREW__.art||{}).fo||(__PS_POSTE_CREW__.art||{}).cap;if(!h||!h.rig||!h.targets)return null;h.obj.updateMatrixWorld(true);const B=h.rig.B,W=n=>B[n].getWorldPosition(V());return ['l','r'].filter(s=>h.prise&&h.prise[s]>0.5).map(s=>[s,Math.round(W('hand_'+s).sub(W('lowerarm_'+s)).angleTo(W('middle_01_'+s).sub(W('hand_'+s)))*57.3)])}""")
            if M is None or M == av: break
            pg.wait_for_timeout(900)
        if M is None: print('     ', a, ': pas de second pilote articulé visible')
        else: check(all(x[1] <= 32 for x in M), f'{a} : poignets naturels sur les commandes {M}')
        b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies'); sys.exit(1 if ko else 0)
