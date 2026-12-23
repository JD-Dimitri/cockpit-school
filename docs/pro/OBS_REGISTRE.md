# Registre des observations du 20/12/2026 — lot correctif n°02

Directives : `directives-20122026/08_LOT_CORRECTIF_02.md` et `08b_COMPLEMENT_3D_STRUCTURE.md`.
Captures : archive `COCKPIT_SCHOOL_REFERENCES_VISUELLES_2026-12-20.zip` (preuves d'anomalies, à ne pas intégrer comme assets).
États : À FAIRE, EN COURS, PARTIEL, FAIT (codé et testé). Aucune validation humaine à ce jour.

## Décision de l'auteur du 20/12/2026, 20:35 (Europe/Paris)
Import de nouveaux modèles 3D d'aéronefs et de personnages **autorisé** s'ils sont sous licence libre (CC0, CC-BY ou équivalent compatible), **sans achat**. Pour chaque modèle : source, auteur, licence, attribution exigée, date de téléchargement, poids, nombre de polygones, dans `docs/pro/LICENCES_MODELES_3D.md`. Exception à la règle « import interdit sans accord » d'AGENTS.md, limitée à ce cadre.

## Observations
| Réf. | Sujet | Gravité | Lot | Cause dans le code | État |
|---|---|---|---|---|---|
| OBS-01 | Rafale rudimentaire, postures après crash, fuselage transparent, cockpit en blocs | Critique | F, G, N | postures : équipage enfant de la scène, non rattaché à l'épave (hublots.ts) ; transparence : pochoir du pare-brise DoubleSide (hublots.ts) | PARTIEL : postures et transparence corrigées ; modèle Rafale et cockpits non refaits |
| OBS-02 | Cabine : écrans épais, sièges, appuie-têtes, éclairage | Majeure | G | à établir | À FAIRE |
| OBS-03 | Dépressurisation : chute et port des masques à oxygène | Majeure | J | à établir | À FAIRE |
| OBS-04 | Démonstration de sécurité avant le décollage | Majeure | I | `securite.ts` | IMPLÉMENTÉ, TESTÉ (A320) — 21/12 : navigants articulés dans chaque allée face aux passagers, ceinture, masque, gilet enfilé puis gonflé, issues, bagages et téléphone ; annonces FR puis EN ; au roulage, une fois par vol, interrompue au décollage ; bouton « Démo sécurité ». A350 et 777 non capturés. Regard des passagers non fait. |
| OBS-05 | Clic/tap sur un personnage : nom ; nom au manifeste : portrait | Majeure | K | à établir | À FAIRE |
| OBS-06 | Réactions humoristiques sur 4 niveaux (mode désactivable) | Mineure | L | à établir | À FAIRE |
| OBS-07 | Paysage réel en mouvement par les hublots | Majeure | M | à établir | À FAIRE |
| OBS-08 | Annonce de descente normale pendant une alerte STALL | Critique | E | file de voix unique, dans l'ordre d'arrivée, sans priorité ni contrôle de la situation (son.ts) | FAIT (testé : e2e_communications 9/9) |
| OBS-09 | Météo combinée impossible, couplage physique insuffisant | Critique | C | imprévus ajoutés sans contrôle de compatibilité (meteo.ts) ; givrage déjà borné de −40 à +3 °C | PARTIEL : validation + mode instructeur (e2e_meteo_coherence 7/7) ; couplage aérodynamique non réaudité au-delà du givrage et des rafales |
| OBS-10 | Personnages articulés GLB/glTF (squelette, IK, visage) | Majeure | H | — | À FAIRE |
| OBS-11 | Réactions physiques et émotionnelles des occupants | Majeure | H | à établir | À FAIRE |
| OBS-12 | Aucune issue physique en situation critique prolongée | Critique | B | pas de traînée de décrochage ; AP et ATHR restaient engagés en décrochage (fwStep) | FAIT (testé : parité 20/20 ; FL350 → sol en 3 à 4,5 min au lieu de 19 à 23) |
| OBS-13 | « Stall, stall » attribué au contrôle aérien | Critique | E | l'habillage de speak() écrasait la catégorie « ac » fixée par SND.say (son.ts) | FAIT (testé : e2e_communications 9/9) |
| OBS-14 | Altitude différente entre bloc de vol et carte | Critique | B | la carte météo affiche l'altitude ÉTUDIÉE (réglage figé à l'ouverture, arrondi à 500 ft), pas celle de l'avion (atmos.ts) | FAIT : réglage nommé, altitude vraie affichée à côté (non testé automatiquement) |
| OBS-15 | Spirales répétées, concordance carte / physique | Critique | B, D | spirale = inclinaison maintenue en décrochage prolongé (7,7 tours à 30°) ; trace de la carte issue de la position calculée | PARTIEL : durée corrigée par OBS-12 ; concordance carte non testée automatiquement |
| OBS-16 | Boutons POSTE / HUBLOT / MOTEUR / VUE sur la carte météo | Majeure | O | barre fixée en bas au centre, sans tenir compte des panneaux (hublots.ts) | FAIT (testé : e2e_zoombar 15/15, 3 tailles d'écran) |

## Références du complément 3D
| Réf. | Sujet | Lié à | État |
|---|---|---|---|
| GRA-3D-01 | Fidélité des modèles d'aéronefs | OBS-01 | À FAIRE |
| GRA-3D-02 | Occupants après accident | OBS-01, OBS-11 | FAIT pour l'équipage du poste (e2e_occupants 33/33 mesurées ; 777, A320, A350 non mesurés à la distance du test) ; passagers non traités |
| GRA-3D-03 | Transparence et occultation | OBS-01 | PARTIEL : pare-brise corrigé, captures AVANT/APRÈS du 777 ; les zones sombres peintes du pare-brise vu de loin restent |
| GRA-3D-04 | Séparation intérieur / extérieur | OBS-01 | À FAIRE |
| GRA-3D-05 | Géométrie détaillée des cockpits | OBS-01 | À FAIRE |
| GRA-3D-06 | Cohérence des modèles et des caméras | OBS-01, OBS-07 | À FAIRE |
| FIS-3D-01 | Représentation structurelle des accidents | FIS | À FAIRE |
| FIS-3D-02 | Synchronisation occupants et secours | FIS | PARTIEL : état des occupants (indéterminé) et annonces annulées dans le compte rendu ; secours non reliés |

## Ordre proposé
A audit → B physique, altitudes, collisions (OBS-12, 14, 15) → C météo couplée (OBS-09) → D cartes → E communications (OBS-08, 13) → F/G structures, cockpits, cabines → H personnages articulés → I à M séquences cabine → N après accident → O interfaces (OBS-16) → P tests.
Pour chaque observation, renseigner : capture, cause trouvée, fichiers, tests, résultats, limitations, commit.

## Nouvelle demande du 20/12/2026, 22:32
| Réf. | Sujet | État |
|---|---|---|
| TRAFIC-ADSB-01 | Récepteur ADS-B (Raspberry Pi + clé RTL-SDR, readsb/dump1090) comme source de trafic [OBSERVÉ], via le serveur Symfony, distinct du trafic [SIMULÉ] ; réception seulement, jamais une source de navigation, pas de publication des positions | À FAIRE (matériel de l'auteur à confirmer) |

## Blocage relevé le 20/12/2026
- Modèles 3D sous licence libre (GRA-3D-01, OBS-10) : l'environnement de développement de cette session n'atteint que les registres de paquets ; aucun téléchargement de modèle GLB n'a été possible. À faire depuis le PC de l'auteur, licence notée dans `LICENCES_MODELES_3D.md`.

## Ajouts du 21/12/2026
- MENU-PARCOURS-01 — Fiche de l'appareil : « Parcours n » + sous-choix Pédagogique / Automatique, sans répéter le nom de l'appareil. IMPLÉMENTÉ (9b6495d). Reste : scénarios pédagogiques en tête du menu SIMULATEUR.
- NUAGES-HORIZON-01 — Limite droite entre nuages et sol par temps couvert. CORRIGÉ (3492dbf) : nappes jusqu'à 220 km, brume grise commune sous plafond.
- NUAGES-FORMES-01 — Cumulus aux formes artificielles. AMÉLIORÉ (3492dbf) : textures calculées. Reste : volume réel (nuages volumétriques) hors de portée du rendu actuel.
- RAFALE-VERRIERE-01 — Têtes au-dessus de la verrière. CORRIGÉ (3492dbf).
- RAFALE-MONTEE-01 — Parcours n° 2 montée rapide à haute altitude. IMPLÉMENTÉ (1e66578).
- KOUROU-01 — Base de Kourou et lancements de fusées : proposé en projet séparé (comme COCKPIT OCEAN SCHOOL), en partageant le globe, l'atmosphère et le ciel. NON COMMENCÉ, décision de l'auteur attendue.

## Ajouts du 21/12/2026 (soir)
- GILET-01 — « Gilet de sauvetage dans les situations correspondantes, sur tous les parcours » (auteur, 21/12 17:18) : IMPLÉMENTÉ, TESTÉ (A320). Tous les occupants articulés de l'avion l'enfilent quand DITCHING est sur ON, quand tous les moteurs sont arrêtés au-dessus de l'eau (> 50 ft), et après un amerrissage (gonflé). Dégonflé à bord, conformément à la consigne. Pilote du Rafale M : gilet porté en permanence au départ du porte-avions [ESTIMÉ]. Passagers en silhouette (éloignés) : sans gilet.
- N722BD-01 — Étude N722BD (Learjet 60), fichier fourni par l'auteur le 21/12 : intégrée telle quelle dans `frontend/etudes/N722BD.html`, ouverte depuis la carte « N722BD · Learjet 60 » des reconstitutions et le lien « Étude N722BD ↗ » du bas de l'écran ; intégrée aussi à la version autonome (ouverte depuis un Blob). Audio du vol : en attente du fichier de l'auteur.

## Ajouts du 21/12/2026 (nuit)
- LJ60-PARCOURS-01 — Quatre parcours Learjet 60 au format COCKPIT SCHOOL (ordre de l'auteur « 2 → 1 → 4 puis 3 ») : 1 Austin → North Eleuthera (route de l'étude N722BD, vol normal), 2 Austin → Palm Beach, 3 Teterboro → Palm Beach, 4 Le Bourget → Nice (`learjet.ts`). Pistes OurAirports [RÉFÉRENCÉ]. Stationnement près de la piste, roulage simplifié, bâtiment d'aviation d'affaires générique [SIMULÉ], escalier intégré à la porte, passagers et pilotes articulés. IMPLÉMENTÉ, TESTÉ (lancement des 4, captures). Limites : pas de contours OSM de ces aérodromes (bâtiment générique), fréquences ATC de ces terrains non renseignées (repli du moteur), METAR d'exemple [ESTIMÉ].
- AEROPORTS-02 — Six aéroports ajoutés au bloc Aéroports (KAUS, KPBI, MYEH, KTEB, LFPB, LFMN). IMPLÉMENTÉ. Constat : la page affiche « ft » mais l'altitude de `data/airports.json` est en mètres (ex. FMEE 20) : À CORRIGER.
- PERSO-01 — « Les membres ne doivent pas bouger follement » : mesuré (mains jusqu'à 0,65 m en 0,1 s chez des passagers assis immobiles) ; cause : la résolution des postures change d'appui d'une image à l'autre. Corrigé en partie : appui gardé 4 s, changement seulement s'il est nettement meilleur, vitesse angulaire des membres limitée (2,5 rad/s). Après : 0,05 à 0,34 m en 0,1 s (deux mains cumulées). EN COURS (collisions non résolues en 5 passes).
- PERSO-02 — Têtes qui traversent le siège en position de sécurité : penchée limitée selon le pas des sièges (économique ≈ 0,76 m). IMPLÉMENTÉ, non capturé.
- GILET-02 — Gilet réaliste : deux chambres avant, col, bretelles, sangle et boucle, poignées rouges, embouts, bandes réfléchissantes ; plat à bord, gonflé après amerrissage ; porté sur la poitrine (il était dans le dos, avant inversé). IMPLÉMENTÉ, capturé.
- MASQUE-02 — Masques à oxygène : coque arrondie, raccord, sac réservoir, élastique (au lieu d'un cylindre). IMPLÉMENTÉ, capturé.
- REALISME-01 — « Tous les véhicules, aéronefs, pistes, bâtiments, personnages réalistes, aucune forme rectangulaire ou géométrique » (auteur, 21/12 20:40). À PLANIFIER par lots (tracteur de repoussage, véhicules de piste, bâtiments, modèles d'aéronefs dont le nez du Learjet 60) ; import de modèles libres autorisé (LICENCES_MODELES_3D.md). NON COMMENCÉ.
- PHYSIQUE-01 — « Tout objet doit respecter les lois physiques » ; CRASH-01 — « un aéronef qui s'écrase sans formation géométrique (débris) ». NON COMMENCÉS.
- VITRES-LJ — Vitres du poste du Learjet 60 transparentes en vue extérieure (capture de l'auteur : pare-brise noir). À VÉRIFIER : le seuil de transparence de hublots.ts dépend de la distance (≈ 57 m pour le Learjet).
- THEME-01 — Interrupteur ( O ) thème sombre / thème clair (auteur, 22/12 21:30), à gauche du drapeau, sur toutes les pages et dans le simulateur (thème « Clair » du moteur, retour au thème sombre choisi avant). IMPLÉMENTÉ, testé (site, menu du simulateur, retour au sombre), capturé. Reste : écran de vol et blocs encore sombres (bandeaux Introduction / Académie du menu) à reprendre.
- ETUDE-02 — « Ouvrir l'étude ↗ » ne s'ouvrait pas dans un aperçu d'application (nouvel onglet bloqué). Version autonome : l'étude s'ouvre alors dans un calque plein écran avec « ✕ Fermer l'étude ». IMPLÉMENTÉ, testé (fenêtres bloquées : calque, barre PRO, 19 rubriques, fermeture).
- FAA-PANNEAU-01 — Panneau « Incidents FAA — leçons des accidents » dans le menu du simulateur, sous les Scénarios (auteur, 22/12 21:36) : 86 cartes, filtres par thème, « Fiche et leçons » (fiche HISTORY) et « FAA ↗ ». IMPLÉMENTÉ, testé (86 cartes, filtre 15, ouverture de la fiche).
- COCKPIT2D-01 — « Apparence des cockpits réaliste en 2D pour tous les aéronefs » (auteur, 22/12 21:32, capture du poste A320 3D avec bandeau SPD/HDG/ALT/VS). À FAIRE, appareil par appareil ; observé : écrans de la planche 2D noirs sur les captures du 22/12 (à vérifier d'abord).
- SCN-FEU-01 — Scénario fictif : feu de batterie (ordinateur portable) en soute, avec les procédures réelles (auteur, 22/12 21:35). À FAIRE.
- SCN-COH-01 — Cohérence situations / procédures / visuel avec les incidents : feu et fumée sur le moteur en cas d'incendie moteur, fumée dans l'avion pour un feu cabine, etc., selon chaque cas (auteur, 22/12 21:35). À FAIRE (audit des scénarios existants d'abord).
- SCN-SURETE-01 — Scénarios : bagarre à bord ; déroutement obligatoire ; interpellation du forcené (auteur, 22/12 21:35). À FAIRE.
- NAV-01 — Menu ENTRÉE · COURS · SIMULATEUR · CONTACT · CONNEXION ; ADMIN en pied de page (auteur, 22/12 21:45). IMPLÉMENTÉ, testé (e2e_acces 24/24 et e2e_admin 36/36 après mise à jour de leurs attentes, décision citée dans les tests).
- ENTREE-01 — Page ENTRÉE avec l'introduction au projet ; hors connexion, la présentation publique reste en tête. IMPLÉMENTÉ.
- SUGG-01 — CONTACT : espace suggestions (améliorer, ajouter, supprimer, signaler, autre). Prénom et e-mail seulement. Serveur : table `suggestion` (migration Version20261222210000), POST /api/suggestions ouvert et limité (10 par heure et par adresse), lecture GET /api/admin/suggestions (Admin). Hors ligne : texte prêt à copier. IMPLÉMENTÉ ; testé côté site ; tests serveur écrits (SuggestionControllerTest), exécutés seulement par la CI (Packagist inaccessible ici).
- NOTE-01 — Aucune note aux élèves : le score des exercices devient « n bonne(s) réponse(s) sur N — pour vous seul ». IMPLÉMENTÉ. Décision de l'auteur : une version PRO payante sera décidée (ou non) plus tard ; rien n'est fait en ce sens.
- COURS-RUB-01 — COURS classé en rubriques (auteur, 22/12 21:54) : Préparatoire (cours préparatoire, mon parcours de préparation, préparation scientifique, test de niveau, Académie, introduction), Météorologie, Géologie (aucun contenu rédigé : annoncé « en préparation »), Mathématiques (cours 02, cours complet des calculs, liens maths/météo, mathématiques du pilote, calculs sans aide), Histoire de l'aviation (HISTORY), Médecine aéronautique, Aéronautique (documents, physique du vol, Atelier des systèmes, QCM), Outils (calculatrice et formules, mes notes — bloc-notes persistant, lecteur PDF), Documents annexes (annexes, glossaire). IMPLÉMENTÉ, capturé.
- SIM-MENU-02 — Menu du simulateur : introduction, test de niveau, Académie, Atelier et QCM retirés (lien vers COURS) ; titres « Choix du moment du vol — heure de départ » et « Choix de l'aéronef — un clic lance le parcours » ; ligne directrice de chaque appareil dans sa boîte ; « Missions et vols libres » en bloc séparé repliable sous Scénarios (auteur, 22/12 21:45-21:48). IMPLÉMENTÉ, testé (9 boîtes, 9 lignes, 169 repères), capturé.
- GEOLOGIE-01 — Cours de géologie demandé : contenu à rédiger (aucune source fournie). À FAIRE.
- ENTETE-01 — Interrupteur de thème dans l'en-tête (auteur, 22/12 22:07) : sur PC à gauche du menu ; sur téléphone, interrupteur à gauche, COCKPIT SCHOOL au centre, drapeau à droite, menu dans un panneau vertical ouvert par « ☰ Menu » (refermé au changement de page). IMPLÉMENTÉ, testé (e2e_acces 24/24, e2e_admin 36/36 ; attente du test admin adaptée au panneau fermé), capturé.
- ENTETE-02 — Téléphone (auteur, 22/12 22:13) : « ☰ Menu » à gauche, COCKPIT SCHOOL au centre sur deux lignes, drapeau rond à droite ; l'interrupteur de thème est dans le panneau du menu (les deux interrupteurs restent d'accord). IMPLÉMENTÉ, testé (e2e_acces 24/24, e2e_admin 36/36), capturé.
- METEO-BTN-01 — Bouton « 🌦 Météo · incidents » placé dans les parcours du menu (avec le moment du vol, avant « Choix de l'aéronef ») au lieu de flotter par-dessus le menu ; en vol, place habituelle (auteur, 22/12 22:50). IMPLÉMENTÉ, testé (position, ouverture du panneau, en vol), capturé. e2e_meteo_coherence 7/7 ; e2e_incidents 32/33 puis 33/33 au second passage : le contrôle radar « cumulus à croissance explosive » dépend du temps de rendu (instable en 3D logicielle).
- ATELIER-01 — « Atelier des systèmes doit mener directement à l'atelier » (auteur, 22/12 22:55, capture de l'atelier 777) : la carte de COURS y menait déjà (vérifié site et version autonome) ; la ligne du menu du simulateur menait à COURS : elle ouvre désormais directement l'Introduction, le Test de niveau, l'Académie, l'Atelier des systèmes et les QCM. IMPLÉMENTÉ, testé.
- AVL — Directive GO_AUDIO_VISUAL_TESTS_PRO enregistrée (22/12 23:07), registre `docs/pro/REGISTRE_AUDIO_VISUAL_LAB.md` (24 lignes, aucune cochée). Fichier reçu tronqué au § 26.
- PARCOURS-RUN-01 — « Parcours Paris ↔ La Réunion invisibles » (auteur, 23/12 04:59) : ils existaient dans le bloc Missions mais pas dans la boîte de l'appareil. Chaque boîte d'appareil liste désormais tous ses parcours et vols (777 : 10 ; A350 : 6 ; etc.) et les lance. IMPLÉMENTÉ, testé (Air France 777 CDG → La Réunion lancé depuis la boîte). Constat sur les données réelles (recherche du 23/12) : Corsair exploite uniquement des A330neo (pas d'A330neo dans le simulateur) ; aucun A320 ne relie Paris à La Réunion (distance hors de portée). Les vols « A350-900 Paris ↔ La Réunion » ne portent pas de compagnie : à rattacher à un exploitant réel (French bee opère des A350 depuis Orly). DÉCISION DE L'AUTEUR attendue.
- REEL-100-01 — Principe PRO (auteur, 23/12 04:59) : aéroports et aéronefs réels dans 100 % des parcours. À AUDITER parcours par parcours.
- BARRE-BOUTONS-01 — Tous les petits boutons flottants dans une barre, détachable ou en bloc (auteur, 23/12 04:59). À FAIRE.
- GEOLOGIE-01 (précisé) — Cours « Géologie pour l'aéronautique » (`frontend/src/cours/geologie.ts`, `#/cours/geologie`) : 5 parties, 20 chapitres — le sol comme matériau (familles, granulométrie ISO 14688-1, Mohr-Coulomb, eau et gel) ; l'avion sur le sol (pression des pneus, résistance au roulement et facteurs UK CAA, adhérence et aquaplanage, chaussées et ACR-PCR depuis le 28/11/2024) ; terrains un par un (herbe, sable avec l'exemple de Barra, argile et labours, marécages, neige et glaciers, lacs salés, gravier et latérite, choix d'un terrain d'atterrissage forcé) ; géologie et sécurité (volcans : BA 009, KLM 867, Eyjafjallajökull ; relief et altiports ; sols sous les aéroports ; sable et poussière en vol) ; synthèse et exercices. Sources vérifiées le 23/12/2026, valeurs [RÉFÉRENCÉ]. IMPLÉMENTÉ, affiché sans erreur.
- AVL-PSY-01 — Tests psychotechniques, d'attention et de concentration avec résultats en fin de session pour chaque élève (auteur, 23/12 05:03). COGNITIVE LAB, lot 2 : Stroop, 2-back, go/no-go, barrage, empan de chiffres, session complète (5 exercices) et bilan de fin ; résultats personnels sur l'appareil, sans norme ni aptitude. IMPLÉMENTÉ, testé (e2e_labo 38/38).
- COMPRIS-01 — Dans tous les parcours, à chaque étape : [✓] compris / [✗] pas compris ; à la fin d'un parcours, rapport des notions non comprises avec renvoi vers les cours ; si toujours pas compris : demande d'éclaircissement (espace suggestions, nature « Demande d'éclaircissement », message prérempli) → l'auteur ajoute de la matière (auteur, 23/12 05:03). IMPLÉMENTÉ (`legacy-ext/compris.ts`, page COURS › Outils › Mes notions à revoir), testé sur A320, 777, Learjet 60 et C172 (barre présente, rapport en fin de parcours, demande préremplie, page des notions). Le renvoi vers les cours se fait par phase d'étape (documents, calculs, atelier, QCM, physique, météo, mathématiques) : un renvoi plus fin, étape par étape, reste à faire. Pour l'élève seul, aucune note.
