# DIRECTIVE J3DS — GO_REALISTIC_SHAPES

Directive de l'auteur du 23/12/2026 à 10:35 (Europe/Paris), reproduite telle quelle. Complète GO_PRA_TOTAL, GO_COCKPIT_3D_REALISM_TOTAL, GO_COCKPIT_3D_GEOMETRY_CORRECTION, GO_VISUAL_SHARPNESS_TOTAL et GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL.

---

## COCKPIT SCHOOL SIMULATOR
### REFONTE GÉOMÉTRIQUE, ANATOMIQUE, BIOMÉCANIQUE ET COMPORTEMENTALE GLOBALE

## 01 — CONSTAT ET OBJECTIF

Les dernières captures montrent une progression graphique par rapport aux premières versions, notamment concernant les personnages et certains équipements.

Cependant, de nombreux éléments restent constitués de blocs carrés, de rectangles, de surfaces planes et de formes géométriques simplifiées qui ne correspondent pas à leur géométrie réelle.

Ce niveau de modélisation demeure insuffisant au regard des exigences de production de COCKPIT SCHOOL SIMULATOR.

Lancer immédiatement GO_REALISTIC_SHAPES.

L'objectif est d'obtenir une amélioration globale, homogène et durable du réalisme de l'intégralité du projet.

Cette directive complète et renforce :

- GO_PRA_TOTAL.
- GO_COCKPIT_3D_REALISM_TOTAL.
- GO_COCKPIT_3D_GEOMETRY_CORRECTION.
- GO_VISUAL_SHARPNESS_TOTAL.
- GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL.
- Les directives historiques relatives aux personnages, environnements, animations et aéronefs.

## 02 — PÉRIMÈTRE OBLIGATOIRE : 100 %

Appliquer les corrections à 100 % :

- Des aéronefs.
- Des modèles d'avions.
- Des modèles d'hélicoptères.
- Des cockpits.
- Des cabines.
- Des vues intérieures.
- Des vues extérieures.
- Des environnements aéroportuaires.
- Des bâtiments.
- Des équipements.
- Des véhicules.
- Des personnages.
- Des animations.
- Des parcours pédagogiques.
- Des parcours automatiques.
- Des étapes de chaque parcours.
- Des scénarios normaux et exceptionnels.
- Des simulateurs IFR/VFR.

Aucun modèle d'aéronef ni parcours ne doit être oublié.

Les corrections ne doivent jamais être limitées aux seules captures transmises.

## 03 — RESPECT ABSOLU DE L'EXISTANT

Préserver :

- Les fonctionnalités déjà implémentées.
- Les parcours existants.
- Les éléments pédagogiques.
- Les interactions.
- Les systèmes de navigation.
- Les instruments fonctionnels.
- Les données.
- Les scénarios.
- Les animations déjà satisfaisantes.
- Les améliorations graphiques obtenues depuis la V1.

Ne pas recommencer arbitrairement le projet.

Ne pas remplacer une fonctionnalité opérationnelle par une simple représentation graphique.

Ne pas supprimer les améliorations précédentes.

Remplacer progressivement les géométries insuffisantes en maintenant la compatibilité avec les systèmes existants.

## 04 — AUDIT GÉOMÉTRIQUE INITIAL

Recenser tous les objets 3D présentant :

- Des formes carrées injustifiées.
- Des surfaces excessivement planes.
- Des angles trop prononcés.
- Des proportions incorrectes.
- Des volumes disproportionnés.
- Des ouvertures involontaires.
- Des raccords incorrects.
- Des intersections entre objets.
- Des objets flottants.
- Des géométries incomplètes.
- Des textures insuffisantes.
- Des formes génériques ne correspondant pas à l'objet réel.

Créer une matrice de suivi par aéronef, environnement, objet et scénario.

Identifier les composants réutilisés susceptibles de provoquer des défauts communs dans plusieurs modules.

## 05 — REALISTIC SHAPES : STANDARD GÉOMÉTRIQUE

Les cubes, rectangles, cylindres et sphères simplifiés ne doivent plus être utilisés comme représentation finale lorsqu'ils ne correspondent pas à la forme réelle de l'objet.

Le rendu final doit reproduire les caractéristiques morphologiques essentielles :

