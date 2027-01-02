from _aide import ex, vv, defn, fig, T, fl, q

# Schéma 1 : boucle d'asservissement
S1 = fig(
    T(10, 95, 'consigne') + fl(70, 100, 110, 100) + '<circle cx="125" cy="100" r="15"/>' + T(118, 92, '+', 'middle', 12) + T(118, 125, '−', 'middle', 14) +
    fl(140, 100, 190, 100) + '<rect x="190" y="75" width="100" height="50" rx="6"/>' + T(240, 105, 'correcteur', 'middle') +
    fl(290, 100, 330, 100) + '<rect x="330" y="75" width="100" height="50" rx="6"/>' + T(380, 98, 'avion', 'middle') + T(380, 116, '(gouvernes)', 'middle', 12) +
    fl(430, 100, 505, 100) + T(470, 92, 'sortie', 'middle') +
    '<line x1="470" y1="100" x2="470" y2="185"/><line x1="470" y1="185" x2="125" y2="185"/>' + fl(125, 185, 125, 116) +
    '<rect x="250" y="165" width="100" height="40" rx="6" fill="var(--bg, #fff)"/>' + T(300, 190, 'capteur', 'middle') + T(180, 140, 'écart ε', 'middle', 12),
    'Boucle fermée : le correcteur agit sur l\'écart entre la consigne (par exemple l\'altitude sélectionnée) et la mesure. C\'est le principe du pilote automatique.', 520, 220)

# Schéma 2 : réponses indicielles
S2 = fig(
    '<line x1="50" y1="210" x2="490" y2="210"/><line x1="50" y1="210" x2="50" y2="20"/>' + T(485, 228, 'temps', 'end') +
    '<line x1="50" y1="70" x2="490" y2="70" stroke-dasharray="5 5"/>' + T(55, 62, 'valeur finale') +
    '<path d="M50,210 C90,110 150,80 260,72 L490,70" stroke-width="2.5"/>' + T(300, 95, '1er ordre (pas de dépassement)') +
    '<path d="M50,210 C80,40 120,30 150,55 C180,85 210,80 240,68 C270,60 300,70 330,70 L490,70" stroke-width="2.5" stroke-dasharray="2 0"/>' +
    T(160, 38, '2e ordre peu amorti : dépassement, oscillations'),
    'Réponse à un échelon de consigne : un système du premier ordre rejoint la consigne sans la dépasser ; un second ordre peu amorti la dépasse et oscille.', 520, 240)

