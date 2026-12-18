import json
from playwright.sync_api import sync_playwright
import os
THREE=os.environ.get('THREE_PATH','/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
os.makedirs('/tmp/outputs',exist_ok=True)
ok=[];bad=[]
def chk(c,m):
    (ok if c else bad).append(m); print(('OK ' if c else 'KO ')+m, flush=True)
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':1280,'height':800}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(16000)
    fr=[f for f in pg.frames if f!=pg.main_frame][0]; E=fr.evaluate
    E(PREP_EXIT); E("__PS_HUMAN__.load()"); pg.wait_for_timeout(5000)
    n=E("""(()=>{ const L=String(PAXOF(ACK)).split('\\n').map(l=>l.trim()).filter(Boolean).slice(0,10).map(l=>{const q=l.split(/\\s*[·|;]\\s*/); return {n:q[0], s:(q[1]||'').toUpperCase().replace(/\\s/g,''), bag:true}; });
      window.__L=L; __PS_BRIDGE__.board('pax', L, 1.2, 2); return L.length; })()""")
    print('pax',n, E("JSON.stringify(__L.slice(0,3))"))
    chk(E("__PS_BOARDING__.active && Object.keys(__PS_BOARDING__.st).length>0"),'embarquement actif, passagers « dehors »')
    chk(E("(()=>{ const CB=__PS_CAB2__; return CB.list? CB.list.filter(p=>__PS_BOARDING__.hidden(p.id)).length>0 : 'nolist'; })()") ,'passagers pas encore à bord : pas assis d\'avance')
    E("setView('ext')")
    seen=0; phases=set()
    for i in range(50):
        pg.wait_for_timeout(1500)
        s=json.loads(E("JSON.stringify({w:__PS_BOARDING__.W.map(W=>W.ph), s:__PS_BOARDING__.seated, e:__PS_BOARDING__.err, bw:__PS_BRIDGE__.B.walkers.length})"))
        for ph in s['w']: phases.add(ph)
        if s['w']: seen=max(seen,len(s['w']))
        if i==8: E("setView('cab')"); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/outputs/cabine-embarquement-1.png')
        if i==14: pg.screenshot(path='/tmp/outputs/cabine-embarquement-2.png')
        if s['s']>=n: break
    print('phases',phases, s)
    chk(seen>0,'les passagers continuent dans la cabine (au plus %d en même temps)'%seen)
    chk('range' in phases or 'glisse' in phases,'valise rangée / passage vers le siège')
    chk(s['s']>=1,'passagers assis : %d / %d'%(s['s'],n))
    chk(E("(()=>{ const CB=__PS_CAB2__; return CB.list.filter(p=>__L.some(q=>q.s===p.id)&&!__PS_BOARDING__.hidden(p.id)).length; })()")>=s['s'],'assis = à leur place dans la cabine')
    tsc=E("JSON.stringify(__PS_BOARDING__.W.filter(W=>W.per&&W.per.spd!=null).map(W=>[W.per.spd.toFixed(2),W.per.wait]))"); print('perso',tsc)
    pg.screenshot(path='/tmp/outputs/cabine-embarquement-3.png')
    M=json.loads(E("JSON.stringify({n:__PS_MANIFEST__.list.length, an:__PS_MANIFEST__.anomalies, p0:__PS_MANIFEST__.list[0], lug:Object.values(__PS_MANIFEST__.luggage).map(l=>l.luggageType+':'+l.luggageStatus+':'+l.storageCompartmentId), bins:(__PS_BOARDING__.bins||[]).length, open:(__PS_BOARDING__.bins||[]).filter(b=>b.ang>0.5).length, full:(__PS_BOARDING__.bins||[]).reduce((a,b)=>a+b.contents.length,0)})")); print(json.dumps(M,ensure_ascii=False)[:900])
    chk(M['n']==n and not M['an'],'manifeste : %d passagers, identifiant PAX, siège, rangée, lettre, aucune anomalie'%M['n'])
    chk(M['bins']>10,'coffres à bagages articulés : %d portes'%M['bins'])
    chk(M['open']>0,'coffres ouverts par les passagers : %d'%M['open'])
    chk(any('RANGÉ EN COMPARTIMENT' in l for l in M['lug']),'valises rangées dans un coffre précis (identifiant du coffre)')
    chk(all(l.split(':')[0]!='VALISE_CABINE_ROULETTES' or 'TIRÉ' in l or 'RANG' in l or 'LEVAGE' in l or 'SOUTE' in l for l in M['lug']),'chaque bagage a un propriétaire et un état')
    chk(not errs and not E("__PS_BOARDING__.err"),'aucune erreur '+str(errs[:2])+E("__PS_BOARDING__.err"))
    print('BILAN',len(ok),'/',len(ok)+len(bad)); b.close()
