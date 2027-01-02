from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : triangle des vitesses
S1 = fig(
    fl(260, 230, 290, 40) + T(298, 60, 'vitesse air (cap, Vp)') +
    fl(290, 40, 250, 40) + T(205, 32, 'vent') +
    fl(260, 230, 250, 42) + T(170, 150, 'vitesse sol (route, Vs)') +
    '<path d="M260,190 A40,40 0 0 1 266,191" />' + T(272, 205, 'dérive'),
    'Triangle des vitesses : vitesse sol = vitesse air + vent (somme de vecteurs). Le pilote oriente le cap pour que la vitesse sol suive la route voulue.', 520, 250)

# Schéma 2 : angles d'attitude
S2 = fig(
    '<line x1="60" y1="200" x2="470" y2="200" stroke-dasharray="5 4"/>' + T(475, 205, 'horizontale') +
    '<g transform="rotate(-12 260 170)"><path d="M140,170 L380,170 L400,160 L380,150 L170,155 Z" stroke-width="2.5"/><path d="M170,155 L150,120 L185,152"/></g>' +
    '<path d="M400,200 A140,140 0 0 0 396,168"/>' + T(410, 185, 'assiette θ (tangage)') +
    T(70, 40, 'Cap ψ : rotation autour de la verticale (lacet)') + T(70, 62, 'Assiette θ : autour de l\'axe des ailes (tangage)') + T(70, 84, 'Inclinaison φ : autour de l\'axe longitudinal (roulis)'),
    'Les trois angles d\'attitude (angles d\'Euler) : cap, assiette, inclinaison. Composer ces rotations, c\'est multiplier des matrices.', 520, 240)

