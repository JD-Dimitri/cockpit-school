"""Lot S3 « aéroport et balisage » (aeroport3d.ts) : seuils, fins de piste, axe, zone de toucher, rampe d'approche à éclats,
PAPI qui change de couleur selon la pente, axe de taxiway vert, halos et sol mouillé ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_aeroport3d.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
SET = """(o)=>{ const r=rwStart(DEP(),DRW()); const d=o.d, p=offsetLL(r.lat,r.lon,-d*Math.cos(r.hdg*D2R),-d*Math.sin(r.hdg*D2R));
  paused=true; S.lat=p[0]; S.lon=p[1]; S.psi=r.hdg*D2R; S.onGround=false; S.alt=r.elev+(d+300)*Math.tan(o.g*D2R);   // plan visant le point de toucher (300 m après le seuil, au droit du PAPI) S.th=0; S.ph=0; S.V=70;
  simMs=Date.UTC(2026,11,7,o.utc,0,0); setView('ck'); }"""
PAPI = "(()=>{ const P=__PS_APT3D__.papi.find(p=>p.rw===DRW()); return P?{ang:P.ang,white:P.white}:null; })()"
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
    fr.evaluate("document.getElementById('menu').hidden=true;")
    st = fr.evaluate("({rw:__PS_APT3D__.rw, tx:__PS_APT3D__.tx, papi:__PS_APT3D__.papi.length, seq:__PS_APT3D__.seq.length, halos:__PS_APT3D__.halos.length})")
    check(st['rw'] > 5 and st['papi'] == 2 * st['rw'] and st['seq'] == st['rw'], f'pistes balisées, 2 PAPI et une rampe à éclats par piste ({st})')
    check(st['tx'] > 0, f'axe de taxiway vert construit ({st["tx"]} aéroports)')
    for g, want, lab in ((3.0, 2, 'sur le plan (2 blancs, 2 rouges)'), (4.3, 4, 'trop haut (4 blancs)'), (2.2, 0, 'trop bas (4 rouges)')):
        fr.evaluate(SET, {'d': 1500, 'g': g, 'utc': 2}); pg.wait_for_timeout(1800)
        r = fr.evaluate(PAPI)
        check(r and r['white'] == want, f'PAPI {lab} à {g}° ({r})')
    n = fr.evaluate("(()=>{ const R=RWL.filter(p=>p.visible).length; return {night:SKY.u.night.value, vis:R}; })()")
    check(n['night'] > 0.4 and n['vis'] > st['rw'] * 4, f'balisage allumé la nuit ({n})')
    s1 = fr.evaluate("(()=>{ const c=__PS_APT3D__.seq[0].p.geometry.attributes.color.array; let k=0; for(let i=0;i<c.length;i+=3) if(c[i]>0.5) k++; return k; })()")
    check(s1 >= 1, f'éclats séquentiels de la rampe allumés ({s1})')
    fr.evaluate("wxHere=function(){ return {rain:0, ts:false}; }"); pg.wait_for_timeout(800)
    h0 = fr.evaluate("__PS_APT3D__.halos[0].material.size")
    fr.evaluate("wxHere=function(){ return {rain:1, ts:false}; }"); pg.wait_for_timeout(800)
    h1 = fr.evaluate("({s:__PS_APT3D__.halos[0].material.size, wet:__PS_APT3D__.wet})")
    check(h1['wet'] and h1['s'] > h0, f'sol mouillé : halos plus larges sous la pluie ({h0} → {h1})')
    fr.evaluate(SET, {'d': 1500, 'g': 3.0, 'utc': 14}); pg.wait_for_timeout(1500)
    dv = fr.evaluate("(()=>{ const P=__PS_APT3D__.papi.find(p=>p.rw===DRW()); return {vis:P.p.visible, night:SKY.u.night.value}; })()")
    check(dv['vis'], f'PAPI visible de jour ({dv})')
    e = fr.evaluate("__PS_APT3D__.err")
    check(not e and not errs, f'aucune erreur ({e} {errs[:1]})')
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
