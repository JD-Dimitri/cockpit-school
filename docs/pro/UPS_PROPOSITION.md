# J3DS Universal Project Standards (JUPS) — proposition

Note du 23/12/2026 : GO_PRA_TOTAL (§ 04) fixe le nom officiel **DIRECTIVE J3DS — UPS** et écarte les anciens préfixes JUPS, JUPF et JUGF. Le texte ci-dessous est conservé tel que reçu ; les identifiants applicables sont **UPS-001 à UPS-093** (`standards/ups/UPS.md`).

Texte reçu avec la directive GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL (23/12/2026). C'est une **proposition** : le texte lui-même dit que rien n'est encore installé et que le chantier s'appellera `GO_JUPS`. Aucun dépôt central n'a été créé. Les blocs d'interface (box, card, checklist interactive) du texte d'origine sont rendus ici en texte brut.

---


Collègue, tu touches à une question fondamentale d'ingénierie logicielle : **comment capitaliser sur les exigences définies dans un projet pour ne plus avoir à les reformuler dans les suivants ?**

COCKPIT SCHOOL doit devenir le premier projet d'application d'un référentiel commun à l'ensemble de J3DS Digital Solutions.

Je propose de le nommer **J3DS Universal Project Standards (JUPS)**.

Il ne doit pas s'agir d'un simple prompt, mais d'un ensemble versionné de règles, de procédures, de contrôles automatiques et de critères de validation, utilisable par Claude Code, ChatGPT, Codex et les futurs agents IA.

## 1. Architecture du référentiel

\<box border radius="xl" padding={3} gap={3}>
&#x20; \<box background="#142b48" radius="lg" padding={4} theme="dark" align="center">
&#x20;   \<icon name="shield-check" size="3xl" color="#93c5fd"/>
&#x20;   \<title size="xl" color="#ffffff">J3DS — JUPS\</title>
&#x20;   \<text color="#cbd5e1">Référentiel central des standards d'ingénierie\</text>
&#x20; \</box>
&#x20; \<box align="center">
&#x20;   \<icon name="arrow-down" color="secondary" size="xl"/>
&#x20;   \<caption>Héritage des exigences communes\</caption>
&#x20; \</box>
&#x20; \<grid columns={2} gap={2}>
&#x20;   {#each [{n:"COCKPIT SCHOOL",i:"plane"},{n:"MAYALABDEL",i:"leaf"},{n:"PROXIEASY",i:"truck"},{n:"J3DS CYBERDEFENSE",i:"shield"},{n:"JEUX COMPLETS",i:"gamepad-2"},{n:"GPV",i:"calendar"},{n:"GHEG",i:"git-branch"},{n:"RISS GLOBAL",i:"globe"}] as p}
&#x20;     \<grid-item>
&#x20;       \<box border radius="md" padding={3} align="center" gap={2}>
&#x20;         \<icon name={p.i} size="2xl"/>
&#x20;         \<text weight="medium" size="sm" textAlign="center">{p.n}\</text>
&#x20;       \</box>
&#x20;     \</grid-item>
&#x20;   {/each}
&#x20; \</grid>
&#x20; \<box align="center">
&#x20;   \<icon name="arrow-down" color="secondary" size="xl"/>
&#x20;   \<caption>Chaque projet ajoute ses propres exigences métier.\</caption>
&#x20; \</box>
&#x20; \<box background="surface-secondary" padding={3} radius="md" align="center">
&#x20;   \*\*Instructions spécifiques + standards J3DS\*\*
&#x20; \</box>
\</box>

Le réalisme des cockpits relève par exemple de COCKPIT SCHOOL, mais la netteté des rendus, la cohérence des données, la sécurité, les tests et la qualité des interfaces doivent s'appliquer à tous les projets.

## 2. Les standards universels à instaurer

Voici une première nomenclature reprenant les exigences que nous avons progressivement formulées dans COCKPIT SCHOOL et les généralisant à tes autres projets.

### A — Gouvernance et organisation des agents IA

