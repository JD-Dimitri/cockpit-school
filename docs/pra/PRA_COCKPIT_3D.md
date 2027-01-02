# PRA_COCKPIT_3D — audit des cockpits (GO_COCKPIT_3D_REALISM_TOTAL)

Audit du 23/12/2026 sur l'application exécutée (Chromium, rendu WebGL logiciel SwiftShader, 1440×900). Les captures du 23/12 (série « cap23 ») sont conservées comme **preuves des insuffisances** (§ 01).

## § 04 — causes réelles

| Cause | Constat (mesure) | Portée | Correction |
|---|---|---|---|
| Écrans non rendus « par panne » | Au parking, parcours « cold & dark » : `hasPower()` faux → écrans noirs. Normal pour un poste à écrans éteint, mais les captures prises au parking montrent donc des écrans noirs | A320, A330, A350, 777, Learjet 60 | aucune (comportement réaliste) ; les captures « vue pilote » doivent être prises sous tension |
| Extinction appliquée aux cadrans | La même règle éteignait les cadrans pneumatiques et mécaniques | C172, H125, R44, S-76 | corrigée : extinction réservée aux postes à écrans |
| Occultation involontaire | Lancer de rayons depuis l'œil : la face basse du poste générique (boîte 1,12 × 0,81 m) était touchée avant la planche d'instruments (1,00 m contre 1,03 m) | C172, H125, R44, S-76, Learjet 60 | corrigée : la face se place derrière la planche définie par le poste 3D |
| Instruments = recopie de la planche 2D | Les écrans 3D sont des plans texturés par recopie de zones du canevas 2D (`copy()`), sans relief ni boutons | tous | à refaire (composants 3D communs : boîtiers d'instruments, encadrements, boutons, molettes) |
| Géométrie en boîtes | Planche, casquette, pylône, sièges : boîtes uniformes ; un même gabarit pour plusieurs familles | tous | à refaire |
| Disposition non spécifique | A330 = disposition A320 (proche du réel, mais pas identique) ; Learjet 60 avec casquette type FCU d'avion de ligne | A330, Learjet 60, hélicoptères | à refaire par appareil |
| Caméra | regard abaissé de 13° ajouté au regard de la caméra : correct en vue pilote ; pas de vues dédiées (plafond, console, copilote) | tous | à faire (§ 09) |
| Rendu logiciel des captures | SwiftShader : pas d'anisotropie matérielle réelle, éclairage identique | captures uniquement | à compléter par une revue humaine sur GPU réel |

Références photographiques (§ 02, § 12) : annoncées par l'auteur mais **non reçues** dans cette session. Aucun dossier de références n'est encore constitué.

## Lot du 23/12/2026 11:30 — relief des postes à écrans (GEN : A320, A330, A350, 777, Learjet 60)

Module `frontend/src/legacy-ext/posterelief.ts`. Ajouts en volume et en matériaux éclairés : encadrements biseautés extrudés autour de chaque écran, molettes de luminosité, vis, boîtiers cylindriques des instruments de secours avec vitre, boîtiers MCDU / CDU avec clavier en touches réelles (dont les 6 touches de sélection de ligne de chaque côté). Teinte de planche par famille d'après les photos de la photothèque (Airbus gris-bleu, Boeing gris-brun, Collins anthracite). **Ne rend pas les postes conformes** : planche, casquette et FCU, montants, consoles et panneau plafond restent des volumes simples ; la planche reste un plan peint non éclairé. Validation humaine nécessaire.

## § 15 — matrice de validation (état au 23/12/2026)

Légende : `—` non évalué · `I` insuffisant (preuve : capture cap23) · `C` corrigé, à revalider · `V` validé (revue humaine).

| Appareil | Morphologie | Géométrie 3D | Instruments | Matériaux | Textures | Éclairage | Commandes | Interactivité | Caméra | Netteté | Lisibilité | Synchro données | Perf. | Captures |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A320 | I | I | I (recopie 2D, lisible sous tension) | I | I | — | I | partielle (zones cliquables) | — | — | — | oui (recopie temps réel) | — | 1/3 |
| A330 | I | I | I | I | I | — | I | partielle | — | — | — | oui | — | 1/3 |
| A350 | I | I | I | I | I | — | I | partielle | — | — | — | oui | — | 1/3 |
| Boeing 777 | I | I | I | I | I | — | I | partielle | — | — | — | oui | — | 1/3 |
| Learjet 60 | I | I | I | I | I | — | I | partielle | — | — | — | oui | — | 1/3 |
| Cessna 172 | I | I | C (planche visible) | I | I | — | I | partielle | — | — | — | oui | — | 1/3 |
| H125 | I | I | C | I | I | — | I | partielle | — | — | — | oui | — | 1/3 |
| R44 | I | I | C | I | I | — | I | partielle | — | — | — | oui | — | 1/3 |
| S-76 | I | I | C | I | I | — | I | partielle | — | — | — | oui | — | 1/3 |
| Rafale | I | I | poste propre (écrans dessinés) | I | I | — | I | partielle | — | — | — | oui | — | 1/3 |

Aucune case n'est validée : la conformité à la directive exige une refonte 3D par appareil et une revue humaine.
