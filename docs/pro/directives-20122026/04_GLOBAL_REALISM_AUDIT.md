COCKPIT SCHOOL SIMULATOR
AUDIT GLOBAL DE FIDÉLITÉ À LA RÉALITÉ
REALISM & GLOBAL CONSISTENCY AUDIT

Cette demande est cumulative avec toutes les exigences précédemment validées.

L'objectif n'est plus uniquement de corriger les anomalies signalées par l'utilisateur, mais de rechercher systématiquement toutes les incohérences du simulateur, de les documenter, de les corriger et de vérifier que chaque correction s'applique à l'ensemble du projet.

==================================================
1. CORRECTION DU RENDU DE LA NEIGE ET DES PRÉCIPITATIONS
==================================================

Anomalie constatée :
La neige présente une délimitation géométrique verticale artificielle et ne se répartit pas naturellement dans l'environnement visible depuis le cockpit.

Identifier la véritable origine technique du problème avant toute correction.

Examiner notamment :
- les volumes d'émission des particules ;
- les plans de découpage ;
- les masques de rendu ;
- les shaders ;
- les limites du champ visuel ;
- les collisions ;
- les couches de rendu ;
- la transparence des vitres ;
- les coordonnées locales et mondiales ;
- les transitions entre intérieur et extérieur.

Exigences :

- Supprimer les limites géométriques visibles et artificielles.
- Représenter les précipitations dans un volume tridimensionnel cohérent.
- Respecter la profondeur, la perspective et les occultations.
- Adapter la trajectoire des flocons au vent et à la gravité.
- Adapter leur densité et leur apparence aux conditions météorologiques.
- Assurer la continuité visuelle lors des mouvements de caméra.
- Éviter les particules traversant le fuselage, les vitres, le toit et les parois.
- Distinguer les précipitations extérieures des dépôts sur les vitres.
- Gérer la neige, la pluie, la grêle, le brouillard et leurs transitions.
- Adapter les effets aux températures et aux surfaces.
- Préserver les performances sans sacrifier la cohérence visuelle.

Appliquer ces corrections à toutes les vues intérieures et extérieures, tous les cockpits, tous les aéronefs, tous les bâtiments et tous les parcours.

==================================================
2. SOURCE DE VÉRITÉ COMMUNE
==================================================

Auditer l'architecture existante.

Identifier toutes les données dupliquées, statiques, contradictoires ou uniquement décoratives.

Mettre en place ou renforcer un état central de simulation intégrant :

- modèle et configuration de l'aéronef ;
- état des systèmes embarqués ;
- position géographique ;
- altitude ;
- vitesse ;
- orientation ;
- phase de vol ;
- trajectoire ;
- météo locale et météo prévue ;
- conditions de visibilité ;
- état des pistes ;
- trafic aérien et terrestre ;
- nombre de passagers ;
- liste des passagers ;
- occupation réelle des sièges ;
- équipage ;
- bagages ;
- fret ;
- masse et centrage ;
- carburant ;
- autonomie estimée ;
- état technique ;
- événements imprévus ;
- temps réel et temps simulé ;
- progression pédagogique.

Tous les modules doivent lire et actualiser les informations à partir de cette source commune selon leurs responsabilités.

Interdire les données contradictoires entre les différentes interfaces.

==================================================
3. SYNCHRONISATION INTÉGRALE DES CHECKLISTS
==================================================

Toutes les checklists doivent être adaptées au contexte réel de la simulation.

Tenir compte :
- du modèle et de la configuration de l'aéronef ;
- de la phase de vol ;
- de l'état réel des systèmes ;
- des conditions météorologiques ;
- des conditions de piste ;
- des événements imprévus ;
- des limitations opérationnelles ;
- de la masse et du centrage ;
- des passagers, bagages et du fret ;
- des procédures documentées applicables.

Distinguer :
- checklists normales ;
- procédures complémentaires ;
- procédures anormales ;
- procédures d'urgence.

Ne pas inventer de procédures aéronautiques.

Ne pas modifier arbitrairement l'ordre ou le contenu des checklists officielles.

Lorsque les conditions changent, identifier les procédures supplémentaires réellement nécessaires.

Une case ne doit pas être considérée comme validée simplement parce qu'elle a été affichée ou parce qu'une animation s'est terminée.

Vérifier la satisfaction des conditions correspondantes lorsque celles-ci sont modélisées.

==================================================
4. SYNCHRONISATION INTÉGRALE DES PARCOURS
==================================================

Tous les parcours doivent évoluer conformément à l'état de la simulation.

Exemples :
- modification météorologique ;
- retard d'un passager ;
- changement de piste ;
- incident technique ;
- embarquement incomplet ;
- impossibilité opérationnelle ;
- modification du trafic ;
- changement de destination ;
- déroutement ;
- interruption ou report d'une opération.

Ne pas imposer un déroulement linéaire lorsqu'une situation réelle nécessite une adaptation.

Prévoir des embranchements conditionnels documentés.

Respecter les transitions visuelles déjà demandées entre les étapes.

Garantir la persistance de l'état lors d'un retour en arrière, d'un changement de vue ou d'une interruption.

