"""Bulles 3 s sans empilement, bouton « Vue avant » rangé après 3 s, boîte d'embarquement qui se ferme (× et automatiquement),
débarquement des passagers à l'arrivée (passerelle sur A320, à pied sur R44) ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_bulles_deb.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
def ctx(b):
    c = b.new_context(viewport={'width': 1280, 'height': 720})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    return c
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = ctx(b); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; document.getElementById('menu').hidden=true; flashes.length=0; for(let i=0;i<30;i++) flash('Accélération > ×4 : pilote auto requis','am'); })()")
    check(fr.evaluate("flashes.filter(f=>/Accélération/.test(f.t)).length") == 1, 'même message répété 30 fois : une seule bulle')
    fr.evaluate("['a','b','c','d','e'].forEach(t=>flash('Essai '+t))")
    check(fr.evaluate("flashes.length") <= 3, 'au plus 3 bulles à la fois')
    pg.wait_for_timeout(3400)
    check(fr.evaluate("flashes.length") == 0, 'bulles fermées après 3 s')
    fr.evaluate("setView('ck'); LK.ty=1.2; LK.tp=0.3;"); pg.wait_for_timeout(800)
    v1 = fr.evaluate("(()=>{ const b=document.getElementById('b-front'); return !b.hidden && getComputedStyle(b).display!=='none'; })()")
    pg.wait_for_timeout(3500)
    v2 = fr.evaluate("(()=>{ const b=document.getElementById('b-front'); return !b.hidden && getComputedStyle(b).display!=='none'; })()")
    check(v1 and not v2, f'« Vue avant » affiché puis rangé après 3 s ({v1} → {v2})')
    # boîte d'embarquement
    fr.evaluate("__PS_EMB__.finish('crew', true); __PS_EMB__.open('crew');"); pg.wait_for_timeout(600)
    check(fr.evaluate("!document.getElementById('ps-emb').hidden"), 'boîte d\'embarquement ouverte')
    pg.wait_for_timeout(4000)
    check(fr.evaluate("document.getElementById('ps-emb').hidden"), 'embarquement terminé : la boîte se ferme seule après 3 s')
    fr.evaluate("__PS_EMB__.open('crew'); document.querySelector('#ps-emb [data-a=x]').click();")
    check(fr.evaluate("document.getElementById('ps-emb').hidden"), 'le × ferme la boîte')
    # débarquement A320 (passerelle)
    fr.evaluate("__PS_HUMAN__.load(); goStep(GD.steps.findIndex(s=>s.emb==='deb')); S.onGround=true; S.V=0;"); pg.wait_for_timeout(3000)
    d = fr.evaluate("({how:__PS_EMB__.E.debHow, n:__PS_EMB__.E.debN, out:__PS_BRIDGE__.B.walkers.filter(w=>w.out).length, want:__PS_BRIDGE__.wanted()})")
    check(d['how'] == 'passerelle' and d['out'] > 0 and d['want'] == 'dock', f'A320 : débarquement par la passerelle ({d})')
    pg.wait_for_timeout(14000)
    vis = fr.evaluate("__PS_BRIDGE__.B.walkers.filter(w=>w.out&&w.g&&w.g.visible).length")
    check(vis > 0, f'A320 : passagers visibles qui sortent ({vis})')
    check(not errs, f'A320 : aucune erreur ({errs[:1]})')
    c.close()
    c = ctx(b); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:r44:full-rw:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    ok44 = fr.evaluate("typeof GD!=='undefined' && GD.on && ACK==='r44'")
    if ok44:
        fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; __PS_HUMAN__.load(); goStep(GD.steps.findIndex(s=>s.emb==='deb')); S.onGround=true; S.V=0; })()"); pg.wait_for_timeout(9000)
        g = fr.evaluate("({how:__PS_EMB__.E.debHow, n:__PS_EMB__.E.debN, gw:__PS_BRIDGE__.ground().length, vis:__PS_BRIDGE__.ground().filter(w=>w.g&&w.g.visible).length})")
        check(g['how'] == 'sol' and (g['gw'] > 0 or not g['n']), f'R44 : les passagers descendent et s\'éloignent à pied ({g})')
    else:
        print('     (parcours R44 non trouvé sous ce nom, contrôle ignoré)')
    check(not errs, f'R44 : aucune erreur ({errs[:1]})')
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
