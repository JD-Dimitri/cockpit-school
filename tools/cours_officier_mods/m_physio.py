from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : pression partielle d'oxygène selon l'altitude
S1 = fig(
    '<line x1="70" y1="220" x2="490" y2="220"/><line x1="70" y1="220" x2="70" y2="20"/>' + T(485, 240, 'altitude (ft)', 'end') + T(78, 28, 'pO₂ inspirée (hPa)') +
    '<path d="M70,32 C170,90 260,140 330,165 C390,185 440,195 490,202" stroke-width="2.5"/>' +
    T(62, 36, '212', 'end', 12) + T(140, 236, '10 000', 'middle', 12) + T(250, 236, '25 000', 'middle', 12) + T(400, 236, '40 000', 'middle', 12) +
    '<line x1="140" y1="220" x2="140" y2="75" stroke-dasharray="4 4"/>' + T(146, 72, 'oxygène recommandé au-delà') +
    '<line x1="250" y1="220" x2="250" y2="140" stroke-dasharray="4 4"/>' + T(256, 135, 'conscience utile : quelques minutes'),
    'L\'air contient toujours 21 % d\'oxygène, mais sa pression partielle baisse avec la pression totale : c\'est elle qui fait passer l\'oxygène dans le sang.', 520, 250)

# Schéma 2 : canaux semi-circulaires et illusion
S2 = fig(
    '<ellipse cx="140" cy="120" rx="70" ry="55"/><ellipse cx="140" cy="120" rx="40" ry="28"/>' + T(140, 200, 'canal semi-circulaire', 'middle') +
    T(140, 124, 'liquide', 'middle', 12) + fl(200, 85, 220, 110) + T(230, 90, 'cupule (capteur)') +
    '<line x1="300" y1="60" x2="490" y2="60"/><path d="M300,160 C350,160 360,100 400,100 L490,100" stroke-width="2.5"/>' +
    T(300, 52, 'rotation réelle') + T(300, 185, 'rotation ressentie : s\'efface au bout de 10 à 20 s') + '<line x1="300" y1="170" x2="490" y2="170"/>',
    'L\'oreille interne détecte les accélérations angulaires, pas une rotation constante : en virage prolongé, la sensation de rotation disparaît.', 520, 220)

