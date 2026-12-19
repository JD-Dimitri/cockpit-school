# COCKPIT SCHOOL SIMULATOR PRO — registre de suivi

Ouvert le 19/12/2026. Lancement du chantier de développement, pas une mise en production. Outil pédagogique, sans certification aéronautique.
Statuts : [CONSTATÉ] lu ou exécuté dans le dépôt ; [PROPOSÉ] à décider par l'auteur.

## PRO-00 — Audit de l'existant (19/12/2026, base `e937232`)

### Versions [CONSTATÉ]
| Élément | Version |
|---|---|
| React / React DOM | 19.2.8 |
| TypeScript / esbuild | 6.0.3 / 0.28.2 |
| Three.js | 0.128.0 (r128) |
| Symfony | 7.4 LTS, PHP ≥ 8.2 |
| Doctrine ORM / migrations | 3.5 / 3.4 |
| PDF | Dompdf 3.1 |
| Base prévue | MySQL ou MariaDB |

### Ce qui existe déjà : à réutiliser
- **Backend** : comptes, connexion, mot de passe oublié, administration, données, PDF de cours, trafic, en-têtes de sécurité. Tables : `app_user`, `reset_password_request`.
- **Frontend** : accueil, simulateur, cours, appareils, missions, aéroports, compte, administration, 7 langues.
- **Pédagogie** : Académie (parties 0 à 9, QCM), calculs, documents du pilote, physique, mathématiques, glossaire cliquable, 35 missions, 45 scénarios, 45 pannes.
- **Simulateur** : moteur d'origine dans un cadre, complété par 81 fichiers d'extension. Moteur TypeScript porté : géographie, atmosphère, physique du vol, météo de base.

### Manques
1. Progression, notes de vol, brevets et réglages sont dans le navigateur (`localStorage`) : rien n'est lié au compte.
2. Aucune table pour formations, leçons, tentatives, résultats, sessions ou notes personnelles.
3. Pas de `composer.lock`, pas d'intégration continue, pas d'`AGENTS.md`.
4. `tsc --noEmit` : 3 erreurs anciennes (2 imports CSS, 1 attribut `hidden`).
5. `app.js` pèse 10,2 Mo, modèles 3D compris.
6. Données FlightGear sous GPL dans `legacy/` : à trancher avant publication.
7. `main` contient déjà cette branche jusqu'au 18/12 19:34 (PR n° 4) : le bilan disait « rien n'est fusionné ».

### Tests de référence
Syntaxe PHP correcte. PHPUnit non exécuté : packagist.org est bloqué dans cet environnement. Tests du simulateur : voir le bilan.

### Plan non destructif [PROPOSÉ]
Garder le moteur d'origine jouable, et brancher d'abord la progression sur l'API : formations → leçons → tentatives → résultats → notes. Aucun calcul image par image côté serveur.

### Décisions attendues de l'auteur
- Branche PRO (nom proposé : `pro/fondations-pedagogie`) ou poursuite sur `realistic-3d-immersion`.
- Schéma de base, hébergement, sort des données GPL.

## GO_PRO_METEO — Audit du moteur météorologique (19/12/2026)

Le cahier des charges détaillé `GO_PRO_METEO_3D_COURS_PEDAGOGIE_19122026.md` n'a pas été reçu : seul son résumé l'a été. Rien n'est développé avant sa lecture.

### Existant [CONSTATÉ]
| Domaine | État |
|---|---|
| Source | METAR réels, relevés ou simulés ; vent, rafales, QNH, ATIS |
| Choix | 12 situations, puis éléments combinables avec incompatibilités expliquées |
| Effets sur l'avion | vent, turbulence, givrage (portance, traînée, sondes), piste contaminée, micro-rafale, foudre |
| Instruments et documents | radar météo du ND, METAR, TAF, TEMSI, WINTEM |
| Rendu | pluie, neige, grêle, foudre, gouttes et essuie-glaces, cumulonimbus, visibilité réduite |

