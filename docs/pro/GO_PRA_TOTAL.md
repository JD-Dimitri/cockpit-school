# DIRECTIVE J3DS — GO_PRA_TOTAL

Directive de l'auteur du 23/12/2026 à 10:14 (Europe/Paris), reproduite telle quelle.

---

## COCKPIT SCHOOL SIMULATOR
### PRODUCTION READINESS AUDIT — AUDIT, CONSOLIDATION, SÉCURISATION ET PRÉPARATION À LA PRODUCTION

## 01 — OBJECTIF GÉNÉRAL

COCKPIT SCHOOL SIMULATOR a fait l'objet de plusieurs semaines de développement, d'améliorations, de corrections et d'extensions fonctionnelles.

Le projet doit désormais entrer dans une phase de consolidation industrielle et de préparation à la production.

Lancer immédiatement un audit exhaustif de l'ensemble du projet, suivi des corrections, sécurisations, optimisations, harmonisations et validations nécessaires.

Cette directive concerne 100 % du projet :

- Frontend.
- Backend.
- Base de données.
- API.
- Interfaces publiques.
- Espaces privés.
- Administration.
- Support.
- SAV.
- Cours.
- Exercices.
- Simulateurs.
- Modèles d'aéronefs.
- Environnements 3D.
- Parcours pédagogiques.
- Parcours automatiques.
- Personnages.
- Ressources graphiques et sonores.
- Sécurité.
- Internationalisation.
- Référencement.
- Documentation.
- Tests.
- Infrastructure.
- Préparation au déploiement.

Ne pas considérer cette intervention comme une opération ponctuelle, mais comme l'instauration d'un processus permanent d'assurance qualité.

## 02 — PRISE DE CONNAISSANCE DE L'EXISTANT

Avant toute modification :

1. Lire AGENTS.md.
2. Lire CLAUDE.md et les autres instructions existantes.
3. Lire les documents de suivi et de passation.
4. Recenser toutes les directives GO précédentes.
5. Identifier les fonctionnalités terminées, partielles et non implémentées.
6. Identifier les anomalies déjà signalées.
7. Vérifier le dépôt GitHub.
8. Vérifier la branche active.
9. Vérifier le dernier commit et l'état Git.
10. Identifier les modifications locales non enregistrées et les travaux en cours.
11. Vérifier les dépendances et la structure architecturale effective.
12. Établir un état initial documenté.

Ne pas écraser le travail existant.

Ne pas revenir arbitrairement à un ancien commit.

Ne pas supprimer les fonctionnalités en cours de développement.

Ne pas désactiver les tests pour masquer des erreurs.

## 03 — AUDIT INITIAL EN LECTURE SEULE

La première phase doit être un diagnostic complet avant intervention corrective.

Créer un inventaire exhaustif :

- Nombre de pages et sous-pages.
- Nombre de modules.
- Nombre de parcours et scénarios.
- Nombre de modèles d'aéronefs.
- Nombre de composants.
- Nombre d'endpoints API.
- Nombre de contenus pédagogiques.
- Nombre de langues.
- Nombre de tests.
- Nombre de ressources graphiques et sonores.
- Nombre d'anomalies identifiées.
- Fonctionnalités complètes et incomplètes.

Ne pas inventer les chiffres. Les établir à partir du dépôt réel.

Produire une cartographie des dépendances fonctionnelles et techniques.

Établir un plan de correction priorisé avant de lancer des modifications importantes.

Une fois le diagnostic établi, poursuivre automatiquement les corrections non destructives entrant dans le périmètre autorisé, sans attendre une validation intermédiaire inutile.

## 04 — APPLICATION DES DIRECTIVES J3DS

Appliquer et pérenniser les directives suivantes :

- UPS : Universal Project Standards.
- UPF : Universal Project Framework.
- UGF : Universal Governance Framework.
- UDS : Universal Development System.
- UPOS : Universal Project Operating System.
- AI SYNC : synchronisation continue.
- VQA : Visual Quality Assurance.
- DOD : Definition of Done.
- RIRC : Recherche Itérative Récursive Convergente.
- SRP : Synthèse des Recherches Parallèles.

Respecter la convention officielle de nommage : DIRECTIVE J3DS — UPS, SEC, VQA, etc.

Ne pas utiliser les anciens préfixes JUPS, JUPF ou JUGF.

Si ces directives ne sont pas encore formalisées dans le dépôt, créer leur documentation applicable au projet en préservant les dispositions existantes.

Distinguer les règles universelles transposables à tous les projets J3DS des exigences métier propres à COCKPIT SCHOOL.

Ne pas prétendre avoir installé un référentiel central J3DS qui n'existe pas encore.

## 05 — CRA — CODE REVIEW AUDIT

Procéder à une revue intégrale du code source.

Vérifier notamment :

