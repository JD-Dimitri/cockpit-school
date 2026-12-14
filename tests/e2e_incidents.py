"""Module Incidents et exercices (05/12/2026) : météo combinable, combinaisons impossibles, incidents selon la météo, correction BUG-WS.

Usage : python3 tests/e2e_incidents.py [largeur hauteur]   (sert frontend/dist sur le port 8766)
"""
import os, sys
import pathlib
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
ok=ko=0
# salle de préparation (07/12) : on la quitte comme l'élève, par son bouton Fermer, dès qu'elle s'ouvre
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
def check(n,c,d=''):
  global ok,ko
  if c: ok+=1; print('  ✔',n)
  else: ko+=1; print('  ✘',n,'—',d)
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1366,768)
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
  c=b.new_context(viewport={'width':W,'height':H})
  c.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(path=THREE,content_type='application/javascript'))
  c.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
  c.route('https://aviationweather.gov/**',lambda r:r.abort())
  c.add_init_script(PREP_EXIT)
  c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.removeItem('ps-meteo');localStorage.removeItem('ps-wxset');}catch(e){}"); c.add_init_script("var __reel = setInterval(function(){ try { if (window.__PS_WXMOD__ && __PS_WXMOD__.defaut()) { clearInterval(__reel); __PS_WXMOD__.applySet([]); window.__PS_METEO_APPLY__('reel'); } } catch (e) {} }, 200);")   # tests partis de la météo réelle : choisie à l'ouverture comme le ferait l'élève (ciel dégagé par défaut depuis le 14/12)
  pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto(os.environ.get('FRONT_URL', 'http://localhost:8766/') + '#/simulateur/go:a320:full-fw:guide')
  fr=None
  for _ in range(60):
    pg.wait_for_timeout(500); fr=next((f for f in pg.frames if f!=pg.main_frame),None)
    try:
      if fr and fr.evaluate("!!MI && $('menu').hidden && !!window.__PS_WXV__ && !!window.__PS_WXMOD__"): break
    except Exception: pass
  print(f'— {W}×{H}')
  check('module chargé', fr.evaluate("!!window.__PS_WXMOD__"))
  dep=fr.evaluate("ATC.dep")
  met=lambda: fr.evaluate(f"(WXS.met['{dep}']||{{}}).raw||''")
  fr.click('#ps-wxb'); pg.wait_for_timeout(400)
  check('panneau « Incidents et exercices » ouvert', 'incidents et exercices' in fr.inner_text('#ps-wxp').lower())
  fr.click('#ps-wxp [data-chip="orage"]'); pg.wait_for_timeout(400)
  check('orage coché → METAR avec TS', 'TS' in met(), met())
  t=fr.evaluate("document.querySelector('#ps-wxp [data-chip=soleil]').innerText"); check('soleil grisé avec la raison', fr.evaluate("document.querySelector('#ps-wxp [data-chip=soleil]').getAttribute('aria-disabled')==='true'") and 'cumulonimbus' in t.lower(), t)
  check('ciel dégagé grisé', fr.evaluate("document.querySelector('#ps-wxp [data-chip=degage]').getAttribute('aria-disabled')==='true'"))
  fr.click('#ps-wxp [data-chip="soleil"]', force=True); pg.wait_for_timeout(300)
  check('clic sur soleil refusé', 'soleil' not in fr.evaluate("__PS_WXMOD__.set().join()"))
  fr.click('#ps-wxp [data-chip="grele"]'); pg.wait_for_timeout(400)
  check('orage + grêle → METAR TS + GR', 'TSRAGR' in met(), met())
  nm=fr.evaluate("__PS_WXMOD__.name()")
  check('nom : « Entraînement par temps d\'orage et grêle »', nm=="Entraînement par temps d'orage et grêle", nm)
  check('incident micro-rafale proposé, visibilité sous minima non', fr.evaluate("__PS_WXMOD__.available().includes('ws') && !__PS_WXMOD__.available().includes('minima')"))
  check('image de la micro-rafale affichée', fr.evaluate("(()=>{const i=document.querySelector('#ps-wxp [data-inc=ws] img');return !!i && i.src.startsWith('data:image/webp')})()"))
  # zones météo : radar, carte, TEMSI ; météo appliquée en route (pas seulement près des aéroports)
  z=fr.evaluate("""(()=>{ const R=__PS_WXMOD__.regions(), C=WXR.cells.filter(c=>c.ps);
     const s0={lat:S.lat,lon:S.lon,alt:S.alt,g:S.onGround}; const q=gcFrac(APTS[ATC.dep].lat,APTS[ATC.dep].lon,APTS[MI.dest].lat,APTS[MI.dest].lon,0.4);
     S.lat=q[0]; S.lon=q[1]; S.alt=elevAt(S.lat,S.lon)+8000*FT; S.onGround=false; const o=SND.wxHere(); Object.assign(S,{lat:s0.lat,lon:s0.lon,alt:s0.alt,onGround:s0.g});
     return {R:R.length, kinds:[...new Set(R.map(r=>r.k))], C:C.length, rain:o.rain, ts:o.ts}; })()""")
  check('zones météo créées (orage + grêle → orages de grêle)', z['R']>=5 and 'grele' in z['kinds'], z)
  check('cellules ajoutées au radar météo et aux nuages 3D', z['C']>=10, z)
  check('en route, loin des aéroports, à 8 000 ft : pluie et orage présents', z['rain']>0 and z['ts'], z)
  n=fr.evaluate("(()=>{ let n=0; const f=window.__PS_MAPWX__; window.__PS_MAPWX__=function(){ n++; return f.apply(this,arguments); }; try{ if(!MAP.ST.on) MAP.toggle(); MAP.draw(); }catch(e){} window.__PS_MAPWX__=f; return n; })()")
  check('zones dessinées sur la carte de position en vol', n>=1, n)
  fr.evaluate("DOCS.open('temsi')"); pg.wait_for_timeout(600)
  t=fr.evaluate("document.body.innerHTML")
  check('TEMSI : zones et légende « Météo choisie »', 'Météo choisie' in t and 'Orages de grêle' in t)
  fr.evaluate("DOCS.close()"); pg.wait_for_timeout(300)
  fr.evaluate("(()=>{ try{ if(MAP.ST.on) MAP.toggle(); }catch(e){} })()")
  if not fr.locator('#ps-wxp').count(): fr.click('#ps-wxb'); pg.wait_for_timeout(300)
  fr.click('#ps-wxp [data-inc="ws"]'); pg.wait_for_timeout(300)
  nm=fr.evaluate("__PS_WXMOD__.name()")
  check('nom : « Incidents météorologiques : orage et grêle — micro-rafale »', nm=='Incidents météorologiques : orage et grêle — micro-rafale', nm)
  check('bandeau du panneau = nom de l\'exercice', nm in fr.inner_text('#ps-wxp .ex'))
  # emplacement, nuages et turbulences (05/12/2026 22:16)
  fr.click('#ps-wxp [data-loc="dest"]'); pg.wait_for_timeout(500)
  z=fr.evaluate("(()=>{ const R=__PS_WXMOD__.regions(), Z=APTS[MI.dest], D=APTS[ATC.dep]; return {n:R.length, near:R.filter(r=>!r.pays).every(r=>gcKm(r.lat,r.lon,Z.lat,Z.lon)<200), pays:R.filter(r=>r.pays).every(r=>__PS_PAYS__.hit(r,Z.lat,Z.lon)), dep:(WXS.met[ATC.dep]||{}).raw||'', dest:(WXS.met[MI.dest]||{}).raw||'', name:__PS_WXMOD__.name()}; })()")
  check('emplacement « à l\'arrivée » : zones locales à l\'arrivée, zone pays = pays d\'arrivée (11/12)', z['n']>=1 and z['near'] and z['pays'], z)
  check('METAR : orage à l\'arrivée, départ inchangé', 'TS' in z['dest'] and 'TS' not in z['dep'], z)
  check('nom de l\'exercice : « à l\'arrivée »', "à l'arrivée" in z['name'], z['name'])
  svg=fr.evaluate("(()=>{ const m=document.getElementById('ps-wxmap'); return m? m.getBoundingClientRect().toJSON():null; })()")
  check('mini-carte d\'emplacement affichée', bool(svg) and svg['width']>100, svg)
  fr.click('#ps-wxmap', position={'x': svg['width']*0.5, 'y': svg['height']*0.5}); pg.wait_for_timeout(500)
  check('clic sur la carte → météo placée à cet endroit', fr.evaluate("(__PS_WXMOD__.loc()||{}).k==='map'"))
  fr.click('#ps-wxp [data-loc="all"]'); pg.wait_for_timeout(400)
  fr.click('#ps-wxp [data-chip="tcu"]'); pg.wait_for_timeout(500)
  g=fr.evaluate("(()=>{ const c=WXR.cells.filter(c=>c.grow); if(!c.length) return null; c.forEach(x=>x.grow-=480000); return c.length; })()")
  pg.wait_for_timeout(2600)
  core=fr.evaluate("Math.min(...WXR.cells.filter(c=>c.grow).map(c=>c.core))")
  check('cumulus à croissance explosive : écho qui grossit jusqu\'au rouge au radar', g and core>=0.9, (g, core))
  check('TCU dans le METAR', 'TCU' in fr.evaluate("(WXS.met[ATC.dep]||{}).raw||''") or 'CB' in fr.evaluate("(WXS.met[ATC.dep]||{}).raw||''"))
  fr.click('#ps-wxp [data-chip="tcu"]'); pg.wait_for_timeout(300)
  fr.click('#ps-wxp [data-chip="cat"]'); pg.wait_for_timeout(400)
  t=fr.evaluate("""(()=>{ const r=__PS_WXMOD__.regions().find(r=>r.k==='cat'); if(!r) return null; const s0={lat:S.lat,lon:S.lon,alt:S.alt,g:S.onGround}; S.lat=r.lat; S.lon=r.lon; S.alt=35000*FT; S.onGround=false; paused=true; const cs=WXR.cells, tb=WXR.turb; WXR.cells=[]; WXR.turb=0; /* turbulence de la seule zone CAT, sans les orages voisins */
     let sd=0,n=0; for(let i=0;i<12000;i++){ gustStep(1/120); sd+=GUST.w*GUST.w; n++; } WXR.cells=cs; WXR.turb=tb; Object.assign(S,{lat:s0.lat,lon:s0.lon,alt:s0.alt,onGround:s0.g}); GUST.u=GUST.w=0; paused=false; return Math.sqrt(sd/n); })()""")
  check('turbulence en air clair à FL350 dans la zone : 2 à 6 m/s', t is not None and 2 < t < 6, t)
  fr.click('#ps-wxp [data-chip="cat"]'); pg.wait_for_timeout(300)
  check('soleil + stratus impossible', fr.evaluate("__PS_WXMOD__.why('st',['soleil'])").startswith('une couche'))
  fr.click('#ps-wxp [data-chip="nuit"]'); pg.wait_for_timeout(800)
  check('nuit cochée → nuit dans la scène', fr.evaluate("SKY.u.night.value>0.5"))
  check('jour grisé', fr.evaluate("document.querySelector('#ps-wxp [data-chip=jour]').getAttribute('aria-disabled')==='true'"))
  fr.click('#ps-wxp [data-chip="grele"]'); pg.wait_for_timeout(300)
  check('grêle décochée → METAR sans GR', 'GR' not in met().split(' ')[5] if len(met().split(' '))>5 else True, met())
  # correction BUG-WS : micro-rafale isolée sur 20 s à 1/120 s, orage fort
  r=fr.evaluate("""(()=>{ const og=S.onGround, oa=S.alt; paused=true; S.onGround=false; MI&&0;
     __PS_WXMOD__.applySet(['tempete']); let minw=0,maxu=-1e9,minu=1e9, sd=0,n=0;
     window.__PS_MET__.ws={t:0}; for(let i=0;i<2400;i++){ gustStep(1/120); minw=Math.min(minw,GUST.w); maxu=Math.max(maxu,GUST.u); minu=Math.min(minu,GUST.u); }
     window.__PS_MET__.ws=null; for(let i=0;i<24000;i++){ gustStep(1/120); sd+=GUST.w*GUST.w; n++; }
     S.onGround=og; S.alt=oa; GUST.u=GUST.w=0; paused=false; return [minw*196.85, maxu, minu, Math.sqrt(sd/n)]; })()""")
  print('   mesures :', [round(x,1) for x in r])
  check('micro-rafale : descendance pire < 3 000 ft/min (≈ −1 400 attendu)', -3000 < r[0] < -800, r)
  check('turbulence d\'orage fort : écart-type < 10 m/s', r[3] < 10, r)
  fr.click('#ps-wxb') if not fr.locator('#ps-wxp').count() else None; pg.wait_for_timeout(300)
  fr.click('#ps-wxp [data-reset]'); pg.wait_for_timeout(500)
  check('↺ météo réelle : plus de scénario', fr.evaluate("__PS_MET__.k==='reel' && __PS_WXMOD__.set().length===0"))
  
  fr.click('#ps-wxb') if not fr.locator('#ps-wxp').count() else None; pg.wait_for_timeout(300)
  fr.click('#ps-wxp [data-chip="orage"]'); pg.wait_for_timeout(300); fr.click('#ps-wxp [data-chip="grele"]'); pg.wait_for_timeout(300)
  
  check('aucune erreur JavaScript', not errs, errs[:2])
  b.close()
print(f'{ok}/{ok+ko}')
