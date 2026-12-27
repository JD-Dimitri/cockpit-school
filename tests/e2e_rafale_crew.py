"""Rafale tandem simulé : vérifier le vrai moteur Chromium, éventuellement sur le HTML autonome.
Usage : FRONT_URL=file:///chemin/cockpit-school-rafale.html python tests/e2e_rafale_crew.py
"""
import os
from playwright.sync_api import sync_playwright
url = os.environ.get('FRONT_URL', 'http://localhost:8766/')
with sync_playwright() as p:
    opts = dict(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    if os.environ.get('CHROMIUM_PATH'): opts['executable_path'] = os.environ['CHROMIUM_PATH']
    b = p.chromium.launch(**opts)
    pg = b.new_page(viewport={'width':1280,'height':800})
    pg.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    t3 = os.environ.get('THREE_PATH', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'frontend/node_modules/three/build/three.min.js'))
    if os.path.exists(t3): pg.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=open(t3).read(), content_type='text/javascript'))
    pg.goto(url.split('#')[0] + '#/simulateur', wait_until='domcontentloaded')
    for _ in range(60):
        pg.wait_for_timeout(500)
        fr = next((f for f in pg.frames if f != pg.main_frame), None)
        if fr:
            try:
                if fr.evaluate('!!window.__PS_HUB__ && !!window.__PS_RAFALE__ && !!window.__PS_HUMAN__'): break
            except Exception: pass
    else: raise AssertionError('extensions indisponibles')
    fr.evaluate("selAC='rafale'; selMI='rafale-lfrj-lfrj'; startMission(); __PS_HUMAN__.load();")
    for _ in range(60):
        pg.wait_for_timeout(500)
        if fr.evaluate("ACK==='rafale' && __PS_HUMAN__.ready() && !!__PS_POSTE_CREW__.art?.fo"): break
    else: raise AssertionError('équipage articulé indisponible')
    result=fr.evaluate('''(()=>{const c=__PS_POSTE_CREW__; setView('ck');__PS_HUB__.tick(); const hidden=!c.g.visible; setView('ext');__PS_HUB__.focus('ck');__PS_HUB__.tick();
      const both=!!c.art.cap&&!!c.art.fo&&c.g.visible; const tandem=c.pos.fo[0]===c.pos.cap[0]&&c.pos.fo[2]-c.pos.cap[2]>1;
      const anchor=c.g.position.distanceTo(MODEL.position)<1e-6&&1-Math.abs(c.g.quaternion.dot(MODEL.quaternion))<1e-6;
      const seats=MODEL.userData.raf.seats.children.length===2&&!CK3D.G.visible;
      S.onGround=false; S.ph=.4;__PS_HUB__.tick(); const flight=c.art.cap.__crewMode==='flight'&&c.art.fo.__crewMode==='flight';
      crashed=true;__PS_HUB__.tick(); const stop=[c.art.cap,c.art.fo].every(h=>h.__crewMode==='crash'&&h.mixer.timeScale===0&&h.obj.rotation.x<0);
      crashed=false;__PS_HUB__.tick();const restart=[c.art.cap,c.art.fo].every(h=>h.__crewMode==='flight'&&h.mixer.timeScale===1);
      return {hidden,both,tandem,anchor,seats,flight,stop,restart};})()''')
    for key,passed in result.items(): assert passed, key
    print('PASS',result)
    b.close()
