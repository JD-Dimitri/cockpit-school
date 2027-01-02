from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : cône de Mach
S1 = fig(
    '<path d="M330,120 L380,114 L392,120 L380,126 Z" fill="currentColor"/>' +
    '<circle cx="290" cy="120" r="25"/><circle cx="230" cy="120" r="55"/><circle cx="160" cy="120" r="90" />' +
    '<line x1="390" y1="120" x2="120" y2="20"/><line x1="390" y1="120" x2="120" y2="220"/>' +
    fl(400, 150, 480, 150) + T(420, 170, 'V > a') + T(70, 120, 'cône de Mach') + T(355, 105, 'μ'),
    'Au-delà de Mach 1, les ondes sonores émises par l\'avion restent derrière lui et s\'accumulent sur un cône de demi-angle μ, avec sin μ = 1/M : c\'est l\'onde de choc (le « bang »).', 520, 240)

# Schéma 2 : collimation d'un affichage tête haute
S2 = fig(
    '<rect x="40" y="105" width="14" height="50" fill="currentColor" fill-opacity=".3"/>' + T(20, 180, 'écran (au foyer)') +
    '<path d="M200,60 Q215,130 200,200 Q185,130 200,60 Z"/>' + T(200, 225, 'lentille f′', 'middle') +
    '<line x1="54" y1="118" x2="200" y2="100"/><line x1="54" y1="118" x2="200" y2="160"/>'
    '<line x1="200" y1="100" x2="470" y2="100"/><line x1="200" y1="160" x2="470" y2="160"/>' +
    T(330, 90, 'rayons parallèles', 'middle') + T(480, 135, 'œil') + T(300, 200, 'image vue à l\'infini, superposée au paysage', 'middle'),
    'Affichage tête haute : l\'écran est placé au foyer d\'un système optique ; ses rayons sortent parallèles et le symbole paraît à l\'infini, net en même temps que l\'extérieur.', 520, 240)

H = f'''
<p>Son, radio, radar, lumière : tout ce qui renseigne le pilote voyage sous forme d'ondes. Ce module donne la propagation, l'effet Doppler,
le mur du son, puis l'optique géométrique qui sert aux viseurs et aux affichages tête haute.</p>

<h3>1. Ondes progressives</h3>
<p>Une onde transporte de l'énergie sans transporter de matière. Célérité c, fréquence f, période T = 1/f, longueur d'onde λ = c/f.
Son dans l'air : c = √(γrT) ≈ 340 m/s à 15 °C ; lumière et ondes radio : 3,00 × 10<sup>8</sup> m/s.</p>
<ul><li><b>Interférences</b> : deux ondes cohérentes s'ajoutent ou s'annulent selon leur différence de marche (δ = kλ : constructif ; δ = (k + ½)λ : destructif). Principe des casques antibruit actifs.</li>
<li><b>Diffraction</b> : une onde contourne un obstacle de taille comparable à λ ; elle limite la finesse d'une antenne ou d'un instrument d'optique (angle ≈ λ/D).</li>
<li>Niveau sonore : L = 10 log(I/I<sub>0</sub>) dB ; doubler l'intensité ajoute 3 dB.</li></ul>

<h3>2. Effet Doppler</h3>
{defn('Décalage de fréquence', '<p>Source et récepteur qui se rapprochent : la fréquence reçue augmente ; ils s\'éloignent : elle diminue. '
'Pour un radar et une cible de vitesse radiale v ≪ c, l\'écho est décalé de <b>Δf = 2vf/c</b> (aller et retour).</p>')}
{vv('mesurer une vitesse sans rien toucher', '<p>Le radar Doppler d\'un chasseur distingue un avion en mouvement du sol immobile ; le radar météo mesure les vents dans une averse (cisaillement) ; '
'les anciennes navigations Doppler mesuraient la vitesse sol de l\'avion par rapport au terrain survolé.</p>')}

<h3>3. Le mur du son</h3>
<p>Quand l'avion dépasse la vitesse du son, les ondes qu'il émet ne le précèdent plus : elles s'accumulent sur le <b>cône de Mach</b>, de demi-angle μ avec sin μ = 1/M.
Au sol, le passage de ce cône est entendu comme un double « bang ». C'est pourquoi le vol supersonique au-dessus des terres est très réglementé.</p>
{S1}

<h3>4. Optique géométrique</h3>
<ul><li>Réflexion : angle de réflexion = angle d'incidence.</li>
<li><b>Réfraction (Snell-Descartes)</b> : n<sub>1</sub> sin i<sub>1</sub> = n<sub>2</sub> sin i<sub>2</sub>. Réflexion totale au-delà de l'angle limite sin i<sub>L</sub> = n<sub>2</sub>/n<sub>1</sub> (fibres optiques).</li>
<li><b>Lentille mince</b> (relation de conjugaison, mesures algébriques depuis le centre O) : 1/OA′ − 1/OA = 1/f′ ; grandissement γ = OA′/OA.
Objet au foyer : image à l'infini.</li></ul>
{S2}
{vv('le viseur tête haute', '<p>Dans le HUD d\'un Rafale ou d\'un avion de ligne, les symboles (horizon, vecteur vitesse, piste) sont projetés à l\'infini : le pilote garde les yeux dehors '
'sans refaire la mise au point. Si l\'écran sortait du foyer, l\'image ne serait plus à l\'infini et bougerait par rapport au paysage quand la tête bouge (parallaxe).</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Longueur d\'onde d\'un son de 1 000 Hz dans l\'air à 340 m/s ? D\'une radio VHF à 125 MHz ?</p>',
'<p>Son : λ = 340/1 000 = <b>0,34 m</b>. Radio : λ = 3 × 10<sup>8</sup>/1,25 × 10<sup>8</sup> = <b>2,4 m</b> (antennes d\'environ λ/4 ≈ 60 cm).</p>')}
{ex(2, 2, '<p>Un avion vole à Mach 1,4 à 12 km d\'altitude. Demi-angle du cône de Mach ? À quelle distance horizontale derrière l\'avion le bang atteint-il le sol (célérité supposée uniforme) ?</p>',
'<p>sin μ = 1/1,4 ⇒ <b>μ ≈ 45,6°</b>. Le cône coupe le sol à h/tan μ = 12/tan 45,6° ≈ <b>11,8 km</b> derrière la verticale de l\'avion : on entend le bang bien après son passage. '
'(En réalité, la température qui varie avec l\'altitude courbe les rayons sonores.)</p>')}
{ex(3, 3, '<p>Un radar émet à 10 GHz. Une cible se rapproche à 300 m/s. Décalage Doppler de l\'écho ?</p>',
'<p>Δf = 2vf/c = 2 × 300 × 10<sup>10</sup>/3 × 10<sup>8</sup> = <b>20 kHz</b> (positif : la cible se rapproche). Un écart de 20 kHz sur 10 GHz se mesure très bien par électronique.</p>')}
{ex(4, 4, '<p>Un rayon lumineux passe de l\'air (n = 1) dans un verre de pare-brise (n = 1,5) sous 30° d\'incidence. Angle de réfraction ? Angle limite pour un rayon qui sort du verre vers l\'air ?</p>',
'<p>sin r = sin 30°/1,5 = 0,333 ⇒ <b>r ≈ 19,5°</b>. Angle limite : sin i<sub>L</sub> = 1/1,5 ⇒ <b>i<sub>L</sub> ≈ 41,8°</b> ; au-delà, réflexion totale dans le verre.</p>')}
{ex(5, 5, '<p>Le système optique d\'un viseur est modélisé par une lentille convergente de focale f′ = 200 mm. 1) Où placer l\'écran pour voir l\'image à l\'infini ? '
'2) Par erreur de montage, l\'écran est à 190 mm devant la lentille (OA = −190 mm). Position et nature de l\'image ? Conséquence pour le pilote ?</p>',
'<p>1) Au <b>foyer objet</b>, à 200 mm devant la lentille. 2) 1/OA′ = 1/f′ + 1/OA = 1/200 − 1/190 = −1/3 800 ⇒ <b>OA′ = −3,8 m</b> : image <b>virtuelle</b>, '
'du côté de l\'écran, à 3,8 m environ. Le symbole n\'est plus à l\'infini : il y a parallaxe, le vecteur vitesse ne se superpose plus exactement au point visé quand la tête bouge. '
'C\'est pourquoi l\'harmonisation des viseurs est vérifiée avec soin.</p>')}
'''

