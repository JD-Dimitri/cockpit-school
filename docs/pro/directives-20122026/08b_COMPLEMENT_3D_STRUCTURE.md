COCKPIT SCHOOL SIMULATOR PRO
GLOBAL REALISM AUDIT
CORRECTION DES INCOHÉRENCES STRUCTURELLES ET PHYSIQUES 3D

NOUVELLE DEMANDE COMPLÉMENTAIRE DU 20/12/2026

Cette demande est cumulative avec le prompt global de reprise.
Toutes les précédentes implémentations doivent être préservées.

============================================================
1. MODÉLISATION RÉALISTE DU RAFALE
============================================================

Le Rafale actuellement représenté ne possède pas une
apparence suffisamment réaliste.

Revoir la modélisation complète :

- fuselage ;
- nez ;
- ailes delta ;
- plans canards ;
- dérive ;
- entrées d'air ;
- tuyères ;
- train d'atterrissage ;
- verrière ;
- cockpit ;
- sièges ;
- instruments ;
- proportions ;
- matériaux ;
- textures.

Respecter les différences entre les versions monoplaces
et biplaces.

Dans la version biplace, les deux membres d'équipage
doivent respecter la disposition réelle des sièges.

Supprimer les éléments géométriques rudimentaires
visibles qui remplacent artificiellement les structures.

Utiliser des modèles 3D détaillés, originaux ou
légalement utilisables.

S'appuyer sur des références publiques documentées.

Appliquer ce niveau d'exigence à tous les aéronefs.

============================================================
2. COMPORTEMENT DES PERSONNAGES APRÈS UN ACCIDENT
============================================================

ANOMALIE :

Après un crash, les pilotes conservent leur position
assise initiale, parfois en flottant dans les airs,
alors que l'aéronef est détruit ou déplacé.

Cette incohérence est inacceptable.

Identifier la cause technique :

- relation parent/enfant dans la scène 3D ;
- ancrage des personnages ;
- transformation locale et mondiale ;
- gestion des sièges ;
- état des animations ;
- collisions ;
- gravité ;
- transition entre les états de simulation.

Créer une gestion cohérente des états :

- personnage assis ;
- personnage attaché ;
- personnage debout ;
- déplacement ;
- événement d'urgence ;
- situation après accident ;
- évacuation lorsque possible ;
- prise en charge par les secours.

Les personnages doivent rester liés à leur environnement
physique lorsque cela correspond à leur situation.

Ne pas positionner arbitrairement les occupants
à l'extérieur de l'aéronef.

Ne pas conserver les animations normales de pilotage
lorsque les conditions ne le permettent plus.

Adapter les comportements selon :

- état de l'aéronef ;
- configuration des sièges ;
- environnement ;
- nature de l'événement ;
- état simulé des occupants ;
- possibilités d'évacuation.

Ne pas déduire automatiquement l'état médical des occupants
à partir de la seule énergie calculée de l'impact.

Lorsque cet état ne peut pas être déterminé, conserver
un statut indéterminé.

Privilégier des représentations non graphiques.

Synchroniser les états des personnages avec le module FIS,
les opérations de secours et les rapports d'accident.

============================================================
3. MODÉLISATION STRUCTURELLE DES ACCIDENTS
============================================================

Ne pas remplacer systématiquement un aéronef accidenté
par un ensemble générique de cubes et de cylindres.

Les structures visibles doivent rester reconnaissables
et correspondre au modèle d'aéronef.

Représenter, selon les conditions simulées :

- appareil intact ;
- appareil immobilisé ;
- dommages localisés ;
- structures déformées ;
- éléments détachés ;
- immersion ;
- débris cohérents avec les structures modélisées.

Ne pas déclencher systématiquement une destruction
totale lors de chaque impact.

Distinguer notamment :

- collision légère ;
- atterrissage dur ;
- sortie de piste ;
- accident au sol ;
- amerrissage ;
- accident nécessitant une intervention des secours.

Les conséquences visuelles doivent correspondre
au niveau de fidélité du modèle physique disponible.

Documenter les approximations.

Ne pas prétendre effectuer une expertise structurelle
réelle si le moteur ne dispose pas des données nécessaires.

============================================================
4. CORRECTION DE LA TRANSPARENCE DU FUSELAGE
============================================================

ANOMALIE :

L'avant de l'avion présente des défauts de transparence.

Les vitrages opposés et certains éléments intérieurs
sont visibles artificiellement à travers la structure.

Auditer :

- géométrie des surfaces ;
- normales ;
- faces avant et arrière ;
- matériaux ;
- transparence ;
- ordre de rendu ;
- profondeur ;
- occultations ;
- clipping ;
- intersections ;
- positionnement des vitres.

Le fuselage, le nez et les structures métalliques
doivent être opaques lorsque leur matériau l'exige.

Seules les surfaces réellement vitrées doivent
permettre une vision à travers leur matériau.

Les vitrages doivent être correctement intégrés
aux ouvertures du fuselage.

Respecter :

- épaisseur apparente ;
- courbure ;
- reflets ;
- transparence ;
- éclairage ;
- conditions météorologiques ;
- conditions de luminosité.

Ne jamais utiliser une transparence globale du fuselage
pour rendre l'intérieur visible.

============================================================
5. VUE EXTÉRIEURE DE FACE
============================================================

ANOMALIE :

