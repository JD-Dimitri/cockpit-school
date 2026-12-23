# GO_COCKPIT_3D_GEOMETRY_CORRECTION

Directive de l'auteur du 23/12/2026 à 10:30 (Europe/Paris), reproduite telle quelle. Rattachée à GO_COCKPIT_3D_REALISM_TOTAL, GO_PRA_TOTAL, VQA, DOD et UPS.

État des pièces citées (constaté le 23/12/2026) :
- « la capture transmise » avec les zones encadrées en rouge : **non reçue** dans la session.
- « la photothèque COCKPIT SCHOOL » : le seul dossier reçu (`COCKPIT_SCHOOL_REFERENCES_VISUELLES_2026-12-20.zip`) contient 6 captures d'anomalies du simulateur et 1 image générée de personnages ; **aucune photographie de cockpit réel**. Son README précise de ne pas intégrer ces images comme ressources du projet.

---

La dernière capture demeure NON CONFORME à GO_COCKPIT_3D_REALISM_TOTAL.
L'ajout d'instruments numériques n'a pas résolu le problème fondamental : la géométrie du cockpit demeure simplifiée et non réaliste.
Reprendre toutes les zones encadrées en rouge dans la capture transmise.
Corriger notamment :

* Les discontinuités géométriques.
* Les ouvertures involontaires.
* Les raccords entre les parois.
* Les montants des pare-brises.
* La casquette du tableau de bord.
* Les épaisseurs des panneaux.
* Les encadrements des instruments.
* La modélisation physique du FCU.
* La modélisation du MCDU.
* Les consoles centrales et latérales.
* Les commandes, molettes et interrupteurs.
* Les matériaux, textures, inscriptions et éclairages.
* La netteté de l'environnement extérieur.

Utiliser la photothèque COCKPIT SCHOOL fournie comme dossier de références visuelles, en respectant les variantes d'aéronefs et les licences.
Procéder à une comparaison élément par élément entre les photographies réelles et les modèles développés.
Étudier la nécessité d'utiliser des modèles 3D détaillés au format GLB/glTF, originaux ou légalement réutilisables, plutôt que de continuer à assembler exclusivement des primitives géométriques simplifiées.
Si nécessaire, développer un processus de modélisation et d'export Blender vers le moteur 3D actuel.
Ne pas remplacer le cockpit 3D par une photographie statique.
Ne pas considérer les corrections comme validées uniquement parce que les instruments sont visibles.
Produire les nouvelles captures en haute définition, individuellement, avec comparaisons avant/après et références photographiques correspondantes.
Étendre ces exigences à tous les modèles d'aéronefs et tous les parcours concernés.
Intégrer cette correction à GO_PRA_TOTAL, VQA, DOD et UPS.
Respecter AI SYNC et terminer par F → TF → RF → BIL → JP → JPGLOB.
Aucune validation graphique définitive sans contrôle effectif de la conformité visuelle.

---

## Étude GLB / glTF (premier passage, 23/12/2026)

- Le moteur utilise three.js r128, qui sait charger le glTF (GLTFLoader) : l'intégration technique de modèles GLB est possible sans changer de moteur.
- Modèles de cockpit trouvés en ligne : surtout payants (licence « Royalty Free » de place de marché) ou « usage éditorial seulement ». Un modèle payant demande l'accord de l'auteur (aucune dépense sans autorisation) ; une licence éditoriale ne convient pas à un produit mis en production. Aucun modèle CC0 / CC-BY de cockpit A320 complet n'a été identifié à ce stade.
- Voie proposée : modélisation originale dans Blender (licence du projet), export GLB, chargement progressif par appareil, écrans du moteur appliqués comme textures sur les surfaces d'écran nommées du modèle (synchronisation des données conservée).
