# DIRECTIVE J3DS — GO_COCKPIT_3D_REALISM_TOTAL

Directive de l'auteur du 23/12/2026 à 10:15 (Europe/Paris), reproduite telle quelle. Rattachée à GO_PRA_TOTAL et GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL (§ 01). Les « références photographiques de cockpits réels transmises » (§ 02) n'ont pas été reçues dans cette session.

---

## 01 — REJET DU RENDU ACTUEL

Les captures récemment produites des cockpits ne correspondent pas à mes exigences.

Les tableaux de bord sont trop plats, simplifiés, incomplets et insuffisamment réalistes.

La production de captures d'écran ne constitue pas une preuve de conformité graphique.

Les captures actuelles doivent être enregistrées comme preuves des insuffisances à corriger.

Intégrer immédiatement cette directive à GO_PRA_TOTAL et à GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL.

## 02 — OBJECTIF OBLIGATOIRE

Obtenir des cockpits entièrement modélisés en 3D, détaillés et visuellement proches de la réalité, avec une instrumentation fonctionnelle et correctement intégrée.

Le niveau de réalisme recherché doit correspondre aux références photographiques de cockpits réels transmises.

Ne pas se contenter d'un tableau de bord plat, d'une image de fond, de rectangles noirs, de textures simplifiées ou d'informations de vol superposées.

Il doit être possible de reconnaître visuellement le modèle d'aéronef à partir de son cockpit, indépendamment du nom affiché.

## 03 — PÉRIMÈTRE TOTAL

Appliquer cette exigence à tous les modèles actuellement disponibles et futurs :

- Airbus A320.
- Airbus A330.
- Airbus A350.
- Boeing 777.
- Cessna 172.
- Learjet 60.
- Airbus H125.
- Robinson R44.
- Rafale.
- Tous les autres modèles présents dans le projet.

Ne pas utiliser un cockpit générique légèrement recoloré pour représenter plusieurs aéronefs.

Chaque modèle doit correspondre à sa configuration réelle de référence, en tenant compte des variantes retenues.

## 04 — AUDIT TECHNIQUE DU RENDU EXISTANT

Avant correction, rechercher les causes réelles des insuffisances visibles.

Vérifier :

- Géométrie des modèles 3D.
- Modèles et textures manquants.
- Composants non chargés.
- Écrans non rendus.
- Problèmes de canvas et WebGL.
- Erreurs de chargement des ressources.
- Éclairage.
- Position des caméras.
- Clipping.
- Occultation involontaire des instruments.
- Modes graphiques de repli.
- Rendu logiciel ou GPU.
- Synchronisation des captures avec la fin du chargement.

Ne pas considérer qu'un défaut est nécessairement causé par la géométrie si les instruments ne sont pas correctement chargés.

Distinguer les insuffisances du modèle 3D des anomalies du moteur de rendu.

## 05 — MODÉLISATION TRIDIMENSIONNELLE

Modéliser avec précision, selon chaque aéronef :

- Tableau de bord principal.
- Encadrements des instruments.
- Casquette du tableau de bord.
- Écrans.
- Boutons.
- Interrupteurs.
- Molettes.
- Commandes rotatives.
- Panneaux latéraux.
- Consoles centrales.
- Panneaux supérieurs.
- Manettes.
- Manches ou sidesticks.
- Palonniers.
- Sièges.
- Accoudoirs.
- Harnais.
- Pare-brises.
- Montants des vitres.
- Pare-soleil.
- Éclairages internes.
- Inscriptions et repères techniques.

Respecter les proportions, inclinaisons, volumes, distances et positions relatives.

Les composants doivent présenter une profondeur géométrique crédible.

Éviter les grandes surfaces uniformes dépourvues de détails.

## 06 — INSTRUMENTATION INTÉGRÉE

Intégrer les instruments directement dans le cockpit 3D.

Les données affichées doivent être synchronisées avec le moteur de simulation.

Selon l'aéronef, intégrer les représentations pédagogiques et fonctionnelles appropriées :

- PFD.
- ND.
- MFD.
- ECAM.
- EICAS.
- FMC.
- FMS.
- MCDU.
- FCU.
- MCP.
- Instruments analogiques.
- Instruments de navigation.
- Instruments moteur.
- Indicateurs auxiliaires.
- Radio et communications.
- Alertes visuelles.

Respecter les différences entre les familles d'aéronefs.

Ne pas attribuer arbitrairement à un Airbus la configuration d'un Boeing, ni à un Cessna celle d'un avion de ligne.

