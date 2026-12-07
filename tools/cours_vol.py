# -*- coding: utf-8 -*-
"""Assemble data/academy-4.json — Cours IV « Le vol de A à Z : étapes, documents, équipements » (demande de l'auteur, 07/12/2026 21:43).
Usage : python3 tools/cours_vol.py   (relancer après toute modification de tools/cours_vol_docs.py ou tools/cours_vol_equip.py)"""
import json, pathlib, html, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from cours_vol_docs import DOCS
from cours_vol_equip import EQUIP

# Parcours de référence : Airbus A320, parcours complet guidé KJFK → LFPG (29 étapes, numérotées de 0 à 28), relevé dans le simulateur.
ETAPES = [
 (0, 'Préparation', 'Briefing et dossier de vol (salle de préparation)'), (1, 'Préparation', 'Devis de masse et centrage'), (2, 'Préparation', 'Bilan carburant'),
 (3, 'Au sol, à pied', 'Arrivée au parking'), (4, 'Au sol, à pied', 'Tour avion (visite extérieure)'), (5, 'Au sol, à pied', "Montée à bord de l'équipage"),
 (6, 'Cockpit', 'Monter à bord : poste « cold & dark »'), (7, 'Cockpit', 'Alimentation : batteries'), (8, 'Cockpit', 'Alimentation sol ou APU'),
 (9, 'Cockpit', 'Centrales inertielles (ADIRS)'), (10, 'Cockpit', 'Feux, consignes, carburant'), (11, 'Cockpit', 'FMS : initialisation et performances'),
 (12, 'Cabine', 'Embarquement des passagers'), (13, 'Cockpit', 'Check-list « Before Start »'), (14, 'Mise en route', 'Démarrage du moteur 2'),
 (15, 'Mise en route', 'Démarrage du moteur 1'), (16, 'Roulage', 'Roulage sur les vraies voies'), (17, 'Décollage', 'Check-list « Before Takeoff », décollage'),
 (18, 'Après décollage', 'Train, volets, poussée de montée'), (19, 'Montée', 'Montée vers le niveau de croisière'), (20, 'Croisière', 'Contrôle carburant (calcul papier)'),
 (21, 'Descente', 'Préparation et début de descente'), (22, 'Approche', 'Approche ILS : configuration'), (23, 'Atterrissage', 'Atterrissage'),
 (24, 'Roulage', 'Dégagement et roulage vers le poste'), (25, 'Parking', 'Parking et arrêt des moteurs'), (26, 'Parking', "Sécurisation de l'appareil"),
 (27, 'Parking', 'Débarquement des passagers'), (28, 'Fin', 'Mission terminée (débriefing)'),
]
esc = html.escape
def sig_table(rows):
    return '<table class="sig"><thead><tr><th>Sigle</th><th>Signification</th></tr></thead><tbody>' + ''.join(f'<tr><td><b>{esc(a)}</b></td><td>{esc(b)}</td></tr>' for a, b in rows) + '</tbody></table>'
def n_et(L): return ', '.join(str(n) for n in L) if len(L) < 29 else 'toutes (0 à 28)'
def quiz(L): return [{'q': q, 'o': o, 'c': c, 'why': w} for (q, o, c, w) in L]

def mod_doc(d, i):
    h = (f'<p class="lead"><b>Document {i}.</b> {esc(d["role"])}</p>'
         f'<p><b>Étapes du vol où il sert :</b> {n_et(d["etapes"])} (numérotation du parcours, voir la partie A).</p>'
         f'<p><b>Qui :</b> {esc(d["qui"])}</p><h3>Ce qu\'il contient</h3><ul>' + ''.join(f'<li>{esc(x)}</li>' for x in d['contenu']) + '</ul>'
         f'<h3>Tous les sigles</h3>{sig_table(d["sigles"])}<h3>Pièges</h3><ul>' + ''.join(f'<li>{esc(x)}</li>' for x in d['pieges']) + '</ul>'
         '<p class="src">Dans le simulateur : bouton « Documents », ou la fiche de l\'étape. Contenu pédagogique [RÉFÉRENCÉ] sur les usages OACI / EASA ; les valeurs du simulateur sont [SIMULÉ].</p>')
    return {'id': 'doc-' + d['id'], 't': f'Document {i} — {d["t"]}', 'h': h, 'quiz': quiz(d['quiz'])}
