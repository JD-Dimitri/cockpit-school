# GO PRO — COHÉRENCE PHYSIQUE, MONDE GÉOGRAPHIQUE 3D,
# POINTS DE VUE MULTIPLES ET INCARNATION NUMÉRIQUE DE L'ÉLÈVE

COCKPIT SCHOOL SIMULATOR PRO
19/12/2026
Dépôt : JD-Dimitri/cockpit-school

============================================================
0. DIRECTIVE GÉNÉRALE
============================================================

Ce document complète et consolide les directives précédentes.

Lire impérativement :

- AGENTS.md
- Les documents de passation et de suivi.
- CORRESPONDANCES_LOIS_PHYSIQUES.md
- GO_3D_SUP_REFONTE_ARCHITECTURALE_PHYSIQUE_19122026.md
- GO_3D_SUP_EVENEMENTS_VIE_A_BORD_19122026.md
- GO_3D_SUP_PERSONNAGES_MORPHOLOGIES_19122026.md
- GO_3D_SUP_CLOTURE_3D_LANCEMENT_PRO_REACT_SYMFONY_19122026.md
- GO_PRO_METEO_3D_COURS_PEDAGOGIE_19122026.md

Consulter également l'archive :
COCKPIT_SCHOOL_REFERENCES_3D_METEO_1819_DECEMBRE_2026.zip

Vérifier l'état réel du dépôt avant toute intervention.

Ne pas recommencer les fonctionnalités déjà implémentées.
Ne pas supprimer les fonctionnalités existantes.
Ne pas créer de moteurs parallèles inutiles.

Le projet doit devenir un véritable environnement pédagogique
d'apprentissage du pilotage, des mathématiques, de la physique,
de la météorologie et de l'informatique.

Toutes les exigences transversales concernent :

- Tous les aéronefs.
- Tous les parcours.
- Tous les scénarios.
- Toutes les étapes.
- Tous les personnages.
- Toutes les caméras.
- Tous les aéroports.
- Toutes les conditions météorologiques.

============================================================
1. RESPECT ABSOLU DES CORRESPONDANCES PHYSIQUES
============================================================

Appliquer et compléter CORRESPONDANCES_LOIS_PHYSIQUES.md.

Corriger prioritairement les précipitations traversant :

- Les vitrages.
- Les montants opaques du pare-brise.
- Le fuselage.
- Le tableau de bord.
- Les sièges.
- Les cloisons.
- Les planchers.
- Les bâtiments fermés.

Aucune précipitation extérieure ne doit pénétrer dans
un volume fermé et intact.

Distinguer :

A. Précipitations atmosphériques extérieures.
B. Gouttes présentes sur la surface extérieure des vitres.
C. Ruissellement.
D. Givrage.
E. Effets intérieurs explicitement justifiés.

Vérifier :

- Les volumes de collision.
- Les transformations spatiales.
- Le depth buffer.
- L'ordre de rendu.
- Les matériaux transparents.
- Les particules.
- Les mouvements relatifs.
- Les essuie-glaces réellement présents sur les appareils.

Ne pas masquer artificiellement les défauts.

Corriger leur cause.

============================================================
2. CRÉATION D'UN MONDE GÉOGRAPHIQUE 3D CONTINU
============================================================

La carte actuelle doit correspondre à un environnement
géographique mondial exploitable en trois dimensions.

L'objectif est de couvrir les pays dans leur intégralité,
et non quelques zones autour des aéroports.

Intégrer progressivement :

- Continents.
- Pays.
- Îles.
- Océans.
- Mers.
- Littoraux.
- Lacs.
- Fleuves.
- Vallées.
- Montagnes.
- Massifs montagneux.
- Plateaux.
- Collines.
- Déserts.
- Forêts.
- Zones agricoles.
- Zones urbaines.
- Routes.
- Infrastructures.
- Aéroports.
- Bâtiments.

Respecter les formes géographiques véritables à la
résolution disponible.

Interdiction de représenter systématiquement les paysages
par des surfaces planes et des textures génériques.

Étudier des données géographiques ouvertes ou dont la
licence autorise explicitement l'utilisation prévue :

- Copernicus DEM.
- NASA SRTM.
- OpenStreetMap.
- Natural Earth.
- Données d'occupation des sols.
- Imagerie autorisée.
- Données publiques d'aéroports.

