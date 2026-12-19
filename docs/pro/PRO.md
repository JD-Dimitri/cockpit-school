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
