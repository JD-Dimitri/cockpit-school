# COCKPIT SCHOOL SIMULATOR PRO
# GLOBAL REALISM AUDIT — LOT CORRECTIF N°02
# PHYSIQUE, MODÈLES 3D, PERSONNAGES ET COHÉRENCE OPÉRATIONNELLE
# 20/12/2026

============================================================
0. CONSIGNES FONDAMENTALES
============================================================

Ce document consolide les nouvelles observations réalisées
après la transmission du précédent prompt global.

Toutes les précédentes demandes restent applicables.

Certaines fonctionnalités sont encore en cours
d'implémentation.

Ne pas interrompre, supprimer ou recommencer
inutilement les travaux existants.

Développer la VERSION PRO Symfony / React.

Dépôt :

https://github.com/JD-Dimitri/cockpit-school

Respecter :

- AGENTS.md ;
- J3DS AI SYNC ;
- CORRESPONDANCES_LOIS_PHYSIQUES.md ;
- les documents de passation ;
- les registres de développement ;
- GLOBAL REALISM AUDIT ;
- GAFI — GLOBAL AVIONICS FUNCTIONAL INTEGRATION ;
- FIS — FLIGHT INVESTIGATION & SAFETY ;
- la branche de développement autorisée.

Avant toute intervention, vérifier l'état réel du dépôt,
les modifications locales et les implémentations en cours.

Toutes les demandes doivent être traitées de manière
transversale et non limitées au scénario sur lequel
l'utilisateur a constaté une anomalie.

============================================================
1. PÉRIMÈTRE OBLIGATOIRE
============================================================

Appliquer les corrections à :

- TOUS LES MODÈLES D'AÉRONEFS ;
- TOUS LES PARCOURS ;
- TOUS LES SCÉNARIOS ;
- TOUTES LES PHASES DE VOL ;
- TOUTES LES CAMÉRAS ;
- TOUS LES COCKPITS ;
- TOUTES LES CABINES ;
- TOUS LES PERSONNAGES ;
- TOUS LES ENVIRONNEMENTS COMPATIBLES ;
- TOUTES LES LANGUES ;
- PC, TABLETTE ET SMARTPHONE.

Respecter les différences entre les configurations
et les équipements réellement présents sur les aéronefs.

============================================================
2. RÉALISME DES MODÈLES 3D DES AÉRONEFS
============================================================

ANOMALIES CONSTATÉES :

- Rafale insuffisamment réaliste.
- Structures constituées de formes géométriques rudimentaires.
- Formes triangulaires noires sur le fuselage.
- Nez présentant des défauts de géométrie.
- Vitrages incorrects.
- Éléments intérieurs visibles à travers des surfaces opaques.
- Cockpits constitués de blocs carrés.

Auditer intégralement les modèles actuels.

Vérifier :

- fuselage ;
- nez ;
- ailes ;
- empennages ;
- dérive ;
- trains d'atterrissage ;
- moteurs ;
- nacelles ;
- entrées d'air ;
- gouvernes ;
- portes ;
- vitrages ;
- hublots ;
- sièges ;
- cabines ;
- cockpits.

Pour le Rafale, respecter les caractéristiques générales
publiquement documentées de la variante représentée.

Distinguer notamment :

- Rafale monoplace ;
- Rafale biplace.

Dans la version biplace, respecter la disposition
réelle des sièges et des membres d'équipage.

Étudier le remplacement des modèles insuffisamment
détaillés par des modèles 3D de meilleure qualité.

Privilégier les formats :

- GLB ;
- glTF.

S'assurer que les modèles sont originaux ou
légalement utilisables.

Documenter leur provenance et leurs licences.

Ne pas se contenter de remplacer un modèle visuellement
si ses dimensions, ses points d'ancrage et ses équipements
ne correspondent pas au moteur de simulation.

============================================================
3. CORRECTION DES TRANSPARENCES ET OCCULTATIONS
============================================================

ANOMALIE :

Certaines parties du fuselage semblent transparentes.
On observe des vitrages opposés et des équipements
à travers des surfaces qui devraient être opaques.

Auditer :

- géométrie ;
- normales ;
- faces avant et arrière ;
- matériaux ;
- propriétés de transparence ;
- ordre de rendu ;
- tampon de profondeur ;
- plans de découpage ;
- intersections ;
- positionnement des vitres.

Corriger les artefacts graphiques.

Les surfaces métalliques doivent rester opaques.

Les vitrages doivent être intégrés à de véritables
ouvertures de la structure.

Respecter :

- épaisseur apparente ;
- courbure ;
- transparence ;
- reflets ;
- luminosité ;
- occultations ;
- angle d'observation.

Ne jamais utiliser une transparence générale du fuselage
pour permettre une vue intérieure.

Depuis la vue extérieure de face, les pilotes peuvent
être visibles à travers les pare-brise lorsque les
conditions de visibilité le permettent.

En revanche, aucun instrument ni personnage ne doit
apparaître à travers une surface opaque.

============================================================
4. GÉOMÉTRIE RÉALISTE DES COCKPITS
============================================================

Revoir les cockpits insuffisamment réalistes.

Corriger :

- géométrie générale ;
- tableau de bord ;
- casquette des instruments ;
- console centrale ;
- panneaux latéraux ;
- panneaux supérieurs ;
- sièges ;
- commandes ;
- cloisons ;
- pare-brise ;
- montants ;
- matériaux ;
- textures.

