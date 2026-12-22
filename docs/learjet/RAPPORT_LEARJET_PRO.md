# Rapport — LEARJET ÉTUDE PRO v1.0 (22/12/2026)

## Fonctionnalités ajoutées
- Construction sans copie : `tools/learjet_etude.mjs` assemble l'étude d'origine (inchangée), le thème commun (`theme.ts`), la transition commune (`transition.ts`), la couche `frontend/etudes/pro/` et la fiche d'accidentologie. Appelé par `frontend/build.mjs` ; sortie `dist/etudes/LEARJET_ETUDE_PRO.html` ; intégré à la version autonome.
- Bandeau COCKPIT SCHOOL PRO, « ← Retour » (rubrique réellement visitée avant), « ☰ Rubriques » (19 rubriques numérotées), « 👁 Vues », choix de langue (7 langues de l'interface).
- Fiches : accueil, aéronef, caractéristiques, contexte documenté, données disponibles, chronologie, cartographie, météo, cockpit, instruments, simulation pédagogique, analyse scientifique, facteurs humains, systèmes de sécurité, rapports officiels, conclusions, recommandations, sources, historique.
- Faits vérifiés sur les publications du NTSB (dossier ERA27MA026, rapport préliminaire du 16/12/2026) ; aucune conclusion inventée ; aucun nom de victime.
- Vues avant, arrière, gauche, droite, dessous dans le référentiel de l'avion.
- Le simulateur ouvre désormais `etudes/LEARJET_ETUDE_PRO.html` (carte « N722BD · Learjet 60 » et lien du bas d'écran).

## Tests exécutés (navigateur Chromium sans écran, rendu 3D logiciel)
| Test | Résultat |
|---|---|
| 26 commandes de l'étude d'origine (lecture, caméras, f(x), STRSS, débris, profil, chronologie, raccourcis, météo, sol, photos, bulles, temps réel / accéléré) — original | 26/26 sans erreur JavaScript |
| Mêmes 26 commandes — version PRO | 26/26 sans erreur JavaScript |
| Navigation de 9 rubriques puis retour | historique de 9 rubriques ; retour sur la rubrique précédente |
| Vues gauche, avant, dessous | appliquées, aucune erreur (`__LJ_ETUDE__.err` vide) |
| Langue anglaise | bandeau et rubriques traduits ; contenu signalé en français |
| Affichage mobile (412 × 915) | bandeau et fiche lisibles |
| Construction (`node build.mjs`) | réussie, 2,85 Mo |
Non testé : audio, performances mesurées, 5 langues sur 7 (traductions écrites, non affichées en test), version autonome hors ligne de l'étude PRO.

## Captures
`docs/learjet/captures/v6_avant/` (version d'origine) et `docs/learjet/captures/v1.0_pro_apres/`. Pas de capture de la cabine ni du simulateur IFR/VFR : ils n'existent pas dans l'étude (blocage signalé, voir registre).