- Courbures.
- Galbes.
- Rayons d'arrondi.
- Épaisseurs.
- Inclinaisons.
- Proportions.
- Continuité des surfaces.
- Raccords géométriques.
- Reliefs.
- Creux.
- Arêtes.
- Chanfreins.
- Détails mécaniques.
- Détails d'assemblage.

Les primitives peuvent être conservées pour les volumes de collision invisibles, les maquettes techniques et les objets réellement constitués de formes simples.

Ne pas ajouter arbitrairement des courbes aux équipements qui présentent naturellement des formes anguleuses.

La géométrie doit correspondre à la fonction et à la morphologie de l'objet représenté.

## 06 — MÉTHODES DE MODÉLISATION

Étudier et employer les techniques adaptées à l'architecture existante :

- Modèles GLB/glTF détaillés.
- Modélisation Blender.
- Maillages personnalisés.
- Géométrie procédurale.
- Extrusions.
- Surfaces courbes.
- Chanfreins.
- Bevels.
- Subdivision de surfaces.
- Normales de surface cohérentes.
- Retopologie lorsque nécessaire.
- UV mapping.
- Matériaux PBR.
- Cartes de normales.
- Cartes de rugosité.
- Niveaux de détail adaptatifs.

Choisir les méthodes en fonction des résultats visuels et des performances.

Ne pas appliquer une technique complexe lorsqu'une solution plus simple permet d'atteindre le même niveau de réalisme.

Utiliser exclusivement des ressources originales ou légalement réutilisables.

## 07 — GÉOMÉTRIE EXTÉRIEURE DES AÉRONEFS

Vérifier et améliorer :

- Fuselages.
- Nez.
- Verrières.
- Ailes.
- Winglets.
- Empennages.
- Dérives.
- Stabilisateurs.
- Gouvernes.
- Volets.
- Becs.
- Ailerons.
- Spoilers.
- Moteurs.
- Nacelles.
- Hélices.
- Trains d'atterrissage.
- Roues.
- Pneumatiques.
- Trappes.
- Portes.
- Hublots.
- Antennes.
- Feux.
- Capteurs et équipements visibles.

Pour les hélicoptères, vérifier également :

- Forme du fuselage.
- Cabine.
- Patins ou trains.
- Rotor principal.
- Pales.
- Moyeu.
- Poutre de queue.
- Rotor arrière.
- Empennages.
- Équipements extérieurs.

Respecter les caractéristiques propres à chaque modèle.

Pour les aéronefs militaires, limiter la fidélité aux références visuelles publiques et aux fonctionnalités pédagogiques non opérationnelles du projet.

## 08 — GÉOMÉTRIE INTÉRIEURE DES AÉRONEFS

Améliorer intégralement :

- Cockpits.
- Tableaux de bord.
- Consoles centrales.
- Panneaux supérieurs.
- Panneaux latéraux.
- Instruments.
- Pare-brises.
- Montants.
- Vitres.
- Hublots.
- Portes.
- Plafonds.
- Parois.
- Sols.
- Cloisons.
- Éclairages.
- Compartiments à bagages.
- Équipements de cabine.
- Espaces de circulation.
- Toilettes et galleys lorsque présents.

Corriger les espaces vides et ouvertures visibles qui ne correspondent pas à l'anatomie réelle de l'aéronef.

Garantir des raccords géométriques cohérents.

Vérifier la correspondance entre l'intérieur et l'extérieur d'un même modèle.

## 09 — SIÈGES ET MOBILIER AÉRONAUTIQUE

Les sièges ne doivent plus ressembler à des blocs rectangulaires.

Modéliser selon leur configuration réelle :

- Assise.
- Dossier.
- Appuie-tête.
- Rembourrage.
- Structure.
- Pieds.
- Accoudoirs.
- Ceintures.
- Boucles.
- Tablettes.
- Pochettes.
- Écrans.
- Mécanismes visibles.
- Revêtements.
- Coutures.
- Courbures propres au siège.

Vérifier les sièges des pilotes, copilotes, instructeurs, personnels navigants et passagers.

Respecter les différentes configurations de cabine.

Garantir la correspondance entre la position du personnage et la géométrie du siège.

## 10 — COMPARTIMENTS À BAGAGES ET ÉQUIPEMENTS

Remplacer les volumes rudimentaires des compartiments par des formes aéronautiques crédibles.

Vérifier :

- Coques galbées.
- Portes.
- Charnières.
- Poignées.
- Verrouillages visuellement représentés.
- Espaces intérieurs.
- Animations d'ouverture et fermeture.
- Cohérence des dimensions des bagages.
- Interactions avec les voyageurs.

