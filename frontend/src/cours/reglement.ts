/** RÉGLEMENTATION et COMPLÉMENTS PPL / ATPL. Récupéré le 01/01/2027 depuis la version autonome du 31/12/2026. */
import { INCIDENTS_PARAM, PARAMETRES, SOURCES_PARAM } from './parametres';
export type Notion = { t: string; x: string[]; q: string; r: string; src?: string[][]; tab?: [string[], string[][]] };
export type Chapitre = { id: string; n: string; d: string; l: Notion[]; plus?: string };
const SRC: Record<string, string[]> = SOURCES_PARAM;
export const Lv = 'https://www.easa.europa.eu/en/document-library/easy-access-rules/online-publications/';
export const soe = ["EASA, règles de l'air (SERA)", Lv + 'easy-access-rules-standardised-european?page=13'];
export const loe = ['EASA, opérations aériennes', Lv + 'easy-access-rules-air-operations?page=33'];
export const uoe = ['EASA, licences des équipages', Lv + 'easy-access-rules-aircrew-regulation-eu-no?page=10'];
export const ZAe = ['Légifrance, arrêté du 18 août 2016', 'https://legifrance.gouv.fr/affichTexte.do?categorieLien=id&cidTexte=JORFTEXT000033052860&dateTexte='];
export const REGLEMENTATION: Chapitre[] = [
  {
    id: 'sources',
    n: 'Qui écrit les règles ?',
    d: "Du monde entier jusqu'à ta compagnie.",
    l: [
      {
        t: 'Quatre étages',
        x: [
          "En haut, le monde. En 1944, à Chicago, des États signent une convention. Elle crée l'OACI, l'organisation de l'aviation civile internationale. Ses 19 annexes donnent les normes communes : règles de l'air, licences, aérodromes, enquêtes, sûreté.",
          "Ensuite, l'Europe. L'Union vote des règlements, qui s'appliquent tels quels en France. L'EASA, l'agence européenne, les prépare et publie les moyens de s'y conformer.",
          'Puis la France. La DGAC délivre les licences, contrôle, et ajoute les règles laissées à chaque pays. Le SIA publie les cartes et les consignes de chaque terrain.',
          "Enfin, l'exploitant : la compagnie ou le club. Son manuel peut être plus strict que la loi, jamais plus souple.",
        ],
        q: "Le règlement permet une chose, le manuel de ta compagnie l'interdit. Que fais-tu ?",
        r: "Tu suis le manuel : le plus strict l'emporte.",
        src: [['Ministère, aviation civile', 'https://www.ecologie.gouv.fr/politiques-publiques/pilotes-davion']],
      },
      {
        t: 'La règle et le moyen',
        x: [
          "Un règlement dit ce qu'il faut obtenir. Un « AMC » donne une façon reconnue d'y arriver. Un « GM » explique. On peut proposer une autre façon, mais il faut prouver qu'elle est aussi sûre.",
        ],
        q: "Un texte de l'EASA marqué GM est-il une obligation ?",
        r: "Non, c'est une explication. L'obligation est dans le règlement.",
      },
      {
        t: "Les libertés de l'air",
        x: [
          "Un avion ne va pas où il veut : chaque pays est maître de son ciel. Les États s'accordent des « libertés ». La première : survoler. La deuxième : se poser sans prendre de passagers, pour le carburant par exemple. La troisième et la quatrième : amener des passagers de chez soi, et en ramener. La cinquième : en prendre dans un pays pour les déposer dans un troisième.",
        ],
        q: 'Un avion français se pose à Gander seulement pour du carburant. Quelle liberté ?',
        r: 'La deuxième.',
      },
    ],
  },
  {
    id: 'vol',
    n: 'Quelle règle pour quel vol ?',
    d: 'Club, découverte, ligne, hélicoptère, militaire.',
    l: [
      {
        t: 'Le même ciel, pas le même livret',
        x: ["Tout le monde suit les mêmes règles de l'air. Pour l'exploitation, cela dépend de ce que tu fais, pas seulement de l'avion."],
        tab: [
          ['Ton vol', "Règles d'exploitation", 'Dans ce site'],
          [
            ['Loisir, club', 'NCO : tu es responsable de tout', 'Cessna 172, à Toussus et Étrépagny'],
            ['Vol de découverte', 'NCO et arrêté français', 'Mon premier vol, à Étrépagny'],
            ['Transport de passagers', 'CAT : compagnie certifiée, manuels, contrôles', 'A320, A330, A350, 777, Learjet, hélicoptères de transport'],
            ['Avion complexe sans vente de billets', "NCC : déclaration de l'exploitant", 'Le Learjet, si une entreprise vole pour elle-même'],
            ['Travail aérien', 'SPO : photo, levage, lutte contre le feu', 'Missions spéciales du H125'],
            ['Militaire', "Aéronef d'État : règles et contrôleurs militaires, avec les règles civiles quand il partage l'espace", 'Rafale'],
          ],
        ],
        q: "Tu fais visiter la région à un ami, à frais partagés, avec l'avion du club. Transport commercial ?",
        r: 'Non : vol non commercial, règles NCO. Tu ne peux pas en faire un métier avec un brevet privé.',
        src: [loe],
      },
      {
        t: 'Le vol de découverte',
        x: [
          "Moins de 30 minutes entre le décollage et l'atterrissage. Départ et retour au même endroit. Jamais à plus de 40 km. De jour, à vue. Il se fait dans un aéroclub ou un organisme de formation, avec un pilote que le club a désigné.",
          "Pendant un vol d'initiation, c'est différent : la personne à côté de toi est un instructeur, et tu apprends déjà.",
        ],
        q: "Un passager te demande de pousser jusqu'à la mer, à 60 km. Possible en vol de découverte ?",
        r: 'Non : 40 km au plus.',
        src: [ZAe],
      },
    ],
  },
  {
    id: 'air',
    n: "Les règles de l'air",
    d: 'Voir, être vu, laisser passer.',
    l: [
      {
        t: "Voler à vue : le temps qu'il faut",
        x: [
          "Voler à vue, c'est éviter les autres et le sol avec ses yeux. Il faut donc une visibilité et une distance aux nuages minimales. En dessous, on ne part pas, ou on fait demi-tour.",
          "Pour décoller ou se poser sur un aérodrome dans une zone de contrôle, il faut aussi un plafond d'au moins 1 500 ft et 5 km de visibilité au sol, sauf autorisation spéciale.",
        ],
        tab: [
          ['Où', 'Visibilité', 'Distance aux nuages'],
          [
            ['À 10 000 ft et plus', '8 km', '1 500 m de côté, 1 000 ft en hauteur'],
            ['Entre 3 000 et 10 000 ft', '5 km', '1 500 m de côté, 1 000 ft en hauteur'],
            ['À 3 000 ft et moins, espaces F et G', '5 km, réductions possibles selon le pays', 'Hors des nuages, sol en vue'],
          ],
        ],
        q: 'Tu es à 4 500 ft en classe E, visibilité 4 km. As-tu le droit de rester à vue ?',
        r: 'Non, il faut 5 km. Demi-tour, descente ou déroutement, et tu le dis à la radio.',
        src: [soe],
      },
      {
        t: 'Ne pas voler trop bas',
        x: [
          "Au-dessus d'une ville ou d'une foule : au moins 1 000 ft au-dessus du plus haut obstacle dans un rayon de 600 m. Ailleurs : au moins 500 ft au-dessus du sol, de l'eau ou des obstacles proches. Sauf pour décoller et se poser.",
          'La France ajoute des hauteurs plus grandes au-dessus des villes selon leur taille : elles sont sur la carte.',
        ],
        q: 'Une maison isolée, tu veux la saluer à 200 ft. Permis ?',
        r: "Non. 500 ft au moins, et l'envie de montrer son avion à des amis a tué beaucoup de pilotes.",
        src: [['UK CAA, texte de SERA.5005', 'https://regulatorylibrary.caa.co.uk/923-2012/Content/Regs/01280_SERA5005_Visual_flight_rules.htm']],
      },
      {
        t: 'Qui passe en premier ?',
        x: [
          "Face à face : chacun part à droite. Routes qui se croisent : tu cèdes à celui qui est à ta droite. Dépassement : par la droite, et c'est à toi de t'écarter. À l'atterrissage : l'avion en finale est prioritaire ; de deux avions, le plus bas.",
          'Un avion à moteur cède aux dirigeables, aux planeurs et aux ballons. Et tout le monde cède à un appareil en difficulté.',
          'Être prioritaire ne protège de rien. Regarde quand même.',
        ],
        q: 'Un planeur arrive par ta gauche. Qui cède ?',
        r: "Toi : un planeur n'a pas de moteur, il passe avant.",
        src: [['UK CAA, texte de SERA.3210', 'https://regulatorylibrary.caa.co.uk/923-2012/Content/Regs/00850_SERA3210_Right-of-way.htm']],
      },
      {
        t: "Les classes d'espace",
        x: ['Le ciel est découpé en classes, de A à G. Plus la lettre est au début, plus le contrôle est strict.'],
        tab: [
          ['Classe', 'Vol à vue ?', "Ce qu'il te faut"],
          [
            ['A', 'Interdit', 'Vol aux instruments seulement'],
            ['B, C, D', 'Oui', "Radio et autorisation avant d'entrer"],
            ['E', 'Oui', "Pas d'autorisation à vue ; les vols aux instruments, eux, sont contrôlés"],
            ['F, G', 'Oui', "Pas de contrôle ; un service d'information peut t'aider"],
          ],
        ],
        q: "Tu arrives au bord d'une classe D et la radio est encombrée. Tu entres ?",
        r: "Non. Tu attends dehors, en tournant s'il le faut, tant que tu n'as pas l'autorisation.",
        src: [["EASA, classes d'espace", Lv + 'easy-access-rules-standardised-european?page=14']],
      },
      {
        t: 'Zones, radio et transpondeur',
        x: [
          "P : zone interdite. R : réglementée, avec des conditions ou une autorisation. D : dangereuse, tu peux entrer mais à toi de juger. RMZ : radio obligatoire. TMZ : transpondeur obligatoire. En France, le code à vue est 7000 quand personne ne t'en donne un autre.",
          "Hors des espaces contrôlés, le service d'information de vol te parle de la météo et des autres avions. Il informe. Il ne te sépare pas.",
        ],
        q: "Le service d'information te signale un avion. Qui l'évite ?",
        r: 'Toi.',
      },
      {
        t: 'Pas plus de 250 nœuds en bas',
        x: [
          "Sous 10 000 ft, la vitesse est limitée à 250 nœuds dans la plupart des espaces, pour laisser aux yeux le temps de voir. Voilà pourquoi un avion de ligne accélère à 10 000 ft en montée et ralentit avant d'y redescendre. Les classes A et B font exception, comme certains avions militaires.",
        ],
        q: 'Pourquoi 250 nœuds, et pas une question de solidité ?',
        r: "Pour avoir le temps de se voir et de s'éviter.",
        src: [soe],
      },
      {
        t: 'La lampe de la tour',
        x: ['Radio en panne ? La tour peut te parler avec une lampe.'],
        tab: [
          ['Signal', 'En vol', 'Au sol'],
          [
            ['Vert fixe', 'Autorisé à te poser', 'Autorisé à décoller'],
            ['Rouge fixe', 'Cède le passage, continue à tourner', 'Arrête-toi'],
            ['Éclats verts', 'Reviens pour te poser', 'Autorisé à rouler'],
            ['Éclats rouges', 'Terrain dangereux, ne te pose pas', 'Dégage la piste'],
            ['Éclats blancs', 'Pose-toi ici et va au parking', 'Retourne à ton point de départ'],
          ],
        ],
        q: 'En vent arrière sans radio, tu vois du rouge fixe. Que fais-tu ?',
        r: 'Tu laisses passer et tu continues le circuit en surveillant la lampe.',
      },
      {
        t: 'Intercepté par un chasseur',
        x: [
          "Cela arrive aux distraits qui entrent dans une zone interdite. Le chasseur se place devant toi, à gauche, et bat des ailes : « suis-moi ». Bats des ailes à ton tour et suis-le. Appelle sur 121,5 MHz, mets le transpondeur sur 7700 sauf autre consigne. S'il te quitte d'un virage brusque en montant : tu peux continuer.",
        ],
        q: 'Première chose à faire ?',
        r: 'Battre des ailes et suivre, sans gestes brusques.',
      },
    ],
  },
  {
    id: 'pilote',
    n: 'Le pilote en règle',
    d: 'Âge, santé, heures, expérience récente.',
    l: [
      {
        t: 'Les étapes et leurs minimums',
        x: ["Ce sont des minimums légaux. La plupart des élèves ont besoin de plus d'heures, et ce n'est pas un défaut."],
        tab: [
          ['Étape', 'Âge', 'Minimum'],
          [
            ['Premier vol seul', '16 ans', "Accord de l'instructeur et certificat médical"],
            ['LAPL, avion léger', '17 ans', '30 h, dont 15 avec instructeur et 6 seul'],
            ['PPL, pilote privé', '17 ans', '45 h, dont 25 avec instructeur et 10 seul, avec un voyage seul de 270 km'],
            ['CPL, professionnel', '18 ans', 'Formation agréée et examens'],
            ['ATPL, pilote de ligne', '21 ans', '1 500 h, dont 500 en équipage'],
          ],
        ],
        q: 'Peux-tu voler seul à 15 ans et demi en avion ?',
        r: "Non, 16 ans. En planeur, c'est 14 ans.",
        src: [uoe, ['Ministère, conditions des licences', 'https://www.ecologie.gouv.fr/sites/default/files/documents/Licensing_requirements_-_quick_reference-rev2-May-2015.pdf']],
      },
      {
        t: 'Rester en règle',
        x: [
          "Pour emmener des passagers : au moins 3 décollages, approches et atterrissages dans les 90 derniers jours, sur ce type d'avion. De nuit : au moins un de nuit parmi eux, ou la qualification aux instruments.",
          "La qualification de classe monomoteur à pistons vaut deux ans. Pour la prolonger par l'expérience : 12 heures de vol dans la dernière année, dont un vol d'au moins une heure avec un instructeur.",
          "Le certificat médical a sa propre date. S'il est périmé, tu ne pilotes pas, même en pleine forme.",
        ],
        q: 'Ton dernier vol date de quatre mois. Tu emmènes ta sœur dimanche ?',
        r: "Pas avant d'avoir refait trois décollages et atterrissages, seul ou avec un instructeur.",
        src: [uoe],
      },
      {
        t: 'Alcool, médicaments, fatigue',
        x: [
          "Chez les équipages de ligne : pas d'alcool dans les 8 heures avant la prise de service, 0,2 gramme par litre au plus, et rien pendant le service. Huit heures ne suffisent pas toujours : après une soirée, le corps en garde plus longtemps.",
          "Un médicament courant peut endormir ou troubler la vue. Demande à un médecin aéronautique. Et si tu es malade, triste ou épuisé, ne vole pas : personne n'a à te demander pourquoi.",
        ],
        q: 'Tu as bu raisonnablement il y a neuf heures et tu te sens lourd. Tu voles ?',
        r: 'Non. La limite est un minimum, pas un feu vert.',
        src: [['UK CAA, moyen de conformité CAT.GEN.MPA.100', 'https://regulatorylibrary.caa.co.uk/965-2012/Content/AMC%20GM%202/AMC1%20CAT%20GEN%20MPA%20100%20c%201%20Crew.htm']],
      },
    ],
  },
  {
    id: 'repos',
    n: 'Temps de service et repos',
    d: "Combien d'heures un équipage de ligne peut-il travailler ?",
    plus: 'service',
    l: [
      {
        t: "La journée d'un équipage",
        x: [
          "On compte le « temps de service de vol » : de l'arrivée au travail jusqu'à l'arrêt des moteurs du dernier vol. Il est plus court si on commence tard le soir ou la nuit, et si on fait beaucoup d'étapes.",
          "Pour aller plus loin, on ajoute un ou deux pilotes. Chacun se repose allongé à son tour : au moins 90 minutes d'affilée, et deux heures pour ceux qui feront l'atterrissage.",
        ],
        q: 'Pourquoi le maximum baisse-t-il la nuit ?',
        r: "Entre 2 h et 6 h du matin, le corps est au plus bas : on fait plus d'erreurs.",
        src: [loe, ['EASA, repos en vol (CS FTL.1.205)', 'https://www.easa.europa.eu/en/easy-access-rules/4e4220/ERULES-1963177438-22313']],
      },
      {
        t: 'Se reposer, puis les totaux',
        x: [
          'Avant de repartir de chez soi : un repos au moins aussi long que le service précédent, et 12 heures au minimum. Loin de chez soi : même règle, 10 heures au minimum, pour pouvoir en dormir 8. Régulièrement, 36 heures avec deux nuits.',
          'Et des plafonds : 100 heures de vol en 28 jours, 900 par année civile, 1 000 sur 12 mois. 60 heures de service en 7 jours.',
        ],
        q: 'Un pilote a fait 96 heures en 28 jours. On lui propose un vol de 6 heures.',
        r: 'Il doit refuser : il dépasserait 100.',
        src: [
          ['UK CAA, texte de ORO.FTL.210', 'https://regulatorylibrary.caa.co.uk/965-2012/Content/Regs/05140_ORO.FTL.210_Flight_times_and_duty_periods.htm'],
          ['UK CAA, texte de ORO.FTL.235', 'https://regulatorylibrary.caa.co.uk/965-2012/Content/Regs/05190_ORO.FTL.235_Rest_periods.htm'],
        ],
      },
    ],
  },
  {
    id: 'cabine',
    n: "À bord d'un avion de ligne",
    d: "Combien d'hôtesses et de stewards, qui entre au poste, l'oxygène.",
    l: [
      {
        t: 'Combien de personnes en cabine ?',
        x: ["Au moins une hôtesse ou un steward par tranche de 50 sièges installés sur le même pont. On compte les sièges, pas les passagers. Jusqu'à 19 sièges, aucun n'est exigé."],
        tab: [
          ['Appareil du simulateur', 'Sièges', 'Minimum'],
          [
            ['A320', '180', '4'],
            ['A330', '352', '8'],
            ['A350', '326', '7'],
            ['777', '442', '9'],
            ['Learjet 60', '8', '0'],
          ],
        ],
        q: "L'A320 part avec 40 passagers. Une seule hôtesse suffit-elle ?",
        r: 'Non : 180 sièges, donc quatre personnes, même presque vide.',
      },
      {
        t: 'Le poste stérile',
        x: [
          "Au roulage, au décollage, à l'atterrissage et sous 10 000 ft, les pilotes ne parlent que du vol. Pas de café, pas de visite, pas d'appel, sauf pour la sécurité.",
          "Au-dessus, la porte reste verrouillée. La cabine appelle d'abord par l'interphone, les pilotes regardent la caméra, puis ouvrent. L'EASA recommande qu'il n'y ait jamais une seule personne au poste : quand un pilote sort, quelqu'un de la cabine entre, sauf si la compagnie a évalué le risque autrement.",
        ],
        q: "À 6 000 ft en descente, l'hôtesse sent une odeur de brûlé. Elle appelle ?",
        r: "Oui, tout de suite. Le poste stérile n'arrête jamais une information de sécurité.",
      },
      {
        t: "L'oxygène",
        x: [
          "Sans pression de cabine, l'équipage respire de l'oxygène au-delà de 30 minutes entre 10 000 et 13 000 ft, et tout le temps au-dessus de 13 000 ft. Pour un vol de loisir, au-dessus de 13 000 ft, tout le monde à bord.",
          "Le manque d'oxygène ne fait pas mal. Il rend joyeux et sûr de soi. C'est pour cela que la règle est un chiffre, pas une sensation.",
        ],
        q: 'Tu passes un col à 12 000 ft pendant 20 minutes. Oxygène obligatoire ?',
        r: 'Non, moins de 30 minutes. Mais si tu te sens bizarre, descends ou respire-en.',
        src: [['UK CAA, texte de NCO.OP.190', 'https://regulatorylibrary.caa.co.uk/965-2012/Content/Regs/19630_NCOOP190_Use_of_supplemental_oxygen.htm']],
      },
    ],
  },
  {
    id: 'carburant',
    n: 'Le carburant légal',
    d: "Ce qui doit rester à l'arrivée.",
    l: [
      {
        t: "La réserve qu'on ne touche pas",
        x: ["La « réserve finale » n'est pas du carburant pour voyager. C'est ta dernière sortie de secours. On prépare le vol pour ne jamais l'entamer."],
        tab: [
          ['Vol', 'Réserve finale'],
          [
            ['Avion léger, à vue, de jour', '30 minutes'],
            ['Avion léger, à vue, de nuit, ou aux instruments', '45 minutes'],
            ['Hélicoptère, à vue, de jour', '20 minutes'],
            ['Hélicoptère, aux instruments', '30 minutes'],
            ['Avion de ligne à réaction', '30 minutes, en attente à 1 500 ft'],
          ],
        ],
        q: 'Deux heures de vol à 22 kg par heure, de jour, en Cessna. Minimum, sans le roulage ?',
        r: '44 kg pour le vol et 11 kg de réserve : 55 kg.',
        src: [
          ['EASA, moyens de conformité NCO.OP.125', 'https://www.easa.europa.eu/ro/downloads/136242/en'],
          ['UK CAA, texte de CAT.OP.MPA.191', 'https://regulatorylibrary.caa.co.uk/965-2012/Content/Regs/07120_CATOPMPA191_Fuel_Scheme_-_Fuel%20Planning.htm'],
        ],
      },
      {
        t: "Le total d'un vol de ligne",
        x: [
          "Roulage, plus étape, plus réserve de route, plus dégagement, plus réserve finale, plus ce que le commandant ajoute. La réserve de route couvre les imprévus : en général 5 % de l'étape, et jamais moins de cinq minutes d'attente.",
        ],
        q: 'Étape de 1 200 kg, attente à 2 400 kg par heure. Quelle réserve de route ?',
        r: '5 % font 60 kg, mais cinq minutes font 200 kg. On prend 200.',
      },
      {
        t: 'Les mots qui changent tout',
        x: [
          "« Minimum fuel » : je dois me poser ici, tout retard de plus m'entamera la réserve finale. Ce n'est pas encore une urgence.",
          '« Mayday mayday mayday, fuel » : je vais me poser avec moins que la réserve finale. Là, tout le monde te laisse passer. Trop de pilotes ont attendu pour le dire.',
        ],
        q: 'Il te restera 20 minutes en avion de ligne. Que dis-tu ?',
        r: '« Mayday, fuel » : tu passes sous les 30 minutes.',
      },
    ],
  },
  {
    id: 'papiers',
    n: "L'avion et ses papiers",
    d: 'Ce qui doit être à bord.',
    l: [
      {
        t: 'Les documents',
        x: [
          "Le manuel de vol. Le certificat d'immatriculation : à qui il est, et ses lettres. Le certificat de navigabilité : il est conforme à son modèle. Le certificat d'examen de navigabilité, refait chaque année. Le certificat acoustique, la licence de station d'aéronef pour la radio, l'assurance, le carnet de route. Les cartes à jour. Et tes papiers à toi : licence, certificat médical, pièce d'identité.",
        ],
        q: 'Le certificat de navigabilité est resté au club, tu fais un tour de piste. Grave ?',
        r: 'Non : pour un vol qui reste au même aérodrome, une partie des documents peut rester sur place. Pour un voyage, tout est à bord.',
        src: [['UK CAA, texte de NCO.GEN.135', 'https://regulatorylibrary.caa.co.uk/965-2012/Content/Regs/18600_NCOGEN135_Documents_manuals_and_information_to_be_carried.htm']],
      },
      {
        t: 'Les lettres sur le fuselage',
        x: [
          "F pour la France, G pour le Royaume-Uni, D pour l'Allemagne, N pour les États-Unis. Après le tiret, quatre lettres propres à l'avion. À la radio on les épelle, puis on abrège quand le contrôleur l'a fait le premier.",
        ],
        q: "Le contrôleur t'appelle « F-XA ». Peux-tu répondre ainsi ?",
        r: "Oui, puisqu'il a abrégé en premier.",
      },
      {
        t: 'Partir avec une panne',
        x: [
          "Sur un avion de ligne, la liste minimale d'équipements dit ce qui peut être en panne, pendant combien de jours, et sous quelles conditions. Sans liste, sur un avion léger, tout ce qui est exigé pour le vol doit marcher.",
        ],
        q: "L'altimètre de ton Cessna est bloqué. Beau temps, tu pars ?",
        r: 'Non, il est obligatoire.',
      },
    ],
  },
  {
    id: 'accident',
    n: 'Alerte, secours, enquête',
    d: 'Qui te cherche, qui enquête, et pourquoi on raconte ses erreurs.',
    l: [
      {
        t: "Trois phases d'alerte",
        x: [
          "INCERFA : on n'a plus de nouvelles, on s'interroge. ALERFA : on est inquiet, les appels restent sans réponse. DETRESFA : on est presque sûr qu'il y a un danger, les secours partent. Voilà pourquoi il faut toujours fermer son plan de vol en arrivant.",
          "Une balise de détresse se déclenche au choc et émet vers les satellites sur 406 MHz. Sur 121,5 MHz, quelqu'un écoute presque toujours.",
        ],
        q: 'Tu te poses et tu oublies de fermer ton plan de vol. Que se passe-t-il ?',
        r: 'On te cherche. Des secours peuvent partir pour rien.',
      },
      {
        t: 'Sur un aérodrome',
        x: ["Les pompiers de l'aérodrome, le SSLIA, sont là selon la taille des avions reçus. Leur objectif : être sur place en moins de trois minutes."],
        q: 'Un petit terrain en herbe a-t-il des pompiers sur place ?',
        r: "Le plus souvent non : on compte sur les secours du département. Raison de plus pour savoir où est l'extincteur.",
      },
      {
        t: 'Accident ou incident ?',
        x: [
          "Accident : quelqu'un est mort ou gravement blessé, l'avion est très abîmé ou a disparu. Incident grave : on est passé tout près. Les deux se déclarent tout de suite. En France, c'est le BEA qui enquête. Il cherche à éviter le prochain, pas un coupable. La justice, elle, travaille à part.",
          'Les événements plus petits se racontent aussi : les professionnels ont 72 heures.',
        ],
        q: 'Le BEA peut-il punir un pilote ?',
        r: 'Non. Son but est la sécurité.',
        src: [['BEA', 'https://bea.aero/']],
      },
      {
        t: 'La culture juste',
        x: [
          "Si on punit chaque erreur, plus personne ne raconte rien, et l'erreur se répète. Avec la culture juste, on ne sanctionne pas une erreur honnête que l'on déclare. On sanctionne la faute volontaire et la négligence grave.",
        ],
        q: "Tu t'es trompé de piste au roulage, personne n'a vu. Tu le dis ?",
        r: "Oui. D'autres se tromperont au même endroit : ton récit peut faire repeindre une ligne.",
      },
    ],
  },
  {
    id: 'surete',
    n: 'La sûreté',
    d: "Protéger l'avion des gens mal intentionnés.",
    l: [
      {
        t: 'Sécurité et sûreté',
        x: [
          "La sécurité protège des accidents. La sûreté protège des actes volontaires : filtrage, badges, fouille de l'avion, porte blindée. Au club aussi : avion fermé, clé rangée, inconnu signalé.",
          "Le code 7500 au transpondeur veut dire « intervention illicite », donc détournement. On ne le touche pas pour s'amuser.",
        ],
        q: '7500, 7600, 7700 : lequel pour une panne de radio ?',
        r: '7600. 7700 pour une urgence, 7500 pour un détournement.',
      },
    ],
  },
  { id: 'revue', n: 'Et dans le simulateur ?', d: 'Chaque vol, passé en revue face à ces règles.', plus: 'revue', l: [] },
];
export const REVUE: string[][] = [
  ['Vols de ligne', 'Poste stérile sous 10 000 ft et au roulage', 'corrige', "Une visite ou un café y est refusé, avec l'explication."],
  ['Vols de ligne', 'Deux personnes au poste', 'corrige', "Quand un pilote sort, une personne de la cabine entre avant lui et reste jusqu'à son retour."],
  ['Vols de ligne', '250 nœuds sous 10 000 ft', 'oui', "Vitesse gérée automatiquement ainsi. En pilotage manuel, c'est à toi de la tenir."],
  ['Vols de ligne', "Réserve de route d'au moins cinq minutes", 'corrige', "Avant, 5 % de l'étape seulement : trop peu sur un vol court."],
  ['Vols de ligne', 'Réserve finale de 30 minutes et dégagement', 'oui', 'Comptés dans le bilan carburant.'],
  [
    'Vols de ligne',
    'Une personne en cabine par 50 sièges',
    'corrige',
    "La feuille d'équipage affiche le minimum de l'appareil. Dans la cabine des gros-porteurs, on en voit encore moins que ce nombre.",
  ],
  ['Longs vols', 'Pilote de renfort et repos allongé', 'oui', 'Dès 8 heures de vol : repos à tour de rôle, au moins 90 minutes.'],
  ['Longs vols', 'Temps de service maximal', 'oui', 'Sous 8 heures de vol, on reste sous la limite la plus basse, 11 heures. Au-delà, un pilote de renfort est à bord.'],
  ['Learjet 60', "Aucune hôtesse exigée jusqu'à 19 sièges", 'oui', 'Ce sont les pilotes qui donnent les consignes.'],
  ['Hélicoptères', 'Réserve finale de 20 minutes à vue, de jour', 'corrige', "La quantité était juste, mais l'écran affichait « 30 minutes »."],
  ['Hélicoptères', 'Vol à vue de nuit', 'corrige', "Réserve portée à 30 minutes. L'équipement propre à la nuit n'est pas vérifié."],
  ['Cessna 172', 'Réserve de 30 minutes de jour, 45 de nuit', 'corrige', "Le bilan carburant s'adapte à l'heure du départ."],
  ['Cessna et hélicoptères', 'Météo minimale pour voler à vue', 'corrige', 'Un message te dit que dans la réalité tu ne partirais pas. Tu peux essayer quand même, pour comprendre.'],
  ['Étrépagny', 'Vols de jour seulement', 'corrige', "Le terrain n'est pas ouvert de nuit : ces vols partent toujours de jour."],
  ['Étrépagny', 'Découverte : moins de 30 minutes, moins de 40 km', 'oui', 'Le parcours reste à moins de 20 km du terrain.'],
  ['Étrépagny', 'Pas de contrôle : auto-information', 'oui', "Tu annonces, personne ne t'autorise."],
  ['Rafale', 'Règles militaires', 'reste', 'Présentées comme telles, sans prétendre les reproduire : beaucoup ne sont pas publiques.'],
];
export const SERVICE: [string, string, number][] = [
  ['06:00', '13:29', 780],
  ['13:30', '13:59', 765],
  ['14:00', '14:29', 750],
  ['14:30', '14:59', 735],
  ['15:00', '15:29', 720],
  ['15:30', '15:59', 705],
  ['16:00', '16:29', 690],
  ['16:30', '16:59', 675],
  ['17:00', '04:59', 660],
  ['05:00', '05:14', 720],
  ['05:15', '05:29', 735],
  ['05:30', '05:44', 750],
  ['05:45', '05:59', 765],
];
export const COMPLEMENTS: Chapitre[] = [
  {
    id: 'radio',
    n: 'Radio',
    d: 'Priorités, heures, qualité de la voix, panne.',
    l: [
      {
        t: 'Quel message passe avant les autres ?',
        x: [
          "Dans l'ordre : détresse (« mayday », trois fois), urgence (« pan pan », trois fois), relèvement pour quelqu'un de perdu, sécurité des vols, météo, puis la régularité des vols. Si tu entends « mayday », tu te tais.",
        ],
        q: "Tu veux rouler et quelqu'un lance « pan pan ». Que fais-tu ?",
        r: 'Tu attends, tu écoutes, tu aides si tu peux.',
      },
      {
        t: "Dire l'heure et tester sa radio",
        x: [
          "L'heure se donne en temps universel. Souvent les minutes suffisent : « trois-cinq » pour 10 h 35. Si l'heure peut tromper, on dit les quatre chiffres.",
          "Pour un essai radio, l'autre répond par un chiffre. 1 : illisible. 2 : par moments. 3 : difficilement. 4 : lisible. 5 : parfaitement lisible.",
        ],
        q: 'On te répond « trois ». Tu pars ?',
        r: 'Non, tu cherches : fréquence, volume, micro, antenne.',
      },
      {
        t: 'La météo à la radio',
        x: ["L'ATIS donne la météo et la piste d'un aérodrome. Le VOLMET lit en boucle celle de plusieurs grands aérodromes : utile en croisière pour choisir où se dérouter."],
        q: 'En croisière, tu veux comparer trois aéroports. ATIS ou VOLMET ?',
        r: 'VOLMET.',
      },
      {
        t: 'Panne de radio',
        x: [
          "D'abord vérifier : fréquence, volume, casque, disjoncteur, deuxième radio. Puis 7600 au transpondeur. À vue et par beau temps : reste à vue, pose-toi sur le terrain adapté le plus proche, préviens par téléphone. Parle quand même, on t'entend peut-être.",
        ],
        q: "Ta radio est morte et le ciel est clair. Tu continues 300 km jusqu'à destination, un grand aéroport ?",
        r: 'Non : terrain adapté le plus proche.',
      },
    ],
  },
  {
    id: 'nav',
    n: 'Radionavigation',
    d: 'VOR, satellites, zones muettes.',
    l: [
      {
        t: 'VOR : vers ou depuis ?',
        x: [
          "La balise envoie 360 rayons, comme une roue. Ton aiguille dit si tu es à gauche ou à droite du rayon choisi. Un drapeau dit « TO », vers la balise, ou « FROM », depuis elle. Il dépend du cap affiché, pas du nez de l'avion.",
          "Au-dessus de la balise, il n'y a plus de signal net : c'est le cône de silence. L'aiguille s'agite, le drapeau change. Ne la poursuis pas, garde ton cap.",
        ],
        q: 'Tu es au sud de la balise, tu affiches 360. TO ou FROM ?',
        r: 'TO : en allant au nord, tu vas vers elle.',
      },
      {
        t: "La portée et la zone d'ombre",
        x: [
          "Les ondes très courtes vont tout droit. La Terre et les montagnes les cachent. En milles, la portée vaut à peu près 1,23 fois la racine de ta hauteur en pieds. Derrière une montagne ou trop bas : zone d'ombre, plus rien.",
        ],
        q: 'Portée à 10 000 ft ?',
        r: 'Racine de 10 000 = 100, donc environ 123 milles.',
      },
      {
        t: 'Le satellite et ses aides',
        x: [
          'Il faut quatre satellites pour une position en trois dimensions. Le RAIM en utilise un cinquième pour vérifier que les autres ne mentent pas. EGNOS, en Europe, envoie des corrections : la position devient assez fine pour une approche avec guidage vertical, sans ILS au sol.',
        ],
        q: "L'écran affiche « RAIM non disponible ». Peux-tu faire confiance au GPS seul ?",
        r: 'Non : il marche peut-être, mais plus rien ne le vérifie.',
      },
    ],
  },
  {
    id: 'vol',
    n: 'Principes du vol',
    d: "Pourquoi l'avion part à gauche, et ce qui arrive près du son.",
    l: [
      {
        t: 'Quatre raisons de partir à gauche',
        x: [
          "Plein gaz, un avion à hélice veut tourner à gauche, si l'hélice tourne à droite vue du siège. Le couple : le moteur tourne d'un côté, l'avion réagit de l'autre. Le souffle hélicoïdal : l'air s'enroule et pousse la dérive. Le facteur P : nez haut, la pale qui descend tire plus fort. L'effet gyroscopique : quand le nez bouge vite, l'hélice répond à 90°.",
          'La réponse est toujours la même : du pied à droite.',
        ],
        q: 'Au décollage ton Cessna part à gauche. Manche ou pied ?',
        r: 'Pied droit.',
      },
      {
        t: 'La glissade',
        x: [
          "Trop haut en finale, sans volets ? Incline d'un côté et mets le pied de l'autre. L'avion se met de travers, freine et descend sans accélérer. Garde le nez bas. Vérifie d'abord que le manuel ne l'interdit pas avec les volets sortis.",
        ],
        q: "Le danger d'une glissade près du sol ?",
        r: "La vitesse trop faible. L'indication peut aussi être fausse, à cause de la prise de pression.",
      },
      {
        t: 'Près du mur du son',
        x: [
          "Même sous la vitesse du son, l'air accélère au-dessus de l'aile. La vitesse où il atteint le son quelque part s'appelle le Mach critique, ou Mcrit. Au-delà naît une onde de choc : la traînée monte, l'aile vibre, le nez veut plonger. L'aile en flèche repousse ce moment.",
          "Très haut, la vitesse minimale monte et la maximale descend. Elles se rejoignent presque : les pilotes l'appellent le coin du cercueil. On garde donc une marge.",
        ],
        q: 'Pourquoi ne pas monter le plus haut possible ?',
        r: 'La marge entre trop lent et trop vite devient minuscule, surtout en virage ou en turbulence.',
      },
    ],
  },
  {
    id: 'perf',
    n: 'Performances des gros avions',
    d: 'Panne au décollage, segments, montagnes.',
    l: [
      {
        t: 'VMCG et VMCA',
        x: [
          "Un moteur s'arrête, l'autre pousse toujours : l'avion pivote. La dérive le rattrape, si l'air va assez vite. VMCG : la vitesse minimale au sol pour rester droit. VMCA : la même chose en l'air. V1 ne peut jamais être sous VMCG.",
        ],
        q: 'Moteur en panne à une vitesse sous VMCG. On continue ?',
        r: 'Non : on réduit tout et on freine.',
      },
      {
        t: 'La piste équilibrée',
        x: [
          "Panne à V1. Soit on s'arrête, soit on décolle. Si les deux demandent la même longueur, la piste est dite équilibrée : c'est le meilleur compromis. V1 plus haute : plus dur de s'arrêter. Plus basse : plus long de décoller.",
        ],
        q: 'Piste mouillée. V1 monte ou baisse ?',
        r: 'Elle baisse : on freine moins bien, il faut décider plus tôt.',
      },
      {
        t: 'Monter avec un seul moteur',
        x: [
          "On découpe la montée en segments. Le premier : le train rentre. Le deuxième, le plus exigeant, va jusqu'à 400 ft au moins : un bimoteur doit monter d'au moins 2,4 mètres pour 100 avancés. Ensuite on accélère, on rentre les volets, et on continue.",
          "Souvent, c'est ce deuxième segment, et non la piste, qui limite la masse quand il fait chaud.",
        ],
        q: 'Pourquoi rentrer le train tout de suite ?',
        r: 'Il freine énormément.',
      },
      {
        t: 'Perdre un moteur au-dessus des montagnes',
        x: [
          "L'avion ne tient plus son altitude. Il descend lentement, moteur restant à fond, jusqu'à un niveau qu'il peut garder. En anglais : « drift-down ». La route est choisie avant le départ pour que cette descente passe au-dessus du relief, avec une marge.",
        ],
        q: 'Qui vérifie cela, et quand ?',
        r: "La compagnie et l'équipage, avant de partir.",
      },
    ],
  },
  {
    id: 'masse',
    n: 'Masse et chargement',
    d: 'Indices, plancher, arrimage.',
    l: [
      {
        t: 'La méthode des indices',
        x: [
          "Masse fois distance donne des nombres énormes. On les divise par une constante, on enlève un repère, et on obtient un petit nombre : l'indice. On additionne les indices, et un graphique donne le centrage. C'est ce que fait la feuille de chargement.",
          'Pour déplacer le centre de gravité : distance déplacée = masse déplacée × trajet ÷ masse totale.',
        ],
        q: '500 kg avancés de 8 m dans un avion de 60 000 kg. Le centre bouge de combien ?',
        r: "500 × 8 ÷ 60 000 = 0,067 m, soit 7 cm vers l'avant.",
      },
      {
        t: 'Le plancher et les sangles',
        x: [
          "Un colis lourd et petit peut percer le plancher même si l'avion est loin de sa masse maximale. On vérifie la charge au mètre carré et par mètre de longueur. Une planche dessous répartit le poids.",
          "Et tout s'attache. Une palette qui glisse vers l'arrière au décollage déplace le centre de gravité : des équipages en sont morts.",
        ],
        q: '400 kg sur 0,5 m². Le plancher accepte 700 kg par m². On charge ?',
        r: 'Non : 800 kg par m². Il faut répartir sur 0,6 m² au moins.',
      },
    ],
  },
  {
    id: 'meteo',
    n: 'Météo',
    d: "Émagramme, mousson, messages d'alerte.",
    l: [
      {
        t: "L'émagramme",
        x: [
          "Un ballon mesure la température et l'humidité en montant. On trace deux courbes. Quand elles se touchent, l'air est plein d'eau : il y a un nuage. Quand la température baisse vite avec l'altitude, l'air est instable : cumulus, puis orages.",
        ],
        q: "Les deux courbes se rejoignent entre 3 000 et 6 000 ft. Tu t'attends à quoi ?",
        r: 'Une couche de nuages entre ces deux altitudes.',
      },
      {
        t: 'La mousson',
        x: [
          "L'été, la terre chauffe plus vite que la mer. L'air monte au-dessus du continent et aspire l'air humide de l'océan : des mois de pluie et d'orages, en Inde ou en Afrique de l'Ouest. L'hiver, le vent s'inverse et il fait sec.",
        ],
        q: 'Une mousson, est-ce une pluie ou un vent ?',
        r: 'Un vent qui change de sens avec la saison. La pluie est sa conséquence.',
      },
      {
        t: 'SIGMET, AIRMET, GAMET',
        x: [
          'SIGMET : danger pour tous les avions, comme un gros orage, du givrage fort ou des cendres. AIRMET : danger surtout pour ceux qui volent bas. GAMET : prévision de zone pour les basses altitudes, en clair et en abrégé.',
        ],
        q: 'Tu voles à 2 000 ft en Cessna. Lequel lis-tu en premier ?',
        r: 'Tous, en commençant par ceux qui parlent des basses couches : AIRMET et GAMET.',
      },
    ],
  },
  {
    id: 'humain',
    n: 'Facteurs humains',
    d: 'Décider, se tromper, garder de la marge.',
    l: [
      {
        t: 'Menaces et erreurs',
        x: [
          "Une menace vient de l'extérieur : orage, retard, panne, terrain inconnu. Une erreur vient de nous. Les deux sont normales. Le pilote les cherche avant qu'elles ne le trouvent : « qu'est-ce qui pourrait nous surprendre aujourd'hui ? » En anglais, cette méthode s'appelle TEM.",
        ],
        q: "Donne une menace pour un vol d'été en montagne.",
        r: "Orages l'après-midi, air chaud donc moins porteur, vent dans les vallées.",
      },
      {
        t: 'Décider à plusieurs',
        x: [
          "FORDEC, une aide en six pas : les faits, les options, les risques et les avantages, la décision, l'exécution, le contrôle. On n'oublie pas le dernier : la décision est-elle toujours bonne dix minutes après ?",
          "Si l'avion brûle, on ne fait pas de liste. On fait ce qu'on a répété.",
        ],
        q: 'Le passager malade va mieux, vous aviez choisi de vous dérouter. On fait quoi ?',
        r: 'On contrôle : on reprend les faits et on redécide, ensemble.',
      },
      {
        t: 'Ni trop, ni trop peu',
        x: [
          "Sans stress, on s'endort. Avec trop, on ne voit plus qu'une seule chose. Entre les deux, on est au meilleur. C'est la courbe de Yerkes et Dodson. En croisière de nuit, le danger est l'ennui ; en approche par mauvais temps, c'est la surcharge.",
        ],
        q: 'Tu sens que tout va trop vite en approche. Que fais-tu ?',
        r: 'Tu gagnes du temps : remise de gaz, attente, partage des tâches.',
      },
    ],
  },
  {
    id: 'terrain',
    n: 'Aérodrome et procédures',
    d: 'Aire à signaux, bruit, dégivrage, essence.',
    l: [
      {
        t: "L'aire à signaux",
        x: [
          "Un carré au sol, près de la manche à air, à lire d'en haut avant de te poser sans radio. Un T blanc : pose-toi le long du T, vers sa barre. Un carré rouge avec une croix jaune : atterrissage interdit. Une seule diagonale jaune : prudence, terrain en mauvais état. Une haltère blanche : roule et pose-toi seulement sur les pistes.",
        ],
        q: 'Carré rouge, croix jaune.',
        r: 'Interdit de se poser.',
      },
      {
        t: 'Le PAPI',
        x: ['Quatre lampes à côté de la piste. Deux blanches, deux rouges : tu es sur le bon plan. Quatre blanches : trop haut. Quatre rouges : trop bas, remonte tout de suite.'],
        q: 'Trois rouges, une blanche.',
        r: 'Un peu trop bas.',
      },
      {
        t: 'Faire moins de bruit',
        x: [
          'Après le décollage, deux procédures de moindre bruit. NADP 1 protège les maisons toutes proches : on monte vite, on accélère plus tard. NADP 2 protège celles qui sont plus loin : on accélère plus tôt. En club, on évite les villages dessinés sur la carte du terrain.',
        ],
        q: 'Des maisons en bout de piste. NADP 1 ou 2 ?',
        r: 'NADP 1.',
      },
      {
        t: 'Dégivrer, et combien de temps ça tient',
        x: [
          "Même une couche de givre fine comme du papier de verre enlève beaucoup de portance. L'aile doit être propre. On enlève avec un fluide chaud, puis on protège avec un fluide épais.",
          "Il protège un certain temps : la « durée d'efficacité », ou holdover. Elle dépend du fluide, du froid et de la neige. Passé ce temps, on recommence.",
        ],
        q: "Durée dépassée de cinq minutes, l'aile semble propre. Tu pars ?",
        r: 'Non, pas sans contrôle prévu par la compagnie, ou un nouveau dégivrage.',
      },
      {
        t: 'La bonne essence',
        x: [
          "100LL, bleue : l'essence classique, avec un peu de plomb. UL91, sans plomb : seulement si le moteur l'accepte. Le kérosène, clair, est pour les réacteurs : dans un moteur à essence, il l'arrête, souvent juste après le décollage. Purge, regarde la couleur, sens.",
        ],
        q: 'Le camion livre du Jet A-1. Ton Cessna a un moteur à essence.',
        r: 'Stop : mauvais carburant.',
      },
    ],
  },
];
const AVIONS_DE: Record<string, string> = { A: "avion de ligne ou d'affaires", C: 'Cessna', H: 'hélicoptère' };
export const avionsDe = (t: string) => [...t].map((e) => AVIONS_DE[e]).join(', ');
export const DANS_INCIDENT = new Set(INCIDENTS_PARAM.flatMap((t) => t.p));
export const PARAM_INCIDENT = PARAMETRES.filter((t) => DANS_INCIDENT.has(t.k));
export const PARAM_AUTRES = PARAMETRES.filter((t) => !DANS_INCIDENT.has(t.k));
export const tableau = (t: typeof PARAMETRES): [string[], string[][]] => [["Sur l'écran", "Ce que c'est", 'Valeur habituelle'], t.map((e) => [e.t, e.d, e.n || '—'])];
export const notions = (t: typeof INCIDENTS_PARAM): Notion[] =>
  t.map((e) => ({
    t: `${e.t} (${avionsDe(e.av)})`,
    x: [`Pourquoi : ${e.c}`, `Ce que tu vois : ${e.s}`, `Ce que tu fais : ${e.a.map((a, r) => `${r + 1}. ${a}`).join(' ; ')}.`],
    q: 'Quelle est la première action ?',
    r: e.a[0] + '.',
    src: SRC[e.src]?.[1] ? [SRC[e.src]] : undefined,
  }));
export const sensDe = (t: { sens: string }) => (/baisse/.test(t.sens) ? 'baisse' : /hausse/.test(t.sens) ? 'hausse' : 'autre');
export function serviceMax(t: string, e: number) {
  let a = SERVICE.find(([r, n]) => (r <= n ? t >= r && t <= n : t >= r || t <= n)) ?? SERVICE[8];
  return Math.max(540, a[2] - Math.max(0, e - 2) * 30);
}