- Architecture frontend React.
- Architecture backend Symfony.
- TypeScript et qualité du typage.
- PHP et conventions de développement.
- Organisation des composants.
- Séparation des responsabilités.
- Interfaces et contrats API.
- Gestion des états.
- Gestion des données.
- Réutilisation des composants.
- Duplication des fonctionnalités.
- Code mort et imports inutilisés.
- Dépendances circulaires.
- Gestion des exceptions.
- Gestion des erreurs côté client et serveur.
- Routes publiques et privées.
- Services métier.
- Performances algorithmiques.
- Maintenabilité.
- Extensibilité.
- Portabilité.
- Documentation.

Identifier la dette technique et son impact.

Éviter toute refonte disproportionnée ou non justifiée.

Privilégier les corrections ciblées, progressives et vérifiables.

Aucune suppression de fonctionnalité ni modification architecturale majeure irréversible sans autorisation explicite.

## 06 — SEC — AUDIT DE SÉCURITÉ

Réaliser un audit de sécurité complet avant déploiement.

Utiliser notamment OWASP ASVS comme référentiel de vérification et adapter la profondeur des contrôles aux risques réels du projet.

Contrôler :

- Authentification.
- Autorisations.
- Contrôle des rôles et permissions.
- Séparation des espaces utilisateurs, élèves, administrateurs, support et SAV.
- Double authentification.
- Réinitialisation des mots de passe.
- Codes d'authentification.
- Expiration des codes.
- Limitation des tentatives.
- Gestion et expiration des sessions.
- Cookies et stockage des jetons.
- Protection des API.
- Injections SQL.
- XSS.
- CSRF.
- SSRF.
- Accès non autorisés aux ressources.
- Validation des données.
- Upload de fichiers.
- Traversées de chemins.
- Téléchargements.
- Dépendances vulnérables.
- Configuration CORS.
- En-têtes de sécurité.
- CSP.
- Gestion des erreurs serveur.
- Exposition involontaire d'informations techniques.
- Protection contre les abus et requêtes excessives.
- Journalisation des événements sensibles.
- Gestion des secrets et variables d'environnement.

Vérifier que la logique d'autorisation est réellement appliquée côté serveur et non uniquement masquée dans l'interface.

Rechercher les secrets accidentellement présents dans le code, les configurations et l'historique Git.

Ne jamais afficher leur valeur dans les rapports ou conversations.

Si un secret est découvert, signaler son emplacement de manière masquée, recommander sa révocation et sa rotation, puis appliquer les corrections autorisées.

Ne pas réécrire l'historique Git sans accord explicite.

## 07 — AUTOMATISATION PERMANENTE DE LA SÉCURITÉ

Étudier et intégrer, selon leur compatibilité et leur disponibilité :

- CodeQL.
- Dependabot.
- Gitleaks.
- Semgrep.
- npm audit.
- Composer audit.
- OWASP ZAP dans un environnement de test autorisé.

Configurer les contrôles de sécurité dans les workflows GitHub Actions.

Respecter les limites des offres et licences disponibles.

Ne pas engager de dépense sans autorisation.

Ne pas effectuer d'audit intrusif sur un système tiers ou un environnement de production non autorisé.

## 08 — PROTECTION DES DONNÉES SENSIBLES

Contrôler particulièrement les données :

- Personnelles.
- Médicales.
- D'identification.
- D'authentification.
- Des élèves.
- Des utilisateurs.
- Du personnel.
- Du support.
- Des documents déposés.

Vérifier les permissions, la confidentialité, la conservation et les conditions de suppression de ces informations.

Les tests, captures d'écran et environnements de démonstration doivent utiliser des données fictives ou anonymisées.

Ne jamais exposer de vrais documents médicaux ou personnels dans les captures, rapports, logs ou artefacts GitHub.

Identifier les obligations réglementaires applicables et les points nécessitant une validation juridique.

## 09 — I18N-TOTAL — INTERNATIONALISATION INTÉGRALE

Auditer et compléter la traduction intégrale du projet dans les dix langues validées :

| Code | Langue |
|---|---|
| fr | Français |
| en | English |
| de | Deutsch |
| it | Italiano |
| es | Español |
| zh | 中文简体 — Chinois simplifié |
| ja | 日本語 |
| ko | 한국어 |
| hi | हिन्दी |
| ar | العربية |

Le français demeure la langue source de référence.

L'anglais constitue la langue de repli technique prévue, sans que ce mécanisme puisse servir à masquer une traduction manquante.

Objectif : 100 % des contenus traduisibles dans chacune des dix langues.

Aucun texte ne doit être oublié, aussi petit soit-il.

## 10 — PÉRIMÈTRE DES TRADUCTIONS

Traduire et contrôler :