| Référence | Consigne permanente                                                               |
| --------- | --------------------------------------------------------------------------------- |
| JUPS-001  | Lire les directives du projet avant toute intervention.                           |
| JUPS-002  | Respecter l'existant et ne jamais supprimer une fonctionnalité sans autorisation. |
| JUPS-003  | Identifier les dépendances avant toute modification.                              |
| JUPS-004  | Centraliser et historiser les demandes de l'utilisateur.                          |
| JUPS-005  | Ne jamais déclarer une fonctionnalité terminée sans preuve.                       |
| JUPS-006  | Permettre la reprise du travail par n'importe quel agent IA.                      |
| JUPS-007  | Appliquer les exigences transversales à tous les modules concernés.               |
| JUPS-008  | Signaler les contradictions, blocages et décisions nécessitant un arbitrage.      |

### B — Qualité graphique et expérience utilisateur

| Référence | Consigne permanente                                                       |
| --------- | ------------------------------------------------------------------------- |
| JUPS-009  | Garantir la netteté de tous les rendus visuels.                           |
| JUPS-010  | Maintenir une identité graphique cohérente.                               |
| JUPS-011  | Garantir la compatibilité PC, mobile et tablette.                         |
| JUPS-012  | Vérifier les débordements, superpositions et éléments coupés.             |
| JUPS-013  | Harmoniser toutes les interfaces et composants communs.                   |
| JUPS-014  | Garantir la lisibilité des textes et instruments.                         |
| JUPS-015  | Prévoir des transitions cohérentes entre les étapes.                      |
| JUPS-016  | Garantir l'accessibilité des interfaces.                                  |
| JUPS-017  | Respecter les standards de réalisme pour les projets comportant de la 3D. |
| JUPS-018  | Ne pas dégrader les rendus sans justification technique.                  |

### C — Contrôle visuel automatisé

| Référence | Consigne permanente                                                                      |
| --------- | ---------------------------------------------------------------------------------------- |
| JUPS-019  | Réaliser automatiquement trois captures minimum par thème applicable.                    |
| JUPS-020  | Inventorier toutes les pages et sous-pages.                                              |
| JUPS-021  | Générer une galerie visuelle consultable.                                                |
| JUPS-022  | Comparer les rendus avant et après modification.                                         |
| JUPS-023  | Tester plusieurs résolutions d'écran.                                                    |
| JUPS-024  | Détecter les régressions visuelles.                                                      |
| JUPS-025  | Vérifier les états normal, interactif, chargement, erreur et vide selon leur pertinence. |
| JUPS-026  | Fournir automatiquement les liens vers les rendus à la fin de chaque cycle concerné.     |

### D — Cohérence fonctionnelle et intégrité des données

| Référence | Consigne permanente                                                    |
| --------- | ---------------------------------------------------------------------- |
| JUPS-027  | Synchroniser les données entre les différents modules.                 |
| JUPS-028  | Éliminer les incohérences entre l'interface et l'état réel du système. |
| JUPS-029  | Privilégier une source de vérité unique pour chaque donnée.            |
| JUPS-030  | Tester les parcours utilisateurs de bout en bout.                      |
| JUPS-031  | Généraliser les corrections lorsqu'un défaut touche plusieurs modules. |
| JUPS-032  | Vérifier le retour arrière, la navigation et la reprise d'activité.    |
| JUPS-033  | Tester les cas limites et les situations exceptionnelles.              |

Dans COCKPIT SCHOOL, cela signifie notamment que la météo affichée par le radar doit être cohérente avec celle du cockpit et de l'environnement extérieur.

Dans PROXIEASY, cela signifie que le statut d'une livraison doit être cohérent entre le client, le livreur et l'administration.

**Même principe d'ingénierie, applications différentes.**

### E — Architecture logicielle

| Référence | Consigne permanente                                            |
| --------- | -------------------------------------------------------------- |
| JUPS-034  | Séparer les responsabilités frontend, backend et données.      |
| JUPS-035  | Favoriser la réutilisation des composants.                     |
| JUPS-036  | Éviter la duplication inutile du code.                         |
| JUPS-037  | Documenter les API et contrats de données.                     |
| JUPS-038  | Garantir la maintenabilité et l'évolutivité.                   |
| JUPS-039  | Centraliser les configurations communes.                       |
| JUPS-040  | Permettre la migration et l'évolution des technologies.        |
| JUPS-041  | Prévoir l'internationalisation lorsque le projet le nécessite. |

