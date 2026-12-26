// COUPES, OIGNON et SCANNER (auteur, 26/12/2026 14:07 et 14:08). Même méthode que le poste : toucher une zone → fiche.
// Une seule table par silhouette : les coupes en longueur, la fiche et les tranches du scanner en sont tirées. Schémas pédagogiques, pas à l'échelle ;
// un aménagement qui dépend de la compagnie est écrit « selon la compagnie ». Rafale : uniquement ce qui est public.
export type Z = { id: string; n: string; x: number; y: number; w: number; h: number; d: string };
/** v = lu dans une source officielle citée ; sinon la fiche affiche « à confirmer ». */
export type Couche = { n: string; d: string; v: boolean };
export type Objet = { id: string; n: string; f: 'rond' | 'profil' | 'plat'; c: Couche[]; src: [string, string][] };
type Sil = 'ligne' | 'lear' | 'cessna' | 'helico' | 'chasse';
export const VUES: [string, string][] = [['milieu', 'Longueur, au milieu'], ['roues', 'Longueur, au niveau des roues'], ['largeur', 'Largeur, d\'une aile à l\'autre'], ['queue', 'Arrière et empennage']];

/* contours : longueur (1000 × 300), largeur (1000 × 300), arrière (1000 × 300) */
const CORPS: Record<Sil, string> = {
  ligne: 'M20 165 Q45 95 140 75 L770 75 Q890 78 980 98 L980 112 Q870 200 770 222 L140 222 Q45 210 20 165Z',
  lear: 'M20 170 Q90 130 190 115 Q230 85 300 85 L700 85 Q860 95 980 125 L980 145 Q850 200 700 205 L220 205 Q70 200 20 170Z',
  cessna: 'M70 150 Q90 125 200 122 L300 118 L360 72 L560 72 L640 112 L970 135 L970 158 L620 205 L200 208 Q90 195 70 150Z',
  helico: 'M40 175 Q70 105 180 90 L250 62 L520 62 L580 100 L960 105 L960 128 L590 150 Q540 212 440 215 L150 215 Q50 210 40 175Z',
  chasse: 'M10 158 Q120 120 230 112 Q270 72 340 78 L440 105 L960 108 L960 188 L330 200 Q120 190 10 158Z',
};
export const contour = (s: Sil, v: string) => v === 'milieu' || v === 'roues' ? CORPS[s] : v === 'queue' ? '' : '';
const lire = (t: string): Z[] => t.trim().split('\n').map((l) => { const c = l.split('|').map((x) => x.trim()), g = c[2].split(' ').map(Number); return { id: c[0], n: c[1], x: g[0], y: g[1], w: g[2], h: g[3], d: c[3] }; });

