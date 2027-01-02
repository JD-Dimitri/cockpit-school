from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : profil de température de l'atmosphère type
S1 = fig(
    '<line x1="70" y1="230" x2="480" y2="230"/><line x1="70" y1="230" x2="70" y2="15"/>' + T(475, 250, 'température (°C)', 'end') + T(78, 22, 'altitude (km)') +
    '<path d="M400,230 L180,110 L180,60" stroke-width="2.5"/>' + '<path d="M180,60 L215,20" stroke-width="2.5"/>' +
    '<line x1="70" y1="110" x2="480" y2="110" stroke-dasharray="5 5"/>' + T(300, 104, 'tropopause ≈ 11 km, −56,5 °C') +
    T(400, 222, '+15 °C', 'middle', 12) + T(62, 114, '11', 'end', 12) + T(62, 64, '20', 'end', 12) + T(62, 234, '0', 'end', 12) +
    T(300, 175, 'troposphère : −6,5 °C/km') + T(195, 85, 'stratosphère : température constante puis en hausse'),
    'Atmosphère type OACI [RÉFÉRENCÉ] : la température baisse de 6,5 °C par kilomètre jusqu\'à la tropopause, puis reste à −56,5 °C jusqu\'à 20 km.', 520, 260)

# Schéma 2 : stabilité d'une particule
S2 = fig(
    '<line x1="60" y1="230" x2="480" y2="230"/><line x1="60" y1="230" x2="60" y2="20"/>' + T(475, 250, 'température', 'end') + T(68, 28, 'altitude') +
    '<path d="M420,225 L150,30" stroke-width="2.5"/>' + T(160, 60, 'particule sèche : −9,8 °C/km') +
    '<path d="M420,225 L300,30" stroke-width="2.5" stroke-dasharray="7 5"/>' + T(310, 40, 'air ambiant (exemple stable)') +
    '<circle cx="230" cy="90" r="6" fill="currentColor"/>' + T(240, 108, 'la particule soulevée est plus froide que l\'air autour : elle redescend', 'start', 12),
    'Stabilité : une particule d\'air soulevée se refroidit (détente adiabatique). Si elle devient plus froide que l\'air ambiant, elle redescend : l\'atmosphère est stable.', 520, 260)