- Toutes les pages.
- Toutes les sous-pages.
- Tous les menus.
- Tous les titres et sous-titres.
- Tous les boutons.
- Tous les libellés.
- Tous les textes d'aide.
- Toutes les infobulles.
- Toutes les fenêtres modales.
- Toutes les notifications.
- Tous les messages d'erreur.
- Tous les messages de confirmation.
- Tous les états de chargement.
- Tous les états vides.
- Tous les formulaires.
- Tous les exercices.
- Tous les QCM.
- Toutes les corrections.
- Tous les résultats.
- Tous les cours.
- Toutes les fiches scientifiques.
- Toutes les illustrations comportant des textes traduisibles.
- Toutes les légendes.
- Tous les graphiques.
- Toutes les interfaces IFR/VFR.
- Tous les parcours pédagogiques.
- Tous les parcours automatiques.
- Tous les modules aéronautiques.
- Toute l'accidentologie.
- Tout l'historique.
- Toute la médecine aéronautique.
- Toutes les interfaces administratives.
- Tous les espaces support et SAV.
- Tous les courriels applicatifs.
- Tous les contenus du footer.
- Toutes les métadonnées SEO.
- Tous les attributs d'accessibilité.

Vérifier également les contenus dynamiques provenant du backend, de la base de données, des ressources JSON, des modèles et des scènes 3D.

Recenser les vidéos, voix, annonces, dialogues et sous-titres nécessitant une localisation.

Documenter les exceptions légitimes : marques, noms propres, immatriculations, unités normalisées, codes OACI, terminologie aéronautique normalisée, inscriptions authentiques des aéronefs et identifiants techniques.

Associer à ces termes des explications traduites lorsque nécessaire.

## 11 — CONTRÔLE AUTOMATIQUE DES TRADUCTIONS

Mettre en place des mécanismes de vérification permettant de détecter :

- Les chaînes écrites directement dans les composants.
- Les clés de traduction manquantes.
- Les traductions vides.
- Les références invalides.
- Les textes conservés dans la langue source.
- Les variables manquantes.
- Les pluriels incorrects.
- Les problèmes de formatage.
- Les caractères mal encodés.
- Les polices incompatibles.
- Les débordements de texte.
- Les erreurs RTL et LTR.

Créer une matrice de couverture des traductions par langue, page et module.

Ne pas comptabiliser une traduction automatique non vérifiée comme une validation linguistique définitive.

Mettre en place un contrôle CI empêchant la validation d'une nouvelle fonctionnalité contenant des clés obligatoires manquantes.

## 12 — DRAPEAUX RONDS ET SÉLECTEUR DE LANGUES

Harmoniser le sélecteur de langues sur toutes les interfaces.

Exigences :

- Drapeaux ronds.
- Dimensions identiques.
- Rendu net.
- Nom de chaque langue dans sa propre écriture.
- Indication claire de la langue sélectionnée.
- Navigation accessible au clavier.
- Compatibilité PC, mobile et tablette.
- Conservation du choix de l'utilisateur.
- Changement de langue sans perte injustifiée de progression.
- Disponibilité du sélecteur sur les interfaces concernées.

Ne pas utiliser uniquement les drapeaux pour identifier les langues.

Pour l'arabe, appliquer correctement le mode RTL.

Ne pas inverser artificiellement les axes physiques, instruments aéronautiques, cartes géographiques, orientations des aéronefs ou représentations techniques.

Vérifier les dates, nombres, séparateurs décimaux et formats locaux.

## 13 — SEO-TOTAL — RÉFÉRENCEMENT NATUREL

Mettre en place une stratégie de référencement naturel complète avant déploiement.

Procéder à une étude des intentions de recherche et mots-clés relatifs aux domaines suivants :

- Simulation de vol.
- Formation aéronautique.
- Théorie PPL.
- LAPL.
- IFR.
- VFR.
- Navigation aérienne.
- Instruments de vol.
- Aérodynamique.
- Météorologie aéronautique.
- Médecine aéronautique.
- Mathématiques.
- Physique du vol.
- Géologie.
- Cartographie.
- Aéroports.
- Sécurité aérienne.
- Accidentologie.
- Cockpits.
- Airbus A320.
- Boeing 777.
- Learjet.
- Cessna.
- Autres aéronefs disponibles.
- Pédagogie aéronautique.
- Simulateurs 3D.
- Aviation civile.
- Aviation militaire.

Identifier les groupes thématiques, expressions de longue traîne et opportunités de référencement.

Ne pas inventer de statistiques de volume de recherche, de difficulté ou de concurrence.

Intégrer naturellement les mots-clés dans les contenus pertinents.

Éviter le bourrage de mots-clés et la création artificielle de pages sans valeur pour l'utilisateur.

Ne pas considérer la balise meta keywords comme une stratégie SEO suffisante.

## 14 — SEO TECHNIQUE

Auditer et implémenter :

- Balises Title.
- Meta descriptions.
- Hiérarchisation H1, H2, H3.
- URL explicites.
- URL canoniques.
- Sitemap XML.
- Robots.txt.
- Open Graph.
- Métadonnées de partage.
- Données structurées pertinentes.
- Textes alternatifs des images.
- Maillage interne.
- Fil d'Ariane lorsque pertinent.
- Gestion des erreurs 404.
- Liens cassés.
- Redirections.
- Contenus dupliqués.
- Accessibilité des contenus aux moteurs de recherche.
- Performances de chargement.
- Compatibilité mobile.

Vérifier que le rendu frontend permet une indexation effective des pages publiques.