Supprimer les volumes rudimentaires lorsqu'ils ne
correspondent pas à la structure réelle de l'aéronef.

Les instruments doivent être intégrés à la géométrie
du cockpit.

Préserver les fonctionnalités avioniques existantes.

Ne pas dégrader le fonctionnement du MCDU, CDU,
FMS, FMC, PFD, ND, ECAM, EICAS ou des autres systèmes
pour améliorer uniquement le rendu visuel.

Respecter le chantier GAFI.

============================================================
5. RENDU RÉALISTE DES CABINES PASSAGERS
============================================================

ANOMALIES CONSTATÉES :

- Écrans individuels excessivement épais.
- Écrans ressemblant à de gros blocs rectangulaires.
- Sièges insuffisamment réalistes.
- Appuie-têtes peu détaillés.
- Passagers dont les positions sont incohérentes.
- Éclairage artificiel et faisceaux trop visibles.

Revoir l'ensemble de la géométrie intérieure.

Modéliser :

- sièges ;
- dossiers ;
- appuie-têtes ;
- accoudoirs ;
- ceintures ;
- tablettes ;
- écrans individuels ;
- prises électriques ;
- liseuses ;
- panneaux de service ;
- compartiments à bagages ;
- unités de service passagers ;
- hublots ;
- plafonds ;
- parois courbes ;
- allées ;
- portes ;
- toilettes ;
- espaces de service du personnel navigant.

Respecter les différentes classes de cabine et
les configurations réellement représentées.

Les sièges doivent correspondre à la disposition
du manifeste des passagers.

Les personnages doivent être correctement assis,
sans chevauchement ni traversée des sièges.

Les écrans doivent avoir une épaisseur et une
intégration cohérentes avec les dossiers.

Les éclairages doivent correspondre à leur source.

Éviter les cônes lumineux excessifs et les effets
graphiques artificiels.

============================================================
6. UNIFICATION DES MODÈLES INTÉRIEURS ET EXTÉRIEURS
============================================================

L'intérieur et l'extérieur doivent correspondre
à une même géométrie cohérente.

Vérifier :

- dimensions ;
- axes ;
- coordonnées ;
- transformations ;
- échelles ;
- position des sièges ;
- position des pilotes ;
- position des passagers ;
- position des portes ;
- position des hublots ;
- position des pare-brise ;
- position des équipements.

Si plusieurs modèles ou niveaux de détail sont utilisés,
ils doivent partager des points d'ancrage compatibles.

Les changements de caméra ne doivent pas faire
apparaître des incohérences structurelles.

============================================================
7. NOUVEAUX PERSONNAGES 3D ARTICULÉS
============================================================

Les modèles actuels présentent de nombreuses limites :

- postures artificielles ;
- mains incorrectes ;
- mouvements identiques ;
- réactions insuffisantes ;
- animations rigides ;
- comportements incohérents après accident.

Étudier et mettre en place, si techniquement pertinent,
de véritables modèles humains 3D articulés.

Architecture recommandée :

- modèles GLB/glTF ;
- squelette articulé ;
- rigging ;
- skinning ;
- animations squelettiques ;
- cinématique inverse ;
- animations faciales ;
- blendshapes ;
- animation blending ;
- machine à états ;
- contraintes articulaires ;
- gestion des collisions ;
- niveaux de détail.

Prévoir des personnages ayant :

- âge apparent cohérent ;
- morphologies variées ;
- tailles différentes ;
- apparences différentes ;
- coiffures différentes ;
- vêtements adaptés ;
- expressions différentes ;
- mouvements naturels.

Respecter les amplitudes articulaires humaines.

Animer correctement :

- tête ;
- yeux ;
- bouche ;
- nuque ;
- épaules ;
- bras ;
- poignets ;
- doigts ;
- buste ;
- jambes ;
- genoux ;
- chevilles ;
- pieds.

Prévoir la synchronisation labiale avec les dialogues.

Chaque personnage doit disposer d'un état comportemental
individuel.

Pour les grandes cabines, prévoir des optimisations :

- niveaux de détail ;
- animation à fréquence variable ;
- désactivation des animations non visibles ;
- mutualisation des ressources ;
- optimisation des textures ;
- chargement progressif.

Ne pas réduire arbitrairement le nombre de passagers
pour masquer un problème de performances.

Évaluer les modèles sur PC et smartphone.

============================================================
8. MOTEUR COMPORTEMENTAL DES PERSONNAGES
============================================================

Un nouveau modèle 3D ne suffit pas.

Créer ou renforcer un moteur comportemental synchronisé
avec le moteur physique et opérationnel.

Les personnages doivent réagir aux conditions :

- normales ;
- météorologiques ;
- physiques ;
- opérationnelles ;
- techniques ;
- émotionnelles ;
- environnementales.

Prévoir notamment :

- position assise ;
- position debout ;
- déplacement ;
- conversation ;
- sommeil ;
- attention ;
- inquiétude ;
- surprise ;
- gestes de protection ;
- utilisation d'un équipement ;
- demande d'assistance ;
- réactions aux annonces ;
- réactions aux alarmes.

Adapter les réactions aux rôles :

- passager ;
- pilote ;
- copilote ;
- personnel navigant ;
- instructeur ;
- personnel au sol.

Éviter que tous les personnages effectuent
exactement les mêmes mouvements simultanément.

