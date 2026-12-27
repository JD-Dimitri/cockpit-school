"""Ateliers en grand dans un navigateur : 10 appareils, 5 chapitres, étapes, pièces touchées, voiture projetée, téléphone, accès depuis l'atelier.
Servir frontend/dist sur le port 8766 (ou FRONT_URL), puis : python3 tests/e2e_ateliers.py [a320 c172 …]"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); n = [0, 0]; AV = sys.argv[1:] or ['a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'h125', 'r44', 's76', 'rafale']; REAC = {'a320', 'a330', 'a350', 'b777', 'lj60', 'rafale'}
def ok(c, m, d=''): n[0 if c else 1] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 1200, 'height': 900}); g = c.new_page(); E = []; g.set_default_timeout(45000); g.on('pageerror', lambda e: E.append(str(e)[:200])); c.add_init_script('window.__PT_DEMO__=true')
    T3 = pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js'   # même version r128 que le CDN du simulateur, servie en local
    if T3.exists(): c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3.read_text(encoding='utf-8'), content_type='text/javascript'))
    va = lambda r: g.goto(URL + '#/cours/ateliers/' + r)
    def prete(): g.wait_for_selector('.at-toile canvas'); g.evaluate("()=>document.querySelector('.at-toile').scrollIntoView({block:'nearest'})"); g.wait_for_function('()=>window.__AT3D__ && __AT3D__.etat().images > 2')
    # une image vraiment dessinée : assez de teintes différentes au centre du modèle
    teintes = lambda: g.evaluate("""()=>{const s=document.querySelector('.at-toile canvas'),c=document.createElement('canvas');c.width=60;c.height=45;const x=c.getContext('2d');x.drawImage(s,0,0,60,45);const d=x.getImageData(0,0,60,45).data,S=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3]>128)S.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return S.size}""")
    va(''); g.wait_for_selector('.ae-cartes a'); ok(g.locator('.ae-cartes a').count() == 10, 'accueil : 10 appareils')
    for a in AV:
        va(f'{a}/avion'); g.wait_for_selector('.at-svg [data-p]'); N = int(g.locator('.at-pas small').inner_text().split(' sur ')[1].split(' ')[0]); g.wait_for_timeout(200); v0 = g.locator('.at-svg .on').count()
        for _ in range(N // 2): g.get_by_role('button', name='Étape suivante').click()
        g.wait_for_timeout(250); v1 = g.locator('.at-svg .on').count(); ok(v1 > v0 and f'Étape {N // 2 + 1} sur {N}' in g.locator('.at-pas').inner_text(), f'{a} : avion entier, {N} étapes, pièces allumées {v0} puis {v1}')
        for ch in ('moteurs', 'helice', 'roues'):
            va(f'{a}/{ch}'); g.wait_for_timeout(200); prete(); M = int(g.locator('.at-pas small').inner_text().split(' sur ')[1]); T = []; tt = set()
            for i in range(M):
                if i: g.get_by_role('button', name='Étape suivante').click()
                g.wait_for_timeout(60); tt.add(g.locator('.at-pas strong').inner_text())
                if i in (0, M // 2, M - 1): g.evaluate('()=>__AT3D__.avancer(0.5)'); g.wait_for_timeout(500); T.append(teintes())
            et = g.evaluate('()=>__AT3D__.etat().etiq'); g.locator('.at-det summary', has_text='Toutes les pièces').click(); g.locator('.at-pcs button').first.click(); f = g.locator('aside.at-fiche').count()
            ok(len(tt) == M and min(T) >= 12 and et > 0 and f == 1, f'{a} : {ch}, {M} étapes, image dessinée, étiquettes, fiche', (len(tt), M, T, et, f))
        va(f'{a}/souffle'); g.wait_for_timeout(200); prete(); g.locator('.at-go').click(); g.wait_for_timeout(1500); g.evaluate('()=>__AT3D__.avancer(3)'); g.wait_for_timeout(500); r = g.locator('.at-res').inner_text(); ok(('Déplacé' in r) == (a in REAC), f'{a} : souffle, voiture ' + ('projetée' if a in REAC else 'qui reste en place'), r)
    g.locator('button', has_text='Personne debout').click(); ok('Personne' in g.locator('.at-res').inner_text(), 'souffle : changer d\'objet')
    # téléphone
    t = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); t.add_init_script('window.__PT_DEMO__=true'); h = t.new_page(); h.on('pageerror', lambda e: E.append(str(e)[:200]))
    for r in ('a320/avion', 'a320/moteurs', 'a320/souffle', 'c172/helice', 'b777/roues'): h.goto(URL + '#/cours/ateliers/' + r); h.wait_for_selector('.at-svg, .at-toile canvas'); h.wait_for_timeout(700); L = h.evaluate('document.documentElement.scrollWidth'); ok(L <= 391, f'téléphone, {r} : pas de défilement horizontal', L)
    # depuis l'atelier des systèmes ; attente portée à 150 s le 27/12/2026, comme le clic qui suit : le démarrage 3D sans carte graphique dure 35 s ici et a dépassé 54 s
    # sur des machines de CI plus lentes (mêmes durées mesurées ici avant et après l'audit : pas une régression). La vérification est inchangée.
    if 'a320' in AV: g.goto(URL + '#/simulateur/sys:a320'); g.wait_for_timeout(9000); fr = [x for x in g.frames if x != g.main_frame][0]; fr.wait_for_selector('#sysat [data-grand]', timeout=150000); fr.locator('#sysat [data-grand]').click(timeout=150000); g.wait_for_url('**ateliers/a320/moteurs*', timeout=60000); ok('ateliers/a320/moteurs' in g.url, 'bouton « En grand » dans l\'atelier des systèmes', g.url)
    ok(not E, 'aucune erreur JavaScript', E[:4]); b.close()
print(f'{n[0]}/{sum(n)} vérifications'); sys.exit(1 if n[1] else 0)
