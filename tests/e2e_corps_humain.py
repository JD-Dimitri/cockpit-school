"""Cours « Le pilote et l'anatomie humaine » et « Corps humain en milieu extrême » : corps 3D, étapes, calculateurs, liens, téléphone.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_corps_humain.py"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766/'); KO = []
def ok(n, v, d=''): print(('OK ' if v else 'ECHEC ') + n + (' : ' + str(d) if d != '' else ''), flush=True); v or KO.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); E = []
    for q, n in (('anatomie', 10), ('extreme', 8)):
        c = b.new_context(viewport={'width': 390, 'height': 860}); c.add_init_script('window.__PT_DEMO__=true'); g = c.new_page(); g.set_default_timeout(90000); g.on('pageerror', lambda e: E.append(str(e)[:160])); g.goto(U + '#/cours/' + q); g.wait_for_selector('.at-toile canvas'); g.wait_for_timeout(2500)
        r = g.evaluate("()=>({n:document.querySelectorAll('.at-ol button').length,p:__AT3D__.etat().pieces.length,w:document.documentElement.scrollWidth,ch:document.querySelectorAll('.wp-ch').length,brut:/\\]\\(/.test(document.querySelector('.wp-page').textContent)})")
        ok(f'{q} : {n} étapes, plus de 30 pièces, 10 chapitres', r['n'] == n and r['p'] > 30 and r['ch'] == 10, r); ok(f'{q} : aucun débordement sur téléphone, liens bien formés', r['w'] <= 390 and not r['brut'], r['w'])
        S = []
        for i in range(n): g.evaluate("i=>document.querySelectorAll('.at-ol button')[i].click()", i); g.wait_for_timeout(350); S.append(g.evaluate("()=>__AT3D__.etat().etiq"))
        ok(f'{q} : chaque étape montre ses pièces', all(S), S)
        if q == 'extreme':
            T = lambda k: g.locator('.at-sec').nth(k).inner_text()
            ok('20 000 m : 9 à 12 s, oxygène nul, eau qui bout', all(x in T(0) for x in ('9 à 12 s', '0 mmHg', '35 °C'))); g.get_by_role('button', name='Combinaison pressurisée complète').click(); ok('la combinaison protège', "L'équipement couvre" in T(0))
            mets = lambda k, v: g.evaluate("([k,v])=>{const i=document.querySelectorAll('.at-sec')[k].querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,v);i.dispatchEvent(new Event('input',{bubbles:true}))}", [k, v]); mets(0, 2000); g.wait_for_timeout(200); ok('2 000 m : il ne se passe presque rien', 'presque rien' in T(0))
            mets(1, 4); g.wait_for_timeout(200); ok('4 g relâché : voile noir', 'Voile noir' in T(1)); g.get_by_role('button', name='Manœuvre anti-g').click(); g.wait_for_timeout(200); ok('4 g avec la manœuvre : on voit', 'Vision normale' in T(1)); mets(1, 9); g.wait_for_timeout(200); ok('9 g : perte de connaissance sans aide plus forte', 'Perte de connaissance' in T(1))
        c.close()
    ok('aucune erreur JavaScript', not E, E[:2]); b.close()
print(f'{len(KO)} échec(s)' if KO else 'TOUT PASSE'); sys.exit(1 if KO else 0)
