# Registre — fonctionnalités LEARJET ÉTUDE restant à intégrer

| Réf. | Sujet | Ce qu'il faut | Dépend de |
|---|---|---|---|
| LJ-3D-01 | Modèle 3D du Learjet 60 | extraire du moteur un modèle partagé (fuselage, vitrages, ailes) et le charger dans l'étude à la place du symbole | mutualisation des composants 3D |
| LJ-3D-02 | Cockpit 3D, cabine, sièges, coffres, hublots | idem ; vues « Cabine » et « Hublots » actuellement grisées | LJ-3D-01 |
| LJ-3D-03 | Personnages articulés | équipage et passagers (avec dignité : aucune représentation de victimes identifiables) | LJ-3D-02, BIO-01 à 04 |
| LJ-SIM-01 | Simulateur pédagogique IFR/VFR | commandes, gouvernes, instruments et vues liés, schémas et flèches ; séparé de l'étude de l'événement | nouveau module commun |
| LJ-MET-01 | Moteur météo unique | l'étude a son propre moteur ; le remplacer par celui du simulateur sans perdre ses cellules radar | décision de l'auteur |
| LJ-AUD-01 | Audio commun | volumes séparés, priorité des voix, casque / sans casque ; audio du vol attendu de l'auteur | fichier audio |
| LJ-I18N-01 | Contenu scientifique traduit | traduire les textes de l'étude (aujourd'hui en français) | — |
| LJ-TH-01 | Thèmes au choix | militaire / pilote gradé : dépendent du moteur | — |
| LJ-TRC-01 | Catégories partout | convertir les statuts de l'étude (OBSERVÉ, ESTIMÉ, RAPPORTÉ) en FACTUEL / CALCULÉ / SIMULÉ / HYPOTHÈSE / INCONNU dans toute l'étude | — |
| ACC-01 | Espace ACCIDENTOLOGIE | page qui lit `data/accidentologie/*.json` ; import progressif des bases (NTSB, BEA, AAIB, ATSB, BST, OACI, EASA, FAA) plutôt que des fiches écrites à la main | accès réseau à ces bases |
| HIS-01 | Onglet HISTORY | frise reliant événement → enquête → facteurs → recommandations → décisions → modifications → vérification → intégration pédagogique ; recommandation ≠ mesure appliquée | ACC-01 |
