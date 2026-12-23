# JUPS 1.0.0 — J3DS Universal Project Standards

Référentiel commun aux projets J3DS. **Projet pilote : COCKPIT SCHOOL.** Origine : `docs/pro/JUPS_PROPOSITION.md` (lancement `GO_JUPS`, 23/12/2026).

État dans COCKPIT SCHOOL au 23/12/2026 : *Appliqué* = règle en vigueur avec une preuve dans le dépôt ; *Partiel* = règle écrite ou couverture incomplète ; *Non appliqué* = rien en place. Évaluation initiale par lecture du dépôt, à confirmer par audit.

Bilan initial : 43 appliquées, 41 partielles, 9 non appliquées (sur 93).

## A — Gouvernance et organisation des agents IA

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-001 | Lire les directives du projet avant toute intervention. | Appliqué | AGENTS.md § Commencer |
| JUPS-002 | Respecter l'existant et ne jamais supprimer une fonctionnalité sans autorisation. | Appliqué | AGENTS.md § Interdit |
| JUPS-003 | Identifier les dépendances avant toute modification. | Partiel | pas de cartographie formelle des dépendances |
| JUPS-004 | Centraliser et historiser les demandes de l'utilisateur. | Appliqué | docs/pro/ (directives datées), OBS_REGISTRE.md |
| JUPS-005 | Ne jamais déclarer une fonctionnalité terminée sans preuve. | Appliqué | AGENTS.md § Toujours ; F/TF/RF |
| JUPS-006 | Permettre la reprise du travail par n'importe quel agent IA. | Appliqué | BILAN_BASCULE_HORS_LIMITE.md, AGENTS.md, CLAUDE.md |
| JUPS-007 | Appliquer les exigences transversales à tous les modules concernés. | Partiel | règle écrite (AGENTS.md) ; contrôle non automatisé |
| JUPS-008 | Signaler les contradictions, blocages et décisions nécessitant un arbitrage. | Appliqué | BILAN : décisions attendues |

## B — Qualité graphique et expérience utilisateur

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-009 | Garantir la netteté de tous les rendus visuels. | Partiel | GO_VISUAL_SHARPNESS_TOTAL ouvert, audit commencé |
| JUPS-010 | Maintenir une identité graphique cohérente. | Partiel | thèmes clair/sombre ; pas de charte formalisée |
| JUPS-011 | Garantir la compatibilité PC, mobile et tablette. | Partiel | e2e_mobile ; tablette non testée |
| JUPS-012 | Vérifier les débordements, superpositions et éléments coupés. | Partiel | e2e_mobile (défilement horizontal) |
| JUPS-013 | Harmoniser toutes les interfaces et composants communs. | Partiel | composants partagés partiels |
| JUPS-014 | Garantir la lisibilité des textes et instruments. | Partiel | non mesuré |
| JUPS-015 | Prévoir des transitions cohérentes entre les étapes. | Partiel | transition.ts |
| JUPS-016 | Garantir l'accessibilité des interfaces. | Non appliqué | pas d'audit d'accessibilité |
| JUPS-017 | Respecter les standards de réalisme pour les projets comportant de la 3D. | Partiel | registres réalisme / biomécanique ouverts |
| JUPS-018 | Ne pas dégrader les rendus sans justification technique. | Appliqué | AGENTS.md § Contrôle visuel |

## C — Contrôle visuel automatisé

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-019 | Réaliser automatiquement trois captures minimum par thème applicable. | Appliqué | tools/visual_qa/run.py + themes.json (23/12/2026) |
| JUPS-020 | Inventorier toutes les pages et sous-pages. | Partiel | themes.json : inventaire initial (41 thèmes), à compléter |
| JUPS-021 | Générer une galerie visuelle consultable. | Appliqué | visual_qa : galerie index.html |
| JUPS-022 | Comparer les rendus avant et après modification. | Appliqué | visual_qa --ref : AVANT/APRÈS + écart |
| JUPS-023 | Tester plusieurs résolutions d'écran. | Partiel | PC 1440×900 + mobile 390×844 ; tablette à ajouter |
| JUPS-024 | Détecter les régressions visuelles. | Partiel | écart de pixels sans seuil bloquant |
| JUPS-025 | Vérifier les états normal, interactif, chargement, erreur et vide selon leur pertinence. | Non appliqué | états chargement/erreur/vide non couverts |
| JUPS-026 | Fournir automatiquement les liens vers les rendus à la fin de chaque cycle concerné. | Partiel | règle écrite ; remise manuelle de la galerie |

