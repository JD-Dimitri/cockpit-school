"""Cours III · Sélection ENAC — module 3 : épreuve d'entraînement de physique (niveau 1re année MPSI, comme l'écrit EPL/S).
20 questions : mécanique, oscillateurs, électrocinétique, optique géométrique, thermodynamique. Réponses recalculées ici. g = 9,81 m/s²."""
import math
from commun import ex, fr, close

g = 9.81
H = """
<p class="lead"><b>Épreuve d'entraînement : physique.</b> Niveau de l'écrit EPL/S : programme de 1<sup>re</sup> année MPSI. <b>2 heures</b>, 20 questions,
calculatrice interdite pour se mettre en conditions (les valeurs sont choisies pour se calculer de tête). Éliminatoire au concours : moins de 5/20.</p>
<h3>Ce qu'il faut maîtriser</h3>
<ul>
<li><b>Mécanique du point</b> : principe fondamental de la dynamique, énergie cinétique et potentielle, théorème de l'énergie mécanique, mouvement dans un champ uniforme (tir balistique), frottement fluide (vitesse limite), mouvement circulaire.</li>
<li><b>Oscillateurs</b> : masse-ressort (ω₀ = √(k/m)), pendule simple (T = 2π√(L/g)), amortissement, facteur de qualité.</li>
<li><b>Électrocinétique</b> : lois de Kirchhoff, diviseurs, régimes transitoires RC et RL (τ = RC, τ = L/R), énergie stockée (½CU², ½LI²).</li>
<li><b>Optique géométrique</b> : réfraction (n₁ sin i₁ = n₂ sin i₂, réflexion totale), lentilles minces (1/OA' − 1/OA = 1/f').</li>
<li><b>Thermodynamique</b> : gaz parfait (PV = nRT), premier principe (ΔU = W + Q), transformations isotherme et adiabatique (PV<sup>γ</sup> = cte).</li>
</ul>
<div class="box"><b>Réflexe de concours</b> : vérifier l'homogénéité (unités) de chaque résultat avant de choisir une réponse ; c'est ce qui élimine la plupart des leurres.</div>
"""

Q = []
# 1 chute libre
h = 20.0; v = math.sqrt(2 * g * h)
Q.append(ex('Objet lâché sans vitesse de 20 m de haut, sans frottement. Vitesse à l\'arrivée au sol ?', f'≈ {fr(v, 1)} m/s', ['≈ 392 m/s', '≈ 14,0 m/s', '≈ 9,8 m/s'],
            f'Énergie : ½ m v² = m g h ⇒ v = √(2gh) = √(2 × 9,81 × 20) ≈ {fr(v, 1)} m/s.'))
# 2 tir balistique portée
v0, a = 20.0, math.radians(45); R = v0 ** 2 * math.sin(2 * a) / g
Q.append(ex('Projectile lancé à 20 m/s à 45° sur un sol horizontal, sans frottement. Portée ?', f'≈ {fr(R, 1)} m', ['≈ 20,4 m', '≈ 28,8 m', '≈ 81,5 m'],
            f'Portée R = v₀² sin 2α / g = 400 × 1 / 9,81 ≈ {fr(R, 1)} m (maximale à 45°).'))
# 3 hauteur max
hm = (v0 * math.sin(a)) ** 2 / (2 * g)
Q.append(ex('Même tir : hauteur maximale ?', f'≈ {fr(hm, 1)} m', ['≈ 20,4 m', '≈ 40,8 m', '≈ 5,1 m'],
            f'h = (v₀ sin α)² / (2g) = 200 / 19,62 ≈ {fr(hm, 1)} m.'))
# 4 vitesse limite frottement linéaire
m, k = 0.1, 0.05; vl = m * g / k
Q.append(ex('Bille de 0,10 kg, frottement fluide F = −k v avec k = 0,05 kg/s. Vitesse limite de chute ?', f'≈ {fr(vl, 1)} m/s', ['≈ 0,5 m/s', '≈ 4,4 m/s', '≈ 2,0 m/s'],
            f'À la vitesse limite, m g = k v ⇒ v = m g / k = 0,981 / 0,05 ≈ {fr(vl, 1)} m/s.'))
# 5 mouvement circulaire
vv, r = 100.0, 2000.0; ac = vv ** 2 / r
Q.append(ex('Avion à 100 m/s en virage de rayon 2 000 m. Accélération centripète ?', f'{fr(ac)} m/s²', ['50 m/s²', '0,05 m/s²', '20 m/s²'],
            f'a = v² / R = 10 000 / 2 000 = {fr(ac)} m/s² (≈ 0,5 g).'))
# 6 ressort
km, mm = 200.0, 0.5; w0 = math.sqrt(km / mm); T = 2 * math.pi / w0
Q.append(ex('Masse de 0,5 kg sur un ressort de raideur 200 N/m. Période des oscillations ?', f'≈ {fr(T, 3)} s', ['≈ 0,05 s', '≈ 20 s', '≈ 3,18 s'],
            f'ω₀ = √(k/m) = √400 = 20 rad/s ; T = 2π / ω₀ ≈ {fr(T, 3)} s.'))
# 7 pendule
L = 1.0; Tp = 2 * math.pi * math.sqrt(L / g)
Q.append(ex('Pendule simple de 1 m (petites oscillations). Période ?', f'≈ {fr(Tp, 2)} s', ['≈ 1,00 s', '≈ 6,28 s', '≈ 0,32 s'],
            f'T = 2π √(L/g) = 2π √(1/9,81) ≈ {fr(Tp, 2)} s.'))
# 8 pendule 4x plus long
Q.append(ex('On multiplie par 4 la longueur d\'un pendule. Sa période :', 'double', ['est multipliée par 4', 'est divisée par 2', 'ne change pas'],
            'T ∝ √L : √4 = 2.'))
