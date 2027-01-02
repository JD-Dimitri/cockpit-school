# PRA_MASTER — GO_PRA_TOTAL (préparation à la production)

Directive : `docs/pro/GO_PRA_TOTAL.md` (23/12/2026 10:14). Directive rattachée : `docs/pro/GO_COCKPIT_3D_REALISM_TOTAL.md` (10:15).
**Décision actuelle : NO GO** — anomalies P1 ouvertes, traductions incomplètes, contrôles insuffisants (§ 39). Ce n'est pas une autorisation ni un refus de déploiement : la mise en ligne, la fusion dans `main` et toute migration en production restent soumises à l'accord explicite de l'auteur.

## Documents

| Document | Contenu | État |
|---|---|---|
| `PRA_INITIAL_AUDIT.md` + `inventaire.json` | inventaire réel (outil `tools/pra/inventory.py`) | fait |
| `PRA_ISSUES_REGISTER.md` | registre central des anomalies (P0-P4) | ouvert, 20 entrées |
| `PRA_SECURITY.md` | audit de sécurité, premier passage | partiel |
| `PRA_COCKPIT_3D.md` | causes du rendu des cockpits, matrice de validation | audit fait, refonte à faire |
| `../pro/MATRICE_QUALITE_VISUELLE.md` | VQA : causes de flou, matrice des thèmes | partiel |
| `../../standards/ups/` | DIRECTIVE J3DS — UPS (UPS-001 à UPS-093), Definition of Done | pilote |
| `PRA_CODE_REVIEW.md`, `PRA_I18N.md`, `PRA_SEO.md`, `PRA_PERFORMANCE.md`, `PRA_FUNCTIONAL_TESTS.md`, `PRA_SCIENTIFIC_VALIDATION.md`, `PRA_RELEASE_CHECKLIST.md`, `PRA_UPS_EXTRACTION.md` | | **non commencés** — ne seront écrits qu'à partir de résultats réels |
| `PRA_HANDOVER.md` | passation | renvoie à `BILAN_BASCULE_HORS_LIMITE.md` (document de passation existant, pas de doublon) |

## Phases (§ 40)

| Phase | État |
|---|---|
| 01 Reprise de contexte et inventaire | fait |
| 02 Audit initial en lecture | fait (premier passage) |
| 03 Registre et priorisation | fait (20 anomalies) |
| 04 Sécurisation critique | en cours (dépendance corrigée, CSP en observation, CI sécurité) |
| 05 à 16 | non commencées, sauf amorces : VQA (outil de captures, netteté), cockpits (2 causes corrigées) |

## Ordre de correction proposé

1. Sécurité : CSP bloquante, double authentification administrateur, ASVS niveau 1, licences des modèles 3D (PRA-008).
2. Cockpits 3D (PRA-011) : composants communs (boîtiers d'instruments, encadrements, boutons, molettes, casquettes) puis un poste par appareil, en commençant par les plus utilisés (A320, C172).
3. Langues : zh, ko, hi puis traduction par lots, CI bloquante sur les clés manquantes.
4. SEO : étude du pré-rendu des pages publiques (PRA-018).
5. Sauvegarde, restauration et retour arrière (PRA-020) ; préproduction.
