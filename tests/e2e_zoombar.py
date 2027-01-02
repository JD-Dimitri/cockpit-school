"""OBS-16 (20/12/2026) : la barre « Poste · Hublot · Moteur · Vue » ne recouvre plus la carte météo ni un autre panneau (hublots.ts).
Vue extérieure en vol ; on ouvre le panneau météo, puis un panneau témoin au bas de l'écran, à plusieurs tailles d'écran.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_zoombar.py
"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js'))
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
OVER = """(()=>{ const b=document.getElementById('ps-zoom'); if(getComputedStyle(b).display==='none') return {vis:false};
  const br=b.getBoundingClientRect(); const hit=[];
  document.querySelectorAll('body *').forEach(e=>{ if(e===b||b.contains(e)||e.contains(b)) return; const cs=getComputedStyle(e); if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden'||e.hidden||cs.pointerEvents==='none') return;
    const r=e.getBoundingClientRect(); if(r.width<110||r.height<60||r.width*r.height>innerWidth*innerHeight*0.85) return;
    if(br.left<r.right-2&&br.right>r.left+2&&br.top<r.bottom-2&&br.bottom>r.top+2) hit.push(e.id||e.className||e.tagName); });
  const inside=br.left>=0&&br.top>=0&&br.right<=innerWidth&&br.bottom<=innerHeight; return {vis:true,hit,inside,pos:__PS_ZOOMBAR__.pos}; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for W, H in [(1366, 768), (1920, 1080), (390, 844)]:
        c = b.new_context(viewport={'width': W, 'height': H})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script(PREP_EXIT); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide')
        fr = None
        for _ in range(90):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("typeof MI!=='undefined' && !!MI && $('menu').hidden && !!window.__PS_ZOOMBAR__"): break
            except Exception: pass
        print(f'— {W}×{H}')
        fr.evaluate("Object.assign(S,{onGround:false,alt:12000*FT,V:200}); setView('ext');"); pg.wait_for_timeout(1500)
        r0 = fr.evaluate(OVER); check('barre visible en vue extérieure, dans l\'écran', r0.get('vis') and r0.get('inside'), r0)
        fr.evaluate("document.getElementById('ps-wxb').click()"); pg.wait_for_timeout(1500)
        op = fr.evaluate("(()=>{ const e=document.getElementById('ps-wxp'); return !!e && !e.hidden && getComputedStyle(e).display!=='none'; })()")
        check('panneau météo réellement ouvert', op)
        r1 = fr.evaluate(OVER); check('panneau météo ouvert : aucun recouvrement', r1.get('vis') and not r1.get('hit') and r1.get('inside'), r1)
        fr.evaluate("(()=>{ const d=document.createElement('div'); d.id='temoin'; d.style.cssText='position:fixed;left:0;right:0;bottom:0;height:45%;z-index:60;background:#0008'; document.body.appendChild(d); })()"); pg.wait_for_timeout(1500)
        r2 = fr.evaluate(OVER); check('panneau témoin en bas : la barre se déplace sans recouvrement', r2.get('vis') and not r2.get('hit') and r2.get('inside'), r2)
        check('aucune erreur de page', not errs, errs[:2]); c.close()
    b.close()
print(f'{ok}/{ok+ko} vérifications'); sys.exit(1 if ko else 0)
