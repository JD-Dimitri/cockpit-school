"""Cours IV (data/academy-4.json) : étapes numérotées de 0 à 28 sans trou, un chapitre par document du simulateur et par équipement,
chaque chapitre avec son tableau de sigles, ses pièges et des questions valides ; affichage dans la page Cours.
Servir frontend/dist sur le port 8766, puis : python3 tests/test_cours_vol.py"""
import json, re, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
P = json.loads((ROOT / 'data/academy-4.json').read_text(encoding='utf-8'))
check(len(P) == 3, f'trois parties (étapes, documents, équipements) ({len(P)})')
et = P[0]['mods'][0]['h']; nums = [int(n) for n in re.findall(r'<td class="n"><b>(\d+)</b>', et)]
check(nums == list(range(0, 29)), f'étapes numérotées de 0 à 28 sans trou ({nums[:3]}…{nums[-3:]})')
check('Débarquement' in et and 'salle de préparation' in et, 'de la salle de préparation au débarquement')
eng_docs = ['ofp', 'fpl', 'metar', 'atis', 'notam', 'route', 'temsi', 'wintem', 'sid', 'app', 'apt', 'loadsheet', 'fuel', 'perf', 'notoc', 'techlog', 'manifest', 'checklist', 'plan']
ids = [m['id'][4:] for m in P[1]['mods']]
check(ids == eng_docs, f'un chapitre pour chacun des {len(eng_docs)} documents du simulateur')
bad = [m['id'] for part in P[1:] for m in part['mods'] if m['h'].count('<tr>') < 3 and m['id'] != 'doc-plan']
check(not bad, f'chaque chapitre a son tableau de sigles ({bad})')
check(len(P[2]['mods']) >= 20 and any(m['id'] == 'eq-mcdu' for m in P[2]['mods']), f'chapitres d\'équipements, MCDU compris ({len(P[2]["mods"])})')
qbad = [m['id'] for part in P for m in part['mods'] for q in m.get('quiz', []) if not (0 <= q['c'] < len(q['o'])) or len(q['o']) < 2]
check(not qbad, f'questions valides ({qbad})')
nsig = sum(m['h'].count('<tr><td><b>') for part in P[1:] for m in part['mods'])
check(nsig > 300, f'tous les sigles expliqués ({nsig})')
src = (ROOT / 'frontend/src/courses.ts').read_text(encoding='utf-8'); check("file: 'academy-4'" in src, 'cours IV inscrit dans la liste des cours')
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 412, 'height': 860}, is_mobile=True, has_touch=True)
    c.add_init_script("window.__PT_DEMO__=true;"); c.route('https://**', lambda r: r.abort())
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8766/#/cours'); pg.wait_for_timeout(2500)
    t = pg.inner_text('body')
    check('cours iv' in t.lower() and 'le vol de a à z' in t.lower(), 'Cours IV visible dans la page Cours (téléphone)')
    check(pg.evaluate("document.documentElement.scrollWidth") <= 412, 'pas de débordement horizontal sur téléphone')
    check(not errs, f'aucune erreur ({errs[:1]})')
    b.close()
print(f'{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