==================================================
5. SYNCHRONISATION DES PASSAGERS
==================================================

Le nombre de passagers doit correspondre simultanément :

- à la liste des passagers ;
- au nombre de personnages embarqués ;
- aux sièges occupés ;
- aux données d'embarquement ;
- aux informations de l'équipage ;
- aux bagages enregistrés et aux bagages cabine ;
- aux données de masse et de centrage ;
- aux procédures concernées.

Prévoir notamment :
- passagers absents ;
- passagers retardataires ;
- changements de sièges ;
- sièges libres ;
- enfants et nourrissons selon les configurations autorisées ;
- personnes nécessitant une assistance ;
- interruption de l'embarquement ;
- débarquement ;
- correspondances ;
- incidents à bord.

Aucun passager fictivement comptabilisé sans cohérence entre les différents modules.

Ne jamais dépasser les capacités réelles documentées de la configuration utilisée.

==================================================
6. SYNCHRONISATION DES CARTES ET INSTRUMENTS
==================================================

Toutes les représentations doivent correspondre à la même situation géographique, météorologique et temporelle.

Vérifier :
- carte 2D ;
- carte 3D ;
- radar météorologique ;
- représentation verticale de la météo ;
- instruments du cockpit ;
- trajectoire ;
- représentation des aéroports ;
- pistes ;
- voies de circulation ;
- relief ;
- obstacles ;
- trafic ;
- positions des véhicules ;
- vues extérieures ;
- paysage visible depuis les hublots.

La représentation radar doit respecter les capacités et limites du système modélisé et ne pas afficher arbitrairement tous les phénomènes météorologiques.

Un changement effectué dans un module doit être propagé aux autres modules concernés.

==================================================
7. COHÉRENCE MÉTÉOROLOGIQUE ET OPÉRATIONNELLE
==================================================

Toute variation météorologique pertinente doit entraîner des conséquences appropriées dans :

- le cockpit ;
- les instruments ;
- l'équipage ;
- les communications ;
- les services ATC ;
- les checklists ;
- les parcours ;
- les scènes 3D ;
- les comportements humains ;
- les performances de l'aéronef ;
- les conditions de roulage ;
- la préparation du vol ;
- les décisions opérationnelles.

Les réactions doivent correspondre à la phase de vol, aux équipements disponibles, à la gravité de la situation et aux responsabilités de chaque acteur.

Ne pas générer systématiquement une alerte ou une modification de procédure si les conditions ne le justifient pas.

==================================================
8. AUDIT PHYSIQUE INTÉGRAL
==================================================

Lire et respecter CORRESPONDANCES_LOIS_PHYSIQUES.md.

Auditer les mécanismes concernant :

- gravité ;
- masse ;
- inertie ;
- accélération ;
- aérodynamique ;
- portance ;
- traînée ;
- propulsion ;
- pression ;
- température ;
- densité de l'air ;
- frottements ;
- adhérence ;
- freinage ;
- vent ;
- précipitations ;
- collisions ;
- déformations ;
- éclairage ;
- propagation sonore ;
- mouvements des personnages ;
- interactions avec les objets ;
- contact des pieds avec le sol.

Vérifier les unités, les conversions, les référentiels et les calculs.

Identifier les approximations physiques existantes et déterminer leur impact pédagogique.

Documenter les phénomènes non encore modélisés.

==================================================
9. AUDIT VISUEL INTÉGRAL
==================================================

Examiner toutes les scènes 3D et interfaces.

Rechercher :
- géométries incorrectes ;
- textures incohérentes ;
- proportions erronées ;
- personnages déformés ;
- mains anormalement pliées ;
- pieds enfoncés dans le sol ;
- objets traversant les surfaces ;
- sièges mal positionnés ;
- vitres opaques ou incorrectes ;
- particules géométriquement découpées ;
- ombres incohérentes ;
- animations répétitives ;
- trajectoires impossibles ;
- changements brutaux de position ;
- différences injustifiées entre vues intérieures et extérieures ;
- panneaux explicatifs mal positionnés ;
- instruments masqués par l'interface.

Corriger les causes communes plutôt que multiplier les corrections locales.

==================================================
10. AUDIT SONORE
==================================================

Vérifier :
- intelligibilité des communications ;
- voix du pilote et du copilote ;
- communications ATC ;
- annonces en cabine ;
- bruit des moteurs ;
- vent ;
- précipitations ;
- environnement aéroportuaire ;
- bruits des équipements ;
- variation des sons selon la position du personnage ;
- différences entre intérieur et extérieur ;
- fonctionnement du mode casque.

Les communications importantes doivent rester intelligibles, avec ou sans casque.

Synchroniser les sons avec les événements réels de la simulation.

==================================================
11. AUDIT TEMPOREL ET GÉOGRAPHIQUE
==================================================

Vérifier :
- date et heure ;
- fuseaux horaires ;
- temps réel ;
- temps accéléré ;
- durée des étapes ;
- durée des vols ;
- distances ;
- horaires d'arrivée estimés ;
- consommation de carburant ;
- mouvements des aéronefs ;
- position du soleil ;
- alternance jour/nuit ;
- évolution météorologique.

