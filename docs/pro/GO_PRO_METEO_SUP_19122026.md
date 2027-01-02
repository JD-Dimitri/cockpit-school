GO_PRO_METEO_SUP — SYNCHRONISATION MÉTÉOROLOGIQUE,
VISUALISATION ATMOSPHÉRIQUE 3D, NOUVEAUX PARCOURS
RAFALE ET PRÉPARATION PERSONNELLE AU PILOTAGE

COCKPIT SCHOOL SIMULATOR PRO
19/12/2026

==================================================
1. OBJECTIF GÉNÉRAL
==================================================

Compléter les directives précédentes GO_PRO_METEO.

La météorologie doit devenir une composante centrale
de l'apprentissage du pilotage.

Il faut garantir la cohérence entre :

- La carte de navigation 2D.
- Les phénomènes météorologiques.
- Les instruments du cockpit.
- Les équipements de détection météorologique.
- Le comportement physique des aéronefs.
- L'environnement extérieur 3D.
- Les cours.
- Les calculs aéronautiques.
- Les exercices et les évaluations.

Ne pas créer de moteurs indépendants et contradictoires.

Respecter le patrimoine fonctionnel existant.

==================================================
2. AUDIT PRÉALABLE
==================================================

Vérifier tous les mécanismes existants concernant :

- Cartographie.
- Position des aéronefs.
- Altitude et niveaux de vol.
- Conditions météorologiques.
- Radar météorologique.
- Instruments de navigation.
- Conditions atmosphériques.
- Rendu 3D.
- Imprévus.
- Scénarios de vol.
- Cours et calculateurs.
- Horloge simulée.

Identifier les données réellement partagées et celles
qui sont encore calculées indépendamment.

Ne pas dupliquer une fonctionnalité existante.

==================================================
3. SYNCHRONISATION CARTE 2D ET COCKPIT
==================================================

Mettre en place une source de vérité météorologique
centralisée.

Chaque phénomène météorologique doit être défini
par des paramètres cohérents :

- Position géographique.
- Étendue horizontale.
- Altitude de base.
- Altitude du sommet.
- Épaisseur.
- Intensité.
- Direction de déplacement.
- Vitesse de déplacement.
- Heure d'apparition.
- Évolution.
- Durée.
- Source de données.
- Niveau d'incertitude.

La carte 2D doit représenter cet état météorologique.

Les instruments embarqués doivent exploiter le même
état, mais uniquement selon leurs capacités de mesure
et de détection réellement simulées.

Ne pas confondre :

- Une prévision météorologique.
- Une observation.
- Une information transmise au pilote.
- Une mesure effectuée à bord.
- Une représentation pédagogique.
- L'état météorologique interne du simulateur.

IMPORTANT :

Un radar météorologique conventionnel ne doit pas
afficher artificiellement tous les phénomènes.

Une turbulence en air clair peut être représentée
sur une carte pédagogique sans être affichée comme
un écho de précipitations au radar météorologique.

Respecter les équipements propres à chaque appareil.

==================================================
4. SURVOL INTERACTIF DE TOUTES LES CARTES
==================================================

Lorsque l'utilisateur survole une zone de la carte,
afficher une information météorologique contextualisée.

Survol par la souris sur PC.

Appui ou sélection tactile sur mobile.

Cette fonctionnalité doit concerner :

- Toute la surface de la carte.
- Les zones traversées par la route.
- Les régions voisines.
- Les aérodromes.
- Les zones de turbulence.
- Les zones de précipitations.
- Les zones de givrage.
- Les nuages.
- Les orages.
- Les fronts.
- Les zones de brouillard.
- Les reliefs.
- Les phénomènes atmosphériques présents.

Informations à afficher lorsque disponibles :

- Latitude et longitude.
- Altitude du terrain.
- Altitude étudiée.
- Niveau de vol étudié.
- Température.
- Pression.
- Humidité.
- Visibilité.
- Vent et direction.
- Nature des nuages.
- Altitude de base et sommet des nuages.
- Précipitations.
- Turbulence.
- Risque de givrage.
- Date et heure de validité.
- Source des informations.

Ne pas inventer une donnée indisponible.

==================================================
5. MODÉLISATION MÉTÉOROLOGIQUE 3D VERTICALE
==================================================

Ajouter un bouton :

« EXPLORER EN 3D »

Accessible depuis n'importe quelle zone de la carte.

