from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : tangente en un point (sens géométrique de la dérivée)
S1 = fig(
    '<line x1="40" y1="220" x2="500" y2="220"/><line x1="60" y1="240" x2="60" y2="20"/>'
    '<path d="M70,210 Q200,200 290,140 T480,40" stroke-width="2.5"/>'
    '<line x1="180" y1="208" x2="420" y2="75" stroke-dasharray="6 4"/>'
    '<circle cx="290" cy="140" r="5" fill="currentColor"/>' + T(298, 160, 'A (a ; f(a))') +
    T(425, 72, 'tangente : pente f′(a)') + T(470, 236, 'x') + T(68, 30, 'y') + T(110, 200, 'courbe de f'),
    'La dérivée f′(a) est la pente de la tangente à la courbe au point d\'abscisse a.')

# Schéma 2 : petits angles, sin x et tan x proches de x
S2 = fig(
    '<line x1="40" y1="200" x2="480" y2="200"/><line x1="60" y1="220" x2="60" y2="20"/>'
    '<line x1="60" y1="200" x2="440" y2="40" stroke-dasharray="6 4"/>' + T(445, 40, 'y = x') +
    '<path d="M60,200 C170,154 260,118 330,98 S430,72 470,66" stroke-width="2.5"/>' + T(400, 98, 'y = sin x') +
    '<line x1="170" y1="190" x2="170" y2="210"/>' + T(170, 228, '0,2 rad ≈ 11°', 'middle') +
    T(70, 30, 'y') + T(470, 216, 'x (rad)'),
    'Pour un petit angle exprimé en radians, sin x ≈ tan x ≈ x : l\'écart reste inférieur à 1,5 % jusqu\'à 0,2 rad (environ 11°).')