Ne pas permettre aux bagages ou aux personnages de traverser les parois.

Respecter les contraintes de positionnement et d'encombrement.

## 11 — PERSONNAGES : ANATOMIE RÉALISTE

Auditer tous les personnages.

Vérifier :

- Morphologie.
- Proportions corporelles.
- Tête.
- Cou.
- Épaules.
- Torse.
- Bras.
- Coudes.
- Avant-bras.
- Poignets.
- Mains.
- Doigts.
- Bassin.
- Cuisses.
- Genoux.
- Jambes.
- Chevilles.
- Pieds.

Corriger les déformations, articulations anormales et positions impossibles.

Les personnages doivent disposer d'une anatomie cohérente, quelle que soit leur position ou leur activité.

Préserver la diversité des morphologies et apparences déjà obtenue.

## 12 — CORRECTION PRIORITAIRE : GESTE RÉCURRENT DE LA MAIN DROITE

Un défaut récurrent reste présent depuis plusieurs versions.

Plusieurs personnages présentent une flexion anormale de la main droite vers le haut, sans justification apparente par leur activité.

Cette anomalie a déjà été observée et signalée.

Rechercher sa cause exacte.

Auditer :

- Squelette.
- Rigging.
- Skinning.
- Poids de déformation.
- Axes des articulations.
- Rotations locales et globales.
- Pose de repos.
- Clips d'animation.
- Retargeting.
- Animations partagées.
- Animation layering.
- Animation blending.
- Cinématique inverse.
- Cibles IK.
- Contraintes articulaires.
- Boucles d'animation.
- Valeurs par défaut.

Ne pas se contenter de modifier visuellement la position de la main dans une seule scène.

Corriger la cause racine.

Vérifier si d'autres membres présentent des défauts similaires.

Étendre la correction à tous les personnages, aéronefs, animations et scénarios concernés.

Créer un test ou un contrôle de non-régression spécifique à cette anomalie.

## 13 — BIOMÉCANIQUE DES PERSONNAGES

Mettre en place ou améliorer un système garantissant des mouvements anatomiquement crédibles.

Respecter :

- Les amplitudes articulaires naturelles.
- La flexion des coudes.
- Les rotations des poignets.
- Les mouvements des doigts.
- La rotation des épaules.
- La mobilité du bassin.
- La flexion des genoux.
- L'équilibre du corps.
- Le contact entre les pieds et le sol.
- Le contact entre le corps et le siège.
- Les mouvements coordonnés de plusieurs membres.

Éviter :

- Les articulations inversées.
- Les hyperextensions injustifiées.
- Les torsions impossibles.
- Les mains traversant le corps.
- Les bras traversant les sièges.
- Les pieds flottants.
- Les déplacements sans mouvement naturel des jambes.
- Les poses artificiellement figées.
- Les mouvements désynchronisés.

Utiliser les contraintes articulaires, l'IK et les techniques d'animation appropriées après analyse du système existant.

## 14 — ANIMATIONS NATURELLES

Créer ou améliorer une bibliothèque d'animations variées :

- Marche.
- Arrêt.
- Rotation.
- Position assise.
- Installation sur un siège.
- Redressement.
- Position debout.
- Inclinaison du corps.
- Respiration.
- Clignement des yeux.
- Rotation de la tête.
- Consultation d'un objet.
- Lecture.
- Repos.
- Sommeil.
- Conversation.
- Observation du paysage.
- Utilisation d'un téléphone.
- Attache de la ceinture.
- Ouverture d'un compartiment.
- Manipulation d'un bagage.
- Déplacements du personnel navigant.
- Gestes pédagogiques et démonstrations de sécurité.

Ne pas faire exécuter systématiquement le même geste à plusieurs personnages.

Prévoir des transitions naturelles entre les animations et des variations de durée et d'intensité.

## 15 — PERSONNALITÉ INDIVIDUELLE DES PERSONNAGES

Chaque personnage doit disposer d'une identité comportementale simulée propre.

Ne plus considérer les personnages comme des objets graphiques identiques exécutant des animations synchronisées.

Associer à chaque personnage un profil persistant et configurable, comprenant notamment :

