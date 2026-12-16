// Cours « Physique du vol » (16/12/2026). Valeurs de l'atmosphère type OACI (Doc 7488) ; exemples calculés (vérifiés par calcul).
import type { Course } from '../pages/WPCourse';

export const PHYSIQUE: Course = {
  id: 'physique', kicker: 'Cockpit School · Cours de physique', title: 'Physique du vol',
  sub: 'L\'air, les forces, les vitesses, les moteurs, l\'électricité et les ondes : toute la physique utile au pilote, chapitre par chapitre, avec exemples résolus, exercices et corrigés.',
  small: 'Niveau lycée, orienté pilotage. Modèles simplifiés à but pédagogique. g = 9,81 m/s² ; 1 kt = 0,5144 m/s ; 1 ft = 0,3048 m ; 1 NM = 1 852 m.',
  parts: [
    { title: 'Partie I — L\'air et l\'atmosphère', chapters: [
      { id: 'unites', title: 'Grandeurs, unités et conversions', blocks: [
          { p: 'Une grandeur physique = un **nombre** + une **unité**. Le Système international (SI) utilise le mètre (m), le kilogramme (kg), la seconde (s), le kelvin (K), l\'ampère (A). L\'aviation garde des unités historiques : pied (ft) pour l\'altitude, nœud (kt) pour la vitesse, mille nautique (NM) pour la distance.' },
          { tb: [['Grandeur', 'Unité aviation', 'Conversion SI'], ['Altitude', '1 ft', '0,3048 m'], ['Distance', '1 NM', '1 852 m'], ['Vitesse', '1 kt (1 NM/h)', '0,5144 m/s = 1,852 km/h'], ['Pression', '1 hPa', '100 Pa'], ['Pression (USA)', '1 inHg', '33,86 hPa'], ['Température', '°C', 'T(K) = T(°C) + 273,15']], head: true },
          { ex: 'Convertir FL350 en mètres et 250 kt en km/h.', steps: ['FL350 = 35 000 ft × 0,3048 = **10 668 m**.', '250 kt × 1,852 = **463 km/h**.'] },
        ],
        exercises: [{ q: 'Convertir 29,92 inHg en hPa et 15 °C en kelvins.', a: ['29,92 × 33,86 ≈ **1 013 hPa**.', '15 + 273,15 = **288,15 K**.'] }] },
      { id: 'isa', title: 'L\'atmosphère type (ISA)', intro: 'Pour comparer les performances, on utilise une atmosphère de référence : l\'atmosphère type internationale (ISA, OACI Doc 7488).',
        blocks: [
          { tb: [['Au niveau de la mer', 'Valeur ISA'], ['Température', '15 °C'], ['Pression', '1 013,25 hPa'], ['Masse volumique', '1,225 kg/m³'], ['Gradient de température', '−6,5 °C par km (≈ −2 °C par 1 000 ft) jusqu\'à 11 km'], ['Tropopause', '11 000 m (≈ 36 000 ft), −56,5 °C']], head: true },
          { f: 'T(ISA) ≈ 15 − 2 × (altitude en milliers de ft)   [°C]' },
          { ex: 'Température ISA au FL350.', steps: ['Approximation : 15 − 2 × 35 = **−55 °C**.', 'Calcul exact : 15 − 6,5 × 10,668 km = **−54,3 °C**.'] },
          { p: 'La pression diminue avec l\'altitude, d\'environ **1 hPa tous les 28 ft** près du sol ; elle est divisée par deux vers 18 000 ft (≈ 5 500 m). La **masse volumique** diminue aussi : moins d\'air, donc moins de portance et de poussée pour une même vitesse vraie.' },
          { note: '**Altitude-densité** : un jour chaud ou sur un aérodrome élevé, l\'air est moins dense : décollage plus long, montée plus faible.' },
        ],
        exercises: [{ q: 'Température ISA à 8 000 ft ? Le jour où il fait 27 °C au niveau de la mer, quel écart ISA ?', a: ['15 − 2 × 8 = **−1 °C**.', 'Au niveau de la mer : 27 − 15 = **ISA + 12**.'] }] },
      { id: 'pression', title: 'Pression, altimètre : QNH, QFE, niveau de vol', blocks: [
          { p: 'L\'altimètre est un baromètre gradué en pieds. Il faut lui donner la pression de référence : **QNH** (pression ramenée au niveau de la mer → affiche l\'altitude), **QFE** (pression au sol de l\'aérodrome → affiche la hauteur), **1013,25 hPa** au-dessus de l\'altitude de transition (→ niveau de vol, FL).' },
          { ex: 'QNH 1003 hPa, l\'altimètre est resté calé sur 1013. Erreur ?', steps: ['Différence 10 hPa × 28 ft ≈ **280 ft**.', 'Calé trop haut (1013 > 1003) : l\'altimètre indique **280 ft de trop** : l\'avion est plus bas qu\'il ne le croit. « Des hautes vers les basses pressions, attention en dessous ».'] },
        ],
        exercises: [{ q: 'Aérodrome à 400 ft, QNH 1020. Que lit-on calé au QNH ? au QFE ?', a: ['Au QNH : **400 ft** (altitude du terrain).', 'Au QFE : **0 ft** (hauteur au-dessus du terrain).'] }] },
    ] },
    { title: 'Partie II — Les forces et le vol', chapters: [
      { id: 'forces', title: 'Les quatre forces : poids, portance, traînée, poussée', blocks: [
          { f: 'P = m × g      (newtons)' },
          { p: 'En vol rectiligne à vitesse constante, les forces s\'équilibrent : **portance = poids**, **poussée = traînée** (1re loi de Newton). Pour accélérer, la poussée doit dépasser la traînée (2e loi : F = m × a).' },
          { ex: 'Poids d\'un avion de 70 t.', steps: ['P = 70 000 × 9,81 = **686 700 N** (≈ 687 kN).'] },
          { ex: 'Course au décollage : 2 moteurs de 120 kN, traînée et frottements 20 kN, masse 70 t. Accélération et distance pour atteindre 75 m/s ?', steps: ['Force nette = 240 − 20 = 220 kN ; a = 220 000 / 70 000 = **3,14 m/s²**.', 'Temps : t = v / a = 75 / 3,14 ≈ **24 s**.', 'Distance : d = v² / (2a) = 5 625 / 6,29 ≈ **895 m** (modèle simplifié : la poussée baisse et la traînée augmente avec la vitesse).'] },
        ],
        exercises: [{ q: 'Un avion de 60 t accélère à 2 m/s². Quelle force nette ?', a: ['F = m × a = 60 000 × 2 = **120 000 N** (120 kN).'] }] },
      { id: 'portance', title: 'La portance', blocks: [
          { f: 'L = ½ × ρ × V² × S × CL' },
          { ul: ['**ρ** : masse volumique de l\'air (kg/m³)', '**V** : vitesse vraie (m/s)', '**S** : surface alaire (m²)', '**CL** : coefficient de portance ; il augmente avec l\'**incidence** (angle entre l\'aile et l\'air) jusqu\'au **décrochage**.'] },
          { p: 'La portance naît de la différence de pression entre l\'intrados et l\'extrados et de la déviation de l\'air vers le bas (3e loi de Newton). Doubler la vitesse **quadruple** la portance.' },
          { ex: 'A320 de 64 t en approche à 140 kt, ρ = 1,225, S = 122,6 m². Quel CL faut-il ?', steps: ['V = 140 × 0,5144 = 72 m/s ; poids = 64 000 × 9,81 = 627 840 N.', 'CL = 2 × P / (ρ × V² × S) = 1 255 680 / (1,225 × 5 184 × 122,6) ≈ **1,61**.', 'Ce CL élevé n\'est possible qu\'avec **becs et volets sortis**.'] },
        ],
        exercises: [{ q: 'À incidence constante, la vitesse passe de 100 à 150 kt. La portance est multipliée par ?', a: ['(150/100)² = **2,25**.'] }] },
      { id: 'virage', title: 'Virage, facteur de charge, décrochage', blocks: [
          { f: 'n = 1 / cos(φ)      R = V² / (g × tan φ)      Vs(virage) = Vs × √n' },
          { tb: [['Inclinaison φ', 'Facteur de charge n', 'Vitesse de décrochage'], ['0°', '1', 'Vs'], ['30°', '1,15', 'Vs × 1,07'], ['45°', '1,41', 'Vs × 1,19'], ['60°', '2', 'Vs × 1,41']], head: true },
          { ex: 'Rayon de virage à 250 kt et 25° d\'inclinaison.', steps: ['V = 250 × 0,5144 = 128,6 m/s.', 'R = 128,6² / (9,81 × tan 25°) = 16 538 / 4,574 ≈ **3 615 m** (≈ 2 NM).'] },
          { note: 'Le **virage au taux standard** est de 3°/s : un tour complet en **2 minutes**.' },
        ],
        exercises: [{ q: 'Vs = 120 kt en vol rectiligne. Vitesse de décrochage en virage à 60° ?', a: ['n = 2 ; Vs × √2 = 120 × 1,414 ≈ **170 kt**.'] }] },
      { id: 'trainee', title: 'Traînée, finesse et plané', blocks: [
          { p: 'La traînée a deux familles : la **traînée de forme et de frottement** (croît avec V²) et la **traînée induite** (due à la portance, forte aux basses vitesses). La **finesse** f = portance / traînée = distance plané / hauteur perdue.' },
          { ex: 'Finesse 17, panne totale à 35 000 ft. Distance planée maximale ?', steps: ['Distance = 17 × 35 000 ft = 595 000 ft.', '595 000 × 0,3048 / 1 852 ≈ **98 NM** (vent nul).'] },
        ],
        exercises: [{ q: 'Planeur de finesse 40 à 1 000 m de hauteur. Distance planée ?', a: ['40 × 1 000 = **40 km**.'] }] },
      { id: 'vitesses', title: 'Les vitesses : IAS, CAS, TAS, sol, Mach', blocks: [
          { ul: ['**IAS** : vitesse indiquée (pression dynamique mesurée par le pitot).', '**CAS** : IAS corrigée des erreurs d\'installation.', '**TAS** : vitesse vraie par rapport à l\'air ; en altitude, TAS > IAS (≈ +2 % par 1 000 ft).', '**GS** : vitesse sol = TAS ± vent.', '**Mach** = TAS / vitesse du son ; vitesse du son a ≈ 38,94 × √T(K) nœuds.'] },
          { ex: 'TAS 450 kt au FL350 en ISA. Mach ?', steps: ['T ≈ −55 °C = 218,15 K ; a = 38,94 × √218,15 ≈ **575 kt**.', 'M = 450 / 575 ≈ **0,78**.'] },
          { ex: 'IAS 250 kt à 10 000 ft : TAS approchée ?', steps: ['+2 % par 1 000 ft × 10 = +20 % ; 250 × 1,2 = **300 kt**.'] },
        ],
        exercises: [{ q: 'IAS 120 kt à 6 000 ft, vent de face 20 kt. TAS et GS approchées ?', a: ['TAS ≈ 120 × 1,12 ≈ **134 kt**.', 'GS = 134 − 20 = **114 kt**.'] }] },
      { id: 'energie', title: 'Énergie : cinétique, potentielle, freinage', blocks: [
          { f: 'Ec = ½ × m × v²      Ep = m × g × h' },
          { ex: 'Énergie cinétique d\'un avion de 70 t à 75 m/s (≈ 146 kt).', steps: ['Ec = 0,5 × 70 000 × 75² = **196,9 MJ** : c\'est ce que les freins doivent dissiper lors d\'un décollage interrompu à cette vitesse.'] },
          { p: 'En descente, l\'avion échange de l\'énergie potentielle contre de l\'énergie cinétique : réduire les gaz et garder la vitesse oblige à descendre ; c\'est la base de la **gestion de l\'énergie** en approche.' },
        ],
        exercises: [{ q: 'Masse 1 000 kg, montée de 1 000 m. Gain d\'énergie potentielle ?', a: ['Ep = 1 000 × 9,81 × 1 000 = **9,81 MJ**.'] }] },
    ] },
    { title: 'Partie III — Propulsion, électricité, ondes, instruments', chapters: [
      { id: 'propulsion', title: 'Hélice, réacteur, post-combustion', blocks: [
          { p: 'Toute propulsion repose sur la **3e loi de Newton** : on accélère une masse d\'air vers l\'arrière, l\'avion est poussé vers l\'avant. Poussée ≈ débit d\'air × (vitesse de sortie − vitesse d\'entrée). L\'**hélice** accélère beaucoup d\'air un peu ; le **réacteur à double flux** accélère beaucoup d\'air (flux froid) et un peu d\'air très chaud (flux primaire) ; la **post-combustion** (Rafale) brûle du carburant derrière la turbine pour augmenter fortement la vitesse d\'éjection, au prix d\'une consommation multipliée.' },
          { tb: [['Moteur', 'Exemple', 'Principe'], ['Pistons + hélice', 'Cessna 172', 'Cycle à 4 temps, hélice'], ['Turbomoteur', 'H125, S-76', 'Turbine qui entraîne le rotor par une boîte de transmission'], ['Double flux', 'A320, A350, B777', 'Soufflante + générateur de gaz'], ['Double flux militaire + PC', 'Rafale (M88)', 'Taux de dilution faible, post-combustion']], head: true },
        ] },
      { id: 'elec', title: 'Électricité de bord', blocks: [
          { f: 'U = R × I      P = U × I      Q (Ah) = I × t' },
          { p: 'Avion léger : courant continu 14 ou 28 V (batterie + alternateur). Avion de ligne : courant alternatif 115 V / 400 Hz (génératrices) et continu 28 V (batteries, transformateurs-redresseurs).' },
          { ex: 'Charge de 40 A sur un réseau 28 V. Puissance ? Une batterie de 40 Ah alimente 20 A pendant ?', steps: ['P = 28 × 40 = **1 120 W**.', 't = 40 / 20 = **2 h** (théorique ; en pratique moins, la capacité baisse avec le froid).'] },
        ],
        exercises: [{ q: 'Une ampoule de 28 V consomme 2 A. Résistance et puissance ?', a: ['R = U / I = 28 / 2 = **14 Ω**.', 'P = 28 × 2 = **56 W**.'] }] },
      { id: 'ondes', title: 'Ondes radio et radionavigation', blocks: [
          { f: 'λ = c / f      portée VHF ≈ 1,23 × (√h1 + √h2)   (NM, hauteurs en ft)' },
          { p: 'La VHF (118 à 137 MHz) se propage en ligne droite : la portée dépend de la hauteur de l\'avion et de la station. VOR, ILS, DME et GPS utilisent aussi des ondes radio.' },
          { ex: 'Longueur d\'onde de la fréquence de détresse 121,5 MHz ; portée VHF d\'un avion à 10 000 ft vers une station au sol.', steps: ['λ = 3 × 10⁸ / 121,5 × 10⁶ ≈ **2,47 m**.', 'Portée ≈ 1,23 × √10 000 = **123 NM**.'] },
        ],
        exercises: [{ q: 'Portée VHF entre deux avions à 25 000 ft et 9 000 ft ?', a: ['1,23 × (√25 000 + √9 000) = 1,23 × (158,1 + 94,9) ≈ **311 NM**.'] }] },
      { id: 'instruments', title: 'Gyroscope, compas, déclinaison', blocks: [
          { p: 'Un **gyroscope** garde son orientation dans l\'espace (rigidité) : horizon artificiel, conservateur de cap, centrales inertielles. Le **compas magnétique** indique le nord magnétique : il faut corriger de la **déclinaison** (différence entre nord vrai et nord magnétique) et de la **déviation** (perturbations de l\'avion).' },
          { f: 'Cap vrai = Cap magnétique + déclinaison (Est positive, Ouest négative)' },
          { ex: 'Cap magnétique 270°, déclinaison 2° Est. Cap vrai ?', steps: ['270 + 2 = **272°** vrai.'] },
        ],
        exercises: [{ q: 'Route vraie 090°, déclinaison 5° Ouest. Route magnétique ?', a: ['Cm = Cv − déclinaison = 090 − (−5) = **095°**.'] }] },
      { id: 'givre', title: 'Thermodynamique, nuages et givrage', blocks: [
          { p: 'Quand l\'air monte, il se détend et se refroidit ; à saturation (température = point de rosée), la vapeur se condense : le nuage se forme. Base approximative des cumulus : **(T − Td) × 400 ft**. Dans un nuage entre 0 °C et environ −20 °C, des gouttes d\'eau **surfondue** gèlent au contact de l\'avion : **givrage**.' },
          { ex: 'Au sol 20 °C, point de rosée 12 °C. Base des cumulus ?', steps: ['(20 − 12) × 400 = **3 200 ft**.'] },
        ],
        exercises: [{ q: 'Température 8 °C, point de rosée 4 °C (METAR de Paris). Base estimée ?', a: ['(8 − 4) × 400 = **1 600 ft** (estimation ; le METAR observait FEW030 : la règle n\'est qu\'une approximation).'] }] },
    ] },
  ],
};
