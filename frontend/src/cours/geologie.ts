// Cours « Géologie pour l'aéronautique » (demande de l'auteur, 23/12/2026 04:59 : enseigner ce qui est cohérent avec l'aéronautique,
// par exemple atterrir sur du sable ou un marécage, ce qui demande de connaître les terrains et leur physique ; être exhaustif).
// Sources vérifiées le 23/12/2026 :
//  - UK CAA, Safety Sense Leaflet 7 « Aeroplane Performance » et 12 « Strip Flying » (facteurs de surface, herbe, sol mou) ;
//  - OACI, Annexe 14 vol. I, méthode ACR-PCR applicable depuis le 28 novembre 2024 (remplace ACN-PCN), Doc 9157 partie 3 ;
//  - ISO 14688-1 (classes granulométriques des sols) ;
//  - FAA AC 91-79 et travaux NASA (Horne) pour la vitesse d'aquaplanage ;
//  - rapports d'accidents et pages FAA « Lessons Learned » déjà cités dans HISTORY (BA 009, KLM 867, Southwest 1248, AA 1420, US 1549).
// Valeurs : [RÉFÉRENCÉ] quand elles viennent d'une source ; aucune valeur inventée ; le manuel de vol de l'avion prime toujours.
import type { Course } from '../pages/WPCourse';

