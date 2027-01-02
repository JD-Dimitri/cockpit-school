# BILAN_BASCULE_HORS_LIMITE — 02/01/2027, midi (Europe/Paris)

## BASCULE DU 01/01/2027, 18:16 (à lire en premier)

- **Projet** : COCKPIT SCHOOL – PLANE SIMULATOR.
- **Dépôt** : JD-Dimitri/cockpit-school, **public** (vérifié ce soir).
- **Branche GitHub** : `pro/fondations-pedagogie`, dernier commit distant `f7eee84` (envoyé le 02/01 à 10:00). Pull Request n° 5 ouverte, non fusionnée.
- **Branche locale** : `recuperation/version-31122026`. Dernier commit : `git log -1`. Les commits faits après `f7eee84` **ne sont pas sur GitHub**.
- **Pour reprendre ailleurs** : récupérer `COCKPIT_SCHOOL_COMPLEMENT_01012027.bundle`, puis, dans un clone à jour : `git fetch COCKPIT_SCHOOL_COMPLEMENT_01012027.bundle pro/fondations-pedagogie:reprise-01012027`. Ne pas repartir de `bbe69ac` seul : il manque tout le travail du 31/12 et du 01/01.
- **État Git** : arbre propre, aucune divergence (GitHub n'a rien de plus).
- **Environnement** : session distante, ACTIF. Autres comptes : À VÉRIFIER. REINIT. : date non connue.

### 02/01/2027, matin : à lire en premier
- **CI de `f7eee84` : ÉCHEC** (interface, trois groupes de vols, alerte CodeQL). Causes et corrections, **locales, pas encore contrôlées par la CI** :
  - en-tête : sans la police étroite, les onglets passaient sous le drapeau. Vrai défaut ; l'en-tête se resserre s'il déborde (`App.tsx`) ; 229/229 ;
  - CodeQL, `glossaire.ts` : un seul « | » remplacé. Corrigé ;
  - `e2e_corps_poste.py` mesurait un sourcil masqué, et le guide replaçait l'avion au sol. Essai corrigé ; neuf appareils passent, Rafale toujours non contrôlé ;
  - `e2e_survol.py` ignorait que la ligne GPS est cachée à l'ouverture. Corrigé ; passe sur a320, lj60, c172 ; les six autres sont à relancer ;
  - `e2e_retour_tous.py` : leçons d'Étrépagny reconnues comme étapes en vol.
- **Sources (10:26, 10:28)** : 39 références de plus (755), thème « Porte-avions et aéronavale » ; `docs/pro/RECHERCHE_02012027.md` (faits, désaccords, corrections à faire, licences). YouTube et ses commentaires n'ont pas pu être lus. Le dépôt n'a pas de licence.
- **Pont d'envol** : tenues aux couleurs françaises (barres noires à dessiner) ; brins nommés Athéna, Aphrodite, Andromède.
- **En-tête et Retour (11:55)** : en-tête fixe sur téléphone ; Retour dans la page, flèche ↓ pour le placer avant le pied de page, choix gardé.
- **Commandant (11:55)** : traits généraux de l'auteur (crâne rasé, barbe poivre et sel, peau mate claire, sans lunettes), `avatar.ts`. Photos absentes du dépôt. **Copilote (12:21)**, avec l'accord de la personne : cheveux ras gris, barbe courte blanche, peau mate. Les deux pilotes sont les mêmes dans le poste, à pied et sur Rafale.
- **Toute la flotte (12:23)** : encyclopédie portée de 581 à 652 : 31 lanceurs, 24 engins spatiaux, 16 drones ; 18 fiches avec caractéristiques sourcées (`tools/registre/caracteristiques.json`). Ce sont des fiches : aucun n'est en 3D ni pilotable.
- **Kourou et NASA (12:27)** : page `#/cours/bases`, deux bases, fusées à l'échelle, sources. Pas encore en 3D. Suite : les deux sites en 3D, puis un décollage d'Ariane 6 à observer.
- **Maintenance (12:31, 12:32)** : bouton en tête de `#/admin`, message et date de retour facultatifs ; page `Maintenance.tsx` (7 langues, 3 thèmes, clair et sombre), affichée aussitôt à l'administrateur et en 30 s au plus aux visiteurs, qui se rouvre seule. Côté serveur, l'API répond 503 sauf à ROLE_ADMIN. L'état est dans `backend/var/maintenance.json` : **ne pas vider `var/` pendant une mise en ligne**. `e2e_maintenance.py` 23/23 ; essais PHP écrits mais **pas encore exécutés** (paquets inaccessibles ici), à lire en CI. Aperçu seul : `node tools/apercu/maintenance.mjs SORTIE.html`.
- **Décision de l'auteur (12:31, 12:32)** : l'aérospatiale se fait DANS Cockpit School, avec le même moteur ; les bases jouent le rôle du porte-avions ; puis histoire et vols marquants, jusqu'à Artemis. Chantier long (un an ou plus).
- **Centres spatiaux vus du ciel (13:01)**, `legacy-ext/centresespace.ts` : 19 lieux, repère au vrai point GPS dans le poste et en vue extérieure, distance, temps avant le passage, annonce une fois par vol, carte satellite. Respecte l'horizon et le bouton 🏷. `e2e_centresespace.py` 14/14 (PC et format téléphone). Vol d'essai : Learjet Teterboro → Palm Beach (Kennedy à 11 km, Wallops à 33 km, Goddard à 167 km). Aucun New York – Paris ne passe près d'un centre américain. Onze positions [À CONFIRMER]. Textes en français seulement. Pas sur la carte dessinée.
- Pas relancés après ces changements : `e2e_bord`, `e2e_pont_rafale`, `e2e_aeronefs` et la suite des essais d'interface. `e2e_mobile.py` (hors CI) : un échec, « son relancé au toucher », cause non cherchée.
- **Prochaine action** : accord pour envoyer les commits, puis lire la CI.

### Fonctionnalités réalisées (01/01)
1. Version du 31/12 reconstruite ; en-tête PC et téléphone ; wronskien ; corrections protégées ; visages validés ; hôtesses et stewards (détails plus bas).
2. Drapeaux du téléphone à la verticale, refermés seuls après 5 s sans choix (16:59).
3. **Checklist (17:59)**, `legacy-ext/checklist.ts` : toucher une ligne fait l'action. « Moi-même » montre la commande et réduit la liste en bandeau ; elle se coche seule. Seule la croix ferme. Claire en thème clair. En vol libre, une étape qui déplacerait l'avion au sol est refusée en l'air.
4. **« PLANE SIMULATOR » sous COCKPIT SCHOOL** sur téléphone (18:00) ; **écusson rond**, fond de la couleur du thème (18:04).
5. **Rafale dans toutes les listes (18:02)** : `data/aircraft.json` (10 appareils), `data/missions.json` (8 vols), page Appareils, page Vols, atelier des angles. Cause : ces fichiers venaient du moteur d'origine, qui ne connaît pas le Rafale. `tools/extract_data.py` le garde désormais.
6. **Chargement du simulateur clair en thème clair (18:03)**, `legacy-ext/direct.ts`.
7. **« Contexte graphique perdu » (18:03)**, `legacy-ext/contexte.ts` : le vol se met en pause, l'image revient seule en définition un peu réduite, le vol reprend. Après 8 s sans retour : bouton « Recharger ». La mémoire d'un vol quitté est rendue aussitôt.
8. **Pilotes du Rafale emportés vers la mer (19:52)** : le navire avance à 15 kt et emportait l'avion, mais le repère des personnes à pied restait fixé à la mer (mesuré : 408 m derrière l'avion). Il suit désormais le navire (`passerelle.ts`). Les pilotes, en combinaison de vol, passent devant le nez et entrent par la porte arrière de l'îlot (`acces.ts`, `porteavions3d.ts`). Moteurs coupés avant la descente (`sortie.ts`). Deux officiers d'appontage étaient au-dessus de l'eau : bord gauche contrôlé aussi (`porteavions.ts`). Plus de message « sillage » sur une base navale, sur le porte-avions ou après l'atterrissage (`ecole.ts`). Essai : `tests/e2e_pont_rafale.py`, 8/8.

9. **Engins de pont et îlot en détail (22:25)**, `legacy-ext/engins.ts` : tracteurs, véhicules d'incendie, chariots, barres, portes étanches, lances, prises d'air, coffrets, descentes d'eau, échelle à crinoline. Sources et estimations : `docs/pro/SOURCES_ENGINS.md`. Véhicule d'incendie français : aucune photo trouvée, estimé d'après le P-25 américain. Rien n'est dessiné au-delà de 600 m.
10. **Casque de l'équipe de pont** : ajusté à la tête mesurée (l'ancien cachait les yeux). Un maillage partagé au lieu de 18 pièces par marin.
11. **Visages de l'équipe de pont (22:49)**, `porteavions.ts` et `visages.ts` (`uMar`, `uIris`) : formes validées inchangées ; varient peau, iris, yeux bridés, lèvres, oreilles, cheveux ras ou crâne rasé. Un marin sur trois est une femme. 60 combinaisons différentes sur 60.

12. **Intérieur du porte-avions à pied (02/01, 00:02 et 00:05)**, `legacy-ext/bord.ts`, `bordmeubles.ts`, `bordrendu.ts` : huit étages et le pont d'envol, 163 espaces dont 113 locaux meublés, 193 portes qui s'ouvrent, 13 échelles, plan, guide à pied ou accès direct, équipage aux visages validés. Entrée : ⚓ Porte-avions, « Entrer par la porte de l'îlot » (mission Rafale). Plan et aménagement ESTIMÉS : `docs/pro/SOURCES_BORD.md`. Chaufferies et soutes non représentées. Un local n'est construit que lorsqu'on va le voir. Anciens murs du hangar et de la passerelle aviation gardés en secours dans `porteavions.ts`.

