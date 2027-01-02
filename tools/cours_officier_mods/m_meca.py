from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : les quatre forces
S1 = fig(
    '<path d="M150,130 L370,130 L395,122 L370,112 L175,115 Z" stroke-width="2.5"/><path d="M180,115 L160,85 L200,113"/>' +
    fl(270, 118, 270, 30) + T(278, 40, 'Portance L') + fl(270, 132, 270, 225) + T(278, 222, 'Poids W = mg') +
    fl(400, 122, 490, 122) + T(440, 112, 'Poussée F', 'middle') + fl(150, 124, 60, 124) + T(100, 112, 'Traînée D', 'middle'),
    'Les quatre forces du vol. En palier stabilisé : L = W et F = D. Toute différence crée une accélération (deuxième loi de Newton).', 520, 240)

# Schéma 2 : virage en palier
S2 = fig(
    '<g transform="rotate(-30 260 150)"><line x1="140" y1="150" x2="380" y2="150" stroke-width="4"/><circle cx="260" cy="150" r="10" fill="currentColor"/></g>' +
    fl(260, 150, 205, 55) + T(150, 50, 'Portance L') + fl(260, 150, 260, 240) + T(268, 238, 'Poids mg') +
    '<line x1="260" y1="150" x2="260" y2="40" stroke-dasharray="4 4"/>' + fl(260, 150, 205, 150) + T(120, 170, 'L sin φ : force centripète') +
    T(240, 82, 'φ') + T(330, 60, 'L cos φ = mg  ⇒  n = L/mg = 1/cos φ'),
    'Virage en palier à l\'inclinaison φ : la composante verticale de la portance porte le poids, la composante horizontale courbe la trajectoire.', 520, 250)

H = f'''
<p>La mécanique newtonienne explique chaque phase du vol : la course au décollage, le virage, la ressource, le catapultage, le centrage.
Pour un pilote de chasse, le <b>facteur de charge</b> (combien de « g » subit l'équipage) et l'<b>énergie</b> (vitesse + altitude) sont des
notions de survie : on manœuvre en gérant son énergie.</p>

<h3>1. Les lois de Newton</h3>
{defn('Principe fondamental de la dynamique', '<p>Dans un référentiel galiléen : m·a = Σ F (masse constante). Plus généralement dp/dt = Σ F, avec p = m·v la quantité de mouvement. '
'Principe des actions réciproques : la force du réacteur sur les gaz est opposée à celle des gaz sur le réacteur : c\'est la poussée.</p>')}
{S1}
<p>Le référentiel terrestre est galiléen en bonne approximation pour un vol ; pour la navigation inertielle de précision, on tient compte de la rotation de la Terre (force de Coriolis).</p>

<h3>2. Travail, énergie, puissance</h3>
<ul><li>Énergie cinétique ½mv² ; énergie potentielle de pesanteur mgh ; théorème de l'énergie cinétique : Δ(½mv²) = Σ W(forces).</li>
<li>Puissance P = F·v. Un avion à hélice est limité en puissance, un réacteur plutôt en poussée.</li>
<li><b>Énergie spécifique</b> (par unité de poids) : E<sub>s</sub> = h + v²/(2g), en mètres. Échanger vitesse contre altitude sans perte : c'est la « ressource ».</li></ul>
{vv('le combat aérien et la gestion d\'énergie', '<p>Un pilote de chasse raisonne en « excès de puissance spécifique » P<sub>s</sub> = (F − D)·v / W : c\'est la vitesse à laquelle il peut gagner '
'de l\'énergie (monter ou accélérer). Celui qui garde le plus d\'énergie garde l\'initiative. Les diagrammes de P<sub>s</sub> comparent les avions.</p>')}

<h3>3. Mouvement circulaire et virage</h3>
<p>Sur un cercle de rayon R à vitesse v, l'accélération est centripète : a = v²/R = ω²R. En virage en palier à l'inclinaison φ :</p>
<ul><li>facteur de charge <b>n = 1/cos φ</b> (2 g à 60°, 9 g vers 83,6°) ;</li>
<li>rayon <b>R = v²/(g tan φ)</b> ; taux de virage <b>ω = g tan φ / v</b>.</li></ul>
{S2}
{vv('le taux standard et le voile noir', '<p>En vol aux instruments, on vire au « taux standard » de 3°/s (360° en 2 min). En combat, un Rafale tient jusqu\'à 9 g [RÉFÉRENCÉ fiche ministère des Armées] : '
'le sang quitte le cerveau, d\'où la combinaison anti-g et la manœuvre de contraction musculaire que les pilotes apprennent à la centrifugeuse.</p>')}

<h3>4. Moments et équilibre</h3>
<p>Moment d'une force par rapport à un point : M = r ∧ F (bras de levier × force). Un solide est en équilibre si Σ F = 0 et Σ M = 0.
Le <b>centrage</b> (position du centre de gravité) se calcule par la moyenne des bras de levier pondérée par les masses : x<sub>G</sub> = Σ m<sub>i</sub>x<sub>i</sub> / Σ m<sub>i</sub>.
Un centrage trop arrière rend l'avion instable ; trop avant, la gouverne de profondeur n'a plus assez d'autorité pour l'arrondi.</p>

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Un avion de 70 t passe de 0 à 80 m/s en 35 s au décollage. Accélération moyenne et force résultante moyenne ?</p>',
'<p>a = 80/35 ≈ <b>2,29 m/s²</b> (environ 0,23 g) ; ΣF = m·a = 70 000 × 2,29 ≈ <b>160 kN</b> (poussée moins traînée et frottements).</p>')}
{ex(2, 2, '<p>Virage en palier à 60° d\'inclinaison et 150 m/s. Calculer n, le rayon et le taux de virage. Puis : quelle inclinaison donne le taux standard (3°/s) à 120 kt ?</p>',
'<p>n = 1/cos 60° = <b>2</b>. R = 150²/(9,81 × tan 60°) ≈ <b>1 324 m</b>. ω = 9,81 × 1,732/150 ≈ 0,113 rad/s ≈ <b>6,5°/s</b>. '
'Taux standard à 120 kt (61,7 m/s) : tan φ = ωv/g = 0,0524 × 61,7/9,81 ≈ 0,329 ⇒ <b>φ ≈ 18°</b>. Règle de pouce des pilotes : vitesse en kt/10 + 7 = 19°.</p>')}
{ex(3, 3, '<p>Un chasseur à 300 m/s tire une ressource et termine à 100 m/s. En négligeant traînée et poussée, quel gain d\'altitude ? Interpréter avec l\'énergie spécifique.</p>',
'<p>Conservation de l\'énergie : gΔh = (v<sub>1</sub>² − v<sub>2</sub>²)/2 ⇒ Δh = (90 000 − 10 000)/(2 × 9,81) ≈ <b>4 080 m</b>. L\'énergie spécifique (h + v²/2g) se conserve : '
'on a transformé de la vitesse en hauteur. En réalité la traînée en consomme une partie, la post-combustion en rend.</p>')}
{ex(4, 4, '<p>Catapultage : un avion de 20 t doit quitter le pont à 115 kt par rapport au pont (le vent sur le pont apporte le reste de la vitesse air). '
'La catapulte mesure 75 m. Accélération moyenne (en g), force moyenne, durée ?</p>',
'<p>v = 115 × 0,5144 ≈ 59,2 m/s. a = v²/(2d) = 59,2²/150 ≈ <b>23,3 m/s² ≈ 2,4 g</b>. F = m·a ≈ <b>467 kN</b> (catapulte et réacteurs ensemble). '
't = v/a ≈ <b>2,5 s</b>. C\'est pourquoi le pilote garde la tête contre l\'appui-tête au moment du lancement.</p>')}
{ex(5, 5, '<p><b>Centrage et équilibre.</b> Avion léger : masse à vide 760 kg (bras 1,00 m), pilote et passager 160 kg (0,94 m), carburant 100 kg (1,22 m), bagages 30 kg (2,41 m). '
'1) Masse totale et position du centre de gravité. 2) La portance de l\'aile s\'applique à 1,15 m et l\'empennage horizontal à 4,60 m. En vol stabilisé (ΣF = 0, ΣM = 0), '
'calculer la force de l\'empennage (g = 9,81 m/s²) et commenter son signe.</p>',
'<p>1) M = 1 050 kg ; moment = 760 + 150,4 + 122 + 72,3 = 1 104,7 kg·m ⇒ <b>x<sub>G</sub> ≈ 1,052 m</b>. '
'2) W = 10 300 N. Moments en G : L<sub>a</sub>(1,15 − 1,052) + L<sub>e</sub>(4,60 − 1,052) = 0 et L<sub>a</sub> + L<sub>e</sub> = W. '
'D\'où L<sub>a</sub> = W / (1 − 0,0276) ≈ 10 593 N et <b>L<sub>e</sub> ≈ −292 N</b> : l\'empennage <b>déporte vers le bas</b> (environ 30 kgf). '
'L\'aile doit porter plus que le poids. Plus le centrage est avant, plus cette déportance et la traînée associée augmentent : un centrage arrière fait économiser du carburant, mais réduit la stabilité.</p>')}
'''

