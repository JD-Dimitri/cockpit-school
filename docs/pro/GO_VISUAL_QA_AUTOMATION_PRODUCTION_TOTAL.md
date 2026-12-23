# GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL

Directive de l'auteur du 23/12/2026 à 09:44 (Europe/Paris). Texte reçu reproduit tel quel ; il s'arrête au § 02 au milieu d'une phrase (« … indépendamment de l'agent IA, du compte utilisé ou de l »), la suite n'a pas été transmise.

---

## 01 — OBJECTIF

Implémenter un système permanent, autonome, exhaustif et automatisé de production de captures d'écran, de contrôle visuel et de détection des régressions graphiques pour COCKPIT SCHOOL SIMULATOR.

Le projet étant destiné à la production, considérer cette fonctionnalité comme une exigence industrielle permanente.

Je ne dois plus avoir à demander manuellement de voir les rendus des fonctionnalités développées.

## 02 — INSCRIPTION PERMANENTE

Intégrer cette directive dans AGENTS.md, CLAUDE.md, les documents de suivi et les procédures de passation.

Elle doit être applicable à toutes les futures interventions, indépendamment de l'agent IA, du compte utilisé ou de l

---

## Mise en œuvre (COCKPIT SCHOOL)

- Inscription permanente : `AGENTS.md` (§ Contrôle visuel automatisé), `CLAUDE.md`, `BILAN_BASCULE_HORS_LIMITE.md`.
- Outil : `tools/visual_qa/` — inventaire des thèmes (`themes.json`), captures (3 minimum par thème), galerie HTML, comparaison AVANT/APRÈS.
- Fichiers produits hors dépôt (`out/visual_qa/<date>/`) : les captures ne sont pas versionnées (poids).
