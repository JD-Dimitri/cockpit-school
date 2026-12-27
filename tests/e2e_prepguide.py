"""Préparation guidée : deux boutons dans la salle, une étape par document du vol, compris / pas compris, calculs, bilan et rapport « À revoir ». python3 tests/e2e_prepguide.py [appareils]"""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); T3 = pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js'; ok = ko = 0
PAR = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 'c172': 'full-c172', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'rafale': 'rafale-lfrj-pa'}; AV = sys.argv[1:] or list(PAR)
def t(c, m, d=''):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, '' if c else str(d)[:400], flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for n, a in enumerate(AV):
        l, h = ((390, 844), (1280, 800))[n % 2]; c = b.new_context(viewport={'width': l, 'height': h}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(body=T3.read_text(encoding='utf-8'), content_type='text/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:{a}:{PAR[a]}:guide'); f = None
        for _ in range(140):
            g.wait_for_timeout(700); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f.evaluate("a=>!!window.__PS_PGUIDE__&&!!window.__PS_FICHES__&&GD.on&&ACK===a&&!!DOCS.D.vents", a): break
            except Exception: pass
        E = f.evaluate; g.wait_for_timeout(2500); E("()=>{const q=document.getElementById('ps-recap');if(q)q.remove();__PS_PREP_OPEN__()}"); g.wait_for_timeout(500)
        t(E("()=>[...document.querySelectorAll('#ps-prep [data-mode]')].map(x=>x.firstChild.textContent).join('|')") == 'Préparation guidée|Préparation sans guide', f'{a} : deux boutons dans la salle')
        if CAP and a in ('a320', 'a330'): g.screenshot(path=f'{CAP}/pg_{a}_0salle.png')
        E("()=>{renderer.render=()=>{}}")      # la 3D derrière la page ne sert pas à ce contrôle
        clic = lambda s: E("s=>{const e=document.querySelector(s);if(!e)throw Error('absent '+s);e.click()}", s); clic('#ps-prep [data-mode=guide]'); g.wait_for_timeout(300); L = E("()=>__PS_PGUIDE__.etapes()"); D = [x for x in L if x['t'] == 'doc']
        t(len(D) >= 8 and sum(x['t'] == 'calc' for x in L) == 7, f'{a} : {len(D)} documents et 7 calculs, dans l\'ordre', L)
        mal, pas = [], None
        for i, q in enumerate(L[:-1]):
            r = E("()=>{const o=document.getElementById('ps-pg'),c=o.querySelector('.c');return {t:o.querySelector('h2').textContent,x:o.innerText,larg:c.scrollWidth<=c.clientWidth+1,bloque:!__PS_PGUIDE__.peut(),bas:o.querySelector('.b').getBoundingClientRect().bottom<=innerHeight+1,doc:o.querySelectorAll('.d').length}}")
            if r['t'] != q['n'] or not r['larg'] or not r['bloque'] or not r['bas'] or any(m in r['x'] for m in ('undefined', 'NaN', '[object')) or (q['t'] == 'doc' and not r['doc']): mal.append((q['k'], {k: v for k, v in r.items() if k != 'x'}))
            if q['t'] == 'doc':
                if E("()=>!!document.querySelector('#ps-pg [data-tout]')"):
                    clic('#ps-pg [data-tout]'); z = E("()=>[document.querySelectorAll('#ps-pg .d [data-l]').length,document.querySelectorAll('#ps-pg .d [data-l]+p').length]")
                    if z[0] != z[1]: mal.append((q['k'], 'lignes sans explication', z))
                if CAP and a in ('a320', 'a330') and q['k'] in ('notam', 'sid'): clic('#ps-pg [data-tout]') if q['k'] == 'notam' else None; g.wait_for_timeout(200); g.screenshot(path=f'{CAP}/pg_{a}_{q["k"]}.png')
                clic('#ps-pg [data-n]'); g.wait_for_timeout(30)
                if E("()=>__PS_PGUIDE__.i") != i: mal.append((q['k'], 'avance sans réponse'))
                v = 0 if q['k'] == 'notam' else 1; clic(f'#ps-pg [data-cp="{v}"]')
                if v == 0:
                    pas = E("()=>document.querySelector('#ps-pg .a').innerText"); g.wait_for_timeout(600)
                    if CAP and a == 'a320': g.screenshot(path=f'{CAP}/pg_{a}_pascompris.png')
            else:
                clic('#ps-pg [data-cp="1"]'); clic('#ps-pg [data-n]')
                if E("()=>__PS_PGUIDE__.i") != i: mal.append((q['k'], 'calcul passé sans réponse juste'))
                for z in E("k=>__PS_PREP__.T().find(t=>t[0]===k)[3].q.map(q=>[k+'.'+q[0],String(q[2])])", q['k']):
                    E("([i,v])=>{const e=document.querySelector('#ps-pg [data-q=\"'+i+'\"]');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", z); clic(f'#ps-pg [data-v="{z[0]}"]')
                if CAP and a in ('a320', 'a330') and q['k'] == 'fuel': g.screenshot(path=f'{CAP}/pg_{a}_calcul.png')
            if not E("()=>__PS_PGUIDE__.peut()"): mal.append((q['k'], 'bloqué après réponse'))
            clic('#ps-pg [data-n]')
        t(not mal, f'{a} : chaque étape affichée, expliquée, retenue tant que l\'élève n\'a pas répondu', mal[:4]); t(pas and 'À revoir' in pas, f'{a} : « Pas compris » donne une autre explication', pas)
        r = E("()=>document.getElementById('ps-pg').innerText"); t(f'{len(L) - 2} compris, 1 à revoir' in r and 'Ton dossier est prêt' in r, f'{a} : bilan', r[:300]); 
        if CAP and a in ('a320', 'a330'): g.screenshot(path=f'{CAP}/pg_{a}_bilan.png')
        m = json.loads(g.evaluate("()=>localStorage.getItem('cs-compris-cours')||'{}'")); t(len(m) == len(L) - 1 and [x['h'] for x in m.values() if x['v'] == 0] == ['#/cours/documentaire/notam'], f'{a} : rapport écrit, lien vers le chapitre NOTAM', list(m)[:3])
        clic('#ps-pg [data-fin]'); g.wait_for_timeout(1200); t(E("()=>!document.getElementById('ps-pg')&&getComputedStyle(document.getElementById('ps-prep')).display==='none'&&Object.keys(__PS_PREP__.done).length===7"), f'{a} : préparation terminée, vers l\'avion')
        if n == 0: g.evaluate("()=>{location.hash='#/cours/notions'}"); g.wait_for_selector('.notions'); x = g.inner_text('.notions'); t('Préparation du vol (1)' in x and 'NOTAM' in x, 'rapport « À revoir » du site : la préparation y est', x[:300])
        t(not er and not (n and E("()=>__PS_PGUIDE__.err")), f'{a} : aucune erreur', er[:3]); c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