H = f'''
<p>Le pilote fait partie du système. Les sciences du vivant appliquées au vol expliquent l\'hypoxie, la décompression, les effets des accélérations,
les illusions sensorielles et la fatigue. Ce sont des sujets d\'entretien et d\'épreuves de sélection, et des connaissances de survie.</p>

<h3>1. Respiration et hypoxie</h3>
{defn('Loi de Dalton', '<p>La pression d\'un mélange de gaz est la somme des pressions partielles : p<sub>O₂</sub> = 0,21 × p<sub>totale</sub>. '
'Dans les poumons, l\'air est saturé de vapeur d\'eau (63 hPa à 37 °C) : p<sub>O₂ inspirée</sub> = 0,21 × (p − 63 hPa).</p>')}
{S1}
<ul><li>Au niveau de la mer : 0,21 × (1 013 − 63) ≈ 200 hPa. À 10 000 ft (697 hPa) : ≈ 133 hPa. À 25 000 ft (376 hPa) : ≈ 66 hPa.</li>
<li><b>Hypoxie</b> : manque d\'oxygène dans les tissus. Premiers signes sournois : euphorie, erreurs de calcul, vision des couleurs altérée, puis perte de conscience.</li>
<li><b>Temps de conscience utile</b> (ordres de grandeur publiés) : 20 à 30 min à 18 000 ft, 3 à 5 min à 25 000 ft, 30 à 60 s à 35 000 ft, 9 à 15 s à 40 000 ft [RÉFÉRENCÉ, manuels de médecine aéronautique].</li></ul>
{vv('le masque et la cabine pressurisée', '<p>Une cabine d\'avion de ligne est pressurisée à l\'équivalent de 6 000 à 8 000 ft. En cas de dépressurisation, les masques tombent : '
'on met le sien avant d\'aider les autres, car le temps de conscience utile est court. Dans un chasseur, le pilote respire en permanence par son masque, '
'alimenté par un générateur d\'oxygène embarqué (OBOGS sur Rafale).</p>')}

<h3>2. Gaz dissous et décompression</h3>
<p><b>Loi de Henry</b> : la quantité de gaz dissous dans un liquide est proportionnelle à sa pression partielle. Lors d\'une baisse rapide de pression,
l\'azote dissous dans le sang forme des bulles : c\'est l\'<b>accident de décompression</b>. Après une plongée sous-marine, on attend avant de voler (souvent 12 à 24 h selon le type de plongée).
<b>Loi de Boyle-Mariotte</b> (pV constant à température constante) : les gaz des cavités du corps se dilatent en montée (oreilles, sinus, dents, intestins).</p>

<h3>3. Accélérations</h3>
<ul><li>Facteur de charge positif (+G<sub>z</sub>) : le sang descend vers les jambes. Voile gris, puis voile noir, puis perte de connaissance (G-LOC).</li>
<li>Protection : combinaison anti-g (pantalon gonflé par le système), manœuvre de contraction musculaire et de respiration, entraînement en centrifugeuse.</li>
<li>Pression hydrostatique entre le cœur et les yeux : Δp = ρ<sub>sang</sub>·n·g·h.</li></ul>

<h3>4. Sens et illusions</h3>
{S2}
<p>L\'oreille interne (vestibule) mesure les accélérations angulaires (canaux semi-circulaires) et linéaires (otolithes). Sans repère visuel,
elle trompe : sensation de remise à plat en virage prolongé, illusion de montée lors d\'une accélération (« illusion somatogravique »), désorientation en nuage.
D\'où la règle absolue du vol aux instruments : <b>croire les instruments, pas ses sensations</b>.</p>
{vv('la désorientation spatiale', '<p>Une part notable des accidents graves en aviation générale et militaire implique une désorientation spatiale en conditions de visibilité réduite '
'[RÉFÉRENCÉ, rapports d\'enquête publics]. Le catapultage de nuit depuis un porte-avions provoque une forte illusion de cabré (accélération de plusieurs g vers l\'arrière) : '
'les pilotes apprennent à tenir l\'assiette affichée par les instruments.</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Calculer la pression partielle d\'oxygène de l\'air ambiant (sans vapeur d\'eau) au niveau de la mer (1 013 hPa) et à 18 000 ft (≈ 506 hPa).</p>',
'<p>0,21 × 1 013 ≈ <b>213 hPa</b> ; 0,21 × 506 ≈ <b>106 hPa</b> : deux fois moins d\'oxygène disponible par inspiration à 18 000 ft.</p>')}
{ex(2, 2, '<p>Une bulle d\'air de 10 mL est piégée dans un sinus au sol (1 013 hPa). Quel volume prendrait-elle, à température constante, dans une cabine à 8 000 ft (753 hPa) ?</p>',
'<p>Boyle-Mariotte : V<sub>2</sub> = 10 × 1 013/753 ≈ <b>13,5 mL</b> (+35 %) : d\'où les douleurs d\'oreilles ou de sinus en cas de rhume.</p>')}
{ex(3, 2, '<p>Pression partielle d\'oxygène inspirée (avec vapeur d\'eau) à 25 000 ft (376 hPa). Quelle fraction d\'oxygène faudrait-il respirer pour retrouver celle du niveau de la mer ?</p>',
'<p>Sans masque : 0,21 × (376 − 63) ≈ <b>66 hPa</b>. Cible : ≈ 200 hPa ⇒ fraction x telle que x × 313 = 200 ⇒ <b>x ≈ 64 %</b> d\'oxygène. '
'Au-delà d\'environ 40 000 ft, même l\'oxygène pur ne suffit plus : il faut le délivrer sous pression.</p>')}
{ex(4, 3, '<p>À +9 G, distance verticale cœur-yeux 30 cm, masse volumique du sang 1 060 kg/m³. Différence de pression hydrostatique en mmHg (1 mmHg = 133,3 Pa) ? '
'La pression artérielle au cœur est d\'environ 120 mmHg : conclure.</p>',
'<p>Δp = 1 060 × 9 × 9,81 × 0,30 ≈ 28 080 Pa ≈ <b>211 mmHg</b>. C\'est bien supérieur à 120 mmHg : sans protection, le sang n\'arrive plus aux yeux ni au cerveau. '
'La combinaison anti-g et la contraction musculaire relèvent la pression et réduisent la colonne effective.</p>')}
{ex(5, 4, '<p>Loi de Henry : à 37 °C, la solubilité de l\'azote dans le sang est d\'environ 0,013 mL de gaz par mL de sang et par bar de pression partielle. '
'Un plongeur sature à 3 bar absolus (p<sub>N₂</sub> = 0,78 × 3). Volume de gaz libérable dans 5 L de sang s\'il remonte au niveau de la mer puis prend l\'avion (cabine 0,75 bar) ?</p>',
'<p>Dissous à saturation : 0,013 × 0,78 × 3 × 5 000 ≈ 152 mL. En cabine : 0,013 × 0,78 × 0,75 × 5 000 ≈ 38 mL. Excès : <b>≈ 114 mL</b> de gaz susceptibles de former des bulles '
'si l\'élimination n\'a pas eu le temps de se faire : c\'est la raison du délai entre plongée et vol. Modèle très simplifié (un seul compartiment) [SIMULÉ].</p>')}
{ex(6, 5, '<p><b>Illusion somatogravique au catapultage.</b> L\'avion passe de 0 à 70 m/s en 2,5 s. 1) Accélération moyenne. 2) Angle apparent de la « verticale ressentie » '
'(résultante de g et de l\'accélération). 3) Pourquoi le pilote risque-t-il de piquer vers la mer ?</p>',
'<p>1) a = 70/2,5 = <b>28 m/s² ≈ 2,9 g</b>. 2) Les otolithes mesurent la résultante de la pesanteur et de la force d\'inertie : tan θ = a/g ≈ 2,85 ⇒ <b>θ ≈ 71°</b> de cabré ressenti. '
'3) Le pilote croit monter très fort ; s\'il réagit à sa sensation, il pousse sur le manche et pique vers l\'eau. D\'où les procédures : mains prêtes, regard sur l\'horizon artificiel, '
'assiette affichée tenue.</p>')}
'''

