// Cours « Mathématiques du pilote » (16/12/2026). Exemples et corrigés vérifiés par calcul.
import type { Course } from '../pages/WPCourse';

export const MATHS: Course = {
  id: 'maths', kicker: 'Cockpit School · Cours de mathématiques', title: 'Mathématiques du pilote',
  sub: 'Calcul mental, proportionnalité, pourcentages, puissances de dix, équations, fonctions, géométrie, trigonométrie, vecteurs et lecture de graphiques : chaque notion avec son application au vol.',
  small: 'Niveau collège-lycée. Chaque chapitre : cours, exemples résolus, exercices, corrigés en fin de chapitre.',
  parts: [
    { title: 'Partie I — Calcul', chapters: [
      { id: 'mental', title: 'Calcul mental et ordres de grandeur', intro: 'En vol, on vérifie toujours un résultat d\'ordinateur par un calcul de tête approché.',
        blocks: [
          { ul: ['Multiplier par 5 : multiplier par 10 puis diviser par 2 (140 × 5 = 1 400 / 2 = 700).', 'Diviser par 60 (minutes → heures) : 90 min = 1,5 h.', 'Arrondir avant de calculer : 4 870 kg/h × 2,1 h ≈ 5 000 × 2 = 10 000 kg.'] },
          { ex: 'Taux de descente pour une pente de 3° à 140 kt de vitesse sol.', steps: ['Règle pratique : taux ≈ vitesse sol × 5 = 140 × 5 = **700 ft/min**.', 'Calcul exact (chapitre Trigonométrie) : ≈ **743 ft/min** : la règle est une bonne approximation.'] },
        ],
        exercises: [{ q: 'Calculez de tête : 120 × 5 ; 45 min en heures ; 2 990 × 3 (ordre de grandeur).', a: ['600.', '0,75 h.', '≈ 3 000 × 3 = 9 000 (exact : 8 970).'] }] },
      { id: 'prop', title: 'Proportionnalité et règle de trois', blocks: [
          { f: 'a / b = c / x   ⇒   x = b × c / a' },
          { ex: 'Un avion consomme 2 400 kg/h. Combien pour 2 h 15 ?', steps: ['2 h 15 = 2,25 h.', '2 400 × 2,25 = **5 400 kg**.'] },
          { ex: 'À 450 kt de vitesse sol, temps pour 360 NM ?', steps: ['t = 360 / 450 = 0,8 h = **48 min**.'] },
        ],
        exercises: [{ q: 'Un C172 consomme 30 L/h. Combien pour 1 h 40 ? Distance parcourue à 105 kt pendant 1 h 40 ?', a: ['1 h 40 = 1,667 h ; 30 × 1,667 = **50 L**.', '105 × 1,667 = **175 NM**.'] }] },
      { id: 'pct', title: 'Pourcentages', blocks: [
          { f: 'p % de X = X × p / 100      augmentation de p % : X × (1 + p/100)' },
          { ex: 'Réserve de route de 5 % sur un délestage de 4 200 kg ; puis +15 % de marge.', steps: ['5 % de 4 200 = **210 kg**.', '4 200 × 1,15 = **4 830 kg**.'] },
          { ex: 'Pente de montée : 1 000 ft gagnés sur 5 NM. Pente en % ?', steps: ['5 NM = 5 × 6 076 ft = 30 380 ft.', 'Pente = 1 000 / 30 380 ≈ **3,3 %**.'] },
        ],
        exercises: [{ q: 'Le carburant passe de 8 000 kg à 6 800 kg. Diminution en % ?', a: ['(8 000 − 6 800) / 8 000 = 1 200 / 8 000 = **15 %**.'] }] },
      { id: 'puiss', title: 'Puissances de dix, notation scientifique, unités', blocks: [
          { tb: [['Préfixe', 'Facteur', 'Exemple'], ['kilo (k)', '10³', '1 kN = 1 000 N'], ['méga (M)', '10⁶', '121,5 MHz'], ['hecto (h)', '10²', '1 hPa = 100 Pa'], ['milli (m)', '10⁻³', '1 mm']], head: true },
          { ex: 'Écrire 101 325 Pa en notation scientifique et en hPa.', steps: ['101 325 = **1,01325 × 10⁵ Pa**.', '= **1 013,25 hPa**.'] },
          { ex: 'Masse de 10 000 L de kérosène (Jet A-1, ≈ 0,8 kg/L) ; masse de 40 gallons US d\'AVGAS (0,72 kg/L, 1 gal = 3,785 L).', steps: ['10 000 × 0,8 = **8 000 kg**.', '40 × 3,785 = 151,4 L ; × 0,72 ≈ **109 kg**.'] },
        ],
        exercises: [{ q: 'Convertir 35 000 ft en mètres et 463 km/h en nœuds.', a: ['35 000 × 0,3048 = **10 668 m**.', '463 / 1,852 = **250 kt**.'] }] },
    ] },
    { title: 'Partie II — Algèbre et fonctions', chapters: [
      { id: 'equ', title: 'Équations du premier degré', blocks: [
          { p: 'Résoudre une équation, c\'est trouver la valeur inconnue en faisant **la même opération des deux côtés**.' },
          { ex: '3x + 120 = 450', steps: ['3x = 450 − 120 = 330.', 'x = 330 / 3 = **110**.'] },
          { ex: 'Masse au décollage maximale 73 500 kg, ZFW 57 200 kg. Carburant maximal au décollage ?', steps: ['ZFW + carburant ≤ 73 500.', 'Carburant ≤ 73 500 − 57 200 = **16 300 kg**.'] },
        ],
        exercises: [{ q: 'Résoudre 5x − 40 = 210. Puis : GS = 480 kt, distance restante d ; on arrive dans 25 min. Que vaut d ?', a: ['5x = 250 ; x = **50**.', 'd = 480 × 25/60 = **200 NM**.'] }] },
      { id: 'fct', title: 'Fonctions affines et graphiques', blocks: [
          { f: 'f(x) = a × x + b      (a : pente ; b : valeur au départ)' },
          { ex: 'La masse diminue avec le temps : m(t) = 70 000 − 2 400 t (kg, t en heures). Masse après 3 h ? Quand atteint-on 61 600 kg ?', steps: ['m(3) = 70 000 − 7 200 = **62 800 kg**.', '70 000 − 2 400 t = 61 600 ⇒ t = 8 400 / 2 400 = **3,5 h**.'] },
          { p: 'Les **abaques** des manuels de vol (distance de décollage, performances) sont des graphiques à lire : on entre par une valeur, on suit les courbes, on lit le résultat sur l\'autre axe. Toujours vérifier les **unités** des axes.' },
        ],
        exercises: [{ q: 'Altitude en montée : h(t) = 2 000 + 1 500 t (ft, t en minutes). Altitude à 6 min ? Temps pour 20 000 ft ?', a: ['h(6) = 2 000 + 9 000 = **11 000 ft**.', '1 500 t = 18 000 ⇒ t = **12 min**.'] }] },
      { id: 'moy', title: 'Moyennes', blocks: [
          { p: 'Attention : la vitesse moyenne d\'un aller-retour n\'est **pas** la moyenne des deux vitesses. Elle se calcule avec la distance totale et le temps total (moyenne harmonique).' },
          { ex: 'Aller à 200 kt, retour à 150 kt (même distance). Vitesse moyenne ?', steps: ['Prenons 600 NM : aller 3 h, retour 4 h.', 'Moyenne = 1 200 / 7 ≈ **171,4 kt** (et non 175 kt).'] },
        ],
        exercises: [{ q: 'Vent : aller à 180 kt de vitesse sol, retour à 120 kt, sur 360 NM chaque sens. Temps total et vitesse moyenne ?', a: ['Aller 2 h, retour 3 h : total **5 h**.', 'Moyenne = 720 / 5 = **144 kt**.'] }] },
    ] },
    { title: 'Partie III — Géométrie et trigonométrie', chapters: [
      { id: 'angles', title: 'Angles, caps et routes', blocks: [
          { p: 'Les caps se comptent de 000° à 360° dans le sens des aiguilles d\'une montre depuis le nord. **Réciproque** d\'un cap : ± 180°. Les pistes portent leur orientation magnétique divisée par 10 (piste 27 ≈ 270°).' },
          { ex: 'Cap 350°, virage à droite de 20° ; réciproque de 075°.', steps: ['350 + 20 = 370 − 360 = **010°**.', '075 + 180 = **255°**.'] },
        ],
        exercises: [{ q: 'Piste 09 : orientation ? Réciproque de 310° ?', a: ['≈ **090°** ; l\'autre extrémité s\'appelle 27.', '310 − 180 = **130°**.'] }] },
      { id: 'pyth', title: 'Théorème de Pythagore et distances', blocks: [
          { f: 'c² = a² + b²' },
          { ex: 'Un point est à 30 NM à l\'est et 40 NM au nord. Distance directe ?', steps: ['c = √(30² + 40²) = √2 500 = **50 NM**.'] },
          { p: 'Sur la Terre, **1 minute d\'arc de latitude = 1 NM** ; 1° = 60 NM ; la circonférence fait 360 × 60 = **21 600 NM**.' },
        ],
        exercises: [{ q: 'Écart de latitude de 2° 30\' sur un même méridien. Distance ?', a: ['2,5° × 60 = **150 NM**.'] }] },
      { id: 'trigo', title: 'Trigonométrie : pente, vent traversier, dérive', blocks: [
          { f: 'sin = opposé / hypoténuse      cos = adjacent / hypoténuse      tan = opposé / adjacent' },
          { ex: 'Hauteur sur une pente de 3° à 5 NM du seuil.', steps: ['h = 5 × 1 852 × tan 3° = 9 260 × 0,0524 ≈ 485 m ≈ **1 590 ft**.', 'Règle pratique : 300 ft par NM ⇒ 1 500 ft.'] },
          { ex: 'Vent de 30 kt faisant 40° avec l\'axe de piste. Composantes ?', steps: ['Traversière = 30 × sin 40° ≈ **19,3 kt**.', 'De face = 30 × cos 40° ≈ **23,0 kt**.'] },
          { ex: 'Vent traversier de 50 kt, vitesse vraie 450 kt. Angle de dérive ?', steps: ['sin(dérive) = 50 / 450 ⇒ dérive ≈ **6,4°**.'] },
          { tb: [['Angle', 'sin', 'cos', 'tan'], ['3°', '0,052', '0,999', '0,052'], ['30°', '0,5', '0,866', '0,577'], ['45°', '0,707', '0,707', '1'], ['60°', '0,866', '0,5', '1,732']], head: true },
        ],
        exercises: [{ q: 'Vent 20 kt à 60° de l\'axe. Composantes traversière et de face ?', a: ['Traversière = 20 × sin 60° ≈ **17,3 kt**.', 'De face = 20 × cos 60° = **10 kt**.'] }] },
      { id: 'vect', title: 'Vecteurs : le triangle des vitesses', blocks: [
          { p: 'La vitesse sol est la **somme vectorielle** de la vitesse air (cap, TAS) et du vent (direction, force). On la construit graphiquement (triangle des vitesses) ou avec la trigonométrie.' },
          { ex: 'TAS 450 kt, vent de face 50 kt.', steps: ['Vecteurs alignés et opposés : GS = 450 − 50 = **400 kt**.'] },
          { ex: 'TAS 120 kt, vent traversier pur de 20 kt. Vitesse sol et dérive ?', steps: ['GS ≈ √(120² − 20²) ≈ **118 kt** (en corrigeant la dérive pour garder la route).', 'Dérive = arcsin(20/120) ≈ **9,6°**.'] },
        ],
        exercises: [{ q: 'TAS 200 kt, vent arrière 30 kt. GS ? Temps pour 115 NM ?', a: ['GS = 230 kt.', 't = 115 / 230 = 0,5 h = **30 min**.'] }] },
    ] },
  ],
};
