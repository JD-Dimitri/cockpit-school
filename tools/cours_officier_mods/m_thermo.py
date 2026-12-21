from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : turboréacteur (cycle de Brayton)
S1 = fig(
    '<path d="M40,90 L120,70 L300,70 L340,80 L440,95 L440,165 L340,180 L300,190 L120,190 L40,170 Z"/>'
    '<line x1="120" y1="70" x2="120" y2="190" stroke-dasharray="4 4"/><line x1="230" y1="70" x2="230" y2="190" stroke-dasharray="4 4"/><line x1="300" y1="70" x2="300" y2="190" stroke-dasharray="4 4"/><line x1="380" y1="80" x2="380" y2="180" stroke-dasharray="4 4"/>' +
    T(80, 135, 'entrée', 'middle') + T(175, 135, 'compresseur', 'middle') + T(265, 135, 'chambre', 'middle') + T(340, 135, 'turbine', 'middle') + T(412, 135, 'tuyère', 'middle') +
    fl(5, 130, 38, 130) + fl(442, 130, 505, 130) + T(175, 220, '1→2 compression adiabatique', 'middle') + T(300, 240, '2→3 combustion à pression constante · 3→4 détente', 'middle'),
    'Turboréacteur : l\'air est comprimé, chauffé par la combustion, puis détendu dans la turbine (qui entraîne le compresseur) et la tuyère (qui accélère les gaz : poussée).', 520, 250)

# Schéma 2 : diagramme p-V d'un cycle de Brayton
S2 = fig(
    '<line x1="60" y1="220" x2="490" y2="220"/><line x1="60" y1="220" x2="60" y2="20"/>' + T(480, 238, 'V') + T(40, 30, 'p') +
    '<path d="M400,200 C280,170 200,110 150,60" stroke-width="2.5"/><line x1="150" y1="60" x2="300" y2="60" stroke-width="2.5"/>'
    '<path d="M300,60 C340,120 400,165 470,190" stroke-width="2.5"/><line x1="470" y1="200" x2="400" y2="200" stroke-width="2.5"/>' +
    T(405, 215, '1') + T(140, 55, '2') + T(305, 55, '3') + T(475, 192, '4') + T(225, 50, 'apport de chaleur', 'middle') + T(200, 150, 'travail du cycle = aire'),
    'Cycle de Brayton idéal (deux adiabatiques, deux isobares) : l\'aire du cycle est le travail récupéré.', 520, 245)