Dans la vue extérieure de face, des éléments du cockpit
apparaissent artificiellement à travers le nez,
les panneaux et les structures de l'aéronef.

Corriger la séparation physique et visuelle entre :

A. STRUCTURE EXTÉRIEURE
B. VITRAGES
C. VOLUME INTÉRIEUR
D. COCKPIT
E. INSTRUMENTATION
F. PERSONNAGES

Depuis l'extérieur, le cockpit ne doit être visible
que dans les limites réellement permises par :

- les ouvertures vitrées ;
- l'angle de vue ;
- l'éclairage ;
- les reflets ;
- les occultations ;
- la structure de l'aéronef.

Les pilotes peuvent être visibles à travers les
pare-brise lorsque les conditions le permettent.

En revanche, les instruments, panneaux et personnages
ne doivent jamais apparaître à travers des surfaces
opaques.

Aucun panneau de commandes ne doit sembler incrusté
artificiellement sur le nez extérieur de l'avion.

============================================================
6. GÉOMÉTRIE INTÉRIEURE DU COCKPIT
============================================================

Le cockpit ne doit plus être constitué principalement
d'un ensemble de blocs carrés rudimentaires.

Revoir :

- tableau de bord ;
- casquette des instruments ;
- panneaux latéraux ;
- console centrale ;
- panneaux supérieurs ;
- sièges ;
- commandes ;
- cloisons ;
- pare-brise ;
- montants ;
- volumes intérieurs ;
- courbures ;
- textures ;
- matériaux.

Respecter les particularités de chaque aéronef.

Intégrer les instruments fonctionnels aux véritables
volumes du cockpit.

Préserver toutes les fonctionnalités avioniques
déjà implémentées ou en cours d'implémentation.

Respecter le chantier GAFI.

Ne pas dégrader le fonctionnement des instruments
pour améliorer uniquement leur apparence.

============================================================
7. UNIFICATION DES MODÈLES INTÉRIEURS ET EXTÉRIEURS
============================================================

Le modèle extérieur et le modèle intérieur doivent
correspondre à une même géométrie cohérente.

Vérifier :

- position des sièges ;
- position des pilotes ;
- position des passagers ;
- position des instruments ;
- position des vitrages ;
- position des hublots ;
- dimensions du fuselage ;
- position des portes ;
- parois ;
- axes ;
- échelles ;
- coordonnées ;
- transformations.

Lors du changement de caméra, aucune incohérence
structurelle ne doit apparaître.

Si plusieurs niveaux de détail sont utilisés,
ils doivent conserver les mêmes proportions
et les mêmes points d'ancrage.

============================================================
8. PÉRIMÈTRE OBLIGATOIRE
============================================================

Appliquer ces corrections à :

- tous les aéronefs ;
- tous les Rafale ;
- tous les Boeing ;
- tous les Airbus ;
- tous les Cessna ;
- tous les autres appareils présents ;
- tous les parcours ;
- toutes les phases de vol ;
- toutes les situations normales ;
- tous les incidents ;
- tous les accidents ;
- toutes les caméras ;
- toutes les conditions météorologiques.

Ne pas effectuer uniquement une correction locale
sur les scènes visibles dans les captures.

============================================================
9. TESTS ET VALIDATIONS VISUELLES
============================================================

Créer une matrice de validation pour chaque aéronef.

Tester :

- vue extérieure avant ;
- vue extérieure arrière ;
- vue latérale gauche ;
- vue latérale droite ;
- vue supérieure ;
- vue inférieure ;
- vue cockpit ;
- vue cabine ;
- vue depuis les hublots ;
- vue depuis les sièges ;
- rotation à 360 degrés ;
- jour ;
- nuit ;
- pluie ;
- neige ;
- brouillard ;
- accident ;
- amerrissage ;
- intervention des secours.

Vérifier :

- absence de transparence artificielle ;
- absence de traversée des surfaces ;
- cohérence des vitrages ;
- cohérence des dimensions ;
- cohérence anatomique ;
- absence de personnages flottants ;
- cohérence des positions après événement ;
- cohérence des instruments ;
- continuité entre les vues.

Produire des captures AVANT / APRÈS.

Ne pas déclarer une correction visuelle terminée
sans validation visuelle effective.

============================================================
10. SUIVI ET PASSATION
============================================================

Ajouter les références :

GRA-3D-01 : Fidélité des modèles d'aéronefs.
GRA-3D-02 : Comportement des occupants après accident.
GRA-3D-03 : Transparence et occultation.
GRA-3D-04 : Séparation intérieur/extérieur.
GRA-3D-05 : Géométrie détaillée des cockpits.
GRA-3D-06 : Cohérence des modèles et caméras.
FIS-3D-01 : Représentation structurelle des accidents.
FIS-3D-02 : Synchronisation occupants et secours.

Respecter :

- AGENTS.md ;
- J3DS AI SYNC ;
- CORRESPONDANCES_LOIS_PHYSIQUES.md ;
- GLOBAL REALISM AUDIT ;
- GLOBAL AVIONICS FUNCTIONAL INTEGRATION ;
- FIS ;
- architecture PRO Symfony / React ;
- branche de développement autorisée.

Effectuer les tests, commits et push incrémentaux
autorisés.

Aucune fusion dans main.
Aucun déploiement en production.

F -> TF -> RF -> BIL -> JP -> JPGLOB