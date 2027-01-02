// STRUCTURES, vue éclatée (schéma de l'auteur, 26/12/2026 14:29) : chaque structure sort de l'avion, puis s'ouvre avec ses propres pièces numérotées.
// Un seul dessin par structure : il sert en petit dans la vue éclatée et en grand dans le détail. Schémas pédagogiques, pas à l'échelle.
// Pièce : nom | texte | forme | x y du numéro. Forme : r x y w h (rectangle), c x y r (cercle), p … (chemin), l … (trait). « ~ » : pas encore confirmé par une source lue.
export type Piece = { m: string; k: string; vu: boolean; n: string; d: string; v: boolean; t: 'r' | 'c' | 'p' | 'l'; g: string; x: number; y: number };
export type Struct = { id: string; n: string; r: string; src: string; p: Piece[] };
export const SRC: Record<string, [string, string]> = {
  p3: ['FAA, Pilot\'s Handbook, chapitre 3 (construction)', 'https://www.faa.gov/sites/faa.gov/files/05_phak_ch3.pdf'], p7: ['FAA, Pilot\'s Handbook, chapitre 7 (systèmes)', 'https://www.faa.gov/sites/faa.gov/files/09_phak_ch7.pdf'],
  p8: ['FAA, Pilot\'s Handbook, chapitre 8 (instruments)', 'https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf'], v: ['FAA, AC 25.775-1 (vitres)', 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_25_775-1.pdf'],
  h: ['FAA, Helicopter Flying Handbook, chapitre 4', 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/helicopter_flying_handbook/hfh_ch04.pdf'], raf: ['Dassault Aviation, dossier de presse 2023', 'https://www.dassault-aviation.com/wp-content/blogs.dir/2/files/2023/06/RAFALE-Press-Release-Paris-Air-Show-2023.pdf'], '': ['', ''] };
const T = `
# radome | Radôme | Pointe du nez, transparente aux ondes radio. |
~Coque | Matériau isolant : du métal arrêterait le radar. | p M330 60 Q60 120 40 180 Q60 240 330 300 Z | 120 180
~Bandes paratonnerre | Elles guident la foudre vers la structure. | l M320 110 L110 150 M320 250 L110 210 M325 180 L70 180 | 200 100
~Antenne du radar météo | Plate, orientable : elle balaie devant l'avion. | r 365 90 26 180 | 378 180
~Cloison avant | Début de la partie pressurisée. | r 430 60 22 240 | 441 280
# montant | Montant du pare-brise (barre) | Il sépare deux vitres et tient leurs bords. |
~Barre | Pièce épaisse qui relie le toit à la planche de bord. | p M230 30 L300 30 L370 330 L300 330 Z | 300 180
~Appui des vitres | Feuillure où se posent les bords de chaque vitre. | l M215 40 L285 330 M315 30 L385 325 | 245 100
~Fixations | Vis ou boulons accessibles pour changer une vitre. | c 255 80 9 ; c 280 170 9 ; c 300 260 9 | 345 260
~Joint | Il arrête l'air et l'eau, et laisse les matériaux se dilater. | l M200 45 L268 332 M330 30 L400 320 | 400 200
# vitre | Vitre du pare-brise | Plusieurs feuilles collées. | v
Feuille extérieure | Elle reçoit la pluie, les graviers et la chaleur du dégivrage. | p M120 60 L400 40 L440 280 L90 290 Z | 160 100
Film ou fils chauffants | Noyés dans le feuilletage. | l M140 110 L410 95 M135 150 L415 140 M128 190 L422 185 M120 230 L430 230 | 300 125
Couches porteuses | Au moins deux : si l'une casse, l'autre tient. | p M160 90 L380 75 L410 255 L130 262 Z | 270 210
Couches de collage | Souples, entre les feuilles. | p M190 120 L355 110 L380 232 L165 238 Z | 330 210
~Cadre | Il presse la vitre contre la structure. | l M100 45 L420 22 L465 300 L65 310 Z | 80 320
# essuie | Essuie-glace | Un par pilote, pour le sol et l'approche. |
~Moteur | Électrique, deux vitesses le plus souvent. | c 110 280 34 | 110 280
~Bras | Il plaque la lame contre le vent. | l M110 280 L330 110 | 210 190
~Lame | Caoutchouc. Jamais sur une vitre sèche : elle la raye. | l M260 40 L400 180 | 370 130
# pitot | Sonde Pitot | Elle mesure la pression totale de l'air. | p8
Prise avant | Petit trou face au vent : l'air y entre et s'arrête. | c 70 180 14 | 70 180
Trou de purge | Il laisse sortir l'eau. | c 230 212 8 | 230 235
Réchauffage | Résistance électrique contre le givre. Brûlant au sol : ne pas toucher. | l M110 165 Q130 150 150 165 T190 165 T230 165 T270 165 | 190 140
Tube | Il conduit la pression jusqu'à l'anémomètre ou au calculateur. | p M60 160 L330 150 L330 210 L60 200 Z | 300 180
~Mât | Il éloigne la sonde du fuselage. | p M330 150 L420 60 L500 60 L430 210 L330 210 Z | 420 130
~Cache rouge | Posé au sol, retiré avant le vol. Oublié, il fausse la vitesse. | p M20 130 L58 130 L58 230 L20 230 Z | 39 260
# statique | Prise statique | Elle donne la pression de l'air immobile. | p8
Trous statiques | Sur une zone lisse, à l'écart des remous. | c 230 150 12 ; c 270 180 12 ; c 230 210 12 | 230 180
~Plaque lisse | Ne jamais la peindre ni la rayer. | c 250 180 90 | 310 130
Conduite | Vers l'altimètre, le variomètre et l'anémomètre. | l M340 180 L470 180 | 420 160
~Sonde d'incidence | Petite girouette voisine : elle donne l'angle d'attaque. | p M90 280 L200 300 L200 315 L90 300 Z | 145 320
# panneau | Panneau de fuselage | Le revêtement travaille avec la structure. | p3
Peau | Elle porte une partie des efforts. | p M60 40 Q250 10 440 40 L440 300 Q250 330 60 300 Z | 100 80
~Rivets | Rangées serrées. On surveille ceux qui bougent ou noircissent. | c 90 60 5 ; c 90 100 5 ; c 90 140 5 ; c 90 180 5 ; c 90 220 5 ; c 90 260 5 ; c 410 60 5 ; c 410 100 5 ; c 410 140 5 ; c 410 180 5 ; c 410 220 5 ; c 410 260 5 | 410 285
Lisses | Raidisseurs dans la longueur, derrière la peau. | r 110 110 280 14 ; r 110 180 280 14 ; r 110 250 280 14 | 250 187
Cadres ou couples | Arceaux en travers. | r 180 40 16 262 ; r 310 40 16 262 | 188 60
~Recouvrement | Deux tôles se chevauchent : zone inspectée pour les fissures. | l M420 40 L420 300 | 450 180
# troncon | Tronçon de fuselage | Un anneau de l'avion, coupé. | p3
Peau | Le tour extérieur. | c 250 180 150 | 250 48
Couple (cadre) | Il garde la forme ronde. | c 250 180 134 | 372 120
Lisses | Dans la longueur, réparties tout autour. | c 250 46 8 ; c 344 86 8 ; c 384 180 8 ; c 344 274 8 ; c 250 314 8 ; c 156 274 8 ; c 116 180 8 ; c 156 86 8 | 156 86
~Poutres du plancher | Elles portent les sièges et relient les deux côtés. | r 122 200 256 14 | 250 207
~Montants sous plancher | Ils renvoient la charge vers le bas du fuselage. | r 180 214 10 74 ; r 310 214 10 74 | 185 250
~Cloison étanche | Au bout de la partie pressurisée, pas dans chaque tronçon. | l M430 60 Q480 180 430 300 | 460 180
# hublot | Hublot | Deux vitres porteuses et une vitre de protection. | v
~Cadre rivé | Il renforce le trou. Coins arrondis : pas de départ de fissure. | p M250 20 Q360 20 360 180 Q360 340 250 340 Q140 340 140 180 Q140 20 250 20 Z | 160 60
Vitre principale | Elle porte la pression de la cabine. | p M250 50 Q330 50 330 180 Q330 310 250 310 Q170 310 170 180 Q170 50 250 50 Z | 300 260
Vitre de secours | Elle prend le relais si la première casse. | p M250 75 Q305 75 305 180 Q305 285 250 285 Q195 285 195 180 Q195 75 250 75 Z | 250 240
~Store | Il coulisse vers le bas. Ouvert au décollage et à l'atterrissage, pour voir dehors. | p M250 85 Q297 85 297 160 L203 160 Q203 85 250 85 Z | 250 125
~Vitre intérieure | Simple protection, côté passager. | l M185 180 Q185 65 250 65 Q315 65 315 180 Q315 295 250 295 Q185 295 185 180 | 400 180
# porte | Porte | Issue normale et issue de secours. |
~Panneau | Structure qui suit la courbe du fuselage. | p M150 30 L350 30 L360 320 L140 320 Z | 190 60
~Butées | Elles appuient sur le cadre et transmettent la pression. | r 130 70 16 24 ; r 128 160 16 24 ; r 126 250 16 24 ; r 352 70 16 24 ; r 354 160 16 24 ; r 356 250 16 24 | 380 172
~Hublot de contrôle | On regarde dehors avant d'ouvrir. | c 250 95 24 | 250 95
~Poignée | Elle libère les verrous. | r 215 170 70 18 | 250 160
~Toboggan | Plié dans le bas, gonflé en quelques secondes. | r 165 240 170 60 | 250 270
~Joint | Tout autour. | l M145 25 L355 25 L365 325 L135 325 Z | 110 325
# portep | Porte | Elle sert aussi d'issue de secours. |
~Panneau | Léger, ou en deux moitiés dont une forme l'escalier selon l'appareil. | p M150 30 L350 30 L360 320 L140 320 Z | 190 60
~Vitre | Elle ouvre ou non selon l'appareil. | r 185 60 130 90 | 250 105
~Poignée et verrou | À contrôler avant le décollage. | r 280 180 60 18 | 310 189
~Charnières | Certaines portes se démontent. | c 145 90 10 ; c 142 250 10 | 110 170
~Joint | Contre l'air et l'eau. | l M145 25 L355 25 L365 325 L135 325 Z | 110 325
# aile | Aile | Peau, longerons et nervures : une boîte creuse et légère. | p3
Peau | Dessus et dessous. | p M40 270 L300 40 L470 110 L230 330 Z | 100 280
Longeron avant | Poutre principale, dans la longueur. | l M80 265 L330 55 | 140 215
Longeron arrière | Deuxième poutre, devant les volets. | l M185 312 L435 100 | 380 145
Nervures | Elles donnent le profil. Deux sont montrées coupées. | p M120 225 Q190 205 250 290 Q170 275 120 225 Z ; p M285 78 Q360 70 420 150 Q340 125 285 78 Z | 185 250
Lisses | Raidisseurs entre les nervures. | l M110 275 L355 66 M145 290 L385 78 | 262 160
~Rivets ou collage | Le long de chaque nervure. | c 70 262 4 ; c 95 240 4 ; c 200 145 4 ; c 225 124 4 ; c 250 312 4 ; c 300 266 4 ; c 350 222 4 ; c 400 176 4 | 330 260
~Réservoir | Entre les deux longerons, sur la plupart des avions. | p M200 170 L262 118 L330 178 L262 236 Z | 300 200
# bec | Bec de bord d'attaque | Il avance à basse vitesse. | 
~Volet mince | Il laisse une fente : l'air colle mieux à l'aile. | p M40 230 Q60 120 200 110 Q100 150 110 240 Z | 80 180
~Rails | Courbes, sous le bec. | l M120 215 Q200 180 290 190 | 210 205
~Vérin rotatif | Un arbre commun fait bouger tous les becs ensemble. | c 320 195 24 | 320 195
~Air chaud | Antigivrage sur la partie exposée, selon l'avion. | l M75 215 Q95 150 170 130 | 145 160
# aileron | Aileron | Au bout de l'aile : il incline l'avion. | p3
Peau | Légère : la pièce doit réagir vite. | p M50 120 L430 80 L460 150 L80 240 Z | 110 150
~Longeron | Près des charnières. | l M55 140 L432 97 | 250 105
~Nervures | Elles gardent le profil. | l M150 125 L175 215 M250 112 L280 190 M350 100 L380 168 | 265 160
~Charnières | Il tourne autour. | c 100 122 10 ; c 240 106 10 ; c 390 90 10 | 390 60
~Commande | Vérins, ou câbles sur un petit avion. | r 190 40 70 26 | 225 53
~Équilibrage | Une masse évite que la gouverne vibre. | r 440 78 24 24 | 480 90
# volet | Volet | Plus de portance et de traînée pour atterrir. | p3
~Panneau | Il recule et descend, ou descend seulement. | p M150 150 L420 210 Q300 250 150 210 Z | 270 200
~Rail et chariot | Sous un carénage en forme de pirogue sur les avions de ligne. | l M90 140 Q200 170 330 280 | 330 295
~Fente | L'air passe entre l'aile et le volet. | l M140 130 L160 225 | 140 105
~Commande | Un arbre relie les deux côtés : ils restent symétriques. | c 90 140 22 | 90 140
# spoiler | Spoiler (déporteur) | Panneau sur le dessus de l'aile. | 
~Panneau | Levé : moins de portance, plus de traînée. | p M130 230 L360 90 L385 110 L160 250 Z | 270 150
~Charnière | À l'avant du panneau. | c 135 240 12 | 135 240
~Vérin | Hydraulique ou électrique. | r 210 230 100 20 | 260 240
~Aile | Le panneau se couche dedans. | r 60 262 380 24 | 400 274
# boutaile | Bout d'aile et feux | Rouge à gauche, vert à droite. | 
~Ailette | Elle réduit le tourbillon du bout d'aile. | p M200 260 L330 40 L380 40 L310 280 Z | 310 150
~Feu de position | Rouge à gauche, vert à droite : on sait dans quel sens va l'avion. | c 180 270 18 | 180 270
~Feu à éclats | Très visible, de jour aussi. | c 230 292 14 | 230 320
~Déperditeurs | Petites mèches qui évacuent l'électricité statique. | l M330 250 L420 260 M322 270 L410 285 | 430 272
# mat | Mât du moteur | Il accroche le moteur sous l'aile. | 
~Caisson | Il porte la poussée et le poids. | p M120 60 L400 60 L340 180 L160 180 Z | 250 120
~Attaches avant et arrière | Elles tiennent le moteur. | c 180 195 14 ; c 320 195 14 | 180 225
~Tuyaux et câbles | Carburant, hydraulique, air, électricité. | l M200 40 L200 200 M250 40 L250 200 M300 40 L300 200 | 250 230
~Robinet coupe-feu | Il coupe le carburant en cas d'incendie. | c 390 40 16 | 420 40
# moteur | Moteur à réaction | Il aspire, comprime, brûle, détend. | p7
~Capot | Il s'ouvre en grand pour la maintenance. | p M60 90 Q250 30 430 100 L430 260 Q250 330 60 270 Z | 400 90
Soufflante | Grande roue avant : l'air froid du contour ajoute de la poussée. | r 75 95 26 170 | 88 180
Compresseur | Il serre l'air, étage après étage. | p M130 130 L230 155 L230 205 L130 230 Z | 180 180
Chambre de combustion | Le carburant y brûle en continu. | r 240 150 60 60 | 270 180
Turbine | Elle fait tourner le compresseur et la soufflante. | p M310 155 L370 135 L370 225 L310 205 Z | 340 180
~Tuyère | Elle accélère les gaz. | p M380 140 L460 160 L460 200 L380 220 Z | 425 180
Arbre | Il relie la turbine au compresseur. | r 100 176 280 8 | 210 115
# train | Train d'atterrissage | Il porte l'avion et absorbe le choc. | p3
~Jambe à amortisseur | Huile et gaz : le choc est freiné. | r 230 30 40 160 | 250 80
~Vérin de rentrée | Il plie la jambe dans son puits. | l M260 70 L420 40 | 360 38
~Contrefiche | Elle bloque la jambe sortie. | l M240 150 L110 40 | 150 90
Roues | Une, deux, quatre ou six par jambe selon l'avion. | c 180 270 56 ; c 320 270 56 | 180 270
~Essieu | Il tient les roues. | r 170 260 160 18 | 250 295
~Compas | Il empêche la jambe de tourner. | l M270 120 L310 165 L270 210 | 330 165
# roue | Roue et frein | Voir aussi la partie « Couches en oignon ». | 
~Pneu | Rainures droites pour chasser l'eau. | c 250 180 140 | 250 58
~Jante | Deux moitiés boulonnées. | c 250 180 88 | 250 110
~Bouchons fusibles | Trop de chaleur : ils fondent et dégonflent le pneu avant qu'il éclate. | c 190 130 9 ; c 310 130 9 ; c 250 256 9 | 335 115
~Disques de frein | Empilés dans la jante. | c 250 180 56 | 215 205
~Axe et capteur de vitesse | Le capteur sert à l'antiblocage. | c 250 180 18 | 250 180
# derive | Dérive | Elle garde l'avion dans l'axe. | p3
Peau | Métal ou composite. | p M150 320 L270 40 L380 40 L400 320 Z | 185 290
~Longerons | Fixés au fuselage par de grosses attaches. | l M220 320 L300 40 M340 320 L355 40 | 250 180
~Nervures | En travers. | l M180 250 L395 250 M212 180 L390 180 M240 110 L385 110 | 375 215
~Attaches | Elles portent tout l'effort latéral. | c 220 325 12 ; c 340 325 12 | 280 330
# gdir | Gouverne de direction | Elle fait tourner le nez à gauche ou à droite. | p3
Peau | Partie mobile de la dérive. | p M190 40 L290 40 L340 320 L190 320 Z | 310 290
~Charnières | Le long du bord avant. | c 190 80 10 ; c 190 180 10 ; c 190 280 10 | 160 180
~Commandes | Plusieurs vérins séparés sur un avion de ligne, câbles sur un petit. | r 100 100 60 22 ; r 100 220 60 22 | 130 111
Volet de réglage | Présent sur certains avions : il soulage l'effort. | p M305 150 L322 230 L300 230 L290 150 Z | 345 190
# ph | Plan horizontal | Il équilibre l'avion en tangage. | p3
Peau | Fixe, ou réglable en entier. | p M60 240 L250 60 L450 60 L450 150 L230 260 Z | 120 215
~Longerons et nervures | Même principe que l'aile. | l M130 225 L300 75 M230 240 L430 85 M180 150 L280 210 M260 90 L380 150 | 270 165
~Vis de réglage | Elle change l'angle du plan pour compenser. | r 440 160 16 110 | 448 220
~Pivot | Point autour duquel le plan bouge. | c 440 110 14 | 440 110
# gprof | Gouverne de profondeur | Elle fait cabrer ou piquer. | p3
Peau | Derrière le plan horizontal, pas au bout de l'aile. | p M50 150 L440 80 L460 130 L90 230 Z | 110 180
~Charnières | Le long du bord avant. | c 110 140 10 ; c 260 113 10 ; c 400 88 10 | 260 85
~Commande | Vérins, ou câbles et poulies. | r 300 30 70 24 | 335 42
Compensateur | Petit volet réglable, surtout sur les petits avions. | p M200 200 L330 165 L338 182 L212 220 Z | 275 215
# feuq | Feu de queue et feu anticollision | Voir et être vu. |
~Verre | Transparent, résistant au vent. | p M160 100 Q340 80 350 180 Q340 280 160 260 Z | 310 130
~Lampe | Diodes ou tube à éclats. | c 240 180 34 | 240 180
~Embase | Vissée sur la cellule, avec un joint. | r 120 90 34 180 | 137 180
~Bloc d'alimentation | Il fabrique les éclairs. Haute tension : ne pas l'ouvrir. | r 40 150 60 60 | 70 180
# antenne | Antennes | Radio, transpondeur, navigation, satellite. |
~Lame | Forme profilée, posée sur le fuselage. | p M170 230 L230 60 L300 60 L310 230 Z | 250 130
~Embase et joint | Le métal doit toucher la cellule. | r 140 230 200 18 | 240 239
~Câble coaxial | Vers la baie avionique. | l M240 250 L240 330 | 265 300
# apu | APU | Petite turbine : électricité et air. |
~Entrée d'air et volet | Elle s'ouvre au démarrage. | p M60 60 L150 60 L170 130 L90 130 Z | 115 95
~Turbine | Elle tourne à vitesse constante. | r 120 140 150 90 | 195 185
~Générateur | Le même rôle que ceux des moteurs. | r 50 160 60 50 | 80 185
~Échappement | Au bout de la queue. | p M280 155 L450 165 L450 205 L280 215 Z | 370 185
~Extincteur | Déclenché du poste ou de l'extérieur. | c 200 285 26 | 200 285
# helice | Hélice | Une aile qui tourne. | p7
Pales | Leur angle diminue vers le bout. | p M235 160 Q200 80 240 20 Q275 80 262 160 Z ; p M235 200 Q200 280 240 340 Q275 280 262 200 Z | 240 80
~Moyeu | Boulonné sur le vilebrequin. | c 249 180 24 | 249 180
~Cône | Il profile le centre et guide l'air. | p M280 150 Q350 180 280 210 Z | 310 180
# capotm | Capot et cloison pare-feu | Autour du moteur. | p3
Capot | Il lisse l'air et aide à refroidir. | p M60 110 Q200 50 340 80 L340 280 Q200 300 60 240 Z | 180 100
Cloison pare-feu | Souvent en acier inoxydable, entre moteur et cabine. | r 350 70 18 220 | 359 180
~Bâti moteur | Tubes soudés qui portent le moteur. | l M340 100 L230 150 M340 260 L230 210 | 290 165
# mpiston | Moteur à pistons | Quatre ou six cylindres à plat. | p7
Cylindres et ailettes | L'air refroidit les ailettes. | r 70 90 90 70 ; r 70 200 90 70 ; r 340 90 90 70 ; r 340 200 90 70 | 115 125
Pistons et bielles | Ils poussent le vilebrequin. | r 170 112 50 26 ; r 170 222 50 26 ; r 280 112 50 26 ; r 280 222 50 26 | 195 125
Vilebrequin | Il transforme le va-et-vient en rotation. | r 230 60 40 240 | 250 180
Bougies | Deux par cylindre. | c 60 110 9 ; c 60 140 9 ; c 60 220 9 ; c 60 250 9 | 40 180
Magnétos | Deux, séparées : le moteur tourne même sans batterie. | c 225 325 16 ; c 275 325 16 | 320 325
Carburateur ou injection | Il dose l'air et le carburant. | r 215 20 70 30 | 250 35
# hauban | Hauban | Il relie l'aile haute au fuselage. | p3
~Barre profilée | Elle travaille surtout en traction en vol. | p M90 290 L390 60 L410 80 L110 310 Z | 250 185
~Ferrures | Une en haut, une en bas. Boulons contrôlés à la visite. | c 95 305 16 ; c 402 65 16 | 420 105
# lame | Train à lame | Il plie et revient. | p3
~Lame | Acier souple, sans amortisseur. | p M250 60 Q160 80 90 240 L112 246 Q180 110 250 84 Z ; p M250 60 Q340 80 410 240 L388 246 Q320 110 250 84 Z | 160 130
Roues | Fixes : elles ne rentrent pas. | c 95 280 36 ; c 405 280 36 | 95 280
~Frein à disque | Un par roue. | c 95 280 16 ; c 405 280 16 | 405 280
# verriere | Verrière | Grande vue pour le pilote. |
~Vitrage | Plastique transparent. Nettoyage à l'eau, jamais à sec. | p M60 270 Q90 60 330 50 L440 270 Z | 200 140
~Arceaux | Ils portent les vitres. | l M330 50 L300 270 M170 105 L190 270 | 315 160
~Joints | Souples, pour les vibrations. | l M55 280 L445 280 | 250 300
# pale | Pale du rotor principal | Une aile longue et souple. | h
~Longeron | Il tient la force centrifuge. | r 60 150 400 24 | 100 162
~Bord d'attaque protégé | Contre le sable et la pluie. | l M60 146 L460 146 | 260 130
~Peau | Métal ou composite selon l'appareil. | p M60 146 L460 146 L460 220 L60 230 Z | 330 200
~Pied de pale | Fixation sur le moyeu. | r 20 150 40 50 | 40 175
~Saumon | Le bout, qui va le plus vite. | p M460 146 L490 160 L490 212 L460 220 Z | 475 185
# moyeu | Moyeu et plateau cyclique | Le centre des commandes. | h
Mât | Tube qui sort de la transmission et porte le rotor. | r 235 60 30 270 | 250 310
~Moyeu | Il relie les pales. | r 130 60 240 34 | 250 77
Plateau fixe | Relié au cyclique et au collectif. | p M160 240 L340 240 L330 258 L170 258 Z | 180 280
Plateau tournant | Il tourne avec le rotor et transmet l'ordre. | p M160 210 L340 210 L340 228 L160 228 Z | 365 218
Biellettes de pas | Elles changent l'angle de chaque pale. | l M170 210 L150 96 M330 210 L350 96 | 130 150
# btp | Boîte de transmission | Elle ralentit la rotation. | h
Engrenages | Ils passent de la vitesse du moteur à celle du rotor. | c 210 180 60 ; c 310 180 44 | 210 180
Roue libre | Moteur arrêté, le rotor continue de tourner. | c 390 180 24 | 390 180
Détecteur de copeaux | Il signale du métal dans l'huile. | c 250 285 14 | 290 290
~Carter | Il porte les efforts du rotor. | p M120 90 L400 90 L430 270 L90 270 Z | 130 110
~Barres de suspension | Elles accrochent la transmission à la cellule. | l M130 270 L90 330 M390 270 L430 330 | 90 300
# turb | Turbine | Elle entraîne la transmission. | p7
~Entrée d'air | Filtre ou grille selon l'équipement. | p M50 110 L110 140 L110 220 L50 250 Z | 80 180
Compresseur | Il serre l'air. | p M120 130 L200 150 L200 210 L120 230 Z | 160 180
Chambre de combustion | Elle brûle le carburant en continu. | r 210 140 70 80 | 245 180
~Turbine du générateur | Elle fait tourner le compresseur. | r 290 135 26 90 | 303 250
Turbine libre | Une roue à part, qui entraîne le rotor. | r 330 125 30 110 | 345 180
~Échappement | Vers le haut ou l'arrière. | p M370 140 L460 90 L470 150 L370 220 Z | 420 150
# poutre | Poutre de queue | Elle éloigne le rotor anticouple. | h
~Tube | Peau et cadres, sans lisses sur certains appareils. | p M30 120 L470 150 L470 200 L30 240 Z | 90 210
Arbre de transmission | Il court jusqu'au bout. | r 40 100 420 10 | 250 85
~Cadres | Ils gardent la forme. | l M130 128 L130 230 M230 135 L230 222 M330 141 L330 212 | 230 180
# rac | Rotor anticouple | Il empêche l'appareil de tourner sur lui-même. | h
~Pales | Danger mortel au sol : ne jamais passer derrière. | r 238 20 24 130 ; r 238 210 24 130 | 250 70
Boîte arrière | Elle renvoie la rotation à angle droit. | r 200 150 100 60 | 250 180
Commande de pas | Reliée aux palonniers. | l M300 180 L430 180 | 380 160
# patins | Patins | Un atterrisseur simple. |
~Tubes | Ils posent l'appareil. Sabots d'usure dessous. | r 60 280 380 18 | 120 289
~Traverses | Elles plient pour absorber le choc. | p M130 280 Q150 120 250 110 L250 126 Q165 135 146 280 Z ; p M370 280 Q350 120 250 110 L250 126 Q335 135 354 280 Z | 250 100
~Marchepied | Pour monter à bord. | r 200 200 100 12 | 250 230
# stab | Stabilisateur | Il garde l'assiette en croisière. |
~Plan horizontal | Il appuie sur la queue. | p M60 170 L440 170 L420 205 L80 205 Z | 120 187
~Dérive | Elle aide le rotor anticouple. | p M225 60 L275 60 L290 170 L215 170 Z | 250 120
# siegeej | Siège éjectable | Il sauve l'équipage. | raf
~Baquet | Incliné vers l'arrière : 29 degrés, chiffre du constructeur. | p M140 40 L230 40 L280 250 L380 260 L380 300 L240 300 Z | 230 190
~Appui-tête | Il tient la tête pendant l'éjection. | r 130 20 80 40 | 170 40
~Harnais | Il attache le pilote et le parachute. | l M180 80 L300 240 M220 70 L330 250 | 300 180
~Poignée | Entre les jambes. Une goupille la bloque au sol. | c 350 240 14 | 380 225
# perche | Perche de ravitaillement | Pour faire le plein en vol. | raf
~Tube | Fixe, devant le poste. | p M60 200 L360 160 L360 185 L60 218 Z | 220 190
~Embout | Il s'accroche au panier de l'avion ravitailleur. | c 55 208 18 | 55 170
~Pied | Vissé sur le fuselage. | p M340 160 L420 260 L380 260 L320 185 Z | 375 220
# canard | Plan canard | Petit plan mobile devant l'aile. | raf
~Surface | Elle pivote en entier. | p M60 200 L330 90 L430 130 L380 230 Z | 260 170
~Axe | Il traverse le fuselage. | c 390 190 16 | 430 190
~Vérin | Commandes de vol électriques. | r 420 220 60 22 | 450 260
# elevon | Élevon | Aileron et profondeur à la fois. | raf
~Panneaux | Ensemble : tangage. En sens inverse : roulis. | p M50 120 L240 100 L250 200 L70 230 Z ; p M255 98 L440 80 L460 170 L262 198 Z | 150 165
~Vérins | Un ou plusieurs par panneau. | r 120 60 50 22 ; r 320 45 50 22 | 145 40
# tuyere | Tuyère | Elle s'ouvre et se ferme. | raf
~Volets mobiles | Leur ouverture suit la poussée. | p M200 60 L400 100 L400 260 L200 300 Z | 330 180
~Anneau de commande | Il bouge tous les volets ensemble. | r 170 55 24 250 | 182 180
~Postcombustion | Du carburant ajouté derrière la turbine. | r 60 90 90 180 | 105 180
# crosse | Crosse d'appontage | Version marine. | raf
~Barre | Elle descend sous la queue. | p M60 90 L400 260 L392 278 L52 106 Z | 230 185
~Crochet | Il attrape un brin tendu sur le pont. | p M395 255 Q450 270 430 310 L410 300 Q420 285 390 278 Z | 455 290
~Vérin | Il la plaque sur le pont. | l M90 60 L200 150 | 150 80
# visserie | Visserie et fixations | Chaque type a son rôle. On ne remplace jamais une fixation par une autre qui lui ressemble. |
~Rivet plein | Écrasé à la pose. Tient deux tôles pour toujours ; on le perce pour l'enlever. | p M30 60 Q55 30 80 60 Z ; r 45 60 20 70 | 55 160
~Rivet aveugle | Posé d'un seul côté, là où on ne passe pas la main. | p M110 60 Q135 38 160 60 Z ; r 127 60 16 80 ; r 131 20 8 40 | 135 165
~Boulon | Il se démonte. Il travaille en cisaillement ou en traction. | p M195 40 L235 40 L245 60 L185 60 Z ; r 205 60 20 100 | 215 185
~Écrou-frein | Une bague l'empêche de se desserrer avec les vibrations. | p M280 60 L320 60 L332 80 L320 100 L280 100 L268 80 Z | 300 80
~Goupille fendue | Elle traverse l'écrou et la vis : l'écrou ne peut plus tourner. | l M370 40 L370 140 M382 40 L382 140 M370 40 Q376 24 382 40 | 400 90
~Fil à freiner | Fil torsadé entre deux têtes de vis : il tire dans le sens du serrage. | l M430 60 Q445 90 430 120 Q445 150 430 180 | 460 120
~Vis | Pour les panneaux qu'on ouvre souvent. Fente en croix en général. | c 60 250 24 ; r 52 274 16 60 | 60 250
~Fixation quart de tour | Trappes et capots : un quart de tour, sans outil spécial. | c 160 260 26 ; r 140 256 40 8 | 160 305
~Rondelle | Elle répartit l'effort et protège la peinture. | c 250 260 26 ; c 250 260 10 | 250 305
~Insert | Filetage posé dans du composite ou un matériau tendre. | r 330 230 40 60 ; r 342 230 16 60 | 350 310
~Collage structural | Aucune vis : la colle tient toute la surface. | l M410 270 L480 270 | 445 300
# isolant | Isolation et habillage | Entre la peau et la cabine. |
~Matelas isolant | Laine légère contre le froid et le bruit. | r 60 80 90 210 | 105 180
~Film de protection | Il garde le matelas sec. Il doit résister au feu. | l M155 80 L155 290 M55 80 L55 290 | 155 60
~Mousse | Joints, sièges, gaines d'air. | r 180 80 40 210 | 200 180
~Panneau de cabine | Léger : nid d'abeilles entre deux peaux. | r 250 70 30 230 | 265 180
~Attaches souples | Elles coupent les vibrations. | c 235 120 10 ; c 235 240 10 | 235 320
# faisceau | Fils électriques | Des faisceaux séparés, pour qu'une panne n'en coupe pas deux. |
~Conducteur | Cuivre, ou aluminium pour les gros câbles. | c 250 180 30 | 250 180
~Isolant du fil | Il résiste à la chaleur et au frottement. | c 250 180 60 | 292 215
~Blindage | Tresse contre les parasites. | c 250 180 84 | 180 125
~Gaine et colliers | Ils tiennent le faisceau loin des arêtes. | c 250 180 110 | 250 85
~Connecteur | Broches numérotées, verrouillage. | r 400 120 60 120 | 430 180
# elec | Réseau électrique | Produire, protéger, distribuer. |
~Alternateur ou génératrice | Entraîné par le moteur. | c 90 110 46 | 90 110
~Batterie | Démarrage et secours. Elle chauffe : température surveillée. | r 40 220 110 70 | 95 255
~Barre de distribution | Barre conductrice où tout se branche. | r 200 170 180 20 | 290 180
~Disjoncteurs | Ils coupent un circuit en défaut. | r 210 230 30 50 ; r 260 230 30 50 ; r 310 230 30 50 | 275 300
~Convertisseur | Il change alternatif et continu. | r 220 70 120 60 | 280 100
~Masse | Retour du courant par la cellule, ou par une grille sur un avion composite. | l M420 180 L470 180 M445 180 L445 240 M425 240 L465 240 | 480 210
# avion | Avionique | Les calculateurs, radios et écrans. |
~Calculateur | Carte électronique dans un boîtier métallique ventilé. | r 60 80 120 170 | 120 165
~Rack | Étagère : on change un boîtier en quelques minutes. | r 40 250 340 16 | 210 285
~Écran | Dalle à cristaux liquides, rétroéclairée. | r 210 100 150 110 | 285 155
~Bus de données | Les boîtiers se parlent par câble. | l M180 230 L400 230 L400 120 | 420 170
~Ventilation | Sans elle, les boîtiers surchauffent. | c 430 280 30 | 430 280
# verin | Vérin hydraulique | L'huile sous pression pousse une tige. |
~Corps | Tube épais. | r 60 130 240 100 | 90 150
~Piston | La pression agit sur sa surface. | r 170 138 24 84 | 182 180
~Tige | Chromée : une rayure crée une fuite. | r 194 166 220 28 | 350 180
~Joints | Ils empêchent l'huile de passer. | l M170 140 L170 220 M298 160 L298 200 | 298 250
~Huile | Elle ne se comprime presque pas : l'effort passe tout de suite. | r 68 138 100 84 | 120 185
~Rotules | Le vérin suit le mouvement de la gouverne. | c 45 180 20 ; c 432 180 20 | 432 180
# hydr | Pompe et circuit hydraulique | De la pression pour les gouvernes, le train et les freins. |
~Pompe | Entraînée par le moteur, l'électricité ou une éolienne de secours. | c 110 180 54 | 110 180
~Réservoir | Sous pression d'air : la pompe ne se désamorce pas. | r 70 40 80 80 | 110 80
~Filtre | Il arrête les particules. | r 210 150 34 60 | 227 180
~Tuyaux | Rigides, souples près des pièces mobiles. | l M164 180 L210 180 M244 180 L420 180 L420 80 | 340 160
~Accumulateur | Réserve de pression, pour les freins par exemple. | c 330 270 42 | 330 270
# engre | Engrenages et transmissions | Changer la vitesse, le sens ou la direction. |
~Pignon | Petite roue : elle tourne vite. | c 130 200 44 | 130 200
~Couronne | Grande roue : plus lente, plus de couple. | c 255 170 86 | 255 170
~Renvoi d'angle | Deux roues coniques à 90 degrés. | p M370 130 L430 100 L430 200 L370 170 Z | 400 150
~Vis à billes | Elle change une rotation en poussée : volets, plan horizontal. | r 60 290 260 18 | 190 299
~Roulements | Bagues et billes, graissés. | c 400 270 34 ; c 400 270 14 | 400 270
~Huile ou graisse | Sans elle, les dents s'usent vite. | l M60 335 L320 335 | 345 330
# cables | Câbles et poulies | Commande directe, du manche à la gouverne. |
~Câble | Brins d'acier. On passe un chiffon pour trouver un brin cassé. | l M60 100 L240 100 L240 280 L440 280 | 150 80
~Poulie | Elle change la direction. | c 240 110 30 ; c 250 270 30 | 285 130
~Tendeur | Il règle la tension, puis on le freine. | r 330 266 60 28 | 360 310
~Guignol | Levier qui change le sens du mouvement. | p M60 100 L30 180 L100 180 Z | 65 200
# air | Air et oxygène | Respirer et rester au chaud. |
~Prélèvement d'air | Air comprimé pris aux moteurs, ou compresseurs électriques sur certains avions. | l M40 80 L140 80 | 90 60
~Échangeur | Il refroidit l'air avec celui du dehors. | r 140 50 80 60 | 180 80
~Gaines | Tubes légers vers la cabine. | r 220 70 230 22 | 340 50
~Vanne de régulation | Elle laisse sortir l'air et règle la pression de la cabine. | c 400 270 40 | 400 270
~Oxygène | Générateurs chimiques ou bouteilles. Jamais de graisse à côté. | r 90 200 60 120 | 120 260
# galley | Cuisine (galley) | Chauffer, servir, tout verrouiller. |
~Meuble | Panneaux légers, vissés au plancher et au plafond. | r 60 30 380 300 | 420 50
~Four | Il réchauffe des plats déjà cuits. | r 90 60 100 70 | 140 95
~Cafetière et eau chaude | Robinet de coupure à portée. | r 210 60 70 70 | 245 95
~Disjoncteurs du galley | On coupe tout en cas de fumée. | r 310 60 60 40 | 340 80
~Chariots | Freins et verrous : jamais lâchés en vol. | r 90 190 70 130 ; r 175 190 70 130 ; r 260 190 70 130 | 210 255
~Poubelle | Trappe fermée : elle étouffe un feu. | r 350 190 60 130 | 380 255
# poste | Intérieur du poste de pilotage | Tout ce que le pilote touche et regarde. |
~Planche de bord | Cadre léger qui tient les écrans. Son dessus est mat, contre les reflets. | r 60 90 380 90 ; r 40 70 420 18 | 250 78
~Écrans et instruments | Verre antireflet. On nettoie avec un chiffon doux. | r 80 100 70 66 ; r 165 100 70 66 ; r 265 100 70 66 ; r 350 100 70 66 | 200 133
~Pylône et manettes | Au milieu, entre les deux pilotes : puissance et volets. | r 215 190 70 130 | 250 260
~Sièges des pilotes | Réglables, avec harnais. On vérifie le verrouillage des rails. | r 70 230 100 90 ; r 330 230 100 90 | 120 275
~Manche | Volant, manche ou petit manche de côté selon l'appareil. | c 120 200 16 ; c 380 200 16 | 380 200
~Palonniers | Pédales : direction en l'air et au sol, freins au bout sur beaucoup d'avions. | r 90 182 50 14 ; r 360 182 50 14 | 75 189
# siege | Siège passager | Il doit tenir le passager lors d'un choc. |
~Housse | Tissu ou cuir qui résiste au feu. | p M130 40 L210 40 L230 200 L370 200 L370 240 L200 240 Z | 175 80
~Mousse | Confort, avec une barrière contre le feu. | p M150 60 L200 60 L215 190 L340 190 L340 215 L205 215 Z | 280 202
~Armature | Tubes et plaques légers, essayés en décélération. | r 210 242 160 14 ; r 235 256 14 70 ; r 335 256 14 70 | 290 249
~Ceinture | Une boucle qui s'ouvre d'un geste. | l M210 185 Q290 150 365 185 | 290 150
~Rails | Ils fixent le siège au plancher. | r 190 326 220 12 | 420 332
~Rangement dessous | Gilet de sauvetage quand le vol l'exige. | r 260 262 60 26 | 290 300
# wc | Toilettes | Petit local, règles de sécurité strictes. |
~Cuvette à dépression | L'air aspire : très peu d'eau. | p M120 210 L230 210 L210 300 L140 300 Z | 175 250
~Lavabo | L'eau usée va au réservoir, ou dehors par un mât chauffé. | p M290 160 L400 160 L380 200 L310 200 Z | 345 180
~Détecteur de fumée | Au plafond. Le boucher est interdit. | c 250 45 18 | 250 45
~Extincteur de poubelle | Il se déclenche seul avec la chaleur. | c 420 260 20 | 420 260
~Masque à oxygène | Il tombe aussi dans les WC. | c 170 60 14 | 170 90
~Réservoir | Vidé au sol par un camion, par l'extérieur. | r 120 315 160 34 | 200 332
~Porte | L'équipage peut l'ouvrir de l'extérieur. | r 60 30 14 290 | 67 180
# repos | Repos de l'équipage | Sur les vols longs seulement. |
~Couchette | Matelas, ceinture obligatoire, masque à portée. | r 90 200 260 40 | 220 220
~Matelas et rideau | Tissus qui résistent au feu. | l M80 80 L80 250 M360 80 L360 250 | 380 150
~Escalier | Vers le dessus ou le dessous de la cabine. | l M400 320 L420 290 L440 290 L440 260 L460 260 L460 230 | 420 330
~Interphone et alarmes | L'équipage entend les appels du poste. | r 110 90 40 60 | 130 120
~Issue de secours | Une trappe si l'escalier est bloqué. | r 230 60 90 24 | 275 72
`;
/* matériau le plus courant . nature + visible sans démontage : code par pièce, dans l'ordre de la liste. [À CONFIRMER] tant que la source du constructeur n'est pas lue. */
const CODES: Record<string, string[]> = Object.fromEntries(`radome gf.c+ cu.e+ el.a cf.c|montant al.c+ al.c ac.c ca.c+|vitre ve.c+ cu.e ve.c pl.c al.c+|essuie el.e ac.m+ ca.m+|pitot xx.a+ xx.a+ cu.e al.a+ al.c+ ca.c+|statique xx.a+ al.a+ al.a al.a+|panneau al.c+ al.c+ al.c al.c al.c+|troncon al.c+ al.c al.c al.c al.c al.c|hublot al.c pl.c+ pl.c pl.c+ pl.c+|porte al.c+ al.c pl.c+ al.m+ ca.c ca.c+|portep al.c+ pl.c+ al.m+ ac.m+ ca.c+|aile al.c+ al.c al.c al.c al.c al.c+ xx.c|bec al.c+ ti.m ac.m xx.m|aileron cf.c+ al.c al.c ac.m ac.h ac.m|volet cf.c+ ac.m xx.c+ ac.m|spoiler cf.c+ ac.m ac.h al.c+|boutaile cf.c+ el.e+ el.e+ cf.e+|mat ti.c ti.c ac.h ac.h|moteur cf.c+ ti.m+ ti.m ni.m ni.m ni.m+ ac.m|train ac.m+ ac.h+ ac.m+ al.m+ ac.m+ ac.m+|roue ca.m+ al.m+ cu.m cf.m ac.m|derive cf.c+ cf.c al.c ti.c|gdir cf.c+ ac.m ac.h cf.c+|ph cf.c+ al.c ac.m ti.m|gprof cf.c+ ac.m ac.h cf.c+|feuq ve.e+ el.e al.e el.e|antenne gf.a+ al.a cu.e|apu ti.c+ ni.m cu.e ni.m+ ac.m|helice al.m+ ac.m al.c+|capotm al.c+ ac.c ac.c|mpiston al.m al.m ac.m ac.e el.e al.m|hauban al.c+ ac.c+|lame ac.m+ ca.m+ ac.m+|verriere pl.c+ al.c+ ca.c+|pale ac.c ac.c+ gf.c+ ac.m+ al.c+|moyeu ac.m+ ti.m+ al.m+ al.m+ ac.m+|btp ac.m ac.m el.e al.m ac.m|turb al.m+ ti.m ni.m ni.m ni.m ac.m+|poutre al.c+ al.m al.c|rac gf.m+ al.m+ ac.m|patins al.c+ al.c+ al.c+|stab al.c+ al.c+|siegeej al.c+ mo.c+ te.c+ ac.m+|perche al.h+ ac.h+ al.c+|canard cf.c+ ti.m ac.h|elevon cf.c+ ac.h|tuyere ni.m+ ac.m ni.m|crosse ac.m+ ac.m+ ac.h+|visserie al.c+ al.c+ ac.c+ ac.c+ ac.c+ ac.c+ ac.c+ ac.c+ ac.c+ ac.c co.c|isolant mo.i pl.i mo.i gf.i+ ca.i|faisceau cu.e pl.e cu.e pl.e el.e|elec cu.e el.e cu.e el.e el.e cu.e|avion el.a al.a ve.a+ cu.a el.a|verin ac.h ac.h ac.h ca.h fl.h ac.m|hydr al.h al.h ac.h ti.h ac.h|engre ac.m ac.m ac.m ac.m ac.m fl.m|cables ac.m al.m ac.m al.m|air ti.h al.h gf.h al.h ac.h|galley gf.i+ ac.e+ ac.e+ el.e+ al.i+ al.i+|wc ac.i+ ac.i+ el.e+ ac.i pl.i+ ac.i gf.i+|poste al.c+ ve.a+ al.m+ al.c+ al.m+ al.m+|siege te.i+ mo.i al.i+ te.i+ al.i+ te.i+|repos mo.i+ te.i+ al.i+ el.e+ gf.i+`.split('|').map((l) => { const [id, ...c] = l.split(' '); return [id, c]; }));
export const MAT: Record<string, { n: string; f: string; c: string; d: string }> = {
  al: { n: 'Aluminium et alliages', f: 'Métal', c: '#5b8fc4', d: 'Léger, se forme bien. Il fatigue et se corrode : on cherche fissures et taches blanches.' },
  ac: { n: 'Acier', f: 'Métal', c: '#1f4e86', d: 'Très solide et lourd : trains, vis, engrenages. Protégé contre la rouille.' },
  ti: { n: 'Titane', f: 'Métal', c: '#8fb8e0', d: 'Solide, léger, résiste à la chaleur. Il se marie bien avec le carbone.' },
  ni: { n: 'Superalliage de nickel', f: 'Métal', c: '#123a63', d: 'Pour les parties les plus chaudes du moteur.' },
  cu: { n: 'Cuivre et conducteurs', f: 'Métal', c: '#3aa0d8', d: 'Il conduit l\'électricité : fils, barres, grille contre la foudre.' },
  cf: { n: 'Fibre de carbone', f: 'Composite', c: '#1f7a4d', d: 'Très rigide et léger. Un choc peut l\'abîmer dedans sans trace dehors : contrôle au son ou aux ultrasons.' },
  gf: { n: 'Fibre de verre et nid d\'abeilles', f: 'Composite', c: '#5fb98a', d: 'Laisse passer les ondes radio : radôme, antennes, panneaux de cabine.' },
  co: { n: 'Colles', f: 'Composite', c: '#9ad3b4', d: 'Elles assemblent sans percer. La propreté de la surface décide de la tenue.' },
  ve: { n: 'Verre', f: 'Verre et transparents', c: '#8a4fbf', d: 'Dur et résistant aux rayures, cassant : toujours en plusieurs feuilles.' },
  pl: { n: 'Acrylique et plastiques', f: 'Verre et transparents', c: '#c39be6', d: 'Plus léger que le verre. Se raye et craint les solvants.' },
  ca: { n: 'Caoutchouc et élastomères', f: 'Souples et isolants', c: '#8a5a22', d: 'Pneus, joints. Ils vieillissent, même sans voler.' },
  mo: { n: 'Mousse et laine isolante', f: 'Souples et isolants', c: '#d9a441', d: 'Contre le froid et le bruit. L\'humidité les alourdit.' },
  te: { n: 'Textiles', f: 'Souples et isolants', c: '#b9742f', d: 'Harnais, housses, rideaux. Résistance au feu exigée.' },
  el: { n: 'Composants électroniques', f: 'Électronique et fluides', c: '#c23b3b', d: 'Mélange de matériaux. Ils craignent la chaleur et l\'humidité.' },
  fl: { n: 'Huiles et graisses', f: 'Électronique et fluides', c: '#e58a8a', d: 'Elles transmettent la pression ou graissent.' },
  xx: { n: 'Vide, trou ou passage d\'air', f: 'Sans matériau', c: '#9aa7b3', d: 'Ce n\'est pas une pièce solide.' } };
export const NAT: Record<string, { n: string; c: string }> = { c: { n: 'Cellule', c: '#3c7fb8' }, m: { n: 'Mécanique', c: '#8a5a22' }, h: { n: 'Hydraulique et air', c: '#2f8f6a' }, e: { n: 'Électrique', c: '#d0392b' }, a: { n: 'Avionique', c: '#8a4fbf' }, i: { n: 'Cabine et isolation', c: '#c9922e' } };
/* l'A350 et le Rafale ont une peau surtout en composite ; le Cessna, le Learjet, le R44 et le 777 (fuselage et ailes) une peau en métal */
const PEAU_CF: Record<string, string[]> = { a350: ['panneau 0', 'troncon 0', 'troncon 1', 'troncon 2', 'panneau 2', 'panneau 3', 'aile 0', 'aile 1', 'aile 2', 'aile 4'], rafale: ['aile 0', 'panneau 0'] };
const TOUT_AL = ['lj60', 'c172', 'r44'], GOUV = ['aileron', 'volet', 'spoiler', 'derive', 'gdir', 'ph', 'gprof', 'boutaile', 'moteur'];
export const matiere = (ac: string, id: string, i: number, m: string) => (PEAU_CF[ac]?.includes(id + ' ' + i) ? 'cf' : TOUT_AL.includes(ac) && m === 'cf' && GOUV.includes(id) ? 'al' : ac === 'r44' && (id === 'pale' || id === 'rac') && m === 'gf' ? (id === 'pale' ? 'ac' : 'al') : (ac === 'h125' || ac === 's76') && id === 'pale' && i === 0 ? 'gf' : m);
const lire = (t: string): Record<string, Struct> => { const R: Record<string, Struct> = {}; let c: Struct | null = null; for (const l0 of t.split('\n')) { const l = l0.trim(); if (!l) continue; const q = l.replace(/^# /, '').split('|').map((x) => x.trim()); if (l.startsWith('# ')) { c = { id: q[0], n: q[1], r: q[2], src: q[3] || '', p: [] }; R[c.id] = c; } else { const v = q[0][0] !== '~', [x, y] = q[3].split(' ').map(Number); const code = (CODES[c!.id] || [])[c!.p.length] || 'xx.c', [mm, kk] = code.replace('+', '').split('.'); c!.p.push({ m: mm, k: kk, vu: code.endsWith('+'), n: q[0].replace(/^~/, ''), d: q[1], v, t: q[2][0] as Piece['t'], g: q[2], x, y }); } } return R; };
export const STR = lire(T);
/* place de chaque structure sur l'appareil (vue éclatée, 1300 × 700, corps vers y = 350) */
type P = [string, number, number];
const LIG: P[] = [['radome', 190, 370], ['essuie', 232, 340], ['montant', 246, 325], ['vitre', 262, 322], ['pitot', 235, 395], ['statique', 300, 385], ['porte', 330, 345], ['antenne', 420, 300], ['panneau', 450, 340], ['troncon', 520, 350], ['hublot', 480, 335], ['bec', 520, 480], ['mat', 560, 430], ['moteur', 520, 450], ['aile', 610, 460], ['boutaile', 430, 600], ['aileron', 520, 575], ['spoiler', 640, 440], ['volet', 670, 470], ['train', 640, 420], ['roue', 645, 445], ['derive', 1010, 220], ['gdir', 1060, 230], ['ph', 1030, 370], ['gprof', 1060, 385], ['apu', 1110, 340], ['feuq', 1145, 345]];
export const PLACES: Record<string, P[]> = {
  ligne: LIG,
  lear: LIG.filter((x) => !['bec', 'mat', 'apu'].includes(x[0])).map((x) => (x[0] === 'moteur' ? ['moteur', 880, 300] as P : x[0] === 'ph' ? ['ph', 1040, 150] as P : x[0] === 'gprof' ? ['gprof', 1080, 152] as P : x)),
  cessna: [['helice', 180, 370], ['capotm', 270, 350], ['mpiston', 250, 370], ['vitre', 400, 300], ['montant', 385, 310], ['pitot', 470, 480], ['statique', 330, 390], ['porte', 460, 350], ['antenne', 560, 250], ['hauban', 480, 340], ['aile', 540, 400], ['aileron', 440, 560], ['boutaile', 380, 590], ['volet', 600, 430], ['panneau', 720, 340], ['troncon', 640, 340], ['lame', 470, 450], ['roue', 440, 470], ['derive', 1030, 230], ['gdir', 1070, 240], ['ph', 1040, 360], ['gprof', 1080, 370], ['feuq', 1110, 320]],
  helico: [['verriere', 260, 340], ['montant', 300, 320], ['pitot', 200, 390], ['statique', 390, 390], ['porte', 380, 360], ['panneau', 480, 370], ['troncon', 560, 360], ['pale', 250, 200], ['moyeu', 480, 220], ['btp', 480, 265], ['turb', 570, 280], ['patins', 420, 480], ['antenne', 700, 320], ['poutre', 820, 330], ['stab', 960, 330], ['rac', 1110, 300], ['feuq', 1130, 340]],
  chasse: [['radome', 170, 370], ['perche', 300, 330], ['pitot', 230, 380], ['verriere', 400, 300], ['siegeej', 420, 330], ['canard', 500, 350], ['statique', 330, 385], ['panneau', 560, 350], ['troncon', 640, 350], ['aile', 660, 460], ['boutaile', 640, 600], ['elevon', 800, 470], ['moteur', 860, 350], ['tuyere', 1050, 350], ['train', 640, 420], ['roue', 645, 440], ['derive', 900, 230], ['gdir', 960, 240], ['crosse', 980, 400], ['antenne', 560, 300], ['feuq', 1010, 260]],
};
const INT: Record<string, P[]> = {
  ligne: [['poste', 300, 345], ['visserie', 400, 340], ['isolant', 560, 330], ['faisceau', 420, 370], ['elec', 260, 380], ['avion', 280, 390], ['verin', 560, 560], ['hydr', 680, 400], ['engre', 660, 480], ['air', 600, 400], ['siege', 700, 350], ['galley', 350, 350], ['wc', 380, 350], ['repos', 900, 310]],
  lear: [['poste', 340, 345], ['visserie', 420, 340], ['isolant', 560, 335], ['faisceau', 440, 380], ['elec', 940, 370], ['avion', 250, 360], ['verin', 640, 410], ['hydr', 920, 380], ['engre', 670, 470], ['cables', 760, 390], ['air', 860, 380], ['siege', 700, 350], ['galley', 520, 350], ['wc', 820, 350]],
  cessna: [['poste', 410, 345], ['visserie', 760, 340], ['isolant', 560, 350], ['faisceau', 420, 360], ['elec', 310, 360], ['avion', 395, 340], ['siege', 520, 370], ['cables', 860, 350], ['engre', 610, 420]],
  helico: [['poste', 290, 370], ['roue', 330, 470], ['visserie', 640, 340], ['isolant', 440, 350], ['siege', 400, 380], ['faisceau', 340, 400], ['elec', 230, 380], ['avion', 270, 380], ['verin', 470, 250], ['hydr', 520, 280], ['engre', 500, 290]],
  chasse: [['poste', 370, 340], ['visserie', 740, 350], ['faisceau', 540, 370], ['elec', 600, 390], ['avion', 310, 360], ['verin', 760, 440], ['hydr', 700, 380], ['engre', 720, 390], ['air', 480, 370]] };
/** Avions sans repos équipage (A320), hélicoptère sans hydraulique décrite : listes ajustées par appareil. */
const SANS: Record<string, string[]> = { a320: ['repos'], h125: ['roue'], r44: ['isolant', 'roue'] };
export const structures = (ac: string, sil: string): { s: Struct; x: number; y: number }[] => [...PLACES[sil], ...(INT[sil] || []).filter((q) => !SANS[ac]?.includes(q[0]))].map(([id, x, y]) => ({ s: id === 'troncon' && (sil === 'cessna' || sil === 'helico') ? { ...STR.troncon, p: STR.troncon.p.slice(0, 5) } : id === 'turb' && ac === 'r44' ? STR.mpiston : ac === 's76' && id === 'patins' ? STR.train : id === 'porte' && sil !== 'ligne' ? STR.portep : STR[id], x, y }));
export const CORPS3: Record<string, string> = {
  ligne: 'M150 370 Q180 310 300 300 L960 300 Q1080 305 1145 335 L1145 350 Q1060 400 930 405 L280 405 Q175 405 150 370Z | M560 405 L720 405 L470 625 L415 625Z | M600 300 L740 300 L930 130 L890 130Z | M970 300 L1040 170 L1090 170 L1075 312Z | M1000 372 L1090 362 L985 455 L955 455Z',
  lear: 'M150 375 Q230 330 300 325 Q330 300 380 300 L900 300 Q1060 310 1145 335 L1145 350 Q1050 395 900 400 L280 405 Q180 402 150 375Z | M580 400 L720 400 L470 625 L415 625Z | M620 300 L740 300 L920 140 L885 140Z | M960 305 L1030 145 L1090 145 L1085 318Z | M985 140 L1180 175 L1165 195 L1000 160Z | M800 280 L930 280 L930 325 L800 325Z',
  cessna: 'M205 370 Q220 325 370 320 L430 262 L620 262 L700 310 L1110 325 L1110 345 L700 400 L300 410 Q215 405 205 370Z | M440 262 L600 262 L410 610 L330 610Z | M480 262 L620 262 L860 90 L790 90Z | M970 318 L1040 215 L1090 215 L1105 325Z | M990 345 L1090 340 L1000 430 L950 430Z',
  helico: 'M180 385 Q210 300 330 285 L400 250 L620 250 L690 305 L1120 315 L1120 338 L690 360 Q640 420 520 425 L300 425 Q190 425 180 385Z | M90 205 L880 205 L880 217 L90 217Z | M470 205 L495 205 L495 255 L470 255Z',
  chasse: 'M140 372 Q250 335 340 328 Q380 285 450 292 L560 318 L1070 320 L1070 385 L420 410 Q250 400 140 372Z | M560 400 L880 400 L880 440 L640 620 L610 620Z | M600 320 L860 320 L800 190 L770 190Z | M840 318 L930 185 L980 185 L985 318Z | M470 345 L560 340 L520 395 L470 385Z',
};
/** Détails dessinés sur le corps : vitres, hublots, moteurs, roues, rotor. */
const rond = (n: number, x: number, y: number, pas: number, r = 6) => Array.from({ length: n }, (_, i) => `M${x + i * pas - r} ${y} a${r} ${r * 1.4} 0 1 0 ${2 * r} 0 a${r} ${r * 1.4} 0 1 0 ${-2 * r} 0`).join(' ');
export const DECOR: Record<string, string[]> = {
  ligne: ['M212 336 L250 314 L290 312 L286 332 Z', rond(22, 345, 335, 26), 'M470 430 Q520 412 575 430 L575 478 Q520 494 470 478 Z', 'M318 316 L342 316 L342 372 L318 372 Z M948 316 L972 316 L972 372 L948 372 Z'],
  lear: ['M290 340 L345 318 L385 316 L382 338 Z', rond(6, 480, 338, 50, 9), 'M470 312 L510 312 L510 392 L470 392 Z'],
  cessna: ['M385 312 L432 270 L480 270 L480 312 Z M490 270 L560 270 L560 312 L490 312 Z M570 270 L615 270 L650 312 L570 312 Z', 'M196 270 L206 270 L206 470 L196 470 Z', 'M470 312 L300 420 L308 426 L482 318 Z', rond(1, 470, 460, 1, 22)],
  helico: ['M205 360 Q230 305 330 293 L345 293 L345 372 Z', 'M360 292 L440 292 L440 372 L360 372 Z M455 292 L530 292 L530 372 L455 372 Z', 'M260 470 L560 470 L560 480 L250 480 Z M310 425 L318 425 L318 472 L310 472 Z M490 425 L498 425 L498 472 L490 472 Z', 'M1105 260 L1115 260 L1115 400 L1105 400 Z'],
  chasse: ['M345 326 Q385 290 450 297 L500 314 L480 322 Z', 'M1070 325 L1105 332 L1105 372 L1070 380 Z', 'M470 350 L560 344 L560 352 L470 358 Z'] };
/** Zone des coupes et du scanner → structures à montrer en détail (cuisine, WC, repos, sièges, puis technique). */
export const dansZone = (n: string): string[] => ([[/cuisine|galley|office|bar\b|armoire/i, 'galley'], [/WC|toilette/i, 'wc'], [/^repos/i, 'repos'], [/^cabine|passagers|siège|classe/i, 'siege'], [/service central/i, 'galley'], [/avioni|calculateur/i, 'avion'], [/radôme/i, 'radome'], [/^train|puits/i, 'train'], [/^APU/i, 'apu'], [/conditionnement/i, 'air'], [/^porte\b(?! du cockpit)/i, 'porte'], [/batterie/i, 'elec'], [/isolation/i, 'isolant'], [/^poste|cockpit|planche de bord/i, 'poste'], [/places|banquette/i, 'siege'], [/^moteur|turbine|turbomoteur/i, 'moteur'], [/^moteur|turbine|turbomoteur/i, 'mpiston'], [/^moteur|turbine|turbomoteur/i, 'turb'], [/hélice/i, 'helice'], [/transmission|BTP/i, 'btp'], [/moyeu|^rotor|^mât/i, 'moyeu'], [/anticouple|rotor arrière/i, 'rac'], [/poutre/i, 'poutre'], [/patins/i, 'patins'], [/éjectable/i, 'siegeej'], [/verrière/i, 'verriere'], [/tuyère/i, 'tuyere'], [/hydraulique/i, 'hydr'], [/câbles/i, 'cables'], [/cloison|plancher/i, 'troncon'], [/oxygène/i, 'air'], [/perche/i, 'perche'], [/crosse/i, 'crosse'], [/pare-feu/i, 'capotm']] as [RegExp, string][]).filter(([r]) => r.test(n)).map((q) => q[1]).filter((q, i, T) => T.indexOf(q) === i);
/** Pièce qui donne sa couleur à chaque forme du grand dessin (corps, puis détails), en vue par nature ou par matériau. */
export const PEINT: Record<string, [string[], string[]]> = {
  ligne: [['panneau 0', 'aile 0', 'aile 0', 'derive 0', 'ph 0'], ['vitre 0', 'hublot 1', 'moteur 0', 'porte 0']],
  lear: [['panneau 0', 'aile 0', 'aile 0', 'derive 0', 'ph 0', 'moteur 0'], ['vitre 0', 'hublot 1', 'porte 0']],
  cessna: [['panneau 0', 'aile 0', 'aile 0', 'derive 0', 'ph 0'], ['verriere 0', 'helice 0', 'hauban 0', 'roue 0']],
  helico: [['poutre 0', 'pale 0', 'moyeu 0'], ['verriere 0', 'portep 1', 'patins 0', 'rac 0']],
  chasse: [['panneau 0', 'aile 0', 'aile 0', 'derive 0', 'canard 0'], ['verriere 0', 'tuyere 0', 'canard 0']] };
/** Partie de l'appareil où se trouve chaque structure, pour la liste des matériaux partie par partie. Une structure présente partout figure dans plusieurs parties. */
const OU: Record<string, string> = { radome: 'avant', montant: 'avant', vitre: 'avant', verriere: 'avant', essuie: 'avant', pitot: 'avant', statique: 'avant', perche: 'avant', siegeej: 'avant', poste: 'avant', avion: 'avant', elec: 'avant', capotm: 'moteur', mpiston: 'moteur', helice: 'moteur', turb: 'moteur', moteur: 'moteur', mat: 'moteur', tuyere: 'moteur', btp: 'moteur', panneau: 'avant milieu arriere', troncon: 'milieu arriere', visserie: 'milieu', isolant: 'milieu', faisceau: 'avant milieu', hublot: 'milieu', porte: 'milieu', portep: 'milieu', siege: 'milieu', galley: 'milieu', wc: 'milieu', repos: 'milieu', air: 'milieu', hydr: 'milieu', antenne: 'milieu', aile: 'ailes', bec: 'ailes', aileron: 'ailes', volet: 'ailes', spoiler: 'ailes', boutaile: 'ailes', elevon: 'ailes', canard: 'ailes', hauban: 'ailes', verin: 'ailes', engre: 'ailes', pale: 'rotor', moyeu: 'rotor', train: 'train', roue: 'train', lame: 'train', patins: 'train', crosse: 'arriere', derive: 'arriere', gdir: 'arriere', ph: 'arriere', gprof: 'arriere', apu: 'arriere', feuq: 'arriere', cables: 'arriere', poutre: 'arriere', rac: 'arriere', stab: 'arriere' };
export const PARTIES: [string, string][] = [['avant', 'Avant et poste de pilotage'], ['milieu', 'Milieu : cabine, soutes, plancher'], ['ailes', 'Ailes et commandes'], ['rotor', 'Rotor principal'], ['moteur', 'Moteur et transmission'], ['train', 'Train ou patins'], ['arriere', 'Arrière et queue']];
export const partiesDe = (id: string, sil: string): string[] => (sil === 'helico' && (id === 'verin' || id === 'hydr' || id === 'engre') ? 'moteur' : sil === 'lear' && (id === 'elec' || id === 'hydr' || id === 'air') ? 'arriere' : OU[id] || 'milieu').split(' ');
const DEDANS = new Set('visserie isolant faisceau elec avion siege galley wc repos engre hydr verin air cables btp turb mpiston poste siegeej troncon'.split(' '));
/** 'elec' : électrique et avionique · 'dehors' : vu de l'extérieur · 'dedans' : intérieur ou caché */
export const cote = (id: string, p: Piece): 'dehors' | 'dedans' | 'elec' => (p.k === 'e' || p.k === 'a' ? 'elec' : p.vu && !DEDANS.has(id) ? 'dehors' : 'dedans');
