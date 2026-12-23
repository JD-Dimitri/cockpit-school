# Registre — GO_AUDIO_VISUAL_TESTS_PRO (AUDIO VISUAL TESTS LAB)

Directive complète : sections 01-25 reçues le 22/12/2026 à 23:07, sections 26-33 le 23/12/2026 à 04:52 (`docs/pro/GO_AUDIO_VISUAL_TESTS_PRO.md`). Documents du laboratoire : `docs/labo/`. Résultats des élèves : sur leur appareil, pour eux seuls (validé par l'auteur le 23/12 à 04:59).

Règles retenues : module pédagogique, pas un dispositif médical ; aucune aptitude, aucun score global d'aptitude, aucune norme inventée ; sécurité auditive impérative (§ 8) ; microphone seulement après autorisation, rien envoyé à un service externe sans consentement (§ 13) ; données médicales personnelles jamais dans le dépôt ni la version autonome (règle du 22/12 20:02). Le projet ne note pas les élèves (décision du 22/12 21:45) : les résultats restent personnels.

Cocher [x] seulement ce qui est implémenté ET testé.

| Id | Espace / exigence | État |
|---|---|---|
| AVL-00 | Structure du module, design COCKPIT SCHOOL, avertissements (§ 1-2) | [x] lot 1 (page, 14 espaces, avertissements) |
| AVL-01 | CALIBRATION LAB : matériel, distance, objet de dimensions connues, conditions enregistrées (§ 3) | [x] lot 1 (carte ID-1, distance, audio, conditions ; fréquence d'écran non mesurée) |
| AVL-02 | VISUAL LAB : VIS-01 à VIS-20, œil gauche / droit / deux yeux (§ 4) | [ ] VIS-05 fait ; 19 restants |
| AVL-03 | TARGET LAB 3D : cibles géométriques non humaines, environnements, mesures (§ 5) | [ ] |
| AVL-04 | SPATIAL PERCEPTION LAB : profondeur, distances, rotation mentale, six vues, aéronefs (§ 6) | [ ] |
| AVL-05 | AUDIO LAB : AUD-01 à AUD-20, fréquences de référence (§ 7) | [ ] AUD-01, 02, 03, 04, 05, 20 faits ; 14 restants |
| AVL-06 | Sécurité auditive : volume faible au départ, limiteur, arrêt immédiat (§ 8) | [x] lot 1 (testé : plafond, limiteur, rampes, arrêt ; arrêt automatique à vérifier sur appareil) |
| AVL-07 | AUDIO SPATIAL LAB : sources virtuelles, binaural / HRTF, limites documentées (§ 9) | [ ] |
| AVL-08 | RADIO COMMUNICATION LAB : phraséologie vérifiée, FR et anglais, voix (§ 10) | [ ] |
| AVL-09 | Conditions radio : niveaux 1 à 10, bruits à niveau confortable (§ 11) | [ ] |
| AVL-10 | RAD-01 à RAD-20 (§ 12) | [ ] |
| AVL-11 | Microphone, PTT virtuel, transcription corrigeable, consentement (§ 13) | [ ] |
| AVL-12 | Synchronisation radio ↔ instruments (source unique AircraftState) (§ 14) | [ ] |
| AVL-13 | REACTION LAB, latences documentées (§ 15) | [ ] REA-01 visuel et AUD-20 faits ; stimuli combinés, choix, couleur, alarme, radio restants |
| AVL-14 | COGNITIVE LAB (Stroop, N-back… inspirés, non cliniques) (§ 16) | [ ] lot 2 : COG-01 Stroop, COG-02 2-back, COG-03 go/no-go, COG-04 barrage, COG-05 empan de chiffres, session complète et résultats de fin ; flexibilité, raisonnement spatial, calcul mental, suivi de plusieurs objets, rotation mentale restants |
| AVL-15 | PSYCHOMOTOR LAB : souris, manche, manette, axes (§ 17) | [ ] |
| AVL-16 | COCKPIT PERCEPTION LAB dans les vrais cockpits du simulateur (§ 18) | [ ] |
| AVL-17 | MULTITASK LAB (§ 19) | [ ] |
| AVL-18 | Modes entraînement / évaluation (§ 20) | [ ] |
| AVL-19 | Protocoles de session, reprise, randomisation (§ 21) | [ ] |
| AVL-20 | RESULTS LAB : tableau de bord personnel, sans norme ni aptitude (§ 22) | [ ] liste des sessions ; graphiques et comparaisons à faire |
| AVL-21 | Frise chronologique personnelle des sessions (§ 23) | [ ] |
| AVL-22 | Connexion facultative au MEDICAL PERSONAL, données privées (§ 24) | [ ] |
| AVL-23 | Blocs d'analyse 01 à 20 (§ 25) | [ ] |
| AVL-24 | SCIENTIFIC DOCUMENTATION : une fiche par exercice (§ 26, texte incomplet) | [ ] |

| AVL-25 | Documentation scientifique : anatomie, physiologie, psychophysique, acoustique… avec liens PHYSICS, MEDICAL, HISTORY, SCHOOL (§ 26) | [ ] |
| AVL-26 | Architecture : composants du § 27 | [ ] lot 1 : 6 sur 18 (voir docs/labo/AUDIO_VISUAL_TESTS_ARCHITECTURE.md) |
| AVL-27 | Modèle de données (§ 28) | [ ] première version (docs/labo/TEST_RESULTS_SCHEMA.md) |
| AVL-28 | Sécurité et confidentialité, microphone, pas d'enregistrement vocal conservé (§ 29) | [ ] rien n'est envoyé ; microphone pas encore utilisé |
| AVL-29 | Tests techniques obligatoires (§ 30) | [ ] tests/e2e_labo.py 38/38 (lots 1 et 2) |
| AVL-30 | Livrables (§ 31) : 14 documents | [ ] 4 sur 14 (AUDIO_SAFETY, ARCHITECTURE, CALIBRATION_PROTOCOL, TEST_RESULTS_SCHEMA) |