Étudier le pré-rendu, la génération statique ou le rendu serveur si l'architecture actuelle le nécessite, sans engager une migration majeure non autorisée.

Préparer Google Search Console et Bing Webmaster Tools pour leur activation lorsque le domaine et le déploiement auront été validés.

## 15 — SEO INTERNATIONAL

Mettre en place une véritable stratégie de référencement pour les dix langues.

Prévoir des URL linguistiques distinctes pour les pages publiques traduites.

Contrôler :

- Hreflang.
- Correspondances entre pages traduites.
- URL canoniques.
- Métadonnées traduites.
- Sitemaps multilingues.
- Titres localisés.
- Descriptions localisées.
- Mots-clés adaptés à chaque langue.
- Maillage interne cohérent.
- Absence de redirections linguistiques bloquant l'exploration.

Ne pas indexer les pages privées, médicales personnelles, administratives, de support ou les environnements de préproduction.

L'absence d'indexation ne remplace jamais l'authentification et le contrôle d'accès.

## 16 — VQA — QUALITÉ VISUELLE TOTALE

Reprendre et appliquer intégralement GO_VISUAL_SHARPNESS_TOTAL.

Garantir un rendu net et cohérent dans 100 % des thèmes concernés :

- Pages.
- Images.
- Illustrations.
- Aéronefs.
- Cockpits.
- Cabines.
- Personnages.
- Vêtements.
- Visages.
- Bagages.
- Aéroports.
- Bâtiments.
- Intérieurs des bâtiments.
- Pistes.
- Taxiways.
- Marquages au sol.
- Terrains.
- Reliefs.
- Instruments.
- Cartes.
- Animations.
- Effets météorologiques.
- Hublots.
- Vitres du cockpit.

Identifier les causes réelles du manque de netteté.

Contrôler les textures, le filtrage, l'anticrénelage, le niveau de détail, les matériaux, la résolution interne, l'éclairage et les ombres.

Conserver les effets de visibilité atmosphérique et les floutages de transition lorsqu'ils sont physiquement justifiés ou explicitement demandés.

Ne pas obtenir une netteté artificielle au moyen d'un simple filtre masquant un problème de résolution.

## 17 — VQA — CAPTURES D'ÉCRAN AUTOMATIQUES

Reprendre intégralement GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL.

L'utilisateur ne doit plus avoir à demander manuellement de voir les rendus.

Mettre en place un système permanent de captures automatiques.

Règle obligatoire :

1 thème = 1 page, 1 sous-page, 1 module, 1 scénario, 1 environnement ou 1 fonctionnalité visuelle indépendante.

Produire au minimum trois captures distinctes par thème lors d'un audit intégral.

Cela concerne notamment :

- Page principale des cours.
- Chaque cours de mathématiques.
- Chaque cours de géologie.
- Chaque module de médecine aéronautique.
- Chaque domaine scientifique.
- Chaque parcours pédagogique.
- Chaque parcours automatique.
- Chaque modèle d'aéronef.
- Chaque cockpit.
- Chaque cabine.
- Chaque démonstration de sécurité applicable.
- Chaque catégorie de personnages.
- Chaque environnement aéroportuaire.
- Chaque simulateur IFR/VFR.
- Chaque représentation météorologique.
- Les espaces privés et administratifs avec des données de test.

Les trois captures doivent présenter des angles, états ou étapes réellement différents.

Utiliser Playwright ou un outil compatible avec l'architecture existante.

Produire de véritables captures de l'application exécutée.

Ne jamais remplacer les captures réelles par des illustrations générées artificiellement.

## 18 — GALERIE VISUELLE ET NON-RÉGRESSION

Créer une galerie HTML consultable regroupant :

- Thème.
- Page ou route.
- Modèle d'aéronef.
- Scénario.
- Langue.
- Résolution.
- Date de capture.
- Commit associé.
- Captures produites.
- Résultat des contrôles.
- Anomalies constatées.
- Comparaison avant/après lorsque disponible.

Permettre de consulter et agrandir chaque image.

Prévoir deux modes :

- Audit incrémental : thèmes modifiés et dépendances concernées.
- Audit intégral : totalité des thèmes avant une livraison majeure.

Mettre en place des tests de non-régression visuelle.

Stabiliser les paramètres de caméra, météo, heure, animations, données de test et environnement de rendu lorsque nécessaire.

Ne pas considérer qu'une comparaison de pixels suffit à valider le réalisme d'une scène 3D.

Prévoir une revue visuelle humaine complémentaire.

Fournir systématiquement les liens ou chemins réels vers les captures et rapports après chaque cycle visuel.

Ne pas enregistrer systématiquement des milliers de captures volumineuses dans l'historique Git. Utiliser des artefacts de test ou un stockage adapté.

## 19 — COHÉRENCE FONCTIONNELLE GLOBALE

Vérifier l'absence d'incohérences entre :

- Parcours.
- Étapes.
- Scènes.
- Annonces.
- Actions.
- Données.
- Événements.
- Instruments.
- Positions.
- Météorologie.
- Environnements.
- États des aéronefs.
- Personnages.

