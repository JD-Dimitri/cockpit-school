# TEST_RESULTS_SCHEMA (§ 28, première version)

Stockage local `cs-labo` (500 sessions au plus) et `cs-labo-cal` (calibration). Type `Session` dans `frontend/src/labo/session.ts` :
`{ id, date, exercice, mode, oeil?, appareil { ecran, dpr, frequence, navigateur, latenceAudio }, calibration { largeurPx, pxParMm, distanceCm, casque, liaison, eclairage, correction }, essais [ { stimulus, reponse, juste?, ms? } ], resume { … }, fatigue?, commentaire?, interrompue? }`.
Aucune donnée médicale personnelle n'est stockée par le laboratoire.
