from _aide import ex, vv, defn, fig, T, fl, q
import html


def code(s):
    return '<pre><code>' + html.escape(s.strip('\n')) + '</code></pre>'


# Schéma : dichotomie
S1 = fig(
    '<line x1="40" y1="150" x2="500" y2="150"/>'
    '<path d="M60,230 C160,220 230,180 280,150 C330,120 400,60 480,30" stroke-width="2.5"/>'
    '<line x1="100" y1="140" x2="100" y2="160"/><line x1="460" y1="140" x2="460" y2="160"/><line x1="280" y1="135" x2="280" y2="165"/>' +
    T(100, 178, 'a', 'middle') + T(460, 178, 'b', 'middle') + T(280, 182, 'm = (a + b)/2', 'middle') + T(300, 120, 'racine') +
    T(270, 40, 'f(a) et f(m) de signes contraires ⇒ la racine est dans [a, m]', 'middle'),
    'Dichotomie : à chaque étape, on garde la moitié de l\'intervalle où la fonction change de signe. L\'erreur est divisée par 2 à chaque itération.', 520, 240)

H = f'''
<p>L'informatique des concours scientifiques s'enseigne en Python : algorithmique, structures de données, simulation numérique.
Ce sont exactement les outils du simulateur : intégrer les équations du vol, chercher le terrain le plus proche, trier des données, estimer un coût de calcul.</p>

<h3>1. Les bases du langage</h3>
{code("""
def kt_vers_ms(v_kt):
    \"\"\"Convertit des nœuds en mètres par seconde (1 kt = 1 852 m / 3 600 s).\"\"\"
    return v_kt * 1852 / 3600

for v in range(100, 301, 50):        # 100, 150, 200, 250, 300
    print(v, "kt =", round(kt_vers_ms(v), 1), "m/s")
""")}
<ul><li>Types : int, float, bool, str, list, dict, tuple. Une liste est modifiable, un tuple non.</li>
<li>Structures : if / elif / else ; for (nombre de tours connu) ; while (condition d'arrêt) ; fonctions avec return.</li>
<li>Bonnes pratiques : noms explicites, une fonction = une tâche, tests sur des cas connus.</li></ul>

<h3>2. Complexité</h3>
<p>On compte le nombre d'opérations en fonction de la taille n des données : O(1) constant, O(log n) dichotomie, O(n) parcours, O(n log n) tri efficace, O(n²) double boucle.
Doubler n double le temps d'un algorithme en O(n), le quadruple en O(n²). Un calcul exécuté 60 fois par seconde dans un simulateur doit rester léger.</p>

<h3>3. Méthodes numériques</h3>
<ul><li><b>Dichotomie</b> : racine d'une fonction continue qui change de signe sur [a, b] ; environ log<sub>2</sub>((b − a)/ε) itérations pour une précision ε.</li>
<li><b>Euler</b> : intégration pas à pas d'une équation différentielle y′ = f(t, y) ; erreur proportionnelle au pas h.</li>
<li><b>Méthode des rectangles ou des trapèzes</b> : valeur approchée d'une intégrale (carburant consommé à partir d'un débit relevé).</li></ul>
{S1}
{vv('le moteur de vol du simulateur', '<p>À chaque image, le simulateur calcule les forces (portance, traînée, poussée, poids), en déduit l\'accélération, puis avance la vitesse et la position '
'd\'un petit pas de temps : c\'est une intégration numérique comme dans l\'exercice 4. Un test automatique vérifie que deux versions du moteur donnent exactement les mêmes trajectoires.</p>')}

<h3>4. Recherche et tri</h3>
<p>Recherche dans une liste non triée : O(n). Dans une liste triée : dichotomie en O(log n). Tri par insertion : O(n²) ; tri fusion : O(n log n).
En Python, <code>sorted()</code> trie en O(n log n).</p>

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Écrire une fonction qui convertit une altitude en pieds vers des mètres (1 ft = 0,3048 m), puis afficher les niveaux de vol FL100 à FL400 de 100 en 100 avec leur altitude en mètres.</p>',
code("""
def ft_vers_m(ft):
    return ft * 0.3048

for fl in range(100, 401, 100):
    print("FL", fl, ":", round(ft_vers_m(fl * 100)), "m")   # FL100 = 10 000 ft = 3 048 m
"""))}
{ex(2, 2, '<p>Un vol est découpé en tronçons : durées (min) [20, 180, 25] et débits (kg/h) [3 200, 2 400, 1 500]. Écrire une fonction qui calcule le carburant total.</p>',
code("""
def carburant(durees_min, debits_kg_h):
    total = 0
    for d, q in zip(durees_min, debits_kg_h):
        total += q * d / 60
    return total

print(carburant([20, 180, 25], [3200, 2400, 1500]))   # 1066,7 + 7200 + 625 = 8 891,7 kg
""") + '<p>Résultat : <b>≈ 8 892 kg</b>. Complexité O(n) en nombre de tronçons.</p>')}
{ex(3, 3, '<p>Programmer la dichotomie et l\'utiliser pour trouver la racine de x³ − 2x − 5 sur [2, 3] à 10<sup>−6</sup> près. Combien d\'itérations ?</p>',
code("""
def dichotomie(f, a, b, eps=1e-6):
    n = 0
    while b - a > eps:
        m = (a + b) / 2
        if f(a) * f(m) <= 0:
            b = m
        else:
            a = m
        n += 1
    return (a + b) / 2, n

print(dichotomie(lambda x: x**3 - 2*x - 5, 2, 3))   # (2,094551…, 20)
""") + '<p>Racine <b>≈ 2,094 551</b> en <b>20 itérations</b> : log<sub>2</sub>(1/10<sup>−6</sup>) ≈ 19,9.</p>')}
{ex(4, 4, '<p>Un parachutiste de 80 kg tombe avec une traînée kv² (k = 0,25 kg/m). Écrire l\'équation du mouvement, simuler 20 s par la méthode d\'Euler (pas 0,1 s), '
'et comparer à la vitesse limite théorique.</p>',
'<p>m dv/dt = mg − kv², vitesse limite quand dv/dt = 0 : v<sub>lim</sub> = √(mg/k) = √(80 × 9,81/0,25) ≈ <b>56,0 m/s</b>.</p>' +
code("""
m, k, g = 80, 0.25, 9.81
v, t, h = 0.0, 0.0, 0.1
while t < 20:
    v += h * (g - k / m * v * v)   # pas d'Euler
    t += h
print(round(v, 2))   # ≈ 55,94 m/s, contre 55,93 m/s pour la solution exacte v_lim·tanh(t·√(gk/m))
""") + '<p>Après 20 s, l\'objet est pratiquement à sa vitesse limite. Réduire h rapproche Euler de la solution exacte.</p>')}
{ex(5, 5, '<p>Écrire une fonction qui, à partir d\'une liste de terrains (nom, latitude, longitude), renvoie le terrain le plus proche de l\'avion (distance orthodromique). '
'Quelle est sa complexité ? Comment l\'accélérer pour des milliers de terrains interrogés 60 fois par seconde ?</p>',
code("""
from math import radians, sin, cos, asin, sqrt

def distance_km(la1, lo1, la2, lo2, R=6371):
    la1, lo1, la2, lo2 = map(radians, (la1, lo1, la2, lo2))
    h = sin((la2 - la1) / 2)**2 + cos(la1) * cos(la2) * sin((lo2 - lo1) / 2)**2
    return 2 * R * asin(sqrt(h))

def plus_proche(lat, lon, terrains):
    meilleur, dmin = None, float("inf")
    for nom, la, lo in terrains:
        d = distance_km(lat, lon, la, lo)
        if d < dmin:
            meilleur, dmin = nom, d
    return meilleur, dmin
""") + '<p>Complexité <b>O(n)</b> par recherche. Pour accélérer : précalculer une grille (ou un arbre k-d) qui regroupe les terrains par case, et ne tester que les cases voisines ; '
'ou ne recalculer qu\'une fois par seconde, la position changeant peu entre deux images. C\'est la fonction « nearest airport » des systèmes de bord, utile pour un déroutement d\'urgence.</p>')}
'''

