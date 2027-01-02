"""Structures : matériaux partie par partie, modèle éclaté 3D à trois niveaux, six vues, accidents liés aux matériaux ; 10 appareils. python3 tests/e2e_structures.py (CAPTURES)"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/') + '/'; CAP = os.environ.get('CAPTURES'); ok = ko = 0
def t(c, m):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for w in (1280, 360):
        c = b.new_context(viewport={'width': w, 'height': 900}); c.add_init_script('window.__PT_DEMO__=true'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        for a in sys.argv[1:] or ('a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'h125', 'r44', 's76', 'rafale'):
            g.goto('about:blank'); g.goto(f'{U}#/cours/aeronef/{a}/structures'); g.wait_for_selector('.st-detail'); S = g.locator('#st-eclate > .ae-puces button'); n = S.count(); np = 0; mal = []
            for i in range(n):
                S.nth(i).click(); nom = S.nth(i).inner_text().split('. ', 1)[1]; P = g.locator('.st-detail .cx-liste button')
                if nom not in g.locator('.st-detail h2').inner_text() or not g.evaluate("()=>{const e=__ST3D__.etat();return e.niveau==='struct'&&e.pieces>=2}") or P.count() < 2: mal.append(nom)
                for j in range(P.count()):
                    P.nth(j).click(); np += 1
                    if g.locator('.cx-fiche h3').inner_text() != P.nth(j).inner_text().split('. ', 1)[1] or g.locator('.st-gd .st-p.sel').count() != 1: mal.append(f'{nom} {j}')
            t(n >= 15 and not mal, f'{w} px, {a} : {n} structures, {np} pièces {mal[:4]}'); S.nth(min(9, n - 1)).click()
            tot = 0
            for vue in ('Par nature', 'Par matériau'):
                g.get_by_role('button', name=vue, exact=True).click(); B = g.locator('.st-leg .ae-puces button'); vus = []
                for i in range(B.count()):
                    if B.nth(i).get_attribute('aria-pressed') != 'true': B.nth(i).click()
                    nb = int(B.nth(i).inner_text().rsplit('(', 1)[1][:-1]); allum = g.evaluate('()=>__ST3D__.allumees()')
                    vus.append(nb == allum and g.locator('.st-pieces li').count() == nb and (nb > 0 or vue == 'Par nature'))
                    if CAP and vue == 'Par matériau' and B.nth(i).inner_text().startswith(('Métal', 'Composite', 'Verre et')): g.locator('.cx').screenshot(path=f"{CAP}/sm_{w}_{a}_{B.nth(i).inner_text()[:5]}.png")
                t(vus and all(vus), f'{w} px, {a} : {vue}, {len(vus)} filtres, chaque pièce annoncée est allumée')
                if CAP: B.nth(B.count() - 1).click(); g.locator('.cx').screenshot(path=f"{CAP}/s{'n' if vue == 'Par nature' else 'm'}_{w}_{a}.png")
            g.get_by_role('button', name='Par pièce', exact=True).click()
            if CAP: g.locator('.cx').screenshot(path=f'{CAP}/st_{w}_{a}.png')
            def pret(): g.wait_for_timeout(120); g.wait_for_function('()=>__ST3D__.etat().pret', timeout=60000); g.wait_for_timeout(80)
            fil = g.locator('.e3-fil button').first; fil.click(); pret(); st0 = g.evaluate('()=>__ST3D__.etat()'); Z = g.evaluate('()=>__ST3D__.M.zones.map(z=>[z.id,z.n])'); zok = []
            t(st0['niveau'] == 'avion' and st0['t'] == 0 and not st0['perdus'][1:], f"{w} px, {a} : l'appareil entier, monté, {st0['pieces']} pièces visibles sur {st0['total']}")
            ang = []
            for v in ('Gauche', 'Droite', 'Dessus', 'Dessous', 'Avant', 'Arrière'): g.locator('.e3-v').get_by_role('button', name=v, exact=True).click(); pret(); e = g.evaluate('()=>__ST3D__.etat()'); ang.append((round(e['yaw'] % 6.2831853, 1), round(e['pit'], 1))); zok.append(g.locator('.e3-n').count() >= 4)
            t(len(set(ang)) == 6 and all(zok), f'{w} px, {a} : six vues différentes, numérotées'); g.locator('.e3-v').get_by_role('button', name='En biais').click(); pret()
            mz = []
            for zid, zn in Z:
                b0 = g.locator('.e3-l button').filter(has_text='. ' + zn).first
                if not b0.count(): mz.append(zn + ' sans numéro'); continue
                b0.click(); pret(); e = g.evaluate('()=>__ST3D__.etat()'); n0 = g.locator('.e3-n').count()
                if e['niveau'] != 'zone' or e['t'] != 1 or n0 < 1 or zn not in g.locator('.e3-fil').inner_text(): mz.append(zn)
                elif a in ('a320', 'h125') and w == 360: g.screenshot(path=f'{CAP}/m_{a}_{zid}.png') if CAP else 0
                fil.click(); pret()
            t(not mz, f'{w} px, {a} : {len(Z)} parties se séparent {mz[:3]}')
            g.locator('.e3-c').scroll_into_view_if_needed(); pret(); pt = g.evaluate("""()=>{ const s=__ST3D__; for (let i=0;i<s.M.parts.length;i+=3){ const q=s.M.parts[i]; if(!q.ext) continue; const [x,y]=s.ou(i), h=s.viser(x,y); if(h && document.elementFromPoint(x,y)?.tagName==='CANVAS') return [x,y,h.r]; } return null; }""")
            if pt: g.mouse.click(pt[0], pt[1]); pret()
            t(pt and g.locator('.e3-fil button').count() == 2 and g.evaluate('()=>__ST3D__.etat().niveau') == 'zone', f'{w} px, {a} : toucher le dessin ouvre la partie touchée ({pt and pt[2]})')
            g.locator('.e3 .cx-cur input').fill('0'); g.wait_for_timeout(150); t(g.evaluate('()=>__ST3D__.etat().t') == 0 and 'Monté' in g.locator('.e3 .cx-cur').inner_text(), f"{w} px, {a} : le curseur remonte la partie")
            P0 = g.locator('#st-liste .ae-f button'); lig = set()
            for i in range(P0.count()): P0.nth(i).click(); lig |= set(g.locator('#st-liste .mt-s').evaluate_all('L=>L.flatMap(s=>[...s.querySelectorAll("li button")].map(b=>s.querySelector("h4").textContent+" "+b.textContent))'))
            t(P0.count() >= 5 and len(lig) >= np - 8, f'{w} px, {a} : matériaux partie par partie, {P0.count()} parties, {len(lig)} pièces listées sur {np}')
            C = g.locator('#st-cas details'); src = g.locator('#st-cas details a').evaluate_all('L=>L.every(x=>x.href.startsWith("https://"))'); t(C.count() == 22 and src, f'{w} px, {a} : {C.count()} cas liés aux matériaux, chacun avec sa source')
            t(g.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), f'{w} px, {a} : pas de débordement')
        t(not er, f'{w} px : aucune erreur {er[:1]}'); c.close()
    b.close()
print(f'\n{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
