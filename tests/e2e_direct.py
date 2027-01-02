"""Ouverture directe (auteur, 27/12/2026 19:27) : aucun bouton ne passe par l'ancien menu du simulateur ; une page d'étude fermée ramène à la page d'où l'on vient.
Servir frontend/dist sur le port 8766 (ou FRONT_URL), puis : python3 tests/e2e_direct.py [actions]"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); T3 = (pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js').read_text(encoding='utf-8'); ko = []
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
ETAT = """()=>{const v=e=>!!e&&!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&e.getClientRects().length>0,q=i=>document.getElementById(i),m=q('menu'),V=q('ps-voile');
 return [v(m)&&!v(V)?(m.classList.contains('ps-parac')?'liste':'ANCIEN MENU'):v(V)?'voile':'vol',['acad','sysat','qcm','intro','docv','brief'].filter(i=>v(q(i))).join('+')]}"""
ETUDES = {'intro': 'intro', 'niveau': 'intro', 'acad': 'acad', 'sys': 'sysat', 'qcm': 'qcm', 'doc:metar': 'docv'}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for k in (sys.argv[1:] or [*ETUDES, 'ac:b777', 'go:c172:c172-local:free', 'liste']):
        c = b.new_context(viewport={'width': 390, 'height': 844}); c.add_init_script("window.__PT_DEMO__=true"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript'))
        g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:160])); g.goto(U + '/#/cours/meteo'); g.wait_for_selector('main h1'); g.evaluate("k=>{location.hash='#/simulateur'+(k==='liste'?'':'/'+k)}", k); L = []; f = None; fin = 0
        for _ in range(400):
            g.wait_for_timeout(100); f = next((x for x in g.frames if x != g.main_frame), None)
            try: e = f.evaluate(ETAT)
            except Exception: continue
            if not L or L[-1] != e: L.append(e)
            if (k in ETUDES and ETUDES[k] in e[1]) or (k == 'ac:b777' and e[0] == 'liste') or (k.startswith('go:') and e[0] == 'vol') or (k == 'liste' and e[0] == 'liste'): fin += 1
            if fin > 8: break
        ok(fin > 8, f'{k} : la page demandée s\'affiche', L); ok(L and not any(e[0].startswith('ANCIEN') for e in L), f'{k} : l\'ancien menu ne se voit à aucun moment', L)
        r = f.evaluate("()=>[document.querySelectorAll('#ps-scn-top,#c-ac>*,#c-mi>*,.m2-mis,.acad-b,#samenu,#m-intro,#menu .card:not([data-tm])').length,document.body.dataset.ancien]"); ok(r == [0, ''], f'{k} : l\'ancien menu n\'existe plus dans la page', r)
        ok(not er, f'{k} : aucune erreur JavaScript', er[:3])
        if k == 'liste':
            f.evaluate("()=>{const b=document.querySelector('#ps-start [data-start]');b&&b.click()}"); g.wait_for_timeout(2500); ok(f.evaluate("()=>!document.getElementById('ps-start')&&!!document.querySelector('#ps-aero .av')"), 'Démarrer ouvre la liste des aéronefs')
            ok(all('intro' not in e[1] for e in L), 'première visite : l\'introduction ne s\'ouvre pas toute seule', L)
        if k in ETUDES:
            ok(all(e[0] != 'liste' for e in L), f'{k} : la liste des aéronefs ne s\'affiche pas avant la page', L)
            f.evaluate("i=>{const e=document.getElementById(i),b=[...e.querySelectorAll('button')].find(x=>/^(✕|×|Fermer)/.test(x.textContent.trim()));if(b)b.click();else e.hidden=true}", ETUDES[k])
            for _ in range(40):
                g.wait_for_timeout(100)
                if '/simulateur' not in g.evaluate("location.hash"): break
            ok(g.evaluate("location.hash") == '#/cours/meteo', f'{k} : fermée, on revient à la page d\'où l\'on vient', g.evaluate("location.hash"))
        c.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