- Identité unique.
- Nom.
- Rôle.
- Siège attribué.
- Morphologie.
- Apparence.
- Posture habituelle.
- Préférences comportementales.
- Rythme des mouvements.
- Niveau d'activité.
- Habitudes gestuelles.
- État émotionnel simulé.
- Activité actuelle.
- Contexte.
- Mémoire des événements récents.
- Réactions adaptées aux situations.

Les profils comportementaux ne doivent pas être déduits de manière stéréotypée de l'origine, du sexe, de l'apparence ou de la morphologie.

Il s'agit de personnalités simulées, et non de véritables consciences.

## 16 — VARIATION DES COMPORTEMENTS

Exemples dans un même environnement de cabine :

- Un passager regarde par le hublot.
- Un autre lit.
- Un autre repose ses mains sur ses cuisses.
- Un autre discute.
- Un autre dort.
- Un autre consulte un écran.
- Un autre ajuste sa position.
- Un autre observe l'équipage.
- Un autre reste calme et immobile.

Les mouvements doivent être asynchrones et différents d'un personnage à l'autre.

Éviter les variations purement aléatoires sans rapport avec le contexte.

Les comportements doivent rester cohérents avec la phase du parcours, la situation et les contraintes de la cabine.

Prévoir des possibilités de reproduction déterministe des scénarios pour permettre les tests.

## 17 — COHÉRENCE DES RÉACTIONS

Adapter les comportements aux événements simulés :

- Embarquement.
- Installation.
- Attente.
- Roulage.
- Décollage.
- Croisière.
- Service à bord.
- Turbulences.
- Annonces.
- Incidents.
- Atterrissage.
- Débarquement.

Les réactions doivent tenir compte du rôle du personnage, de son activité courante, du scénario et des événements réellement simulés.

Éviter qu'un personnage continue à dormir, discuter ou répéter une animation inadaptée alors que le contexte du scénario exige une autre réaction.

Ne pas synchroniser artificiellement tous les personnages sur une réaction identique.

Dans les situations de sécurité, respecter les contraintes pédagogiques communes tout en conservant des variations naturelles de posture et de délai.

## 18 — INTERACTIONS PHYSIQUES

Vérifier :

- Contact mains-objets.
- Contact mains-commandes.
- Contact corps-siège.
- Contact pieds-sol.
- Positionnement dans les allées.
- Manipulation des bagages.
- Interactions avec les portes.
- Interactions avec les compartiments.
- Déplacements dans la cabine.
- Placement des personnages.

Mettre en place des mécanismes de collision et de positionnement adaptés.

Éviter toutes traversées visibles de géométrie.

Garantir la cohérence entre la liste des passagers, les sièges assignés et les personnages effectivement représentés.

## 19 — ÉQUIPAGES ET PERSONNEL

Appliquer les mêmes exigences :

- Aux pilotes.
- Aux copilotes.
- Aux instructeurs.
- Aux hôtesses.
- Aux stewards.
- Aux personnels au sol.
- Aux agents aéroportuaires.
- Aux personnages de tous les bâtiments.
- Aux intervenants des différents scénarios.

Les gestes doivent être adaptés à la tâche réellement exécutée.

Vérifier notamment les positions assises, les interactions avec les sièges, la tenue des objets et les gestes des mains.

## 20 — RÉALISME DES ENVIRONNEMENTS EXTÉRIEURS

Améliorer la géométrie de :

- Pistes.
- Taxiways.
- Aires de stationnement.
- Marquages.
- Terminaux.
- Passerelles.
- Hangars.
- Tours de contrôle.
- Bâtiments.
- Portes.
- Fenêtres.
- Toitures.
- Véhicules aéroportuaires.
- Équipements au sol.
- Routes.
- Végétation.
- Terrains.
- Reliefs.
- Environnements urbains.

Éliminer l'apparence de constructions génériques constituées uniquement de cubes lorsqu'une géométrie plus détaillée est nécessaire.

Respecter les références géographiques et les caractéristiques réelles des sites lorsqu'elles font partie du périmètre du scénario.

## 21 — INTÉRIEURS DES BÂTIMENTS

Appliquer GO_REALISTIC_SHAPES à tous les intérieurs déjà présents ou prévus par les directives historiques :

- Terminaux.
- Salles d'attente.
- Comptoirs.
- Salles de cours.
- Tours de contrôle.
- Hangars.
- Espaces administratifs.
- Salles médicales.
- Autres bâtiments des parcours.

