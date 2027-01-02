# Audit de sécurité CodeQL — Pull Request n° 5

- **Dépôt** : JD-Dimitri/cockpit-school. **Branche** : `pro/fondations-pedagogie` → `main` (PR n° 5, ouverte, **non fusionnée**).
- **Date** : 27/12/2026. **Directive** : GO_CODEQL_SECURITY_REMEDIATION_PRO (14:27).
- **Résultat CodeQL** : 15 alertes au départ (8 High, 7 Medium) → **0 sur le code de la PR**, contrôle « CodeQL » réussi. Aucune alerte n'a été masquée ni fermée à la main, CodeQL n'a pas été modifié.

## 1. Inventaire initial (commit `1c0bd72`)

| N° | Fichier et ligne | Alerte CodeQL | Gravité | Cause technique | Correction | Risque |
|---|---|---|---|---|---|---|
| 1 | `Documentaire.tsx:18` | Incomplete multi-character sanitization | High | des expressions régulières retiraient les balises des schémas | DOMPurify, porte unique `securite.ts` | théorique (contenu du dépôt) |
| 2 | `Documentaire.tsx:18` | Bad HTML filtering regexp | High | idem | idem | théorique |
| 3 | `PlanVol.tsx:30` | DOM text reinterpreted as HTML | High | le choix lu dans le navigateur allait dans un lien sans contrôle | listes autorisées (`parmi`, `choixSur`), `encodeURIComponent` | **réel** si le stockage local est falsifié |
| 4 | `plane-trajectories.html:3736` | Incomplete multi-character sanitization | High | balises retirées par une seule passe | `TXT()` : lecture par `DOMParser` | théorique |
| 5 | `plane-trajectories.html:9065` | idem | High | idem | idem | théorique |
| 6 | `plane-trajectories.html:10524` | idem | High | idem | idem | théorique |
| 7 | `plane-trajectories.html:4547` | DOM text reinterpreted as HTML | High | texte de la page réécrit en HTML | `HTM()` : échappement complet | théorique |
| 8 | `plane-trajectories.html:10512` | Incomplete string escaping | High | un seul caractère remplacé | remplacement global | théorique |
| 9 | `N722BD.html:658` | Script CDN sans empreinte | Medium | three.js chargé d'un site tiers | fichier servi par le site | réel si le CDN est compromis |
| 10 | `plane-trajectories.html:247` | idem | Medium | idem | empreinte sha512 ; dans le site, fichier local | réel si le CDN est compromis |
| 11 | `coupesDonnees.ts:204` | Remplacement d'une chaîne par elle-même | Medium | instruction sans effet | retirée, résultat identique | aucun |
| 12 | `lignes.ts:149` | idem | Medium | idem | idem | aucun |
| 13 | `plane-trajectories.html:6515` | idem | Medium | idem | idem | aucun |
| 14-15 | `Simulator.tsx:358` (deux alertes) | Improper code sanitization | Medium | code construit en texte puis exécuté par `w.eval` | pont typé `legacy-ext/pont.ts` | réel si une valeur est falsifiée |

« Théorique » : le contenu traité vient du dépôt, pas d'un utilisateur. La correction est faite quand même.

## 2. Trouvé en plus de CodeQL (audit transversal)

| Constat | Gravité estimée | État |
|---|---|---|
| **Injection stockée** : un nom d'équipage ou de passager contenant du code était exécuté par le moteur. Démontré sur l'ancienne version. | High | corrigé (`NETN`), test avec contre-épreuve |
| HTML de Documentation, des volumes, des ateliers et de l'impression affiché sans nettoyage | Medium | corrigé (porte unique) |
| Liens des « Notions » non contrôlés (`javascript:` possible) | Medium | corrigé (`pageSure`) |
| `eval` indirect dans `humains.ts` et `posterelief.ts` | Medium | supprimé |
| Messages entre fenêtres acceptés de toute origine (`fiche.ts`, `pleinecran.ts`) | Medium | seule la page parente est acceptée |
| Règles d'accès Symfony non bornées (`^/api/me` couvrait aussi `/api/me…`) | Medium | règles bornées |
| Données réservées avec un en-tête de cache public | Medium | `private` |
| Trafic : source inconnue acceptée, taille décompressée sans limite, message d'erreur technique renvoyé | Medium | liste de sources, limite, message générique et journal |

