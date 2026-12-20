# Registre des observations du 20/12/2026 — lot correctif n°02

Directives : `directives-20122026/08_LOT_CORRECTIF_02.md` et `08b_COMPLEMENT_3D_STRUCTURE.md`.
Captures : archive `COCKPIT_SCHOOL_REFERENCES_VISUELLES_2026-12-20.zip` (preuves d'anomalies, à ne pas intégrer comme assets).
États : À FAIRE, EN COURS, PARTIEL, FAIT (codé et testé). Aucune validation humaine à ce jour.

## Décision de l'auteur du 20/12/2026, 20:35 (Europe/Paris)
Import de nouveaux modèles 3D d'aéronefs et de personnages **autorisé** s'ils sont sous licence libre (CC0, CC-BY ou équivalent compatible), **sans achat**. Pour chaque modèle : source, auteur, licence, attribution exigée, date de téléchargement, poids, nombre de polygones, dans `docs/pro/LICENCES_MODELES_3D.md`. Exception à la règle « import interdit sans accord » d'AGENTS.md, limitée à ce cadre.

## Observations
| Réf. | Sujet | Gravité | Lot | Cause dans le code | État |
|---|---|---|---|---|---|
| OBS-01 | Rafale rudimentaire, postures après crash, fuselage transparent, cockpit en blocs | Critique | F, G, N | à établir | À FAIRE |
| OBS-02 | Cabine : écrans épais, sièges, appuie-têtes, éclairage | Majeure | G | à établir | À FAIRE |
| OBS-03 | Dépressurisation : chute et port des masques à oxygène | Majeure | J | à établir | À FAIRE |
| OBS-04 | Démonstration de sécurité avant le décollage | Majeure | I | à établir | À FAIRE |
| OBS-05 | Clic/tap sur un personnage : nom ; nom au manifeste : portrait | Majeure | K | à établir | À FAIRE |
| OBS-06 | Réactions humoristiques sur 4 niveaux (mode désactivable) | Mineure | L | à établir | À FAIRE |
| OBS-07 | Paysage réel en mouvement par les hublots | Majeure | M | à établir | À FAIRE |
| OBS-08 | Annonce de descente normale pendant une alerte STALL | Critique | E | à établir | À FAIRE |
| OBS-09 | Météo combinée impossible, couplage physique insuffisant | Critique | C | à établir | À FAIRE |
| OBS-10 | Personnages articulés GLB/glTF (squelette, IK, visage) | Majeure | H | — | À FAIRE |
| OBS-11 | Réactions physiques et émotionnelles des occupants | Majeure | H | à établir | À FAIRE |
| OBS-12 | Aucune issue physique en situation critique prolongée | Critique | B | à établir | À FAIRE |
| OBS-13 | « Stall, stall » attribué au contrôle aérien | Critique | E | à établir | À FAIRE |
| OBS-14 | Altitude différente entre bloc de vol et carte | Critique | B | à établir | À FAIRE |
| OBS-15 | Spirales répétées, concordance carte / physique | Critique | B, D | à établir | À FAIRE |
| OBS-16 | Boutons POSTE / HUBLOT / MOTEUR / VUE sur la carte météo | Majeure | O | à établir | À FAIRE |

## Références du complément 3D
| Réf. | Sujet | Lié à | État |
|---|---|---|---|
| GRA-3D-01 | Fidélité des modèles d'aéronefs | OBS-01 | À FAIRE |
| GRA-3D-02 | Occupants après accident | OBS-01, OBS-11 | À FAIRE |
| GRA-3D-03 | Transparence et occultation | OBS-01 | À FAIRE |
| GRA-3D-04 | Séparation intérieur / extérieur | OBS-01 | À FAIRE |
| GRA-3D-05 | Géométrie détaillée des cockpits | OBS-01 | À FAIRE |
| GRA-3D-06 | Cohérence des modèles et des caméras | OBS-01, OBS-07 | À FAIRE |
| FIS-3D-01 | Représentation structurelle des accidents | FIS | À FAIRE |
| FIS-3D-02 | Synchronisation occupants et secours | FIS | À FAIRE |

## Ordre proposé
A audit → B physique, altitudes, collisions (OBS-12, 14, 15) → C météo couplée (OBS-09) → D cartes → E communications (OBS-08, 13) → F/G structures, cockpits, cabines → H personnages articulés → I à M séquences cabine → N après accident → O interfaces (OBS-16) → P tests.
Pour chaque observation, renseigner : capture, cause trouvée, fichiers, tests, résultats, limitations, commit.
