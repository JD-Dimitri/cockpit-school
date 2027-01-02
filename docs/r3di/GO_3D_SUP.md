# `->go_3d_sup` — Registre des implémentations 3D supplémentaires

Créé le 07/12/2026 à 09:33. Ce registre regroupe toutes les implémentations 3D supplémentaires demandées
(cibles visuelles : planche n° 2, 100 images, analysée dans `REFERENCES_2.md`).
Règles : l'A320 est la référence et tout s'applique à tous les avions ; on ne casse rien de l'existant ;
mode allégé sur téléphone ; un lot = code + test automatique + capture + commit signé JD Dimitri + push.
Statuts : À FAIRE · EN COURS · FAIT (implémenté) · TESTÉ · POUSSÉ.

## Règle d'avancement : un aéronef à la fois (demande de l'auteur, 07/12/2026 14:02)

« Une fois que 100 % de la 3D est fait pour un avion (ex. : A350 ou A320), on passe à l'aéronef suivant. »

- Aéronef en cours : **A320** (avion de référence du projet). Tous les lots S1 à S9 sont menés à 100 % sur l'A320,
  testés et capturés, avant de passer au suivant.
- Ordre proposé ensuite : A350 → B777 → Learjet 60 → C172 → S-76 → H125 → R44 (modifiable par l'auteur).
- Un élément déjà commun à tous les appareils (ex. : lune, pilote qui marche) reste actif partout, mais il n'est compté
  « fait » pour un aéronef qu'après vérification sur cet aéronef (test + capture).
- Suivi par aéronef : tableau ci-dessous, mis à jour à chaque lot.

| Aéronef | Statut 3D | Éléments faits / total |
|---------|-----------|------------------------|
| A320 | EN COURS | 4 / 47 |
| A350 | EN ATTENTE | 0 / 47 |
| B777 | EN ATTENTE (S5.0, S1.2, marche vérifiés au passage) | — |
| Learjet 60, C172, S-76, H125, R44 | EN ATTENTE | — |

## Lot S1 — Lumière et ambiance de nuit (socle de tout le reste)

| Id | Implémentation | Réf. | Statut |
|----|----------------|------|--------|
| S1.1 | Mode nuit réel : ciel noir-bleu, intensité de la scène réglée sur l'heure du vol, contraste fort | A, V | EXISTANT (moteur : vraie position du soleil, étoiles, lumières au sol) — contraste à renforcer |
| S1.2 | Cockpit éclairé par ses écrans : lumière froide des dalles, ambre de l'overhead et du FCU, glareshield | A, O, V | FAIT + TESTÉ (`sup3d.ts` : teinte froide de nuit, éléments rétroéclairés ambrés, halo bleuté autour de chaque écran) |
| S1.3 | Halos et éblouissement léger autour des sources (sprites additifs, pas de post-traitement lourd) | D, E | FAIT + TESTÉ (feux au sol : halos additifs `aeroport3d.ts`) ; halos des feux de l'avion : sprites existants |
| S1.4 | Ciel nocturne : étoiles, lune, nuages éclairés par la lune ; bande orange au crépuscule | S, V | FAIT + TESTÉ : étoiles et crépuscule EXISTANTS ; lune (`sup3d.ts`) ; champ de cumulus selon la nébulosité, rosé au crépuscule, éclairé par la lune (`ciel3d.ts`) |
| S1.5 | Villes éclairées vues d'en haut (points lumineux selon la densité, brume) | E, X | FAIT + TESTÉ (`ciel3d.ts`) : lumières des villes autour des aéroports, d'après la carte des lumières nocturnes (villes et routes, mer noire) ; carte nocturne du globe EXISTANTE |

## Lot S2 — Pluie, orage, météo visible

| Id | Implémentation | Réf. | Statut |
|----|----------------|------|--------|
| S2.1 | Pluie sur le pare-brise : gouttes et filets qui ruissellent (shader sur le plan de vitre) | B | FAIT + TESTÉ (`meteo3d.ts`) : gouttes sur la vitre en vue cockpit, glissent au sol, filent en vol, sèchent par temps sec |
| S2.2 | Essuie-glaces animés, commandés depuis le cockpit | B, E | FAIT + TESTÉ : essuie-glaces visibles selon l'interrupteur (lent / rapide), balayent et effacent les gouttes ; son EXISTANT |
| S2.3 | Éclairs : flash qui illumine le cockpit et les nuages, son de tonnerre décalé | B, P | FAIT + TESTÉ : foudre et tonnerre EXISTANTS (`meteo-vis.ts`) + éclair qui illumine le poste et la cabine |
| S2.4 | Cumulonimbus et nuages lourds (volumes simples, couleurs violacées en orage) | P, O | FAIT + TESTÉ : cumulonimbus en image (tour + enclume), sombres sous l'orage, lueurs internes la nuit |
| S2.5 | Radar météo sur le ND : échos vert/jaune/rouge/magenta reliés à la météo du scénario | C, Q | EXISTANT (moteur : radar météo sur le ND, échos vert / jaune / rouge / magenta) |
| S2.6 | Pluie sur les hublots de la cabine | B, J | FAIT + TESTÉ : gouttes sur les hublots de la cabine sous la pluie |

## Lot S3 — Aéroport et balisage

| Id | Implémentation | Réf. | Statut |
|----|----------------|------|--------|
| S3.1 | Balisage de piste réglementaire : rampe d'approche, seuil vert, bords blancs puis ambre, fin de piste rouge, axe | D | FAIT + TESTÉ (`aeroport3d.ts`) : seuil vert, fin rouge, axe 15 m (rouge/blanc puis rouge en bout), zone de toucher, rampe d'approche à barrettes + barre à 300 m + éclats séquentiels ; bords existants conservés |
| S3.2 | PAPI (4 feux rouges/blancs selon la pente) | D | FAIT + TESTÉ : PAPI 4 feux à 300 m, blanc/rouge selon l'angle réel de vue (3°30′/3°10′/2°50′/2°30′), visible de jour |
| S3.3 | Taxiways : bords bleus, axe vert, barres d'arrêt rouges | D | FAIT + TESTÉ : axe vert ajouté ; bords bleus et barres d'arrêt EXISTANTS |
| S3.4 | Sol mouillé et reflets des feux | D, T | PARTIEL + TESTÉ : halos des feux élargis sous la pluie ; vrais reflets sur la piste À FAIRE |
| S3.5 | Approche finale de nuit : piste qui apparaît, ville autour, avion devant en courte finale | E | À FAIRE |

## Lot S4 — Avion vu de l'extérieur

| Id | Implémentation | Réf. | Statut |
|----|----------------|------|--------|
| S4.1 | Feux de navigation (rouge gauche, vert droite, blanc arrière), anticollision, strobes, phares, hublots éclairés | F, AA | FAIT + TESTÉ (`exterieur3d.ts`) : feux allumés de jour aussi (plus petits), faisceau des phares la nuit, hublots éclairés la nuit, feux du trafic |
| S4.2 | Gouvernes animées : volets, becs, spoilers et aérofreins à l'atterrissage | I | FAIT + TESTÉ : volets Fowler (cran réel), becs, spoilers (vol / sol), ailerons au manche, posés sur l'aile réelle du modèle |
| S4.3 | Train qui sort et rentre ; fumée des pneus au toucher | AA | FAIT + TESTÉ : train qui rentre / sort en ~8 s ; fumée des pneus au toucher |
| S4.4 | Caméras cinéma : vue de côté au coucher du soleil, face caméra en croisière, vue sous l'aile depuis le hublot | AA, I, J | FAIT + TESTÉ : bouton « 🎬 Caméra » (côté, face, trois-quarts arrière, plongée, l'aile par le hublot) |
| S4.5 | Trafic : autres avions visibles avec leurs feux (relié aux incidents TCAS) | F | EXISTANT (moteur : avions TCAS en 3D) + feux allumés (`exterieur3d.ts`) |

