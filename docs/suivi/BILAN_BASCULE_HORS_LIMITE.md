# BILAN DE BASCULE HORS LIMITE — COCKPIT SCHOOL - PLANE SIMULATOR

Document de passation, à donner à une autre IA quand la limite d'utilisation de l'assistant actuel est atteinte.
Mis à jour le 30/11/2026, 03 h 25 (heure de Paris). Commande de mise à jour : **->bil_hlim**.

## 1. Le projet en une minute

- **Produit** : COCKPIT SCHOOL - PLANE SIMULATOR, la version Pro de PLANE TRAJECTORIES. C'est un simulateur de vol et une école de pilotage dans le navigateur. L'objectif est d'amener l'élève jusqu'à la licence de pilote, et au-delà.
- **Dépôt** : https://github.com/JD-Dimitri/cockpit-school (ancien nom : plane-simulator).
- **Domaine** : cockpitschool.com.
- **Auteur** : JD Dimitri. Toutes les décisions finales sont les siennes.
- **Aéronefs (8)** : A320, A350, B777, LJ60, C172, S-76, H125, R44. Tous reçoivent le même traitement, sans régression.

## 2. Règles à respecter absolument

1. **Commits** : auteur `"JD Dimitri" <254750674+JD-Dimitri@users.noreply.github.com>`.
   - Aucune mention d'une IA dans les commits, PR ou fichiers (pas de Co-Authored-By, pas de lien de session).
2. **Branches** : jamais de travail non testé sur `main`. Une branche par chantier.
   - La fusion dans `main` est décidée par l'auteur.
   - Jamais de push forcé sans justification et validation.
3. **Données** : n'inventer aucune donnée présentée comme réelle. Statuts à utiliser : [RÉFÉRENCÉ] [OFFICIEL] [CALCULÉ] [ESTIMÉ] [SIMULÉ] [OBSERVÉ] [INCONNU].
4. **Décisions réservées à l'auteur** :
   - valeurs aéronautiques de l'A350 ;
   - fréquences radio et procédures d'approche ;
   - sources de trafic et licences ;
   - services payants de cartes et de 3D.
5. **Voix** : les voix sont des voix de synthèse, signalées comme telles. Pas de fausse voix d'équipage réel.
6. **Sujets sensibles** : Germanwings 9525 n'est pas reproduit comme un crash. Aucune image d'accident ou de victime.
7. **Tests** : ne jamais remplacer une dépendance réelle par un équivalent provisoire pour déclarer un test réussi.
8. **Accès bloqués** : npm et Packagist sont bloqués dans l'environnement. Le signaler, ne pas contourner.
9. **Fichiers privés** : la vidéo du visage de l'auteur reste hors du dépôt public. Le fichier autonome (standalone) sert au test, ne jamais le publier (il ouvre l'Admin).
10. **Interruption** : si l'auteur interrompt, s'arrêter et attendre son message.

## 3. Raccourcis de l'auteur

| Commande | Sens |
|---|---|
| `->` en début de message | à noter et à traiter après le travail en cours |
| `->vs` | version autonome (HTML standalone) |
| `->jp` | jauge de l'intervention |
| `->jpglob` | jauge globale du projet |
| `->c` | continuer |
| `->pcic` | prendre en compte, implémenter, continuer |
| `->bil` | bilan F / TF / RF, finir le travail, puis ->jp |
| `->bil_hlim` | rédiger ce document |
| `->qst` | répondre aux questions sans travailler |
| `->listcom` | lister les commandes |
| `->etap` | toutes les étapes du projet |
| `jlf` | finir, puis répondre exactement « J'ai terminé, j'attends ton go pour la suite » |

Commandes propres au projet : `GOPRO`/`gp`, `GOPROTOT`, « go qualité », `TRADTOT` (tout traduire).

## 4. Architecture technique

- **Moteur** : `legacy/plane-trajectories.html`, une page unique. Elle tourne dans une iframe `srcDoc`. **Ne jamais l'éditer directement.**
- **Modifications du moteur** : deux moyens seulement.
  - Remplacements de chaînes exactes dans `prepare()` de `frontend/src/pages/Simulator.tsx`.
  - Extensions `frontend/src/legacy-ext/*.ts`, qui exportent un script `String.raw`. On peut vérifier leur syntaxe avec `new Function`.
  - Les extensions actuelles : cabine, carte, equipage, fiche, formules-ext, meteo, niveau, radio, temps, tourAvion.
- **Règle téléphone** : en aperçu de fichier sur téléphone, la page ne peut pas lire le document de l'iframe.
  - Tout ce qui s'affiche dans le moteur doit donc être injecté au chargement.
  - La page et le moteur dialoguent par `postMessage` : `ps-calc-open`, `ps-calc-closed`, `ps-vol`.
