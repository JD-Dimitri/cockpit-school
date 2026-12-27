GO_CABIN_LIFE_TOTAL

PROJET : COCKPIT SCHOOL SIMULATOR

EXTENSION DE LA DIRECTIVE GO_GLOBAL_AVIATION_UNIVERSE.

01 — OBJECTIF

Implémenter intégralement la vie à bord des aéronefs.

Ne plus limiter la simulation intérieure aux sièges des passagers et au cockpit.

Reconstituer tous les espaces, équipements, activités humaines et services existant réellement à bord de chaque aéronef.

Cette directive s'applique à 100 % des aéronefs existants et futurs, selon leurs configurations réelles.

Un équipement absent d'un véritable aéronef ne doit pas être ajouté artificiellement.

02 — TOILETTES À BORD

Reconstituer en véritable 3D :

- Portes.
- Poignées.
- Verrouillage.
- Indicateurs libre/occupé.
- Cuvettes.
- Abattants.
- Lavabos.
- Robinets.
- Miroirs.
- Distributeurs de savon.
- Distributeurs de papier.
- Poubelles.
- Éclairage.
- Ventilation.
- Boutons d'appel du personnel navigant.

Rendre les équipements interactifs.

Simuler les bruits correspondants, notamment l'eau, la ventilation, les portes et les systèmes sanitaires.

Respecter l'intimité des occupants : aucune caméra ne doit observer un passager utilisant les toilettes.

03 — DÉPLACEMENTS VERS LES TOILETTES

Chaque passager doit pouvoir :

- Se lever.
- Quitter sa place.
- Se déplacer dans l'allée.
- Identifier une toilette disponible.
- Attendre si nécessaire.
- Entrer.
- Fermer la porte.
- Ressortir.
- Regagner sa place.

Gérer naturellement les files d'attente et les interactions avec les autres occupants.

Tenir compte des consignes de sécurité et des phases de vol.

04 — GALLEYS : ESPACES DE RESTAURATION

Reconstituer précisément les offices de restauration des aéronefs concernés.

Intégrer :

- Espaces de rangement.
- Compartiments réfrigérés, si présents.
- Fours.
- Machines à café.
- Bouilloires.
- Distributeurs d'eau.
- Chariots de restauration.
- Compartiments verrouillables.
- Espaces de préparation.
- Poubelles.
- Éclairage.
- Systèmes de verrouillage des équipements.

Respecter la position réelle des galleys selon l'aéronef et la configuration cabine.

05 — STOCKAGE ET GESTION DES MENUS

Créer une gestion numérique des stocks embarqués.

Chaque vol dispose d'un inventaire comprenant :

- Repas.
- Petits-déjeuners.
- Déjeuners.
- Dîners.
- Collations.
- Boissons chaudes.
- Boissons froides.
- Eau.
- Desserts.
- Menus végétariens.
- Menus halal.
- Menus casher.
- Menus pour enfants.
- Repas adaptés aux allergies et besoins particuliers selon les options disponibles.

Le nombre de repas et de boissons doit évoluer suivant le nombre de passagers et les consommations.

Ne pas générer une quantité infinie de produits.

06 — PRÉPARATION DES REPAS

Simuler le travail du personnel navigant commercial :

- Ouverture des compartiments.
- Récupération des plateaux.
- Préparation des boissons.
- Réchauffage des repas.
- Organisation des chariots.
- Vérification des menus spéciaux.
- Distribution.
- Collecte des plateaux.
- Gestion des déchets.
- Nettoyage et rangement.

Les objets doivent être réellement manipulés et correctement positionnés dans les mains des personnages.

07 — PLANIFICATION DYNAMIQUE DES REPAS

Créer un moteur de planification du service à bord.

Prendre en compte :

- Heure locale de départ.
- Heure locale de destination.
- Temps UTC.
- Fuseaux horaires traversés.
- Durée réelle et estimée du vol.
- Distances.
- Type de compagnie.
- Classe de voyage.
- Type d'aéronef.
- Disponibilité du personnel navigant.
- Conditions météorologiques.
- Turbulences.
- Retards.
- Déroutements.
- État du signal d'attache des ceintures.

