from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : décroissance radioactive
S1 = fig(
    '<line x1="60" y1="220" x2="490" y2="220"/><line x1="60" y1="220" x2="60" y2="20"/>' + T(485, 240, 'temps', 'end') + T(68, 28, 'noyaux restants N') +
    '<path d="M60,30 C120,110 170,140 230,160 C300,182 380,198 490,208" stroke-width="2.5"/>' +
    '<line x1="60" y1="125" x2="160" y2="125" stroke-dasharray="4 4"/><line x1="160" y1="125" x2="160" y2="220" stroke-dasharray="4 4"/>' +
    T(52, 129, 'N₀/2', 'end', 12) + T(160, 236, 't½', 'middle', 12) +
    '<line x1="60" y1="172" x2="260" y2="172" stroke-dasharray="4 4"/><line x1="260" y1="172" x2="260" y2="220" stroke-dasharray="4 4"/>' +
    T(52, 176, 'N₀/4', 'end', 12) + T(260, 236, '2 t½', 'middle', 12),
    'Décroissance radioactive : à chaque demi-vie, la moitié des noyaux restants se désintègre. N(t) = N₀ e^(−λt), t½ = ln 2/λ.', 520, 250)

# Schéma 2 : fission en chaîne
S2 = fig(
    '<circle cx="80" cy="120" r="6" fill="currentColor"/>' + T(70, 100, 'neutron', 'middle', 12) + fl(88, 120, 160, 120) +
    '<circle cx="190" cy="120" r="26"/>' + T(190, 125, 'U-235', 'middle', 12) +
    fl(215, 105, 300, 60) + fl(215, 135, 300, 180) + '<circle cx="320" cy="55" r="18"/><circle cx="320" cy="185" r="16"/>' + T(345, 50, 'fragments de fission') +
    fl(216, 120, 300, 120) + fl(214, 112, 290, 90) + fl(214, 128, 290, 150) + T(360, 125, '2 à 3 neutrons + énergie (≈ 200 MeV)') +
    T(260, 215, 'réacteur : on garde en moyenne 1 neutron utile par fission (régime critique)', 'middle', 12),
    'Fission de l\'uranium 235 : un neutron lent déclenche la fission, qui libère de l\'énergie et de nouveaux neutrons. Dans un réacteur, la réaction est contrôlée.', 520, 230)

