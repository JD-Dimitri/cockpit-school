COCKPIT SCHOOL SIMULATOR — CORRECTIONS UI ET SYNCHRONISATION MÉTÉOROLOGIQUE GLOBALE

Ces exigences sont cumulatives et concernent tous les modèles d'aéronefs, parcours et scénarios.

1. CORRECTION DU BLOC DE PROGRESSION DES ÉTAPES

Anomalies constatées :
- Titre de l'étape comprimé sur plusieurs lignes.
- Répartition incorrecte de l'espace horizontal.
- Chronomètre et informations temporelles occupant trop de place.
- Navigation entre les étapes partiellement masquée.
- Superposition du bloc sur les instruments du cockpit.

Corrections obligatoires :
- Réorganiser entièrement la disposition interne du bloc.
- Afficher le titre de l'étape sur une largeur suffisante.
- Positionner le chronomètre sur une ligne indépendante si nécessaire.
- Garantir la lisibilité de toutes les informations.
- Permettre le déplacement, le redimensionnement, la réduction et la réouverture du bloc.
- Ajouter une fonction de réinitialisation de sa position.
- Empêcher tout débordement hors de l'écran.
- Rendre accessibles toutes les étapes, y compris les 28 étapes du parcours concerné.
- Adapter automatiquement le bloc à la résolution de l'écran, au plein écran et au niveau de zoom.
- Ne pas réinitialiser la progression ou le chronomètre lors de la fermeture du bloc.

2. GESTION GLOBALE DES FENÊTRES

Créer un système transversal de gestion des fenêtres et panneaux permettant :
- d'éviter le chevauchement des blocs ;
- de préserver l'accessibilité des instruments ;
- de déplacer et redimensionner les panneaux ;
- de mémoriser leurs positions et dimensions ;
- de réduire les dialogues et blocs explicatifs ;
- de restaurer la disposition initiale ;
- de proposer une disposition dans des zones latérales dédiées.

Les dialogues du pilote, du copilote et de la tour de contrôle ne doivent jamais empêcher l'utilisation des instruments.

3. SYNCHRONISATION MÉTÉOROLOGIQUE GLOBALE

Toute modification d'un paramètre météorologique doit être propagée à l'ensemble du système de simulation.

Cela concerne notamment :
- le vent et les rafales ;
- la température ;
- la pression atmosphérique ;
- la visibilité ;
- les précipitations ;
- la couverture nuageuse ;
- le plafond nuageux ;
- les turbulences ;
- les orages ;
- le givrage ;
- l'état des pistes.

4. RÉACTIONS COORDONNÉES OBLIGATOIRES

À chaque changement météorologique pertinent, faire réagir de manière réaliste et synchronisée :

A. LE COCKPIT
- Instruments concernés.
- Radar météorologique.
- Alertes et avertissements justifiés.
- Performances de l'aéronef.
- Systèmes embarqués.
- Effets physiques extérieurs.
- Procédures et checklists applicables.

B. L'ÉQUIPAGE
- Pilote.
- Copilote.
- Personnel navigant commercial.
- Communications verbales.
- Analyse de la situation.
- Adaptation des décisions.
- Réactions physiques et comportementales.
- Coordination entre les membres de l'équipage.
- Information des passagers lorsque nécessaire.

C. LA TOUR DE CONTRÔLE ET LES SERVICES ATC
- Actualisation des informations météorologiques.
- Communications avec l'équipage.
- Informations sur l'état des pistes.
- Adaptation des autorisations lorsque nécessaire.
- Gestion du trafic selon les conditions.
- Cohérence avec les compétences et responsabilités de chaque service ATC.

D. LES AUTRES ACTEURS
- Passagers.
- Personnels au sol.
- Services aéroportuaires.
- Véhicules et équipements extérieurs.
- Autres aéronefs présents.

5. MOTEUR DE RÉACTION MÉTÉOROLOGIQUE

Mettre en place une architecture centralisée et événementielle.

Modification météo
    -> Actualisation de l'état météorologique
    -> Calcul des conséquences physiques
    -> Évaluation de la situation opérationnelle
    -> Réactions des instruments
    -> Réactions de l'équipage
    -> Réactions des services ATC
    -> Adaptation des procédures
    -> Actualisation des scènes 3D
    -> Journalisation des événements

Les réactions doivent dépendre :
- du modèle d'aéronef ;
- de ses équipements ;
- de sa position géographique ;
- de la phase de vol ;
- de la situation opérationnelle ;
- des conditions météorologiques locales ;
- des limitations applicables ;
- du rôle et des informations disponibles pour chaque acteur.

Ne pas déclencher artificiellement une alerte ou une communication lorsque la variation météorologique ne le justifie pas.

Éviter les dialogues répétitifs, contradictoires ou déconnectés de la situation réelle.

6. PÉRIMÈTRE

Application obligatoire dans TOUS les parcours,
TOUS les scénarios,
TOUS les modèles d'aéronefs,
TOUTES les phases de vol,
TOUS les environnements 3D.

Aucune correction limitée au scénario actuellement affiché.

7. VALIDATION

Tester systématiquement :
- les changements météorologiques pendant une étape ;
- les changements pendant les transitions ;
- la cohérence cockpit / équipage / ATC ;
- la cohérence des instruments avec la météo ;
- les communications vocales ;
- la disposition des blocs à différentes résolutions ;
- le plein écran ;
- les déplacements et redimensionnements des panneaux ;
- la conservation de la progression pédagogique.

Respecter les fonctionnalités existantes, AGENTS.md,
CORRESPONDANCES_LOIS_PHYSIQUES.md et J3DS AI SYNC.

Vérifier la branche autorisée avant toute intervention.
Effectuer les tests, commits et push incrémentaux autorisés.
Aucune fusion dans main.
Aucun déploiement en production.

F -> TF -> RF -> BIL -> JP -> JPGLOB