Les réactions doivent correspondre à la situation
et aux informations réellement disponibles.

============================================================
9. RÉACTIONS AUX TURBULENCES ET AUX MOUVEMENTS
============================================================

Les occupants doivent réagir aux mouvements calculés
de l'aéronef.

Prendre en compte :

- accélérations ;
- décélérations ;
- tangage ;
- roulis ;
- lacet ;
- inclinaison ;
- turbulence ;
- freinage ;
- vibrations ;
- contraintes liées aux sièges ;
- état des ceintures.

Les réactions corporelles doivent être cohérentes.

Un passager ne doit pas conserver une posture
absolument immobile pendant des mouvements violents.

Un personnage attaché ne doit pas se comporter
comme un personnage libre de ses mouvements.

Respecter les contraintes des sièges et de la cabine.

Ne pas générer d'animations excessives ou arbitraires.

Toutes les réactions doivent être liées à des paramètres
effectivement présents dans l'état de simulation.

============================================================
10. CONSIGNES DE SÉCURITÉ AVANT DÉCOLLAGE
============================================================

Avant le décollage, une hôtesse de l'air ou un steward
doit se placer dans l'allée, face aux passagers.

Sur les grandes cabines, prévoir plusieurs membres
du personnel navigant lorsque la configuration le justifie.

Créer une véritable démonstration de sécurité.

Présenter, selon les équipements applicables :

- ceinture ;
- masque à oxygène ;
- gilet de sauvetage ;
- issues de secours ;
- bagages cabine ;
- appareils électroniques ;
- consignes de sécurité avant décollage.

Les démonstrations doivent être animées et accompagnées
d'annonces vocales audibles.

Synchroniser les gestes avec les explications.

Les personnages doivent réellement manipuler
les équipements présentés.

Les passagers doivent pouvoir :

- orienter leur regard ;
- écouter ;
- réagir naturellement ;
- respecter les consignes.

La démonstration doit être synchronisée avec :

- préparation cabine ;
- checklists ;
- état opérationnel ;
- progression du parcours.

Ne pas faire apparaître cette séquence dans une phase
de vol incompatible.

Respecter les procédures documentées de chaque
configuration d'aéronef.

Traduire les annonces dans toutes les langues disponibles.

============================================================
11. DÉPRESSURISATION ET MASQUES À OXYGÈNE
============================================================

ANOMALIE :

Une dépressurisation peut être déclenchée dans le simulateur
sans conséquence visuelle réaliste dans la cabine.

Créer une séquence 3D complète.

Lorsque les conditions de déclenchement documentées
sont effectivement satisfaites :

- ouvrir les compartiments de masques ;
- faire descendre les masques ;
- représenter les tuyaux ;
- représenter les réactions des passagers ;
- animer leur saisie ;
- positionner correctement les masques sur les visages ;
- représenter leur maintien.

Le masque doit être correctement ancré au visage
et couvrir les zones appropriées.

Respecter les variations morphologiques.

Les mains ne doivent pas traverser les visages
ou les équipements.

Les masques ne doivent pas apparaître instantanément
sur les personnages sans animation intermédiaire.

Prévoir les réactions appropriées :

- personnel navigant ;
- pilote ;
- copilote ;
- passagers ;
- personnes nécessitant une assistance.

Synchroniser :

- système de pressurisation ;
- altitude cabine ;
- état du système d'oxygène ;
- alarmes ;
- annonces ;
- instruments ;
- checklists ;
- parcours ;
- animations ;
- module FIS.

Ne pas déclencher arbitrairement les masques à la seule
apparition du mot « dépressurisation ».

Utiliser les conditions de fonctionnement documentées
du système effectivement représenté.

Les équipements d'oxygène du cockpit et de la cabine
doivent respecter leurs particularités propres.

============================================================
12. IDENTIFICATION INTERACTIVE DES PERSONNAGES
============================================================

Dans tous les parcours :

UN CLIC OU TAP SUR UN PERSONNAGE
    -> affichage de son nom dans une bulle.

Cela concerne les personnages :

- dans la cabine ;
- dans le cockpit ;
- sur une passerelle ;
- dans un terminal ;
- dans un bâtiment ;
- sur le tarmac ;
- dans les zones d'embarquement ;
- dans tous les autres environnements.

Chaque personnage doit disposer d'un identifiant
unique et persistant au sein de la session.

Synchroniser :

- identité ;
- nom ;
- prénom ;
- visage ;
- modèle 3D ;
- rôle ;
- numéro de siège ;
- emplacement ;
- état ;
- manifeste ;
- document de vol.

La bulle doit suivre le personnage sans masquer
les autres éléments de l'interface.

Elle doit rester utilisable sur PC et mobile.

============================================================
13. DOCUMENTS PASSAGERS ET PORTRAITS
============================================================

Dans les documents contenant la liste des passagers :

Un clic ou tap sur le NOM DU PASSAGER doit permettre
d'afficher son visage dans une case dédiée lorsqu'il
est déjà installé dans l'aéronef.

Afficher notamment :

- portrait correspondant au personnage ;
- nom ;
- prénom ;
- numéro de siège ;
- état d'embarquement.

Ne pas afficher un visage aléatoire différent
du personnage réellement présent.

Si le passager n'est pas encore installé :

Afficher son état réel, par exemple :

- en attente ;
- en cours d'embarquement ;
- absent ;
- non encore installé.

