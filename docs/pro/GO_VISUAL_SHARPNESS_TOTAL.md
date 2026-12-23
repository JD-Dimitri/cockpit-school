# GO_VISUAL_SHARPNESS_TOTAL

Directive de l'auteur du 23/12/2026 à 09:39 (Europe/Paris), reproduite telle quelle.

COCKPIT SCHOOL SIMULATOR — EXIGENCE TRANSVERSALE DE NETTETÉ ET DE QUALITÉ VISUELLE

Procéder à un audit exhaustif de l'intégralité des rendus graphiques du projet.
Corriger toutes les insuffisances de netteté, de résolution, de définition, de texturage et de précision géométrique.
Cette exigence concerne obligatoirement 100 % :

* Des parcours et scénarios.
* Des modèles d'aéronefs.
* Des étapes de chaque parcours.
* Des images et illustrations.
* Des environnements terrestres et aériens.
* Des bâtiments, intérieurs et extérieurs.
* Des pistes, taxiways et marquages au sol.
* Des cockpits et cabines.
* Des personnages et objets.
* Des animations et vues 3D.
* Des simulateurs IFR/VFR.
* Des affichages sur PC, tablette et mobile.

Identifier les causes réelles du manque de netteté : résolution interne du moteur de rendu, textures, compression, filtrage, anticrénelage, géométrie, niveaux de détail, post-traitement et paramètres de caméra.
Ne pas masquer une insuffisance graphique par un simple filtre de netteté artificielle.
Garantir que la qualité graphique reste cohérente lors des déplacements, rotations, zooms, changements de caméra et transitions entre les étapes.
Conserver uniquement les flous justifiés par les conditions météorologiques, atmosphériques, optiques ou les transitions explicitement demandées.
Mettre en place un système centralisé de gestion de la qualité graphique, commun à tous les modules.
Prévoir des profils graphiques adaptés aux capacités matérielles, sans sacrifier la lisibilité des éléments pédagogiques et des instruments.
Créer une matrice de contrôle qualité recensant chaque parcours, chaque aéronef, chaque scène et chaque type de vue.
Produire des captures comparatives AVANT/APRÈS pour les corrections significatives.
Mettre en place des tests de non-régression visuelle.
Respecter l'existant, les directives précédentes, AGENTS.md et J3DS AI SYNC.
Aucune correction ne doit être considérée comme globale si elle ne concerne qu'un aéronef ou un parcours isolé.
Ne déclarer une couverture de 100 % qu'après vérification effective de l'ensemble du périmètre.
Actualiser les documents de suivi et terminer par F → TF → RF → BIL → JP → JPGLOB.

## État

- [ ] Audit des causes (résolution interne, textures, filtrage, anticrénelage, géométrie, LOD, post-traitement, caméra)
- [ ] Système centralisé de qualité graphique + profils matériels
- [ ] Matrice de contrôle qualité (parcours × aéronef × scène × vue)
- [ ] Corrections + captures AVANT/APRÈS
- [ ] Tests de non-régression visuelle
