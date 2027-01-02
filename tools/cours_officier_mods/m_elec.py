from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : circuit simple et lois de Kirchhoff
S1 = fig(
    '<line x1="80" y1="60" x2="80" y2="200"/><line x1="66" y1="120" x2="94" y2="120" stroke-width="3"/><line x1="72" y1="132" x2="88" y2="132"/>' +
    T(30, 130, 'E') + '<line x1="80" y1="60" x2="440" y2="60"/><line x1="80" y1="200" x2="440" y2="200"/>'
    '<rect x="200" y="50" width="60" height="20"/>' + T(230, 40, 'R₁', 'middle') +
    '<line x1="330" y1="60" x2="330" y2="200"/><rect x="320" y="110" width="20" height="50"/>' + T(300, 140, 'R₂', 'end') +
    '<line x1="440" y1="60" x2="440" y2="200"/><rect x="430" y="110" width="20" height="50"/>' + T(460, 140, 'R₃') +
    fl(110, 60, 160, 60) + T(130, 50, 'I', 'middle') + T(260, 235, 'nœud : I = I₂ + I₃   ·   maille : E = R₁I + R₂I₂', 'middle'),
    'Lois de Kirchhoff : la somme des courants entrant dans un nœud est nulle ; la somme des tensions le long d\'une maille est nulle.', 520, 250)

# Schéma 2 : principe du radar
S2 = fig(
    '<path d="M60,200 L60,150 L90,130"/><path d="M70,120 Q110,110 115,150" stroke-width="2.5"/>' + T(40, 225, 'antenne') +
    '<path d="M130,120 Q140,135 130,150"/><path d="M160,110 Q175,135 160,160"/><path d="M190,100 Q210,135 190,170"/>' +
    '<path d="M400,120 L470,135 L400,150 L415,135 Z" stroke-width="2.5"/>' + T(420, 175, 'cible', 'middle') +
    fl(220, 125, 380, 125) + fl(380, 145, 220, 145) + T(300, 115, 'impulsion', 'middle') + T(300, 168, 'écho, retard Δt', 'middle') +
    T(300, 215, 'distance d = c·Δt / 2', 'middle'),
    'Radar : une impulsion part à la vitesse de la lumière, l\'écho revient après Δt. La distance est c·Δt/2 (aller et retour).', 520, 240)

