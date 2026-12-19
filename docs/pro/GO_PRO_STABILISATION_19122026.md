# COCKPIT SCHOOL SIMULATOR — REPRISE ET STABILISATION PRO
# J3DS AI SYNC — 19/12/2026

## 1. CONTEXTE ET REPRISE

Dépôt GitHub :
https://github.com/JD-Dimitri/cockpit-school

Branche de travail :
pro/fondations-pedagogie

Document de passation prioritaire :
BILAN_BASCULE_HORS_LIMITE.md

Reprendre impérativement depuis le dernier état disponible sur GitHub.

Avant toute intervention :

- Lire intégralement AGENTS.md.
- Lire BILAN_BASCULE_HORS_LIMITE.md.
- Lire les documents de suivi, de passation et les directives existantes.
- Identifier le dernier commit distant.
- Vérifier la branche active et l'état Git.
- Identifier les fonctionnalités terminées, partielles et non commencées.
- Vérifier les autorisations applicables à la branche.
- Appliquer J3DS AI SYNC.
- Ne pas supprimer ni remplacer les fonctionnalités existantes.
- Ne pas fusionner dans main.
- Ne pas déployer en production.

Les informations de passation doivent être vérifiées dans le code.
Ne pas considérer une fonctionnalité comme validée uniquement parce
qu'elle est annoncée comme implémentée.

## 2. PRIORITÉ ABSOLUE : STABILISATION DE L'EXISTANT

Ne pas poursuivre les nouvelles fonctionnalités PRO tant que les
régressions prioritaires du premier ensemble ne sont pas traitées.

### STAB-001 — Zone météorologique immobile

Corriger le problème empêchant une zone météorologique de progresser
pendant une période simulée de 20 minutes.

Vérifier notamment :

- Le temps simulé.
- Le déplacement des cellules météorologiques.
- Les vecteurs de déplacement.
- La direction et la vitesse du vent.
- La gestion du temps accéléré.
- Les pauses et reprises.
- Les changements de scénario.
- La cohérence entre la carte, le radar en coupe, le radar 3D
  et l'environnement extérieur.

La correction doit fonctionner réellement dans la simulation et
ne pas se limiter à faire passer artificiellement un test.

### STAB-002 — Valise désolidarisée de la main

Corriger la régression potentielle concernant le déplacement des
bagages pendant les animations des personnages.

Garantir :

- Une prise cohérente du bagage.
- Un positionnement réaliste des mains.
- La synchronisation entre le squelette animé et le bagage.
- L'absence de flottement.
- L'absence de traversée du corps, des sièges et des parois.
- La continuité pendant le transport et le levage.
- Le rangement réaliste dans les compartiments supérieurs.
- Le dépôt et le relâchement du bagage au moment approprié.

Appliquer ces exigences à tous les personnages, tous les bagages,
tous les aéronefs concernés et tous les parcours applicables.

### STAB-003 — Rétablissement du METAR réel

Analyser et corriger le problème empêchant de rétablir les données
METAR réelles après l'utilisation d'une météo personnalisée.

Distinguer clairement :

- Météo réelle.
- Météo personnalisée.
- Météo imposée par un scénario pédagogique.
- Météo dynamique simulée.

Vérifier qu'aucune donnée résiduelle d'un ancien scénario ne demeure
active après un changement de météo.

Inclure les paramètres suivants :

- Turbulences.
- Précipitations.
- Vent.
- Visibilité.
- Couverture nuageuse.
- Pression.
- Température.
- Cellules orageuses.
- État atmosphérique.
- Phénomènes affichés sur les radars.

Un retour au beau temps ne doit pas conserver artificiellement les
turbulences ou précipitations du scénario précédent.

## 3. COHÉRENCE MÉTÉOROLOGIQUE GLOBALE

La météo doit reposer sur un état de référence centralisé et cohérent
dans toute l'application.

Garantir la synchronisation entre :

- La préparation du vol.
- Les écrans météorologiques.
- La simulation extérieure.
- Le cockpit.
- La cabine.
- Les vues au sol.
- Les cartes.
- Le radar horizontal.
- Le radar vertical en coupe.
- Le radar volumétrique 3D.
- Les paramètres physiques du vol.
- Les effets sonores.
- Les données affichées aux utilisateurs.

La pluie, la neige, la grêle et les autres précipitations extérieures
ne doivent jamais apparaître à l'intérieur d'une cabine fermée.

Les phénomènes météorologiques doivent évoluer de manière cohérente
dans le temps et dans l'espace.