Vérifier pour chaque source :

- Licence.
- Attribution.
- Résolution.
- Couverture territoriale.
- Conditions de redistribution et de cache.
- Coût et disponibilité.

Ne pas télécharger ni charger simultanément la planète entière
dans la mémoire du navigateur.

Mettre en place un système de tuiles géographiques,
de chargement progressif, de cache et de niveaux de détail.

Prévoir des niveaux :

NIVEAU 1 : planète et continents.
NIVEAU 2 : pays et grandes structures géographiques.
NIVEAU 3 : relief régional.
NIVEAU 4 : environnement local et infrastructures.
NIVEAU 5 : aéroport et bâtiments détaillés.

La couverture mondiale est l'objectif.
Le niveau de détail dépendra des données disponibles,
de l'altitude et des performances du matériel.

Ne jamais présenter un paysage généré approximativement
comme une reproduction géographique exacte.

============================================================
3. SOURCE UNIQUE DE VÉRITÉ GÉOSPATIALE
============================================================

Créer ou consolider un modèle géospatial central.

Chaque aéronef doit disposer d'un état cohérent contenant :

- Latitude.
- Longitude.
- Altitude.
- Hauteur au-dessus du terrain.
- Orientation.
- Cap.
- Route suivie.
- Roulis.
- Tangage.
- Lacet.
- Vitesse.
- Heure simulée.
- Conditions météorologiques locales.

Utiliser des référentiels compatibles avec WGS84.

Étudier les transformations :

- Coordonnées géographiques.
- Coordonnées terrestres ECEF.
- Coordonnées locales ENU.
- Coordonnées du moteur 3D.

Distinguer soigneusement :

- Altitude au-dessus du niveau moyen de la mer.
- Hauteur au-dessus du terrain.
- Altitude ellipsoïdale.
- Altitude-pression.
- Niveau de vol.

Utiliser une stratégie de précision adaptée aux grandes
distances : origine flottante ou méthode équivalente.

Traiter correctement le passage :

- D'un pays à un autre.
- D'une tuile géographique à une autre.
- D'une zone maritime à une zone terrestre.
- D'un continent à un autre.
- De l'antiméridien et des hautes latitudes.

Aucun changement brutal et injustifié de paysage ne doit
se produire.

============================================================
4. OBSERVATION RÉELLE DEPUIS TOUS LES HUBLOTS
============================================================

Chaque voyageur doit observer le paysage correspondant
à sa position réelle dans l'aéronef.

La vue dépend :

- Du numéro de siège.
- Du côté gauche ou droit.
- Du rang.
- De la position de la tête.
- Du hublot effectivement accessible.
- De l'orientation du regard.
- De la position de l'aile.
- De la position des moteurs.
- De l'attitude de l'aéronef.
- De l'altitude réelle simulée.
- Du territoire survolé.
- De la visibilité météorologique.

Un passager situé à gauche ne doit pas voir une image
arbitrairement identique à celle du passager situé à droite.

Deux passagers du même côté doivent voir des perspectives
légèrement différentes selon leur position.

Un voyageur situé près de l'aile peut voir l'aile et
les éléments extérieurs réellement présents dans son angle
de vision.

Les matériaux opaques doivent masquer correctement le paysage.

Ne pas utiliser :

- Vidéos génériques répétées.
- Images fixes identiques pour tous les hublots.
- Paysages indépendants de la position de vol.
- Décors tournant artificiellement avec la caméra.

Toutes les vues doivent provenir du même monde géographique 3D.

Optimiser le rendu : ne calculer une vue supplémentaire
que lorsqu'elle est effectivement nécessaire.

============================================================
5. BOUTON « VUE DU SOL »
============================================================

Le bouton VUE DU SOL existe déjà.

Auditer son fonctionnement et le corriger.

Lorsque l'on clique dessus, afficher l'aéronef observé
depuis le sol.

Proposer deux modes :

A. Observateur fixe positionné au sol.
B. Observateur suivant automatiquement l'avion depuis
   un point terrestre situé sous sa trajectoire.

L'aéronef doit être visible selon :

