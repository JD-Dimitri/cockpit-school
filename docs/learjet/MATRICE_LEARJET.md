# Matrice de correspondance — COCKPIT SCHOOL PRO v11 (d00a90b) ↔ LEARJET ÉTUDE (N722BD v6 → v1.0 PRO)

Dernière version identifiée : COCKPIT_SCHOOL_PRO_21122026_v11.html (commit d00a90b, branche `pro/fondations-pedagogie`), plus récente que la v9 citée par la directive.
Légende du statut : FAIT (implémenté et testé), PARTIEL, À FAIRE, SANS OBJET, PRÉSERVÉ (propre à l'étude, inchangé).

| Fonctionnalité | Dans COCKPIT SCHOOL | Dans l'étude v6 | Compatible | Action | Test | Statut |
|---|---|---|---|---|---|---|
| Thème « Cockpit de luxe » (palette, tôle, vis, poussoirs) | oui (`theme.ts`) | non (EFIS de nuit) | oui | injecté tel quel (aucune copie) | captures avant/après | FAIT |
| Typographie Barlow / Barlow Condensed | oui | oui | oui | conservée | captures | FAIT |
| En-tête de marque, bouton « ← Retour » | oui | non | oui | bandeau `#cs-bar` | navigation scriptée | FAIT |
| Menus et sous-menus (étapes numérotées) | oui | non | oui | 19 rubriques numérotées | 9 rubriques ouvertes en test | FAIT |
| Fenêtres modales | oui | oui (aides) | oui | fiche `#cs-fiche` au style commun | captures | FAIT |
| Transition (flou, voile, icône d'avion) | oui (`transition.ts`) | non | oui | styles et icône lus dans `transition.ts` | état et captures | FAIT |
| Retour à l'étape réellement visitée | oui | non | oui | historique des rubriques | test : pile de 9 rubriques | FAIT |
| 7 langues (clé « cs-lang ») | oui | non (français) | oui | interface de l'étude en 7 langues ; contenu scientifique en français, signalé | capture EN | PARTIEL |
| Thèmes au choix (militaire, pilote gradé) | oui (`themes.ts`) | non | dépend du moteur (ACK) | non repris | — | À FAIRE |
| Responsive mobile | oui | oui | oui | bandeau et fiches adaptés | captures 412 px | FAIT |
| Vues orbite, poursuite, dessus, globe, cockpit, sol, piéton | oui | oui | — | conservées, regroupées dans « Vues » | 26 commandes sans erreur | PRÉSERVÉ |
| Vues avant, arrière, gauche, droite, dessous | oui (simulateur) | non | oui | caméra dans le référentiel de l'avion (gauche = gauche du pilote) | captures gauche, avant, dessous | FAIT |
| Vue cabine, vue des hublots | oui | non | non (pas de cabine dans l'étude) | à intégrer avec le modèle Learjet 60 commun | — | À FAIRE |
| Vue carte | oui | oui (fond de carte) | oui | raccourci « Carte » | capture | FAIT |
| Modèle 3D détaillé du Learjet 60 | oui (moteur) | non (symbole) | non directement (moteur couplé) | extraire un modèle partagé | — | À FAIRE |
| Cockpit 3D, cabine, personnages articulés | oui | non (écrans 2D reconstitués) | non directement | idem | — | À FAIRE |
| Écrans PFD / ND / données reconstitués | partiel (autres instruments) | oui | — | conservés, catégorie CALCULÉ affichée | capture | PRÉSERVÉ |
| Simulateur pédagogique IFR/VFR | non (n'existe pas encore) | non | — | prévu ; lien vers le parcours Learjet 60 (vol normal) | lien vérifié | À FAIRE |
| Exercices génériques séparés de l'événement | oui (parcours) | non | oui | rubrique « Simulation pédagogique » | — | FAIT |
| Météo : saisie, sources, cellules | oui (moteur météo unique) | oui (propre) | non (deux moteurs) | ne pas créer de second moteur ; mutualiser plus tard | — | PARTIEL |
| Relief, aéroports, pistes réelles | oui | oui (pistes FAA/AirNav) | — | conservés | — | PRÉSERVÉ |
| Audio (voix, moteurs, priorités, casque) | oui | partiel (sons de synthèse) | non directement | à mutualiser | — | À FAIRE |
| Traçabilité FACTUEL / CALCULÉ / SIMULÉ / HYPOTHÈSE / INCONNU | statuts [OFFICIEL]… | statuts propres (OBSERVÉ, ESTIMÉ, RAPPORTÉ…) | oui | pastilles communes dans les fiches ; statuts de l'étude conservés | captures | PARTIEL |
| Fiche d'accidentologie (format réutilisable) | non | non | — | `data/accidentologie/ERA27MA026_N722BD.json` | contrôle des sources NTSB | FAIT |
| Liens HISTORY (événement → enquête → recommandations → mesures) | non | non | — | champs `liens_history`, recommandation ≠ mesure | — | PRÉPARÉ |
| Outils scientifiques (f(x), profil, STRSS, débris, impact, photos, piéton) | — | oui | — | conservés, catégorisés | 26 commandes sans erreur | PRÉSERVÉ |
| Étude hors ligne (version autonome) | oui | oui | oui | version PRO intégrée à la version autonome | — | FAIT |

Incohérences relevées : deux moteurs météo (étude / simulateur) ; statuts de l'étude (OBSERVÉ, ESTIMÉ, RAPPORTÉ) différents des catégories de la directive ; l'étude dessine un avion symbolique alors que le simulateur a un modèle Learjet 60.