## 3. Interface React ↔ moteur

`w.eval` a disparu. Le moteur expose un objet figé `__PS_PONT__` avec neuf fonctions : ouvrir un appareil, lancer un vol, faire une action, lire la météo ou la position, chercher une étape et y aller. Chaque valeur est vérifiée par une liste ou une borne. **Aucun blocage d'architecture.**

Limite : le moteur d'origine reste affiché dans une page intégrée de même origine. Il n'est donc pas isolé du site. L'isoler demanderait de remplacer les accès directs par des messages : lot à part, à décider.

## 4. Tests exécutés

| Contrôle | Où | Résultat |
|---|---|---|
| TypeScript, compilation du site et de la démo | local et CI | réussi |
| `tests/securite.mjs` (règles statiques, une par type de faille) | local et CI | 3801/3801 |
| `tests/e2e_securite.py` (20 injections, 1 831 contenus comparés, liens, plan falsifié, pont, moteur) | local | 13/13 |
| PHPUnit, dont `AccesTest` | CI | 58 tests, 311 assertions |
| `npm audit`, `composer audit` | local / CI | 0 vulnérabilité connue |
| Gitleaks (historique complet) | CI | réussi |
| Migrations aller, retour, aller ; image Codespaces | CI | réussi |
| Parité du moteur et du vol avec l'original | local | 20/20 et 22/22, écart 0 |
| Cours, documents, communications, histoire, corps humain, modèles, crédits | local | tous réussis |
| Parcours documentaire, cours, administration, crédits, démo, aéronefs, introduction, ateliers | local, navigateur | 268, 76, 51, 8, 60, 26, 20 et 19 vérifications, toutes réussies |
| Avatar, postes, plan de vol, mobile, météo, parcours, version autonome hors ligne | local, navigateur | 21/21, réussi, 13/13 et 14/14, 20/20, 7/7, 36/36, 13/13 |
| Personnes et objets imbriqués | local | A320, A330 et A350 réussis ; **777 : échec intermittent**, voir ci-dessous |
| Radio | local | **interrompu** par la limite de 15 minutes : 24 contrôles passés, aucun échec, suite non terminée |

**Échecs trouvés pendant l'audit, sans lien avec lui** :
- main d'un passager assis dans le dossier de devant (A320, 26E et 30B), déjà présent sur `1c0bd72` et `297bf43`. Deux causes : au-delà de 9 m, les passagers assis gardaient la pose brute de l'animation ; un passager assis était pris pour quelqu'un qui tire une valise posée dans la cabine. Corrigé (`corps.ts`, `acces.ts`).
- main d'un passager qui se glisse debout dans sa rangée (A320, 3B) : une exécution de la CI sur deux échouait. Elle était écartée vers le dossier voisin, elle revient maintenant vers le corps. Quatre passages réussis de suite.
- 777 : la main d'un passager qui marche dans l'allée effleure un dossier (0 à 4 cm, un instant, environ un passage sur deux). Ancienneté non établie. **Non corrigé** ; la CI ne teste que l'A320.
- `e2e_front.py` : test ancien, il attend une page d'accueil refaite depuis. Hors CI, à réécrire ou à retirer avec l'accord de l'auteur.

**Régression causée par l'audit, trouvée par la CI et corrigée** : la liste d'actions du nouveau pont oubliait `acad` et `qcm`. L'Académie et le QCM ne s'ouvraient plus depuis les liens des cours (de `496fd86` à `0ad7506`, jamais en production). Liste complétée ; `tests/securite.mjs` compare désormais les actions admises par l'adresse et par le pont. Liens revérifiés dans le navigateur : 23/23.

