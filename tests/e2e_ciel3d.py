"""Lot S1 suite (ciel3d.ts) : lumières des villes d'après la carte des lumières nocturnes, allumées la nuit seulement ;
champ de cumulus selon la nébulosité, blanc le jour, rosé au crépuscule, éclairé par la lune la nuit ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_ciel3d.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
ST = "(()=>{ const C=__PS_CIEL3D__; const cityOn=RWL.filter(p=>p.geometry&&p.geometry.attributes.position.count>3000&&p.material.size===1.6).some(p=>p.visible); return {cities:C.cities, pts:C.pts, clouds:C.clouds, mode:C.mode, color:C.color, cityOn, err:C.err, night:SKY.u.night.value}; })()"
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
    fr.evaluate("document.getElementById('menu').hidden=true; wxHere=function(){ return {rain:0,ts:false,cloud:true}; }; paused=true; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+3000*FT; simMs=Date.UTC(2026,11,7,16); setView('ext'); __PS_CIEL3D__.rebuild();")
    pg.wait_for_timeout(3000); d = fr.evaluate(ST)
    check(d['cities'] >= 3 and d['pts'] > 5000, f'lumières des villes posées autour des aéroports ({d["cities"]} villes, {d["pts"]} points)')
    check(d['clouds'] > 40 and d['mode'] == 'jour' and d['color'] == 'ffffff', f'cumulus blancs le jour ({d["clouds"]})')
    check(not d['cityOn'], 'villes éteintes le jour')
    fr.evaluate("simMs=Date.UTC(2026,11,7,3)"); pg.wait_for_timeout(2500); n = fr.evaluate(ST)
    check(n['night'] > 0.5 and n['cityOn'], 'villes allumées la nuit')
    check(n['mode'] in ('clair de lune', 'nuit sans lune') and n['color'] != 'ffffff', f'nuages de nuit : {n["mode"]} ({n["color"]})')
    fr.evaluate("wxHere=function(){ return {rain:0,ts:false,cloud:false}; }; window.__PS_MET__=Object.assign(window.__PS_MET__||{}, {k:'sec'})"); pg.wait_for_timeout(2500)
    s = fr.evaluate(ST)
    check(s['clouds'] == 0, f'ciel sec : pas de cumulus ({s["clouds"]})')
    check(not s['err'] and not errs, f'aucune erreur ({s["err"]} {errs[:1]})')
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
