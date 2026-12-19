# Proposition : lois physiques PHY-002 à PHY-008

**Statut : proposition à valider par l'auteur. Identifiants provisoires.** Aucun numéro n'est attribué dans le code ni dans le registre tant que ce document n'est pas validé (directive du 19/12/2026, § 8).

## Audit de l'existant (code lu le 19/12/2026)

| Constat | Où | Conséquence pour les lois |
|---|---|---|
| PHY-001 (aucune précipitation dans un volume fermé), PHY-009 (acoustique) et PHY-010 (radar) sont les seules définies | `docs/CORRESPONDANCES_LOIS_PHYSIQUES.md` | Ne pas les recouvrir |
| Avions : un **point qui a une masse** (position, vitesse, pente, cap, roulis), avec une loi de pilotage | `engine/flight.ts`, `fwCore` | Les forces sont calculées, pas les moments |
| **Aucun moment de tangage, de roulis ni de lacet** n'est intégré | `engine/flight.ts` | PHY-003 et PHY-007 doivent le dire |
| Le centrage est calculé dans les documents du vol, mais **n'agit pas sur le pilotage** | recherche « CG » vide dans `engine/` | Lacune à combler dans PHY-008 |
| La consommation dépend de la manette, **pas de l'altitude** | moteur d'origine, `engData` et débit | Simplification à afficher dans PHY-006 |
| Pas de traînée de compressibilité ; la vitesse est seulement bornée par Mmo | `flight.ts`, automanette | Limite de PHY-002 |
| Densité corrigée par le METAR (QNH, température) dans le simulateur | `legacy-ext/meteo.ts` | Lien PHY-005 ↔ météo |
| Pas de doublon de formule entre moteur et cours ; les cours recalculent avec les mêmes fonctions | `engine/atmosphere.ts` | À conserver |

Données des appareils utilisées ci-dessous : `data/aircraft.json`, statut **[ESTIMÉ]** (ordres de grandeur du simulateur, pas des données de constructeur). Résultats numériques recalculés par programme.

| Appareil | Masse (kg) | S (m²) | CLmax lisse | CD0 | k | Poussée (N) | Vs lisse calculée | Finesse max calculée |
|---|---|---|---|---|---|---|---|---|
| A320 | 66 000 | 122,6 | 1,45 | 0,023 | 0,043 | 240 000 | 150 kt | 15,9 |
| Learjet 60 | 9 000 | 24,57 | 1,30 | 0,021 | 0,050 | 41 000 | 131 kt | 15,4 |
| B777 | 240 000 | 436,8 | 1,50 | 0,020 | 0,045 | 1 026 000 | 149 kt | 16,7 |
| A350 | 230 000 | 443 | 1,55 | 0,0185 | 0,043 | 749 000 | 142 kt | 17,7 |
| C172 | 1 000 | 16,2 | 1,60 | 0,031 | 0,054 | 3 000 | 48 kt | 12,2 |

---

## PHY-002 (provisoire) — Aérodynamique : portance, traînée, incidence
- **Objectif pédagogique** : comprendre ce qui porte l'avion, ce qui le freine, et pourquoi il décroche à une incidence, pas à une vitesse.
- **Fondements** : pression dynamique, coefficients sans dimension, polaire parabolique.
- **Équations** : q = ½ρV² ; L = q·S·CL ; D = q·S·(CD0 + k·CL²) ; CL = CL0 + CLα·α ; Vs = √(2W / (ρ·S·CLmax)) ; finesse max = 1 / (2√(k·CD0)).
- **Variables et unités SI** : ρ (kg/m³), V (m/s, vitesse air), S (m²), α (rad), L, D, W (N), CL, CD, k (sans unité).
- **Hypothèses** : polaire parabolique, aile rigide, effets des volets et du train ajoutés à CL0, CLmax et CD0.
- **Domaine de validité** : écoulement subsonique attaché. **Limites** : pas de traînée de Mach, pas d'effet de sol, décrochage réduit à une chute de CL (× 0,72).
- **Interactions** : PHY-003 (forces), PHY-005 (ρ), PHY-006 (performances) ; givrage : CLmax − 22 % [ESTIMÉ].
- **Calculs** : fiches de vitesse et formulaire. **Simulation 3D** : `fwCore` ; hélicoptères : traînée de cellule CdA seulement.
- **Variations** : tableau ci-dessus ; hélicoptères traités à part (poussée du rotor).
- **Exemple** : A320 à 66 t, lisse, au niveau de la mer : Vs = 77,1 m/s, soit 150 kt. En virage à 60° : × √2, soit 212 kt.
- **Tests numériques** : Vs et finesse des cinq avions à 0,1 près. **Intégration** : `tests/parity_flight.py` (12 vols rejoués, écart nul).

