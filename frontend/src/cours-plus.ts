/**
 * COURS-PLUS (03/12/2026, consigne de l'auteur pour tous les paragraphes des cours) :
 *  1. « On veut que tous les termes soient définis (expliqués) » : chaque terme, unité ou sigle connu est souligné ;
 *     un toucher ouvre une petite boîte (déplaçable) avec sa définition. Les nombres « magiques » des calculs
 *     (6 076, 318, 0,052, × 28…) ouvrent « D'où vient ce nombre ? » avec le calcul pas à pas.
 *  2. « Le calcul doit être détaillé. On ne saisit pas les étapes » : chaque exemple chiffré des cours reçoit un encadré
 *     « Détail du calcul » numéroté (données, formule, conversion, opération, résultat, vérification).
 * Rien n'est retiré des cours : les encadrés s'ajoutent après la phrase concernée. Appliqué sur le site (Cours, impression)
 * et dans l'Académie du simulateur (même code, injecté).
 */

/** Terme → [titre, définition, étapes « d'où vient ce nombre » (facultatif)]. Clés : texte exact cherché dans les cours. */
export type Gloss = Record<string, [string, string, string[]?]>;

export const GLOSS_PLUS: Gloss = {
  // ---- unités ----
  'NM': ['NM — mille nautique', 'Unité de distance de l\'aviation et de la marine : 1 NM = 1 852 m. C\'est la longueur d\'une minute d\'arc (1/60 de degré) mesurée le long d\'un méridien, ce qui relie directement les distances aux latitudes : 1° de latitude = 60 NM.'],
  'ft': ['ft — pied (foot)', 'Unité de hauteur et d\'altitude en aviation : 1 ft = 0,3048 m exactement (donc 1 m ≈ 3,28 ft). Exemple : 10 000 ft ≈ 3 048 m.'],
  'kt': ['kt — nœud (knot)', 'Unité de vitesse : 1 kt = 1 NM par heure = 1,852 km/h ≈ 0,514 m/s. Exemple : 140 kt = 140 NM parcourus en une heure ≈ 259 km/h.'],
  'ft/min': ['ft/min — pied par minute', 'Unité de vitesse verticale (variomètre) : nombre de pieds gagnés ou perdus en une minute. 1 000 ft/min ≈ 5,08 m/s.'],
  'km/h': ['km/h — kilomètre par heure', '1 km/h = 1 000 m en 3 600 s ≈ 0,278 m/s ; 1 kt = 1,852 km/h.'],
  'm/s': ['m/s — mètre par seconde', 'Unité de vitesse du Système international : 1 m/s = 3,6 km/h ≈ 1,94 kt. Les formules de physique (portance, rayon de virage) demandent les vitesses en m/s.'],
  'hPa': ['hPa — hectopascal', 'Unité de pression : 1 hPa = 100 Pa. Pression standard au niveau de la mer : 1 013,25 hPa. Près du sol, la pression baisse d\'environ 1 hPa tous les 27 à 28 ft.'],
  'inHg': ['inHg — pouce de mercure', 'Unité de pression utilisée en Amérique du Nord : 29,92 inHg = 1 013,25 hPa ; 1 inHg ≈ 33,86 hPa.'],
  'kg/h': ['kg/h — kilogramme par heure', 'Débit (consommation horaire) de carburant : masse brûlée en une heure.'],
  'kg/l': ['kg/l — kilogramme par litre', 'Masse volumique d\'un liquide : masse d\'un litre. JET A-1 ≈ 0,80 kg/l, AVGAS ≈ 0,72 kg/l, eau = 1 kg/l.'],
  'kN': ['kN — kilonewton', 'Unité de force : 1 kN = 1 000 N. Le poids d\'une masse de 1 kg vaut 9,81 N.'],
  'Wh': ['Wh — wattheure', 'Énergie : une puissance de 1 W pendant 1 heure (3 600 J).'],
  'Ah': ['Ah — ampère-heure', 'Capacité d\'une batterie : courant de 1 A fourni pendant 1 heure.'],
  'MHz': ['MHz — mégahertz', '1 MHz = 1 000 000 Hz (oscillations par seconde). Les fréquences radio VHF de l\'aviation vont de 118 à 137 MHz.'],
  'psi': ['psi — livre par pouce carré', 'Unité de pression anglo-saxonne : 1 psi ≈ 68,95 hPa.'],
  'kg·m': ['kg·m — kilogramme-mètre', 'Unité du moment d\'une masse en centrage : masse (kg) × bras de levier (m).'],
  '°C': ['°C — degré Celsius', '0 °C : l\'eau gèle ; 100 °C : elle bout (au niveau de la mer). Température en kelvins : T (K) = T (°C) + 273,15.'],
  // ---- vitesses et grandeurs de vol ----
  'TAS': ['TAS — vitesse vraie (True Air Speed)', 'Vitesse de l\'avion par rapport à la masse d\'air. Elle est plus grande que la vitesse indiquée en altitude, car l\'air y est moins dense : environ +2 % par tranche de 1 000 ft.'],
  'CAS': ['CAS — vitesse conventionnelle (Calibrated Air Speed)', 'Vitesse indiquée par l\'anémomètre, corrigée des erreurs de l\'instrument et de la prise de pression. C\'est elle qui compte pour le décrochage et les limitations.'],
  'IAS': ['IAS — vitesse indiquée', 'Ce que lit l\'anémomètre (avant correction des erreurs d\'instrument).'],
  'KIAS': ['KIAS — vitesse indiquée en nœuds', 'Knots Indicated Air Speed : vitesse lue sur l\'anémomètre, exprimée en kt.'],
  'GS': ['GS — vitesse sol (Ground Speed)', 'Vitesse par rapport au sol : vitesse vraie corrigée du vent (vent de face : GS plus petite ; vent arrière : plus grande). C\'est elle qui donne le temps de vol.'],
  'Vp': ['Vp — vitesse propre', 'Vitesse de l\'avion par rapport à l\'air (vitesse vraie), dans les calculs de navigation.'],
  'Vs': ['Vs — vitesse sol (navigation) ou vitesse de décrochage (mécanique du vol)', 'En navigation : vitesse par rapport au sol. En mécanique du vol : vitesse de décrochage (stall). Le contexte du calcul indique laquelle.'],
  'Vw': ['Vw — vitesse du vent', 'Force du vent (en kt) dans les calculs de dérive.'],
  'Fb': ['Fb — facteur de base', 'Fb = 60 / Vp : nombre de minutes pour parcourir 1 NM. Exemple : à 100 kt, Fb = 0,6 min par NM.', ['Vp en kt = NM parcourus en 60 minutes.', 'Temps pour 1 NM = 60 minutes ÷ Vp.', 'À 100 kt : 60 ÷ 100 = 0,6 minute par NM.']],
  'Xmax': ['Xmax — dérive maximale', 'Dérive obtenue quand le vent souffle exactement par le travers (90°) : Xmax (°) ≈ Vw × Fb.'],
  'Mach': ['Mach — nombre de Mach', 'Rapport entre la vitesse vraie et la vitesse du son : M = TAS / a. Mach 0,78 = 78 % de la vitesse du son à l\'altitude de vol.'],
  'QNH': ['QNH', 'Calage altimétrique qui fait lire à l\'altimètre l\'altitude au-dessus du niveau de la mer. Donné par la tour, l\'ATIS ou le METAR.'],
  'ISA': ['ISA — atmosphère type internationale', 'Atmosphère de référence : 15 °C et 1 013,25 hPa au niveau de la mer, température qui baisse de 2 °C par 1 000 ft (1,98 exactement) jusqu\'à 36 089 ft, puis −56,5 °C.'],
  'Zp': ['Zp — altitude-pression', 'Altitude lue avec le calage standard 1 013 hPa. Elle sert aux performances et aux niveaux de vol.'],
  'Zd': ['Zd — altitude-densité', 'Altitude « ressentie » par l\'avion et le moteur, compte tenu de la température : par temps chaud, l\'avion se comporte comme s\'il était plus haut.'],
  'FL': ['FL — niveau de vol', 'Altitude-pression en centaines de pieds : FL 350 = 35 000 ft lus avec le calage 1 013 hPa.'],
  'VR': ['VR — vitesse de rotation', 'Vitesse à laquelle le pilote tire sur le manche pour lever le nez au décollage.'],
  'V1': ['V1 — vitesse de décision', 'Au-delà de V1, on poursuit le décollage même en cas de panne moteur ; avant, on peut s\'arrêter sur la piste restante.'],
  'V2': ['V2 — vitesse de sécurité au décollage', 'Vitesse de montée garantie avec un moteur en panne, à atteindre à 35 ft.'],
  'VLS': ['VLS — vitesse minimale sélectable', 'Vitesse la plus basse que l\'équipage peut afficher (Airbus), avec une marge au-dessus du décrochage.'],
  'VAPP': ['VAPP — vitesse d\'approche finale', 'Vitesse tenue en finale : VLS + 5 kt environ, plus une correction de vent.'],
  'CG': ['CG — centre de gravité', 'Point où s\'applique le poids de l\'avion. Sa position (centrage) doit rester entre deux limites pour que l\'avion soit stable et pilotable.'],
  'MAC': ['MAC — corde aérodynamique moyenne', 'Corde de référence de l\'aile ; le centrage s\'exprime en % de MAC à partir de son bord d\'attaque (LEMAC).'],
  'LEMAC': ['LEMAC — bord d\'attaque de la corde moyenne', 'Position (en m depuis le repère) du début de la corde aérodynamique moyenne : 0 % de MAC.'],
  'TOW': ['TOW — masse au décollage', 'Take-Off Weight = ZFW + carburant au décollage.'],
  'ZFW': ['ZFW — masse sans carburant', 'Zero Fuel Weight = masse de base + charge marchande (passagers, bagages, fret), sans carburant.'],
  'LW': ['LW — masse à l\'atterrissage', 'Landing Weight = TOW − carburant d\'étape.'],
  'DOW': ['DOW — masse de base en exploitation', 'Avion vide équipé + équipage + armement commercial, sans charge marchande ni carburant.'],
  'TOF': ['TOF — carburant au décollage', 'Take-Off Fuel = carburant bloc − carburant de roulage.'],
  'FF': ['FF — débit carburant (Fuel Flow)', 'Consommation horaire, en kg/h.'],
  'OFP': ['OFP — plan de vol exploitation', 'Operational Flight Plan : document de préparation du vol (route, temps, carburant point par point).'],
  'STAR': ['STAR — arrivée normalisée aux instruments', 'Trajectoire publiée qui relie la route à l\'approche, avec des altitudes et vitesses imposées.'],
  'AVGAS': ['AVGAS — essence aviation', 'Carburant des moteurs à pistons (masse volumique ≈ 0,72 kg/l).'],
  'JET A-1': ['JET A-1 — kérosène aviation', 'Carburant des turbines et réacteurs (masse volumique ≈ 0,78 à 0,84 kg/l selon la température ; 0,80 dans les calculs).'],
  'PET': ['PET — point équitemps', 'Point de la route où il faut le même temps pour continuer ou pour revenir.'],
  'ETP': ['ETP — point équitemps (Equal Time Point)', 'Même chose que PET : même temps pour continuer ou pour revenir.'],
  'PNR': ['PNR — point de non-retour', 'Point le plus éloigné d\'où l\'avion peut encore revenir à son départ avec le carburant disponible.'],
  'LDA': ['LDA — distance d\'atterrissage disponible', 'Longueur de piste utilisable pour l\'atterrissage, publiée pour chaque piste.'],
  // ---- nombres des calculs : « d'où vient ce nombre ? » ----
  '6 076': ['6 076 — pieds dans un mille nautique', '1 NM vaut 6 076 ft. Ce nombre sert à mettre distance et hauteur dans la même unité.', ['1 NM = 1 852 m (définition).', '1 ft = 0,3048 m (définition).', 'Nombre de pieds dans 1 NM = 1 852 ÷ 0,3048.', '1 852 ÷ 0,3048 = 6 076,1 → 1 NM ≈ 6 076 ft.']],
  '1 852': ['1 852 — mètres dans un mille nautique', '1 NM = 1 852 m, par définition internationale (1929).', ['La Terre fait environ 40 000 km de tour (méridien).', 'Un tour = 360° = 360 × 60 = 21 600 minutes d\'arc.', '40 000 000 m ÷ 21 600 ≈ 1 852 m : un mille = une minute d\'arc de latitude.']],
  '0,3048': ['0,3048 — mètres dans un pied', '1 ft = 0,3048 m exactement (définition internationale de 1959). Pour passer des pieds aux mètres : × 0,3048 ; des mètres aux pieds : ÷ 0,3048 (≈ × 3,281).'],
  '3,281': ['3,281 — pieds dans un mètre', '1 m = 1 ÷ 0,3048 = 3,281 ft.'],
  '1,852': ['1,852 — km/h dans un nœud', '1 kt = 1 NM/h = 1,852 km/h.', ['1 kt = 1 NM parcouru en 1 heure.', '1 NM = 1 852 m = 1,852 km.', 'Donc 1 kt = 1,852 km/h.']],
  '0,5144': ['0,5144 — m/s dans un nœud', '1 kt = 0,5144 m/s.', ['1 kt = 1 852 m par heure.', '1 heure = 3 600 s.', '1 852 ÷ 3 600 = 0,5144 m/s.']],
  '318': ['318 ft par NM — la descente sur un plan de 3°', 'Sur un plan de 3°, chaque NM parcouru fait descendre de 318 ft. On écrit : 1 NM → 318 ft.', ['Une pente de 3° : hauteur perdue = distance horizontale × tan 3°.', 'tan 3° = 0,0524 (calculatrice en mode degrés).', 'Distance et hauteur doivent être dans la même unité : 1 NM = 6 076 ft.', 'Hauteur perdue sur 1 NM = 6 076 ft × 0,0524 = 318 ft.', 'Arrondi pratique : 300 ft par NM (≈ 1 000 ft tous les 3 NM).']],
  '0,052': ['0,052 — tangente de 3°', 'tan 3° ≈ 0,0524 : sur un plan de 3°, on descend de 0,0524 unité de hauteur par unité de distance horizontale, soit 5,24 %.', ['Dans un triangle rectangle : tan(angle) = côté opposé (hauteur) ÷ côté adjacent (distance).', 'Calculatrice en mode degrés : tan 3 = 0,0524.', 'Pente en % = 0,0524 × 100 = 5,24 %.']],
  '0,0524': ['0,0524 — tangente de 3°', 'tan 3° = 0,0524 (soit une pente de 5,24 %).'],
  '101,3': ['101,3 — ft/min dans un nœud', 'Un avion à 1 kt parcourt 101,3 ft par minute (horizontalement). Sert à passer d\'une pente en % à une vitesse verticale.', ['1 kt = 1 NM par heure = 6 076 ft par 60 minutes.', '6 076 ÷ 60 = 101,3 ft par minute.']],
  '60,8': ['60,8 — pieds par NM pour 1 % de pente', 'Une pente de 1 % fait monter de 1 % de 6 076 ft sur chaque NM.', ['1 NM = 6 076 ft.', '1 % de 6 076 = 6 076 × 0,01 = 60,76 ≈ 60,8 ft par NM.']],
  '38,94': ['38,94 — vitesse du son en nœuds', 'a (kt) = 38,94 × √T, T en kelvins.', ['Vitesse du son a = √(γ × R × T), avec γ = 1,4 et R = 287,05 J/(kg·K).', '√(1,4 × 287,05) = √401,9 = 20,05 → a = 20,05 × √T en m/s.', 'En nœuds : 20,05 ÷ 0,5144 = 38,98 ≈ 38,94 (valeur OACI).']],
  '273,15': ['273,15 — passage des °C aux kelvins', 'T (K) = T (°C) + 273,15. Les formules de physique utilisent les kelvins (zéro absolu = 0 K = −273,15 °C).'],
  '9,81': ['9,81 — accélération de la pesanteur g', 'g ≈ 9,81 m/s² : une chute libre gagne 9,81 m/s de vitesse chaque seconde. Poids (N) = masse (kg) × 9,81.'],
  '287,05': ['287,05 — constante de l\'air sec R', 'R = 287,05 J/(kg·K), dans la loi des gaz parfaits P = ρ × R × T.'],
  '1,225': ['1,225 — masse volumique de l\'air au niveau de la mer', 'ρ₀ = 1,225 kg/m³ en atmosphère type (15 °C, 1 013,25 hPa).', ['ρ = P ÷ (R × T).', 'P = 101 325 Pa ; T = 15 + 273,15 = 288,15 K ; R = 287,05.', '287,05 × 288,15 = 82 713.', '101 325 ÷ 82 713 = 1,225 kg/m³.']],
  '3,785': ['3,785 — litres dans un gallon US', '1 gallon US = 3,785 l (le gallon impérial britannique vaut 4,546 l : ne pas confondre).'],
  '2,205': ['2,205 — livres dans un kilogramme', '1 kg = 2,205 lb ; 1 lb = 0,4536 kg.'],
  '1 013,25': ['1 013,25 hPa — pression standard', 'Pression au niveau de la mer en atmosphère type (101 325 Pa = 29,92 inHg). C\'est aussi le calage des niveaux de vol.'],
  '× 28': ['× 28 — pieds par hectopascal', 'Près du sol, la pression baisse d\'environ 1 hPa tous les 28 ft (27 à 28 selon la source).', ['Écart de pression × 28 ft = écart d\'altitude.', 'Exemple : QNH 1 003 au lieu de 1 013 → écart 10 hPa → 10 × 28 = 280 ft de plus en altitude-pression.']],
  '× 27': ['× 27 — pieds par hectopascal', 'Près du sol, 1 hPa ≈ 27 à 28 ft d\'altitude.'],
  '× 120': ['× 120 — pieds par degré d\'écart ISA', 'Chaque degré au-dessus de la température standard ajoute environ 120 ft d\'altitude-densité.'],
  '1,33': ['× 1,33 — marge au décollage', 'Distance du manuel multipliée par 1,33 (une marge de 33 %) pour l\'aviation légère, recommandation des autorités pour couvrir les écarts d\'exécution.'],
  '1,43': ['× 1,43 — marge à l\'atterrissage', 'Distance d\'atterrissage du manuel × 1,43, soit la règle « la distance démontrée ne doit pas dépasser 70 % de la piste » (1 ÷ 0,70 = 1,43).'],
  '1,23': ['1,23 — portée radio VHF', 'Portée (NM) ≈ 1,23 × (√h₁ + √h₂), hauteurs en pieds : les ondes VHF se propagent en ligne droite et la rotondité de la Terre limite la portée.'],
};

