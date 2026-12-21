from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : arbre de probabilités (Bayes)
S1 = fig(
    '<line x1="60" y1="130" x2="220" y2="60"/><line x1="60" y1="130" x2="220" y2="200"/>'
    '<line x1="240" y1="60" x2="400" y2="30"/><line x1="240" y1="60" x2="400" y2="90"/>'
    '<line x1="240" y1="200" x2="400" y2="170"/><line x1="240" y1="200" x2="400" y2="230"/>' +
    T(225, 64, 'Panne') + T(225, 204, 'Pas de panne') + T(110, 84, 'p') + T(110, 186, '1 − p') +
    T(405, 34, 'alarme') + T(405, 94, 'silence') + T(405, 174, 'alarme (fausse)') + T(405, 234, 'silence') +
    T(300, 36, 's') + T(300, 92, '1 − s') + T(300, 176, 'f') + T(300, 230, '1 − f'),
    'Arbre de probabilités : p = probabilité de panne, s = sensibilité du détecteur, f = taux de fausse alarme. P(panne | alarme) = ps / (ps + (1 − p)f).', 520, 250)

# Schéma 2 : loi normale
S2 = fig(
    '<line x1="40" y1="210" x2="500" y2="210"/>'
    '<path d="M60,208 C150,206 190,190 220,140 C245,95 255,40 270,40 C285,40 295,95 320,140 C350,190 390,206 480,208" stroke-width="2.5"/>'
    '<line x1="270" y1="40" x2="270" y2="210" stroke-dasharray="4 4"/><line x1="220" y1="140" x2="220" y2="210" stroke-dasharray="4 4"/><line x1="320" y1="140" x2="320" y2="210" stroke-dasharray="4 4"/>' +
    T(270, 228, 'μ', 'middle') + T(220, 228, 'μ − σ', 'middle') + T(320, 228, 'μ + σ', 'middle') + T(370, 120, '68 % entre μ ± σ') + T(370, 140, '95 % entre μ ± 2σ') + T(370, 160, '99,7 % entre μ ± 3σ'),
    'Loi normale (gaussienne) de moyenne μ et d\'écart type σ : la cloche décrit la dispersion de mesures et de trajectoires.', 520, 240)

