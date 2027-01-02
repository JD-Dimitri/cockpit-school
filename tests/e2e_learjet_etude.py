# Non-régression de LEARJET ÉTUDE : 26 commandes de l étude d origine, sans erreur JavaScript (serveur local 8766 sur frontend/dist).
import sys
from playwright.sync_api import sync_playwright
import os
T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','frontend','node_modules','three')+'/'
url=sys.argv[1] if len(sys.argv)>1 else 'LEARJET_ETUDE_PRO.html'
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':1366,'height':768})
  c.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path=T+'build/three.min.js',content_type='application/javascript'))
  c.route('https://cdn.jsdelivr.net/**',lambda r:r.fulfill(path=T+'examples/js/controls/OrbitControls.js',content_type='application/javascript'))
  c.route('https://fonts.**',lambda r:r.abort()); pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
  pg.goto('http://localhost:8766/etudes/'+url); pg.wait_for_timeout(8000)
  ok=0; tot=0
  for sel in ['#play','#play','[data-cam=chase]','[data-cam=top]','[data-cam=globe]','[data-cam=cockpit]','[data-cam=orbit]','#fx-btn','#fx-close','#strss-btn','#strss-btn','#deb-btn','#deb-btn','#zoomprof','#chrono-btn','#chrono-btn','#kb-btn','#btn-side','#btn-side','#gv-btn','[data-cam=orbit]','#open-photo','#ph-x','#bub-btn','#m-real','#m-acc']:
    tot+=1; n=len(errs)
    try:
      r=pg.evaluate(f"(()=>{{const e=document.querySelector('{sel}'); if(!e) return 'absent'; e.click(); return 'ok'; }})()"); pg.wait_for_timeout(700)
      if r=='ok' and len(errs)==n: ok+=1
      else: print('  ',sel,r,errs[n:])
    except Exception as e: print('  ',sel,'x',str(e)[:100])
  print(url, f'{ok}/{tot} commandes sans erreur', 'erreurs totales', len(errs)); b.close()
