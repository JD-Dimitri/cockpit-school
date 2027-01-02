# PRA_INITIAL_AUDIT — état initial (GO_PRA_TOTAL, phases 01-02)

Relevé du 23/12/2026, branche `pro/fondations-pedagogie`. Chiffres produits par `tools/pra/inventory.py` (fichier `docs/pra/inventaire.json`), pas saisis à la main ; les données du moteur sont lues dans le simulateur chargé (`--moteur`).

## Inventaire

| Élément | Valeur | Source |
|---|---|---|
| Routes du site (menu / hors menu) | 4 / 14 | `frontend/src/App.tsx` |
| Pages React / composants / modules TypeScript | 25 / 8 / 142 | `frontend/src` |
| Moteur : fichier principal / extensions | 11623 lignes / 99 extensions (13844 lignes) | `legacy/`, `legacy-ext/` |
| Appareils | 10 (a320, lj60, s76, h125, r44, b777, a350, a330, c172, rafale) | moteur chargé |
| Missions (actives) / parcours complets | 55 (50) / 17 | moteur chargé |
| Scénarios (cartes / définitions moteur) | 10 / 54 | moteur chargé |
| Contenus de cours (fichiers TS) | 18 | `frontend/src/cours` |
| Académie (JSON) / thèmes QCM / glossaire / incidents FAA | 6 / 22 / 158 / 86 | `data/` |
| API : contrôleurs / endpoints / entités / migrations | 11 / 40 / 12 / 6 | `backend/src`, `backend/migrations` |
| Langues | 7 (fr, ar, de, en, es, it, ja) — **10 exigées** | `frontend/src/tr` |
| Traductions | 2019 entrées par langue ; 1006 des 10509 textes récoltés (≈ 9.6 %) | `tools/i18n/audit.py` |
| Tests | 114 suites e2e Python, 1 script Node, 11 fichiers PHPUnit (53 tests) | `tests/`, `backend/tests` |
| Images / sons / modèles 3D / PDF versionnés | 116 (36.3 Mo) / 0 / 10 (4.8 Mo) / 8 (12.2 Mo) | `git ls-files` |
| Registre des licences 3D (`docs/pro/LICENCES_MODELES_3D.md`) | **absent** alors que AGENTS.md l’exige | |
| Directives GO enregistrées | 20 | `docs/pro/` |

Sons : aucun fichier audio versionné ; le son est synthétisé (Web Audio) ou produit par la synthèse vocale du navigateur.

## Constats de la phase de lecture

Les anomalies sont dans `PRA_ISSUES_REGISTER.md`. Résumé : traductions très incomplètes (7 langues sur 10, ≈ 10 % des textes), aucune politique de sécurité du contenu (CSP), pas de double authentification, une dépendance JavaScript vulnérable (corrigée), registre des licences 3D absent, planche de bord masquée en vue poste sur les appareils à cadrans (corrigée), cockpits 3D trop simplifiés (directive GO_COCKPIT_3D_REALISM_TOTAL).
