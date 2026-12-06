"""Cartes et météo du dossier de vol propres au vol choisi (06/12/2026, legacy-ext/cartes.ts).

Pour plusieurs vols : la carte de route, la TEMSI, la WINTEM, la SID et l'approche portent le départ et la destination du vol ;
la TEMSI et le dossier METAR suivent la météo choisie avec le bouton « Météo » ; un lien Windy centré sur le trajet est proposé.

Usage : python3 tests/e2e_cartes.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
GET = """(id)=>{ DOCS.open(id); const v=document.querySelector('#docv'); const sv=[...v.querySelectorAll('svg')].find(x=>x.getBoundingClientRect().width>0);
  return {svg: sv?[...sv.querySelectorAll('text')].map(t=>t.textContent).join(' | '):'', txt:((v.querySelector('pre:not([hidden])')||{}).textContent||'')}; }"""
VOLS = (('b777', 'af-run-cdg', 'FMEE', 'LFPG'), ('a350', 'a350-ory-run', 'LFPO', 'FMEE'), ('a320', 'jfk-cdg', 'KJFK', 'LFPG'))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi, dep, dest in VOLS:
        c = b.new_context(viewport={'width': 1280, 'height': 800})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:free')
        fr = None
        for _ in range(60):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!window.DOCS && !!window.__PS_CARTES__ && !!window.__PS_METEO_APPLY__ && !!MI"): break
            except Exception: pass
        print(f'— {ac} {mi} ({dep} → {dest})')
        cx = fr.evaluate("(()=>{ const c=DOCS.ctx(); return {dep:c.dep, dest:c.dest}; })()")
        check('contexte du dossier = vol choisi', cx == {'dep': dep, 'dest': dest}, cx)
        r = fr.evaluate(GET, 'route')
        check('carte de route : titre avec départ → arrivée et distance', f'CARTE DE ROUTE {dep} → {dest}' in r['svg'] and 'NM' in r['svg'], r['svg'][:120])
        check('carte de route : plus de mention « Atlantique Nord » figée', 'Atlantique Nord' not in r['svg'], r['svg'][:160])
        check('carte de route : METAR des aérodromes du trajet', f'Départ {dep}' in r['txt'] and f'Destination {dest}' in r['txt'], r['txt'][-300:])
        r = fr.evaluate(GET, 'temsi')
        check('TEMSI : titre du vol (plus « ATLANTIQUE NORD »)', f'{dep} → {dest}' in r['svg'] and 'ATLANTIQUE NORD' not in r['svg'], r['svg'][:120])
        r = fr.evaluate(GET, 'wintem')
        check('WINTEM : titre du vol et composante de vent sur la route', f'{dep} → {dest}' in r['svg'] and 'Composante moyenne' in r['svg'], r['svg'][:160])
        r = fr.evaluate(GET, 'sid')
        check('SID : terrain de départ du vol', f'{dep} — DÉPART' in r['svg'], r['svg'][:100])
        r = fr.evaluate(GET, 'app')
        check('approche : terrain d\'arrivée du vol', f'{dest} — APPROCHE' in r['svg'], r['svg'][:100])
        fr.evaluate("__PS_METEO_APPLY__('orage')"); pg.wait_for_timeout(800)
        r = fr.evaluate(GET, 'metar')
        check('METAR : météo choisie (orage) au départ et à destination', 'choisie' in r['txt'] and r['txt'].count('TSRA') >= 2, r['txt'][:300])
        r = fr.evaluate(GET, 'temsi')
        check('TEMSI : météo choisie et aérodromes en orage signalés', 'orage' in r['txt'] and 'Aérodromes en IMC ou orage' in r['txt'], r['txt'][:300])
        w = fr.evaluate("(()=>{ const c=DOCS.ctx(); return __PS_CARTES__.windy(c,{route:()=>DOCS.route().pts}); })()")
        check('lien Windy centré sur le trajet', bool(w) and w['url'].startswith('https://www.windy.com/?'), w)
        fr.evaluate("DOCS.open('temsi')"); pg.wait_for_timeout(1500)
        check('lien Windy affiché sous la TEMSI', fr.evaluate("!!document.querySelector('#docv .ps-windy a[href*=\"windy.com\"]')"))
        check('aucune erreur JavaScript', not errs, errs[:2])
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
