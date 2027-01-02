from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : sonde de Pitot et prise statique
S1 = fig(
    '<path d="M120,120 L420,120 L420,150 L120,150 Z"/><path d="M60,135 L120,128 L120,142 Z"/>' +
    fl(10, 135, 55, 135) + T(10, 120, 'écoulement V') +
    '<line x1="250" y1="120" x2="250" y2="100"/><circle cx="250" cy="96" r="4"/>' + T(258, 92, 'prise statique : p') +
    T(62, 170, 'orifice frontal : pression totale p + ½ρV²') +
    '<path d="M420,135 L470,135 L470,60 L440,60"/>' + T(380, 50, 'anémomètre : ½ρV² = pt − p') ,
    'Le tube de Pitot mesure la pression totale, la prise statique la pression ambiante. Leur différence, la pression dynamique ½ρV², donne la vitesse indiquée.', 520, 200)

# Schéma 2 : profil et écoulement
S2 = fig(
    '<path d="M90,140 C140,95 260,85 430,132 C300,140 180,150 90,140 Z" stroke-width="2.5"/>' +
    '<path d="M30,110 C120,60 300,60 490,110" stroke-dasharray="6 4"/><path d="M30,165 C140,160 300,155 490,140" stroke-dasharray="6 4"/>' +
    fl(260, 100, 260, 40) + T(268, 45, 'portance (dépression sur l\'extrados)') + fl(430, 135, 480, 135) + T(440, 125, 'traînée') +
    '<line x1="40" y1="150" x2="480" y2="128" stroke-dasharray="2 4"/>' + T(60, 190, 'α : incidence (angle entre la corde et l\'écoulement)'),
    'Profil d\'aile : l\'air accélère sur l\'extrados, la pression y baisse ; la portance vaut ½ρSV²Cz.', 520, 210)

