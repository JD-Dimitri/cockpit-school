# PRA_ISSUES_REGISTER — registre central des anomalies (GO_PRA_TOTAL § 33)

Criticité : P0 critique bloquante · P1 majeure · P2 importante non bloquante · P3 mineure · P4 amélioration.
États : ouvert · en cours · corrigé (non validé) · validé (preuve) · accepté (risque documenté).
Mise à jour : 23/12/2026. Les anomalies des registres antérieurs (`docs/pro/OBS_REGISTRE.md`, `docs/pro/MATRICE_QUALITE_VISUELLE.md`) restent la référence de détail ; elles sont reprises ici quand elles comptent pour la mise en production.

| Id | Domaine | Module / page | Description | Cause | Crit. | Correction | État | Test / preuve | Commit |
|---|---|---|---|---|---|---|---|---|---|
| PRA-001 | SEC | frontend, dépendance `dompurify` 3.4.14 | 7 avis de sécurité (XSS dans des modes IN_PLACE / SAFE_FOR_TEMPLATES) | version épinglée ancienne | P1 | passage à 3.5.2 (même branche majeure) ; le projet n'utilise que `sanitize()` par défaut, exposition réelle faible | corrigé | `npm audit` : 0 vulnérabilité ; build et types OK ; étape `npm audit --audit-level=high` ajoutée à la CI | ce lot |
| PRA-002 | SEC | site (en-têtes HTTP) | Aucune politique de sécurité du contenu (CSP) | jamais mise en place | P1 | CSP en mode observation (`Report-Only`) dans `public.htaccess` ; à rendre bloquante après relevé des violations (scripts en ligne du moteur) | en cours | à vérifier sur l'hébergement | ce lot |
| PRA-003 | SEC | authentification | Pas de double authentification (exigée par GO_PRA_TOTAL § 06) | non implémentée | P2 | à concevoir (TOTP ou code par e-mail) ; au minimum pour l'administrateur | ouvert | — | — |
| PRA-004 | SEC | CI | Pas d'analyse statique ni de recherche de secrets automatisée | non configurée | P2 | CodeQL, Gitleaks, Dependabot, `composer audit`, `npm audit` ajoutés | corrigé (non validé) | premier passage CI attendu | ce lot |
| PRA-005 | SEC | historique Git | Recherche de secrets dans tout l'historique (11 motifs : clés cloud, jetons GitHub, clés privées, APP_SECRET réel, URL de base avec mot de passe…) | — | — | aucun motif trouvé | validé | balayage `git log --all -p` du 23/12 | — |
| PRA-006 | I18N | tout le projet | 7 langues sur les 10 exigées (manquent zh, ko, hi) | décision du 23/12 | P1 | ajouter les langues, puis traduire | ouvert | `tools/i18n/audit.py` | — |
| PRA-007 | I18N | tout le projet | ≈ 10 % des textes récoltés traduits (≈ 73 % des affichages, car les textes courts et fréquents le sont) | volume (10 509 textes) | P1 | traduction par lots, CI bloquante sur les clés manquantes | ouvert | `tools/i18n/audit.py` | — |
| PRA-008 | ASSET | modèles 3D | `docs/pro/LICENCES_MODELES_3D.md` absent alors qu'AGENTS.md l'exige ; 10 fichiers 3D versionnés | non créé | P1 | inventorier la provenance de chaque modèle ; ne rien supposer | ouvert | — | — |
| PRA-009 | VQA / 3D | poste 3D, C172, H125, R44, S-76 | Planche d'instruments masquée en vue poste | la face basse du poste générique était posée devant la planche (z −0,78 contre −0,95) | P1 | face placée derrière la planche quand le poste 3D en définit une | corrigé (non validé) | raycast : la planche est le premier objet touché ; captures après correction | ce lot |
| PRA-010 | VQA / 3D | poste 3D, appareils à cadrans | Cadrans noirs moteur et batterie coupés | l'extinction « sans alimentation » s'appliquait aussi aux instruments pneumatiques et mécaniques | P2 | extinction limitée aux postes à écrans (Airbus, Boeing, Collins) | corrigé (non validé) | sonde : luminance de l'écran C172 0 → 44 | ce lot |
| PRA-011 | VQA / 3D | cockpits, 10 appareils | Cockpits trop plats et simplifiés, A330 = disposition A320, Learjet avec casquette d'avion de ligne (GO_COCKPIT_3D_REALISM_TOTAL) | géométrie en boîtes, écrans = recopie de la planche 2D | P1 | refonte par composants communs puis par appareil | ouvert | matrice `docs/pra/PRA_COCKPIT_3D.md` | — |
| PRA-021 | VQA / 3D | cockpits | GO_COCKPIT_3D_GEOMETRY_CORRECTION : discontinuités, ouvertures, montants, casquette, épaisseurs, encadrements, FCU et MCDU physiques, consoles, commandes, matériaux | primitives en boîtes ; pas de modèle détaillé | P1 | décision sur la voie GLB (Blender, original) ; capture annotée et photos de référence attendues | ouvert (bloqué : références non reçues) | — | — |
| PRA-012 | VQA | démonstration de sécurité | Capture sans équipage visible | cadrage de la capture (caméra au rang 1 vers l'avant) | P3 | revoir le cadrage dans `themes.json` | ouvert | — | — |
| PRA-013 | QA | e2e_gps | « réponse du contrôle » instable (12/15 à 14/15) ; message de position émis sur la fréquence Sol en croisière | à analyser | P2 | — | ouvert | `tests/e2e_gps.py` | — |
| PRA-014 | QA | e2e_tour | Check-list A320 « avant mise en route » en question / réponse : 109/110 | à analyser | P3 | — | ouvert | `tests/e2e_tour.py` | — |
| PRA-015 | QA | e2e_fiche_lancement | Lancement Rafale en mode auto : 3/4 | à analyser | P3 | — | ouvert | `tests/e2e_fiche_lancement.py` | — |
| PRA-016 | QA | e2e_interface | Suite interrompue (délai) le 23/12 | durée en rendu logiciel | P3 | relancer seule | ouvert | — | — |
| PRA-017 | DATA | `data/missions.json` | Les missions définies dans les extensions (Learjet, Rafale…) n'apparaissent pas dans le JSON servi au site | l'extraction ne charge que le moteur d'origine | P2 | extraire depuis le moteur complet | ouvert | `tools/extract_data.py` | — |
| PRA-018 | SEO | site public | Application monopage à adresses `#/…` : pages publiques non indexables en l'état | architecture | P1 (avant mise en ligne) | étude pré-rendu / adresses réelles (GO_PRA_TOTAL § 14) | ouvert | — | — |
| PRA-019 | VQA | netteté | Écrans du poste 3D en 440-512 px, panneaux 128×64 px | dimensions fixes | P2 | suivre le profil graphique | ouvert | `docs/pro/MATRICE_QUALITE_VISUELLE.md` | — |
| PRA-020 | DRP | exploitation | Aucune procédure écrite de sauvegarde, restauration et retour arrière | non rédigée | P1 (avant mise en ligne) | rédiger et tester sur environnement non productif | ouvert | — | — |

Bilan par criticité (ouvertes ou non validées) : P0 : 0 · P1 : 10 · P2 : 6 · P3 : 4 · P4 : 0. Validée : 1 (PRA-005).