MOD = {'id': 'm5-info', 't': 'Informatique : Python, complexité, méthodes numériques', 'h': H, 'quiz': [
    q('La dichotomie sur [0, 1] pour une précision de 10⁻³ demande environ :', ['10 itérations', '1 000 itérations', '3 itérations', '100 itérations'], 0, '2¹⁰ = 1 024.'),
    q('Un tri fusion a une complexité de :', ['O(n log n)', 'O(n²)', 'O(n)', 'O(1)'], 0, 'Diviser pour régner.'),
    q('range(0, 10, 2) produit :', ['0, 2, 4, 6, 8', '0, 2, 4, 6, 8, 10', '2, 4, 6, 8, 10', '0 à 10'], 0, 'La borne supérieure est exclue.'),
    q('La méthode d\'Euler a une erreur globale proportionnelle :', ['au pas h', 'à h²', 'à 1/h', 'au nombre de variables'], 0, 'Méthode d\'ordre 1.'),
    q('Chercher un élément dans une liste triée par dichotomie coûte :', ['O(log n)', 'O(n)', 'O(n²)', 'O(1)'], 0, 'On divise par 2 à chaque étape.'),
    q('En Python, une liste diffère d\'un tuple car :', ['elle est modifiable', 'elle est plus rapide', 'elle ne contient que des nombres', 'elle est triée'], 0, 'Le tuple est immuable.'),
    q('Une double boucle sur n éléments a une complexité :', ['O(n²)', 'O(n)', 'O(log n)', 'O(2n)'], 0, 'n × n opérations.'),
    q('La vitesse limite d\'un objet soumis à mg − kv² vaut :', ['√(mg/k)', 'mg/k', 'k/m', 'g·t'], 0, 'Accélération nulle.'),
    q('Pour approcher une intégrale à partir de mesures, on peut utiliser :', ['la méthode des trapèzes', 'la dichotomie', 'le tri fusion', 'la récursivité seule'], 0, 'Somme d\'aires de trapèzes.'),
    q('Pourquoi tester une fonction sur des cas connus ?', ['pour détecter les erreurs avant de s\'y fier', 'pour la rendre plus rapide', 'pour réduire sa complexité', 'ce n\'est pas utile'], 0, 'Un résultat non vérifié n\'est pas fiable.'),
]}