def mod_eq(e, i):
    h = (f'<p class="lead"><b>Équipement {i}.</b> {esc(e["role"])}</p><p><b>Où :</b> {esc(e["ou"])} · <b>Étapes :</b> {n_et(e["etapes"])}.</p>'
         '<h3>Comment on s\'en sert</h3><ul>' + ''.join(f'<li>{esc(x)}</li>' for x in e['usage']) + '</ul>'
         f'<h3>Tous les sigles</h3>{sig_table(e["sigles"])}<h3>Pièges</h3><ul>' + ''.join(f'<li>{esc(x)}</li>' for x in e['pieges']) + '</ul>'
         '<p class="src">Référence : Airbus A320 (équivalents Boeing et avion léger indiqués) [RÉFÉRENCÉ] ; dans le simulateur, l\'équipement est [SIMULÉ].</p>')
    return {'id': 'eq-' + e['id'], 't': f'Équipement {i} — {e["t"]}', 'h': h, 'quiz': quiz(e['quiz'])}

def mod_etapes():
    rows = []
    for n, ph, t in ETAPES:
        docs = [d['t'].split(' — ')[0].split(' (')[0] for d in DOCS if n in d['etapes'] and d['id'] != 'plan']
        eqs = [e['t'].split(' — ')[0] for e in EQUIP if n in e['etapes']]
        rows.append(f'<tr><td class="n"><b>{n}</b></td><td>{esc(ph)}</td><td><b>{esc(t)}</b></td><td>{esc(", ".join(docs) or "—")}</td><td>{esc(", ".join(eqs) or "—")}</td></tr>')
    h = ('<p class="lead"><b>Le vol complet en 29 étapes, numérotées de 0 à 28</b>, de la salle de préparation au débarquement des passagers. '
         'C\'est la même numérotation que dans le simulateur (parcours guidé « complet »). Pour chaque étape : les documents et les équipements utilisés ; '
         'chacun a son chapitre dans les parties B et C.</p>'
         '<table class="etapes"><thead><tr><th>N°</th><th>Phase</th><th>Étape</th><th>Documents</th><th>Équipements</th></tr></thead><tbody>' + ''.join(rows) + '</tbody></table>'
         '<p class="src">Parcours de référence : Airbus A320, KJFK → LFPG. Les autres appareils suivent la même logique ; le nombre d\'étapes varie (hélicoptère, avion léger).</p>')
    q = [{'q': 'Quelle est l\'étape 0 du vol ?', 'o': ['La mise en route', 'Le briefing et le dossier de vol en salle de préparation', 'Le roulage'], 'c': 1, 'why': 'Tout commence en salle de préparation : briefing et dossier de vol.'},
         {'q': 'Entre quelles étapes se situe l\'embarquement des passagers ?', 'o': ['Après le décollage', 'Après l\'initialisation du FMS, avant la check-list Before Start', 'Après l\'atterrissage'], 'c': 1, 'why': 'Étape 12 : après l\'initialisation (11), avant la check-list Before Start (13).'},
         {'q': 'Quelle étape vient juste avant la fin de mission ?', 'o': ['L\'atterrissage', 'Le débarquement des passagers', 'Le roulage'], 'c': 1, 'why': 'Étape 27 : débarquement ; 28 : fin et débriefing.'}]
    return {'id': 'etapes', 't': 'Les étapes du vol, de 0 à 28', 'h': h, 'quiz': q}

def build():
    parts = [
      {'id': 'v-a', 'n': 'Partie A — Le vol de A à Z : les étapes numérotées de 0 à 28', 'd': 'De la salle de préparation au débarquement : chaque étape, ses documents et ses équipements.', 'mods': [mod_etapes()]},
      {'id': 'v-b', 'n': 'Partie B — Les documents du vol (un chapitre par document)', 'd': f'{len(DOCS)} documents, regroupés par étape : rôle, contenu, tous les sigles expliqués, pièges, questions.',
       'mods': [mod_doc(d, i + 1) for i, d in enumerate(DOCS)]},
      {'id': 'v-c', 'n': 'Partie C — Les équipements du poste (un chapitre par équipement)', 'd': f'{len(EQUIP)} équipements, du MCDU au train d\'atterrissage : à quoi ils servent, comment on s\'en sert, tous les sigles, pièges, questions.',
       'mods': [mod_eq(e, i + 1) for i, e in enumerate(EQUIP)]},
    ]
    out = ROOT / 'data/academy-4.json'; out.write_text(json.dumps(parts, ensure_ascii=False, indent=1), encoding='utf-8')
    nsig = sum(len(d['sigles']) for d in DOCS) + sum(len(e['sigles']) for e in EQUIP)
    print(f'{out} : {len(DOCS)} documents, {len(EQUIP)} équipements, {nsig} sigles, {len(ETAPES)} étapes')
if __name__ == '__main__': build()