Le portrait pourra être obtenu à partir du même
modèle 3D ou d'une représentation cohérente associée
de manière persistante à son identité.

============================================================
14. INTERACTIONS HUMORISTIQUES AVEC LES PASSAGERS
============================================================

Ajouter un mode d'interaction humoristique optionnel.

Un clic ou tap sur une zone corporelle non intime
d'un personnage déclenche une réaction.

Conserver un compteur indépendant pour chaque personnage.

PREMIER CLIC OU TAP :

Femme :
« Oh, c'est quoi ?! »

Homme :
« Mais c'est quoi qui me touche ? »

DEUXIÈME CLIC OU TAP :

« C'est pas normal ! C'est quoi ce pic sur moi ?
Il y a un insecte dans cet avion ?!
Bizarre, je ne comprends pas ! »

TROISIÈME CLIC OU TAP :

« Ahhh, il y a un problème, on me touche !
Hôtesse ! Hôtesse ! Vous savez ce qui se passe ? »

QUATRIÈME CLIC OU TAP :

« Aaahhh, c'est l'élève de Cockpit School !
Derrière son écran, il vous embête ! Hahaha ! »

Prévoir :

- expressions faciales ;
- mouvements de la tête ;
- gestes naturels ;
- orientation du regard ;
- synchronisation labiale ;
- réactions éventuelles du personnel navigant ;
- traduction des dialogues ;
- délai entre interactions ;
- arrêt ou réinitialisation de la séquence.

Distinguer :

- clic d'identification ;
- interaction humoristique.

Ne pas déclencher les réactions humoristiques
lorsque l'utilisateur souhaite uniquement consulter
l'identité du personnage.

Ce mode doit être désactivable.

Il ne doit pas perturber :

- procédures critiques ;
- situations d'urgence ;
- évaluations ;
- opérations de sécurité ;
- dialogues opérationnels.

============================================================
15. PAYSAGE EN MOUVEMENT DEPUIS LES HUBLOTS
============================================================

ANOMALIE :

L'environnement extérieur n'est pas correctement visible
depuis certains hublots.

Tous les hublots doivent permettre une vision cohérente
de l'environnement extérieur.

Représenter :

- relief ;
- villes ;
- routes ;
- montagnes ;
- océans ;
- aéroports ;
- pistes ;
- nuages ;
- précipitations ;
- lumière ;
- soleil ;
- nuit ;
- paysage réel ou environnement géographique modélisé.

Le paysage doit évoluer en fonction de :

- latitude ;
- longitude ;
- altitude ;
- vitesse ;
- cap ;
- trajectoire ;
- inclinaison ;
- conditions météorologiques ;
- heure simulée.

Le rendu doit correspondre au siège et au côté de
l'aéronef depuis lesquels l'utilisateur regarde.

Ne pas utiliser un paysage statique simulant
artificiellement le mouvement.

Le hublot doit constituer une véritable ouverture
vitrée sur l'environnement 3D extérieur ou une
représentation synchronisée équivalente.

La vue depuis la cabine, la caméra extérieure et la
carte doivent représenter la même situation.

============================================================
16. COHÉRENCE DES ANNONCES VOCALES
============================================================

ANOMALIE CONSTATÉE :

Une annonce normale de début de descente est diffusée
alors qu'une alerte STALL est active et que l'aéronef
se trouve dans une situation critique.

Cela ne doit plus se produire.

Créer ou renforcer un gestionnaire central
des communications et de leurs priorités.

Les annonces doivent dépendre :

- phase de vol effective ;
- état physique ;
- état des systèmes ;
- alertes ;
- panne ;
- météo ;
- état opérationnel ;
- destination active ;
- progression du parcours.

Toute annonce programmée doit être vérifiée
avant sa diffusion.

Si la situation a changé :

- suspendre ;
- reporter ;
- annuler ;
- remplacer l'annonce si nécessaire.

Ne pas diffuser automatiquement une annonce
simplement parce qu'un délai est écoulé.

============================================================
17. PRIORITÉS DES COMMUNICATIONS
============================================================

Créer une hiérarchie contextuelle des communications.

P1 :
Alertes critiques et situations d'urgence.

P2 :
Communications opérationnelles prioritaires.

P3 :
Consignes de sécurité aux passagers.

P4 :
Annonces ordinaires du vol.

P5 :
Conversations secondaires et interactions humoristiques.

Cette hiérarchie constitue une architecture logicielle.

Elle doit être adaptée aux équipements et aux
procédures documentées.

Prévoir :

- gestion de la file d'attente ;
- interruption des annonces ;
- priorité audio ;
- annulation des messages devenus obsolètes ;
- reprise lorsque pertinente ;
- prévention des répétitions ;
- prévention des contradictions.

Les communications importantes doivent toujours
rester intelligibles.

============================================================
18. ATTRIBUTION CORRECTE DES ALERTES
============================================================

NOUVELLE ANOMALIE DE LA DERNIÈRE CAPTURE :

Le message « Stall, stall » apparaît sous :

« Contrôle aérien — radio »

Corriger impérativement cette attribution.

Une alerte embarquée ne doit pas être présentée comme
un message provenant automatiquement de la tour
de contrôle.

Identifier précisément les sources des messages :

- système embarqué ;
- alarme sonore ;
- PFD ;
- GPWS/TAWS ;
- ECAM ;
- EICAS ;
- pilote ;
- copilote ;
- personnel navigant ;
- ATC ;
- instructeur ;
- passager.