Vérifier que les différentes représentations d'un même événement utilisent des états synchronisés.

Contrôler notamment la correspondance entre le cockpit, la cabine, les vues extérieures, le radar météorologique, les données de vol et les événements du scénario.

Vérifier les transitions entre les étapes ainsi que le bouton de retour arrière.

Respecter l'ensemble des demandes historiques concernant les transitions.

Étendre les corrections à tous les modèles et parcours concernés.

Ne jamais corriger uniquement une scène si la cause est commune à plusieurs modules.

## 20 — RÉALISME DES AÉRONEFS ET ENVIRONNEMENTS

Auditer tous les modèles d'aéronefs existants.

Vérifier :

- Géométrie extérieure.
- Proportions.
- Orientation.
- Vues avant, arrière, gauche, droite, dessus et dessous.
- Position du pilote et du copilote.
- Cockpits.
- Instruments.
- Cabines.
- Hublots.
- Vitres.
- Sièges.
- Trains d'atterrissage.
- Moteurs.
- Surfaces mobiles.
- Animations.
- Interactions.
- Environnements aéroportuaires.
- Intérieurs des bâtiments.

Respecter les références et conventions d'orientation déjà définies dans les directives précédentes.

Vérifier les démonstrations de sécurité, l'embarquement, le placement des passagers et la cohérence des personnages.

## 21 — AUDIO-TOTAL

Auditer l'ensemble du système audio.

Contrôler :

- Communications radio.
- Annonces cockpit.
- Annonces cabine.
- Dialogues.
- Voix des personnages.
- Bruits des moteurs.
- Bruits environnementaux.
- Alertes.
- Sons des instruments.
- Mode casque.
- Son sans casque.
- Sous-titres.
- Localisation audio.

Garantir l'intelligibilité des voix sans supprimer injustement l'ambiance sonore.

Vérifier les niveaux relatifs, la spatialisation, les saturations et les priorités des sons.

Respecter les licences des ressources utilisées.

## 22 — PERF — AUDIT DES PERFORMANCES

Analyser :

- Temps de chargement.
- Temps de réponse.
- Taille des fichiers.
- Bundles JavaScript.
- Requêtes réseau.
- Consommation CPU.
- Consommation GPU.
- Consommation mémoire.
- Fluidité des scènes 3D.
- Chargement des textures.
- Chargement des modèles.
- Fuites mémoire.
- Re-rendus excessifs.
- Performances frontend.
- Performances backend.
- Requêtes de base de données.
- Performances mobile.

Mettre en place des optimisations mesurables.

Prévoir le chargement différé et progressif des contenus lourds.

Établir des profils graphiques adaptés aux capacités matérielles.

Ne pas obtenir de bonnes performances au prix d'une dégradation excessive des rendus.

Mesurer les performances avant et après correction.

Distinguer les performances du site web de celles du moteur de simulation.

## 23 — UX ET A11Y

Auditer l'expérience utilisateur et l'accessibilité.

Contrôler :

- Navigation.
- Ergonomie.
- Cohérence graphique.
- Responsive design.
- Interfaces tactiles.
- Contrôle au clavier.
- Contrastes.
- Lisibilité.
- Tailles des éléments interactifs.
- Textes alternatifs.
- Lecteurs d'écran.
- États de focus.
- Modales.
- Messages d'erreur.
- Retour utilisateur.
- Préférences de réduction des animations.

Tester sur desktop, tablette et mobile.

Vérifier les différences de rendu dans les dix langues.

Prendre en compte les besoins spécifiques des modules audiovisuels et scientifiques.

## 24 — QA — TESTS FONCTIONNELS

Consolider les tests existants.

Prévoir selon les fonctionnalités :

- Tests unitaires.
- Tests d'intégration.
- Tests API.
- Tests frontend.
- Tests backend.
- Tests E2E.
- Tests visuels.
- Tests de sécurité.
- Tests de traduction.
- Tests responsive.
- Tests de performance.
- Tests de non-régression.

Tester les parcours complets plutôt que seulement les composants isolés.

Vérifier notamment :

- Création de compte.
- Connexion.
- Déconnexion.
- Authentification renforcée.
- Gestion des rôles.
- Accès privés.
- Administration.
- Support et SAV.
- Upload PDF.
- Upload Excel.
- Autres formats de fichiers officiellement pris en charge.
- Cours.
- Exercices.
- Simulateurs.
- Parcours.
- Navigation et retour arrière.
- Sauvegarde de progression.
- Sélection des langues.
- Scénarios normaux et exceptionnels.

Reprendre les anomalies historiques, y compris les tests précédemment interrompus ou échoués.

Ne jamais prétendre qu'un test a réussi s'il n'a pas été effectivement exécuté.

## 25 — SCI — VALIDITÉ SCIENTIFIQUE ET PÉDAGOGIQUE

Auditer les contenus :

- Aéronautiques.
- Mathématiques.
- Physiques.
- Météorologiques.
- Géologiques.
- Médicaux.
- Historiques.
- Techniques.
- Pédagogiques.

