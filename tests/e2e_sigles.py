"""Sigles soulignés et cliquables, sur les pages du site et dans le simulateur (auteur, 28/12/2026 14:43).
Servir frontend/dist (FRONT_URL), puis : python3 tests/e2e_sigles.py"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); ko = []
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
# position d'un sigle visible, hors bouton et lien, puis vrai clic de souris dessus
OU = """([k,libre])=>{ const w=document.createTreeWalker(document.body,4); let n; while((n=w.nextNode())){ const p=n.parentElement; if(!p||p.closest('script,style,svg,.gl,.glb')) continue; const dans=!!p.closest('a,button,label,summary'); if(dans===libre) continue; const m=new RegExp('(?<![A-Za-z0-9])'+k+'(?![A-Za-z0-9])').exec(n.nodeValue); if(!m) continue; p.scrollIntoView({block:'center',inline:'center'}); const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+k.length); const b=r.getBoundingClientRect(); if(b.width<4||b.top<0||b.bottom>innerHeight) continue; const x=b.left+b.width/2,y=b.top+b.height/2,e=document.elementFromPoint(x,y); if(!e||!(p===e||p.contains(e)||e.contains(p))) continue; return [x,y]; } return null; }"""
PAGES = [('cours/histoire', 'FAA'), ('cours/documents', 'EASA'), ('cours/medical', 'FAA'), ('cours/commandes/a320/zones:beacon', 'APU'), ('credits', 'NASA')]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for L, H in ((1200, 850), (390, 844)):
        c = b.new_context(viewport={'width': L, 'height': H}); c.add_init_script("window.__PT_DEMO__=true"); g = c.new_page(); g.set_default_timeout(60000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
        for u, k in PAGES:
            g.goto(f'{U}/#/{u}'); g.wait_for_function("()=>window.__SIGLES__&&document.querySelector('main').innerText.length>400"); g.wait_for_timeout(1500)
            n = g.evaluate("()=>[__SIGLES__.dessin,CSS.highlights.get('sigle').size,__SIGLES__.liste().length]"); ok(n[0] and n[1] > 0 and n[2] > 0, f'{u} ({L} px) : {n[2]} sigles soulignés', n)
            z = g.evaluate(OU, [k, True])
            for k2 in ([] if z else g.evaluate('()=>__SIGLES__.liste()')):   # replié sur téléphone : on prend un autre sigle à l'écran
                z = g.evaluate(OU, [k2, True])
                if z: k = k2; break
            ok(z, f'{u} : {k} trouvé dans le texte')
            if not z: continue
            g.mouse.click(*z); g.wait_for_timeout(250); t = g.evaluate("()=>{const b=document.querySelector('.glb');if(!b)return null;const r=b.getBoundingClientRect();return [b.innerText,r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1]}"); ok(t and k in t[0] and len(t[0]) > 40 and t[1], f'{u} : un clic sur {k} ouvre sa définition, dans l\'écran', t)
            g.keyboard.press('Escape'); ok(not g.evaluate("()=>!!document.querySelector('.glb')"), f'{u} : Échap la ferme')
        # lien vers le glossaire
        g.goto(f'{U}/#/cours/histoire'); g.wait_for_timeout(2500); z = g.evaluate(OU, ['FAA', True]); g.mouse.click(*z); g.locator('.gla button', has_text='glossaire').click(); g.wait_for_timeout(1500)
        ok('glossaire/FAA' in g.url and 'Federal Aviation Administration' in g.evaluate("()=>document.getElementById('g-FAA')?.innerText||''"), 'la boîte mène à FAA dans le glossaire', g.url)
        # dans un lien ou un bouton : l'action reste, le clic droit donne la définition
        g.goto(f'{U}/#/cours/documents'); g.wait_for_timeout(2500); z = g.evaluate(OU, ['ATC', False])
        if z: g.mouse.click(*z, button='right'); g.wait_for_timeout(250); ok(g.evaluate("()=>!!document.querySelector('.glb')"), 'dans un lien : le clic droit ouvre la définition'); g.keyboard.press('Escape')
        g.get_by_role('button', name='Sigles de cette page').click(); g.wait_for_timeout(300); n = g.evaluate("()=>document.querySelectorAll('dialog.sgl-l[open] dt').length"); ok(n > 10, f'liste des sigles de la page, au clavier aussi : {n}', n)
        ok(not er, f'aucune erreur ({L} px)', er[:3]); c.close()
    # simulateur : le guide, la boîte de l'accident, et les commandes du poste gardent leur clic
    c = b.new_context(viewport={'width': 1200, 'height': 760}); c.add_init_script("window.__PT_DEMO__=true"); g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:c172:full-c172:guide'); f = None
    for _ in range(240):
        g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!window.__SIGLES__&&!!window.__PS_ENQ__"): break
        except Exception: pass
    E = f.evaluate; E("()=>{ const i=document.getElementById('ps-prep'); if(i) i.style.display='none'; renderer.render=function(){}; S.lat=40.9; S.lon=-74.2; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+200; crash(-20,false); }"); f.wait_for_selector('#ps-enq'); g.wait_for_timeout(1500)
    L2 = E("()=>__SIGLES__.liste()"); ok({'NTSB', 'FAA'} <= set(L2), f'simulateur : {len(L2)} sigles, dont NTSB et FAA dans la boîte de l\'accident', L2)
    r = E("""()=>{ const w=document.createTreeWalker(document.getElementById('ps-enq'),4); let n; while((n=w.nextNode())){ const i=n.nodeValue.indexOf('FAA'); if(i<0) continue; n.parentElement.scrollIntoView({block:'center'}); const r=document.createRange(); r.setStart(n,i); r.setEnd(n,i+3); const b=r.getBoundingClientRect(); return [b.left+b.width/2,b.top+b.height/2]; } }"""); g.mouse.click(*r); g.wait_for_timeout(300)
    t = E("()=>{const b=document.querySelector('.glb');return b&&b.innerText}"); ok(t and 'États-Unis' in t and 'glossaire' in t.lower(), 'simulateur : FAA expliqué, avec le lien vers le glossaire', t); ok(not er, 'simulateur : aucune erreur', er[:3]); b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