/* ---------- avions de ligne ---------- */
const COULOIR = `
poste | Poste de pilotage | 45 85 75 85 | Deux pilotes. La porte est renforcée et verrouillée depuis l'intérieur du poste.
porteck | Porte du cockpit | 120 92 14 78 | Porte blindée depuis les règles de sûreté prises après le 11 septembre 2001. Judas ou caméra, code d'accès, commande de verrouillage au poste.
av | Espace avant et porte 1 | 134 92 46 78 | Accueil des passagers. Siège d'équipage rabattable face à la porte, toboggan rangé dans la porte.
gal1 | Cuisine avant (galley) | 180 92 36 78 | Fours, cafetière, chariots verrouillés dans leurs logements, évier, disjoncteurs du galley.
wc1 | WC avant | 216 92 26 78 | Toilettes à dépression, détecteur de fumée, extincteur automatique dans la poubelle.`;
const FIN = `
wcar | WC arrière | 745 92 26 78 | Mêmes équipements qu'à l'avant. Emplacement et nombre selon la compagnie.
galar | Cuisine arrière | 771 92 40 78 | Le plus grand galley : la majorité des repas en sort. Sièges d'équipage et portes arrière à côté.
cloison | Cloison étanche arrière | 811 85 12 110 | Limite de la partie pressurisée. Elle retient toute la pression de la cabine : sa rupture peut arracher l'arrière.
cone | Arrière non pressurisé | 823 95 90 80 | Commandes et vérins de l'empennage, tuyaux hydrauliques, structure de la dérive.
apu | APU (groupe auxiliaire) | 913 96 60 40 | Petite turbine : électricité et air comprimé au sol, et en secours en vol.`;
const HAUT_LIGNE = `
plafond | Plafond et coffres à bagages | 140 77 640 15 | Coffres, éclairage, masques à oxygène, gaines d'air et câbles au-dessus des panneaux.`;
const M_LIGNE: Record<string, string> = {
  a320: COULOIR + `
c1 | Cabine avant | 242 92 108 78 | Rangées avant. Selon la compagnie : classe affaires ou sièges identiques au reste. Pas de 1re classe sur ce type de vol dans le projet.
aile | Cabine au niveau de l'aile, issues de secours | 350 92 190 78 | Deux issues au-dessus de chaque aile sur l'A320. Rangées à espace plus grand, passagers aptes à ouvrir l'issue.
c2 | Cabine arrière | 540 92 205 78 | Un seul couloir, trois sièges de chaque côté. Pas de repos équipage : le vol est trop court.` + FIN + HAUT_LIGNE,
  a330: COULOIR + `
rpil | Repos des pilotes | 134 77 46 15 | Couchette ou siège isolé près du poste, selon la compagnie. Obligatoire quand la durée du vol impose un équipage renforcé.
c1 | Cabine avant | 242 92 108 78 | 1re classe ou classe affaires selon la compagnie. Fauteuils-lits, service à la place.
gal2 | Service central et WC | 350 92 60 78 | Deuxième zone de service entre les classes : chariots, WC, portes 2.
c2 | Cabine centrale | 410 92 170 78 | Deux couloirs. Classe économique supérieure puis économique, selon la compagnie.
wc3 | WC centraux | 580 92 30 78 | WC au milieu de la cabine, dont un accessible aux personnes à mobilité réduite.
c3 | Cabine économique arrière | 610 92 135 78 | Deux couloirs, le plus souvent 2-4-2 sièges de front.` + FIN + HAUT_LIGNE,
};
M_LIGNE.a350 = M_LIGNE.a330.replace(/rpil.*/, 'rpil | Repos des pilotes | 134 77 60 15 | Compartiment au-dessus de l\'espace avant, avec couchettes et siège. On y monte par un petit escalier.').replace('le plus souvent 2-4-2', 'le plus souvent 3-3-3, ou 3-4-3 selon la compagnie') + `
rpnc | Repos de l'équipage de cabine | 700 77 80 15 | Couchettes au-dessus de la cabine arrière, accessibles par un escalier près du galley.`;
M_LIGNE.b777 = M_LIGNE.a350.replace('le plus souvent 3-3-3, ou 3-4-3 selon la compagnie', '3-3-3 ou 3-4-3 selon la compagnie');
const R_LIGNE = `
radome | Radôme et radar météo | 20 135 40 55 | Pointe du nez transparente aux ondes. L'antenne du radar est derrière.
avio | Baie avionique | 62 172 60 40 | Calculateurs, batteries, distribution électrique. Refroidie en permanence.
tav | Train avant et son puits | 122 172 48 48 | Deux roues, orientables. Le puits n'est pas pressurisé.
sav | Soute avant | 170 172 190 44 | Bagages et fret : conteneurs, palettes, ou vrac selon l'appareil. Porte à droite, détection de fumée et extinction.
packs | Conditionnement d'air | 360 198 60 20 | Les « packs » sous le caisson central : ils refroidissent l'air prélevé aux moteurs.
caisson | Caisson central | 360 172 100 26 | Il relie les deux ailes et porte tout l'avion. Il contient souvent un réservoir.
puits | Puits du train principal | 460 172 90 48 | Les jambes et les roues se rangent ici, au milieu, juste derrière le caisson.
sar | Soute arrière | 550 172 150 44 | Bagages et fret. Les animaux voyagent dans une soute chauffée et ventilée, selon l'appareil.
vrac | Soute vrac | 700 172 70 36 | Petits bagages, poussettes, colis attachés par des filets. Porte séparée.
eau | Eau et eaux usées | 770 172 42 26 | Réservoir d'eau potable et réservoir des toilettes. Emplacement selon l'appareil.
cone | Arrière non pressurisé | 823 95 90 80 | Vérins de l'empennage et tuyaux.
apu | APU (groupe auxiliaire) | 913 96 60 40 | Petite turbine dans le cône de queue, avec son extincteur.`;
const LARG_JET = `
fus | Fuselage : cabine | 440 85 120 62 | Espace de vie pressurisé, au-dessus du plancher.
plan | Plancher | 440 147 120 8 | Poutres qui portent les sièges. Câbles et tuyaux passent dessous.
soute | Dessous de cabine | 446 155 108 48 | Ici, caisson central et puits du train. Devant et derrière : les soutes.
resg | Réservoirs de l'aile gauche | 190 150 230 24 | Le carburant est dans l'aile, entre les longerons. Son poids réduit la flexion en vol.
resd | Réservoirs de l'aile droite | 580 150 230 24 | Symétrique. Un robinet d'intercommunication relie les deux côtés.
motg | Moteur gauche | 290 178 72 62 | Fixé sous l'aile par un mât. Fusibles mécaniques prévus en cas de choc.
motd | Moteur droit | 638 178 72 62 | Même moteur, même mât.
longeron | Longerons et nervures | 160 142 260 8 | L'ossature de l'aile. Les longerons vont de l'emplanture au bout, les nervures donnent la forme.
bec | Becs de bord d'attaque | 580 142 230 8 | Ils sortent à basse vitesse et retardent le décrochage.
volet | Volets | 400 174 40 26 | Au bord de fuite, près du fuselage : plus de portance et de traînée pour décoller et atterrir.
ail1 | Aileron gauche | 60 128 90 22 | Près du bout d'aile. Il monte quand celui de droite descend : l'avion s'incline.
ail2 | Aileron droit | 850 128 90 22 | Il bouge en sens inverse du gauche.
spoil | Spoilers (déporteurs) | 560 174 40 26 | Panneaux sur l'extrados : aide au roulis, aérofreins, et portance cassée au sol.
bout | Bout d'aile | 25 85 34 44 | Ailette ou extrémité relevée : elle réduit le tourbillon marginal.
train | Train principal | 455 205 90 50 | Sorti sous l'aile et le fuselage, freins au carbone dans les roues.`;
const Q_JET = `
derive | Dérive | 455 30 60 130 | Partie fixe verticale : stabilité en lacet.
gdir | Gouverne de direction | 515 40 34 120 | Partie mobile de la dérive : lacet, vent de travers, panne d'un moteur.
phg | Plan horizontal gauche | 170 172 250 22 | Partie avant. Tout le plan pivote pour compenser l'avion (trim).
phd | Plan horizontal droit | 580 172 250 22 | Même pièce, mêmes vérins : les deux côtés bougent ensemble.
gpg | Gouverne de profondeur gauche | 170 194 250 16 | Partie mobile arrière : l'avion cabre ou pique.
gpd | Gouverne de profondeur droite | 580 194 250 16 | Elle travaille avec la gauche.
vis | Vérin du plan horizontal | 420 172 60 40 | Vis et écrou qui règlent l'angle du plan. Pièce inspectée régulièrement.
apuq | APU et échappement | 470 215 70 45 | Turbine auxiliaire dans le cône de queue.
cvr | Enregistreurs de vol | 545 172 34 40 | Paramètres et voix, placés à l'arrière car cette partie résiste mieux à un choc. Orange, pas noirs.`;