### F — Tests et assurance qualité

| Référence | Consigne permanente                                             |
| --------- | --------------------------------------------------------------- |
| JUPS-042  | Exécuter les tests après chaque modification fonctionnelle.     |
| JUPS-043  | Créer des tests unitaires pertinents.                           |
| JUPS-044  | Créer des tests d'intégration.                                  |
| JUPS-045  | Créer des tests de bout en bout (E2E).                          |
| JUPS-046  | Vérifier la compilation de production.                          |
| JUPS-047  | Détecter les erreurs TypeScript et de linting selon la stack.   |
| JUPS-048  | Éviter toute régression sur les fonctionnalités existantes.     |
| JUPS-049  | Distinguer les tests réussis, échoués, ignorés et non exécutés. |
| JUPS-050  | Ne jamais dissimuler un échec en désactivant un test.           |

### G — Sécurité et confidentialité

| Référence | Consigne permanente                                           |
| --------- | ------------------------------------------------------------- |
| JUPS-051  | Ne jamais publier de secrets ou identifiants.                 |
| JUPS-052  | Appliquer le principe du moindre privilège.                   |
| JUPS-053  | Sécuriser l'authentification et les autorisations.            |
| JUPS-054  | Protéger les interfaces administratives.                      |
| JUPS-055  | Valider les données et fichiers entrants.                     |
| JUPS-056  | Contrôler les dépendances et vulnérabilités.                  |
| JUPS-057  | Prévoir les sauvegardes et procédures de restauration.        |
| JUPS-058  | Respecter la confidentialité et la réglementation applicable. |
| JUPS-059  | Journaliser les événements sensibles sans exposer de secrets. |

### H — GitHub et synchronisation continue (J3DS AI SYNC)

| Référence | Consigne permanente                                               |
| --------- | ----------------------------------------------------------------- |
| JUPS-060  | Vérifier le dépôt, la branche et l'état Git avant intervention.   |
| JUPS-061  | Travailler exclusivement sur les branches autorisées.             |
| JUPS-062  | Effectuer des commits fonctionnels incrémentaux.                  |
| JUPS-063  | Tester et contrôler les différences avant chaque commit.          |
| JUPS-064  | Synchroniser par push lorsque l'autorisation existe.              |
| JUPS-065  | Ne jamais fusionner dans `main` sans accord explicite.            |
| JUPS-066  | Ne jamais réécrire l'historique sans autorisation.                |
| JUPS-067  | Rédiger des messages de commit explicites.                        |
| JUPS-068  | Respecter tes exigences d'attribution et les obligations légales. |
| JUPS-069  | Mettre en place les contrôles CI/CD adaptés au projet.            |

### I — Préparation à la production

| Référence | Consigne permanente                                           |
| --------- | ------------------------------------------------------------- |
| JUPS-070  | Développer en considérant la future exploitation réelle.      |
| JUPS-071  | Distinguer développement, test, préproduction et production.  |
| JUPS-072  | Ne pas mettre en production sans autorisation.                |
| JUPS-073  | Vérifier les performances et la consommation de ressources.   |
| JUPS-074  | Éliminer les données fictives non signalées du produit final. |
| JUPS-075  | Prévoir une supervision des erreurs.                          |
| JUPS-076  | Prévoir une procédure de retour à la version précédente.      |
| JUPS-077  | Fournir une documentation de déploiement.                     |

### J — Documentation et suivi permanent

| Référence | Consigne permanente                                        |
| --------- | ---------------------------------------------------------- |
| JUPS-078  | Actualiser la documentation technique.                     |
| JUPS-079  | Maintenir l'historique des évolutions.                     |
| JUPS-080  | Tenir un registre des fonctionnalités et de leurs états.   |
| JUPS-081  | Documenter les décisions architecturales.                  |
| JUPS-082  | Maintenir une feuille de route.                            |
| JUPS-083  | Produire les documents de passation entre agents.          |
| JUPS-084  | Documenter les anomalies connues.                          |
| JUPS-085  | Terminer chaque cycle par F → TF → RF → BIL → JP → JPGLOB. |

### K — Intégrité scientifique et pédagogique

Applicable notamment à COCKPIT SCHOOL, RISS, GHEG et tes futurs projets scientifiques.