H = f'''
<p>Les sciences de l\'ingénieur (SI) et l\'automatique étudient comment un système suit une consigne malgré les perturbations. Pilote automatique, commandes de vol
électriques du Rafale (avion naturellement instable, stabilisé par le calculateur), régulation de la poussée, du carburant, de la pressurisation : tout repose sur
des boucles d\'asservissement. C\'est un programme de première et deuxième année de classe préparatoire PSI, MP et PT.</p>

<h3>1. Système, modèle et boucle</h3>
{defn('Boucle ouverte, boucle fermée', '<p>En <b>boucle ouverte</b>, la commande est appliquée sans mesurer le résultat (une perturbation n\'est pas corrigée). '
'En <b>boucle fermée</b>, un capteur mesure la sortie, on calcule l\'écart ε = consigne − mesure, et un correcteur agit pour annuler cet écart.</p>')}
{S1}

<h3>2. Fonction de transfert</h3>
<p>Pour un système linéaire décrit par une équation différentielle à coefficients constants, la transformée de Laplace (variable p) change les dérivées en
multiplications : la sortie vaut S(p) = H(p)·E(p). Deux modèles reviennent sans cesse :</p>
<ul><li><b>Premier ordre</b> : H(p) = K/(1 + τp). Réponse à un échelon : s(t) = K·E<sub>0</sub>(1 − e<sup>−t/τ</sup>) ; 63 % de la valeur finale à t = τ, 95 % à 3τ.</li>
<li><b>Second ordre</b> : H(p) = K/(1 + 2ξp/ω<sub>0</sub> + p²/ω<sub>0</sub>²). ξ : amortissement ; ω<sub>0</sub> : pulsation propre. Si ξ < 1, la réponse dépasse la consigne ;
dépassement relatif D = exp(−πξ/√(1 − ξ²)) (16 % pour ξ = 0,5 ; 4,3 % pour ξ = 0,7).</li></ul>
{S2}
<p>En boucle fermée à retour unitaire, H<sub>BF</sub> = H<sub>BO</sub>/(1 + H<sub>BO</sub>). Pour un premier ordre de gain K en boucle ouverte, l\'erreur statique vaut 1/(1 + K) :
plus le gain est grand, plus l\'écart final est petit, mais un gain trop fort rend la boucle oscillante si le système a plusieurs ordres ou un retard.</p>

<h3>3. Stabilité et correcteurs</h3>
<ul><li>Un système linéaire est stable si tous les pôles de sa fonction de transfert sont à partie réelle strictement négative.</li>
<li>Marges de stabilité (gain, phase) : la distance à l\'oscillation. On vise souvent une marge de phase de 45° environ.</li>
<li><b>Correcteur PID</b> : u(t) = K<sub>p</sub>ε + K<sub>i</sub>∫ε dt + K<sub>d</sub> dε/dt. Le terme intégral annule l\'erreur statique ; le terme dérivé amortit.</li></ul>
{vv('le pilote automatique', '<p>Le mode « ALT » d\'un pilote automatique est une boucle externe (altitude) qui commande une boucle interne (assiette ou vitesse verticale), '
'elle-même agissant sur la profondeur. Les boucles internes sont rapides, les externes plus lentes : c\'est une structure en <b>cascade</b>. '
'Le mode de tenue de vitesse (automanette) est une autre boucle, sur la poussée.</p>')}
{vv('le Rafale, avion instable', '<p>Le Rafale est conçu avec une stabilité naturelle faible ou négative en tangage pour gagner en manœuvrabilité ; '
'ses commandes de vol électriques corrigent l\'assiette en permanence, bien plus vite qu\'un pilote. Sans calculateur, l\'avion ne serait pas pilotable : '
'c\'est la boucle fermée qui crée la stabilité [RÉFÉRENCÉ, présentation publique des commandes de vol électriques].</p>')}

<h3>Exercices corrigés</h3>
{ex(1, 1, '<p>Un système du premier ordre a un gain K = 2 et une constante de temps τ = 4 s. On applique un échelon de 5. Valeur finale, valeur à 4 s et à 12 s ?</p>',
'<p>Valeur finale K·E<sub>0</sub> = <b>10</b>. À t = τ : 10 × (1 − e<sup>−1</sup>) ≈ <b>6,3</b>. À 3τ : 10 × (1 − e<sup>−3</sup>) ≈ <b>9,5</b>.</p>')}
{ex(2, 2, '<p>Boucle fermée à retour unitaire autour de H<sub>BO</sub>(p) = K/(1 + τp). Calculer H<sub>BF</sub>, son gain statique, sa constante de temps et l\'erreur statique pour K = 9.</p>',
'<p>H<sub>BF</sub> = K/(1 + K + τp) = (K/(1 + K)) / (1 + (τ/(1 + K))p). Gain statique <b>0,9</b>, constante de temps <b>τ/10</b> (le bouclage rend le système 10 fois plus rapide), '
'erreur statique 1 − 0,9 = <b>10 %</b>. Un terme intégral l\'annulerait.</p>')}
{ex(3, 2, '<p>Un second ordre a ξ = 0,7 et ω<sub>0</sub> = 2 rad/s. Dépassement relatif ? Le même système avec ξ = 0,3 ?</p>',
'<p>D = exp(−π × 0,7/√(1 − 0,49)) = exp(−3,079) ≈ <b>4,6 %</b> (proche de la valeur usuelle 4,3 % retenue pour ξ = 0,707). '
'Avec ξ = 0,3 : exp(−π × 0,3/√0,91) = exp(−0,988) ≈ <b>37 %</b> : un pilote automatique aussi peu amorti ferait « pomper » l\'avion autour de l\'altitude.</p>')}
{ex(4, 3, '<p>Modèle simplifié de la tenue d\'altitude : ḣ = V·γ et la pente γ suit sa consigne avec un premier ordre de constante de temps τ<sub>γ</sub>. '
'Le correcteur impose γ<sub>c</sub> = K(h<sub>c</sub> − h). Écrire l\'équation différentielle de h et la condition pour une réponse sans oscillation.</p>',
'<p>τ<sub>γ</sub>γ̇ + γ = K(h<sub>c</sub> − h) et ḣ = Vγ ⇒ (τ<sub>γ</sub>/V)ḧ + ḣ/V + K h = K h<sub>c</sub>, soit <b>τ<sub>γ</sub>ḧ + ḣ + KV h = KV h<sub>c</sub></b>. '
'Second ordre : ω<sub>0</sub>² = KV/τ<sub>γ</sub> et 2ξ/ω<sub>0</sub> = 1/(KV) ⇒ ξ = 1/(2√(KVτ<sub>γ</sub>)). Pas d\'oscillation si ξ ≥ 1, soit <b>K ≤ 1/(4Vτ<sub>γ</sub>)</b>. '
'Plus l\'avion va vite, plus le gain doit être réduit : c\'est pourquoi les gains d\'un pilote automatique sont adaptés à la vitesse (« séquencement des gains »).</p>')}
{ex(5, 3, '<p>Un régulateur intégral pur u = K<sub>i</sub>∫ε dt commande un système de gain statique 1 sans dynamique. Montrer que l\'erreur s\'annule et donner sa loi d\'évolution.</p>',
'<p>s = u et ε = c − s ⇒ ṡ = K<sub>i</sub>(c − s) : premier ordre de constante de temps 1/K<sub>i</sub>, qui tend vers c. L\'erreur décroît comme <b>e<sup>−K<sub>i</sub>t</sup></b> et s\'annule : '
'c\'est la propriété fondamentale de l\'action intégrale.</p>')}
{ex(6, 4, '<p><b>Avion instable.</b> Le mouvement d\'incidence d\'un avion instable est modélisé par α̈ − a·α = b·δ (a > 0). Montrer qu\'en boucle ouverte une petite perturbation diverge. '
'Avec la loi δ = −k<sub>1</sub>α − k<sub>2</sub>α̇, à quelles conditions le système bouclé est-il stable ?</p>',
'<p>Sans commande : α = A e<sup>√a t</sup> + B e<sup>−√a t</sup> ; le premier terme <b>diverge</b>. Bouclé : α̈ + b k<sub>2</sub> α̇ + (b k<sub>1</sub> − a) α = 0. '
'Polynôme r² + b k<sub>2</sub> r + (b k<sub>1</sub> − a) : stable (racines à partie réelle négative) si <b>b k<sub>2</sub> > 0 et b k<sub>1</sub> > a</b>. '
'Le retour en incidence doit dépasser l\'instabilité naturelle ; le retour en vitesse de tangage apporte l\'amortissement. C\'est le cœur d\'une commande de vol électrique.</p>')}
{ex(7, 5, '<p><b>Choix d\'un gain.</b> Dans l\'exercice 6, a = 4 s⁻², b = 20 s⁻². On veut ω<sub>0</sub> = 4 rad/s et ξ = 0,7. Calculer k<sub>1</sub> et k<sub>2</sub>, puis le temps de réponse à 5 % '
'(ordre de grandeur t<sub>5%</sub> ≈ 3/(ξω<sub>0</sub>)).</p>',
'<p>Identification : b k<sub>1</sub> − a = ω<sub>0</sub>² = 16 ⇒ <b>k<sub>1</sub> = 1</b> ; b k<sub>2</sub> = 2ξω<sub>0</sub> = 5,6 ⇒ <b>k<sub>2</sub> = 0,28 s</b>. '
't<sub>5%</sub> ≈ 3/(0,7 × 4) ≈ <b>1,1 s</b>. Ces valeurs sont pédagogiques [SIMULÉ] ; les lois réelles sont bien plus riches (protections de domaine, limiteurs de facteur de charge).</p>')}
'''