H = f'''
<p>Le pilote évolue dans un fluide dont la pression, la température et l\'humidité changent avec l\'altitude et le temps. La physique de l\'atmosphère
explique les performances (densité), les instruments (altimètre barométrique), les nuages, les orages, le givrage et la turbulence.</p>

<h3>1. L\'atmosphère type</h3>
{defn('Atmosphère type OACI (ISA)', '<p>Au niveau de la mer : 1 013,25 hPa, +15 °C, 1,225 kg/m³. Gradient de température −6,5 °C/km jusqu\'à 11 km (tropopause, −56,5 °C), '
'puis température constante jusqu\'à 20 km [RÉFÉRENCÉ OACI, Doc 7488].</p>')}
{S1}
<p><b>Équilibre hydrostatique</b> : dp/dz = −ρg. Avec la loi des gaz parfaits p = ρRT (R = 287 J/(kg·K) pour l\'air) :
dp/p = −g dz/(RT). À température constante, la pression décroît exponentiellement : p = p<sub>0</sub>e<sup>−z/H</sup>, H = RT/g ≈ 8,4 km à 15 °C (« hauteur d\'échelle »).
En troposphère, T = T<sub>0</sub> − Lz donne p = p<sub>0</sub>(1 − Lz/T<sub>0</sub>)<sup>g/(RL)</sup>, avec g/(RL) ≈ 5,256.</p>
<p>Règle pratique : près du sol, la pression baisse d\'environ <b>1 hPa par 27 ft (8,3 m)</b>.</p>

<h3>2. L\'altimètre et ses pièges</h3>
<ul><li>L\'altimètre est un baromètre gradué selon l\'atmosphère type. Il faut caler la pression de référence : QNH (altitude au-dessus de la mer), 1013 (niveaux de vol).</li>
<li>Par air plus froid que l\'atmosphère type, l\'avion est <b>plus bas</b> que ce qu\'indique l\'altimètre (l\'air froid est plus dense, les surfaces isobares sont plus basses) :
« du chaud vers le froid, attention en bas ».</li></ul>

<h3>3. Stabilité, humidité, nuages</h3>
<p>Une particule qui monte se détend sans échange de chaleur (transformation adiabatique) : elle se refroidit de <b>9,8 °C/km</b> si elle est sèche
(Γ<sub>s</sub> = g/c<sub>p</sub>), d\'environ 4 à 7 °C/km si elle est saturée (la condensation libère de la chaleur latente).</p>
{S2}
<ul><li>Si le gradient réel de l\'air est plus faible que celui de la particule, l\'atmosphère est <b>stable</b> (nuages en couches, air calme, brouillard possible).</li>
<li>S\'il est plus fort, elle est <b>instable</b> (cumulus, cumulonimbus, averses, turbulence).</li>
<li>Base des cumulus (formule d\'Espy) : h ≈ 125 × (T − T<sub>d</sub>) mètres, T<sub>d</sub> étant le point de rosée.</li></ul>
{vv('le givrage', '<p>Entre 0 °C et −20 °C environ, les nuages contiennent de l\'eau liquide surfondue qui gèle instantanément au contact de l\'avion. '
'La glace déforme le profil, augmente la traînée et la vitesse de décrochage. C\'est pourquoi les procédures imposent l\'antigivrage dès que la température est '
'inférieure à environ +10 °C en air humide (valeur propre à chaque avion, dans son manuel).</p>')}

<h3>4. Le vent</h3>
<p>Le vent naît des différences de pression. Loin du sol, la force de pression équilibre la force de Coriolis : c\'est le <b>vent géostrophique</b>,
parallèle aux isobares, de vitesse V = (1/(ρf))·|∇p|, avec f = 2Ω sin(latitude) (Ω = 7,29 × 10⁻⁵ rad/s). Dans l\'hémisphère Nord, dos au vent, les basses pressions sont à gauche (loi de Buys-Ballot).
Les courants-jets (jet streams) soufflent vers 10 km à plus de 100 kt : traverser l\'Atlantique vers l\'est est plus court en temps.</p>
{vv('le vol transatlantique', '<p>Les routes transatlantiques organisées (« NAT tracks ») sont recalculées deux fois par jour pour profiter du courant-jet vers l\'est '
'et l\'éviter vers l\'ouest. Un vent de face de 100 kt sur 7 h représente 700 NM de plus à parcourir dans la masse d\'air.</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Température de l\'atmosphère type à 3 000 m, à 9 000 m et à 12 000 m ?</p>',
'<p>15 − 6,5 × 3 = <b>−4,5 °C</b> ; 15 − 6,5 × 9 = <b>−43,5 °C</b> ; au-dessus de 11 km : <b>−56,5 °C</b>.</p>')}
{ex(2, 1, '<p>Au sol, la température est de 24 °C et le point de rosée de 16 °C. Hauteur probable de la base des cumulus ?</p>',
'<p>h ≈ 125 × (24 − 16) = <b>1 000 m</b> (environ 3 300 ft).</p>')}
{ex(3, 2, '<p>Calculer la masse volumique de l\'air à 11 km dans l\'atmosphère type (p = 226,3 hPa, T = 216,65 K) et le rapport à la valeur au sol. Conséquence pour un réacteur ?</p>',
'<p>ρ = p/(RT) = 22 630/(287 × 216,65) ≈ <b>0,364 kg/m³</b>, soit <b>29,7 %</b> de 1,225. Un réacteur avale une masse d\'air moindre : sa poussée maximale diminue fortement avec l\'altitude.</p>')}
{ex(4, 2, '<p>Démontrer la loi p = p<sub>0</sub>e<sup>−z/H</sup> pour une atmosphère isotherme et calculer H à −20 °C.</p>',
'<p>dp/dz = −ρg = −pg/(RT) ⇒ dp/p = −dz/H avec H = RT/g ⇒ ln(p/p<sub>0</sub>) = −z/H. À 253 K : H = 287 × 253/9,81 ≈ <b>7,4 km</b>.</p>')}
{ex(5, 3, '<p>Un avion vole avec l\'altimètre calé au QNH et indique 3 000 ft. La température est inférieure de 20 °C à l\'atmosphère type sur toute la couche. '
'Correction approximative (règle : 4 % de la hauteur par 10 °C d\'écart) ? Pourquoi est-ce dangereux en montagne ?</p>',
'<p>Écart 20 °C ⇒ 8 % ⇒ 240 ft : l\'avion est à environ <b>2 760 ft</b>. Les altitudes minimales de sécurité sont calculées pour l\'altitude vraie : '
'par grand froid, on peut se croire au-dessus d\'un relief en étant 240 ft plus bas. Les procédures imposent des corrections de température.</p>')}
{ex(6, 4, '<p>Vent géostrophique à 45° N : les isobares sont espacées de 4 hPa tous les 300 km, ρ = 1,0 kg/m³. Calculer la vitesse du vent en kt.</p>',
'<p>f = 2 × 7,29 × 10⁻⁵ × sin 45° ≈ 1,03 × 10⁻⁴ s⁻¹ ; |∇p| = 400/300 000 ≈ 1,33 × 10⁻³ Pa/m ; V = 1,33 × 10⁻³/(1,0 × 1,03 × 10⁻⁴) ≈ <b>12,9 m/s ≈ 25 kt</b>.</p>')}
{ex(7, 4, '<p>Établir le gradient adiabatique sec Γ = g/c<sub>p</sub> (c<sub>p</sub> = 1 005 J/(kg·K)) à partir du premier principe pour une particule en équilibre de pression avec l\'air ambiant.</p>',
'<p>Premier principe pour une transformation adiabatique : c<sub>p</sub>dT − dp/ρ = 0. Équilibre hydrostatique de l\'ambiant : dp = −ρg dz. '
'D\'où c<sub>p</sub>dT = −g dz ⇒ <b>dT/dz = −g/c<sub>p</sub> = −9,76 × 10⁻³ K/m ≈ −9,8 °C/km</b>.</p>')}
{ex(8, 5, '<p><b>Orage et turbulence.</b> Une particule saturée monte dans un cumulonimbus. À 5 km, elle est 4 °C plus chaude que l\'air ambiant (−17,5 °C). '
'1) Accélération verticale initiale (poussée d\'Archimède : a ≈ g·ΔT/T). 2) Si cet écart se maintenait sur 3 km, vitesse verticale atteinte (énergie, sans frottement). Conclure.</p>',
'<p>1) T ambiant = 255,65 K : a ≈ 9,81 × 4/255,65 ≈ <b>0,15 m/s²</b>. 2) v² = 2 a d = 2 × 0,15 × 3 000 ≈ 920 ⇒ <b>v ≈ 30 m/s</b> (près de 6 000 ft/min). '
'Les frottements et le mélange réduisent cette valeur, mais les courants ascendants dépassent couramment 20 m/s dans un cumulonimbus : '
'c\'est pourquoi on les contourne largement (souvent 20 NM) plutôt que de les traverser.</p>')}
'''

