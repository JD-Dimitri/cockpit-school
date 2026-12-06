# Chantier « détails 3D et outils du cockpit » — branche `cockpit-3d`

Séparé le 06/12/2026 du chantier « salle de préparation et météo » (autre session), à la demande de l'auteur (« Chacun son chantier »).
Branche partie de `reprise-0412` (2cb8a2d). Non fusionnée dans `main`.

| Demande (auteur) | État | Fichiers | Test |
|---|---|---|---|
| Détails des visages et corps des passagers et de l'équipage | Fait : menton, oreilles, nez, bouche, sourcils, yeux, lunettes, col, cravate, épaulettes, bassin, coudes, genoux, pouces | `legacy-ext/cabine.ts`, `hublots.ts` | captures |
| Détails 3D intérieur | Fait : housses d'appui-tête, écrans, poches, balisage du sol | `legacy-ext/cabine.ts` | captures |
| Détails 3D extérieur | Fait : antennes, sondes Pitot, carénages de rails de volets, déperditeurs | `legacy-ext/exterieur.ts` | captures |
| B777 : vrai panneau Boeing | Fait (MCP) | `legacy-ext/mcp777.ts` | e2e_mcp777 16/16 |
| C172 et Learjet 60 : vrais pilotes automatiques | Fait (KAP 140, Collins Pro Line 4), REV/BC, 1/2 BANK et YD réellement actifs | `legacy-ext/autopilotes.ts` + `prepare()` | e2e_autopilotes 20/20 |
| « A350 = cockpit A350 » | Fait : 3 PRIM / 3 SEC, 2 circuits hydrauliques, 4 génératrices, BAT EMER / APU BAT, EXT A/B, MFD + KCCU, pages HYD sans bleu | `legacy-ext/a350poste.ts` + `prepare()` | e2e_a350poste 9/9 |
| « Ajouter tous les outils » (petits appareils) | Fait : Learjet 60, H125, S-76, R44, Cessna 172 (commandes, effets, procédures) | `legacy-ext/systemes.ts` + `prepare()` | e2e_systemes 18/18 |

Non-régression (06/12) : accueil 48/48, parcours 36/36, calculatrice 26/26, vue du sol 10/10, durée 14/14, points GPS 15/15,
incidents 33/33 et météo 176/176 (ces deux derniers avec la salle de préparation fermée : elle intercepte les clics des tests,
à adapter dans le chantier « salle de préparation »).
