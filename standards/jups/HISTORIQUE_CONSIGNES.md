# Extraction des consignes historiques de COCKPIT SCHOOL (GO_JUPS, étape 1)

Premier passage, par document. Les consignes permanentes de l'auteur sont aussi dans `AGENTS.md` (§ Toujours, § Décisions) et dans les préférences J3DS AI SYNC. La déduplication ligne par ligne reste à faire (étape 2).

| Document | Titre | Classement (universel JUPS / métier COCKPIT SCHOOL) |
|---|---|---|
| `docs/pro/EVALUATION_RELIEF_EXTERNE.md` | Relief : niveau intégré et niveau haute résolution | registre / suivi |
| `docs/pro/FIS_REGISTRE.md` | FIS — registre de suivi (Flight Investigation & Safety) | métier (enquêtes, sécurité des vols) |
| `docs/pro/GO_AUDIO_VISUAL_TESTS_PRO.md` | GO_AUDIO_VISUAL_TESTS_PRO | métier labo + universel JUPS-058 (confidentialité) |
| `docs/pro/GO_PRO_ACOUSTIQUE_19122026.md` | GO PRO — COHÉRENCE ACOUSTIQUE ET COMMUNICATIONS VOCALES | universel « mixage audio » (proposition § 9) + métier |
| `docs/pro/GO_PRO_METEO_3D_COURS_PEDAGOGIE_19122026.md` | COCKPIT SCHOOL SIMULATOR PRO — MÉTÉOROLOGIE 3D ET COURS | métier météo + universel JUPS-090/092 |
| `docs/pro/GO_PRO_METEO_RADAR_19122026.md` | GO PRO — REPRÉSENTATION MÉTÉOROLOGIQUE RADAR 2D ET 3D | métier météo radar |
| `docs/pro/GO_PRO_METEO_SUP_19122026.md` | GO_PRO_METEO_SUP — SYNCHRONISATION MÉTÉOROLOGIQUE, | universel JUPS-027/028 + métier |
| `docs/pro/GO_PRO_MONDE_GEOGRAPHIQUE_AVATAR_19122026.md` | GO PRO — COHÉRENCE PHYSIQUE, MONDE GÉOGRAPHIQUE 3D, | métier 3D / géographie |
| `docs/pro/GO_PRO_STABILISATION_19122026.md` | COCKPIT SCHOOL SIMULATOR — REPRISE ET STABILISATION PRO | universel JUPS-042/048 (stabilité, non-régression) |
| `docs/pro/GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL.md` | GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL | universel JUPS-019 à 026 |
| `docs/pro/GO_VISUAL_SHARPNESS_TOTAL.md` | GO_VISUAL_SHARPNESS_TOTAL | universel JUPS-009/018 |
| `docs/pro/OBS_REGISTRE.md` | Registre des observations du 20/12/2026 — lot correctif n°02 | registre / suivi |
| `docs/pro/PRO.md` | COCKPIT SCHOOL SIMULATOR PRO — registre de suivi | registre / suivi |
| `docs/pro/PROPOSITION_PHY_002_008.md` | Proposition : lois physiques PHY-002 à PHY-008 | registre / suivi |
| `docs/pro/REGISTRE_AUDIO_VISUAL_LAB.md` | Registre — GO_AUDIO_VISUAL_TESTS_PRO (AUDIO VISUAL TESTS LAB) | métier labo + universel JUPS-058 (confidentialité) |
| `docs/pro/REGISTRE_REALISME_BIOMECANIQUE.md` | Registre — GO_REALISME_BIOMECANIQUE_INSTRUMENTATION_TOTAL (22/12/2026) | métier réalisme |
| `docs/pro/directives-20122026/01_COHERENCE_PERSONNAGES.md` | COCKPIT SCHOOL SIMULATOR — COHÉRENCE GLOBALE DES PERSONNAGES ET DES ENVIRONNEMENTS 3D | métier (3D, personnages) + universel JUPS-031 |
| `docs/pro/directives-20122026/02_METEO_SYNC_01.md` | MÉTÉO-SYNC-01 — SYNCHRONISATION MÉTÉOROLOGIQUE OPÉRATIONNELLE INTÉGRALE | universel JUPS-027/029 (source unique) + métier météo |
| `docs/pro/directives-20122026/03_UI_FENETRES_METEO.md` | COCKPIT SCHOOL SIMULATOR — CORRECTIONS UI ET SYNCHRONISATION MÉTÉOROLOGIQUE GLOBALE | universel JUPS-012/013 (UI) + métier météo |
| `docs/pro/directives-20122026/04_GLOBAL_REALISM_AUDIT.md` | COCKPIT SCHOOL SIMULATOR | universel JUPS-017 + métier réalisme |
| `docs/pro/directives-20122026/05_TAS_RESPONSIVE.md` | COCKPIT SCHOOL SIMULATOR | universel JUPS-011 (responsive) + métier instruments |
| `docs/pro/directives-20122026/06_GLOBAL_AVIONICS.md` | COCKPIT SCHOOL SIMULATOR | métier avionique |
| `docs/pro/directives-20122026/07-FIS-enquetes-retour-experience.txt` | COCKPIT SCHOOL SIMULATOR PRO | métier (enquêtes, sécurité des vols) |
| `docs/pro/directives-20122026/08_LOT_CORRECTIF_02.md` | COCKPIT SCHOOL SIMULATOR PRO | universel JUPS-080/084 (registre) + métier |
| `docs/pro/directives-20122026/08b_COMPLEMENT_3D_STRUCTURE.md` | COCKPIT SCHOOL SIMULATOR PRO | métier 3D |

## Consignes d'AGENTS.md rattachées à JUPS

| Consigne | JUPS |
|---|---|
| Un seul assistant à la fois ; reprise via BILAN | 006, 083 |
| Interdits sans accord (main, production, suppression, force push…) | 002, 065, 066, 072 |
| Aucun secret ni donnée personnelle | 051, 058 |
| Ne pas falsifier l'auteur ; aucune attribution à un assistant | 068 |
| Test réussi seulement s'il est exécuté jusqu'au bout ; ne pas désactiver un test | 049, 050 |
| Distinguer implémenté / testé / validé / synchronisé / déployé | 005 |
| Fonction générique vérifiée sur tous les aéronefs et parcours | 007, 031 |
| Un seul moteur par domaine | 029, 036 |
| Statuts des données [OFFICIEL]…[SIMULÉ], ne jamais inventer une valeur | 086, 087 |
| Interface traduite en 7 langues | 041 |
| Bouton « ← Retour » partout | 032 |
| Contrôle visuel automatisé, 3 captures par thème | 019 à 026 |
| F → TF → RF → BIL → JP → JPGLOB | 085 |
| Pas de note aux élèves ; prénom et e-mail seulement | métier (et 058) |
