// Chapitre pilote « Le wronskien » (consigne du 31/12/2026, directive du 01/01/2027). Textes et énoncés seulement : les corrections des exercices sont sur le serveur.
// Écriture : ^(…) exposant, y1 et ωn en indice. Faits historiques vérifiés en ligne le 01/01/2027 (SOURCES).
export interface Exo { id: string; niv: 1 | 2 | 3 | 4; t: string; q: string[]; type: 'nombre' | 'choix' | 'texte'; u?: string; choix?: string[] }
export interface Exemple { niv: 1 | 2 | 3 | 4; t: string; q: string; s: string[]; r: string }

export const SOURCES: { n: string; h: string; d: string }[] = [
  { n: 'MacTutor, université de St Andrews : Hoëné de Wronski', h: 'https://mathshistory.st-andrews.ac.uk/Biographies/Wronski/', d: 'Vie de Wroński, loi suprême, nom donné par Muir en 1882.' },
  { n: 'Dictionary of Scientific Biography : Hoëné-Wroński (PDF)', h: 'https://mathshistory.st-andrews.ac.uk/DSB/Wronski.pdf', d: 'Travaux de 1812, critique de Lagrange, coefficients sous forme de déterminants.' },
  { n: 'Engdahl et Parker, MAA Convergence : Peano on Wronskians', h: 'https://old.maa.org/press/periodicals/convergence/peano-on-wronskians-a-translation-introduction', d: 'Les notes de Peano de 1889, traduites et expliquées.' },
  { n: 'MIT OpenCourseWare 18.034, leçon 8', h: 'https://www.ocw.mit.edu/courses/18-034-honors-differential-equations-spring-2009/861e84c2e76ea482bab14421e148b15d_MIT18_034s09_lec08.pdf', d: "Identité d'Abel, dépendance linéaire, exemple de t³ et |t|³." },
  { n: 'École des pilotes d\'essai de l\'US Air Force : Dynamics, chapitre 8 (1988)', h: 'https://apps.dtic.mil/sti/tr/pdf/ADA319979.pdf', d: "Les cinq mouvements propres d'un avion et leur mesure en vol." },
  { n: 'FLYING : Dynamic Stability', h: 'https://www.flyingmag.com/features/dynamic-stability/', d: 'Oscillation courte, phugoïde et roulis hollandais, expliqués aux pilotes.' },
];

export const NOTIONS: Record<string, [string, string]> = {
  histoire: ['Origine du nom', 'w-histoire'], derivee: ['Dérivée', 'w-prerequis'], definition: ['Définition du wronskien', 'w-definition'], independance: ['Fonctions indépendantes', 'w-prerequis'], nul: ['Wronskien nul : que conclure ?', 'w-nul'],
  abel: ["Identité d'Abel", 'w-abel'], modele: ["Modèle de l'oscillation amortie", 'w-modele'], pulsation: ['Pulsation propre', 'w-modele'], amortissement: ['Amortissement', 'w-modele'], limites: ['Limites du modèle', 'w-limites'],
};

export const EXEMPLES: Exemple[] = [
  { niv: 1, t: 'Cosinus et sinus', q: 'Calculez le wronskien de y1 = cos(x) et y2 = sin(x).', s: ["Les dérivées : y1' = −sin(x) et y2' = cos(x).", "W = y1·y2' − y2·y1' = cos(x) × cos(x) − sin(x) × (−sin(x)).", 'W = cos²(x) + sin²(x) = 1.'], r: "W vaut 1 partout, donc il n'est jamais nul. Aucun nombre c ne donne sin(x) = c × cos(x) pour tout x : les deux fonctions sont indépendantes." },
  { niv: 2, t: 'Deux fonctions liées', q: 'Même question avec y1 = e^(3x) et y2 = 5·e^(3x).', s: ["y1' = 3·e^(3x) et y2' = 15·e^(3x).", 'W = e^(3x) × 15·e^(3x) − 5·e^(3x) × 3·e^(3x).', 'W = 15·e^(6x) − 15·e^(6x) = 0.'], r: 'y2 est cinq fois y1. La seconde fonction n\'apporte rien de nouveau, et le wronskien nul le reflète.' },
  { niv: 3, t: 'Trouver W sans connaître les solutions', q: "Sur x > 0, y1 et y2 sont deux solutions de y'' + (1/x)·y' + y = 0. On sait que W(1) = 2. Que vaut W(4) ?", s: ['Ici p(x) = 1/x. Cette fonction est continue pour x > 0.', "Identité d'Abel : W' = −W/x.", 'Une primitive de 1/x est ln(x). Donc W(x) = W(1) × e^(−ln(x)) = 2/x.', 'W(4) = 2/4 = 0,5.'], r: "Les solutions de cette équation, dite de Bessel, ne s'écrivent pas avec les fonctions habituelles. Leur wronskien, si." },
  { niv: 4, t: 'De deux mesures à l\'amortissement', q: "Après une rafale, l'écart d'assiette d'un avion simulé suit y'' + 2ζωn·y' + ωn²·y = 0. Deux sommets successifs du même côté valent 4,0° et 1,0°, à 2,5 s d'intervalle. Trouvez ζ, ωn, puis le facteur par lequel W est multiplié pendant ces 2,5 s.", s: ['Entre deux sommets, l\'amplitude est multipliée par e^(−ζωn·T) = 1/4, donc ζωn = ln(4) ÷ 2,5 = 0,555 par seconde.', 'La pulsation observée est ωd = 2π ÷ 2,5 = 2,513 rad/s.', 'ωn = √(ωd² + (ζωn)²) = √(6,317 + 0,308) = 2,574 rad/s.', 'ζ = 0,555 ÷ 2,574 = 0,215.', "W' = −2ζωn·W, donc W est multiplié par e^(−2 × 0,555 × 2,5) = e^(−2,773) = 1/16."], r: "W diminue comme le carré de l'amplitude : (1/4)² = 1/16. C'est logique, puisque W multiplie deux solutions entre elles." },
];