Concernant la directive météo annoncée à 327 lignes, mais reçue
partiellement à 261 lignes :

1. Rechercher la version intégrale dans les documents du dépôt.
2. Examiner les fichiers de passation et l'historique disponibles.
3. Identifier précisément la version utilisée jusqu'à présent.
4. Signaler les éléments manquants si la version intégrale demeure
   introuvable.
5. Ne pas inventer les 66 lignes manquantes.
6. Poursuivre les corrections indépendantes de ces éléments.

## 4. RELANCER LES SUITES DE TESTS INTERROMPUES

Les suites suivantes doivent être relancées intégralement :

- Atmosphère.
- Météorologie.
- Préparation du vol.
- Radar météorologique.

Relancer également les suites susceptibles d'être affectées par les
corrections apportées.

Résultats précédemment communiqués :

- Interface générale : 50/50.
- Calculs : 26/26.
- Comptes et PDF : 69/71.
- Refonte 3D : 55/56.
- Radar : 20/20 avant la dernière correction.
- CI du commit 412c96b : verte.

Ces résultats ne constituent pas une validation du dernier état.

Pour chaque suite, fournir :

- Nombre total de tests.
- Nombre de tests réussis.
- Nombre de tests échoués.
- Nombre de tests ignorés.
- Nombre de tests interrompus.
- Causes des échecs.
- Corrections apportées.
- Résultats après correction.

Concernant le test PDF qui attend 12 boutons alors que 16 existent :

- Vérifier les exigences fonctionnelles.
- Identifier les quatre boutons supplémentaires.
- Déterminer si leur présence est légitime.
- Corriger le test uniquement si son attente est effectivement obsolète.
- Ne supprimer aucun bouton légitime pour satisfaire un ancien test.

Ne jamais masquer un échec en désactivant un test, en réduisant ses
exigences ou en modifiant artificiellement ses résultats.

## 5. VALIDATION DE LA VERSION STANDALONE

Reconstruire la version standalone depuis le dernier état validé
du code source, conformément au processus existant.

Tester son fonctionnement :

- En ligne.
- Hors ligne.
- Après rechargement.
- Sans accès au serveur de développement.
- Sans accès aux ressources externes non indispensables.

Vérifier notamment :

- Les ressources JavaScript.
- Les styles.
- Les modèles 3D.
- Les textures.
- Les sons.
- Les cours.
- Les moteurs physiques.
- Les environnements.
- Les scénarios.
- Les données météorologiques intégrées.
- Les systèmes de sauvegarde compatibles avec le standalone.

Identifier clairement les fonctionnalités nécessitant une connexion
réseau ou un serveur.

La version standalone ne doit pas diverger silencieusement de la
version principale.

## 6. VALIDATION SONORE ET MODE CASQUE

Les résultats précédents concernant le son ont uniquement fait
l'objet de mesures techniques.

Il faut maintenant vérifier l'intelligibilité réelle des voix.

Les communications vocales doivent rester compréhensibles malgré :

- Le bruit des moteurs.
- Le bruit aérodynamique.
- Le vent.
- La pluie.
- Les turbulences.
- Les alarmes.
- L'ambiance de la cabine.
- Les sons environnementaux.

Mettre en place ou consolider un système de mixage audio dynamique :

- Priorité aux communications importantes.
- Réduction progressive des bruits concurrents pendant les voix.
- Rétablissement progressif de l'ambiance après la communication.
- Absence de coupures sonores brutales.
- Niveaux sonores cohérents.
- Conservation du réalisme acoustique.

Prévoir deux modes :

MODE NORMAL :
Les voix doivent être clairement audibles sans casque.

MODE CASQUE :
Améliorer l'intelligibilité des communications, avec une ambiance
acoustique cohérente avec l'utilisation d'un casque aéronautique.

Prévoir des réglages indépendants si l'architecture le permet :

- Voix.
- Communications radio.
- Moteurs.
- Ambiance.
- Alertes.
- Effets météorologiques.
- Volume général.

Appliquer cette logique à tous les aéronefs et tous les scénarios
concernés.

Si l'environnement de développement ne permet pas une écoute réelle,
indiquer explicitement que la validation auditive humaine reste
à effectuer.

Ne pas prétendre avoir entendu le résultat si seuls des tests
automatisés ont été réalisés.

## 7. RELIEF RÉEL ET SERVICES EXTERNES

Le relief fin peut utiliser un service externe optionnel, sous réserve
d'une évaluation technique, juridique et économique préalable.

L'application ne doit jamais dépendre exclusivement d'un service
externe pour afficher son environnement géographique.

