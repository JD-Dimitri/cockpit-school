# R3DI — Immersion 3D réaliste

Chantier ouvert le 07/12/2026 02:31 (« Go 1 à 6 / Go commits / Go tests / Go 3D », raccourci `->go_all`), sur la base du cahier des charges R3DI du 06/12/2026 15:29.

## Références de rendu

L'objectif visuel est fixé par deux images de l'auteur, enregistrées dans `docs/r3di/references/` :

- `cabine-pluie.png` : cabine sous la pluie, avec passagers assis et sièges en tissu ;
- `planche-6-vues.png` : six vues de référence (cockpit et instrumentation, modélisation extérieure, personnages et équipage, bagages et rangements, embarquement et passerelle, soute et chargement des bagages).

Chaque incrément est jugé contre la vue correspondante. Ce niveau est photoréaliste ; le moteur actuel (Three.js r128) peut s'en approcher avec de vrais modèles glTF (squelettes, animations, matériaux PBR, éclairage), mais les ressources gratuites actuelles restent en deçà (voir « Écart »).

## Ordre de travail (planche 1 → 6)

| N° | Vue de référence | État au 07/12/2026 |
|---|---|---|
| 1 | Personnages et équipage | EN COURS : Universal Base Characters (visage, yeux, cheveux, barbe) + animations UAL (CC0) ; vêtements colorés par région, cravate / foulard |
| 2 | Embarquement et passerelle | EN COURS : passerelle 3D (06/12) et marcheurs articulés avec valises à roulettes |
| 3 | Bagages et rangements | À FAIRE |
| 4 | Cabine (sièges, écrans, lumière, pluie sur les hublots) | À FAIRE |
| 5 | Soute et chargement des bagages | À FAIRE |
| 6 | Extérieur (véhicules de piste, sol mouillé, éclairage) puis cockpit | À FAIRE |

## Écart avec la référence (honnête)

Depuis le 07/12 07:30, les personnages ont visage, yeux et cheveux (Universal Base Characters). Le kit gratuit n'a pas de tenues modernes : les vêtements sont colorés sur le corps (moulants). Le simulateur colore les régions du corps selon l'os qui porte chaque sommet (haut, bas, peau, chaussures) et ajoute cheveux, casquette et cravate ou foulard. Pour se rapprocher de la planche (visages, cheveux, tissus), il faudra des personnages plus détaillés, par exemple Quaternius « Universal Base Characters » (CC0, non disponible dans les dépôts accessibles depuis l'atelier : à joindre par l'auteur) ou des modèles payants (aucun achat sans autorisation).

## Architecture (rattachée à l'existant)

| Rôle (cahier des charges) | Fichier |
|---|---|
| AssetManager et CharacterSystem | `frontend/src/legacy-ext/humains.ts` (chargement paresseux, clonage SkeletonUtils, couleurs par région) |
| AnimationSystem | `humains.ts` (un AnimationMixer par personnage, fondus) |
| BoardingSystem et PassengerBehaviorSystem | `embarquement.ts` (déroulé, états, noms du manifeste) et `passerelle.ts` (trajets) |
| SpatialAudioSystem | moteur SND, `embarquement.ts` (pas), `ambiance.ts` (piste, aérogare, cabine), `passerelle.ts` (hydraulique) |
| EnvironmentSystem | `passerelle.ts` (aérogare, passerelle), `meteo-vis.ts` |
| PerformanceManager | limite de 14 marcheurs dessinés ; mixeurs mis à jour seulement pour les personnages affichés |

## Tests

- `tests/e2e_humains.py` : chargement des modèles, animations, personnages articulés sur la passerelle.
- `tests/e2e_embarquement.py`, `tests/e2e_ambiance.py`, `tests/e2e_croix.py`.

## Planche de références n° 2 (07/12/2026)

100 captures de nuit, pluie, radar météo, balisage, TCAS, EGPWS, ATC, extérieur et cabine : analyse dans [REFERENCES_2.md](REFERENCES_2.md) (images non versionnées, droits de tiers).
