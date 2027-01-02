from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : aire sous la courbe = intégrale
S1 = fig(
    '<line x1="40" y1="220" x2="500" y2="220"/><line x1="60" y1="240" x2="60" y2="20"/>'
    '<path d="M120,220 L120,150 Q250,90 400,60 L400,220 Z" fill="currentColor" fill-opacity=".12" stroke="none"/>'
    '<path d="M70,170 Q250,90 470,50" stroke-width="2.5"/>' + T(120, 238, 'a', 'middle') + T(400, 238, 'b', 'middle') +
    T(250, 180, '∫ₐᵇ v(t) dt = distance', 'middle') + T(475, 45, 'v(t)') + T(492, 238, 't'),
    'L\'intégrale d\'une vitesse entre deux instants est l\'aire sous la courbe : la distance parcourue. Même idée pour le carburant (intégrale du débit).')

# Schéma 2 : trois régimes d'un oscillateur amorti
S2 = fig(
    '<line x1="40" y1="130" x2="500" y2="130"/><line x1="60" y1="240" x2="60" y2="20"/>'
    '<path d="M60,40 C90,40 100,210 130,210 S170,70 200,70 S240,175 270,175 S310,105 340,105 S380,150 410,150 S450,125 490,128" stroke-width="2"/>'
    '<path d="M60,40 C120,40 150,128 230,130 L490,130" stroke-width="2" stroke-dasharray="7 4"/>'
    '<path d="M60,40 C180,60 300,110 490,126" stroke-width="2" stroke-dasharray="2 4"/>' +
    T(300, 225, 'pseudo-périodique (ξ < 1)') + T(240, 118, 'critique (ξ = 1)') + T(320, 78, 'apériodique (ξ > 1)') + T(492, 146, 't'),
    'Réponse d\'un oscillateur amorti lâché hors d\'équilibre : oscillations amorties, retour le plus rapide sans dépassement (critique), retour lent.', 520, 250)

