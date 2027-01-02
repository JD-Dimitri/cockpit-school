"""Parcours documentaire : assemble data/parcours-doc.json (textes) et data/parcours-doc-cartes.json (cartes) à partir des relevés de extraire.py.
   python3 tools/parcours_doc/assembler.py /tmp/brut0.json /tmp/brut1.json"""
import json, pathlib, re, sys
ICI = pathlib.Path(__file__).resolve().parent; ROOT = ICI.parent.parent; sys.path[:0] = [str(ICI), str(ROOT / 'tools')]
from contenu import ETAPES, FICHES
from cours_vol_docs import DOCS
ORDRE = ['a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'h125', 's76', 'r44', 'rafale']; NOMS = {'a320': 'Airbus A320', 'a330': 'Airbus A330-900', 'a350': 'Airbus A350-900', 'b777': 'Boeing 777-300ER', 'lj60': 'Learjet 60', 'c172': 'Cessna 172', 'h125': 'Airbus H125', 's76': 'Sikorsky S-76B', 'r44': 'Robinson R44', 'rafale': 'Dassault Rafale M'}
B = {}
for f in sys.argv[1:]: B.update(json.loads(pathlib.Path(f).read_text(encoding='utf-8')))
V = {d['id']: d for d in DOCS}; REF = 'a350:full-350'
PLUS = {'gps': dict(sigles=[('WGS 84', 'le système de coordonnées du GPS'), ('RV / RM', 'route vraie / route magnétique'), ('VRP', 'repère visuel de report'), ('GPX', 'format de fichier des GPS')], pieges=["Confondre degrés, minutes, secondes et degrés décimaux : 48°30' vaut 48,5 et non 48,30."]),
 'vents': dict(sigles=[('RV', 'route vraie'), ('EFF', 'effet du vent dans l\'axe'), ('TRAV', 'vent de travers'), ('DÉR', 'dérive'), ('VS', 'vitesse sol'), ('Vp', 'vitesse propre, dans l\'air')], pieges=["Le vent est donné par la direction d'où il vient. Un vent du 270 pousse vers l'est."]),
 'nogo': dict(sigles=[('MEL', 'liste des équipements qui peuvent manquer, avec les conditions'), ('CDL', 'liste des pièces extérieures qui peuvent manquer'), ('AMM', 'manuel de maintenance'), ('AOG', 'avion immobilisé au sol')], pieges=["Partir en se disant « on verra à l'arrivée ». Un défaut trouvé au sol se traite au sol."]),
 'carnet': dict(sigles=[('PPL', 'licence de pilote privé'), ('ATT.', 'atterrissages')], pieges=["Arrondir les heures vers le haut. Un carnet faux peut faire perdre la licence."])}
fiches = [dict(f, sigles=(V.get(f['id']) or PLUS[f['id']]).get('sigles', []), pieges=(V.get(f['id']) or PLUS[f['id']]).get('pieges', []), quiz=(V.get(f['id']) or {}).get('quiz', [])) for f in FICHES]
def absence(b, k):
    heli = b['ac'] in ('h125', 's76', 'r44')
    if k in ('sid', 'app') and heli: return "Un hélicoptère qui vole à vue ne suit pas de carte de départ ni d'approche publiée ici : il suit des repères au sol."
    if k == 'wintem' and heli: return "Vol trop bas et trop court pour cette carte : on lit le tableau des vents."
    if k == 'perf' and heli: return "Pas de vitesses de décollage sur piste. Le calcul porte sur le vol stationnaire, dans le manuel de l'hélicoptère."
    if k in ('sid', 'app', 'perf', 'wintem'): return "Le simulateur ne produit pas ce document pour ce vol."
    return "Document non produit pour ce vol."
docs = {f['id']: {'textes': [], 'cartes': []} for f in FICHES}; cartes = {f['id']: [] for f in FICHES}; parcours = []
def rang(L, x):
    if x not in L: L.append(x)
    return L.index(x)
def nettoie(t): return re.sub(r'[ \t]+$', '', t.replace('\r', ''), flags=re.M).strip('\n')
def allege(s): return re.sub(r'(\d+\.\d)\d+', r'\1', s)      # un dixième de point suffit à l'écran
for cle, b in sorted(B.items(), key=lambda q: (ORDRE.index(q[1]['ac']), 'full' not in q[0], q[0])):
    ac, mi = cle.split(':'); d, c, ab = {}, {}, {}
    for f in FICHES:
        k = f['id']; o = b['docs'].get(k)
        if k == 'plan' and o and '\n' not in o.get('txt', '').strip():      # vol libre : pas d'étapes guidées
            ab[k] = "Vol libre : pas d'étapes imposées, donc pas de déroulé."; continue
        if not o or o.get('err') or not (o.get('txt') or o.get('svg') or o.get('html')): ab[k] = absence(b, k); continue
        svg = o.get('svg') or (re.search(r'<svg[\s\S]*?</svg>', o.get('html') or '') or [''])[0] if k != 'nogo' else o['html']
        q = re.search(r'SID \S+ (\d\d[LRC]?)', (b['docs'].get('sid') or {}).get('txt', ''))
        if k == 'perf' and q: o['txt'] = re.sub(r'RWY \d\d[LRC]?', 'RWY ' + q[1], o['txt'], count=1)
        if o.get('txt'): d[k] = rang(docs[k]['textes'], nettoie(o['txt']))
        elif k == 'nogo': d[k] = 0
        if svg: c[k] = rang(cartes[k], svg if k == 'nogo' else allege(svg))
    parcours.append({'ac': ac, 'mi': mi, 'n': b['n'], 'dep': b['dep'], 'dest': b['dest'], 'altn': b['altn'], 'full': b['full'], 'd': d, 'c': c, 'absent': ab})
S = {'ref': REF, 'noms': NOMS, 'fiches': fiches, 'etapes': [dict(id=a, ph=p, n=n, ou=o, texte=t, docs=l) for a, p, n, o, t, l in ETAPES], 'parcours': parcours, 'docs': {k: {'textes': v['textes']} for k, v in docs.items()}}
for nom, x in (('parcours-doc', S), ('parcours-doc-cartes', cartes)):
    f = ROOT / 'data' / (nom + '.json'); f.write_text(json.dumps(x, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8'); print(f.name, round(f.stat().st_size / 1e6, 2), 'Mo')
print(len(parcours), 'couples ;', {k: (len(v['textes']), len(cartes[k])) for k, v in docs.items()})
# textes courts repris par la préparation guidée du simulateur
f = ROOT / 'frontend/src/cours/documentaire/fiches.json'; f.write_text(json.dumps([{k: x[k] for k in ('id', 'n', 'quoi', 'pourquoi', 'analyser', 'comprendre', 'pieges')} for x in fiches], ensure_ascii=False, indent=1) + '\n', encoding='utf-8'); print(f.name)
