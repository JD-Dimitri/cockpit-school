# Revue totale avant déploiement — 15/12/2026

Demande de l'auteur (15/12/2026 14:23) : « Il est temps que le projet soit mis en Symfony et React dans le GitHub. On va le déployer.
Fais une revue totale et vois ce qu'il y a à modifier et améliorer. » Les instructions de déploiement viendront ensuite.

Base examinée : branche `meteo-pays` (114d98b), la plus avancée du dépôt `JD-Dimitri/cockpit-school`.
Statuts : **[CONSTATÉ]** vérifié dans le dépôt ou par exécution ; **[NON VÉRIFIÉ]** pas pu être exécuté ici.

## 1. État actuel

| Élément | Constat |
|---|---|
| Structure | Déjà en deux parties : `backend/` Symfony 7.4 LTS (PHP ≥ 8.2, Doctrine, sécurité, réinitialisation du mot de passe, PDF, trafic) et `frontend/` React 19 + TypeScript + Three.js r128, construit par esbuild. [CONSTATÉ] |
| Simulateur | Toujours le **moteur d'origine** : `legacy/plane-trajectories.html` (11 470 lignes, 2,8 Mo) chargé dans un cadre (`iframe srcdoc`), complété par **53 extensions** (`frontend/src/legacy-ext/*.ts`, 6 853 lignes) injectées sous forme de texte et qui remplacent des fonctions globales du moteur. Le moteur TypeScript porté (`frontend/src/engine/`) ne compte que 574 lignes (6 modules). [CONSTATÉ] |
| Branches | 19 branches distantes. `main` = cc918f2 (06/12, PR #3) : **3 semaines de retard**. `meteo-pays` contient `preparation-cartes`, `realistic-3d-immersion` et tout le travail récent. [CONSTATÉ] |
| Intégration continue | **Aucune** : pas de dossier `.github/`. [CONSTATÉ] |
| Backend | 22 classes PHP, 7 fichiers de tests, 1 migration ; syntaxe PHP correcte partout (`php -l`). **`composer.lock` absent.** Tests PHPUnit non exécutables ici (packagist.org bloqué par le réseau de cette session). [CONSTATÉ / tests NON VÉRIFIÉS] |
| Frontend | `npm run build` OK. `tsc --noEmit` : **3 erreurs** (déclarations des imports CSS, `hidden="until-found"` dans `Simulator.tsx`). [CONSTATÉ] |
| Poids | `dist/app.js` 7,7 Mo (+ carte source 3,3 Mo livrée avec), version autonome 12 Mo. Three.js chargé depuis **cdnjs.cloudflare.com** par le moteur. [CONSTATÉ] |
| Tests de bout en bout | 65 scripts Python Playwright, rendu logiciel (swiftshader), lents (radio ≈ 20 min), chemins codés en dur (`/tmp/plane-trajectories-simulator/...`), certains sensibles à l'heure (plan de vol généré). [CONSTATÉ] |
| Hébergement prévu | `frontend/public.htaccess` : Apache o2switch, HTTPS forcé, en-têtes de sécurité (audit du 20/11). [CONSTATÉ] |

## 2. À corriger avant la mise en ligne (bloquant)

1. **Fusion et version de référence** : ouvrir une PR `meteo-pays` → `main`, la relire, fusionner (avec votre autorisation), poser une étiquette `v1.0.0`. Ranger ou supprimer les branches dépassées (avec votre autorisation).
2. **`composer.lock`** : le générer et le committer, sinon le serveur installera des versions différentes de celles testées.
3. **`.env`** : committer un `backend/.env` sans secret (valeurs par défaut) + `backend/.env.example` qui liste toutes les variables : `APP_ENV`, `APP_SECRET`, `DATABASE_URL`, `MAILER_DSN`, `TRAFIC_FR24_CLE`, `TRAFIC_OPENSKY_CLIENT_ID`, `TRAFIC_OPENSKY_CLIENT_SECRET`, `TRAFIC_OPENSKY_ACTIVE`, `TRAFIC_RECEPTEUR_JETON`. Les vraies valeurs uniquement dans `.env.local` sur le serveur.
4. **Three.js sur le serveur** : servir `three.min.js` r128 depuis le site (il est déjà dans `node_modules`) au lieu de cdnjs : pas de dépendance à un site tiers, compatible avec une politique de sécurité du contenu stricte, fonctionne hors ligne.
5. **Cartes source** : ne pas livrer `app.js.map` / `app.css.map` en production (3,4 Mo, et le code source lisible).
6. **Erreurs TypeScript** : corriger les 3 erreurs pour que `tsc --noEmit` passe (condition d'une CI verte).
7. **Intégration continue GitHub Actions** (règle J3DS CI) : construction du frontend, `tsc`, PHPUnit + `php -l`, et un petit lot de tests Playwright rapides (accueil, cours, démarrage, atelier) ; les longs scénarios 3D en tâche manuelle ou nocturne.
8. **Licences** : `composer.json` déclare « proprietary », mais `legacy/` contient des réseaux de roulage FlightGear sous **GPL** (KJFK, LFPG). À trancher avant publication : retirer ou remplacer ces données, ou adapter la licence. (Personnages Quaternius CC0, Three.js MIT, Natural Earth domaine public : sans problème.) **OpenStreetMap (ODbL)**, dès que `frontend/assets/osm/aeroports.json` contiendra des données : mention « © contributeurs OpenStreetMap » obligatoire (affichée dans le simulateur) et base dérivée à diffuser sous ODbL.

## 3. À améliorer (important, non bloquant)

1. **Poids de la page** : découper `app.js` (chargement différé du simulateur, des cours, de l'atelier), sortir les images et modèles 3D du JavaScript (fichiers servis à part, mis en cache), compression gzip / brotli côté Apache.
2. **Simulateur dans React** : le moteur d'origine et ses 53 extensions communiquent par variables globales et remplacement de fonctions ; chaque nouvelle extension augmente le risque de régression. Décider du rythme de portage vers `frontend/src/engine/` (plan module par module, déjà prévu dans `docs/MIGRATION.md`) ; en attendant, regrouper les extensions par domaine et documenter l'ordre de chargement.
3. **Three.js r128** (2021) : montée de version à planifier après le portage du rendu (gain en performances et en compatibilité téléphone).
4. **Téléphone** : passagers absents signalés le 15/12 ; repli ajouté, cause réelle à confirmer sur l'appareil. Prévoir un mode « graphismes allégés » réglable.
5. **Tests** : variables d'environnement au lieu des chemins `/tmp` codés en dur ; figer l'heure du simulateur dans les tests sensibles au plan de vol ; rapport unique (nombre de vérifications, durée).
6. **Backend** : couvrir par des tests les contrôleurs PDF, données et administration ; journalisation (Monolog absent de `composer.json`) ; une seule migration : vérifier qu'elle correspond aux entités actuelles (`doctrine:schema:validate`).
7. **Documentation** : README de déploiement pas à pas (serveur, PHP, base, variables, construction, mise à jour, retour arrière) ; regrouper le suivi (MAJ-2, MAJ2-BIS, BILAN, GO_3D_SUP) sous `docs/`.

## 4. Questions pour les instructions de déploiement

1. « Sui.js » : s'agit-il de **Three.js** (déjà utilisé) ou d'une autre bibliothèque ?
2. Hébergeur : o2switch (Apache, mutualisé, comme prévu par `public.htaccess`) ou autre (VPS, Docker) ?
3. Domaine et sous-domaines (site, API) ; même domaine ou API séparée ?
4. Base de données : MySQL / MariaDB de l'hébergeur ?
5. Envoi des e-mails (réinitialisation du mot de passe) : quel service SMTP ?
6. Trafic aérien réel (FR24, OpenSky, récepteur) : actif en production ?
7. La version autonome (fichier unique) reste-t-elle un livrable à côté du site ?

## 5. Ordre proposé

1. Corrections bloquantes 2 à 7 (sur une branche `prepa-deploiement`).
2. CI GitHub Actions verte.
3. PR vers `main` et fusion avec votre autorisation, étiquette `v1.0.0`.
4. Déploiement selon vos instructions, vérification en ligne (en-têtes, HTTPS, comptes, PDF, simulateur sur PC et téléphone).
5. Améliorations de la section 3, par lots.