## Lot S5 — Cockpit détaillé et équipage

Priorité de l'auteur (07/12/2026 10:02) : « Le cockpit en 2D et 3D DOIT ÊTRE SUPÉRIEUR EN RENDU VISUEL ».

| Id | Implémentation | Réf. | Statut |
|----|----------------|------|--------|
| S5.0 | Correctif : en mode POSTE 3D, la planche simplifiée (CK3D) cachait les vrais écrans PFD/ND/ECAM ; elle est masquée devant les écrans, montants, casquette et FCU conservés | V | FAIT + TESTÉ (A320, B777) |
| S5.6 | Planche 2D (instruments dessinés) : rendu supérieur (dalles plus nettes, reflets, éclairage de nuit) | A, Y | FAIT + TESTÉ (`rendu2d.ts`) : cadres d'écran en relief, vis, touches de cadre, lunettes chromées, grain de tôle, joints, reflets de vitre |
| S5.7 | Poste 3D : matières (planche texturée, vis, boutons en relief), sièges pilotes, vitres avec reflets | A, V | PARTIEL + TESTÉ (`poste3drendu.ts`) : ombrage par face, occlusion simple, grain de matière, arêtes ; vis, boutons en relief, reflets des vitres À FAIRE |
| S5.1 | Deux pilotes assis dans le cockpit (personnages articulés), uniforme, galons 4 / 3, casque et micro | A, W | FAIT + TESTÉ : commandant et copilote articulés assis dans leur siège (sexe selon la fiche), casque-micro, galons 4 / 3 (`hublots.ts`) |
| S5.2 | Gestes : main sur les manettes, sur le manche, sur le FCU, désigner le radar météo | Z, C | PARTIEL : gestes assis animés (parle, hoche la tête) ; mains sur les commandes À FAIRE |
| S5.3 | Manettes de poussée, levier de volets et trim animés selon l'état réel de l'avion | Z, U | FAIT + TESTÉ : manettes de poussée selon la poussée, levier de volets (cran) et d'aérofreins ajoutés et animés ; trim À FAIRE |
| S5.4 | Gros plans instruments (PFD, ND, badin, vario) avec mise au point (flou de profondeur léger) | Y | À FAIRE |
| S5.5 | Tableau à instruments ronds pour le C172 et le mode secours | M, Y | À FAIRE |