H = f'''
<p>La thermodynamique explique le moteur (transformer de la chaleur en travail), la pressurisation de la cabine, le givrage et la
formation des nuages. Les deux principes fixent ce qui est possible : rien ne se crée (premier principe), et une partie de la chaleur est
forcément perdue (second principe).</p>

<h3>1. Gaz parfait</h3>
{defn('Équation d\'état', '<p>pV = nRT, avec R = 8,314 J·mol⁻¹·K⁻¹, T en kelvins (T = θ + 273,15). Par unité de masse : p = ρrT, r = R/M = 287 J·kg⁻¹·K⁻¹ pour l\'air.</p>')}
<ul><li>Énergie interne d'un gaz parfait : ne dépend que de T (ΔU = n·C<sub>v</sub>·ΔT). Enthalpie H = U + pV.</li>
<li>Capacités : C<sub>p</sub> − C<sub>v</sub> = R (Mayer) ; γ = C<sub>p</sub>/C<sub>v</sub> = 1,4 pour l'air.</li></ul>

<h3>2. Premier principe et transformations</h3>
<p>ΔU = W + Q (travail et chaleur reçus). Transformations usuelles :</p>
<ul><li>isotherme (T constante) : pV = constante ;</li>
<li><b>adiabatique réversible</b> (sans échange de chaleur) : pV<sup>γ</sup> = constante, soit T·p<sup>(1−γ)/γ</sup> = constante. Comprimer chauffe, détendre refroidit ;</li>
<li>isobare : Q = ΔH ; isochore : Q = ΔU.</li></ul>
{vv('pourquoi l\'air refroidit en montant', '<p>Une masse d\'air qui s\'élève se détend presque sans échange de chaleur : elle se refroidit d\'environ 1 °C par 100 m (air sec). '
'Quand elle atteint son point de rosée, la vapeur condense : le nuage se forme. La même détente explique le brouillard instantané dans une cabine qui perd sa pressurisation.</p>')}

<h3>3. Second principe et rendement</h3>
<p>Un moteur reçoit Q<sub>c</sub> d'une source chaude, rend Q<sub>f</sub> à une source froide et fournit W = Q<sub>c</sub> − Q<sub>f</sub>.
Son rendement η = W/Q<sub>c</sub> est limité par celui de <b>Carnot</b> : η ≤ 1 − T<sub>f</sub>/T<sub>c</sub>. L'entropie d'un système isolé ne peut que croître.</p>
{S1}
<p><b>Cycle de Brayton</b> (turbines à gaz) : compression adiabatique, combustion à pression constante, détente adiabatique, rejet à pression constante.
Rendement idéal : η = 1 − 1/π<sup>(γ−1)/γ</sup>, où π est le taux de compression. D'où la course aux taux de compression élevés (environ 40 à 50 sur les moteurs récents [ESTIMÉ]).</p>
{S2}

<h3>4. Poussée d'un réacteur</h3>
<p>Bilan de quantité de mouvement sur l'air traversant le moteur : F ≈ ṁ(V<sub>s</sub> − V<sub>e</sub>) (débit massique ṁ, vitesses d'entrée et de sortie).
Rendement propulsif η<sub>p</sub> = 2/(1 + V<sub>s</sub>/V<sub>e</sub>) : il vaut mieux accélérer <b>beaucoup d'air un peu</b> que peu d'air beaucoup. C'est le principe du turbofan à grand taux de dilution des avions de ligne ;
le chasseur choisit un faible taux de dilution et la post-combustion (réinjection de carburant après la turbine) pour la poussée maximale, au prix d'une forte consommation.</p>

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Un pneu est gonflé à 14 bar (pression absolue) à 15 °C. Après un freinage, l\'air du pneu atteint 90 °C, à volume constant. Nouvelle pression ?</p>',
'<p>À volume et quantité constants : p/T constant. p<sub>2</sub> = 14 × 363,15/288,15 ≈ <b>17,6 bar</b>. Penser en kelvins ! D\'où les bouchons fusibles des roues et le gonflage à l\'azote, sec et non comburant.</p>')}
{ex(2, 2, '<p>L\'air entre dans un compresseur à 250 K et en sort comprimé 30 fois, de façon adiabatique réversible (γ = 1,4). Température de sortie ?</p>',
'<p>T<sub>2</sub> = T<sub>1</sub>·π<sup>(γ−1)/γ</sup> = 250 × 30<sup>0,2857</sup> = 250 × 2,643 ≈ <b>661 K (388 °C)</b>, avant toute combustion.</p>')}
{ex(3, 3, '<p>Calculer le rendement idéal d\'un cycle de Brayton de taux de compression 30. Le comparer au rendement de Carnot entre 1 700 K (entrée turbine) et 250 K.</p>',
'<p>η<sub>B</sub> = 1 − 30<sup>−0,2857</sup> = 1 − 0,378 ≈ <b>62 %</b>. η<sub>Carnot</sub> = 1 − 250/1 700 ≈ <b>85 %</b>. Le cycle de Brayton reste en dessous de Carnot '
'(chaleur apportée à pression constante, pas à la température maximale) ; les pertes réelles abaissent encore le rendement.</p>')}
{ex(4, 4, '<p>Un réacteur avale 100 kg/s d\'air à 230 m/s (vitesse de vol) et l\'éjecte à 600 m/s. Calculer la poussée (en négligeant le débit de carburant et le terme de pression) et le rendement propulsif. '
'Comment augmenter ce rendement à poussée égale ?</p>',
'<p>F = 100 × (600 − 230) = <b>37 kN</b>. η<sub>p</sub> = 2/(1 + 600/230) ≈ <b>55 %</b>. À poussée égale, accélérer un débit plus grand avec un écart de vitesse plus petit : '
'par exemple 300 kg/s accélérés de 230 à 353 m/s donnent la même poussée avec η<sub>p</sub> ≈ 79 %. C\'est la soufflante du turbofan.</p>')}
{ex(5, 5, '<p><b>Pressurisation.</b> La cabine est maintenue à l\'altitude-pression de 8 000 ft (752,6 hPa) quand l\'avion vole au FL410 (178,7 hPa). '
'1) Force exercée sur une porte de 1,0 m × 1,9 m. 2) En cas de décompression rapide, l\'air de la cabine (22 °C) se détend jusqu\'à la pression extérieure de façon adiabatique. '
'Température atteinte et conséquence visible ? 3) Pourquoi les masques à oxygène tombent-ils ?</p>',
'<p>1) Δp = 752,6 − 178,7 = 573,9 hPa = 57 390 Pa ; F = 57 390 × 1,9 ≈ <b>109 kN</b>, soit le poids d\'environ 11 tonnes : les portes s\'ouvrent vers l\'intérieur ou sont bouchonnées. '
'2) T<sub>2</sub> = 295 × (178,7/752,6)<sup>0,2857</sup> ≈ <b>196 K (−77 °C)</b> pendant un court instant : l\'humidité condense en <b>brouillard</b>. '
'3) À 41 000 ft, la pression partielle d\'oxygène est trop faible : le temps de conscience utile n\'est que de quelques secondes à quelques dizaines de secondes. '
'Masques immédiatement, puis descente d\'urgence vers 10 000 ft (voir le scénario « dépressurisation » du simulateur).</p>')}
'''

