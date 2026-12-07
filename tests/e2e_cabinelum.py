"""Lot S6 (cabinelum.ts) : éclairage de cabine selon la phase (embarquement, tamisé de nuit au décollage et à l'atterrissage,
ambiance de nuit en croisière), bandeaux, consignes ceinture / non-fumeur selon les interrupteurs, liseuses ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_cabinelum.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
ST = "({m:__PS_CABLUM__.mode, s:__PS_CABLUM__.strips.length, sg:__PS_CABLUM__.signs.length, r:__PS_CABLUM__.reads.length, rv:__PS_CABLUM__.reads.filter(x=>x.visible).length, b:__PS_CABLUM__.belts, on:__PS_CABLUM__.signs.length?__PS_CABLUM__.signs[0].material.map!==null:false, e:__PS_CABLUM__.err})"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for AC, MI in (('a320', 'full-fw'), ('b777', 'full-777-af')):
        c = b.new_context(viewport={'width': 1000, 'height': 600})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:8766/#/simulateur/go:{AC}:{MI}:guide'); pg.wait_for_timeout(15000)
        fr = [f for f in pg.frames if f != pg.main_frame][0]
        fr.evaluate("document.getElementById('menu').hidden=true; setView('cab'); paused=true; S.onGround=true; S.V=0; S.eng=[false,false]; simMs=Date.UTC(2026,11,7,14); SYS.belts='OFF'; SYS.nosmk='OFF'"); pg.wait_for_timeout(3000)
        a = fr.evaluate(ST)
        check(a['m'] == 'embarquement' and a['s'] == 2 and a['sg'] > 10, f'{AC} : embarquement en plein blanc, bandeaux et consignes posés ({a})')
        fr.evaluate("S.onGround=false; S.alt=35000*FT; S.eng=[true,true]; simMs=Date.UTC(2026,11,7,3)"); pg.wait_for_timeout(2500)
        n = fr.evaluate(ST)
        check(n['m'] == 'ambiance' and n['rv'] > 0, f'{AC} : nuit en croisière, ambiance et liseuses ({n["m"]}, {n["rv"]} liseuses)')
        fr.evaluate("S.alt=elevAt(S.lat,S.lon)+2000*FT; SYS.belts='ON'"); pg.wait_for_timeout(2500)
        t = fr.evaluate(ST)
        check(t['m'] == 'tamise' and t['rv'] == 0, f'{AC} : tamisé de nuit à l\'atterrissage, liseuses éteintes')
        check(t['b'] is True, f'{AC} : consignes ceinture allumées avec SEAT BELTS ON')
        check(not t['e'] and not errs, f'{AC} : aucune erreur ({t["e"]} {errs[:1]})')
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