H = f'''
<p>Une équation différentielle relie une grandeur à ses dérivées : c'est la langue de la physique. Refroidissement des freins,
charge d'un condensateur, oscillation d'un avion autour de sa trajectoire, vidange d'un réservoir : la même mathématique décrit tout cela.
Ce module commence par l'intégration, qui « remonte » d'une variation à une quantité.</p>

<h3>1. Intégrale et primitives</h3>
<p>Une <b>primitive</b> F de f vérifie F′ = f. L'intégrale de a à b vaut F(b) − F(a) : c'est l'aire algébrique sous la courbe.</p>
{S1}
<ul><li>Primitives usuelles : x<sup>n</sup> → x<sup>n+1</sup>/(n + 1) (n ≠ −1) ; 1/x → ln|x| ; e<sup>ax</sup> → e<sup>ax</sup>/a ; cos(ωt) → sin(ωt)/ω.</li>
<li><b>Intégration par parties</b> : ∫u v′ = [uv] − ∫u′ v. <b>Changement de variable</b> : poser u = g(x), du = g′(x) dx.</li>
<li>Valeur moyenne de f sur [a, b] : (1/(b − a)) ∫ f. Exemple : débit moyen de carburant sur une montée.</li></ul>

<h3>2. Équations du premier ordre : y′ + y/τ = f</h3>
{defn('Solution', '<p>Pour f constant : y(t) = f·τ + (y(0) − f·τ)·e<sup>−t/τ</sup>. La grandeur tend exponentiellement vers sa valeur finale ; '
'τ est la <b>constante de temps</b> : après τ on a fait 63 % du chemin, après 3τ 95 %, après 5τ 99,3 %.</p>')}
<p>Méthode générale : solution de l'équation homogène (C·e<sup>−t/τ</sup>) + une solution particulière (constante si f est constant),
puis la condition initiale fixe C.</p>
{vv('refroidissement des freins', '<p>Après un atterrissage lourd ou un décollage interrompu, les freins dépassent plusieurs centaines de degrés. '
'La loi de Newton du refroidissement, dT/dt = −(T − T<sub>air</sub>)/τ, est du premier ordre : les tableaux « brake cooling » des constructeurs '
'donnent le temps d\'attente avant de repartir. Bouchons fusibles et temps d\'attente évitent l\'éclatement des pneus.</p>')}

<h3>3. Équations du second ordre à coefficients constants</h3>
<p>Forme canonique d'un oscillateur amorti : x″ + 2ξω<sub>0</sub> x′ + ω<sub>0</sub>² x = 0 (ω<sub>0</sub> pulsation propre, ξ amortissement).
On cherche x = e<sup>rt</sup> : r² + 2ξω<sub>0</sub>r + ω<sub>0</sub>² = 0 (équation caractéristique).</p>
<ul><li>ξ &lt; 1 : racines complexes, x = e<sup>−ξω₀t</sup>(A cos ωt + B sin ωt), avec ω = ω<sub>0</sub>√(1 − ξ²) (régime pseudo-périodique).</li>
<li>ξ = 1 : racine double, x = (A + Bt)e<sup>−ω₀t</sup> (régime critique, retour le plus rapide sans dépassement).</li>
<li>ξ &gt; 1 : deux racines réelles négatives (régime apériodique).</li></ul>
{S2}
{vv('les modes propres d\'un avion', '<p>Écarté de son équilibre, un avion oscille selon des « modes » : l\'oscillation d\'incidence (rapide, quelques secondes, bien amortie), '
'la <b>phugoïde</b> (échange lent d\'altitude et de vitesse, environ une minute, peu amortie), le roulis hollandais. Les commandes de vol électriques '
'et les amortisseurs de lacet agissent sur ξ : un chasseur instable comme le Rafale n\'est pilotable que grâce à elles.</p>')}

<h3>4. Résolution numérique</h3>
<p>Quand l'équation n'a pas de solution simple (traînée en V², masse variable), on avance pas à pas : méthode d'Euler
y<sub>n+1</sub> = y<sub>n</sub> + h·f(t<sub>n</sub>, y<sub>n</sub>). L'erreur diminue avec le pas h ; la méthode de Runge-Kutta d'ordre 4 est bien plus précise.
Le moteur de vol de ce simulateur intègre ainsi les équations du mouvement plusieurs dizaines de fois par seconde [SIMULÉ]. Voir le module Informatique.</p>

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>La vitesse d\'un mobile est v(t) = 3t² + 1 (m/s). Quelle distance parcourt-il entre t = 0 et t = 2 s ?</p>',
'<p>d = ∫<sub>0</sub><sup>2</sup> (3t² + 1) dt = [t³ + t]<sub>0</sub><sup>2</sup> = 8 + 2 = <b>10 m</b>.</p>')}
{ex(2, 2, '<p>Des freins sont à 400 °C, l\'air à 20 °C. On suppose dT/dt = −(T − 20)/τ avec τ = 20 min. Exprimer T(t), puis le temps pour atteindre 150 °C.</p>',
'<p>T(t) = 20 + 380·e<sup>−t/τ</sup>. 150 = 20 + 380·e<sup>−t/τ</sup> ⇔ e<sup>−t/τ</sup> = 130/380 ⇔ t = τ·ln(380/130) = 20 × 1,073 ≈ <b>21,5 min</b>.</p>')}
{ex(3, 3, '<p>Un condensateur C = 100 µF se charge sous E = 28 V (réseau de bord continu) à travers R = 10 kΩ. Établir u(t) et le temps pour atteindre 95 % de E.</p>',
'<p>Loi des mailles : E = Ri + u, i = C du/dt ⇒ RC du/dt + u = E. Solution avec u(0) = 0 : <b>u(t) = E(1 − e<sup>−t/RC</sup>)</b>, τ = RC = 10<sup>4</sup> × 10<sup>−4</sup> = 1 s. '
'95 % : e<sup>−t/τ</sup> = 0,05 ⇔ t = τ ln 20 ≈ <b>3,0 s</b> (règle des « 3τ »).</p>')}
{ex(4, 4, '<p>L\'oscillation d\'incidence d\'un avion est modélisée par x″ + 2ξω<sub>0</sub>x′ + ω<sub>0</sub>²x = 0 avec ω<sub>0</sub> = 2 rad/s et ξ = 0,1. '
'Calculer la pseudo-période, puis le rapport de deux maximums successifs. Ce mode est-il bien amorti ?</p>',
'<p>ω = ω<sub>0</sub>√(1 − ξ²) = 1,990 rad/s ; T = 2π/ω ≈ <b>3,16 s</b>. Entre deux maximums, l\'amplitude est multipliée par '
'e<sup>−ξω₀T</sup> = e<sup>−2πξ/√(1−ξ²)</sup> = e<sup>−0,632</sup> ≈ <b>0,53</b>. Il faut environ 4 oscillations pour diviser l\'amplitude par 10 : '
'c\'est peu amorti pour une oscillation d\'incidence ; un amortisseur (ou la commande de vol) visera ξ ≈ 0,5 à 0,7.</p>')}
{ex(5, 5, '<p><b>Phugoïde (modèle de Lanchester).</b> Un avion vole à incidence constante : sa portance vaut L = W(V/V<sub>0</sub>)², où V<sub>0</sub> est la vitesse d\'équilibre. '
'On néglige traînée et poussée (l\'énergie mécanique se conserve). En notant z l\'écart d\'altitude, montrer que z obéit à un oscillateur harmonique '
'et que la période vaut T = π√2·V<sub>0</sub>/g. Application : V<sub>0</sub> = 100 m/s.</p>',
'<p>Énergie : V² = V<sub>0</sub>² − 2gz. Verticalement (pente faible) : m z″ = L − W = W(V² − V<sub>0</sub>²)/V<sub>0</sub>² = −W·2gz/V<sub>0</sub>². '
'Avec W = mg : <b>z″ + (2g²/V<sub>0</sub>²) z = 0</b>, oscillateur de pulsation ω = √2·g/V<sub>0</sub>, d\'où T = 2π/ω = <b>π√2·V<sub>0</sub>/g</b>. '
'Pour V<sub>0</sub> = 100 m/s : T ≈ 4,44 × 100 / 9,81 ≈ <b>45 s</b>. La période ne dépend que de la vitesse, pas de l\'avion : on l\'observe en vol '
'quand on lâche le manche après une perturbation, l\'avion monte en ralentissant puis redescend en accélérant.</p>')}
'''