Ne pas fournir au contrôle aérien des informations
internes au cockpit auxquelles il n'a pas normalement
accès.

Chaque communication enregistrée doit comporter :

- identifiant ;
- source ;
- rôle ;
- catégorie ;
- priorité ;
- heure ;
- contexte ;
- contenu ;
- destination éventuelle.

Les messages doivent être correctement attribués
dans le module FIS.

============================================================
19. AUDIT CRITIQUE DU MOTEUR MÉTÉOROLOGIQUE
============================================================

ANOMALIE MAJEURE :

Lorsque de nombreuses conditions météorologiques
sont activées simultanément, l'aéronef poursuit
des mouvements répétitifs en spirale.

Les phénomènes sélectionnés semblent parfois
incompatibles ou insuffisamment couplés au moteur
physique.

Créer une véritable validation de cohérence.

Distinguer :

- phénomènes compatibles ;
- phénomènes incompatibles au même endroit et au
  même instant ;
- phénomènes compatibles à des altitudes différentes ;
- phénomènes localisés ;
- phénomènes évolutifs ;
- phénomènes combinés.

La météo doit être représentée dans l'espace et le temps.

Ne pas considérer tous les phénomènes activés comme
présents uniformément autour de l'aéronef.

Évaluer les paramètres selon :

- position ;
- altitude ;
- température ;
- pression ;
- humidité ;
- vent ;
- précipitations ;
- structure atmosphérique.

Prévoir deux modes :

A. MÉTÉOROLOGIE PHYSIQUEMENT COHÉRENTE

Le système valide les combinaisons et les conditions.

B. MODE INSTRUCTEUR / TEST DE ROBUSTESSE

Permettre des conditions artificielles de test
clairement identifiées comme telles.

Dans ce mode, le moteur doit rester stable
informatiquement et produire une issue cohérente
avec les limites de ses modèles.

Ne pas présenter une combinaison artificielle
comme une situation météorologique naturelle vérifiée.

============================================================
20. COUPLAGE MÉTÉOROLOGIE ET PHYSIQUE DU VOL
============================================================

Les conditions météorologiques doivent avoir
des conséquences calculées.

Auditer leurs interactions avec :

- aérodynamique ;
- écoulement de l'air ;
- densité ;
- vitesse relative ;
- portance ;
- traînée ;
- stabilité ;
- accélérations ;
- moments ;
- gouvernes ;
- propulsion ;
- performances ;
- capteurs ;
- systèmes embarqués.

Respecter les unités et référentiels.

Éviter l'addition arbitraire de coefficients
sans justification physique.

Éviter les effets purement graphiques déconnectés
de l'état de vol.

Documenter les approximations utilisées.

Les calculs doivent être adaptés à la configuration
et au modèle de vol de l'aéronef.

============================================================
21. AUDIT DU COMPORTEMENT EN SPIRALE
============================================================

ANOMALIE CONFIRMÉE PAR PLUSIEURS CAPTURES :

L'aéronef continue de se déplacer en spirale
pendant une durée anormalement longue.

La carte affiche plusieurs boucles successives.

Des alertes STALL et SINK RATE sont actives.

Rechercher systématiquement les causes possibles :

- intégration temporelle incorrecte ;
- modification artificielle de l'altitude ;
- blocage de certaines variables ;
- limites numériques ;
- stabilisation involontaire ;
- corrections automatiques non justifiées ;
- réinitialisation périodique ;
- état du pilote automatique incohérent ;
- divergence entre moteur physique et animation ;
- divergence entre vitesse verticale et déplacement ;
- divergence entre géographie et scène 3D ;
- collision non détectée ;
- gestion incorrecte du temps accéléré ;
- comportement indépendant du moteur cartographique.

Ne pas présumer de la cause avant inspection du code.

Enregistrer des traces de diagnostic avant et après
chaque correction.

Ne pas simplement remplacer une spirale par
une animation prédéterminée d'accident.

============================================================
22. ABSENCE D'ISSUE PHYSIQUE COHÉRENTE
============================================================

ANOMALIE :

L'aéronef semble artificiellement indestructible
malgré des conditions critiques prolongées.

Sur les captures, on observe notamment :

- alertes de décrochage ;
- alertes de descente ;
- conditions météorologiques extrêmes ;
- indications de défaillances ;
- vitesses verticales importantes ;
- perte d'altitude ;
- trajectoires répétitives.

L'objectif est de corriger les incohérences du moteur.

Ne pas imposer un crash automatique après une durée
arbitraire.

Une météo extrême ne signifie pas automatiquement
qu'un accident doit survenir.

L'issue doit dépendre des données effectivement
calculées par le moteur physique.

Prévoir des états cohérents :

- vol normal ;
- vol perturbé ;
- vol dégradé ;
- perte de stabilité ;
- récupération ;
- situation d'urgence ;
- immobilisation ;
- impact ;
- fin de parcours.

Empêcher le maintien artificiel d'un aéronef en vol
lorsqu'une collision a effectivement été détectée.

Ne pas permettre à l'aéronef de traverser le relief
ou la surface de l'eau.

Respecter CORRESPONDANCES_LOIS_PHYSIQUES.md.

============================================================
23. COHÉRENCE DES ALTITUDES ET RÉFÉRENTIELS
============================================================

