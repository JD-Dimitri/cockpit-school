"""Récolte des textes français affichés (site + moteur du simulateur) qui n'ont pas encore de traduction.
Le traducteur (frontend/src/tr/core.ts) est mis en mode « collecte » dans la page et dans le moteur, puis on parcourt :
pages du site, cours, et pour chaque parcours × appareil toutes les étapes du guide.
Sortie : tools/i18n/out/missing.json (texte → nombre d'occurrences), triée.
Servir frontend/dist sur le port 8766 (FRONT_URL), THREE_PATH vers three.min.js r128.
Usage : python3 tools/i18n/harvest.py [--quick]
"""
import os, sys, json, collections
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/home/claude/deps/package/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
OUT = os.path.join(os.path.dirname(__file__), 'out'); os.makedirs(OUT, exist_ok=True)
QUICK = '--quick' in sys.argv
LANG = os.environ.get('HLANG', 'en')
miss = collections.Counter()
def grab(fr, tag):
    try:
        for s in fr.evaluate("window.__TR__ ? __TR__.missing() : []"): miss[s] += 1
    except Exception as e: print('  ! collecte', tag, e)
def start_collect(fr):
    for _ in range(40):
        if fr.evaluate("!!window.__TR__"): break
        fr.page.wait_for_timeout(250)
    fr.evaluate("window.__TR__ && __TR__.collect(true)")
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def ctx():
        c = b.new_context(viewport={'width': 1280, 'height': 800})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.route('https://upload.wikimedia.org/**', lambda r: r.abort())
        c.add_init_script(f"window.__PT_DEMO__=true;try{{localStorage.setItem('sim-intro','1');localStorage.setItem('cs-lang','{LANG}')}}catch(e){{}}")
        return c
    # 1. site
    c = ctx(); pg = c.new_page(); pg.goto(FRONT + '/#/'); pg.wait_for_timeout(3000); start_collect(pg.main_frame)
    routes = ['', 'cours', 'missions', 'aeroports', 'appareils', 'trafic', 'admin', 'compte', 'parcours', 'connexion', 'inscription', 'mot-de-passe-oublie']
    parts = pg.evaluate("Array.from(document.querySelectorAll('a[href^=\"#/cours/\"]')).map(a=>a.getAttribute('href'))")
    for r in routes:
        pg.goto(FRONT + '/#/' + r); pg.wait_for_timeout(1500)
    pg.goto(FRONT + '/#/cours'); pg.wait_for_timeout(1500)
    links = set(pg.evaluate("Array.from(document.querySelectorAll('a[href^=\"#/\"]')).map(a=>a.getAttribute('href'))"))
    seen = set()
    while links and len(seen) < (40 if QUICK else 400):
        h = links.pop()
        if h in seen or h.startswith('#/simulateur'): continue
        seen.add(h); pg.goto(FRONT + '/' + h); pg.wait_for_timeout(900)
        for x in pg.evaluate("Array.from(document.querySelectorAll('a[href^=\"#/\"]')).map(a=>a.getAttribute('href'))"):
            if x not in seen and not x.startswith('#/simulateur'): links.add(x)
    grab(pg.main_frame, 'site'); print('site :', len(seen), 'pages,', len(miss), 'textes')
    acs = pg.evaluate("Array.from(document.querySelectorAll('a[href*=\"#/simulateur/go:\"]')).map(a=>a.getAttribute('href'))")
    c.close()
    # 2. moteur : parcours × appareils (toutes les étapes)
    c = ctx(); pg = c.new_page(); pg.goto(FRONT + '/#/simulateur'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]; start_collect(fr); start_collect(pg.main_frame)
    combos = fr.evaluate("""(()=>{ const out=[]; const ks=Object.keys(MISSIONS); for(const k of ks){ const m=MISSIONS[k]; if(m.soon||m.link) continue;
        const all=Object.keys(typeof AC!=='undefined'?AC:{a320:1}); const fw=all.filter(x=>AC[x]&&AC[x].kind==='fw'), rw=all.filter(x=>AC[x]&&AC[x].kind!=='fw');
        const acs=m.acs||(m.ac?[m.ac]:(m.rw?rw:m.fw?fw:all)); out.push([k, acs]); } return out; })()""")
    grab(fr, 'menu'); grab(pg.main_frame, 'menu')
    print('missions :', len(combos))
    done = 0
    for k, acs in combos:
        for ac in (acs[:1] if QUICK else acs):
            try:
                pg.goto(FRONT + f'/#/simulateur/go:{ac}:{k}:guide'); pg.reload(); pg.wait_for_timeout(9000)
                fr = [f for f in pg.frames if f != pg.main_frame][0]; start_collect(fr)
                n = fr.evaluate("(()=>{ try{ return stepsFor().length }catch(e){ return 0 } })()")
                for i in range(n):
                    fr.evaluate(f"(()=>{{ try{{ goStep({i}) }}catch(e){{}} }})()"); pg.wait_for_timeout(120)
                grab(fr, k); done += 1
                print(f'  {k} × {ac} : {n} étapes, total {len(miss)}', flush=True)
            except Exception as e: print('  !', k, ac, str(e)[:120])
            if QUICK and done > 4: break
        if QUICK and done > 4: break
    c.close(); b.close()
json.dump(dict(miss.most_common()), open(os.path.join(OUT, f'missing_{LANG}.json'), 'w'), ensure_ascii=False, indent=0)
print('textes sans traduction :', len(miss), '; caractères :', sum(len(s) for s in miss))