MOD = {'id': 'm5-edo', 't': 'Intégration et équations différentielles', 'h': H, 'quiz': [
    q('Une primitive de e^(2x) est :', ['e^(2x)/2', '2e^(2x)', 'e^(2x)', 'x·e^(2x)'], 0, 'La dérivée de e^(2x)/2 vaut e^(2x).'),
    q('∫₀¹ x dx vaut :', ['1/2', '1', '2', '0'], 0, '[x²/2] de 0 à 1.'),
    q('Pour y′ + y/τ = 0, au bout d\'un temps τ, y vaut :', ['37 % de y(0)', '63 % de y(0)', '50 % de y(0)', '5 % de y(0)'], 0, 'e⁻¹ ≈ 0,37 : on a fait 63 % du chemin vers 0.'),
    q('Un circuit RC avec R = 1 kΩ et C = 1 mF a une constante de temps de :', ['1 s', '1 ms', '1 000 s', '1 µs'], 0, 'τ = RC = 10³ × 10⁻³ = 1 s.'),
    q('L\'équation caractéristique de x″ + 4x = 0 a pour racines :', ['±2i', '±2', '±4i', '−2 (double)'], 0, 'r² + 4 = 0 ⇒ r = ±2i : oscillations de pulsation 2 rad/s.'),
    q('Le régime critique correspond à :', ['ξ = 1', 'ξ = 0', 'ξ < 1', 'ξ = 0,5'], 0, 'Racine double de l\'équation caractéristique.'),
    q('La phugoïde d\'un avion à 100 m/s a une période d\'environ :', ['45 s', '4,5 s', '7 min', '0,45 s'], 0, 'T = π√2·V/g ≈ 4,44 × 100 / 9,81.'),
    q('La méthode d\'Euler calcule :', ['y(n+1) = y(n) + h·f(t(n), y(n))', 'y(n+1) = y(n)·h', 'la solution exacte', 'une primitive formelle'], 0, 'C\'est un pas en suivant la tangente.'),
    q('Le carburant consommé entre t₁ et t₂ est :', ['l\'intégrale du débit entre t₁ et t₂', 'la dérivée du débit', 'le débit × la masse', 'le débit à t₂'], 0, 'Une quantité est l\'intégrale de son débit.'),
    q('Pour ξ = 0,1, l\'oscillation est :', ['pseudo-périodique, peu amortie', 'apériodique', 'critique', 'divergente'], 0, 'ξ < 1 : oscillations dont l\'amplitude décroît lentement.'),
]}
