from _aide import ex, vv, defn, fig, T, fl, q

# Schéma : trajectoire d'appontage
S1 = fig(
    '<line x1="40" y1="200" x2="490" y2="200"/><rect x="330" y="186" width="150" height="14"/>' + T(405, 222, 'pont', 'middle', 12) +
    '<line x1="60" y1="80" x2="360" y2="186" stroke-width="2.5"/>' + '<path d="M60,80 l14,-6 l-2,12 z" fill="currentColor"/>' +
    T(70, 70, 'avion, pente 3,5°') + '<path d="M300,186 A60,60 0 0 0 296,166"/>' + T(270, 178, 'γ', 'middle') +
    fl(460, 150, 380, 150) + T(470, 145, 'bateau 25 kt') + fl(150, 120, 230, 120) + T(190, 110, 'vent sur le pont', 'middle', 12),
    'Problème 2 : l\'avion descend vers un pont qui avance. La vitesse d\'approche par rapport au pont dépend du vent et de la vitesse du navire.', 520, 240)

H = f'''
<p>Cette partie rassemble trois <b>problèmes de synthèse</b> de type concours : chacun mélange plusieurs matières, avec des questions de difficulté croissante.
Faites-les sans regarder la correction, au brouillon, en temps limité (environ 1 h par problème), puis comparez. Les données numériques sont pédagogiques
[ESTIMÉ] sauf mention contraire : il s\'agit d\'entraîner le raisonnement, pas de décrire des performances certifiées.</p>
{defn('Méthode pour un problème de concours', '<ol><li>Lire tout l\'énoncé et repérer les questions indépendantes.</li><li>Écrire les hypothèses (référentiel, système, forces).</li>'
'<li>Résoudre en littéral, puis faire l\'application numérique avec les unités du Système international.</li><li>Vérifier l\'homogénéité et l\'ordre de grandeur.</li>'
'<li>Conclure par une phrase qui répond à la question posée.</li></ol>')}

<h3>Problème 1 — Montée et consommation d\'un avion d\'entraînement (mécanique, analyse, chimie)</h3>
<p>Avion de 5 t, poussée maximale au sol 25 kN, supposée proportionnelle à la masse volumique : F(z) = F<sub>0</sub>·σ(z), avec σ(z) = e<sup>−z/H</sup>, H = 9 000 m.
On néglige la traînée devant la poussée dans les questions 1 à 3.</p>
{ex(1, 2, '<p>1) Écrire l\'excès de puissance spécifique et la vitesse verticale à 200 m/s au niveau de la mer.</p>',
'<p>V<sub>z</sub> = (F − D)V/(mg) ≈ F<sub>0</sub>V/(mg) = 25 000 × 200/(5 000 × 9,81) ≈ <b>102 m/s</b> (borne haute, traînée négligée).</p>')}
{ex(2, 3, '<p>2) À vitesse constante, la vitesse verticale suit V<sub>z</sub>(z) = V<sub>z0</sub>e<sup>−z/H</sup>. Établir le temps pour monter de 0 à z, puis l\'altitude maximale atteignable en temps infini.</p>',
'<p>dz/dt = V<sub>z0</sub>e<sup>−z/H</sup> ⇒ e<sup>z/H</sup>dz = V<sub>z0</sub>dt ⇒ <b>t(z) = (H/V<sub>z0</sub>)(e<sup>z/H</sup> − 1)</b>. Le temps croît sans limite : '
'le modèle ne donne pas de plafond, car la traînée a été négligée. Avec la traînée, le plafond est l\'altitude où F = D.</p>')}
{ex(3, 3, '<p>3) Application : temps pour atteindre 9 000 m.</p>',
'<p>t = (9 000/102)(e − 1) ≈ 88,2 × 1,718 ≈ <b>152 s</b>, soit environ 2 min 30 s (valeur trop optimiste, traînée négligée).</p>')}
{ex(4, 4, '<p>4) La consommation spécifique est 2,5 × 10⁻⁵ kg/(N·s) à pleine poussée. Masse de kérosène brûlée pendant la montée de la question 3 (F = F<sub>0</sub>σ). '
'Combustion : C<sub>12</sub>H<sub>26</sub> + 18,5 O<sub>2</sub> → 12 CO<sub>2</sub> + 13 H<sub>2</sub>O. Masse de CO<sub>2</sub> émise (M(C<sub>12</sub>H<sub>26</sub>) = 170 g/mol).</p>',
'<p>Débit = C<sub>s</sub>F<sub>0</sub>σ ; σ = e<sup>−z/H</sup> = V<sub>z</sub>/V<sub>z0</sub> ⇒ dm = C<sub>s</sub>F<sub>0</sub>(V<sub>z</sub>/V<sub>z0</sub>)dt = (C<sub>s</sub>F<sub>0</sub>/V<sub>z0</sub>)dz. '
'm = C<sub>s</sub>F<sub>0</sub>z/V<sub>z0</sub> = 2,5 × 10⁻⁵ × 25 000 × 9 000/102 ≈ <b>55 kg</b>. '
'CO<sub>2</sub> : 12 × 44/170 ≈ 3,11 kg par kg de carburant ⇒ <b>≈ 171 kg de CO₂</b>.</p>')}

<h3>Problème 2 — Approche sur porte-avions (cinématique, trigonométrie, ondes)</h3>
{S1}
<p>Le porte-avions avance à 25 kt face au vent de 10 kt. L\'avion approche à 130 kt de vitesse air, sur une pente de 3,5° par rapport à la surface de la mer, dans l\'axe du pont.</p>
{ex(5, 2, '<p>1) Vitesse de l\'avion par rapport au sol puis par rapport au pont (le vent souffle dans l\'axe, de face).</p>',
'<p>Vent sur le pont : 25 + 10 = 35 kt. Vitesse sol de l\'avion : 130 − 10 = <b>120 kt</b>. Vitesse par rapport au pont : 120 − 25 = <b>95 kt</b> (≈ 48,9 m/s).</p>')}
{ex(6, 3, '<p>2) Vitesse verticale nécessaire pour tenir la pente de 3,5° par rapport à la mer, en ft/min. Puis la pente vue depuis le pont (l\'avion « rattrape » un pont qui fuit).</p>',
'<p>V<sub>z</sub> = 120 kt × tan 3,5° ≈ 61,7 m/s × 0,0612 ≈ 3,78 m/s ≈ <b>744 ft/min</b>. Par rapport au pont : tan γ\' = 3,78/48,9 ≈ 0,0773 ⇒ <b>γ\' ≈ 4,4°</b>. '
'Le dispositif optique d\'appontage est réglé en tenant compte du déplacement du navire.</p>')}
{ex(7, 4, '<p>3) Le radar d\'approche émet à 9,5 GHz. Décalage Doppler mesuré sur l\'avion qui se rapproche du navire à 95 kt ? (onde réfléchie : Δf = 2v f/c)</p>',
'<p>v = 48,9 m/s ; Δf = 2 × 48,9 × 9,5 × 10⁹/(3 × 10⁸) ≈ <b>3,1 kHz</b>.</p>')}
{ex(8, 5, '<p>4) Arrêt par brin : l\'avion de 18 t touche à 95 kt (par rapport au pont) et s\'arrête en 90 m. Décélération moyenne (en g), force moyenne dans le câble, '
'énergie dissipée par le frein du brin. Durée de l\'arrêt.</p>',
'<p>v = 48,9 m/s. a = v²/(2d) = 2 391/180 ≈ <b>13,3 m/s² ≈ 1,35 g</b> ; F = m·a ≈ <b>239 kN</b> ; E = ½mv² ≈ 0,5 × 18 000 × 2 391 ≈ <b>21,5 MJ</b> ; '
't = v/a ≈ <b>3,7 s</b>. Le vent sur le pont réduit l\'énergie à dissiper : à vent nul et navire à l\'arrêt, il faudrait arrêter l\'avion depuis 130 kt, soit presque deux fois plus d\'énergie.</p>')}

<h3>Problème 3 — Fiabilité, algorithme et décision (probabilités, informatique)</h3>
<p>Un calculateur de commandes de vol a un taux de panne constant λ = 10⁻⁴ par heure. On en installe trois en parallèle : le système fonctionne tant qu\'au moins un calculateur fonctionne.</p>
{ex(9, 3, '<p>1) Probabilité qu\'un calculateur tombe en panne pendant un vol de 2 h. 2) Probabilité que les trois tombent en panne (indépendance supposée).</p>',
'<p>1) p = 1 − e<sup>−λt</sup> ≈ λt = <b>2 × 10⁻⁴</b>. 2) p³ = <b>8 × 10⁻¹²</b> par vol : c\'est l\'intérêt de la redondance. L\'hypothèse d\'indépendance est la plus fragile '
'(une même cause, comme un défaut de logiciel ou d\'alimentation, peut toucher les trois : on diversifie les logiciels et les alimentations).</p>')}
{ex(10, 4, '<p>3) Écrire en Python une fonction qui simule N vols et estime la probabilité qu\'au moins deux calculateurs sur trois tombent en panne. Donner la valeur exacte attendue.</p>',
'<pre>import random\ndef estime(N, p=2e-4):\n    k = 0\n    for _ in range(N):\n        pannes = sum(random.random() &lt; p for _ in range(3))\n        if pannes &gt;= 2:\n            k += 1\n    return k / N</pre>'
'<p>Valeur exacte : 3p²(1 − p) + p³ ≈ 3p² ≈ <b>1,2 × 10⁻⁷</b>. Une simulation directe demanderait des milliards de vols pour l\'estimer : '
'pour des événements rares, on calcule plutôt de façon exacte ou on utilise des méthodes d\'échantillonnage préférentiel.</p>')}
'''

