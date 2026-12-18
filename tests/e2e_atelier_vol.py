"""Atelier : « Parcours complet » aligné exactement sur les étapes du vol guidé (demande de l'auteur du 14/12/2026 17:04 :
« intégrer exactement les étapes d'un vol entier dans l'atelier : décollage, vol, atterrissage »).

Pour chaque appareil : les étapes du vol guidé (stepsFor, même type) apparaissent toutes, dans l'ordre, avec leurs phases ; toutes
les actions d'origine de l'atelier sont conservées ; la barre de phases va de Préparation à Fin (décollage, croisière, descente,
approche, atterrissage compris) ; le parcours se déroule en AUTO jusqu'au bout sans erreur.
Usage : FRONT_URL=http://localhost:8767/ THREE_PATH=… python3 tests/e2e_atelier_vol.py
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } var x = document.querySelector('#rtprop .x'); if (x) x.click(); } catch (e) {} }, 300);"
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
NEED = ['Préparation', 'Au sol, à pied', 'Cockpit', 'Mise en route', 'Décollage', 'Croisière', 'Atterrissage', 'Parking', 'Fin']
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 860})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script(PREP_EXIT); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('ps-rt','0')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:b777:full-777-af:guide')
    fr = None
    for _ in range(80):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!window.SYSAT && !!window.__PS_ATLVOL__ && GD.steps.length>5"): break
        except Exception: pass
    pg.wait_for_timeout(1500)
    for k in ['b777', 'a320', 'a350', 'lj60', 'c172', 'h125', 's76', 'r44']:
        r = fr.evaluate("""(k)=>{ const t=SYSAT.MOD[k].tours.vol; const G=__PS_ATLVOL__.gdFor(k); const st=t.build(); const gd=st.filter(s=>s.atl==='gd');
          const titles=gd.map(s=>s.t), want=G.map(g=>g.t); const ph=[]; st.forEach(s=>{ if(s.ph && ph.indexOf(s.ph)<0) ph.push(s.ph); });
          return {n:st.length, act:st.filter(s=>s.atl!=='gd').length, same: JSON.stringify(titles)===JSON.stringify(want), G:G.length, ph}; }""", k)
        L = fr.evaluate("""(k)=>{ const t=SYSAT.MOD[k].tours.vol; const b=t.build; t.build=function(){ return []; }; return 0; }""", k) if False else None
        check(f'{k} : les {r["G"]} étapes du vol guidé, dans l\'ordre, avec leurs titres', r['same'] and r['G'] >= 12, r)
        need = [x if not (k == 'c172' and x == 'Croisière') else 'Tour de piste' for x in NEED]   # le Cessna fait un tour de piste
        check(f'{k} : phases de Préparation à Fin (décollage, {"tour de piste" if k == "c172" else "croisière"}, atterrissage compris)', all(any(p.startswith(n) for p in r['ph']) for n in need), r['ph'])
    # actions d'origine conservées (on compare au parcours d'origine sans la reconstruction)
    r = fr.evaluate("""(()=>{ const out={}; ['b777','a320','c172','h125'].forEach(k=>{ const t=SYSAT.MOD[k].tours.vol; const before=__PS_ATLVOL__.n; const st=t.build(); out[k]=[st.filter(s=>s.atl!=='gd').length, __PS_ATLVOL__.last.atl]; }); return out; })()""")
    check('toutes les actions d\'origine de l\'atelier sont conservées (b777, a320, c172, h125)', all(v[0] == v[1] for v in r.values()), r)
    # déroulé AUTO complet (777) : barre de phases et fin sans erreur
    fr.evaluate("SYSAT.open('b777'); SYSAT.MOD.b777.tours.vol._ok = true; SYSAT.tourStart('vol','auto')"); pg.wait_for_timeout(1500)   # formulaire d'équipage passé (valeurs par défaut)
    phb = fr.evaluate("(()=>{ const e=[...document.querySelectorAll('.phb')].find(x=>x.offsetParent!==null) || document.querySelector('.phb'); return e ? (e.innerText||e.textContent) : ''; })()")
    dbg = fr.evaluate("(()=>{ const t=document.querySelector('#sysat .tour'); const S=document.querySelector('#sysat'); return [!!S, S&&S.hidden, t?t.innerText.slice(0,200):'pas de .tour', [...document.querySelectorAll('#sysat .phb')].length]; })()")
    check('barre de phases de l\'atelier : Préparation … Décollage … Croisière … Atterrissage … Fin', all(x.upper() in phb.upper() for x in ['Préparation', 'Décollage', 'Croisière', 'Approche', 'Atterrissage', 'Fin']), (phb[:300], dbg))
    seen = set(); last = -1
    for i in range(900):
        try: fr.evaluate("SYSAT._t.ff()")
        except Exception: pass
        pg.wait_for_timeout(250)
        ti = fr.evaluate("SYSAT._t.TI"); seen.add(ti); last = ti
        if i % 60 == 0: print('    … étape', ti, fr.evaluate("(SYSAT._t.TOUR.st[SYSAT._t.TI]||{}).t||(SYSAT._t.TOUR.st[SYSAT._t.TI]||{}).c||''"), flush=True)
        if fr.evaluate("!SYSAT._t.TOUR || SYSAT._t.TI >= SYSAT._t.TOUR.st.length"): break
    n = fr.evaluate("SYSAT._t.TOUR ? SYSAT._t.TOUR.st.length : 0")
    check('AUTO : le parcours complet du 777 se déroule jusqu\'à la dernière étape', last >= n - 1 or fr.evaluate("SYSAT._t.TI >= SYSAT._t.TOUR.st.length"), (last, n))
    check('aucune erreur JavaScript', not errs, errs[:3])
    b.close()
print(f'\n{ok}/{ok + ko} vérifications')
sys.exit(0 if ko == 0 else 1)