Modéliser les meubles, sièges, équipements, ouvertures et objets à partir de formes crédibles.

Garantir la cohérence architecturale entre l'intérieur et l'extérieur.

## 22 — MATÉRIAUX ET QUALITÉ DE SURFACE

Améliorer :

- Métaux.
- Plastiques.
- Composites.
- Verre.
- Tissus.
- Cuirs.
- Caoutchouc.
- Peintures.
- Béton.
- Asphalte.
- Matériaux de construction.

Contrôler les propriétés des matériaux et leur réaction à la lumière.

Garantir la netteté des textures et des détails.

Adapter les résolutions de texture à la distance d'observation et à l'importance de l'objet.

Les textures ne doivent pas compenser artificiellement une mauvaise géométrie.

## 23 — COHÉRENCE INTERNE ET EXTERNE

Vérifier que :

- Chaque aéronef possède les bonnes formes extérieures.
- Son intérieur correspond à sa configuration.
- Les hublots correspondent aux positions réelles de la cabine.
- Les sièges correspondent à l'aménagement retenu.
- Les dimensions intérieures restent cohérentes avec le fuselage.
- Les vues depuis les fenêtres montrent l'environnement correspondant.
- Les personnages ne changent pas arbitrairement de position.
- Les animations correspondent aux objets et espaces effectivement disponibles.

Conserver une source de vérité commune pour les états de simulation.

## 24 — PERFORMANCE ET OPTIMISATION

Le réalisme ne doit pas rendre le simulateur inutilisable.

Mettre en œuvre :

- LOD.
- Instanciation des équipements répétés.
- Optimisation des maillages.
- Optimisation des squelettes.
- Compression adaptée des ressources.
- Chargement progressif.
- Occlusion culling lorsque pertinent.
- Optimisation des matériaux.
- Gestion de la mémoire.
- Profils graphiques.

Les profils graphiques réduits doivent conserver une morphologie crédible et une instrumentation lisible.

Ne pas revenir à un assemblage de cubes visibles dans le mode réaliste pour masquer une insuffisance de performance.

Mesurer les résultats sur les configurations disponibles.

## 25 — RÉFÉRENCES PHOTOGRAPHIQUES

Utiliser la photothèque COCKPIT SCHOOL comme base de comparaison.

Compléter les références manquantes selon les besoins et les licences disponibles.

Comparer séparément :

- Cockpit.
- Tableau de bord.
- Pare-brises.
- Commandes.
- Instruments.
- Sièges.
- Accoudoirs.
- Compartiments.
- Cabines.
- Ailes.
- Roues.
- Moteurs.
- Rotors.
- Empennages.
- Bâtiments.
- Équipements.

Ne pas substituer une référence d'un modèle différent sans le signaler.

Ne pas afficher les photographies réelles en remplacement des scènes 3D fonctionnelles.

## 26 — VQA : PREUVES VISUELLES OBLIGATOIRES

Produire automatiquement trois captures minimum par thème et par aéronef.

Pour chaque correction visuelle majeure, fournir :

- Capture avant correction.
- Capture après correction.
- Référence visuelle correspondante.
- Description du défaut corrigé.
- Identification des fichiers ou composants modifiés.

Fournir des captures individuelles haute définition permettant d'examiner les détails.

Ne pas se limiter à des mosaïques réduites.

Pour les animations de personnages, fournir également de courtes séquences vidéo ou des séries d'images suffisamment rapprochées pour apprécier le mouvement des membres.

Une capture isolée ne permet pas de valider la biomécanique d'une animation.

Vérifier spécialement les mains droites, poignets, bras et coudes pendant plusieurs cycles d'animation.

## 27 — CONTRÔLES DE NON-RÉGRESSION

Créer des contrôles permettant de détecter :

- Retour des géométries simplifiées.
- Disparition des instruments.
- Réapparition du geste anormal de la main droite.
- Articulations incorrectes.
- Personnages mal positionnés.
- Intersections de géométrie.
- Objets flottants.
- Traversées visibles.
- Gestes synchronisés injustifiés.
- Dégradation de netteté.
- Dégradation des performances.
- Incohérences entre intérieur et extérieur.

Documenter les contrôles automatisables et ceux nécessitant une inspection visuelle humaine.

Ne pas utiliser les captures elles-mêmes comme seule preuve de conformité.

## 28 — VALIDATION PAR AÉRONEF