MOD = {'id': 'm5-physio', 't': 'Sciences du vivant appliquées au vol : hypoxie, décompression, accélérations, illusions', 'h': H, 'quiz': [
    q('L\'air contient environ quelle fraction d\'oxygène à toutes les altitudes du vol ?', ['21 %', '50 %', '5 %', '78 %'], 0, 'C\'est la pression partielle qui baisse, pas la fraction.'),
    q('La loi de Dalton porte sur :', ['les pressions partielles d\'un mélange de gaz', 'la dilatation des gaz', 'la dissolution des gaz', 'la vitesse du son'], 0, 'p = Σ pi.'),
    q('L\'accident de décompression s\'explique par la loi de :', ['Henry', 'Boyle-Mariotte', 'Ohm', 'Snell'], 0, 'Gaz dissous proportionnel à la pression partielle.'),
    q('Les douleurs d\'oreilles en descente s\'expliquent par la loi de :', ['Boyle-Mariotte', 'Henry', 'Newton', 'Bernoulli'], 0, 'pV constant : variation des volumes de gaz.'),
    q('Le temps de conscience utile à 35 000 ft est de l\'ordre de :', ['30 à 60 s', '20 à 30 min', '1 heure', '2 s'], 0, 'Ordre de grandeur publié.'),
    q('Un des premiers signes de l\'hypoxie peut être :', ['l\'euphorie', 'une forte douleur', 'une fièvre', 'une toux'], 0, 'Signes sournois, d\'où le danger.'),
    q('Sous facteur de charge positif élevé, le sang :', ['descend vers les jambes', 'monte vers la tête', 'ne bouge pas', 'se coagule'], 0, 'D\'où le voile noir.'),
    q('Les canaux semi-circulaires détectent :', ['les accélérations angulaires', 'la pression', 'la température', 'une rotation constante sans limite de durée'], 0, 'Une rotation constante finit par ne plus être ressentie.'),
    q('En vol sans visibilité, la règle est de :', ['croire les instruments', 'croire ses sensations', 'fermer les yeux', 'augmenter l\'inclinaison'], 0, 'Les sensations trompent.'),
    q('Au catapultage, l\'illusion ressentie est :', ['un cabré excessif', 'un piqué', 'un virage à gauche', 'aucune'], 0, 'Illusion somatogravique.'),
    q('Une cabine d\'avion de ligne est pressurisée à l\'équivalent de :', ['6 000 à 8 000 ft', 'niveau de la mer exactement', '20 000 ft', '35 000 ft'], 0, 'Compromis entre confort et structure.'),
    q('Le générateur d\'oxygène embarqué du Rafale s\'appelle :', ['OBOGS', 'APU', 'TCAS', 'GPWS'], 0, 'On-Board Oxygen Generating System.'),
]}