export const GEOLOGIE: Course = {
  id: 'geologie', kicker: 'Cockpit School · Géologie', title: 'Géologie pour l\'aéronautique',
  sub: 'Le sol vu par un pilote : de quoi il est fait, comment il porte, freine ou retient un avion, et ce qu\'il faut savoir pour se poser sur une piste en herbe, du sable, de la neige, un lac salé, un marécage ou de l\'eau. Puis les volcans, le relief et les sols sous les aéroports.',
  small: 'Cours pédagogique. Les facteurs cités viennent de sources officielles ([RÉFÉRENCÉ]) mais le manuel de vol de chaque avion et les consignes de l\'exploitant priment toujours. Un atterrissage hors piste est une situation d\'urgence : ce cours explique la physique, il ne remplace pas l\'entraînement avec un instructeur.',
  parts: [
    { title: 'Partie I — Le sol, matériau', chapters: [
      { id: 'pourquoi', title: 'Pourquoi un pilote a besoin de géologie', intro: 'Un avion passe presque tout son temps en l\'air, mais tous ses moments délicats se jouent au contact du sol : décollage, atterrissage, roulage, et atterrissage forcé.',
        blocks: [
          { ul: ['**Porter** : le sol doit supporter le poids sans que les roues s\'enfoncent.', '**Rouler** : un sol mou freine l\'accélération et allonge le décollage.', '**Freiner** : l\'adhérence dépend de la surface (sèche, mouillée, boueuse, enneigée, glacée).', '**Ne pas abîmer l\'avion** : cailloux projetés, poussière aspirée par les moteurs, ornières qui arrachent un train.', '**Choisir où se poser** en cas de panne : lire le terrain depuis l\'air.', '**Voler en sécurité** : cendres volcaniques, relief, sables soulevés par le vent.'] },
          { note: 'Liens : PHYSIQUE (frottement, pression, énergie), MÉTÉOROLOGIE (pluie, gel, neige, vent de sable), « Histoire de l\'aviation » (sorties de piste, cendres volcaniques, amerrissage), MÉDECINE (vision en jour blanc).' },
        ] },
      { id: 'familles', title: 'Les grandes familles de terrains', blocks: [
          { p: 'Pour un pilote, le classement utile n\'est pas celui des géologues mais celui de la **tenue sous une roue**.' },
          { tb: [['Famille', 'Exemples', 'Comportement sous une roue'], ['Roche', 'granite, basalte, calcaire', 'très portante, mais rugueuse et rarement plane'], ['Sols grenus', 'gravier, sable', 'portance due au frottement entre grains ; varie beaucoup avec l\'eau et la compacité'], ['Sols fins', 'limon, argile', 'durs une fois secs, collants et glissants mouillés'], ['Sols organiques', 'tourbe, vase, marais', 'portance très faible, souvent gorgés d\'eau'], ['Surfaces gelées', 'neige, glace, glacier', 'portance variable, adhérence faible'], ['Croûtes', 'lac salé, sebkha, latérite indurée', 'croûte dure possible sur un dessous mou']], head: true },
        ] },
      { id: 'granulo', title: 'La taille des grains (granulométrie)', blocks: [
          { p: 'On classe un sol meuble selon la taille de ses grains. Les limites ci-dessous sont celles de la norme ISO 14688-1 [RÉFÉRENCÉ].' },
          { tb: [['Classe', 'Taille des grains'], ['Argile', 'moins de 0,002 mm'], ['Limon', 'de 0,002 à 0,063 mm'], ['Sable', 'de 0,063 à 2 mm'], ['Gravier', 'de 2 à 63 mm']], head: true },
          { ul: ['Grains **gros** (sable, gravier) : l\'eau s\'écoule vite, la tenue vient du frottement entre grains.', 'Grains **fins** (limon, argile) : l\'eau reste piégée, la tenue vient de la cohésion (les grains « collent ») ; elle change énormément avec l\'humidité.', 'Un sol réel est presque toujours un mélange.'] },
        ] },
      { id: 'physique-sol', title: 'La physique d\'un sol : frottement, cohésion, eau', intro: 'Pourquoi un sol tient ou cède sous une roue.',
        blocks: [
          { p: 'La résistance d\'un sol au cisaillement se résume souvent par la loi de Mohr-Coulomb : **τ = c + σ · tan φ**, où τ est la résistance au cisaillement, c la cohésion, σ la contrainte normale (le poids qui appuie) et φ l\'angle de frottement interne.' },
          { ul: ['**Sable sec** : c ≈ 0, tout vient du frottement (φ) ; les grains roulent : la roue s\'enfonce.', '**Sable humide** : une petite cohésion apparente (ménisques d\'eau entre les grains) le rend plus ferme ; c\'est pourquoi le sable mouillé d\'une plage à marée basse porte mieux que le sable sec du haut de plage.', '**Sable saturé** (plein d\'eau) : l\'eau écarte les grains, le sable devient mou, voire « mouvant ».', '**Argile sèche** : très cohésive, dure comme une piste ; **argile mouillée** : la cohésion s\'effondre et la surface devient grasse et glissante.', '**Gel** : l\'eau qui gèle gonfle (soulèvement par le gel) ; au dégel, le sol gorgé d\'eau perd sa portance.'] },
          { note: 'Le même terrain peut donc être excellent en été sec et impraticable après la pluie ou au dégel : un terrain se juge le jour même.' },
        ] },
    ] },
    { title: 'Partie II — L\'avion sur le sol', chapters: [
      { id: 'pression', title: 'Poids, pneus et pression au sol', blocks: [
          { p: 'Une roue appuie sur le sol avec une pression proche de la **pression de gonflage** du pneu : la surface de contact s\'agrandit jusqu\'à ce que pression × surface équilibre la charge de la roue.' },
          { ul: ['Pneu très gonflé (avion de ligne) : petite surface, forte pression → il lui faut une chaussée résistante.', 'Pneu basse pression (« tundra tires » des avions de brousse) : grande surface, faible pression → il porte sur un sol mou.', 'Plus de roues (train à boggies) : la charge se répartit, la chaussée souffre moins.'] },
          { note: 'Physique : P = F / S. Un même poids sur une surface deux fois plus grande appuie deux fois moins.' },
        ],
        exercises: [{ q: 'Une roue porte 50 kN et son pneu est gonflé à 1 MPa (10 bar). Quelle est, environ, la surface de contact ?', a: ['S ≈ F / P = 50 000 N / 1 000 000 Pa = **0,05 m²**, soit 500 cm² (ordre de grandeur : la carcasse du pneu porte aussi une petite part).'] }] },
      { id: 'roulement', title: 'Résistance au roulement et distances de décollage', blocks: [
          { p: 'Sur un sol mou ou une herbe haute, la roue s\'enfonce et doit sans cesse « monter » sur une bosse de terrain : c\'est la **résistance au roulement**. L\'avion accélère moins vite, le décollage s\'allonge ; l\'herbe mouillée, elle, réduit surtout le freinage.' },
          { h: 'Facteurs de surface recommandés (avions légers) [RÉFÉRENCÉ]' },
          { tb: [['Surface', 'Décollage', 'Atterrissage'], ['Herbe sèche (jusqu\'à 20 cm, sol ferme)', '× 1,20', '× 1,15'], ['Herbe mouillée (jusqu\'à 20 cm, sol ferme)', '× 1,30', '× 1,35'], ['Revêtement mouillé', '—', '× 1,15'], ['Sol mou ou neige', '× 1,25 ou plus', '× 1,25 ou plus'], ['Herbe très courte et mouillée', '—', 'jusqu\'à + 60 %']], head: true },
          { note: 'Source : UK CAA, Safety Sense Leaflet 7 « Aeroplane Performance ». Ces facteurs s\'ajoutent aux autres (masse, altitude, température, pente, vent) et à un facteur de sécurité global. Si le manuel de vol donne ses propres facteurs, ce sont eux qui s\'appliquent.' },
          { p: 'La même série de fiches (Safety Sense 12 « Strip Flying ») conseille une herbe pas plus haute que 30 % du diamètre des roues principales, et rappelle qu\'un train tricycle tend à « planter » sa roue avant dans un sol mou ou des ornières [RÉFÉRENCÉ].' },
        ],
        exercises: [{ q: 'Le manuel donne 400 m de distance de décollage (passage des 15 m) sur piste sèche revêtue. Quelle distance prévoir sur herbe mouillée de 15 cm, sol ferme ?', a: ['400 × 1,30 = **520 m**, avant le facteur de sécurité global et les autres corrections (pente, masse, température).'] }] },
      { id: 'adherence', title: 'Freinage, adhérence et aquaplanage', blocks: [
          { p: 'Le freinage dépend du **coefficient de frottement** entre le pneu et la surface. Il baisse fortement sur une surface mouillée, boueuse, enneigée ou glacée.' },
          { ul: ['**Aquaplanage dynamique** : une lame d\'eau soulève le pneu, qui ne touche plus la piste.', '**Aquaplanage visqueux** : une très fine pellicule d\'eau sur une surface lisse ou couverte de gomme suffit.', '**Gomme réversée** : la chaleur d\'une roue bloquée fait fondre la gomme et produit de la vapeur sous le pneu.'] },
          { p: 'Ordre de grandeur de la vitesse d\'aquaplanage dynamique (formule empirique NASA, reprise par la FAA) [RÉFÉRENCÉ] : **V ≈ 9 √p** pour un pneu qui tourne, et **V ≈ 7,7 √p** pour un pneu qui ne tourne pas encore au toucher, avec V en nœuds et p la pression du pneu en psi.' },
          { note: '« Histoire de l\'aviation » : Southwest 1248 (2005) et American 1420 (1999), sorties de piste sur piste contaminée. Les pistes rainurées et les revêtements drainants réduisent l\'aquaplanage.' },
        ],
        exercises: [{ q: 'Un pneu est gonflé à 100 psi. À partir de quelle vitesse environ risque-t-il l\'aquaplanage dynamique au toucher (roue encore immobile) ?', a: ['V ≈ 7,7 × √100 = 7,7 × 10 ≈ **77 kt**. Roue en rotation : 9 × 10 = 90 kt.'] }] },
      { id: 'chaussees', title: 'Les pistes : chaussées et portance (ACR-PCR)', blocks: [
          { p: 'Une piste est une structure posée sur le sol naturel (le **sol support**). Deux grandes familles : la chaussée **souple** (couches d\'enrobé bitumineux sur des couches de graves) et la chaussée **rigide** (dalles de béton).' },
          { p: 'Depuis le 28 novembre 2024, l\'OACI publie la résistance des chaussées par la méthode **ACR-PCR**, qui remplace ACN-PCN [RÉFÉRENCÉ]. La chaussée a un PCR, chaque avion a un ACR ; l\'avion peut l\'utiliser sans restriction si son ACR ne dépasse pas le PCR. Le format de publication reste le même que pour l\'ancien PCN, sauf le nom.' },
          { tb: [['Élément publié', 'Signification'], ['Nombre (PCR)', 'résistance de la chaussée'], ['F ou R', 'chaussée souple (flexible) ou rigide'], ['A, B, C, D', 'résistance du sol support, de forte (A) à très faible (D)'], ['W, X, Y, Z', 'pression des pneus admise, de illimitée (W) à faible (Z)'], ['T ou U', 'évaluation technique (T) ou par l\'usage des avions (U)']], head: true },
          { note: 'La lettre du sol support est de la géologie appliquée : une argile molle sous la piste (catégorie C ou D) impose une chaussée plus épaisse qu\'un sol graveleux (A).' },
        ] },
    ] },
    { title: 'Partie III — Se poser hors piste : les terrains un par un', chapters: [
      { id: 'herbe', title: 'Herbe et prairies', blocks: [
          { ul: ['Herbe sèche et courte sur sol ferme : bon terrain, distances un peu plus longues (facteurs ci-dessus).', 'Herbe mouillée : freinage médiocre, surtout si elle est très courte.', 'Herbe haute : cache les trous, pierres, taupinières, fossés ; freine le décollage.', 'Couleur : un vert plus foncé ou des joncs signalent souvent un sol humide.', 'Prairie fraîchement fauchée ou pâturée : souvent la meilleure option d\'un atterrissage forcé, si elle est assez longue et sans obstacle.'] },
        ] },
      { id: 'sable', title: 'Le sable : plages, dunes, déserts', blocks: [
          { ul: ['**Sable sec, meuble** : la roue s\'enfonce, la roue avant peut se planter et faire passer l\'avion sur le nez. Le décollage peut devenir impossible.', '**Sable humide et compact** (plage à marée basse) : souvent ferme et lisse — c\'est le meilleur sable.', '**Sable saturé** (au bord de l\'eau, sous une flaque) : mou, à éviter.', '**Dunes** : pentes fortes, crêtes qui bougent avec le vent, sable sec.', '**Poussière et sable aspirés** : usure des hélices, des aubes de turbine, filtres bouchés.'] },
          { ex: 'Un aéroport sur une plage : Barra (Écosse).', steps: ['La piste de Barra est la plage de Traigh Mhòr ; des vols réguliers s\'y posent.', 'Les horaires dépendent des marées : la piste est sous l\'eau à marée haute.', 'Le sable lavé par la mer, humide et compacté, porte l\'avion ; le même sable sec en haut de plage ne le porterait pas aussi bien.'] },
        ] },
      { id: 'argile', title: 'Argile, limon et terre labourée', blocks: [
          { ul: ['**Argile sèche** : dure, mais fissurée (fentes de dessiccation) et bosselée.', '**Argile ou limon mouillés** : la surface colle aux roues et glisse au freinage ; la boue peut bloquer les carénages de roues.', '**Labours** : se poser dans le sens des sillons, jamais en travers (risque de capotage).', '**Cultures hautes** (maïs, blé mûr) : elles freinent brutalement l\'avion et cachent le sol.'] },
        ] },
      { id: 'marais', title: 'Marécages, tourbières, rizières, vasières', intro: 'Les terrains les plus traîtres : vus d\'en haut, ils ressemblent souvent à une prairie.',
        blocks: [
          { p: 'La tourbe et la vase contiennent surtout de l\'eau : leur portance est presque nulle. Une roue s\'y enfonce aussitôt, l\'avion décélère d\'un coup et peut basculer sur le nez ou sur le dos.' },
          { ul: ['Indices vus d\'avion : végétation de joncs et roseaux, eau qui brille entre les herbes, couleur sombre, absence de chemins et de traces d\'engins.', 'Principe physique : toucher le plus lentement possible et avec le moins de vitesse verticale possible, l\'avion cabré, pour réduire l\'énergie à dissiper et la force qui fait basculer l\'avion.', 'La conduite à tenir (train sorti ou rentré, volets, ceintures, portes) est donnée par le manuel de vol de l\'avion et enseignée par l\'instructeur : elle dépend de chaque appareil.', 'Après l\'arrêt : risque de s\'enfoncer et d\'eau froide ; évacuer, rester visible, ne pas s\'éloigner sans raison.'] },
          { note: 'Eau libre et marais ne se valent pas : l\'amerrissage a ses propres techniques (« Histoire de l\'aviation » : US Airways 1549, 2009).' },
        ] },
      { id: 'neige', title: 'Neige, glace et glaciers', blocks: [
          { ul: ['**Neige poudreuse profonde** : forte résistance au roulement ; avec des roues, décoller peut être impossible ; les skis sont faits pour cela.', '**Neige mouillée ou fondante** : elle colle et freine ; projections qui peuvent geler sur la cellule.', '**Glace** : adhérence très faible, freinage et contrôle au sol difficiles.', '**Glacier** : crevasses parfois cachées sous la neige, pentes, et **jour blanc** (lumière diffuse sans ombres : on ne voit plus le relief ni l\'horizon).', 'Au dégel, une piste en terre gorgée d\'eau perd sa portance.'] },
          { note: 'MÉDECINE : le jour blanc fait perdre les repères visuels (désorientation, voir le cours de médecine aéronautique).' },
        ] },
      { id: 'sel', title: 'Lacs salés, sebkhas et lacs asséchés', blocks: [
          { ul: ['Un lac asséché à croûte dure peut offrir des kilomètres de surface plane : la base d\'Edwards (Californie) utilise le lac asséché de Rogers, où se sont posées des navettes spatiales.', 'Danger : la croûte peut cacher une boue molle, surtout après une pluie ; une sebkha (lagune salée) est souvent humide sous une croûte fine.', 'Le sel est corrosif pour la cellule et le train : rinçage nécessaire.', 'Surface blanche et uniforme : peu de repères visuels pour juger la hauteur à l\'arrondi.'] },
        ] },
      { id: 'gravier', title: 'Gravier, latérite et pistes non revêtues', blocks: [
          { ul: ['**Gravier** : les cailloux projetés par les roues abîment les volets, l\'empennage et peuvent être aspirés par les moteurs placés bas.', 'Certains avions de ligne ont été équipés de kits « gravier » (déflecteur sur la roue avant, protections, dispositif contre l\'aspiration de débris) pour les pistes du Grand Nord, par exemple le Boeing 737-200.', '**Latérite** (sol rouge des régions tropicales) : dure une fois sèche, glissante et boueuse en saison des pluies, très poussiéreuse en saison sèche.', '**Poussière** : visibilité réduite au roulage et au décollage, usure des moteurs.'] },
        ] },
      { id: 'choisir', title: 'Choisir un terrain d\'atterrissage forcé : lire le sol depuis l\'air', blocks: [
          { p: 'En cas de panne, le pilote a peu de temps : il choisit le meilleur terrain à sa portée en gardant le vent de face si possible.' },
          { ul: ['**Taille et forme** : assez long, sans obstacle à l\'approche (lignes électriques, arbres, bâtiments).', '**Surface** : prairie fauchée, chaume, champ ras plutôt que cultures hautes, labours en travers, marais, eau.', '**Pente** : se poser en montée raccourcit l\'arrêt ; une pente forte en travers est dangereuse.', '**Couleur et texture** : vert sombre et brillant = humide ; traces de tracteurs = sol portant ; bandes de végétation différentes = fossés ou drains.', '**Vent** : fumées, drapeaux, vagues sur l\'eau, céréales couchées.', '**Après** : prévenir les secours, rester près de l\'avion.'] },
        ] },
    ] },
    { title: 'Partie IV — Géologie et sécurité des vols', chapters: [
      { id: 'volcans', title: 'Volcans et cendres volcaniques', intro: 'Une cendre volcanique est faite de minuscules fragments de roche et de verre. Dans un réacteur, elle fond et se recolle sur les aubes de turbine.',
        blocks: [
          { ul: ['Effets : abrasion du pare-brise et des bords d\'attaque, sondes bouchées, arrêt des moteurs.', 'Le nuage de cendres n\'apparaît pas au radar météo et peut ressembler à un nuage ordinaire, surtout de nuit.', 'Indices : odeur de soufre, feu de Saint-Elme, lueur dans les entrées d\'air, poussière dans le poste.', 'Réponse générale : sortir du nuage (souvent demi-tour), réduire la poussée, suivre la procédure de l\'avion.'] },
          { ex: 'Deux 747 dans les cendres.', steps: ['British Airways 009 (24 juin 1982, volcan Galunggung, Indonésie) : les quatre moteurs s\'arrêtent ; l\'équipage les rallume en descendant et se pose à Jakarta.', 'KLM 867 (15 décembre 1989, volcan Redoute, Alaska) : même scénario sur un 747-400, rallumage, atterrissage à Anchorage.', 'Après ces événements : surveillance mondiale des cendres par neuf centres d\'avis (VAAC) ; en 2010, l\'éruption de l\'Eyjafjallajökull (Islande) a fermé une grande partie de l\'espace aérien européen.'] },
        ] },
      { id: 'relief', title: 'Relief, altiports et terrain en pente', blocks: [
          { ul: ['Le relief est le premier danger d\'impact sans perte de contrôle (CFIT, voir « Histoire de l\'aviation »).', 'Altitude élevée : air moins dense, moteurs et ailes moins efficaces, distances plus longues.', 'Altiports : la piste de Courchevel (France) est en forte pente (environ 18,5 %) : on atterrit en montée, on décolle en descente, sans remise des gaz possible en finale courte.', 'Vallées : vents canalisés, rabattants ; renvoi au cours de MÉTÉOROLOGIE (ondes de relief, vent de vallée).'] },
        ] },
      { id: 'sous-aeroports', title: 'Les sols sous les aéroports', blocks: [
          { ul: ['**Îles artificielles** : Kansai (Osaka) et Chek Lap Kok (Hong Kong) sont construits sur la mer ; à Kansai, le tassement des sols de remblai est un enjeu surveillé depuis l\'ouverture.', '**Argiles gonflantes** : elles se dilatent et se rétractent avec l\'eau et fissurent les chaussées.', '**Pergélisol** (sol gelé en permanence) : au Grand Nord, s\'il dégèle sous la piste, il s\'affaisse.', '**Karst** (calcaire dissous) : des cavités peuvent s\'effondrer (dolines).', '**Séismes** : fissures, affaissements, liquéfaction des sables saturés ; les pistes sont inspectées après une secousse.'] },
        ] },
      { id: 'sable-vol', title: 'Sable et poussière en vol', blocks: [
          { ul: ['Vents de sable et de poussière : visibilité très réduite, parfois sur des centaines de kilomètres (renvoi MÉTÉOROLOGIE).', 'Moteurs : érosion des compresseurs et des hélices ; les hélicoptères du désert portent des filtres ou des séparateurs de particules.', 'Hélicoptères : le souffle du rotor soulève poussière ou neige et peut tout masquer à l\'atterrissage (« brownout », « whiteout »).'] },
        ] },
    ] },
    { title: 'Partie V — Synthèse', chapters: [
      { id: 'synthese', title: 'À retenir', blocks: [
          { tb: [['Terrain', 'Ce qui compte', 'Piège principal'], ['Herbe', 'hauteur, humidité, sol ferme', 'herbe mouillée très courte : freinage'], ['Sable', 'humidité et compacité', 'sable sec meuble : enfoncement, capotage'], ['Argile, limon', 'sec ou mouillé', 'mouillé : collant et glissant'], ['Marais, tourbe', 'eau et matière organique', 'portance presque nulle, ressemble à une prairie'], ['Neige, glace', 'type de neige, épaisseur', 'glace : adhérence ; glacier : crevasses, jour blanc'], ['Lac salé', 'croûte sèche', 'boue sous la croûte'], ['Gravier', 'taille des cailloux', 'projections, aspiration moteur'], ['Piste revêtue', 'PCR, état de surface', 'eau, contaminants : aquaplanage']], head: true },
          { p: 'Fil rouge : un sol porte grâce au **frottement** entre ses grains et à sa **cohésion**, et l\'**eau** change tout. Le pilote juge le terrain le jour même, applique les facteurs de son manuel de vol et garde une marge.' },
        ],
        exercises: [
          { q: 'Plage à marée basse : faut-il se poser près de l\'eau, sur le sable mouillé ferme, ou en haut de plage sur le sable sec ? Pourquoi ?', a: ['Sur le **sable humide et compact**, hors des zones saturées : la cohésion apparente due à l\'eau entre les grains le rend ferme. Le sable sec du haut de plage est meuble, et le sable saturé du bord de l\'eau est mou.'] },
          { q: 'Une prairie vert sombre, brillante, avec des joncs : bon terrain d\'atterrissage forcé ?', a: ['Plutôt **non** : ces indices signalent un sol humide, peut-être marécageux, à faible portance. Chercher un champ plus clair, fauché, avec des traces d\'engins.'] },
          { q: 'Pourquoi un pneu basse pression permet-il de se poser sur un sol mou ?', a: ['La charge se répartit sur une **plus grande surface** de contact : la pression au sol baisse (P = F / S) et reste sous la résistance du sol.'] },
        ] },
    ] },
  ],
};