- **Variables globales du moteur** : `GD` (étapes du vol guidé, `GD.steps`, `GD.i`), `AUTO.on`, `paused`, `MI`, `ACK` (aéronef choisi), `AC`, `ATC`, `SND` (`SND.on`), `DOCS` (`open`, `close`, `cur`, `list`, `forStep`, `D`), `CKL.open()`, `goStep`.
- **Build** :
  ```
  cd frontend && ESBUILD=/opt/npm-tools/node_modules/esbuild/lib/main.js NODE_DIRS=/opt/npm-tools/node_modules THREE_PATH=<chemin>/three.min.js node build.mjs
  ```
- **Standalone** : `python3 tools/standalone.py <sortie>.html` (environ 4,8 Mo). Changer le nom du fichier à chaque envoi, pour éviter le cache du téléphone.
- **Tests** : Playwright, dans `tests/e2e_*.py`. Les lancer l'un après l'autre : en parallèle, ils donnent de faux échecs. Exemple : `e2e_calc.py`, 26/26.
- **Suivi détaillé** : `docs/suivi/MAJ-2.md` et `docs/suivi/MAJ2-BIS.md`.

## 5. État des branches (vérifié le 30/11, 03 h 25)

| Branche | État |
|---|---|
| `main` | `562b789` : fusion de la PR #1 (calculateur). |
| `calc-convert` | `731b265`. Contient **3 commits absents de main** : I18N 10 langues et en-tête mobile ; test de positionnement à 40 questions et TRADTOT ; formules dans les corrections. **Fusion à décider par l'auteur.** |
| `narration` | Créée depuis `calc-convert`. Chantier en cours (voir §6). |
| Autres (`f37-radio-v2`, `f21-meteo`, `cours-2`, `c7-c8-choix-direct`, `pro-*`) | Chantiers antérieurs. |
| `develop-modifications-20261121` (ChatGPT) | Travail local de ChatGPT, jamais poussé. |

## 6. Travail en cours : NARRATION (demande du 30/11, 03 h 20)

Demande de l'auteur, mot pour mot :
> « Dans le simulateur AU DEBUT ON AJOUTE PRÉSENTATION VOCALE VOIX MASCULINE QUI DECRIT LES ETAPES DU VOL. PUIS ON ENTEND LES COMMENTAIRES DU PILOTE, COPILOTE CONCERNANT LES DOCUMENTS ET ON A DU TEXTE EXPLICATIF COURS ET CLAIR EN SOUS TITRE. QUAND ON OUVRE UN DOCUMENT IL EST COMMENTE ET EXPLIQUÉ. ON ENTEND AUSSI LES BRUITS DES PAS DES PASSAGERS ET DE L'ÉQUIPAGE, LEURS BAGAGES ETC. »

Plan prévu :
- **Nouvelle extension** `frontend/src/legacy-ext/narration.ts`, injectée au chargement comme `ficheScript`.
- **Présentation du vol** : au démarrage, une voix de synthèse masculine (fr, grave, débit 0,85 à 0,95) décrit les étapes lues dans `GD.steps`. Des sous-titres courts s'affichent en même temps.
- **Documents** : `DOCS.open` est enveloppé. Chaque document reçoit un commentaire parlé et une explication courte. Documents couverts : OFP, plan de vol, METAR/TAF, TEMSI, WINTEM, NOTAM, cartes SID et approche, masse et centrage, carburant, NOTOC, carnet technique.
- **Briefing** : le commandant et l'OPL commentent les documents. La phase `brief` est dans `equipage.ts`, ligne 65.
- **Sons** : pas de l'équipage et des passagers, valises à roulettes et bagages. Sons synthétiques Web Audio, qui respectent `SND.on`. Le moteur a déjà `step(v,surf)` pour les pas du piéton.
- **Ensuite** : test (un aéronef, PC et téléphone), commit, push de `narration`, standalone, ligne dans MAJ-2.

## 7. Reste à faire (hors narration)

- Fusion des 3 commits de `calc-convert` dans `main` (décision de l'auteur).
- TRADTOT : traductions complètes, quand l'auteur l'écrit.
- ATL-V1 : V1 et vitesse de rotation dans l'atelier, avec une étape plus longue.
- Après réinitialisation : MET3, CV-TRP/CV-3D/CV-VISÉE/CV-BILAN, QV1/QV1-AVIONS, SON-APT, DOC-CARTES, MET-LIVE (météo en direct), TAR, HEB, PRO1 (backend avec login utilisateur et admin), PMMO, A350, PIL-AUTEUR, « go qualité » (rendu 3D).
- Radio « Répéter » A320/A350 : échec de test non expliqué, sans doute lié au rendu swiftshader.
- Écrans en vol sur PC : en attente d'une capture de l'auteur.

## 8. Comment reprendre

1. Lire ce document, puis `docs/suivi/MAJ-2.md`, puis `git log` de la branche en cours.
2. Respecter les règles du §2, en particulier les commits signés JD Dimitri, sans mention d'IA.
3. Reprendre au §6. Livrer un standalone (`->vs`) pour que l'auteur teste sur téléphone.