# 9 énergie ressort
x = 0.1; E = 0.5 * km * x ** 2
Q.append(ex('Ressort de 200 N/m comprimé de 10 cm. Énergie stockée ?', f'{fr(E)} J', ['10 J', '20 J', '0,5 J'],
            f'E = ½ k x² = 0,5 × 200 × 0,01 = {fr(E)} J (attention : x en mètres).'))
# 10 RC
R_, C_ = 10e3, 100e-6; tau = R_ * C_
Q.append(ex('Circuit RC : R = 10 kΩ, C = 100 µF. Constante de temps ?', f'{fr(tau)} s', ['0,1 s', '10 s', '1 000 s'],
            f'τ = R C = 10⁴ × 10⁻⁴ = {fr(tau)} s.'))
# 11 charge à 63 %
Q.append(ex('Charge d\'un condensateur par un échelon de tension E : u(τ) = ?', '≈ 0,63 E', ['≈ 0,37 E', '0,5 E', 'E'],
            'u(t) = E (1 − e^(−t/τ)) ; à t = τ : 1 − 1/e ≈ 0,63.'))
# 12 RL
L_, R2 = 0.2, 50.0
Q.append(ex('Bobine de 0,2 H en série avec 50 Ω. Constante de temps ?', f'{fr(L_ / R2 * 1000)} ms', ['10 s', '250 ms', '0,4 ms'],
            f'τ = L / R = 0,2 / 50 = 0,004 s = {fr(L_ / R2 * 1000)} ms.'))
# 13 diviseur de tension
E_, R1, R3 = 12.0, 1e3, 2e3; U = E_ * R3 / (R1 + R3)
Q.append(ex('Diviseur de tension : 12 V aux bornes de R₁ = 1 kΩ et R₂ = 2 kΩ en série. Tension aux bornes de R₂ ?', f'{fr(U)} V', ['4 V', '6 V', '24 V'],
            f'U₂ = E × R₂ / (R₁ + R₂) = 12 × 2/3 = {fr(U)} V.'))
# 14 résistances parallèle
Rp = 1 / (1 / 6 + 1 / 3)
Q.append(ex('Résistances de 6 Ω et 3 Ω en parallèle. Résistance équivalente ?', f'{fr(Rp)} Ω', ['9 Ω', '4,5 Ω', '0,5 Ω'],
            f'1/R = 1/6 + 1/3 = 1/2 ⇒ R = {fr(Rp)} Ω.'))
# 15 réfraction réflexion totale
n = 1.5; ic = math.degrees(math.asin(1 / n))
Q.append(ex('Verre d\'indice 1,5 dans l\'air. Angle limite de réflexion totale (sin iₗ = 1/n) ?', f'≈ {fr(ic, 1)}°', ['≈ 48,6°', '≈ 33,7°', '≈ 56,3°'],
            f'sin iₗ = 1 / 1,5 = 0,667 ⇒ iₗ ≈ {fr(ic, 1)}°. (48,6° est l\'angle de l\'eau, n = 1,33.)'))
# 16 lentille
f, OA = 0.10, -0.30; OAp = 1 / (1 / f + 1 / OA)
close(OAp, 0.15)
Q.append(ex('Lentille convergente f\' = 10 cm, objet à 30 cm devant (OA = −30 cm). Position de l\'image ?', f'{fr(OAp * 100)} cm après la lentille', ['7,5 cm après la lentille', '30 cm après la lentille', '15 cm avant la lentille'],
            f'Conjugaison : 1/OA\' = 1/f\' + 1/OA = 10 − 3,33 = 6,67 m⁻¹ ⇒ OA\' = {fr(OAp * 100)} cm (image réelle, grandissement −1/2).'))
# 17 gaz parfait
P, V, T = 1e5, 0.0224, 273.15; nmol = P * V / (8.314 * T)
Q.append(ex('Gaz parfait : 22,4 L à 1 bar et 0 °C. Quantité de matière ?', f'≈ {fr(nmol, 2)} mol', ['≈ 22,4 mol', '≈ 0,01 mol', '≈ 10 mol'],
            f'n = P V / (R T) = 10⁵ × 0,0224 / (8,314 × 273,15) ≈ {fr(nmol, 2)} mol.'))
# 18 isotherme pression
Q.append(ex('Compression isotherme d\'un gaz parfait : volume divisé par 3. La pression :', 'est multipliée par 3', ['est divisée par 3', 'est multipliée par 9', 'ne change pas'],
            'Isotherme : P V = cte (loi de Boyle-Mariotte).'))
# 19 adiabatique
gam = 1.4; T2 = 300 * 2 ** (gam - 1)
Q.append(ex('Air (γ = 1,4) à 300 K comprimé adiabatiquement et réversiblement : volume divisé par 2. Température finale ?', f'≈ {fr(T2)} K', ['600 K', '300 K', '≈ 423 K'],
            f'T V^(γ−1) = cte ⇒ T₂ = 300 × 2^0,4 ≈ {fr(T2)} K. (Échauffement des moteurs à compression.)'))
# 20 premier principe
Q.append(ex('Un gaz reçoit 500 J de chaleur et fournit 200 J de travail au milieu extérieur. Variation d\'énergie interne ?', '+300 J', ['+700 J', '−300 J', '+200 J'],
            'ΔU = W + Q avec W = −200 J (travail fourni) et Q = +500 J : ΔU = +300 J.'))
assert len(Q) == 20, len(Q)

MOD = {'id': 'e3-physique', 't': 'Épreuve d\'entraînement : physique (niveau EPL/S)', 'h': H, 'quiz': Q}
