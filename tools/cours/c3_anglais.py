"""Cours III · Sélection ENAC — module 4 : épreuve d'entraînement d'anglais (écrit EPL/S : 2 h, éliminatoire sous 10/20).
Anglais général et d'actualité (pas de phraséologie aéronautique) : grammaire, vocabulaire, faux amis, compréhension."""
from commun import ex

TEXT = ("Airlines are facing a paradox. Passenger numbers have returned to record levels, yet many carriers still struggle to recruit "
        "enough pilots. Training is long and expensive, and the most selective public schools admit only a handful of candidates each year. "
        "Critics argue that this bottleneck could have been avoided had the industry invested earlier in cadet programmes. Others point out "
        "that lowering selection standards would be a dangerous shortcut, since the skills tested — calm under pressure, spatial awareness, "
        "clear communication — are precisely those that keep flights safe.")

H = f"""
<p class="lead"><b>Épreuve d'entraînement : anglais.</b> À l'écrit EPL/S, l'anglais dure 2 h et il est <b>éliminatoire sous 10/20</b> : c'est le seuil le plus élevé des trois épreuves.
Il porte sur l'anglais courant et l'actualité (compréhension, grammaire, vocabulaire, expression), pas sur la phraséologie radio. L'oral d'anglais vient plus tard, à Toulouse.</p>
<h3>Les points qui éliminent</h3>
<ul>
<li><b>Temps</b> : present perfect (since / for), past perfect, conditionnels (second et third conditional), voix passive.</li>
<li><b>Faux amis</b> : actually (en fait), eventually (finalement), sensible (raisonnable), to attend (assister à), library (bibliothèque).</li>
<li><b>Prépositions et constructions</b> : depend on, interested in, look forward to + -ing, used to + base verbale, be used to + -ing.</li>
<li><b>Inversions</b> de registre soutenu : « Had I known… », « Not only did they… », « Hardly had… when… ».</li>
</ul>
<h3>Texte (questions 16 à 20)</h3>
<blockquote>{TEXT}</blockquote>
<div class="box"><b>Conseil</b> : lire la presse anglophone 15 minutes par jour pendant la préparation vaut mieux que des listes de vocabulaire apprises la veille.</div>
"""

Q = [
    ex('She ___ in Toulouse since 2021.', 'has lived', ['lives', 'is living', 'lived'], 'Action commencée dans le passé et qui dure : present perfect avec « since ».'),
    ex('If I ___ the results earlier, I would have applied.', 'had known', ['knew', 'would know', 'have known'], 'Third conditional : if + past perfect, would have + participe passé.'),
    ex('If I ___ you, I would take the test again.', 'were', ['am', 'would be', 'have been'], 'Second conditional (situation hypothétique) : « If I were you ».'),
    ex('« Actually » means :', 'en fait', ['actuellement', 'activement', 'exactement'], 'Faux ami : « actuellement » se dit « currently ».'),
    ex('« Eventually » means :', 'finalement', ['éventuellement', 'évidemment', 'en cas d\'urgence'], 'Faux ami : « éventuellement » se dit « possibly ».'),
    ex('I look forward to ___ from you.', 'hearing', ['hear', 'heard', 'be hearing'], '« To » est ici une préposition : look forward to + -ing.'),
    ex('He ___ fly gliders when he was a teenager.', 'used to', ['was used to', 'is used to', 'uses to'], 'Habitude passée révolue : used to + base verbale.'),
    ex('Not only ___ the exam, but she also ranked first.', 'did she pass', ['she passed', 'she did pass', 'passed she'], 'Inversion après « Not only » en tête de phrase : auxiliaire + sujet.'),
    ex('The new runway ___ next year.', 'will be built', ['will build', 'is building', 'builds'], 'Voix passive au futur : will be + participe passé.'),
    ex('Choose the correct sentence :', 'He has been working here for ten years.', ['He works here since ten years.', 'He is working here since ten years.', 'He has worked here since ten years.'],
       '« For » + durée, « since » + point de départ ; « since ten years » est une faute typique des francophones.'),
    ex('« Sensible » means :', 'raisonnable', ['sensible (émotif)', 'sensitif', 'perceptible'], 'Faux ami : « sensible » (français) se dit « sensitive ».'),
    ex('Hardly had the plane landed ___ the storm broke.', 'when', ['than', 'that', 'then'], 'Structure fixe : Hardly had… when… (« à peine… que… »). « No sooner… than… » prend « than ».'),
    ex('The candidates, ___ results were published yesterday, are waiting for the interview.', 'whose', ['who', 'which', 'whom'], 'Relatif possessif : whose (dont les résultats).'),
    ex('Synonym of « to postpone » :', 'to put off', ['to put up with', 'to put out', 'to set up'], 'Postpone = put off (reporter). Put up with = supporter ; put out = éteindre.'),
    ex('« It\'s no use ___ about the past. »', 'worrying', ['to worry', 'worry', 'worried'], 'It\'s no use + -ing (« ça ne sert à rien de… »).'),
    ex('Text : what is the paradox described ?', 'record passenger numbers but a shortage of pilots', ['fewer passengers but more pilots', 'cheap training but few candidates', 'many schools but no aircraft'],
       'Première et deuxième phrases : passenger numbers at record levels, yet carriers struggle to recruit pilots.'),
    ex('Text : « had the industry invested earlier » is equivalent to :', 'if the industry had invested earlier', ['because the industry invested earlier', 'although the industry invested', 'when the industry will invest'],
       'Inversion du third conditional : had + sujet + participe = if + sujet + had + participe.'),
    ex('Text : « a handful of » means :', 'a small number of', ['a large group of', 'exactly five', 'none of'], 'A handful = une poignée.'),
    ex('Text : why would lowering standards be dangerous, according to « others » ?', 'the skills tested are those that keep flights safe', ['training would become more expensive', 'airlines would lose passengers', 'schools would close'],
       'Dernière phrase : calm, spatial awareness, communication are precisely those that keep flights safe.'),
    ex('Text : « bottleneck » here refers to :', 'the limited number of pilots trained', ['a narrow airport taxiway', 'a bottle factory', 'the price of tickets'],
       'Sens figuré : goulot d\'étranglement, ici l\'entrée très limitée en formation.'),
]
assert len(Q) == 20, len(Q)

MOD = {'id': 'e4-anglais', 't': 'Épreuve d\'entraînement : anglais (éliminatoire sous 10/20)', 'h': H, 'quiz': Q}