Déterminer les horaires approximatifs des services :

- Petit-déjeuner.
- Déjeuner.
- Dîner.
- Collations.
- Boissons.
- Services intermédiaires.

La simulation doit rester adaptable et ne pas imposer des horaires universels identiques à tous les vols.

08 — DIFFÉRENCIATION SELON LA DURÉE DU VOL

Pour les vols courts, moyens, longs et très longs, générer des programmes de service adaptés.

Un vol court ne doit pas déclencher artificiellement plusieurs repas complets.

Un vol long-courrier peut comprendre plusieurs services, des périodes de repos et des passages réguliers du personnel.

Le service doit être replanifié si les conditions réelles du vol simulé évoluent.

09 — APPEL D'UNE HÔTESSE OU D'UN STEWARD

Chaque passager doit pouvoir utiliser son bouton d'appel.

Séquence interactive :

1. Le passager appuie sur le bouton.
2. Le voyant d'appel s'allume.
3. Un signal sonore approprié est émis.
4. Le personnel navigant reçoit la demande.
5. Le membre d'équipage disponible se déplace vers le siège concerné.
6. Il dialogue avec le passager.
7. Il traite la demande.
8. Le voyant d'appel s'éteint.

Le temps de réponse dépend de la disponibilité de l'équipage et des conditions de sécurité.

Ne pas téléporter les personnages.

10 — DEMANDES DES PASSAGERS

Simuler des demandes diverses :

- Demande d'eau.
- Demande de café ou de thé.
- Demande de repas.
- Demande de couverture.
- Demande d'oreiller.
- Demande de casque audio.
- Demande d'assistance.
- Question concernant l'heure d'arrivée.
- Question concernant une correspondance.
- Problème de siège.
- Équipement défectueux.
- Difficulté avec l'écran individuel.
- Mal des transports.
- Malaise.
- Demande liée à un enfant.
- Demande d'aide à la mobilité.

Prévoir des dialogues naturels, variés et multilingues.

11 — INTELLIGENCE COMPORTEMENTALE DES PASSAGERS

Chaque passager doit posséder un état propre :

- Numéro de siège.
- Identité fictive.
- Langue.
- Besoins.
- Fatigue.
- Faim.
- Soif.
- Humeur.
- Activités.
- Demandes en attente.
- Repas sélectionné.
- État de sa ceinture.
- Position dans la cabine.

Les passagers doivent agir de façon autonome et cohérente.

Éviter que tous les passagers se lèvent, mangent, dorment ou appellent le personnel au même instant sans raison.

12 — PERSONNEL NAVIGANT COMMERCIAL

Chaque membre du personnel doit disposer de :

- Identité fictive.
- Affectation.
- Poste.
- Zone de cabine.
- Tâches.
- État de disponibilité.
- Horaires de service.
- Périodes de repos.
- Demandes en cours.

Créer une répartition cohérente des tâches.

Simuler les échanges entre membres d'équipage et avec le cockpit.

13 — DÉPLACEMENTS DES CHARIOTS

Les chariots de restauration doivent posséder :

- Géométrie réaliste.
- Roues animées.
- Poignées.
- Freins.
- Portes.
- Compartiments.

Respecter les collisions et les dimensions des allées.

Permettre au personnel de pousser, arrêter, ouvrir et refermer les chariots.

Gérer les croisements avec les passagers.

14 — ÉQUIPEMENTS DES SIÈGES

Rendre interactifs :

- Tablettes individuelles.
- Accoudoirs.
- Inclinaison du dossier.
- Ceintures.
- Écrans multimédias.
- Lampes de lecture.
- Boutons d'appel.
- Bouches de ventilation.
- Prises électriques.
- Ports USB.
- Stores des hublots.
- Compartiments à bagages.
- Commandes spécifiques aux différentes classes de voyage.

