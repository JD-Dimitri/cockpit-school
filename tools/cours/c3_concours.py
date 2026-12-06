"""Cours III · Sélection ENAC (EPL/S) — module 1 : à quoi ressemble une très forte sélection.
Demande de l'auteur du 02/12/2026 : « Dans les cours ajouter un cours niveau ENAC très sélectif. On veut voir ce à quoi
ressemble une très forte sélection. »
Sources consultées le 02/12/2026 : notice officielle EPL/S 2026 (concours.enac.fr, extraits), notices EPL/U-EPL/P 2025-2026,
notice EPL/S 2013 et 2015 (conditions et étapes éliminatoires). Les chiffres d'inscrits ne sont pas publiés dans ces notices :
l'entonnoir chiffré ci-dessous est un EXEMPLE [SIMULÉ], pas une statistique."""
from commun import ex, fr, close

# Entonnoir d'exemple [SIMULÉ] : 1 000 inscrits, taux de passage supposés à chaque étape
STEPS = [
    ('Inscrits', 1000),
    ('Présents aux écrits', 850),
    ('Admissibles (écrits : maths, physique, anglais)', 170),
    ('Retenus après psychotechnique et psychomotricité', 60),
    ('Retenus après épreuves psychologiques et oral d\'anglais', 20),
    ('Aptes à la visite médicale de classe 1, classés dans les places', 14),
]
bars = ''.join(
    f'<div style="margin:3px 0"><div style="background:#38bdf8;height:16px;width:{max(1.2, n / 10):.1f}%;border-radius:3px"></div>'
    f'<small>{t} : <b>{fr(n)}</b> ({fr(n / 10, 1)} %)</small></div>' for t, n in STEPS)

H = f"""
<p class="lead"><b>Cours III · Sélection ENAC.</b> Ce cours montre ce qu'est une sélection <b>très forte</b> : celle des élèves pilotes de ligne
(EPL) de l'École nationale de l'aviation civile, école publique dont la formation de pilote est financée par l'État. Les modules suivants donnent
des épreuves d'entraînement au niveau réel : mathématiques, physique, anglais et tests psychotechniques.</p>

<h3>1. Trois voies, très peu de places</h3>
<ul>
<li><b>EPL/S</b> (scientifique, sans expérience aéronautique) : la voie principale, environ 14 places (2025) [RÉFÉRENCÉ].</li>
<li><b>EPL/U</b> (titulaires du théorique ATPL) : environ 4 places ; <b>EPL/P</b> (titulaires d'une licence professionnelle) : environ 2 places (notices 2025 et 2026) [RÉFÉRENCÉ].</li>
</ul>
<p>Conditions EPL/S (notice 2026) : avoir <b>plus de 16 ans et moins de 23 ans</b> au 1<sup>er</sup> janvier de l'année du concours ; avoir validé
60 crédits ECTS scientifiques (une année de classe préparatoire ou de licence scientifique) ; être ressortissant de l'Union européenne ou de l'EEE
(notices antérieures). EPL/U : moins de 28 ans ; EPL/P : moins de 30 ans. On ne peut se présenter <b>que trois fois</b> aux concours EPL, toutes voies confondues [RÉFÉRENCÉ].</p>

<h3>2. Une suite d'étapes toutes éliminatoires</h3>
<ol>
<li><b>Écrits d'admissibilité</b> (une journée, fin mars) : mathématiques 2 h (programme de 1<sup>re</sup> année PCSI), physique 2 h (programme MPSI),
anglais 2 h ; coefficient 1 chacun. <b>Notes éliminatoires : moins de 5/20 en mathématiques ou en physique, moins de 10/20 en anglais</b> [RÉFÉRENCÉ].</li>
<li><b>Épreuves psychotechniques et psychomotrices</b> (une journée à Toulouse, mai) : calcul mental, logique, mémoire, attention, représentation dans l'espace, coordination.</li>
<li><b>Épreuves psychologiques et oral d'anglais</b> (une journée à Toulouse, juin) : entretien, tests de personnalité, travail en groupe.</li>
<li><b>Visite médicale de classe 1</b> (aptitude du pilote professionnel).</li>
</ol>
<p>Une élimination à l'une de ces épreuves (hors écrits EPL/S) élimine des trois concours EPL de l'année. Surtout : les seuils ne suffisent pas.
<b>C'est un classement</b> : seuls les premiers, dans la limite des places, sont admis. Avoir 12/20 partout peut ne pas suffire si d'autres ont 15.</p>

<h3>3. À quoi ressemble l'entonnoir</h3>
<p><b>Exemple [SIMULÉ]</b>, pour se représenter l'ordre de grandeur (les notices ne publient pas le nombre d'inscrits) : 1 000 inscrits pour 14 places.</p>
<div class="box">{bars}</div>
<p>Dans cet exemple, <b>1,4 %</b> des inscrits sont admis : environ <b>1 sur 70</b>. Chaque étape retire la majorité des candidats restants,
et chacun peut être éliminé sur un seul point faible (une épreuve sous le seuil, un test d'attention raté, une inaptitude médicale).</p>

<h3>4. Ce que cela demande</h3>
<ul>
<li>Un niveau solide de <b>première année de classe préparatoire</b> en mathématiques et en physique, et de la <b>vitesse</b> : 2 h par épreuve, souvent sous forme de QCM.</li>
<li>Un anglais courant (le seuil de 10/20 est le plus exigeant des trois).</li>
<li>Des aptitudes qui se travaillent : calcul mental sans calculatrice, attention partagée, représentation dans l'espace, sang-froid.</li>
<li>Une bonne santé (classe 1) : la faire vérifier <b>avant</b> de s'engager dans la préparation.</li>
</ul>
<div class="box"><b>Comparaison</b> : en école privée, la sélection est surtout financière (formation intégrée de l'ordre de 100 000 € et plus) ;
à l'ENAC, la formation est gratuite mais l'entrée est l'une des plus sélectives de France. Durée de la formation : de l'ordre de 2 à 3 ans [ESTIMÉ].</div>
<p><small>Sources : notice officielle EPL/S 2026 et notices EPL/U-EPL/P 2025-2026 (concours.enac.fr), consultées le 02/12/2026.
Vérifiez toujours la notice de l'année en cours : places, dates et conditions changent.</small></p>
"""