| Référence | Consigne permanente                                                                        |
| --------- | ------------------------------------------------------------------------------------------ |
| JUPS-086  | Distinguer données réelles, simulées et fictives.                                          |
| JUPS-087  | Fonder les contenus scientifiques sur des sources vérifiables.                             |
| JUPS-088  | Distinguer les faits des hypothèses.                                                       |
| JUPS-089  | Indiquer les limites des simulations.                                                      |
| JUPS-090  | Expliquer les mécanismes plutôt que proposer uniquement de la mémorisation.                |
| JUPS-091  | Vérifier les formules, unités et calculs.                                                  |
| JUPS-092  | Associer les exercices à des objectifs pédagogiques.                                       |
| JUPS-093  | Ne pas présenter un simulateur éducatif comme un outil professionnel certifié sans preuve. |

---

# 3. Comment instaurer ces règles une fois pour toutes ?

Je recommande quatre niveaux complémentaires.

\<card gap={3}>   \<row align="center">     \<icon name="book-open" size="2xl"/>     \<box flex={1} gap=0>       \*\*Niveau 1 — Constitution J3DS\*\*       \<caption>Les règles de référence de tous tes projets.\</caption>     \</box>   \</row>   \<divider/>   \<row align="center">     \<icon name="bot" size="2xl"/>     \<box flex={1} gap=0>       \*\*Niveau 2 — Instructions permanentes des agents\*\*       \<caption>Chargement automatique des règles par Claude Code et Codex.\</caption>     \</box>   \</row>   \<divider/>   \<row align="center">     \<icon name="workflow" size="2xl"/>     \<box flex={1} gap=0>       \*\*Niveau 3 — Contrôles automatisés\*\*       \<caption>Scripts, hooks, tests, captures et workflows GitHub.\</caption>     \</box>   \</row>   \<divider/>   \<row align="center">     \<icon name="shield-check" size="2xl"/>     \<box flex={1} gap=0>       \*\*Niveau 4 — Conditions de validation\*\*       \<caption>Empêcher la validation d'un travail lorsque les contrôles obligatoires échouent.\</caption>     \</box>   \</row> \</card>

## 4. Créer un dépôt GitHub central

Nom proposé :

**`j3ds-universal-project-standards`**

Ce dépôt ne contiendra pas une application métier, mais le socle méthodologique et technique de l'ensemble de J3DS.

```text
j3ds-universal-project-standards/
│
├── README.md
├── AGENTS.md
├── CLAUDE.md
├── CHANGELOG.md
├── VERSION
│
├── standards/
│   ├── GOVERNANCE.md
│   ├── VISUAL_QUALITY.md
│   ├── VISUAL_QA.md
│   ├── DATA_INTEGRITY.md
│   ├── ARCHITECTURE.md
│   ├── TESTING.md
│   ├── SECURITY.md
│   ├── J3DS_AI_SYNC.md
│   ├── PRODUCTION.md
│   ├── DOCUMENTATION.md
│   └── SCIENTIFIC_INTEGRITY.md
│
├── profiles/
│   ├── WEB_APP.md
│   ├── ECOMMERCE.md
│   ├── SIMULATOR_3D.md
│   ├── EDUCATION.md
│   ├── CYBERSECURITY.md
│   └── SCIENTIFIC_PLATFORM.md
│
├── scripts/
│   ├── install-standards.mjs
│   ├── sync-standards.mjs
│   ├── verify-standards.mjs
│   ├── visual-qa.mjs
│   └── generate-report.mjs
│
├── templates/
│   ├── AGENTS.md
│   ├── CLAUDE.md
│   ├── PROJECT_CONFIG.yml
│   ├── DEFINITION_OF_DONE.md
│   └── HANDOVER.md
│
└── .github/
    └── workflows/
        ├── quality.yml
        ├── security.yml
        ├── visual-qa.yml
        └── release-check.yml
```

Chaque projet hérite des standards communs et sélectionne les profils nécessaires.

## 5. Rendre les instructions permanentes dans Claude Code

Claude Code dispose de fichiers `CLAUDE.md` permettant de conserver les instructions du projet indépendamment de la conversation. Ses hooks permettent également de déclencher des vérifications à certains événements du cycle de travail. \<Cite refs={["turn778853681search2","turn778853681search1"]}/>

