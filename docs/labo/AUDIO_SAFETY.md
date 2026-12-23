# AUDIO_SAFETY — sécurité auditive du laboratoire (GO_AUDIO_VISUAL_TESTS_PRO § 8)

Code : `frontend/src/labo/audio.ts` (AudioEngine, AudioSafetyController, StereoChannelController). Tests : `tests/e2e_labo.py`.

| Exigence § 8 | Mise en œuvre | Test |
|---|---|---|
| Jamais de son avant accord | `confirme` exige deux cases : casque en place, volume de l'appareil bas. Sinon `ton()` renvoie −1 | « aucun son avant la confirmation » |
| Départ faible | curseur à 15 % du plafond (`VOLUME_DEPART`) | « volume de départ faible » |
| Volume manuel seulement | le volume ne change que par le curseur ; aucun exercice ne l'augmente | revue du code |
| Gain plafonné | `GAIN_MAX` = 0,25 (≈ −12 dBFS) | crête rendue hors ligne |
| Limiteur, pas de pic | WaveShaper : chaque échantillon borné à ±0,25. Le DynamicsCompressor a été écarté : son gain de compensation automatique a fait monter la crête à 0,52 (mesuré le 23/12/2026) | crête 0,238 au volume maximal |
| Transitions progressives | montée et descente de 30 ms ; changement de volume en 100 ms | 2 premières ms à 0 % de l'amplitude établie |
| Durée limitée | `DUREE_MAX` = 2 s par stimulus | revue du code |
| Pauses | 0,7 à 1,3 s entre les essais | revue du code |
| Arrêt immédiat | bouton « ■ Arrêt immédiat des sons » toujours visible ; `stopAll()` | « arrêt immédiat des sons » |
| Arrêt automatique | contexte audio interrompu ou erreur : `stopAll()` | à tester sur appareil réel |
| Douleur, acouphènes, vertiges | consigne affichée : arrêter tout de suite | — |
| Niveau réel inconnu | affiché : le niveau numérique ne donne ni dB SPL ni dB HL | — |
