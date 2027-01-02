GO_3D_SUP — REFONTE ARCHITECTURALE ET PHYSIQUE 3D INTÉGRALE
COCKPIT SCHOOL SIMULATOR — 19/12/2026

PRIORITÉ : CRITIQUE ET BLOQUANTE

Dépôt : JD-Dimitri/cockpit-school
Branche : realistic-3d-immersion

1. MISSION GÉNÉRALE

Reprendre intégralement la cohérence architecturale, géométrique,
anatomique, physique et comportementale de COCKPIT SCHOOL SIMULATOR.

Les corrections précédentes sont insuffisantes.

Il existe toujours des incohérences majeures :
- Personnages dont les corps présentent des trous.
- Visages et crânes déformés.
- Mains traversant le corps.
- Membres traversant d'autres membres.
- Personnages imbriqués les uns dans les autres.
- Personnages traversant les sièges et les cloisons.
- Personnages reproduisant les mêmes gestes.
- Personnages conservant leur comportement normal en cas de crash.
- Mains flottantes dans le champ de vision.
- Siège du Rafale situé en dehors de l'aéronef.
- Cabines et cockpits insuffisamment aménagés.
- Architectures artificiellement rectangulaires.
- Tableaux de bord plats et disproportionnés.
- Absence de courbures réalistes.

Ne pas ajouter simplement des textures sur des géométries incorrectes.

Corriger les causes fondamentales.

Cette mission concerne TOUS LES AÉRONEFS, TOUS LES PERSONNAGES,
TOUS LES BÂTIMENTS, TOUS LES PARCOURS, TOUTES LES ÉTAPES
ET TOUS LES SCÉNARIOS.

2. AUDIT PRÉALABLE

Lire AGENTS.md et les documents de suivi et de passation.

Identifier :
- Tous les générateurs de géométries 3D.
- Tous les modèles d'aéronefs.
- Tous les systèmes de collision.
- Tous les modèles humains.
- Tous les squelettes et animations.
- Toutes les caméras.
- Tous les systèmes de navigation des personnages.
- Tous les environnements aéroportuaires.
- Tous les matériaux et éclairages.
- Tous les systèmes de gestion des scénarios.

Examiner notamment :
frontend/src/legacy-ext/cabine.ts
frontend/src/legacy-ext/cabembarq.ts
frontend/src/legacy-ext/humains.ts

Identifier les autres fichiers réellement responsables des cockpits,
des fuselages, des bâtiments et des scènes.

Ne pas présumer que les noms des modules proposés ci-dessous existent.

3. REFONTE DES ARCHITECTURES DES AÉRONEFS

Chaque aéronef doit posséder sa propre architecture 3D.

INTERDICTION de réutiliser un cockpit générique légèrement modifié
pour représenter des aéronefs fondamentalement différents.

Chaque modèle doit respecter :
- Les proportions générales de l'appareil.
- La courbure du fuselage.
- La section réelle ou documentée du fuselage.
- L'inclinaison des parois.
- La géométrie du plancher.
- La courbure du plafond.
- L'épaisseur des cloisons.
- Les ouvertures des portes.
- Les encadrements des hublots.
- Les formes des vitrages du cockpit.
- La forme et la disposition des tableaux de bord.
- Les consoles centrales et latérales.
- Les espaces réellement disponibles.
- Les différents postes de l'équipage.

Les surfaces réellement planes doivent rester planes.
Les surfaces courbes doivent réellement être modélisées en 3D.

Ne pas représenter un fuselage par une succession de murs droits.

4. BASE TECHNIQUE — GÉOMÉTRIE PARAMÉTRIQUE

Adapter ce générateur Three.js à l'architecture existante.

Il constitue une base pour générer des surfaces à partir de sections
transversales variables, notamment les fuselages, plafonds et parois.

Les dimensions doivent être définies pour chaque aéronef.
Ne pas présenter des dimensions estimées comme des mesures certifiées.