### Écarts principaux
1. **Nuages** : le choix propose cumulus, TCU, stratus, stratocumulus, « altocumulus et altostratus », cirrus et lenticulaires. Le champ de nuages ne dessine qu'**une seule image de cumulus**, à une base commune. Le cumulonimbus a son propre rendu.
2. **Dix genres de l'OMM** : cirrocumulus, cirrostratus et nimbostratus ne sont pas proposés ; altocumulus et altostratus sont confondus.
3. **Altitude** : pas d'étages nuageux distincts (bas, moyen, élevé) traversés l'un après l'autre.
4. **SIGMET** : à peine présent (un seul fichier du frontend le cite).
5. **Cours météo** : trois modules épars (`meteo`, `p050`, `q1-meteo`) et quelques documents, pas de progression M01 à M15.
6. **Notions cliquables** : le glossaire le fait déjà ; il manque « approfondir » et les notes.
7. **PDF** : générés par Dompdf, sans table des matières cliquable trouvée dans le contrôleur ni les gabarits.

### Ordre proposé [PROPOSÉ]
1. Bloc COURS (00 préparatoire, 01 météo, 02 mathématiques, 03 lien maths et météo, 04 autres), en reclassant l'existant.
2. M01 à M04 complets comme modèle, à valider avant les onze autres.
3. Couches nuageuses par étage et par genre, reliées au METAR et au chapitre M04.
4. Notes personnelles : d'abord le contrat d'API, puis la table.
5. PDF avec table des matières cliquable.

---

# Livraison du 19/12/2026 (branche `pro/fondations-pedagogie`)

