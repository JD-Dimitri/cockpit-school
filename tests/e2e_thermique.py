"""Aiguille thermostatique en vue extérieure et point GPS, par appareil (auteur, 26/12/2026 19:26). python3 tests/e2e_thermique.py [appareils] ; CAPTURES=dossier"""
import os, sys, xml.dom.minidom
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(R + '/frontend/node_modules/three/build/three.min.js').read(); URL = os.environ.get('URL', 'http://localhost:8766'); CAP = os.environ.get('CAPTURES'); n = [0, 0]
def ok(c, m, d=''): n[0 if c else 1] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
L = [a.split(':') for a in ('a320:full-fw', 'a330:full-fw', 'a350:full-fw', 'b777:full-fw', 'lj60:full-fw', 'c172:c172-local', 'rafale:rafale-lfrj-lfrj', 's76:full-rw', 'h125:full-rw', 'r44:full-rw')]
LU = "()=>({air:__PS_THERM__.air(),L:(__PS_THERM__.L||[]).map(s=>[s.nom,Math.round(s.t*10)/10]),M:airdata().M,mot:__PS_THERM__.mot,vu:__PS_THERM__.vu,err:__PS_THERM__.err,lu:__PS_THERM__.lu,sol:S.onGround})"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi in L:
        if len(sys.argv) > 1 and ac not in sys.argv[1:]: continue
        E = []; tel = ac == 'c172'; c = b.new_context(viewport={'width': 390, 'height': 800} if tel else {'width': 1100, 'height': 720}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript')); g = c.new_page(); g.set_default_timeout(120000); g.on('pageerror', lambda e: E.append(str(e)[:200])); g.goto(f'{URL}/#/simulateur/go:{ac}:{mi}:guide:@croisiere'); g.wait_for_timeout(16000); f = [x for x in g.frames if x != g.main_frame][0]
        f.evaluate("()=>{try{document.querySelector('#ps-prep [data-close]').click()}catch(e){} S.eng=[true,true]; const u=APTS[MI.dest]||APTS.LFPG; if(S.onGround){S.lat+=0.05;S.alt=elevAt(S.lat,S.lon)+900;S.onGround=false;S.V=A.kind==='fw'?55:40;} S.thr=0.8; document.getElementById('b-therm').click()}"); g.wait_for_timeout(9000); v = f.evaluate(LU); d = dict(v['L']); air = v['air']; att = (air + 273.15) * 0.2 * v['M'] ** 2
        if CAP: os.makedirs(CAP, exist_ok=True); g.screenshot(path=f'{CAP}/{ac}.png')
        ok(len(v['L']) >= (6 if ac in ('h125', 'r44') else 7) and not v['err'] and not E, f"{ac} : {len(v['L'])} températures, du nez à la queue et aux moteurs", str([v, E[:2]])); ch = [t for k, t in v['L'] if 'chaude' in k or 'chappement' in k]
        ok('Nez' in d and att * 0.75 - 1 <= d['Nez'] - air <= att + 29, f"{ac} : nez à {d.get('Nez')} °C pour un air à {air:.0f} °C (échauffement attendu {att:.0f} °C, plus le soleil)", str(v)); ok(bool(ch) and min(ch) > air + 150, f'{ac} : sortie des moteurs nettement plus chaude ({ch} °C)', str(v))
        z = f.evaluate("()=>{const e=document.querySelector('#ps-tha .c');return !!e&&e.getBoundingClientRect().width>40&&/°C/.test(e.textContent)}"); ok(z and v['vu'] > 0, f"{ac} : aiguille plantée, air chaud dessiné", str([z, v['vu']]))
        a = f.evaluate("()=>{const e=__PS_THERM__.lu;__PS_THERM__.planter(-50,-50);const r=document.querySelectorAll('#ps-th td button');r[r.length-1].click();return e}"); g.wait_for_timeout(900); ok(f.evaluate("()=>__PS_THERM__.lu") != a, f'{ac} : toucher une ligne déplace l\'aiguille')
        f.evaluate("()=>{S.eng=[false,false];for(let i=0;i<80;i++){simMs+=30000;}}"); f.evaluate("()=>{S.V=0}"); g.wait_for_timeout(300)
        f.evaluate("()=>{__PS_THERM__.basculer(false);S.V=A.kind==='fw'?60:30;document.getElementById('b-gpsp').click()}"); g.wait_for_timeout(700); q = f.evaluate("()=>{const p=__PS_GPSP__.L[__PS_GPSP__.L.length-1];return [p,S.lat,S.lon,__PS_GPSP__.gpx(),document.getElementById('ps-gpsp').getBoundingClientRect().right<=innerWidth]}")
        if CAP: g.screenshot(path=f'{CAP}/{ac}_gps.png')
        xml.dom.minidom.parseString(q[3]); ok(abs(q[0]['la'] - q[1]) < 0.02 and abs(q[0]['lo'] - q[2]) < 0.02 and q[4] and '<wpt' in q[3], f"{ac} : point GPS pris à la position de l'appareil ({q[0]['la']:.3f}, {q[0]['lo']:.3f}), fichier GPX valide", str(q[:3])); c.close()
    b.close()
print(f'{n[0]}/{sum(n)} vérifications'); sys.exit(1 if n[1] else 0)
