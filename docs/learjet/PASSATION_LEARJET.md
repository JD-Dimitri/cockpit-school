# Passation — LEARJET ÉTUDE PRO (pour un autre agent)

- Dépôt `JD-Dimitri/cockpit-school`, branche `pro/fondations-pedagogie`. Lire `AGENTS.md`, `BILAN_BASCULE_HORS_LIMITE.md`.
- Source de l'étude : `frontend/etudes/N722BD.html` (ne pas modifier : version d'origine fournie par l'auteur).
- Couche PRO : `frontend/etudes/pro/etude-pro.css`, `etude-pro.js` ; construction : `tools/learjet_etude.mjs` (appelé par `frontend/build.mjs`).
- Données : `data/accidentologie/ERA27MA026_N722BD.json` (schéma `cockpit-school/accidentologie/fiche@1`) ; historique : `docs/learjet/CHANGELOG_LEARJET.md`.
- Accès à l'étude depuis la couche : `window.__MAIN` (renderer, camera, camMode), contrôles d'orbite notés par un crochet (`window.__LJ_CTRLS`), scène notée au rendu (`window.__LJ_SCENE`). État de la couche : `window.__LJ_ETUDE__` (rub, hist, vue, err, go(), retour()).
- Tests : `/home/claude/diag/ljreg.py` (26 commandes) et `ljpro.py` (captures), hors dépôt ; à recopier dans `tests/` pour la CI.
- Prochaine action : LJ-3D-01 (modèle Learjet 60 partagé), puis LJ-TRC-01.