Cette fonctionnalité ouvre une fenêtre contenant
une représentation tridimensionnelle de l'atmosphère
depuis le sol jusqu'au niveau de vol sélectionné,
avec possibilité d'explorer les couches supérieures.

Le modèle doit représenter :

- Le terrain.
- Les montagnes et reliefs.
- Le niveau de la mer.
- La position des aérodromes.
- Les différentes couches de nuages.
- Les précipitations.
- Les zones de convection.
- Les zones de turbulence.
- Les vents aux différentes altitudes.
- Les zones de givrage.
- Les systèmes orageux.
- La position de l'aéronef.
- La route prévue.

Prévoir plusieurs modes :

A. Vue 3D générale.
B. Coupe verticale de l'atmosphère.
C. Coupe verticale suivant la route.
D. Vue par niveau de vol.
E. Vue pédagogique des phénomènes invisibles.
F. Vue subjective depuis le niveau sélectionné.

Ajouter des contrôles :

- Rotation.
- Zoom.
- Déplacement.
- Sélection d'altitude ou de niveau de vol.
- Sélection de l'heure simulée.
- Affichage ou masquage des couches.
- Retour à la position actuelle de l'avion.

La consultation de cette représentation ne doit pas
modifier la position réelle de l'aéronef.

==================================================
6. MODÈLE VERTICAL DE L'ATMOSPHÈRE
==================================================

Représenter une atmosphère possédant plusieurs
couches et des conditions variables selon l'altitude.

Ne pas supposer que la météo au sol est identique
à celle observée en croisière.

Par exemple :

- Brouillard localisé près du sol.
- Couche de stratus à basse altitude.
- Autres couches nuageuses en altitude.
- Zones de précipitations localisées.
- Courant-jet à certaines altitudes.
- Turbulences pouvant être invisibles.

Les altitudes des phénomènes doivent dépendre
des données et du scénario.

Ne pas imposer des altitudes universelles à chaque
type de nuage ou phénomène.

Prévoir une échelle verticale lisible.

Distinguer correctement :

- Hauteur par rapport au terrain.
- Altitude par rapport au niveau moyen de la mer.
- Niveau de vol fondé sur la référence de pression
  standard.

Ne pas confondre ces trois grandeurs.

==================================================
7. COHÉRENCE GRAPHIQUE ET PHYSIQUE
==================================================

Si une zone météorologique évolue :

- La carte s'actualise.
- La représentation 3D s'actualise.
- Les informations pédagogiques s'actualisent.
- Les instruments compatibles s'actualisent.
- Les effets physiques sont recalculés.
- Les événements et avertissements pertinents
  s'actualisent.

Respecter les différences de fréquence de mise
à jour, de résolution et de précision des sources.

La carte ne doit pas indiquer un phénomène absent
du moteur, sauf prévision ou information clairement
identifiée comme telle.

Le moteur ne doit pas générer arbitrairement un
phénomène local sans le rattacher à son état météo.

==================================================
8. NOUVEAU COURS : LECTURE DES CARTES MÉTÉO
==================================================

Ajouter dans COURS MÉTÉOROLOGIQUES un chapitre :

« De la carte météorologique au cockpit »

Ce cours expliquera :

- La lecture d'une carte 2D.
- La représentation verticale de l'atmosphère.
- Les bases et sommets des nuages.
- Les niveaux de vol.
- Les différences entre météo au sol et en altitude.
- L'origine des informations météorologiques.
- La prévision et l'observation.
- Les limites du radar météorologique.
- Le METAR.
- Le TAF.
- Le SIGMET.
- Le TEMSI.
- Le WINTEM.
- Les cartes des vents et températures.
- L'interprétation des phénomènes.

Chaque notion doit être cliquable.

Ajouter :

- Schémas explicatifs.
- Animations pédagogiques.
- Annexes.
- Glossaire.
- Prise de notes.
- Exercices.
- Corrections détaillées.
- Bouton « Observer dans le simulateur ».

==================================================
9. NOUVEAU PARCOURS RAFALE N°1
==================================================

Nom :

« RAFALE — FRANCE / ITALIE / FRANCE »

Créer un parcours de navigation internationale
aller-retour.

Le parcours est purement pédagogique et fictif,
sans objectif militaire ni mission opérationnelle.

Utiliser des aérodromes et conditions de navigation
compatibles avec le scénario, sans prétendre reproduire
une autorisation réelle de vol.

L'auteur n'a pas encore fixé les aérodromes précis.
Les rendre configurables ou proposer des options.

Étapes :