Prévoir deux niveaux :

NIVEAU A — RELIEF INTÉGRÉ

- Disponible hors ligne.
- Fonctionnement autonome.
- Résolution adaptée aux ressources disponibles.
- Cohérence géographique et altimétrique.

NIVEAU B — RELIEF HAUTE RÉSOLUTION

- Disponible lorsque le service externe est accessible.
- Amélioration du niveau de détail.
- Chargement progressif.
- Gestion du cache selon les licences applicables.
- Retour automatique au relief intégré en cas d'indisponibilité.

Avant toute adoption d'un fournisseur :

- Vérifier les conditions d'utilisation.
- Vérifier les licences des données.
- Vérifier les obligations d'attribution.
- Vérifier les limites de requêtes.
- Vérifier les coûts potentiels.
- Vérifier les possibilités de fonctionnement hors ligne.
- Vérifier les performances.
- Vérifier la sécurité et la protection des clés API.

Ne souscrire aucun abonnement payant et ne créer aucune dépendance
financière sans autorisation explicite.

## 8. LOIS PHYSIQUES PHY-002 À PHY-008

Ne pas attribuer arbitrairement un contenu définitif aux identifiants
PHY-002 à PHY-008.

Commencer par auditer :

- Les lois physiques existantes.
- La définition officielle de PHY-001.
- Les directives pédagogiques.
- Les moteurs de simulation.
- Les modèles d'aéronefs.
- Les paramètres atmosphériques.
- Les calculs aérodynamiques.
- Les équations et unités utilisées.
- Les dépendances entre les différentes lois.
- Les éventuels doublons.

Préparer ensuite une proposition structurée pour les sept lois,
en examinant notamment les domaines candidats suivants :

- Aérodynamique : portance, traînée, incidence.
- Mécanique du vol : forces, moments et trajectoires.
- Propulsion.
- Atmosphère, altitude et densité de l'air.
- Performances et consommation énergétique.
- Stabilité, commandes et comportement dynamique.
- Masse, centrage et répartition des charges.

Cette liste constitue une base de recherche, pas une numérotation
définitivement validée.

Pour chaque loi proposée, documenter :

1. Identifiant provisoire.
2. Nom.
3. Objectif pédagogique.
4. Fondements scientifiques.
5. Équations.
6. Variables.
7. Unités du Système international.
8. Hypothèses et approximations.
9. Domaine de validité.
10. Limites du modèle.
11. Interactions avec les autres lois.
12. Utilisation dans les calculs.
13. Utilisation dans la simulation 3D.
14. Variations selon les modèles d'aéronefs.
15. Exemples pédagogiques.
16. Tests numériques.
17. Tests d'intégration.
18. Références scientifiques et techniques fiables.

Présenter cette proposition pour validation avant d'attribuer
définitivement les identifiants PHY-002 à PHY-008.

Poursuivre les autres travaux qui ne dépendent pas de cette décision.

## 9. GESTION DE COMPOSER.LOCK

Vérifier l'utilisation effective de Composer dans le projet.

Si le dépôt contient une application PHP dont les dépendances
sont gérées par Composer :

- Versionner composer.lock.
- Garantir la reproductibilité des installations.
- Utiliser composer install dans les environnements appropriés.
- Vérifier la compatibilité avec la CI.
- Examiner les éventuelles règles existantes dans .gitignore.
- Éviter les mises à jour non nécessaires des dépendances.

Si Composer correspond à une bibliothèque ou à un autre contexte
particulier, documenter la recommandation adaptée.

Ne pas modifier inutilement les versions de dépendances.

## 10. HÉBERGEMENT

La décision concernant l'hébergement définitif est reportée jusqu'à
la validation des besoins techniques de la version PRO.

Ne procéder à aucun déploiement.

Préparer progressivement une étude comparative portant sur :

- Frontend.
- Backend.
- Base de données.
- Authentification.
- Stockage des ressources 3D.
- Stockage des contenus pédagogiques.
- Gestion des comptes.
- Gestion des élèves.
- Sauvegardes.
- Sécurité.
- Bande passante.
- Performances.
- Coûts.
- Évolutivité.
- Disponibilité géographique.
- Fonctionnement de la version standalone.

Ne pas choisir un hébergement uniquement en fonction de son prix.

## 11. POURSUITE DES FONCTIONNALITÉS PRO

Après stabilisation du premier ensemble et conformément à l'ordre
déjà défini dans le registre du projet, poursuivre les éléments
restants.

