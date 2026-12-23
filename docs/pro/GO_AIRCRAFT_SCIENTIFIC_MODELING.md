# GO_AIRCRAFT_SCIENTIFIC_MODELING

Directive de l'auteur du 23/12/2026 à 10:44 (Europe/Paris), reproduite telle quelle. Mentionne GO_REFERENCE_FIRST, directive non reçue dans le dépôt à cette date.

---

## DIRECTIVE J3DS — MODÉLISATION SCIENTIFIQUE INTÉGRALE DES AÉRONEFS

PROJET : COCKPIT SCHOOL SIMULATOR

PRIORITÉ : CRITIQUE — PRODUCTION QUALITY

PÉRIMÈTRE : 100 % DES AÉRONEFS, ÉQUIPEMENTS, ENVIRONNEMENTS ET PARCOURS.

## 01 — CONSTAT ET CHANGEMENT DE MÉTHODOLOGIE

Les dernières captures d'écran ne respectent toujours pas les exigences de réalisme formulées.

Les corrections successives consistant à ajouter des instruments, des textures ou des affichages sur des géométries primitives sont insuffisantes.

Il est désormais demandé d'adopter une méthodologie scientifique, documentaire, géométrique, aéronautique, physique et mécanique pour chaque modèle d'aéronef.

Ne plus concevoir un cockpit générique pour ensuite tenter de l'adapter à plusieurs appareils.

Partir systématiquement de l'aéronef réel.

## 02 — DIRECTIVES CUMULATIVES

Appliquer conjointement les directives existantes :

- GO_REALISTIC_SHAPES.
- GO_REFERENCE_FIRST.
- GO_VISUAL_SHARPNESS_TOTAL.
- GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL.
- GO_PRA_TOTAL.
- Toutes les directives historiques relatives aux lois physiques.
- Respect des lois aéronautiques.
- Respect des lois mécaniques.
- Cohérence globale des parcours.
- Préservation de l'existant fonctionnel.
- Internationalisation intégrale.
- Directives permanentes J3DS.

Enregistrer GO_AIRCRAFT_SCIENTIFIC_MODELING dans les instructions permanentes du dépôt et dans AGENTS.md ou les documents auxquels celui-ci renvoie.

Cette directive s'appliquera automatiquement à tout nouvel aéronef.

## 03 — PHOTOTHÈQUE DE RÉFÉRENCE PRIORITAIRE

Exploiter en priorité :

COCKPIT_SCHOOL_PHOTOTHEQUE_REFERENCES_V1.zip

Inventorier intégralement son contenu.

Associer chaque photographie :

- Au constructeur.
- Au modèle exact.
- À sa variante.
- À sa configuration.
- À l'équipement représenté.
- À son emplacement dans l'aéronef.
- À sa source.
- À ses conditions d'utilisation.

Compléter les références manquantes avec des photographies réelles et des documents techniques vérifiables.

Privilégier les références des constructeurs.

Ne pas considérer une image générée par IA comme une preuve documentaire de la géométrie réelle.

Vérifier les licences avant toute incorporation d'images, de textures ou de modèles dans le produit distribué.

## 04 — INVENTAIRE EXHAUSTIF DES AÉRONEFS

Analyser le dépôt et recenser 100 % des modèles présents.

Notamment, selon les modèles et variantes réellement implémentés :

- Airbus A320.
- Airbus A330.
- Airbus A350.
- Boeing 777.
- Cessna 172P Skyhawk.
- Learjet 60.
- Airbus H125.
- Robinson R44 Raven II.
- Sikorsky S-76B.
- Dassault Rafale.
- Tous les autres modèles existants.

Aucun modèle ne doit être oublié.

Ne pas limiter les améliorations à un appareil de démonstration.

## 05 — MÉTHODOLOGIE OBLIGATOIRE PAR AÉRONEF

Pour chaque appareil, appliquer systématiquement les étapes suivantes.

### A — Identification scientifique

Identifier :

- Constructeur et modèle exact.
- Variante.
- Configuration avionique.
- Dimensions.
- Architecture générale.
- Architecture mécanique.
- Architecture aérodynamique.
- Architecture électrique.
- Motorisation.
- Systèmes embarqués.
- Particularités propres au modèle.

Documenter les sources, les incertitudes et les hypothèses.

### B — Collecte photographique réelle

Collecter les vues suivantes lorsqu'elles sont pertinentes :

