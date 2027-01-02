// Chapitre « Tour de contrôle » (auteur, 26/12/2026 17:10) : textes. Règles d'après les sources publiques listées dans scenes.ts.
export type Bloc = { p?: string; l?: string[]; o?: string[]; t?: string[][]; note?: string };
export type Chap = { id: string; n: string; d: string; b: Bloc[]; q: [string, string[], number, string][] };
export const CHAPITRES: Chap[] = [
  { id: 'qui', n: 'Qui parle à l\'avion', d: 'Ce n\'est pas une seule personne : l\'avion passe de main en main.', b: [
    { p: 'On dit « la tour », mais plusieurs contrôleurs se relaient. Chacun s\'occupe d\'un morceau du ciel ou du sol, sur sa propre fréquence.' },
    { t: [['Poste', 'Ce qu\'il fait', 'Quand tu lui parles'], ['Prévol', 'Donne la clairance : la route, la piste, le code', 'Au parking, avant de démarrer'], ['Sol', 'Dirige tout ce qui roule, sauf sur la piste', 'Du parking au point d\'arrêt'], ['Tour', 'S\'occupe de la piste et du ciel juste autour', 'Du point d\'arrêt au décollage, puis pour se poser'], ['Départ et Approche', 'Guident les avions au radar près de l\'aéroport', 'Après le décollage, puis avant l\'atterrissage'], ['Contrôle en route', 'Suit les avions en altitude, sur un pays ou une région', 'En croisière'], ['Information de vol', 'Renseigne les vols à vue, sans leur donner d\'ordres', 'Hors des zones contrôlées']] },
    { p: 'La tour, le vrai bâtiment, voit la piste par ses vitres. Les contrôleurs en route travaillent dans une salle sans fenêtre, parfois à 500 kilomètres de l\'avion.' },
    { note: 'Le contrôle ne parle jamais aux passagers. Il informe l\'équipage. L\'équipage décide, puis informe la cabine et les passagers.' }],
    q: [['Qui donne l\'autorisation de décoller ?', ['Le Sol', 'La Tour', 'Le Prévol'], 1, 'La piste appartient à la Tour. Le Sol ne peut pas y faire entrer un avion.'], ['Un passager est malade. Qui prévient les passagers du déroutement ?', ['L\'équipage', 'Le contrôleur', 'La compagnie'], 0, 'Le contrôleur ne parle qu\'à l\'équipage.']] },
  { id: 'radio', n: 'La radio', d: 'Une seule personne parle à la fois. Tout le monde écoute.', b: [
    { p: 'Une fréquence est un couloir partagé. Si deux pilotes appuient en même temps, personne ne comprend rien : on entend un sifflement.' },
    { o: ['Écoute d\'abord, quelques secondes.', 'Prépare ta phrase dans ta tête.', 'Appuie, attends une demi-seconde, puis parle.', 'Parle au même rythme du début à la fin.', 'Relâche le bouton tout de suite.'] },
    { t: [['Fréquence', 'À quoi elle sert'], ['118,000 à 136,975 MHz', 'Les échanges de l\'aviation civile, en VHF'], ['121,500 MHz', 'La détresse, écoutée partout dans le monde'], ['243,000 MHz', 'La détresse pour les militaires, en UHF']] },
    { p: 'Au-dessus des océans et des déserts, la VHF ne porte plus. On écrit alors : le contrôleur envoie un message court, l\'équipage répond « accepté » sur un écran. Cela s\'appelle le CPDLC.' },
    { note: 'Micro bloqué en émission : toute la fréquence devient muette. Vérifie toujours que le bouton est bien relâché.' }],
    q: [['Que fait-on avant d\'appuyer sur le bouton ?', ['On écoute', 'On compte jusqu\'à dix', 'On coupe l\'autre radio'], 0, 'Quelqu\'un est peut-être déjà en train de parler.']] },
  { id: 'message', n: 'Construire un message', d: 'Qui j\'appelle, qui je suis, où je suis, ce que je veux.', b: [
    { p: 'Tous les premiers messages suivent le même ordre. Il répond à quatre questions, dans cet ordre.' },
    { t: [['Question', 'Exemple'], ['Qui j\'appelle ?', 'Orly Sol'], ['Qui je suis ?', 'Simu 350, Airbus A350'], ['Où suis-je ?', 'poste 12, information Papa'], ['Qu\'est-ce que je veux ?', 'demande repoussage']] },
    { p: 'Les lettres ont un nom, pour ne pas confondre B et D, ou M et N. Les chiffres anglais aussi changent un peu : « tree » pour 3, « fife » pour 5, « niner » pour 9.' },
    { t: [['Mot', 'Ce qu\'il veut dire'], ['Roger / Reçu', 'J\'ai entendu ton message. Rien de plus.'], ['Wilco / Wilco', 'J\'ai compris et je vais le faire'], ['Affirm / Affirme', 'Oui'], ['Negative / Négatif', 'Non'], ['Unable / Impossible', 'Je ne peux pas le faire'], ['Stand by / Attendez', 'Je te rappelle'], ['Say again / Répétez', 'Je n\'ai pas compris'], ['Correction', 'Je me suis trompé, voici le bon message']] },
    { note: 'Si tu n\'as pas compris, dis « répétez ». C\'est normal, et c\'est bien plus sûr que de deviner.' }],
    q: [['Que veut dire « roger » ?', ['Oui', 'J\'ai entendu', 'Je vais le faire'], 1, 'Roger ne veut dire ni oui, ni d\'accord. Pour « je le fais », on dit wilco.']] },
  { id: 'collationnement', n: 'Répéter pour être sûr', d: 'Le pilote répète, le contrôleur vérifie.', b: [
    { p: 'Répéter un message s\'appelle le collationnement. Une erreur de chiffre peut envoyer deux avions l\'un vers l\'autre. En répétant, on donne au contrôleur une chance de l\'entendre.' },
    { p: 'Ces éléments se répètent toujours :' },
    { l: ['la route autorisée ;', 'tout ce qui touche une piste : entrer, traverser, s\'arrêter avant, décoller, se poser ;', 'la piste en service, la pression, le code du transpondeur, la fréquence ;', 'les niveaux, les caps et les vitesses ;', 'le niveau de transition.'] },
    { p: 'Le reste se confirme d\'un mot. On finit par son indicatif, pour que le contrôleur sache qui a répondu.' },
    { note: 'Silence du contrôleur après ta répétition ? Cela ne prouve pas que tu as bien répété. En cas de doute, demande.' }],
    q: [['« Maintenez avant piste 24 ». Que réponds-tu ?', ['Reçu', 'Maintenons avant piste 24, Simu 350', 'Wilco'], 1, 'Tout ce qui touche une piste se répète en entier, avec l\'indicatif.']] },
  { id: 'vol', n: 'Un vol, message par message', d: 'Tous les échanges du vol que tu as choisi.', b: [{ p: 'Choisis un appareil et un parcours. Tu vois qui parle, sur quelle fréquence, et ce qui est dit. Tu peux tout écouter.' }], q: [] },
  { id: 'distances', n: 'Garder les avions loin les uns des autres', d: 'Le vrai métier du contrôleur.', b: [
    { p: 'Un contrôleur ne pilote pas. Il fait en sorte que deux avions ne soient jamais trop près. S\'ils ne sont pas à la même altitude, ils peuvent se croiser. S\'ils y sont, il faut de la distance.' },
    { t: [['Situation', 'Écart habituel'], ['En altitude, l\'un au-dessus de l\'autre', '1 000 pieds (300 m)'], ['Au même niveau, au radar, en route', '5 milles nautiques (9 km)'], ['Au même niveau, près d\'un aéroport', '3 milles nautiques (5,5 km)'], ['Au-dessus de l\'océan, sans radar', 'Beaucoup plus : plusieurs minutes de vol']] },
    { p: 'Un gros avion laisse derrière lui deux tourbillons invisibles. Un petit avion qui y entre peut se retourner. Le contrôleur ajoute donc de l\'écart selon les masses.' },
    { t: [['Devant', 'Derrière', 'Écart en approche'], ['Lourd (A350, 777)', 'Lourd', '4 milles'], ['Lourd', 'Moyen (A320, Learjet 60, Rafale)', '5 milles'], ['Lourd', 'Léger (Cessna, hélicoptères du projet)', '6 milles'], ['Moyen', 'Léger', '5 milles']] },
    { note: 'Ce sont les valeurs de base de l\'OACI. Certains aéroports emploient un classement plus fin, avec six catégories.' }],
    q: [['Pourquoi un Cessna attend-il plus longtemps derrière un 777 ?', ['Il est plus lent', 'À cause des tourbillons laissés par le 777', 'Par politesse'], 1, 'Ces tourbillons descendent doucement et durent deux à trois minutes.']] },
  { id: 'imprevus', n: 'Imprévus et incidents', d: 'Ce que fait le contrôle quand quelque chose tourne mal.', b: [
    { p: 'Le contact reste permanent. Dès que l\'équipage annonce un problème, le contrôleur change de travail : il ne donne plus d\'ordres, il aide.' },
    { t: [['L\'équipage dit', 'Cela veut dire'], ['MAYDAY, trois fois', 'Danger grave et immédiat. Priorité absolue, tout le monde se tait.'], ['PAN PAN, trois fois', 'Problème urgent, mais pas de danger immédiat pour l\'avion'], ['Minimum fuel', 'Je ne peux plus accepter de retard'], ['MAYDAY FUEL', 'Je vais entamer ma réserve finale']] },
    { p: 'Le message d\'urgence contient : qui appeler, qui je suis, ce qui se passe, ce que je veux faire, où je suis, combien nous sommes.' },
    { p: 'L\'information descend toujours dans le même sens :' },
    { o: ['Le contrôleur informe l\'équipage : météo, piste libre, terrain le plus proche, secours.', 'Le commandant décide.', 'Le commandant prévient le chef de cabine : nature, intention, temps, particularités.', 'L\'équipage de cabine prépare les passagers.', 'Le commandant parle aux passagers, quand il en a le temps.'] },
    { p: 'De son côté, le contrôleur écarte les autres avions, prévient les pompiers et l\'ambulance, et garde la fréquence calme.' },
    { note: 'Sans nouvelles d\'un avion, trois niveaux d\'alerte se suivent : inquiétude, alerte, puis détresse. Les secours partent au plus tard au troisième.' }],
    q: [['Un moteur s\'arrête. Quel mot emploie l\'équipage ?', ['MAYDAY', 'PAN PAN', 'STAND BY'], 0, 'Après le décollage, un moteur perdu est traité comme une détresse. On peut toujours redescendre à PAN PAN ensuite.'], ['Qui décide de se dérouter ?', ['Le contrôleur', 'Le commandant', 'Le chef de cabine'], 1, 'Le contrôleur propose et facilite. Le commandant décide, et il est responsable.']] },
  { id: 'panne', n: 'Quand la radio ne marche plus', d: 'Un code et des lumières.', b: [
    { p: 'La radio peut tomber en panne. Le vol continue, avec des règles connues de tous.' },
    { o: ['Vérifie le volume, la fréquence et le casque.', 'Reviens sur la fréquence d\'avant, puis essaie 121,5.', 'Affiche 7600 sur le transpondeur : le contrôleur comprend.', 'Suis le plan de vol, ou pose-toi si tu voles à vue.', 'Près de la tour, regarde les signaux lumineux.'] },
    { t: [['Code', 'Sens'], ['7500', 'Acte illicite à bord'], ['7600', 'Panne de radio'], ['7700', 'Urgence']] },
    { t: [['Lumière de la tour', 'En vol', 'Au sol'], ['Verte fixe', 'Autorisé à se poser', 'Autorisé à décoller'], ['Rouge fixe', 'Laisse passer, continue de tourner', 'Arrête-toi'], ['Verte clignotante', 'Reviens te poser', 'Autorisé à rouler'], ['Rouge clignotante', 'Terrain dangereux, ne te pose pas', 'Dégage la piste'], ['Blanche clignotante', 'Pose-toi ici et va au parking', 'Retourne au point de départ']] }],
    q: [['Que veut dire 7600 ?', ['Urgence', 'Panne de radio', 'Acte illicite'], 1, 'Moyen de s\'en souvenir : 75, 76, 77, du plus discret au plus général.']] },
  { id: 'cas', n: 'Selon l\'appareil', d: 'Ligne, affaires, léger, hélicoptère, marine : le contrôle s\'adapte.', b: [
    { t: [['Appareil', 'Ce qui change'], ['A320, A330, A350, 777', 'Anglais presque partout. Les plus gros ajoutent « heavy » au premier appel, ou « super » pour l\'A380.'], ['Learjet 60', 'Mêmes échanges, souvent sans horaire fixe. Un pilote prévient lui-même les passagers.'], ['Cessna 172', 'En français dans les petits terrains. Beaucoup n\'ont pas de tour : on s\'annonce aux autres pilotes.'], ['H125, S-76, R44', 'Bas, lent, capable d\'attendre sur place. Le contrôleur leur fait traverser les pistes au milieu.'], ['Rafale Marine', 'Un seul pilote. Au porte-avions, les gestes et l\'officier d\'appontage remplacent la tour. Niveau public seulement.']] },
    { p: 'Terrain sans tour : chaque pilote dit où il est et ce qu\'il va faire. Personne ne donne d\'ordre, tout le monde regarde.' }],
    q: [['Pourquoi un 777 dit-il « heavy » ?', ['Pour passer devant', 'Pour rappeler ses tourbillons', 'Parce qu\'il est plein'], 1, 'Le mot prévient le contrôleur et les pilotes qui suivent.']] },
];