function createLoftGeometry(THREE, sections, segments = 64) {
  if (sections.length < 2) {
    throw new Error("Deux sections au minimum sont nécessaires");
  }

  if (!Number.isInteger(segments) || segments < 3) {
    throw new Error("Nombre de segments invalide");
  }

  const positions = [];
  const indices = [];
  const uvs = [];

  sections.forEach((section, row) => {
    const {
      z,
      radiusX,
      radiusY,
      centerX = 0,
      centerY = 0
    } = section;

    if (
      ![z, radiusX, radiusY, centerX, centerY].every(Number.isFinite)
      || radiusX <= 0
      || radiusY <= 0
    ) {
      throw new Error("Section géométrique invalide");
    }

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const angle = t * Math.PI * 2;

      positions.push(
        centerX + Math.cos(angle) * radiusX,
        centerY + Math.sin(angle) * radiusY,
        z
      );

      uvs.push(
        t,
        row / (sections.length - 1)
      );
    }
  });

  for (let row = 0; row < sections.length - 1; row++) {
    for (let col = 0; col < segments; col++) {
      const a = row * (segments + 1) + col;
      const b = a + 1;
      const c = a + segments + 1;
      const d = c + 1;

      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(uvs, 2)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}

Cette fonction génère uniquement une enveloppe paramétrique.

La compléter impérativement par :
- Des profils non elliptiques lorsque nécessaire.
- Des sections adaptées à chaque modèle.
- Des ouvertures géométriques véritables.
- Des jointures sans trous accidentels.
- Des normales cohérentes aux raccords.
- Des enveloppes intérieures et extérieures distinctes.
- Des épaisseurs réalistes.
- Des colliders adaptés.
- Des matériaux physiquement crédibles.
- Des niveaux de détail LOD.

Privilégier des modèles GLB/GLTF de qualité, correctement licenciés,
lorsque la géométrie paramétrique est insuffisante.

5. COCKPITS — RECONSTRUCTION COMPLÈTE

Chaque cockpit doit comprendre une architecture tridimensionnelle
continue et réaliste :

- Pare-brise et montants.
- Casquette incurvée du tableau de bord.
- Tableau de bord principal.
- Écrans encastrés.
- Instruments analogiques lorsque nécessaires.
- Commandes en relief.
- Consoles latérales.
- Console centrale.
- Panneau supérieur.
- Palonniers.
- Manettes.
- Sièges.
- Harnais.
- Plancher.
- Cloisons.
- Rangements.
- Éclairage des instruments.
- Éclairage ambiant.

Les éléments doivent avoir du volume.

Ne pas utiliser de simples rectangles flottants comme représentation
définitive des équipements.

Conserver intégralement les fonctionnalités existantes des commandes,
écrans, calculateurs, instruments et procédures pédagogiques.

6. RAFALE

Modéliser une configuration biplace de type Rafale B.

- Pilote à l'avant.
- Second membre d'équipage à l'arrière.
- Sièges en tandem.
- Deux postes correctement aménagés.
- Équipage portant une tenue de vol adaptée.
- Casques, visières, harnais et équipements correctement positionnés.
- Verrière adaptée aux deux postes.
- Aucun siège à l'extérieur ou sous le fuselage.
- Aucune main flottante.
- Aucun membre traversant les commandes.
- Mains positionnées sur les commandes réellement utilisées.

En cas d'accident simulé, interrompre les animations de routine.
Déclencher une réaction cohérente avec l'état du scénario,
sans représentation graphique de blessures.

7. CESSNA

Reconstituer entièrement l'intérieur selon la variante représentée.

- Sièges avant et arrière.
- Tableau de bord.
- Volants de commande.
- Palonniers.
- Portières.
- Pare-brise et fenêtres latérales.
- Parois intérieures.
- Plafond.
- Rangements.
- Ceintures.
- Équipage et occupants prévus par le scénario.

Un aéronef occupé ne doit jamais apparaître vide.

8. CABINES DES AVIONS DE LIGNE

Reconstituer les véritables volumes architecturaux des cabines.

- Plafonds incurvés.
- Parois courbes du fuselage.
- Compartiments à bagages intégrés dans la géométrie.
- Hublots avec profondeur et encadrements.
- Sièges ergonomiques avec épaisseur.
- Appuie-têtes.
- Accoudoirs.
- Tablettes.
- Écrans de divertissement.
- Éclairages.
- Allées.
- Offices.
- Toilettes.
- Portes.
- Séparations entre classes.

Respecter les configurations propres à chaque appareil et variante.

Ne pas appliquer systématiquement une couleur violette à toute la cabine.

Prévoir des éclairages cohérents avec l'heure, la phase de vol
et le type d'aéronef.

9. SYSTÈME CENTRALISÉ DE COLLISION

Mettre en place un système de collision partagé par l'ensemble
du simulateur.

Chaque personnage doit disposer de volumes de collision articulés :

- Tête.
- Cou.
- Torse.
- Bassin.
- Épaules.
- Bras.
- Avant-bras.
- Mains.
- Doigts si nécessaire.
- Cuisses.
- Genoux.
- Tibias.
- Pieds.

Utiliser une combinaison adaptée de capsules, sphères,
boîtes orientées et colliders de géométrie.

Implémenter :
- Auto-collision anatomique.
- Collision entre deux personnages.
- Collision entre personnage et siège.
- Collision entre personnage et accoudoir.
- Collision avec les portes et les cloisons.
- Collision avec les bagages.
- Collision avec les coffres.
- Collision avec les commandes.
- Collision entre caméra et objets.

Les contacts physiques intentionnels restent autorisés.

Exemple :
Une main peut être posée sur une cuisse, mais elle ne doit
jamais pénétrer à l'intérieur de cette cuisse.

Une personne peut être assise sur un siège, mais son bassin
ne doit jamais traverser l'assise.

10. CINÉMATIQUE INVERSE ET CONTRAINTES ANATOMIQUES

Implémenter une couche de résolution des poses après animation.

Pipeline obligatoire :

ANIMATION SQUELETTIQUE
    ↓
LIMITES ANATOMIQUES DES ARTICULATIONS
    ↓
CINÉMATIQUE INVERSE
    ↓
RÉSOLUTION DES AUTO-COLLISIONS
    ↓
RÉSOLUTION DES COLLISIONS AVEC AUTRES PERSONNAGES
    ↓
RÉSOLUTION DES COLLISIONS AVEC LE MOBILIER
    ↓
VALIDATION DE LA POSE
    ↓
RENDU

Principe d'intégration :

function updateCharacter(character, dt, environment) {
  character.mixer.update(dt);

  environment.constraints.applyJointLimits(character);
  environment.ik.solveTargets(character);

  environment.collisions.resolveSelf(character);
  environment.collisions.resolveOtherCharacters(character);
  environment.collisions.resolveFurniture(character);

  character.object.updateMatrixWorld(true);

  const result = environment.validator.validatePose(character);

  if (result.valid) {
    character.lastValidPose = environment.poses.capture(character);
  } else if (character.lastValidPose) {
    environment.poses.restore(character, character.lastValidPose);
    environment.navigation.requestSafeReposition(character);
  }

  character.object.updateMatrixWorld(true);
}

Ce code définit le contrat du système à implémenter.

Créer véritablement les solveurs, les contraintes, les colliders
et les méthodes appelées.

Ne pas créer de méthodes vides qui renvoient toujours true.
Ne pas considérer cette interface seule comme une implémentation.

Pour les collisions complexes, itérer jusqu'à convergence dans
une limite de calcul adaptée.

11. DÉPLACEMENT INTELLIGENT DES PERSONNAGES

Utiliser des graphes de navigation ou navmeshes adaptés à chaque scène.

Les personnages doivent :
- Contourner les obstacles.
- Attendre lorsqu'un passage est occupé.
- Respecter les distances interpersonnelles.
- Ne pas pénétrer dans un autre corps.
- Laisser passer les autres lorsque nécessaire.
- Rejoindre leur siège par un chemin physiquement possible.
- Libérer les passages après leur utilisation.

Dans les espaces étroits, gérer des réservations de passage.

Ne pas créer de collision permanente entre deux personnes
qui se retrouvent face à face.

Aucun blocage définitif de l'embarquement n'est acceptable.

12. EMBARQUEMENT ET BAGAGES

Chaque passager dispose d'une identité, d'une morphologie,
d'un siège attribué et de bagages qui lui appartiennent.

Séquence réaliste selon les besoins du passager :

1. Entrer dans l'avion.
2. Repérer sa rangée.
3. Attendre si l'allée est occupée.
4. Se placer devant le compartiment.
5. Ouvrir le compartiment si nécessaire.
6. Saisir réellement son bagage.
7. Le soulever avec une posture crédible.
8. Le placer dans un emplacement libre.
9. Relâcher le bagage.
10. Fermer le compartiment si nécessaire.
11. Rejoindre le siège attribué.
12. S'asseoir.
13. Attacher sa ceinture lorsque requis.

Le bagage doit être physiquement relié à la main par une
contrainte de préhension pendant sa manipulation.

INTERDIT :
- Les bagages flottants.
- Les valises traversant le plafond.
- Les mains traversant les coffres.
- Tous les passagers levant simultanément les bras.
- La duplication d'un passager assis et debout.
- La disparition du passager lors du changement de caméra.

13. ANIMATIONS HUMAINES INDIVIDUALISÉES

Interdire les boucles gestuelles identiques appliquées
indifféremment à toute une foule.

Créer une machine à états individuelle :

IDLE
WALK
WAIT
LOOK_AROUND
SEARCH_SEAT
OPEN_COMPARTMENT
LIFT_LUGGAGE
STOW_LUGGAGE
CLOSE_COMPARTMENT
ENTER_SEAT
SIT
REST
READ
WATCH_SCREEN
CONVERSE
SLEEP
REACT_TURBULENCE
REACT_EMERGENCY

Les gestes doivent dépendre :
- De la situation.
- De l'environnement.
- De l'activité du personnage.
- De l'espace disponible.
- De sa morphologie.
- De son rôle.
- De son tempérament.

Varier naturellement les durées, les pauses, les regards
et les transitions.

Les animations ponctuelles doivent s'arrêter après leur action.

Il ne faut pas simuler l'humanité par une agitation permanente.

14. CORPS HUMAINS — INTÉGRITÉ VISUELLE

Auditer tous les modèles humains existants.

Vérifier :
- Topologie.
- Triangles.
- Normales.
- Skinning.
- Poids des os.
- Matrices de liaison.
- Matériaux.
- Cheveux.
- Vêtements.
- Visibilité des surfaces.
- Raccords anatomiques.
- Variantes de morphologie.
- Niveaux de détail.

Aucun trou involontaire dans le crâne, le visage ou le corps.

Aucune partie interne du corps visible par erreur.

Les vêtements doivent suivre les mouvements sans traverser
la peau ni créer de corps évidé.

Ne pas dissimuler les défauts en rendant les personnages invisibles.

15. CAMÉRAS

Implémenter une collision physique des caméras avec :
- Les corps.
- Les têtes.
- Les sièges.
- Les parois.
- Les plafonds.
- Les portes.
- Les commandes.

En vue subjective, empêcher les doubles représentations
du corps du personnage contrôlé.

Aucune caméra ne doit entrer dans un crâne ou traverser
un autre personnage.

16. ARCHITECTURE DES BÂTIMENTS

Appliquer la même exigence de réalisme à TOUS les bâtiments.

Aérogares, halls, salles d'embarquement, passerelles,
zones d'enregistrement, contrôles de sûreté, salles d'attente,
offices, hangars, tours de contrôle et bâtiments techniques.

Modéliser selon les caractéristiques architecturales de chaque lieu :

- Volumes.
- Courbures.
- Façades.
- Verrières.
- Structures porteuses.
- Piliers.
- Plafonds.
- Escaliers.
- Escalators.
- Portes.
- Couloirs.
- Mobilier.
- Signalétique.
- Revêtements.
- Éclairages.
- Intérieurs visitables.

Éviter l'accumulation de boîtes cubiques génériques.

Lorsqu'un bâtiment réel est représenté, utiliser des références
documentées et distinguer les éléments estimés des éléments vérifiés.

17. ENVIRONNEMENT SONORE

Synchroniser le son avec les événements réellement visibles :

- Pas sur différents revêtements.
- Roulettes des valises.
- Fermeture des coffres.
- Manipulation des ceintures.
- Conversations.
- Annonces.
- Bruits des moteurs.
- Ventilation.
- Portes.
- Activité aéroportuaire.

Éviter les boucles sonores répétitives et incohérentes.

18. EXIGENCE DE RÉALISME TRANSVERSAL

Aucune correction ne doit être limitée à un seul appareil.

Tester tous les appareils présents dans le registre du simulateur.

Tester également tous les parcours, notamment :
- Passager.
- Pilote.
- Copilote.
- Personnel navigant.
- Personnel aéroportuaire.
- Contrôleur aérien.
- Personnel au sol.
- Maintenance.

Et tous les autres parcours existants.

Préserver les fonctionnalités, les contenus pédagogiques,
les procédures et les systèmes de simulation existants.

19. OUTIL DE CONTRÔLE DES INCOHÉRENCES 3D

Créer un mode de diagnostic activable par le développeur.

Afficher ou enregistrer :
- Colliders.
- Squelettes.
- Articulations.
- Intersections interdites.
- Profondeurs de pénétration.
- Personnages dupliqués.
- Identifiants des personnages.
- Numéros de siège.
- États des animations.
- Personnages bloqués.
- Trajectoires.
- Normales.
- Anomalies de géométrie.
- Erreurs de rendu.

Créer des tests de non-régression automatisés associés.

20. CRITÈRES D'ACCEPTATION BLOQUANTS

[ ] Aucun corps humain évidé.
[ ] Aucun visage troué.
[ ] Aucune main traversant le corps.
[ ] Aucun membre traversant un autre membre.
[ ] Aucun personnage imbriqué dans un autre.
[ ] Aucun personnage traversant un siège.
[ ] Aucun personnage traversant une cloison.
[ ] Aucun bagage flottant.
[ ] Aucun siège en dehors du fuselage.
[ ] Aucune main flottante devant le cockpit.
[ ] Aucun passager dupliqué.
[ ] Aucun déplacement impossible.
[ ] Aucun blocage permanent des files.
[ ] Aucun geste répétitif injustifié.
[ ] Aucun cockpit générique inadapté.
[ ] Aucun appareil occupé apparaissant vide.
[ ] Courbures architecturales conformes au modèle.
[ ] Caméras cohérentes et sans traversées.
[ ] Réactions cohérentes avec les situations.
[ ] Validation sur PC et mobile.
[ ] Validation de tous les aéronefs.
[ ] Validation de tous les parcours.
[ ] Validation de tous les scénarios.

21. VALIDATION VISUELLE OBLIGATOIRE

Les tests unitaires seuls ne suffisent pas.

Exécuter le simulateur et produire des captures de contrôle :
- Vue extérieure.
- Cockpit.
- Cabine.
- Personnage de face.
- Personnage de profil.
- Personnage assis.
- Personnage en déplacement.
- Manipulation de bagages.
- Embarquement complet.
- Cabine pleine.
- Vol normal.
- Turbulences.
- Situation d'urgence simulée.
- Vue dans chaque bâtiment.
- Transition entre les étapes.

Inspecter également les transitions entre animations.

Si une anomalie est visible, poursuivre la correction.

Ne jamais déclarer une fonctionnalité terminée uniquement
parce que le code compile.

22. SYNCHRONISATION J3DS AI SYNC

Respecter strictement :
- AGENTS.md.
- La branche realistic-3d-immersion.
- Le registre GO_3D_SUP.
- Les documents de passation.
- Les commits incrémentaux.
- Les tests après chaque modification.
- Les push incrémentaux autorisés.
- La traçabilité des corrections.

Ne rien fusionner dans main.
Ne rien déployer en production.
Ne supprimer aucune fonctionnalité sans autorisation.
Ne publier aucun secret.

23. BILAN FINAL

Terminer selon le format :

F → TF → RF → BIL → JP → JPGLOB

Distinguer :
- Implémenté.
- Testé techniquement.
- Validé visuellement.
- Partiellement implémenté.
- Non validé.
- Anomalies restantes.

Les pourcentages doivent reposer sur des résultats vérifiables.

OBJECTIF FINAL :

Faire évoluer COCKPIT SCHOOL SIMULATOR d'une représentation
3D simplifiée vers un environnement de simulation immersive,
architecturalement crédible, anatomiquement cohérent et
physiquement logique.

LE RÉALISME DOIT DEVENIR UNE RÈGLE STRUCTURELLE DU MOTEUR 3D,
ET NON UNE SUCCESSION DE CORRECTIONS LOCALES.