/** Encadrés « Détail du calcul » : [id du module, phrase d'ancrage (texte exact), étapes]. */
export const DETAILS: [string, string, string[]][] = [
  // ---- Cours 0 ----
  ['m0-maths', 'Calcul exact : 2,667 × 2 600 = 6 933 kg', ['Données : 2 h 40 de vol ; consommation 2 600 kg/h.', 'Convertir le temps en heures décimales : 40 min = 40 ÷ 60 = 0,667 h, donc 2 h 40 = 2,667 h.', 'Formule : carburant = débit × temps.', 'Calcul : 2 600 kg/h × 2,667 h = 6 933 kg (les « h » se simplifient, il reste des kg).', 'Vérification : 3 h donneraient 7 800 kg ; 2 h 40 est un peu moins de 3 h → un peu moins de 7 800 kg ✓.']],
  ['m0-maths', '30 × 60 / 45 = 40 L', ['Données : 45 min → 30 L.', 'Pour 1 min : 30 ÷ 45 = 0,667 L.', 'Pour 60 min (1 h) : 0,667 × 60 = 40 L.', 'En une seule ligne : 30 × 60 ÷ 45 = 1 800 ÷ 45 = 40 L.']],
  ['m0-maths', '1,1 × 1,1 = 1,21', ['Augmenter de 10 %, c\'est multiplier par 1 + 10/100 = 1,10.', 'Deux hausses successives : × 1,10 puis × 1,10.', '1,10 × 1,10 = 1,21.', '1,21 = 1 + 0,21 → hausse totale de 21 %, et non 20 %.']],
  ['m0-maths', 't = 350 / 140 = 2,5 h', ['Données : distance 350 NM ; vitesse 140 kt = 140 NM par heure.', 'Formule : temps = distance ÷ vitesse.', '350 NM ÷ 140 NM/h = 2,5 h.', 'Convertir la partie décimale : 0,5 h × 60 = 30 min → 2 h 30.']],
  ['m0-maths', '300 + 1 500 × 60 / 2 000 = 345 m', ['Données : 300 m à 0 ft et 360 m à 2 000 ft.', 'Écart du tableau : 360 − 300 = 60 m pour 2 000 ft.', 'Part parcourue à 1 500 ft : 1 500 ÷ 2 000 = 0,75 (les trois quarts).', 'Augmentation : 60 m × 0,75 = 45 m.', 'Résultat : 300 + 45 = 345 m.']],
  ['m0-trigo', '318 ft par NM', ['Une pente de 3° signifie : hauteur perdue = distance horizontale × tan 3°.', 'tan 3° = 0,0524 (calculatrice en mode degrés), qu\'on arrondit à 0,052.', 'Distance et hauteur doivent être dans la même unité. Or 1 NM = 1 852 m et 1 ft = 0,3048 m, donc 1 NM = 1 852 ÷ 0,3048 = 6 076 ft.', 'Hauteur perdue sur 1 NM : 6 076 ft × 0,0524 = 318 ft.', 'Lecture : chaque NM parcouru sur le plan de 3° fait descendre de 318 ft (1 NM → 318 ft).']],
  ['m0-trigo', 'sur un plan de 3°', ['On part de 1 NM → 318 ft (calcul ci-dessus), arrondi à 300 ft pour le calcul mental.', 'Sur d NM, on descend de d fois plus : hauteur ≈ 300 ft × d.', 'Exemple : à 10 NM du seuil, l\'avion doit être à ≈ 10 × 300 = 3 000 ft au-dessus de la piste (valeur exacte : 10 × 318 = 3 180 ft).', 'Autre forme : 1 000 ft tous les 3 NM (1 000 ÷ 318 ≈ 3,1 NM).']],
  ['m0-trigo', 'pour 3°', ['Vitesse sol en kt = NM parcourus par heure ; par minute : GS ÷ 60.', 'Chaque NM parcouru fait descendre de 318 ft.', 'Vitesse verticale = (GS ÷ 60) × 318 = GS × 5,3 ft/min.', 'Arrondi pratique : GS × 5.', 'Exemple : 140 kt → 140 × 5,3 = 742 ft/min (≈ 700 avec la règle × 5).']],
  ['m0-trigo', 'écart (NM) = angle (°) × distance (NM) / 60', ['Écart latéral exact = distance × tan(angle).', 'Pour 1° : tan 1° = 0,01745 ≈ 1/57,3, qu\'on arrondit à 1/60.', 'Donc à 60 NM, 1° d\'erreur donne ≈ 1 NM d\'écart.', 'Règle : écart = angle × distance ÷ 60. Exemple : 4° sur 30 NM → 4 × 30 ÷ 60 = 2 NM.']],
  ['m0-meca', '70 000 × 9,81 ≈ 687 kN', ['Données : masse 70 t = 70 000 kg ; g = 9,81 m/s².', 'Formule : poids P = m × g.', '70 000 × 9,81 = 686 700 N.', 'Conversion : 1 kN = 1 000 N → 686 700 ÷ 1 000 = 686,7 kN ≈ 687 kN.']],
  ['m0-fluides', 'ρ = 101 325 / (287,05 × 288,15) = 1,225 kg/m³', ['Loi des gaz parfaits : ρ = P ÷ (R × T).', 'P = 1 013,25 hPa = 101 325 Pa ; R = 287,05 J/(kg·K).', 'T = 15 °C + 273,15 = 288,15 K.', 'Dénominateur : 287,05 × 288,15 = 82 713.', 'ρ = 101 325 ÷ 82 713 = 1,225 kg/m³.']],
  ['m0-elec', '24 V × 24 Ah ≈ 576 Wh', ['Énergie (Wh) = tension (V) × capacité (Ah).', '24 × 24 = 576 Wh.', 'Exemple d\'usage : avec 50 W consommés, autonomie = 576 ÷ 50 ≈ 11,5 h (en théorie ; moins en pratique).']],
  ['m0-geo', '60 NM × cos(latitude)', ['À l\'équateur, 1° de longitude = 60 NM (comme 1° de latitude).', 'Les méridiens se rapprochent vers les pôles : la longueur d\'un degré de longitude est multipliée par cos(latitude).', 'À 60° de latitude : cos 60° = 0,5 → 60 × 0,5 = 30 NM.', 'Au pôle : cos 90° = 0 → 0 NM.']],
  // ---- Cours I ----
  ['c1', '40 × 3,785 = 151 l', ['1 gallon US = 3,785 l.', '40 gal × 3,785 l/gal = 151,4 l.']],
  ['c1', '× 0,72 = ', ['Masse = volume × masse volumique.', 'AVGAS : 0,72 kg/l.', '151,4 l × 0,72 kg/l = 109 kg.']],
  ['c1', '6 000 × 0,8 = ', ['Masse = volume × masse volumique ; JET A-1 ≈ 0,80 kg/l.', '6 000 l × 0,80 kg/l = 4 800 kg.']],
  ['c2', 'Zp = 538 + (1013 − 1003) × 28 = 818 ft', ['Données : altitude du terrain 538 ft ; QNH 1 003 hPa ; pression standard 1 013 hPa.', 'Écart de pression : 1 013 − 1 003 = 10 hPa (pression plus basse que le standard).', 'Près du sol, 1 hPa ≈ 28 ft : 10 × 28 = 280 ft.', 'Pression basse → l\'altitude-pression est plus haute : Zp = 538 + 280 = 818 ft.']],
  ['c2', 'Zd = 818 + 120 × 11,6', ['Température standard à 818 ft : T(ISA) = 15 − 2 × 0,818 = 13,4 °C.', 'Écart ISA = température réelle − T(ISA) = 25 − 13,4 = +11,6 °C.', 'Correction : 120 ft par degré → 120 × 11,6 = 1 392 ft.', 'Zd = Zp + correction = 818 + 1 392 = 2 210 ft.']],
  ['c3', 'a = 38,94 × √218,9 = 576 kt', ['Température au FL 350 en ISA : −54,3 °C.', 'En kelvins : −54,3 + 273,15 = 218,85 K.', '√218,85 = 14,79.', 'a = 38,94 × 14,79 = 576 kt (vitesse du son à ce niveau).']],
  ['c3', 'TAS = 0,78 × 576 = ', ['Formule : M = TAS ÷ a, donc TAS = M × a.', 'TAS = 0,78 × 576 = 449 kt.']],
  ['c3', 'TAS ≈ 100 × (1 + 0,09) = ', ['Règle : TAS ≈ CAS × (1 + 2 % par 1 000 ft).', '4 500 ft = 4,5 milliers de ft → 2 % × 4,5 = 9 % = 0,09.', 'TAS ≈ 100 × 1,09 = 109 kt.']],
  ['c4', 'Xmax = 20 × 0,6 = 12°', ['Facteur de base : Fb = 60 ÷ Vp = 60 ÷ 100 = 0,6 min par NM.', 'Dérive maximale (vent plein travers) : Xmax = Vw × Fb = 20 × 0,6 = 12°.']],
  ['c4', 'X ≈ 12 × 0,9 ≈ ', ['Angle au vent θ = direction du vent − route = 160 − 100 = 60°.', 'sin 60° = 0,87 ≈ 0,9.', 'Dérive X ≈ Xmax × sin θ = 12 × 0,87 = 10,4 ≈ 10°.', 'Vent venant de la droite → on tourne le nez vers la droite : Cv = 100 + 10 = 110°.', 'Déclinaison 2° Est : Cm = Cv − 2 = 108°.']],
  ['c4', 'Vs ≈ 100 × cos 10° − 20 × cos 60° = 98 − 10 = ', ['Formule : Vs = Vp × cos X − Vw × cos θ.', 'Vp × cos X = 100 × cos 10° = 100 × 0,985 = 98,5 kt.', 'Composante de vent de face : Vw × cos θ = 20 × cos 60° = 20 × 0,5 = 10 kt.', 'Vs = 98,5 − 10 = 88,5 ≈ 88 kt.']],
  ['c4', 'temps = 60 / 88 × 60 ≈ ', ['Temps (h) = distance ÷ vitesse sol = 60 NM ÷ 88 kt = 0,682 h.', 'En minutes : 0,682 × 60 = 40,9 ≈ 41 min.']],
  ['c4', 'écart = 3 × 60 / 30 = 6°', ['Règle du 1 dans 60 : angle (°) = écart (NM) × 60 ÷ distance parcourue (NM).', '3 × 60 ÷ 30 = 180 ÷ 30 = 6° d\'erreur de route.']],
  ['c4', '6° + 3 × 60 / 30 = 12°', ['Il faut d\'abord annuler l\'erreur de route : 6°.', 'Puis rejoindre la route sur les 30 NM restants : 3 × 60 ÷ 30 = 6°.', 'Correction totale : 6 + 6 = 12° vers la droite (on est à gauche de la route).']],
  ['c6', 'CG = 960,6 / 937 = ', ['Moment de chaque masse = masse × bras : 680 × 1,00 = 680 ; 160 × 0,94 = 150,4 ; 10 × 2,41 = 24,1 ; 87 × 1,22 = 106,1 (kg·m).', 'Somme des moments : 680 + 150,4 + 24,1 + 106,1 = 960,6 kg·m.', 'Somme des masses : 680 + 160 + 10 + 87 = 937 kg.', 'CG = Σ moments ÷ Σ masses = 960,6 ÷ 937 = 1,025 m.', 'Contrôle : 0,89 ≤ 1,025 ≤ 1,20 m → centrage correct ✓.']],
  ['c7', 'face 16 × 0,87 ≈ 14 kt', ['Piste 25 → axe 250°. Vent du 280° : angle θ = 280 − 250 = 30°.', 'Vent de face = vent × cos θ = 16 × cos 30° = 16 × 0,87 = 13,9 ≈ 14 kt.', 'Vent traversier = vent × sin θ = 16 × sin 30° = 16 × 0,5 = 8 kt.']],
  ['c7', '380 × 1,2 × 1,2 × 1,1 = 602 m', ['Distance du manuel : 380 m.', 'Herbe sèche : + 20 % → × 1,2 → 456 m.', 'Altitude 2 000 ft : + 10 % par 1 000 ft → + 20 % → × 1,2 → 547 m.', 'Température + 10 °C au-dessus d\'ISA : + 10 % → × 1,1 → 602 m.', 'Marge de sécurité : × 1,33 → 602 × 1,33 = 800 m de piste nécessaires.']],
  ['c8', 'vario ≈ 140 × 5 = ', ['Vitesse verticale sur 3° = GS × 5,3 (voir 318 ft par NM), arrondie à GS × 5.', '140 × 5 = 700 ft/min (valeur exacte : 140 × 5,3 = 742 ft/min).']],
  ['c8', 'vario ≥ 5 × 150 = ', ['À 1 kt, on parcourt 101,3 ft par minute ; à 150 kt : 150 × 101,3 = 15 195 ft par minute.', 'Pente 5 % : on monte de 5 % de cette distance : 15 195 × 0,05 = 760 ft/min.', 'Règle simplifiée : pente (%) × GS = 5 × 150 = 750 ft/min.']],
  ['c8', 'ft/NM ≈ pente (%) × 60,8', ['1 NM = 6 076 ft ; 1 % de 6 076 = 60,8 ft.', 'Une pente de p % fait donc monter de p × 60,8 ft par NM. Exemple : 3,3 % → 3,3 × 60,8 = 200 ft/NM.']],
  ['sim2', '32 × 3 = 96 NM', ['Altitude à perdre : 35 000 − 3 000 = 32 000 ft = 32 milliers de ft.', 'Pourquoi × 3 : sur un plan de 3°, on perd 318 ft par NM, donc 1 000 ft prennent 1 000 ÷ 318 ≈ 3 NM.', 'Distance : 32 × 3 = 96 NM avant l\'arrivée, plus une marge pour ralentir.']],
  ['L1', 'Volume = 15 000 / 0,80 = ', ['Masse = volume × masse volumique, donc volume = masse ÷ masse volumique.', '15 000 kg ÷ 0,80 kg/l = 18 750 l.']],
  ['L1', '9 000 × 0,3048 = ', ['1 ft = 0,3048 m.', '9 000 × 0,3048 = 2 743,2 m.']],
  ['L3', 'TAS ≈ 160 × 1,06 = ', ['Règle : + 2 % de TAS par 1 000 ft.', '3 000 ft → 3 × 2 % = 6 % → × 1,06.', '160 × 1,06 = 169,6 ≈ 170 kt.']],
  ['L10', '1 450 / 0,6 = 2 417 m', ['Règle : la distance démontrée ne doit pas dépasser 60 % de la piste, donc piste nécessaire = distance ÷ 0,6.', '1 450 ÷ 0,6 = 2 417 m ≤ 2 600 m ✓.', 'Piste mouillée : + 15 % → 2 417 × 1,15 = 2 779 m > 2 600 m ✗.']],
  ['L10', 'd ≈ d₀ × (1 + 0,071)² = ', ['Rapport vent / vitesse : 10 ÷ 140 = 0,071.', 'Vent arrière : facteur (1 + 0,071)² = 1,071² = 1,147.', '1,147 = + 14,7 % ≈ + 15 % de distance.']],
  ['L12', 'Attente à 230 kt et 25° : R', ['Formule : R = V² ÷ (g × tan φ), V en m/s.', 'V = 230 kt vrais × 0,5144 = 118,3 m/s ; V² = 13 997.', 'g × tan 25° = 9,81 × 0,466 = 4,574.', 'R = 13 997 ÷ 4,574 = 3 060 m.', 'En NM : 3 060 ÷ 1 852 = 1,65 NM.']],
  ['L15', '(5 075 / 485 + 0,25) × 5 800', ['Temps de vol : 5 075 NM ÷ 485 kt = 10,46 h.', 'Ajout forfaitaire (montée, approche) : + 0,25 h → 10,71 h.', 'Carburant d\'étape : 10,71 h × 5 800 kg/h = 62 100 kg (arrondi).']],
  // ---- Cours II ----
  ['q1-meteo', '= 15 − 1,98 × 30 = −44,4 °C', ['FL 300 = 30 000 ft = 30 milliers de ft.', 'Baisse : 1,98 °C par 1 000 ft → 1,98 × 30 = 59,4 °C.', 'T(ISA) = 15 − 59,4 = −44,4 °C.']],
];