### A. DEUX PARCOURS RAFALE

Implémenter les deux parcours Rafale conformément aux directives
pédagogiques et fonctionnelles existantes.

Garantir leur cohérence avec :

- Les étapes pédagogiques.
- Les environnements 3D.
- Les personnages.
- Les modèles d'aéronefs.
- Les systèmes physiques.
- Les transitions.
- La météo.
- Les effets sonores.
- Les commandes.
- Les évaluations.

S'appuyer sur les informations aéronautiques publiques et fiables.
Distinguer les représentations pédagogiques des caractéristiques
réelles non disponibles ou non vérifiables.

### B. VILLES, FLEUVES ET ROUTES

Enrichir progressivement les environnements géographiques :

- Villes.
- Villages.
- Agglomérations.
- Fleuves.
- Rivières.
- Lacs.
- Routes.
- Autoroutes.
- Ponts.
- Zones forestières.
- Zones agricoles.
- Reliefs.
- Littoraux.
- Infrastructures aéroportuaires.

Garantir la cohérence entre les données géographiques, le relief,
les cartes et la scène 3D.

Éviter le chargement simultané de ressources inutiles et prévoir
des niveaux de détail adaptés à la distance.

### C. CODE SCANNER

Poursuivre l'implémentation du CODE SCANNER conformément aux
directives existantes.

Prévoir notamment :

- Analyse du code.
- Détection des incohérences.
- Identification des erreurs.
- Détection des régressions potentielles.
- Analyse des dépendances.
- Analyse des duplications.
- Contrôles de sécurité.
- Contrôles de performance.
- Cartographie technique du projet.
- Traçabilité des résultats.
- Documentation développeur associée.

Distinguer les constats confirmés des alertes heuristiques.

Ne pas laisser le CODE SCANNER modifier automatiquement le code
sans mécanisme de contrôle et autorisation appropriée.

### D. GESTION DES ÉLÈVES

Poursuivre la gestion des élèves selon les directives du projet.

Examiner les fonctionnalités suivantes :

- Profils élèves.
- Profils instructeurs.
- Parcours de formation.
- Progression.
- Cours suivis.
- Évaluations.
- Compétences acquises.
- Compétences à renforcer.
- Historique pédagogique.
- Rapports.
- Tableaux de bord.
- Permissions et rôles.
- Protection des données personnelles.

Intégrer cette gestion avec les chapitres existants, notamment
M17, M18, P11 et P12, ainsi qu'avec le profil pilote.

Vérifier les exigences existantes avant d'ajouter de nouveaux
rôles ou de modifier l'architecture des comptes.

## 12. EXIGENCES TRANSVERSALES OBLIGATOIRES

Toutes les fonctionnalités génériques doivent être implémentées
et vérifiées dans tous les modèles d'aéronefs, tous les parcours,
tous les scénarios et toutes les étapes auxquels elles s'appliquent.

Une correction réalisée sur un seul modèle ne constitue pas une
validation globale.

Créer ou actualiser une matrice de couverture :

- Fonctionnalité.
- Modèle d'aéronef.
- Parcours.
- Scénario.
- Étape.
- État d'implémentation.
- État des tests.
- Validation visuelle.
- Validation sonore.
- Limitations connues.

Respecter les différences techniques et physiques propres aux
aéronefs. Ne pas appliquer indistinctement les mêmes paramètres
à des appareils différents.

Vérifier systématiquement l'absence de régression concernant :

- Les cabines.
- Les cockpits.
- Les hublots.
- Les vitrages.
- Les sièges.
- Les personnages.
- Les bagages.
- Les animations.
- Les bâtiments et leurs intérieurs.
- Les communications.
- Les effets sonores.
- Les transitions entre étapes.
- Le bouton de retour arrière.
- Les environnements météorologiques.
- Les vues extérieures.
- Les cours et les évaluations.
- Les fonctionnalités multilingues.

Conserver les transitions générales déjà demandées :

- Apparition de l'icône avion centrée.
- Floutage temporaire de l'écran.
- Changement de scène.
- Disparition de l'icône.
- Rétablissement de l'affichage normal.
- Même logique lors du retour arrière.

## 13. QUALITÉ PÉDAGOGIQUE ET SCIENTIFIQUE

COCKPIT SCHOOL SIMULATOR est une plateforme pédagogique.

Les explications, calculs et simulations doivent être cohérents
entre eux.

Distinguer clairement :

- Les faits scientifiques.
- Les données aéronautiques vérifiées.
- Les approximations numériques.
- Les simplifications pédagogiques.
- Les représentations visuelles.
- Les hypothèses non validées.

