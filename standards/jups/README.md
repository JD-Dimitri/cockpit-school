# J3DS Universal Project Standards (JUPS) — dossier pilote

Lancement : directive `GO_JUPS` de l'auteur (23/12/2026). Proposition d'origine : `docs/pro/JUPS_PROPOSITION.md`.

Ce dossier est le **pilote** du référentiel, installé dans COCKPIT SCHOOL. Le dépôt central
`j3ds-universal-project-standards` et l'intégration aux autres dépôts J3DS (MAYALABDEL, PROXIEASY, etc.)
ne sont pas encore faits : ils demandent l'accord de l'auteur (création d'un dépôt GitHub, accès aux autres dépôts).

| Fichier | Rôle |
|---|---|
| `JUPS.md` | les 93 exigences, classées A à K, avec l'état dans COCKPIT SCHOOL |
| `DEFINITION_OF_DONE.md` | conditions pour déclarer un travail terminé |
| `HISTORIQUE_CONSIGNES.md` | étape 1 : extraction et classement des directives historiques de COCKPIT SCHOOL |
| `../../j3ds.config.yml` | configuration du projet (profils, contrôles) |
| `../../tools/jups/verify.py` | vérifications automatiques des exigences contrôlables par script |

Étapes de `GO_JUPS` (proposition, § 10) :
1. Extraction des consignes historiques — **fait (premier passage)** : `HISTORIQUE_CONSIGNES.md`.
2. Déduplication et classification — **commencé** (classement universel / métier).
3. Séparation universel / métier — **commencé**.
4. Référentiel officiel JUPS 1.0.0 — **pilote** : `JUPS.md`.
5. Scripts d'installation et de contrôle — **commencé** : `tools/jups/verify.py`, `tools/visual_qa/run.py`.
6. Intégration à tous les dépôts — **en attente d'accord**.