NOUVELLE OBSERVATION :

La dernière capture affiche des valeurs d'altitude
différentes dans le bloc de vol et dans la carte.

Cette différence peut être justifiée par des référentiels
distincts ou provenir d'une incohérence.

Il faut absolument le vérifier.

Distinguer clairement :

- altitude géométrique ;
- altitude barométrique ;
- altitude par rapport au niveau moyen de la mer ;
- hauteur au-dessus du terrain ;
- altitude indiquée ;
- altitude de référence du moteur 3D ;
- altitude cabine.

Vérifier :

- unités ;
- conversions ;
- pression de référence ;
- relief ;
- coordonnées ;
- transformations ;
- fréquence de mise à jour.

Lorsque deux valeurs représentent la même grandeur,
elles doivent rester synchronisées.

Lorsque deux valeurs représentent des grandeurs
différentes, elles doivent être clairement identifiées.

Ne pas utiliser une altitude de référence incorrecte
pour détecter les collisions.

============================================================
24. SYNCHRONISATION CARTES / PHYSIQUE / SCÈNES 3D
============================================================

La trajectoire cartographique doit être produite
à partir de la position réelle calculée.

Ne pas créer une trajectoire indépendante du mouvement
physique de l'aéronef.

Synchroniser :

- carte 2D ;
- carte 3D ;
- position de l'aéronef ;
- cap ;
- route ;
- vitesse ;
- altitude ;
- vitesse verticale ;
- caméra extérieure ;
- cockpit ;
- environnement visible ;
- météorologie ;
- module FIS.

Prévoir des vérifications automatiques de cohérence.

La carte doit représenter le même instant que
les données du cockpit.

La fréquence de rafraîchissement peut être différente,
mais les données doivent rester temporellement cohérentes.

============================================================
25. OCCUPANTS APRÈS UN ACCIDENT
============================================================

ANOMALIE CONSTATÉE :

Après un accident, les pilotes peuvent rester dans
leur posture assise initiale en flottant au-dessus
du terrain.

Corriger cette incohérence.

Auditer :

- l'ancrage des personnages ;
- la hiérarchie parent/enfant ;
- les matrices de transformation ;
- la relation avec les sièges ;
- les animations ;
- les états physiques ;
- les collisions ;
- la gravité ;
- la transition vers l'état après accident.

Les personnages ne doivent pas :

- flotter ;
- conserver des gestes normaux de pilotage ;
- apparaître arbitrairement hors de l'appareil ;
- traverser les structures ;
- conserver une animation incompatible avec l'événement.

Créer des comportements adaptés à la situation.

Prévoir, selon les états simulés :

- maintien dans l'environnement de l'aéronef ;
- interruption des activités normales ;
- évacuation lorsque possible ;
- assistance ;
- prise en charge par les secours.

Ne pas déterminer arbitrairement l'état médical
à partir d'un paramètre unique.

Utiliser un état indéterminé lorsque les informations
sont insuffisantes.

Privilégier des représentations non graphiques.

Synchroniser les états des occupants avec le module FIS.

============================================================
26. REPRÉSENTATION STRUCTURELLE APRÈS ACCIDENT
============================================================

Ne pas remplacer systématiquement l'aéronef accidenté
par un ensemble générique de cubes et cylindres.

Les structures modélisées doivent rester cohérentes
avec le modèle d'aéronef.

Distinguer les niveaux de dommages représentés :

- appareil intact ;
- immobilisation ;
- dommages localisés ;
- déformation ;
- détachement d'éléments ;
- immersion ;
- débris reconnaissables.

Ne pas déclencher systématiquement une destruction
totale lors de chaque impact.

Les conséquences doivent correspondre au modèle
physique disponible.

Documenter clairement les approximations.

Ne pas assimiler un effet graphique à une véritable
expertise mécanique ou structurelle.

============================================================
27. SYNCHRONISATION AVEC LE MODULE FIS
============================================================

Toutes les anomalies et les situations d'urgence
doivent alimenter le système FIS.

Enregistrer :

- événements horodatés ;
- conditions météorologiques ;
- trajectoire ;
- données avioniques ;
- paramètres physiques ;
- configurations ;
- actions du pilote ;
- réactions de l'équipage ;
- communications ;
- alarmes ;
- état des personnages ;
- état des équipements ;
- progression du parcours.

Conserver les données nécessaires à :

- analyse ;
- reconstitution ;
- identification des anomalies ;
- recherche des facteurs contributifs ;
- rapports pédagogiques ;
- recommandations ;
- bilan pour les futurs vols.

Lorsqu'un accident est effectivement détecté :

Ouvrir les fonctionnalités d'analyse déjà demandées
dans le chantier FIS.

Ne pas inventer une cause principale simplement
parce qu'une alerte a été affichée.

============================================================
28. CORRECTION DES SUPERPOSITIONS D'INTERFACE
============================================================

Sur la dernière capture, les boutons de caméra :

- POSTE ;
- HUBLOT ;
- MOTEUR ;
- VUE ;

se superposent à la carte météorologique et
à ses paramètres de configuration.

Corriger le placement de ces commandes.

Vérifier :

- carte ;
- radar ;
- checklist ;
- bloc de progression ;
- poste instructeur ;
- commandes de caméra ;
- annonces ;
- dialogues ;
- fenêtres d'analyse ;
- panneaux FIS.

Aucune superposition ne doit rendre des commandes
inaccessibles.

