"""Durée réelle du parcours de l'atelier : plan des phases, croisière calculée, taux de montée en ft/min, bouton ⏩/⏱ (dist/ servi sur http://localhost:8766)."""
import json
from playwright.sync_api import sync_playwright
THREE='/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':1366,'height':900}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur'); pg.wait_for_timeout(12000)
    fr=[f for f in pg.frames if f!=pg.main_frame][0]
    fr.evaluate("(()=>{ const s=document.getElementById('ps-start'); if(s) s.remove(); SYSAT.open('a320'); })()"); pg.wait_for_timeout(800)
    fr.evaluate("__PS_SCAN__.go()"); pg.wait_for_timeout(2500)
    r=fr.evaluate("""(()=>{const T=SYSAT._t.TOUR, P=__PS_RT__.plan; const byPh={}; T.st.forEach((s,i)=>{ if(P.dur[i]!=null){ byPh[s._rph]=(byPh[s._rph]||0)+P.dur[i]; } }); for(const k in byPh) byPh[k]=Math.round(byPh[k]/60*10)/10; return {on:__PS_RT__.on, err:__PS_RT__.err, total:P.totalMin, cr:P.cr, byPh, bar:(document.querySelector('#sysat .rtb')||{}).textContent}})()""")
    ok=[]
    ok.append(('plan actif, sans erreur', r['on'] and not r['err']))
    ok.append(('croisière JFK→CDG calculée (≈3150 NM, 6 h 15)', r['cr']['dist'] and 3000<r['cr']['dist']<3300 and 340<r['cr']['min']<400))
    ok.append(('phases au sol estimées (préparation 30 min, embarquement 25 min)', r['byPh'].get('Préparation')==30 and r['byPh'].get('Cabine')==25))
    ok.append(('bandeau temps réel affiché', 'Durée réelle' in (r['bar'] or '')))
    # climb check: realistic rate
    fr.evaluate("(()=>{SYSAT.S.fl.alt=1000; SYSAT.S.fl.tAlt=10000; SYSAT.S.fl.rate=1800; SYSAT._t.adv(600);})()")
    a=fr.evaluate("Math.round(SYSAT.S.fl.alt)"); ok.append(('montée 1800 ft/min : +1800 ft en 60 s (%d)'%a, 2700<a<2900))
    
    fr.evaluate("document.querySelector('#sysat [data-rt]').click()"); pg.wait_for_timeout(1200)
    o=fr.evaluate("[__PS_RT__.on, document.querySelector('#sysat .rtb').textContent]"); ok.append(('bouton : passage en mode accéléré', o[0] is False and 'accéléré' in o[1]))
    fr.evaluate("document.querySelector('#sysat [data-rt]').click()")
    ok.append(('aucune erreur JavaScript', not errs)); b.close()
    [print(('✔ ' if v else '✘ ')+n) for n,v in ok]; print('%d/%d vérifications'%(sum(1 for _,v in ok if v),len(ok))); import sys; sys.exit(0 if all(v for _,v in ok) else 1)
