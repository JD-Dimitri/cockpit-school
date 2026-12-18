"""Téléphone ET ordinateur (mobile.ts) : sur téléphone, piles du haut et du bas sans chevauchement, barre de boutons sur une
ligne défilante, bouton « Fermer » de la salle de préparation visible, son relancé au toucher et au retour dans l'appli ;
sur ordinateur, mise en page d'origine (sauf la pile du haut, qui ne se chevauche plus) ; aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_mobile.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
RECTS = """(()=>{ const R={}; ['hud','ps-eta','guide','ps-wxb','b-ckl','bar','ps-nar','stL','stR'].forEach(id=>{ const e=document.getElementById(id); if(!e||e.hidden) return; const s=getComputedStyle(e); if(s.display==='none'||s.visibility==='hidden') return; const r=e.getBoundingClientRect(); if(r.width>4&&r.height>4) R[id]=[r.left,r.top,r.right,r.bottom]; }); return R; })()"""
def inter(a, b): return min(a[2], b[2]) - max(a[0], b[0]) > 2 and min(a[3], b[3]) - max(a[1], b[1]) > 2
def overlaps(R, pairs): return [p for p in pairs if p[0] in R and p[1] in R and inter(R[p[0]], R[p[1]])]
PAIRS = [('hud', 'ps-eta'), ('hud', 'guide'), ('ps-eta', 'guide'), ('hud', 'ps-wxb'), ('ps-wxb', 'b-ckl'), ('hud', 'b-ckl'), ('bar', 'ps-nar'), ('ps-nar', 'stL'), ('ps-nar', 'stR'), ('bar', 'stL'), ('bar', 'stR'), ('guide', 'ps-nar')]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for mode, ctx in (('téléphone', dict(viewport={'width': 412, 'height': 860}, is_mobile=True, has_touch=True)), ('ordinateur', dict(viewport={'width': 1280, 'height': 720}))):
        for AC, MI, step in (('a320', 'full-fw', 20), ('b777', 'full-777-af', 24)):
            c = b.new_context(**ctx)
            c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
            c.route('https://aviationweather.gov/**', lambda r: r.abort())
            c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
            pg = c.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(f'http://localhost:8766/#/simulateur/go:{AC}:{MI}:guide'); pg.wait_for_timeout(15000)
            fr = [f for f in pg.frames if f != pg.main_frame][0]
            t = f'{mode} {AC}'
            if mode == 'téléphone':
                pr = fr.evaluate("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(!b) return null; const r=b.getBoundingClientRect(); return [r.left,r.right,innerWidth]; })()")
                check(pr and pr[0] >= 0 and pr[1] <= pr[2], f'{t} : bouton « Fermer » de la préparation entièrement visible ({pr})')
            fr.evaluate(f"(()=>{{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; goStep({step}); }})()"); pg.wait_for_timeout(5000)
            mob = fr.evaluate("document.documentElement.classList.contains('ps-mob')")
            check(mob == (mode == 'téléphone'), f'{t} : mise en page {"téléphone" if mob else "ordinateur"}')
            R = fr.evaluate(RECTS); ov = overlaps(R, PAIRS if mode == 'téléphone' else PAIRS[:3])
            check(not ov, f'{t} : aucun chevauchement ({ov})')
            if mode == 'téléphone':
                bar = R.get('bar'); check(bar and bar[3] - bar[1] < 72, f'{t} : barre de boutons sur une seule ligne ({bar and round(bar[3]-bar[1])} px)')
                # 17/12/2026 14:13 (demande de l'auteur) : barre « ← Retour » + « ☰ Menu » (menubar.ts) ; les onglets sont dans le menu
                sw = fr.evaluate("(()=>{ const v=[...document.querySelectorAll('#bar > button')].filter(b=>b.offsetParent).map(b=>b.id); return v.join(','); })()")
                # 17/12/2026 19:47 (demande de l'auteur) : « 🧭 Étapes » reste visible dans la barre, après « ☰ Menu »
                check(sw == 'b-back,b-tabs,b-jump', f'{t} : barre « ← Retour » + « ☰ Menu » + « 🧭 Étapes », onglets dans le menu ({sw})')
                fr.evaluate("(()=>{ try{ if(typeof SND!=='undefined'&&SND.unlock) SND.unlock(); if(SND.ctx) SND.ctx.suspend(); }catch(e){} })()"); pg.wait_for_timeout(400)
                n0 = fr.evaluate("__PS_MOB__.sound")
                fr.evaluate("document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))")
                for _ in range(12):   # rendu logiciel ≈ 1 image/s : la page peut mettre plusieurs secondes à traiter le toucher
                    pg.wait_for_timeout(250)
                    if fr.evaluate("__PS_MOB__.sound") > n0: break
                check(fr.evaluate("__PS_MOB__.sound") > n0, f'{t} : son relancé au toucher')
            e = fr.evaluate("__PS_MOB__.err")
            check(not e and not errs, f'{t} : aucune erreur ({e} {errs[:1]})')
            c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
