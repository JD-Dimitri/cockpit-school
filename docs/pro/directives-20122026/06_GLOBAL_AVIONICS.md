COCKPIT SCHOOL SIMULATOR
GLOBAL AVIONICS FUNCTIONAL INTEGRATION

Cette demande est cumulative avec le GLOBAL REALISM AUDIT et toutes les exigences précédemment validées.

==================================================
1. RENDRE LE MCDU ENTIÈREMENT FONCTIONNEL
==================================================

Le MCDU ne doit plus être un simple équipement visuel.

Implémenter toutes les interactions correspondant au modèle d'aéronef et à sa configuration réelle.

Rendre fonctionnelles :
- les 6 touches de sélection de gauche : LSK 1L à 6L ;
- les 6 touches de sélection de droite : LSK 1R à 6R ;
- les touches alphabétiques ;
- les touches numériques ;
- les touches de navigation ;
- les touches de correction ;
- les touches de changement de page ;
- la zone de saisie SCRATCHPAD ;
- les messages d'information et d'erreur.

Les fonctions des touches LSK doivent changer dynamiquement selon la page affichée.

Aucun bouton ne doit être uniquement décoratif lorsqu'il correspond à une fonction effectivement disponible.

==================================================
2. PARAMÉTRAGE COMPLET DU VOL
==================================================

Implémenter, selon les capacités de l'équipement :

- identification du vol ;
- aéroport de départ ;
- aéroport de destination ;
- aéroport de dégagement ;
- position initiale ;
- route ;
- points de navigation ;
- pistes ;
- procédures de départ et d'arrivée ;
- altitude de croisière ;
- température ;
- vent ;
- Cost Index lorsque applicable ;
- masse de l'aéronef ;
- masse des passagers ;
- masse des bagages ;
- masse du fret ;
- masse sans carburant ;
- centrage ;
- quantité de carburant ;
- estimations de consommation ;
- données de performances ;
- estimations horaires.

Respecter les unités, les formats de saisie, les plages admissibles et les limitations propres à chaque appareil.

==================================================
3. FONCTIONNEMENT DES PAGES
==================================================

Rendre opérationnelles les pages et fonctions disponibles sur chaque équipement.

Pour les MCDU concernés, vérifier notamment :

- INIT ;
- PERF ;
- F-PLN ;
- DIR ;
- PROG ;
- DATA ;
- RAD NAV ;
- FUEL PRED ;
- SEC F-PLN ;
- ATC COMM ;
- MCDU MENU ;
- AIRPORT.

Permettre :
- la consultation ;
- la saisie ;
- la modification ;
- la suppression contrôlée ;
- la vérification des données ;
- la confirmation des modifications ;
- la navigation entre les pages.

Respecter le fonctionnement documenté du système réel.

Ne pas inventer des pages identiques pour tous les aéronefs.

==================================================
4. SYNCHRONISATION DE TOUS LES ÉQUIPEMENTS
==================================================

Le MCDU, le CDU ou l'équipement équivalent doit communiquer avec le moteur central de simulation.

Synchroniser les données pertinentes avec :

- PFD ;
- ND ;
- MFD ;
- ECAM ;
- EICAS ;
- FMS/FMC ;
- FCU ;
- MCP ;
- pilote automatique ;
- directeur de vol ;
- systèmes de navigation ;
- systèmes GPS ;
- systèmes inertiels ;
- radio-navigation ;
- système carburant ;
- instruments moteurs ;
- cartes 2D et 3D ;
- radar météorologique ;
- calculateurs de performances ;
- checklists ;
- parcours pédagogiques ;
- plan de vol ;
- communications de l'équipage ;
- communications ATC.

Uniquement lorsque ces équipements existent sur l'aéronef concerné et que leurs interactions sont justifiées.

Exemple :
Une modification du plan de vol, correctement validée et activée, doit être répercutée sur les instruments et les représentations cartographiques concernés.

Ne jamais commander automatiquement le pilote automatique à partir d'une simple saisie non validée.

==================================================
5. SYNCHRONISATION AVEC LES PASSAGERS ET LE CHARGEMENT
==================================================

Les données de préparation du vol doivent correspondre à la situation simulée.

Tenir compte :
- du nombre réel de passagers embarqués ;
- des bagages ;
- du fret ;
- de la masse de l'équipage ;
- de la répartition des masses ;
- du carburant ;
- du centrage ;
- des limites structurelles et opérationnelles documentées.

Toute variation du chargement doit actualiser les calculs concernés.

Distinguer :
- données calculées ;
- données proposées ;
- données saisies ;
- données confirmées par l'équipage.

Ne pas modifier silencieusement les données validées dans le système de gestion du vol lorsque les procédures réelles exigent une nouvelle saisie ou confirmation.

==================================================
6. SYNCHRONISATION MÉTÉOROLOGIQUE
==================================================

Les paramètres météorologiques doivent alimenter les fonctions appropriées du système de gestion du vol.

Tenir compte :
- du vent ;
- de la température ;
- de la pression ;
- des prévisions en route ;
- des conditions de départ ;
- des conditions d'arrivée ;
- de l'état des pistes.

Recalculer les estimations concernées lorsque nécessaire.

Adapter les réactions de l'équipage, les informations ATC et les procédures pédagogiques.

Respecter les différences entre observations météorologiques, prévisions et données manuellement saisies.

==================================================
7. RESPECT DES PARTICULARITÉS DE CHAQUE AÉRONEF
==================================================

Ne pas installer artificiellement un MCDU Airbus identique dans tous les cockpits.