MOD = {'id': 'm5-ondes', 't': 'Ondes et optique : Doppler, mur du son, réfraction, viseur tête haute', 'h': H, 'quiz': [
    q('La relation entre célérité, fréquence et longueur d\'onde est :', ['λ = c/f', 'λ = c·f', 'λ = f/c', 'λ = c + f'], 0, 'Définition.'),
    q('À Mach 2, le demi-angle du cône de Mach vaut :', ['30°', '60°', '45°', '90°'], 0, 'sin μ = 1/2.'),
    q('Une cible qui s\'éloigne d\'un radar renvoie un écho de fréquence :', ['plus basse', 'plus haute', 'identique', 'nulle'], 0, 'Effet Doppler.'),
    q('Doubler l\'intensité sonore augmente le niveau de :', ['3 dB', '10 dB', '2 dB', '6 dB'], 0, '10 log 2 ≈ 3.'),
    q('La loi de Snell-Descartes s\'écrit :', ['n₁ sin i₁ = n₂ sin i₂', 'n₁ i₁ = n₂ i₂', 'sin i₁ = sin i₂', 'n₁ cos i₁ = n₂ cos i₂'], 0, 'Réfraction.'),
    q('Un objet placé au foyer objet d\'une lentille convergente donne une image :', ['à l\'infini', 'au foyer image', 'sur la lentille', 'réelle et renversée à 2f'], 0, 'Rayons émergents parallèles.'),
    q('La vitesse du son dans l\'air dépend surtout :', ['de la température', 'de la pression', 'de la couleur du ciel', 'de la fréquence'], 0, 'a = √(γrT).'),
    q('Le casque antibruit actif utilise :', ['des interférences destructives', 'la diffraction', 'l\'effet Doppler', 'la réfraction'], 0, 'Il émet une onde en opposition de phase.'),
    q('La réflexion totale se produit quand la lumière va :', ['d\'un milieu plus réfringent vers un moins réfringent, au-delà de l\'angle limite', 'de l\'air vers le verre', 'perpendiculairement', 'toujours'], 0, 'Il faut n₁ > n₂ et i > iL.'),
    q('Le HUD projette ses symboles à l\'infini pour :', ['que le pilote les voie nets en même temps que l\'extérieur', 'les agrandir', 'économiser de l\'énergie', 'les colorer'], 0, 'Pas de nouvelle mise au point de l\'œil.'),
]}
