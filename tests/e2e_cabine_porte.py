"""Cabine (demandes de l'auteur du 14/12/2026 17:04 et 17:06) : passagers assis face à l'avant (ils regardaient le dossier) ;
boutons « ‹ Avant / Arrière › » utilisables sur téléphone (ils étaient sous le panneau d'étape) ; bouton « 🚪 Poste » : on remonte
l'allée, la porte du poste s'ouvre, on entre dans le poste ; en revenant en cabine, la porte est refermée et l'office est en place.
Usage : FRONT_URL=http://localhost:8767/ THREE_PATH=… python3 tests/e2e_cabine_porte.py
"""
import os, pathlib, sys, math
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } var x = document.querySelector('#rtprop .x'); if (x) x.click(); } catch (e) {} }, 300);"
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
TOP = """(sel)=>{ const b=document.querySelector(sel); if(!b) return 'absent'; const r=b.getBoundingClientRect(); const e=document.elementFromPoint(r.x+r.width/2, r.y+r.height/2); return e===b || b.contains(e) ? 'ok' : (e && (e.id || e.className || e.tagName)); }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 390, 'height': 844})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script(PREP_EXIT); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:b777:full-777-af:guide')
    fr = None
    for _ in range(80):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!window.__PS_CAB2__ && GD.steps.length>5"): break
        except Exception: pass
    fr.evaluate("setView('cab')")
    n = 0
    for _ in range(40):
        pg.wait_for_timeout(1000); n = fr.evaluate("Object.keys(__PS_CAB2__.art).length")
        if n > 4: break
    ry = fr.evaluate("Object.values(__PS_CAB2__.art).map(h=>+h.obj.rotation.y.toFixed(2))")
    check(f'passagers articulés ({n}) assis face à l\'avant (demi-tour, plus face au dossier)', n > 4 and all(abs(r - math.pi) < 0.02 for r in ry), ry[:6])
    for sel, nm in (('#cabnav [data-s="1"]', '‹ Avant'), ('#cabnav [data-s="-1"]', 'Arrière ›'), ('#cabnav [data-door]', '🚪 Poste')):
        t = fr.evaluate(TOP, sel)
        check(f'téléphone : bouton « {nm} » visible et non recouvert', t == 'ok', t)
    bb = pg.locator('iframe').first.bounding_box()
    r = fr.evaluate("(()=>{ const b=document.querySelector('#cabnav [data-s=\"-1\"]').getBoundingClientRect(); return [b.x+b.width/2, b.y+b.height/2]; })()")
    def settle(p_ref):   # rendu logiciel lent (≈ 1 image/s avec 24 passagers articulés) : on attend la fin de l'animation
        v = p_ref
        for _ in range(20):
            pg.wait_for_timeout(500); w = fr.evaluate("CABIN.pos()")
            if abs(w - p_ref) > 0.2 and abs(w - v) < 0.01: return w
            v = w
        return v
    p0 = fr.evaluate("CABIN.pos()"); pg.mouse.click(bb['x'] + r[0], bb['y'] + r[1]); p1 = settle(p0)
    check('« Arrière › » : on recule d\'un rang dans l\'allée', p1 > p0 + 0.2, (p0, p1))
    r = fr.evaluate("(()=>{ const b=document.querySelector('#cabnav [data-s=\"1\"]').getBoundingClientRect(); return [b.x+b.width/2, b.y+b.height/2]; })()")
    pg.mouse.click(bb['x'] + r[0], bb['y'] + r[1]); p2 = settle(p1)
    check('« ‹ Avant » : on avance d\'un rang vers le poste (jusqu\'à la cloison au plus, RC04)', p2 < p1 - 0.2, (p1, p2))
    fr.evaluate("CABIN.setPos(CABIN.cam().rows[8].z)"); pg.wait_for_timeout(800)
    r = fr.evaluate("(()=>{ const b=document.querySelector('#cabnav [data-door]').getBoundingClientRect(); return [b.x+b.width/2, b.y+b.height/2]; })()")
    pg.mouse.click(bb['x'] + r[0], bb['y'] + r[1])
    st = []
    for _ in range(120):
        pg.wait_for_timeout(500); st.append(fr.evaluate("({v:view, o:+((__PS_CAB2__.door()||{}).open||0).toFixed(2), b:!!(__PS_CAB2__.door()||{}).busy, obst:((__PS_CAB2__.door()||{}).obst||[]).map(o=>o.visible)})"))
        if st[-1]['v'] == 'ck': break
    d = fr.evaluate("(()=>{ const D=__PS_CAB2__.door(); return D ? {z:D.z, obst:(D.obst||[]).length} : null; })()")
    check('« 🚪 Poste » : porte posée contre la cloison avant (office avant contourné)', d is not None and d['obst'] >= 0, d)
    check('« 🚪 Poste » : on remonte l\'allée, la porte s\'ouvre (office avant écarté pendant le passage)', any(s['v'] == 'cab' and s['o'] >= 0.99 and all(not x for x in s['obst']) for s in st), st)
    check('« 🚪 Poste » : on entre dans le poste de pilotage (vue Cockpit)', st[-1]['v'] == 'ck', st[-1])
    fr.evaluate("setView('cab')"); pg.wait_for_timeout(4000)
    r2 = fr.evaluate("({o:(__PS_CAB2__.door()||{}).open, ry:(__PS_CAB2__.door()||{h:{rotation:{y:9}}}).h.rotation.y, obst:((__PS_CAB2__.door()||{}).obst||[]).map(o=>o.visible)})")
    check('retour en cabine : porte refermée, office avant de nouveau en place', not r2['o'] and abs(r2['ry']) < 1e-6 and all(r2['obst']), r2)
    check('aucune erreur JavaScript', not errs, errs[:3])
    b.close()
print(f'\n{ok}/{ok + ko} vérifications')
sys.exit(0 if ko == 0 else 1)