Pour les aéronefs militaires, utiliser uniquement les informations publiques nécessaires à une représentation visuelle et pédagogique non opérationnelle.

Documenter les approximations et les instruments non encore fonctionnels.

## 07 — MATÉRIAUX ET TEXTURES

Mettre en place des matériaux réalistes :

- Métal.
- Plastique.
- Composite.
- Verre.
- Tissu.
- Cuir.
- Surfaces peintes.
- Surfaces mates.
- Surfaces réfléchissantes.

Utiliser des matériaux PBR lorsque pertinent.

Prévoir des textures suffisamment détaillées, des propriétés de rugosité adaptées, des cartes normales et des détails de surface.

Garantir la lisibilité des inscriptions et symboles.

Utiliser des ressources originales ou légalement autorisées.

Ne pas reproduire illicitement les ressources graphiques d'un autre simulateur commercial.

## 08 — ÉCLAIRAGE ET IMMERSION

Garantir un éclairage cohérent avec :

- L'heure.
- L'environnement extérieur.
- La météo.
- Les sources lumineuses internes.
- Le rétroéclairage des instruments.
- Les écrans actifs.
- Les ombres.
- Les reflets.
- Le jour.
- La nuit.

Les instruments doivent rester lisibles dans les conditions appropriées.

Les pare-brises et fenêtres doivent présenter une apparence physique cohérente, tout en permettant une visibilité extérieure réaliste.

## 09 — CAMÉRAS ET POSITIONS DU PILOTE

La vue par défaut doit correspondre à la position réelle des yeux du pilote assis regardant devant lui.

Respecter les conventions déjà définies concernant les côtés gauche et droit de l'aéronef.

Prévoir :

- Vue pilote.
- Vue copilote lorsque applicable.
- Vue générale du cockpit.
- Vue rapprochée du tableau de bord.
- Vue du panneau supérieur.
- Vue de la console centrale.
- Vue des commandes latérales.
- Rotation naturelle de la tête.
- Zoom vers les instruments.
- Retour à la position initiale.

Éviter les traversées de géométrie, les distorsions excessives de perspective et les occultations injustifiées.

## 10 — INTERACTIVITÉ

Les équipements représentés doivent être interactifs lorsque leur fonctionnement est prévu dans le périmètre pédagogique du projet.

Les boutons, molettes et commandes doivent présenter un retour visuel cohérent lors de leur activation.

Les animations doivent correspondre à l'action réalisée.

Les instruments doivent évoluer selon les données simulées.

Ne pas présenter un bouton purement décoratif comme une fonctionnalité opérationnelle.

Distinguer :

- Équipements décoratifs.
- Équipements interactifs.
- Équipements fonctionnels.
- Équipements pédagogiquement simulés.
- Équipements non encore implémentés.

## 11 — DISTINCTION ENTRE MODE RÉALISTE ET MODE PÉDAGOGIQUE

Conserver les tableaux de bord 2D existants lorsqu'ils présentent un intérêt pédagogique.

Créer ou harmoniser deux modes clairement distincts :

MODE COCKPIT 3D RÉALISTE :

- Immersion.
- Géométrie détaillée.
- Instruments intégrés.
- Perspective réaliste.
- Interactions avec les équipements.

MODE INSTRUMENTS PÉDAGOGIQUES :

- Présentation simplifiée.
- Agrandissement des instruments.
- Explications.
- Annotations.
- Exercices IFR/VFR.
- Aides à la compréhension.

Les deux modes doivent partager les mêmes données de simulation lorsque pertinent.

Le mode pédagogique ne doit jamais servir de substitut au cockpit 3D réaliste.

## 12 — RÉFÉRENCES VISUELLES PAR AÉRONEF

Constituer un dossier de références pour chaque modèle.

Prévoir des références documentées concernant :

- Vue générale.
- Vue pilote.
- Vue copilote.
- Tableau de bord.
- Panneau supérieur.
- Console centrale.
- Commandes.
- Sièges.
- Vitres.
- Matériaux.
- Éclairage.

Privilégier les références publiques et légalement utilisables.

Identifier précisément les variantes d'aéronefs retenues.

Ne pas prétendre avoir obtenu une fidélité exacte lorsqu'une référence est indisponible.

## 13 — PERFORMANCE GRAPHIQUE

Optimiser les modèles sans sacrifier leur qualité visuelle fondamentale.

Prévoir :