H = f'''
<p>L'avion vole dans un fluide : l'air. Sa pression mesure l'altitude, sa vitesse relative donne la portance et la traînée, sa température
fixe la vitesse du son. Ce module relie la statique des fluides aux instruments de bord, puis la dynamique des fluides à l'aérodynamique.</p>

<h3>1. Statique des fluides et atmosphère</h3>
{defn('Loi fondamentale de l\'hydrostatique', '<p>dp/dz = −ρg : la pression diminue quand on monte. Pour un fluide de masse volumique constante : p(z) = p<sub>0</sub> − ρgz. '
'Dans l\'air, ρ dépend de p et T (gaz parfait ρ = p/(rT), r = 287 J·kg⁻¹·K⁻¹) : la pression décroît à peu près exponentiellement.</p>')}
<p><b>Atmosphère type OACI</b> [RÉFÉRENCÉ] : au niveau de la mer 1 013,25 hPa, 15 °C, 1,225 kg/m³ ; température en baisse de 6,5 °C par km jusqu'à 11 km (tropopause), puis −56,5 °C constante jusqu'à 20 km.
Près du sol, 1 hPa correspond à environ 8,3 m (27 ft) : c'est la base du calage altimétrique (QNH, QFE, 1013).</p>
{vv('« du chaud vers le froid, gare en dessous »', '<p>L\'altimètre est un baromètre gradué en altitude selon l\'atmosphère type. Si l\'on vole vers une zone de basse pression sans recaler, '
'l\'altimètre indique plus haut que la réalité : l\'avion est plus bas que prévu. Même erreur par grand froid (air plus dense, couches plus tassées) : '
'les altitudes minimales des approches sont corrigées en hiver.</p>')}

<h3>2. Dynamique : continuité et Bernoulli</h3>
<ul><li><b>Conservation du débit</b> (fluide incompressible) : S<sub>1</sub>v<sub>1</sub> = S<sub>2</sub>v<sub>2</sub>. Un rétrécissement accélère l'écoulement.</li>
<li><b>Bernoulli</b> (fluide parfait, incompressible, régime permanent, le long d'une ligne de courant) : p + ½ρv² + ρgz = constante.</li></ul>
{S1}
<p>Vitesses : la <b>vitesse indiquée</b> (IAS) mesure ½ρV² ; la <b>vitesse vraie</b> (TAS) est la vitesse par rapport à l'air : TAS ≈ IAS·√(ρ<sub>0</sub>/ρ).
En altitude, à vitesse indiquée égale, l'avion va beaucoup plus vite par rapport à l'air (et au sol).</p>

<h3>3. Portance, traînée, nombres sans dimension</h3>
<p>L = ½ρSV²C<sub>z</sub> ; D = ½ρSV²C<sub>x</sub>. C<sub>z</sub> croît avec l'incidence α jusqu'au <b>décrochage</b> (C<sub>z max</sub>), où l'écoulement décolle de l'extrados.
Vitesse de décrochage : V<sub>s</sub> = √(2mg/(ρSC<sub>z max</sub>)), multipliée par √n en virage.</p>
{S2}
<ul><li><b>Reynolds</b> Re = ρVL/μ : rapport inertie / viscosité (≈ 10<sup>6</sup> à 10<sup>8</sup> pour une aile) ; il gouverne la couche limite.</li>
<li><b>Mach</b> M = V/a, avec a = √(γrT) (γ = 1,4) : la vitesse du son ne dépend que de la température. Au-delà de M ≈ 0,3 la compressibilité compte ; vers M 0,8 des ondes de choc apparaissent sur l'aile.</li></ul>
{vv('le « coffin corner »', '<p>En très haute altitude, la vitesse de décrochage (qui croît quand ρ diminue) se rapproche du Mach maximal autorisé : la marge entre les deux se resserre. '
'C\'est une des raisons du plafond des avions de ligne vers 41 000 ft ; un chasseur, plus puissant et conçu pour le supersonique, monte plus haut.</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>En prenant ρ = 1,225 kg/m³ constante, quelle différence de pression entre le sol et 1 000 m ? Comparer à l\'atmosphère type (898,7 hPa à 1 000 m).</p>',
'<p>Δp = ρgh = 1,225 × 9,81 × 1 000 ≈ 12 000 Pa = <b>120 hPa</b>. Atmosphère type : 1 013,25 − 898,7 ≈ 114,5 hPa. L\'écart vient de la baisse de ρ avec l\'altitude.</p>')}
{ex(2, 2, '<p>Un anémomètre mesure une pression dynamique de 1 500 Pa. Vitesse au niveau de la mer (ρ = 1,225) ? Même mesure en altitude où ρ = 0,90 : vitesse indiquée et vitesse vraie ?</p>',
'<p>V = √(2 × 1 500 / 1,225) ≈ <b>49,5 m/s ≈ 96 kt</b>. En altitude, l\'anémomètre (étalonné avec ρ<sub>0</sub>) indique toujours 96 kt, mais la vitesse vraie vaut '
'√(2 × 1 500 / 0,90) ≈ <b>57,7 m/s ≈ 112 kt</b>. La portance ne dépend que de ½ρV² : on vole « à la vitesse indiquée ».</p>')}
{ex(3, 3, '<p>Avion de 1 050 kg, surface alaire 16,2 m², C<sub>z max</sub> = 1,6. Vitesse de décrochage au niveau de la mer, puis en virage à 45°.</p>',
'<p>V<sub>s</sub> = √(2 × 10 300 / (1,225 × 16,2 × 1,6)) ≈ <b>25,5 m/s ≈ 49,5 kt</b>. À 45°, n = √2 : V<sub>s</sub>·√n = 49,5 × 1,189 ≈ <b>58,9 kt</b>. '
'D\'où le danger du virage serré à basse vitesse, en dernier virage avant l\'atterrissage.</p>')}
{ex(4, 4, '<p>Avion de ligne au FL350 (10 668 m), atmosphère type, Mach 0,78. Calculer la température, la vitesse du son, la vitesse vraie, puis la vitesse équivalente '
'V<sub>e</sub> = V√(ρ/ρ<sub>0</sub>), sachant que la pression y vaut 238 hPa.</p>',
'<p>T = 288,15 − 6,5 × 10,668 ≈ <b>218,8 K (−54,3 °C)</b>. a = √(1,4 × 287 × 218,8) ≈ <b>296,5 m/s (576 kt)</b>. V = 0,78a ≈ <b>231 m/s ≈ 450 kt</b>. '
'ρ = p/(rT) = 23 842/(287 × 218,8) ≈ 0,380 kg/m³ ; V<sub>e</sub> = 231 × √(0,380/1,225) ≈ 128,8 m/s ≈ <b>250 kt</b>. '
'La vitesse indiquée (environ 260 à 270 kt avec la correction de compressibilité) est bien plus faible que la vitesse vraie : c\'est normal en altitude.</p>')}
{ex(5, 5, '<p><b>Venturi et givrage du carburateur.</b> L\'air entre dans le venturi d\'un carburateur à 30 m/s ; la section y est divisée par 2. '
'1) Vitesse au col et chute de pression (ρ = 1,225, Bernoulli). 2) Si l\'on traite l\'air comme un gaz qui se détend sans échange de chaleur, la chute de température vaut '
'ΔT = (v<sub>2</sub>² − v<sub>1</sub>²)/(2c<sub>p</sub>), avec c<sub>p</sub> = 1 005 J·kg⁻¹·K⁻¹. Calculer ΔT. 3) Le givrage du carburateur survient pourtant jusqu\'à +25 °C extérieur. Pourquoi ?</p>',
'<p>1) Continuité : v<sub>2</sub> = 2v<sub>1</sub> = <b>60 m/s</b> ; Δp = ½ρ(v<sub>2</sub>² − v<sub>1</sub>²) = 0,5 × 1,225 × 2 700 ≈ <b>1 650 Pa</b>. '
'2) ΔT = 2 700/2 010 ≈ <b>1,3 K</b> seulement. 3) L\'essentiel du refroidissement vient de l\'<b>évaporation du carburant</b> (chaleur latente), qui peut abaisser la température '
'de plusieurs dizaines de degrés, sous 0 °C si l\'air est humide : la glace bouche le venturi. D\'où le réchauffage carburateur des moteurs à pistons.</p>')}
'''