## D — Cohérence fonctionnelle et intégrité des données

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-027 | Synchroniser les données entre les différents modules. | Partiel | météo synchronisée (MÉTÉO-SYNC) ; autres modules partiels |
| JUPS-028 | Éliminer les incohérences entre l'interface et l'état réel du système. | Partiel | tests e2e ciblés |
| JUPS-029 | Privilégier une source de vérité unique pour chaque donnée. | Partiel | data/*.json extraits du moteur, mais missions des extensions absentes du JSON |
| JUPS-030 | Tester les parcours utilisateurs de bout en bout. | Appliqué | suites tests/e2e_*.py |
| JUPS-031 | Généraliser les corrections lorsqu'un défaut touche plusieurs modules. | Appliqué | AGENTS.md : fonction générique vérifiée sur tous les aéronefs |
| JUPS-032 | Vérifier le retour arrière, la navigation et la reprise d'activité. | Partiel | bouton Retour partout ; reprise non testée systématiquement |
| JUPS-033 | Tester les cas limites et les situations exceptionnelles. | Partiel | partiel |

## E — Architecture logicielle

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-034 | Séparer les responsabilités frontend, backend et données. | Appliqué | frontend / backend Symfony / data |
| JUPS-035 | Favoriser la réutilisation des composants. | Partiel | legacy-ext : extensions par domaine |
| JUPS-036 | Éviter la duplication inutile du code. | Non appliqué | moteur historique : duplication importante |
| JUPS-037 | Documenter les API et contrats de données. | Partiel | docs/ARCHITECTURE.md |
| JUPS-038 | Garantir la maintenabilité et l'évolutivité. | Partiel |  |
| JUPS-039 | Centraliser les configurations communes. | Non appliqué | pas de configuration commune (j3ds.config.yml créé, non lu par les outils) |
| JUPS-040 | Permettre la migration et l'évolution des technologies. | Partiel | docs/MIGRATION.md |
| JUPS-041 | Prévoir l'internationalisation lorsque le projet le nécessite. | Appliqué | 7 langues (frontend/src/tr) |

## F — Tests et assurance qualité

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-042 | Exécuter les tests après chaque modification fonctionnelle. | Appliqué | pratique de session ; CI |
| JUPS-043 | Créer des tests unitaires pertinents. | Partiel | PHPUnit, cours_pro.mjs |
| JUPS-044 | Créer des tests d'intégration. | Partiel | PHPUnit contrôleurs |
| JUPS-045 | Créer des tests de bout en bout (E2E). | Appliqué | tests/e2e_*.py |
| JUPS-046 | Vérifier la compilation de production. | Appliqué | CI : build |
| JUPS-047 | Détecter les erreurs TypeScript et de linting selon la stack. | Partiel | tsc : 3 erreurs anciennes tolérées |
| JUPS-048 | Éviter toute régression sur les fonctionnalités existantes. | Partiel | suites e2e non toutes en CI (rendu 3D lent) |
| JUPS-049 | Distinguer les tests réussis, échoués, ignorés et non exécutés. | Appliqué | BILAN : réussi / échoué / interrompu |
| JUPS-050 | Ne jamais dissimuler un échec en désactivant un test. | Appliqué | AGENTS.md § Toujours |

## G — Sécurité et confidentialité

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-051 | Ne jamais publier de secrets ou identifiants. | Appliqué | contrôle avant commit |
| JUPS-052 | Appliquer le principe du moindre privilège. | Partiel | rôles admin / élève |
| JUPS-053 | Sécuriser l'authentification et les autorisations. | Appliqué | Symfony security, rate limiters |
| JUPS-054 | Protéger les interfaces administratives. | Appliqué | access_control ^/api/admin |
| JUPS-055 | Valider les données et fichiers entrants. | Partiel | validation des formulaires |
| JUPS-056 | Contrôler les dépendances et vulnérabilités. | Non appliqué | pas d'audit de dépendances automatisé |
| JUPS-057 | Prévoir les sauvegardes et procédures de restauration. | Non appliqué | pas de procédure de sauvegarde écrite |
| JUPS-058 | Respecter la confidentialité et la réglementation applicable. | Appliqué | données médicales jamais publiées ; labo local |
| JUPS-059 | Journaliser les événements sensibles sans exposer de secrets. | Non appliqué | pas de journalisation des événements sensibles |

## H — GitHub et synchronisation continue (J3DS AI SYNC)

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-060 | Vérifier le dépôt, la branche et l'état Git avant intervention. | Appliqué | AGENTS.md § Commencer |
| JUPS-061 | Travailler exclusivement sur les branches autorisées. | Appliqué | pro/fondations-pedagogie |
| JUPS-062 | Effectuer des commits fonctionnels incrémentaux. | Appliqué |  |
| JUPS-063 | Tester et contrôler les différences avant chaque commit. | Appliqué |  |
| JUPS-064 | Synchroniser par push lorsque l'autorisation existe. | Appliqué | autorisation AGENTS.md |
| JUPS-065 | Ne jamais fusionner dans `main` sans accord explicite. | Appliqué |  |
| JUPS-066 | Ne jamais réécrire l'historique sans autorisation. | Appliqué |  |
| JUPS-067 | Rédiger des messages de commit explicites. | Appliqué |  |
| JUPS-068 | Respecter tes exigences d'attribution et les obligations légales. | Appliqué |  |
| JUPS-069 | Mettre en place les contrôles CI/CD adaptés au projet. | Appliqué | .github/workflows/ci.yml |

## I — Préparation à la production

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-070 | Développer en considérant la future exploitation réelle. | Partiel |  |
| JUPS-071 | Distinguer développement, test, préproduction et production. | Partiel | build --prod ; pas de préproduction |
| JUPS-072 | Ne pas mettre en production sans autorisation. | Appliqué |  |
| JUPS-073 | Vérifier les performances et la consommation de ressources. | Partiel | non mesuré systématiquement |
| JUPS-074 | Éliminer les données fictives non signalées du produit final. | Partiel | compagnies et livrées fictives signalées ; à auditer |
| JUPS-075 | Prévoir une supervision des erreurs. | Non appliqué |  |
| JUPS-076 | Prévoir une procédure de retour à la version précédente. | Non appliqué | pas de procédure de retour arrière écrite |
| JUPS-077 | Fournir une documentation de déploiement. | Partiel | docs/REVUE_DEPLOIEMENT_2026-12-15.md |

## J — Documentation et suivi permanent

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-078 | Actualiser la documentation technique. | Partiel |  |
| JUPS-079 | Maintenir l'historique des évolutions. | Appliqué | git + BILAN |
| JUPS-080 | Tenir un registre des fonctionnalités et de leurs états. | Partiel | registres par directive, pas de registre unique |
| JUPS-081 | Documenter les décisions architecturales. | Partiel | ARCHITECTURE.md |
| JUPS-082 | Maintenir une feuille de route. | Partiel | BILAN : travaux restants |
| JUPS-083 | Produire les documents de passation entre agents. | Appliqué | BILAN_BASCULE_HORS_LIMITE.md |
| JUPS-084 | Documenter les anomalies connues. | Partiel | OBS_REGISTRE.md |
| JUPS-085 | Terminer chaque cycle par F → TF → RF → BIL → JP → JPGLOB. | Appliqué |  |

## K — Intégrité scientifique et pédagogique

| Réf. | Exigence | État COCKPIT SCHOOL | Preuve / remarque |
|---|---|---|---|
| JUPS-086 | Distinguer données réelles, simulées et fictives. | Appliqué | statuts [OFFICIEL]…[SIMULÉ] |
| JUPS-087 | Fonder les contenus scientifiques sur des sources vérifiables. | Appliqué | sources citées dans les cours |
| JUPS-088 | Distinguer les faits des hypothèses. | Appliqué | diagnostics / hypothèses distingués (labo) |
| JUPS-089 | Indiquer les limites des simulations. | Appliqué | mentions [SIMPLIFICATION] |
| JUPS-090 | Expliquer les mécanismes plutôt que proposer uniquement de la mémorisation. | Appliqué |  |
| JUPS-091 | Vérifier les formules, unités et calculs. | Partiel | vérifications ciblées |
| JUPS-092 | Associer les exercices à des objectifs pédagogiques. | Partiel |  |
| JUPS-093 | Ne pas présenter un simulateur éducatif comme un outil professionnel certifié sans preuve. | Appliqué | « outil pédagogique, sans certification » |
