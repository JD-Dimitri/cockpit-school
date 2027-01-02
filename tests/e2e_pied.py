"""Pied de page : les liens d'étude y sont sur chaque page, et plus au milieu de la liste des aéronefs du simulateur. python3 tests/e2e_pied.py"""
import os, pathlib, re, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); T3 = pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js'; ok = ko = 0
NOMS = ['Introduction au projet', 'Test de niveau', 'Académie', 'Atelier des systèmes', 'QCM', 'Tous les cours']
def t(c, m, d=''):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for l, h in ((390, 844), (915, 412), (1280, 800)):
        c = b.new_context(viewport={'width': l, 'height': h}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); er = []
        if T3.exists(): c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3.read_text(encoding='utf-8'), content_type='text/javascript'))
        g = c.new_page(); g.set_default_timeout(90000); g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(U + '/#/'); g.wait_for_selector('.ft-liens')
        for a in ('', 'cours', 'contact', 'profil'):
            g.evaluate("a=>{location.hash='#/'+a}", a); g.wait_for_timeout(700); r = g.evaluate("()=>{const L=[...document.querySelectorAll('.foot .ft-liens a')];return [L.map(x=>x.textContent),L.every(x=>x.offsetHeight>=40),document.documentElement.scrollWidth<=innerWidth]}"); t(r[0][:6] == NOMS and r[1] and r[2], f'{l} : pied de page de « {a or "entrée"} »', str(r))
        if CAP: g.evaluate("()=>{location.hash='#/'}"); g.wait_for_timeout(600); g.evaluate("()=>scrollTo(0,1e6)"); g.wait_for_timeout(400); g.screenshot(path=f'{CAP}/pied_{l}.png')
        g.evaluate("()=>{location.hash='#/simulateur'}"); f = None
        for _ in range(90):
            g.wait_for_timeout(700); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f.evaluate("()=>!!document.querySelector('#menu .ps-vers-cours')&&!!document.querySelector('#ps-aero .av')"): break
            except Exception: pass
        f.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(x=>/^DÉMARRER/i.test(x.textContent.trim())&&x.offsetParent);if(b)b.click()}")
        g.wait_for_timeout(1500); r = f.evaluate("()=>{const b=document.querySelector('#menu .box'),v=b.querySelectorAll('.ps-vers-cours');return [v.length,b.lastElementChild===v[0],[...v[0].querySelectorAll('button')].map(x=>x.textContent),b.scrollWidth<=b.clientWidth+1,(document.getElementById('ps-aero').compareDocumentPosition(v[0])&4)>0]}")
        t(r[0] == 1 and r[1] and r[2] == NOMS and r[4], f'{l} : simulateur, liens tout en bas, après les aéronefs', str(r))
        if CAP: f.evaluate("()=>document.getElementById('ps-aero').scrollIntoView()"); g.wait_for_timeout(700); g.screenshot(path=f'{CAP}/liste_{l}.png'); f.evaluate("()=>document.querySelector('.ps-vers-cours').scrollIntoView({block:'end'})"); g.wait_for_timeout(700); g.screenshot(path=f'{CAP}/bas_{l}.png')
        if l == 390:
            for k, s in (('intro', 'INTRO'), ('niveau', 'INTRO'), ('acad', 'ACAD'), ('sys', 'SYSAT'), ('qcm', 'QCM')):
                g.goto('about:blank'); g.goto(U + '/#/contact'); g.wait_for_selector('.ft-liens'); av = 0; g.locator(f'.ft-liens a[href="#/simulateur/{k}"]').click(); vu = False
                for _ in range(60):
                    g.wait_for_timeout(700); f = next((x for x in g.frames if x != g.main_frame), None)
                    try:
                        vu = f.evaluate("()=>{const m=document.getElementById('menu');return [...document.body.children].some(e=>e!==m&&e.id&&/^(sysat|acad|qcm|intro|ps-?niv|niv|test|pq|lvl)/i.test(e.id)&&!e.hidden&&e.offsetHeight>innerHeight*.5)}")
                    except Exception: pass
                    if vu: break
                t(vu, f'le lien « {k} » ouvre sa page', '' if vu else str(f.evaluate("()=>[...document.body.children].filter(e=>e.offsetHeight>300&&!e.hidden).map(e=>e.id+'.'+e.className)")))
        g.goto('about:blank'); g.goto(U + '/#/contact'); g.wait_for_selector('.ft-version'); v = g.inner_text('.ft-version'); t(re.match(r'Version PRO( n° \d+\+?)? du \d\d/\d\d/\d{4} \d\d:\d\d, repère [0-9a-f]{7}', v) is not None, f'{l} : version, date et repère en bas de page', v)
        t(not er, f'{l} : aucune erreur', str(er[:3])); c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