export const EXOS: Exo[] = [
  { id: 'wr-1', niv: 1, t: 'Un premier calcul', type: 'nombre', q: ['y1 = e^x et y2 = e^(2x).', 'Calculez leur wronskien, puis donnez sa valeur pour x = 1, à deux décimales.'] },
  { id: 'wr-2', niv: 1, t: 'De qui et de quoi parle-t-on ?', type: 'choix', q: ['Cochez toutes les affirmations vraies.'], choix: ['Le wronskien est un déterminant.', 'Wroński a lui-même donné son nom à cet outil.', 'Il apparaît dans ses travaux sur le développement des fonctions en séries.', 'S\'il est non nul en un point, les fonctions sont indépendantes.', 'Le wronskien est une équation dont y1 et y2 sont les solutions.'] },
  { id: 'wr-3', niv: 2, t: 'Sans chercher les solutions', type: 'nombre', q: ["y1 et y2 sont deux solutions de y'' + 4y' + 13y = 0, et W(0) = 3.", 'Que vaut W(0,5) ? Donnez trois décimales.'] },
  { id: 'wr-4', niv: 2, t: 'Le rythme après la rafale', type: 'nombre', u: 's', q: ['Un avion simulé répond à une rafale avec ζ = 0,35 et ωn = 2,0 rad/s.', 'Combien de temps sépare deux sommets du même côté ?'] },
  { id: 'wr-5', niv: 3, t: "Lire l'amortissement sur un enregistrement", type: 'nombre', q: ["L'écart d'assiette passe par deux sommets successifs du même côté : 6,0°, puis 1,5°. Ils sont séparés de 3,0 s.", "Trouvez le coefficient d'amortissement ζ, à trois décimales."] },
  { id: 'wr-6', niv: 3, t: "L'exemple qui piège", type: 'choix', q: ['On étudie t³ et |t|³ pour t entre −1 et 1. Cochez toutes les affirmations vraies.'], choix: ['Leur wronskien est nul pour t ≥ 0 seulement.', 'Leur wronskien est nul partout.', 'Leur wronskien est nul, donc les deux fonctions sont liées.', 'Les deux fonctions sont indépendantes malgré un wronskien nul.'] },
  { id: 'wr-7', niv: 4, t: 'La démonstration', type: 'texte', q: ["y1 et y2 sont deux solutions de y'' + p(x)·y' + q(x)·y = 0 sur un intervalle où p et q sont continues.", 'Démontrez que leur wronskien est soit nul partout, soit nul nulle part. Citez chaque hypothèse au moment où elle sert.'] },
  { id: 'wr-8', niv: 4, t: 'Remonter du wronskien à l\'avion', type: 'nombre', q: ["Pour y'' + 2ζωn·y' + ωn²·y = 0, on a calculé W(0) = 2,0 et W(4 s) = 0,6. On sait aussi que ωn = 1,2 rad/s.", 'Trouvez ζ, à trois décimales. Demandez-vous ensuite ce que W ne permet pas de savoir.'] },
];

/** Éclaircissements rédigés pour ce chapitre. Ils ne reprennent aucun texte d'élève. */
export const ECLAIRCISSEMENTS: [string, string][] = [
  ['« Le wronskien est une équation, non ? »', "Non. L'équation est celle que y1 et y2 vérifient. Le wronskien se calcule à partir d'elles, comme une aire se calcule à partir de deux côtés."],
  ['« W = 0, donc les fonctions sont liées. »', "Seulement si ce sont deux solutions de la même équation linéaire homogène, avec des coefficients continus sur l'intervalle. Pour deux fonctions quelconques, la règle est fausse : t³ et |t|³ le montrent."],
  ['« W diminue, donc l\'avion est stable. »', "W ne connaît que la somme des amortissements. Deux solutions peuvent avoir un wronskien qui diminue alors que l'une grandit : avec y1 = e^t et y2 = e^(−3t), W = −4·e^(−2t) tend vers zéro, et pourtant y1 s'envole."],
  ['« Je me trompe de signe. »', "Gardez toujours le même ordre : première fonction × dérivée de la seconde, moins seconde × dérivée de la première. Échanger y1 et y2 change le signe de W, jamais le fait qu'il soit nul ou non."],
  ['« Pourquoi 2ζωn et pas ζωn ? »', "L'amplitude diminue comme e^(−ζωn·t). W multiplie deux solutions entre elles : les exposants s'ajoutent, d'où le 2."],
];