MOD = {'id': 'm5-si', 't': 'Sciences de l\'ingénieur : asservissements, pilote automatique, commandes de vol électriques', 'h': H, 'quiz': [
    q('Dans une boucle fermée, le correcteur agit sur :', ['l\'écart entre consigne et mesure', 'la consigne seule', 'la mesure seule', 'la perturbation directement'], 0, 'ε = consigne − mesure.'),
    q('Un premier ordre atteint 63 % de sa valeur finale au bout de :', ['τ', '3τ', 'τ/2', '10τ'], 0, '1 − e⁻¹ ≈ 0,63.'),
    q('Le terme intégral d\'un PID sert à :', ['annuler l\'erreur statique', 'amortir les oscillations', 'accélérer sans limite', 'filtrer le bruit'], 0, 'Tant qu\'un écart subsiste, l\'intégrale augmente.'),
    q('Un système linéaire est stable si ses pôles sont :', ['à partie réelle strictement négative', 'à partie réelle positive', 'imaginaires purs', 'nuls'], 0, 'Les modes e^(pt) décroissent.'),
    q('Un second ordre avec ξ = 0,3 :', ['dépasse fortement la consigne et oscille', 'ne dépasse jamais', 'diverge', 'est un premier ordre'], 0, 'Dépassement d\'environ 37 %.'),
    q('En boucle fermée à retour unitaire, H_BF vaut :', ['H_BO/(1 + H_BO)', 'H_BO·(1 + H_BO)', '1/H_BO', 'H_BO − 1'], 0, 'Formule de Black.'),
    q('Un avion instable comme le Rafale vole grâce à :', ['ses commandes de vol électriques en boucle fermée', 'un centrage très avant', 'un empennage géant', 'l\'automanette'], 0, 'Le calculateur corrige l\'instabilité en permanence.'),
    q('Une structure en cascade signifie :', ['une boucle externe lente commande une boucle interne rapide', 'deux correcteurs en série sans capteur', 'un système du troisième ordre', 'un correcteur sans gain'], 0, 'Altitude → assiette → gouverne.'),
    q('Augmenter le gain d\'une boucle à premier ordre :', ['réduit l\'erreur statique et accélère la réponse', 'augmente l\'erreur statique', 'ralentit le système', 'n\'a aucun effet'], 0, 'Erreur 1/(1 + K), constante de temps τ/(1 + K).'),
    q('Le « séquencement des gains » d\'un pilote automatique consiste à :', ['adapter les gains à la vitesse et à l\'altitude', 'mettre les gains à zéro', 'doubler les gains en croisière', 'ne garder que le terme intégral'], 0, 'La dynamique de l\'avion change avec le point de vol.'),
    q('Le dépassement relatif d\'un second ordre avec ξ ≈ 0,7 vaut environ :', ['4 à 5 %', '50 %', '0 %', '100 %'], 0, 'exp(−πξ/√(1 − ξ²)).'),
    q('La transformée de Laplace transforme une dérivation en :', ['une multiplication par p', 'une division par p', 'une addition', 'une exponentielle'], 0, 'À conditions initiales nulles.'),
]}