H = f'''
<p>La physique moderne a des applications directes dans l\'aéronautique et la défense : la propulsion nucléaire du porte-avions Charles-de-Gaulle,
la dose de rayonnement cosmique reçue par les équipages, la précision des horloges des satellites de positionnement (relativité), les capteurs infrarouges
et les lasers. Programme de terminale et de classe préparatoire (physique quantique, noyau, relativité restreinte).</p>

<h3>1. Le noyau et la radioactivité</h3>
{defn('Noyau et désintégration', '<p>Noyau <sup>A</sup><sub>Z</sub>X : Z protons, A − Z neutrons. Radioactivité α (émission d\'un noyau d\'hélium), β⁻ (un neutron devient proton + électron + antineutrino), '
'β⁺, γ (photon). Loi de décroissance : <b>N(t) = N₀e<sup>−λt</sup></b> ; demi-vie t½ = ln 2/λ ; activité A = λN (en becquerels, désintégrations par seconde).</p>')}
{S1}

<h3>2. Énergie de liaison et fission</h3>
<p>La masse d\'un noyau est inférieure à la somme des masses de ses nucléons : le défaut de masse Δm correspond à l\'énergie de liaison <b>E = Δm·c²</b>.
Les noyaux moyens (fer) sont les plus liés : la fission des noyaux lourds et la fusion des noyaux légers libèrent de l\'énergie.
Une fission d\'uranium 235 libère environ 200 MeV (3,2 × 10⁻¹¹ J), environ cent millions de fois plus qu\'une réaction chimique par atome.</p>
{S2}
{vv('le porte-avions Charles-de-Gaulle', '<p>Le Charles-de-Gaulle est propulsé par deux chaufferies nucléaires K15 [RÉFÉRENCÉ Marine nationale]. '
'La chaleur de fission produit de la vapeur qui entraîne les turbines. L\'intérêt militaire : une autonomie de plusieurs années sans ravitaillement en combustible pour la propulsion, '
'et toute la capacité de stockage disponible pour le carburant aviation et les munitions.</p>')}

<h3>3. Rayonnement cosmique en altitude</h3>
<p>Des particules de très haute énergie venues de l\'espace créent des gerbes de particules secondaires dans l\'atmosphère. La dose reçue augmente avec l\'altitude et la latitude
(le champ magnétique terrestre protège moins près des pôles). Ordre de grandeur : quelques microsieverts par heure en croisière, plus sur les routes polaires
[RÉFÉRENCÉ, données publiques de dosimétrie des équipages, ordre de grandeur]. Les équipages sont suivis comme travailleurs exposés.</p>

<h3>4. Relativité et positionnement par satellite</h3>
<ul><li>Relativité restreinte : une horloge en mouvement retarde, facteur γ = 1/√(1 − v²/c²).</li>
<li>Relativité générale : une horloge plus haute dans le champ de pesanteur avance.</li>
<li>Pour les satellites GPS (≈ 20 200 km d\'altitude, ≈ 3,9 km/s), l\'effet net est une avance d\'environ <b>38 µs par jour</b> [RÉFÉRENCÉ, littérature scientifique]. '
'Non corrigée, l\'erreur de position grandirait d\'environ 10 km par jour (38 µs × c).</li></ul>
{vv('la navigation par satellite en approche', '<p>Les approches de précision par satellite utilisées par les avions de ligne exigent une précision de l\'ordre du mètre. '
'Elles ne fonctionnent que parce que les horloges des satellites sont corrigées des effets relativistes : la relativité est une technologie du quotidien.</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Un échantillon a une demi-vie de 8 jours. Quelle fraction reste-t-il après 24 jours ?</p>',
'<p>24 jours = 3 demi-vies ⇒ (1/2)³ = <b>1/8</b>, soit 12,5 %.</p>')}
{ex(2, 2, '<p>Calculer λ pour une demi-vie de 30 ans, puis l\'activité de 10²⁰ noyaux.</p>',
'<p>t½ = 30 × 3,156 × 10⁷ s ≈ 9,47 × 10⁸ s ; λ = 0,693/9,47 × 10⁸ ≈ <b>7,3 × 10⁻¹⁰ s⁻¹</b> ; A = λN ≈ <b>7,3 × 10¹⁰ Bq</b>.</p>')}
{ex(3, 3, '<p>Une chaufferie fournit une puissance thermique de 150 MW (valeur pédagogique [ESTIMÉ]). Avec 200 MeV par fission, combien de fissions par seconde et '
'quelle masse d\'uranium 235 consommée par jour (M = 235 g/mol) ?</p>',
'<p>200 MeV = 3,2 × 10⁻¹¹ J ⇒ 1,5 × 10⁸/3,2 × 10⁻¹¹ ≈ <b>4,7 × 10¹⁸ fissions/s</b>. Par jour : × 86 400 ≈ 4,05 × 10²³ noyaux, soit 0,67 mol ⇒ <b>≈ 158 g</b> d\'U-235. '
'Comparaison : la même énergie par combustion de kérosène (43 MJ/kg) demanderait environ 300 t de carburant par jour.</p>')}
{ex(4, 3, '<p>Un équipage vole 700 h par an à un débit de dose moyen de 4 µSv/h [ESTIMÉ]. Dose annuelle ? Comparer à 1 mSv/an (limite du public, hors exposition naturelle et médicale) '
'et à 20 mSv/an (limite des travailleurs exposés) [RÉFÉRENCÉ, réglementation de radioprotection].</p>',
'<p>700 × 4 = <b>2 800 µSv ≈ 2,8 mSv/an</b> : au-dessus de la limite du public, bien en dessous de celle des travailleurs exposés. D\'où le suivi dosimétrique des navigants.</p>')}
{ex(5, 4, '<p><b>Relativité restreinte.</b> Un satellite GPS se déplace à 3,87 km/s. Avec le développement limité γ ≈ 1 + v²/(2c²), calculer le retard de son horloge par jour.</p>',
'<p>v²/(2c²) = (3 870)²/(2 × 9 × 10¹⁶) ≈ 8,32 × 10⁻¹¹. Retard par jour : 8,32 × 10⁻¹¹ × 86 400 ≈ <b>7,2 µs</b>. '
'L\'effet gravitationnel (≈ +45 µs/jour) l\'emporte : bilan ≈ +38 µs/jour.</p>')}
{ex(6, 5, '<p><b>Défaut de masse.</b> Masses : noyau d\'hélium 4 : 4,001 51 u ; proton 1,007 28 u ; neutron 1,008 66 u ; 1 u = 931,5 MeV/c². '
'Énergie de liaison de l\'hélium 4 et énergie par nucléon. Pourquoi la fusion de l\'hydrogène libère-t-elle de l\'énergie ?</p>',
'<p>Δm = 2 × 1,007 28 + 2 × 1,008 66 − 4,001 51 = 0,030 37 u ⇒ E = 0,030 37 × 931,5 ≈ <b>28,3 MeV</b>, soit <b>7,07 MeV par nucléon</b>. '
'Le noyau d\'hélium est bien plus lié que les noyaux d\'hydrogène de départ : la fusion libère la différence. C\'est l\'énergie du Soleil.</p>')}
'''