### Tests exécutés ce soir
- `e2e_bord.py` 17/17 : les 113 locaux atteints en marchant (environ 3,9 km), sans traverser de cloison ni de meuble ; PC et format téléphone. Pas essayé sur un vrai téléphone.
- Après les points 9 à 11 : `e2e_engins.py` 13/13 (PC et format téléphone), `e2e_pont_rafale.py` 8/8 (durée d'attente portée de 90 à 150 relevés : rendu plus lent sans carte graphique), `e2e_rafale3d.py` tout passe, `e2e_visages.py` a320 9/9. Coût des engins : environ 12 % du temps d'image, mesuré en rendu logiciel, pas sur un téléphone.
- Construction et types : réussis. Scanner du code : 177 modules couverts.
- `e2e_entete.py` 201/201 ; `parity_flight.py` 22/22 ; `securite.mjs` 3801/3801 ; `organisation.mjs` 39/39.
- Contrôle court, Cessna 172, vol libre, format téléphone : ligne touchée = faite, liste ouverte ; « Moi-même » puis case cochée seule ; perte d'image provoquée, retour en 6 à 8 s, vol repris ; 8 vols Rafale affichés ; aucune erreur JavaScript.

### Non testé, à ne pas annoncer comme validé
- Checklist en parcours guidé, sur ordinateur et sur les neuf autres appareils ; anciens essais (`e2e_commandes_cours.py`, `e2e_mobile.py`, `e2e_tour.py`, `test_cours_vol.py`, `e2e_attente.py`) à relancer.
- Chargement clair : code en place, pas encore vu en image.
- Perte d'image : simulée, pas vérifiée sur le téléphone de l'auteur. La cause exacte sur son appareil n'est pas prouvée (vol mesuré ici : environ 92 Mo de textures et de formes).
- PHPUnit (test passé à 10 appareils) et migration `Version20270101150000` : en CI, après l'envoi.
- `e2e_accueil.py` a320 : un échec connu, « en vol, porte fermée » (`S.onGround` redevient vrai), cause à trouver.

### Résultats CI
Sur `bbe69ac` : CI et Sécurité réussies (branche et Pull Request). Rien n'a tourné sur les commits locaux.

### Travaux restants, dans l'ordre
1. Essai permanent `tests/e2e_checklist.py` : Cessna libre, A320 guidé, téléphone et ordinateur ; puis les anciens essais ci-dessus.
2. Téléphone, capture de 18:03 : le bouton ☑ couvre la fiche du vol, et le message « Sillage » passe par-dessus elle et par-dessus le panneau ouvert (`mobile.ts`, `ecole.ts`).
3. Checklist : « ouvrir l'étape » ne mène à rien en vol libre (`equipage.ts`).
4. Traduire les nouveaux textes (Faire, Moi-même, Toute la liste, messages de l'image perdue).
5. Commandant et copilote d'après les photos à venir.
6. Lots 5 à 11 de la directive du jour : « Difficultés rencontrées », mains et collisions, comportements, longs vols, preuves visuelles, autres aéronefs.
7. Traductions complètes, Concorde, U-2, référencement, comptes, maintenance. Blender seulement au signal `GO_BLENDER_IMPLEMENTATIONS`.
8. Intérieur du porte-avions : pas encore de sons, d'équipage qui marche dans les coursives, de passage à pied par les ascenseurs ni de traductions. Objets restant à détailler avec l'atelier `engins.ts` : hangars d'aéroport et des hélicoptères, passerelle d'embarquement, bagages. Aucun véhicule de service (citerne, tapis à bagages, camion-repas) n'existe encore autour des avions de ligne. Ordinateur : les boutons CAMÉRA et PORTE-AVIONS couvrent le panneau du guide, CHECKLIST couvre la fiche du vol.

### Blocages
Envoi sur GitHub : dépôt public, accord de l'auteur attendu.

### Décisions attendues
Accord d'envoi, ou dépôt rendu privé ; photos du commandant et du copilote, avec l'accord de l'ami ; visages d'enfants ; place de Démo et d'Inscription ; correction après le STOP ; durée des exercices ★ ; L'Équipe ; règles de publication des difficultés ; règle « Expressions faciales : développement arrêté ».

### Prochaine action concrète
Écrire `tests/e2e_checklist.py`, le passer en parcours guidé sur l'A320, puis corriger la superposition du bouton ☑ et de la fiche du vol.

### JP et JPGLOB
JP des demandes de 17:59 à 18:04 : 75 % [ESTIMÉ] (écrites et vues sur un appareil ; généralisation non testée). JP de la directive du jour : environ 45 % [ESTIMÉ].
JPGLOB : non recompté. Dernier chiffre écrit : 68 % [ESTIMÉ], le 29/12 ; ne pas le reprendre sans nouveau décompte.

---

- **Projet** : COCKPIT SCHOOL – PLANE SIMULATOR (PRO). **Dépôt** : JD-Dimitri/cockpit-school. **Branche** : `pro/fondations-pedagogie`. Aucune fusion dans main, aucun déploiement.
- **Dernier commit** : voir `git log -1` (ce bilan). Commits de la soirée : 9bbc84e, f49dbe3, 2b30f1a, 568ebf1, 7a08dac, 8417643. **CI** : à vérifier dans GitHub Actions (l'API GitHub n'était pas accessible depuis l'environnement de travail).
- **Environnement** : session dans le navigateur (dépôt cloné dans un espace de travail distant). Statut : ACTIF.
- **Demande** : lot correctif n°02 (`docs/pro/directives-20122026/08_LOT_CORRECTIF_02.md`, `08b_COMPLEMENT_3D_STRUCTURE.md`). Registre : `docs/pro/OBS_REGISTRE.md`.
- **Version autonome remise** : COCKPIT_SCHOOL_PRO_20122026_v4.html (construite sur f49dbe3). La v3 de l'auteur était plus ancienne que le dépôt (5 modules en moins) : rien n'a été repris d'elle.

## REPRISE DU 01/01/2027 (journée, détails)

Branche locale `recuperation/version-31122026`, issue de `pro/fondations-pedagogie` (`bbe69ac`, sur GitHub). **Pas encore poussée** : le dépôt est public, l'auteur doit donner son accord.

### État Git
- La version du 31/12 (`05d625e`) reste dans une session inaccessible (limite atteinte). Elle a été **reconstruite** à partir du fichier HTML autonome de l'auteur : 8 écarts sans importance sur 4 127 déclarations comparées. Il n'y a plus de `git bundle` à attendre.
- Commits locaux : `6c23c22` (reconstruction), `9081b26` (en-tête), `566bd0b` (wronskien), puis visages et lumière de la cabine.

### Fait
- **En-tête** : logo avec un A320 (`components/Logo.tsx`), ENTRÉE, L'ÉQUIPE, COURS, SIMULATEUR, CONTACT, CONNEXION, puis thème, haut-parleur, drapeau. Démo et inscription sont en pied de page.
- **Haut-parleur** (`components/SonToggle.tsx`) : un seul état pour le site, coupé à chaque arrivée, jamais mémorisé. Rouge barré, puis vert. La vidéo et le bruit du thème le suivent ; le simulateur garde ses réglages.
- **Drapeaux** : en ligne sur PC, à la verticale sur téléphone.
- **Wronskien** (`pages/Wronskien.tsx`, `cours/chapitres/`) : six parties, laboratoire, huit exercices. Modèle pour les autres chapitres, à valider par l'auteur avant de généraliser.
- **Corrections protégées** : réponses, indices et corrections dans `backend/content/exercices/` ; l'heure est celle du serveur (`Learning/ParcoursExercice.php`, `Controller/ExerciseController.php`, table `exercise_attempt`). Durées et règles réglables dans `regles.json`. **Tant que le dépôt est public, ces fichiers sont lisibles sur GitHub.**
- **Visages** : sourcils peints, contour des yeux sans cerne, lèvres naturelles, barbe rasée adoucie, peaux foncées plus lisibles (`visages.ts`, `humains.ts`).
- **Visages validés par l'auteur (15:17)** : seuls modèles autorisés pour les passagers ; règle et image dans `docs/pro/GO_REALISTIC_SHAPES.md`. Enfants : pas encore montrés à l'auteur.
- **Hôtesses et stewards (16:07)** : sept membres fixes tirés des visages validés (`humains.ts`, `PNC`) ; uniforme dessiné dans le tissu (`VESTE`). Commandant et copilote : l'auteur va donner sa photo et celle d'un ami. Décrire des traits généraux, ne jamais mettre les photos dans le dépôt.
- **En-tête, images de l'auteur (15:54 et 16:05)** : PC sur une ligne, onglet CONNEXION séparé de l'état du compte ; téléphone : épaulette dans un cercle (`Epaulette.tsx`), nom, drapeau ; thème, couleurs et son dans le panneau.
- **À ne pas oublier** : ne jamais exporter `THREE_PATH` avant `node build.mjs`, la construction échoue. Debout dans l'allée, l'observateur arrête les gens qui marchent (`moncorps.ts`) : dans les essais, mettre `__PS_MOI__.mode='libre'`.
- **Lumière de la cabine** : le soleil traversait le fuselage et brûlait les vêtements clairs. Corrigé (`cabine.ts`, `CB.toit`).

### Essais
À lancer après toute retouche : `tests/wronskien.mjs`, `e2e_wronskien.py`, `e2e_entete.py`, `e2e_visages.py`, `tools/visual_qa/passagers.py` (planche du 777), `tools/visual_qa/visages.py` (planche de douze visages).
**Non exécutés** : PHPUnit et la migration `Version20270101150000` (ni composer ni MySQL ici) ; ils tourneront en CI après l'envoi. `e2e_auth_pdf.py` s'arrête au même endroit qu'avant ce travail, il est périmé.

### Reste à faire
Mains dans le vide et contre les cuisses, cravates, cheveux dans les appuie-tête, sièges flottants rangée 58 du 777 ; gestes et longs vols ; page publique « Difficultés rencontrées » ; traduction du chapitre et de L'Équipe ; généralisation aux autres appareils ; Blender au signal `GO_BLENDER_IMPLEMENTATIONS`.

### Décisions attendues
Accord pour pousser (dépôt public ou privé) ; place de Démo et d'Inscription ; texte et membres de L'Équipe ; place du choix de design ; correction après le STOP ; durée des exercices ★ ; règles de publication des difficultés ; règle « Expressions faciales : développement arrêté » d'`AGENTS.md`.

## LOT DU 29/12/2026, 00:31 → 03:00 — VISAGES VIVANTS ET INTERACTION AUGMENTÉE (à lire en premier)

Branche `pro/fondations-pedagogie`. Le dernier commit est celui qui contient ce paragraphe.

### Réalisé
- **Visages** (`legacy-ext/visages.ts`) : femmes et enfants adoucis ; tête d'enfant refaite ; paupières ; sourire, rire, peur, inquiétude, surprise, tristesse selon la situation (secousses, urgence, film, conversation, accueil, atterrissage).
- **Une personne reste la même de loin et de près** : silhouette et teintes tirées d'une seule table (`humains.ts` : `formeDe`, `teintes`), couleurs par personne pour les modèles figés (`cabine.ts`).
- **Mouvements** (`legacy-ext/vie.ts`, `__PS_MVT__`) : la pose assise effaçait tout mouvement. Tête, souffle, tenue des bras, gestes ; les personnes éloignées bougent aussi.
- **Nuit** : dormeurs aux yeux fermés, plaid visible aussi de loin, une partie des adultes entièrement couverts.
- **Interactions** (`legacy-ext/interactions.ts`, `__PS_INTER__`) : un pilote sort du poste, mange, revient ; vol long : repos allongé, pilote de renfort ; horaires ; plateaux servis passager par passager ; tablettes ; toucher : portes et robinets des toilettes, chasse d'eau, fours, cafetières, casiers, chariots, coffres, dossiers, tablettes, écrans ; soute ou coffre à bagages.
- **Toilettes** : porte verrouillée, personne cachée ; seul le lavage des mains et du visage est montré. Choix volontaire : ni déshabillage ni scène intime (passagers enfants, site pédagogique).
- **Corrigé au passage** : sur les gros porteurs, l'hôtesse du chariot n'apparaissait jamais (graine négative).

### Repos des pilotes
Croisière moins 1 h 30, partagée en trois : 3 h 18 sur Paris-Réunion. Minimum réglementaire [RÉFÉRENCÉ, EASA CS FTL.1.205(c)] : 90 minutes de suite, 2 heures pour les pilotes qui feront l'atterrissage. Emplacement du poste de repos et échelle : [ESTIMÉ].

### Tests
`e2e_visages` 9/9 ; `e2e_interactions` 16/17 puis essai corrigé (mesure trop tôt), à revoir en CI ; `e2e_poste777` 14/14 ; `e2e_humains` 5/5 ; `e2e_corps_humain`, `e2e_accueil`, `e2e_imbrication` a320 : tout passe ; `e2e_personnage` 10/10 ; `e2e_cabine3d` 10/10. `e2e_vie_abord` : une attente datait d'avant les vraies toilettes (deux cabines au lieu de trois) ; corrigée, non rejouée.

### Reste à faire
Hublots à volet, liseuses et boutons d'appel des sièges ; portes de cabine à la main ; lever des voisins ; repos de l'équipage de cabine ; portes et sièges interactifs dans les petites cabines ; repas du Learjet. Puis la liste du 28/12 (radios et pilotes automatiques en volume, Rafale, 777, préparation, historiques, traductions).

### Prochaine action concrète
Relire la CI, puis validation à l'œil par l'auteur : cabine Paris-Réunion de nuit, boutons « Repas pilote », « Repos pilote », « Couchettes », « Soute ».

### JP et JPGLOB [ESTIMÉ]
JP du lot : 80 %. JPGLOB : 68 %.

## LOT EN COURS — 27/12/2026, 19:27 à 19:50 (demandes de l'auteur)

- **Fait** : ancienne liste du simulateur supprimée à la source (`legacy-ext/sansancien.ts`, fichier d'origine intact) ; chaque lien ouvre directement sa page (`legacy-ext/direct.ts`) et une page d'étude fermée ramène à la page d'où l'on vient ; l'introduction du moteur ne s'ouvre plus toute seule ; la page « Démarrer » est gardée. Thème 2 : orange devenu doré. Thème 3 « Noir et or, luxe » (site et simulateur), même effet d'encre. Essais : `tests/e2e_direct.py`, `e2e_aeronefs.py`, `e2e_encre.py`.
- **Organisation des pages validée par l'auteur (19:29)**, intégrée le 27/12 (`cours/organisation.ts`, essai `tests/organisation.mjs`). Ordre du COURS, du parking à la croisière : Étape préparatoire · Préparation supérieure (ex-Cours V, un bloc par matière, facultatif) · Histoire de l'aviation · D'hier à aujourd'hui · Aéronautique (documents du pilote, tour de contrôle, communications, physique, cours complet des calculs, ateliers, atelier des systèmes, QCM, encyclopédie) · Le vol de A à Z · Météorologie (avec le lien maths et météo) · Géologie · Mathématiques · Médecine · Cours 0 · Laboratoire · Cours I (brevet et reconversion en tête) · Cours II · Cours III · Documents annexes (avec l'encyclopédie).
- **Aussi validé** : « Parcours » devient « Vol » ; « Plan de vol » et « Parcours documentaire » réunis en « Documentation de vol » (deux onglets), dans COURS et dans le SIMULATEUR ; démonstrations dans ENTRÉE ; présentation courte de Vols, Missions, Aéronefs, Aéroports et Trafic réel en tête du SIMULATEUR ; Missions et Vols réunis ; ancien accueil et page « Impression » retirés ; PDF partout ; « Mes notes » et rapport à quatre choix (pas compris, à revoir, compris, acquis) en fin de chapitre ; calculatrice et formules partout où l'on calcule.
- **Fait dans ce lot** : accueil du COURS en phases (parking → croisière), « D'hier à aujourd'hui », entrée du SIMULATEUR, avant-goût dans ENTRÉE, Vols et Missions réunis, Documentation de vol en deux onglets, quatre choix et « Mes notes » en fin de chapitre, calculatrice en tête et en pied de page, impression PDF de chaque page, ancien accueil supprimé.
- **Défauts signalés par l'auteur à 20:00, corrigés** : le bouton « Le faire en simulation » ouvre l'appareil du cours (`tests/e2e_cours_sim.py`) ; crédits OpenStreetMap et bandeau « VOL SIMULÉ » posés à un endroit libre (`legacy-ext/sources3d.ts`).
- **Quitter un vol (20:02)** : « je reviendrai » ou « réinitialiser », puis boîte de reprise au retour (`legacy-ext/quitter.ts`, `tests/e2e_quitter.py`).
- **Pas encore fait dans cette organisation** : vols d'étude, calculatrice reliée à chaque document, présentation du mot « parcours » dans certains textes du moteur, traduction des nouveaux textes.
- **Demandé à 20:07, à faire** : VISION DÉVELOPPEUR (admin) : sélectionner un élément (bouton, avion, altitude, nuage), voir le code qui le crée, le colore et le fait agir, et sur un second écran les dossiers, les fichiers et leurs liens.
- **Vols d'étude dans COURS, absents du simulateur** : Toulouse → Rome (A320, exemple) ; Lyon → Marrakech (A320, guidé, météo fictive) ; Paris → Reykjavik (A330neo, seul, 12 passagers non présentés : calculs à refaire). Conditions marquées [FICTIF].
- **Salle de préparation** : plus de personnage, de marche, de porte ni d'aérogare ; table en gros plan, documents du vol déplaçables et côte à côte, chaque ligne expliquée au toucher, chaque résultat relié à ses documents ; même principe pour les check-lists et le suivi en vol. Commencer par le 777 Paris → La Réunion.
- **777, commandes (20:32 à 21:04)** : priorité de l'auteur, « chaque bouton doit donner le vrai résultat » et « tout modéliser, jusqu'au moindre fil ». 333 pièces à toucher, 325 commandes reliées, 8 voyants, aucune sans effet (`legacy-ext/commandes777.ts`, `tests/e2e_commandes777.py`). Onze pages de l'écran du bas. Panneau d'aide au toucher. Reste : contrôle à l'œil par l'auteur, textes à traduire, panneau 2D du plafond encore celui de l'Airbus dans les étapes guidées, fils et petites pièces à modéliser.
- **A320, A330neo, A350, commandes (21:20)** : A320 378 pièces (367 commandes, 11 voyants), A330neo 382 (371 et 11), A350 397 (386 et 11), aucune sans effet (`legacy-ext/commandesairbus.ts`, `tests/e2e_commandesairbus.py`). Avant : 219, 220 et 213 commandes actives.
- **Six autres appareils, à faire** : Learjet, C172, Rafale, R44, H125, S-76 ont 0 à 13 pièces à toucher en 3D ; leurs commandes en volume sont à créer. L'auteur (20:39) : 100 % des commandes de tous les aéronefs ; si c'est trop long, les premiers modélisés (777, A320, A330neo, A350), ce qui est fait.
- **Retours de l'auteur après essai de la version autonome (22:34 à 22:38), corrigés** :
  - *Étapes* : revenir en arrière relançait toute la mission (introduction, salle). L'appareil est remis en place sans relance (`legacy-ext/retouretape.ts`) ; après un accident, « Reprendre cette étape ». Essai `tests/e2e_retour_etape.py`.
  - *Voix et textes* : le texte s'affichait à l'entrée dans la file, pas quand la voix le disait ; les autres voix n'étaient pas écrites ; vues de l'extérieur, les conversations étaient écrites mais muettes. Un seul point commande les deux (`N.quand` dans `son.ts`). Sous-titres actifs par défaut. Essai `tests/e2e_voix_texte.py`.
  - *Accident* : sol brûlé posé sur le relief, débris découpés dans l'appareil (`legacy-ext/secours.ts`). Secours les plus proches du point GPS cherchés dans OpenStreetMap (Overpass, une requête, gardée), délai de route réel que l'on peut accélérer, véhicules modélisés dans Blender (`tools/blender/vehicules_secours.py`), équipes qui descendent et travaillent. Sans Internet : délai [ESTIMÉ], aucun lieu inventé. En mer : texte seul. Essai `tests/e2e_secours.py`.
  - *Bilan* : décision de départ (`legacy-ext/decision.ts`) : boîte « Vol non autorisé » avec les règles, et premier enseignement du bilan. « Réservoirs presque vides » se déclenchait à 50 kg pour tous les appareils : seuil relatif. Essai `tests/e2e_decision.py`.
  - *Reste* : contrôle à l'œil par l'auteur ; traduction de ces textes ; limites de vent [ESTIMÉ] à sourcer ; service Overpass non joint depuis l'environnement de travail (réponse simulée dans l'essai).
- **Règle « 10/1_proj_exc_chs_spec » (28/12, 07:38)** : toute demande vaut pour tous les vols, tous les appareils et le projet, sauf ce qui est propre à un aéronef ou à un vol (`AGENTS.md`).
  - *Appliquée au retour d'étape* : vols guidés, vols libres, exercices avec panne, dix appareils. Vols libres et exercices : état complet gardé au début de chaque phase puis remis ; bouton « Étapes » d'un vol libre = phases déjà volées. Rafale : remise en état sans relance. Une panne survenue plus tard ne revient plus à l'étape reprise.
  - *Contrôle* : `tests/e2e_retour_tous.py` lit la liste des vols dans le simulateur (30 guidés, 42 libres, 54 exercices). Travail CI « tous_les_vols », avec l'essai des secours pour les dix appareils.
  - *Exceptions* : examen blanc (aucun retour permis, par principe) ; vols historiques (on les regarde, sans accident ; le choix direct d'une étape y existe déjà).
  - *Corrigé aussi* : épave suspendue quand le relief détaillé arrivait après l'accident ; salle de préparation restée ouverte par-dessus un autre vol.
- **Cours « Boutons, manettes et écrans » (demandé le 28/12 à 08:23)** : `#/cours/commandes`, en Aéronautique, après « Les documents du pilote ». Dix appareils.
  - *Contenu* : ligne du vol ; cinq zones (1 plafonnier, 2 pylône, 3 côtés, 4 face aux pilotes, 5 pieds) ; fiche de chaque commande (encadré vert : quand, avec quel document et quel écran, deux gestes avant et deux après ; encadré rouge : quand ne pas y toucher, ce qui se passerait, ce qui protège, le pire) ; comparaison entre appareils ; check-list ↔ documents ↔ commandes ; organigramme ; vol automatique avec voix et sons.
  - *Sources du code* : `pages/Commandes.tsx`, `cours/aeronef/gardes.ts` (124 règles), `fonctions.ts`, `planches.ts` (écrit par `tools/planches_poste.py` puis `tools/planches_relier.py`, images prises dans le simulateur). Essais : `tests/commandes_cours.mjs`, `tests/e2e_commandes_cours.py`.
  - *Limites* : commandes à toucher sur l'image pour A320, A330, A350, 777 ; pour les six autres, l'image et les noms (leurs commandes en volume restent à créer). Règles d'après des principes publics [RÉFÉRENCÉ / À CONFIRMER], à relire par un instructeur. Textes non traduits.
- **Vue du ciel après un accident (demandé le 28/12 à 14:33)**, dix appareils : la caméra monte au-dessus du lieu (région, pays, monde), redescend à l'altitude de croisière de l'appareil, puis à la ville et au point GPS. Module `survol.ts`, frontières et villes embarquées `frontend/assets/monde/pays.json` (Natural Earth, `tools/monde_pays.py`). Adresse : IGN en France, Nominatim ailleurs, une demande, sans numéro de rue ; **réponses réelles non essayées ici, services simulés dans l'essai**. Bouton « Voir le lieu du ciel » dans la boîte de l'accident. Aiguille GPS sous l'appareil en vue extérieure, bouton « Aiguille GPS ». Essai `tests/e2e_survol.py`.
- **Sigles (demandé le 28/12 à 14:43)** : soulignés et cliquables sur toutes les pages et dans le simulateur, 664 entrées, toutes au glossaire. `sigles.ts`, `sigles-plus.ts`. Dans un bouton ou un lien : appui long ou clic droit. Pas encore : sigles dessinés dans les images, les schémas et les écrans du poste ; définitions en français seulement ; à relire par un instructeur.
- **Documentation de vol, étapes réelles (demandé le 28/12 à 18:58)** : le nombre d'étapes dépend de l'appareil et du trajet (Rafale 7, H125 et S-76 16, R44 17, Learjet 20, Cessna 24, A320 23 ou 28, A330, A350 et 777 29). `cours/plan/etapesVol.ts` est relevé dans le simulateur par `tools/etapes_vol.py` ; adresses `#/cours/plan/etape-<repère>`. Essais `tests/plan_vol.mjs`, `tests/e2e_plan_vol.py`.
- **Air chaud (28/12 à 18:54)** : `components/chaleur.ts`, du sombre au clair seulement. Navigateurs de la famille Chromium ; ailleurs, le nuage passe seul.
- **Fiches descriptives des aéronefs (28/12 à 16:46)** : `#/cours/fiches`, 10 fiches complètes, 20 historiques, 27 techniques courtes (OpenAP), les autres de base. Données `cours/fiches/`, plans `tools/fiches/plans.py` puis `relier.py`. Bouton « Voir la fiche détaillée » dans Appareils, Encyclopédie, Présentation, Boutons, Ateliers, Vols historiques et la liste du simulateur. Essais `tests/fiches.mjs`, `tests/e2e_fiches.py`.
  - *Limites* : lignes « à confirmer » à sourcer ; récits à relire par un historien ; modèle 3D du Cessna 7 % trop long ; textes en français seulement.
- **Son du réacteur (28/12 à 19:24)** : fabriqué par le code (`components/reacteur.ts`), pour l'air chaud et la fiche du Rafale. L'extrait fourni venait d'une vidéo YouTube : il n'est ni dans le dépôt ni dans la version autonome, faute d'autorisation de son auteur.
- **Haute atmosphère, Rafale Solo Display, captures (28/12 à 19:59)** :
  - *Ciel* : `legacy-ext/hautciel.ts`, tous les appareils, pleinement vers 13 km. Épaisseur d'air calculée dans chaque direction du regard [CALCULÉ] : bande claire sur l'horizon, bleu, puis bleu presque noir. À 50 000 ft le ciel réel n'est pas noir ; il ne l'est pas ici.
  - *Rafale Solo Display* : mission `rafale-rsd` (liste du Rafale), livrée originale du projet dans `rafale3d.ts` ; la livrée réelle filmée n'est pas copiée. Quatre figures simplifiées [SIMULÉ], vol automatique complet. Le Rafale était limité à 30° d'assiette comme un Airbus : corrigé pour ses vols. Départ avancé de 45 m (il était à moitié dans l'herbe). Essai `tests/e2e_rsd.py`.
  - *Corrigé en regardant les captures* : après un saut d'étape en vol, l'écran de pilotage des Airbus et du 777 restait noir avec « ATT » en rouge (`saut.ts`).
  - *Outil* : `tools/visual_qa/galerie3d.py` (dix appareils : avant, arrière, côté, embarquement, cabine, poste, plafond, vol).
- **Règle rappelée le 28/12 à 21:35 : « tout doit être à 100 % implémenté en 3D, interactif et fonctionnel comme en réalité ».** État par appareil :
  - *Fait* : A320, A330neo, A350, 777 (postes entiers). Depuis ce soir, `legacy-ext/plafonds3d.ts` : toutes les commandes des panneaux 2D du Learjet (53 pièces), du S-76 (40), du Cessna (26), du H125 (19) et du R44 (17) existent en volume et agissent ; l'essai `tests/e2e_plafonds3d.py` échoue s'il en manque une. Le toucher par projection à l'écran est contrôlé sur peu de pièces.
  - *Emplacements d'après des références publiques* (demandé à 22:38 et 22:39) : `docs/pro/SOURCES_POSTES.md`. Le Learjet n'a au plafond que ses feux extérieurs et son éclairage ; le H125, démarreur, régulation de secours, éclairage, frein rotor et coupe-carburant. Cessna et R44 : pas de panneau au plafond.
  - *Reste* : radios, pilotes automatiques et boutons d'instruments encore peints sur ces cinq appareils ; consoles du Rafale (visuelles, sans effet), bras et mains du Rafale ; ordre des commandes à l'intérieur de chaque bloc [ESTIMÉ] ; régulateur et hydraulique du R44 à déplacer sur le collectif et le manche ; figure du Cessna 172P à relever.
- **Vitres et peinture floues vues de dehors (28/12 à 22:36)** : la couleur du fuselage était posée tous les 30 cm. `legacy-ext/livrees.ts` la calcule tous les 1 à 2 cm, avec un joint autour des vitres, et découpe le vitrage sur la même image. Contrôle à l'œil, sans essai automatique.
- **Numéro de version (28/12 à 20:02)** : en bas de chaque page (`build.mjs`, `App.tsx`) : numéro, date, repère GitHub. « V33 » n'existe dans aucun fichier du projet.
- **Accident sur une île** : au milieu de La Réunion, le simulateur se croyait en mer (secours en bateau). Corrigé (`waterAt`, `survol.ts`). **Véhicules de secours** : garés avant l'arrivée du relief précis, ils restaient en l'air ; ils suivent maintenant le sol.
- **Corps et mains dans le poste (demandé le 28/12 à 08:42 et 08:46)**, neuf appareils ; le Rafale reste à faire (son poste dessine les cuisses du pilote, sans bras ni mains). Causes : les mains étaient posées sur les commandes, puis le corps était reculé (18 cm sur l'A320, 44 cm sur le Cessna) ; la peau du cou enlevée emportait la chemise jusqu'aux épaules ; les vues du poste cachaient les deux pilotes. Corrigé dans `place.ts`, `kitposte.ts`, `corps.ts`, `pilotes.ts`. Essai `tests/e2e_corps_poste.py`, mesuré au moment du dessin.
- **L'autre pilote disparaissait dans les vues de côté** (trouvé le 28/12 en resserrant l'essai) : la règle qui retire un corps trop proche de la caméra (45 cm de la tête), écrite pour la cabine, s'appliquait au poste, où l'autre pilote est à 42 cm. Dans le poste, il n'est plus retiré que si l'œil est dans son corps (`camClip`, `humains.ts`).
- **Vêtements dans le poste** : la chemise paraissait blanche et plate. Cause : le soleil éclairait l'équipage comme sans toit, et les lampes s'ajoutaient. Le toit est pris en compte (`uToit` dans `humains.ts`, réglé par `place.ts`), le blanc garde ses plis ; le fond du col ne dépasse plus (visible sur H125, C172). Reste : une ouverture près de son propre col en regardant de côté, vue sur C172 et H125.
- **Voix et textes** (`son.ts`) : une phrase répétée aussitôt perdait son texte 1,2 s après la première ; elle garde maintenant le bloc. Un message seulement écrit attend que les voix aient fini. **Décision** (`decision.ts`) : la boîte « Vol non autorisé » suit la météo si elle change pendant qu'elle est ouverte.
- **Ordinateur ou téléphone (20:32)** : avis « rendu optimal sur ordinateur » dans ENTRÉE, SIMULATEUR et pied de page, sept langues (`components/Ecran.tsx`).
- **Blender** : bpy 5.3.1 installable ici ; utile aux formes, sans effet sur les commandes. Essai sur une partie du 777 proposé à l'auteur.
- **Ensuite** : Learjet, C172, Rafale et hélicoptères, chaque bouton, manette et écran ; vols historiques (look d'époque, grand écran sur PC, mêmes réglages que les autres vols, textes plus longs avec références en ligne) ; frise simplifiée ; laboratoire ; vol MH370 ; traduction de tout dans les sept langues ; SEO de chaque page ; captures de toutes les pages et de tous les menus.

## AUDIT DE SÉCURITÉ, PR n° 5 — 27/12/2026

- **Rapport complet** : `docs/security/AUDIT_CODEQL_PR_005.md`. CodeQL : 15 alertes → **0** sur le code de la PR.
- **À respecter pour tout nouveau code** : HTML par `frontend/src/securite.ts` ; liens par `frontend/src/liens.ts` ; ordres au moteur par `frontend/src/legacy-ext/pont.ts` (jamais `eval`) ; dans le moteur, texte par `TXT()`, `HTM()` ou `NETN()`. Contrôlé par `tests/securite.mjs` et `tests/e2e_securite.py` (en CI).
- **Décision de l'auteur, 14:27** : passage du dépôt en privé **reporté après stabilisation** (il l'avait demandé à 14:00). Vérifications : `docs/ci/BILAN_PASSAGE_PRIVE.md`.
- **Décision attendue** : optimisation de la CI (`docs/ci/PROPOSITION_OPTIMISATION_CI.md`, rien n'est activé) ; fusion de la PR n° 5.
- **Personnages** : passagers assis corrigés au-delà de 9 m, et ils ne « tirent » plus la valise d'un autre (`corps.ts`, `acces.ts`).
- **Reste** : 777, main d'un passager en marche qui effleure un dossier (2 cm, par moments) ; `e2e_front.py` périmé ; `e2e_radio` à terminer sur une machine plus rapide.
- **Correction** : l'interface n'était pas passée en CI sur `1c0bd72` (exécution annulée). Dernière réussite complète avant l'audit : `6ab9361`.

## PASSATION — 27/12/2026, 14:35 (Europe/Paris) — À LIRE EN PREMIER

- **Projet** : COCKPIT SCHOOL – PLANE SIMULATOR (PRO). **Dépôt** : JD-Dimitri/cockpit-school (public). **Branche** : `pro/fondations-pedagogie`. **Dernier commit** : `git log -1`.
- **Bascule** demandée par l'auteur vers un autre compte. REINIT. = non communiquée. Une autre session pousse aussi sur cette branche : `git fetch` avant tout.
- **CI** du présent commit : non lue.

### Décisions de l'auteur aujourd'hui
- 14:06 : toute correction vaut pour tous les parcours et tous les aéronefs.
- 14:10 : **modèles des parcours historiques validés** ; ensuite, les monter au niveau du 777 avec des sources publiques.
- 14:10 : des personnages aux commandes dans tous les aéronefs, jamais un avion vide.
- 14:30 : **tous les aéroports, même méthode que le 777** (`docs/pro/directives/GO_AEROPORTS_METHODE_777.md`). Remplace la consigne du 26/12 de ne pas toucher aux aéroports. **C'est la prochaine tâche.**

- 15:05 à 15:07 : **cockpits 100 % interactifs, le 777 en premier et rien d'autre avant** (`docs/pro/directives/GO_COCKPITS_INTERACTIFS.md`). Passe avant les aéroports. Constat : beaucoup de commandes du 777 sont sans effet, et les boutons du Cessna, du H125, du R44 et du S-76 sont peints. Aucun code écrit encore pour cette demande.

### Inventaire du 777
Relevé du 27/12/2026 au soir : 333 pièces à toucher, 325 commandes actives et 8 voyants (avant : 91 actives sur 286).

**Sans effet simulé** : PRIMARY FLT COMPUTERS ; THRUST ASYM COMP ; SECONDARY EXT PWR ; L BACKUP GEN ; R BACKUP GEN ; IFE/PASS SEATS ; CABIN/ UTILITY ; STANDBY POWER ; Essuie-glace gauche ; Rétroéclairage de la casquette ; SERVICE INTERPH ; PASS OXYGEN ; RAM AIR TURBINE ; Pompe à la demande L ELEC ; Pompe à la demande C1 AIR ; Pompe à la demande C2 AIR ; Pompe à la demande R ELEC ; Feu soute avant : armer ; Feu soute arrière : armer ; L EEC MODE ; R EEC MODE ; AUTOSTART ; CROSSFEED FWD ; CROSSFEED AFT ; L NOZZLE ; Vidange en vol : armer ; R NOZZLE ; EQUIP COOLING ; GASPER ; UPR RECIRC ; LWR RECIRC ; FLT DECK TEMP ; CABIN TEMP ; L TRIM AIR ; R TRIM AIR ; L ISLN ; C ISLN ; R ISLN ; OUTFLOW AFT ; LDG ALT ; Essuie-glace droit ; RUNWAY TURNOFF L ; RUNWAY TURNOFF R ; EFIS gauche : MINS ; EFIS gauche : BARO ; EFIS gauche : MODE ; EFIS gauche : RANGE ; EFIS gauche : WXR ; EFIS gauche : STA ; EFIS gauche : WPT ; EFIS gauche : ARPT ; EFIS gauche : DATA ; EFIS gauche : POS ; EFIS gauche : TERR ; EFIS droit : MINS ; EFIS droit : BARO ; EFIS droit : MODE ; EFIS droit : RANGE ; EFIS droit : WXR ; EFIS droit : STA ; EFIS droit : WPT ; EFIS droit : ARPT ; EFIS droit : DATA ; EFIS droit : POS ; EFIS droit : TERR ; Écran du bas : ENG ; Écran du bas : STAT ; Écran du bas : ELEC ; Écran du bas : HYD ; Écran du bas : FUEL ; Écran du bas : AIR ; Écran du bas : DOOR ; Écran du bas : GEAR ; Écran du bas : FCTL ; Écran du bas : COM ; Écran du bas : NAV ; Écran du bas : CHKL ; GND PROX G/S INH ; GND PROX FLAP OVRD ; GND PROX GEAR OVRD ; TERR OVRD ; Descente de secours du train ; Choix de l'écran intérieur ; Source de l'écran ; Chronomètre ; FMC source ; NAV source ; AIR DATA / ATT source ; Chauffage épaules ; Chauffage pieds ; Luminosité écran extérieur ; Luminosité écran intérieur ; Luminosité écran bas ; Choix de l'écran intérieur ; Source de l'écran ; Chronomètre ; FMC source ; NAV source ; AIR DATA / ATT source ; Chauffage épaules ; Chauffage pieds ; Luminosité écran extérieur ; Luminosité écran intérieur ; Luminosité écran bas ; Coupure du plan fixe C (cache rouge) ; Coupure du plan fixe R (cache rouge) ; Volets de secours : armer ; Volets de secours ; Radio L : VHF L ; Radio L : VHF C ; Radio L : VHF R ; Radio L : HF L ; Radio L : HF R ; Radio L : AM ; Radio L : PNL ; Radio L : SEL ; Audio L : micro VHF L ; Audio L : micro VHF C ; Audio L : micro VHF R ; Audio L : micro FLT ; Audio L : micro CAB ; Audio L : micro PA ; Audio L : micro HF L ; Audio L : micro HF R ; Audio L : micro SAT L ; Audio L : micro SAT R ; Audio L : volume VOR/ADF ; Audio L : volume APP ; Audio L : volume MKR ; Audio L : volume SPKR ; TILT ; GAIN ; Radar météo : AUTO ; Radar météo : TEST ; Radar météo : WX ; Radar météo : WX+T ; Radar météo : MAP ; Radar météo : GC ; RUDDER ; Radio R : VHF L ; Radio R : VHF C ; Radio R : VHF R ; Radio R : HF L ; Radio R : HF R ; Radio R : AM ; Radio R : PNL ; Radio R : SEL ; Audio R : micro VHF L ; Audio R : micro VHF C ; Audio R : micro VHF R ; Audio R : micro FLT ; Audio R : micro CAB ; Audio R : micro PA ; Audio R : micro HF L ; Audio R : micro HF R ; Audio R : micro SAT L ; Audio R : micro SAT R ; Audio R : volume VOR/ADF ; Audio R : volume APP ; Audio R : volume MKR ; Audio R : volume SPKR ; Mode du transpondeur ; Transpondeur : touche 0 ; Transpondeur : touche 1 ; Transpondeur : touche 2 ; Transpondeur : touche 3 ; Transpondeur : touche 4 ; Transpondeur : touche 5 ; Transpondeur : touche 6 ; Transpondeur : touche 7 ; Évacuation : commande ; FLT DECK DOOR

**Visuelles seulement** : L DRIVE DISC ; R DRIVE DISC ; L SIDE ; L FWD ; R FWD ; R SIDE ; Voyant basse pression L ENG ; Voyant basse pression C1 ELEC ; Voyant basse pression C2 ELEC ; Voyant basse pression R ENG ; Voyant L ELEC ; Voyant C1 AIR ; Voyant C2 AIR ; Voyant R ELEC ; Décharge des extincteurs de soute ; Vanne de sortie FWD à la main ; Vanne de sortie AFT à la main ; Compensateur de secours ; AILERON ; AILERON ; Évacuation : couper le klaxon ; Volant de direction au sol (tiller) ; Volant de direction au sol (tiller)

### Réalisé dans ce lot
- **Postes Cessna 172, H125, R44, S-76** (`helicos.ts`) repris d'après les photos de l'auteur : planche arrondie, casquette, cerclages en relief, bandeau bois, écrans superposés, housses, tôle rivetée. Vus à l'image. **À valider par l'auteur.**
- **Pilotes** (`pilotes.ts`, `helicos.ts`) : mains sur le cyclique et le collectif ; elles entraient dans la cuisse. Cessna : volants rapprochés, **pas revu à l'image**.
- **Passagers** (`corps.ts`) : bras écartés du corps, vu sur le 777 ; bras croisés remplacés par des mains jointes.
- **Train et phare de roue** (`exterieur3d.ts`) : rentré et éteint dès l'arrivée en croisière ; train vu sur le 777.
- **Affaires du 777** (`sieges.ts`) : fauteuils à coque, écran fixé, plaques de classe, vus ; bras d'écran des premiers rangs refait, pas revu.
- **Learjet** (`learjet.ts`, `hublots.ts`) : escalier rentré, panneaux gris hors du fuselage supprimés. Vu.
- **Rafale** (`humains.ts`) : pilotes chargés dès l'ouverture du simulateur ; ils apparaissaient trop tard.
- **Porte-avions** (`porteavions.ts`) : plus personne sur la piste oblique. **Pas revu à l'image.**

- **Titres des pages de lecture** (`styles.css`, fin de fichier), demande de 14:38 : en apparence 2, l'encre de la page remplace le métal clair, plus un filet rouge ; « DOCUMENTAIRE » ne déborde plus. Vu à l'image sur fond sombre et clair.

### Tests
- Vérification des types : réussie. Titres : 16 pages × 4 apparences, contraste d'au moins 4,5 partout (contrôle ponctuel, non versionné).
- `e2e_pilotes_visibles` : c172, h125, r44, rafale réussis ; **s76 en échec, les pilotes ne se voient pas de côté de l'extérieur. À corriger en premier.** A320, A330, A350, 777 et Learjet non contrôlés sur le code final (A320 et C172 réussis juste avant).
- `e2e_bras_passagers` : 777 réussi ; A320 : aucun bras mesuré dans le délai, **donc pas de résultat**, à relancer.
- `e2e_vols` : interrompu, à relancer.
- `e2e_meteo3d` : 7/9. Lancé avant ce lot, interrompu dans son analyse : échec « gouttes en vol » (2,3 m/s sur la vitre) **à examiner** ; le second échec n'a pas été relevé.
- **À relancer** : `e2e_meteo3d`, `e2e_ombres`, `e2e_poste777`, `e2e_imbrication a350`, `e2e_cabine3d`, `e2e_assis`, `e2e_jambes`.

### Reste à faire, dans l'ordre
1. **Aéroports, méthode du 777.** Base existante : `frontend/src/legacy-ext/aeroportreel.ts` et `frontend/assets/osm/aeroports.json` (contours OpenStreetMap de LFPG, KJFK, FMEE, LFPO, LFPN, LFRJ, KJRB). Sans bâtiments réels : LaGuardia, Gander et les escales du Learjet. Commencer par les captures de départ de chaque aéroport et le registre des sources ; rien n'est commencé.
2. Poste du Learjet 60 d'après photos (`ligne('lj60')` dans `helicos.ts`).
3. A320 : cloison avant, trappes de train, registre des sources ; finition A350, A330neo, Rafale.
4. Contrôle des pilotes sur les dix appareils ; captures du Rafale au décollage (3e vue) et à l'appontage.
5. Téléphone : en cabine, bulles, radio et boutons cachent la vue (constaté sur la v32).
6. Parcours historiques au niveau du 777, puis Concorde et U-2S pilotables ; vie à bord ; traductions.

### Décisions attendues
- Validation à l'œil des postes repris et de la cabine du 777. Purge des 60 Mo : attendre son signal.

### JP
Lot du jour : ████████░░ 80 % [ESTIMÉ]. JPGLOB : ███████░░░ environ 65 % [ESTIMÉ], abaissé par la nouvelle demande sur les aéroports.

## PASSATION — 27/12/2026, 12:55 (Europe/Paris) (passation précédente)

- **Projet** : COCKPIT SCHOOL – PLANE SIMULATOR (PRO). **Dépôt** : JD-Dimitri/cockpit-school (public). **Branche** : `pro/fondations-pedagogie`. **Dernier commit** : `git log -1` (celui de cette passation). **État Git** : tout est enregistré et poussé ; aucune fusion dans `main`, aucun déploiement.
- **Compte** : Claude, proche de la limite d'utilisation (dit par l'auteur à 12:51). Statut à la reprise : À VÉRIFIER. REINIT. = non communiquée.
- **CI** : « Sécurité » réussie sur `2097d0c`. « CI » sur `2097d0c` : encore en cours à la dernière lecture, **résultat à lire**. Échec connu et extérieur au code : la construction Docker (`apt-get`).

### Réalisé dans ce dernier lot (A320, premier de la liste)
- Planches en 1920 × 1080 : `python3 tests/capture_flotte.py DOSSIER a320` (9 vues extérieures, 3 au sol, 9 du poste, 8 de la cabine). L'outil attend maintenant le vrai départ du vol (avant : vues de nuit par erreur). Il accepte b777, a320, a350, a330 ; **à étendre** aux autres.
- **Poste A320** (`poste320.ts`, fait le 26/12) : comparé aux deux photos de l'auteur, disposition fidèle. Écart restant : plafond trop sombre (gris-bleu plus clair sur les photos).
- **Extérieur A320** (`exterieur3d.ts`) : nez arrondi (il finissait en cône), portes qui suivent le fuselage (planches plates avant).
- **Train, avions de ligne et Learjet** (même code) : chaque jambe pivote autour de son attache ; avant, les roues dépassaient au-dessus des ailes. Vu à l'image sur A320 et 777, train rentré. **Non vu** : le mouvement lui-même, l'A330, l'A350, le Learjet.
- **Nuage noir** (liste manuscrite) : cause trouvée (nuage d'une cellule disparue, resté dans le ciel avec sa couleur de nuit) ; corrigé dans `meteo3d.ts`, vérifié à l'image. Forme du cumulonimbus refaite : **pas encore vue de jour**.
- **Brume** (`meteo-vis.ts`) : elle s'accumulait d'une image à l'autre ; lointain plus clair en altitude.
- **Lampes de lecture** en cabine : cônes trois fois plus discrets (`cabinelum.ts`), **pas encore vus**.

### Tests
- Réussis avant ce dernier lot : `e2e_vols` 60/60, `e2e_assis` 23/23, `e2e_bras_passagers` 15/15, `e2e_cabine3d` 10/10, `e2e_habillage` 9/9, `e2e_aeronefs` 26/26, `e2e_registre` 17/17, `e2e_cours_pro` 76/76, `e2e_jambes` 5/5, `e2e_imbrication a320` : tout passe.
- **Après** les changements de l'extérieur, du train et de la météo : seulement la vérification des types et les captures. **À relancer** : `e2e_meteo3d`, `e2e_pilotes_visibles`, `e2e_ombres`, `e2e_poste777`.
- `e2e_imbrication a350` avait 2 mains dans un dossier avant la dernière correction : à relancer.

### Reste à faire, dans l'ordre
1. A320 : plafond plus clair, vue de la cloison avant, trappes de train, registre des sources (`GO_PUBLIC_SOURCES_TOTAL`), planches finales.
2. A350, A330neo, Learjet 60, Cessna 172P, Rafale, R44, H125, S-76B : même méthode (`docs/pro/REFERENCES_COCKPITS.md`). Puis Concorde et U-2S **pilotables** (aujourd'hui : seulement à observer dans les vols historiques ; manquent la cabine et le poste du mécanicien de Concorde).
3. Liste manuscrite : escalier du Learjet visible en vol, vitres noires du Cessna, bords droits des photos sur l'océan, pale d'hélice du Cessna (codée, à voir), pilotes vus de l'extérieur sur tous les appareils.
4. `GO_CABIN_LIFE_TOTAL` : audit, puis repas, chariots, rôles, repos d'équipage ; cas d'essai Paris → La Réunion.
5. Traductions des textes récents (vols historiques, encyclopédie, préparation officier).
6. Code des postes découpé par appareil, mémoire libérée au changement d'appareil.

### Sites ouverts par l'auteur
Répondent : Airbus, Boeing, Dassault, Bombardier, Textron, Robinson, NASA, FAA, BEA, Smithsonian, Musée de l'Air, Museum of Flight, X-Plane, Wikimedia Commons (limite le nombre de requêtes : aller lentement). Refusent les robots d'eux-mêmes, ne pas contourner : JetPhotos, wiki FlightGear, Gallica, Imperial War Museum. Ces ouvertures valent pour le compte de l'auteur sur Claude ; un autre compte aura ses propres réglages.

### Décisions attendues de l'auteur
Validation à l'œil des vols historiques et de l'A320 ; dépôt public ou privé ; purge du fichier de 60 Mo dans l'historique (« on attend le moment opportun ») ; accord sur le crédit BodyParts3D.

### Prochaine action concrète
Lire la CI, relancer les quatre tests ci-dessus, éclaircir le plafond dans `poste320.ts` (fonction `plafond`, matière `SOMB`), refaire les planches de l'A320, les montrer à l'auteur, puis passer à l'A350.

### JP (demande « onze aéronefs ») et JPGLOB [ESTIMÉ, sans mesure automatique]
| Chantier | Barre | État |
|---|---|---|
| Vols historiques à observer | █████████░ 90 % | testé, validation de l'auteur attendue |
| Cabines par classe | ████████░░ 80 % | testé sur les appareils cités |
| A320 au niveau du 777 | ████████░░ 80 % | poste fait, extérieur repris, finitions |
| Dix autres appareils | ██░░░░░░░░ 20 % | A350, A330, Rafale commencés les jours précédents |
| **JP** | ████░░░░░░ **40 %** | |
| **JPGLOB** (tout le projet) | ██████░░░░ **60 %** | non déployé, non fusionné |

## Lot du 27/12/2026, 10:38 → 12:30 — VOLS HISTORIQUES, CABINES

- **Vols historiques** (`#/cours/vols`, `frontend/src/cours/vols/`, `pages/VolsHistoriques.tsx`) : 9 vols, 8 appareils dessinés par le code. Observation seule, aucune procédure. Wright 1903, Blériot 1909, Lindbergh 1927, Mermoz 1930, Spitfire K5054 1936, DC-3 1936, Concorde 1977 (Paris et Londres → New York), U-2S (vol imaginaire scientifique). Récit à lire et à écouter, cinq points de vue, carte, sources, marques fait / reconstitution / fiction. `tests/e2e_vols.py`.
- **Deux blocs** au début du simulateur : « Parcours modernes » et « Parcours historiques » (`legacy-ext/aeronefs.ts`) ; le cours d'histoire et l'encyclopédie y mènent aussi.
- **Limites** : décors calculés, pas les vrais lieux ; validation à l'œil de l'auteur attendue ; poste du mécanicien et cabine de Concorde non faits ; textes en français seulement.
- **Piège trouvé** : les modèles de personnages rangent les positions sur 16 bits. Décaler un sommet sans relire en nombres réels fait déborder la valeur (bottes étirées de plusieurs mètres). Corrigé dans `gens.ts`.
- **Cabines** (`legacy-ext/sieges.ts`) : sièges par classe, lits à plat, écrans (carte à la position exacte, film, destination), casques, passagers adossés. `e2e_assis` 23/23, `e2e_bras_passagers` 15/15, `e2e_cabine3d` 10/10, `e2e_habillage` 9/9, `e2e_jambes` (a320, a330, c172) 5/5, `e2e_aeronefs` 26/26.
- **Tests modifiés, avec raison écrite dedans** : `assis_penetration.js` mesurait un dossier vertical alors que les dossiers s'inclinent maintenant ; `e2e_jambes.py` demandait la vue cabine avant le départ du vol sur une machine lente (échec déjà vu en CI sur 16dad62, avant ce lot).
- **Cessna** : disque d'hélice quand le moteur tourne ; **cumulonimbus** : forme large au lieu d'un « I ». Codés, **pas encore vérifiés à l'image**.
- **Directives reçues à 11:51** : `docs/pro/directives/GO_REALISTIC_FLEET_REFERENCES.md`, `GO_PUBLIC_SOURCES_TOTAL.md`. Ordre : A320, A350, A330neo, Learjet 60, C172P, Rafale, R44, H125, S-76B, Concorde, U-2S ; planches de 12 vues extérieures et 9 intérieures en 1920 × 1080. Images regardées : `docs/pro/REFERENCES_COCKPITS.md`. Sources : `docs/pro/SOURCES_CONSTRUCTEURS.md`.
- **Reste de la liste manuscrite** : pilotes vus de l'extérieur partout, escalier du Learjet, vitres noires du Cessna, limites droites de l'océan.
- **Prochaine action** : A320, planches de l'état actuel comparées aux images de l'auteur, puis corrections.

## Programme du 27/12/2026, 08:25 → 10:23 (auteur)

Directives complètes : `docs/pro/directives/` (GO_GLOBAL_AVIATION_UNIVERSE, GO_REALISTIC_FLEET_EXTENDED — texte reçu coupé à « Ne pas reproduire », § 09 —, GO_CABIN_LIFE_TOTAL).

- **Fait, testé** : lisibilité (`tools/visual_qa/contraste.py`, 220 pages : 0 texte sous 4,5 en clair et en « sombre 2 » ; « sombre 1 » à relancer) ; 25 volumes PDF, tous les cours (`tests/pdf_volumes.py`) ; module « Préparation scientifique officier », 56 chapitres (`tests/e2e_officier.py`, 15/15), rattachés au plan de vol (`tests/plan_vol.mjs`, 16/16).
- **En cours, pas encore poussé** : cabines (`legacy-ext/sieges.ts`) : sièges par classe, dossiers inclinés, lits à plat, écrans avec carte à la position exacte, casques, passagers adossés, tout le monde à sa place. Reste : mains dans les petites cabines (H125), largeur de banquette, tests.
- **Inventaire mondial, fait et testé** : `tools/registre/aeronefs.txt` → `tools/registre_aeronefs.py` → `data/aeronefs-monde.json` ; page `#/cours/aeronefs` (`Registre.tsx`), `tests/e2e_registre.py` 17/17. 581 aéronefs et variantes. **Incomplet** : IL-2 (Seconde Guerre mondiale), FSX Deluxe et Acceleration, extensions payantes, une partie de FlightGear. Années et motorisations non sourcées fiche par fiche ([À CONFIRMER]).
- **Mémoire (mesures du 27/12)** : cabine A350 pleine ≈ 3,8 millions de triangles avant allègement des passagers éloignés : à mesurer après. Avant d'agrandir la flotte 3D : un morceau de code par aéronef, libération au changement d'appareil.
- **Sources des vols historiques, relevées** : Wright (NPS), Blériot (Smithsonian, Shuttleworth), Lindbergh (Smithsonian, PBS), Mermoz (FAI, Universalis), Spitfire K5054 (RAF, RAF Museum), DC-3 (Smithsonian, American Airlines), Concorde (Air France), U-2S (US Air Force). La liste `frontend/src/cours/vols/vols.ts` reste vide tant qu'aucun vol n'est fait.
- **Ordre** : 1. (fait) inventaire ; 2. parcours en deux blocs, modernes et historiques (vol automatique à observer, lié au cours d'histoire) ; 3. cabines, puis liste manuscrite de 13 défauts ; 4. A320 au niveau du 777, puis les 8 autres ; 5. Concorde et U-2 (**aussi dans la file de l'autre session : se coordonner avant de commencer**) ; 6. vie à bord (repas planifiés selon le vol, appels, stocks), avec Paris → La Réunion de nuit en 11 h comme cas de test.
- **Règle** : recensé, modélisé et fonctionnel sont trois états différents ; ne jamais les confondre.

## Découpage du site et suite (auteur, 27/12/2026, 08:00 → 08:18)

- **Fait** : site découpé (`frontend/build.mjs`, `src/paresse.tsx`) ; accueil 19,8 Mo → 0,43 Mo de code ; une seule langue à la fois ; modèles 3D et images en fichiers ; version autonome gardée (`dist-seul/` → `tools/standalone.py`) ; ZIP (`tools/paquet.py`) ; dépôt des deux dans GitHub Actions ; test `tests/e2e_decoupage.py` ; `.devcontainer/`, `.vscode/`.
- **Limite** : le code des postes de tous les appareils reste dans le morceau « Simulator » (1,3 Mo compressé) ; seuls les modèles `.glb` des postes sont pris un appareil à la fois.
- **À faire, dans l'ordre** : 1. traduction totale (en, de, it, es, ja, ar ; titres, onglets, images, documents) ; 2. anatomie détaillée et vue éclatée (accord attendu sur le crédit BodyParts3D, CC BY 4.0) ; 3. postes d'après les images de l'auteur ; 4. Concorde, U-2, équipages ; 5. revue de code, audit de sécurité, SEO, connexion / élève / admin, bouton et page de maintenance.
- **Décision prise (auteur, 27/12/2026 12:37)** : le dépôt GitHub **reste public** ; ne pas changer sa visibilité. Conséquence connue : cours et moteur y sont lisibles par tous.

## File d'attente du 27/12/2026, 07:48 → 07:57 (demandes de l'auteur)

1. **Anatomie** : schémas trop grossiers. Planches détaillées et vue éclatée d'après de vraies données. Ordre : squelette et crâne → cerveau et nerfs → cœur, vaisseaux, poumons → organes, œil, oreille. Source envisagée : BodyParts3D (CC BY 4.0, crédit obligatoire) — **accord de l'auteur sur le crédit EN ATTENTE**, domaines à autoriser par l'auteur.
2. **Postes** : reprendre A350 et A330neo avec les images d'origine que l'auteur va envoyer ; puis Learjet 60, C172P, R44, H125, S-76B.
3. **Concorde** (nouvel appareil) : extérieur, poste à trois, cabine, équipage ; chapitre d'historique dans « Histoire de l'aviation ».
4. **U-2** (nouvel appareil) : vole plus haut que le Concorde ; pilote en combinaison pressurisée.
5. **Porte-avions** : personnages au même niveau que dans les autres appareils.
6. Fait : « History » devient « Histoire de l'aviation » dans tout le site et ses traductions.

## Bilan de la nuit du 27/12/2026 (auteur endormi, « Toi, continue ») — PORTE-AVIONS, CORPS HUMAIN

- **Porte-avions** : îlot, pont, équipements, éclairage de nuit (`porteavions3d.ts`) ; coque numérotée, écume, vagues d'étrave et sillage calculés ; piste ramenée dans le pont. Cause de la coque cachée : `relief.ts` lisait l'altitude du pont et soulevait la mer de 13 m. Sources et estimations : `docs/pro/SOURCES_NAVIRE.md`. Contrôle : `e2e_rafale3d.py`.
- **Cours « Le pilote et l'anatomie humaine »** (`#/cours/anatomie`) : 10 chapitres, corps 3D animé de 35 pièces, 10 étapes.
- **Cours « Corps humain et conditions en milieu extrême »** (`#/cours/extreme`) : 10 chapitres, 8 étapes 3D, deux calculateurs (vitre brisée ; facteur de charge), cas 20 000 m, Rafale, vol de ligne, liens vers la météo. Physique dans `cours/ateliers/atmosphereCorps.ts`, contrôlée par `tests/corps_humain.mjs` ; interface par `tests/e2e_corps_humain.py`. Sources en fin de cours. **À faire relire par un médecin aéronautique.**
- **A350-900** (`poste350.ts`) : six dalles larges, dalles extérieures tournées, auvent à épaules, claviers KCCU, radios à écran, instrument de secours. 395 commandes dont 213 actives. Plafonnier repris de l'A320 : À REPRENDRE avec une source A350.
- **A330-900neo** (`poste330.ts`) : même architecture que l'A320 (vrai aussi sur l'avion réel), troisième MCDU, frein de parc et train de secours déplacés. 373 commandes dont 220 actives.
- **Pare-brise** A350 et A330 : six vitres et bande noire (`VITRES` dans `hublots.ts`) ; essuie-glaces reposés sur la peau (l'un flottait devant le nez) sur les quatre avions de ligne.
- **Défaut trouvé par la CI** : temps négatif à la première image d'un atelier 3D ; corrigé dans `monde3d.ts`.
- **Test ancien en échec, antérieur à ce lot** : `e2e_a350poste.py` (« buildA320 is not defined », même erreur sur la version précédente, absent de la CI) : à réécrire.
- **Suite** : Learjet 60, C172P, R44, H125, S-76B ; mode scientifique ; traduction des ateliers.

## Bilan du 27/12/2026, 00:01 → 01:20 (Europe/Paris) — RAFALE, PERSONNAGES, PISTES NETTES, PILOTES VISIBLES

- **Rafale** (auteur : « Tu peux implémenter le rafale ») : cellule tendue entre des sections (`rafale3d.ts`), poste d'après deux photos (`posterafale.ts`, greffé sur les consoles de `helicos.ts`). Longueur 15,64 m (15,30 publiés), envergure 10,98 m (10,90), hauteur 5,29 m (5,30). L'ancien modèle reste en secours. Écrans, manche et manette suivent le simulateur ; petits afficheurs et sélecteurs : visuels.
- **Défauts anciens trouvés et corrigés** : œil du pilote à 1 m du sol au lieu de 3 m ; avion enfoncé de 1,95 m dans le pont (hauteur du train comptée deux fois) ; navire en boîtes conservé si la mission partait avant le chargement ; volets et becs d'avion de ligne posés sur le Rafale ; deux avions et onze personnes hors du pont, au-dessus de la mer.
- **Personnages** (« mains tordues », « membres plus fins pour les femmes », « cous moins hypertrophiés ») : `affiner()` dans `apparence.ts` ; geste d'accueil avec direction et paume, bras du bon côté (`accueil.ts`) ; gestes de l'équipe de pont.
- **Marques au sol** (« pas assez de netteté ») : cause = une seule image étirée sur 3 km (35 cm par pixel). Les marques de TOUTES les pistes sont maintenant calculées en mètres dans le nuanceur (`rwMat`), dimensions de l'annexe 14 de l'OACI, répartition simplifiée. Lignes jaunes des voies : rubans de 30 cm. Remarque : `couche()` de `sol.ts` impose sa clé de programme ; `defines` distingue la piste.
- **Pilotes visibles** (« DANS TOUTES LES VUES… POUR TOUS LES AÉRONEFS ») : cause = pochoir des vitres appliqué à un appareil sans vitre déclarée. Corrigé dans `hublots.ts`. Tenue de vol, casque et masque sur le Rafale. Mesure à l'image sur les 10 appareils : `tests/e2e_pilotes_visibles.py`.
- **« view is not defined »** : ne venait pas de `vuesol.ts` (supposition fausse) mais de `humains.ts`, rejoué seul par l'aperçu du compte élève. Corrigé, `e2e_personnage` 10/10.
- **Reste vu et non corrigé** : pare-brise de l'A350, de l'A330 et du Learjet découpés grossièrement (à refaire avec leur lot, `VITRES` dans `hublots.ts`) ; légendes « volets, aérofreins » affichées sur le Rafale ; jambes des pilotes plus basses que le ventre des petits appareils, cachées par le masque des vitres.
- **File d'attente (auteur, 01:02 → 01:09)** : porte-avions refait avec la méthode du 777 et des sources ; appareils complets suivants (A350, A330neo, Learjet 60, C172P, R44, H125, S-76B) ; chapitres « Le pilote et l'anatomie humaine » et « Corps humain et conditions extrêmes » (20 000 m, verrière brisée, Rafale et facteur de charge, lien vers météo et atmosphère) ; le plus de sources possible pour appareils, bâtiments et environnements ; mode scientifique ; traduction des ateliers.

## Bilan du 26 au 27/12/2026, 23:48 → 01:30 (Europe/Paris) — LISTE DU SIMULATEUR RANGÉE PAR AÉRONEF

- **Demande de l'auteur** (23:48, 23:49) : au début du simulateur, tout regrouper par aéronef et non plus plusieurs aéronefs dans un même parcours ; listes déployables au clic.
- **Fait** (`legacy-ext/aeronefs.ts`) : dix lignes repliées. Dans chacune : Fiche de l'appareil (première ligne, demande de 01:04), Vol pédagogique, Vol automatique, Vol libre, Scénarios et urgences, Aller à une étape. Une seule ligne ouverte à la fois. Heure de départ et météo dans une ligne à part, au-dessus. Les anciennes rubriques sont cachées, pas supprimées : leurs boutons lancent toujours les vols.
- **Règle du moteur** : seuls les parcours complets et le Rafale ont des étapes guidées et un mode automatique. Les autres trajets sont donc rangés en vol libre seulement.
- **Doublons retirés** : les cartes sc-… lançaient les mêmes scénarios que la liste avec bilan ; un seul bouton par scénario et par aéronef.
- **Corrigé** : les raccourcis sc-… ne démarraient plus (`introduction.ts` écrasait leur lancement, « MI.start is not a function »).
- **Test** : `tests/e2e_aeronefs.py` (CI). `e2e_pied`, `e2e_parcours`, `e2e_fiche_lancement` adaptés à la nouvelle liste.
- **CI** : échec de 28d777f au dernier test seulement (`e2e_avatar`, bibliothèque Pillow absente de la machine de contrôle) ; ajoutée dans `ci.yml`. Résultat à lire avec `gh run list`.
- **Pas fait** : les nouveaux textes ne sont pas traduits dans les autres langues.

## Bilan du 26/12/2026, 20:57 → nuit (Europe/Paris) — PRÉPARATION GUIDÉE et AVATAR DE L'ÉLÈVE

- **Préparation guidée** (auteur, 20:57) : dans la salle de préparation, deux boutons, « Préparation guidée » et « Préparation sans guide ». Guidée : une étape par document réellement produit pour ce vol (à quoi il sert, quoi faire, chaque ligne expliquée), puis les sept calculs et un bilan. « Compris » ou « Pas compris » est obligatoire pour avancer ; les réponses vont dans le même rapport « À revoir ». Fichiers : `legacy-ext/prepguide.ts`, `preparation.ts`, `cours/documentaire/fiches.json` (écrit par `tools/parcours_doc/assembler.py`).
- **Avatar** (auteur, 20:59 et 21:00) : page Mon profil pilote, partie « Mon avatar ». Description (teint, coupe, crâne rasé, barbe, yeux, lunettes, corpulence, taille, huit traits du visage) avec aperçu 3D, ou photo. Le personnage apparaît dans la salle, l'aérogare, la visite extérieure, la passerelle et le poste, à la place choisie (commandant ou copilote). Sans avatar : personnage homme ou femme, comme avant. Détails : `docs/AVATAR.md`.
- **IA gratuite** : `@vladmandic/face-api` 1.7.15 (MIT), 68 points du visage, dans le navigateur, hors ligne aussi. La photo n'est jamais envoyée ; le visage posé sur le personnage reste sur l'appareil (`ps-visage`), hors du compte.
- **Limite honnête** : ressemblance, pas copie exacte. Les seuils (barbe, crâne rasé, couleur des cheveux) n'ont été essayés que sur des rendus de nos personnages, **pas encore sur la photo d'une vraie personne** : à essayer par l'auteur.
- **Corrigé en route** : Rafale, salle de préparation vide (la fiche équipage du moteur levait une erreur) ; bouton Fermer coupé à droite ; H125 et R44, l'élève « copilote » occupe l'unique place ; introduction sur ordinateur, boutons de place hors de l'écran ; Cessna et hélicoptères, lignes de documents sans explication.
- **Tests exécutés (local)** : avatar, 10 appareils aux deux places (dernier passage Rafale et A320 27/27 ; les autres appareils sans échec, H125 et R44 repassés après correction) ; préparation guidée, 10 appareils (les cinq corrigés 41/41) ; préparation 22/22 ; profil 18/18 ; salle 10/10 ; introduction 56/56 ; personnages 5/5 ; urgences A320 41/41 ; parcours documentaire 268/268 ; cours 76/76 et 1198/1198 ; pied de page 23/23.
- **Test ajusté** : `e2e_documentaire.py` comptait les liens du nouveau pied de page (demandé à 20:50) comme des renvois au simulateur dans le cours ; il ne regarde plus que le contenu. La CI de 603262f a dû échouer pour cette raison.
- **Fusion avec l'autre session** (homme ou femme dans la salle, ombres, vitres du 777) : `__PS_PROFIL__.moi()` reste la seule source et indique maintenant `eleve`. Repassés après fusion : avatar A320, Rafale, R44 33/33 ; personnage 10/10 ; profil 18/18 ; préparation 22/22 ; salle 10/10 ; guidée 17/17 ; ombres ; jambes 3/3 ; documentaire 268/268.

## Bilan du 26/12/2026, 20:50 (Europe/Paris) — RÉORGANISATION DE LA LISTE DES AÉRONEFS, première étape

- **Demande de l'auteur** : l'organisation de la liste des aéronefs ne lui convient pas ; la ligne bleue (« Introduction au projet » … « Tous les cours ») va dans le pied de page.
- **Fait** : les six liens sont dans le pied de page du site (`App.tsx`, `PIED`) et tout en bas de la page du simulateur (`menucours.ts`), qui n'a pas le pied de page du site. Plus rien entre les scénarios et le choix du moment du vol.
- **Test** : `tests/e2e_pied.py` 23/23 (CI). **Suite** : l'auteur dira le reste de la réorganisation.

## Bilan du 26/12/2026, 19:42 → 21:00 (Europe/Paris) — VOL SIMULÉ A320 NEW YORK ⇄ PARIS AVEC ESCALE À GANDER

- **Décision de l'auteur** (19:42 à 19:45) : faire ce qui se fait en réalité ; si l'avion n'est pas celui de la vraie ligne, le dire à l'élève (« vol simulé ») et faire une escale : plein, redémarrage, décollage, atterrissage à Paris.
- **Fait** (`frontend/src/legacy-ext/escale.ts`) : `full-fw` = JFK → Gander (CYQX), étape « Escale » (voyageurs à bord, APU, ceintures détachées, jauge qui monte), puis `full-fw-2` = Gander → Paris. Retour : `full-fw-ret` et `full-fw-ret-2`. Chaque vol a ses documents, sa masse, son plein et son contrôle aérien. Bouton jaune « VOL SIMULÉ · Pourquoi ? » toujours visible, mention à l'introduction, au briefing et sur le plan de vol.
- **Carburant** [CALCULÉ] : 9 223 kg puis 16 466 kg, pour 18 730 kg de réservoirs. Avant : 22,0 t, impossible.
- **Vols libres** : A320 et Learjet 60 passent par Gander (`jfk-yqx`, `yqx-cdg`, `cdg-yqx`, `yqx-jfk`) ; JFK ⇄ CDG direct reste aux A330, A350 et 777.
- **Limites** : voies de circulation et aérogare de Gander non modélisées ; fréquences de Gander [SIMULÉ] sauf la tour (118,100) ; ILS 21 et marques à confirmer sur les cartes de NAV CANADA ; débit du plein [ESTIMÉ].
- **Test** : `tests/e2e_escale.py`, les deux sens, ordinateur et téléphone (local).
- **À venir** : l'auteur enverra des liens de vidéos et leurs textes horodatés. Règle : titre, auteur, lien, minute et explications écrites pour le projet ; transcription entière seulement avec l'accord de l'auteur de la vidéo ; page « Sources et références » à créer.

## Bilan du 26/12/2026, 18:45 → 20:15 (Europe/Paris) — INTRODUCTION, ATTITUDE, PLACE À BORD, TEMPÉRATURES, POINT GPS

- **Introduction de chaque parcours** (18:54) : `legacy-ext/introduction.ts`. Le vol, documents, tablette et voix, vue aérienne, salle, puis « Lancer la simulation ». Vol figé avant ce bouton. Vaut pour parcours complets, libres, scénarios et urgences. Non affichée dans les tests automatiques sauf `localStorage ps-intro-vol = 1`.
- **Compte rendu d'accident** (19:02, 19:05) : `enquete.ts`. Annonces attribuées à leur vrai auteur, hauteur sol ajoutée (l'altimètre seul donnait −193 ft), « Stabilized » seulement si l'approche l'est, colonnes alignées dans le PDF, mots expliqués avec lien vers l'appareil dans la position enregistrée.
- **Atelier Attitude** : `cours/ateliers/attitude3d.ts`, `Attitude.tsx` ; leçon P07 et chapitre `attitude` des ateliers. L'angle est relu sur le dessin.
- **Place à bord** (19:14) : `legacy-ext/place.ts`. Corps de l'élève vu par ses yeux, collègue à côté, choix pilote / copilote (introduction, barre, fiche, profil). Galons cousus (`humains.ts`, `patte`). Photo facultative dans le profil (moins de 6 Ko, dans la préférence `profil`).
- **Homme ou femme** (20:20) : `__PS_PROFIL__.changer()` et `.html()` (`legacy-ext/profil.ts`). Choix dans la salle de préparation et l'introduction, écrit dans la préférence `profil` du compte ; `__PS_PROFIL__.moi()` donne nom, sexe, place et galons à la salle, à l'aérogare et à la visite à pied. Test : `e2e_personnage.py` 10/10, `e2e_profil.py` 18/18.
- **Plaid et teintes de peau** (20:26) : plaid drapé sur les vraies jambes de chaque passager (`cabine.ts`, `draper`), contrôlé par `e2e_jambes.py` ; 31 teintes de peau (`humains.ts`, `LOOKS`), même mélange sur tous les vols.
- **Cabine** (19:23) : bord avant de l'assise à 25 cm partout, bassin avancé si le mollet touche ; plaid souple. **Encre** : 2,6 s et floue.
- **Chaleur** (19:26) : cours `cours/ateliers/chaleur.ts`, `Thermo.tsx` ; simulateur `legacy-ext/thermique.ts` (températures en vue extérieure, air chaud, point GPS avec fichier GPX). Valeurs [ESTIMÉ].
- **Corrigé en chemin** : position des moteurs du Rafale (`urgences.ts`), faussée par un faisceau de phare ; carte de route New York – Paris affichée pour un vol revenant à son départ.
- **777, passe 2** : prête, à valider par l'auteur. **Ne pas étendre aux autres postes avant son accord.**
- **Tests** : `e2e_introduction` 56/56 puis 18/18 (libre) après retouches, `attitude.mjs` 30/30, `e2e_encre` 28/28, `e2e_poste777` 14/14, `e2e_thermique` : les 10 appareils passent (en plusieurs lancements), `e2e_jambes` : les 9 appareils à cabine passent (en plusieurs lancements) ; `e2e_enquete` : 19 contrôles passés, aucun échec, arrêté avant la fin (délai).
- **Reste** : traduire les ateliers en grand et l'introduction ; fluidité sur téléphone non mesurée ; décisions A320 New York → Paris et fichier de 60 Mo dans l'historique.

## Bilan du 26/12/2026, 22:19 → 00:10 (Europe/Paris) — GO_REALISTIC_FLEET : 777 validé, A320 reconstruit ; imbrications, cou, accueil

- **Décision de l'auteur (22:19)** : le 777 est VALIDÉ visuellement ; appliquer la méthode à toute la flotte, dans l'ordre A320, A350, A330neo, Learjet 60, C172P, Rafale, R44, H125, S-76B, sans attendre de nouvelle directive. Chaque appareil reste soumis à validation humaine. Méthode et sources : `docs/pro/PHOTOTHEQUE_FLOTTE.md`. Registre : `docs/pro/REGISTRE_CONFORMITE_AERONEFS.md`.
- **Outils communs** : `kitposte.ts` (sorti du 777, comportement identique : `e2e_poste777` 14/14). Registre des postes : `window.__PS_POSTES7__[appareil]`.
- **A320** : `poste320.ts`, 372 commandes en volume dont 219 actives (192 sur 199 essayées changent un état en croisière), six vitres vues de dehors. Test `tests/e2e_postes.py`.
- **Imbrications (22:47)** : (1) entrée : la porte de la passerelle est à 1,3 à 4 m du seuil en cabine, tous les arrivants étaient posés au même point ; (2) mains dans les dossiers : `C.dossier` dans `corps.ts` ; (3) valise qui restait seule quand son propriétaire touchait la caméra. Test `tests/e2e_imbrication.py` (A320, 777, A330 passent ; A350 non lancé).
- **Son propre cou (22:50)** : peau de la tête et du cou non dessinée, col fermé, regard borné (`place.ts`).
- **Accueil (23:17)** : `accueil.ts`. Porte avant ouverte sur le bout de la passerelle, un steward et deux hôtesses, siège annoncé, réponse par le nom avec allée, rang et côté. Sortie par la même porte. Test `tests/e2e_accueil.py` (A320, A330, A350, 777).
- **Reste** : A350 (en cours), puis la suite de la flotte ; mode scientifique dans l'espace 3D des trajectoires (rien d'écrit) ; traduction des ateliers.

## Bilan du 26/12/2026, 20:20 → 21:20 (Europe/Paris) — ombres solaires, 777 : vitres extérieures et série de captures

- **Décision de l'auteur (20:44)** : s'il valide le 777, refaire le même processus pour TOUS les aéronefs. Sinon, attendre l'intégration avec Blender. **Rien n'est validé à ce jour : ne pas étendre.**
- **Ombres au sol** : `frontend/src/legacy-ext/ombres.ts` (`window.__PS_OMBRE__`), tous les parcours. Test `tests/e2e_ombres.py` : chaque point du sol est comparé à un rayon lancé vers le soleil, 4 439 points justes sur 4 440. Coût mesuré sans carte graphique : environ +20 % par image ; non mesuré sur téléphone. Limites : l'ombre se pose sur le sol, pas sur les murs ni sur les autres objets ; aucun arbre 3D n'existe (végétation des photos aériennes seulement).
- **777 vu de dehors** : il n'avait qu'une vitre de chaque côté et pas de pare-brise de face. Six vitres posées sur la peau (`VITRES` dans `hublots.ts`), sondes du nez remises au contact [ESTIMÉ]. Les autres avions de ligne ont sans doute le même défaut (même méthode de dessin) : à traiter après validation.
- **Captures** : `python3 tests/capture_flotte.py DOSSIER` (30 vues, 3 planches). La soute et le repos équipage n'existent pas en 3D : non capturés.
- **Test instable** : `e2e_exterieur3d`, « caméra cinéma Face » : délai fixe de 0,5 s, échoue parfois sur une machine lente (hors CI).
- **Prochaine action** : mode scientifique (températures, vibrations, décibels, écoulement, forces) dans un onglet à côté de « Trajectoire 3D » de la boîte noire (`enquete.ts`, `ecran()`). Rien n'est écrit.

## Bilan du 26/12/2026, 18:10 → 18:45 (Europe/Paris) — BOEING 777 : poste en vraie 3D, sans Blender (prototype à valider)

- **Demande** : GO_TEST_777_REALISTIC_COCKPIT, d'abord sans Blender ; ne pas tout refaire, remplacer ce qui n'est pas conforme. Rapport complet : `docs/pro/RAPPORT_TEST_777_SANS_BLENDER.md`.
- **Code** : `frontend/src/legacy-ext/poste777.ts` (`window.__PS_B777__`). Les anciennes pièces sont masquées, pas supprimées.
- **Test** : `tests/e2e_poste777.py` (CI). **Extension aux autres appareils : attendre la validation de l'auteur.**

## Bilan du 26/12/2026, 17:45 → 18:10 (Europe/Paris) — ENCRE entre les thèmes, VRAI TRAIN de chaque appareil

- **Encre** (demande : même passage que la maquette J3DS V12) : `frontend/src/components/encre.ts` + bloc « Encre » de `styles.css`. Sert aux boutons 1 / 2, sombre / clair et au menu 🎨 du simulateur (`parent.__PS_ENCRE__`). 0,9 s sur PC, 0,75 s sur téléphone (demande de 18:05, la maquette dure 3,4 s) ; thème 1 et clair par la droite, thème 2 et sombre par la gauche. Appui pendant le passage : accéléré ×3, puis dernier choix. Navigateur sans View Transitions : fondu. Animations réduites : immédiat. Test : `tests/e2e_encre.py` (CI).
- **Téléphone** (18:05) : panneau du menu centré, plus haut d'un tiers (288 → 400 px), page floue derrière (`.nav-voile`), boutons plus grands ; les interrupteurs de thème répondent dès que le doigt se pose (`toucher()` dans `encre.ts`).
- **Vrais trains** : `roues3d.ts`, champ `g` (forme) et `fiche` (valeurs affichées sous le modèle). Erreurs corrigées : Learjet 60 et S-76 (une seule roue avant), Rafale (tout rentre vers l'avant), S-76 (tout rentre vers l'arrière), Cessna 172S (tubes, pas lames), A350 (deux bras de côté, roues avant basses), A330 (jambe qui se raccourcit), 777 (bras de traînée, bogie 13° puis 5°). La jambe avant se replie maintenant aussi.
- **[À CONFIRMER]** : bras du S-76, du Rafale et du Learjet 60 ; pivotement de la roue du Rafale. **[ESTIMÉ]** : longueurs de jambe, épaisseurs.
- **Reste demandé** : traduire les chapitres Ateliers en grand (après le test 777).

## Bilan du 26/12/2026, 16:55 → soirée (Europe/Paris) — PARCOURS DOCUMENTAIRE, TOUR DE CONTRÔLE, COMMUNICATIONS

- **Demandes de l'auteur** (16:55 à 17:12) : parcours documentaire avant tous les autres blocs ; documents de départ figés, imprévus dans une fiche à part, rapport de fin de vol ; chapitre tour de contrôle ; entraînement à l'écoute ; vol avec la tour dans le simulateur ; compris / pas compris sur chaque chapitre. **Ne pas toucher à la salle de préparation ni à l'aéroport** (17:02 et 17:03) : l'auteur y reviendra.
- **Parcours documentaire** : `#/cours/documentaire[/etape-<id>|/<document>]`, ouvert par défaut par COURS. 18 étapes, 23 documents, 51 vols. Chaque ligne est expliquée par `cours/documentaire/lignes.ts`. Aucun lien vers le simulateur. Images d'un seul vol : A350 Paris → La Réunion.
  - Données : `tools/parcours_doc/extraire.py` (relève les documents réels du simulateur), `assembler.py`, `captures.py`. **À relancer si `docsmis.ts`, `plans.ts` ou les masses changent.** Dix scénarios sans destination et A350 CDG ⇄ La Réunion (non proposés par le simulateur) n'y sont pas.
- **Documents corrigés** en les relevant tous (`docsmis.ts`) : carte d'aérodrome à l'échelle des vraies pistes, dégagements impossibles, codes NOTAM, catégories de sillage, autonomie, heure d'arrivée, masses, nombre de passagers.
- **Documents figés** (`recap.ts`) : photo du dossier au départ ; « Fiche des imprévus et incidents » en vol ; « Rapport de fin de vol » (vécu, décisions).
- **Tour** : cours `#/cours/tour` (9 chapitres) ; simulateur `tourcontrole.ts`, bouton « 🗼 Tour » : avant décollage, croisière, arrivée, après l'atterrissage ; à chaque imprévu ou incident le contrôle informe l'équipage, puis l'équipage informe les passagers.
- **Écoute** : `#/cours/ecoute`, 1 103 échanges (contrôle ↔ pilote en majorité, pilote ↔ copilote, cabine ↔ poste), voix de synthèse et bruit radio. Messages écrits pour l'école sur la phraséologie publique (SERA, DSNA, CAP 413, FAA) ; aucun enregistrement réel (droits). Correction du texte libre par mots clés, pas par compréhension.
- **Compris / pas compris** : `components/Compris.tsx`, `cours/revoir.ts` (gardé dans le navigateur) ; rapport dans `#/cours/notions`.
- **Tests** : `documentaire.mjs` 73/73, `communications.mjs` 6705/6705, `e2e_documentaire.py` 268/268 (CI) ; `e2e_tour_controle.py` et `e2e_documents_vol.py` : tous les appareils (local, Rafale hors du second).
- **À savoir** : A320 New York → Paris réglé le soir même (escale à Gander) ; route de l'exercice au-dessus de Khartoum alors qu'un NOTAM la ferme : gardée comme piège, expliquée.
- **Relancés** : `e2e_radio.py a320` 14/14 (délais allongés : machine sans carte graphique) ; `e2e_urgences.py` : 273 contrôles passés, aucun échec, arrêté avant la fin (trop long).
- **Fichier parasite** : `--help` (60 Mo, version autonome) enregistré par erreur dans 0f8dda1, retiré dans 24f9430 ; il reste dans l'historique. **Décision de l'auteur (26/12/2026) : ne pas réécrire l'historique maintenant ; attendre la fin des travaux parallèles, puis le lui redemander.**
- **Non menés au bout ce soir** : `e2e_embarquement`, `imprevus` (délai dépassé, aucun résultat). Non relancés : `trajectoires`, `ordre_parcours`, `qui`. Échecs déjà connus, non corrigés : `meteo_50km` 12/13, `alertes3d` 9/10, `vivants` 10/14, `dialogue` 18/19, `vie_abord` 15/16.

## Bilan du 26/12/2026, 16:17 → soirée (Europe/Paris) — ATELIERS EN GRAND : avion agrandi, moteurs, hélice ou rotor, roues, souffle

- **Demandes de l'auteur** (16:17 et 16:27) : chapitre moteurs et hélices (structure, fonctionnement, modèle 3D animé), chapitre « gears », avion vu de dessus des ateliers repris en grand avec toutes les étapes détaillées ; comprendre comment les moteurs font avancer l'avion et pourquoi une voiture proche serait projetée.
- **Fait**, pour les 10 appareils : `#/cours/ateliers/<appareil>/<avion|moteurs|souffle|helice|roues>[:étape]`. Page : `frontend/src/pages/Ateliers.tsx` ; code : `frontend/src/cours/ateliers/`.
  - `avion` : le schéma de l'atelier (même dessin), 588 étapes au total, états relevés dans le modèle de l'atelier par `tools/ateliers/extraire.py` → `data/atelier-*.json`. À relancer si l'atelier change.
  - `moteurs` : double flux (2 ou 3 arbres, étages réels, postcombustion, inverseurs), turbomoteur, pistons à quatre temps (ordre d'allumage réel), transmission. `helice` : pas variable, drapeau, inverse ; plateau cyclique. `roues` : train rentrant (1, 2 ou 3 essieux), lame, patins.
  - `souffle` : vent, force, seuils et scène animée issus d'un seul calcul (`souffle3d.ts`, jet turbulent) [CALCULÉ]. Ce ne sont pas les distances de sécurité des manuels.
- **Accès** : COURS → Aéronautique ; plan de vol (étapes 3, 4, 6, 8) ; bouton « 🔍 EN GRAND » dans l'Atelier des systèmes.
- **Tests** : `ateliers_donnees.mjs` 73/73 (CI) ; `e2e_ateliers.py` : les 10 appareils passent (CI : a320 et c172, la 3D logicielle est lente).
- **Limites** : textes en français seulement ; formes dessinées, mécanisme de train type (le sens de repli réel change selon l'appareil) ; Rafale : nombre d'étages du M88 [À CONFIRMER] ; masses et traction du Cessna [ESTIMÉ] ; rendu, fluidité sur téléphone et réalisme à valider par l'auteur.

## Bilan du 26/12/2026, 15:50 → 17:15 (Europe/Paris) — PLAN DE VOL : introduction, table des matières, bouton vers la simulation

- **Demande de l'auteur** (15:50) : une introduction qui fait comprendre tout le projet, une table des matières construite comme un vol (chapitres, sous-chapitres, sous-sous-chapitres menant aux cours), et dans chaque cours un bouton vers l'étape correspondante d'un parcours dans la simulation.
- **Fait** : `#/cours/plan` (introduction, choix de l'appareil et du parcours, trajet dessiné, table de 14 étapes et 53 sous-chapitres, 306 liens) ; `#/cours/plan/<étape>` (comprendre → trouver les boutons par zone → les toucher dans l'ordre → le faire) ; bandeau et bouton sur chaque page de cours, sous chaque chapitre des cours en pages blanches et des calculs, sous chaque phase de « Dans l'ordre réel » et dans « De la pièce au bouton ».
- **Une seule table** : `frontend/src/cours/plan/plan.ts`. Tout nouveau cours doit y être rangé : `tests/plan_vol.mjs` (CI) échoue sinon. `etapesVol.ts` : titres des étapes relevés dans le simulateur.
- **Saut** : `#/simulateur/go:<appareil>:<parcours>:guide:@<repère>` ; l'étape est cherchée par son sens (`REPERES`), jamais par son numéro ; le moteur (`JUMP`) fait les gestes précédents et place l'appareil. « Message de sécurité » : cabine, démonstration lancée (avions de ligne).
- **Première ouverture de COURS** : mène maintenant au plan de vol (avant : P01).
- **Tests** : `plan_vol.mjs` 16/16 ; `e2e_plan_vol.py` : tous les contrôles passent sur les 10 appareils (26/12/2026).

## Saut d'étape cohérent (demande du 26/12/2026 16:11)
- **Module** : `frontend/src/legacy-ext/saut.ts`. Le saut d'étape reste une avance rapide ; l'état de l'appareil est maintenant celui de l'étape.
  - Carburant : plein du bilan jusqu'au décollage, puis consommé selon l'étape, jamais sous la réserve. Parts de consommation [ESTIMÉ]. Le remplissage n'est pas une étape du pilote.
  - Moteurs : arrêtés avant leur étape de démarrage, un par un, arrêtés après l'étape d'arrêt. R44 : il s'arrêtait en vol après un saut (contact sur OFF).
  - Rafale : il restait posé, train rentré, pendant tout le circuit ; il est placé à chaque étape, à terre et au porte-avions. Positions [SIMULÉ].
  - Devis proposés : A330 trop lourd de 1,8 t (fret 10 t → 8 t) ; H125 centré trop en arrière (pilote compté sur la banquette), bras [ESTIMÉ] à confirmer.
- **Test** : `tests/e2e_etat_saut.py`, 10 appareils, toutes les étapes, aller et retour, et 4 autres missions Rafale. Local seulement (trop long pour la CI).
- **Réglé le 26/12/2026** : A320 New York → Paris, vol simulé avec escale à Gander.

- **Limites** : le Rafale n'a que 7 étapes, le bouton ouvre alors la plus proche et le dit ; seuls les parcours complets sont proposés dans le choix (pas les vols libres ni les scénarios).

## Bilan du 26/12/2026, 14:30 → 16:00 (Europe/Paris) — chapitre STRUCTURES : matériaux, modèle éclaté 3D, accidents liés aux matériaux

- **Demandes de l'auteur** (14:29 à 14:55) : chapitre dans cet ordre : 1. liste des matériaux partie par partie (dehors, dedans, électrique) ; 2. modèle éclaté : appareil entier → toucher une partie → structure → pièces, avec six vues ; 3. incidents et accidents liés aux matériaux. Pour les 10 appareils.
- **Modèle 3D** (`cours/aeronef/modele3d.ts`, `Eclate3D.tsx`) : dessiné par le code, 347 à 1 388 formes par appareil ; trois niveaux, six vues et rotation, curseur, numéros, couleurs par pièce, nature ou matériau. Repli en dessin 2D sans WebGL. Une pièce ajoutée dans `structuresDonnees.ts` doit recevoir sa forme : `tests/modele3d.mjs` (31/31, dans la CI) le contrôle.
- **Matériaux** (`Materiaux.tsx`, codes dans `structuresDonnees.ts`) : matériau, nature, visible ou caché pour chaque pièce. [À CONFIRMER] tant que la source du constructeur n'est pas lue.
- **Accidents** (`materiauxCas.ts`) : 22 cas, source officielle liée (un seul par source secondaire : Sichuan 8633). Rafale : aucun cas public retrouvé, c'est écrit.
- **Scanner** (`Coupes.tsx`) : la zone touchée montre l'intérieur de la cuisine, des WC, du repos, des sièges et des systèmes.
- **Limites** : formes simplifiées, nombre de couples, nervures et étages indicatif ; visserie par type, pas une à une.

## Bilan du 26/12/2026, 12:40 → 14:30 (Europe/Paris) — Histoire complète, clic sur une personne, documents par parcours, coupes

- **Histoire** (`tools/histoire/accidents.py`, `pages/HistoireAccidents.tsx`, `data/accidents-*.json`) : 180 639 événements du NTSB (1962 à 2026, domaine public) et 2 544 de Wikidata (CC0), un fichier par année chargé à la demande ; filtres, recherche, 31 décisions reliées aux équipements dans les deux sens. Aucun nom de personne ; exploitant seulement en transport commercial. Aucune liste mondiale complète n'est libre de droits.
- **Qui est-ce ?** (`legacy-ext/qui.ts`) : toucher une personne → nom, siège, ligne du document, plan ; toucher une place → caméra sur la personne. Tests `e2e_qui.py` en cours de reprise au moment de ce commit.
- **Documents par parcours** (`preparation.ts`, `cours/aeronef/ordre.ts`) : « Dans l'ordre réel » reprend le dossier du parcours ; une valeur absente est marquée, jamais empruntée au vol d'exemple. Test `e2e_ordre_parcours.py` (en cours). Les tests attendent désormais le bon appareil : le moteur s'ouvre d'abord sur l'A320, des résultats antérieurs étaient faux.
- **Mise à jour en vol** (`recap.ts`) : « Rapport de vol en cours » et amendement daté en tête de 13 documents dès qu'un imprévu, un incident ou une panne est activé. Test `e2e_documents_vol.py`.
- **Coupes, oignon, scanner** (`coupesDonnees.ts`, `Coupes.tsx`) : 10 appareils, test `e2e_coupes.py` 42/42. Couches non lues dans une source officielle marquées [À CONFIRMER] ; descriptions des zones encore à vérifier.
- **Décisions de l'auteur** : version Pro +++, niveau proche d'une formation officielle ; toutes sources publiques non confidentielles ; Rafale limité au public.
- **Reste** : sources à lire (FAA AMT cellule et moteurs refusent la lecture automatique), écarts relevés avec les sources (à trier : Learjet MTOW et VFE, fréquences et altitude de transition de FMEE, vitesse d'approche du Rafale corrigée à 120 kt), tableau de couverture EASA, corps anatomiques libres, version autonome v24, aéroports OurAirports.

## Bilan du 26/12/2026 (Europe/Paris) — imprévus réalistes, personnages, cours « Présentation générale de l'aéronef »

- **Imprévus** (`destabilise.ts`, `conformite.ts`, commit ca97c68) : écarts réels de roulis, tangage, altitude, décrochage et sortie ; radio, équipage, passagers et procédure par imprévu ; météo activée et désactivée dans l'ordre naturel. Amplitudes [ESTIMÉ].
- **Masques** (`masques.ts`) : visage mesuré, masques en cabine et au poste, masque du commandant.
- **Bras et mains** (`corps.ts`, `pilotes.ts`, `securite.ts`) : main posée sur l'accoudoir de SA rangée, jamais dans le siège de devant ; poignet plié de 18° au plus sur une commande ; mains de la démonstration séparées. Tests : `e2e_bras_passagers.py`, `e2e_mains.py`.
- **Tracteur** (`alertes3d.ts`) : cabine creuse, deux sièges, plancher, pédales, bacs de roue. **Matières** (`humains.ts`) : plis du tissu, grain de peau, yeux.
- **Cours `#/cours/aeronef`** (`frontend/src/cours/aeronef/`, `pages/Aeronef.tsx`) : 10 aéronefs en familles ; vues ; poste en zones 1 à 5 ; fiche et visualisateur ; sens inverse ; cabine ; « Dans l'ordre réel » avec document et écran. Une seule table de données. Origine d'un équipement seulement avec document officiel, lien vers HISTORY. Bouton dans la salle de préparation. Tests : `aeronef_donnees.mjs` (CI), `e2e_aeronef.py` (CI).
- **Photos** : Wikimedia Commons, auteur et licence affichés. Pas de photo libre trouvée pour S-76 et Rafale : plan dessiné.
- **Reste** : personnages de style simplifié à remplacer par des corps anatomiques libres ; clic sur une personne ↔ siège ; base complète des accidents (NTSB, Wikidata) dans HISTORY ; aéroports OurAirports ; relais météo réelle.
- **Échecs connus antérieurs à ce travail** : `e2e_meteo_50km` (12/13), `e2e_alertes3d` (9/10), `e2e_vivants` (10/14), `e2e_dialogue` (18/19).

## Bilan du 25/12/2026, 20:15 → fin de soirée (Europe/Paris) — postes de pilotage réels, tuyères, passerelle, monde entier

- **Postes** (`helicos.ts`, nouveau) : H125, R44, S-76 et Cessna 172 refaits en entier (cellule, vitres basses, palonniers, cyclique, collectif, cyclique central en T du R44, manettes du plafond, manches en U) ; Rafale : nez, perche, rebord et arceau de verrière, cuve, consoles, siège, seconde place, épine et ailes ; A320, A330, A350, 777, Learjet : bas de planche, palonniers, consoles latérales qui portent le mini-manche, parois, porte et armoires. Les commandes suivent la simulation. Cotes [ESTIMÉ] d'après photographies publiques. L'ancien poste reste pour la vue par les vitres et les zones cliquables.
- **Rafale** (`rafale.ts`) : tuyères M88 fermées (volets, chemise, accroche-flamme, turbine) ; le disque du fond regardait vers l'avant, on voyait au travers. Flamme remise dans le bon sens.
- **Cessna** : pare-brise, vitres et filets de couleur à l'extérieur. **Passerelle** : reste rangée contre l'aérogare au poussage (elle disparaissait d'un coup) ; barre du tracteur du bon côté (`alertes3d.ts`).
- **Tracteur de poussage** refait (châssis profilé, cabine et conducteur, barre à roulettes). **Démarrage** : les images de paysage ne sont plus demandées avant la fin du chargement de la page, elles retardaient le lancement du vol (51 s → 18 s mesurés sans carte graphique ni réseau).
- **Relief** (`relief.ts`) : deuxième niveau de tuiles (z11, ≈ 70 m) et morceau fin de 80 m sous l'appareil : falaises de La Montagne, route du Littoral, cirques.
- **Photos** (`photo3d.ts`) : États-Unis (USGS), Suisse, Autriche, Pays-Bas, Espagne, Japon ; tuile vide ou refusée → source suivante → Sentinel-2. Teinte de la mer limitée au niveau de la mer.
- **Bâtiments du monde entier** (`batiments.ts`) : OpenFreeMap / OpenStreetMap hors de France (lecteur de tuiles vectorielles) ; immeubles inventés de Manhattan, Brooklyn et Paris effacés avec leurs obstacles dès que les vrais sont là. Les vrais bâtiments ne sont PAS des obstacles pour les collisions.
- **Vérifié avec les vrais serveurs** : New York, Madrid, Zurich, Vienne, Amsterdam, Tokyo, Dakar, La Réunion.
- **Tests** : `e2e_postes.py` (nouveau : 1 440 regards vers le bas par appareil, commandes, tuyères), `e2e_photo3d.py` 16/16, `e2e_roulage.py` 10/10, `e2e_embarquement.py`, `e2e_sol.py`, `e2e_poste3d_rendu.py` 12/12, `e2e_rendu_cockpit.py`.
- **Reste** : aéroports et pistes du monde entier (OurAirports, hôte autorisé, 12,8 Mo + 4,1 Mo : à réduire avant intégration) ; météo réelle : aviationweather.gov répond mais n'autorise pas la lecture directe par un navigateur, il faut un relais côté serveur ; e2e_acces_bord et e2e_radio à relancer ; approche RNP A de Nice ; cartes FMEE officielles.

## Bilan du 25/12/2026, 14:50 → 20:15 (Europe/Paris) — paysages réels vérifiés, trajectoires publiées, postes 3D

- **Paysage réel** (`photo3d.ts`, `batiments.ts`) : vérifié avec les vrais serveurs (IGN, EOX). Couronne lointaine et globe photographiés (plus de zone verte), bord des photos IGN détouré, file d'images débloquée (délai de 12 s, sol vert intermittent), mer accordée, ombres des ravines éclaircies, sols clairs non surexposés, tuiles perdues redemandées. Bâtiments BD TOPO lus par pages (le centre de Paris dépasse 4 000 par case).
- **Trajectoires** (`trajectoires.ts`) : départs et arrivées de tous les avions de ligne, du Learjet et du Rafale. IF, FAF, altitude et pente publiés, vent arrière et base si besoin, toucher dans la zone. La Réunion : arrivée par l'ouest par défaut, cap 090° le long de la côte puis virage au Barachois vers l'axe 12 (tracé de l'auteur relu en coordonnées, 19:08 ; suivi à moins de 60 m), ILS 14 au choix. Fenêtre « 🧭 Trajectoire » : plan, pentes, sources, lien Google Earth. Cessna (tour de piste) et hélicoptères : inchangés.
- **Sources** : AIP France et La Réunion (extraits), FAA Kennedy Five, fiches IVAO, airports4xp. Les cartes complètes FMEE du SIA n'ont pas pu être ouvertes. À relire par l'auteur : départ FMEE 12 (AIP 2015), longueur de l'axe LFPG 26R, terrains marqués [ESTIMÉ].
- **Décollage** : rotation poursuivie après l'envol, V2 + 15 kt jusqu'à 1 500 ft. Rafale : tenue de vitesse et crans de volets bornés.
- **Postes 3D** (`sup3d.ts`, `rafale.ts`, `coherence.ts`) : A320 et S-76 retrouvent leurs écrans (règle de masquage refaite dans le repère du poste) ; Rafale : trois écrans en 3D ; centrales alignées après un saut en vol.
- **Tests** : e2e_trajectoires 13 cas (voir le fichier), e2e_photo3d 13/13, `cours.py --verifier` à jour, types 0 erreur.
- **OGS Tracker** : non intégré (stations optiques au sol, sans rapport avec l'aviation). **Google Earth** : lien seulement.
- **Reste** : photos nettes de New York (`basemap.nationalmap.gov` à autoriser) ; approche RNP A de Nice ; relief trop grossier pour les falaises de La Montagne (mailles de 1,6 km) ; départ réel de La Réunion à relire.
- **Suites relancées** : themes 14/14, axe_piste 16/16, cartes 39/39, autopilotes 20/20, sol 15/15, fin_vol 9/9 (S-76, A330), mcp777 16/16, mcdu 45/46 (« ATC COMM », déjà en échec avant ; le test attend désormais le vrai démarrage du vol). Non relancés : e2e_acces_bord (6 appareils), e2e_radio.

## Bilan du 25/12/2026, 10:20 → 13:00 (Europe/Paris) — cohérence du vol, urgences, fin de vol, aiguille temporelle, paysage réel

- **Cohérence** (`coherence.ts`, `reactions.ts`, `conversations.ts`, `meteo.ts`) : annonces et dialogues selon la phase, le lieu, la météo et la panne ; « Annuler les imprévus / les incidents » à côté des titres, dans l'ordre inverse ; la radio suit la position (plus de Marseille près de La Réunion).
- **Corps et cabine** (`corps.ts`, `contact.ts`, `amenagements.ts`, `cabembarq.ts`) : jambes, dégagement entre sièges, semelles posées sur le sol, toilettes et offices, déplacement par flèches (écran et clavier).
- **Poste 3D** (`posterelief.ts`, `postevivant.ts`, `sup3d.ts`, `ecrans777.ts`) : bandeau peint « 250 · 270 · 35000 · −1000 » supprimé en 3D et en 2D ; panneau en volume aux valeurs réelles ; MCDU / CDU vivants. Cause racine : `sup3d.ts › occlusionFix` masquait boutons et fenêtres.
- **MAYDAY** (`urgences.ts`) : chaque motif déclenche la situation ; feu dehors et par les hublots, fumée, éclairage de secours, malaise, attitudes et paroles des voyageurs. Limite : les modèles n'ont pas de visage mobile.
- **Aiguille temporelle** (`aiguille.ts`) : toucher un point dehors ; couloir de 250 km de chaque côté ; ciel = approximatif.
- **Fin de vol** (`sortie.ts`, `chrono.ts`, `recap.ts`) : voyageurs puis équipage sortent ; chronomètre au choix ; récapitulatif (normal, ou événements avec mesures constatées) et suites pour le vol suivant.
- **Paysage réel** (`photo3d.ts`) : photos IGN (France, La Réunion, Antilles, Guyane, Mayotte) et Sentinel-2 ailleurs, posées sur le relief, si Internet. **Vérifié avec des tuiles factices seulement** : l'espace de travail n'a pas accès à data.geopf.fr, tiles.maps.eox.at ni elevation-tiles-prod.s3.amazonaws.com.
- **Site** : bouton Réinitialiser à côté du titre Cours ; documentation développeur et « code de la page » dans Admin seulement ; textes noirs sur noir corrigés (`themes.ts`, thèmes clair et gradé).
- **Tests** : e2e_aiguille 70/70 (10 aéronefs) ; e2e_urgences : 10 aéronefs sans échec, en trois passes ; e2e_fin_vol : 8 aéronefs vérifiés ; A330 et A350 à lancer ; e2e_contraste 8/8 (777, H125) ; e2e_reactions 18/18 (777) ; e2e_photo3d (tuiles factices) ; e2e_trajets 33/33 ; e2e_admin 51/51 ; e2e_cours_dev 13/13 ; e2e_mcp777 16/16 ; cours_pro 1198/1198 ; UPS 14/14 ; types 0 erreur.
- **À finir** : e2e_sol à relancer ; suites anciennes en cours ; e2e_themes 11/14 (à comparer avec la version précédente) ; bâtiments réels IGN autour des aéroports ; captures par thème.

## Bilan du 25/12/2026 (Europe/Paris) — compteur de vitesse SPEEDOMETER V3, fusionné

- Fusion de `pro/speedometer-vol` dans `pro/fondations-pedagogie` (45b5201), accord de l'auteur du 25/12/2026. Ni `main`, ni déploiement.
- « 🧭 Compteur » dans « ☰ Menu » : vitesse indiquée, sol ou Mach, limites, altitude, V/S, cap, distance. Affichage seul (`airdata()`), aucune physique ajoutée. Code : `frontend/src/legacy-ext/compteur.ts` ; module construit dans le dépôt speedometer (`docs/V3_VOL.md`) : `frontend/src/vendor/speedometer-vol.txt`.
- Tests après fusion : `tests/e2e_compteur.py` 54/54 (10 appareils, PC, téléphone, anglais) ; e2e_planche2d 46/46 ; e2e_trajets 21/21 ; cours_pro 1198/1198 ; UPS 14/14 ; types 0 erreur ; contrôle visuel 3/3 captures. Avant fusion, `e2e_menubar.py` avait 2 échecs, présents aussi sans le compteur ; non relancé après.
- Module rattaché au trajet « cadrans » du cours développeur ; thème `compteur-a320` ajouté à l'inventaire visuel.
- Reste : traductions (6 langues) non relues ; revue visuelle de l'auteur.

## Bilan du 24/12/2026 à 22:00 (Europe/Paris) — montée à bord réaliste, valise en main, pas synchronisés, documentation dans Admin

- **Demandes de l'auteur** : 18:57 (le passager du Learjet traverse l'avion ; escaliers et jambes dans tous les modèles), 18:58 (captures de toutes les entrées), 19:01 (cours développeur dans Admin → Documentation), 19:17 (poignée de la valise dans la main), 19:18 (pas synchronisés avec le son).
- **Montée et descente** (`legacy-ext/acces.ts`, `passerelle.ts`) : chaque accès est une suite d'appuis. Learjet 60 : escalier intégré ; S-76 : marches ; H125, R44, C172 : marchepied puis assise ; Rafale : échelle, verrière ouverte. Porte réellement percée dans la coque (pochoir + profondeur), entrée de cabine derrière ; la personne passe le seuil et s'éloigne dans le couloir. Passerelle : plancher plein, hublots retirés de l'embrasure. A330 : porte recalée sur la coque (elle était dessous, on traversait la paroi). Équipage en uniforme aussi sans passerelle. Cotes des marchepieds, portes et échelle : [ESTIMÉ].
- **Valise** : une seule fonction (`acces.ts`, `sac`), après la pose du corps ; remplace les deux anciennes. **Pas** (`legacy-ext/pas.ts`) : le son part à la pose du pied ; allure du geste = vitesse du déplacement ; pas programmés d'avance coupés tant que des personnages visibles marchent.
- **Autres défauts corrigés** : corrections d'articulation accumulées d'une image à l'autre (dos plié) ; erreur de `corps.ts` sur l'appui des mains ; bond d'une personne quand la place devant elle se libère ; marche du pilote qui hésitait entre marche et attente.
- **Admin → Documentation** : `#/admin/documentation` et `#/admin/documentation/cours[/trajet]` ; anciennes adresses renvoyées ; `/api/developpeur/*` réservé à ROLE_ADMIN ; COURS = aviation seulement.
- **Tests** : nouveau `tests/e2e_acces_bord.py` (10 aéronefs, équipage et passagers, montée et descente), tous les appareils sans échec, en deux passes ; e2e_admin 51/51 (32/32 sur la version autonome) ; e2e_cours_dev 13/13 ; e2e_trajets 21/21 ; e2e_acces 24/24 ; e2e_cours_pro 76/76 ; cours_pro 1198/1198 ; e2e_embarquement 54/54 ; e2e_occupants 54/54 ; e2e_blocs_calcul 27/27 ; UPS 14/14 ; types 0 erreur.
- **Non concluant** : e2e_emb_voir n'aboutit pas dans cet environnement (clic trop lent sans carte graphique, identique avant ce lot) ; e2e_vie_abord et e2e_son interrompus par le temps ; e2e_marche et e2e_mobile (« son relancé au toucher ») varient d'un passage à l'autre ; e2e_demo non exécuté (build de démonstration). Tests PHP : exécutés par la CI seulement.
- **Reste** : avis de l'auteur sur les captures et le rythme des pas sur téléphone ; H125, R44 et C172 : intérieur vu par la porte sombre et simplifié ; un seul siège visible par côté.
- Version autonome : COCKPIT_SCHOOL_PRO_24122026_v21.html.

## Bilan du 24/12/2026 à 18:00 (Europe/Paris) — planche 2D A350 et Rafale, remise à zéro, captures de tous les aéronefs

- **A350 (planche 2D)** : six grands écrans — cinq côte à côte (OIS + PFD, ND + VD, EWD, ND + VD, PFD + OIS), le sixième (SD) sous l'écran central [RÉFÉRENCÉ : Flight Global 2014, Leeham News 2015 ; partage des zones ESTIMÉ] ; train à droite du SD ; zones de guidage et de loupe recalées (`__PS_ZR__`, `PT.scrRect`) en vue 2D ; le poste 3D garde la planche commune.
- **Rafale** : contrôlé (ELG · ETM · ELD conformes) ; les joints de tôle ne traversent plus ses écrans (`rendu2d.ts`).
- Corrections : rayon négatif des cadrans quand la planche est très basse (hélicoptères, C172 — erreur « planche : arc » affichée) ; pilote automatique 777 (MCP) sur une rangée au lieu de 10 (il cachait le pare-brise) ; pilote automatique toujours au-dessus de la planche sur téléphone.
- **COURS** : flèche circulaire ↻ de remise à zéro (confirmation ; lecture, chapitres lus, exercices et statuts effacés, notes et favoris gardés ; « Reprendre ma lecture » disparaît, aussi envoyé au compte en ligne).
- **Captures** : 10 aéronefs × avant, arrière, extérieur, cockpit 3D, planche 2D, cabine (59 images ; Rafale monoplace sans cabine), planches-contacts par aéronef.
- Version autonome : COCKPIT_SCHOOL_PRO_24122026_v20.html (après la v19 de la session « trajets animés », intégrée par rebase).
## Bilan du 24/12/2026 à 17:00 (Europe/Paris) — trajets animés du Cours développeur

- Demande de l'auteur (24/12 16:38 et 16:40, schéma dessiné) : le cours de développement web suit le trajet projet → rendu visuel → bouton → backend → base de données → retour, avec des flèches animées ; même modèle pour toutes les pages, la 3D et les animations.
- `tools/scanner/trajets.py` (contenu) + `cours.py` (extraction et contrôle) → `backend/content/developpeur/cours.json` ; affichage `frontend/src/pages/TrajetCode.tsx`, en tête de `#/cours/developpeur`. Les cinq chaînes de blocs existantes sont gardées dessous.
- 47 trajets, 298 étapes. Les 31 adresses du site et les 101 modules `legacy-ext` sont rattachés à un trajet : la construction (et la CI) échoue si une page ou un module est ajouté sans trajet, ou si un extrait ne correspond plus au code.
- Pied de page : lien « Le code de cette page » (compte connecté) → trajet de la page. Adresse directe : `#/cours/developpeur/<trajet>`.
- Tests : e2e_trajets 21/21, e2e_cours_dev 13/13, e2e_acces 24/24, e2e_mobile 20/20, cours_pro 1198/1198, UPS 14/14, types 0 erreur, contrôle visuel 12/12 captures.
- Reste : traduire les textes des trajets (seuls les libellés de l'interface le sont, en 6 langues) ; détailler les modules rattachés à un trajet commun (101 modules, un trajet par mécanisme et non par module) ; avis de l'auteur sur les textes.
- Version autonome : COCKPIT_SCHOOL_PRO_24122026_v19.html.

## Bilan du 24/12/2026 à 16:30 (Europe/Paris) — bascule de thème 1 / 2

- Demande de l'auteur (24/12 15:30, vidéo et 6 images) : bouton « 1 / 2 » ; 1 = thème actuel (cockpit de luxe), 2 = thème « HUD » des images (acier anthracite, titre chromé, sous-titre « PLANE SIMULATOR » orange, liserés cyan, coins chanfreinés, onglets soulignés d'orange, boutons orange lumineux).
- `frontend/src/components/DesignToggle.tsx` (en-tête sur PC, panneau du menu sur téléphone ; mémorisé `cs-design`), styles en fin de `styles.css` (`html[data-design='hud']`), thème moteur « hud » (`legacy-ext/themes.ts`, aussi dans le menu 🎨 du simulateur), écran « Démarrer » (`fiche.ts`). Le thème 2 est sombre : le choisir en clair repasse en sombre.
- Vérifié : site et simulateur (écran de départ, vol A320) en thèmes 1 et 2, PC et téléphone, 0 erreur ; bascule, mémorisation au rechargement ; e2e_acces 24/24, e2e_mobile 20/20.
- Reste : emblème circulaire de l'avion de chasse des images non repris (logo ✈ cerclé orange/cyan) ; pages de cours « papier » inchangées.

## Bilan du 24/12/2026 à 12:45 (Europe/Paris) — planche 2D, onglets des matières

- **Planche 2D réaliste (COCKPIT2D-01, 68f5798)** : `frontend/src/legacy-ext/planche2d.ts`.
  - Teinte de planche propre à chaque appareil.
  - Panneau central Airbus (ISIS, horloge, train, AUTO/BRK, indicateur de freins) et Boeing 777 (ISFD, train, autofreinage, horloges) ; voyants MASTER WARN / CAUT.
  - 777 : écran primaire et écran inférieur au format Boeing (aussi dans le poste 3D).
  - Cadrans des hélicoptères et du C172 entièrement dans la planche ; cadres d'écrans non coupés ; pilote automatique au-dessus de la planche.
  - Tests : e2e_planche2d 42/42, e2e_mobile 20/20, e2e_acces 24/24, e2e_axe_piste 16/16.
  - Reste : A350 (6 grands écrans), Rafale non contrôlé.
- **COURS (demande du 24/12 11:53)** : boutons rouges supprimés des parties et des modules ; onglets des matières (mathématiques, physique, calculs, météorologie, géologie, médecine aéronautique, documents, History, calculatrice) en tête de l'accueil COURS (`MatieresOnglets`) ; page de partie « développée » : contenu et exercices de chaque module dans la page, premier module ouvert. Vérifié PC et téléphone (aucun bouton rouge, 7 modules, calculatrice, pas de défilement horizontal, 0 erreur).
- Version autonome : COCKPIT_SCHOOL_PRO_24122026_v18.html.

## Bilan du 23/12/2026 à 12:30 (Europe/Paris) — GO_PUBLIC_DEMO, chaîne Blender

- **Démonstration publique** (`docs/pro/GO_PUBLIC_DEMO.md`) : route `#/demo` ouverte sans compte (page « COCKPIT SCHOOL — Découvrir l'aviation autrement », avertissement « sans certification aéronautique », bouton « Lancer la démonstration », extrait de cours, cartes Poste A320 / Visite guidée / Cessna 172) ; vols `#/demo/cockpit`, `#/demo/visite`, `#/demo/cessna` (vols civils stables), bandeau « ← Retour » + avertissement en vol. Le moteur n'envoie rien au serveur pendant la démonstration (`__PS_NO_API__`).
- **Build de démonstration** : `node build.mjs --demo` → `frontend/dist-demo/` (21 Mo, 26 fichiers, statique, sans API ni compte, sans cours complets, PDF, études ni sourcemap ; `.htaccess` de sécurité). Toute autre adresse ramène à `#/demo`. Sur le site normal, `#/demo` est public mais les vols demandent un compte (moteur servi par l'API aux comptes connectés, F41).
- Tests : `tests/e2e_demo.py` 56/56 (PC et téléphone, navigation privée sans cookie, 7 adresses réservées refusées, 4 fichiers non publiés, image 3D non vide, aucune requête d'écriture, site normal : admin / développeur / simulateur toujours réservés) ; e2e_acces 24/24 (menu public : « Démo » ajouté, raison écrite) ; e2e_mobile 20/20 (19/20 au premier passage, instable) ; e2e_poignets 5/5 ; UPS 14/14 ; types 0 erreur.
- **Non publié** : aucune destination n'est autorisée. Décision attendue : destination de la prévisualisation HTTPS (gratuite et isolée).
- Limite : `app.js` contient le code des modules de cours (non accessibles par la navigation de la démonstration, mais lisibles dans le fichier).
- Chaîne Blender → GLB (610ea52) : boutons, molettes et fenêtres invisibles dans le moteur (PRA-026), chargement désactivé, ancienne casquette conservée.

## Bilan du 23/12/2026 à 11:40 (Europe/Paris) — GEN, poignets, relief des postes

- Directives : GO_REALISTIC_SHAPES (10:35), GO_AIRCRAFT_SCIENTIFIC_MODELING (10:44), GEN (11:03) enregistrées ; GEN inscrite dans AGENTS.md (`docs/pro/GO_GEN.md`). GO_REFERENCE_FIRST citée mais jamais reçue.
- Main droite relevée : cause racine (orientation de la main restaurée dans le monde par la cinématique inverse) corrigée pour toutes les mains posées ; `tests/e2e_poignets.py` 5/5 ; e2e_assis 23/23 ; e2e_occupants 44/44.
- Photothèque V1 inventoriée (`docs/references/PHOTOTHEQUE.md`, 30 photos sur 58 références ; R44, Learjet 60, H125 : aucune photo). Registre `docs/pro/REGISTRE_CONFORMITE_AERONEFS.md` (R44 Raven II documenté d'après le constructeur et le manuel de vol).
- Relief des postes à écrans (GEN : 5 appareils) : `posterelief.ts`. Non conforme encore (voir `docs/pra/PRA_COCKPIT_3D.md`).
- Décision attendue de l'auteur : méthode de reconstruction des cockpits (Blender original / achat de modèles / modèles fournis).

## Bilan du 23/12/2026 à 11:00 (Europe/Paris) — GO_PRA_TOTAL, cockpits 3D

- Directives reçues : GO_PRA_TOTAL (10:14), GO_COCKPIT_3D_REALISM_TOTAL (10:15, reçue deux fois), GO_COCKPIT_3D_GEOMETRY_CORRECTION (10:30). Enregistrées dans `docs/pro/`, règles permanentes dans AGENTS.md, CLAUDE.md, Definition of Done.
- PRA : `docs/pra/` (PRA_MASTER, PRA_INITIAL_AUDIT + inventaire.json produit par `tools/pra/inventory.py`, PRA_ISSUES_REGISTER 21 anomalies, PRA_SECURITY, PRA_COCKPIT_3D, PRA_HANDOVER). Décision : NO GO.
- Sécurité : dompurify 3.4.14 → 3.5.2 (0 vulnérabilité npm) ; aucun secret dans l'historique ; CSP en observation ; CodeQL, Gitleaks, Dependabot, `npm audit`, `composer audit` en CI (verte sur ba0bfb6, workflow Sécurité vert).
- JUPS renommé UPS (UPS-001 à UPS-093, `standards/ups/`, `tools/ups/verify.py`).
- Cockpits : deux causes corrigées (planche masquée par la face basse du poste générique ; cadrans éteints sans alimentation) → planche visible sur C172, H125, R44, S-76. La géométrie reste en boîtes : NON CONFORME à la directive (PRA-011, PRA-021).
- Bloquants : capture annotée en rouge et photos de cockpits réels non reçues ; le zip de références ne contient que des captures d'anomalies. Choix à faire : modélisation originale Blender → GLB, ou achat de modèles (accord requis).
- Tests : e2e_mobile 20/20 ; vérification UPS 14/14 ; build et types (3 erreurs anciennes).

## Bilan du 23/12/2026 à 10:30 (Europe/Paris)

- **French bee** (02dd175) : vols A350 rattachés à French bee, Paris-Orly ⇄ La Réunion (parcours complets et vols libres, dérive bleue sans logo). Les vols A350 au départ de CDG n'ont pas d'exploitant réel (Air France n'utilise pas l'A350 sur cette ligne) : gardés (adresses inchangées, tests) mais retirés des listes (`retire:true`).
- **A330-900 (A330neo) Corsair** (1824887) : appareil, cabine 352 sièges (20 J · 21 W · 311 Y, Corsair), poste Airbus commun A320/A330, missions et parcours Orly ⇄ La Réunion, 8 scénarios fictifs, atelier des systèmes, tour avion, vignette = rendu du modèle 3D. Silhouette dérivée de l'A350 mise aux cotes A330-900 [SIMPLIFICATION].
- Tests : e2e_parcours 36/36 (combinaison full-fw × lj60 périmée remplacée, raison écrite ; 9 appareils au scénario panne moteur) ; parity_flight 22/22 (cas A330 ajouté) ; e2e_axe_piste 16/16 (A330 ajouté) ; e2e_sens_marche 9/9 ; e2e_mobile 20/20 ; e2e_acces 24/24. Échecs non liés aux changements : e2e_gps 14/15 (« réponse du contrôle », instable : 12/15 sans les changements), e2e_tour 109/110 (check-list A320 en question/réponse), e2e_fiche_lancement 3/4 (Rafale). e2e_interface : **interrompu** (délai).
- **Directives reçues** : GO_VISUAL_SHARPNESS_TOTAL (09:39), GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL (09:44, texte tronqué au § 02), GO_JUPS (09:45). Inscrites dans `AGENTS.md` et le nouveau `CLAUDE.md`.
- **Contrôle visuel** : `tools/visual_qa/run.py` (captures, 3 par thème, galerie HTML, AVANT/APRÈS avec écart de pixels, PC + mobile) ; inventaire `tools/visual_qa/themes.json` (41 thèmes).
- **JUPS** (pilote) : `standards/jups/` (93 exigences avec l'état réel : 43 appliquées, 41 partielles, 9 non appliquées), Definition of Done, extraction des directives, `j3ds.config.yml`, `tools/jups/verify.py` (14 contrôles, ajouté à la CI). Dépôt central et autres dépôts : **en attente d'accord**.
- **Captures (09:39)** : 50 captures, 9 thèmes (cours maths, géologie, médecine ; parcours guidé et automatique ; cockpits des 10 appareils ; cabines A320/A330/A350/777 ; démonstration de sécurité A320/A330 ; personnages). Défauts relevés : VQ-01 à VQ-04 (`docs/pro/MATRICE_QUALITE_VISUELLE.md`), dont la planche de bord sans instruments lisibles en vue « poste » sur 9 appareils sur 10.
- **CI** : verte sur aba9a06 (étape JUPS comprise). Les deux commits précédents étaient rouges : test serveur qui attendait 8 appareils (corrigé, raison écrite).
- **Prochaine action** : VQ-01/COCKPIT2D-01 (instruments du poste), recapture A330/A350 au parking d'Orly, AVANT/APRÈS de la piste avec un cadrage utile, sélecteur de profil graphique dans l'interface, puis laboratoire, scénarios SCN-FEU-01 / SCN-SURETE-01 / SCN-COH-01.
- **Netteté** (commencé) : système central `window.__PS_GFX__` (profils économie / standard / haute, résolution interne, plancher de filtrage anisotrope pour toutes les textures). Causes relevées : textures de pistes de 64 px de large, façades 64×128, écrans de poste 440-512 px, anisotropie fixée à 4 dans plusieurs modules.

## Bilan du 23/12/2026 à 05:30 (Europe/Paris)

- Directive GO_AUDIO_VISUAL_TESTS_PRO complétée (sections 26 à 33 reçues à 04:52, ajoutées sans toucher 01 à 25).
- AUDIO VISUAL TESTS LAB, lot 1 (COURS › Laboratoire, `#/cours/labo`) : page et 14 espaces ; CALIBRATION ; AUDIO (AUD-01, 02, 03, 04, 05, 20) avec sécurité auditive ; REACTION (REA-01) ; VISUAL (VIS-05 E directionnel) ; RESULTS (sur l'appareil, pour l'élève seul, validé par l'auteur à 04:59).
- Défaut trouvé par les tests et corrigé : le compresseur Web Audio ajoutait un gain de compensation automatique (crête 0,52 pour un plafond de 0,25) ; remplacé par un limiteur dur (crête 0,238).
- Tests : tests/e2e_labo.py 33/33 ; cours_pro.mjs 1198/1198 ; cours développeur régénéré.
- Documents : docs/labo/ (AUDIO_SAFETY, AUDIO_VISUAL_TESTS_ARCHITECTURE, CALIBRATION_PROTOCOL, TEST_RESULTS_SCHEMA) ; registre docs/pro/REGISTRE_AUDIO_VISUAL_LAB.md (4 lignes cochées).
- 05:45 : chaque boîte d'appareil liste et lance ses parcours (Paris ↔ La Réunion visibles) ; système ✓ compris / ✗ pas compris dans tous les parcours, rapport de fin, demande d'éclaircissement, page « Mes notions à revoir » (COMPRIS-01). Tests : parity_flight 20/20, e2e_mobile 20/20, e2e_fiche_lancement 4/4, e2e_labo 33/33.
- 06:15 : cours « Géologie pour l'aéronautique » (20 chapitres, sources vérifiées) ; COGNITIVE LAB (Stroop, 2-back, go/no-go, barrage, empan, session complète, résultats de fin). Tests : e2e_labo 38/38, e2e_cours_pro 76/76, cours_pro.mjs 1198/1198. Version autonome v18.
- CI : rouge du lot 1 du laboratoire (3f016d2) à 34e8ca9 à cause d'une erreur de type dans labo/audio.ts ; corrigée (retour aux 3 erreurs anciennes connues).
- Restent : BARRE-BOUTONS-01 (barre unique des petits boutons), REEL-100-01 (audit aéroports et aéronefs réels), rattachement des vols A350 à un exploitant réel (décision de l'auteur), COCKPIT2D-01, scénarios SCN-FEU-01, SCN-SURETE-01, SCN-COH-01.
- Nouvelles demandes de 04:59 : cours de géologie aéronautique exhaustif ; barre unique pour les petits boutons flottants (détachable ou en bloc) ; parcours Paris ↔ La Réunion invisibles ; 100 % des parcours avec aéroports et aéronefs réels.

## Bilan du 22/12/2026 à 23:20 (Europe/Paris)

- Bouton Météo · incidents dans les parcours du menu (METEO-BTN-01) ; liens directs Introduction / Test de niveau / Académie / Atelier / QCM dans le menu du simulateur (ATELIER-01).
- Tests : e2e_mobile 20/20, e2e_meteo_coherence 7/7, e2e_incidents 32/33 puis 33/33 au second passage (contrôle radar sensible au temps de rendu).
- Directive GO_AUDIO_VISUAL_TESTS_PRO enregistrée avec son registre (AVL-00 à AVL-24) ; texte reçu tronqué au § 26.
- Version autonome : COCKPIT_SCHOOL_PRO_22122026_v17.html.
- Prochaine action : décider avec l'auteur l'ordre de COCKPIT2D-01, des scénarios (SCN-FEU-01, SCN-SURETE-01, SCN-COH-01) et du laboratoire AVL.

## Bilan du 22/12/2026 à 22:15 (Europe/Paris)

- Réorganisation demandée par l'auteur (21:45-21:54) : menu ENTRÉE · COURS · SIMULATEUR · CONTACT · CONNEXION, Admin en pied de page ; page ENTRÉE (introduction au projet) ; CONTACT (espace suggestions, prénom + e-mail, serveur + Admin) ; aucune note aux élèves ; COURS classé en 9 rubriques ; menu du simulateur allégé (lien vers COURS), titres, ligne directrice par appareil, bloc Missions et vols libres. Détail : `docs/pro/OBS_REGISTRE.md` (NAV-01 à GEOLOGIE-01).
- Tests : e2e_acces 24/24 et e2e_admin 36/36 (attentes mises à jour pour le nouveau menu, décision citée) ; e2e_fiche_lancement 4/4 ; e2e_cours_pro 75/76 (échec préexistant) ; parcours COURS → test de niveau ouvert dans le simulateur ; Contact hors ligne. Serveur : SuggestionControllerTest écrit, à exécuter par la CI (Packagist bloqué ici ; `php -l` sans erreur).
- Migration nouvelle (développement, pas de production) : Version20261222210000 (table `suggestion`).
- Version autonome : COCKPIT_SCHOOL_PRO_22122026_v15.html.
- En-tête (22:07) : interrupteur près du menu sur PC ; sur téléphone, interrupteur à gauche, nom au centre, drapeau à droite, panneau de menu vertical (ENTETE-01) ; 22:13 : « ☰ » à gauche, nom au centre sur deux lignes, drapeau à droite, interrupteur dans le panneau (ENTETE-02). Version autonome v16.
- CI GitHub : verte sur 51169693243 (serveur, interface, migration) après trois corrections (cours développeur régénéré, test des suggestions, attente « 6 cycles » depuis le Cours V).
- Prochaine action : COCKPIT2D-01, SCN-FEU-01, SCN-SURETE-01, SCN-COH-01, GEOLOGIE-01.

## Bilan du 22/12/2026 à 21:55 (Europe/Paris)

- THEME-01 : interrupteur ( O ) sombre / clair sur toutes les pages et dans le simulateur (`components/ThemeToggle.tsx`, `styles.css`, thème « Clair » dans `legacy-ext/themes.ts`). Défaut corrigé pendant le test : le moteur relisait le choix mémorisé un cycle trop tard et revenait au clair.
- ETUDE-02 : étude N722BD ouverte dans un calque plein écran quand un nouvel onglet est bloqué (version autonome dans un aperçu d'application).
- FAA-PANNEAU-01 : panneau « Incidents FAA » dans le menu du simulateur (`legacy-ext/incidents.ts`).
- Tests : parity_flight 20/20 ; e2e_fiche_lancement 4/4 ; e2e_cours_pro 75/76 (échec préexistant) ; thème (bascule clair puis sombre, site et simulateur) ; panneau (86 cartes, filtre, lien) ; étude en calque (fenêtres bloquées).
- Version autonome : COCKPIT_SCHOOL_PRO_22122026_v14.html.
- Demandes enregistrées, non commencées : COCKPIT2D-01, SCN-FEU-01, SCN-COH-01, SCN-SURETE-01 (`docs/pro/OBS_REGISTRE.md`).
- Prochaine action : COCKPIT2D-01 (écrans noirs de la planche 2D, puis réalisme par appareil), puis SCN-FEU-01 et SCN-SURETE-01.

## Bilan du 22/12/2026 à 20:50 (Europe/Paris)

- HISTORY intégré à COURS (`#/cours/histoire`) : les 86 pages de la bibliothèque FAA « Transport Airplane Lessons Learned » (98 lignes de l'amorce, toutes marquées VÉRIFIÉ), frise année par année 1953-2013, une fiche par accident (synthèse, leçons retenues, mesures adoptées, recommandations séparées, lien FAA), illustration schématique SVG par accident (silhouette selon le type d'avion + pictogramme du thème ; pas une photographie, photos sur la page FAA), filtres par thème et recherche, fiche de synthèse globale imprimable classant par thème les leçons de chaque accident (`#/cours/histoire/fiche`). Textes FAA non recopiés : liens.
- Bloc MÉDICAL intégré à COURS (`#/cours/medical`) : cours général de médecine aéronautique (hypoxie et TUC FAA AC 61-107B [RÉFÉRENCÉ], pression, désorientation, vision, fatigue, aptitude), relié aux accidents HISTORY. Aucune donnée médicale personnelle ; aucun diagnostic produit.
- Interface : libellés traduits dans les 6 langues. Version anglaise des fiches : la page FAA d'origine elle-même (décision de l'auteur, 22/12 21:24) ; en anglais, chaque fiche porte un lien « English version » vers sa page FAA, et un bandeau l'explique (testé : 86 liens en anglais, 0 en français). Autres langues : synthèses en français (limite).
- Tests : pages HISTORY/MÉDICAL sans erreur JS (86 fiches, 45 années, filtre « Météo » = 15, 412 px) ; e2e_cours_pro 75/76 et e2e_cours_dev 12/13, échecs identiques sur le commit précédent (préexistants : nombre de cycles ; numéros de lignes des blocs du cours développeur).
- Version autonome remise : COCKPIT_SCHOOL_PRO_22122026_v13.html (41,9 Mo, construite sur 3f99d0e). Captures (2 par écran) : HISTORY, MÉDICAL, SIMULATOR, CABINE, AVANT COCKPIT, COCKPIT 2D.
- Observé sur les captures (A320, vol en pause, 3D logicielle) : en planche 2D, les écrans PFD/ND/ECAM apparaissent noirs. À vérifier sur un vrai navigateur avant de conclure (INS-02).
- Prochaine action : vérifier les écrans de la planche 2D, puis BIO-04, INS-02 (audit), LJ-3D-01 ; traduction du contenu HISTORY hors anglais (de, it, es, ja, ar).

## Bilan du 22/12/2026 à 20:30 (Europe/Paris)

- GO_LEARJET_SYNC_PRO : LEARJET ÉTUDE PRO v1.0 construite par `tools/learjet_etude.mjs` (étude d'origine inchangée + thème et transition communs + couche `frontend/etudes/pro/`) ; 19 rubriques, retour, vues dans le référentiel avion, 7 langues d'interface ; fiche d'accidentologie ERA27MA026 vérifiée sur le NTSB. Documents : `docs/learjet/` (matrice, rapport, registre, limites, passation, changelog, captures avant/après).
- GO_REALISME_BIOMECANIQUE_INSTRUMENTATION_TOTAL : enregistré, 16 cases dans `docs/pro/REGISTRE_REALISME_BIOMECANIQUE.md`, aucune cochée (rien n'est complet et testé partout).
- HISTORY : amorce de 98 événements transmise par l'auteur (`data/history/amorce_faa_lessons_learned.csv`), toutes À VÉRIFIER.
- MEDICAL : aucune donnée reçue ; règle de confidentialité posée (`.gitignore` : `prive/`, `medical-personnel/`) ; jamais dans le dépôt, la version autonome ni les démonstrations.
- Tests : 26/26 commandes de l'étude sans erreur (original et PRO), navigation et vues testées, captures desktop et mobile.
- Prochaine action : BIO-04 puis INS-02 (audit), LJ-3D-01.

## Bilan du 21/12/2026 à 21:15 (Europe/Paris)

- Réalisé : parcours Learjet 60 (4, `learjet.ts`), aéroports du bloc Aéroports, bâtiment d'affaires et escalier ; gilets et masques réalistes ; navigants de la démonstration tournés vers les passagers (vérifié par calcul) ; mouvements des membres adoucis (`corps.ts`) ; tête en position de sécurité limitée par le pas des sièges (`cabine.ts`, `corps.ts`).
- Tests : parity_flight 20/20, e2e_parcours (attente mise à jour : le Learjet 60 a ses propres parcours, décision de l'auteur du 21/12 19:26), e2e_fiche_lancement 4/4, e2e_assis 23/23, corps_penetration OK, cabine_geometry OK.
- Restes : voir `docs/pro/OBS_REGISTRE.md`, ajouts du 21/12 (nuit) : PERSO-01 en cours, REALISME-01, PHYSIQUE-01, CRASH-01, VITRES-LJ, unité d'altitude du bloc Aéroports ; audio N722BD attendu.
- Prochaine action : VITRES-LJ, puis REALISME-01 par lots (tracteur, véhicules, nez du Learjet).

## Bilan du 21/12/2026 à 19:00 (Europe/Paris)

- Projet : COCKPIT SCHOOL SIMULATOR PRO · dépôt JD-Dimitri/cockpit-school · branche `pro/fondations-pedagogie` · dernier commit : voir `git log -1`.
- Réalisé : OBS-04 démonstration de sécurité (`frontend/src/legacy-ext/securite.ts`) ; gilets de sauvetage portés dans les situations au-dessus de l'eau ; étude N722BD (Learjet 60) intégrée (`frontend/etudes/`, copiée par `build.mjs`, intégrée à la version autonome par `tools/standalone.py`, ouverte hors ligne par `legacy-ext/etudes.ts` avec three.js r128 local et sans les polices distantes). Version autonome remise : COCKPIT_SCHOOL_PRO_21122026_v10.html. Moteur : `CABIN.cam()` expose `aisles`, `exits`, `floor`, `z0`, `zEnd` (ancre du correctif de `Simulator.tsx` mise à jour).
- Tests exécutés : parity_flight 20/20, e2e_cabine3d 10/10, e2e_occupants 54/54, e2e_assis 23/23, cabine_geometry OK ; démonstration et gilets vérifiés sur A320 avec captures (`docs/pro/captures-20122026/secu_*`, `gilets_a320.png`).
- CI GitHub : non vérifiée.
- Restes : audio du vol N722BD (fichier attendu de l'auteur) ; démonstration à capturer sur A350 et 777 ; regard des passagers vers le navigant ; traductions des nouveaux textes ; OBS-03 test automatique des masques.
- Prochaine action : intégrer l'audio N722BD dès réception, puis captures A350/777 de la démonstration.

## Bilan du 21/12/2026 à 13:40 (Europe/Paris)

- Projet : COCKPIT SCHOOL SIMULATOR PRO · dépôt JD-Dimitri/cockpit-school · branche `pro/fondations-pedagogie` · dernier commit 092c6f1 (poussé).
- Réalisé et poussé aujourd'hui : porte-avions (personnages articulés), parcours Rafale de montée rapide et ciel d'altitude, menu (parcours par appareil, rubrique Scénarios en tête), nuages (horizon couvert, cumulus), verrière du Rafale, Cours V (18 modules, 101 exercices, 185 QCM), cockpits de nuit, planche du Cessna 172 réparée, bord du terrain fondu, vitres du poste transparentes vues de dehors, essuie-glaces animés.
- Tests exécutés : parity_flight 20/20, e2e_occupants 54/54, e2e_incidents 33/33, e2e_systemes 18/18, e2e_meteo_coherence 7/7, e2e_habillage 9/9, e2e_assis 23/23.
- CI GitHub : non vérifiée (pas d'accès à l'API depuis cet environnement).
- Restes : traductions (6 langues) des nouveaux textes ; OBS-03 (test automatique des masques), OBS-04 (démonstration de sécurité) ; vues de la cabine qui n'avancent pas avec les flèches en capture ; panneau du pilote automatique ouvert par défaut en vue poste du Rafale ; essuie-glaces des hélicoptères (H125, S-76) ; chargeur de modèles GLB.
- Prochaine action : OBS-04 démonstration de sécurité, puis traductions.

## Réalisé (cause trouvée dans le code avant chaque correction)
- **OBS-12** physique : traînée de décrochage (plaque plane 2·sin²α, [ESTIMÉ]) et désengagement AP/ATHR en décrochage, dans le moteur d'origine et le moteur Pro. FL350 → sol en décrochage tenu : 3 à 4,5 min (avant : 19 à 23 min).
- **OBS-14** : la carte météo affichait l'altitude ÉTUDIÉE (réglage figé, arrondi à 500 ft) ; nommée comme telle, altitude vraie de l'avion affichée à côté.
- **OBS-13** : « Stall, stall » sous « Contrôle aérien » : la catégorie « ac » était écrasée par l'habillage de speak() ; alarmes GPWS/TCAS attribuées à l'appareil.
- **OBS-08** : hiérarchie P1 à P5 dans la file des voix ; alarme en tête et interrompt une annonce ordinaire ; annonces ordinaires annulées en urgence, notées pour FIS.
- **OBS-16** : barre « Poste · Hublot · Moteur · Vue » placée dans une zone libre, sinon repliée.
- **OBS-09** : imprévus météo validés (même table d'incompatibilités) ; mode instructeur « TEST ARTIFICIEL ».
- **GRA-3D-02 / FIS-3D-02** : équipage rattaché à l'épave après un accident ; état des occupants « indéterminé » et annonces annulées dans le compte rendu.
- **GRA-3D-03** : pochoir du pare-brise en face avant seulement ; captures AVANT/APRÈS dans `docs/pro/captures-20122026/`.

## Tests exécutés jusqu'au bout
parity_flight 20/20 ; e2e_communications 9/9 ; e2e_zoombar 15/15 (1366×768, 1920×1080, 390×844) ; e2e_occupants 33/33 mesurées sur 9 appareils (777, A320, A350 : écart avant/après NON MESURÉ, équipage non affiché à la distance du test) ; e2e_meteo_coherence 7/7 ; e2e_incidents 33/33.
e2e_son : 83/91 ; version d'avant les changements (0d033b7) : 80/91. Échecs dans les deux sur les niveaux d'ambiance sous rendu logiciel, variables d'un passage à l'autre ; aucun lié à la file des voix.
e2e_dialogue : 17/19, et 17/19 aussi sur la version d'avant (0d033b7), avec des vérifications en échec différentes à chaque passage : suite instable, antérieure à ce lot. Corrigé en route : « Retard… » dit par un passager était pris pour l'alarme RETARD ; les alarmes ne sont plus reconnues que dans les énoncés anglais.

## Non fait, à reprendre
- GRA-3D-01 (Rafale et modèles détaillés), OBS-10 (personnages articulés importés) : aucun téléchargement de modèle possible depuis l'environnement de travail (accès réseau limité aux registres de paquets). Accord de l'auteur noté dans AGENTS.md (licences libres, sans achat).
- OBS-02, 03, 04, 05, 06, 07, 11 ; GRA-3D-04 à 06 ; FIS-3D-01 ; zones sombres peintes du pare-brise vu de loin.
- TRAFIC-ADSB-01 (nouvelle demande, récepteur ADS-B sur Raspberry Pi).

## À voir et écouter par l'auteur
Décrochage prolongé (rythme de descente), alarme « Stall » par-dessus une annonce, barre des vues sur mobile, épave avec équipage, pare-brise du 777 de face. Aucune validation humaine faite.

## Prochaine action
OBS-03 (dépressurisation et masques), puis OBS-04 (démonstration de sécurité) : séquences cabine qui reposent sur l'équipage et les passagers existants.

## Jauges (estimations)
JP (lot correctif n°02, 16 observations + 8 références 3D) : 30 % (8 corrigées et testées ou partielles sur 24 ; les plus lourdes, modèles 3D et personnages articulés, restent). JPGLOB : 56 %.

---

# BILAN_BASCULE_HORS_LIMITE — 20/12/2026, 15:20 (Europe/Paris)

- **Projet** : COCKPIT SCHOOL – PLANE SIMULATOR (PRO). **Dépôt** : JD-Dimitri/cockpit-school. **Branche** : `pro/fondations-pedagogie`. Aucune fusion dans main, aucun déploiement.
- **Dernier commit** : voir `git log -1` (code du lot accident : 4f49292 ; serveur FIS : commit suivant). **CI** : résultats dans GitHub Actions, voir `docs/pro/FIS_REGISTRE.md`.
- **Environnement** : Claude, navigateur. Statut : ACTIF (consommation À VÉRIFIER par l'auteur). Dernière REINIT. hebdomadaire connue = 25/12/2026 à 05:00.
- **Demandes du jour** : sept directives dans `docs/pro/directives-20122026/` (01 à 07). La 07 (chantier FIS : accidents, enquêtes, boîtes noires, retour d'expérience) s'ajoute aux autres, elle ne les remplace pas.

## Réalisé le 20/12
- **Textes** : un seul bloc de sous-titres par phrase, placé hors des fenêtres (`soustitres.ts`). Fenêtres redimensionnables, position gardée (`fenetres.ts`).
- **Visite extérieure** : pilote devant l'équipement, vue mobile autour, vue basse pour les trains, mains naturelles ; pieds et sols (`sol.ts`, `marche.ts`, `humains.ts`, `tourAvion.ts`).
- **Météo et personnages** (`tenue.ts`) : imperméable, parka, gilet, vent, froid. Neige coupée verticalement : corrigée (`meteo3d.ts`).
- **Ligne jaune TAS** sur le ND, distincte de la route (`instruments.ts`).
- **Accident** (`enquete.ts`) : une seule boîte, causes tirées des enregistrements, secours qui arrivent avec un délai selon le lieu, boîte noire sur écran, PDF, bilan daté repris dans les documents et les étapes ; passager violent, alerte à la bombe, détournement.
- **Serveur** : vols horodatés, rapports figés avec empreinte, événements, enseignements à valider, télémétrie par blocs, e-mail vers une adresse saisie avec suivi. Migrations 20261220140000 et 20261220170000.

## Tests exécutés
e2e_enquete : huit appareils (les deux échecs du C172 corrigés, puis C172 et H125 : 22/22) et sûreté 4/4. e2e_visite3d : huit appareils. e2e_interface : bloc, neige, TAS, dix tailles d'écran. precipitations 63/63 ; marche 23/23 ; physique 12/12 ; mobile 20/20 ; croix 8/8 ; voix_visite 27/27.
**Échecs ouverts** : mcdu 45/46 (« ATC COMM : connexion établie », échoue aussi sur la version précédente, cause non trouvée) ; tour A320 27/28 (attente de la lecture question/réponse, instable) ; son A320 interrompu, donc non validé.
**Non relancés** : monde, vuesol2, profil, vigie, incidents, cartes, i18n, dialogue, preparation, cours_pro, front, admin, auth_pdf, refonte3d, embarquement, emb_voir, valise, habillage, meteo, atmos, radar, cabine.

## À voir et écouter par l'auteur
Rien de ce lot n'a encore été validé par un humain : visuel, son, fluidité.

## Prochaine action
Suivre `docs/pro/FIS_REGISTRE.md` : aligner l'interface sur la directive 07 (faits, hypothèses, cause probable ou indéterminée ; validation des enseignements ; destinataire de l'e-mail ; reconstitution du vol).
Ensuite : matrice d'audit du réalisme ; MCDU/CDU par appareil (plafonnier du 777 encore de type Airbus) ; météo avec équipage, contrôle et passagers ; parcours Rafale ; villes, fleuves, routes ; CODE SCANNER ; gestion des élèves.

## Blocages et décisions attendues
`MAILER_DSN` à régler par l'auteur sur son serveur (secret, jamais dans Git) : sans lui, aucun e-mail réel. Directive MÉTÉO-SYNC-01 coupée à la fin (« sans nécessiter son »). PHY-002 à PHY-008. `composer.lock`. Espace Développeur : visible par tous ou réservé ? 30 s par point ou pour toute la visite ?

## Jauges (estimations)
JP (demandes du 20/12 avant FIS) : 60 %. JP (chantier FIS) : 20 %. JPGLOB : 55 % (le périmètre a grandi avec FIS ; il n'y a pas de recul).

---

## Bilan du 20/12/2026, nuit — demandes du 19/12 à 22:55 (Europe/Paris)

- **Projet** : COCKPIT SCHOOL – PLANE SIMULATOR (PRO). **Dépôt** : JD-Dimitri/cockpit-school. **Branche** : `pro/fondations-pedagogie`. Ni fusion, ni déploiement.
- **Environnement** : Claude, navigateur. Statut : ACTIF. REINIT. hebdomadaire = 25/12/2026 à 05:00.

## Réalisé
- **Redites** (`conversations.ts`) : ancienne liste sans mémoire retirée ; 27 dialogues de pilotes au lieu de 6, passerelle 8, cabine 6, aéroclub 7, hélicoptère 5, Rafale 3. Jamais deux fois dans un vol ; sujets épuisés : silence.
- **Voix coupées** (`son.ts`, `N.finir`, `N.veille`) : une file unique ; la suite attend la fin réelle de la voix ; textes longs dits phrase par phrase ; en pause, la phrase finit et le dialogue reprend ensuite.
- **Contrôle visuel** (`tourAvion.ts`) : 30 s par point, Pause, panneau « But · À contrôler · Pas de vol si ». Automatique : coches, anomalie, bilan et étape suivante sans clic. Un seul point à la fois, dans l'ordre (avant : plusieurs points validés d'un coup).
- **Cours** : deux onglets, Cours aviation (`#/cours`) et Cours développeur (`#/cours/developpeur`).
- **Vêtements** : aucun personnage déshabillé trouvé avec le code actuel (cabine : 8 appareils ; autres lieux : A320 et A350). Le défaut est dans la version HTML du 19/12 à 16 h.

## Tests
voix_visite 27/27 ; tour 110/110 (en plusieurs passages) ; dialogue 19/19 ; son A320 19/19 ; preparation 20/20 ; cours_pro 76/76 ; front 50/50 ; admin 36/36 ; auth_pdf 71/71 ; cours_dev 13/13. `e2e_habillage_lieux.py` : A320 complet, A350 jusqu'au poste ; interrompu ensuite (C172 et S-76 non vérifiés hors cabine).
Mode automatique A320 déroulé des batteries au roulage sans clic ; embarquements laissés à leur durée normale.
Non relancés : monde, vuesol2, profil, vigie, incidents, cartes, i18n, marche, mobile.

## À écouter et voir par l'auteur
Vraies voix du PC (essais faits avec une voix simulée), rythme de 30 s, lisibilité du panneau.

## Prochaine action
Suites non relancées, puis parcours Rafale. Décisions toujours attendues : voir le bilan suivant.

## Jauges (estimations)
JP (demandes du 19/12 à 22:55) : 95 %. JPGLOB (projet PRO) : 59 %.

---

## Bilan du 19/12/2026, cycle de stabilisation du soir (Europe/Paris)

- **Projet** : COCKPIT SCHOOL – PLANE SIMULATOR (version PRO). **Dépôt** : JD-Dimitri/cockpit-school. **Branche** : `pro/fondations-pedagogie`.
- **Dernier commit de code** : 67b36a5 et le commit de ce bilan (test PDF, matrice). Aucune fusion dans main, aucun déploiement. `realistic-3d-immersion` gelée.
- **Environnement** : Claude, dans le navigateur. Statut : ACTIF. Consommation de la session : À VÉRIFIER par l'auteur. Limite hebdomadaire : REINIT. = 25/12/2026 à 05:00.
- **Règles** : lire `AGENTS.md` (créé ce soir).

## Réalisé
- **STAB-001** zone météo : elle avançait à la bonne vitesse (80 % du vent à 12 000 ft : 14,7 km calculés, 14,6 km mesurés en 20 min), mais sur une minuterie d'une seconde. Une image longue (3,1 s mesurées) laissait lire une position en retard. La position est maintenant recalculée à l'instant simulé à chaque lecture (`meteo.ts`, `champ.ts`). Test inchangé.
- **STAB-002** valise : elle montait seule au coffre (0,5 à 1,4 m des mains). Nouveau geste : accroupi, poignée, seconde main, un pas, appui sur le rebord, poussée (`cabembarq.ts`, `corps.ts` : `C.bend`, `h.lift`). Coffre central : celui qui s'ouvre vers l'allée du passager.
- **STAB-003** METAR réel : la météo par défaut, reposée 2,5 s après le départ, écrasait le choix « Réel ». Choix retenu, zones, imprévus, turbulence et givrage remis à zéro.
- **Régression corrigée** : passagers éloignés en sous-vêtements (clone de matériau sans le code des vêtements, introduit à midi).
- Espace **Développeur** (documentation complète + **Cours développeur** : 22 blocs de vrai code, 5 chaînes, 16 liens dont 8 prouvés) ; **Admin** réduit à e-mail, prénom, date d'inscription ; **Retour** sur toutes les pages sauf l'accueil.
- **Calculatrice, Convertisseur, Aviation** séparables, déplaçables, « Rendre visible » dans tous les espaces (ordinateur).
- Propositions à valider : `docs/pro/PROPOSITION_PHY_002_008.md`, `docs/pro/EVALUATION_RELIEF_EXTERNE.md`.

## Tests automatiques, exécutés jusqu'au bout
| Suite | Résultat | Remarque |
|---|---|---|
| atmos | 72/72 | |
| meteo (8 parcours) | 175/176 | échec A320 « neige à l'écran » corrigé, A320 rejoué : 22/22 |
| preparation | 20/20 | environ 25 min ici (rendu logiciel) |
| radar | 20/20 | dernier code |
| valise | 27/27 | A320, A350, B777 (le Learjet n'a pas de coffre) |
| refonte3d | 56/56 | |
| habillage | 9/9 | huit appareils ; avant : 36 passagers sur 36 non habillés |
| embarquement / emb_voir | 54/54, 48/48 | embarquement : 53/54 sous charge, 54/54 seul |
| front / admin / cours_dev / blocs_calcul | 50/50, 36/36, 13/13, 27/27 | |
| auth_pdf | 71/71 | les 4 boutons en plus sont les Cours III et IV : attente du test mise à jour |
| Standalone v2 hors ligne | admin 26/26, cours_dev 13/13, blocs 27/27, habillage 3/3 | blocs : 1 passage sur 4 en échec sous charge, non expliqué |

Aucun test ignoré ni désactivé. Non relancés ce soir : son, monde, vuesol2, profil, vigie, incidents, cartes, i18n, marche, dialogue, mobile.

## Validation humaine à faire (PC de l'auteur)
Son (voix, casque), fluidité 3D, geste de la valise, déplacement des blocs, relief fin en ligne, METAR en direct.

## Prochaine action
1. Relancer les suites non relancées. 2. Parcours Rafale (France–Italie–France, 18 étapes ; montée haute altitude, 12 étapes). 3. Villes, fleuves, routes. 4. Suite du CODE SCANNER (analyse, dépendances, duplications, sécurité). 5. Gestion pédagogique côté élève. Admin : maintenance.

## Décisions attendues
PHY-002 à PHY-008 (proposition écrite) ; directive météo : 261 lignes retrouvées au dépôt, les 66 autres introuvables, rien d'inventé ; hébergement (reporté) ; documentation Développeur visible par tous les élèves connectés, ou réservée ?
**composer.lock** : à versionner (application Symfony). Il est produit par la CI (artefact « composer-lock »), mais son téléchargement est bloqué depuis l'environnement de Claude : le récupérer sur GitHub → Actions, le mettre dans `backend/`.

## Jauges (estimations)
JP (stabilisation) : 90 %. JPGLOB (projet PRO) : 58 %.

---

# Historique des bilans précédents

## Bilan du 19/12/2026, 16:00 (Europe/Paris)

- **Projet** : COCKPIT SCHOOL – PLANE SIMULATOR (version PRO). **Dépôt** : JD-Dimitri/cockpit-school. **Branche** : `pro/fondations-pedagogie`.
- **Dernier commit de code** : `412c96b`, poussé ; le commit suivant ne modifie que ce bilan.
- **État Git** : dossier propre, branche locale et distante identiques.
- **CI sur 412c96b** : verte (interface, serveur, migration), exécution 50502028857.
- **Version standalone** : COCKPIT_SCHOOL_PRO_19122026.html (32 Mo), construite depuis ce code et remise à l'auteur ; testée hors ligne avant la dernière correction de turbulence, pas après.
- **Environnement** : Claude, session utilisée à 92 % (63 % de la semaine). Statut : HORS LIMITE imminent. **REINIT. = 19/12/2026 à 17:40** ; limite hebdomadaire : vendredi 25/12/2026 à 05:00.
- **Gelée** : `realistic-3d-immersion`. Aucune fusion dans main, aucune mise en production.

## Réalisé
Source météo unique et synchronisée sur les écrans ; précipitations hors de la cabine ; audio PHY-009 ; monde géographique, vue au sol ; radar 2D/3D PHY-010 ; cours M17, M18, P11, P12 ; Mon profil pilote ; préférences de compte ; personnages de cabine et commandante corrigés. Détail : `docs/pro/PRO.md`.
Dernière correction : turbulence résiduelle remise à zéro quand il n'y a plus de cellule (`legacy-ext/champ.ts`).

## Tests (dernière exécution)
- Complets : front 50/50, calc 26/26, refonte3d 55/56 (ancienne version 56/56).
- auth_pdf 69/71 : le test attend 12 boutons PDF, il y en a 16, y compris sur les versions précédentes. Test à mettre à jour.
- **Interrompus par la durée, donc NON validés en entier** : meteo, preparation, radar (après la dernière correction), atmos.
- meteo : « METAR réel rétabli » échoue aussi sur 9365ea3. La correction de turbulence résiduelle n'a plus montré d'échec Orage/Tempête sur l'A320 ; l'A350 reste à vérifier.

## À faire en premier
1. atmos : échec « vingt minutes plus tard, la zone et son écho ont avancé » (position inchangée ; cause non établie, vent nul à vérifier).
2. refonte3d : valise tenue pendant le levage (0,13 m et 0,73 m mesurés selon l'essai ; 0,06 m sur l'ancienne version). Régression possible, non exclue.
3. Relancer seules, sans limite courte : meteo, preparation, radar, atmos.
4. Supprimer les arbres de travail temporaires s'ils existent (`git worktree list`).

## Reste ensuite
Deux parcours Rafale ; villes, fleuves et routes ; CODE SCANNER et documentation développeur ; gestion des élèves. Avatar photo : lot ultérieur.

## Décisions attendues
Contenu de PHY-002 à PHY-008 ; directive météo annoncée à 327 lignes, reçue à 261 ; versionnement de `composer.lock` ; service externe de tuiles de relief ; hébergement. Aucune écoute humaine du son n'a été faite.

## Jauges (estimations)
JP (premier ensemble PRO) : 85 %. JPGLOB (projet PRO) : 55 %.

# BILAN DE BASCULE HORS LIMITE

Mis à jour le 07/12/2026 vers 08:15 (Europe/Paris). Précédente version : 04/12/2026.

## BILAN — 19/12/2026 (Europe/Paris) — prioritaire sur toutes les sections plus bas

| Rubrique | État |
|---|---|
| Dépôt, branche | `JD-Dimitri/cockpit-school`, `realistic-3d-immersion` |
| Dernier commit de code | `e937232` |
| Fusion | `main` contient la branche jusqu'au 18/12 19:34 (PR n° 4). Rien de ce jour n'est fusionné ni déployé. |
| CI | aucun workflow dans le dépôt, donc aucun résultat |
| AGENTS.md | absent du dépôt |

**Fait** : lot REFONTE (détail dans `docs/r3di/GO_3D_SUP.md`), gel 3D, audit PRO-00 et audit météo (`docs/pro/PRO.md`).

**Tests exécutés le 19/12**

| Test | Résultat |
|---|---|
| `corps_penetration.cjs` | 0 sommet de main dans le corps sur 178 410 (8 695 avant résolution) |
| `apparence.cjs` | réussi |
| `e2e_refonte3d` | 56/56 |
| `e2e_dialogue` | 19/19 |
| assis, front, parcours, tour | 23/23, 50/50, 36/36, 110/110 |
| vie_abord, salle3d, cabinelum, vivants, cabine_bagages | 16/16, 10/10, 10/10, 14/14, 12/12 |
| rafale_crew, poste_fit (version autonome) | réussis |
| cabine3d, cabine_porte, sens_marche, emb_voir, humains | 10/10, 11/11, 9/9, 48/48, 5/5, sur une version du jour antérieure au commit |
| **embarquement** | **50/54**, à départager : 53/54 plus tôt dans la journée, relance interrompue |
| **exterieur3d, vitrages, vigie** | **17/18, 16/17, 27/28** : un échec chacun, non expliqué |

**Prochaine action** : relancer seuls `e2e_embarquement`, `e2e_exterieur3d`, `e2e_vitrages` et `e2e_vigie` ; corriger s'ils échouent encore. Puis lire le cahier des charges GO_PRO_METEO et commencer le bloc COURS.
Captures de tous les intérieurs : script prêt, jamais exécuté (`tests/capture_interieurs.py`).

**Décisions attendues** : branche PRO ; sculpture de cibles de bouche et de sourcils (exclue par le gel) ; données GPL.

## BIL_HLIM — 17/12/2026 19:55 (Europe/Paris) — prioritaire sur toutes les sections plus bas

| Rubrique | État |
|---|---|
| Projet | Cockpit School — simulateur (moteur `legacy/plane-trajectories.html` et extensions `frontend/src/legacy-ext/*.ts`, chaînées dans `frontend/src/pages/Simulator.tsx`) |
| Dépôt | `JD-Dimitri/cockpit-school` |
| Branche | `realistic-3d-immersion`, seule branche autorisée par GO_3D_SUP. Rien n'est fusionné dans `main`, rien n'est déployé. |
| Dernier commit | voir `git log -1 origin/realistic-3d-immersion` (commit de ce bilan, après `a790594`) |
| État Git | propre après le push. Commits signés « JD Dimitri » seulement. |
| CI | aucune exécution GitHub Actions sur cette branche : pas de résultat de CI. |
| Compte IA | Claude (claude.ai) : **HORS LIMITE imminent** (95 % de la limite hebdomadaire à 13:07). REINIT. = 20/12/2026 à 14:00 (Europe/Paris, d'après la capture de l'auteur). |

### Fait le 17/12 (implémenté, testé localement par Playwright, poussé sur la branche)
- **Matin** :
  - documents par parcours ;
  - poste instructeur, carnet, sillage, missions spéciales ;
  - « Temps sec » ;
  - baie vitrée vivante ;
  - intérieurs OSM des aérogares ;
  - montée en cabine (personne ne disparaît) ;
  - conversations à voix d'hommes et de femmes.
- **Transitions** : écran flouté avec l'avion au centre, « ← Retour » d'étape, historique (`transition.ts`). Test 20/20.
- **Cabine** :
  - manifeste des passagers ;
  - coffres à bagages articulés ;
  - sacs sous le siège ;
  - laisser passer 12A / 12B / 12C (`cabembarq.ts`).
  - Tests 12/12 et 8/8.
- **Vitrages** : stores de hublot identiques dedans et dehors, pluie et givre sur les hublots, vitres du poste pour 6 appareils (`vitrages.ts`). Test 17/17.
- **Atterrissage hors piste** : décrabage au toucher, puis l'avion est ramené sur l'axe de piste ; tous les avions (`axepiste.ts`). Test 13/13.
- **Thèmes** : « Militaire » (Rafale) et « Pilote gradé » (`themes.ts`). Test 14/14.
- **Bâtiments** (`interieurs.ts`) :
  - marche libre, pesanteur, sauts, chutes (mortelles au-delà de 10 m) ;
  - tour de contrôle : ascenseur, vigie, fenêtre ouvrante ;
  - « ✈ Suivre l'avion » et « ▶ Vol automatique » depuis le bâtiment.
  - Test 28/28.
- **Barre du bas** : « ← Retour » + « ☰ Menu » (tous les onglets, dont « 🏠 Accueil ») + « 🧭 Étapes » (`menubar.ts`). Test 8/8.
- **19:47** (retours de l'auteur) :
  - en marche autour de l'avion, ◀ ▶ font tourner sur soi-même ;
  - le bouton « 🧭 Étapes » est revenu dans la barre ;
  - plus de bruits de pas quand l'avion roule ou vole (`embarquement.ts`).
  - Test `e2e_marche_fleches.py` 4/4.
- **Tests de non-régression passés** :
  - e2e_front 50/50, e2e_mobile 20/20 ;
  - e2e_embarquement 54/54, e2e_emb_voir 48/48 ;
  - e2e_cabine3d 10/10, e2e_cabine_porte 11/11 ;
  - e2e_exterieur3d 18/18, e2e_rendu_cockpit 18/18 ;
  - e2e_tour 110/110 ;
  - e2e_incidents 33/33 (32/33 une fois, écart intermittent).

### Travaux restants, blocages, décisions
1. **« L'avion tourne sur lui-même avant de trouver la ligne verte de roulage »** (17/12 19:48) : TRAITÉ le 18/12 (`frontend/src/legacy-ext/roulage.ts`, test `tests/e2e_roulage.py` 10/10).
   - Cause réelle, reproduite en intégrant le roulage automatique pas à pas : le dernier arc de repoussage longe la voie DANS LE SENS du roulage qui suit. Le nez finit à l'opposé de la ligne verte (172° d'écart au poste 38 du Terminal 4 de KJFK), puis le correctif V7.7 du moteur fait pivoter l'avion sur place, à vitesse nulle (175°).
   - Correction : le tracteur choisit le dernier point du repoussage où il peut orienter la queue à l'opposé du roulage (pivot de queue d'au plus 150°) et recule l'avion dans l'axe de la suite de l'itinéraire. Le nez finit à 3° de la ligne verte, avec 6° de pivot résiduel, et l'avion arrive au point d'arrêt 31L.
   - Balayage de 84 postes réels (KJFK et LFPG), avec et sans correctif : pivots sur place de plus de 45° passés de 73 à 3. Les 3 restants gardent le comportement d'origine : pivot de queue de plus de 150°, ou voie sans prolongement.
   - Deux défauts du guidage d'origine sont aussi corrigés pour tous les roulages automatiques :
     - les virages en épingle qui n'étaient jamais franchis ;
     - l'avion qui tournait en rond autour du point visé.
     - Arrivées au point d'arrêt : 73 → 83 sur 84 postes ; le dernier roule encore à 900 s.
   - Itinéraires, postes, pistes et vitesses de roulage : inchangés.
2. **« Je ne peux pas ouvrir le HTML dans Google »** (19:47) :
   - le fichier autonome s'ouvre sans erreur dans Chromium (test du 17/12 19:50, aucune erreur de page) ;
   - sur Android, Chrome n'ouvre pas toujours un fichier HTML local téléchargé : l'ouvrir depuis le gestionnaire de fichiers avec « Ouvrir avec Chrome », ou publier la version autonome en page hébergée (artifact, 13,7 Mo, limite 16 Mio) ;
   - décision de l'auteur attendue.
3. **Lot bâtiments (GO_3D_SUP §59–75)** :
   - hangars avec portes articulées : FAIT le 18/12 (B65) ;
   - vigie de la tour : déjà faite (B66) ;
   - étage « départs » des aérogares, escaliers et escaliers mécaniques (B71), registre exposé (B61), autres bâtiments (B67–B68) : À FAIRE.
4. **Lot passagers** : ceinture visible avec son clic, son qui vient de la bonne direction, geste du bras pour les stores : À FAIRE.
5. **Lot vitrages** : 13 tests visuels sur les 30 demandés (VIT) restent à écrire.
6. **Lot transitions** : préchargement des étapes voisines ; audit de tous les parcours (contrats d'étape) : À FAIRE.
7. **Décision attendue** : fusion de `realistic-3d-immersion` dans `main` et déploiement, seulement sur ordre explicite de l'auteur.

### Prochaine action concrète
Reproduire le demi-tour au début du roulage (point 1) avec un test Playwright sur l'étape `taxiOut` de l'A320 à JFK, corriger le choix du premier point visé, puis relancer `e2e_tour` et `e2e_front`.

### JP / JPGLOB (sans gonflement)
- **JP (demandes du 17/12)** : environ 60 %.
  - passagers ≈ 80 % ;
  - vitrages ≈ 65 % ;
  - transitions ≈ 75 % ;
  - bâtiments ≈ 40 % ;
  - atterrissage, thèmes, barre : faits.
- **JPGLOB (projet)** : environ 75 %.

## Reprise au 17/12/2026 (prioritaire sur les sections datées plus bas)

- **Branche active :** `realistic-3d-immersion` (seule branche autorisée par GO_3D_SUP).
  - Avancée par fast-forward jusqu'à `meteo-pays` (000f7ca), puis complétée par le lot du 17/12.
  - Rien n'est fusionné dans `main`. Rien n'est déployé.
- **Dernier commit :** voir `git log -1 origin/realistic-3d-immersion`.
- **Fait le 17/12 :**
  - intérieurs OSM des aérogares (`interieurs.ts`) ;
  - montée en cabine sans disparition (`cabembarq.ts`) : manifeste, coffres articulés, sacs sous le siège ;
  - conversations à voix d'hommes et de femmes, adaptées au parcours (`conversations.ts`) ;
  - transitions floutées avec bouton Retour (`transition.ts`).
- **Registre :** `docs/r3di/GO_3D_SUP.md`, lots P, T, V et B.
- **17/12 après-midi :**
  - correction de l'atterrissage hors piste (`axepiste.ts`) ;
  - thèmes Militaire et Pilote gradé (`themes.ts`) ;
  - laisser passer 12A / 12B / 12C ;
  - stores de hublot et vitres du poste (`vitrages.ts`).
- **Prochaine action (demandée le 17/12 à 13:10, non commencée) :** lot bâtiments, en commençant par les hangars :
  - charpente et grandes portes coulissantes articulées, d'après les contours OSM « hangar » de `aeroports.json` (`b`, type de bâtiment) ;
  - vue depuis la vigie de la tour de contrôle (caméra en haut de la tour OSM, vue à 360° sur les pistes) ;
  - modèle à suivre : `interieurs.ts` (intérieurs des aérogares).
- **Compte IA :** Claude à 95 % de la limite hebdomadaire. REINIT. = 20/12/2026 à 14:00 (Europe/Paris, d'après la capture de l'auteur).

## Projet

Cockpit School : simulateur de cockpit et école de pilotage dans le navigateur. Le modèle de référence est l'A320. L'interface est en français, avec la priorité au mobile.

## Dépôt et branches

Dépôt : https://github.com/JD-Dimitri/cockpit-school

| Branche | État au 06/12 16:50 | Rôle |
|---|---|---|
| `main` | Fusion de la PR #2 (`reprise-0412`) le 06/12 à 05:22 | Base commune |
| `cockpit-3d` | 6 commits de plus que `main` (dernier le 06/12 à 12:37) | Chantier « détails 3D et outils du cockpit ». Correspond à la version autonome `cockpit-school-06-12-cockpit-3d.html` |
| `meteo-imprevus` | 1 commit marqué par son auteur « NON VÉRIFIÉ » | Imprévus météo en vol et premier recadrage des cartes |
| **`realistic-3d-immersion`** | Branche de travail depuis le 07/12 : part de `preparation-cartes` ; personnages articulés glTF | Chantier R3DI (`docs/r3di/R3DI.md`) |
| **`preparation-cartes`** | Branche de travail de cette session : `cockpit-3d` + `meteo-imprevus` (fusion sans conflit) + correctif des cartes | Cartes et météo du dossier de vol propres au vol choisi |
| `calc-convert`, `reprise-0412` | Entièrement incluses dans `main` | Historique |

- Aucune fusion dans `main` sans autorisation.
- Dernier commit : voir `git log -1 origin/preparation-cartes`.
- Auteur des commits : `JD Dimitri <254750674+JD-Dimitri@users.noreply.github.com>`. Aucune ligne d'attribution à une IA.
- Il n'y a ni `AGENTS.md` ni workflow GitHub Actions dans le dépôt, donc aucun résultat de CI.

## Architecture (rappel pour reprendre)

- `frontend/` : React et esbuild. `node build.mjs` produit `dist/`.
- `legacy/plane-trajectories.html` : le moteur, exécuté dans une iframe.
  - Il est modifié par remplacement de chaînes dans `frontend/src/pages/Simulator.tsx` (fonction prepare).
  - Ses extensions sont dans `frontend/src/legacy-ext/*.ts`.
- Version autonome : `python3 tools/standalone.py sortie.html --three frontend/node_modules/three/build/three.min.js`.
- Tests : servir `frontend/dist` sur le port 8766. Les tests lisent three.js dans `../plane-trajectories-simulator/tests/node_modules/three/build/three.min.js` : créer ce dossier, ou définir `THREE_PATH` (pris en compte par une partie des tests seulement).
- Suivi : `docs/suivi/MAJ-2.md`, `docs/suivi/MAJ2-BIS.md`, `docs/suivi/COCKPIT-3D.md`.

## Travail du 06/12 (cette session) : cartes du dossier de vol

Demande (06/12 15:45) : les cartes du dossier de vol ne correspondaient pas au vol choisi. Pour un vol Réunion → Paris, la météo devait venir des boutons ou de windy.com, et toutes les étapes (METAR…) devaient figurer sur les cartes.

**Cause.** Pour tous les avions :
- la carte de route, la TEMSI et la WINTEM étaient dessinées pour New York → Paris (titre « Atlantique Nord », courant-jet et orages près de Terre-Neuve) ;
- la SID était toujours « KJFK 31L » ;
- les TAF étaient des exemples figés du 02/12.

**Correction** (`frontend/src/legacy-ext/cartes.ts`, crochets dans `Simulator.tsx`) :
- **Carte de route :** cadrée sur le trajet, avec les distances cumulées et les aérodromes du trajet accompagnés de leur METAR (VMC ou IMC).
- **TEMSI :** météo choisie, aérodromes en IMC ou en orage, et phénomènes de saison selon les latitudes survolées [ESTIMÉ].
- **WINTEM :** zone du trajet [ESTIMÉ], avec la composante de vent le long de la route.
- **METAR et TAF :** départ, destination, dégagement et aérodromes du trajet. La TAF est [ESTIMÉE], construite à partir du METAR.
- **SID et approche :** terrain et piste du vol choisi.
- **Lien Windy :** vraie météo centrée sur le trajet, sous les documents météo, avec un bouton dans la salle de préparation.
- **Dégagement :** il reçoit lui aussi la météo choisie.
- **Indicatif de type OACI :** ajouté pour le B777 (B77W) et le C172 (C172). Le sous-titre des documents affichait « undefined ».
- **Recadrage des cartes :** marge plus grande en haut et en bas, car le titre cachait le départ.

## Travail du 06/12 (suite) : montée à bord de l'équipage et embarquement

Demande (06/12 18:12) : ajouter, avec des bruits de pas, une étape de montée à bord de l'équipage et une étape d'embarquement des passagers, avec un écran où apparaissent les noms du manifeste validé en préparation.

- **Montée à bord de l'équipage :** nouvelle étape juste après le tour avion, pour tous les appareils. Un marcheur par membre de la feuille d'équipage.
- **Embarquement des passagers :** nouvelle étape avant la check-list « Before Start » ou la mise en route. Un bruit de pas par passager du devis de masse.
- **Écran « Embarquement » (déplaçable) :** les noms apparaissent au fur et à mesure. Il s'ouvre au début de l'étape, avec l'œil 👁 ou avec le bouton dans le texte de l'étape.
- **Code :** `frontend/src/legacy-ext/embarquement.ts`. La feuille d'équipage du moteur est exposée par `window.__PS_CREW__`.

## Travail du 06/12 (suite) : sous-étape « Moteur 2 stabilisé — Attendre »

Question (18:34) : « Étape bloquée ? » Le démarrage avançait dans nos essais, mais la ligne ne montrait rien. Elle affiche désormais l'avancement (N2 et secondes restantes) ou la condition manquante. Un appui sur la ligne corrige cette condition, ou accélère le temps jusqu'à la stabilisation du moteur. Code : `frontend/src/legacy-ext/attente.ts`, avec le drapeau `window.__PS_ACCEL__` respecté par `temps.ts`.

## Travail du 06/12 (soirée)

- **Étape suivante** (20:54) : le bouton passe toujours à l'étape suivante. La boîte « Durée réelle » n'est plus imposée ; quand elle est ouverte, ×n accélère vraiment et « J'attends » annule. Test `e2e_duree.py`.
- **Écran d'embarquement** (20:59) :
  - « Manifeste » ouvre le document enregistré ;
  - « Terminer » valide et enregistre ;
  - « Lancer » lance le remplissage, sauf si le document est déjà rempli ;
  - un numéro de siège ouvre le plan de cabine vu du dessus, avec la place en rouge.
- **Passerelle 3D et marcheurs 3D** (20:56) : `legacy-ext/passerelle.ts`. En partie fait, voir MAJ-2 PASSERELLE-3D.
- **Croix et stabilité** (21:18) : `legacy-ext/stabilite.ts`. Test `e2e_croix.py`.
- **Sons d'ambiance** (20:56) : à faire, voir MAJ-2 SONS-AMBIANCE.

## Travail du 07/12 (R3DI)

- **Sons d'ambiance :** faits (commit b492e44 sur `preparation-cartes`).
- **Personnages articulés glTF :** Quaternius UAL, CC0, 19 animations. Ils sont branchés sur la passerelle. Test `e2e_humains.py` 5/5. Branche `realistic-3d-immersion`.
- **Écart avec la référence :** les mannequins n'ont ni visage ni cheveux. Il faut le pack « Universal Base Characters » (CC0), que l'auteur doit joindre, ou d'autres modèles.

## Tests du 06/12/2026

| Test | `main` | `cockpit-3d` | `preparation-cartes` |
|---|---|---|---|
| e2e_front | 48/48 | 48/48 | 48/48 |
| e2e_parcours | 36/36 | 36/36 | 36/36 |
| e2e_cartes (nouveau) | — | — | 39/39 (FMEE → LFPG, LFPO → FMEE, KJFK → LFPG) |
| e2e_embarquement (nouveau) | — | — | 45/45 (A320, B777, H125) |
| e2e_attente (nouveau) | — | — | 7/7 |
| e2e_duree (nouveau) | — | — | 3/3 |
| e2e_croix (nouveau) | — | — | 8/8 |
| e2e_calc / e2e_systemes | — | — | 26/26 · 18/18 |
| e2e_tour | — | échoue (délai de clic) | échoue (délai de clic) |
| e2e_incidents | — | échoue (délai de clic) | échoue (délai de clic) |
| e2e_meteo | — | — | échoue (délai de clic) |

Les échecs d'e2e_incidents, d'e2e_meteo et d'e2e_tour existaient déjà sur `cockpit-3d`, avant toute modification. La salle de préparation intercepte les clics de ces tests ; c'est noté dans `docs/suivi/COCKPIT-3D.md`. Les tests sont à adapter.

## Travaux restants

1. Sons d'ambiance manquants : véhicules de piste, coffres à bagages, annonces de l'aérogare, volumes par famille. Ensuite, passerelle : capture rapprochée des marcheurs et personnages en cabine pendant l'embarquement.
2. Adapter `e2e_incidents.py`, `e2e_meteo.py` et `e2e_tour.py` à la salle de préparation, puis les relancer.
2. Valider `meteo-imprevus` (marquée « NON VÉRIFIÉ » par son auteur) ; elle est incluse dans `preparation-cartes`.
3. Hélicoptères : les cartes restent celles de New York, car tous les vols hélicoptère se déroulent à New York.
4. Remplacer les phénomènes de saison [ESTIMÉ] de la TEMSI et de la WINTEM par une vraie prévision. Il faudrait une source de données accessible sans clé ; Windy n'est disponible qu'en lien et en vue intégrée.
5. **R3DI (immersion 3D réaliste), cahier des charges du 06/12 15:29.** Audit fait : Three.js r128, tout en formes simples, aucun glTF, aucun squelette, son sans spatialisation. Aucun développement R3DI n'est fait. La branche à créer est `realistic-3d-immersion`, à partir de `cockpit-3d` (ou de `preparation-cartes` si cette branche est validée).
6. Reprises plus anciennes :
   - vérifier en vol que rien ne traverse le cockpit ;
   - valider les vues zoom sur téléphone ;
   - poursuivre tradtot (seul le lot 1 est traduit).

- **Développement futur (07/12 08:23) :** réservations de billets simulées par clic sur une ville ou une région dans un rayon de 200 km autour de l'aéroport. Elles alimenteront les noms des passagers (voir MAJ-2 BILLETS-200KM).

- **Développement futur (07/12 08:34) :** identités fictives des passagers (prénoms et noms tirés au hasard dans des listes publiques, adresses fictives), puis un module « parcours du passager » avec des contrôles simulés (voir MAJ-2 NOMS-ALEATOIRES).

## Blocages

Aucun blocage technique.

## Décisions attendues de l'utilisateur

- Fusionner `cockpit-3d`, `meteo-imprevus` et `preparation-cartes` dans `main` : oui ou non.
- Point de départ de R3DI et accord pour créer `realistic-3d-immersion`.
- Sons de moteur propres à chaque appareil : oui ou non.
- Google 3D Tiles pour la version Pro : oui ou non.

## Raccourcis

- « ->pcic » : prends en compte ce que j'ai dit, implémente, continue.
- « ->bil_hlim » : mettre à jour ce fichier.
- « ->go_all » : tout poursuivre (vues 1 à 6, tests, commits, 3D).
- « ->cap_ec » : captures d'écran de la passerelle et de l'équipage (`tests/capture_ec.py`).
- « ->trav_co_nouv_dem » : finir le travail en cours, puis traiter la nouvelle demande.
- Liste complète : `docs/suivi/MAJ-2.md`.

## Prochaine action concrète

Ouvrir la version autonome `cockpit-school-06-12-preparation-cartes.html`. Choisir « Air France · La Réunion → Paris-CDG », puis ouvrir la salle de préparation et le dossier de vol (Carte de route, TEMSI, WINTEM, METAR). Vérifier que les cartes changent avec le vol choisi et avec la météo choisie par le bouton.

## Comptes IA

| Environnement | Statut |
|---|---|
| Claude (cette session) | ACTIF |
| Autre compte (chantier `cockpit-3d`) | Actif le 06/12 jusqu'à 12:37 ; statut actuel À VÉRIFIER |
| ChatGPT, Codex, Z.AI | À VÉRIFIER |

## Jauges

- JP (cartes du dossier de vol et embarquement) : environ 85 %
- JPGLOB : environ 80 %

## Mise à jour 07/12/2026 13:30 (Europe/Paris) — go_3d_sup lancé

- Branche `realistic-3d-immersion`, dernier commit a33f2ee (poussé). Aucune fusion dans main.
- Nouveaux raccourcis : `->go_3d_sup` (registre `docs/r3di/GO_3D_SUP.md`, 9 lots, 47 éléments), cap_ec étendu (avion, cabine, cockpit).
- Fait et testé : S5.0 (écrans du poste 3D visibles), S1.2 (cockpit éclairé par ses écrans), S1.4 (lune). Test `tests/e2e_sup3d.py` 15/15 ; non-régression cabine3d, humains, embarquement, a350poste, front, parcours : tout vert.
- Priorité de l'auteur : cockpit 2D et 3D au rendu supérieur (S5.6 planche 2D, S5.7 matières du poste 3D, S5.1 pilotes).
- Prochaine action concrète : S5.7 puis S5.6, ensuite S2 (pluie, essuie-glaces, radar météo).
- JP go_3d_sup ≈ 7 % (3 éléments sur 47) ; JPGLOB ≈ 80 %.

## Mise à jour 07/12/2026 15:30 (Europe/Paris)

- Branche `realistic-3d-immersion`. Commits : db06515 (salle de préparation 3D, captures avion), puis physique du marcheur (S10.1).
- Fait + testé : salle de préparation 3D (`salle3d.ts`, e2e_salle3d 10/10) ; physique du marcheur (`physique.ts`, e2e_physique 12/12).
- Non-régression : sup3d 15/15, marche 21/21, humains 5/5, cabine3d 10/10, embarquement 45/45, ressources 15/15, parcours 36/36, front 48/48.
- Projet d'exemple Hiroshima : inventaire des reprises possibles = lot S10 de `docs/r3di/GO_3D_SUP.md` (arme et effets exclus).
- Prochaine action : S10.3 végétation autour des aéroports ou reprise go_3d_sup A320 (S5.7 matériaux du poste 3D).
- Décisions attendues : Google Maps (clé payante) ou Leaflet seul ; licence Esri pour l'imagerie satellite ; fusion dans main.

## Mise à jour 07/12/2026 19:10 (Europe/Paris)

- Branche `realistic-3d-immersion`, dernier commit fonctionnel 0409c2b (poussé).
- ->go_ss_aut en cours : faits et testés S4 (gouvernes, train, feux, caméras), S3 (balisage, PAPI), S5 partiel (poste 3D ombré, manettes, pilotes), S6 (éclairage cabine), S2 (pluie, essuie-glaces, cumulonimbus), S1 (villes de nuit, nuages).
- Décision de l'auteur : cible ordinateur, pas de correctifs téléphone.
- Attendu : informations de vidéos de pilotes à intégrer.
- Prochaine action : S7 (alertes : relief EGPWS sur le ND…), puis S8, S9, S10, retour sur S5.

## Mise à jour 07/12/2026 22:30 (Europe/Paris)

- Branche `realistic-3d-immersion`. Commits depuis 19:10 : 2391559, 5a4973e (S7/S8), 3cf3919 (mobile), 5cbb53b (bulles 3 s, débarquement), bfd7cd4 (rendu cockpit), 41b3619 (étape débarquement), 5d7673e (tactile), 0831e45 (Cours IV), puis le MCDU réaliste.
- Décision de l'auteur (19:34) : projet adapté ordinateur ET téléphone.
- MCDU réaliste (`frontend/src/legacy-ext/mcdu.ts`) : écran 14 × 24 en couleurs Airbus, INIT A/B, F-PLN réel (plan suivi par le pilote automatique), LAT REV, plan temporaire, DIR TO, PERF par phase, PROG, FUEL PRED, RAD NAV, DATA, SEC F-PLN, ATC COMM [SIMULÉ]. Test e2e_mcdu 46/46.
- Non-régression : front 48/48 (attentes mises à jour pour le Cours IV), tactile 13/13, bulles_deb 12/12, parcours 36/36.
- Reste : autres équipements « comme en réalité » (FCU, RMP, transpondeur, radar, ECP) ; défauts vus en cap_ec (pilotes absents de la passerelle, bagages, uniformes) ; lots S restants ; informations des vidéos de pilotes (non reçues).
- Prochaine action : RMP et transpondeur réalistes, puis FCU.
- JPGLOB ≈ 84 %.

## Mise à jour 08/12/2026 05:00 (Europe/Paris)

- Branche `realistic-3d-immersion`. Nouveau : `frontend/src/legacy-ext/equipements.ts` (FCU Airbus réaliste, FMA, RMP, ATC/TCAS, ECP), test e2e_equipements 52/52 (ordinateur + téléphone).
- Non-régression : mcdu 46/46 (le test fixe désormais une route océanique : le plan généré dépend de l'heure), front 48/48, tactile 13/13, parcours 36/36, autopilotes et mcp777 sans échec.
- e2e_radio : le test était bloqué par la salle de préparation 3D (corrigé dans le test) ; reste un échec « Répéter » sur tous les appareils, y compris le Learjet (hors de cette modification, minuterie en rendu logiciel) — à examiner.
- Reste (équipements) : plafonnier panneau par panneau, ACP, options EFIS du ND, ISIS, horloge.
- Prochaine action : plafonnier A320 « comme en réalité » (séquences ELEC / ADIRS / APU / démarrage), puis ACP et EFIS.
- JPGLOB ≈ 85 %.

## Mise à jour 08/12/2026 (soir, Europe/Paris) — « go pour tout »

- Branche `realistic-3d-immersion`. Nouveaux : `plafonnier.ts` (APU, démarrage moteur, ADIRS) et `instruments.ts` (ACP, EFIS / ND, ISIS, horloge) ; uniformes et valises (`humains.ts`, `passerelle.ts`) ; équipage visible sur toute la passerelle (`passerelle.ts`, `embarquement.ts`).
- Tests : e2e_plafonnier_instr 50/50 (nouveau), radio 112/112 (test corrigé : il s'arrêtait sur un « I say again » plus ancien), embarquement 45/45 (attente du trajet de l'équipage), equipements 52/52, mcdu 46/46, front 48/48, tactile 13/13, parcours 36/36, autopilotes 20/20, mcp777 16/16, salle3d 10/10, bulles_deb 12/12, vivants 14/14, sexe_pilote 10/10, humains 5/5.
- Équipements « comme en réalité » : faits pour le poste Airbus. Reste possible : autres appareils (777, Learjet…) au même niveau, informations des vidéos de pilotes (non reçues).
- Remarque : en rendu logiciel (tests), la scène 3D tourne à moins de 2 images/s ; sans effet sur un vrai processeur graphique.
- Prochaine action : appliquer le même niveau de réalisme aux postes 777 et Learjet ; captures cap_ec des nouveaux uniformes.
- JPGLOB ≈ 87 %.

## Mise à jour 11/12/2026 15:40 (Europe/Paris) — reprise de la totalité du projet dans une seule session

- **Décision de l'auteur (11/12 14:42)** : « il faut pouvoir prendre la totalité du projet de l'autre compte et continuer ici ». Une seule session porte désormais tout le projet (fin du partage « chacun son chantier »).
- **Branche de travail : `meteo-pays`**, créée depuis `realistic-3d-immersion` (2932bd2, dernier travail de l'autre session) : elle contient tout `main` + `cockpit-3d` + `meteo-imprevus` + `preparation-cartes` + `realistic-3d-immersion`. Seul reste local non poussé de l'autre session : `tests/e2e_preparation.py` (ajouté).
- **Fait** :
  - Météo à l'échelle du pays (demande du 06/12 15:35) : zone du pays de départ et d'arrivée (France : contour ; autres : disque [ESTIMÉ]), cellules radar réparties, carte en vol, mini-carte, TEMSI ; test `e2e_meteo_pays.py` 32/32.
  - Corrigé : `equipements.ts` partageait le nom global `__PS_EQ__` avec l'équipage → annonces, comptes rendus GPS et 📱 Tablette bloqués depuis le 07/12 (renommé `__PS_EQP__`).
  - Corrigé : `meteo-vis.ts`, deux `inFlight` dans la même portée → le bouton météo de la salle de préparation ouvrait les imprévus.
  - Corrigé : sous-titres de narration transparents aux clics (« Point suivant ▸ »).
  - Tests météo, incidents et tour avion adaptés à la salle de préparation (fermée par son bouton, comme l'élève).
- **Tests du 11/12 (branche `meteo-pays`, exécutés)** : front 48/48, parcours 36/36, calc 26/26, equipements 52/52, gps 15/15, cartes 39/39, systemes 18/18, autopilotes 20/20, a350poste 9/9, mcp777 16/16, vuesol 10/10, duree 3/3, embarquement 45/45, plafonnier_instr 50/50, mcdu 46/46, radio 112/112, tour 110/110, sup3d 15/15, salle3d 10/10, meteo_pays 32/32, incidents 33/33, meteo 176/176, preparation 20/20.
- **CI** : toujours aucun workflow GitHub Actions dans le dépôt ; résultats ci-dessus = exécutions locales (Playwright, rendu logiciel).
- **Décisions attendues** : fusion dans `main` de `preparation-cartes`, `realistic-3d-immersion` et `meteo-pays` (inclut les deux autres) ; création d'une CI GitHub Actions ; contours des autres pays (disques aujourd'hui).
- **Prochaine action concrète** : ouvrir la version autonome `cockpit-school-11-12-meteo-pays.html`, vol A350 Orly → La Réunion, salle de préparation → « Choisir la météo » → Orage + Pluie, puis Carte : la France entière est couverte. Ensuite : postes 777 et Learjet au niveau de réalisme de l'A320 (go_3d_sup, un aéronef à la fois).

## Mise à jour 13/12/2026 (Europe/Paris) — boîte d'embarquement, bouton « Voir », météo 50 km

- Branche `meteo-pays`. Détail dans `docs/suivi/MAJ-2.md` (EMB-FERMER-VOIR, METEO-50KM).
- Fait : × et « Terminer » ferment vraiment la boîte d'embarquement ; « 👁 Voir » (boîte et fiche passagers) : personnages 3D vus entrant dans l'appareil (passerelle en transparence, ou à pied sans passerelle) ; toute météo couvre au moins 50 km autour de l'avion (zone centrée qui le suit, orages du moteur retirés si aucun orage choisi) ; neige cohérente (pas de pluie ni de gouttes par température négative, flocons fins hors de l'œil, ciel couvert gris, visibilité réduite).
- Tests exécutés le 13/12 : emb_voir 42/42 (nouveau), meteo_50km 12/12 (nouveau), embarquement 45/45, meteo_pays 32/32, incidents 33/33, meteo 176/176, front 48/48, parcours 36/36, preparation 20/20, tour 110/110, sup3d 15/15, salle3d 10/10, plafonnier_instr 50/50, vuesol 10/10, gps 15/15. CI GitHub : toujours aucune.
- Prochaine action : retour de l'auteur sur la version autonome du 13/12 ; puis postes 777 et Learjet au niveau de l'A320.

## Mise à jour 14/12/2026 (Europe/Paris) — embarquement en temps réel, météo 50 km fixe, aérogare fixée au sol, ciel dégagé par défaut

- Branche `meteo-pays`. Détail dans `docs/suivi/MAJ-2.md` (EMB-TEMPS-REEL, METEO-50KM précision, ANCRAGE-SOL + CIEL-DEFAUT).
- Fait : embarquement au rythme réel [ESTIMÉ] (équipage toutes les 15 s, 12 passagers/min) divisé par l'accélération choisie, vue automatique sur la porte, passerelle maintenue jusqu'au dernier passager, zoom / rotation / « 🪟 Vitres » ; zone météo de 50 km centrée sur l'avion au moment du choix puis fixe au sol ; aérogare et passerelle fixées au sol ; ciel dégagé par défaut (Soleil / Ciel dégagé de nuit), « Météo réelle » retenue si demandée, les autres choix remplacent le ciel dégagé ; plus de pluie due à la turbulence.
- Tests exécutés le 14/12 : ancrage_defaut 9/9 (nouveau), embarquement 54/54, emb_voir 48/48, meteo_50km 13/13, meteo_pays 32/32, incidents 33/33, meteo 176/176, front 48/48, parcours 36/36, preparation 20/20, tour 110/110, sup3d 15/15, salle3d 10/10, vuesol 10/10, gps 15/15, plafonnier_instr 50/50. CI GitHub : toujours aucune.
- À noter : l'aérogare (> 4000 m²) et le tunnel surélevé ne sont pas des obstacles pour la marche à pied (filtre de `physique.ts`, déjà le cas avant).
- Prochaine action : retour de l'auteur sur la version autonome du 14/12 ; puis postes 777 et Learjet au niveau de l'A320.

## Mise à jour 14/12/2026 soir (Europe/Paris) — atelier aligné sur le vol guidé, passagers, cabine, porte du poste, ciel dégagé à chaque vol

- Branche `meteo-pays`. Détail dans `docs/suivi/MAJ-2.md` (ATELIER-VOL-COMPLET, CABINE-PASSAGERS-SENS, CIEL-DEFAUT rappel, CABINE-AVANCER-PORTE).
- Nouveau module : `frontend/src/legacy-ext/ateliervol.ts` (injecté au chargement, après `preparation`).
- Tests exécutés le 14/12 : atelier_vol 20/20 (nouveau), cabine_porte 11/11 (nouveau), cabine3d 10/10, cabinelum 10/10, ancrage_defaut 9/9, embarquement 54/54, emb_voir 48/48, meteo_50km 13/13, incidents 33/33, front 48/48, parcours 36/36, tour 109/110 puis A320 seul 28/28 (aléa de rythme), sup3d 15/15, salle3d 10/10, meteo 176/176. CI GitHub : toujours aucune.
- Limite connue : en rendu logiciel (tests), la cabine avec 24 passagers articulés tourne à ≈ 1 image/s ; sur un vrai téléphone avec GPU, non mesuré.
- Prochaine action : retour de l'auteur sur la version autonome ; puis postes 777 et Learjet au niveau de l'A320.

## Mise à jour 14/12/2026 (nuit, Europe/Paris) — silhouettes et vêtements

- Branche `meteo-pays` (reprise depuis GitHub : f358ce3). Fait : personnages moins « bodybuildés », femmes plus fines, vêtements décollés du corps, sans nouveaux modèles (`humains.ts`, voir MAJ-2 SILHOUETTES-VETEMENTS).
- Tests exécutés : humains 5/5, vivants 14/14, sexe_pilote 10/10, emb_voir 48/48. CI GitHub Actions : toujours aucun workflow.
- Décisions attendues : fusion dans `main` (`meteo-pays` contient `preparation-cartes` et `realistic-3d-immersion`) ; création d'une CI.
- Prochaine action : retour de l'auteur sur les silhouettes ; puis postes 777 et Learjet au niveau de l'A320.

## Mise à jour 15/12/2026 matin — passagers invisibles sur téléphone

- Branche `meteo-pays`. Voir MAJ-2 MOBILE-PASSAGERS : détection du téléphone corrigée, repli sur silhouettes simples si le GPU refuse les personnages 3D. Non reproduit en émulation ; retour de l'auteur attendu.
- Tests : emb_voir 48/48, cabine3d 10/10, humains 5/5.

## Mise à jour 15/12/2026 — design « cockpit de luxe »

- Branche `meteo-pays`. Nouveau `frontend/src/legacy-ext/theme.ts` (injecté en dernier) + thème dans `styles.css` ; palette convertie dans le moteur et les extensions (voir MAJ-2 DESIGN-COCKPIT-LUXE). Captures : accueil, cours, démarrage, salle de préparation, vol guidé, poste, pédestal, plafonnier, embarquement (PC et téléphone).
- Tests : front 48/48. Prochaine action : retour de l'auteur sur le design, puis affinage écran par écran.

## Mise à jour 15/12/2026 après-midi

- Branche `meteo-pays`. Faits : écran de lancement bleu foncé ; atelier : scanner en direct (`scanner.ts`) ; cours complet des calculs en pages blanches (`pages/CalcCourse.tsx`, #/cours/calculs, PDF 115 pages). Voir MAJ-2 (DEMARRAGE-BLEU, ATELIER-SCANNER, COURS-CALCULS-PAGES-BLANCHES).
- Tests : front 48/48 (matin) ; scanner : parcours complet lancé en automatique, 128 étapes, journal et compteurs vérifiés (PC et téléphone) ; cours : 18 chapitres, 38 formules, 78 exemples, 164 corrigés, aucun énoncé vide.
- Prochaine action : retours de l'auteur (design, scanner, cours).

## Mise à jour 15/12/2026 18:10 (Europe/Paris) — écrans du poste dans l'atelier, Rafale annoncé
- FAIT et poussé : bloc « POSTE DE PILOTAGE » dans l'atelier (`frontend/src/legacy-ext/posteatelier.ts`, chaîné avant THEME_EXT). Testé PC + téléphone (décollage, croisière, atterrissage), 0 erreur.
- DEMANDÉ (17:43–17:47) : parcours atelier à la durée d'un vol réel ; Rafale réaliste avec la totalité de ses équipements et procédures ; appontage sur porte-avions.
- Plan par lots : R1 durée réelle (option « temps réel » du parcours) ; R2 Rafale dans l'atelier (module SYSAT : M88, électricité, carburant, hydraulique, OBOGS, siège éjectable, commandes de vol, cockpit : HUD, écran tête moyenne, écrans latéraux, HOTAS) ; R3 parcours Rafale (préparation, mise en route, catapultage, vol, appontage brins d'arrêt) ; R4 Rafale dans le simulateur 3D (modèle de vol, poste, porte-avions) ; R5 cours Rafale.
- Limite : seules les données publiques sont utilisables ; tout chiffre non publié sera marqué [ESTIMÉ] ou [SIMULÉ]. L'armement est décrit au niveau public, sans procédure d'emploi.

## Mise à jour 15/12/2026 19:30 (Europe/Paris) — durée réelle, Rafale M, porte L1, parallaxe de la tête
- FAIT : durée réelle du parcours de l'atelier (`dureereelle.ts`) ; écrans du poste dans l'atelier (`posteatelier.ts`) ; porte L1 + caméra « Voir » qui suit les personnages (`passerelle.ts`) ; tête avec parallaxe (`tete.ts`).
- FAIT v1 : Rafale M dans le simulateur (`rafale.ts`) et dans l'atelier (`rafaleatelier.ts`) ; porte-avions Charles-de-Gaulle (position [SIMULÉ] en mer d'Iroise) et base de Landivisiau LFRJ (AIP) ; missions `rafale-pa-pa`, `rafale-pa-lfrj`, `rafale-lfrj-lfrj`, `rafale-lfrj-pa`, `rafale-pa-app`, `rafale-lfrj-app`.
- Modifs moteur (legacy) : `window.__PS_RT__` (taux ft/min, durées de séquence), `window.__PS_CREW__`, `A.vsMax` (vitesse verticale admise au toucher), `A.ownCk` (poste propre à l'appareil).
- Tests : e2e_front 48/48, e2e_tour 110/110, e2e_emb_voir 48/48, e2e_atelier_vol 20/20, e2e_duree_reelle 7/7, e2e_poste_atelier 8/8 ; appontage piloté par script : brin 3 accroché, avion arrêté ; parcours atelier Rafale 54 étapes sans erreur.
- RESTE (Rafale) : parcours guidé du simulateur propre au Rafale (aujourd'hui vol libre), radiographie 🩻 et onglet POSTE de l'atelier adaptés au Rafale, cours Rafale, poste 3D détaillé (consoles), sons PC.
- Prochaine action : captures demandées (poste, extérieur, côtés, décollage, atterrissage) puis lots restants.

## Mise à jour 16/12/2026 08:21 (Europe/Paris) — thème rouge, inspection visuelle, cours en pages blanches
- Branche `meteo-pays`, poussée. Commits : 6bcb5d4 (thème rouge), 3d51740 (inspection, embarquement visible, cours), 2639cd5 (photos).
- FAIT : accent rouge (`--acc`) ; pilote visible en vues Extérieur / Vue du sol pendant les étapes à pied ; passerelle vitrée + porte L1 ouverte à l'embarquement ; `inspection.ts` (document « Contrôle négatif : report ou annulation » sur toutes les étapes de contrôle, 10 fiches d'anatomie, pastilles cliquables, 17 photos Wikimedia Commons sous licence libre dont 2 intégrées hors ligne) ; cours `#/cours/documents`, `#/cours/physique`, `#/cours/maths` (`WPCourse.tsx`, `cours/*.ts`) ; DOCS.D et DOCS.MAP exposés.
- Tests : e2e_front 48/48, e2e_tour 110/110, e2e_emb_voir 48/48 ; scénario inspection PC + téléphone sans erreur.
- RESTE : photos hors ligne (Wikimedia limite les téléchargements automatiques depuis l'environnement de travail), photos train / rotor / APU ; Rafale : parcours guidé du simulateur, radiographie et onglet POSTE de l'atelier ; déploiement (instructions attendues, aucune fusion dans main).
- Prochaine action : selon les demandes de l'auteur.

## Passation 16/12/2026 10:31 (Europe/Paris) — reprise dans une nouvelle conversation
- Dépôt `JD-Dimitri/cockpit-school`, branche `meteo-pays` (à jour, poussée). Derniers commits : 51bacc4 (peaux variées), cd98a1a (obstacles physiques), 2639cd5 / 3d51740 (inspection, cours), 6bcb5d4 (thème rouge).
- Environnement de test (à recréer si le conteneur est neuf) : `cd frontend && npm install && npm run build` ; three r128 pour Playwright ; serveur `python3 -m http.server 8766` dans `frontend/dist` ; standalone `python3 tools/standalone.py <sortie.html>`.
- LOT EN ATTENTE — AÉROPORTS RÉELS (demande 16/12 09:09 : « implémenter le véritable aéroport avec les vrais bâtiments ; ici les bâtiments sont coupés ; même consigne pour tous les parcours ») :
  1. Récupérer les bâtiments OpenStreetMap (Overpass : `overpass-api.de` autorisé par l'auteur ; si coupé, demander `overpass.kumi.systems` / `api.openstreetmap.org`) pour LFPG, KJFK, KJRB, FMEE, LFPO, LFPN, LFRJ — script prêt : `tools/osm/fetch_osm.py` (requête building, building:part, aeroway terminal/hangar/control_tower/jet_bridge/gate, parking_position, man_made tower ; rayon 1 à 4,2 km ; reprise avec attente exponentielle).
  2. Convertir en données compactes (polygones en mètres locaux simplifiés, hauteur = height ou building:levels × 3,2 m ou défaut [ESTIMÉ] par type) intégrées au standalone.
  3. Rendu : extrusion fusionnée par aéroport (remplace aérogares génériques du décor « tours de contrôle, aérogares et villes » et les blocs de ville autour des aéroports réels) ; ne plus couper les bâtiments.
  4. Collisions : enregistrer chaque bâtiment dans `window.OBS` (boîtes orientées) → avion, personnages (`blocked`) et caméra (`collisions.ts`).
  5. Postes : stationner l'avion à un vrai poste au contact (parking_position / jet_bridge proches de l'aérogare) ; passerelle partant de la façade réelle.
  6. Mention « © contributeurs OpenStreetMap (ODbL) » dans le simulateur ; ajouter la licence ODbL aux points du document de déploiement.
- Constat réseau du 16/12 : la 1re requête Overpass a répondu (serveur saturé, 502), ensuite toutes les connexions ont été coupées par le relais (« ws_closed_mid_exchange »).
- AUTRES POINTS OUVERTS : photos d'inspection hors ligne (Wikimedia limite les téléchargements), photos train / rotor / APU ; Rafale : parcours guidé du simulateur, radiographie et onglet POSTE de l'atelier ; obstacles : cabine, véhicules de piste, avions du trafic ; déploiement (instructions attendues ; aucune fusion dans main sans autorisation).

## Mise à jour 16/12/2026 (fin de matinée, Europe/Paris) — aéroports réels ; « Démarrer » au 1er toucher
- Branche `meteo-pays`. Réunit deux sessions parallèles parties de ecfeeed : e0011d1 / 0617779 (Rafale dans le menu, données OSM) et celle-ci. Aucune fusion dans `main`. Ni `AGENTS.md` ni GitHub Actions dans le dépôt.
- FAIT : « Démarrer » pris en compte au premier toucher, même pendant le chargement, et introduction qui ne passe plus par-dessus (`fiche.ts`).
- FAIT : vrais bâtiments pour LFPG, KJFK, KJRB, FMEE, LFPO, LFPN, LFRJ (`frontend/src/legacy-ext/aeroportreel.ts`, données `frontend/assets/osm/aeroports.json`, 448 Ko). Décor générique retiré dans la zone couverte seulement. Pour refaire les données : `python3 tools/osm/convert_osm.py` (source : `tools/osm/data/`, ou Overpass s'il répond).
- FAIT : piste 07/25 de Landivisiau dessinée (absente auparavant ; largeur corrigée à 45 m).
- Écarts avec le plan : contours exacts au lieu de boîtes dans `window.OBS` (une boîte autour d'une aérogare en U bloquerait les postes du creux).
- [ESTIMÉ] : 2 902 hauteurs sur 4 107 (valeur par défaut selon le type) ; postes de FMEE et LFPO (calculés contre la façade réelle côté piste : les données n'ont pas les postes).
- Tests locaux : aeroport_reel 23/23 et demarrer 4/4 (nouveaux), front 48/48, parcours 36/36, tour 110/110, embarquement 54/54, emb_voir 48/48, ancrage_defaut 9/9, marche 23/23, vuesol 10/10, physique 12/12, meteo_50km 13/13. Le dernier réglage (couloir dégagé derrière le poste d'Orly) n'a été suivi que d'aeroport_reel et demarrer. CI : aucune.
- RESTE : fluidité sur un vrai téléphone (non mesurée) ; passerelles fixes incomplètes (44 gardées sur 95 ; tracés ouverts ou contours de moins de 20 m² écartés par la conversion) ; aires de trafic non dessinées à FMEE et LFPO (avion garé sur l'herbe) ; héliport de Manhattan : le cercle « H » du moteur touche le vrai bâtiment.
- PROCHAINE ACTION : retour de l'auteur sur la version autonome du 16/12, puis aires de trafic (aeroway=apron) et passerelles fixes.
- JP (aéroports réels) ≈ 85 % ; JPGLOB ≈ 88 %.

## Mise à jour 16/12/2026 13:05 (Europe/Paris) — photo du Rafale M dans sa fiche
- Branche `meteo-pays`, suite de 781941c. FAIT : photo réelle du domaine public, créditée (`aircraftImages.ts` : `AIRCRAFT_CREDITS` ; `fiche.ts`). Pour une autre vraie photo : ajouter l'image dans `frontend/assets/appareils/` et son crédit dans `AIRCRAFT_CREDITS`.
- Tests locaux : fiche_photo 8/8 (nouveau), front 48/48 (attente corrigée : 9 appareils au lieu de 8), parcours 36/36, demarrer 4/4. CI : aucune.
- Wikimedia : `commons.wikimedia.org` répond (débit limité, `w/thumb.php` pour les vignettes) ; `thumb.wikimedia.org` est bloqué.
- DÉCISION ATTENDUE : contenu du lien share.google envoyé à 12:47 (illisible depuis l'environnement).
- JPGLOB ≈ 88 % (inchangée).


## Passation 18/12/2026 — RC cabine et relief
- Branche autorisée `realistic-3d-immersion`, base `77b9adcc987916c1f17daaae08122626af054df7`. Utiliser le registre `docs/r3di/GO_3D_SUP.md` lot RC. Sources communes modifiées : `cabine.ts`, `humains.ts`, `hublots.ts`, `carte.ts`. Test `tests/cabine_geometry.cjs` : 360 poses réelles + invariants de navigation/activité/relief. Chromium local absent, E2E et captures en attente ; aucun appareil déclaré validé visuellement. Ne pas fusionner main, ne pas déployer. Continuer RC03, puis matrice RC07 et S9 réel.
- 18/12 (Claude, suite de la passation) : patch RC appliqué sans conflit sur 77b9adc et poussé sur `realistic-3d-immersion`. `node tests/cabine_geometry.cjs` : 360 poses OK. E2E lancés avant/après le patch (Chromium disponible ici) : aucune régression due au patch ; écarts antérieurs listés dans GO_3D_SUP RC07. Les tests `e2e_cabine_passage`, `e2e_cabine_bagages`, `e2e_vitrages` lisent three.js dans `/tmp/plane-trajectories-simulator/…` (copie à créer). `e2e_cabine_porte.py` : seuil « ‹ Avant » ramené à 0,2 m (RC04 : la caméra ne dépasse plus la cloison).
- 18/12 (Claude) : roulage, correction de « l'avion tourne sur lui-même » (voir Travaux restants, point 1).
  - Nouveaux fichiers : `roulage.ts`, `tests/e2e_roulage.py` (10/10).
  - Non-régression : e2e_alertes3d 10/10, e2e_aeroport3d 10/10, e2e_aeroport_reel 23/23, e2e_tour 110/110, e2e_axe_piste 13/13, e2e_front 50/50.
  - e2e_parcours 36/37 : même écart qu'avant (sc-1549 A350, « MI.start »).
- 18/12 (Claude) : les 6 échecs de tests antérieurs au patch RC sont réglés.
  - **Bug réel**, A350 × sc-1549 « MI.start is not a function » : `meteo.ts` et `rafale.ts` remplaçaient le gestionnaire du bouton « Démarrer ». Le moteur lançait alors la carte de scénario au lieu du scénario BIRDS@a350.
    - Correction : chaînage du gestionnaire existant ; le repli de la carte passe par le nom `startMission`.
    - Résultat : e2e_parcours 36/36.
  - **Bug réel**, `transition.ts` : « ← Retour » et « ↻ » disparaissaient à chaque changement d'étape (jusqu'à 0,7 s). Ils sont maintenant remis juste après le rendu du guide.
    - Résultat : e2e_transition 20/20.
  - **Tests périmés ou trop serrés** pour le rendu logiciel (≈ 1 image/s), mis à jour sans retirer de vérification :
    - e2e_mobile 20/20 : « 🧭 Étapes » reste dans la barre (demande du 17/12 19:47) ; attente du réveil du son.
    - e2e_bulles_deb 13/13 :
      - « Vue avant » mesuré dans l'horloge de la page ;
      - fermeture automatique testée selon la règle du 13/12 (après la fin de la montée à bord) ;
      - une vérification ajoutée : boîte rouverte = pas de fermeture automatique.
    - e2e_emb_voir 48/48 : attente du glissement de la caméra.
    - e2e_cabine_bagages 12/12 : la ligne de diagnostic plantait sur les voisins qui se lèvent (sans vitesse propre).
  - Non-régression : e2e_meteo_pays 32/32.
- 18/12 (Claude) : RC03 vie à bord, premier lot (`vieabord.ts`, `tests/e2e_vie_abord.py` 16/16). Le détail est dans GO_3D_SUP, ligne RC03.
  - Un défaut repéré par la non-régression a été corrigé avant le commit : l'index des sièges (`byId`) doit être initialisé avec les allées.
  - Non-régression : cabine3d 10/10, cabine_passage 8/8, cabine_bagages 12/12, embarquement 54/54, humains 5/5, cabine_porte 11/11.
- 18/12 (Claude) : hangars (B65), `hangars.ts`.
  - La baie de la porte est laissée ouverte dans la façade OSM (`aeroportreel.ts`).
  - Test `e2e_hangars` 8/8.
  - Non-régression : e2e_aeroport_reel 23/23, e2e_aeroport3d 10/10, e2e_vigie 28/28, e2e_roulage 10/10, e2e_front 50/50.
- 18/12 (Claude) : I18N-TOTAL, cahier des charges de l'auteur du 18/12 16:24. Premier lot.
  - **Système unique consolidé** : `tr/core.ts` + `i18n.ts`.
  - **Inventaire réel** (`tools/i18n/harvest.py`) :
    - 181 pages du site, plus chaque parcours × appareil × toutes les étapes ;
    - 15 936 textes français sans traduction, soit 10 509 après gabarits « # » et exclusions (sigles, valeurs, noms) ;
    - fichier : `tools/i18n/out/todo2.json`.
  - **Lot 1** (`tools/i18n/lots/lot1*`, fusion `tools/i18n/merge.py`) : les 524 textes affichés partout (boutons, menus, commandes du poste, titres des parcours et scénarios), en 6 langues.
    - Ils représentent 62,3 % des affichages et 6 % des caractères à traduire.
  - **Repli « traduction de l'appareil »** : API Translator de Chrome de bureau, exécutée sur l'appareil, avec cache local `cs-mt-<langue>`.
    - Les inscriptions du poste (majuscules) sont exclues.
    - Les dictionnaires relus restent prioritaires.
    - Sans cette API, seuls les dictionnaires s'appliquent.
  - **Synthèse vocale** : les annonces traduites sont dites avec une voix de la langue choisie, si l'appareil en a une.
  - **Drapeau accessible pendant le vol** : sorti de l'en-tête, discret. Le masquage décidé le 26/11 est levé par le cahier I18N-TOTAL.
  - **Tests** :
    - `tests/e2e_i18n.py` 11/11 : changement de langue en plein parcours sans rechargement, étape conservée, 7 langues, retour au français, langue mémorisée ;
    - `tools/i18n/audit.py` : 0 erreur bloquante.
  - **Reste** :
    - lot 2, étapes des parcours (1 676 textes) ;
    - lots suivants : pages, cours, QCM (≈ 8 300 textes) ;
    - affichage de droite à gauche (RTL) de l'arabe dans les panneaux ;
    - textes dessinés en Canvas/3D ;
    - phraséologie (traduction pédagogique distincte).

## Correctif du 18/12/2026 — équipage et siège Rafale
- Code préparé sur les blobs de `realistic-3d-immersion` au commit `369858885fa3b31dc1057195c90b282c6b18ac13`. Le connecteur GitHub a refusé l'écriture (403), aucune fusion ni mise en production effectuée.
- `hublots.ts` : animation liée à l'état de vol, crash immobilisé, élimination des mains parasites, équipage tandem ancré au modèle ; `rafale.ts` : deux sièges et verrière adaptés à la variante visuelle biplace simulée.
- Reprise : appliquer le patch sur la branche autorisée, vérifier les différences, exécuter les tests ci-dessus et le build disponible dans le dépôt complet, puis commit/push après validation. La vue subjective n'affiche pas les mains en l'absence de rig HOTAS fiable ; ne pas présenter cette variante comme le Rafale M réel.

## GO-REALISM-AIRCRAFT — 18/12/2026
- Retour auteur : C172 vide, défauts de géométrie, personnages non réalistes. Ne pas considérer les anciens statuts « fait » comme une recette visuelle.
- Préparation d'un patch cumulatif sur `369858885fa3b31dc1057195c90b282c6b18ac13` (incluant le correctif Rafale précédent), `hublots.ts` : profils et mobilier procédural adapté, ancrage et états de l'équipage, contrôle de 9 clés aéronefs. Nouveau `tests/e2e_poste_fit.py`. L'audit visuel intégral et la finalisation par maillages réalistes restent à réaliser selon le registre GO_3D_SUP.
- Transmission à l'agent de reprise : vérifier branche, état Git et version du patch précédent ; ne jamais appliquer en force si les changements sont déjà présents. Aucun push de ce lot effectué via ce workspace.
- 18/12 17:xx (Claude) : patch GO-REALISM-AIRCRAFT appliqué sur 0be346d.
  - `hublots.ts`, `rafale.ts`, GO_3D_SUP et les 3 tests du patch : sans conflit. La section BILAN du patch est ajoutée à la fin, car le fichier avait avancé depuis.
  - Tests du patch :
    - `node tests/rafale_crew.cjs` PASS ;
    - `e2e_rafale_crew.py` PASS (8/8 critères) ;
    - `e2e_poste_fit.py` PASS sur les 9 appareils (C172 4 sièges, H125 5, R44 4, Rafale tandem 0 siège civil).
    - Les deux tests E2E sont lancés sur la version autonome, sans réseau.
  - Non-régression :

| Test | Résultat |
|---|---|
| vitrages | 17/17 |
| exterieur3d | 18/18 au 2e passage (1er : « Face » A320 trop tôt, minuterie) |
| vivants | 14/14 |
| humains | 5/5 |
| cabine3d | 10/10 |
| cabine_porte | 11/11 |
| front | 50/50 |
- 18/12 19:40 (Claude) : deux demandes de l'auteur.
  - **Ligne jaune sur tous les ND** (`instruments.ts`) : du nez de la maquette jusqu'au bord de l'arc ou de la rose, selon la route suivie (le cap à l'arrêt).
    - Couverture : A320, A350, B777, Learjet 60 ; modes ARC, ROSE et PLAN.
    - Test `e2e_nd_ligne` 13/13.
    - C172, S-76, H125 et R44 n'ont pas de ND dans le simulateur.
  - **Membres des personnages moins fins** (`humains.ts`) :
    - amincissement des femmes ramené de 3,6 à 0,6 cm ;
    - bras et jambes nus étoffés de 3 à 4,5 mm.
    - Capture : `work/voir/femmes.png`.
    - Non-régression : humains 5/5, vivants 14/14, plafonnier_instr 50/50.
    - Reste : les ourlets dentelés (ceinture, chevilles), déjà présents avant ce changement.
- 18/12 20:xx (Claude) : personnages (`humains.ts`), demandes de l'auteur 19:51 à 19:53.
  - **Proportions** : femmes ≈ 18 % plus étroites de face, selon la capture de proportions acceptables fournie par l'auteur ; hommes inchangés.
  - **Bras** :
    - après chaque pas d'animation, les bras pendants sont ramenés le long du corps (écart latéral limité à ≈ 7°) ;
    - poings desserrés : doigts relâchés vers la position de repos.
    - Les gestes assis et les bras levés ne sont pas touchés.
  - **Chaussures fermées** sur tous les personnages :
    - empeigne, semelle, talon pour les femmes ; couleurs variées, noires pour l'équipage ;
    - posées dans le repère de liaison de la peau, si bien qu'elles suivent le pied ;
    - le pied nu est rentré à l'intérieur.
  - **Vêtements moins collés** :
    - gonflement du haut de 1,4 à 2,6 cm, du bas de 2 à 3 cm ;
    - lissage du relief musculaire passé de 40 à 70 passes.
  - Captures : `work/voir/femmes.png` (face), `work/voir/pieds.png` (profil des chaussures).
  - Tests :

| Test | Résultat |
|---|---|
| `cabine_geometry.cjs` | 360 poses OK |
| humains | 5/5 |
| vivants | 14/14 |
| cabine3d | 10/10 |
| vie_abord | 16/16 |
| embarquement | 54/54 au 2e passage (1er : document du manifeste pas encore enregistré, minuterie) |

  - Reste :
    - vrais vêtements séparés (veste, jupe, plis) ;
    - ourlets dentelés à la ceinture et aux chevilles.
- 18/12 20:50 (Claude) : corrections après les captures de l'auteur (20:14 à 20:34).

  **ND**
  - La ligne jaune fixe ajoutée à 19:47 (edc5fa2) est retirée, sur demande de l'auteur : « elle doit correspondre aux parcours ».
  - `instruments.ts` est revenu à l'identique d'avant edc5fa2 ; `tests/e2e_nd_ligne.py` est supprimé, car il vérifiait la ligne retirée.
  - Le tracé d'origine suit le plan de vol (moteur non modifié) : vert sur Airbus, magenta sur Boeing et Learjet.

  **Passagers assis**
  - La pose assise laissait les pieds pendre ≈ 8 cm au-dessus du plancher.
  - Le genou est désormais abaissé (rotation de la cuisse) et le tibia compensé.
  - Mesure sur les sommets déformés par le squelette (`tests/e2e_assis.py`, 21/21) :
    - pieds au plancher ;
    - rien dans les accoudoirs, le dossier ni le plancher ;
    - coussin comprimé de 4 cm au plus.

  **Couleurs de peau**
  - Six familles de teintes étaient déjà tirées au hasard, mais tout paraissait noir en cabine.
  - Ajout d'une lumière d'appoint de 22 % de la teinte propre : peaux et vêtements redeviennent distincts.

  **Parois jaunes**
  - Cause : la teinte « embarquement » (1, 1, 0,96) était multipliée à chaque image sur les matières que le moteur ne recalcule pas.
  - Le bleu s'éteignait peu à peu : le rapport bleu/rouge passait de 0,52 à 0,38 en 30 s.
  - Correction dans `cabinelum.ts` : la teinte repart de la couleur d'avant teinte. Rapport stable à 0,516.

  **Thème « pilote gradé »**
  - Panneaux noirs à texte clair en vol ; le menu reste blanc.
  - Garde de contraste : texte < 4,5 recoloré, à chaque passage.
  - Étape courante en rouge foncé (texte blanc lisible).
  - `tests/e2e_theme_grade.py` : 6/6.

  **Demandes en attente, dans l'ordre**
  1. **Physique (demande absolue de l'auteur)** : aucun personnage ne traverse un objet (fuselage, nacelle, véhicules, murs). Un réacteur en marche aspire et tue la personne trop proche, et son souffle projette ce qui est derrière (voiture…). Gravité, lois climatiques et géologiques respectées partout.
  2. **Personnages** : orientation du corps cohérente avec le sens de déplacement (avance, recule, gauche, droite), sur tous les parcours.
  3. **Aurores boréales** : là et quand elles sont physiquement possibles (latitude magnétique, nuit).
  4. **Photoréalisme général** (consigne de l'auteur).
  5. **Version pro** : outils connectés plus tard.
- 19/12 09:10 (Claude) : physique des personnages, lot 1 ; réception de la consigne GO_3D_SUP « refonte architecturale et physique 3D intégrale » (texte complet : `docs/r3di/GO_3D_SUP_REFONTE_19122026.md`).
  - Fait et testé :
    - **embarquement sans interpénétration** :
      - file d'attente sur la passerelle et au pied de l'escalier (0,8 m au moins entre deux personnes) ;
      - la porte de cabine est réservée : on attend qu'elle soit libre ;
      - en cabine, personne ne s'avance à moins de 0,42 m d'une autre ;
      - le passager qui fait la queue recule d'un pas (pas joué à l'envers) pour laisser passer ;
      - mesure : 12 passagers, distance minimale 0,43 à 0,59 m ; avant correction, plusieurs personnes au même point (0,01 m) et file bloquée à la porte ;
    - **sens de marche dans l'aérogare** : le commandant et les passants marchaient à reculons dès qu'ils allaient vers le nord ou le sud, car le plan (x, y) devient (x, −z) dans la scène. Corrigé ; la marche arrière garde le regard devant, avec un pas joué à l'envers et plus lent ;
    - **passants de l'aérogare** : créés avant que le commandant soit placé, ils restaient figés hors de l'aérogare. Ils sont replacés ;
    - **caméra dans un corps** (« crâne vide ») : un corps dont la tête est à moins de 0,45 m de l'œil (0,32 m du buste) n'est pas dessiné tant que la caméra y est, comme en vue subjective ;
    - **cabine** : plus de violet de nuit, lumière tamisée à peine teintée.
  - Tests :

| Test | Résultat |
|---|---|
| `e2e_sens_marche.py` (nouveau) | 9/9 |
| assis | 23/23 |
| cabinelum | 10/10 |
| humains | 5/5 |
| vivants | 14/14 |
| cabine3d | 10/10 |
| cabine_passage | 8/8 |
| embarquement | 54/54 au 2e passage (1er : document du manifeste, minuterie connue) |
| emb_voir | 48/48 |
| cabine_bagages | 12/12 |
| vie_abord | 16/16 |
| vigie | 28/28 |
| salle3d | 10/10 |

  - Consigne GO_3D_SUP du 19/12, état des critères bloquants (§ 20) : **non atteints dans leur ensemble**.
    - Partiel : personnages imbriqués (embarquement seulement) ; personnage traversant un siège (assis seulement) ; caméra dans un corps.
    - À faire :
      - système de collision centralisé à volumes articulés et pipeline de pose (limites, IK, auto-collision, validation) (§ 9-10) ;
      - fuselages et cabines courbes, par lissage de sections propres à chaque appareil (§ 3-4, 8) ;
      - cockpits reconstruits, appareil par appareil (§ 5) ;
      - Rafale B (§ 6) et Cessna (§ 7) ;
      - machine à états des gestes, individuelle (§ 13) ;
      - audit des maillages humains (trous, crâne) (§ 14) ;
      - collision complète des caméras (§ 15) ;
      - bâtiments (§ 16) et son (§ 17) ;
      - mode diagnostic (§ 19).
    - Demandes antérieures toujours ouvertes : réacteur (aspiration, souffle), aurores boréales, photoréalisme.