- Avant.
- Arrière.
- Gauche.
- Droite.
- Dessus.
- Dessous.
- Trois-quarts avant et arrière.
- Cockpit complet.
- Position du pilote.
- Position du copilote.
- Tableau de bord.
- Panneaux supérieurs et latéraux.
- Console centrale.
- Commandes.
- Sièges.
- Cabine.
- Portes.
- Vitrages.
- Train d'atterrissage.
- Motorisation.
- Fuselage.
- Ailes.
- Empennages.
- Rotors.
- Équipements extérieurs.

Collecter également des vues rapprochées pour chaque équipement devant être modélisé ou manipulé.

Ne pas remplacer une référence manquante par celle d'un autre modèle sans justification documentée.

### C — Décomposition technique

Décomposer chaque aéronef selon une nomenclature hiérarchique :

Aéronef → Systèmes → Sous-systèmes → Équipements → Composants.

Attribuer à chaque équipement un identifiant unique et stable.

Documenter :

- Sa géométrie.
- Sa position.
- Ses dimensions.
- Sa fonction.
- Ses matériaux.
- Ses contraintes.
- Ses états possibles.
- Ses dépendances.
- Ses interactions.
- Ses références photographiques et techniques.

### D — Reconstruction géométrique 3D

Reconstruire les équipements à partir des références réelles.

Respecter :

- Les proportions.
- Les courbures.
- Les volumes.
- Les formes complexes.
- Les épaisseurs.
- Les inclinaisons.
- Les assemblages.
- Les articulations.
- Les surfaces et finitions.

INTERDICTION de conserver des blocs rectangulaires simplistes lorsque l'équipement réel possède une géométrie différente.

Les primitives géométriques peuvent servir de base de travail ou de volumes de collision invisibles, mais ne doivent pas déterminer l'apparence finale au détriment du réalisme.

Une texture photographique appliquée sur un bloc ne constitue pas une modélisation 3D suffisante.

## 06 — EXEMPLE DE RÉFÉRENCE : ROBINSON R44 RAVEN II

Commencer par utiliser le Robinson R44 Raven II comme modèle pilote de cette nouvelle méthodologie.

Consulter les références officielles du constructeur :

https://www.robinsonheli.com/publications

https://www.robinsonheli.com/helicopters/r44-raven-ii-clipper-ii

Reconstruire intégralement les éléments applicables à la configuration documentée :

- Cockpit.
- Tableau de bord.
- Instrumentation.
- Commandes de vol.
- Sièges.
- Ceintures.
- Habitacle.
- Portes.
- Poignées.
- Charnières.
- Pare-brise.
- Vitrages latéraux.
- Fuselage.
- Patins.
- Rotor principal.
- Rotor anticouple.
- Pales.
- Moyeu.
- Transmission.
- Poutre de queue.
- Empennages.
- Compartiments moteur.
- Équipements électriques.
- Équipements de communication.
- Équipements de navigation.
- Équipements de sécurité.
- Autres composants identifiés dans l'inventaire.

Ne pas réutiliser un cockpit générique d'avion ou d'hélicoptère.

Ne pas extrapoler une configuration avionique d'une autre variante.

Le R44 Raven II devra servir à valider la méthodologie, avant son application systématique à l'intégralité de la flotte.

## 07 — RESPECT ABSOLU DES LOIS PHYSIQUES, AÉRONAUTIQUES ET MÉCANIQUES

L'ensemble des équipements doit être intégré dans un modèle scientifique cohérent.

Prendre en compte, selon les systèmes représentés :

- Lois de Newton.
- Gravitation.
- Masse et inertie.
- Centre de gravité.
- Forces et moments.
- Conservation de l'énergie.
- Aérodynamique.
- Portance.
- Traînée.
- Dynamique de rotation.
- Mécanique des fluides.
- Mécanique des solides.
- Frottements.
- Réactions au sol.
- Contraintes mécaniques.
- Vibrations.
- Thermodynamique.
- Électricité.
- Mécanique des transmissions.
- Systèmes hydrauliques lorsqu'ils existent.
- Systèmes pneumatiques lorsqu'ils existent.

Employer des unités cohérentes, des repères spatiaux explicites et des paramètres documentés.

Vérifier les équations, les ordres de grandeur, les limites du modèle et la stabilité numérique.

Éviter toute valeur arbitraire non documentée.

Les simplifications nécessaires à une simulation interactive doivent être identifiées et justifiées.

## 08 — COUPLAGE PHYSIQUE ENTRE LES ÉQUIPEMENTS

Chaque équipement installé dans la vue 3D doit avoir un comportement correspondant à sa fonction réelle, dans les limites documentées de la simulation.

Exemples :