Ne pas présenter une approximation comme une caractéristique
certifiée d'un aéronef réel.

Privilégier la compréhension des phénomènes, les relations entre
concepts, les exercices et l'explication des résultats.

## 14. SYNCHRONISATION INCRÉMENTALE — J3DS AI SYNC

Pour chaque ensemble fonctionnel cohérent :

1. Vérifier la branche active et l'état Git.
2. Réaliser les modifications.
3. Examiner les différences.
4. Contrôler l'absence de modifications involontaires.
5. Exécuter les tests disponibles.
6. Corriger les régressions.
7. Actualiser les documents de suivi.
8. Vérifier la présence éventuelle de secrets.
9. Créer un commit descriptif si l'autorisation applicable existe.
10. Pousser sur la branche de développement autorisée.
11. Vérifier la synchronisation avec le dépôt distant.

Ne pas attendre la fin d'une longue session pour sauvegarder
les modifications validées.

Ne jamais :

- Fusionner dans main sans autorisation explicite.
- Déployer sans autorisation.
- Réécrire l'historique.
- Utiliser un force push.
- Supprimer une branche sans autorisation.
- Publier des secrets.
- Supprimer des fonctionnalités existantes injustement.
- Ajouter des mentions attribuant le travail à Claude, hors
  obligations légales.

## 15. GESTION DES LIMITES DE SESSION ET PASSATION

Anticiper toute interruption liée aux limites d'utilisation.

Avant une interruption prévisible :

- Sauvegarder les travaux autorisés.
- Synchroniser les modifications validées.
- Actualiser BILAN_BASCULE_HORS_LIMITE.md.
- Indiquer le dernier commit.
- Indiquer la branche active.
- Lister les fichiers modifiés.
- Lister les tests exécutés.
- Lister les tests interrompus.
- Identifier les régressions connues.
- Indiquer les décisions encore attendues.
- Définir précisément la prochaine action.

Le document doit permettre à un autre assistant de reprendre
sans recommencer les travaux déjà accomplis.

Ne jamais annoncer comme terminer un test interrompu.

## 16. FORMAT OBLIGATOIRE DES BILANS

Terminer chaque cycle par :

F — FONCTIONNALITÉS

- Fonctionnalités réellement implémentées.
- Corrections réalisées.
- Composants concernés.

TF — TESTS FONCTIONNELS

- Tests exécutés.
- Tests manuels.
- Tests automatisés.
- Tests d'intégration.

RF — RÉSULTATS FONCTIONNELS

- Réussites.
- Échecs.
- Régressions.
- Tests interrompus.
- Validations encore nécessaires.

BIL — BILAN

- État Git.
- Branche.
- Dernier commit.
- Synchronisation distante.
- État de la CI.
- État du standalone.
- Blocages.
- Décisions attendues.
- Prochaine action précise.

JP — JAUGE DE PROGRESSION DU JALON ACTUEL

Afficher une barre de progression et un pourcentage justifié
par les fonctionnalités et les validations réellement réalisées.

JPGLOB — JAUGE DE PROGRESSION GLOBALE

Afficher une barre de progression et un pourcentage justifié
pour l'ensemble de la version PRO.

Les pourcentages précédemment annoncés étaient :

JP : 85 %.
JPGLOB : 55 %.

Ils doivent être recalculés après audit, sans augmentation
artificielle.

## 17. ORDRE D'EXÉCUTION IMMÉDIAT

1. Audit de la branche pro/fondations-pedagogie.
2. Lecture intégrale de la documentation de passation.
3. Correction de la zone météorologique immobile.
4. Correction de la valise et des animations associées.
5. Correction du rétablissement du METAR réel.
6. Relance intégrale des quatre suites interrompues.
7. Analyse et correction des autres tests échoués.
8. Validation de la version standalone.
9. Validation technique et, si possible, auditive du son.
10. Synchronisation incrémentale.
11. Actualisation du bilan de passation.
12. Poursuite des fonctionnalités PRO selon le registre existant.

Commencer immédiatement les travaux indépendants des décisions
encore attendues.

Ne pas se limiter à produire un rapport d'audit ou une proposition :
implémenter, tester, corriger, documenter et synchroniser chaque
ensemble fonctionnel autorisé.

OBJECTIF FINAL :

Une version PRO stable, scientifiquement cohérente, pédagogiquement
pertinente, réaliste visuellement et acoustiquement, reproductible,
documentée et maintenable par plusieurs assistants successifs.