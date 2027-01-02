"""Régression 16/12 13:18 : les boutons de vol de la fiche ne lançaient plus rien (téléphone, toucher réel).
Lance : A320 parcours complet guidé, Rafale guidé, Rafale automatique (l'avion doit avancer). Serveur : frontend/dist sur :8766."""
from playwright.sync_api import sync_playwright
import os
THREE=os.environ.get('THREE_PATH') or '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'
CAS=[('a320','full-fw','guide'),('rafale','rafale-lfrj-lfrj','guide'),('rafale','rafale-pa-pa','guide'),('rafale','rafale-lfrj-lfrj','auto')]
ok=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader'])
    for ac,mi,mode in CAS:
        c=b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8766/#/simulateur'); pg.wait_for_timeout(11000)
        fr=[f for f in pg.frames if f!=pg.main_frame][0]
        fr.locator('#ps-start [data-start]').tap(); pg.wait_for_timeout(800)
        fr.locator('#ps-aero .av[data-k="%s"]>summary'%ac).tap(); pg.wait_for_timeout(500); fr.locator('#ps-aero .av[data-k="%s"] [data-fiche]'%ac).tap(); pg.wait_for_timeout(800)
        el=fr.locator('#ps-fiche .go[data-mi="%s"][data-mode="%s"]'%(mi,mode)); el.scroll_into_view_if_needed(); el.tap(); pg.wait_for_timeout(4000)
        for _ in range(60 if mode=='auto' else 0):      # machine lente : on attend que l'avion roule vraiment, 60 s au plus
            if fr.evaluate('S.V/0.5144')>20: break
            pg.wait_for_timeout(1000)
        r=fr.evaluate("({ac:ACK, mi:selMI, menu:document.getElementById('menu').hidden, gd:GD.on, n:GD.steps.length, kt:Math.round(S.V/0.5144)})")
        good=r['ac']==ac and r['mi']==mi and r['menu'] and r['gd'] and r['n']>0 and (mode!='auto' or r['kt']>20) and not errs
        ok+=good; print(('✔' if good else '✘'),ac,mi,mode,r,errs[:2]); c.close()
    b.close()
print(f'{ok}/{len(CAS)} vérifications')