- Niveaux de détail adaptés.
- Instanciation des composants répétitifs.
- Chargement progressif.
- Optimisation des textures.
- Gestion de la mémoire GPU.
- Profils graphiques.
- Optimisation des ombres.
- Optimisation des éclairages.
- Limitation des ressources inutiles.

Vérifier le rendu sur PC et mobile.

Les profils graphiques inférieurs ne doivent pas rendre les instruments illisibles ou provoquer leur disparition.

## 14 — CAPTURES OBLIGATOIRES PAR AÉRONEF

Produire au minimum les trois captures suivantes pour chaque cockpit :

CAPTURE 01 — VUE PILOTE

Position assise normale, regard vers l'avant, instruments principaux visibles, environnement extérieur cohérent.

CAPTURE 02 — TABLEAU DE BORD

Vue permettant d'apprécier la qualité des instruments, boutons, molettes, inscriptions, volumes et matériaux.

CAPTURE 03 — VUE GÉNÉRALE

Présentation de l'ensemble de l'architecture intérieure du cockpit, des consoles, sièges et panneaux applicables.

Ajouter pour les scènes concernées :

- Vue de nuit.
- Vue du panneau supérieur.
- Vue de la console centrale.
- Vue copilote.

Fournir chaque capture individuellement en haute définition, avec possibilité d'agrandissement.

Ne pas fournir uniquement des mosaïques réduites rendant les détails impossibles à examiner.

Produire les comparaisons avant/après.

Les captures doivent impérativement provenir de l'application réellement exécutée.

## 15 — VALIDATION VISUELLE

Créer une matrice de validation pour chaque cockpit comprenant :

- Fidélité morphologique.
- Géométrie 3D.
- Instrumentation.
- Matériaux.
- Textures.
- Éclairage.
- Commandes.
- Interactivité.
- Position des caméras.
- Netteté.
- Lisibilité.
- Synchronisation des données.
- Performances.
- Captures disponibles.

Contrôler le contenu de chaque capture et non uniquement son existence.

Une image présentant des écrans absents, un tableau de bord vide ou des modèles géométriques simplifiés ne doit pas être considérée comme conforme.

Lorsque l'évaluation nécessite un jugement esthétique ou technique humain, signaler que la validation visuelle humaine reste nécessaire.

## 16 — EXTENSION À TOUT LE PROJET

Appliquer le même niveau d'exigence tridimensionnelle aux autres environnements réalistes de COCKPIT SCHOOL :

- Cabines passagers.
- Personnages.
- Équipages.
- Intérieurs aéroportuaires.
- Bâtiments.
- Salles d'embarquement.
- Aéronefs vus de l'extérieur.
- Bagages.
- Véhicules au sol.
- Environnements terrestres.
- Démonstrations de sécurité.

Ne pas limiter les améliorations à un seul appareil ou scénario.

## 17 — INTÉGRATION PERMANENTE AUX DIRECTIVES J3DS

Inscrire ces exigences dans :

- GO_PRA_TOTAL.
- GO_VISUAL_SHARPNESS_TOTAL.
- GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL.
- AGENTS.md.
- CLAUDE.md.
- Les documents de suivi.
- Les critères DOD.
- Le registre UPS applicable aux projets 3D.

En faire une condition permanente de validation de toute nouvelle implémentation comportant un environnement 3D réaliste.

## 18 — EXÉCUTION ET SYNCHRONISATION

Commencer par l'audit des cockpits actuellement rendus.

Identifier les éléments communs défectueux et les éléments propres à chaque aéronef.

Prioriser la correction du moteur de rendu et des composants communs lorsqu'elle permet d'améliorer simultanément plusieurs modèles.

Poursuivre les corrections par modèle d'aéronef jusqu'à couverture exhaustive du périmètre.

Intégrer les tests et captures automatisés.

Respecter AI SYNC et les autorisations Git existantes.

Ne pas fusionner dans main.

Ne pas déployer en production.

Terminer chaque cycle par :

F → TF → RF → BIL → JP → JPGLOB.

OBJECTIF FINAL :

Le cockpit ne doit plus donner l'impression d'un tableau de bord 2D placé derrière une vitre.

Il doit donner à l'utilisateur l'impression visuelle d'être réellement installé à la place du pilote, dans un environnement tridimensionnel détaillé, cohérent, identifiable et pédagogiquement fonctionnel.

GO_COCKPIT_3D_REALISM_TOTAL.

FIN DE DIRECTIVE.