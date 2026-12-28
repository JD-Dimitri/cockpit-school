"""Revenir à une étape antérieure ne relance ni la mission, ni l'introduction, ni la salle de préparation ; après un accident, on peut reprendre l'étape.
Servir frontend/dist (FRONT_URL, défaut http://localhost:8766), puis : python3 tests/e2e_retour_etape.py [appareil…]"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); ko = []
MI = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac in sys.argv[1:] or ['c172', 'b777', 'h125']:
        c = b.new_context(viewport={'width': 1000, 'height': 640}); c.add_init_script("window.__PT_DEMO__=true; try{localStorage.setItem('ps-intro-vol','1')}catch(e){}")   # introduction ouverte comme chez l'élève
        g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:{ac}:{MI[ac]}:guide'); f = None
        for _ in range(240):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&GD.steps.length>3&&!!window.__PS_RETOUR__&&__PS_INTROV__.on"): break
            except Exception: pass
        E = f.evaluate; ok(E("__PS_INTROV__.on"), f'{ac} : l\'introduction s\'ouvre au premier départ')
        E("()=>{ __PS_INTROV__.lancer(); window.__N=0; const s0=startMission; startMission=function(){ __N++; return s0.apply(this,arguments); }; }"); g.wait_for_timeout(1500)
        n = E("GD.steps.length"); fl = E("GD.steps.findIndex(s=>/climb|cruise|hCruise|pattern/.test(s.fly||''))"); E(f"JUMP({fl},'guide')"); g.wait_for_timeout(1500)
        ok(E(f"GD.i==={fl}&&!S.onGround"), f'{ac} : étape {fl} sur {n}, en vol')
        ta = max(1, E("GD.steps.findIndex(s=>/taxiOut|takeoff|hTakeoff/.test(s.fly||''))"))
        for k in (ta, 1, 0):
            E("()=>{ const i=document.getElementById('ps-prep'); window.__V=[]; window.__T=setInterval(()=>{ if(__PS_INTROV__.on||(i&&i.style.display==='block')) __V.push(1); },50); }"); E(f"JUMP({k},'guide')"); g.wait_for_timeout(2200); E("clearInterval(__T)")
            r = E("()=>({i:GD.i, n:__N, v:__V.length, sol:S.onGround, p:paused, m:document.getElementById('menu').hidden, v2:S.V, e:__PS_RETOUR__.err})")
            ok(r['i'] == k and r['n'] == 0 and r['v'] == 0 and r['sol'] and not r['p'] and r['m'] and not r['e'], f'{ac} : retour à l\'étape {k}, sans relance ni salle de préparation', r)
        E(f"JUMP({fl},'guide')"); g.wait_for_timeout(1500); ok(E(f"GD.i==={fl}&&!S.onGround"), f'{ac} : on peut repartir en avant')
        E("crash(-20,false)")
        for _ in range(40):
            g.wait_for_timeout(500)
            if E("!!document.querySelector('#ps-enq [data-e=etape]')"): break
        ok(E("!!document.querySelector('#ps-enq [data-e=etape]')"), f'{ac} : après l\'accident, bouton « Reprendre cette étape »')
        E("()=>{document.querySelector('#ps-enq [data-e=etape]').click()}"); g.wait_for_timeout(2000); r = E("()=>({i:GD.i,c:!!crashed,n:__N,x:!!document.getElementById('ps-enq'),fx:CRASHFX.on,v:__PS_INTROV__.on,p:paused,air:!S.onGround,e:__PS_RETOUR__.err})")
        ok(r['i'] == fl and not r['c'] and r['n'] == 0 and not r['x'] and not r['fx'] and not r['v'] and not r['p'] and r['air'], f'{ac} : l\'étape reprend en vol, épave effacée', r)
        ok(not er, f'{ac} : aucune erreur JavaScript', er[:3]); c.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
