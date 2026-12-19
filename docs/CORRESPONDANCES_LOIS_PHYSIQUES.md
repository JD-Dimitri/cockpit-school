# Correspondances avec les lois physiques

Registre permanent (consigne de l'auteur du 19/12/2026). Une règle = ce qui doit être vrai, où c'est codé, comment on le vérifie.

Ce fichier était cité par les consignes mais n'existait pas dans le dépôt. Seules les familles dont l'auteur a donné le numéro et le sens sont
écrites ici ; **PHY-002 à PHY-008 restent à fournir**, elles ne sont pas inventées.

## PHY-001 — Aucune précipitation dans un volume fermé
- Cause corrigée : les gouttes naissaient dans un cube de 70 m autour de l'œil, sans test ; la vitre mouillée était peinte à 0,92 m de l'œil, devant les montants.
- Code : `meteo-vis.ts` (`dansCoque`, `toit`), `meteo3d.ts` (vitre à 4,6 m, masquée par la profondeur ; bras d'essuie-glace seulement si l'appareil en a la commande).
- Distinction : pluie extérieure (particules), gouttes sur vitre (`meteo3d`), gouttes sur hublots (`vitrages`), givre (`vitrages`, `systemes`).
- Test : `tests/e2e_precipitations.py`. Mesure sur A320 : 895 points opaques traversés avant (pluie), 1 011 (neige), 977 (grêle) ; 0 après.

## PHY-009 — Acoustique, intelligibilité et communications
- Code : `son.ts`, greffé sur le mélangeur SND existant (Web Audio). Voix : `speechSynthesis`, que le navigateur ne laisse ni filtrer ni mesurer ; c'est l'ambiance qui s'efface.
- Règles : ambiance ramenée vers −32 dBFS pendant une voix (−38 avec casque) ; alarmes jamais atténuées ; compression 3:1 sans voix ; vue du sol en 1/d, aigus absorbés, retard à 340 m/s.
- Test : `tests/e2e_son.py`, mesure à la sortie réelle du mélangeur. **Aucune écoute humaine n'a été faite** : niveaux [ESTIMÉ].

## PHY-010 — Cartographie météorologique volumétrique
- Code : `champ.ts`, réflectivité unique `dbz(lat, lon, ft)`. Lecteurs : carte, carte satellite, coupe, rideau 3D, radar de bord, pluie et turbulence en vol.
- Règles : échelle en sept niveaux, Z = 200 R^1,6 ; la turbulence en air clair n'a pas d'écho ; radar de bord limité (faisceau 3,5°, inclinaison, gain, atténuation, retours de sol) et réservé aux avions de ligne.
- Test : `tests/e2e_radar.py`.

## Monde géographique (numéro à attribuer par l'auteur)
- Code : `relief.ts` (altitudes), `vuesol.ts` (observateur). Une seule scène, repère terrestre, origine flottante sur l'appareil.
- Tests : `tests/e2e_monde.py`, `tests/e2e_vuesol2.py`.

## Présence humaine (numéro à attribuer par l'auteur)
- Aucun corps ne traverse un siège ; visage à plus de 0,95 m d'une cloison ; aucune silhouette géométrique. Code : `cabine.ts`, `geometrie3d.ts`, `salle3d.ts`.