const T: Record<string, Record<string, string>> = {
  lj60: { milieu: `
radome | Radôme | 20 145 70 48 | Radar météo derrière une coque transparente aux ondes.
poste | Poste de pilotage | 150 98 120 98 | Deux pilotes, séparés de la cabine par une cloison basse ou un rideau.
porte | Porte d'entrée en deux parties | 270 92 50 108 | La moitié basse sert d'escalier. Pas de passerelle.
office | Petit office | 320 92 40 108 | Boissons, glace, repas froids. Pas de cuisine complète.
salon | Cabine, fauteuils face à face | 360 92 250 108 | Six à huit passagers. Tables pliantes entre les fauteuils.
wc | Toilettes et bagages accessibles | 610 92 60 108 | Au fond de la cabine.
cloison | Cloison étanche arrière | 670 92 10 108 | Fin de la partie pressurisée.
mot | Moteurs de chaque côté | 700 88 130 50 | Deux réacteurs fixés à l'arrière du fuselage, pas sous l'aile.
arr | Baie arrière | 830 105 130 70 | Hydraulique, batteries, commandes de l'empennage en T.`, roues: `
tav | Train avant | 185 185 50 55 | Il se range dans le nez.
avio | Baies électroniques | 90 165 95 35 | Calculateurs et batteries.
plan | Sous le plancher | 270 188 200 16 | Câbles, tuyaux, commandes par câbles.
caisson | Aile sous la cabine | 470 188 130 20 | L'aile passe sous le plancher. Le carburant est dans l'aile.
tpr | Train principal | 540 200 60 45 | Il se replie vers le fuselage.
resf | Réservoir de fuselage | 680 140 90 60 | Derrière la cabine : une bonne part du carburant.
soute | Coffre à bagages arrière | 770 150 70 45 | Accès par l'extérieur, non pressurisé.`, largeur: LARG_JET.replace(/motg[\s\S]*?motd.*\n/, '').replace('Ici, caisson central et puits du train. Devant et derrière : les soutes.', 'Plancher bas et aile dessous. Il n\'y a pas de soute sous la cabine.').replace(/freins au carbone dans les roues/, 'freins dans les roues'), queue: Q_JET.replace(/phg \|.*\| 170 172/, 'phg | Plan horizontal gauche | 170 18').replace(/phd \|.*\| 580 172/, 'phd | Plan horizontal droit | 580 18').replace('| 170 194 250 16', '| 170 40 250 16').replace('| 580 194 250 16', '| 580 40 250 16').replace(/vis \|.*\| 420 172 60 40/, 'vis | Vérin du plan horizontal | 420 18 35 40').replace(/apuq.*/, 'moteurs | Moteurs arrière | 330 185 110 70 | De chaque côté du fuselage, sous l\'empennage en T.') },
  c172: { milieu: `
helice | Hélice et cône | 50 60 22 180 | Deux pales à pas fixe, entraînées directement par le moteur.
moteur | Moteur à pistons | 78 125 120 80 | Quatre cylindres refroidis par l'air. Huile, magnétos, carburateur sur le 172P.
pf | Cloison pare-feu | 198 118 12 90 | Tôle entre le moteur et la cabine : elle retarde un incendie.
planche | Planche de bord | 285 112 25 60 | Instruments et radios, à portée de main.
av | Places avant | 310 80 110 122 | Pilote à gauche, instructeur ou passager à droite. Doubles commandes.
ar | Banquette arrière | 420 80 100 122 | Deux passagers.
bag | Coffre à bagages | 520 80 90 115 | Masse limitée : trop chargé, le centrage passe trop en arrière.
cone | Cône de queue | 610 112 270 80 | Vide, avec les câbles de direction et de profondeur.
res | Réservoirs dans les ailes hautes | 380 60 120 14 | Le carburant descend par gravité jusqu'au sélecteur.`, roues: `
rav | Roue avant | 150 205 45 55 | Amortisseur, orientée par les palonniers.
sel | Sélecteur de carburant | 330 190 40 16 | Au plancher : gauche, droite, les deux ou fermé.
tpr | Train principal fixe | 400 200 60 55 | Lame souple. Il ne rentre pas.
frein | Freins | 460 225 30 30 | Un disque par roue, commandé par le haut des pédales.
bas | Dessous du coffre | 520 190 90 14 | Plancher et tôles, pas de soute séparée.`, largeur: `
fus | Cabine | 430 95 140 100 | Quatre places, non pressurisée, portes de chaque côté.
resg | Réservoir gauche | 270 72 150 20 | Dans l'aile haute, près de la cabine.
resd | Réservoir droit | 580 72 150 20 | Jauge et purge séparées.
ailg | Aileron gauche | 40 76 150 16 | Câbles et poulies depuis le volant.
aild | Aileron droit | 810 76 150 16 | Sens inverse du gauche.
hbg | Hauban gauche | 300 95 130 80 | Barre inclinée qui porte l'aile haute.
hbd | Hauban droit | 570 95 130 80 | Même rôle à droite.
volet | Volets électriques | 190 76 80 16 | De 0 à 30 degrés.
train | Train principal | 400 200 200 60 | Deux lames souples, une roue de chaque côté.`, queue: `
derive | Dérive | 455 30 55 140 | Stabilité en lacet.
gdir | Gouverne de direction | 510 40 34 135 | Reliée aux palonniers par câbles.
phg | Stabilisateur gauche | 170 178 250 20 | Partie fixe.
phd | Stabilisateur droit | 580 178 250 20 | Partie fixe.
gpg | Gouverne de profondeur gauche | 170 198 250 16 | Tirer sur le volant la lève : l'avion cabre.
gpd | Gouverne de profondeur droite et compensateur | 580 198 250 16 | Petit volet réglé par la molette : il soulage l'effort.`, },
  rafale: { milieu: `
radome | Radôme | 10 135 110 45 | Pointe avant transparente aux ondes. Contenu militaire non décrit ici.
perche | Perche de ravitaillement | 175 98 60 14 | Fixe, à droite du nez : l'avion se ravitaille en vol.
poste | Poste de pilotage | 235 82 125 90 | Siège éjectable incliné de 29 degrés, viseur tête haute, écran central, deux écrans latéraux tactiles, manche à droite et manette à gauche.
canard | Plans canard | 370 100 70 14 | Petits plans mobiles devant l'aile delta : manœuvre et stabilité.
ea | Entrées d'air | 340 170 120 30 | Sous le fuselage, de chaque côté : elles alimentent les moteurs.
res | Réservoirs internes | 440 112 220 74 | Environ 4,7 tonnes de carburant interne, chiffre du constructeur.
mot | Deux moteurs M88 | 660 118 210 66 | Réacteurs avec postcombustion, montés côte à côte.
tuy | Tuyères | 870 118 90 66 | Ouverture variable selon la poussée.`, roues: `
tav | Train avant renforcé | 235 190 50 60 | Sur la version marine, il encaisse la catapulte.
ob | Oxygène fabriqué à bord | 300 172 60 24 | Un générateur remplace les bouteilles d'oxygène liquide.
tpr | Train principal | 520 190 70 55 | Prévu pour des atterrissages durs sur porte-avions.
crosse | Crosse d'appontage | 780 184 150 14 | Version marine : elle accroche un brin sur le pont.`, largeur: `
fus | Fuselage | 430 95 140 95 | Réservoirs et moteurs. Pas de cabine : seulement le poste.
ailg | Aile delta gauche | 150 140 280 18 | Aile et carburant ensemble, structure surtout composite.
aild | Aile delta droite | 570 140 280 18 | Symétrique.
elg | Élevons gauches | 170 158 240 14 | Au bord de fuite : roulis et tangage à la fois.
eld | Élevons droits | 590 158 240 14 | Même rôle. Il n'y a pas de volets séparés.
points | Points d'emport | 300 172 400 16 | Réservoirs externes et charges. Contenu militaire non décrit ici.
train | Train principal | 410 195 180 55 | Une roue de chaque côté.`, queue: `
derive | Dérive unique | 465 25 60 130 | Pas de plan horizontal à l'arrière : le canard est devant.
gdir | Gouverne de direction | 525 35 32 118 | Lacet.
tuyg | Tuyère gauche | 390 170 100 80 | Volets mobiles, très chauds.
tuyd | Tuyère droite | 510 170 100 80 | Même pièce.`, },
};
const HELI = (o: { mot: string; res: string; cab: string; bag: string; bas: string; av: string; larg: string }) => ({ milieu: `
nez | Nez | 40 135 55 70 | Batterie et équipements selon l'appareil.
poste | Poste de pilotage | 95 100 130 112 | ${o.av}
cab | Cabine passagers | 225 80 165 132 | ${o.cab}
bag | Bagages | 390 130 90 80 | ${o.bag}
mat | Mât et moyeu du rotor | 300 8 36 54 | Il transmet la rotation et porte tout l'appareil.
btp | Boîte de transmission principale | 270 62 95 30 | Elle réduit la vitesse du moteur pour entraîner le rotor.
${o.mot}
${o.res}
poutre | Poutre de queue | 580 100 340 48 | Elle éloigne le rotor anticouple. L'arbre de transmission court dessus.
rac | Rotor anticouple | 920 60 60 120 | Il empêche le fuselage de tourner sur lui-même.`, roues: o.bas, largeur: o.larg, queue: `
stab | Stabilisateur horizontal | 250 150 500 20 | Il garde le nez à la bonne assiette en croisière.
deriveh | Dérive | 470 40 50 100 | Elle soulage le rotor anticouple en croisière.
btar | Boîte de transmission arrière | 520 95 55 45 | Elle renvoie la rotation à angle droit vers le rotor anticouple.
racq | Rotor anticouple | 580 40 34 160 | Pas variable, commandé par les palonniers. Danger mortel au sol : ne jamais passer derrière.
bequille | Protection arrière | 460 215 90 35 | Elle évite que le rotor touche le sol.` });
const LH = (t: string, a: string) => `
rotg | Pale gauche | 30 22 440 16 | Elle fournit la portance et la poussée.
rotd | Pale droite | 530 22 440 16 | En avançant ou en reculant, une pale ne voit pas la même vitesse d'air.
moy | Moyeu et plateau cyclique | 470 15 60 50 | Le cyclique et le collectif changent l'angle des pales ici.
btp | Transmission et moteur | 420 65 160 32 | Au-dessus de la cabine.
cab | Cabine | 390 97 220 100 | ${a}
train | ${t}`;
T.h125 = HELI({ mot: 'mot | Turbine | 365 62 145 36 | Une seule turbine, derrière la boîte de transmission, sur le toit.', res: 'res | Réservoir | 390 98 100 32 | Un seul réservoir de 540 litres, résistant au choc.', cab: 'Deux banquettes arrière de deux places, qui se replient séparément.', av: 'Pilote à droite sur la version de base, un ou deux passagers à gauche.', bag: 'Trois coffres à bagages avec filets d\'arrimage, chiffre du constructeur.', bas: `
patin | Patins | 130 235 350 14 | Pas de roues : l'appareil se pose sur deux patins.
trav | Traverses | 180 212 40 24 | Elles absorbent le choc du posé.
cof | Coffres latéraux | 300 180 160 32 | Bagages, extincteur, matériel.
croc | Crochet de charge (option) | 270 214 40 16 | Pour le travail aérien, avec largage depuis le poste.`, larg: LH('Patins | 370 215 260 35 | Deux patins reliés par des traverses souples.', 'Toute la largeur sert aux places, avec un grand vitrage.') });
T.r44 = HELI({ mot: 'mot | Moteur à pistons | 395 150 120 60 | Six cylindres à plat, refroidis par air. Quatre courroies doubles entraînent la transmission.', res: 'res | Réservoirs | 385 62 110 38 | Un principal et un auxiliaire plus haut, à vessie souple. Le carburant descend par gravité.', cab: 'Deux places arrière.', av: 'Pilote à droite, passager à gauche. Cyclique en T au centre.', bag: 'Rangements sous les sièges, 50 livres (23 kg) au plus chacun.', bas: `
patin | Patins | 130 235 350 14 | Pas de roues.
trav | Traverses | 180 212 40 24 | Elles absorbent le choc du posé.
sous | Coffres sous les sièges | 120 190 230 24 | Ne rien y mettre de dur : le siège s'écrase dessus en cas de choc.
cour | Courroies et embrayage | 370 130 25 70 | Elles relient le moteur à la transmission.`, larg: LH('Patins | 370 215 260 35 | Deux patins fixes.', 'Quatre places, deux devant, deux derrière.').replace('Transmission et moteur', 'Transmission et réservoirs') }); T.r44.milieu = T.r44.milieu.replace(/\nbag \|.*/, '\nbag | Bagages sous les sièges | 230 190 150 22 | Rangements sous les sièges, 50 livres (23 kg) au plus chacun.');
T.s76 = HELI({ mot: 'mot | Deux turbines | 365 62 150 38 | Sur le toit. Si l\'une s\'arrête, l\'autre permet de continuer, selon la masse et la température.', res: 'res | Réservoirs | 390 100 95 30 | Derrière la cabine.', cab: 'Jusqu\'à douze passagers, ou salon d\'affaires selon l\'aménagement.', av: 'Deux pilotes en vol aux instruments.', bag: 'Soute à bagages à l\'arrière, porte de chaque côté.', bas: `
tav | Train avant rentrant | 120 205 45 50 | Des roues, pas des patins.
tpr | Train principal rentrant | 390 205 55 50 | Il se replie dans le fuselage.
flot | Flotteurs de secours | 165 200 60 20 | Gonflés avant un amerrissage forcé, selon l'équipement.
soute | Soute à bagages | 445 150 90 55 | Derrière la cabine.`, larg: LH('Train principal | 370 212 260 45 | Roues rentrantes de chaque côté.', 'Trois rangées de sièges ou salon.') });
for (const k of ['a320', 'a330', 'a350', 'b777']) T[k] = { milieu: M_LIGNE[k], roues: R_LIGNE.replace(k === 'a330' ? /$^/ : /$^/, ''), largeur: LARG_JET, queue: Q_JET };
T.a330.roues += `
rpnc | Repos de l'équipage de cabine (option) | 600 176 70 36 | Module à couchettes posé dans la soute, accessible par un escalier. Selon la compagnie.`;
T.a320.largeur = T.a320.largeur.replace('Sorti sous l\'aile et le fuselage', 'Deux roues par jambe');
T.b777.largeur = T.b777.largeur.replace('Sorti sous l\'aile et le fuselage', 'Six roues par jambe');
for (const k of ['a330', 'a350']) T[k].largeur = T[k].largeur.replace('Sorti sous l\'aile et le fuselage', 'Quatre roues par jambe');
export const coupe = (ac: string, vue: string): Z[] => lire(T[ac][vue]);