Documents reçus : GO_PRO_METEO (copie reçue : 261 lignes, 15 sections, fin complète ; l'auteur annonce 327 lignes : écart à vérifier par lui), GO_PRO_METEO_SUP, GO_PRO monde géographique et avatar,
GO_PRO acoustique (PHY-009), GO_PRO radar (PHY-010). Archives ZIP : deux copies identiques, 25 captures et une planche.

## Matrice des phénomènes

| Phénomène | Avant | Maintenant | Effet physique | Cours | Test | Reste |
|---|---|---|---|---|---|---|
| Dix genres de nuages | 4 familles | dix genres, base et sommet par couche | visibilité dans la couche | M04 | e2e_atmos | formes encore en images, pas en volumes |
| Cumulonimbus | boule puis image | image 3D + champ dBZ, enclume | turbulence, givrage, grêle | M10, M18 | e2e_radar | nuage vu du poste et champ dBZ : même place, pas la même silhouette |
| Pluie, neige, grêle | traversaient le poste | arrêtées par la coque et les toits | piste mouillée, bruit | M05 | e2e_precipitations | bruine peu distincte de la pluie |
| Brouillard | voile | couche avec sommet | visibilité | M08 | e2e_atmos | — |
| Turbulence en air clair | cercle | couche séparée, sans écho radar | secousses | M09, M17 | e2e_radar | — |
| Givrage | zone | tranches 0 à −20 °C dans l'eau liquide | perte de performances | M11 | e2e_atmos | — |
| Vent, jet | vecteurs | + couches carte | dérive | M06 | e2e_radar | — |
| Fronts | chapitre seulement | idem | aucun | M07 | — | **non simulés**, dit dans la légende |
| Cyclone | zone | champ dBZ | vent, turbulence | M12 | — | structure en bandes non modélisée |

## Matrice des cours
| Bloc | Contenu | Reste |
|---|---|---|
| Préparatoire | 12 chapitres | relecture par un instructeur |
| Météorologie | 18 chapitres | guide Météo-France à relire en détail |
| Maths et météo | 10 chapitres | — |
| Annexes, glossaire | 9 annexes, 92 notions en 7 langues | — |
| Notes, progression, préférences | API `/api/v1`, synchronisées au compte | pas essayé sur l'hébergement réel |
| PDF | 8 volumes, sommaire cliquable | long texte en français seulement |

Langues : interface, schémas, boutons, notions et glossaire en 7 langues. **Les longs textes des chapitres existent en français** ; ailleurs, ils dépendent de la traduction du navigateur.

## Couverture géographique
| Niveau | Données | Maille | État |
|---|---|---|---|
| 1-2 monde, pays | ETOPO1 (NOAA, domaine public), grille Fatiando (CC BY 4.0) | 10′, environ 18 km | fait, monde entier |
| 2 couleur du sol | NASA Blue Marble (domaine public), mers Natural Earth | environ 10 km | fait |
| 3 régional | Terrain Tiles, AWS Open Data (SRTM, GMTED, ETOPO1) | environ 400 m | codé, testé avec un faux serveur ; **vrai service non joignable d'ici** |
| 4 villes, routes, fleuves | — | — | à faire |
| 5 aérodromes | données existantes, OSM | bâtiments réels sur quelques terrains | inchangé |

Attribution à afficher si les tuiles sont gardées : « Terrain Tiles, Mapzen, AWS Open Data ; SRTM, GMTED2010, ETOPO1 ».

## Couverture des appareils (mesures automatiques)
| Appareil | Pluie hors du poste | Voix audibles | Cabine : cloisons, corps |
|---|---|---|---|
| A320, A350, 777, Learjet 60, C172, H125, S-76, R44 | oui | oui | oui |
| Rafale | oui | oui | pas de cabine |

## Limites des modèles humains (gel maintenu)
Pas de nouvelles morphologies, ni lèvres articulées, ni sourcils animés. Visages de style dessiné, mains aux poses simples, vêtements peints sur le corps. Personnes éloignées : mêmes modèles, figés et allégés.

## Reste à faire
- Deux parcours Rafale : France / Italie / France (18 étapes) et montée à haute altitude (12 étapes).
- Villes, fleuves, routes ; déplacement libre dans les bâtiments d'observation ; positions des tours d'après de vrais plans.
- CODE SCANNER : liaisons rouges entre vrais blocs ; document « Comment Cockpit School Simulator a-t-il été codé ? ».
- Code d'activation individuel ; gestion des élèves par l'administrateur.
- Avatar d'après photographie : lot ultérieur, non commencé, comme demandé.
- Audit visuel des intérieurs : en attente, comme demandé.

## Reprise dans VS Code
`git fetch && git switch pro/fondations-pedagogie`, puis `cd frontend && npm ci && node build.mjs`, servir `frontend/dist` sur le port 8766 et lancer `python3 tests/e2e_<nom>.py` (variable `THREE_PATH` : three.js r128).
Serveur : `cd backend && composer install`. Attention : Flex réécrit `.env` et `phpunit.xml.dist` ; faire `git checkout -- .` ensuite. `composer.lock` n'est pas versionné : décision à prendre.
Relief : `tools/relief/relief.py` et `sol.py`. Textes traduits : `tools/cours_pro/*.psv` puis `textes.py`. PDF : `tools/cours_pro/pdf.py`.

## Couverture au 19/12/2026 au soir
| Fonction | Appareils | Implémenté | Test automatique | Validation visuelle | Validation sonore | Limite connue |
|---|---|---|---|---|---|---|
| Zone météo mobile | tous (moteur commun) | oui | atmos, radar : A320, A350 ; meteo : 8 parcours | captures | sans objet | zones des aérodromes fixes par choix |
| Retour au METAR réel | tous | oui | 8 parcours | non | sans objet | direct non testé : service bloqué ici |
| Rangement de la valise | A320, A350, B777 | oui | 27/27 | captures | non | le pas vers le coffre glisse légèrement |
| Passagers habillés | 8 appareils | oui | 9/9 | captures | sans objet | Rafale : pas de passagers |
| Blocs de calcul séparés | tous les espaces | oui | 27/27 | captures | sans objet | ordinateur seulement |
| Son et casque | 10 appareils | oui | mesures du 19/12 midi | sans objet | **à faire par l'auteur** | jamais écouté |