MOD = {'id': 'm5-meca', 't': 'Mécanique : lois de Newton, énergie, virage, équilibre', 'h': H, 'quiz': [
    q('En palier stabilisé, on a :', ['portance = poids et poussée = traînée', 'portance > poids', 'poussée = poids', 'traînée = 0'], 0, 'Accélération nulle : somme des forces nulle.'),
    q('Le facteur de charge en virage en palier à 60° vaut :', ['2', '1,5', '1,15', '3'], 0, 'n = 1/cos 60°.'),
    q('Le rayon de virage à inclinaison donnée est proportionnel à :', ['v²', 'v', '√v', '1/v'], 0, 'R = v²/(g tan φ).'),
    q('L\'énergie spécifique d\'un avion s\'écrit :', ['h + v²/(2g)', 'mgh', '½mv²', 'F·v'], 0, 'Énergie totale divisée par le poids, en mètres.'),
    q('Doubler la vitesse multiplie l\'énergie cinétique par :', ['4', '2', '8', '√2'], 0, '½mv² : dépendance en v².'),
    q('Le taux standard de virage aux instruments est de :', ['3°/s', '1°/s', '6°/s', '10°/s'], 0, '360° en 2 minutes.'),
    q('Un centrage trop arrière rend l\'avion :', ['instable en tangage', 'plus stable', 'plus lourd', 'impossible à décoller'], 0, 'Le centre de gravité se rapproche du foyer.'),
    q('La puissance d\'une force F appliquée à vitesse v vaut :', ['F·v', 'F/v', 'F·v²', '½Fv'], 0, 'Définition de la puissance.'),
    q('Le principe des actions réciproques explique :', ['la poussée d\'un réacteur', 'la portance seule', 'la gravité', 'la traînée induite'], 0, 'Le réacteur pousse les gaz vers l\'arrière, les gaz poussent le réacteur vers l\'avant.'),
    q('Un Rafale est certifié jusqu\'à :', ['+9 g', '+4 g', '+15 g', '+2,5 g'], 0, 'Facteur de charge −3,2 / +9 g [RÉFÉRENCÉ ministère des Armées].'),
]}
