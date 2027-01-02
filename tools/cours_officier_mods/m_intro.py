from _aide import ex, vv, defn, fig, T, fl, q
from _texte import SRC

S1 = fig(
    '<rect x="20" y="30" width="140" height="50" rx="8"/>' + T(90, 52, 'Baccalauréat', 'middle') + T(90, 70, 'spécialités scientifiques', 'middle', 12) +
    fl(160, 55, 215, 40) + fl(160, 55, 215, 130) +
    '<rect x="215" y="15" width="150" height="50" rx="8"/>' + T(290, 37, 'Officier sous contrat', 'middle') + T(290, 55, 'tests, sans concours', 'middle', 12) +
    '<rect x="215" y="105" width="150" height="50" rx="8"/>' + T(290, 127, 'Classe préparatoire', 'middle') + T(290, 145, 'MP, MPI, PC, PSI (2 ans)', 'middle', 12) +
    fl(290, 155, 290, 185) + '<rect x="215" y="185" width="150" height="45" rx="8"/>' + T(290, 212, 'Concours École de l\'air', 'middle', 13) +
    fl(365, 40, 420, 110) + fl(365, 207, 420, 140) +
    '<rect x="420" y="100" width="90" height="50" rx="8"/>' + T(465, 122, 'Formation', 'middle', 13) + T(465, 140, 'en vol', 'middle', 13),
    'Les deux grandes voies vers la formation d\'officier pilote dans l\'armée de l\'Air et de l\'Espace (schéma simplifié ; les notices officielles font foi).', 520, 245)

