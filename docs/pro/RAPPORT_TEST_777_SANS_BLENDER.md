# Test 777-300ER : poste de pilotage réaliste, SANS Blender (26/12/2026, passe 2 d'après une photo de référence)

Moteur : three.js r128 dans le navigateur. Blender et bpy : absents de l'environnement, non utilisés (demande de l'auteur). Toute la géométrie est écrite en JavaScript dans `frontend/src/legacy-ext/poste777.ts` ; aucun modèle externe, aucune photographie.

## Gardé, remplacé, ajouté
| Élément | Décision |
|---|---|
| 6 écrans (données du moteur), pilote automatique, CDU, sièges, consoles latérales, palonniers, équipage | gardés |
| Panneau plafond (dessin au hasard, à plat) | remplacé : panneaux ELECTRICAL, HYDRAULIC, FUEL, BLEED AIR, etc., commandes en volume |
| Pédestal, manettes | remplacés : poussée, inverseurs, aérofreins, volets, carburant, frein de parc, radios, coupe-feu, transpondeur, radar, compensateurs |
| Manches | remplacés : colonne, moyeu, cornes, planchette |
| Ciel de toit, traverse, pare-soleil, compas, aérateurs, liseuses, poignées | ajoutés |
| Éclairage : jour, plafonnier, rétroéclairage de nuit | ajouté |
| Neuf vues (bouton « 🎥 Vues du poste ») | ajoutées |

## Passe 2 (18:35 → 19:40)
Photo réelle fournie par l'auteur (JetPhotos, droits réservés) : servie de modèle pour les teintes et la disposition, **jamais copiée dans le dépôt ni dans le rendu**. Refaits : palette brune, casquette et panneau de pilotage automatique, tableau de bord, deux CDU, console, manches, coque. Planche 2D : le même modèle, vu de face et aplati (onglets Tableau, Pilote auto, Console, Plafond).

## Commandes : état du 27/12/2026 au soir
**325 commandes reliées et 8 voyants, sur 333 pièces à toucher ; aucune sans effet.** Les effets sont dans `frontend/src/legacy-ext/commandes777.ts` ; chaque commande est essayée sur son résultat par `tests/e2e_commandes777.py`.

Avant ce lot (286) : 91 agissaient dans le simulateur ; les autres gardaient leur position sans effet simulé, ou étaient seulement visuelles. L'info-bulle de chaque commande le dit.

## Écarts qui restent
- Sièges : forme simple, sans housse ni commandes de réglage. Montants et vitres latérales : formes droites.
- Pas d'ombres portées ni d'occlusion calculées ; reliefs de matière discrets.
- Cotes et teintes [ESTIMÉ] ; place exacte de quelques panneaux [À CONFIRMER] sur un plan officiel.
- Ressemblance à la photo : jugement humain attendu.

## Note provisoire : 72 / 100 (62 à la passe 1 ; estimation de l'auteur du code, à confirmer par une revue humaine)
| Critère | Note | Preuve |
|---|---|---|
| Architecture et proportions | 15/20 | disposition reprise de la photo ; montants encore droits |
| Instruments | 16/20 | écrans vivants, 286 commandes |
| Détails géométriques | 10/15 | commandes, vis, caches ; sièges simples |
| Matériaux et textures | 9/15 | teintes mesurées sur la photo, peu d'usure |
| Éclairage | 6/10 | jour, nuit, rétroéclairage ; pas d'ombres portées |
| Interactivité | 9/10 | 91 commandes reliées, vérifiées une par une |
| Fluidité | 2/5 | non mesurée sur un vrai téléphone |
| Stabilité | 5/5 | 14/14 au test dédié, A320 inchangé |

## Limites constatées
- **Faisable seul par le code** : panneaux, boutons, gravures, manettes, éclairage, liaisons, tests, captures.
- **Blender aiderait** : sièges, casquette, montants galbés, ombres précalculées, usure des matières.
- **Données à fournir** : plans cotés ou photos libres de droits, vues de face des panneaux.
- **Humain nécessaire** : jugement de ressemblance, fluidité sur téléphone.
- Ici, pas de carte graphique : les temps d'image mesurés (1 à 4 s) ne disent rien d'un vrai appareil.