- Son altitude réelle simulée.
- Sa distance horizontale.
- La distance réelle à l'observateur.
- Son orientation.
- Ses dimensions.
- Sa vitesse.
- La position du soleil.
- La couverture nuageuse.
- Le brouillard.
- Les obstacles et le relief.

Un appareil volant à 35 000 pieds ne doit pas apparaître
aussi grand qu'un appareil passant à 500 pieds, à champ
de vision comparable.

Ne pas rapprocher artificiellement l'avion de la caméra.

Si l'avion est masqué par un nuage, une montagne,
un bâtiment ou l'horizon, respecter cette occultation.

Le zoom optique peut être proposé, mais il doit être
distinct d'une modification de la distance réelle.

Afficher facultativement :

- Altitude de l'aéronef.
- Hauteur au-dessus du terrain.
- Distance à l'observateur.
- Position géographique.
- Type d'appareil.

============================================================
6. OBSERVATION DEPUIS LES AÉROPORTS ET BÂTIMENTS
============================================================

Ajouter des points d'observation géoréférencés.

Permettre l'observation de l'aéronef depuis :

- Le terminal.
- Les salles d'embarquement.
- Les baies vitrées.
- La tour de contrôle.
- Les hangars.
- Les bâtiments administratifs.
- Les terrasses accessibles.
- Les parkings.
- Les zones extérieures autorisées.
- Les environs de l'aéroport.

Chaque observateur possède :

- Une position réelle dans le monde simulé.
- Une hauteur.
- Une orientation.
- Un champ de vision.
- Des obstacles.
- Une distance par rapport à l'aéronef.

L'observation peut être fixe ou suivre l'aéronef,
sans déplacer artificiellement celui-ci.

Prévoir la possibilité de se déplacer dans les espaces
accessibles du bâtiment.

La vue du sol ne doit pas montrer l'avion si celui-ci
est situé au-delà de la ligne de visibilité réelle.

Les changements de caméra ne doivent jamais :

- Réinitialiser le vol.
- Modifier l'altitude.
- Modifier la météo.
- Déplacer l'aéronef.
- Modifier la consommation.
- Modifier l'heure simulée.

============================================================
7. COHÉRENCE ENTRE TOUS LES POINTS DE VUE
============================================================

Pour un même instant simulé, synchroniser :

- Carte mondiale 2D.
- Cockpit.
- Cabine.
- Hublot gauche.
- Hublot droit.
- Vue extérieure.
- Vue du sol.
- Vue depuis la tour.
- Vue depuis un terminal.
- Vue 3D météorologique.
- Instruments.
- Position du relief.
- Position du soleil.
- Conditions atmosphériques.

Une seule simulation produit les états.

Les différentes caméras observent ces états sans
les modifier.

Architecture logique :

ÉTAT GÉOSPATIAL CENTRAL
         |
         +--- Carte 2D
         +--- Cockpit
         +--- Hublots
         +--- Caméra extérieure
         +--- Observateur au sol
         +--- Aéroports et bâtiments
         +--- Instruments
         +--- Météorologie 3D

Aucun de ces modules ne doit posséder sa propre
position indépendante de l'aéronef.

============================================================
8. CARTE INTERACTIVE ET EXPLORATION 3D
============================================================

Conserver la carte existante.

Lors du survol ou de la sélection d'une zone,
permettre l'ouverture d'une exploration 3D.

Afficher :

- Pays.
- Région.
- Relief.
- Altitude du terrain.
- Altitude de l'aéronef.
- Hauteur au-dessus du terrain.
- Nature du paysage.
- Conditions météorologiques.
- Couverture nuageuse.
- Niveau des différentes couches atmosphériques.
- Position du phénomène dans l'espace.
- Coupe verticale sol-atmosphère.

L'utilisateur doit pouvoir explorer la zone indépendamment
de son vol.

Sur mobile, remplacer le survol par une interaction
au toucher.

Les phénomènes météorologiques représentés sur cette carte
doivent provenir du même champ météo que celui utilisé
par le moteur de vol.

Respecter les limitations des instruments.

Ne pas transformer le radar embarqué en détecteur
universel de tous les phénomènes atmosphériques.

============================================================
9. PERSONNAGE PILOTE ET VISITES DE CONTRÔLE
============================================================

Corriger le personnage contrôlé avec les flèches
lors des visites de contrôle de l'aéronef.

