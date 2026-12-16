"""Lot S2 (meteo3d.ts) : gouttes sur le pare-brise, essuie-glaces qui balayent et effacent, traînées en vol, éclair dans le poste,
gouttes sur les hublots, cumulonimbus en image ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_meteo3d.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
W = "JSON.parse(JSON.stringify(__PS_WX3D__))"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1000, 'height': 600})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    fr.evaluate("document.getElementById('menu').hidden=true; wxHere=function(){ return {rain:0,ts:false}; }; SYS.wiper='OFF'; setView('ck');"); pg.wait_for_timeout(2500)
    d0 = fr.evaluate(W); pg.wait_for_timeout(3000); d0b = fr.evaluate(W)
    check(d0['rain'] == 0 and d0b['drops'] == 0, f'temps sec : aucune goutte sur la vitre ({d0["drops"]} → {d0b["drops"]})')
    fr.evaluate("wxHere=function(){ return {rain:1,ts:true}; }"); pg.wait_for_timeout(5000)
    d1 = fr.evaluate(W)
    check(d1['drops'] > 150, f'sous la pluie : gouttes sur le pare-brise ({d1["drops"]})')
    fr.evaluate("SYS.wiper='FAST'"); pg.wait_for_timeout(2500)
    d2 = fr.evaluate(W)
    check(d2['wiper'] > 1 and d2['drops'] < d1['drops'] * 0.6, f'essuie-glaces rapides : balayage et vitre dégagée ({d1["drops"]} → {d2["drops"]})')
    a1 = fr.evaluate("__PS_WX3D__.ang"); pg.wait_for_timeout(300); a2 = fr.evaluate("__PS_WX3D__.ang")
    check(abs(a1 - a2) > 0.01, f'les bras d\'essuie-glace bougent ({a1:.2f} → {a2:.2f})')
    fr.evaluate("SYS.wiper='OFF'; paused=true; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+3000*FT; S.V=130"); pg.wait_for_timeout(3000)
    d3 = fr.evaluate(W)
    check(d3['drops'] < d1['drops'] and d3.get('vg', 0) > 1, f'en vol : les gouttes filent vers le haut à ≈ 3,5 % de la vitesse air ({d3["drops"]}, {d3.get("vg", 0):.1f} m/s sur la vitre)')
    fr.evaluate("__PS_WX3D__.flashNow()")
    check(fr.evaluate("__PS_WX3D__.flash") >= 1, 'éclair : le poste s\'illumine')
    fr.evaluate("setView('cab')"); pg.wait_for_timeout(3000)
    check(fr.evaluate("!!__PS_WX3D__.cabRain"), 'gouttes sur les hublots de la cabine')
    check(fr.evaluate("typeof cbModel==='function' && !!cbModel({r:8,top:40000,lat:0,lon:0}).userData.sp"), 'cumulonimbus en image (tour et enclume)')
    e = fr.evaluate("__PS_WX3D__.err")
    check(not e and not errs, f'aucune erreur ({e} {errs[:1]})')
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
