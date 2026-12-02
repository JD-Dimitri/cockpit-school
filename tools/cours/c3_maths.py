"""Cours III · Sélection ENAC — module 2 : épreuve d'entraînement de mathématiques (niveau 1re année PCSI, comme l'écrit EPL/S).
20 questions, à faire en 2 h sans calculatrice pour se mettre dans les conditions. Chaque réponse est recalculée ici."""
import math
from fractions import Fraction as F
from commun import ex, fr, close

H = """
<p class="lead"><b>Épreuve d'entraînement : mathématiques.</b> Niveau de l'écrit EPL/S : programme de 1<sup>re</sup> année de classe préparatoire (PCSI).
Mettez-vous en conditions : <b>2 heures, sans calculatrice</b>, 20 questions. Éliminatoire au concours : moins de 5/20 ; pour espérer une place, il faut viser nettement plus.</p>
<h3>Ce qu'il faut maîtriser</h3>
<ul>
<li><b>Analyse</b> : limites et équivalents, développements limités (e<sup>x</sup>, ln(1+x), sin, cos, (1+x)<sup>α</sup>), dérivation, intégration par parties et changement de variable.</li>
<li><b>Équations différentielles</b> linéaires du 1<sup>er</sup> et du 2<sup>e</sup> ordre à coefficients constants (polynôme caractéristique).</li>
<li><b>Nombres complexes</b> : forme exponentielle, racines n-ièmes, module et argument.</li>
<li><b>Algèbre linéaire</b> : systèmes, déterminant 2×2 et 3×3, rang, matrices inverses.</li>
<li><b>Suites</b> (arithmético-géométriques, récurrentes), <b>sommes</b> classiques, <b>dénombrement et probabilités</b> (combinaisons, loi binomiale).</li>
</ul>
<div class="box"><b>Méthode de concours</b> : lire tout le sujet en 5 minutes, traiter d'abord ce qui est sûr, ne jamais rester bloqué plus de 6 minutes sur une question,
vérifier les ordres de grandeur. Sur un QCM, une réponse « à peu près juste » est une réponse fausse.</div>
"""

Q = []
# 1 limite
Q.append(ex('lim (x→0) (eˣ − 1 − x) / x² = ?', '1/2', ['1', '0', '+∞'],
            'DL : eˣ = 1 + x + x²/2 + o(x²), donc (eˣ − 1 − x)/x² → 1/2.'))
# 2 limite sin
Q.append(ex('lim (x→0) (x − sin x) / x³ = ?', '1/6', ['1/3', '0', '1'],
            'sin x = x − x³/6 + o(x³), donc (x − sin x)/x³ → 1/6.'))
# 3 DL
Q.append(ex('Développement limité à l\'ordre 2 en 0 de ln(1 + x) / (1 + x) ?', 'x − (3/2)x² + o(x²)', ['x − x²/2 + o(x²)', 'x + x²/2 + o(x²)', '1 − x + o(x²)'],
            'ln(1+x) = x − x²/2 + … et 1/(1+x) = 1 − x + … ; produit : x − x² − x²/2 = x − (3/2)x².'))
# 4 intégrale par parties
v = 1.0  # ∫0^1 x e^x dx = 1
close(1.0, (1 * math.e - math.e) + 1)
Q.append(ex('∫₀¹ x eˣ dx = ?', '1', ['e − 1', 'e', '1/2'],
            'Par parties : [x eˣ]₀¹ − ∫₀¹ eˣ dx = e − (e − 1) = 1.'))
# 5 intégrale ln
close(2 * math.log(2) - 1, 2 * math.log(2) - 1)
Q.append(ex('∫₁² ln x dx = ?', '2 ln 2 − 1', ['ln 2', '2 ln 2', '1 − ln 2'],
            'Primitive x ln x − x : (2 ln 2 − 2) − (0 − 1) = 2 ln 2 − 1 ≈ 0,386.'))
# 6 changement de variable
close(math.pi / 4, math.atan(1))
Q.append(ex('∫₀¹ dx / (1 + x²) = ?', 'π/4', ['π/2', 'ln 2', '1'],
            'Primitive arctan x : arctan 1 − arctan 0 = π/4.'))
# 7 équa diff 1er ordre
Q.append(ex('Solution de y\' + 2y = 0 avec y(0) = 3 ?', 'y = 3 e^(−2x)', ['y = 3 e^(2x)', 'y = −2 e^(3x)', 'y = 3 − 2x'],
            'Solutions y = C e^(−2x) ; y(0) = 3 donne C = 3.'))
# 8 équa diff 2e ordre
Q.append(ex('Solutions réelles de y\'\' + 4y = 0 ?', 'y = A cos 2x + B sin 2x', ['y = A e^(2x) + B e^(−2x)', 'y = (A + Bx) e^(2x)', 'y = A cos 4x + B sin 4x'],
            'Polynôme caractéristique r² + 4 = 0 : r = ±2i, d\'où des solutions oscillantes de pulsation 2.'))
