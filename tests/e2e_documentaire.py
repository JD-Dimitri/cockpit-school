"""Parcours documentaire, tour de contrôle, écoute, compris / pas compris, dans un navigateur, téléphone et ordinateur. python3 tests/e2e_documentaire.py"""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); D = json.loads((pathlib.Path(__file__).parent.parent / 'data/parcours-doc.json').read_text(encoding='utf-8')); ok = ko = 0
def t(c, m):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c)
    if not c or os.environ.get('V'): print('OK  ' if c else 'ÉCHEC', m, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for l, h in ((390, 800), (1280, 850)):
        c = b.new_context(viewport={'width': l, 'height': h}); c.add_init_script("window.__PT_DEMO__=true"); g = c.new_page(); g.set_default_timeout(20000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); W = "document.documentElement.scrollWidth<=innerWidth"
        def va(h, s): g.evaluate('h=>{location.hash=h}', h); g.wait_for_selector(s); g.wait_for_timeout(150)
        g.goto(U + '/#/cours/documentaire'); g.wait_for_selector('.dc-etapes'); t(g.locator('.dc-etapes a').count() == len(D['etapes']) and g.locator('.dc-docs a').count() == len(D['fiches']), f'{l} : accueil, étapes et documents')
        t(g.locator('.dc a[href*="#/simulateur"]').count() == 0, f'{l} : aucun renvoi au simulateur')
        for i, e in enumerate(D['etapes']): va('#/cours/documentaire/etape-' + e['id'], f'h1:has-text("{i + 1}")'); g.wait_for_function('n=>document.querySelectorAll(".dc-usage").length===n', arg=len(e['docs'])); t(g.locator('.dc-figs img').count() >= 1 and g.evaluate(W) and g.locator('main a[href*="#/simulateur"]:visible').count() <= 1 and g.locator('.pv-sim').count() == 0, f"{l} : étape {e['id']}, image et documents")
        for f in D['fiches']:
            va('#/cours/documentaire/' + f['id'], f'.crumb:has-text("Document {D["fiches"].index(f) + 1} sur")'); t(g.locator('.dc-vol').count() == len(D['parcours']) and g.locator('.dc-figs img').count() == 1 and g.evaluate(W), f"{l} : {f['id']}, {len(D['parcours'])} vols, image, largeur")
            t(f['id'] == 'nogo' or g.locator('.dc-papier li.o p').count() > 3 or f['id'] in ('sid', 'app', 'apt', 'wintem', 'temsi', 'route', 'fuel') and g.locator('.dc-papier li.o p').count() >= 1, f"{l} : {f['id']}, lignes expliquées")
            v = g.locator('.dc-vol').nth(20); v.locator('summary').click(); g.wait_for_timeout(120); t(v.locator('.dc-papier, .dc-carte, p').count() > 0 and g.evaluate(W), f"{l} : {f['id']}, un autre vol s'ouvre")
        g.locator('.cpq .non').click(); va('#/cours/tour', '.dc-etapes'); t(g.locator('.dc-etapes a').count() == 9, f'{l} : tour, 9 chapitres')
        for k in ('qui', 'radio', 'message', 'collationnement', 'vol', 'distances', 'imprevus', 'panne', 'cas'): va('#/cours/tour/' + k, '.cm .cpq'); t(g.evaluate(W) and 'undefined' not in g.inner_text('.cm'), f'{l} : tour/{k}')
        va('#/cours/ecoute', '.cm-list'); AC = g.locator('.pv-choix select').first.locator('option').all(); vals = [o.get_attribute('value') for o in AC]; t(len(vals) == 10, f'{l} : 10 appareils')
        for a in vals:
            g.locator('.pv-choix select').first.select_option(a); g.wait_for_timeout(100); n = g.locator('.cm-list a').count(); t(n >= (5 if a == 'rafale' else 7) and g.evaluate(W), f'{l} : {a}, {n} exercices')
            H = [x.get_attribute('href') for x in g.locator('.cm-list a').all()]; va(H[1], '.cm-corr'); g.locator('.dc-q').first.locator('input').first.check(); g.locator('textarea').fill('je ne sais pas'); t(g.locator('.cm-txt').count() == 0, f'{l} : {a}, texte caché avant la réponse'); g.locator('.cm-corr').click(); t(g.locator('.cm-txt li').count() >= 1 and g.locator('.cm-cles li').count() >= 1 and g.evaluate(W), f'{l} : {a}, correction et texte'); va('#/cours/ecoute', '.cm-list')
        va('#/cours/notions', '.notions h1'); t('Documentation de vol' in g.inner_text('.notions') and g.locator('.nt-imp').count() == 1, f'{l} : rapport « à revoir »'); g.locator('.nt-list .lnk').first.click(); g.wait_for_timeout(150); t(g.locator('.notions h3').count() == 0, f'{l} : point compris retiré du rapport')
        va('#/cours/tour/qui', '.cpq'); g.get_by_role('button', name='Ajouter une note').click(); g.locator('.cpn textarea').fill('à retenir'); g.get_by_role('button', name='Acquis').click(); g.wait_for_timeout(300); va('#/cours/notes', '.pc-notes .nt'); t(g.locator('.pc-notes textarea').first.input_value() == 'à retenir' and g.locator('.pc-notes .nt-o a').first.get_attribute('href') == '#/cours/tour/qui', f'{l} : note de fin de chapitre retrouvée dans « Mes notes »'); va('#/cours/notions', '.notions h1'); t('acquis' in g.inner_text('.notions') if not g.locator('.nt-oui summary').count() else (g.locator('.nt-oui summary').click(), 'acquis' in g.inner_text('.nt-oui'))[1], f'{l} : choix « Acquis » dans le rapport'); va('#/cours/meteo/m03', '.cpq'); t(g.locator('.cpq [role=group] button').count() == 4, f'{l} : quatre choix'); t(g.locator('.cpq').count() == 1, f'{l} : boutons sur les cours existants'); t(not er, f'{l} : aucune erreur {er[:2]}'); c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