**CI de `b04c5d1`** : tout réussi sauf « interface », arrêtée au test des ateliers après 45 s d'attente. Même durée mesurée ici avant et après l'audit (43 s) et machines de CI 1,6 fois plus lentes ce jour-là que lors de la dernière réussite : l'attente est portée à 150 s, le contrôle reste identique.

**Test corrigé** : `e2e_plan_vol.py` échouait sur 5 points. Relancé sur la version d'avant l'audit (`297bf43`), il échouait sur **les mêmes 5** : ce n'est pas une régression. Il attendait l'ancienne page d'ouverture des cours et un bouton de simulation dans le parcours documentaire, deux choses changées par l'auteur le 26/12 à 16:55.

**Premier passage de PHPUnit en échec** : le nouveau test demandait une adresse sans route (404 au lieu de 401). Le test a été corrigé, pas la règle d'accès.

## 5. Commits

- `496fd86` : corrections et tests ; `1eaa3ff` : fusion du travail de l'autre session ; `7077c3e` : test d'accès.
- `0ad7506` et les deux précédents : passagers, tests, documents ; `9fefa2a` : Académie et QCM. Sur `9fefa2a`, une exécution complète de la CI est verte, l'autre a échoué sur le passager de la rangée 3 (corrigé ensuite).
- `6f15c2c` déposait le rapport CodeQL en fichier téléchargeable. Sur un dépôt public, ce n'était pas prudent : retiré, fichier supprimé.

## 6. Risques résiduels

| Risque | Niveau | Pourquoi il reste |
|---|---|---|
| CodeQL n'analyse ici que JavaScript et TypeScript | moyen | il ne prend pas PHP en charge : l'API a été relue à la main et testée, sans analyse automatique |
| Moteur d'origine : 159 lignes avec `innerHTML` | moyen | entrées connues neutralisées ; chaque nouvel ajout doit passer par `HTM()` ou `NETN()` |
| Politique de contenu (CSP) non bloquante | moyen | le moteur contient du code en ligne ; à activer après essai |
| `composer.lock` absent | moyen | versions PHP résolues à chaque installation |
| three.js r128 (2021) | faible | aucune vulnérabilité signalée par `npm audit` ; changer de version toucherait toute la 3D |
| L'inscription révèle qu'un e-mail existe | faible | limitée à 5 essais par heure |
| Pas de limite d'essais sur `/api/password/reset` | faible | dépend d'un jeton aléatoire ; limite à ajouter |
| Polices chargées chez Google | faible | vie privée : à servir par le site |
| Branches non protégées sur GitHub | moyen | réglage réservé à l'auteur |

## 7. Blocages

- La liste des alertes de l'onglet Security n'est pas lisible depuis l'environnement de travail (403). Les résultats viennent des annotations du contrôle « CodeQL » de la PR. **L'auteur doit vérifier l'onglet Security.**
- Les alertes Dependabot sont désactivées. `npm audit` et `composer audit` les remplacent en CI.
- PHPUnit ne s'exécute qu'en CI.

## 8. Recommandations

1. Protéger `main` : contrôles obligatoires avant fusion.
2. Versionner `composer.lock` (la CI le produit déjà).
3. Activer les alertes Dependabot.
4. Limiter les essais de `/api/password/reset`, héberger les polices, puis rendre la CSP bloquante.
5. Ajouter une analyse statique PHP (PHPStan ou Psalm).

## 9. État final de la PR

Ouverte, sans conflit, 0 alerte CodeQL sur le code modifié. Contrôles de la CI : voir la PR, dernier commit. **Fusion dans `main` : en attente de l'accord explicite de l'auteur.** Passage en privé : reporté après stabilisation.
