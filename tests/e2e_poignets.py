"""Non-régression : geste anormal de la main droite relevée (GO_REALISTIC_SHAPES § 12, § 27).

Cause racine corrigée le 23/12/2026 (corps.ts, reach) : la cinématique inverse redonnait à la main son orientation dans le monde
après avoir déplacé le bras ; pour une main posée (cuisse, mains jointes, sécurité, conversation), le poignet se cassait.
Mesure : angle entre l'avant-bras (coude → poignet) et la main (poignet → base du majeur), signé vers le haut du corps,
pour chaque passager assis de la cabine A320, sur plusieurs instants. Avant correction : main droite 79° en moyenne, 142° au maximum.

Usage : python3 tests/e2e_poignets.py   (serveur local 8766, THREE_PATH vers three.min.js r128)
"""
import os, sys
from playwright.sync_api import sync_playwright

URL = os.environ.get('URL', 'http://localhost:8766/')
THREE = os.environ.get('THREE_PATH', 'frontend/node_modules/three/build/three.min.js')
MAX_EXT = 45      # extension du poignet admise pour une main posée (degrés)
MAX_ASYM = 15     # écart droite - gauche admis (degrés)

ANG = """(()=>{ const out=[]; for(const h of __PS_HUMAN__.H.mix){ if(h.obj.userData.seatFloor==null||!h.obj.parent) continue; const B={}; h.obj.traverse(o=>{ if(o.isBone) B[o.name]=o; });
  if(!B.middle_01_r||!B.middle_01_l) continue; h.obj.updateMatrixWorld(true); const W=b=>b.getWorldPosition(new THREE.Vector3());
  const a=sd=>{ const lo=W(B['lowerarm_'+sd]), ha=W(B['hand_'+sd]), mi=W(B['middle_01_'+sd]); const f=ha.clone().sub(lo).normalize(), g=mi.clone().sub(ha).normalize();
    const up=new THREE.Vector3(0,1,0).transformDirection(h.obj.matrixWorld); return Math.acos(Math.max(-1,Math.min(1,f.dot(g))))*57.3*Math.sign(g.clone().sub(f).dot(up)); };
  out.push({id:h.obj.userData.seat, clip:h.clip||'', r:a('r'), l:a('l')}); } return out; })()"""

checks = []
def check(name, ok, detail=''):
    checks.append(bool(ok)); print(('✔ ' if ok else '✘ ') + name + ('' if ok or not detail else ' — ' + detail))

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 1280, 'height': 800})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a320:full-fw:free'); fr = None
    for _ in range(120):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("typeof GD!=='undefined'&&GD.steps&&GD.steps.length>0"): break
        except Exception: pass
    fr.evaluate("setView('cab')"); pg.wait_for_timeout(12000)
    S = []
    for i in range(4):
        S += fr.evaluate(ANG); pg.wait_for_timeout(2000)
    check('passagers assis mesurés (4 instants)', len(S) >= 20, str(len(S)))
    worst_r = max((x['r'] for x in S), default=0); worst = max((abs(x['r'] - x['l']) for x in S), default=0)
    check(f'main droite : extension ≤ {MAX_EXT}° pour une main posée', worst_r <= MAX_EXT, f'{worst_r:.0f}°')
    check(f'mains gauche et droite symétriques (écart ≤ {MAX_ASYM}°)', worst <= MAX_ASYM, f'{worst:.0f}°')
    check(f'main gauche : extension ≤ {MAX_EXT}°', max((x['l'] for x in S), default=0) <= MAX_EXT)
    check('aucune erreur JavaScript', not errs, '; '.join(errs[:2]))
    b.close()
print(f'{sum(checks)}/{len(checks)} vérifications')
sys.exit(0 if all(checks) else 1)