H = f'''
<p>La sécurité aérienne se raisonne en probabilités : une panne « catastrophique » doit être « extrêmement improbable », de l'ordre
de 10<sup>−9</sup> par heure de vol pour un avion de transport (objectif réglementaire de certification [RÉFÉRENCÉ]).
Les probabilités servent aussi à interpréter une alarme, à dimensionner une redondance et à mesurer une dispersion.</p>

<h3>1. Vocabulaire et règles</h3>
<ul><li>0 ≤ P(A) ≤ 1 ; P(Ā) = 1 − P(A) ; P(A ∪ B) = P(A) + P(B) − P(A ∩ B).</li>
<li><b>Probabilité conditionnelle</b> : P(A | B) = P(A ∩ B) / P(B).</li>
<li><b>Indépendance</b> : P(A ∩ B) = P(A)·P(B). Attention : deux moteurs d'un même avion ne sont pas parfaitement indépendants (même carburant, même maintenance, mêmes oiseaux).</li>
<li><b>Probabilités totales</b> : P(B) = Σ P(B | A<sub>i</sub>)P(A<sub>i</sub>) pour une partition (A<sub>i</sub>).</li></ul>
{defn('Formule de Bayes', '<p>P(A | B) = P(B | A)·P(A) / P(B). Elle « retourne » le conditionnement : de la fiabilité d\'un détecteur, on déduit ce que signifie une alarme.</p>')}
{S1}
{vv('pourquoi croire une alarme rare ?', '<p>Une panne réelle très rare et un détecteur imparfait donnent beaucoup de fausses alarmes en proportion (exercice 3). '
'Pourtant la règle des équipages est de traiter chaque alarme comme réelle jusqu\'à preuve du contraire : le coût d\'une erreur dans l\'autre sens est inacceptable. '
'Les constructeurs travaillent donc à réduire le taux de fausses alarmes, pour que les équipages gardent confiance.</p>')}

<h3>2. Variables aléatoires</h3>
<p>Espérance E(X) = Σ x<sub>i</sub>P(X = x<sub>i</sub>) (moyenne à long terme) ; variance V(X) = E(X²) − E(X)² ; écart type σ = √V.</p>
<ul><li><b>Loi binomiale</b> B(n, p) : nombre de succès en n essais indépendants. P(X = k) = C(n, k) p<sup>k</sup>(1 − p)<sup>n−k</sup> ; E = np ; V = np(1 − p).</li>
<li><b>Loi de Poisson</b> P(λ) : nombre d'événements rares sur une durée ; P(X = k) = e<sup>−λ</sup>λ<sup>k</sup>/k! ; E = V = λ.</li>
<li><b>Loi normale</b> N(μ, σ²) : dispersion de mesures ; on se ramène à Z = (X − μ)/σ, de loi N(0, 1).</li></ul>
{S2}

<h3>3. Fiabilité et redondance</h3>
<p>Systèmes <b>en série</b> (tous nécessaires) : P(fonctionne) = Π p<sub>i</sub>. Systèmes <b>en parallèle</b> (un seul suffit) : P(tout tombe en panne) = Π q<sub>i</sub>.
C'est pourquoi un avion de ligne a trois circuits hydrauliques indépendants et plusieurs sources électriques. Le point faible reste le
<b>mode commun</b> : un événement qui atteint tous les systèmes à la fois (rupture d'un disque de turbine qui coupe les trois circuits hydrauliques du vol United 232 en 1989 [RÉFÉRENCÉ NTSB]).</p>
{vv('le biréacteur au-dessus de l\'océan', '<p>Les vols long-courriers des biréacteurs (ETOPS) sont autorisés parce que la probabilité de perdre les deux moteurs indépendamment pendant le temps '
'de déroutement est extrêmement faible. L\'autorisation exige en plus une maintenance séparée des deux moteurs, pour limiter le mode commun.</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>On lance deux dés équilibrés. Quelle est la probabilité que la somme fasse 7 ?</p>',
'<p>36 issues équiprobables ; 6 donnent 7 : (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). <b>P = 6/36 = 1/6</b>.</p>')}
{ex(2, 2, '<p>Trois circuits hydrauliques indépendants ont chacun une probabilité 10<sup>−3</sup> de défaillance pendant un vol. '
'Quelle est la probabilité de les perdre tous ? Pourquoi le résultat réel peut-il être bien moins bon ?</p>',
'<p>En parallèle et indépendants : (10<sup>−3</sup>)³ = <b>10<sup>−9</sup></b>. Mais l\'indépendance est une hypothèse : un mode commun (débris de moteur, '
'incendie, erreur de maintenance identique) peut toucher les trois à la fois. La certification exige d\'analyser ces modes communs (séparation physique des circuits).</p>')}
{ex(3, 3, '<p>Une panne a une probabilité p = 0,001 par vol. Le détecteur la signale dans 99 % des cas (s = 0,99) et déclenche une fausse alarme dans 2 % des vols sans panne (f = 0,02). '
'L\'alarme retentit : quelle est la probabilité qu\'il y ait vraiment une panne ?</p>',
'<p>P(alarme) = ps + (1 − p)f = 0,000 99 + 0,999 × 0,02 = 0,000 99 + 0,019 98 = 0,020 97. '
'P(panne | alarme) = 0,000 99 / 0,020 97 ≈ <b>4,7 %</b>. Plus de 95 % des alarmes sont fausses : c\'est l\'effet de la rareté de la panne (« paradoxe » des faux positifs). '
'Diviser f par 10 ferait monter cette probabilité vers 33 %.</p>')}
{ex(4, 4, '<p>Sur une ligne, chaque vol a, indépendamment des autres, une probabilité 0,1 d\'être retardé. Sur 20 vols, X compte les vols retardés. '
'Donner la loi de X, son espérance, sa variance, puis P(X ≥ 3).</p>',
'<p>X suit B(20 ; 0,1) ; E(X) = 2 ; V(X) = 20 × 0,1 × 0,9 = 1,8. P(X = 0) = 0,9<sup>20</sup> ≈ 0,1216 ; P(X = 1) = 20 × 0,1 × 0,9<sup>19</sup> ≈ 0,2702 ; '
'P(X = 2) = 190 × 0,01 × 0,9<sup>18</sup> ≈ 0,2852. <b>P(X ≥ 3) = 1 − 0,6770 ≈ 0,323</b>.</p>')}
{ex(5, 5, '<p>Le point de toucher des roues à l\'atterrissage, mesuré depuis le seuil, suit une loi normale de moyenne 450 m et d\'écart type 60 m [hypothèse d\'exercice]. '
'1) Probabilité de toucher au-delà de 600 m ? 2) Quel écart type faudrait-il pour que cette probabilité tombe à 10<sup>−3</sup> ?</p>',
'<p>1) Z = (600 − 450)/60 = 2,5 ; P(Z &gt; 2,5) ≈ <b>0,62 %</b> (environ un atterrissage sur 160). '
'2) Il faut 150/σ ≥ z<sub>0,999</sub> = 3,09 ⇒ <b>σ ≤ 48,5 m</b>. C\'est l\'intérêt d\'une approche stabilisée : réduire la dispersion plutôt que viser plus court. '
'Les « long landings » font partie des causes classiques de sorties de piste.</p>')}
'''