Auditer les équipements réellement présents sur chaque modèle :

AIRBUS :
- MCDU ou interface de gestion du vol propre à la configuration ;
- FMGS/FMS ;
- FCU ;
- ECAM ;
- PFD et ND.

BOEING :
- CDU ou interface équivalente ;
- FMC/FMS ;
- MCP ;
- EICAS lorsque applicable ;
- PFD et ND.

CESSNA ET AVIATION GÉNÉRALE :
- avionique conventionnelle ;
- Garmin G1000 ou autre système si réellement présent ;
- GPS ;
- instruments analogiques ou numériques ;
- systèmes de navigation propres à la configuration.

RAFALE ET AUTRES AÉRONEFS MILITAIRES :
- interface cohérente avec les informations publiquement documentées ;
- équipements adaptés au modèle ;
- aucune invention présentée comme une caractéristique réelle vérifiée.

Appliquer cette règle à tous les modèles actuellement présents et futurs.

==================================================
8. SYNCHRONISATION PILOTE / COPILOTE
==================================================

Lorsque plusieurs interfaces de gestion du vol existent :

- respecter les fonctions réelles de chaque unité ;
- synchroniser les données partagées ;
- préserver les affichages indépendants lorsqu'ils le sont réellement ;
- assurer la cohérence des paramètres confirmés ;
- représenter les éventuelles indisponibilités et dégradations documentées.

Respecter également les interactions entre les calculateurs et les différents écrans du cockpit.

==================================================
9. ÉTAT ÉLECTRIQUE ET TECHNIQUE DES ÉQUIPEMENTS
==================================================

Un équipement ne doit pas fonctionner indépendamment de l'état technique de l'aéronef.

Vérifier :
- alimentation électrique ;
- initialisation ;
- état des calculateurs ;
- disponibilité des systèmes ;
- état des capteurs ;
- défaillances simulées ;
- sources de données ;
- modes dégradés ;
- cohérence avec le scénario Cold & Dark.

Ne pas afficher arbitrairement un équipement opérationnel si ses conditions de fonctionnement ne sont pas réunies.

==================================================
10. MODE PÉDAGOGIQUE INTERACTIF
==================================================

Permettre à l'élève :

- de comprendre chaque paramètre ;
- d'obtenir une explication contextuelle ;
- de saisir lui-même les données ;
- de vérifier ses erreurs ;
- de comprendre les conséquences de ses choix ;
- de constater les répercussions sur les instruments ;
- de recommencer un exercice ;
- de consulter un historique des modifications.

Prévoir des modes :
- démonstration ;
- apprentissage assisté ;
- exercice autonome ;
- évaluation.

Ne pas valider une étape simplement parce que le bouton correspondant a été pressé.

Vérifier la cohérence de la saisie et de l'état obtenu.

==================================================
11. AUDIT DE TOUS LES AUTRES ÉQUIPEMENTS
==================================================

Étendre cette demande à l'ensemble des équipements du simulateur.

Pour chaque bouton, écran, interrupteur, sélecteur,
molette, manette et instrument, vérifier :

- son existence réelle sur l'aéronef ;
- sa position ;
- sa fonction ;
- son état ;
- ses conditions de fonctionnement ;
- les données qu'il reçoit ;
- les données qu'il transmet ;
- ses interactions avec les autres équipements ;
- ses conséquences physiques ou opérationnelles ;
- sa cohérence avec les checklists ;
- sa cohérence avec les parcours.

Identifier systématiquement les équipements :
- purement décoratifs ;
- partiellement fonctionnels ;
- incorrectement synchronisés ;
- totalement fonctionnels ;
- non encore audités.

==================================================
12. ARCHITECTURE TECHNIQUE
==================================================

Construire ou renforcer un moteur central d'avionique.

Prévoir des adaptateurs spécifiques à chaque aéronef et configuration.

Ne pas dupliquer artificiellement l'intégralité des systèmes.

Séparer :
- logique métier ;
- état de simulation ;
- calculs physiques ;
- avionique ;
- données de navigation ;
- représentation visuelle ;
- interface responsive ;
- assistance pédagogique.

Respecter les formats et les unités utilisés par chaque équipement.

==================================================
13. VALIDATION
==================================================

Créer des tests unitaires, d'intégration et de bout en bout pour :

- les touches LSK ;
- le clavier ;
- les changements de page ;
- les saisies valides et invalides ;
- la confirmation des modifications ;
- le plan de vol ;
- la synchronisation des instruments ;
- les variations de chargement ;
- les variations météorologiques ;
- les états électriques ;
- les pannes simulées ;
- les changements de parcours ;
- les différents modèles d'aéronefs ;
- l'utilisation PC, tablette et smartphone.

S'appuyer sur des références constructeurs et des sources techniques autorisées.

Documenter les approximations et les limitations.

Ne jamais présenter le simulateur comme un équipement certifié ou homologué sans preuve officielle.

==================================================
14. DIRECTIVES DE DÉVELOPPEMENT
==================================================

Intégrer toutes ces exigences au GLOBAL REALISM AUDIT.

Respecter :
- AGENTS.md ;
- CORRESPONDANCES_LOIS_PHYSIQUES.md ;
- les documents de passation ;
- J3DS AI SYNC ;
- la branche de développement autorisée.

Préserver les fonctionnalités existantes.

Effectuer les corrections, tests, commits et push
incrémentaux autorisés.

Aucune fusion dans main.
Aucun déploiement en production.

F -> TF -> RF -> BIL -> JP -> JPGLOB