Interdire les incohérences résultant du mélange entre temps réel et temps simulé.

Identifier clairement les données réelles, les données simulées et les données estimées.

Ne pas présenter une météo simulée comme une observation météorologique réelle.

==================================================
12. AUDIT DE FIDÉLITÉ PAR AÉRONEF
==================================================

Pour chaque modèle d'aéronef, vérifier séparément :

- dimensions ;
- géométrie extérieure ;
- configuration intérieure ;
- cockpit ;
- instruments ;
- commandes ;
- capacités ;
- performances ;
- systèmes ;
- comportement au sol ;
- comportement en vol ;
- procédures ;
- équipage ;
- capacité passagers ;
- limitations ;
- interactions avec l'environnement.

S'appuyer sur des références techniques fiables, documentées et légalement utilisables.

Ne pas appliquer les caractéristiques d'un aéronef à un autre sans justification.

==================================================
13. MATRICE DE TRAÇABILITÉ GLOBALE
==================================================

Créer une matrice recensant :

- chaque aéronef ;
- chaque scénario ;
- chaque parcours ;
- chaque étape ;
- chaque checklist ;
- chaque environnement ;
- chaque système ;
- chaque événement météorologique ;
- chaque anomalie constatée ;
- les références utilisées ;
- les corrections apportées ;
- les tests réalisés ;
- les résultats ;
- les limitations restantes.

Pour chaque anomalie, indiquer :

ID
DESCRIPTION
CAUSE IDENTIFIÉE
PÉRIMÈTRE
GRAVITÉ
RÉFÉRENCE
CORRECTION
TEST
RÉSULTAT
STATUT

==================================================
14. TESTS DE COHÉRENCE ET DE NON-RÉGRESSION
==================================================

Créer ou compléter des tests vérifiant notamment :

- modification météo en cours de parcours ;
- modification du nombre de passagers ;
- modification du chargement ;
- modification de la configuration de l'aéronef ;
- synchronisation des checklists ;
- cohérence des cartes ;
- cohérence des instruments ;
- communications équipage et ATC ;
- comportement des personnages ;
- collisions ;
- rendu des précipitations ;
- transitions entre étapes ;
- changement de caméra ;
- reprise d'une simulation interrompue ;
- persistance des données ;
- fonctionnement multilingue.

Prévoir des scénarios combinant plusieurs changements simultanés.

Réaliser les validations visuelles lorsque l'environnement technique le permet.

Ne jamais présenter un test non exécuté comme réussi.

==================================================
15. ÉVALUATION DE LA FIDÉLITÉ À LA RÉALITÉ
==================================================

Évaluer chaque domaine selon une échelle documentée de 0 à 100 :

- fidélité physique ;
- fidélité aérodynamique ;
- fidélité météorologique ;
- fidélité des aéronefs ;
- fidélité des cockpits ;
- fidélité des procédures ;
- fidélité des communications ;
- fidélité opérationnelle ;
- fidélité humaine ;
- fidélité géographique ;
- fidélité temporelle ;
- fidélité visuelle ;
- fidélité sonore ;
- cohérence des données ;
- qualité pédagogique.

Distinguer :

NON AUDITÉ
NON CONFORME
PARTIELLEMENT CONFORME
CONFORME AUX CRITÈRES TESTÉS
EN ATTENTE DE VALIDATION EXPERTE

Ne pas attribuer arbitrairement des pourcentages.

Justifier chaque évaluation par des critères, des références et des résultats de tests.

Ne pas assimiler la fidélité visuelle à une validation aéronautique.

Ne pas prétendre que le simulateur est certifié ou homologué sans preuve officielle.

==================================================
16. STRATÉGIE D'IMPLÉMENTATION
==================================================

PHASE A : audit de l'existant.
PHASE B : identification des causes communes.
PHASE C : correction des incohérences prioritaires.
PHASE D : mutualisation des mécanismes.
PHASE E : synchronisation transversale.
PHASE F : tests de non-régression.
PHASE G : validation visuelle et pédagogique.
PHASE H : rapport de fidélité et limitations restantes.

Ne pas supprimer les fonctionnalités existantes.

Ne pas repartir de zéro sans justification et autorisation.

Préserver les acquis et intégrer progressivement les corrections.

==================================================
17. DIRECTIVES GIT ET SUIVI
==================================================

Lire AGENTS.md et tous les documents de passation.

Vérifier l'état Git et la branche de développement autorisée.

Appliquer J3DS AI SYNC.

Actualiser les documents de suivi après chaque lot fonctionnel.

Contrôler les différences.
Exécuter les tests disponibles.
Effectuer les commits et push incrémentaux autorisés.

Ne rien fusionner dans main.
Ne rien déployer en production.
Ne publier aucun secret.

Documenter les travaux afin de permettre leur reprise par un autre agent.

Terminer chaque cycle par :

F -> TF -> RF -> BIL -> JP -> JPGLOB

OBJECTIF FINAL :

Obtenir une simulation dont les composants ne fonctionnent plus comme des éléments indépendants, mais comme les représentations synchronisées d'une même situation aéronautique, physique, humaine, géographique et temporelle.