Respecter les équipements réellement présents selon le modèle et la configuration de cabine.

15 — CLASSES DE VOYAGE

Différencier :

- Classe économique.
- Premium Economy.
- Classe affaires.
- Première classe.

Lorsque ces classes existent sur l'aéronef concerné, respecter les différences de sièges, d'espace, d'équipements, de services et de restauration.

16 — ESPACES DE REPOS DE L'ÉQUIPAGE

Pour les aéronefs équipés de zones de repos :

- Reconstituer leur emplacement.
- Reconstituer les accès.
- Reconstituer les couchettes.
- Reconstituer les éclairages.
- Simuler les périodes de repos et les rotations.

Ne pas ajouter systématiquement ces espaces à tous les aéronefs.

17 — SÉCURITÉ ET SITUATIONS MÉTÉOROLOGIQUES

La vie à bord doit rester synchronisée avec les conditions de vol.

En cas de turbulence ou d'annonce de sécurité :

- Suspendre ou adapter le service selon la situation.
- Sécuriser les chariots.
- Mettre en sécurité les équipements.
- Informer les passagers.
- Faire regagner les sièges lorsque nécessaire.
- Respecter les consignes du cockpit.

Reprendre progressivement le service lorsque les conditions le permettent.

18 — MODES UTILISATEUR

Permettre à l'utilisateur de sélectionner différents rôles :

- Pilote.
- Copilote.
- Chef de cabine.
- Hôtesse.
- Steward.
- Passager.
- Observateur.

Chaque rôle dispose d'interactions adaptées.

Ajouter un mode automatique permettant d'observer l'intégralité de la vie à bord.

19 — SONORISATION RÉALISTE

Intégrer les sons associés :

- Conversations.
- Annonces.
- Pas.
- Chariots.
- Compartiments.
- Ouverture et fermeture des portes.
- Équipements des galleys.
- Préparation des boissons.
- Appels du personnel.
- Ventilation.
- Environnement cabine.
- Bruits des moteurs.

Utiliser une spatialisation sonore 3D.

Les dialogues doivent rester intelligibles malgré les bruits environnants.

20 — ADAPTATION À 100 % DES AÉRONEFS

Cette directive s'applique à tous les aéronefs actuels et futurs.

Cependant, respecter leur architecture et leur époque.

Exemples :

- Airbus A320 : service correspondant à sa configuration réelle.
- Boeing 777 : cabine long-courrier complète.
- Concorde : équipements et prestations historiques documentés.
- Learjet 60 : prestations adaptées à l'aviation d'affaires et à sa configuration.
- Cessna 172 : interactions adaptées à un avion léger sans galley.
- Robinson R44 : interactions adaptées à un hélicoptère léger.
- Rafale : environnement propre à un aéronef militaire monoplace ou biplace.
- Blériot XI : environnement historique sans équipements modernes.

Aucun équipement anachronique ou inexistant.

21 — CAPTURES ET TESTS

Pour chaque appareil concerné, produire des captures réelles montrant :

- Toilettes.
- Galleys.
- Stockage des repas.
- Préparation des plateaux.
- Service à bord.
- Passager appelant le personnel.
- Déplacement d'une hôtesse ou d'un steward.
- Utilisation des équipements individuels.
- Déplacements des passagers.
- Périodes de repos.
- Gestion d'une interruption du service.

Tester les interactions, animations, collisions, synchronisations et performances.

22 — INTÉGRATION ET SUIVI

Rattacher ce chantier au programme GO_GLOBAL_AVIATION_UNIVERSE.

Développer un moteur commun de simulation de la vie à bord, paramétrable pour chaque type d'aéronef.

Créer un registre de conformité pour chaque configuration cabine.

Appliquer J3DS AI SYNC.

Lire AGENTS.md.

Respecter les branches autorisées.

Effectuer les tests et la synchronisation incrémentale.

Aucune fusion dans main ni aucun déploiement en production sans autorisation.

F → TF → RF → BIL → JP → JPGLOB.

GO_CABIN_LIFE_TOTAL