Respecter les phases réellement prévues par le parcours,
notamment la visite prévol et les contrôles post-roulage
lorsqu'ils sont prévus dans un environnement sûr.

Le personnage contrôlé doit être celui du pilote
ou de l'élève connecté.

Si l'élève est un homme et a choisi une représentation
masculine, utiliser un personnage masculin.

Si l'élève est une femme et a choisi une représentation
féminine, utiliser un personnage féminin.

Prévoir un choix explicite de l'avatar dans le profil.

Ne jamais déduire le sexe ou le genre à partir
du prénom ou de la photographie.

Pour Dimitri, sélectionner le personnage masculin.

Le même personnage doit être conservé pendant :

- La préparation du vol.
- Le déplacement dans l'aéroport.
- La visite de contrôle.
- La montée dans le cockpit.
- Le roulage.
- Le décollage.
- Le vol.
- L'atterrissage.
- L'arrivée et la fin du scénario.

Respecter :

- L'identité.
- La morphologie.
- Le visage.
- La tenue adaptée au rôle.
- Les animations.
- Les contraintes anatomiques.
- Les règles de collision.

Ne pas changer automatiquement de personnage entre
deux étapes d'un même parcours.

============================================================
10. FICHE PILOTE ET FICHE ÉLÈVE
============================================================

Dans la version PRO, créer une fiche individuelle
rattachée au compte utilisateur.

Informations possibles :

- Nom.
- Prénom.
- Nom affiché.
- Photographie facultative.
- Avatar choisi.
- Langue.
- Rôle dans le simulateur.
- Niveau pédagogique.
- Cours suivis.
- Exercices terminés.
- Heures de simulation.
- Aéronefs étudiés.
- Carnet de vol simulé.
- Progression.
- Compétences acquises.
- Compétences à renforcer.

Ne pas présenter ces compétences comme des
qualifications aéronautiques officielles.

Créer un espace :

MON PROFIL PILOTE

Avec modification des paramètres,
prévisualisation du personnage et sauvegarde.

La fiche doit être accessible dans les pages ÉQUIPAGE
des parcours concernés.

Ne jamais afficher des informations personnelles
sans autorisation appropriée.

============================================================
11. PRO ÉVOLUÉE — CRÉATION D'UN AVATAR 3D PERSONNALISÉ
============================================================

Cette fonctionnalité constitue une évolution ultérieure.

Elle ne doit pas retarder la correction météo ni lever
automatiquement le gel actuel des nouveaux modèles.

Objectif :

Permettre à l'élève de créer un avatar 3D ressemblant
à sa propre apparence.

Proposer :

1. Choix d'un avatar standard.
2. Personnalisation manuelle.
3. Importation facultative de sa photographie.
4. Génération facultative d'un visage ou personnage 3D.
5. Prévisualisation.
6. Modification.
7. Validation volontaire.
8. Enregistrement dans le profil.

Le personnage personnalisé pourra être utilisé comme :

- Pilote.
- Élève pilote.
- Copilote, conformément au scénario.
- Personnage des visites de contrôle.
- Personnage visible sur la page ÉQUIPAGE.

Étudier la faisabilité technique :

- Reconstruction faciale 3D.
- Morph targets.
- Squelette humanoïde compatible.
- Format GLB/glTF.
- Adaptation des textures.
- Compatibilité des animations.
- Expressions faciales.
- Animation des mains.
- Niveaux de détail.

Une seule photographie ne permet pas nécessairement
de reconstruire fidèlement tout le corps.

Ne pas inventer une morphologie présentée comme réelle.
Permettre une personnalisation indépendante du corps.

Le résultat doit être présenté comme un avatar ressemblant
à l'élève, et non une copie biométrique exacte.

Aucun import de nouveau modèle ni service externe
avant validation du lot dédié.

ChatGPT réalisera ultérieurement la recherche des solutions
et modèles ouverts ou correctement licenciés.

============================================================
12. CONFIDENTIALITÉ ET SÉCURITÉ DES AVATARS
============================================================

La photographie doit être facultative.

Prévoir un consentement distinct pour :

- Son importation.
- Sa transformation en avatar.
- Sa conservation.
- Son affichage aux autres utilisateurs.
- Une éventuelle transmission à un service externe.

Ne pas utiliser de reconnaissance faciale à des fins
d'identification ou d'authentification.