MOD = {'id': 'm5-nucl', 't': 'Physique moderne : radioactivité, fission, rayonnement cosmique, relativité et GPS', 'h': H, 'quiz': [
    q('Après deux demi-vies, il reste :', ['25 % des noyaux', '50 %', '0 %', '12,5 %'], 0, '(1/2)².'),
    q('L\'activité d\'un échantillon se mesure en :', ['becquerels', 'sieverts', 'joules', 'grays'], 0, 'Désintégrations par seconde.'),
    q('La relation E = Δm·c² relie :', ['le défaut de masse et l\'énergie de liaison', 'la vitesse et la masse', 'la charge et le courant', 'la pression et le volume'], 0, 'Einstein.'),
    q('Une fission d\'uranium 235 libère environ :', ['200 MeV', '2 eV', '1 J', '13,6 eV'], 0, 'Ordre de grandeur classique.'),
    q('Le Charles-de-Gaulle est propulsé par :', ['deux chaufferies nucléaires K15', 'des turbines à gaz seules', 'des moteurs diesel', 'des voiles'], 0, 'Données publiques de la Marine nationale.'),
    q('La dose de rayonnement cosmique reçue en vol augmente avec :', ['l\'altitude et la latitude', 'la vitesse seule', 'la température', 'la masse de l\'avion'], 0, 'Moins d\'atmosphère et moins de protection magnétique.'),
    q('La dose efficace se mesure en :', ['sieverts', 'becquerels', 'pascals', 'teslas'], 0, 'Effet biologique du rayonnement.'),
    q('Sans correction relativiste, l\'horloge d\'un satellite GPS dériverait d\'environ :', ['38 µs par jour', '1 s par jour', '1 ns par an', 'rien'], 0, 'Erreur de position d\'environ 10 km par jour.'),
    q('En relativité restreinte, une horloge en mouvement :', ['retarde', 'avance', 's\'arrête', 'n\'est pas affectée'], 0, 'Dilatation du temps.'),
    q('Les noyaux les plus liés sont proches du :', ['fer', 'hydrogène', 'uranium', 'carbone 14'], 0, 'Maximum de la courbe d\'Aston.'),
    q('Dans un réacteur en régime critique, chaque fission produit en moyenne :', ['un neutron qui provoque une nouvelle fission', 'aucun neutron', 'dix neutrons utiles', 'un proton'], 0, 'Réaction en chaîne contrôlée.'),
    q('La désintégration β⁻ transforme :', ['un neutron en proton', 'un proton en neutron', 'un noyau en hélium', 'un électron en photon'], 0, 'Émission d\'un électron et d\'un antineutrino.'),
]}