1. Briefing.
2. Préparation météorologique.
3. Étude de la route.
4. Calcul des distances.
5. Calcul du temps de vol.
6. Préparation de l'aéronef.
7. Roulage.
8. Décollage.
9. Montée.
10. Navigation vers l'Italie.
11. Observation des reliefs et de la météo.
12. Descente.
13. Approche et atterrissage.
14. Préparation du vol retour.
15. Décollage retour.
16. Navigation vers la France.
17. Descente et atterrissage.
18. Débriefing.

Intégrer les événements météorologiques,
les communications pédagogiques et les changements
de conditions en cours de vol.

==================================================
10. NOUVEAU PARCOURS RAFALE N°2
==================================================

Nom :

« RAFALE — MONTÉE RAPIDE À HAUTE ALTITUDE,
DESCENTE ET ATTERRISSAGE »

Objectifs pédagogiques :

- Observer l'évolution de la pression.
- Observer l'évolution de la température.
- Comprendre la variation de densité de l'air.
- Comprendre les différences de vitesse indiquée
  et de vitesse vraie.
- Observer le niveau de vol.
- Comprendre les effets de l'altitude.
- Comprendre la consommation simulée.
- Lire les instruments.
- Observer la transition entre les couches nuageuses.

Étapes :

1. Briefing et préparation.
2. Décollage.
3. Montée rapide contrôlée dans l'enveloppe simulée.
4. Observation des instruments.
5. Traversée de différentes couches atmosphériques.
6. Stabilisation à l'altitude cible.
7. Observation des conditions météorologiques.
8. Descente contrôlée.
9. Retour vers l'aérodrome.
10. Approche.
11. Atterrissage.
12. Débriefing pédagogique.

Ne pas inventer des performances réelles certifiées.

Ne pas reproduire de procédure militaire sensible
ou de profil opérationnel.

Utiliser une enveloppe de simulation documentée,
avec limites clairement identifiées.

==================================================
11. PRÉPARATION PERSONNELLE DU FONDATEUR
==================================================

Créer dans COCKPIT SCHOOL SIMULATOR PRO :

« MON PARCOURS DE PRÉPARATION AU PILOTAGE »

L'objectif personnel du fondateur est de se préparer
progressivement à un futur vol découverte, puis
éventuellement à une initiation au pilotage réel
dans un aéroclub.

L'Aéroclub du Vexin constitue pour lui une référence
personnelle et historique.

Ne pas présenter ce parcours comme la formation
officielle de cet aéroclub sans accord.

Le parcours doit commencer par les notions les plus
simples et augmenter progressivement la difficulté.

==================================================
12. PROGRAMME PRÉPARATOIRE INDIVIDUEL
==================================================

NIVEAU 01 — COMPRENDRE L'AVION

- Parties d'un aéronef.
- Commandes.
- Quatre forces du vol.
- Axes de rotation.
- Instruments fondamentaux.
- Vocabulaire.

NIVEAU 02 — BASES MATHÉMATIQUES

- Calcul mental.
- Unités.
- Conversions.
- Proportions.
- Règle de trois.
- Angles.
- Trigonométrie.
- Vecteurs.
- Graphiques et tableaux.

NIVEAU 03 — MÉTÉOROLOGIE

- Atmosphère.
- Pression.
- Température.
- Densité.
- Humidité.
- Vent.
- Nuages.
- Visibilité.
- Turbulences.
- Givrage.
- Documents météorologiques.

NIVEAU 04 — CALCULS AÉRONAUTIQUES

- Distance.
- Vitesse.
- Temps.
- Consommation.
- Autonomie.
- Masse et centrage.
- Vitesse air et vitesse sol.
- Dérive.
- Vent de face.
- Vent arrière.
- Composante de vent de travers.

NIVEAU 05 — PRÉPARATION DU VOL

- Documentation.
- Lecture des instruments.
- Préparation météorologique.
- Étude de route.
- Utilisation des checklists.
- Principes de sécurité.
- Connaissance des limites du pilote débutant.

NIVEAU 06 — PRATIQUE SUR SIMULATEUR

- Prise en main.
- Roulage.
- Décollage.
- Montée.
- Vol stabilisé.
- Virages.
- Navigation.
- Descente.
- Approche.
- Atterrissage.

Les procédures réelles doivent être enseignées
et validées par un instructeur qualifié.

Le simulateur ne remplace pas cet apprentissage.

NIVEAU 07 — COMMUNICATIONS

- Alphabet aéronautique.
- Vocabulaire.
- Compréhension des échanges.
- Anglais aéronautique.
- Exercices de communication simulés.

