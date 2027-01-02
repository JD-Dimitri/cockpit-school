# AUDIO_VISUAL_TESTS_ARCHITECTURE (§ 27)

Page : `frontend/src/pages/Labo.tsx`, adresse `#/cours/labo[/espace]` (COURS › Laboratoire). Aucune dépendance à une API d'IA ; tout fonctionne sur l'appareil, y compris dans la version autonome.

| Composant (§ 27) | Lot 1 (23/12/2026) | Fichier |
|---|---|---|
| AudioEngine, AudioSafetyController, StereoChannelController | fait | `labo/audio.ts` |
| CalibrationEngine | fait (carte ID-1, distance, sortie audio, liaison, éclairage, correction) | `labo/session.ts`, `Labo.tsx` |
| TestSessionManager, ResultsEngine | fait (sessions sur l'appareil, `localStorage` « cs-labo ») | `labo/session.ts` |
| ReactionTimeEngine | fait (visuel REA-01, auditif AUD-20 ; médiane, moyenne, écart-type, anticipations, omissions) | `Labo.tsx` |
| VisualStimulusEngine | commencé (VIS-05 E directionnel) | `Labo.tsx` |
| SpatialAudioEngine, RadioCommunicationEngine, SpeechRecognitionAdapter, SpeechSynthesisAdapter, TargetSelectionEngine3D, SpatialPerceptionEngine, CognitiveExerciseEngine, PsychomotorEngine, ProgressTrackingEngine, MedicalDataConnector | à faire | — |

Résultats : visibles par l'élève seul, sur son appareil ; ni serveur ni administrateur ; aucun score global ni aptitude (validé par l'auteur le 23/12/2026 à 04:59).