Ne pas réutiliser les photographies pour entraîner
des modèles sans autorisation et cadre appropriés.

Ne pas publier les photographies dans GitHub.

Contrôler :

- Les droits d'accès.
- La validation des fichiers.
- La taille des images.
- La suppression des métadonnées inutiles.
- Le stockage privé.
- Les accès aux modèles 3D personnels.
- Le retrait du consentement.
- La suppression des photographies et avatars.

Faire vérifier les obligations applicables en matière
de protection des données avant la mise en production.

============================================================
13. VALIDATION DES PAYSAGES ET POINTS DE VUE
============================================================

Tester notamment :

- France.
- Italie.
- Alpes.
- Méditerranée.
- Sahara.
- Afrique orientale.
- Océan Indien.
- La Réunion.

Utiliser les parcours existants et les parcours
France-Italie prévus pour le Rafale.

Pour chaque zone de recette, produire :

- Capture de la carte 2D.
- Capture du cockpit.
- Capture d'un hublot gauche.
- Capture d'un hublot droit.
- Capture extérieure.
- Capture de la vue du sol.
- Capture de la météo 3D.
- Capture du relief.

Comparer ces vues pour un même instant simulé.

Contrôler :

- La position géographique.
- L'altitude.
- L'orientation.
- La perspective.
- Les obstacles.
- La lumière.
- La météo.
- La continuité du paysage.

Vérifier les transitions entre tuiles et régions.

Ne pas inventer de résultats de validation.

============================================================
14. COURS ET PÉDAGOGIE
============================================================

Respecter le bloc COURS déjà demandé :

- Cours préparatoire.
- Cours météorologiques.
- Cours mathématiques.
- Liens entre mathématiques et météorologie.
- Annexes.
- Glossaire.
- Notes personnelles.
- PDF avec table des matières cliquable.

Ajouter un chapitre :

COMPRENDRE LE MONDE GÉOGRAPHIQUE ET LES POINTS DE VUE

Enseigner progressivement :

- Latitude et longitude.
- Coordonnées géographiques.
- Altitude et hauteur.
- Distances.
- Relief.
- Cartographie.
- Orientation.
- Perspective.
- Champ de vision.
- Horizon.
- Courbure terrestre.
- Échelle.
- Lumière.
- Visibilité météorologique.

Relier les notions aux observations concrètes
effectuées pendant les parcours.

Ajouter des schémas explicatifs et exercices.

L'objectif principal reste l'apprentissage du pilotage
et la compréhension des phénomènes associés.

============================================================
15. CODE SCANNER
============================================================

Conserver le développement du mode CODE SCANNER.

L'utilisateur doit observer les interactions entre
les véritables blocs de code.

Représentation :

[BLOC DE CODE A] - - - X - - - > [BLOC DE CODE B]

Chaque liaison doit être :

- Rouge.
- Pointillée.
- Fléchée.
- Orientée.
- Interactive.

X représente le point d'interaction sur lequel
l'utilisateur peut cliquer.

Afficher :

- Le fichier source.
- Le langage.
- Les lignes concernées.
- La fonction.
- Les données transmises.
- Le bloc destinataire.
- Le mécanisme d'interaction.
- Une explication accessible à un débutant.

Exemples de chaînes à visualiser :

CARTE → COORDONNÉES → TERRAIN 3D → HUBLOT

MOTEUR DE VOL → ALTITUDE → VUE DU SOL

MÉTÉO → PARTICULES → COLLISION VITRAGE

COMPTE ÉLÈVE → PROFIL → AVATAR → ÉQUIPAGE

REACT → API → SYMFONY → BASE DE DONNÉES

Les liens réellement observés doivent être distingués
des schémas explicatifs.

Ne jamais exposer de secrets ni de données personnelles.

============================================================
16. DOCUMENTATION DÉVELOPPEUR
============================================================

Dans le footer, ajouter ou compléter :

DOCUMENTATION DÉVELOPPEUR

Créer un document pédagogique :

COMMENT COCKPIT SCHOOL SIMULATOR A-T-IL ÉTÉ CODÉ ?

Expliquer notamment :