Sur ton PC Windows, nous pouvons utiliser les emplacements suivants :

| Fichier                           | Portée                                    |
| --------------------------------- | ----------------------------------------- |
| `%USERPROFILE%\.claude\CLAUDE.md` | Instructions générales de Claude Code     |
| `%USERPROFILE%\.codex\AGENTS.md`  | Instructions générales de Codex           |
| `projet/CLAUDE.md`                | Instructions Claude spécifiques au projet |
| `projet/AGENTS.md`                | Instructions partagées du dépôt           |
| `projet/.claude/settings.json`    | Hooks et paramètres Claude Code           |
| `projet/.github/workflows/`       | Contrôles GitHub Actions                  |

Codex prend également en charge les instructions hiérarchisées dans les fichiers `AGENTS.md`, du niveau utilisateur jusqu'aux répertoires du projet. \<Cite ref="turn270377645search0"/>

L'intérêt est particulièrement important lorsque tu changes de compte IA, de session ou d'outil : les règles versionnées dans le dépôt restent disponibles.

---

## 6. Une configuration adaptée à chaque projet

Il ne serait pas pertinent d'imposer des règles de simulation 3D à un simple site vitrine.

Chaque projet pourrait donc disposer d'un fichier `j3ds.config.yml`.

Exemple pour COCKPIT SCHOOL :

```yaml
project: cockpit-school
standards_version: "1.0.0"

profiles:
  - web-app
  - simulator-3d
  - education
  - scientific-platform

visual_qa:
  enabled: true
  screenshots_per_theme: 3
  full_audit_before_release: true
  generate_gallery: true
  compare_before_after: true

testing:
  unit: true
  integration: true
  e2e: true
  visual_regression: true
  production_build: true

git:
  require_authorized_branch: true
  incremental_commits: true
  require_push_authorization: true
  require_main_merge_approval: true

production:
  require_explicit_approval: true

reporting:
  sequence: "F → TF → RF → BIL → JP → JPGLOB"
```

Ce fichier serait une convention propre à J3DS, interprétée par les scripts que nous développerons.

# 7. Ne plus avoir à demander les captures d'écran

La véritable solution repose sur **Playwright + hooks Claude Code + GitHub Actions**.

Playwright sait produire des captures de référence et les comparer lors des exécutions suivantes. Pour que ces comparaisons soient fiables, il convient de stabiliser l'environnement de rendu. \<Cite ref="turn855046256search0"/>

\<box border radius="xl" padding={3} gap={3}>   \<row align="center">     \<icon name="file-code" size="xl"/>     \*\*Modification du code\*\*   \</row>   \<box align="center">\<icon name="arrow-down" color="secondary"/>\</box>   \<box background="surface-secondary" radius="lg" padding={3} align="center">     \*\*Exécution automatique de J3DS Visual QA\*\*   \</box>   \<grid columns={2} gap={2}>     \<grid-item>       \<box border radius="md" padding={3} align="center">      \</box>

Il faudra prévoir deux modes :

- **Contrôle incrémental :** tester les pages modifiées et celles susceptibles d'être affectées.
- **Contrôle intégral :** tester toutes les pages, tous les thèmes et tous les parcours avant une livraison majeure.

Cela évite de consommer inutilement les ressources à chaque modification mineure.

Les workflows réutilisables de GitHub Actions permettent en outre de mutualiser les mêmes procédures de contrôle entre plusieurs dépôts. \<Cite ref="turn270377645search4"/>

Pour les scènes 3D complexes, une validation visuelle humaine complémentaire restera nécessaire. Un test de comparaison de pixels ne suffit pas à garantir le réalisme d'un aéronef ou la justesse d'une animation.

# 8. Instaurer une Definition of Done universelle

La *Definition of Done* détermine les conditions nécessaires pour considérer un travail comme terminé.

