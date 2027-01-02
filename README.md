# cockpit-school — COCKPIT SCHOOL - PLANE SIMULATOR

COCKPIT SCHOOL - PLANE SIMULATOR — école de pilotage et simulateur de vol | Symfony, React, TypeScript & Three.js
<p align="center">
  <img src="frontend/assets/appareils/b777.webp" alt="Boeing 777-300ER — illustration du simulateur COCKPIT SCHOOL" width="720">
  <br><em>Illustration générée, pas une photo.</em>
</p>
Version Pro du simulateur [PLANE TRAJECTORIES](https://github.com/JD-Dimitri/plane-trajectories-simulator) : former un élève
de zéro jusqu'à la licence de pilote, et au-delà. La version gratuite (fichier HTML unique) continue d'exister sans régression.

> **Ordinateur ou téléphone** : le rendu visuel est optimal sur ordinateur. Le site s'adapte au téléphone, où certaines fonctions ne sont pas proposées
> (fenêtres côte à côte, plafonnier et console ouverts ensemble) et où la 3D est allégée.

## État : étape 2 (comptes, connexion, PDF)

| Partie | État |
|---|---|
| Structure du dépôt | ✔ `frontend/`, `backend/`, `data/`, `legacy/`, `tools/`, `tests/`, `docs/` |
| Données en JSON | ✔ 14 fichiers extraits du moteur V10.42.1 par `tools/extract_data.py` (aucune saisie à la main) |
| Interface React | ✔ accueil, parcours, simulateur (moteur d'origine en 3D), cours ; menu : Parcours, Simulateur, Cours (Appareils, Missions, Aéroports gardés par leur adresse) |
| Cours en trois cycles (F42, F43) | ✔ **Cours 0 · Préparation scientifique** : 7 thèmes (mathématiques, trigonométrie, unités, mécanique, fluides et atmosphère, électricité et ondes, Terre et temps), 210 exercices corrigés, réponses recalculées par `python3 tools/cours/build.py` ; ✔ **Cours I · Initiation** : les 76 modules de l'Académie ; **Cours II · Confirmé** : à rédiger |
| Parcours (F40) | ✔ parcours → fiches de choix de l'appareil avec vignette → fiche de présentation → « Valider le parcours avec cet appareil » → « Parcours commencé » → simulateur (même suite qu'avant) ; vignettes : illustrations générées fournies par l'auteur |
| Trafic réel | ✔ accueil des sources : récepteur ADS-B Raspberry Pi (`tools/recepteur/`), OpenSky Network, Flightradar24 ; page `#/trafic` ; aucune source active par défaut |
| Boutons d'action des cours | ✔ « Ouvrir l'atelier », « Lancer le mode… », documents : ouvrent le simulateur directement sur l'action |
| Simulateur jouable | ✔ le moteur d'origine tourne tel quel dans l'onglet « Simulateur » ; ses modules sont portés un par un (`docs/MIGRATION.md`) |
| Moteur TypeScript | ✔ géographie, atmosphère et physique du vol (avions et hélicoptères) portées : résultats identiques à l'original (`tests/parity_engine.py`, `tests/parity_flight.py`) |
| Comptes (interface) | ✔ connexion avec œil afficher / masquer, inscription, « Mot de passe oublié ? », nouveau mot de passe ; message clair si le serveur n'est pas joignable |
| PDF des cours et exercices | ✔ chaque module et chaque partie, QCM et corrigés : par le serveur (dompdf) ou, en secours, par l'impression du navigateur |
| API Symfony | ◐ données, comptes (hachage « auto », 5 tentatives / 15 min), réinitialisation (lien unique, 1 h), PDF ; tests PHP et migrations MariaDB exécutés par GitHub Actions ; pas encore en ligne |
| Hébergement o2switch | à venir |

## Architecture

| Dossier | Contenu |
|---|---|
| `frontend/` | interface React 19 + TypeScript + Three.js ; `src/pages/` (une page = un fichier chargé à la demande), `src/legacy-ext/` (simulateur 3D), `src/cours/`, `src/tr/` (langues), `assets/` (images, modèles 3D) |
| `backend/` | API Symfony 7.4 + Doctrine ; `src/Controller/`, `src/Entity/` (tables SQL), `migrations/`, `tests/` |
| `data/`, `legacy/` | données des cours et des vols ; moteur d'origine du simulateur |
| `tests/`, `tools/`, `docs/` | contrôles, outils (version autonome, ZIP, traductions), documentation |

Trois sorties, construites par `node frontend/build.mjs` : **site découpé** (`frontend/dist/`), **version autonome** (`tools/standalone.py`, un seul
fichier HTML qui s'ouvre d'un double-clic, pour vérifier vite), **ZIP** (`tools/paquet.py`). GitHub Actions les fabrique aussi (onglet Actions → « cockpit-school »).

## Ouvrir le projet dans VS Code

- **Sur PC** : VS Code → « Cloner un dépôt Git » → ce dépôt → branche `pro/fondations-pedagogie` ; puis `cd frontend && npm ci`, et menu Terminal → « Exécuter la tâche » (construire, ouvrir, vérifier, version autonome).
- **En ligne** (téléphone, tablette ou PC sans installation) : bouton « Code » → « Codespaces » ; `.devcontainer/` installe Node, PHP et les dépendances.
- **Petite retouche** : `vscode.dev/github/JD-Dimitri/cockpit-school` (éditeur seul, sans terminal).

## Lancer l'interface

```bash
cd frontend
npm install
npm run build          # → frontend/dist/
npx serve dist         # ou tout serveur statique
```

## Lancer l'API

```bash
cd backend
composer install
cp .env .env.local                       # puis renseigner APP_SECRET, DATABASE_URL, MAILER_DSN, MAILER_FROM, FRONT_URL
php bin/console doctrine:migrations:migrate   # MySQL / MariaDB (o2switch)
php -S localhost:8000 -t public          # ou symfony serve
vendor/bin/phpunit                       # tests de l'API (comptes, mot de passe, PDF, données)
```

Mise en ligne (o2switch) : le dossier `backend/public/` est la racine du site. Construire avec `node build.mjs --prod`
(sans `legacy/` ni `data/`, avec un `.htaccess` d'en-têtes de sécurité et de passage en HTTPS), puis copier **tout** le contenu
de `frontend/dist/` (`index.html`, `app.js`, `app.css`, `.htaccess`, et les dossiers `m/`, `a/`, `media/`, `vendor/`, `etudes/`) : depuis le
27/12/2026 le site est découpé, sans `m/` et `a/` il ne s'ouvre pas. Revue et audit de sécurité : `docs/REVUE_AUDIT_2026-11-20.md`. **Ne pas copier `legacy/` ni `data/`** : en ligne, le moteur du simulateur et
les données sont servis par l'API (`/api/moteur`, `/api/data/…`) aux seuls comptes connectés (F41). L'interface appelle
l'API sur le même domaine (`/api/...`). La version autonome (`tools/standalone.py`) est une démonstration hors ligne
pour les essais : elle contient tout, sans connexion, et ne doit pas être publiée sur le site.

Accès (F41) : sans compte, seuls l'accueil public, la connexion, l'inscription et « Mot de passe oublié ? » sont ouverts ;
le contrôle est fait par Symfony (`config/packages/security.yaml`, `access_control`), pas seulement par l'interface.

> L'API a été écrite dans un environnement sans accès à Packagist : `composer install` et ses tests n'y ont pas été
> exécutés. Ils doivent l'être une première fois sur un poste ou un hébergement connecté.

## Tests

```bash
python3 tools/extract_data.py      # régénère data/*.json depuis legacy/
python3 tests/parity_engine.py     # moteur TypeScript = moteur d'origine (14 fonctions)
python3 tests/parity_flight.py     # physique du vol = moteur d'origine (12 vols rejoués pas à pas, données des 8 appareils)
python3 tests/e2e_front.py         # interface React, ordinateur et téléphone (40 vérifications)
python3 tests/e2e_auth_pdf.py      # comptes, œil, PDF, boutons d'action des cours (71 vérifications ; 69 en version autonome)
python3 tests/e2e_acces.py         # accès : public hors connexion, tout après connexion (24 vérifications)
python3 tests/e2e_parcours.py      # parcours, choix de l'appareil, fiche, validation, lancement, « Simulateur » (34 vérifications)
python3 tests/e2e_trafic.py        # page Trafic réel (22 vérifications ; 8 en version autonome)
php tests/traffic_normalize.php    # trafic réel : conversion et fusion des sources, sans composer (27 vérifications)
python3 tools/standalone.py SORTIE.html   # version autonome (un seul fichier, hors ligne)
```

Les tests utilisent Playwright (Python) et Chromium.

## Règles du projet

- Aucune donnée inventée présentée comme réelle ; statuts [RÉFÉRENCÉ] / [OFFICIEL] / [CALCULÉ] / [ESTIMÉ] / [SIMULÉ] / [INCONNU].
- Aucune voix d'équipage réelle fabriquée ; Germanwings 9525 n'est pas reproduit en crash.
- Les données aéronautiques de l'A350, les fréquences radio et les procédures d'approche ne changent pas sans validation de l'auteur.
- Simulateur pédagogique : ne pas utiliser pour la navigation réelle.
