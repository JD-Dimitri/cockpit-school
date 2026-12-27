#!/usr/bin/env python3
"""Cours V · Préparation scientifique officier (niveau classes préparatoires scientifiques).

Demande de l'auteur (21/12/2026 09:02 et 09:04) : un cours complet, dans tous les domaines scientifiques du niveau requis
pour devenir officier pilote (voie des concours de l'École de l'air et de l'espace après classe préparatoire MP, MPI, PC, PSI),
avec des cours détaillés et expliqués, des schémas, des cas concrets, des exercices de difficulté croissante corrigés et des QCM.

Contenu : notions classiques de mathématiques, physique, chimie et informatique enseignées en première et deuxième année de
classe préparatoire scientifique ; les applications sont tirées de l'aéronautique. Valeurs numériques : constantes physiques
usuelles et atmosphère type OACI [RÉFÉRENCÉ] ; ordres de grandeur d'avions [ESTIMÉ] quand c'est indiqué. Ce cours ne remplace
pas les programmes officiels ni les notices des concours, qui font foi.

Usage : python3 tools/cours_officier.py   → data/academy-5.json
Les modules sont dans tools/cours_officier_mods/*.py (une variable MOD par fichier, voir ce module pour les aides).
"""
import importlib.util
import hashlib
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODS = ROOT / 'tools' / 'cours_officier_mods'
sys.path.insert(0, str(MODS))
import _texte  # noqa: E402

PARTS = [
    ('p5-intro', 'Introduction — Niveau requis et méthode', 'Les voies d\'accès au métier d\'officier pilote, le niveau scientifique attendu, la façon de travailler ce cours, et l\'art de mesurer.', ['m_intro', 'physique1:m5-mesure']),
    ('p5-maths', 'Partie 1 — Mathématiques', 'Raisonnement, analyse, algèbre linéaire, séries, probabilités, équations différentielles, optimisation : le programme de première et de deuxième année.',
     ['maths1:m5-logique', 'maths1:m5-complexes', 'm_analyse', 'maths1:m5-suites', 'maths1:m5-asympto', 'm_edo', 'maths2:m5-integ', 'maths2:m5-fonctions', 'm_algebre', 'maths1:m5-ev', 'maths1:m5-reduc', 'maths2:m5-calcdiff', 'maths2:m5-topo', 'm_proba', 'maths2:m5-va']),
    ('p5-phys', 'Partie 2 — Physique', 'Mécanique, vol, fluides, thermodynamique, diffusion, électricité, électronique, électromagnétisme, ondes, optique, physique quantique : la physique du vol et des systèmes de bord.',
     ['physique1:m5-cinem', 'm_meca', 'physique1:m5-central', 'physique1:m5-solide', 'm_mecavol', 'm_fluides', 'physique1:m5-visco', 'm_thermo', 'physique1:m5-thermo2', 'physique1:m5-diffusion', 'm_atmo', 'm_elec', 'physique2:m5-filtre', 'physique2:m5-electro', 'physique2:m5-maxwell', 'physique2:m5-puissance', 'm_ondes', 'physique2:m5-ondesem', 'physique2:m5-interf', 'physique2:m5-quantique', 'm_nucl']),
    ('p5-chimie', 'Partie 3 — Chimie', 'Atomes et matériaux, combustion, cinétique, solutions, thermodynamique chimique, électrochimie, chimie organique : le carburant, le moteur, la batterie et la corrosion.',
     ['chimie:m5-atomes', 'm_chimie', 'chimie:m5-cinetique', 'chimie:m5-solutions', 'chimie:m5-thermochim', 'chimie:m5-electrochim', 'chimie:m5-orga']),
    ('p5-si', 'Partie 4 — Sciences de l\'ingénieur', 'Analyse des systèmes, mécanismes, dynamique, asservissements : le train, les gouvernes, le pilote automatique et les commandes de vol électriques.', ['si:m5-systeme', 'si:m5-torseurs', 'si:m5-dyn', 'm_si']),
    ('p5-info', 'Partie 5 — Informatique', 'Python, preuve et coût d\'un programme, graphes, bases de données, programmation dynamique, jeux et apprentissage.', ['m_info', 'info:m5-algo', 'info:m5-graphes', 'info:m5-bdd', 'info:m5-dyna']),
    ('p5-vivant', 'Partie 6 — Sciences du vivant appliquées au vol', 'Hypoxie, décompression, accélérations, illusions sensorielles : le pilote comme partie du système.', ['m_physio']),
    ('p5-synth', 'Partie 7 — Épreuves de synthèse', 'Trois problèmes corrigés de type concours, mélangeant les matières, à faire en temps limité.', ['m_synthese']),
]


def load(name):
    spec = importlib.util.spec_from_file_location(name, MODS / (name + '.py'))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m.MOD


def melanger(qz):
    """Ordre des réponses mélangé de façon reproductible (graine = texte de la question) : la bonne réponse n'est pas toujours la première."""
    out = []
    for x in qz:
        o = list(x['o']); good = o[x['c']]
        k = int(hashlib.sha1(x['q'].encode('utf-8')).hexdigest(), 16)
        order = sorted(range(len(o)), key=lambda i: hashlib.sha1(f'{k}-{i}'.encode()).hexdigest())
        o2 = [o[i] for i in order]
        out.append({**x, 'o': o2, 'c': o2.index(good)})
    return out


def main():
    out, textes, vus = [], {}, set()
    for pid, n, d, names in PARTS:
        mods = []
        for k in names:
            if ':' in k:   # chapitre en texte simple : matière:identifiant
                f, i = k.split(':'); vus.add(i)
                M = textes.setdefault(f, {m['id']: m for m in _texte.lire(f)})[i]
            else:
                M = load(k)
            M = {**M, 'quiz': melanger(M['quiz'])}
            assert M['quiz'] and all(0 <= q['c'] < len(q['o']) for q in M['quiz']), k
            mods.append(M)
        if mods:
            out.append({'id': pid, 'n': n, 'd': d, 'mods': mods})
    oublies = {i for t in textes.values() for i in t} - vus
    assert not oublies, oublies
    path = ROOT / 'data' / 'academy-5.json'
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
    nm = sum(len(p['mods']) for p in out)
    nq = sum(len(m['quiz']) for p in out for m in p['mods'])
    ne = sum(m['h'].count('class="ex"') for p in out for m in p['mods'])
    print(f'{path.relative_to(ROOT)} : {len(out)} parties, {nm} modules, {ne} exercices corrigés, {nq} questions de QCM')


if __name__ == '__main__':
    main()
