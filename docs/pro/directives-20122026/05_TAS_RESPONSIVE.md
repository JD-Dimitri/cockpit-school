COCKPIT SCHOOL SIMULATOR
CORRECTION TAS — RESPONSIVE COCKPIT — TOUS PARCOURS

Cette demande est cumulative avec le GLOBAL REALISM AUDIT et toutes les exigences précédentes.

==================================================
1. AFFICHAGE DE LA LIGNE JAUNE DU TAS
==================================================

- Rétablir l'affichage de la ligne jaune demandée sur les instruments de navigation concernés.
- Identifier précisément sa fonction dans le code existant et dans la représentation instrumentale de chaque aéronef.
- Corriger sa visibilité, son positionnement, son orientation et son éventuelle disparition.
- Garantir sa synchronisation avec les données réelles de la simulation.
- Vérifier son comportement au sol, pendant le roulage, le décollage, la montée, la croisière, la descente et l'atterrissage.
- Synchroniser les affichages côté pilote et côté copilote.
- Préserver sa lisibilité lors des changements de résolution, de zoom et de mode d'affichage.
- Ne pas utiliser une simple ligne jaune décorative ou statique.
- Respecter la symbologie réelle des instruments de chaque aéronef.
- Ne pas confondre TAS, IAS, GS, cap et route suivie.

Si la ligne demandée correspond à une aide pédagogique et non à une symbologie réelle de l'instrument, la distinguer clairement de l'instrumentation authentique et permettre son activation dans le mode pédagogique.

==================================================
2. BLOC DE BOUTONS RESPONSIVE
==================================================

Revoir intégralement la disposition des blocs de commandes.

Anomalies constatées :
- Boutons disposés dans une colonne verticale excessive.
- Grandes zones inutilisées.
- Panneaux partiellement hors écran.
- Superposition de plusieurs éléments.
- Instruments potentiellement masqués.
- Mauvaise exploitation de la surface disponible.

Exigences :
- Interface parfaitement adaptée aux ordinateurs, tablettes et smartphones.
- Adaptation à la largeur et à la hauteur disponibles.
- Compatibilité portrait et paysage.
- Aucun débordement horizontal de la page.
- Aucun bouton inaccessible.
- Aucun texte tronqué involontairement.
- Aucun chevauchement non maîtrisé.
- Organisation des commandes par familles fonctionnelles.
- Redimensionnement dynamique des panneaux.
- Possibilité de réduire et rouvrir les groupes de commandes.
- Conservation de la disposition choisie par l'utilisateur.

==================================================
3. MODE ORDINATEUR
==================================================

- Exploiter intelligemment la largeur de l'écran.
- Regrouper les commandes liées entre elles.
- Préserver l'organisation authentique du cockpit.
- Éviter les colonnes disproportionnées.
- Permettre l'utilisation de la souris, du clavier et des commandes tactiles.
- Prévoir un mode plein écran fonctionnel.
- Garantir l'accès permanent aux instruments nécessaires.

==================================================
4. MODE TABLETTE ET SMARTPHONE
==================================================

- Adapter les commandes à une utilisation tactile.
- Prévoir des zones tactiles suffisamment grandes.
- Utiliser des panneaux rétractables et des groupes de commandes accessibles.
- Permettre le zoom et le déplacement dans le cockpit.
- Adapter les checklists au format mobile.
- Garantir l'accès aux cartes, radars et instruments.
- Préserver la visibilité de la scène principale.
- Éviter les activations accidentelles lors du déplacement de la caméra.

Ne pas simplifier le fonctionnement de la simulation uniquement parce que l'utilisateur utilise un smartphone.

Adapter la présentation, pas la logique métier.

==================================================
5. INTERFACE DU COCKPIT
==================================================

Distinguer clairement :

A. Le cockpit fidèle à l'aéronef :
- instruments ;
- commandes physiques ;
- panneaux de contrôle ;
- écrans ;
- géométrie.

B. Les aides pédagogiques :
- checklists ;
- explications ;
- progression ;
- chronomètres ;
- dialogues ;
- navigation entre les étapes.

Les aides pédagogiques ne doivent jamais déformer la disposition réelle des instruments ni bloquer leur utilisation.

==================================================
6. PÉRIMÈTRE OBLIGATOIRE
==================================================

Appliquer à TOUS :
- les modèles d'aéronefs ;
- les parcours ;
- les scénarios ;
- les étapes ;
- les cockpits ;
- les cartes ;
- les checklists ;
- les blocs de commandes ;
- les espaces pédagogiques ;
- les langues disponibles.

Ne pas corriger uniquement le Boeing 777-300ER visible sur la capture.

Mutualiser les composants responsive lorsque cela est possible, tout en respectant les particularités de chaque aéronef.

==================================================
7. TESTS ET VALIDATIONS
==================================================

Tester au minimum les résolutions suivantes :

SMARTPHONES
320 × 568
390 × 844
430 × 932

TABLETTES
768 × 1024
1024 × 768

ORDINATEURS
1366 × 768
1920 × 1080
2560 × 1440
3840 × 2160

Tester également :
- orientation portrait et paysage ;
- plein écran ;
- redimensionnement dynamique ;
- zoom ;
- changement de langue ;
- changement de parcours ;
- changement d'aéronef ;
- ouverture simultanée de plusieurs panneaux ;
- navigation tactile ;
- conservation des données et de la progression.

Ne pas déclarer la conformité responsive sans vérifications visuelles et fonctionnelles.

==================================================
8. SUIVI
==================================================

Intégrer ces exigences au GLOBAL REALISM AUDIT.

Respecter AGENTS.md, les documents de passation,
CORRESPONDANCES_LOIS_PHYSIQUES.md et J3DS AI SYNC.

Vérifier la branche autorisée.
Effectuer les tests et les commits/push incrémentaux autorisés.
Aucune fusion dans main.
Aucun déploiement en production.

F -> TF -> RF -> BIL -> JP -> JPGLOB