H = f'''
<p>Ce cours rassemble les sciences attendues d'un futur officier navigant : celles de la classe préparatoire scientifique
(voie des concours de l'École de l'air et de l'espace) et celles qui fondent la compréhension d'un avion d'arme. Chaque module contient un cours détaillé,
des schémas, des cas concrets tirés de l'aéronautique, <b>cinq exercices de difficulté croissante avec correction</b> (de ★ découverte à ★★★★★ défi) et un QCM corrigé.</p>

<h3>1. Le niveau requis</h3>
{S1}
<ul><li><b>Voie après le bac (officier sous contrat)</b> : pas de concours ni de note minimale par matière ; sélection par tests (aptitudes, anglais, sport, entretien) et visite médicale.
Les bases de ce cours (modules de mathématiques, mécanique, fluides) aident à réussir les tests et la formation théorique.</li>
<li><b>Voie des concours</b> : deux années de classe préparatoire MP, MPI, PC ou PSI, puis un concours sur épreuves dans la filière correspondante [RÉFÉRENCÉ notice 2026 de l'École de l'air et de l'espace].
Les épreuves portent principalement sur les mathématiques et la physique, avec selon la filière la chimie, l'informatique ou les sciences de l'ingénieur, ainsi qu'un entretien.</li>
<li>Dans tous les cas : aptitude médicale aux fonctions de navigant, condition physique, anglais. L'orientation vers la chasse dépend ensuite des résultats en école de pilotage.</li></ul>
{vv('se renseigner à la source', '<p>Les conditions (âge, diplôme, épreuves, coefficients) changent : seules les notices publiées sur le site de l\'École de l\'air et de l\'espace et les centres de recrutement '
'(CIRFA) font foi. Ce cours prépare au niveau scientifique ; il ne remplace ni les programmes officiels de classe préparatoire, ni les annales des concours.</p>')}

<h3>2. Comment travailler ce cours</h3>
<ul><li>Lire le cours en refaisant les calculs, crayon en main ; vérifier les unités à chaque ligne.</li>
<li>Chercher chaque exercice <b>avant</b> d'ouvrir la correction ; les niveaux ★★★★ et ★★★★★ sont du niveau des épreuves écrites.</li>
<li>Faire le QCM : la correction s'affiche après chaque réponse.</li>
<li>Relier chaque notion au vol : le simulateur permet de vérifier plusieurs résultats (taux de virage, phugoïde, vitesse vraie en altitude, ciel à 50 000 ft).</li></ul>

<h3>3. Ce que demande le concours</h3>
<ul><li>Les épreuves écrites sont celles du Concours commun INP. Leur programme est celui des <b>deux années</b> de classe préparatoire.</li>
<li>Une note de 4 sur 20 ou moins à une épreuve écrite obligatoire est éliminatoire [notice 2026].</li>
<li>À l'oral : épreuves scientifiques, anglais, sport, et un entretien de 30 minutes sur la motivation et la culture générale [notice 2026].</li>
<li>Les règles changent chaque année : lis toujours la dernière notice.</li></ul>
<h3>4. Plan</h3>
<table><tr><th>Partie</th><th>Chapitres</th></tr>
<tr><td>Mathématiques</td><td>Raisonnement ; complexes et polynômes ; analyse ; suites et fonctions ; séries ; équations différentielles ; intégration ; séries de fonctions ; algèbre linéaire ; réduction ; plusieurs variables ; topologie ; probabilités</td></tr>
<tr><td>Physique</td><td>Cinématique ; mécanique ; satellites ; solides ; vol ; fluides ; thermodynamique ; diffusion ; atmosphère ; électricité ; filtrage ; électronique ; Maxwell ; puissance ; ondes ; optique ; quantique ; noyau</td></tr>
<tr><td>Chimie</td><td>Atomes et matériaux ; combustion ; cinétique ; solutions ; équilibres ; électrochimie ; chimie organique</td></tr>
<tr><td>Sciences de l'ingénieur</td><td>Analyse des systèmes ; mécanismes ; dynamique ; asservissements</td></tr>
<tr><td>Informatique</td><td>Python ; preuve et coût ; graphes ; bases de données ; programmation dynamique et apprentissage</td></tr></table>
<h3>5. Compris ou pas compris ?</h3>
<p>Au bas de chaque chapitre, deux boutons. « Pas compris » envoie le chapitre dans ton rapport « À revoir ». La page d'accueil du module montre où tu en es, matière par matière. Aucune note n'est donnée.</p>
<h3>Sources officielles</h3>
<ul>{''.join(f'<li><a href="{u}" target="_blank" rel="noopener noreferrer">{n}</a></li>' for n, u in SRC.values())}</ul>

<h3>Exercice de positionnement</h3>
{ex(1, 1, '<p>Sans calculatrice : un avion vole à 480 kt. Combien de nautiques parcourt-il en 1 min 30 s ? Combien de kilomètres (1 NM = 1,852 km) ?</p>',
'<p>480 kt = 8 NM/min ; en 1,5 min : <b>12 NM</b> ≈ 12 × 1,852 ≈ <b>22,2 km</b>. Si ce calcul vous a pris plus de 30 s, commencez par le Cours 0 (Préparation scientifique).</p>')}
'''

MOD = {'id': 'm5-intro', 't': 'Niveau requis, voies d\'accès et méthode de travail', 'h': H, 'quiz': [
    q('La voie des concours de l\'École de l\'air et de l\'espace passe par :', ['une classe préparatoire scientifique', 'un bac professionnel uniquement', 'un brevet de pilote privé', 'un stage en aéroclub'], 0, 'Filières MP, MPI, PC ou PSI.'),
    q('Les conditions exactes d\'accès sont données par :', ['les notices officielles et les CIRFA', 'les forums', 'ce cours', 'les compagnies aériennes'], 0, 'Elles changent : se référer à la source officielle.'),
    q('480 kt correspondent à :', ['8 NM par minute', '4,8 NM par minute', '48 NM par minute', '80 NM par minute'], 0, '480/60 = 8.'),
    q('Dans ce cours, le niveau ★★★★ correspond :', ['au niveau des épreuves écrites', 'à la découverte', 'au collège', 'à la culture générale'], 0, 'Échelle de difficulté des exercices.'),
    q('L\'orientation vers la chasse dépend :', ['des résultats en école de pilotage et des besoins', 'du bac seul', 'du tirage au sort', 'de l\'âge seul'], 0, 'L\'affectation se décide pendant la formation.'),
]}
