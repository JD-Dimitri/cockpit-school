# Test 777-300ER : poste de pilotage réaliste, première passe SANS Blender (26/12/2026)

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

## Commandes (165)
58 agissent dans le simulateur ; les autres gardent leur position sans effet simulé, ou sont seulement visuelles. L'info-bulle de chaque commande le dit.

## Écarts qui restent
- Panneaux du tableau de bord sous les écrans, EFIS et afficheur : encore simplifiés. Commandes du pilote automatique inchangées.
- Sièges : forme simple, sans housse ni commandes de réglage. Montants et vitres latérales : formes droites.
- Pas d'ombres portées ni d'occlusion calculées ; reliefs de matière discrets.
- Cotes et teintes [ESTIMÉ] ; place exacte de quelques panneaux [À CONFIRMER] sur un plan officiel.
- Comparaison avec une photo réelle non jointe : les images A et B citées n'ont pas été reçues, et les photos JetPhotos sont protégées (accord du photographe demandé).

## Note provisoire : 62 / 100
| Critère | Note | Preuve |
|---|---|---|
| Architecture et proportions | 13/20 | écrans à 20 cm, disposition générale ; montants et tableau simplifiés |
| Instruments | 13/20 | écrans vivants, 165 commandes ; bas du tableau pauvre |
| Détails géométriques | 10/15 | commandes, vis, caches ; sièges simples |
| Matériaux et textures | 7/15 | matières PBR sobres, peu d'usure |
| Éclairage | 6/10 | jour, nuit, rétroéclairage ; pas d'ombres portées |
| Interactivité | 7/10 | 58 commandes reliées, vérifiées une par une |
| Fluidité | 2/5 | non mesurée sur un vrai téléphone |
| Stabilité | 4/5 | 12/12 au test dédié, A320 inchangé |

## Limites constatées
- **Faisable seul par le code** : panneaux, boutons, gravures, manettes, éclairage, liaisons, tests, captures.
- **Blender aiderait** : sièges, casquette, montants galbés, ombres précalculées, usure des matières.
- **Données à fournir** : plans cotés ou photos libres de droits, vues de face des panneaux.
- **Humain nécessaire** : jugement de ressemblance, fluidité sur téléphone.
- Ici, pas de carte graphique : les temps d'image mesurés (1 à 4 s) ne disent rien d'un vrai appareil.