Prévoir :

- gestion centralisée des panneaux ;
- zones réservées ;
- déplacement ;
- redimensionnement ;
- réduction ;
- réouverture ;
- réinitialisation de disposition ;
- adaptation automatique aux dimensions de l'écran.

Appliquer à toutes les interfaces PC et mobile.

============================================================
29. ARCHITECTURE TECHNIQUE TRANSVERSALE
============================================================

Auditer et renforcer les modules suivants :

AircraftModel
AircraftConfiguration
FlightPhysics
WeatherEngine
AircraftSystems
AvionicsEngine
SceneManager
CameraManager
CharacterManager
CharacterAnimation
CharacterBehavior
PassengerManifest
CommunicationManager
AudioPriorityManager
ChecklistEngine
ScenarioEngine
FlightTelemetry
CollisionDetection
IncidentDetection
InvestigationManager
FlightRecorder
PanelManager

Les noms sont indicatifs.

Réutiliser les mécanismes existants lorsque pertinent.

Ne pas créer de modules redondants.

Créer des contrats de données partagés entre les modules.

Le moteur central doit être la source de vérité
pour les paramètres physiques simulés.

Les interfaces, instruments et personnages doivent
exploiter ces données selon leurs responsabilités.

============================================================
30. TESTS PHYSIQUES ET NUMÉRIQUES
============================================================

Créer des tests permettant de détecter les incohérences.

Vérifier notamment :

- conservation de la cohérence des unités ;
- intégration temporelle ;
- stabilité numérique ;
- concordance altitude/vitesse verticale ;
- concordance vitesse/position ;
- cohérence des accélérations ;
- cohérence de la trajectoire ;
- absence de réinitialisation artificielle ;
- cohérence des états avioniques ;
- détection des collisions ;
- réaction aux modifications météorologiques ;
- fonctionnement à différentes fréquences de rendu ;
- fonctionnement en temps réel ;
- fonctionnement en temps accéléré.

Créer des tests de non-régression reproductibles
à partir des anomalies constatées.

Utiliser des scénarios originaux de validation.

Documenter les résultats et les limitations du modèle.

Ne pas présenter une approximation du simulateur comme
une validation scientifique ou aéronautique complète.

============================================================
31. TESTS VISUELS DES AÉRONEFS
============================================================

Pour chaque appareil, contrôler :

- vue de face ;
- vue arrière ;
- vue latérale ;
- vue supérieure ;
- vue inférieure ;
- vue cockpit ;
- vue cabine ;
- vue hublot ;
- rotation à 360 degrés ;
- jour ;
- nuit ;
- pluie ;
- neige ;
- brouillard ;
- turbulence ;
- situation normale ;
- situation d'urgence ;
- état après accident ;
- opérations de secours.

Produire des captures AVANT / APRÈS.

Vérifier :

- géométrie ;
- proportions ;
- matériaux ;
- vitrages ;
- occultations ;
- position des équipements ;
- personnages ;
- collisions ;
- animations ;
- cohérence intérieure/extérieure.

============================================================
32. TESTS COMPORTEMENTAUX
============================================================

Tester :

- passager assis ;
- passager debout ;
- identification interactive ;
- affichage du nom ;
- affichage du portrait ;
- concordance avec le manifeste ;
- emplacement du personnage ;
- quatre niveaux de réactions humoristiques ;
- réactions faciales ;
- synchronisation labiale ;
- démonstration de sécurité ;
- utilisation des équipements ;
- dépressurisation ;
- masques à oxygène ;
- turbulences ;
- annonces ;
- communication prioritaire ;
- situation d'urgence ;
- interruption des animations normales ;
- comportement après événement.

Tester les interactions sur PC et smartphone.

Les résultats doivent être cohérents avec
l'état de simulation.

============================================================
33. RÉFÉRENCES VISUELLES DE TRAVAIL
============================================================

Utiliser des références publiques et légalement
exploitables pour améliorer :

- modèles d'aéronefs ;
- cabines ;
- cockpits ;
- sièges ;
- vitrages ;
- écrans ;
- personnages articulés ;
- démonstrations de sécurité ;
- masques à oxygène.

Utiliser les captures fournies par l'utilisateur
comme preuves des anomalies à corriger.

Pour les nouveaux modèles humains, étudier :

- modèles articulés originaux ;
- ressources sous licences compatibles ;
- animations réutilisables autorisées ;
- outils de rigging ;
- bibliothèques d'animations.

Documenter les licences.

Ne pas acheter de ressources payantes
sans autorisation préalable.

============================================================
34. REGISTRE DES OBSERVATIONS
============================================================

Créer ou compléter le registre :

OBS-01 :
Modèles d'aéronefs, postures après accident,
transparence du fuselage et géométrie cockpit.

OBS-02 :
Cabines, sièges, écrans individuels et éclairage.

OBS-03 :
Dépressurisation et masques à oxygène.

OBS-04 :
Démonstration de sécurité avant décollage.

OBS-05 :
Identification interactive des personnages.

OBS-06 :
Réactions humoristiques aux clics et taps.

OBS-07 :
Paysage extérieur en mouvement depuis les hublots.

OBS-08 :
Incohérence des annonces avec les phases de vol.

OBS-09 :
Incohérence du moteur physique et météorologique.

OBS-10 :
Étude et intégration de modèles 3D humains articulés.

