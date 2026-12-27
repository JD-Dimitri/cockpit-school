"""Liste des aéronefs du simulateur : tout est rangé par aéronef, dans des listes qui s'ouvrent au clic ; aucun vol perdu ; chaque sorte de vol se lance. python3 tests/e2e_aeronefs.py"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); T3 = pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js'; ok = ko = 0
def t(c, m, d=''):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, '' if c else str(d)[:600], flush=True)
def ouvrir(b, l, h):
    c = b.new_context(viewport={'width': l, 'height': h}, has_touch=l < 500, is_mobile=l < 500); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3.read_text(encoding='utf-8'), content_type='text/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(U + '/#/simulateur'); f = None
    for _ in range(140):
        g.wait_for_timeout(600); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f.evaluate("()=>!!document.querySelector('#ps-aero .av')&&!!(window.BR&&BR.launchMode)"): break
        except Exception: pass
    f.evaluate("()=>{const b=document.querySelector('#ps-start [data-start]');if(b)b.click()}"); g.wait_for_timeout(1500)
    # vols retour ajoutés par une extension, puis liste redessinée (≤ 0,7 s) : on attend au plus 30 s ; un vol vraiment perdu échoue toujours au contrôle
    try: f.wait_for_function("()=>!!MISSIONS['full-rw-ret']&&!!document.querySelector('#ps-aero [data-mi=\"full-rw-ret\"]')", timeout=30000)
    except Exception: pass
    return c, g, f, er
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for l, h in ((390, 844), (1280, 800)):
        c, g, f, er = ouvrir(b, l, h); E = f.evaluate; E('()=>{renderer.render=()=>{}}')      # la 3D derrière le menu ne sert pas à ce contrôle
        r = E("()=>[document.querySelectorAll('#ps-aero .av').length,Object.keys(AC).filter(k=>AC[k].name).length,document.querySelectorAll('#ps-aero details[open]').length,__PS_AERO__.err]"); t(r[0] == r[1] == 10 and r[2] == 0 and not r[3], f'{l} : dix aéronefs, une ligne chacun, tout est replié', r)
        r = E("()=>[document.querySelectorAll('#ps-scn-top,#c-ac>*,#c-mi>*,.m2-mis,.acad-b,#samenu,#m-intro,.ps-qcm-menu,#menu .card:not([data-tm])').length,document.body.dataset.ancien]"); t(r == [0, ''], f'{l} : l\'ancien menu n\'existe plus dans la page', r)
        # rien de perdu : chaque vol et chaque scénario lançable du moteur est dans au moins un aéronef, et chaque ancien bouton a son équivalent
        r = E("""()=>{const A=document.getElementById('ps-aero'),H=(k,q)=>!!A.querySelector('.av[data-k="'+k+'"] '+q),m=[],m2=x=>m.push(x);
          const K=Object.keys(AC).filter(k=>AC[k].name);Object.keys(MISSIONS).forEach(key=>{const m=MISSIONS[key];if(/^sc-/.test(key)||m.soon||m.link||m.retire||m.full)return;const L=m.acs?m.acs:MI_AC[key]?[MI_AC[key]]:m.ac?[m.ac]:m.fw?K.filter(x=>AC[x].kind==='fw'&&!AC[x].sep&&!AC[x].ownMis):m.rw?K.filter(x=>AC[x].kind!=='fw'):[];L.forEach(k=>{if(!H(k,'[data-mi="'+key+'"]'))m2(k+':'+key)})});
          Object.keys(MISSIONS).forEach(k=>{const x=MISSIONS[k];if(!/^sc-/.test(k)&&!x.soon&&!x.link&&!x.retire&&!A.querySelector('[data-mi="'+k+'"]'))m.push(k)}); SCNS.forEach(x=>{if(!H(x.ac,'[data-scn="'+x.id+'"]'))m.push('scn '+x.id)});
          Object.keys(MISSIONS).filter(k=>MISSIONS[k].full&&MISSIONS[k].ac).forEach(k=>['guide','auto'].forEach(o=>{if(!H(MISSIONS[k].ac,'[data-mi="'+k+'"][data-mode='+o+']'))m.push(k+' '+o)}));return m}"""); t(not r, f'{l} : aucun vol ni scénario perdu', r)
        r = E("()=>[...document.querySelectorAll('#ps-aero .tr')].map(x=>x.textContent).filter(x=>/undefined|^[—·]|^\\s*$/.test(x))"); t(not r, f'{l} : intitulés propres', r)
        r = E("()=>[...document.querySelectorAll('#ps-aero .dd')].every(d=>d.firstElementChild.matches('[data-fiche]'))"); t(r, f'{l} : la fiche de l\'appareil est la première ligne de chaque aéronef')
        mal = []
        for k in E("()=>[...document.querySelectorAll('#ps-aero .av')].map(d=>d.dataset.k)"):
            f.locator(f'#ps-aero .av[data-k={k}]>summary').click(); g.wait_for_timeout(120)
            for q in E("k=>[...document.querySelectorAll('#ps-aero .av[data-k='+k+'] .gr')].map(d=>d.dataset.g)", k):
                f.locator(f'#ps-aero .av[data-k={k}] [data-g={q}]>summary').click(); g.wait_for_timeout(120)
                r = E("""a=>{const v=document.querySelector('#ps-aero .av[data-k='+a[0]+']'),d=v.querySelector('[data-g='+a[1]+']'),B=[...d.querySelectorAll('.tr')],M=document.querySelector('#menu .box');return [document.querySelectorAll('#ps-aero .av[open]').length,v.querySelectorAll('.gr[open]').length,d.open,B.every(x=>x.offsetHeight>=48&&x.scrollWidth<=x.clientWidth+1),a[1]!=='etapes'||d.querySelectorAll('.ld-st').length>5,M.scrollWidth<=M.clientWidth+1]}""", [k, q])
                if r != [1, 1, True, True, True, True]: mal.append((k, q, r))
        t(not mal, f'{l} : chaque ligne s\'ouvre au clic, une seule à la fois, boutons assez grands, rien ne déborde', mal)
        if CAP: f.locator('#ps-aero .av[data-k=b777]>summary').click(); f.locator('#ps-aero .av[data-k=b777] [data-g=guide]>summary').click(); g.wait_for_timeout(500); g.screenshot(path=f'{CAP}/aeronefs_{l}.png')
        f.locator('#ps-aero .av[data-k=a320]>summary').click(); f.locator('#ps-aero .av[data-k=a320] [data-fiche]').click(); g.wait_for_timeout(500); t('A320' in f.inner_text('#ps-fiche h2'), f'{l} : la fiche s\'ouvre'); f.click('#ps-fiche [data-x]')
        f.locator('#ps-regl>summary').click(); g.wait_for_timeout(300); f.locator('#ps-regl [data-tm]').nth(1).click(); g.wait_for_timeout(900); t(E("()=>document.querySelector('#ps-regl summary small').textContent===document.querySelector('#c-tm .on b').textContent&&!!document.querySelector('#ps-regl #ps-wxb')"), f'{l} : heure de départ choisie et affichée, météo au même endroit'); t(not er, f'{l} : aucune erreur', er); c.close()
    for k, q, s, veut in (('b777', 'guide', '[data-mi=full-777-af-ret]', ['b777', 'full-777-af-ret', True, False]), ('a330', 'auto', '[data-mi=full-330-ret]', ['a330', 'full-330-ret', True, True]), ('a320', 'free', '[data-mi=jfk-yqx]', ['a320', 'jfk-yqx', False, False]), ('rafale', 'guide', '[data-mi=rafale-pa-pa]', ['rafale', 'rafale-pa-pa', True, False]), ('s76', 'guide', '[data-mi=full-rw]', ['s76', 'full-rw', True, False]), ('c172', 'scn', '[data-scn]', None)):
        c, g, f, er = ouvrir(b, 390, 844); f.locator(f'#ps-aero .av[data-k={k}]>summary').tap(); f.locator(f'#ps-aero .av[data-k={k}] [data-g={q}]>summary').tap(); g.wait_for_timeout(300); f.locator(f'#ps-aero .av[data-k={k}] [data-g={q}] {s}').first.tap(); r = None
        for _ in range(60):
            g.wait_for_timeout(500); r = f.evaluate("()=>document.getElementById('menu').hidden?[ACK,selMI,GD.on,AUTO.on,!!SCN.cur]:null")
            if r and (veut is None or r[:4] == veut): break
        t(bool(r) and (r[:4] == veut if veut else r[0] == k and r[4]) and not er, f'{k}, {q} : un toucher sur le trajet lance ce vol', [r, er]); c.close()
    # les raccourcis sc-… (liens des cours) mènent bien au scénario de l'appareil
    for k, mi, veut in (('a350', 'sc-1549', 'BIRDS@a350'), ('h125', 'sc-eng', 'F-H125')):
        c = b.new_context(viewport={'width': 390, 'height': 844}); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3.read_text(encoding='utf-8'), content_type='text/javascript')); c.add_init_script("window.__PT_DEMO__=true"); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:{k}:{mi}:guide'); r = None
        for _ in range(80):
            g.wait_for_timeout(500)
            try: r = next(x for x in g.frames if x != g.main_frame).evaluate("()=>document.getElementById('menu').hidden&&SCN.cur&&SCN.cur.id")
            except Exception: pass
            if r: break
        t(r == veut and not er, f'lien {k} {mi} : le scénario démarre', [r, er]); c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