/* ---------- scanner : tout ce qui se trouve à l'abscisse x, du haut vers le bas ---------- */
export const tranche = (ac: string, x: number): Z[] => { const vus = new Set<string>(); return [...coupe(ac, 'milieu'), ...coupe(ac, 'roues')].filter((z) => x >= z.x && x <= z.x + z.w && !vus.has(z.id) && !!vus.add(z.id)).sort((a, b) => a.y - b.y); };

/* ---------- oignon : couches de l'extérieur vers l'intérieur ---------- */
const H = 'https://www.faa.gov/sites/faa.gov/files/', S: Record<string, [string, string]> = {
  cel: ['FAA, manuel du technicien, cellule (FAA-H-8083-31B)', 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation'], phak7: ['FAA, Pilot\'s Handbook, chapitre 7', H + '09_phak_ch7.pdf'],
  heli: ['FAA, Helicopter Flying Handbook, chapitre 4', H + 'regulations_policies/handbooks_manuals/aviation/helicopter_flying_handbook/hfh_ch04.pdf'], vitre: ['FAA, AC 25.775-1, vitres et pare-brise', 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_25_775-1.pdf'],
  a350: ['Airbus, A350 Family', 'https://www.airbus.com/en/products-services/commercial-aircraft/passenger-aircraft/a350-family'], r44: ['Robinson, manuel de vol R44', 'https://robinsonheli.com/wp-content/uploads/2024/04/r44_poh_full_book.pdf'],
  h125: ['Airbus Helicopters, description technique H125', 'https://mediaassets.airbus.com/pm_38_379_379561-fmldw2vvut.pdf'], raf: ['Dassault Aviation, dossier de presse Rafale 2023', 'https://www.dassault-aviation.com/wp-content/blogs.dir/2/files/2023/06/RAFALE-Press-Release-Paris-Air-Show-2023.pdf'] };
/* « ~ » devant un nom de couche : pas encore confirmée par une source lue */
const O = (id: string, n: string, f: Objet['f'], t: string, ...src: string[]): Objet => ({ id, n, f, src: src.map((k) => S[k]), c: t.trim().split('\n').map((l) => { const c = l.split('|').map((x) => x.trim()), v = c[0][0] !== '~'; return { n: c[0].replace(/^~ */, ''), d: c[1], v }; }) });
const PEAU: Record<string, string> = { a350: 'Peau en composite | Fibre de carbone et résine, posée en quatre grands panneaux. Airbus annonce 53 % de composite pour la structure.', rafale: '~Peau | Composite sur une grande partie, métal ailleurs.', r44: 'Peau et vitrages | Tôle d\'aluminium et composite. La structure de la cabine est en tubes d\'acier soudés et tôle d\'aluminium.' };
const FUS = (ac: string, press: boolean) => `
~Au-dessus du fuselage | L'air, les antennes, les feux, les sondes. Rien ne doit gêner les sondes et les prises de pression statique.
~Peinture | Elle protège de la corrosion et de l'ultraviolet. Trop de couches alourdissent l'avion.
${PEAU[ac] || 'Peau en métal | Tôles d\'alliage d\'aluminium, rivetées.' + (press ? ' Elle porte la pression de la cabine : on y cherche les fissures.' : '')}
Structure | Cadres en travers, lisses en long${press ? ', joints étanches' : ''}. Elle donne la forme et porte les efforts.
${press ? '~Isolation | Matelas contre le froid et le bruit. Il fait très froid dehors en croisière.' : '~Isolation légère | Peu ou pas de matelas : l\'appareil n\'est pas pressurisé.'}
~Câbles, tuyaux, gaines d'air | Fils électriques attachés en faisceaux, hydraulique, oxygène, air de cabine. Chaque circuit doublé passe par un autre chemin.
${ac === 'rafale' ? 'Espace du pilote | Siège éjectable, commandes, écrans.' : '~Panneaux intérieurs | Habillage, coffres, éclairage, masques sur les avions pressurisés.\nEspace de vie | Sièges, allée, passagers et équipage.'}`;
const AILE = `
~Air | Il accélère sur le dessus : une partie de la portance vient de là.
~Peinture et protection | Bord d'attaque dégivré ou antigivré sur les avions équipés.
Peau | Panneaux du dessus comprimés en vol, ceux du dessous tendus.
Lisses et nervures | Elles empêchent la peau de plier et donnent le profil.
Longerons | Les poutres principales, de l'emplanture au bout d'aile.
~Étanchéité | Mastic ou réservoir souple selon l'appareil.
~Carburant | Jauges, pompes, mise à l'air libre.`;
const REACTEUR = `
~Capot (nacelle) | Il guide l'air et réduit le bruit. Il s'ouvre pour la maintenance.
~Inverseur de poussée | Il renvoie l'air vers l'avant après l'atterrissage.
~Flux secondaire | L'air froid qui contourne le cœur : la plus grande part de la poussée sur un avion de ligne.
~Carter | Anneau renforcé : il doit retenir une aube cassée.
Compresseur | Des étages d'aubes serrent l'air de plus en plus.
Chambre de combustion | Le carburant brûle en continu.
Turbine | Elle récupère l'énergie pour faire tourner la soufflante et le compresseur.
~Arbres | Au centre, l'un dans l'autre, sur des roulements lubrifiés.`;
const ROUE = `
~Bande de roulement | Rainures droites qui chassent l'eau.
~Nappes du pneu | Couches de tissu solide. Gonflé à l'azote, qui n'entretient pas le feu.
Jante | Deux moitiés boulonnées. Des bouchons fusibles la dégonflent si elle surchauffe.
~Écran thermique | Il protège le pneu de la chaleur des freins.
~Disques de frein | Tournants et fixes, serrés les uns contre les autres.
~Pistons | Poussés par l'hydraulique ou par des moteurs électriques selon l'appareil.
~Axe et capteur | Il porte la roue. Le capteur sert à l'antiblocage.`;
const HUBLOT = `
Vitre extérieure | Acrylique étiré. Elle porte normalement la pression.
Vitre du milieu | Secours si la première casse, avec une lame d'air entre les deux.
~Joint et cadre | Le trou dans la peau est renforcé, aux coins arrondis : moins de fissures.
~Vitre intérieure | Simple protection contre les mains et les rayures.
~Store | Cache ou vitre à teinte variable selon l'appareil.`;
const PB = `
~Couche extérieure | Verre dur, contre la pluie et les graviers.
~Film chauffant | Fin et transparent : film ou fils conducteurs noyés dans le feuilletage.
Couche porteuse 1 | Verre ou acrylique épais.
~Film souple | Il tient les morceaux si une couche casse.
Couche porteuse 2 | Deuxième couche porteuse, en secours.`;
const SIEGE = `
~Housse | Tissu ou cuir résistant au feu.
~Barrière anti-feu | Elle enveloppe la mousse et ralentit l'incendie.
~Mousse | Confort, et flottaison sur certains modèles.
~Armature | Métal ou composite, essayée pour de fortes décélérations.
~Gilet de sauvetage | Sous le siège, sur les vols qui l'exigent.
~Rails | Ils fixent le siège au plancher.`;
const PALE = `
~Bord d'attaque | Bande de métal contre le sable et la pluie.
~Peau | Composite ou métal selon l'appareil.
~Remplissage | Mousse ou nid d'abeilles : forme et légèreté.
~Longeron | La pièce qui tient la force centrifuge.
~Pied de pale | Fixation au moyeu. Contrôlé avant chaque vol.`;
const BTP = `
~Capot | Il s'ouvre pour l'inspection.
~Carter | Il porte les engrenages et contient l'huile.
Huile | Elle graisse et refroidit. Des bouchons aimantés révèlent les copeaux de métal.
Engrenages | Ils réduisent la vitesse du moteur.
Roue libre | Elle laisse tourner le rotor si le moteur s'arrête : c'est l'autorotation.
Mât | Il sort par le haut et porte le rotor.`;
const PISTON = `
~Capot | Il canalise l'air de refroidissement.
Ailettes | Elles évacuent la chaleur des cylindres.
Cylindre | Mélange, compression, explosion, échappement.
Bougies | Deux par cylindre, sur deux magnétos séparées.
Piston et bielle | Ils changent la poussée en rotation.
Vilebrequin | Il entraîne l'hélice ou la transmission.
Huile | Elle graisse et refroidit.`;
const DERIVE = `
~Peau | Métal ou composite.
Nervures et longerons | Fixés au fuselage par de grosses attaches.
~Charnières | Elles portent la gouverne.
~Commande | Vérins ou câbles selon l'appareil.
~Gouverne | Légère, équilibrée pour ne pas vibrer.`;
const PORTE = `
~Habillage extérieur | Au ras du fuselage.
~Structure | Elle transmet la pression au cadre par des butées.
~Joint | Gonflé ou écrasé par la pression.
~Mécanisme | Poignée, verrous, indicateurs. Sur la plupart des avions de ligne, la pression empêche d'ouvrir en vol.
~Toboggan | Plié dans le bas de la porte. Armé avant le départ.`;
export const objets = (ac: string, sil: Sil): Objet[] => {
  const press = sil === 'ligne' || sil === 'lear' || sil === 'chasse', L = [O('fus', sil === 'helico' ? 'Cabine' : 'Fuselage', 'rond', FUS(ac, press), ...(ac === 'a350' ? ['a350', 'cel'] : ac === 'r44' ? ['r44'] : ac === 'h125' ? ['h125'] : ac === 'rafale' ? ['raf'] : ['cel']))];
  if (sil === 'helico') L.push(O('pale', 'Pale de rotor', 'profil', ac === 'r44' ? 'Longeron | Barre épaisse en acier inoxydable. Elle forme aussi le bord d\'attaque.\nPeau | Tôles collées au longeron. Le R44 a deux pales entièrement métalliques.\n~Pied de pale | Fixation au moyeu. Contrôlé avant chaque vol.' : ac === 'h125' ? PALE.replace(/~Peau \|.*/, 'Peau | Composite : trois pales sur une tête Starflex.') : PALE, ac === 'r44' ? 'r44' : ac === 'h125' ? 'h125' : 'heli'), O('btp', 'Boîte de transmission', 'rond', BTP, 'heli'), O('mot', ac === 'r44' ? 'Moteur à pistons' : 'Turbine', 'rond', ac === 'r44' ? PISTON : REACTEUR.replace(/~Inverseur.*\n/, '').replace(/~Flux.*\n/, 'Entrée d\'air | Avec filtre ou grille selon l\'équipement.\n').replace('pour faire tourner la soufflante et le compresseur', 'pour le compresseur, et une seconde turbine entraîne le rotor'), 'phak7'));
  else L.push(O('aile', 'Aile', 'profil', sil === 'cessna' ? AILE.replace('Bord d\'attaque dégivré ou antigivré sur les avions équipés.', 'Pas de dégivrage : vol en conditions givrantes interdit.') : AILE, sil === 'chasse' ? 'raf' : 'cel'), O('mot', sil === 'cessna' ? 'Moteur à pistons' : 'Moteur', 'rond', sil === 'cessna' ? PISTON : sil === 'chasse' ? REACTEUR.replace(/~Capot.*\n/, 'Fuselage | Le moteur est dans le fuselage, pas dans une nacelle.\n').replace(/~Inverseur.*\n/, '').replace(': la plus grande part de la poussée sur un avion de ligne', ' : plus faible que sur un avion de ligne') + '\nPostcombustion | Carburant ajouté derrière la turbine : beaucoup de poussée, très forte consommation.' : REACTEUR, sil === 'chasse' ? 'raf' : 'phak7'));
  if (!(ac === 'h125' || ac === 'r44')) L.push(O('roue', 'Roue et frein', 'rond', sil === 'ligne' || sil === 'chasse' ? ROUE : ROUE.replace(/~Écran.*\n/, '').replace('Poussés par l\'hydraulique ou par des moteurs électriques selon l\'appareil.', 'Poussés par l\'hydraulique.').replace(/ Gonflé à l'azote[^\n]*/, ' Pression à contrôler avant le vol.'), 'cel'));
  if (sil === 'ligne' || sil === 'lear') L.push(O('hublot', 'Hublot', 'plat', HUBLOT, 'vitre'), O('porte', 'Porte', 'plat', sil === 'ligne' ? PORTE : PORTE.replace(/~Toboggan.*/, 'Escalier intégré | La moitié basse sert de marches. Pas de toboggan.'), 'cel'));
  if (sil !== 'chasse') L.push(O('siege', 'Siège', 'plat', sil === 'ligne' ? SIEGE : SIEGE.replace(/~Gilet.*\n/, ''), ...(ac === 'h125' ? ['h125'] : ac === 'r44' ? ['r44'] : [])));
  if (press) L.push(O('pb', sil === 'chasse' ? 'Verrière' : 'Pare-brise', 'plat', sil === 'chasse' ? '~Couche extérieure | Transparente et résistante aux chocs.\n~Couche porteuse | Elle tient la pression et le vent.\n~Cordon de découpe | Selon la version, il fragilise ou libère la verrière avant l\'éjection.\n~Joint | Il garde la pression du poste.' : PB, sil === 'chasse' ? 'raf' : 'vitre'));
  L.push(O('derive', sil === 'helico' ? 'Poutre et dérive' : 'Dérive et gouverne', 'profil', sil === 'helico' ? 'Peau | Métal ou composite.\n~Cadres | Ils gardent la forme du tube.\nArbre de transmission | Il court le long de la poutre, ' + (ac === 'r44' ? 'avec des accouplements souples et un palier amortisseur' : 'sur des paliers') + '.\n~Commande de pas | Câbles, tringles ou vérins vers le rotor anticouple.\n~Dérive | Elle soulage le rotor anticouple en croisière.' : DERIVE, sil === 'helico' ? 'heli' : 'cel'));
  return L; };