MOD = {'id': 'm5-atmo', 't': 'Physique de l\'atmosphère et météorologie : pression, stabilité, nuages, vent', 'h': H, 'quiz': [
    q('Dans l\'atmosphère type, la température au niveau de la mer est de :', ['+15 °C', '0 °C', '+20 °C', '−56,5 °C'], 0, 'OACI : 15 °C, 1 013,25 hPa.'),
    q('Le gradient de température de l\'atmosphère type en troposphère est de :', ['−6,5 °C/km', '−9,8 °C/km', '−2 °C/km', '+6,5 °C/km'], 0, '−2 °C par 1 000 ft environ.'),
    q('La tropopause de l\'atmosphère type est vers :', ['11 km', '3 km', '30 km', '100 km'], 0, '36 089 ft.'),
    q('Près du sol, 1 hPa correspond à environ :', ['27 ft', '270 ft', '3 ft', '1 000 ft'], 0, 'Environ 8,3 m.'),
    q('Par air plus froid que l\'atmosphère type, l\'avion est :', ['plus bas que l\'indication de l\'altimètre', 'plus haut', 'exactement à l\'altitude affichée', 'en atmosphère instable'], 0, 'Air froid plus dense : isobares abaissées.'),
    q('Le gradient adiabatique sec vaut environ :', ['9,8 °C/km', '6,5 °C/km', '2 °C/km', '0 °C/km'], 0, 'g/cp.'),
    q('Une atmosphère instable favorise :', ['les cumulus et les orages', 'le brouillard de rayonnement', 'les nuages en couches minces', 'l\'absence de turbulence'], 0, 'Les particules soulevées continuent de monter.'),
    q('Dans l\'hémisphère Nord, dos au vent, les basses pressions sont :', ['à gauche', 'à droite', 'devant', 'derrière'], 0, 'Loi de Buys-Ballot.'),
    q('Le vent géostrophique est :', ['parallèle aux isobares', 'perpendiculaire aux isobares', 'toujours nul en altitude', 'dirigé vers les basses pressions'], 0, 'Équilibre pression-Coriolis.'),
    q('Le givrage le plus fréquent se produit en nuage entre :', ['0 °C et −20 °C environ', '+10 °C et +20 °C', '−40 °C et −60 °C', 'au-dessus de 0 °C seulement'], 0, 'Eau surfondue.'),
    q('La formule d\'Espy donne la base des cumulus :', ['h ≈ 125 × (T − Td) m', 'h ≈ 1 000 × T m', 'h ≈ T/Td km', 'h ≈ 8,4 km'], 0, 'Écart température − point de rosée.'),
    q('La masse volumique de l\'air à 11 km vaut environ :', ['30 % de celle au sol', '90 %', '5 %', 'la même'], 0, '0,364 contre 1,225 kg/m³.'),
]}
