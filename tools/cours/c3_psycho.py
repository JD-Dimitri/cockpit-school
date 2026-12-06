"""Cours III · Sélection ENAC — module 5 : tests psychotechniques (2e étape, à Toulouse : épreuves psychotechniques et psychomotrices).
Exemples du TYPE d'exercices (calcul mental, logique, représentation dans l'espace, attention, mémoire). Les épreuves réelles sont
informatisées et chronométrées ; leur contenu exact n'est pas publié. Réponses vérifiées ici."""
from commun import ex, fr

H = """
<p class="lead"><b>Tests psychotechniques.</b> Deuxième étape éliminatoire : une journée à Toulouse, sur ordinateur, <b>chronométrée</b>.
Le contenu exact n'est pas publié ; les exercices ci-dessous sont du <b>type</b> rencontré dans ces sélections [ESTIMÉ]. Ce qui compte : la justesse <b>et</b> la vitesse.</p>
<h3>Les familles d'épreuves</h3>
<ul>
<li><b>Calcul mental</b> rapide, sans papier : pourcentages, conversions, temps-distance-vitesse.</li>
<li><b>Logique</b> : suites de nombres, de lettres, de figures.</li>
<li><b>Représentation dans l'espace</b> : orientation, caps après plusieurs virages, rotation mentale.</li>
<li><b>Attention et mémoire</b> : retenir une consigne ou une série, repérer une anomalie, partager son attention entre deux tâches.</li>
<li><b>Psychomotricité</b> : coordination main-œil (garder un curseur sur une cible), réaction à des signaux. Ne se travaille que sur un logiciel dédié.</li>
</ul>
<div class="box"><b>Entraînement</b> : 20 minutes par jour de calcul mental sans calculatrice, et refaire ce module en se chronométrant : objectif <b>moins de 30 secondes par question</b>.</div>
"""

Q = []
Q.append(ex('Calcul mental : 15 % de 340 ?', '51', ['34', '45', '5,1'], '10 % = 34 ; 5 % = 17 ; total 51.'))
Q.append(ex('Calcul mental : 48 × 25 ?', '1 200', ['1 000', '960', '1 250'], '48 × 100 / 4 = 1 200.'))
Q.append(ex('Calcul mental : un avion parcourt 7 NM par minute. Vitesse en kt ?', '420 kt', ['70 kt', '700 kt', '4 200 kt'], '7 × 60 = 420 NM/h.'))
Q.append(ex('Calcul mental : 2 h 45 min de vol à 480 kt. Distance ?', '1 320 NM', ['1 200 NM', '1 296 NM', '1 440 NM'], '2,75 × 480 = 960 + 360 = 1 320 NM.'))
Q.append(ex('Calcul mental : 3/8 = ?', '0,375', ['0,38', '0,325', '0,833'], '1/8 = 0,125 ; × 3 = 0,375.'))
Q.append(ex('Suite : 2, 6, 12, 20, 30, ?', '42', ['40', '36', '44'], 'Écarts 4, 6, 8, 10, puis 12 : 30 + 12 = 42 (n × (n + 1)).'))
Q.append(ex('Suite : 1, 1, 2, 3, 5, 8, 13, ?', '21', ['18', '20', '26'], 'Suite de Fibonacci : chaque terme est la somme des deux précédents.'))
Q.append(ex('Suite : 3, 9, 27, 81, ?', '243', ['162', '108', '324'], 'Multiplication par 3.'))
Q.append(ex('Suite de lettres : A, C, F, J, O, ?', 'U', ['T', 'V', 'S'], 'Écarts +2, +3, +4, +5, puis +6 : O (15) + 6 = U (21).'))
Q.append(ex('Suite : 64, 32, 48, 24, 36, ?', '18', ['12', '27', '72'], 'Alternance ÷ 2 puis × 1,5 : 36 ÷ 2 = 18.'))
# orientation
h = (90 + 90 + 180 - 45) % 360
assert h == 315
Q.append(ex('Cap initial 090°. Virage de 90° à droite, puis demi-tour, puis 45° à gauche. Cap final ?', '315°', ['135°', '045°', '225°'],
            '090 + 90 = 180 ; demi-tour : 360 (000°) ; 45° à gauche : 315°.'))
Q.append(ex('Vous volez cap au nord ; la balise est à votre gauche (90°). Dans quelle direction est-elle par rapport à vous ?', 'à l\'ouest', ['à l\'est', 'au sud', 'au nord-ouest'],
            'Cap 360° : la gauche est le 270°, c\'est-à-dire l\'ouest.'))
Q.append(ex('Cap 240°. La piste est dans votre 3 heures (à droite, 90°). Cap pour y aller directement ?', '330°', ['150°', '270°', '060°'],
            '240 + 90 = 330°.'))
Q.append(ex('Un cube est peint en rouge puis découpé en 27 petits cubes égaux. Combien n\'ont aucune face peinte ?', '1', ['0', '8', '6'],
            'Seul le cube central (1 × 1 × 1) n\'a aucune face à l\'extérieur.'))
Q.append(ex('Même cube découpé en 27 : combien de petits cubes ont exactement 2 faces peintes ?', '12', ['8', '6', '24'],
            'Un par arête (12 arêtes) ; les 8 coins en ont 3, les 6 centres de face en ont 1.'))
Q.append(ex('Angle entre les deux aiguilles d\'une horloge à 3 h 30 ?', '75°', ['90°', '60°', '105°'],
            'À 3 h 30 : grande aiguille sur 6 (180°), petite à mi-chemin entre 3 et 4 (105°) : 180 − 105 = 75°.'))
w = 'interférence électrique'
assert w.count('e') == 5 and w.count('é') == 2
Q.append(ex('Attention : combien de « e » SANS accent dans « interférence électrique » ?', '5', ['7', '6', '4'],
            'interférence : 3 « e » (+ 1 « é ») ; électrique : 2 « e » (+ 1 « é »). Total 5 sans accent ; 7 en comptant les « é ». Lire la consigne exacte fait partie du test.'))
Q.append(ex('Mémoire : retenez « 7 4 9 1 6 ». Somme des chiffres de rang pair (2e et 4e) ?', '5', ['17', '13', '10'],
            '2e chiffre : 4 ; 4e chiffre : 1 ; somme 5.'))
Q.append(ex('Logique : tous les pilotes du club ont une licence. Paul n\'a pas de licence. Donc :', 'Paul n\'est pas pilote du club', ['Paul est pilote du club', 'on ne peut rien conclure', 'Paul est instructeur'],
            'Contraposée : si pilote du club ⇒ licence ; pas de licence ⇒ pas pilote du club.'))
Q.append(ex('Logique : 5 machines fabriquent 5 pièces en 5 minutes. Combien de temps pour que 100 machines fabriquent 100 pièces ?', '5 minutes', ['100 minutes', '20 minutes', '1 minute'],
            'Chaque machine fait 1 pièce en 5 minutes ; 100 machines font 100 pièces en 5 minutes.'))
assert len(Q) == 20, len(Q)

MOD = {'id': 'e5-psycho', 't': 'Tests psychotechniques : calcul mental, logique, espace, attention', 'h': H, 'quiz': Q}
