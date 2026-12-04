# BILAN DE BASCULE HORS LIMITE

Mis à jour le 04/12/2026 (Europe/Paris). Précédente version : 03/12/2026 à 16:50, sur l'autre compte.

## Projet

Cockpit School : simulateur de cockpit et école de pilotage dans le navigateur. Le modèle de référence est l'A320. L'interface est en français, avec la priorité au mobile.

## Dépôt et branche

- Dépôt : https://github.com/JD-Dimitri/cockpit-school
- Branche de travail : `reprise-0412`, créée le 04/12 depuis `calc-convert` (c2bf8cf), avec la branche `narration` (30/11) fusionnée dedans. Aucune fusion dans `main` sans autorisation.
- La version autonome `cockpit-school_UPGRADE_TRAD_ENAC-02-12b.html` (02/12) correspond à un état antérieur de `calc-convert` ; `calc-convert` va plus loin (03/12).
- Dernier commit : e620102 (check-list stable et bilan). Précédent : 37d1fed.
- État Git au moment du bilan : propre, poussé.
- Auteur des commits : `JD Dimitri <254750674+JD-Dimitri@users.noreply.github.com>`. Aucune ligne d'attribution à une IA.

## Architecture (rappel pour reprendre)

- `frontend/` : React et esbuild. `node build.mjs` produit `dist/`.
- `legacy/plane-trajectories.html` : le moteur, exécuté dans une iframe.
  - Il est modifié par remplacement de chaînes dans `frontend/src/pages/Simulator.tsx` (fonction prepare).
  - Ses extensions sont dans `frontend/src/legacy-ext/*.ts`. Elles sont installées une par une, avec une relance automatique ; chacune est idempotente grâce à `window.__PS_xxx__`.
- Version autonome : `python3 tools/standalone.py sortie.html --three frontend/node_modules/three/build/three.min.js`.
- Suivi des demandes : `docs/suivi/MAJ-2.md` et `docs/suivi/MAJ2-BIS.md`.

## Fonctionnalités réalisées (dernières sessions)

| Fonctionnalité | Implémenté | Testé | Poussé |
|---|---|---|---|
| Langues fr, en, de, it, es, ja, ar ; drapeaux ronds ; en-tête mobile | oui | oui | oui |
| Tests de niveau plus difficiles et formules dans toutes les corrections | oui | oui | oui |
| Cours III « Sélection ENAC (très sélectif) » | oui | oui | oui |
| Cours : termes soulignés et cliquables, calculs détaillés | oui | oui | oui |
| Œil 👁 sur chaque étape de la check-list | oui | oui (390×844, 26 sur 26) | oui |
| Check-list stable et défilable (plus de saut) | oui | oui | oui |
| Bouton Météo (12 situations) et pluie, neige, grêle en 3D | oui | en partie (vue extérieure seulement) | oui |
| Caméra jamais sous le sol | oui | en partie | oui |
| Hublots et pare-brise transparents, pilotes, passagers réalistes, zoom Poste / Hublot / Moteur | oui | en partie | oui |
| Traduction complète (tradtot) | lot 1 seulement | lot 1 | oui |
| Narration (30/11) : instructeur à voix masculine qui présente les étapes, commandant et copilote qui commentent le dossier de vol, sous-titres, explication de chaque document ouvert, pas et bagages synthétisés (`legacy-ext/narration.ts`) | oui | oui (A320, PC et téléphone) | oui, fusionnée le 04/12 dans `reprise-0412` |

Rien n'est déployé en production.

## Tests du 04/12/2026

- Après la fusion de `narration` dans `reprise-0412` : la compilation (`node build.mjs`) réussit, sans conflit de fusion.
- `e2e_front.py` et `e2e_parcours.py` ont été lancés puis arrêtés à la demande de l'auteur : **pas de résultat**. Ils sont à relancer en premier lors de la reprise.
- three.js r128 s'obtient par `npm pack three@0.128.0` (le registre npm répondait le 04/12).

## Tests exécutés (03/12/2026)

- `tests/e2e_front.py` : 48 vérifications sur 48 réussies.
- `tests/e2e_parcours.py` : 36 vérifications sur 36 réussies.
- Test de la check-list sur téléphone (Playwright, 390×844, A320, étape 11) : 0 reconstruction en 6 s, position de lecture stable, 26 œils pour 26 étapes.
- `tests/e2e_meteo.py` (176 vérifications, environ 15 min) : pas relancé depuis le passage à la 3D.
- `tests/e2e_radio.py` : 5 échecs « Répéter », présents depuis longtemps et sans lien avec ces changements.

Pour lancer les tests, servir `frontend/dist` sur le port 8766 : `cd frontend/dist && python3 -m http.server 8766`.

## Résultats CI

Aucun résultat GitHub Actions n'a été consulté pendant cette session. Ils sont à vérifier lors de la reprise.

## Travaux restants

1. Vérifier en vol que rien ne traverse le cockpit, et que le paysage se voit par les hublots depuis la cabine.
2. Valider les vues zoom « Hublot » et « Poste » sur téléphone (distances : poste 11 m, hublot 7 m, moteur 8 m, dans `legacy-ext/hublots.ts`).
3. Relancer `tests/e2e_meteo.py` après le passage à la 3D.
4. tradtot : traduire le reste du projet (vol, Académie, QCM, documents). Seul le lot 1, environ 340 clés par langue, est fait.
5. Ajouter un encadré « Détail du calcul » aux formules générales des cours qui n'en ont pas encore.
6. Éventuellement, afficher l'aile depuis la cabine.

## Raccourcis

« ->pcic » : prends en compte ce que j'ai dit, implémente, continue. « ->bil_hlim » : mettre à jour ce fichier. Liste complète : `docs/suivi/MAJ-2.md`.

## Blocages

Aucun blocage technique. La seule contrainte est le quota d'usage : environ 90 % du quota hebdomadaire était consommé à 14:57.

## Décisions attendues de l'utilisateur

- Sons de moteur propres à chaque appareil : oui ou non.
- Google 3D Tiles pour la version Pro : oui ou non.

## Prochaine action concrète

Le 04/12, l'auteur a mis ce projet en pause pour un autre projet prioritaire. À la reprise, relancer d'abord `e2e_front.py` et `e2e_parcours.py` sur `reprise-0412`, puis vérifier la narration (début d'un vol guidé A320). Ensuite :


Ouvrir `#/simulateur/go:a320:full-fw:guide`, passer en vol, marcher en cabine (vue walk), puis vérifier les hublots et le pare-brise sous la pluie. Corriger ce qui traverse encore, puis relancer `tests/e2e_meteo.py`.

## Comptes IA

| Environnement | Statut |
|---|---|
| Claude (cette session) | ACTIF, proche de la limite hebdomadaire. Date de réinitialisation non communiquée. |
| ChatGPT, Codex, Z.AI | À VÉRIFIER |

## Jauges

- JP (vue 3D, météo, check-list) : environ 75 %
- JPGLOB (projet entier) : environ 78 %