## PHY-003 (provisoire) — Mécanique du vol : forces, moments, trajectoires
- **Objectif** : relier les quatre forces au mouvement (accélérer, monter, virer).
- **Fondements** : deuxième loi de Newton.
- **Équations** : dV/dt = (T − D)/m − g·sinγ ; dγ/dt = (L·cosφ − W·cosγ)/(m·V) ; dψ/dt = L·sinφ/(m·V·cosγ) ; n = 1/cosφ ; R = V²/(g·tanφ).
- **Variables et unités** : γ pente, φ inclinaison, ψ cap (rad) ; T, D, L, W (N) ; m (kg) ; R (m).
- **Hypothèses** : avion réduit à un point, virage symétrique, Terre non tournante. **Validité** : |γ| modéré, V > 25 m/s.
- **Limites** : **aucun moment** ; l'assiette suit une loi imposée (3 à 4°/s), elle ne résulte pas des gouvernes.
- **Interactions** : reçoit PHY-002, PHY-004, PHY-008 ; alimente la trajectoire 3D. Le vent s'ajoute à la vitesse sol.
- **Calculs** : taux et rayon de virage. **Simulation** : `fwCore`, `rwStep`. **Variations** : hélicoptères en trois axes de vitesse, poussée orientée par l'assiette.
- **Exemple** : 250 kt, 25° d'inclinaison : n = 1,103, rayon 3 617 m ; à 30° : n = 1,155, rayon 2 921 m.
- **Tests numériques** : rayon de virage simulé contre formule. **Intégration** : parité de vol.

## PHY-004 (provisoire) — Propulsion
- **Objectif** : comprendre pourquoi un moteur pousse moins en altitude et par temps chaud.
- **Fondements** : quantité de mouvement de l'air accéléré ; puissance de l'hélice.
- **Équations du modèle** : réacteur T = δ·Tmax·n·σ^0,8 ; hélice T = Tmax·(0,05 + 0,95δ)·σ·(1 − V/Vh) ; rotor T = c·Tmax·σ·NR².
- **Variables et unités** : δ, c commandes (0 à 1) ; σ = ρ/1,225 ; n part des moteurs en marche ; NR régime relatif ; T (N) ; V (m/s).
- **Hypothèses** : exposant 0,8 [ESTIMÉ] ; montée en régime simplifiée. **Validité** : subsonique, hors postcombustion.
- **Limites** : pas de température turbine dans la poussée, pas d'effet du Mach sur le réacteur.
- **Interactions** : PHY-003, PHY-005, PHY-006. **Simulation** : `fwCore`, `rwStep`, pannes moteur.
- **Variations** : deux réacteurs, un moteur à pistons, une ou deux turbines ; moteur coupé sur bimoteur d'hélicoptère : 62 % [ESTIMÉ].
- **Exemple** : à 11 000 m, σ = 0,297, la poussée maximale tombe à 38 % de celle du sol.
- **Tests numériques** : T à 0, 3 000 et 11 000 m. **Intégration** : décollage, panne au décollage.

## PHY-005 (provisoire) — Atmosphère, altitude et densité
- **Objectif** : distinguer hauteur, altitude, niveau de vol ; voir l'effet de la température et de la pression.
- **Fondements** : atmosphère type internationale, gaz parfait, équilibre hydrostatique.
- **Équations** : T = 288,15 − 0,0065h ; p = 101 325(1 − 2,25577·10⁻⁵h)^5,25588 ; au-dessus de 11 km, T = 216,65 K et p = 22 632·e^(−(h−11 000)/6 341,6) ; ρ = p/(R·T) ; a = √(1,4·R·T).
- **Variables et unités** : h (m), T (K), p (Pa), ρ (kg/m³), a (m/s), R = 287,05 J/(kg·K).
- **Hypothèses** : air sec, ISA corrigée par le METAR proche. **Validité** : 0 à 20 km. **Limites** : humidité négligée dans ρ ; correction METAR étendue à toute la colonne d'air.
- **Interactions** : toutes les autres lois, PHY-009 (vitesse du son), PHY-010. **Simulation** : `engine/atmosphere.ts`.
- **Variations** : identique pour tous les appareils.
- **Exemple** : ρ = 1,2250 (0 m), 1,0581 (1 500 m), 0,9091 (3 000 m), 0,3639 kg/m³ (11 000 m).
- **Tests numériques** : ces quatre valeurs à 10⁻⁴ près. **Intégration** : `tests/e2e_meteo.py` (air froid plus dense).