MOD = {'id': 'm5-proba', 't': 'Probabilités et statistiques : fiabilité, alarmes, dispersion', 'h': H, 'quiz': [
    q('Si A et B sont indépendants, P(A ∩ B) vaut :', ['P(A)·P(B)', 'P(A) + P(B)', 'P(A)/P(B)', '0'], 0, 'Définition de l\'indépendance.'),
    q('Deux moteurs indépendants, chacun en panne avec la probabilité 10⁻⁴ sur un vol. Probabilité de double panne :', ['10⁻⁸', '2 × 10⁻⁴', '10⁻⁴', '10⁻²'], 0, 'Produit des probabilités, si l\'indépendance est vraie.'),
    q('La formule de Bayes permet de calculer :', ['P(A | B) à partir de P(B | A)', 'une espérance', 'une variance', 'une intégrale'], 0, 'Elle retourne le conditionnement.'),
    q('Pour une loi binomiale B(n, p), l\'espérance vaut :', ['np', 'np(1 − p)', 'n/p', 'p/n'], 0, 'Nombre moyen de succès.'),
    q('Pour une loi normale, la proportion des valeurs entre μ − 2σ et μ + 2σ est d\'environ :', ['95 %', '68 %', '99,7 %', '50 %'], 0, 'Règle 68 – 95 – 99,7.'),
    q('Pour des systèmes en série, la fiabilité globale est :', ['le produit des fiabilités', 'la somme des fiabilités', 'la plus grande', 'la moyenne'], 0, 'Tous doivent fonctionner.'),
    q('Une panne très rare et un détecteur à 2 % de fausses alarmes : la plupart des alarmes sont…', ['fausses', 'vraies', 'impossibles', 'certaines'], 0, 'Effet de la rareté : beaucoup plus de vols sans panne que de pannes.'),
    q('L\'objectif de certification pour une défaillance catastrophique est de l\'ordre de :', ['10⁻⁹ par heure de vol', '10⁻² par vol', '10⁻⁵ par an', '1 sur 1 000'], 0, '« Extrêmement improbable » : de l\'ordre de 10⁻⁹ par heure.'),
    q('Un « mode commun » désigne :', ['un événement qui atteint plusieurs systèmes redondants à la fois', 'un mode de pilotage', 'une moyenne', 'une panne isolée'], 0, 'Il casse l\'hypothèse d\'indépendance.'),
    q('La variance d\'une loi de Poisson de paramètre λ vaut :', ['λ', 'λ²', '√λ', '1/λ'], 0, 'Espérance et variance valent λ.'),
]}