H = f'''
<p>L'analyse est l'outil qui relie une grandeur à sa variation : vitesse et position, pente et altitude, consommation et masse.
Au concours comme au poste de pilotage, on s'en sert pour <b>approcher</b> (petits angles, développements limités),
<b>optimiser</b> (meilleure finesse, consommation minimale) et <b>estimer</b> sans calculatrice.</p>

<h3>1. Limites et continuité</h3>
<p>On dit que f(x) tend vers L quand x tend vers a si f(x) peut être rendu aussi proche de L que l'on veut, pourvu que x soit assez
proche de a. Une fonction est <b>continue</b> en a si sa limite en a vaut f(a) : sa courbe se trace « sans lever le crayon ».</p>
<ul><li>Limites usuelles : sin x / x → 1 quand x → 0 ; (1 + x)<sup>n</sup> − 1 ≈ n·x ; e<sup>x</sup> croît plus vite que toute puissance de x ;
ln x croît moins vite que toute puissance positive de x.</li>
<li>Formes indéterminées (0/0, ∞/∞, ∞ − ∞) : on factorise par le terme dominant ou on utilise un développement limité.</li></ul>

<h3>2. Dérivée : taux de variation instantané</h3>
{defn('Définition', '<p>f′(a) = lim<sub>h→0</sub> [f(a + h) − f(a)] / h, si cette limite existe et est finie. '
'L\'équation de la tangente en a est y = f(a) + f′(a)(x − a).</p>')}
{S1}
<table><tr><th>Fonction</th><th>Dérivée</th><th>Fonction</th><th>Dérivée</th></tr>
<tr><td>x<sup>n</sup></td><td>n·x<sup>n−1</sup></td><td>e<sup>u</sup></td><td>u′·e<sup>u</sup></td></tr>
<tr><td>sin x</td><td>cos x</td><td>ln u</td><td>u′ / u</td></tr>
<tr><td>cos x</td><td>−sin x</td><td>u·v</td><td>u′v + uv′</td></tr>
<tr><td>tan x</td><td>1 + tan² x</td><td>u / v</td><td>(u′v − uv′) / v²</td></tr>
<tr><td>√x</td><td>1 / (2√x)</td><td>g(u(x))</td><td>u′(x)·g′(u(x))</td></tr></table>
<p><b>Sens de variation</b> : si f′ &gt; 0 sur un intervalle, f y est croissante ; un extremum intérieur annule f′
(condition nécessaire, pas suffisante : x³ a une dérivée nulle en 0 sans extremum).</p>

<h3>3. Développements limités : remplacer une fonction par un polynôme</h3>
<p>Près de 0, une fonction régulière s'approche par son polynôme de Taylor :
f(x) = f(0) + f′(0)x + f″(0)x²/2 + … + f<sup>(n)</sup>(0)x<sup>n</sup>/n! + o(x<sup>n</sup>).</p>
<ul><li>e<sup>x</sup> = 1 + x + x²/2 + x³/6 + o(x³)</li>
<li>sin x = x − x³/6 + o(x³) ; cos x = 1 − x²/2 + o(x²) ; tan x = x + x³/3 + o(x³)</li>
<li>ln(1 + x) = x − x²/2 + o(x²) ; (1 + x)<sup>α</sup> = 1 + αx + α(α − 1)x²/2 + o(x²)</li></ul>
{S2}
{vv('la règle du « 1 sur 60 »', '<p>En navigation, un écart latéral de 1 NM après 60 NM parcourus correspond à un écart de route d\'environ 1°. '
'C\'est l\'approximation tan α ≈ α : 1/60 rad = 0,955°. Le pilote corrige donc de tête son cap sans trigonométrie. '
'Même idée pour la pente : descendre de 3° revient à perdre environ 300 ft par nautique (car 3/60 × 6 076 ft ≈ 304 ft).</p>')}

<h3>4. Étude de fonction et optimisation</h3>
<p>Méthode : domaine, limites aux bornes, dérivée, signe de la dérivée, tableau de variations, valeurs remarquables.
Un maximum ou un minimum se trouve là où la dérivée change de signe. En physique, beaucoup de grandeurs optimales viennent d'un
<b>équilibre entre deux termes</b> qui varient en sens contraire : la traînée d'un avion en est l'exemple type
(traînée de forme qui croît comme V², traînée induite qui décroît comme 1/V²).</p>
{vv('la vitesse de finesse maximale', '<p>Moteur arrêté, l\'avion plane le plus loin à la vitesse de finesse maximale. Cette vitesse sort d\'un calcul de minimum : '
'c\'est l\'exercice 5. Les manuels de vol donnent cette vitesse (« best glide ») ; un planeur de compétition dépasse 50 de finesse, '
'un avion de ligne est vers 15 à 20 [ESTIMÉ].</p>')}

<h3>5. Méthode au concours</h3>
<ul><li>Écrire l'hypothèse (x petit, fonction dérivable) avant d'utiliser une approximation.</li>
<li>Vérifier l'homogénéité (les unités) et le signe ; contrôler un cas limite.</li>
<li>Donner un ordre de grandeur avant le calcul exact : il détecte les erreurs de puissance de 10.</li></ul>

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Soit f(x) = 3x² − 5x + 2. Calculer f′(x), puis l\'équation de la tangente au point d\'abscisse 1.</p>',
'<p>f′(x) = 6x − 5. En x = 1 : f(1) = 3 − 5 + 2 = 0 et f′(1) = 1. Tangente : y = 0 + 1·(x − 1), soit <b>y = x − 1</b>.</p>')}
{ex(2, 2, '<p>Un avion s\'écarte de 1 NM de sa route après 60 NM. Calculer l\'angle exact d\'écart (en degrés) et l\'erreur relative commise '
'avec la règle « 1 sur 60 = 1° ».</p>',
'<p>Angle exact : arctan(1/60) = 0,955°. Avec tan(1°) = 0,017 455 et 1/60 = 0,016 667, l\'erreur relative sur la tangente vaut '
'(0,017 455 − 0,016 667) / 0,017 455 ≈ <b>4,5 %</b>. Pour un écart de cap de 1°, la règle est donc largement suffisante en vol.</p>')}
{ex(3, 3, '<p>Un observateur est à la hauteur h au-dessus d\'une Terre sphérique de rayon R = 6 371 km. '
'Montrer que la distance de l\'horizon vaut d = √(2Rh + h²). À l\'aide d\'un développement limité de √(1 + u), donner une approximation '
'de d au deuxième ordre, puis calculer d pour h = 10 km.</p>',
'<p>Le rayon vers le point d\'horizon est perpendiculaire à la ligne de visée (tangente) : (R + h)² = R² + d², d\'où d² = 2Rh + h². '
'Alors d = √(2Rh)·√(1 + h/(2R)) ≈ √(2Rh)·(1 + h/(4R)). Pour h = 10 km : √(2 × 6 371 × 10) = 356,96 km ; correction 1 + 10/25 484 = 1,000 39 ; '
'<b>d ≈ 357,1 km</b>. Le terme correctif est minuscule : √(2Rh) suffit pour un avion. (La réfraction atmosphérique allonge un peu la portée réelle.)</p>')}
{ex(4, 4, '<p>La polaire d\'un avion est modélisée par Cx = Cx<sub>0</sub> + k·Cz², avec Cx<sub>0</sub> = 0,020 et k = 0,045. '
'La finesse est f = Cz / Cx. Déterminer Cz qui maximise f, puis f<sub>max</sub>. Quelle distance peut-on espérer planer depuis 10 000 m, sans vent ?</p>',
'<p>f(Cz) = Cz / (Cx<sub>0</sub> + kCz²). Dérivée : f′ = (Cx<sub>0</sub> − kCz²) / (Cx<sub>0</sub> + kCz²)², nulle pour '
'<b>Cz* = √(Cx<sub>0</sub>/k) = 0,667</b> ; f′ passe de positive à négative : c\'est un maximum. À cet optimum la traînée induite égale la traînée de forme. '
'f<sub>max</sub> = 1 / (2√(k·Cx<sub>0</sub>)) = 1 / (2 × 0,03) = <b>16,7</b>. Distance de plané ≈ 16,7 × 10 km ≈ <b>167 km</b> (vent nul, finesse constante).</p>')}
{ex(5, 5, '<p>En vol horizontal, la portance égale le poids W et la traînée s\'écrit D(V) = A·V² + B/V², avec A = ½ρSCx<sub>0</sub> et '
'B = 2kW²/(ρS). 1) Trouver la vitesse V* qui minimise D et montrer que D<sub>min</sub> = W / f<sub>max</sub>. '
'2) Application : masse 60 t (g = 9,81 m/s²), ρ = 0,38 kg/m³, S = 122,6 m², Cx<sub>0</sub> = 0,020, k = 0,045.</p>',
'<p>1) D′(V) = 2AV − 2B/V³ = 0 ⇔ V<sup>4</sup> = B/A ⇔ <b>V* = (B/A)<sup>1/4</sup></b> (D′ change de signe de − à + : minimum). '
'D<sub>min</sub> = A·√(B/A) + B/√(B/A) = 2√(AB) = 2√(½ρSCx<sub>0</sub> × 2kW²/(ρS)) = 2W√(kCx<sub>0</sub>) = <b>W / f<sub>max</sub></b>. '
'2) W = 588 600 N ; A = 0,466 ; B = 6,69 × 10<sup>8</sup> ; V* = (1,437 × 10<sup>9</sup>)<sup>1/4</sup> ≈ <b>194,7 m/s ≈ 378 kt</b> (vitesse vraie) ; '
'D<sub>min</sub> = 588 600 / 16,67 ≈ <b>35,3 kN</b>. C\'est la poussée minimale à fournir pour tenir le palier à cette altitude.</p>')}
'''

