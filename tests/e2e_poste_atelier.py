"""Atelier : écrans du poste (commandes, pédestal, plafonnier, MCDU) au décollage, à l'atterrissage et en croisière, PC et téléphone."""
import json,sys
from playwright.sync_api import sync_playwright
THREE='/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'
OK=[]
for W,H,tag in [(1366,900,'pc'),(390,844,'tel')]:
  mob=W<700
  with sync_playwright() as p:
      b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
      c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2 if mob else 1,is_mobile=mob,has_touch=mob); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
      c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
      pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
      pg.goto('http://localhost:8766/#/simulateur'); pg.wait_for_timeout(12000)
      fr=[f for f in pg.frames if f!=pg.main_frame][0]
      fr.evaluate("(()=>{ const s=document.getElementById('ps-start'); if(s) s.remove(); SYSAT.open('a320'); })()"); pg.wait_for_timeout(800)
      cases=[('Décollage',{'alt':20,'ias':150,'ph':'Décollage'},{'thr':'TOGA','m1':True,'m2':True,'pbrake':False,'bat1':True,'bat2':True}),
             ('Atterrissage',{'alt':0,'ias':110,'ph':'Atterrissage'},{'thr':'IDLE','pbrake':False}),
             ('Croisière',{'alt':35000,'ias':280,'ph':'Croisière'},{'thr':'CL'})]
      out=[]
      for i,(n,fk,st) in enumerate(cases):
          fr.evaluate("([fk,st])=>{Object.assign(SYSAT.S,st); __PS_POSTEAT__.fake=fk; __PS_POSTEAT__.sm={}; __PS_POSTEAT__.tab='cmd'; __PS_POSTEAT__.html();}",[fk,st]); pg.wait_for_timeout(2500)
          box=fr.locator('#sysat .poste'); box.scroll_into_view_if_needed(); box.screenshot(path=f'/tmp/outputs/poste_{tag}_{n}.png')
          out.append([n,fr.evaluate("__PS_POSTEAT__.last"),fr.evaluate("__PS_POSTEAT__.err")])
          if i==0:
              for t in ['ped','ovh','mcdu']:
                  fr.evaluate(f"(()=>{{__PS_POSTEAT__.tab='{t}';__PS_POSTEAT__.html();}})()"); pg.wait_for_timeout(600); box.screenshot(path=f'/tmp/outputs/poste_{tag}_{t}.png')
      if not mob: pg.screenshot(path=f'/tmp/outputs/poste_{tag}_full.png')
      d={n:l for n,l,e in out}
      OK.append((tag+' : décollage TOGA + rotation', d['Décollage']['thr']==45 and d['Décollage']['sy']>0.5))
      OK.append((tag+' : atterrissage inverseurs + freinage + volets FULL', d['Atterrissage']['rev'] and d['Atterrissage']['brk']>0.5 and d['Atterrissage']['flaps']==4))
      OK.append((tag+' : croisière CL, volets 0', d['Croisière']['thr']==25 and d['Croisière']['flaps']==0))
      OK.append((tag+' : aucune erreur', not errs and not any(e for _,_,e in out)))
      b.close()
[print(('✔ ' if v else '✘ ')+n) for n,v in OK]; print('%d/%d vérifications'%(sum(1 for _,v in OK if v),len(OK))); sys.exit(0 if all(v for _,v in OK) else 1)