Établir une matrice exhaustive présentant, pour chaque modèle :

- Géométrie intérieure.
- Géométrie extérieure.
- Cockpit.
- Cabine.
- Sièges.
- Équipements.
- Personnages.
- Anatomie.
- Biomécanique.
- Personnalités simulées.
- Animations.
- Interactions.
- Environnement.
- Performances.
- Captures.
- Validation visuelle.

Distinguer ce qui est non applicable selon le type d'aéronef.

Ne déclarer aucune couverture globale de 100 % avant inventaire exhaustif et vérification effective de tous les éléments applicables.

## 29 — ORDRE D'IMPLÉMENTATION

PHASE 01 — Audit géométrique et anatomique.

PHASE 02 — Identification des causes communes.

PHASE 03 — Correction prioritaire des animations récurrentes défectueuses.

PHASE 04 — Correction des géométries intérieures.

PHASE 05 — Correction des géométries extérieures.

PHASE 06 — Amélioration des sièges et équipements.

PHASE 07 — Consolidation anatomique et biomécanique.

PHASE 08 — Individualisation des personnages.

PHASE 09 — Interactions et comportements contextuels.

PHASE 10 — Environnements et bâtiments.

PHASE 11 — Matériaux, textures et performances.

PHASE 12 — Captures, vidéos et tests de non-régression.

PHASE 13 — Extension et validation sur 100 % des modèles et parcours.

PHASE 14 — Documentation et pérennisation dans UPS.

Valider le procédé sur un premier modèle représentatif avant de généraliser les modifications, sans abandonner l'objectif de couverture totale.

## 30 — DIRECTIVES PERMANENTES

Intégrer GO_REALISTIC_SHAPES dans :

- AGENTS.md.
- CLAUDE.md.
- GO_PRA_TOTAL.
- VQA.
- DOD.
- Les documents de suivi.
- Les procédures de passation.
- Les tests.
- Le référentiel UPS applicable aux projets 3D.

Toute future implémentation d'un objet, personnage ou environnement 3D réaliste devra respecter ces critères.

## 31 — AI SYNC ET SUIVI

Respecter strictement AI SYNC.

Vérifier le dépôt, la branche et l'état Git avant intervention.

Effectuer des modifications incrémentales.

Exécuter les tests disponibles.

Actualiser les registres de suivi.

Commiter et pousser exclusivement dans le périmètre autorisé.

Ne pas fusionner dans main.

Ne pas déployer en production.

Ne pas supprimer les fonctionnalités existantes.

Terminer chaque cycle par :

F → TF → RF → BIL → JP → JPGLOB.

Ajouter des jauges spécifiques :

- REALISTIC_SHAPES.
- GEOMETRY_INTERIOR.
- GEOMETRY_EXTERIOR.
- CABIN_REALISM.
- COCKPIT_REALISM.
- HUMAN_ANATOMY.
- HUMAN_BIOMECHANICS.
- CHARACTER_PERSONALITY.
- CHARACTER_ANIMATION.
- ENVIRONMENT_REALISM.
- VISUAL_VALIDATION.

OBJECTIF FINAL :

100 % des aéronefs, intérieurs, extérieurs, environnements, équipements, personnages et parcours concernés doivent évoluer vers un niveau de réalisme homogène, identifiable, naturel et cohérent.

Ne plus présenter des assemblages géométriques simplifiés comme des modèles réalistes définitifs.

Préserver tous les progrès déjà réalisés et poursuivre leur amélioration jusqu'à satisfaction des critères de qualité établis.

GO_REALISTIC_SHAPES.

FIN DE DIRECTIVE.

## Visages validés par l'auteur (01/01/2027, 15:17 et 15:30)

Référence : `visages_valides_01012027.png`. Ces visages ont les proportions, les formes et l'esthétique d'un visage humain. **Les autres sont éliminés.**

Chaque passager adulte part d'un de ces visages, sans changer ses proportions. Seuls varient :

- la couleur de peau ;
- l'épaisseur des lèvres ;
- les yeux, bridés ou non ;
- les oreilles, collées ou un peu décollées, jamais à l'excès ;
- les cheveux, ou le crâne rasé pour les hommes.

Code : `visages.ts` (`X.IDENT`), `humains.ts` (`FORMES`), `apparence.ts` (premier poids `FaceRefined`). Planche de contrôle : `tools/visual_qa/visages.py`.