MOD = {'id': 'm5-thermo', 't': 'Thermodynamique : gaz parfait, principes, moteurs, pressurisation', 'h': H, 'quiz': [
    q('Dans pV = nRT, la température s\'exprime en :', ['kelvins', 'degrés Celsius', 'degrés Fahrenheit', 'joules'], 0, 'Toujours en température absolue.'),
    q('Une compression adiabatique d\'un gaz :', ['l\'échauffe', 'le refroidit', 'garde T constante', 'le liquéfie toujours'], 0, 'Le travail reçu augmente l\'énergie interne.'),
    q('Le rendement de Carnot entre 600 K et 300 K vaut :', ['50 %', '100 %', '30 %', '200 %'], 0, '1 − 300/600.'),
    q('Pour l\'air, γ = Cp/Cv vaut environ :', ['1,4', '1,0', '1,67', '2'], 0, 'Gaz diatomique.'),
    q('La poussée d\'un réacteur vaut environ :', ['ṁ (Vs − Ve)', 'ṁ Vs²', 'p × S', 'ṁ g'], 0, 'Variation de quantité de mouvement de l\'air.'),
    q('Le rendement propulsif est meilleur quand :', ['la vitesse d\'éjection est proche de la vitesse de vol', 'la vitesse d\'éjection est très grande', 'le débit est faible', 'la post-combustion est allumée'], 0, 'ηp = 2/(1 + Vs/Ve).'),
    q('Le premier principe s\'écrit :', ['ΔU = W + Q', 'ΔS ≥ 0', 'pV = nRT', 'η = 1 − Tf/Tc'], 0, 'Conservation de l\'énergie.'),
    q('Le rendement idéal du cycle de Brayton augmente avec :', ['le taux de compression', 'la masse de l\'avion', 'la vitesse du son', 'la surface alaire'], 0, 'η = 1 − π^(−(γ−1)/γ).'),
    q('Lors d\'une décompression rapide, la cabine se remplit de brouillard parce que :', ['la détente refroidit l\'air sous son point de rosée', 'de la fumée apparaît', 'le carburant s\'évapore', 'les masques dégagent de la vapeur'], 0, 'Détente adiabatique brutale.'),
    q('La post-combustion :', ['augmente la poussée au prix d\'une forte consommation', 'réduit la consommation', 'refroidit la turbine', 'sert au démarrage'], 0, 'Carburant brûlé après la turbine, dans le canal d\'éjection.'),
]}
