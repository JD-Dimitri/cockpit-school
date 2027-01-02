"""Thème « Pilote gradé » (auteur, 18/12/2026 : « les textes doivent être clairs sur fond noir ») : en vol, aucun texte visible des
panneaux (guide, bandeau des paramètres, panneaux) sous un rapport de contraste de 4,5 ; panneaux à fond sombre ; retour au thème
de luxe sans couleur forcée. Servir frontend/dist sur le port 8766 (FRONT_URL), puis : python3 tests/e2e_theme_grade.py"""
import os
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
LOW = """(()=>{ const rgb=c=>{const m=/rgba?\\(([^)]+)\\)/.exec(c||''); if(!m) return null; const a=m[1].split(',').map(parseFloat); return {r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1};};
 const f=v=>{v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);}, L=c=>0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);
 const bg=e=>{ while(e&&e!==document.documentElement){ const cs=getComputedStyle(e), c=rgb(cs.backgroundColor); if(c&&c.a>0.5) return c; if(cs.backgroundImage!=='none'){ const g=rgb(cs.backgroundImage); if(g&&g.a>0.5) return g; } e=e.parentElement; } return null; };
 const bad=[]; let n=0; document.querySelectorAll('#guide *, #hud *, .panel *').forEach(e=>{ let t=false; for(let k=e.firstChild;k;k=k.nextSibling) if(k.nodeType===3&&k.nodeValue.trim()) t=true; if(!t||!e.getClientRects().length) return;
  const a=rgb(getComputedStyle(e).color), b=bg(e); if(!a||!b) return; n++; const l1=L(a), l2=L(b), cr=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05); if(cr<4.5) bad.push(e.textContent.trim().slice(0,30)+' '+cr.toFixed(1)); });
 return {n, bad, gbg: L(bg(document.getElementById('guide'))||{r:255,g:255,b:255})}; })()"""
ok = ko = 0
def check(c, m):
    global ok, ko
    if c: ok += 1; print('OK  ', m)
    else: ko += 1; print('ÉCHEC', m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1280, 'height': 760})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('ps-theme2','grade')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a350:full-350:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); goStep(7); setView('cab'); })()")
    pg.wait_for_timeout(5000)
    check('th-grade' in E("document.body.className"), 'thème « pilote gradé » actif')
    r = E(LOW); print('   ', r['n'], 'textes mesurés', r['bad'][:5])
    check(r['n'] > 30, f"{r['n']} textes de panneaux mesurés")
    check(not r['bad'], f"aucun texte sous 4,5 de contraste ({r['bad'][:3]})")
    check(r['gbg'] < 0.05, f"guide à fond sombre (luminance {r['gbg']:.3f})")
    E("__PS_THEMES__.apply('luxe')"); pg.wait_for_timeout(2500)
    check(E("document.querySelectorAll('[data-thfix]').length") == 0, 'retour au thème de luxe : plus aucune couleur forcée')
    E("__PS_THEMES__.apply('grade')")
    check(not errs, f'aucune erreur ({errs[:2]})')
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