/** Corrections d'exactitude : [module, texte faux, texte juste]. */
export const FIXES: [string, string, string][] = [
  // 230 kt et 25° donnent ≈ 3 060 m, et non 3 900 m (vérifié : R = V² / (g tan φ))
  ['L12', 'R ≈ 3 900 m ≈ 2,1 NM', 'R ≈ 3 060 m ≈ 1,65 NM (230 kt vrais)'],
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** Ajoute les encadrés « Détail du calcul » et applique les corrections au HTML d'un module. Idempotent. */
export function enrichHtml(modId: string, html: string): string {
  if (!html || html.includes('class="calcd"')) return html;
  let h = html;
  for (const [m, from, to] of FIXES) if (m === modId) h = h.split(from).join(to);
  for (const [m, anchor, steps] of DETAILS) {
    if (m !== modId) continue;
    const a = anchor;
    let i = h.indexOf(a);
    if (i < 0) i = h.indexOf(a.replace(/ /g, ' '));
    if (i < 0) continue;
    // fin de la phrase : premier « . », « ; » ou balise après l'ancre
    let j = i + a.length;
    const stop = h.slice(j).search(/[.;](\s|<|$)|<\/(p|li|div|td)>|<br/);
    j = stop < 0 ? h.length : j + stop + (/^[.;]/.test(h.slice(j + stop)) ? 1 : 0);
    const box = '<span class="calcd"><b>🧮 Détail du calcul</b>' + steps.map((s, k) => `<span class="st"><i>${k + 1}</i><span>${esc(s)}</span></span>`).join('') + '</span>';
    h = h.slice(0, j) + box + h.slice(j);
  }
  return h;
}
