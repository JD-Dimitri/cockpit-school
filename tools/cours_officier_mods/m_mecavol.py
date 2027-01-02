from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : polaire et finesse maximale
def _polaire():
    """Polaire calculée (Cx0 = 0,02 ; k = 0,045) : la tangente issue de l'origine touche bien la courbe en Cz* = 0,667."""
    sx, sy, x0, y0 = 3300, 135, 60, 230
    pts = ' '.join(f'{x0 + sx * (0.02 + 0.045 * c * c):.1f},{y0 - sy * c:.1f}' for c in [i / 20 for i in range(0, 29)])
    tx, ty = x0 + sx * 0.04, y0 - sy * 0.6667
    ex_, ey = x0 + (tx - x0) * 1.9, y0 + (ty - y0) * 1.9
    return (f'<polyline points="{pts}" stroke-width="2.5"/><line x1="{x0}" y1="{y0}" x2="{ex_:.1f}" y2="{ey:.1f}" stroke-dasharray="6 5"/>'
            f'<circle cx="{tx:.1f}" cy="{ty:.1f}" r="5" fill="currentColor"/>' + T(tx + 12, ty + 4, 'finesse maximale (tangente issue de O)'))


S1 = fig(
    '<line x1="60" y1="230" x2="480" y2="230"/><line x1="60" y1="230" x2="60" y2="20"/>' +
    T(470, 250, 'C<tspan font-size="11" dy="4">x</tspan>', 'end') + T(40, 30, 'C<tspan font-size="11" dy="4">z</tspan>', 'end') + _polaire() +
    T(116, 222, 'C<tspan font-size="11" dy="4">x0</tspan>') +
    T(380, 200, 'C<tspan font-size="11" dy="4">x</tspan> = C<tspan font-size="11" dy="4">x0</tspan> + k·C<tspan font-size="11" dy="4">z</tspan>²', 'middle'),
    'Polaire de l\'avion : chaque point est une incidence. La tangente menée de l\'origine touche la polaire au point de finesse maximale (rapport Cz/Cx le plus grand).', 520, 260)

# Schéma 2 : diagramme de manœuvre V-n
S2 = fig(
    '<line x1="60" y1="140" x2="490" y2="140"/><line x1="60" y1="240" x2="60" y2="15"/>' + T(485, 158, 'vitesse V', 'end') + T(68, 22, 'facteur de charge n') +
    '<path d="M60,140 Q150,128 230,40" stroke-width="2.5"/>' + '<line x1="230" y1="40" x2="440" y2="40" stroke-width="2.5"/>' +
    '<line x1="440" y1="40" x2="440" y2="205" stroke-width="2.5"/>' + '<path d="M60,140 Q140,150 200,205" stroke-width="2.5"/>' +
    '<line x1="200" y1="205" x2="440" y2="205" stroke-width="2.5"/>' +
    T(250, 32, 'n max (structure)') + T(250, 222, 'n min (négatif)') + T(448, 120, 'V<tspan font-size="11" dy="4">D</tspan> / V<tspan font-size="11" dy="4">MO</tspan>') +
    T(110, 105, 'limite de décrochage') + T(230, 58, 'V<tspan font-size="11" dy="4">A</tspan>', 'middle') + '<line x1="230" y1="40" x2="230" y2="140" stroke-dasharray="4 4"/>',
    'Domaine de vol (diagramme V-n) : à gauche, l\'aile décroche avant d\'atteindre le facteur de charge ; à droite, la structure limite. V<sub>A</sub> est la vitesse de manœuvre.', 520, 250)

