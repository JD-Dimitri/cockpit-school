"""Météo interdite pour l'appareil : boîte « Vol non autorisé » avant le départ, puis bilan qui met la décision de partir en premier. Météo correcte : rien.
Servir frontend/dist (FRONT_URL), puis : python3 tests/e2e_decision.py"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); ko = []
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
def ouvrir(b, ac, mi):
    c = b.new_context(viewport={'width': 390, 'height': 780}); c.add_init_script("window.__PT_DEMO__=true; try{localStorage.setItem('ps-nogo','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(90000); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e)[:200]))
    g.goto(f'{U}/#/simulateur/go:{ac}:{mi}:guide'); f = None
    for _ in range(240):
        g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!window.__PS_DECISION__"): break
        except Exception: pass
    f.evaluate("()=>{ renderer.render=function(){}; try{__PS_NAR_STOP__()}catch(e){} __PS_PREP__.open=false; document.getElementById('ps-prep').style.display='none'; }"); return c, g, f
BO = "!!document.getElementById('ps-nogo')"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c, g, f = ouvrir(b, 'c172', 'full-c172'); E = f.evaluate
    E("JUMP(3,'guide')"); g.wait_for_timeout(2500); ok(not E(BO) and not E("__PS_DECISION__.raisons().length"), 'c172, beau temps : le vol est autorisé', E("__PS_DECISION__.raisons()"))
    for k, cle in (('orage', 'orage'), ('neige', 'givre'), ('brouillard', 'vis'), ('vent', 'vent'), ('pluie', 'plafond')):
        E(f"__PS_METEO_APPLY__('{k}')"); g.wait_for_timeout(400); r = E("__PS_DECISION__.raisons().map(x=>x.k)"); ok(cle in r, f'c172, {k} : refusé ({", ".join(r)})', r)
    E("__PS_METEO_APPLY__('orage')"); g.wait_for_timeout(1800); ok(E(BO) and E("paused"), 'c172 : boîte « Vol non autorisé », vol en pause'); t = E("document.getElementById('ps-nogo').innerText"); ok('Orage' in t and 'Reporter' in t, 'la boîte donne la raison et propose de reporter', t[:200])
    ok(E("(()=>{const w=document.querySelector('#ps-nogo .w').getBoundingClientRect();return w.left>=0&&w.right<=innerWidth&&w.bottom<=innerHeight+1})()"), 'la boîte tient sur un téléphone')
    E("document.querySelector('#ps-nogo [data-n=report]').click()"); g.wait_for_timeout(1800); ok(not E(BO) and not E("__PS_DECISION__.raisons().length") and not E("paused"), 'reporter : météo dégagée, vol autorisé', E("__PS_DECISION__.raisons()"))
    E("__PS_METEO_APPLY__('orage')"); g.wait_for_timeout(1800); E("document.querySelector('#ps-nogo [data-n=exo]').click()"); g.wait_for_timeout(500); E("JUMP(GD.steps.findIndex(s=>s.fly==='pattern'),'guide')"); g.wait_for_timeout(2500); ok(not E(BO) and E("!!__PS_DECISION__.depart&&__PS_DECISION__.depart.f===1"), 'exercice : on peut continuer, c\'est enregistré', E("__PS_DECISION__.depart"))
    E("crash(-15,false)"); g.wait_for_timeout(2500); t = E("(document.getElementById('ps-enq')||{}).innerText||''"); L = E("__PS_ENQ__.rep.lecons.map(x=>x.procedure+' : '+x.texte)")
    ok('Vol non autorisé' in t.split('\n')[0] and 'ne devait pas partir' in t, 'le bilan commence par « Vol non autorisé »', t[:300]); ok('Vol non autorisé' in L[0] and 'reporte' in L[0], 'premier enseignement : ne pas partir, reporter', L)
    ok(not any('réserve finale' in x for x in L) and 'Réservoirs presque vides' not in t, 'plus de conseil sur le carburant quand il en reste', L); ok(not g.er and not E("__PS_DECISION__.err"), 'aucune erreur', (g.er[:3], E("__PS_DECISION__.err"))); c.close()
    c, g, f = ouvrir(b, 'a320', 'full-fw'); E = f.evaluate; E("JUMP(3,'guide')"); E("__PS_METEO_APPLY__('pluie')"); g.wait_for_timeout(1800); ok(not E("__PS_DECISION__.raisons().length"), 'a320, pluie modérée : le vol reste autorisé', E("__PS_DECISION__.raisons()")); E("__PS_METEO_APPLY__('ouragan')"); g.wait_for_timeout(1800); ok(E(BO), 'a320, ouragan : refusé'); c.close(); b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
