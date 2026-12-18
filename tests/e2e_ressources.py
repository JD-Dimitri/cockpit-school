"""Salle de préparation : l'icône de chaque tâche ouvre ses documents et des ressources en ligne (07/12/2026, preparation.ts).
Météo : documents METAR/TAF, ATIS, TEMSI, WINTEM + Windy et cartes des reliefs ; idem pour les autres tâches.

Usage : python3 tests/e2e_ressources.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
SHOT = os.environ.get('SHOT')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 412, 'height': 900})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:b777:full-777-af:guide')
    fr = None
    for _ in range(60):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!MI && !!window.__PS_RES__ && !!document.querySelector('#ps-prep [data-res]')"): break
        except Exception: pass
    keys = fr.evaluate("[...document.querySelectorAll('#ps-prep [data-res]')].map(x=>x.dataset.res)")
    check(f'une icône cliquable par tâche ({len(keys)})', len(keys) >= 7, keys)
    fr.evaluate("document.querySelector('#ps-prep [data-res=meteo]').click()"); pg.wait_for_timeout(500)
    r = fr.evaluate("(()=>{ const w=document.getElementById('ps-res'); if(!w) return null; return {docs:[...w.querySelectorAll('[data-doc]')].map(x=>x.dataset.doc), links:[...w.querySelectorAll('a')].map(a=>a.href)}; })()")
    check('météo : documents METAR/TAF, ATIS, TEMSI, WINTEM', bool(r) and all(d in r['docs'] for d in ('metar', 'atis', 'temsi', 'wintem')), r and r['docs'])
    check('météo : Windy et cartes des reliefs (OpenTopoMap, Google Maps)', bool(r) and any('windy.com' in u for u in r['links']) and any('opentopomap' in u for u in r['links']) and any('google.com/maps' in u for u in r['links']), r and r['links'])
    check('liens ouverts dans un nouvel onglet', fr.evaluate("[...document.querySelectorAll('#ps-res a')].every(a=>a.target==='_blank' && /noopener/.test(a.rel))"))
    if SHOT: pg.screenshot(path=f'{SHOT}/ressources_meteo.png')
    fr.evaluate("document.querySelector('#ps-res [data-alldocs]').click()"); pg.wait_for_timeout(1200)
    r = fr.evaluate("(()=>{ const v=document.getElementById('docv'); const a=v.getBoundingClientRect(); const t=document.elementFromPoint(a.left+a.width/2, a.top+a.height/2); return {cur:DOCS.cur(), nav:(document.getElementById('ps-resnav')||{}).textContent||'', vis:!v.hidden&&v.getClientRects().length>0, salle:document.getElementById('ps-prep').style.display==='block'}; })()")
    check('« Ouvrir tous les documents » : 1er document affiché (salle effacée), barre 1 / 4', r['cur'] == 'metar' and '1 / 4' in r['nav'] and r['vis'] and not r['salle'], r)
    if SHOT: pg.screenshot(path=f'{SHOT}/ressources_doc.png')
    fr.evaluate("document.querySelector('#ps-resnav [data-n]').click()"); pg.wait_for_timeout(800)
    check('▶ : document suivant (ATIS)', fr.evaluate("DOCS.cur()") == 'atis' and '2 / 4' in fr.evaluate("document.getElementById('ps-resnav').textContent"))
    fr.evaluate("document.querySelector('#ps-resnav [data-q]').click()"); pg.wait_for_timeout(1000)
    check('✕ : documents fermés, panneau des ressources de retour', fr.evaluate("!document.getElementById('ps-resnav') && document.getElementById('ps-res').style.display!=='none'"))
    fr.evaluate("document.querySelector('#ps-res [data-x]').click()")
    for k in keys:
        fr.evaluate(f"document.querySelector('#ps-prep [data-res={k}]').click()"); pg.wait_for_timeout(250)
        n = fr.evaluate("(()=>{ const w=document.getElementById('ps-res'); return w?[w.querySelectorAll('[data-doc]').length, w.querySelectorAll('a').length]:[0,0]; })()")
        check(f'tâche « {k} » : documents et ressources en ligne', n[0] >= 2 and n[1] >= 3, n)
        fr.evaluate("(()=>{ const x=document.querySelector('#ps-res [data-x]'); if(x) x.click(); })()")
    check('aucune erreur JavaScript', not errs, errs[:2])
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