## PHY-006 (provisoire) — Performances et énergie
- **Objectif** : prévoir distances, autonomie et carburant ; comprendre l'échange entre vitesse et altitude.
- **Fondements** : bilan d'énergie mécanique.
- **Équations** : E = mgh + ½mV² ; Vz = V(T − D)/W ; plané = finesse × hauteur ; carburant = débit × temps ; air-distance et distance sol liées par le vent.
- **Variables et unités** : E (J), Vz (m/s), débit (kg/s, affiché en kg/h), distance (m, affichée en NM).
- **Hypothèses** : débit par réacteur = 260 + 2 300·δ^1,4 kg/h [ESTIMÉ]. **Validité** : vol stabilisé.
- **Limites** : **débit indépendant de l'altitude et du Mach** ; distances réglementaires non certifiées.
- **Interactions** : PHY-002, 004, 005, 008. **Calculs** : préparation du vol, formulaire. **Simulation** : jauges, pannes de carburant.
- **Variations** : débit propre à chaque appareil (`WB`).
- **Exemple** : A320, manette à 60 % : 2 × 1 385 = 2 770 kg/h. Plané depuis 3 000 m à finesse 15,9 : 47,7 km sans vent.
- **Tests numériques** : débit et plané. **Intégration** : `tests/e2e_preparation.py`, bilan carburant d'un vol.

## PHY-007 (provisoire) — Stabilité, commandes et comportement dynamique
- **Objectif** : savoir ce que fait chaque commande et pourquoi un avion revient, ou non, à l'équilibre.
- **Fondements** : moments autour du centre de gravité, marge statique, amortissement.
- **Équations (à enseigner)** : ΣM = I·dω/dt ; Cm = Cm0 + Cmα·α + Cmδ·δ ; stable si Cmα < 0 ; marge statique = (xN − xG)/c.
- **Variables et unités** : M (N·m), I (kg·m²), ω (rad/s), x (m), c corde (m).
- **Ce que fait le modèle aujourd'hui** : lois de pilotage directes (tangage 3 à 4°/s, roulis 15 à 22°/s), protections de type « commandes de vol électriques » sur avions de ligne.
- **Hypothèses et limites** : **les moments ne sont pas simulés** ; oscillations (phugoïde, roulis hollandais) absentes. Les présenter en cours comme schéma, pas comme comportement du simulateur.
- **Interactions** : PHY-002, 003, 008. **Simulation** : `fwCore` (lois), autopilotes. **Variations** : avion de ligne protégé, avion léger direct, hélicoptère au cyclique.
- **Exemple** : centrage trop arrière, marge statique plus faible, avion plus vif et moins stable.
- **Tests numériques** : vitesses angulaires commandées. **Intégration** : parité de vol ; moments à tester si un modèle est ajouté.

## PHY-008 (provisoire) — Masse, centrage et charges
- **Objectif** : calculer une masse et un centrage, et comprendre ce qu'une erreur change en vol.
- **Fondements** : équilibre des moments, barycentre.
- **Équations** : moment = masse × bras ; xG = Σ(mᵢ·xᵢ)/Σmᵢ ; %MAC = (xG − xLEMAC)/MAC × 100 ; Vs₂ = Vs₁·√(m₂/m₁).
- **Variables et unités** : m (kg), x (m), MAC (m).
- **Hypothèses** : charges ponctuelles, masses forfaitaires des passagers. **Validité** : dans l'enveloppe de l'appareil.
- **Limites** : **le centrage calculé n'agit pas sur le vol simulé** ; seule la masse agit (`st.mass`).
- **Interactions** : PHY-002 (Vs), 003 (accélération), 006 (carburant), 007 (stabilité).
- **Calculs** : devis de masse et centrage, tâches de préparation. **Simulation** : masse au décollage, bagages et passagers du manifeste.
- **Variations** : enveloppe propre à chaque appareil.
- **Exemple** : A320 de 66 t à 72,6 t (+ 10 %) : Vs × √1,1 = 1,049, soit 150 kt → 157 kt.
- **Tests numériques** : centrage de référence, loi en racine. **Intégration** : `tests/e2e_preparation.py`.

## Références
Atmosphère type : ISO 2533 et OACI Doc 7488. Mécanique du vol : FAA-H-8083-25 (*Pilot's Handbook of Aeronautical Knowledge*) ; FAA-H-8083-1 (*Weight and Balance Handbook*) ; FAA-H-8083-21 (*Helicopter Flying Handbook*). Manuel de base : J. D. Anderson, *Introduction to Flight*. Éditions en vigueur à vérifier avant publication dans un cours.

## Ordre de travail conseillé après validation
1. Inscrire les sept lois au registre et afficher leurs limites dans les cours concernés.
2. Faire agir le centrage sur le pilotage (PHY-008 → PHY-007) : c'est la lacune la plus formatrice.
3. Rendre le débit carburant dépendant de l'altitude (PHY-006).
4. Ajouter les moments seulement si l'auteur le souhaite : cela change le comportement de tous les avions.