Vérifier les formules, unités, calculs, explications et références.

Distinguer systématiquement :

- Données réelles.
- Données simulées.
- Données fictives.
- Hypothèses.
- Approximations.
- Limitations du moteur.

Identifier clairement les exercices de simulation et leurs limites.

Ne pas présenter COCKPIT SCHOOL comme un simulateur certifié, un outil de diagnostic médical ou un substitut à une formation aéronautique agréée sans justification officielle.

Vérifier les traductions de la terminologie scientifique et aéronautique.

Prévoir les validations humaines ou expertes nécessaires.

## 26 — ASSET — RESSOURCES ET LICENCES

Inventorier :

- Modèles 3D.
- Textures.
- Images.
- Illustrations.
- Sons.
- Musiques.
- Voix.
- Polices.
- Jeux de données.
- Cartes.
- Ressources externes.
- Bibliothèques tierces.

Vérifier leur provenance, leurs licences et leurs conditions d'utilisation commerciale.

Identifier les ressources devant être remplacées ou faisant l'objet d'une autorisation à confirmer.

Respecter les obligations d'attribution légales.

Ne pas inventer de droits d'utilisation.

## 27 — DATA — INTÉGRITÉ DES DONNÉES

Vérifier :

- Schémas de base de données.
- Contraintes.
- Relations.
- Intégrité référentielle.
- Migrations.
- Doublons.
- Données orphelines.
- Synchronisation.
- Gestion des erreurs.
- Concurrence des opérations.
- Sauvegardes.
- Restauration.

Tester les migrations dans un environnement non productif.

Ne pas exécuter de migration en production sans autorisation.

Ne pas supprimer de données existantes sans accord explicite.

## 28 — OBS — SUPERVISION ET JOURNALISATION

Préparer les mécanismes de supervision :

- Erreurs frontend.
- Erreurs backend.
- Erreurs API.
- Échecs d'authentification.
- Disponibilité.
- Ressources serveur.
- Temps de réponse.
- Dysfonctionnements du moteur 3D.
- Erreurs de chargement des ressources.

Prévoir des rapports exploitables et des alertes pertinentes.

Ne pas enregistrer de secrets ni de données sensibles dans les logs.

Identifier les services externes éventuels sans souscrire à une offre payante sans autorisation.

## 29 — DRP — SAUVEGARDE ET REPRISE

Préparer un plan de sauvegarde et de reprise après incident.

Documenter :

- Sauvegardes du code.
- Sauvegardes de la base de données.
- Sauvegardes des ressources.
- Sauvegardes des configurations.
- Fréquence et rétention proposées.
- Procédures de restauration.
- Procédure de retour à une version précédente.
- Tests de restauration.

Ne pas considérer une sauvegarde comme validée avant vérification effective de sa restaurabilité.

## 30 — CI/CD — INDUSTRIALISATION

Consolider les workflows GitHub Actions existants.

Mettre en place des contrôles automatiques adaptés à la stack :

- Compilation.
- Linting.
- Typage.
- Tests unitaires.
- Tests d'intégration.
- Tests E2E.
- Sécurité.
- Traductions.
- Régression visuelle.
- Génération des rapports.
- Production des artefacts.

Prévoir des contrôles rapides pour les modifications courantes et des contrôles exhaustifs avant livraison.

Ne pas désactiver les protections existantes.

Ne pas mettre en place de déploiement automatique en production sans autorisation.

## 31 — AI SYNC — SYNCHRONISATION CONTINUE

Appliquer la synchronisation incrémentale continue.

Après chaque lot fonctionnel cohérent :

1. Vérifier les différences.
2. Exécuter les contrôles pertinents.
3. Corriger les erreurs introduites.
4. Actualiser le suivi.
5. Documenter les résultats.
6. Effectuer un commit uniquement si l'autorisation existe.
7. Pousser uniquement sur la branche de développement explicitement autorisée.

Ne pas attendre la fin d'un chantier de plusieurs heures pour synchroniser un lot validé.

Ne pas fusionner dans main.

Ne pas réécrire l'historique.

Ne pas supprimer de branche.

Ne pas modifier les autorisations GitHub sans accord.

Respecter les conditions d'attribution définies par J3DS et les obligations légales.

## 32 — DOCUMENTATION ET PASSATION

Actualiser :

- README.
- AGENTS.md.
- CLAUDE.md.
- Documentation technique.
- Documentation développeur.
- Documentation utilisateur.
- Documentation API.
- Documentation des tests.
- Documentation de déploiement.
- Documentation de sécurité.
- Historique.
- CHANGELOG.
- Registre des directives.
- Registre des anomalies.
- Feuille de route.
- Documents de suivi existants.
- Documents de passation inter-agents.

Chaque intervention doit pouvoir être reprise par un autre agent IA ou développeur sans dépendre de l'historique de la conversation actuelle.

## 33 — REGISTRE CENTRAL DES ANOMALIES

Créer ou actualiser un registre central contenant pour chaque anomalie :

