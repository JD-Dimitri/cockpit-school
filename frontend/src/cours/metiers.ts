/** MÉTIERS DE L'AVIATION quand on n'est pas pilote. Récupéré le 01/01/2027 depuis la version autonome du 31/12/2026. */
export type Metier = {
  id: string;
  lieu: string;
  n: string;
  reve: string;
  fait: string;
  jour: string[];
  acces: string[];
  duree: string;
  paie?: string;
  suite: string;
  ici: [string, string];
  src: [string, string][];
  gout: string[];
};
export const LIEUX: Record<string, string> = { bord: 'À bord', avion: "Contre l'avion", tour: 'Dans la tour', aeroport: "À l'aéroport", bureau: "Au bureau d'études" };
export const GOUTS = [
  ['voyage', 'Voyager'],
  ['gens', 'Être avec les gens'],
  ['mains', 'Travailler de mes mains'],
  ['dehors', 'Être dehors, près des avions'],
  ['calcul', 'Calculer et concevoir'],
  ['calme', 'Garder mon calme sous pression'],
];
export const METIERS: Metier[] = [
  {
    id: 'cabine',
    n: "Hôtesse de l'air, steward",
    lieu: 'bord',
    gout: ['voyage', 'gens', 'calme'],
    reve: 'Tu voles pour de vrai, avec les pilotes, sur les mêmes avions.',
    fait: "D'abord la sécurité : évacuer, éteindre un feu, secourir. Ensuite l'accueil et le service.",
    jour: [
      'Contrôler les équipements de sécurité avant les passagers.',
      'Accueillir, montrer les consignes, vérifier les ceintures.',
      'Servir, aider un passager malade, passer voir les pilotes.',
      "Préparer la cabine pour l'atterrissage.",
    ],
    acces: [
      "Le CCA, certificat européen de membre d'équipage de cabine : un examen théorique et un examen pratique.",
      'Le bac ou un niveau équivalent, et un bon anglais.',
      'Savoir nager.',
      'Une visite chez un médecin aéronautique agréé.',
      'Avoir 18 ans.',
    ],
    duree: "Moins d'un an pour préparer le CCA, au moins 140 heures de cours.",
    paie: 'À partir de 1 897 € bruts par mois en compagnie à bas prix, souvent plus dans une grande compagnie.',
    suite: 'Chef de cabine, instructeur, ou un métier au sol.',
    ici: ["Voir l'équipage de cabine travailler", '#/simulateur/go:a320:full-fw:guide'],
    src: [
      ["Onisep, hôtesse de l'air et steward", 'https://www.onisep.fr/ressources/univers-metier/metiers/hotesse-de-l-air-steward'],
      ['France compétences, CCA', 'https://www.francecompetences.fr/recherche/rs/7702'],
      ['Futura, conditions du CCA', 'https://www.futura-sciences.com/formation/metiers/metiers-hotesse-air-steward-451/'],
      ['Ministère chargé des transports, équipage de cabine', 'https://www.ecologie.gouv.fr/personnels-navigants-commerciauxcca'],
    ],
  },
  {
    id: 'mecanicien',
    n: 'Mécanicien, mécanicienne avion',
    lieu: 'avion',
    gout: ['mains', 'dehors', 'calme'],
    reve: "Tu ouvres les moteurs, tu touches tout. Sans ta signature, l'avion ne part pas.",
    fait: 'Inspecter, entretenir, trouver la panne, changer la pièce, puis écrire et signer ce qui a été fait.',
    jour: [
      'Contrôle avant le départ, sur le parking : environ une heure.',
      "Lire le carnet technique laissé par l'équipage.",
      'Remplacer la pièce en suivant la procédure du constructeur.',
      "En aéroclub : visites régulières et révision générale d'un avion léger.",
    ],
    acces: [
      'Après la 3e : CAP aéronautique (2 ans), bac pro aéronautique ou aviation générale (3 ans).',
      'Après le bac : certificat de spécialisation (1 an) ou BTS aéronautique (2 ans).',
      "Pour signer la remise en service : licence européenne Part-66. A pour la ligne courante, B1 pour la mécanique, B2 pour l'électronique.",
    ],
    duree: "2 ans pour un CAP, puis de l'expérience pour la licence.",
    paie: 'À partir de 1 897 € bruts par mois.',
    suite: "Chef d'équipe, contrôleur, formateur.",
    ici: ['Ouvrir les moteurs en 3D', '#/cours/ateliers'],
    src: [
      ["Onisep, entretien d'avion", 'https://www.onisep.fr/ressources/univers-metier/metiers/mecanicien-mecanicienne-d-entretien-d-avion'],
      ['OSAC, liste des écoles agréées', 'https://espaceclient.osac.aero/annuaire-agrements'],
      ['Onisep, BTS aéronautique', 'https://www.onisep.fr/ressources/univers-formation/formations/post-bac/bts-aeronautique'],
    ],
  },
  {
    id: 'controleur',
    n: 'Contrôleur, contrôleuse aérienne',
    lieu: 'tour',
    gout: ['calcul', 'calme'],
    reve: 'Tu parles aux pilotes toute la journée. Aucun avion ne bouge sans toi.',
    fait: 'Séparer les avions, donner les autorisations, aider un équipage en difficulté.',
    jour: [
      "Prendre le relais d'un collègue : trafic, météo, pistes.",
      'Autoriser roulages, décollages et atterrissages, ou guider au radar.',
      'Travailler par équipes, le jour et parfois la nuit.',
    ],
    acces: [
      "Concours ICNA : deuxième année de classe préparatoire scientifique, moins de 26 ans au 1er janvier de l'année du concours.",
      "Une aptitude médicale. L'Etudiant précise que les critères sont moins exigeants que pour un pilote.",
      'Autre voie, le concours TSEEAC : ouvert avec le bac, il mène entre autres au contrôle sur des aérodromes à trafic plus léger.',
    ],
    duree: "3 ans à l'ENAC, à Toulouse, en étant payé.",
    paie: "Environ 1 700 € bruts par mois dès la première année d'école. En échange, 7 ans au service de l'État.",
    suite: 'Instruction, encadrement, études.',
    ici: ['Écouter la tour et répondre', '#/cours/tour'],
    src: [
      ["L'Etudiant, concours ICNA", 'https://www.letudiant.fr/etudes/devenez-controleur-aerien-et-plongez-au-coeur-des-operations.html'],
      ['ENAC, notice TSEEAC 2026', 'https://concours.enac.fr/concours/c13609/N_fr_NOTICE_TSEEAC_2026.pdf'],
      ['CIDJ, contrôleur aérien', 'https://www.cidj.com/metiers/controleur-aerien-controleuse-aerienne'],
    ],
  },
  {
    id: 'electronicien',
    n: 'Électronicien, électronicienne de la sécurité aérienne',
    lieu: 'tour',
    gout: ['mains', 'calcul', 'calme'],
    reve: "Les radars, les radios et les aides à l'atterrissage marchent grâce à toi.",
    fait: 'Installer, surveiller et réparer les systèmes qui guident les avions.',
    jour: ["Surveiller l'état des équipements.", "Se déplacer jusqu'à une antenne en panne.", 'Tester avant de remettre en service.'],
    acces: ["Concours IESSA de l'ENAC, de niveau bac + 2.", "Être ressortissant d'un pays européen admis au concours."],
    duree: "Formation à l'ENAC après le concours.",
    suite: 'Expertise, encadrement.',
    ici: ['Comprendre les ondes et la radio', '#/cours/physique'],
    src: [['ENAC, notice IESSA 2025', 'https://concours.enac.fr/concours/c13582/N_fr_NOTICE_IESSA_2025.pdf']],
  },
  {
    id: 'operations',
    n: "Agent, agente d'opérations aériennes",
    lieu: 'aeroport',
    gout: ['calcul', 'calme'],
    reve: "Tu prépares le vol avec le commandant. C'est ta route qu'il suit.",
    fait: "Construire le plan de vol : route, météo, carburant, performances. Puis suivre le vol et trouver une solution s'il faut changer.",
    jour: ['Comparer les routes et calculer le carburant.', 'Faire approuver le plan de vol par le commandant.', "Aider l'équipage à se dérouter.", 'Travailler en horaires décalés.'],
    acces: ['À partir de bac + 1.', "Titre « flight dispatcher » de l'ENAC.", 'Un bon anglais.'],
    duree: "Environ un an pour le titre de l'ENAC.",
    paie: 'De 1 897 à 2 500 € bruts par mois au début.',
    suite: 'Encadrement, logistique.',
    ici: ['Préparer un vol comme lui', '#/cours/plan'],
    src: [["Onisep, agent d'opérations aériennes", 'https://www.onisep.fr/ressources/univers-metier/metiers/agent-agente-d-operations-aeriennes']],
  },
  {
    id: 'piste',
    n: 'Agent, agente de piste',
    lieu: 'avion',
    gout: ['dehors', 'mains'],
    reve: 'Tu es dehors, au pied des avions, à chaque arrivée et à chaque départ.',
    fait: "Guider l'avion au parking, poser les cales, charger les bagages, repousser l'avion.",
    jour: ["Placer le matériel avant l'arrivée.", "Guider l'avion par gestes et poser les cales.", 'Décharger, recharger, tracter.'],
    acces: ['Aucun diplôme exigé ; un CAP ou un bac pro transport aide.', 'Le permis B.', "Un casier judiciaire vierge, pour le badge d'accès à la piste."],
    duree: "Formation après l'embauche.",
    paie: 'Au SMIC pour commencer.',
    suite: "Chef d'équipe, agent de trafic, opérations.",
    ici: ["Faire le tour de l'avion", '#/cours/aeronef'],
    src: [['CIDJ, agent de piste', 'https://www.cidj.com/metiers/agent-agente-de-piste-d-aeroport']],
  },
  {
    id: 'escale',
    n: "Agent, agente d'escale",
    lieu: 'aeroport',
    gout: ['gens', 'calme'],
    reve: "Tu ouvres la porte du voyage. Et c'est un tremplin vers la piste ou la cabine.",
    fait: 'Accueillir, enregistrer, embarquer et trouver une solution quand un vol change.',
    jour: ['Enregistrer les voyageurs et les bagages.', "Vérifier les documents à l'embarquement.", "Aider lors d'un retard ou d'une correspondance."],
    acces: ["Compagnies, aéroports et sociétés d'assistance recrutent et forment : regarde les annonces, les conditions varient."],
    duree: "Selon l'employeur.",
    suite: 'Par formation interne : piste, trafic, fret ou personnel navigant.',
    ici: ['Voir un embarquement', '#/simulateur/go:a320:full-fw:guide'],
    src: [["Onisep, agent d'escale", 'https://www.onisep.fr/ressources/univers-metier/metiers/agent-agente-d-escale-et-relation-client']],
  },
  {
    id: 'ingenieur',
    n: 'Ingénieur, ingénieure en aéronautique',
    lieu: 'bureau',
    gout: ['calcul'],
    reve: "Tu dessines l'avion que d'autres piloteront dans dix ans.",
    fait: 'Concevoir une pièce, un moteur ou un système, calculer, faire des essais, améliorer.',
    jour: ['Dessiner et calculer sur ordinateur.', 'Préparer un essai et comparer aux calculs.', "Travailler avec l'atelier et les pilotes d'essai."],
    acces: ["Bac + 5 : école d'ingénieurs (ISAE-SUPAERO, ENAC, ESTACA, ISAE-ENSMA…) ou master.", 'Des passerelles existent après un BTS ou un BUT.'],
    duree: '5 ans après le bac.',
    suite: 'Chef de projet, essais en vol, spatial.',
    ici: ['Commencer par la physique du vol', '#/cours/physique'],
    src: [
      ['Onisep, ingénieur en aéronautique', 'https://www.onisep.fr/ressources/univers-metier/metiers/ingenieur-ingenieure-en-aeronautique'],
      [
        "Onisep, se former à l'aéronautique",
        'https://www.onisep.fr/metier/decouvrir-le-monde-professionnel/construction-aeronautique-ferroviaire-et-navale/se-former-a-l-aeronautique-vos-questions-nos-reponses',
      ],
    ],
  },
];
export const CABINE_PAS = [
  ["Aujourd'hui", "Travaille ton anglais à l'oral et apprends à bien nager. Ce sont les deux choses qui prennent le plus de temps."],
  ['Avant de payer une formation', "Passe d'abord la visite médicale. Si elle pose problème, tu le sais avant d'avoir dépensé."],
  ['La formation CCA', "Règlement, sécurité, secourisme, feu et fumée, survie dans l'eau. Elle est payante : demande plusieurs devis et vérifie que l'école est agréée."],
  ["L'examen", 'Une partie écrite, une partie pratique. Le certificat est reconnu en Europe.'],
  ['Le recrutement', "Entretien, travail en groupe, anglais. Ne pas être pris une fois n'est pas un verdict : beaucoup se présentent plusieurs fois."],
  ['La compagnie', "Elle te forme sur ses avions, puis tu voles accompagné avant d'être compté dans l'équipage."],
];
export const VOLER: [string, string, string?][] = [
  [
    "Le brevet d'initiation aéronautique",
    'Souvent préparé au collège ou au lycée, mais ouvert à tout âge. Un premier pas, et un vrai diplôme.',
    'https://www.ecologie.gouv.fr/politiques-publiques/bia-caea',
  ],
  [
    'Pilote pour le plaisir',
    "Avion léger, planeur, ULM. La visite médicale n'est pas celle d'un pilote de ligne : un refus pour l'une ne ferme pas forcément l'autre. Seul un médecin agréé peut te le dire.",
    'https://www.ecologie.gouv.fr/politiques-publiques/aptitude-aeromedicale-personnels-navigants',
  ],
  ['Un aéroclub', "Pousse la porte. On y a besoin de bras, d'accueil et de bonne humeur, et on y vole en place avant.", ''],
];