H = f'''
<p>Vecteurs et matrices décrivent tout ce qui a une direction : vitesses, forces, vent, orientation d'un avion dans l'espace.
La centrale inertielle, le pilote automatique et l'affichage tête haute d'un chasseur font en permanence des changements de repère,
c'est-à-dire des produits de matrices.</p>

<h3>1. Vecteurs, produit scalaire, produit vectoriel</h3>
<ul><li>Norme : ‖u‖ = √(x² + y² + z²). Vecteur unitaire : u/‖u‖.</li>
<li><b>Produit scalaire</b> : u·v = xx′ + yy′ + zz′ = ‖u‖‖v‖cos θ. Nul si et seulement si u ⟂ v. Sert à <b>projeter</b> (composante d'un vent sur une piste).</li>
<li><b>Produit vectoriel</b> u ∧ v : perpendiculaire aux deux, de norme ‖u‖‖v‖sin θ (aire du parallélogramme). Sert aux moments (bras de levier) et aux forces magnétiques.</li></ul>
{vv('le vent de travers', '<p>Piste 26 (orientée à 260°), vent du 300° pour 20 kt : l\'angle est de 40°. Composante de face = 20 cos 40° ≈ 15 kt, '
'composante de travers = 20 sin 40° ≈ 13 kt. Chaque avion a un vent de travers maximal démontré : c\'est un produit scalaire que le pilote fait de tête avant chaque atterrissage.</p>')}
{S1}

<h3>2. Matrices et systèmes linéaires</h3>
<p>Une matrice représente une application linéaire. Produit : (AB)<sub>ij</sub> = Σ<sub>k</sub> A<sub>ik</sub>B<sub>kj</sub> (en général AB ≠ BA).
Le <b>déterminant</b> mesure le facteur de changement de volume ; A est inversible si et seulement si det A ≠ 0.
Pour une matrice 2×2 [[a, b], [c, d]] : det = ad − bc et l'inverse vaut (1/det)·[[d, −b], [−c, a]].</p>
<p>Un système linéaire AX = B a une solution unique si det A ≠ 0 : X = A<sup>−1</sup>B. Méthode pratique : pivot de Gauss.</p>

<h3>3. Rotations et changements de repère</h3>
{defn('Rotation plane d\'angle α', '<p>R(α) = [[cos α, −sin α], [sin α, cos α]] ; det R = 1, R<sup>−1</sup> = R(−α) = Rᵀ (matrice orthogonale). '
'Dans l\'espace, l\'attitude d\'un avion s\'obtient en composant trois rotations (cap, assiette, inclinaison) : R = R<sub>ψ</sub>R<sub>θ</sub>R<sub>φ</sub>. L\'ordre compte.</p>')}
{S2}

<h3>4. Valeurs propres et vecteurs propres</h3>
<p>v ≠ 0 est vecteur propre de A pour la valeur propre λ si Av = λv. Les λ sont les racines de det(A − λI) = 0.
Une matrice symétrique réelle se diagonalise dans une base orthonormée : ce sont les <b>axes principaux</b> (d'inertie, de contrainte).
Les modes propres d'un avion (module précédent) sont les valeurs propres de la matrice de ses équations linéarisées.</p>

<h3>5. Géométrie sur la sphère : la route la plus courte</h3>
<p>Le plus court chemin entre deux points de la Terre est un arc de <b>grand cercle</b> (orthodromie). L'angle au centre c entre deux points
(latitudes φ<sub>1</sub>, φ<sub>2</sub>, écart de longitude Δλ) se calcule par la formule de la haversine :
sin²(c/2) = sin²(Δφ/2) + cos φ<sub>1</sub> cos φ<sub>2</sub> sin²(Δλ/2), puis distance = R·c.</p>
{vv('Paris – New York par le nord', '<p>Sur une carte plane, la route Paris – New York semble droite vers l\'ouest ; en réalité l\'orthodromie monte vers le sud de l\'Irlande et Terre-Neuve. '
'Les « tracks » de l\'Atlantique Nord, publiés chaque jour, suivent ces grands cercles en tenant compte du vent.</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Soit u = (3, 4) et v = (1, 2). Calculer ‖u‖, u·v et l\'angle entre u et v.</p>',
'<p>‖u‖ = 5 ; ‖v‖ = √5 ; u·v = 3 + 8 = 11 ; cos θ = 11/(5√5) ≈ 0,984 ⇒ <b>θ ≈ 10,3°</b>.</p>')}
{ex(2, 2, '<p>Vous voulez suivre la route 360° (plein nord) à 120 kt de vitesse air. Le vent vient de l\'est (090°) à 20 kt. '
'Quel cap afficher et quelle sera votre vitesse sol ?</p>',
'<p>Le vent pousse vers l\'ouest : il faut se mettre « dans le vent », cap à droite de la route. sin(correction) = 20/120 ⇒ correction ≈ 9,6°, '
'<b>cap ≈ 010°</b>. La composante de la vitesse air le long de la route vaut 120 cos 9,6° ≈ <b>118 kt</b> : c\'est la vitesse sol (vent purement de travers).</p>')}
{ex(3, 3, '<p>Résoudre le système 2x + y = 5 ; x + 3y = 10 par l\'inverse de la matrice A = [[2, 1], [1, 3]].</p>',
'<p>det A = 6 − 1 = 5 ; A<sup>−1</sup> = (1/5)[[3, −1], [−1, 2]]. X = A<sup>−1</sup>(5, 10) = (1/5)(15 − 10, −5 + 20) = <b>(1, 3)</b>. Vérification : 2 + 3 = 5 ; 1 + 9 = 10.</p>')}
{ex(4, 4, '<p>Trouver les valeurs propres et des vecteurs propres de A = [[2, 1], [1, 2]]. Écrire A = PDP<sup>−1</sup> et calculer A<sup>n</sup>.</p>',
'<p>det(A − λI) = (2 − λ)² − 1 = 0 ⇒ <b>λ = 1 ou λ = 3</b>. λ = 3 : v = (1, 1) ; λ = 1 : v = (1, −1). P = [[1, 1], [1, −1]], D = diag(3, 1). '
'A<sup>n</sup> = P D<sup>n</sup> P<sup>−1</sup> = ½ [[3<sup>n</sup> + 1, 3<sup>n</sup> − 1], [3<sup>n</sup> − 1, 3<sup>n</sup> + 1]]. Les directions propres sont orthogonales : A est symétrique.</p>')}
{ex(5, 5, '<p>Calculer la distance orthodromique entre Paris-CDG (49,0097° N ; 2,5479° E) et New York-JFK (40,6413° N ; 73,7781° O), avec R = 6 371 km, '
'puis le cap initial au départ de CDG. Comparer au cap de la loxodromie (route à cap constant), proche de 265°.</p>',
'<p>Δφ = −8,368°, Δλ = −76,326°. sin²(c/2) = sin²(4,184°) + cos 49,01° cos 40,64° sin²(38,163°) ≈ 0,0053 + 0,4978 × 0,3818 ≈ 0,1954 ⇒ c ≈ 52,46° = 0,9156 rad. '
'<b>Distance ≈ 0,9156 × 6 371 ≈ 5 833 km ≈ 3 150 NM</b>. Cap initial : tan C = sin Δλ cos φ<sub>2</sub> / (cos φ<sub>1</sub> sin φ<sub>2</sub> − sin φ<sub>1</sub> cos φ<sub>2</sub> cos Δλ) '
'⇒ <b>C ≈ 292°</b> : on part vers l\'ouest-nord-ouest, bien plus au nord que la loxodromie, puis le cap tourne vers le sud-ouest en route. '
'(Le simulateur affiche bien 5 834 km au départ de CDG.)</p>')}
'''