OBS-11 :
Réactions physiques et émotionnelles des occupants.

OBS-12 :
Absence d'issue physique cohérente dans une situation
critique prolongée.

OBS-13 :
Attribution incorrecte des alarmes au contrôle aérien.

OBS-14 :
Vérification des altitudes et des référentiels.

OBS-15 :
Trajectoires répétitives et concordance cartographique.

OBS-16 :
Superposition des commandes de caméra sur la carte.

Pour chaque observation, renseigner :

- description ;
- capture associée ;
- cause constatée dans le code ;
- périmètre ;
- gravité ;
- solution ;
- fichiers modifiés ;
- tests ;
- résultats ;
- limitations ;
- commit ;
- statut.

============================================================
35. ORDRE DE TRAITEMENT RECOMMANDÉ
============================================================

Prioriser les anomalies qui compromettent
la cohérence générale du simulateur.

LOT A :
Audit de l'existant et reprise des travaux.

LOT B :
Moteur physique, altitudes, référentiels et collisions.

LOT C :
Couplage météorologique et comportement de vol.

LOT D :
Synchronisation cartes, instruments et scènes 3D.

LOT E :
Gestion des annonces et attribution des communications.

LOT F :
Correction structurelle des aéronefs et vitrages.

LOT G :
Amélioration des cockpits et cabines.

LOT H :
Modèles humains articulés et moteur comportemental.

LOT I :
Consignes de sécurité et démonstrations.

LOT J :
Dépressurisation et masques à oxygène.

LOT K :
Identification des personnages et portraits.

LOT L :
Interactions humoristiques.

LOT M :
Paysages visibles depuis les hublots.

LOT N :
États des personnages après accident et module FIS.

LOT O :
Correction transversale des interfaces.

LOT P :
Tests et audit final.

Cet ordre constitue une proposition technique.

Les dépendances et les travaux précédemment engagés
peuvent imposer un ajustement.

Ne supprimer aucune demande.

============================================================
36. CRITÈRES D'ACCEPTATION
============================================================

Ne considérer aucun lot terminé sans preuve.

Un lot est validé lorsque :

- les fonctionnalités demandées sont implémentées ;
- les tests disponibles sont exécutés ;
- les différences sont contrôlées ;
- les régressions sont recherchées ;
- les limitations sont documentées ;
- les observations visuelles sont vérifiées lorsque possible ;
- les informations de suivi sont mises à jour.

Ne pas inventer :

- une validation visuelle non réalisée ;
- un test réussi non exécuté ;
- un niveau de fidélité non mesuré ;
- un pourcentage arbitraire ;
- une certification.

Pour les anomalies critiques, fournir les éléments
permettant de comparer le comportement avant et après.

============================================================
37. J3DS AI SYNC ET PASSATION
============================================================

Avant chaque intervention :

- vérifier l'état Git ;
- vérifier la branche ;
- lire les directives applicables ;
- préserver les modifications existantes.

Après chaque lot cohérent :

- contrôler les différences ;
- exécuter les tests ;
- actualiser les documents de suivi ;
- actualiser les documents de passation ;
- documenter les limitations ;
- effectuer les commits incrémentaux autorisés ;
- effectuer les push incrémentaux autorisés.

Ne jamais attendre la fin d'une longue session
pour sauvegarder les travaux.

Ne pas fusionner dans main.

Ne pas déployer en production.

Ne pas réécrire l'historique.

Ne pas supprimer de fonctionnalités sans autorisation.

Ne publier aucun secret.

Ne publier aucune attribution à Claude,
hors mentions légalement obligatoires.

Si une limite d'utilisation approche, préparer
une passation complète permettant la reprise
par un autre agent.

Terminer chaque cycle par :

F -> TF -> RF -> BIL -> JP -> JPGLOB

============================================================
38. OBJECTIF FINAL
============================================================

COCKPIT SCHOOL SIMULATOR PRO doit présenter :

- des aéronefs visuellement réalistes ;
- des intérieurs cohérents ;
- des cockpits fonctionnels ;
- des personnages articulés ;
- une anatomie crédible ;
- des réactions humaines contextualisées ;
- des conditions météorologiques cohérentes ;
- des comportements physiques calculés ;
- des communications correctement attribuées ;
- des annonces adaptées à la situation ;
- des checklists synchronisées ;
- des scènes 3D cohérentes ;
- des cartes synchronisées ;
- une gestion réaliste des incidents ;
- une mémoire persistante des parcours ;
- un système d'enquête et de retour d'expérience.

Le simulateur ne doit plus fonctionner comme
une juxtaposition d'animations et d'équipements
indépendants.

Tous les composants doivent représenter une même
situation physique, humaine, géographique,
météorologique et opérationnelle.

L'objectif est la fidélité pédagogique maximale
dans les limites documentées des modèles disponibles.

Ne pas prétendre que le simulateur constitue
un dispositif aéronautique certifié.

============================================================
GO IMPLEMENTATION — LOT CORRECTIF N°02
============================================================

Reprendre l'état réel du projet.

Préserver toutes les implémentations précédentes.

Intégrer les 16 observations au registre global.

Diagnostiquer les causes techniques avant de corriger.

Poursuivre les implémentations incrémentales.

Appliquer ces exigences à tous les aéronefs
et tous les parcours compatibles.

Ne pas se limiter à présenter un plan.

F -> TF -> RF -> BIL -> JP -> JPGLOB