{@body const groups=["Exigences utilisateur respectées","Fonctionnalité réellement opérationnelle","Existant préservé","Cohérence globale vérifiée","Compilation réussie","Tests applicables réussis","Absence de défaut visuel bloquant","Captures produites pour les thèmes concernés","Compatibilité responsive vérifiée","Sécurité contrôlée","Documentation et historique actualisés","Synchronisation Git effectuée si autorisée"]}
{@body const [done,setDone]=DIL.useState(groups.map(()=>false))}
\<card gap={3}>
\<row align="center">
\<box gap=0>
\<caption>Checklist interactive de validation\</caption>
\<title size="2xl" color={done.every(Boolean)?"success":"default"}>{done.filter(Boolean).length} / {groups.length}\</title>
\</box>
\<spacer/>
\<title size="xl" color={done.every(Boolean)?"success":"default"}>{Math.round(done.filter(Boolean).length/groups.length\*100)} %\</title>
\</row>
\<box background="surface-tertiary" height={8} radius="full" clip>
\<box background={done.every(Boolean)?"#16a34a":"#2563eb"} width={`${done.filter(Boolean).length/groups.length*100}%`} height={8} radius="full"/>
\</box>
{#each groups as g,i}
\<checkbox checked={done[i]} onChange={v=>setDone(old=>old.map((x,j)=>i===j?v\:x))} lineThrough={done[i]}>{g}\</checkbox>
{/each}
\<divider/>
{#if done.every(Boolean)}
\<badge color="success">Checklist complète\</badge>
{\:else}
\<badge color="warning">Validation incomplète\</badge>
{/if}
\<button block variant="outline" onClick={()=>setDone(groups.map(()=>false))}>Réinitialiser\</button>
\</card>

# 9. Faire évoluer les standards au fil des projets

C'est probablement l'aspect le plus intéressant de cette démarche.

Chaque fois que nous détecterons un problème dans un projet, nous devrons nous poser la question suivante :

**Ce problème est-il spécifique au projet ou révèle-t-il une exigence qui devrait être généralisée à l'ensemble de J3DS ?**

| Découverte dans un projet                              | Standard généralisable                    |
| ------------------------------------------------------ | ----------------------------------------- |
| Piste floue dans COCKPIT SCHOOL                        | Qualité visuelle minimale                 |
| Upload Excel défaillant                                | Tests de chaque format de fichier accepté |
| Voix couvertes par les moteurs                         | Contrôle du mixage audio                  |
| Incohérence météo/cockpit                              | Synchronisation des états du système      |
| Nouveau compte Claude Code                             | Continuité inter-agents                   |
| Problème de déploiement MAYALABDEL                     | Procédure de déploiement reproductible    |
| API PROXIEASY non synchronisée                         | Validation des contrats API               |
| Fonctionnalité présente sur PC mais absente sur mobile | Parité fonctionnelle adaptée au support   |

Nous construirons ainsi un référentiel enrichi par l'expérience de tous tes projets.

# 10. Synthèse et prochaine étape

| Élément               | Proposition                                    |
| --------------------- | ---------------------------------------------- |
| Référentiel           | J3DS Universal Project Standards               |
| Acronyme              | JUPS                                           |
| Première nomenclature | 93 exigences                                   |
| Projet pilote         | COCKPIT SCHOOL                                 |
| Synchronisation       | J3DS AI SYNC                                   |
| Contrôle visuel       | J3DS VISUAL QA                                 |
| Validation            | J3DS Definition of Done                        |
| Agents compatibles    | Claude Code, Codex et autres agents configurés |
| Version initiale      | JUPS 1.0.0                                     |

**État actuel :** cette nomenclature est une proposition structurée, et non le résultat d'un audit exhaustif des fichiers et des anciennes directives de COCKPIT SCHOOL. Rien n'a encore été installé dans tes dépôts.

Je préconise de procéder ensuite à :

1. L'extraction de toutes les consignes historiques de COCKPIT SCHOOL.
2. Leur déduplication et leur classification.
3. La séparation entre exigences universelles et exigences métier.
4. La constitution du référentiel officiel JUPS.
5. Le développement des scripts d'installation et de contrôle.
6. L'intégration progressive dans tous tes dépôts GitHub.

Nous pourrons désigner ce chantier par la directive **`GO_JUPS`**.

L'objectif final est que tu ne transmettes plus des centaines de consignes à chaque agent IA : tu lui confies une mission, et l'environnement de développement contient déjà les règles, les procédures et les mécanismes qui encadrent son travail.