- Identifiant unique.
- Domaine.
- Module.
- Page ou scénario.
- Description.
- Cause identifiée ou hypothétique.
- Criticité.
- Impact.
- Dépendances.
- Correction envisagée.
- État.
- Test associé.
- Preuve de validation.
- Commit associé.

Classer les anomalies :

- P0 : critique et bloquante.
- P1 : majeure.
- P2 : importante mais non bloquante selon analyse.
- P3 : mineure.
- P4 : amélioration.

Traiter prioritairement les problèmes de sécurité, pertes de données, défauts d'autorisation, erreurs graves et régressions fonctionnelles.

## 34 — DOCUMENTATION PERMANENTE PRA

Créer un espace documentaire central dédié à GO_PRA_TOTAL, par exemple dans docs/pra/, ou dans l'emplacement équivalent déjà prévu par l'architecture documentaire.

Prévoir les documents suivants :

- PRA_MASTER.md.
- PRA_INITIAL_AUDIT.md.
- PRA_CODE_REVIEW.md.
- PRA_SECURITY.md.
- PRA_I18N.md.
- PRA_SEO.md.
- PRA_VISUAL_QA.md.
- PRA_PERFORMANCE.md.
- PRA_FUNCTIONAL_TESTS.md.
- PRA_SCIENTIFIC_VALIDATION.md.
- PRA_ISSUES_REGISTER.md.
- PRA_RELEASE_CHECKLIST.md.
- PRA_UPS_EXTRACTION.md.
- PRA_HANDOVER.md.

Adapter cette organisation à l'existant pour éviter les doublons.

Créer les rapports à partir des résultats réels, et non de modèles présentés comme des audits accomplis.

## 35 — INSTALLATION PERMANENTE DES DIRECTIVES

Les consignes de cette directive ne doivent pas disparaître à la fin de la session.

Intégrer les exigences pérennes dans :

- AGENTS.md.
- CLAUDE.md.
- Les fichiers de configuration.
- Les procédures de test.
- Les hooks compatibles.
- Les scripts d'automatisation.
- Les workflows GitHub.
- La documentation de passation.
- La Definition of Done.

Préférer les contrôles déterministes et automatiques pour les règles mesurables.

Éviter les boucles de hooks, les exécutions redondantes et les consommations excessives de ressources.

L'utilisateur ne doit plus être contraint de réclamer à chaque intervention :

- Les tests.
- Les captures d'écran.
- Le contrôle de sécurité.
- La traduction.
- La cohérence globale.
- La documentation.
- Le bilan.
- La synchronisation GitHub autorisée.

## 36 — UPS — CAPITALISATION INTERPROJETS

Extraire du chantier toutes les exigences généralisables à d'autres projets J3DS.

Mettre à jour la proposition de référentiel UPS sans modifier arbitrairement les identifiants existants.

Pour chaque exigence, préciser :

- Identifiant UPS.
- Description.
- Objectif.
- Périmètre d'application.
- Caractère obligatoire ou conditionnel.
- Méthode de contrôle.
- Outil d'automatisation éventuel.
- Preuve de validation.

Distinguer les règles universelles des règles spécifiques à l'aéronautique et à la simulation 3D.

Préparer leur future intégration au référentiel central J3DS.

Ne pas intervenir dans d'autres dépôts sans autorisation.

## 37 — PRÉPRODUCTION

Préparer une version de production testable dans un environnement isolé.

Vérifier :

- Build de production.
- Gestion des variables d'environnement.
- Dépendances nécessaires.
- Configuration serveur.
- Configuration réseau.
- Configuration de la base de données.
- Gestion des assets.
- HTTPS.
- Cache.
- Permissions.
- Erreurs serveur.
- Compatibilité avec l'hébergement visé.
- Sauvegardes.
- Restauration.
- Procédure de déploiement.

Distinguer les contrôles réalisables localement de ceux nécessitant l'accès à l'hébergement réel.

Ne pas indexer publiquement l'environnement de préproduction.

## 38 — DOD — DEFINITION OF DONE

Une fonctionnalité ne peut être présentée comme terminée que si les critères applicables sont vérifiés :

- Exigences respectées.
- Fonctionnement effectif.
- Intégration cohérente.
- Existant préservé.
- Tests exécutés.
- Absence de régression bloquante.
- Sécurité contrôlée.
- Traductions complètes.
- Rendu visuel vérifié.
- Captures produites.
- Responsive contrôlé.
- Documentation actualisée.
- Synchronisation autorisée effectuée.

Distinguer explicitement :

- Implémenté.
- Testé.
- Validé.
- Partiellement validé.
- Non testé.
- Bloqué.
- Non applicable avec justification.

Aucun faux 100 %.

Aucune validation sans preuve.

## 39 — CONDITIONS DE MISE EN PRODUCTION

La préparation à la production ne constitue pas une autorisation de déploiement.

Le rapport final doit permettre d'établir une décision :

- GO : conditions de livraison satisfaites.
- GO CONDITIONNEL : réserves documentées à arbitrer.
- NO GO : anomalies bloquantes ou contrôles insuffisants.

