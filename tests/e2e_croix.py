"""Croix de fermeture et affichages stables (06/12/2026 21:18) : chaque bouton « ✕ / × / X » visible ferme la boîte qui le porte ;
la check-list ne bouge pas pendant la simulation.

Usage : python3 tests/e2e_croix.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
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
LIST = """(()=>{ const out=[]; document.querySelectorAll('button,[role=button]').forEach((b,i)=>{ if(!__PS_STAB__.isX(b)) return; const r=b.getBoundingClientRect(); if(!r.width||!b.getClientRects().length) return; const cs=getComputedStyle(b); if(cs.visibility==='hidden') return;
  const box=__PS_STAB__.boxOf(b); if(!box) return; b.dataset.tx='x'+i; out.push({k:'x'+i, box:box.id||box.className||box.tagName}); }); return out; })()"""
SHOWN = """(k)=>{ const b=document.querySelector('[data-tx="'+k+'"]'); if(!b) return false; const box=__PS_STAB__.boxOf(b); if(!box||!box.isConnected||box.hidden) return false; const cs=getComputedStyle(box); return cs.display!=='none'&&cs.visibility!=='hidden'&&box.getClientRects().length>0; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 390, 'height': 844})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a320:full-fw:guide')
    fr = None
    for _ in range(60):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!MI && GD.on && !!window.__PS_STAB__"): break
        except Exception: pass
    pg.wait_for_timeout(3000)
    # ouvrir plusieurs boîtes : salle de préparation fermée, check-list, document, écran d'embarquement, plan de cabine
    rounds = [("(()=>{ })()", 'au départ'), ("CKL.open()", 'check-list'), ("DOCS.open('metar')", 'document'), ("__PS_EMB__.open('pax')", 'écran d\'embarquement'), ("__PS_EMB__.seatMap('3A')", 'plan de cabine')]
    seen = set()
    for js, name in rounds:
        try: fr.evaluate(js)
        except Exception as e: print('   (', name, ':', str(e)[:80], ')')
        pg.wait_for_timeout(1200)
        L = fr.evaluate(LIST)
        for x in L:
            if not fr.evaluate(SHOWN, x['k']): continue
            key = x['box']
            if key in seen: continue
            seen.add(key)
            fr.evaluate("(k)=>document.querySelector('[data-tx=\"'+k+'\"]').click()", x['k']); pg.wait_for_timeout(700)
            check(f'{name} : la croix ferme « {key} »', not fr.evaluate(SHOWN, x['k']), key)
    # stabilité : check-list ouverte, défilée, pendant 6 s de simulation
    fr.evaluate("CKL.open()"); pg.wait_for_timeout(800)
    fr.evaluate("(()=>{ const bd=document.querySelector('#ckl .bd'); if(bd) bd.scrollTop=300; })()"); pg.wait_for_timeout(200)
    y0 = fr.evaluate("(document.querySelector('#ckl .bd')||{}).scrollTop||0"); pg.wait_for_timeout(6000)
    y1 = fr.evaluate("(document.querySelector('#ckl .bd')||{}).scrollTop||0")
    check('check-list : position de lecture stable pendant la simulation', abs(y1 - y0) < 2, (y0, y1))
    check('aucune erreur JavaScript', not errs, errs[:2])
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