MOD = {'id': 'm5-analyse', 't': 'Analyse : limites, dérivées, développements limités, optimisation', 'h': H, 'quiz': [
    q('La dérivée de f(x) = x³ − 4x est :', ['3x² − 4', '3x² − 4x', 'x² − 4', '3x − 4'], 0, '(x³)′ = 3x² et (4x)′ = 4.'),
    q('Quelle est la dérivée de sin(2x) ?', ['2cos(2x)', 'cos(2x)', '−2cos(2x)', '2sin(2x)'], 0, 'Dérivée d\'une composée : u′·cos u avec u = 2x, u′ = 2.'),
    q('Au voisinage de 0, cos x ≈', ['1 − x²/2', '1 − x', 'x', '1 + x²/2'], 0, 'Développement limité à l\'ordre 2 : cos x = 1 − x²/2 + o(x²).'),
    q('1/60 de radian vaut environ :', ['0,95°', '1,5°', '0,6°', '3,4°'], 0, '1 rad = 57,3°, donc 1/60 rad = 0,955° : c\'est la règle « 1 sur 60 ».'),
    q('Si f′ s\'annule en a et passe du positif au négatif, f admet en a :', ['un maximum local', 'un minimum local', 'un point d\'inflexion', 'une asymptote'], 0, 'f croît avant a et décroît après : maximum.'),
    q('Pour une polaire Cx = Cx₀ + kCz², la finesse est maximale quand :', ['la traînée induite égale la traînée de forme', 'Cz = 0', 'Cx = 2Cx₀ + Cz', 'la vitesse est maximale'], 0, 'Au maximum, kCz² = Cx₀ : les deux traînées sont égales.'),
    q('Une pente de descente de 3° fait perdre environ :', ['300 ft par NM', '30 ft par NM', '3 000 ft par NM', '100 ft par NM'], 0, '3/60 × 6 076 ft ≈ 304 ft par nautique.'),
    q('Avec une finesse de 15, depuis 2 000 m, sans vent, on plane environ :', ['30 km', '15 km', '3 km', '133 m'], 0, 'Distance = finesse × hauteur = 15 × 2 km.'),
    q('lim (sin x)/x quand x → 0 vaut :', ['1', '0', '+∞', 'elle n\'existe pas'], 0, 'Limite fondamentale, conséquence de sin x ≈ x.'),
    q('La distance de l\'horizon depuis 10 km d\'altitude (R = 6 371 km) est d\'environ :', ['357 km', '36 km', '1 130 km', '113 km'], 0, 'd ≈ √(2Rh) = √(127 420) km ≈ 357 km.'),
]}
