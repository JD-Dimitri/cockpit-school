// Cours « Les documents du pilote » (16/12/2026). Exemples de documents [SIMULÉ] ; formats et règles d'après les sources publiques
// citées au chapitre 1 (OACI, EASA, Météo-France, SIA). Montants et horaires des exemples inventés à but pédagogique.
import type { Course } from '../pages/WPCourse';

export const DOCS_PILOTE: Course = {
  id: 'documents', kicker: 'Cockpit School · Cours', title: 'Les documents du pilote',
  sub: 'Chaque document que le pilote emporte, prépare, lit ou signe : à quoi il sert, qui le produit, comment le lire ligne par ligne, avec des exemples décodés, des exercices et leurs corrigés.',
  small: 'Formats d\'après l\'OACI (Annexes 3 et 15, Doc 4444), le règlement européen Air OPS (EASA) et les publications de Météo-France et du SIA. Exemples fictifs [SIMULÉ] : ne pas utiliser pour un vol réel.',
  parts: [
    { title: 'Partie I — Les documents de l\'aéronef et du pilote', chapters: [
      { id: 'cadre', title: 'Pourquoi tant de documents ?', intro: 'Un vol est autorisé quand trois choses sont prouvées : **l\'aéronef est apte au vol**, **l\'équipage est qualifié et apte**, **le vol est préparé**. Chaque document répond à l\'une de ces trois questions.',
        blocks: [
          { tb: [['Question', 'Documents', 'Qui le produit'], ['L\'aéronef est-il apte ?', 'Certificat d\'immatriculation, certificat de navigabilité, certificat d\'examen de navigabilité (ARC), compte rendu matériel, MEL, fiche de pesée', 'Autorité (DGAC/EASA), organisme de maintenance, exploitant'], ['L\'équipage est-il apte ?', 'Licence, qualifications, certificat médical, carnet de vol', 'Autorité, médecin agréé, pilote'], ['Le vol est-il préparé ?', 'Dossier de vol : plan de vol, OFP, météo, NOTAM, cartes, devis de masse et centrage, NOTOC, manifeste', 'Pilote, régulation des vols (dispatch), escale']], head: true },
          { p: 'En transport aérien, la liste des documents à bord est fixée par le règlement européen **Air OPS** (partie ORO et CAT) ; en aviation légère, par la partie **NCO**. Le commandant de bord vérifie leur présence et leur validité avant chaque vol.' },
          { note: 'Règle d\'or : un document **périmé** vaut un document **absent**. On vérifie toujours les dates de validité.' },
        ],
        exercises: [{ q: 'Classez dans les trois questions : certificat médical, NOTAM, compte rendu matériel, devis de masse et centrage, licence.', a: ['Aéronef apte : compte rendu matériel.', 'Équipage apte : certificat médical, licence.', 'Vol préparé : NOTAM, devis de masse et centrage.'] }] },
      { id: 'bord', title: 'Les documents de bord de l\'aéronef', blocks: [
          { tb: [['Document', 'Rôle', 'Ce qu\'on vérifie'], ['Certificat d\'immatriculation', '« Carte d\'identité » de l\'aéronef : immatriculation (F-xxxx), propriétaire', 'Immatriculation identique à celle peinte'], ['Certificat de navigabilité (CDN)', 'L\'aéronef est conforme à un type certifié', 'Présent, au bon numéro de série'], ['Certificat d\'examen de navigabilité (ARC)', 'Revue annuelle de navigabilité', 'Date de validité'], ['Licence de station radio', 'Autorise l\'émission radio', 'Présente'], ['Attestation d\'assurance', 'Responsabilité civile', 'Dates'], ['Manuel de vol (AFM / POH)', 'Limites, procédures, performances de l\'appareil', 'Version à jour, à bord'], ['Carnet de route', 'Historique des vols : heures, atterrissages', 'Rempli après chaque vol'], ['Compte rendu matériel (tech log)', 'Défauts constatés et actions de maintenance, remise en service', 'Pas de défaut ouvert non traité'], ['MEL', 'Liste minimale d\'équipements : ce qui peut être en panne au départ et à quelles conditions', 'Conditions respectées si un équipement est en panne'], ['Fiche de pesée', 'Masse à vide et centrage de l\'appareil', 'Utilisée pour le devis de masse']], head: true },
          { p: 'Le **compte rendu matériel** est le dialogue écrit entre pilotes et mécaniciens : le pilote y inscrit chaque anomalie (même mineure), le mécanicien y inscrit l\'action réalisée et signe la **remise en service**. Un défaut ouvert sans action ni report autorisé par la MEL interdit le départ.' },
          { ex: 'Le feu de navigation gauche est en panne. Peut-on partir ?', steps: ['On ouvre la **MEL** au chapitre « Feux ».', 'La MEL indique (exemple fictif) : « peut être inopérant pour un vol de jour uniquement ».', 'Départ possible **de jour** seulement, avec étiquette « INOP » et inscription au compte rendu matériel.'] },
        ],
        exercises: [{ q: 'L\'ARC est expiré depuis hier. Le vol peut-il avoir lieu ?', a: ['Non : sans examen de navigabilité valide, l\'aéronef n\'est pas navigable.', 'Il faut faire renouveler l\'ARC par un organisme agréé avant tout vol.'] }] },
      { id: 'pilote', title: 'Les documents personnels du pilote', blocks: [
          { tb: [['Document', 'Contenu', 'Validité'], ['Licence (PPL, CPL, ATPL)', 'Privilèges du pilote', 'Permanente, mais exercice soumis aux qualifications et au médical'], ['Qualification de type ou de classe', 'A320, B777, SEP (monomoteur à pistons)…', 'Prorogation périodique (contrôles en vol, simulateur)'], ['Certificat médical (classe 1 ou 2)', 'Aptitude médicale', 'Durée selon la classe et l\'âge'], ['Aptitude linguistique (FCL.055)', 'Niveau d\'anglais radio', 'Selon le niveau obtenu'], ['Carnet de vol', 'Toutes les heures de vol', 'Tenu à jour'], ['Pièce d\'identité, passeport, carte de membre d\'équipage', 'Formalités', 'Selon le pays']], head: true },
          { note: 'Avant de voler, le pilote vérifie aussi son **expérience récente** (par exemple 3 décollages et 3 atterrissages dans les 90 jours pour emmener des passagers) et son **repos**.' },
        ],
        exercises: [{ q: 'Un pilote a son PPL et un certificat médical expiré. Peut-il voler seul ?', a: ['Non : sans certificat médical valide, il ne peut exercer les privilèges de sa licence.'] }] },
    ] },
    { title: 'Partie II — Le dossier de vol', chapters: [
      { id: 'fpl', title: 'Le plan de vol ATC (FPL)', intro: 'Message envoyé au contrôle aérien : qui vole, avec quel appareil, d\'où, vers où, par quelle route, à quelle heure. Format défini par l\'OACI (Doc 4444).',
        blocks: [
          { code: '(FPL-AFR123-IS\n-A320/M-SDE2FGHIRWY/LB1\n-KJFK2300\n-N0450F350 DCT HAPIE DCT YAHOO NATB 50N050W ... DCT LFPG\n-LFPG0650 LFPO\n-PBN/A1B1C1D1 DOF/261216 REG/FHTRU)' },
          { tb: [['Champ', 'Exemple', 'Signification'], ['7', 'AFR123', 'Indicatif'], ['8', 'IS', 'Règles IFR (I), vol régulier (S)'], ['9', 'A320/M', 'Type, catégorie de turbulence de sillage moyenne (M)'], ['10', 'SDE2FGHIRWY/LB1', 'Équipements de radionavigation et de surveillance'], ['13', 'KJFK2300', 'Départ et heure estimée de mise en route (UTC)'], ['15', 'N0450F350 …', 'Vitesse vraie 450 kt, niveau FL350, route'], ['16', 'LFPG0650 LFPO', 'Destination, durée estimée 6 h 50, dégagement'], ['18', 'DOF/261216 REG/FHTRU', 'Date du vol, immatriculation']], head: true },
          { note: 'Toutes les heures aéronautiques sont en **UTC** (temps universel). Paris en hiver = UTC + 1.' },
        ],
        exercises: [{ q: 'Décodez : « -N0120A055 » et « -LFRJ0045 LFRB ».', a: ['N0120 : vitesse vraie 120 kt ; A055 : altitude 5 500 ft.', 'LFRJ : destination Landivisiau, durée estimée 45 min ; LFRB : dégagement Brest.'] }] },
      { id: 'ofp', title: 'Le plan de vol exploitation (OFP) et le bilan carburant', intro: 'L\'OFP (Operational Flight Plan) est le dossier de navigation produit par la compagnie : route détaillée point par point, niveaux, temps, vents, carburant.',
        blocks: [
          { code: 'FUEL     KG    TIME\nTAXI     200\nTRIP    4200   1H45\nCONT     210   5%\nALTN    1100   0H30 LFPO\nFINRES  1050   0H30\nMIN TO  6560\nEXTRA      0\nBLOCK   6760' },
          { tb: [['Ligne', 'Signification', 'Règle (Air OPS, CAT.OP.MPA.181)'], ['TAXI', 'Roulage avant décollage', 'Estimation'], ['TRIP', 'Délestage : du décollage à l\'atterrissage à destination', 'Calcul de l\'OFP'], ['CONT', 'Réserve de route (aléas)', 'En général 5 % du TRIP'], ['ALTN', 'Destination → dégagement', 'Calcul'], ['FINRES', 'Réserve finale', '30 min d\'attente à 1 500 ft (avion à turbine)'], ['EXTRA', 'Carburant supplémentaire décidé par le commandant', 'Météo, attente prévue'], ['BLOCK', 'Carburant total au départ du parking', 'Somme de toutes les lignes']], head: true },
          { ex: 'Vérifions le BLOCK de l\'exemple.', steps: ['TRIP 4 200 kg ; CONT = 5 % × 4 200 = 210 kg.', 'MIN TAKE-OFF = 4 200 + 210 + 1 100 + 1 050 = **6 560 kg**.', 'BLOCK = 6 560 + EXTRA 0 + TAXI 200 = **6 760 kg**.'] },
        ],
        exercises: [{ q: 'TRIP 3 000 kg, contingence 5 %, ALTN 900 kg, FINRES 1 000 kg, EXTRA 300 kg, TAXI 150 kg. Calculez le carburant minimum au décollage et le BLOCK.', a: ['CONT = 0,05 × 3 000 = 150 kg.', 'Minimum au décollage = 3 000 + 150 + 900 + 1 000 = 5 050 kg.', 'BLOCK = 5 050 + 300 + 150 = **5 500 kg**.'] }] },
      { id: 'metar', title: 'Le METAR : observation météo d\'aérodrome', intro: 'Observation régulière (toutes les 30 min ou 1 h), au format OACI (Annexe 3).',
        blocks: [
          { code: 'METAR LFPG 161030Z 24012KT 9999 FEW030 BKN045 08/04 Q1017 NOSIG' },
          { tb: [['Groupe', 'Lecture'], ['LFPG', 'Paris-Charles-de-Gaulle'], ['161030Z', 'Le 16, à 10 h 30 UTC'], ['24012KT', 'Vent du 240° (d\'où il vient), 12 kt'], ['9999', 'Visibilité 10 km ou plus'], ['FEW030', 'Quelques nuages (1 à 2 octas) à 3 000 ft'], ['BKN045', 'Ciel fragmenté (5 à 7 octas) à 4 500 ft'], ['08/04', 'Température 8 °C, point de rosée 4 °C'], ['Q1017', 'QNH 1017 hPa'], ['NOSIG', 'Pas de changement significatif prévu dans les 2 h']], head: true },
          { p: 'Autres groupes fréquents : **CAVOK** (visibilité ≥ 10 km, pas de nuage sous 5 000 ft ni de cumulonimbus, pas de phénomène), **TEMPO** / **BECMG** (tendance), **RA** pluie, **SN** neige, **BR** brume, **FG** brouillard, **TS** orage, préfixes **-** faible / **+** fort, **VRB** vent variable, **G** rafales (24015G28KT).' },
          { note: 'Le **plafond** est la base de la plus basse couche **BKN** ou **OVC** : ici 4 500 ft.' },
        ],
        exercises: [{ q: 'Décodez : METAR LFRJ 160900Z 27018G30KT 6000 -RA BKN012 OVC025 10/09 Q1004 TEMPO 3000 RA', a: ['Landivisiau, le 16 à 09 h 00 UTC ; vent du 270° 18 kt, rafales 30 kt ; visibilité 6 km ; pluie faible.', 'Fragmenté à 1 200 ft (plafond), couvert à 2 500 ft ; 10 °C / point de rosée 9 °C (air presque saturé) ; QNH 1004 hPa.', 'Temporairement visibilité 3 000 m sous pluie.'] }] },
      { id: 'taf', title: 'Le TAF : prévision d\'aérodrome', blocks: [
          { code: 'TAF LFPG 160500Z 1606/1712 23010KT 9999 SCT035\n  TEMPO 1612/1618 24020G35KT 4000 SHRA BKN020CB\n  BECMG 1700/1702 VRB03KT 0800 FG' },
          { ul: ['**1606/1712** : validité du 16 à 06 h au 17 à 12 h UTC.', '**TEMPO** : fluctuations temporaires (moins d\'une heure à chaque fois, moins de la moitié de la période).', '**BECMG** : changement durable entre 00 et 02 h le 17 : brouillard, visibilité 800 m.', '**CB** : cumulonimbus (orages) : à éviter.'] },
          { note: 'Le dégagement choisi doit avoir une prévision au-dessus des minima de planification pendant la période d\'utilisation possible.' },
        ],
        exercises: [{ q: 'Arrivée prévue le 17 à 01 h 30 UTC à LFPG avec ce TAF. Que craindre ?', a: ['BECMG 1700/1702 : brouillard, visibilité 800 m : approche aux instruments de précision nécessaire, dégagement avec météo meilleure, carburant supplémentaire possible.'] }] },
      { id: 'temsi', title: 'TEMSI et WINTEM : cartes du temps significatif et des vents', blocks: [
          { p: 'La **TEMSI** (temps significatif) montre les fronts, les zones de nuages, de givrage, de turbulence, les cumulonimbus et le courant-jet, sur une tranche d\'altitude. La **WINTEM** donne vent et température par niveau (flèches et barbules : une barbule longue = 10 kt, courte = 5 kt, fanion = 50 kt).' },
          { tb: [['Symbole TEMSI', 'Signification'], ['Ligne dentelée bleue (triangles)', 'Front froid'], ['Ligne rouge (demi-cercles)', 'Front chaud'], ['Contour festonné', 'Zone de nuages significatifs'], ['Ψ (givrage) / ∧ (turbulence)', 'Givrage / turbulence, avec niveaux'], ['Flèche épaisse', 'Courant-jet, vitesse et niveau']], head: true },
        ],
        exercises: [{ q: 'Sur la WINTEM au FL300, un fanion et deux barbules longues. Vitesse du vent ?', a: ['Fanion 50 kt + 2 × 10 kt = **70 kt**.'] }] },
      { id: 'notam', title: 'Les NOTAM', intro: 'Avis aux navigants : information temporaire (piste fermée, aide radio en panne, zone militaire active, grue près d\'un aérodrome).',
        blocks: [
          { code: 'A1234/26 NOTAMN\nQ) LFFF/QMRLC/IV/NBO/A/000/999/4900N00233E005\nA) LFPG B) 2612160800 C) 2612161600\nE) RWY 09R/27L CLSD DUE TO WORKS' },
          { tb: [['Champ', 'Lecture'], ['A1234/26 NOTAMN', 'NOTAM n° 1234 de 2026, nouveau'], ['Q) … QMRLC', 'Code : piste (MR) fermée (LC)'], ['A) LFPG', 'Aérodrome concerné'], ['B) / C)', 'Du 16/12/2026 08 h 00 au 16/12/2026 16 h 00 UTC'], ['E)', 'Texte : piste 09R/27L fermée pour travaux']], head: true },
          { note: 'Les NOTAM se lisent pour le départ, la route, la destination et les dégagements. Un NOTAM oublié est une cause classique d\'incident.' },
        ],
        exercises: [{ q: 'B) 2612170600 C) 2612171200 E) ILS RWY 26 U/S. Signification ?', a: ['Le 17/12/2026 de 06 h 00 à 12 h 00 UTC, l\'ILS de la piste 26 est hors service (U/S) : approche de non-précision ou autre piste, minima plus élevés.'] }] },
      { id: 'cartes', title: 'Les cartes : départ (SID), arrivée (STAR), approche (IAC), aérodrome', blocks: [
          { tb: [['Carte', 'Contenu'], ['Carte d\'aérodrome (ADC)', 'Pistes, voies de circulation, postes, fréquences sol'], ['SID', 'Départ normalisé aux instruments : trajectoire, altitudes, vitesses'], ['STAR', 'Arrivée normalisée : de la route vers l\'approche'], ['IAC', 'Approche aux instruments : axe, pente, altitudes, minima, procédure d\'approche interrompue']], head: true },
          { p: 'Sur une carte d\'approche on lit : la **fréquence** et l\'**indicatif** de l\'ILS, le **cap d\'approche finale**, l\'**altitude du point d\'approche finale**, la **pente** (en général 3°), les **minima** (DA/DH ou MDA) et la **procédure d\'approche interrompue**.' },
        ],
        exercises: [{ q: 'Quelle est la différence entre DA et MDA ?', a: ['DA (altitude de décision) : approche de précision (ILS) ; à la DA, on atterrit si les références visuelles sont acquises, sinon remise des gaz.', 'MDA (altitude minimale de descente) : approche de non-précision ; on ne descend pas en dessous sans références visuelles.'] }] },
      { id: 'masse', title: 'Le devis de masse et centrage (loadsheet), la NOTOC, le manifeste', blocks: [
          { code: 'LOADSHEET  AFR123  F-HTRU  A320\nDOW      42 500   DOI  50.0\nPAX 150 / 0 / 2      TTL 12 900\nCARGO      1 800\nZFW      57 200   MAX 62 500\nTOF       6 560\nTOW      63 760   MAX 73 500\nTRIP      4 200\nLAW      59 560   MAX 64 500\nMACTOW 27.5 %   TRIM 1.0 UP' },
          { ul: ['**DOW** : masse de base en opération (avion, équipage, catering).', '**ZFW** = DOW + charge marchande (passagers, bagages, fret) ; limitée par la structure (MZFW).', '**TOW** = ZFW + carburant au décollage ; **LAW** = TOW − délestage.', '**MACTOW** : centrage au décollage en % de la corde aérodynamique moyenne ; donne le réglage du plan horizontal (TRIM).', '**NOTOC** : liste des marchandises dangereuses à bord, remise au commandant.', '**Manifeste** : liste nominative des passagers.'] },
          { ex: 'Vérifions le TOW.', steps: ['ZFW = 42 500 + 12 900 + 1 800 = **57 200 kg** (< 62 500 : OK).', 'TOW = 57 200 + 6 560 = **63 760 kg** (< 73 500 : OK).', 'LAW = 63 760 − 4 200 = **59 560 kg** (< 64 500 : OK).'] },
        ],
        exercises: [{ q: 'DOW 41 000 kg, 160 passagers à 84 kg, bagages 2 400 kg, fret 0, carburant au décollage 7 000 kg. Calculez ZFW et TOW.', a: ['Passagers : 160 × 84 = 13 440 kg.', 'ZFW = 41 000 + 13 440 + 2 400 = **56 840 kg**.', 'TOW = 56 840 + 7 000 = **63 840 kg**.'] }] },
      { id: 'ckl', title: 'Les check-lists, l\'ATIS et le compte rendu de fin de vol', blocks: [
          { p: 'Les **check-lists** (normales, anormales, urgence) sont lues à voix haute selon le principe « défi-réponse » : un pilote lit, l\'autre vérifie et répond. L\'**ATIS** est le message enregistré de l\'aérodrome (piste en service, vent, QNH, informations) identifié par une lettre (« information Bravo ») que le pilote annonce au contrôleur.' },
          { code: 'CHARLES DE GAULLE INFORMATION BRAVO, 1030 UTC.\nLANDING RUNWAY 27R, TAKE OFF RUNWAY 27L.\nWIND 240 DEGREES 12 KNOTS, VISIBILITY 10 KM,\nFEW 3000 FT, BROKEN 4500 FT, TEMPERATURE 8, DEW POINT 4, QNH 1017.\nCONFIRM INFORMATION BRAVO ON FIRST CONTACT.' },
          { p: 'Après le vol : **carnet de route** (heures bloc et vol), **compte rendu matériel** (anomalies), rapport de sécurité si un événement s\'est produit (culture « juste » : on signale pour apprendre).' },
        ],
        exercises: [{ q: 'Pourquoi annoncer la lettre de l\'ATIS au premier contact ?', a: ['Pour prouver au contrôleur que l\'équipage a bien reçu les dernières informations (piste, QNH, vent) : le contrôleur n\'a pas à les répéter.'] }] },
    ] },
  ],
};