H = f'''
<p>La mécanique du vol applique la mécanique et l\'aérodynamique à l\'avion entier : à quelle vitesse décrocher, combien de temps planer après une panne,
jusqu\'où voler avec le carburant restant, à quel facteur de charge on peut virer sans casser ni décrocher. Ce sont des calculs que l\'on retrouve
dans les épreuves des concours et chaque jour dans la préparation des vols.</p>

<h3>1. Portance, traînée et polaire</h3>
{defn('Forces aérodynamiques', '<p>Portance L = ½ρV²S·C<sub>z</sub> ; traînée D = ½ρV²S·C<sub>x</sub>. ρ : masse volumique de l\'air (1,225 kg/m³ au niveau de la mer, atmosphère type) ; '
'V : vitesse vraie ; S : surface alaire ; C<sub>z</sub>, C<sub>x</sub> : coefficients sans dimension, fonctions de l\'incidence α et du nombre de Mach.</p>'
'<p>Polaire parabolique : <b>C<sub>x</sub> = C<sub>x0</sub> + k·C<sub>z</sub>²</b>. C<sub>x0</sub> : traînée de forme et de frottement ; k·C<sub>z</sub>² : traînée induite, liée aux tourbillons '
'de bout d\'aile, d\'autant plus faible que l\'aile est allongée (k = 1/(πλe), λ allongement, e coefficient d\'Oswald ≈ 0,8).</p>')}
{S1}
<p><b>Finesse</b> f = L/D = C<sub>z</sub>/C<sub>x</sub>. Elle est maximale quand la traînée induite égale la traînée de forme : k·C<sub>z</sub>² = C<sub>x0</sub>, d\'où
C<sub>z</sub>* = √(C<sub>x0</sub>/k) et <b>f<sub>max</sub> = 1/(2√(k·C<sub>x0</sub>))</b>. Un planeur atteint 40 à 60, un avion de ligne 17 à 20, un chasseur 8 à 12 [ESTIMÉ, ordres de grandeur publics].</p>

<h3>2. Vol en palier et vitesse de décrochage</h3>
<p>En palier, L = mg ⇒ V = √(2mg/(ρSC<sub>z</sub>)). La vitesse est minimale quand C<sub>z</sub> est maximal :
<b>V<sub>s</sub> = √(2mg/(ρSC<sub>z max</sub>))</b>. Elle augmente avec la masse (en √m), l\'altitude (ρ diminue) et le facteur de charge (en √n).</p>
<p>La vitesse indiquée (lue par l\'anémomètre) est liée à la pression dynamique ½ρV² : à masse donnée, l\'avion décroche toujours à la même vitesse <i>indiquée</i>,
quelle que soit l\'altitude, alors que la vitesse <i>vraie</i> de décrochage augmente en altitude.</p>

<h3>3. Plané, montée, virage</h3>
<ul><li><b>Plané moteur coupé</b> : la pente γ vérifie tan γ = 1/f. Distance franchissable depuis la hauteur h : d = f·h. Avec f = 17, de 10 000 m : 170 km.</li>
<li><b>Montée</b> : sin γ = (F − D)/(mg) ; vitesse verticale V<sub>z</sub> = V·sin γ = (F − D)·V/(mg) : c\'est l\'excès de puissance divisé par le poids.</li>
<li><b>Virage en palier</b> : n = 1/cos φ ; la vitesse de décrochage en virage vaut V<sub>s</sub>·√n (×1,41 à 60°).</li></ul>

<h3>4. Domaine de vol et vitesse de manœuvre</h3>
{S2}
<p>À basse vitesse, l\'aile décroche avant que la structure ne soit chargée : n<sub>max</sub> = (V/V<sub>s</sub>)². Au-delà de la vitesse de manœuvre
<b>V<sub>A</sub> = V<sub>s</sub>·√n<sub>max</sub></b>, un braquage complet de la profondeur peut dépasser le facteur de charge de structure. À droite, la vitesse maximale (V<sub>MO</sub>/M<sub>MO</sub>)
protège contre le flottement des gouvernes et les effets de compressibilité.</p>

<h3>5. Distance franchissable : formule de Bréguet</h3>
{defn('Formule de Bréguet (réacteur, vol de croisière à finesse et vitesse constantes)', '<p>R = (V/(g·C<sub>s</sub>)) · f · ln(m<sub>départ</sub>/m<sub>arrivée</sub>), '
'où C<sub>s</sub> est la consommation spécifique (kg de carburant par seconde et par newton de poussée). Elle se démontre en écrivant que, en croisière, la poussée égale la traînée '
'(F = mg/f) et que le débit de carburant vaut C<sub>s</sub>·F, puis en intégrant dm/dt = −C<sub>s</sub>·mg/f.</p>')}
{vv('le calcul de carburant et le déroutement', '<p>Chaque plan de vol commercial ou militaire vérifie que le carburant couvre le trajet, l\'attente, le déroutement et une réserve. '
'La formule de Bréguet explique pourquoi on vole haut (la consommation par kilomètre baisse) et pourquoi un avion lourd consomme davantage au début du vol : '
'le logarithme montre que les premiers kilogrammes de carburant servent à transporter les suivants.</p>')}
{vv('la panne moteur en monomoteur', '<p>Un pilote de Cessna 172 qui perd son moteur à 3 000 ft (≈ 900 m) avec une finesse voisine de 9 dispose d\'environ 8 km de plané [ESTIMÉ] : '
'il choisit un champ dans ce rayon, à la vitesse de finesse maximale indiquée dans le manuel de vol. C\'est la même relation d = f·h.</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Un avion de 1 000 kg a une surface alaire de 16 m² et un C<sub>z max</sub> de 1,6. Calculer sa vitesse de décrochage au niveau de la mer (ρ = 1,225 kg/m³).</p>',
'<p>V<sub>s</sub> = √(2 × 1 000 × 9,81/(1,225 × 16 × 1,6)) = √(19 620/31,36) = √625,6 ≈ <b>25,0 m/s ≈ 49 kt</b>.</p>')}
{ex(2, 1, '<p>Un planeur de finesse 40 vole à 1 500 m au-dessus du sol. Quelle distance peut-il parcourir en air calme ?</p>',
'<p>d = f·h = 40 × 1 500 = <b>60 km</b>.</p>')}
{ex(3, 2, '<p>Même avion qu\'à l\'exercice 1, en virage en palier à 45° puis à 60°. Vitesses de décrochage ?</p>',
'<p>n = 1/cos 45° ≈ 1,414 ⇒ V<sub>s</sub> × √1,414 ≈ 25,0 × 1,189 ≈ <b>29,7 m/s</b> ; à 60°, n = 2 ⇒ 25,0 × 1,414 ≈ <b>35,4 m/s</b>. '
'En virage serré à basse vitesse (dernier virage vers la piste), le décrochage arrive bien plus tôt qu\'en ligne droite.</p>')}
{ex(4, 2, '<p>Polaire C<sub>x</sub> = 0,02 + 0,045·C<sub>z</sub>². Calculer C<sub>z</sub>* et la finesse maximale.</p>',
'<p>C<sub>z</sub>* = √(0,02/0,045) ≈ <b>0,667</b> ; C<sub>x</sub> = 0,02 + 0,045 × 0,444 = 0,04 ; f<sub>max</sub> = 0,667/0,04 ≈ <b>16,7</b> '
'(vérification : 1/(2√(0,045 × 0,02)) = 1/(2 × 0,03) ≈ 16,7).</p>')}
{ex(5, 3, '<p>Démontrer que la finesse est maximale quand traînée induite et traînée de forme sont égales. Indication : étudier g(C<sub>z</sub>) = C<sub>x</sub>/C<sub>z</sub>.</p>',
'<p>g(C<sub>z</sub>) = C<sub>x0</sub>/C<sub>z</sub> + k·C<sub>z</sub>. g\'(C<sub>z</sub>) = −C<sub>x0</sub>/C<sub>z</sub>² + k = 0 ⇒ k·C<sub>z</sub>² = C<sub>x0</sub>. '
'g\'\' = 2C<sub>x0</sub>/C<sub>z</sub>³ > 0 : c\'est un minimum de C<sub>x</sub>/C<sub>z</sub>, donc un maximum de la finesse. À cet optimum, la traînée induite k·C<sub>z</sub>² égale la traînée de forme C<sub>x0</sub>.</p>')}
{ex(6, 3, '<p>Un avion de 70 t monte avec une poussée totale de 160 kN et une traînée de 60 kN, à 140 m/s. Pente de montée et vitesse verticale en ft/min ?</p>',
'<p>sin γ = (160 − 60) × 10³/(70 000 × 9,81) ≈ 0,1456 ⇒ <b>γ ≈ 8,4°</b>. V<sub>z</sub> = 140 × 0,1456 ≈ 20,4 m/s ≈ <b>4 010 ft/min</b> (1 m/s ≈ 196,9 ft/min).</p>')}
{ex(7, 4, '<p><b>Bréguet.</b> Avion de ligne : V = 250 m/s, finesse 18, C<sub>s</sub> = 1,6 × 10⁻⁵ kg/(N·s), masse au départ 230 t, carburant consommé 80 t. '
'1) Établir la formule. 2) Calculer la distance. 3) Quel gain de distance si la finesse passe à 19 ?</p>',
'<p>1) En croisière F = D = mg/f ; débit dm/dt = −C<sub>s</sub>F = −C<sub>s</sub>mg/f. Avec ds = V dt : ds = −(V f/(g C<sub>s</sub>)) dm/m ⇒ R = (V f/(g C<sub>s</sub>)) ln(m<sub>0</sub>/m<sub>1</sub>). '
'2) V f/(g C<sub>s</sub>) = 250 × 18/(9,81 × 1,6 × 10⁻⁵) ≈ 2,867 × 10⁷ m ; ln(230/150) ≈ 0,4274 ⇒ <b>R ≈ 12 250 km</b>. '
'3) La distance est proportionnelle à f : × 19/18 ⇒ ≈ 12 930 km, soit <b>+680 km</b> (+5,6 %) : d\'où l\'intérêt des ailettes de bout d\'aile.</p>')}
{ex(8, 5, '<p><b>Domaine de manœuvre d\'un chasseur.</b> Masse 15 t, S = 45,7 m², C<sub>z max</sub> = 1,2 (sans hypersustentateurs), n<sub>max</sub> = 9. '
'1) V<sub>s</sub> (1 g) au niveau de la mer. 2) Vitesse de manœuvre V<sub>A</sub>. 3) À 9 000 m (ρ = 0,467 kg/m³), V<sub>A</sub> en vitesse vraie et en vitesse indiquée. Commenter.</p>',
'<p>1) V<sub>s</sub> = √(2 × 15 000 × 9,81/(1,225 × 45,7 × 1,2)) = √(294 300/67,18) ≈ √4 381 ≈ <b>66,2 m/s (129 kt)</b>. '
'2) V<sub>A</sub> = V<sub>s</sub>√9 = <b>199 m/s (386 kt)</b>. '
'3) En vitesse vraie, V<sub>s</sub> et V<sub>A</sub> sont multipliés par √(1,225/0,467) ≈ 1,62 : V<sub>A</sub> ≈ <b>322 m/s</b> vraie, mais toujours ≈ <b>386 kt indiqués</b>. '
'Le pilote raisonne en vitesse indiquée : les limites aérodynamiques ne bougent pas, alors que la vitesse vraie et le rayon de virage augmentent fortement en altitude.</p>')}
'''