MOD = {'id': 'm5-fluides', 't': 'Fluides et aérodynamique : pression, Bernoulli, portance, Mach', 'h': H, 'quiz': [
    q('Au niveau de la mer en atmosphère type, la pression vaut :', ['1 013,25 hPa', '1 000 hPa', '760 hPa', '1 225 hPa'], 0, 'Valeur de référence OACI.'),
    q('La température de l\'atmosphère type décroît de :', ['6,5 °C par km jusqu\'à 11 km', '1 °C par km', '10 °C par km', '2 °C par 100 m'], 0, 'Environ 2 °C par 1 000 ft.'),
    q('Le tube de Pitot mesure :', ['la pression totale', 'la température', 'la pression statique seule', 'l\'incidence'], 0, 'Pression statique + pression dynamique.'),
    q('Si la section d\'un tube est divisée par 3, la vitesse (incompressible) est :', ['multipliée par 3', 'divisée par 3', 'inchangée', 'multipliée par 9'], 0, 'S·v constant.'),
    q('La portance est proportionnelle à :', ['ρ S V² Cz', 'ρ V', 'S/V²', 'm g V'], 0, 'L = ½ρSV²Cz.'),
    q('La vitesse du son dépend :', ['de la température', 'de la pression seule', 'de l\'altitude seule, pas de T', 'de la vitesse de l\'avion'], 0, 'a = √(γrT).'),
    q('À vitesse indiquée constante, en montant, la vitesse vraie :', ['augmente', 'diminue', 'reste égale', 'devient nulle'], 0, 'TAS ≈ IAS·√(ρ₀/ρ) et ρ diminue.'),
    q('En virage à 60°, la vitesse de décrochage est multipliée par :', ['√2 ≈ 1,41', '2', '1,15', '4'], 0, 'Vs·√n avec n = 2.'),
    q('Le nombre de Reynolds compare :', ['inertie et viscosité', 'vitesse et son', 'pression et température', 'portance et traînée'], 0, 'Re = ρVL/μ.'),
    q('Le givrage du carburateur vient surtout :', ['de l\'évaporation du carburant', 'du frottement de l\'air', 'du soleil', 'de la pression d\'huile'], 0, 'La chaleur latente de vaporisation refroidit fortement le venturi.'),
]}
