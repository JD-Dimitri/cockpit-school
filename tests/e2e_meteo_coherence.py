"""OBS-09 (20/12/2026) : un imprévu météo ne peut plus contredire la météo imposée ni un autre imprévu au même endroit (meteo.ts) ;
le mode instructeur l'accepte en le signalant « TEST ARTIFICIEL » (meteo-vis.ts). Servir frontend/dist sur le port 8766."""
import os, sys, pathlib
sys.path.insert(0, '/home/claude/diag') if os.path.exists('/home/claude/diag') else None
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js'))
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1366, 'height': 768})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script(PREP_EXIT); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.removeItem('ps-wxmode');}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide')
    fr = None
    for _ in range(90):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("typeof MI!=='undefined' && !!MI && $('menu').hidden && !!window.__PS_WXMOD__ && !!__PS_WXMOD__.mode"): break
        except Exception: pass
    r = fr.evaluate("""(()=>{ const M=__PS_WXMOD__; Object.assign(S,{onGround:false,alt:20000*FT,V:220}); M.clearImprevus(); M.user();
      if(M.set().indexOf('sec')>=0) M.toggle('sec'); M.toggle('sec');   /* temps sec coché par l'élève : condition imposée */ const o={mode0:M.mode(), base:M.set().slice()};
      o.refus = M.imprevu('orage-route')===null; o.raison=(M.refus()||{}).c; o.n0=M.extras().length;
      M.mode('instructeur'); const e=M.imprevu('orage-route'); o.acc=!!e; o.art=!!(e&&e.artificiel); o.artG=M.artificiel();
      M.clearImprevus(); M.mode('coherent'); M.toggle('sec'); o.base2=M.set().slice();
      const e2=M.imprevu('orage-route'); o.ok2=!!e2 && !e2.artificiel;
      const e3=M.imprevu('cat'); o.ok3=!!e3;
      M.clearImprevus(); return o; })()""")
    check('mode par défaut : météo cohérente', r['mode0'] == 'coherent', r)
    check('temps sec imposé + orage sur la route : refusé, avec la raison', r['refus'] and r['n0'] == 0 and r['raison'] and 'orage' in r['raison'][0], r)
    check('mode instructeur : accepté et marqué TEST ARTIFICIEL', r['acc'] and r['art'] and r['artG'], r)
    check('sans temps sec imposé : orage accepté, non artificiel', r['ok2'], r)
    check('turbulence en air clair ajoutée : compatible', r['ok3'], r)
    fr.evaluate("(()=>{ const i=GD.steps.findIndex(s=>s.ph&&s.ph!=='Préparation'); if(i>=0) GD.i=i; document.getElementById('ps-wxb').click(); })()"); pg.wait_for_timeout(1200)
    has = fr.evaluate("!!document.querySelector('#ps-wxp [data-wxmode]')")
    check('panneau en vol : interrupteur du mode instructeur présent', has)
    check('aucune erreur de page', not errs, errs[:2])
    b.close()
print(f'{ok}/{ok+ko} vérifications'); sys.exit(1 if ko else 0)