## Lot S6 — Cabine

| Id | Implémentation | Réf. | Statut |
|----|----------------|------|--------|
| S6.1 | Éclairage d'ambiance par phase : blanc à l'embarquement, violet/orange de nuit, tamisé au décollage | R, K | FAIT + TESTÉ (`cabinelum.ts`) : blanc à l'embarquement, tamisé bleuté de nuit au sol et sous 10 000 ft, ambiance de nuit en croisière (violet A350/B777, ambré ailleurs), bandeaux de coffres ; coffres encore trop clairs la nuit : À AMÉLIORER |
| S6.2 | Liseuses, consignes ceinture et non-fumeur allumées | R, AB | FAIT + TESTÉ : consignes ceinture / non-fumeur selon SIGNS, liseuses (~1 passager sur 5) de nuit en croisière |
| S6.3 | Écrans au dos des sièges (selon l'avion) | AB | EXISTANT (`cabine.ts` : écrans au dos des sièges des gros porteurs) |
| S6.4 | Hublots ovales épais avec vue réelle sur l'aile et les nuages | J | EXISTANT (`hublots.ts` : hublots ronds avec cadre, vue réelle par découpe) ; pluie sur les hublots : voir S2.6 |

| S6.V | Vu de dehors : passagers articulés animés derrière les hublots proches, hublots ronds, pilotes animés derrière le pare-brise (`hublots.ts`) | 14:40 | FAIT + TESTÉ (`e2e_vivants` 14/14) ; pare-brise vu de face encore simplifié (forme du maillage) : À AMÉLIORER |

## Lot S7 — Alertes visibles et scènes d'incident

| Id | Implémentation | Réf. | Statut |
|----|----------------|------|--------|
| S7.1 | Relief en face de nuit + affichage terrain rouge sur le ND (EGPWS) | G | FAIT + TESTÉ (`alertes3d.ts`) : relief EGPWS sur le ND avec TERR ON ND (rouge / jaune / vert selon l'écart d'altitude) ; relief de nuit en 3D : voir S9 |
| S7.2 | Trafic en conflit + affichage TCAS | F | EXISTANT (moteur : TCAS, avis de trafic et de résolution, avions en 3D) + feux du trafic (`exterieur3d.ts`) |
| S7.3 | Écran radar du contrôle aérien (futur module ATC) | H | MODULE FUTUR (contrôle aérien) : hors du périmètre 3D |
| S7.4 | Débriefing de crash simulé : vue sobre de l'épave, coupure de presse fictive (journal et compagnie inventés, aucune victime montrée) | N, T | FAIT + TESTÉ : épave couchée avec fumée, vue extérieure lointaine, coupure de presse fictive (journal inventé, aucune victime), cause notée par le moteur |

## Lot S8 — Sol et préparation

| Id | Implémentation | Réf. | Statut |
|----|----------------|------|--------|
| S8.1 | Équipage qui marche vers l'avion de nuit avec valise, tracteur de repoussage | L | FAIT + TESTÉ : pilote qui marche pendant le tour avion (`marche.ts`), équipage avec valise cabine (`embarquement.ts`), tracteur de repoussage (`alertes3d.ts`) |
| S8.2 | EFB (tablette) avec carte d'approche dans la salle de préparation et au cockpit | L | FAIT + TESTÉ : tablette EFB sur le bureau de la salle 3D et fixée à la fenêtre latérale du poste, carte d'approche [SIMULÉ] (`alertes3d.ts`) |
| S8.3 | Salle de préparation en 3D : commandant assis au bureau (animation assise), OFP / NOTAM / carte de route / dossier météo tirés du vol réel, tablette EFB, calculatrice, café, casquette, écran METAR/TAF, horloge UTC, baie sur l'aire de trafic ; 3 vues au toucher (`salle3d.ts`) | 14:04 | FAIT + TESTÉ (`e2e_salle3d` 10/10, A320 et B777) |

## Lot S9 — Relief réel (normes OGC, « ressources planète »)

Demande du 07/12/2026 09:52 : « De même pour les reliefs on avait OGC (ressources planète) à intégrer ».
Existant : la carte 2D (Leaflet, `carte.ts`) lit déjà des tuiles aux normes OGC WMTS / XYZ (EOX Sentinel-2 2016, IGN) ;
le relief 3D du moteur est encore fait de dômes gaussiens (`RELIEF`, [SIMPLIFIÉ]).

| Id | Implémentation | Source envisagée (licence à revérifier avant intégration) | Statut |
|----|----------------|-----------|--------|
| S9.1 | Fonction d'altitude unique du terrain (remplace les dômes, mêmes appels : sol, GPWS/EGPWS, caméra) | — | À FAIRE |
| S9.2 | Relief embarqué hors ligne autour des aéroports des parcours (CDG, Orly, Toussus, New York, La Réunion, Alpes) : petites cartes d'altitude pré-calculées, intégrées au fichier | Copernicus DEM GLO-30 / GLO-90 (gratuit, mention obligatoire) ; SRTM (domaine public) | À FAIRE |
| S9.3 | Relief en ligne à la demande, par tuiles XYZ / WMTS, avec repli sur S9.2 hors ligne | Terrain Tiles « terrarium » (AWS Open Data) ; IGN RGE ALTI via la Géoplateforme (Etalab 2.0) pour la France | À FAIRE |
| S9.4 | Habillage du relief : imagerie satellite sur le terrain 3D (mêmes couches que la carte 2D) | EOX Sentinel-2 cloudless 2016 (CC BY 4.0), orthophotos IGN | À FAIRE |
| S9.5 | Affichage terrain sur le ND (EGPWS, couleurs selon l'écart avec l'altitude de l'avion), branché sur S9.1 | — | FAIT + TESTÉ : relief sur le ND branché sur la fonction d'altitude du moteur (elevAt) ; suivra S9.1 |
| S9.6 | Crédits affichés en permanence (Copernicus, IGN, EOX) et inscription au registre `RESSOURCES.md` | — | À FAIRE |

Option version Pro (payante, clé API) : Google Photorealistic 3D Tiles ou Cesium ion (format OGC 3D Tiles). Décision en attente.

## Lot S10 — Reprises du projet d'exemple « Hiroshima » (demande du 07/12/2026 14:06 et 14:10)

Demande : « TU PEUX RÉCUPÉRER LA PHYSIQUE DES PERSONNAGES, LES VUES DE LA NATURE, LA PLANÈTE, ETC.. MAIS PAS LA BOMBE ELLE-MÊME » ;
« on ajoute google maps / leaflet » ; « sans prendre tout le projet ».
Fichier d'exemple : `atomic-reaction-v83.html` (non versionné ici). Il utilise three.js r170 en modules ES ; le moteur du simulateur
est en r128 : chaque reprise est **réécrite** pour r128 (pas de copier-coller), dans une extension `legacy-ext/*.ts`.

**Exclu définitivement** : tout ce qui touche à l'arme et à ses effets (largage, explosion, éclair, champignon, onde de choc,
souffle, débris, gravats, incendies, pluie noire, carte avant/après, sous-titres historiques, police et combats).

| Id | Reprise (section d'origine) | Usage dans le simulateur | Statut |
|----|-----------------------------|--------------------------|--------|
| S10.1 | Physique du marcheur (corps 30 cm, obstacles en boîtes, sortie au plus court) | Tour avion : train, moteurs, jambes de passerelle, aérogare bloquants ; passage sous fuselage et ailes (`physique.ts`) | FAIT + TESTÉ (`e2e_physique` 12/12, A320 et B777) |
| S10.2 | Manette virtuelle tactile (joystick) | Tour avion sur téléphone (le moteur a déjà un glisser tactile : à comparer avant ajout) | À FAIRE |
| S10.3 | Arbres par espèces, instanciés, feuillage qui ondule au vent (shader) | Végétation autour des aéroports, hors pistes et voies (vent = vent réel du METAR) | À FAIRE |
| S10.4 | Cailloux, herbes, mottes autour de l'observateur (cases de 1 m, tirage fixe) | Accotements herbeux près du marcheur (pas sur le béton de l'aire de trafic) | À FAIRE |
| S10.5 | Eau : normales de vaguelettes sans couture, deux couches | Mer et lacs vus en approche (Nice, Ajaccio…) | À FAIRE |
| S10.6 | Roche granite, détail du sol de près (shader du terrain) | Relief proche en vol à basse altitude, hélicoptères | À FAIRE |
| S10.7 | Globe : tuiles d'imagerie (ArcGIS World Imagery) + altitudes « terrarium » (tuiles PNG RGB → mètres) | Relief réel 3D : complète S9 (OGC) ; vue planète depuis la croisière | À FAIRE (licences à vérifier : Esri = attribution et usage non commercial gratuit limité ; terrarium = données ouvertes, attribution) |
| S10.8 | Fond de carte OpenStreetMap, rivières via Overpass | Carte Leaflet : **existe déjà** (`carte.ts`, tuiles OGC) ; ajout éventuel d'un calque OSM et d'un calque satellite au choix | À VÉRIFIER (Google Maps : clé d'API payante et conditions restrictives, non retenu sans décision de l'auteur) |
| S10.9 | Sons de synthèse Web Audio (bruit brun, sans fichier) | Vent, pluie, pas sur le béton pendant le tour avion | À FAIRE |

## Ordre de réalisation proposé

S1 (lumière de nuit, tout en dépend) → S2 (pluie, orage, radar) → S3 (balisage) → S5 (pilotes et cockpit)
→ S9 (relief réel, avant S7 car EGPWS en dépend) → S4 (extérieur) → S6 (cabine) → S7 (alertes) → S8 (sol). Les étapes R3DI 2 à 6 déjà prévues restent valables :
ce registre les complète, il ne les remplace pas.

## Limites

Rendu navigateur sur téléphone : pas de lancer de rayons ni de nuages volumétriques lourds. Le niveau visé
est atteint par la lumière, la nuit, les halos et les animations. Sur téléphone, chaque effet a une version allégée.

## Lots du 17/12/2026 (branche `realistic-3d-immersion`)

Quatre cahiers des charges ont été reçus le 17/12/2026 entre 10:33 et 10:47 :
- §00 à 15 : réalisme des passagers ;
- §28 à 42 : transitions et cohérence des parcours ;
- §45 à 58 : vitrages et hublots ;
- §59 à 75 : intérieurs de tous les bâtiments.

Ce registre garde le texte d'origine ; seuls les statuts évoluent.

### Lot P — Réalisme des passagers (§00–15)
| Id | Exigence | Statut |
|----|----------|--------|
| P02 | Manifeste centralisé : PAX-nnnn, nom, siège / rangée / lettre, ordre, état, bagages, anomalies (siège double ou inexistant) | FAIT (`cabembarq.ts`, `__PS_MANIFEST__`) — à tester |
| P03 | Configuration cabine par appareil (rangées, lettres, allées) | EXISTANT (moteur `CABLAY`) ; numéros de rangées sur les portes des coffres : FAIT |
| P04 | Personnages réalistes, diversité, pas de clones | EXISTANT (`humains.ts` : graine nom + siège, même apparence passerelle → cabine → assis) ; respiration et regard : À FAIRE |
| P05 | Arrivée progressive, file, attente si blocage, salut | FAIT (passerelle + allée, blocage, salut de tête) |
| P06 | Recherche du siège, hésitation, variations individuelles | FAIT (`cherche`, tempérament tiré du nom) |
| P07 | Bagages entités persistantes (types, propriétaire, états) | FAIT : valise cabine, sac à dos, sac à main, sacoche, avec leurs états |
| P08 | Coffres articulés : porte à charnière, ouverture, réservation, capacité, coffre voisin si plein, soute | FAIT ; fermeture par le PNC à la fin : FAIT |
| P09 | Petit sac gardé, sous le siège de devant (sur les genoux au 1er rang) | FAIT |
| P10 | Laisser passer (12A avec 12B et 12C assis) | FAIT 17/12 12:11 (`cabembarq.ts`) : voisins qui se lèvent, sortent, reculent dans l'allée, attendent, reviennent dans l'ordre inverse, se rassoient ; échange de politesse ; test `e2e_cabine_passage.py` 8/8 |
| P11–P12 | Installation décomposée, ceinture modélisée avec clic | PARTIEL (geste « s'asseoir » ; ceinture en état logique seulement) |
| P13 | Vie à bord après installation | EXISTANT partiel (assis, parle, hoche la tête) |
| P14 | PNC qui interagissent | PARTIEL (accueil, fermeture des coffres) |
| P15 | Son spatialisé | À FAIRE |

### Lot T — Transitions et cohérence des parcours (§28–42)
| Id | Exigence | Statut |
|----|----------|--------|
| T29–T31 | Transition universelle : flou plein écran, voile, icône d'avion SVG pulsée au centre, réglages centralisés, réduction des animations | FAIT (`transition.ts`) |
| T32 | Durée selon la préparation réelle (images rendues, caméra stable), minimum anti-flash, délai maximal | FAIT ; préchargement des étapes voisines : À FAIRE |
| T34 | Bouton « ← Retour » (historique réel), désactivé à la 1re étape, Alt + ← | FAIT |
| T35 | Mémorisation et restauration (position, assiette, vitesse, moteurs, train, volets, vue, regard), recommencer l'étape | FAIT (essentiel) ; coffres, passagers et checklists dans l'instantané : À FAIRE |
| T36–T37 | Contrat de configuration par étape, étapes sautées ≠ réussies | À FAIRE (audit des parcours) |
| T38 | Son atténué pendant la transition | FAIT (volume général) |
| T39 | Pas de flou sur les avancées automatiques ou continues | FAIT (seules les navigations de l'élève) |
| T41 | Erreur : message, Réessayer, Revenir | FAIT |

### Lot V — Vitrages et hublots (§45–58)
| Id | Exigence | Statut |
|----|----------|--------|
| V47–V49 | Hublots : ouvertures réelles, correspondance intérieur / extérieur, définition commune | EXISTANT vérifié (`hublots.ts` : découpe au pochoir dedans et dehors) ; correspondance des stores hublot par hublot : FAIT (`vitrages.ts`) |
| V50–V51 | Vitrages du cockpit fidèles par appareil, montants qui masquent | FAIT 17/12 (`vitrages.ts`) : vitres posées entre les montants existants ; 6 vitres sur A320 et 777, 4 sur Learjet 60, 5 sur Cessna 172 et sur les hélicoptères ; Rafale : verrière propre (16/12) ; formes [ESTIMÉ] |
| V52–V53 | Verre physique (Fresnel, reflets), météo sur les vitres | FAIT (simplifié) : teinte, joint, reflet de jour, reflets des écrans la nuit, vitres latérales plus réfléchissantes ; gouttes sur les hublots (vers le bas au sol, vers l'arrière en vol), givre en croisière froide ; pare-brise : existant S2.1–S2.2 |
| V54 | Stores manœuvrés par les passagers, visibles des deux côtés | FAIT (`vitrages.ts`) : état unique par hublot, règle PNC (ouverts au roulage et sous 10 000 ft), passagers au hublot en croisière (nuit, côté soleil) ; geste du bras : À FAIRE |
| V57 | Tests visuels VIT-01 à VIT-30 | PARTIEL : `e2e_vitrages.py` 17/17 (stores dedans et dehors, pluie, vitres de 6 appareils, nuit) |

### Lot B — Intérieurs de tous les bâtiments (§59–75)
| Id | Exigence | Statut |
|----|----------|--------|
| B61 | Registre des bâtiments (OSM : type, position, dimensions) | PARTIEL (données `aeroports.json`) ; registre exposé : À FAIRE |
| B62 | Aérogares : hall, enregistrement, portes d'embarquement, baies sur le tarmac | FAIT (`interieurs.ts`, 17/12 09:47) ; zones de contrôle, arrivées, carrousels : À FAIRE |
| B63–B64 | École de pilotage, salles de briefing et de débriefing reliées au vol | PARTIEL (salle de préparation et bâtiment-type, `salle3d.ts`) |
| B65 | Hangars : charpente, portes articulées | FAIT (18/12, `hangars.ts`, `tests/e2e_hangars.py` 8/8) : vrais contours OSM des hangars, baie ouverte dans la façade la plus longue tournée vers l'aérodrome [SIMULÉ], vantaux coulissants en télescope (≈ 0,25 m/s [ESTIMÉ]), dalle, fermes treillis, poteaux, rampes lumineuses ; ouverture automatique quand l'avion approche au sol. RESTE : entrer dans le hangar avec l'avion (collisions du bâtiment encore pleines) |
| B66 | Tour de contrôle : vigie avec vue réelle | FAIT (17/12, `interieurs.ts` : ascenseur, vigie vitrée au sommet de la tour OSM, vue à 360°, fenêtre ouvrante ; `tests/e2e_vigie.py` 28/28, revérifié le 18/12) |
| B67–B68 | Autres bâtiments et bâtiments hors aéroport (génération déterministe par type) | À FAIRE |
| B71 | Escaliers, ascenseurs, escaliers mécaniques, tapis roulants | À FAIRE |
| B74–B75 | Continuité terminal → avion (même passager, même équipage) | PARTIEL (passerelle → cabine → siège) |


## Lot RC — Régression cabine / vie à bord / relief, 18/12/2026

Signalement de l'auteur : sur tous les parcours (captures B777), corps traversés par les sièges et semblant creux, figurant fantôme, mouvements répétitifs, hublots incohérents, vide à la place du poste ; demande de vie à bord contextualisée et de relief des territoires à basse altitude. Socle partagé, validation visuelle par appareil encore requise dans l'ordre A320 → autres aéronefs. Aucun modèle ou parcours n'est déclaré terminé sur ce seul incrément.

| ID | Travail | Statut |
|---|---|---|
| RC01 | Recaler le bassin du glTF dans le siège, même orientation et identité du manifeste ; matériaux du corps opaques, dédoublonnage des sièges, silhouettes de repli stables, suppression des figurants anonymes figés dans les offices | IMPLÉMENTÉ + test numérique (360 poses GLTF sur les deux rigs et 3 échelles) ; rendu WebGL, bras/accoudoirs et contacts pieds/coussin à vérifier |
| RC02 | Activités individuelles selon identité, horloge du simulateur, jour/nuit et altitude : repos, tête inclinée, couverture simplifiée, discussion, calme, écrans allumés/éteints (couleurs dynamiques, pas encore vidéo réelle) ; ronde PNC toutes les 3 h de vol simulé, sous réserve consigne ceinture/phase, lignes A320/A350/B777 seulement | PARTIEL + règles testées ; trajectoires PNC et accessoires à valider visuellement |
| RC03 | Toilettes, file d'attente et retour au siège sans traversée (réutiliser le système de voisins P10), circulation multi-PNC, repas/petit déjeuner selon ETA locale et durée, chariots, plateaux, interruption puis reprise du service, vrais médias, bruitages | PARTIEL (18/12, `vieabord.ts`, `tests/e2e_vie_abord.py` 16/16) : toilettes avant/arrière par allée, voyant occupé/libre, file d'attente, retour à SON siège, départs réservés aux sièges côté allée (pas d'enjambement) ; service à la place selon l'heure locale et la durée (boissons, petit-déjeuner, déjeuner, collation, dîner), un chariot par allée et deux PNC, plateaux, débarrassage 45 min après, interruption par la consigne ceinture puis reprise au même rang. Rythmes et horaires [ESTIMÉ]. RESTE : lever des voisins (P10) pour les sièges hublot, vrais médias sur les écrans, bruitages |
| RC04 | Caméra cabine : supprimer l'extension des bornes au-delà des cloisons, supprimer le masquage par rayon/proximité ; porte avec bascule dans la vraie vue poste, aucun retrait de décor ; pas de traversée réelle du galley | IMPLÉMENTÉ + test de navigation géométrique ; capture et validation du rendu à faire |
| RC05 | Hublots : pochoir intérieur ovale limité aux parois latérales, cache stable par racine de cabine ; avatars extérieurs proches associés aux vrais sièges de hublot (correspondance longitudinale normalisée, pas encore coordonnées uniques) | PARTIEL ; correspondance géométrique unique, vitres cockpit et visibilité à tester visuellement |
| RC06 | Carte Leaflet : ombrage opt-in via le mode satellite existant, altitudes Terrarium, sous 10 000 ft AGL et zoom ≥ 7, transparence si indisponible, crédits ; pas de trafic DEM en haute altitude | IMPLÉMENTÉ + décodage et seuil testés ; réseau et rendu non contrôlés. S9.1–S9.6 terrain physique 3D restent à faire |
| RC07 | Matrice de non-régression A320, A350, B777, Learjet, C172, S76, H125, R44, Rafale (si parcours applicable) : jour/nuit, sol/croisière/descente, vues cabine/poste/extérieur, mobile/desktop, modes accélérés | PARTIEL (18/12, Claude, Chromium disponible) : E2E lancés avant et après le patch (base 77b9adc). Aucune régression due au patch : cabine3d 10/10, cabinelum 10/10, cabine_passage 8/8, cabine_porte 11/11, humains 5/5, vivants 14/14, vitrages 17/17, exterieur3d 18/18, embarquement 54/54, front 50/50, sup3d 15/15, salle3d 10/10, tour 110/110. Écarts identiques avant et après le patch (donc antérieurs) : emb_voir 47/48 (zoom « Vitres »), bulles_deb 10/12, transition 19/20, parcours 36/37 (sc-1549 A350 : MI.start), mobile 17/20 (barre Retour/Menu, son), cabine_bagages (le test plante). Une capture cabine (téléphone, nuit) : passagers face à l'avant, corps dans le siège. Reste : captures par appareil × jour/nuit × phases |

Tests locaux : `node tests/cabine_geometry.cjs` (Three.js r128, les ressources GLTF du dépôt, textures écartées uniquement dans le test numérique). 360 poses réelles alignées, 5 états d'activité, test de porte/limites, consigne de ceinture, décodage DEM et seuil d'altitude, scripts injectés compilables. Pas de test E2E ni capture WebGL : Chromium local est un lanceur sans binaire ; ne pas assimiler ces tests à un rendu validé. Le changement de seuil de carte (10 000 ft AGL) est une valeur de travail réglable à confirmer. Prochain cycle : ouvrir A320 puis reproduire exactement les captures B777, comparer avant/après, corriger les collisions résiduelles et reprendre RC03/S9. Aucun déploiement.

### Correctif Rafale — 18/12/2026 (S5.1–S5.2)
- Variante visuelle biplace **simulée** (Rafale M réel monoplace) : deux sièges en tandem et verrière allongée, équipage ancré sur la transformation du modèle ; poste générique civil non affiché.
- Vue cockpit subjective : exclure les deux personnages entiers pour supprimer les mains parasites ; modèle animé visible en vue extérieure proche. Mains sur commandes et caméra arrière dédiée restent à réaliser.
- État du pilote et du copilote lié au sol/vol/crash : inclinaison limitée, animation arrêtée après un crash et reprise au redémarrage. Animation pédagogique, pas de modèle biomécanique.
- Contrôles : `node tests/rafale_crew.cjs`, `tests/e2e_rafale_crew.py` (Chromium, mission Landivisiau, HTML autonome du 17/12 corrigé). Validation complète tous scénarios et appareils restant à faire.

## GO-REALISM-AIRCRAFT — audit intégral obligatoire (18/12/2026)

Le retour auteur sur le C172 invalide la qualité visuelle des postes simplifiés. Le présent lot ne clôt aucune ligne « réaliste » du registre : il fournit une base d'aménagement, des profils distincts et une matrice de chargement.

### Correctif R0 (préparation)
- `hublots.ts` : profils C172, A320, A350, B777, Learjet 60, S76, H125, R44 ; aménagement dédié Rafale tandem déjà présent. Plancher, garnitures basses, sièges et rails, appui-têtes, attaches, vitrage arrière des petits appareils ; le poste est construit dans le repère du mannequin et du modèle extérieur. Le pilote reste masqué en caméra subjective pour éviter les mains parasites ; l'équipage civil ne joue plus de boucle de conversation aléatoire pendant le pilotage ; immobilisation au crash. Suppression des épaulettes dupliquées si le modèle humanoïde les porte déjà.
- C172 : 2 sièges avant + 2 arrière, rangement arrière, manche pilote, moulures et vitrages. Aucun passager arrière inventé si absent du manifeste. Les dimensions procédurales sont estimées, pas des cotes constructeur.
- Aucun instrument, scénario, moteur de vol ou module de cabine voyageurs supprimé. Les profils ne constituent pas encore des modèles certifiés, ni des intérieurs photoréalistes.

### Travail restant à réaliser par l'agent de reprise, sans annoncer 100 % prématurément
1. Inventorier tous les appareils effectifs dans AC, toutes les variantes et missions disponibles ; vérifier les données géométriques de référence, licences, unités, axes, origines et dimensions. Respecter les ressources du projet ; toute nouvelle ressource GLB/PBR doit être originale ou licenciée avec attribution appropriée.
2. Pour chaque appareil, remplacer la géométrie approximative par des composants spécifiques détaillés (cellule extérieure, vrais ouvrants, fenêtres/verrières, sièges complets, rails, harnais, cockpit, commandes, cabine, cloisons, coffres/bagages) ; privilégier des maillages détaillés, UV, matériaux PBR, textures et LOD sans régression mobile.
3. Vérifier les places et la correspondance siège/occupant/manifeste dans les deux vues ; ne pas inventer d'occupant. Contrôler les vêtements professionnels distincts et l'absence de maillages déformés, mains isolées, épaules dupliquées ou géométrie flottante. Mains sur commandes via IK ou animations dédiées et bornées, sans clips génériques de discussion. États sol, roulage, décollage, croisière, turbulence, approche, atterrissage, crash et nouveau vol.
4. Fiches par appareil : C172 quatre places avec instructeur/passagers réels ; Airbus A320/A350 postes distincts à mini-manches et cabines ; B777 manches et MCP ; Learjet 60 jet d'affaires ; S76, H125 et R44 verrières/cycliques/collectifs et aménagements spécifiques ; Rafale cockpit militaire et tandem simulé explicitement distinct du Rafale M monoplace réel.
5. Recette : pour chaque appareil, captures comparées à des références autorisées en intérieur (face, côtés, arrière, plancher, sièges, instruments) et extérieur (face, profil, trois-quarts, vue proche des vitres). Tester de jour et de nuit, au sol et en vol, vues cockpit 2D et 3D, cabine lorsque pertinente, zoom, transitions, retour arrière, changement d'appareil et réinitialisation. Vérifier PC/mobile, géométrie, positions, collision caméra, silhouettes, animations, performance/LOD. Aucun rendu vide ou incohérent accepté ; la matrice minimale ci-dessous n'est pas une validation visuelle finale.
6. Exécuter `node tests/rafale_crew.cjs`, `python tests/e2e_poste_fit.py`, `python tests/e2e_rafale_crew.py`, build/typecheck et suites existantes. Documenter les résultats/captures appareil par appareil. Sync incrémentale branche `realistic-3d-immersion` uniquement, pas de fusion main, ni déploiement. F → TF → RF → BIL → JP → JPGLOB avec faits testés et limites réelles.

## Lot REFONTE — 19/12/2026, dernier lot avant gel

Commit de référence testé : `e937232`. Trois consignes de l'auteur du 19/12 : refonte architecturale et physique, morphologies des six personnages, clôture par les conversations.

| ID | Travail | État |
|---|---|---|
| RF01 | Générateur de surfaces par sections (`geometrie3d.ts`, `createLoftGeometry`) : profils non elliptiques, sans couture, faces orientées, bouchons, double peau | FAIT, testé |
| RF02 | Cabines courbes propres à 8 appareils : parois, voûte, hublots percés avec embrasure, cloisons au contour, passages d'allée ouverts, coffres creux à porte galbée. Centre de section, exposants et épaisseurs [ESTIMÉ] | FAIT, testé ; cockpits NON refaits |
| RF03 | Sièges du S-76, du H125, du R44 et du C172 ramenés dans la coque ; assise abaissée, têtes sous le plafond, pieds au plancher | FAIT, testé |
| RF04 | Corps à volumes articulés (`corps.ts`) : limites, cinématique inverse, auto-collision, voisins, mobilier, paroi, validation, restauration du membre fautif | FAIT, testé ; navigation par graphe NON faite |
| RF05 | Clips d'animation recalés : leurs pistes de position imposaient les longueurs d'os d'un autre mannequin (épaules féminines écartées de 8 cm de chaque côté) | FAIT, testé |
| RF06 | Cinq cibles `Appearance_*` sculptées dans les corps existants (`tools/morpho/sculpter.py`), six profils F01 à H03, quatre silhouettes de plus et un corps d'enfant | FAIT, testé ; visages proches de l'original |
| RF07 | Ourlets, encolures et poignets nets ; cheveux ras sans plaques ; œil en cabine sans coupe à 30 cm (corps « évidés ») | FAIT, vu sur captures |
| RF08 | Valise contournée, levée devant soi à deux mains, poussée dans le coffre ; position de sécurité en cas d'accident | FAIT, testé |
| RF09 | Conversations jouées (`dialogue.ts`) : regard, acquiescements, gestes, émotion tirée du texte, arrêts propres | FAIT, testé |
| RF10 | Lèvres, paupières, mimique | IMPOSSIBLE avec ces modèles : ni os de mâchoire ou d'yeux, ni cible d'expression. `blendExpression` est raccordé, 0 canal trouvé |
| RF11 | Diagnostic 3D (Ctrl + Alt + D) | FAIT, testé |

Non faits au moment du gel : cockpits reconstruits, Rafale et Cessna détaillés, bâtiments, son spatialisé, machine à états complète des gestes, validation sur vrai téléphone.

**GEL 3D le 19/12/2026 (décision de l'auteur).** Seules les corrections critiques restent admises. Exception demandée le même jour : le rendu météorologique, suivi dans `docs/pro/PRO.md`.
