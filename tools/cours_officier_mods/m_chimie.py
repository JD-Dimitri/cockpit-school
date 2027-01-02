from _aide import ex, vv, defn, fig, T, fl, q

# Schéma : bilan de la combustion
S1 = fig(
    '<rect x="40" y="80" width="120" height="70" rx="10"/>' + T(100, 112, 'carburant', 'middle') + T(100, 132, '1 kg', 'middle') +
    '<rect x="40" y="170" width="120" height="50" rx="10"/>' + T(100, 200, 'air ≈ 15 kg', 'middle') +
    fl(165, 120, 225, 140) + fl(165, 195, 225, 160) +
    '<circle cx="270" cy="150" r="42"/>' + T(270, 146, 'combustion', 'middle') + T(270, 166, '≈ 43 MJ', 'middle') +
    fl(315, 140, 370, 100) + fl(315, 160, 370, 200) + fl(312, 150, 370, 150) +
    T(378, 104, 'CO₂ ≈ 3,16 kg') + T(378, 155, 'H₂O ≈ 1,2 kg') + T(378, 205, 'N₂, chaleur, NOx…'),
    'Bilan approché de la combustion d\'un kilogramme de kérosène : environ 15 kg d\'air, 43 MJ de chaleur, 3,16 kg de CO₂ [RÉFÉRENCÉ OACI pour le CO₂].', 520, 250)

H = f'''
<p>Le carburant est une énergie chimique ; la combustion la libère. La chimie fixe la quantité d'air nécessaire, l'énergie disponible,
les émissions, et elle explique aussi les batteries, la corrosion et les générateurs d'oxygène des masques passagers.</p>

<h3>1. Quantité de matière</h3>
<ul><li>Une mole contient N<sub>A</sub> = 6,022 × 10<sup>23</sup> entités. n = m/M (masse / masse molaire). Masses molaires : H 1,008 ; C 12,011 ; N 14,007 ; O 15,999 g/mol.</li>
<li>Gaz parfait : volume molaire ≈ 24,1 L/mol à 20 °C et 1 atm (22,4 L/mol à 0 °C).</li>
<li>Une équation de réaction se <b>pondère</b> : mêmes nombres d'atomes de chaque élément de part et d'autre. Les coefficients donnent les proportions en moles.</li></ul>

<h3>2. Combustion du kérosène</h3>
<p>Le kérosène (Jet A-1) est un mélange d'hydrocarbures ; on le modélise souvent par le dodécane C<sub>12</sub>H<sub>26</sub> [modèle d'exercice] :</p>
{defn('Équation de combustion complète', '<p>2 C<sub>12</sub>H<sub>26</sub> + 37 O<sub>2</sub> → 24 CO<sub>2</sub> + 26 H<sub>2</sub>O. '
'Le rapport air / carburant stœchiométrique vaut environ 15 en masse. Le pouvoir calorifique inférieur du kérosène est d\'environ 43 MJ/kg [RÉFÉRENCÉ].</p>')}
{S1}
<p>Dans un turboréacteur, la combustion se fait avec un large excès d'air (la majeure partie de l'air sert à refroidir et à diluer), ce qui protège la turbine.</p>
{vv('le CO₂ d\'un vol', '<p>Les compagnies et l\'OACI calculent les émissions avec un facteur fixe de 3,16 kg de CO₂ par kg de carburant brûlé [RÉFÉRENCÉ]. '
'Chaque kilogramme emporté en trop coûte du carburant pour être transporté : c\'est pourquoi on calcule le carburant au plus juste (avec les réserves réglementaires).</p>')}

<h3>3. Thermochimie</h3>
<p>Enthalpie de réaction Δ<sub>r</sub>H : négative pour une réaction exothermique. Loi de Hess : Δ<sub>r</sub>H = Σ Δ<sub>f</sub>H(produits) − Σ Δ<sub>f</sub>H(réactifs).
L'énergie libérée par kilogramme (énergie massique) compare les sources d'énergie : kérosène ≈ 43 MJ/kg, batterie lithium-ion ≈ 0,9 MJ/kg (≈ 250 W·h/kg) [ESTIMÉ, ordre de grandeur actuel].</p>

<h3>4. Oxydoréduction</h3>
<p>Un oxydant capte des électrons, un réducteur en cède. Une pile ou une batterie sépare les deux demi-réactions et fait passer les électrons par le circuit extérieur.
La <b>corrosion</b> est une oxydation non désirée (aluminium et acier des structures) : inspections et traitements de surface la combattent.</p>
{vv('les masques à oxygène des passagers', '<p>Dans beaucoup d\'avions, l\'oxygène des masques passagers vient d\'un générateur chimique : du chlorate de sodium qui se décompose en chauffant '
'(2 NaClO<sub>3</sub> → 2 NaCl + 3 O<sub>2</sub>). La réaction est très exothermique : une odeur de brûlé est normale. Mal transportés, ces générateurs sont dangereux '
'(accident du vol ValuJet 592 en 1996 [RÉFÉRENCÉ NTSB]).</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Masse molaire du CO<sub>2</sub> ? Combien de moles dans 88 g ?</p>',
'<p>M = 12,011 + 2 × 15,999 ≈ <b>44,0 g/mol</b> ; n = 88/44 = <b>2 mol</b>.</p>')}
{ex(2, 2, '<p>Pondérer la combustion complète du dodécane C<sub>12</sub>H<sub>26</sub>. Quelle masse de CO<sub>2</sub> produit 1 kg de dodécane ?</p>',
'<p>C<sub>12</sub>H<sub>26</sub> + 18,5 O<sub>2</sub> → 12 CO<sub>2</sub> + 13 H<sub>2</sub>O (soit 2 C<sub>12</sub>H<sub>26</sub> + 37 O<sub>2</sub> → 24 CO<sub>2</sub> + 26 H<sub>2</sub>O). '
'M(C<sub>12</sub>H<sub>26</sub>) ≈ 170,3 g/mol ; 1 kg = 5,87 mol → 70,4 mol de CO<sub>2</sub> × 44,0 g ≈ <b>3,10 kg</b>. Proche du facteur réglementaire 3,16 (le vrai kérosène est un peu plus riche en carbone).</p>')}
{ex(3, 3, '<p>Un vol consomme 18 200 kg de carburant et transporte 180 passagers. Émissions de CO<sub>2</sub> totales et par passager (facteur 3,16) ?</p>',
'<p>18 200 × 3,16 ≈ <b>57,5 t de CO<sub>2</sub></b> ; par passager ≈ <b>320 kg</b>.</p>')}
{ex(4, 4, '<p>Comparer l\'énergie utile tirée d\'1 kg de kérosène (43 MJ/kg, rendement global du moteur 35 %) à celle d\'1 kg de batterie (250 W·h/kg, rendement de la chaîne électrique 90 %). '
'Conclusion pour l\'avion électrique ?</p>',
'<p>Kérosène : 43 × 0,35 ≈ <b>15 MJ</b> utiles. Batterie : 250 W·h = 0,9 MJ, × 0,9 ≈ <b>0,81 MJ</b> utiles. Rapport ≈ <b>18</b>. '
'De plus, la batterie ne s\'allège pas en vol, contrairement au réservoir. D\'où des avions électriques aujourd\'hui limités aux petits appareils et aux courtes distances.</p>')}
{ex(5, 5, '<p>Un passager a besoin d\'environ 3 L/min d\'oxygène pendant 15 min (20 °C, 1 atm) [hypothèse d\'exercice]. Quelle masse de chlorate de sodium (M = 106,44 g/mol) faut-il dans le générateur ? '
'Pourquoi la boîte devient-elle très chaude ?</p>',
'<p>V = 45 L ; n(O<sub>2</sub>) = pV/RT = 101 325 × 0,045/(8,314 × 293,15) ≈ <b>1,87 mol</b>. D\'après 2 NaClO<sub>3</sub> → 3 O<sub>2</sub> : n(NaClO<sub>3</sub>) = 2/3 × 1,87 ≈ 1,25 mol, '
'soit <b>≈ 133 g</b>. La décomposition est entretenue par une petite combustion (amorçage) et elle est exothermique : la paroi chauffe fortement, d\'où les consignes de ne pas toucher le générateur.</p>')}
'''

