"""Bras des passagers assis au calme : aucun bras tendu devant soi, aucune main dans le dossier de devant.
Mesure sur chaque passager articulé : poignet à 40 cm au plus devant le bassin (hors geste de conversation),
et bout des doigts en deçà du dossier de devant, même entre deux sièges.
Servir frontend/dist sur le port 8766 (FRONT_URL), puis : python3 tests/e2e_bras_passagers.py [avions]"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
PAR = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce'}
AV = sys.argv[1:] or ['a320', 'a330', 'a350', 'b777', 'lj60']
MES = """(()=>{const V=()=>new THREE.Vector3(),A=__PS_CAB2__.art||{},o=[];Object.keys(A).forEach(k=>{const h=A[k];if(!h||!h.rig||h.gest||h.targets||!/^Sitting/.test(h.clip||''))return;const B=h.rig.B;h.obj.updateMatrixWorld(true);
 const L=b=>h.obj.worldToLocal(b.getWorldPosition(V())),p=L(B.pelvis);['l','r'].forEach(s=>{const F=h.rig.furn;let dans=0;if(F){const c=(h.rig.caps['main_'+s]||[])[0];if(c){const q=F.frame.worldToLocal(c.b.clone().sub(c.a).setLength(0.02).add(c.b));dans=F.boxes.some(b=>b.t==='dossier'&&q.x>b.b[0]-0.05&&q.x<b.b[3]+0.05&&q.y>b.b[1]&&q.y<b.b[4]&&q.z>b.b[2]&&q.z<b.b[5])?1:0}}
 o.push([k+s,+(L(B['hand_'+s]).z-p.z).toFixed(3),dans])})});return o})()"""
ok = ko = 0
def check(c, m):
    global ok, ko
    if c: ok += 1; print('OK  ', m)
    else: ko += 1; print('ÉCHEC', m)
with sync_playwright() as p:
    for a in AV:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        c = b.new_context(viewport={'width': 900, 'height': 600})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); pg.goto(f'{FRONT}/#/simulateur/go:{a}:{PAR[a]}:guide'); pg.wait_for_timeout(15000)
        g = [f for f in pg.frames if f != pg.main_frame][0]; E = g.evaluate
        E("()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); document.getElementById('menu').hidden=true; __PS_HUMAN__.load(); S.onGround=false; S.alt=elevAt(S.lat,S.lon)+20000*FT; S.V=200; paused=true; setView('cab'); }")
        for _ in range(60):
            if E("__PS_HUMAN__.ready() && Object.keys(__PS_CAB2__.art||{}).length>3"): break
            pg.wait_for_timeout(1000)
        pg.wait_for_timeout(6000); M = E(MES); loin = [m for m in M if m[1] > 0.40]; dans = [m for m in M if m[2]]
        check(E('ACK') == a and len(M) >= 4, f'{a} : {len(M)} bras mesurés')
        check(not loin, f'{a} : aucun bras tendu vers le siège de devant (plus avancé : {max([m[1] for m in M] or [0])} m) {loin}')
        check(not dans, f'{a} : aucune main dans un dossier {dans}')
        b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies'); sys.exit(1 if ko else 0)