Q = []
Q.append(ex('Concours EPL/S : limite d\'âge (au 1er janvier de l\'année du concours) ?', 'plus de 16 ans et moins de 23 ans',
            ['plus de 18 ans et moins de 30 ans', 'moins de 28 ans', 'aucune limite'],
            'Notice EPL/S 2026. Les voies EPL/U (moins de 28 ans) et EPL/P (moins de 30 ans) ont des limites différentes.'))
Q.append(ex('Note éliminatoire en anglais à l\'écrit EPL/S ?', 'moins de 10/20', ['moins de 5/20', 'moins de 8/20', 'aucune'],
            'Mathématiques et physique sont éliminatoires sous 5/20 ; l\'anglais sous 10/20.'))
Q.append(ex('Durée et coefficient de chaque épreuve écrite EPL/S ?', '2 h, coefficient 1', ['4 h, coefficient 2', '3 h, coefficient 1', '1 h, coefficient 3'],
            'Trois épreuves de 2 h, toutes de coefficient 1, la même journée.'))
Q.append(ex('Combien de fois peut-on se présenter aux concours EPL, toutes voies confondues ?', '3 fois', ['1 fois', '5 fois', 'sans limite'],
            'Notices EPL : trois présentations au plus.'))
Q.append(ex('Vous avez 11/20 en maths, 12/20 en physique et 9/20 en anglais. Résultat ?', 'éliminé (anglais sous 10)', ['admissible', 'classé selon la moyenne de 10,7', 'repêché à l\'oral'],
            'Une seule note sous le seuil élimine, quelle que soit la moyenne : 9 < 10 en anglais.'))
n_ins, n_pl = 1000, 14
Q.append(ex('Exemple : 1 000 inscrits pour 14 places. Taux d\'admission ?', f'{fr(n_pl / n_ins * 100, 1)} %', ['14 %', '0,14 %', '7 %'],
            f'14 / 1 000 = {fr(n_pl / n_ins, 3)}, soit {fr(n_pl / n_ins * 100, 1)} % (environ 1 sur {fr(n_ins / n_pl)}).'))
Q.append(ex('Exemple : 850 présents aux écrits, 170 admissibles. Part éliminée à l\'écrit ?', f'{fr((850 - 170) / 850 * 100)} %', ['20 %', '17 %', '68 %'],
            f'(850 − 170) / 850 = {fr((850 - 170) / 850, 2)}, soit {fr((850 - 170) / 850 * 100)} % des présents. Piège : 20 % est la part RETENUE.'))
p = 170 / 850 * 60 / 170 * 20 / 60 * 14 / 20
close(p, 14 / 850)
Q.append(ex('Taux de passage successifs : 20 %, puis 35 %, puis 33 %, puis 70 %. Probabilité globale (approchée) ?', f'≈ {fr(0.2 * 0.35 * 0.33 * 0.7 * 100, 1)} %',
            ['≈ 39 %', '≈ 20 %', '≈ 0,2 %'],
            f'Les taux se MULTIPLIENT : 0,20 × 0,35 × 0,33 × 0,70 = {fr(0.2 * 0.35 * 0.33 * 0.7, 4)}, soit ≈ {fr(0.2 * 0.35 * 0.33 * 0.7 * 100, 1)} %. Additionner ou faire la moyenne n\'a pas de sens.'))
Q.append(ex('Les écrits EPL/S en mathématiques portent sur le programme :', 'de 1re année de classe préparatoire (PCSI)', ['du baccalauréat', 'de 2e année (PSI)', 'de la théorie ATPL'],
            'Notice : mathématiques sur le programme PCSI, physique sur le programme MPSI (1re année).'))
Q.append(ex('Pourquoi 12/20 partout peut ne pas suffire ?', 'c\'est un classement limité au nombre de places', ['le seuil est 14/20', 'la moyenne est arrondie', 'seule la physique compte'],
            'Au-dessus des seuils, on est classé : seuls les premiers entrent, dans la limite d\'environ 14 places.'))
Q.append(ex('Quelle visite médicale faut-il réussir ?', 'classe 1', ['classe 2', 'LAPL', 'aucune'],
            'La classe 1 est l\'aptitude médicale du pilote professionnel ; mieux vaut la faire vérifier avant de préparer le concours.'))
Q.append(ex('Combien de places environ, toutes voies EPL réunies (S, U, P) en 2025 ?', '≈ 20', ['≈ 200', '≈ 60', '≈ 6'],
            '14 (EPL/S) + 4 (EPL/U) + 2 (EPL/P) = 20 places environ.'))
assert len(Q) == 12, len(Q)

MOD = {'id': 'e1-concours', 't': 'Le concours EPL : à quoi ressemble une très forte sélection', 'h': H, 'quiz': Q}