MOD = {'id': 'm5-synthese', 't': 'Épreuves de synthèse type concours : trois problèmes corrigés', 'h': H, 'quiz': [
    q('Dans un problème de physique, on fait l\'application numérique :', ['après le calcul littéral', 'avant de poser les hypothèses', 'sans unités', 'jamais'], 0, 'Littéral d\'abord : on peut vérifier l\'homogénéité.'),
    q('Vérifier l\'homogénéité d\'une formule, c\'est vérifier :', ['que les deux membres ont la même dimension', 'que le résultat est positif', 'que la formule est courte', 'que les nombres sont entiers'], 0, 'Analyse dimensionnelle.'),
    q('Navire à 25 kt face à un vent de 10 kt : vent sur le pont ?', ['35 kt', '15 kt', '25 kt', '10 kt'], 0, 'Les deux s\'ajoutent quand le navire remonte le vent.'),
    q('Le décalage Doppler d\'un radar sur une cible qui approche est :', ['positif et proportionnel à la vitesse', 'négatif', 'nul', 'indépendant de la fréquence'], 0, 'Δf = 2vf/c.'),
    q('Une décélération de 13 m/s² correspond à environ :', ['1,3 g', '13 g', '0,13 g', '3 g'], 0, 'g ≈ 9,81 m/s².'),
    q('Trois calculateurs en parallèle, chacun en panne avec la probabilité p, tous en panne avec :', ['p³', '3p', 'p/3', '1 − p'], 0, 'Indépendance supposée.'),
    q('La principale limite du calcul de redondance est :', ['l\'hypothèse d\'indépendance des pannes', 'le nombre de calculateurs', 'la valeur de π', 'la vitesse de l\'avion'], 0, 'Les pannes de cause commune.'),
    q('Brûler 1 kg de kérosène produit environ :', ['3,1 kg de CO₂', '0,3 kg', '31 kg', '1 kg'], 0, 'Le carbone se combine à l\'oxygène de l\'air.'),
    q('L\'énergie cinétique dissipée par le brin d\'arrêt est proportionnelle à :', ['v²', 'v', '√v', '1/v'], 0, '½mv².'),
    q('Pour estimer une probabilité de 10⁻⁷ par simulation directe, il faut :', ['un très grand nombre de tirages (milliards)', '10 tirages', '100 tirages', 'un seul tirage'], 0, 'Événement rare : méthodes exactes ou échantillonnage préférentiel.'),
]}