MOD = {'id': 'm5-algebre', 't': 'Algèbre linéaire, géométrie et navigation', 'h': H, 'quiz': [
    q('Si u·v = 0 (vecteurs non nuls), alors :', ['u et v sont orthogonaux', 'u et v sont colinéaires', 'u = v', 'u ∧ v = 0'], 0, 'Produit scalaire nul ⇔ cos θ = 0.'),
    q('Le déterminant de [[2, 3], [1, 4]] vaut :', ['5', '11', '8', '−5'], 0, '2 × 4 − 3 × 1 = 5.'),
    q('Une matrice de rotation R vérifie :', ['R⁻¹ = Rᵀ et det R = 1', 'det R = 0', 'R² = 0', 'R = Rᵀ toujours'], 0, 'C\'est une matrice orthogonale directe.'),
    q('Vent de 20 kt à 30° de l\'axe de piste : la composante de travers vaut :', ['10 kt', '17 kt', '20 kt', '0 kt'], 0, '20 × sin 30° = 10 kt.'),
    q('Le plus court chemin entre deux points du globe suit :', ['un arc de grand cercle', 'un parallèle', 'une loxodromie', 'un méridien toujours'], 0, 'L\'orthodromie est un arc de grand cercle.'),
    q('Les valeurs propres de [[3, 0], [0, 5]] sont :', ['3 et 5', '0 et 8', '15', '4 et 4'], 0, 'Matrice diagonale : les coefficients diagonaux.'),
    q('En général, pour deux matrices A et B :', ['AB ≠ BA', 'AB = BA', 'det(AB) = det A + det B', '(AB)⁻¹ = A⁻¹B⁻¹'], 0, 'Le produit matriciel n\'est pas commutatif ; det(AB) = det A × det B.'),
    q('La norme du produit vectoriel u ∧ v vaut :', ['‖u‖‖v‖ sin θ', '‖u‖‖v‖ cos θ', '‖u‖ + ‖v‖', 'u·v'], 0, 'C\'est l\'aire du parallélogramme construit sur u et v.'),
    q('Vitesse air 100 kt plein nord, vent de 20 kt venant du nord : vitesse sol :', ['80 kt', '120 kt', '102 kt', '100 kt'], 0, 'Vent de face : on retranche.'),
    q('Un système AX = B a une solution unique si :', ['det A ≠ 0', 'det A = 0', 'B = 0', 'A est symétrique'], 0, 'A inversible ⇔ det A ≠ 0.'),
]}