Conditions minimales proposées :

- Aucune vulnérabilité critique ou majeure bloquante connue et non traitée.
- Aucune anomalie fonctionnelle P0 ou P1 bloquante non résolue.
- Build de production réussi.
- Tests obligatoires réussis.
- Couverture complète des thèmes et contenus traduisibles inventoriés.
- Traductions validées selon leur niveau de criticité.
- Routes publiques et privées vérifiées.
- Contrôles visuels réalisés.
- Sauvegardes et restauration vérifiées dans le périmètre applicable.
- Documentation de déploiement disponible.
- Procédure de retour arrière disponible.
- Risques résiduels documentés.

Ne jamais présenter ces vérifications comme une garantie absolue de sécurité ou d'absence de défaut.

La fusion dans main, la migration en production et la mise en ligne finale nécessitent mon autorisation explicite.

## 40 — ORDRE D'EXÉCUTION

PHASE 01 — Reprise de contexte et inventaire.

PHASE 02 — Audit initial exhaustif en lecture seule.

PHASE 03 — Registre des anomalies et priorisation.

PHASE 04 — Sécurisation critique.

PHASE 05 — Consolidation du code et intégrité des données.

PHASE 06 — Corrections fonctionnelles et synchronisation globale.

PHASE 07 — Internationalisation totale.

PHASE 08 — SEO technique et international.

PHASE 09 — Qualité visuelle et captures automatisées.

PHASE 10 — Réalisme, accessibilité et qualité audio.

PHASE 11 — Performances.

PHASE 12 — Tests exhaustifs et validation scientifique.

PHASE 13 — CI/CD et automatisation permanente.

PHASE 14 — Documentation et capitalisation UPS.

PHASE 15 — Préparation de la préproduction.

PHASE 16 — Audit final et décision GO / NO GO.

Les recherches et audits indépendants peuvent être organisés parallèlement lorsque cela améliore l'efficacité.

Respecter les dépendances entre les chantiers.

Poursuivre les tâches indépendantes lorsqu'une autre tâche rencontre un blocage non généralisé.

Ne pas attendre inutilement une nouvelle instruction GO pour chaque correction autorisée.

## 41 — BILAN ET JAUGES DE PROGRESSION

À la fin de chaque cycle, respecter impérativement :

F → TF → RF → BIL → JP → JPGLOB.

Fournir :

- Les interventions effectuées.
- Les fichiers concernés.
- Les tests effectivement exécutés.
- Les résultats et corrections.
- Les erreurs restantes.
- Les captures disponibles.
- Les documents actualisés.
- Le commit et la branche, si applicables.
- La prochaine action.

Présenter une jauge pour chaque chantier :

- CRA.
- SEC.
- I18N.
- SEO.
- VQA.
- PERF.
- AUDIO.
- QA.
- A11Y.
- DATA.
- SCI.
- ASSET.
- OBS.
- DRP.
- CI/CD.
- DOC.
- UPS.
- PRA.

Distinguer la progression de l'audit, celle des corrections et celle de la validation effective.

Calculer les pourcentages à partir de critères mesurables et d'un inventaire identifié.

Ne pas confondre progression estimée et progression démontrée.

Fournir une jauge globale JPGLOB et un bilan des anomalies par criticité.

## 42 — LIVRABLES FINAUX

Fournir :

1. Un audit complet du code.
2. Un rapport de sécurité.
3. Un registre des vulnérabilités corrigées et résiduelles.
4. Une matrice complète des traductions.
5. Un rapport SEO national et international.
6. Une galerie de captures d'écran réelles.
7. Un rapport visuel avant/après.
8. Un rapport de performances.
9. Un rapport des tests.
10. Un registre des anomalies.
11. Une documentation technique actualisée.
12. Une documentation de déploiement.
13. Un plan de sauvegarde et restauration.
14. Une extraction des règles universelles UPS.
15. Un document de passation.
16. Une checklist de mise en production.
17. Une synthèse finale GO / NO GO.

## 43 — ORDRE DE LANCEMENT

GO_PRA_TOTAL est activé.

Commencer immédiatement par la prise de connaissance de l'état réel du dépôt et l'audit initial.

Ne pas limiter le chantier à une simple analyse théorique ou à la rédaction d'un plan.

Après établissement du diagnostic, engager progressivement les corrections autorisées, les tests, les automatisations et la consolidation.

Respecter tous les travaux précédemment réalisés sur COCKPIT SCHOOL.

Préserver les chantiers en cours et leurs historiques.

Ne pas déployer en production.

Ne pas fusionner dans main.

Ne pas annoncer une validation sans preuves.

Instaurer durablement les standards de qualité J3DS pour toutes les futures interventions.

OBJECTIF FINAL : disposer d'une plateforme COCKPIT SCHOOL cohérente, maintenable, sécurisée, multilingue, optimisée, visuellement nette, documentée, testée et prête à être soumise à une décision de mise en production.

GO_PRA_TOTAL.

FIN DE DIRECTIVE.