MOD = {'id': 'm5-chimie', 't': 'Chimie : combustion, énergie, oxydoréduction', 'h': H, 'quiz': [
    q('La masse molaire de l\'eau H₂O vaut environ :', ['18 g/mol', '16 g/mol', '10 g/mol', '20 g/mol'], 0, '2 × 1 + 16.'),
    q('Brûler 1 kg de kérosène produit environ :', ['3,16 kg de CO₂', '1 kg de CO₂', '0,3 kg de CO₂', '10 kg de CO₂'], 0, 'Facteur OACI : le carbone se combine à l\'oxygène de l\'air.'),
    q('Le pouvoir calorifique du kérosène est d\'environ :', ['43 MJ/kg', '4,3 MJ/kg', '430 MJ/kg', '0,9 MJ/kg'], 0, 'Ordre de grandeur des carburants hydrocarbonés.'),
    q('Une réaction exothermique a une enthalpie :', ['négative', 'positive', 'nulle', 'infinie'], 0, 'Elle libère de la chaleur.'),
    q('Un oxydant :', ['capte des électrons', 'cède des électrons', 'ne réagit pas', 'est toujours un métal'], 0, 'Définition.'),
    q('Le rapport air / carburant stœchiométrique du kérosène est d\'environ :', ['15', '1,5', '150', '0,15'], 0, 'Environ 15 kg d\'air par kg de carburant.'),
    q('Un générateur chimique d\'oxygène fonctionne par :', ['décomposition d\'un chlorate', 'électrolyse de l\'eau', 'compression de l\'air', 'liquéfaction'], 0, 'NaClO₃ → NaCl + O₂, réaction exothermique.'),
    q('Le volume molaire d\'un gaz à 20 °C et 1 atm est d\'environ :', ['24 L', '2,4 L', '240 L', '12 L'], 0, 'RT/p ≈ 0,0241 m³.'),
    q('L\'énergie massique d\'une batterie lithium-ion actuelle est d\'environ :', ['0,9 MJ/kg', '43 MJ/kg', '9 MJ/kg', '0,09 MJ/kg'], 0, '≈ 250 W·h/kg.'),
    q('La corrosion d\'une structure métallique est :', ['une oxydation', 'une réduction', 'une fusion', 'une évaporation'], 0, 'Le métal cède des électrons.'),
]}