- HTML.
- CSS.
- JavaScript.
- TypeScript.
- React.
- Three.js ou moteur réellement utilisé.
- PHP.
- Symfony.
- API.
- SQL.
- Gestion des comptes.
- Gestion du monde géographique.
- Moteur physique.
- Moteur de vol.
- Rendu météo.
- Caméras.
- Collisions.
- Personnages.
- Tests.
- Sécurité.

Utiliser des exemples issus du véritable code.

Relier cette documentation au mode CODE SCANNER.

Conserver les versions française et anglaise
ainsi que les langues déjà intégrées.

============================================================
17. VERSION PRO REACT / SYMFONY
============================================================

Poursuivre la construction de la version PRO
sans recréer inutilement les fondations existantes.

Prévoir ou compléter :

- Compte élève.
- Identifiant et mot de passe.
- Code alphanumérique individuel d'activation.
- Compte administrateur.
- Gestion des autorisations.
- Gestion des élèves.
- Sauvegarde de la progression.
- Fiche pilote.
- Fiche élève.
- Carnet de vol simulé.
- Historique des exercices.
- Documentation développeur.
- CODE SCANNER.

Le code alphanumérique d'activation ne doit pas
remplacer les mécanismes de sécurité du compte.

Préparer la future mise en ligne.

Ne pas procéder à un déploiement public sans
autorisation explicite.

============================================================
18. ORDRE DES TRAVAUX
============================================================

LOT PRIORITAIRE 1
Correction des incohérences physiques et météorologiques.
Suppression des traversées de cockpit.
Synchronisation météo, carte et instruments.

LOT PRIORITAIRE 2
Architecture géospatiale commune.
Relief réel.
Couverture progressive des pays.
Cohérence des hublots.
Vue du sol.
Observation depuis les aéroports et bâtiments.

LOT PRIORITAIRE 3
Cours, pédagogie, calculs, PDF et progression.
Fondations des comptes PRO.
Profil élève et avatar standard.

LOT PRIORITAIRE 4
Documentation développeur et CODE SCANNER.

LOT ULTÉRIEUR — PRO ÉVOLUÉE
Création d'un avatar personnalisé à partir de la
photographie volontairement fournie par l'élève.
Recherche de modèles et solutions compatibles.

Respecter les travaux déjà engagés et les dépendances.
Ne pas interrompre inutilement le chantier en cours.

============================================================
19. RAPPORT OBLIGATOIRE
============================================================

À la fin de ce premier ensemble de travaux,
fournir un rapport complet avant de poursuivre
les extensions ultérieures.

Le rapport comporte :

F — Fonctionnalités réalisées.
TF — Tests effectués.
RF — Résultats des tests.
BIL — Bilan, limitations et anomalies.
JP — Jauge de progression du lot.
JPGLOB — Jauge de progression globale.

Ajouter :

- Captures avant/après.
- Tableau de couverture des aéronefs.
- Tableau de couverture des parcours.
- Tableau de couverture géographique.
- Résultats des tests physiques.
- Résultats des tests de synchronisation.
- Liste des fonctions réellement implémentées.
- Liste des fonctions restant à développer.
- Commits.
- Documentation de reprise dans VS Code.

Ne jamais déclarer une fonctionnalité terminée
sans preuve suffisante.

Les jauges doivent être justifiées.

============================================================
20. J3DS AI SYNC
============================================================

Vérifier branche et état Git avant intervention.

Après chaque modification fonctionnelle cohérente :

- Vérifier les différences.
- Exécuter les tests disponibles.
- Actualiser les documents de suivi.
- Committer.
- Pousser sur la branche explicitement autorisée.

Ne pas fusionner dans main.
Ne pas déployer.
Ne pas publier de secrets.
Ne pas réécrire l'historique.
Ne pas installer de nouveaux modèles sans accord.

Respecter les gels déjà décidés.

OBJECTIF FINAL :

Transformer COCKPIT SCHOOL SIMULATOR PRO en un
environnement pédagogique cohérent reliant :

LE MONDE RÉEL
LA GÉOGRAPHIE
LES LOIS PHYSIQUES
LA MÉTÉOROLOGIE
LES MATHÉMATIQUES
L'AÉRONAUTIQUE
LE PILOTAGE
L'INFORMATIQUE
ET L'INCARNATION NUMÉRIQUE DE L'ÉLÈVE.

FIN DE DIRECTIVE.