MOD = {'id': 'm5-mecavol', 't': 'Mécanique du vol : polaire, finesse, décrochage, domaine de vol, distance franchissable', 'h': H, 'quiz': [
    q('La finesse est le rapport :', ['portance / traînée', 'poussée / poids', 'traînée / portance', 'vitesse / altitude'], 0, 'f = L/D = Cz/Cx.'),
    q('Avec une finesse de 15, depuis 2 000 m de hauteur, on plane sur environ :', ['30 km', '15 km', '2 km', '133 m'], 0, 'd = f·h = 15 × 2 000 m.'),
    q('La vitesse de décrochage augmente avec la masse :', ['comme √m', 'comme m', 'comme m²', 'elle ne dépend pas de la masse'], 0, 'Vs = √(2mg/(ρSCz max)).'),
    q('En virage à 60°, la vitesse de décrochage est multipliée par :', ['√2 ≈ 1,41', '2', '1,15', '4'], 0, 'n = 2 et Vs varie en √n.'),
    q('À finesse maximale, on a :', ['traînée induite = traînée de forme', 'traînée induite nulle', 'portance nulle', 'Cz maximal'], 0, 'Minimum de Cx/Cz : k·Cz² = Cx0.'),
    q('La traînée induite diminue quand :', ['l\'allongement de l\'aile augmente', 'la masse augmente', 'la vitesse diminue', 'l\'incidence augmente'], 0, 'k = 1/(πλe).'),
    q('Avec l\'altitude, à masse constante, la vitesse INDIQUÉE de décrochage :', ['reste à peu près la même', 'double', 'tend vers zéro', 'diminue fortement'], 0, 'Elle correspond à une pression dynamique donnée.'),
    q('Dans la formule de Bréguet, la distance est proportionnelle à :', ['la finesse', 'la masse au départ', 'la consommation spécifique', 'la surface alaire'], 0, 'R = (V f/(g Cs)) ln(m0/m1).'),
    q('La vitesse de manœuvre VA vaut :', ['Vs·√nmax', 'Vs·nmax', 'Vs/√nmax', '2·Vs'], 0, 'Point d\'intersection de la limite de décrochage et du facteur de charge maximal.'),
    q('La vitesse verticale de montée vaut :', ['(F − D)·V/(mg)', 'F/(mg)', 'D·V', '(F + D)/m'], 0, 'Excès de puissance divisé par le poids.'),
    q('Un planeur moderne a une finesse de l\'ordre de :', ['40 à 60', '5', '10 000', '1'], 0, 'Ordre de grandeur public.'),
    q('Le diagramme V-n représente :', ['les limites de vitesse et de facteur de charge', 'la consommation', 'la polaire des vitesses verticales', 'la trajectoire'], 0, 'C\'est le domaine de vol structural et aérodynamique.'),
]}