NIVEAU 08 — RÉVISION ET ÉVALUATION

- Exercices autonomes.
- QCM.
- Calculs sans assistance.
- Calculs avec correction.
- Études de situations.
- Exercices dans le simulateur.
- Débriefing.
- Reprise des notions non comprises.

==================================================
13. MÉTHODE PÉDAGOGIQUE OBLIGATOIRE
==================================================

Pour chaque notion :

1. Explication simple.
2. Définition des termes.
3. Schéma explicatif.
4. Exemple concret.
5. Formule si nécessaire.
6. Décomposition du calcul.
7. Exercice guidé.
8. Exercice autonome.
9. Correction détaillée.
10. Application dans le simulateur.
11. Évaluation de la compréhension.
12. Révision ultérieure.

L'objectif n'est pas de mémoriser mécaniquement
des formules.

L'apprenant doit comprendre pourquoi elles existent,
dans quelles conditions elles s'appliquent
et comment interpréter leurs résultats.

==================================================
14. PRISE DE NOTES ET MAÎTRISE PERSONNELLE
==================================================

Conserver le système de notes précédemment demandé.

Ajouter pour chaque notion un statut :

- Non étudiée.
- Étudiée.
- À revoir.
- En cours de compréhension.
- Comprise.
- Application démontrée dans un exercice.

Ne pas déclarer une compétence maîtrisée
uniquement après la lecture d'un cours.

Prévoir des exercices sans correction préalable.

Enregistrer :

- Nombre de tentatives.
- Réponses.
- Erreurs.
- Progression.
- Notions à réviser.
- Dernière date d'étude.
- Notes personnelles.
- Résultats des exercices.

Synchroniser les données avec le compte utilisateur
dans la version PRO React/Symfony.

==================================================
15. TABLEAU DE BORD PERSONNEL
==================================================

Créer un espace permettant de répondre à la question :

« SUIS-JE SUFFISAMMENT PRÉPARÉ POUR ABORDER
UNE INITIATION AU PILOTAGE ? »

Afficher :

- Progression théorique.
- Maîtrise des calculs.
- Compréhension météorologique.
- Connaissance des instruments.
- Réussite des exercices simulés.
- Notions restant à consolider.
- Questions à poser à un instructeur.
- Prochain cours recommandé.

Ce tableau doit évaluer uniquement la préparation
pédagogique dans le simulateur.

Il ne doit jamais délivrer une aptitude réelle
au pilotage, une autorisation de vol ou une licence.

==================================================
16. TESTS ET VALIDATION
==================================================

Vérifier :

[ ] Cohérence carte 2D et modèle 3D.
[ ] Cohérence avec les instruments embarqués.
[ ] Respect des limites des radars.
[ ] Survol interactif des zones météorologiques.
[ ] Exploration verticale depuis le sol.
[ ] Sélection d'altitude.
[ ] Évolution temporelle des phénomènes.
[ ] Représentation réaliste des couches.
[ ] Cohérence avec la position de l'aéronef.
[ ] Tous les aéronefs compatibles.
[ ] Parcours Rafale aller-retour Italie.
[ ] Parcours Rafale haute altitude.
[ ] Cours météo et mathématiques.
[ ] Exercices et corrections.
[ ] Glossaire.
[ ] Annexes.
[ ] PDF cliquables.
[ ] Notes persistantes.
[ ] Progression liée au compte.
[ ] Tableau de bord personnel.
[ ] Absence de régression.

Fournir des captures d'écran et les résultats des tests.

==================================================
17. ORGANISATION DU DÉVELOPPEMENT PRO
==================================================

Ne pas abandonner les directives GO_PRO précédentes.

Intégrer ces exigences dans le chantier météorologique
et pédagogique déjà engagé.

Travailler sur la branche PRO autorisée par l'auteur.

Respecter AGENTS.md et J3DS AI SYNC.

Vérifier l'état Git.
Actualiser les documents de suivi.
Contrôler les différences.
Exécuter les tests.
Commits et push incrémentaux autorisés.

Ne rien fusionner dans main.
Ne rien déployer en production.

F → TF → RF → BIL → JP → JPGLOB

ATTENDRE LA REVUE DE L'AUTEUR AVANT TOUT NOUVEAU
CHANTIER D'EXTENSION.

OBJECTIF FINAL :

APPRENDRE.
COMPRENDRE.
CALCULER.
VISUALISER.
OBSERVER.
PRATIQUER.
PROGRESSER.