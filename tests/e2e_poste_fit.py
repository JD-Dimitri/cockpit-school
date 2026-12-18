"""Matrice minimale des aménagements (ne vaut pas recette photoréaliste).
FRONT_URL=file:///chemin/standalone.html CHROMIUM_PATH=/chemin/chromium python tests/e2e_poste_fit.py
"""
import os
from playwright.sync_api import sync_playwright
url = os.environ.get('FRONT_URL', 'http://localhost:8766/')
expected = {'c172':4, 'a320':2, 'a350':2, 'b777':2, 'lj60':2, 's76':2, 'h125':5, 'r44':4, 'rafale':0}
with sync_playwright() as p:
    options = dict(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    if os.environ.get('CHROMIUM_PATH'): options['executable_path']=os.environ['CHROMIUM_PATH']
    b=p.chromium.launch(**options); pg=b.new_page(viewport={'width':1280,'height':800})
    pg.add_init_script("try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg.goto(url.split('#')[0]+'#/simulateur',wait_until='domcontentloaded')
    for _ in range(60):
        pg.wait_for_timeout(500); fr=next((f for f in pg.frames if f!=pg.main_frame),None)
        if fr:
            try:
                if fr.evaluate('!!window.__PS_POSTE_FIT__ && !!window.__PS_RAFALE__ && !!window.__PS_HUMAN__'): break
            except Exception: pass
    else: raise AssertionError('extensions indisponibles')
    for k,n in expected.items():
        r=fr.evaluate('''k=>{selAC=k;selMI=Object.keys(MISSIONS).find(x=>x.includes(k)&&typeof MISSIONS[x].start==='function')||Object.keys(MISSIONS).find(x=>typeof MISSIONS[x].start==='function'&&(MISSIONS[x].ac===k||MISSIONS[x].kind===AC[k].kind))||'jfk-cdg';startMission();setView('ck');placeCamera();__PS_HUB__.tick();const f=__PS_POSTE_FIT__;return {key:f.key,seats:f.seats.length,on:!!f.group?.visible,err:window.__PS_HUBERR__,own:!!MODEL.userData.raf?.seats,unique:new Set(f.seats.map(s=>s.id)).size};}''',k)
        assert r['key']==k and r['seats']==n and r['unique']==n and not r['err'], (k,r)
        assert (r['own'] and not r['on']) if k=='rafale' else r['on'], (k,r)
        print('PASS',k,r,flush=True)
        if k=='c172':
            fr.evaluate('__PS_HUMAN__.load()')
            for _ in range(60):
                pg.wait_for_timeout(500)
                if fr.evaluate('!!__PS_POSTE_CREW__.art?.cap?.obj.userData.psSeatAnchor'):break
            else: raise AssertionError('bassin du pilote C172 non ancré')
    b.close()