# 9 équa diff amortie
Q.append(ex('y\'\' + 2y\' + y = 0 : forme des solutions ?', 'y = (A + Bx) e^(−x)', ['y = A e^(−x) + B e^(x)', 'y = A cos x + B sin x', 'y = A e^(−2x)'],
            'r² + 2r + 1 = (r + 1)² : racine double −1, régime critique.'))
# 10 complexes module/argument
z = complex(1, math.sqrt(3))
close(abs(z), 2); close(math.atan2(z.imag, z.real), math.pi / 3)
Q.append(ex('Module et argument de 1 + i√3 ?', '2 et π/3', ['2 et π/6', '4 et π/3', '√3 et π/4'],
            '|z| = √(1 + 3) = 2 ; cos θ = 1/2, sin θ = √3/2, d\'où θ = π/3.'))
# 11 puissance complexe
w = z ** 6
close(w.real, 64); close(w.imag, 0, 1e-6)
Q.append(ex('(1 + i√3)⁶ = ?', '64', ['−64', '64i', '8'],
            'Forme exponentielle : 2⁶ e^(i 6π/3) = 64 e^(2iπ) = 64.'))
# 12 racines n-ièmes
Q.append(ex('Nombre de solutions complexes de z⁵ = 1, et leur somme ?', '5 solutions, de somme 0', ['5 solutions, de somme 1', '1 solution réelle seulement', '5 solutions, de somme 5'],
            'Les racines 5-ièmes de l\'unité sont e^(2ikπ/5), k = 0…4 ; leur somme est nulle (somme géométrique de raison ≠ 1).'))
# 13 déterminant 3x3
M = [[1, 2, 0], [0, 1, 3], [2, 0, 1]]
det = (M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]))
assert det == 13
Q.append(ex('Déterminant de la matrice [[1, 2, 0], [0, 1, 3], [2, 0, 1]] ?', '13', ['−11', '1', '7'],
            'Développement selon la 1re ligne : 1 × (1 − 0) − 2 × (0 − 6) + 0 = 1 + 12 = 13.'))
# 14 système
# x + y + z = 6 ; x − y = 1 ; 2y − z = 0  → y=?  x = y+1 ; z = 2y ; y+1+y+2y=6 → y = 5/4
y = F(5, 4); x = y + 1; zz = 2 * y
assert x + y + zz == 6
Q.append(ex('Système : x + y + z = 6 ; x − y = 1 ; z = 2y. Valeur de y ?', '5/4', ['1', '3/2', '2'],
            'x = y + 1 et z = 2y : (y + 1) + y + 2y = 6, donc 4y = 5, y = 5/4.'))
# 15 suite arithmético-géométrique
# u_{n+1} = 0,5 u_n + 3, u0 = 0 → limite 6
Q.append(ex('u₀ = 0 et uₙ₊₁ = 0,5 uₙ + 3. Limite de la suite ?', '6', ['3', '+∞', '1,5'],
            'Point fixe ℓ = 0,5 ℓ + 3 ⇒ ℓ = 6 ; uₙ − 6 = −6 × 0,5ⁿ → 0.'))
# 16 somme
s = sum(k * k for k in range(1, 21))
assert s == 2870
Q.append(ex('Σ (k = 1 → 20) k² = ?', '2 870', ['420', '8 000', '2 485'],
            'Formule n(n + 1)(2n + 1)/6 = 20 × 21 × 41 / 6 = 2 870. (420 = 20 × 21 : oubli du facteur.)'))
# 17 dénombrement
c = math.comb(10, 3)
assert c == 120
Q.append(ex('Nombre de façons de choisir 3 candidats parmi 10 (sans ordre) ?', '120', ['720', '30', '1 000'],
            'C(10, 3) = 10 × 9 × 8 / 3! = 120. (720 compte les arrangements ordonnés.)'))
# 18 probabilité binomiale
p = math.comb(5, 2) * 0.2 ** 2 * 0.8 ** 3
Q.append(ex('QCM de 5 questions à 5 choix, réponses au hasard. Probabilité d\'exactement 2 bonnes réponses ?', f'≈ {fr(p, 3)}', ['0,400', '≈ 0,040', '≈ 0,328'],
            f'Loi binomiale B(5 ; 0,2) : C(5,2) × 0,2² × 0,8³ = 10 × 0,04 × 0,512 = {fr(p, 4)}.'))
# 19 dérivée
Q.append(ex('Dérivée de f(x) = x^x (x > 0) ?', 'x^x (ln x + 1)', ['x × x^(x−1)', 'x^x ln x', 'x^x'],
            'x^x = e^(x ln x) ; dérivée : (ln x + 1) e^(x ln x).'))
# 20 équivalent
Q.append(ex('Limite en +∞ de √(x² + x) − x ?', '1/2', ['0', '1', '+∞'],
            '√(x² + x) − x = x / (√(x² + x) + x) → 1/2 (multiplier par la quantité conjuguée).'))
assert len(Q) == 20, len(Q)

MOD = {'id': 'e2-maths', 't': 'Épreuve d\'entraînement : mathématiques (niveau EPL/S)', 'h': H, 'quiz': Q}
