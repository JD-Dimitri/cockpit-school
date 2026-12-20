COCKPIT SCHOOL SIMULATOR — COHÉRENCE GLOBALE DES PERSONNAGES ET DES ENVIRONNEMENTS 3D

Cette demande est cumulative. Elle ne remplace aucune des exigences précédemment validées.

1. INTERFACE ET BLOCS EXPLICATIFS

- Aucun bloc explicatif ne doit masquer les commandes, les instruments, les personnages ou les équipements à contrôler.
- Adapter dynamiquement le positionnement des blocs à la scène.
- Permettre leur réduction, leur déplacement et leur réouverture.
- Conserver les checklists et leur fonctionnement actuel.

2. ANATOMIE DES PERSONNAGES

- Corriger les mains anormalement pliées, les doigts, les poignets, les bras, les coudes, les genoux et les chevilles.
- Respecter les amplitudes articulaires humaines.
- Adapter les postures aux actions réellement effectuées.
- Supprimer les déformations anatomiques et les mouvements artificiels.
- Utiliser des animations cohérentes avec la morphologie de chaque personnage.

3. CONTRÔLE DES ÉQUIPEMENTS

- Placer le personnage devant l'équipement réellement concerné par l'étape.
- Orienter son corps, sa tête et son regard vers cet équipement.
- Adapter ses gestes à la nature du contrôle.
- Permettre une rotation de la caméra à 360 degrés autour de l'équipement, ainsi que le zoom et le changement d'angle.
- Identifier visuellement les éléments à contrôler.
- Synchroniser les actions du personnage, la checklist, la caméra et l'état de l'équipement.

4. RESPECT DES LOIS PHYSIQUES

- Aucun pied ne doit s'enfoncer dans le sol.
- Aucun personnage ne doit flotter.
- Aucun personnage ne doit traverser un mur, un siège, un aéronef, un objet ou un autre personnage.
- Respecter la gravité, les collisions, les surfaces de contact, les obstacles, les dénivelés et les escaliers.
- Adapter dynamiquement la position des pieds à la géométrie réelle du terrain.
- Utiliser notamment la cinématique inverse (IK) lorsque l'architecture technique le permet.
- Respecter le document CORRESPONDANCES_LOIS_PHYSIQUES.md.

5. RÉACTIONS DES PERSONNAGES AUX CONDITIONS MÉTÉOROLOGIQUES

Les conditions météorologiques ne doivent plus être uniquement des effets visuels. Elles doivent influencer le comportement des personnages présents dans les scènes.

PLUIE :
- Réactions corporelles naturelles.
- Vêtements progressivement humides selon l'exposition.
- Protection éventuelle de la tête.
- Recherche d'un abri lorsque la situation le permet.
- Adaptation des déplacements sur les surfaces mouillées.

VENT :
- Mouvements des vêtements et des cheveux selon la direction et l'intensité du vent.
- Adaptation de la posture et des déplacements.
- Réactions progressivement plus marquées lorsque le vent augmente.

FROID :
- Frissons et gestes naturels de protection thermique.
- Vêtements adaptés lorsque le contexte le permet.
- Condensation respiratoire lorsque les conditions physiques le justifient.

CHALEUR :
- Gestes naturels de réaction à la chaleur.
- Transpiration progressive lorsque pertinente.
- Adaptation comportementale selon la durée d'exposition.

NEIGE ET VERGLAS :
- Adaptation de la démarche.
- Accumulation progressive de neige sur les surfaces exposées.
- Réduction de l'adhérence.
- Prise en compte du risque de glissade.

ORAGE ET GRÊLE :
- Réactions adaptées au niveau de danger.
- Recherche d'une protection lorsque nécessaire.
- Interruption des activités extérieures lorsque les règles de sécurité applicables l'exigent.

ENSOLEILLEMENT :
- Adaptation du regard et des expressions faciales.
- Protection naturelle des yeux en cas d'éblouissement.
- Cohérence des ombres avec la position du soleil.

6. COHÉRENCE INTÉRIEUR / EXTÉRIEUR

Un personnage situé dans une cabine fermée, un cockpit ou un bâtiment ne doit pas subir directement les précipitations et le vent extérieur.

Tenir compte :
- des portes et fenêtres ouvertes ou fermées ;
- de la température intérieure ;
- de la climatisation ;
- de l'exposition réelle ;
- des transitions entre intérieur et extérieur ;
- de la persistance éventuelle de l'humidité des vêtements.

7. ARCHITECTURE TRANSVERSALE

Ne pas créer des corrections isolées pour chaque scénario.

Mettre en place des mécanismes mutualisés pour :
- la gestion anatomique ;
- les animations ;
- les collisions ;
- les interactions avec les équipements ;
- l'adaptation des pieds au terrain ;
- les comportements météorologiques ;
- la synchronisation entre simulation, personnages et environnement.

Utiliser une source commune pour les données météorologiques afin d'éviter toute incohérence entre la carte, le radar, les instruments, les scènes 3D et les réactions des personnages.

8. PÉRIMÈTRE OBLIGATOIRE

Appliquer ces exigences à TOUS :
- les modèles d'aéronefs ;
- les parcours ;
- les scénarios ;
- les stages pédagogiques ;
- les environnements aéroportuaires ;
- les pilotes et copilotes ;
- les passagers ;
- les personnels navigants ;
- les personnels au sol ;
- les instructeurs ;
- les autres personnages.

Aucune exception non documentée.

9. VALIDATION

Tester les comportements dans différentes conditions météorologiques, sur différents terrains, dans les bâtiments, dans les cabines et autour des aéronefs.

Vérifier les transitions et les changements météorologiques en cours de scénario.

Ne pas déclarer une fonctionnalité terminée sans validation technique. Distinguer les tests automatisés réussis des validations visuelles restant à effectuer.

Respecter AGENTS.md, J3DS AI SYNC, la branche autorisée et les documents de suivi.

Effectuer les commits et push incrémentaux conformément aux autorisations existantes.

Aucune fusion dans main.
Aucun déploiement en production.

Terminer par F → TF → RF → BIL → JP → JPGLOB.