H = f'''
<p>Un avion moderne est un réseau électrique volant : commandes de vol électriques, calculateurs, radar, radios, dégivrage, éclairage.
Comprendre circuits, puissance et induction, c'est comprendre les pannes électriques (et leurs procédures de délestage) et les capteurs
qui « voient » à travers la nuit et les nuages.</p>

<h3>1. Circuits en courant continu</h3>
<ul><li>Loi d'Ohm : U = RI. Puissance : P = UI = RI² = U²/R. Énergie : E = P·t (en joules, ou en W·h).</li>
<li>Résistances en série : R = ΣR<sub>i</sub> ; en parallèle : 1/R = Σ1/R<sub>i</sub>.</li>
<li>Lois de Kirchhoff : nœuds (conservation de la charge) et mailles (conservation de l'énergie).</li></ul>
{S1}
{vv('le délestage', '<p>Après la perte des générateurs, l\'avion vit sur batterie : énergie limitée (en A·h). La procédure coupe les équipements non essentiels '
'(« délestage ») pour garder les instruments et radios vitaux le temps de rejoindre un terrain. On calcule l\'autonomie comme dans l\'exercice 2. '
'Valeurs usuelles des réseaux de bord : 28 V continu et 115 V alternatif à 400 Hz [RÉFÉRENCÉ].</p>')}

<h3>2. Condensateurs, bobines et régimes transitoires</h3>
<p>Condensateur : q = Cu, i = C du/dt, énergie ½Cu². Bobine : u = L di/dt, énergie ½Li². Circuits RC et RL : premier ordre, constante de temps RC ou L/R
(voir le module Équations différentielles). Circuit RLC : oscillateur électrique, pulsation propre ω<sub>0</sub> = 1/√(LC) ; c'est le cœur des filtres et de l'accord des radios.</p>

<h3>3. Magnétisme et induction</h3>
{defn('Loi de Faraday', '<p>Une variation du flux magnétique Φ à travers un circuit y crée une force électromotrice e = −dΦ/dt. '
'Spire de surface S tournant à ω dans un champ B : e(t) = NBSω sin(ωt). C\'est le principe de l\'alternateur ; le transformateur en dérive (U<sub>2</sub>/U<sub>1</sub> = N<sub>2</sub>/N<sub>1</sub>).</p>')}
<p>Force de Laplace sur un conducteur : F = I·L ∧ B (moteurs électriques, actionneurs). Le champ magnétique terrestre oriente le compas, mais il est déformé par les masses
métalliques et les courants du bord : d'où la carte de déviation à côté du compas de secours.</p>

<h3>4. Ondes électromagnétiques et radar</h3>
<p>Une onde électromagnétique se propage à c ≈ 3,00 × 10<sup>8</sup> m/s ; longueur d'onde λ = c/f. VHF aviation : 118 à 137 MHz (λ ≈ 2,3 m), portée limitée à la ligne de vue.
Le radar mesure une distance par un temps de vol, une direction par l'orientation de l'antenne et une vitesse radiale par effet Doppler (module Ondes).</p>
{S2}
{vv('voir dans la nuit et les nuages', '<p>Le radar météo d\'un avion de ligne repère les gouttes d\'eau des orages ; le radar d\'un chasseur moderne (antenne active à balayage électronique) '
'suit plusieurs cibles à la fois, sans pièce mobile, en changeant la phase de centaines de petits émetteurs.</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Une lampe de 14 W est alimentée en 28 V continu. Courant consommé et résistance de la lampe ?</p>',
'<p>I = P/U = 14/28 = <b>0,5 A</b> ; R = U/I = <b>56 Ω</b>.</p>')}
{ex(2, 2, '<p>Une batterie de 24 V et 40 A·h alimente seule les équipements essentiels, qui consomment 600 W. Autonomie théorique ? Pourquoi l\'autonomie réelle est-elle plus courte ?</p>',
'<p>I = 600/24 = 25 A ; autonomie = 40/25 = <b>1,6 h ≈ 1 h 36 min</b>. En réalité, la capacité baisse au froid, avec l\'âge de la batterie et pour un fort courant de décharge, '
'et la tension chute en fin de décharge : on prend une marge importante et on se pose au plus tôt.</p>')}
{ex(3, 3, '<p>Un alternateur simplifié : 10 spires de 50 cm² tournent dans un champ de 0,4 T à la fréquence de 400 Hz. Force électromotrice maximale et efficace ? '
'Pourquoi les avions utilisent-ils 400 Hz plutôt que 50 Hz ?</p>',
'<p>ω = 2π × 400 ≈ 2 513 rad/s ; E<sub>max</sub> = NBSω = 10 × 0,4 × 0,005 × 2 513 ≈ <b>50,3 V</b> ; E<sub>eff</sub> = E<sub>max</sub>/√2 ≈ <b>35,5 V</b>. '
'À tension égale, une fréquence plus élevée permet des transformateurs et des machines plus <b>légers</b> (moins de fer pour le même flux) : précieux en vol.</p>')}
{ex(4, 4, '<p>L\'écho d\'un radar revient 400 µs après l\'émission. Distance de la cible (en km et en NM) ? Avec des impulsions de 1 µs, quelle est la plus petite séparation en distance entre deux cibles distinguables ?</p>',
'<p>d = cΔt/2 = 3 × 10<sup>8</sup> × 400 × 10<sup>−6</sup>/2 = <b>60 km ≈ 32,4 NM</b>. Résolution : cτ/2 = 3 × 10<sup>8</sup> × 10<sup>−6</sup>/2 = <b>150 m</b> : deux avions plus proches que cela en distance forment un seul écho (sauf traitement par compression d\'impulsion).</p>')}
{ex(5, 5, '<p>On transporte 10 kW sur un câble de résistance totale 0,05 Ω. Calculer le courant et les pertes par effet Joule si l\'on distribue en 28 V, en 115 V puis en 270 V. Conclusion pour la conception des avions récents ?</p>',
'<p>I = P/U et pertes = RI². 28 V : I ≈ 357 A, pertes ≈ <b>6,4 kW</b> (absurde : plus de la moitié de la puissance). 115 V : I ≈ 87 A, pertes ≈ <b>378 W</b>. '
'270 V : I ≈ 37 A, pertes ≈ <b>69 W</b>. Les pertes varient comme 1/U² : monter la tension permet des câbles plus fins et plus légers. Les avions « plus électriques » '
'récents distribuent donc une partie de leur puissance sous tension élevée.</p>')}
'''

MOD = {'id': 'm5-elec', 't': 'Électricité et électromagnétisme : réseaux de bord, induction, radar', 'h': H, 'quiz': [
    q('La puissance dissipée dans une résistance R parcourue par I vaut :', ['RI²', 'RI', 'R/I', 'R²I'], 0, 'Effet Joule.'),
    q('Deux résistances de 10 Ω en parallèle équivalent à :', ['5 Ω', '20 Ω', '10 Ω', '100 Ω'], 0, '1/R = 1/10 + 1/10.'),
    q('La loi de Faraday relie la force électromotrice à :', ['la variation du flux magnétique', 'la résistance', 'la température', 'la capacité'], 0, 'e = −dΦ/dt.'),
    q('Le réseau alternatif usuel des avions est :', ['115 V, 400 Hz', '230 V, 50 Hz', '12 V, 60 Hz', '28 V, 400 Hz alternatif'], 0, 'Fréquence élevée : matériel plus léger.'),
    q('Un écho radar revient après 100 µs : la cible est à :', ['15 km', '30 km', '1,5 km', '150 km'], 0, 'c × 100 µs / 2 = 15 km.'),
    q('La longueur d\'onde d\'une onde de 120 MHz est d\'environ :', ['2,5 m', '25 cm', '25 m', '2,5 km'], 0, 'λ = 3 × 10⁸ / 1,2 × 10⁸.'),
    q('Un transformateur 1 : 4 alimenté en 100 V délivre :', ['400 V', '25 V', '100 V', '1 600 V'], 0, 'U₂/U₁ = N₂/N₁.'),
    q('Les pertes en ligne à puissance transportée constante varient comme :', ['1/U²', 'U²', 'U', '1/U'], 0, 'I = P/U, pertes = RI².'),
    q('La constante de temps d\'un circuit RL vaut :', ['L/R', 'RL', 'R/L', '√(LC)'], 0, 'Premier ordre en L di/dt + Ri = E.'),
    q('Le délestage consiste à :', ['couper les équipements non essentiels', 'larguer du carburant', 'démarrer l\'APU', 'augmenter la tension'], 0, 'Préserver l\'énergie de la batterie.'),
]}