- Une porte pivote autour de ses charnières et respecte ses butées.
- Une poignée agit sur son mécanisme de verrouillage.
- Une commande mobile possède un débattement cohérent.
- Un instrument réagit aux grandeurs physiques simulées.
- Un interrupteur modifie l'état du circuit correspondant.
- Un voyant réagit à l'état réel du système simulé.
- Les mouvements des rotors sont synchronisés avec le moteur de simulation.
- Les patins ou roues réagissent au contact du sol.
- Les commandes de vol agissent sur la dynamique de l'aéronef.
- Les réglages de sièges respectent les contraintes mécaniques.

Les composants fixes doivent également respecter leur géométrie, leur position, leurs contraintes et leurs propriétés pertinentes.

Ne pas créer de mouvements artificiels pour les équipements normalement immobiles.

Un élément non fonctionnel ou non simulé doit être signalé comme tel dans le registre technique.

## 09 — MOTEUR DE SIMULATION CENTRAL

Établir une source de vérité unique pour les états physiques et techniques de chaque aéronef.

Synchroniser :

- Cockpit.
- Instrumentation.
- Avionique.
- Moteur.
- Commandes.
- Systèmes électriques.
- Vue extérieure.
- Cabine.
- Animations.
- Personnages.
- Météo.
- Environnement.
- Interfaces pédagogiques.
- Télémetrie.
- Sons.
- Checklists.

INTERDICTION de maintenir des états indépendants contradictoires pour plusieurs vues du même équipement.

Les instruments doivent afficher les données issues du modèle simulé, et non des valeurs décoratives sans relation avec le vol.

## 10 — VISITE PRÉVOL ET COLD AND DARK

Intégrer les équipements réellement représentés dans les parcours de visite prévol.

À chaque étape :

- Afficher la vue 3D correspondante.
- Positionner la caméra sur l'équipement concerné.
- Permettre le zoom et l'inspection.
- Présenter la photographie réelle de référence si sa licence le permet.
- Expliquer la fonction de l'équipement.
- Associer les contrôles au bon modèle.
- Synchroniser les résultats avec l'état de la simulation.

Distinguer la visite prévol extérieure, l'état Cold and Dark, la préparation au départ et les contrôles après décollage.

Ne pas confondre ces différentes phases.

Les contenus pédagogiques doivent être vérifiés au regard de la documentation applicable et ne pas être présentés comme une certification aéronautique.

## 11 — RÉALISME DES PERSONNAGES

Appliquer une démarche comparable aux personnages.

Respecter :

- Anatomie humaine.
- Biomécanique.
- Articulations.
- Limites articulaires.
- Cinématique inverse.
- Préhension des objets.
- Position assise.
- Marche.
- Rotation naturelle de la tête.
- Contact des pieds avec le sol.
- Interaction main-équipement.

Corriger définitivement le problème récurrent de la main droite repliée vers le haut et les autres déformations anatomiques.

Supprimer les traversées de sièges, de murs et d'équipements.

Attribuer aux personnages une personnalité, des attitudes et des animations distinctes.

## 12 — ENVIRONNEMENTS RÉALISTES

Appliquer les mêmes exigences géométriques et visuelles aux :

- Aéroports.
- Terminaux.
- Hangars.
- Tours de contrôle.
- Pistes.
- Taxiways.
- Marquages au sol.
- Bâtiments.
- Véhicules.
- Passerelles.
- Paysages.
- Reliefs.
- Environnements intérieurs et extérieurs.

Assurer la netteté des textures et des marquages.

Éviter le flou artificiel permanent.

Respecter la cohérence des perspectives, des échelles, des éclairages, des ombres et des distances.

## 13 — QUALITÉ DE RENDU

Mettre en œuvre, lorsque pertinent :

- Modèles 3D détaillés.
- Matériaux PBR.
- Textures haute définition.
- Normal maps.
- Biseaux et courbures réalistes.
- Ombres de contact.
- Anticrénelage.
- Filtrage anisotrope.
- Niveaux de détail adaptés aux distances.
- Gestion optimisée des ressources GPU.

L'optimisation ne doit pas servir de justification systématique à une géométrie grossière.

Préserver la lisibilité et la netteté sur ordinateur, tablette et mobile.

## 14 — VALIDATION SCIENTIFIQUE ET FONCTIONNELLE

Pour chaque équipement, produire quatre niveaux de validation :

1. Conformité visuelle aux références.
2. Conformité géométrique et dimensionnelle.
3. Cohérence fonctionnelle.
4. Cohérence physique et mécanique.

Tester les mouvements, les états, les limites, les collisions, les dépendances et la synchronisation.

Mettre en place des tests unitaires, d'intégration et de non-régression.

Tester également la stabilité numérique du modèle physique et les situations limites pertinentes.

Aucun résultat non testé ne doit être annoncé comme validé.

