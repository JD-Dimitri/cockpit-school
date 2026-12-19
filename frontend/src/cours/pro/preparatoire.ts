// COURS 00 — Cours préparatoire : comprendre avant de piloter (19/12/2026). Texte original.
import type { ProCourse } from './types';

export const PREPARATOIRE: ProCourse = {
  id: 'preparatoire', num: '00', title: 'Cours préparatoire : comprendre avant de piloter', version: '1.0 (19/12/2026)',
  sub: 'Dix chapitres courts, une notion à la fois. Aucune connaissance n\'est demandée.',
  chapters: [
    { id: 'p-aeronef', code: 'P01', title: 'Qu\'est-ce qu\'un aéronef et que signifie piloter ?',
      obj: ['Reconnaître les grandes familles d\'aéronefs', 'Dire en une phrase ce que fait un pilote'],
      blocks: [
        { p: 'Un **aéronef** est un appareil capable de se soutenir dans l\'air. Certains ont des ailes fixes (avions, planeurs), d\'autres des ailes qui tournent (hélicoptères), d\'autres flottent parce qu\'ils sont plus légers que l\'air (ballons).' },
        { p: 'Pensez au vélo. Vous regardez la route, vous sentez l\'équilibre, vous décidez, vous agissez sur le guidon, puis vous regardez le résultat. Piloter, c\'est la même boucle, avec une dimension de plus : la hauteur.' },
        { h: 'La boucle du pilote' },
        { tb: [['Étape', 'Question', 'Exemple'], ['Observer', 'Que se passe-t-il ?', 'L\'horizon penche à gauche'], ['Comprendre', 'Pourquoi ?', 'Une rafale a soulevé l\'aile droite'], ['Décider', 'Que faut-il faire ?', 'Remettre les ailes à plat'], ['Agir', 'Avec quelle commande ?', 'Petit mouvement du manche à droite'], ['Vérifier', 'Le résultat est-il bon ?', 'L\'horizon est de nouveau droit']], head: true },
        { p: 'Trois priorités, toujours dans cet ordre : **piloter** (garder l\'avion en équilibre), **naviguer** (savoir où l\'on va), **communiquer** (parler au contrôle aérien).' },
        { err: 'Croire que piloter, c\'est surtout manœuvrer. L\'essentiel du travail est d\'observer, d\'anticiper et de décider.' },
      ],
      sum: ['Un aéronef se soutient dans l\'air.', 'Piloter : observer, comprendre, décider, agir, vérifier.', 'Priorités : piloter, naviguer, communiquer.'],
      quiz: [
        { q: 'Une alarme sonne pendant que l\'avion s\'incline fortement. Que fait-on en premier ?', o: ['On répond au contrôleur', 'On remet l\'avion en équilibre', 'On cherche la panne dans le manuel'], c: 1, why: 'Piloter passe avant naviguer et communiquer.' },
        { q: 'Lequel se soutient parce qu\'il est plus léger que l\'air ?', o: ['Un hélicoptère', 'Un planeur', 'Un ballon'], c: 2, why: 'L\'air chaud ou l\'hélium rend le ballon plus léger que l\'air qu\'il déplace.' },
      ], gl: ['aeronef'], links: [['#/cours/p1/avion', 'L\'avion et ses parties'], ['#/cours/p1/pilote', 'Le pilote : rôle, journée, règles']] },

    { id: 'p-observer', code: 'P02', title: 'Ce que l\'on observe, ce que l\'on mesure, ce que l\'on lit', pre: ['p-aeronef'],
      obj: ['Distinguer une sensation, une mesure et une indication', 'Comprendre qu\'un instrument peut se tromper'],
      blocks: [
        { p: 'Dehors, vous **voyez** un horizon. Un capteur **mesure** une pression. Un instrument **indique** un nombre. Ce sont trois choses différentes.' },
        { p: 'Au quotidien : votre main trouve l\'eau « chaude », le thermomètre mesure 38 °C, l\'écran affiche 38. Si la pile est faible, l\'écran peut afficher une valeur fausse alors que l\'eau n\'a pas changé.' },
        { tb: [['Ce que l\'on veut savoir', 'Ce que l\'avion mesure', 'Ce que le pilote lit'], ['À quelle altitude suis-je ?', 'La pression de l\'air', 'L\'altimètre'], ['À quelle vitesse dans l\'air ?', 'La pression créée par l\'avancement', 'L\'anémomètre'], ['Est-ce que je monte ?', 'La variation de pression', 'Le variomètre'], ['Mes ailes sont-elles à plat ?', 'La rotation, par des gyroscopes', 'L\'horizon artificiel']], head: true },
        { p: 'Un altimètre ne mesure donc pas une hauteur : il mesure une **pression** et la traduit en altitude. Si la pression change avec la météo, il faut le régler. C\'est le premier lien entre la météo et le poste de pilotage.' },
        { err: 'Faire confiance à ses sensations dans un nuage. Sans horizon visible, l\'oreille interne se trompe : le pilote formé se fie aux instruments et les compare entre eux.' },
      ],
      sum: ['Observer, mesurer et indiquer sont trois étapes.', 'L\'altimètre mesure une pression.', 'On compare toujours plusieurs instruments.'],
      quiz: [
        { q: 'Que mesure réellement un altimètre barométrique ?', o: ['La distance au sol', 'La pression de l\'air', 'La température'], c: 1, why: 'Il convertit la pression mesurée en altitude, selon un réglage.' },
        { q: 'Dans un nuage, vos sensations disent « je tourne », trois instruments disent « ailes à plat ». Que croire ?', o: ['Les sensations', 'Les instruments qui concordent'], c: 1, why: 'Sans repère visuel, l\'oreille interne n\'est pas fiable.' },
      ], gl: ['pression', 'qnh'], links: [['#/cours/p1/instr', 'Les instruments de bord']] },

    { id: 'p-forces', code: 'P03', title: 'Les quatre forces et leur équilibre', pre: ['p-aeronef'],
      obj: ['Nommer les quatre forces', 'Expliquer ce que veut dire « équilibre »'],
      blocks: [
        { p: 'Une **force** pousse ou tire. Quatre forces agissent sur un avion en vol.' },
        { fig: 'forces' },
        { ul: ['Le **poids** tire vers le bas. Il vient de la masse et de la pesanteur.', 'La **portance** soutient l\'avion. Elle naît du passage de l\'air autour des ailes.', 'La **poussée** (ou traction) vient des moteurs et fait avancer.', 'La **traînée** freine. C\'est la résistance de l\'air, celle que sent votre main par la fenêtre d\'une voiture.'] },
        { p: 'En palier, à vitesse constante, les forces **s\'équilibrent** : la portance compense le poids, la poussée compense la traînée. Équilibre ne veut pas dire immobile : un vélo lancé à vitesse constante est aussi en équilibre.' },
        { h: 'Pourquoi cela concerne la météo' },
        { p: 'La portance dépend de l\'air : de sa vitesse autour de l\'aile et de sa **densité**. Une rafale, un air très chaud ou du givre sur l\'aile changent donc la portance, même si le pilote ne touche à rien.' },
        { err: 'Penser que l\'avion monte parce que la portance devient très grande. En montée stable, elle est même un peu plus petite que le poids : c\'est le surplus de poussée qui fait monter.' },
      ],
      sum: ['Poids, portance, poussée, traînée.', 'Palier à vitesse constante : les forces s\'équilibrent.', 'L\'air change la portance.'],
      quiz: [
        { q: 'En palier à vitesse constante, la poussée est…', o: ['Plus grande que la traînée', 'Égale à la traînée', 'Nulle'], c: 1, why: 'Si elle était plus grande, l\'avion accélérerait.' },
        { q: 'Quelle force augmente si des aérofreins sortent ?', o: ['La traînée', 'Le poids', 'La poussée'], c: 0, why: 'Ils opposent plus de résistance à l\'air.' },
      ], gl: ['portance', 'trainee', 'densite'], links: [['#/cours/physique', 'Physique du vol'], ['#/cours/p1/vol', 'Comment un avion vole']] },

    { id: 'p-air', code: 'P04', title: 'L\'air est une matière', pre: ['p-forces'],
      obj: ['Admettre que l\'air a une masse', 'Relier pression, température, densité et humidité'],
      blocks: [
        { p: 'L\'air semble vide, mais il pèse : près du sol, un mètre cube d\'air a une masse d\'environ **1,2 kg**. L\'air d\'une chambre de 30 m³ pèse donc autant qu\'un enfant de 10 ans.' },
        { ul: ['**Pression** : le poids de l\'air situé au-dessus de nous appuie sur nous. Plus on monte, moins il en reste au-dessus, plus la pression baisse.', '**Température** : elle traduit l\'agitation des molécules.', '**Densité** : la quantité de matière dans un mètre cube. L\'air chaud se dilate, il est donc moins dense.', '**Humidité** : la vapeur d\'eau mêlée à l\'air. Elle est invisible. Ce que l\'on voit sortir d\'une bouilloire, ce sont déjà des gouttelettes.'] },
        { ex: 'Quelle masse d\'air dans un hangar de 20 m × 15 m × 5 m ?', steps: ['Volume : 20 × 15 × 5 = **1 500 m³**.', 'Masse : 1 500 × 1,2 ≈ **1 800 kg**. Plus lourd qu\'un petit avion école !'] },
        { p: 'Retenez le sens des variations : **plus haut, plus chaud ou plus humide = air moins dense**. Dans un air moins dense, l\'aile porte moins et le moteur pousse moins.' },
        { err: 'Dire que l\'air humide est « plus lourd ». À même pression et même température, il est légèrement moins dense que l\'air sec, car une molécule d\'eau est plus légère qu\'une molécule d\'azote ou d\'oxygène.' },
      ],
      sum: ['L\'air a une masse : environ 1,2 kg par m³ près du sol.', 'La pression baisse quand on monte.', 'Chaud, haut ou humide : moins dense.'],
      quiz: [
        { q: 'Le même avion décolle à 0 °C puis à 35 °C. Quand lui faut-il le plus de piste ?', o: ['À 0 °C', 'À 35 °C', 'Pareil'], c: 1, why: 'L\'air chaud est moins dense : moins de portance et moins de poussée.' },
        { q: 'La vapeur d\'eau est…', o: ['Blanche', 'Invisible', 'Grise'], c: 1, why: 'Un nuage est fait de gouttelettes ou de cristaux, pas de vapeur.' },
      ], gl: ['pression', 'densite', 'humidite', 'temperature'], links: [['#/cours/meteo/m01', 'M01 · L\'atmosphère'], ['#/cours/annexes/a-isa', 'Annexe : l\'atmosphère type']] },

    { id: 'p-vent', code: 'P05', title: 'Les mouvements de l\'air', pre: ['p-air'],
      obj: ['Définir vent, rafale et convection', 'Lire une direction de vent'],
      blocks: [
        { p: 'Le **vent** est de l\'air qui se déplace à l\'horizontale. Il apparaît quand la pression n\'est pas la même partout, comme l\'air qui s\'échappe d\'un ballon.' },
        { p: 'Une **rafale** est une hausse brève et brusque de la vitesse du vent. La **convection** est un mouvement vertical : le sol chauffe l\'air, qui devient plus léger et monte, comme au-dessus d\'un radiateur.' },
        { fig: 'nuage' },
        { p: 'En aviation, on donne la direction **d\'où vient** le vent, en degrés, puis sa force en nœuds. « 240°/15 kt » : le vent vient du sud-ouest, à 15 nœuds (environ 28 km/h).' },
        { err: 'Prendre la direction où va le vent. « Vent du nord » ou « 360° » veut dire que l\'air arrive du nord et va vers le sud.' },
      ],
      sum: ['Vent : mouvement horizontal, dû aux écarts de pression.', 'Convection : air chaud qui monte.', 'On annonce d\'où vient le vent.'],
      quiz: [
        { q: 'Un vent de 270° pousse une feuille vers…', o: ['L\'ouest', 'L\'est', 'Le nord'], c: 1, why: 'Il vient de l\'ouest, il va vers l\'est.' },
        { q: 'Qu\'est-ce qui déclenche la convection par une matinée ensoleillée ?', o: ['Le sol chauffé par le soleil', 'La lune', 'L\'altitude'], c: 0, why: 'Le soleil chauffe le sol, et le sol chauffe l\'air.' },
      ], gl: ['vent', 'rafale', 'convection', 'kt'], sim: 'convection', links: [['#/cours/meteo/m06', 'M06 · Pression et vent']] },

    { id: 'p-altitude', code: 'P06', title: 'Hauteur, altitude, niveau de vol', pre: ['p-observer', 'p-air'],
      obj: ['Ne plus confondre hauteur, altitude et niveau de vol', 'Choisir la bonne référence'],
      blocks: [
        { p: 'Imaginez un immeuble construit sur une colline. Votre étage se compte depuis le trottoir, ou depuis la mer. Les deux nombres sont justes, mais ils n\'ont pas la même **référence**.' },
        { fig: 'altitudes' },
        { tb: [['Mot', 'Référence', 'Réglage de l\'altimètre', 'Abréviation'], ['Hauteur', 'Le sol, ou un aérodrome', 'QFE', 'AGL (au-dessus du sol)'], ['Altitude', 'Le niveau moyen de la mer', 'QNH', 'AMSL'], ['Niveau de vol', 'La surface de pression 1 013,25 hPa', 'Standard', 'FL']], head: true },
        { p: 'Pourquoi un troisième repère ? En croisière, tous les avions règlent la même valeur standard, 1 013,25 hPa. Leurs altimètres se trompent tous de la même façon : l\'écart **entre eux** reste donc juste.' },
        { ex: 'Un avion indique 3 500 ft au QNH. Le terrain en dessous est à 1 200 ft.', steps: ['Hauteur = altitude − altitude du terrain.', '3 500 − 1 200 = **2 300 ft** au-dessus du sol, par calcul.'] },
        { err: 'Oublier de changer le réglage quand la pression baisse. Avec un QNH réglé trop haut, l\'altimètre indique plus que la réalité : l\'avion est plus bas que ce que l\'on croit.' },
      ],
      sum: ['Hauteur : depuis le sol.', 'Altitude : depuis la mer.', 'Niveau de vol : depuis 1 013,25 hPa.'],
      quiz: [
        { q: 'FL100 correspond à…', o: ['10 000 ft lus avec le réglage standard', '100 m au-dessus du sol', '1 000 ft au-dessus de la mer'], c: 0, why: 'Un niveau de vol est en centaines de pieds, au réglage 1 013,25 hPa.' },
        { q: 'Vous survolez à 5 000 ft AMSL un plateau à 2 000 ft. Votre hauteur est de…', o: ['7 000 ft', '3 000 ft', '5 000 ft'], c: 1, why: '5 000 − 2 000 = 3 000 ft.' },
      ], gl: ['agl', 'amsl', 'fl', 'qnh', 'qfe', 'ft'], links: [['#/cours/annexes/a-altimetrie', 'Annexe : l\'altimétrie pas à pas']] },

    { id: 'p-mouvements', code: 'P07', title: 'Les mouvements de l\'avion, le cap et les vitesses', pre: ['p-vent'],
      obj: ['Nommer les trois axes', 'Distinguer cap et route, vitesse air et vitesse sol'],
      blocks: [
        { fig: 'axes' },
        { ul: ['**Tangage** : le nez monte ou descend.', '**Roulis** : une aile monte, l\'autre descend.', '**Lacet** : le nez va à gauche ou à droite.'] },
        { p: 'Traversez une rivière à la nage en visant l\'arbre d\'en face : le courant vous emporte. Votre corps pointe vers l\'arbre (c\'est le **cap**), mais votre trajet réel part de côté (c\'est la **route**). L\'angle entre les deux est la **dérive**.' },
        { p: 'De même, un tapis roulant change votre vitesse par rapport au hall, pas votre allure de marche. La **vitesse air** est la vitesse dans la masse d\'air. La **vitesse sol** est la vitesse au-dessus du sol : c\'est elle qui fixe l\'heure d\'arrivée.' },
        { ex: 'Vitesse air 120 kt. Vent de 20 kt, de face puis arrière.', steps: ['De face : 120 − 20 = **100 kt** au sol.', 'Arrière : 120 + 20 = **140 kt** au sol.'] },
        { err: 'Croire qu\'un vent arrière augmente la portance. L\'aile ne connaît que la vitesse air : elle reste à 120 kt dans les deux cas.' },
      ],
      sum: ['Tangage, roulis, lacet.', 'Cap : où pointe le nez. Route : où va l\'avion.', 'L\'aile dépend de la vitesse air, l\'horaire de la vitesse sol.'],
      quiz: [
        { q: 'Le nez monte : c\'est…', o: ['Du roulis', 'Du tangage', 'Du lacet'], c: 1 , why: 'Le tangage tourne autour de l\'axe qui va d\'une aile à l\'autre.' },
        { q: 'Vitesse air 100 kt, vent arrière 25 kt. Vitesse sol ?', o: ['75 kt', '100 kt', '125 kt'], c: 2, why: 'Le vent arrière s\'ajoute.' },
      ], gl: ['cap', 'derive', 'tas', 'gs'], links: [['#/cours/liaison/l-vecteurs', 'L01 · Le triangle des vitesses']] },

    { id: 'p-nombres', code: 'P08', title: 'Les nombres indispensables', 
      obj: ['Convertir les unités courantes', 'Utiliser une proportion et lire un graphique'],
      blocks: [
        { tb: [['Unité', 'Valeur exacte ou usuelle', 'De tête'], ['1 NM (mille nautique)', '1 852 m', 'un peu moins de 2 km'], ['1 kt (nœud)', '1,852 km/h', 'doubler puis retirer 7 %'], ['1 ft (pied)', '0,3048 m', 'diviser par 3'], ['1 hPa', '100 Pa', '≈ 28 ft près du sol']], head: true },
        { p: '**Proportion.** Si 60 minutes consomment 40 litres, 15 minutes en consomment quatre fois moins : 10 litres. On peut toujours écrire : 40 × 15 ÷ 60 = 10.' },
        { p: '**Angles.** Un tour complet fait 360°. Nord 360°, est 090°, sud 180°, ouest 270°.' },
        { ex: 'À 90 kt au sol, combien de temps pour 30 NM ?', steps: ['Temps = distance ÷ vitesse = 30 ÷ 90 = 1/3 d\'heure.', '1/3 × 60 = **20 minutes**.'] },
        { p: '**Lire un graphique** : d\'abord le titre, puis ce que porte chaque axe et son unité, ensuite seulement la courbe.' },
        { act: 'convertir' },
        { err: 'Mélanger minutes et décimales : 1,5 heure vaut 1 h 30, pas 1 h 50.' },
      ],
      sum: ['NM, kt, ft et hPa : toujours écrire l\'unité.', 'Temps = distance ÷ vitesse.', '360° pour un tour.'],
      quiz: [
        { q: '3 000 ft font environ…', o: ['300 m', '900 m', '9 000 m'], c: 1, why: '3 000 × 0,3048 ≈ 914 m.' },
        { q: '0,25 heure vaut…', o: ['25 min', '15 min', '20 min'], c: 1, why: '0,25 × 60 = 15.' },
      ], gl: ['nm', 'kt', 'ft', 'hpa'], links: [['#/cours/maths', 'Mathématiques du pilote'], ['#/cours/annexes/a-unites', 'Annexe : table des unités']] },

    { id: 'p-meteo', code: 'P09', title: 'Pourquoi la météo change tout', pre: ['p-vent', 'p-altitude'],
      obj: ['Relier un phénomène à ce qu\'il change', 'Comprendre l\'idée de marge'],
      blocks: [
        { p: 'La météo agit sur quatre choses : ce que **l\'avion** subit, ce que **les instruments** indiquent, ce que **le pilote** voit et ce qu\'il doit **décider**.' },
        { tb: [['Phénomène', 'L\'avion', 'Les instruments', 'La décision'], ['Vent de travers', 'Dérive, atterrissage délicat', 'Cap différent de la route', 'Autre piste, ou autre terrain'], ['Pression qui baisse', 'Rien de visible', 'Altimètre faux s\'il n\'est pas réglé', 'Demander le nouveau QNH'], ['Brouillard', 'Rien', 'Rien', 'Attendre, ou changer de destination'], ['Air très chaud', 'Performances réduites', 'Température élevée', 'Alléger, ou partir plus tôt'], ['Givrage', 'Portance réduite, traînée accrue', 'Sondes qui peuvent se boucher', 'Quitter la zone, selon l\'appareil']], head: true },
        { p: 'Un bon pilote garde une **marge** : du carburant en plus, un terrain de secours, une heure limite pour renoncer. Renoncer à un vol est une décision normale, pas un échec.' },
        { err: 'Se dire « il fait beau ici, donc il fera beau là-bas ». La météo change avec le lieu, l\'altitude et l\'heure.' },
      ],
      sum: ['Quatre effets : avion, instruments, vue, décision.', 'Toujours préciser où, à quelle altitude et à quelle heure.', 'Garder une marge.'],
      quiz: [
        { q: 'Quel phénomène peut ne rien changer dans le poste, et pourtant empêcher l\'atterrissage ?', o: ['Le brouillard', 'Le vent fort', 'La turbulence'], c: 0, why: 'L\'avion vole normalement, mais on ne voit pas la piste.' },
        { q: 'Que faut-il toujours préciser quand on parle de météo ?', o: ['Le lieu seulement', 'Le lieu, l\'altitude et l\'heure', 'La couleur du ciel'], c: 1, why: 'Un même jour, les conditions changent selon ces trois données.' },
      ], gl: ['qnh', 'brouillard', 'givrage'], links: [['#/cours/meteo', 'Cours 01 · Météorologie']] },

    { id: 'p-apprendre', code: 'P10', title: 'Comment apprendre dans le simulateur',
      obj: ['Connaître la méthode', 'Faire le point sans pression'],
      blocks: [
        { p: 'Avancez dans cet ordre. Rien n\'est bloqué : vous pouvez ouvrir n\'importe quel cours quand vous le voulez.' },
        { ul: ['**Lire** un chapitre court.', '**Regarder** le schéma et l\'écouter.', '**Toucher** un mot souligné pour lire sa définition.', '**Noter** avec vos mots dans « Mes notes ».', '**S\'exercer** avec les questions corrigées.', '**Observer** la même chose dans le simulateur.', '**Comprendre** l\'erreur, puis recommencer.'] },
        { h: 'Faire le point' },
        { p: 'Les questions ci-dessous ne sont pas un examen. Chaque réponse fausse vous indique quel chapitre relire.' },
        { note: 'Ce simulateur est un outil pédagogique. Il ne délivre aucune qualification et ne remplace ni un instructeur, ni une école agréée, ni les documents officiels.' },
      ],
      sum: ['Lire, regarder, noter, s\'exercer, observer, recommencer.', 'Une erreur comprise est un progrès.'],
      quiz: [
        { q: 'L\'altimètre mesure… (P02)', o: ['Une pression', 'Une distance au laser'], c: 0, why: 'À revoir : P02 et P06.' },
        { q: 'Vent 090° : l\'air vient de… (P05)', o: ['L\'est', 'L\'ouest'], c: 0, why: 'À revoir : P05.' },
        { q: 'Air chaud : la densité… (P04)', o: ['Augmente', 'Diminue'], c: 1, why: 'À revoir : P04.' },
        { q: 'Vitesse air 110 kt, vent de face 30 kt : vitesse sol… (P07)', o: ['140 kt', '80 kt'], c: 1, why: '110 − 30 = 80 kt. À revoir : P07.' },
        { q: '45 NM à 90 kt : durée… (P08)', o: ['30 min', '45 min'], c: 0, why: '45 ÷ 90 = 0,5 h. À revoir : P08.' },
      ], gl: [], links: [['#/cours/meteo/m01', 'Commencer la météorologie']] },
  ],
};
