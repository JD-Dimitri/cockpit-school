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

PARTS = [
    ('p5-intro', 'Introduction — Niveau requis et méthode', 'Les voies d\'accès au métier d\'officier pilote, le niveau scientifique attendu et la façon de travailler ce cours.', ['m_intro']),
    ('p5-maths', 'Partie 1 — Mathématiques', 'Analyse, équations différentielles, algèbre linéaire et géométrie, probabilités : les outils de calcul de l\'ingénieur et du navigant.',
     ['m_analyse', 'm_edo', 'm_algebre', 'm_proba']),
    ('p5-phys', 'Partie 2 — Physique', 'Mécanique, mécanique du vol, fluides et aérodynamique, thermodynamique, physique de l\'atmosphère, électromagnétisme, ondes et optique, physique moderne : la physique du vol et des systèmes de bord.',
     ['m_meca', 'm_mecavol', 'm_fluides', 'm_thermo', 'm_atmo', 'm_elec', 'm_ondes', 'm_nucl']),
    ('p5-chimie', 'Partie 3 — Chimie', 'Combustion, thermochimie et oxydoréduction : le carburant, le moteur et la batterie.', ['m_chimie']),
    ('p5-si', 'Partie 4 — Sciences de l\'ingénieur', 'Asservissements, stabilité, correcteurs : le pilote automatique et les commandes de vol électriques.', ['m_si']),
    ('p5-info', 'Partie 5 — Informatique', 'Algorithmique et programmation en Python : simuler, chercher, trier, estimer la complexité.', ['m_info']),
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
    out = []
    for pid, n, d, names in PARTS:
        mods = []
        for k in names:
            if not (MODS / (k + '.py')).exists():
                continue
            M = load(k)
            M = {**M, 'quiz': melanger(M['quiz'])}
            assert M['quiz'] and all(0 <= q['c'] < len(q['o']) for q in M['quiz']), k
            mods.append(M)
        if mods:
            out.append({'id': pid, 'n': n, 'd': d, 'mods': mods})
    path = ROOT / 'data' / 'academy-5.json'
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
    nm = sum(len(p['mods']) for p in out)
    nq = sum(len(m['quiz']) for p in out for m in p['mods'])
    ne = sum(m['h'].count('class="ex"') for p in out for m in p['mods'])
    print(f'{path.relative_to(ROOT)} : {len(out)} parties, {nm} modules, {ne} exercices corrigés, {nq} questions de QCM')


if __name__ == '__main__':
    main()