## 15 — CAPTURES D'ÉCRAN AUTOMATIQUES PERMANENTES

À chaque modification visuelle significative, générer automatiquement de véritables captures de l'application exécutée.

Minimum : trois captures distinctes par thème.

Considérer chaque page, sous-page, modèle d'aéronef et catégorie de vue comme un thème distinct.

Pour chaque aéronef, capturer notamment :

- Cockpit.
- Instrumentation.
- Console centrale.
- Panneaux applicables.
- Cabine.
- Équipements.
- Portes.
- Vue extérieure.
- Visite prévol.
- Démonstration de sécurité lorsque applicable.
- Personnages.
- Conditions diurnes.
- Conditions nocturnes.

Produire les comparaisons :

AVANT / PHOTOGRAPHIE RÉELLE / APRÈS.

Utiliser des cadrages comparables.

Les captures nocturnes ne doivent pas servir à masquer les défauts de géométrie.

Compléter les captures par des séquences vidéo pour contrôler les animations et les réactions physiques.

Cette procédure doit être automatisée et exécutée sans nouvelle demande de l'utilisateur.

## 16 — REGISTRE DE CONFORMITÉ PAR AÉRONEF

Créer un registre technique permanent contenant :

- Modèle.
- Variante.
- Équipement.
- Source documentaire.
- Référence photographique.
- Géométrie.
- Matériaux.
- Animation.
- Fonction.
- Modèle physique.
- Dépendances.
- Tests.
- Captures.
- Défauts connus.
- Statut.

Attribuer les statuts :

- NON COMMENCÉ.
- DOCUMENTÉ.
- MODÉLISÉ.
- INTERACTIF.
- TESTÉ.
- VALIDATION VISUELLE EN ATTENTE.
- VALIDÉ.
- BLOQUÉ.
- NON APPLICABLE.

Ne pas confondre pourcentage de développement et pourcentage de validation.

## 17 — CRITÈRES BLOQUANTS

Interdire la clôture du chantier en présence de :

- Cockpits génériques.
- Géométries simplistes non conformes.
- Instruments décoratifs non connectés.
- Animations anatomiquement incohérentes.
- Équipements traversant les parois.
- Réactions physiques contradictoires.
- Photographies de référence ignorées.
- Textures anormalement floues.
- Modèles d'aéronefs oubliés.
- Régressions fonctionnelles.
- Tests manquants dissimulés.
- États de simulation contradictoires.

Ne jamais déclarer une conformité à 100 % lorsque des références, des implémentations ou des validations manquent.

## 18 — INTÉGRATION ET PRÉSERVATION DE L'EXISTANT

Avant toute intervention :

- Lire AGENTS.md.
- Lire les directives historiques.
- Lire les documents de suivi et de passation.
- Vérifier l'état Git et la branche.
- Identifier les fonctionnalités existantes à préserver.
- Établir le plan de migration des modèles.

Préserver les parcours, cours, checklists, interactions, données, langues, sons, fonctionnalités pédagogiques, interfaces et systèmes existants.

Procéder par améliorations incrémentales testées.

Exploiter des ressources 3D compatibles avec les licences du projet.

Documenter les limites techniques rencontrées et les moyens supplémentaires éventuellement nécessaires.

## 19 — PÉRENNISATION

Intégrer ce protocole au processus permanent de création et de modification des aéronefs.

Tout nouvel aéronef devra satisfaire les mêmes critères.

Le contrôle visuel et scientifique doit devenir une étape obligatoire avant validation d'une nouvelle version.

Appliquer J3DS AI SYNC et les autorisations Git existantes.

Aucune fusion dans main ni aucun déploiement en production sans autorisation explicite.

## 20 — ORDRE D'EXÉCUTION

1. Audit et inventaire intégral.
2. Exploitation de la photothèque.
3. Complément documentaire.
4. Reconstruction scientifique du R44 Raven II.
5. Validation des géométries.
6. Intégration des comportements physiques.
7. Validation des interactions et animations.
8. Tests et captures comparatives.
9. Correction des écarts.
10. Généralisation à 100 % des aéronefs.
11. Généralisation aux environnements et personnages.
12. Audit transversal.
13. Contrôles de non-régression.
14. Rapport global de conformité.

Terminer chaque cycle conformément aux directives J3DS :

F → TF → RF → BIL → JP → JPGLOB.

GO_AIRCRAFT_SCIENTIFIC_MODELING — TOTAL.

Ne pas se contenter d'expliquer ce qui doit être fait.

Implémenter, tester, corriger, documenter et poursuivre jusqu'à satisfaction des critères vérifiables, en signalant honnêtement tout blocage.