// Learjet 60, Cessna 172, hélicoptères H125, R44, S-76 et Rafale : même format. Sources : manuels publics cités dans le simulateur [RÉFÉRENCÉ], positions [ESTIMÉ].
export const LJ60 = `
= 1 | PLAFOND | | Le Learjet n'a pas de grand panneau au plafond : presque tout est sur les panneaux bas et les consoles. Restent l'éclairage et l'air.
dome | i | DOME | Plafonnier | BRT → éclairé | eclairage
gasper | r | BOUCHES D'AIR | Air frais du poste | tourner → débit | packs
compas | e | COMPAS DE SECOURS | Cap sans électricité | se lit en ligne droite | compas
= 2 | AUVENT | | Ce qui est urgent est au plus près du regard.
fire1,fire2 | b | ENG FIRE PULL # | Isoler le réacteur # en feu | tirer → carburant, hydraulique et air coupés | mot# vanne extmot
ag1,ag2 | b | EXTINGUISHER # ARMED | Percuter l'extincteur # | appui → gaz | extmot
glare | v | GLARESHIELD (panneau d'alarmes) | Voyants rouges, ambre et verts | allumé → chercher la cause | alarme
mwarn | b | MASTER WARN / CAUT | Alarme générale | appui → son coupé | alarme
= 2 | FLIGHT CONTROL PANEL | | 
apeng | b | AP ENG | Pilote automatique | ON → il tient l'avion | calc ailerons profondeur
yd | b | YD (amortisseur de lacet) | Empêcher l'avion de serpenter | ON → la dérive corrige seule | derive | rudder
lhdg | r | HDG | Cap choisi | tourner → l'avion vire | ailerons
lnav | b | NAV / APPR | Suivre la route ou l'approche | ON → capture de l'axe | antennes ailerons
lalt | r | ALT SEL / VS / SPD | Altitude, vitesse verticale ou vitesse | tourner → palier à l'altitude choisie | profondeur | altitude
= 3 | ÉCRANS DU PILOTE | * | Quatre écrans, et des cadrans pour les moteurs.
pfd | e | PFD | Attitude, vitesse, altitude | se lit en continu | ecrans irs sondes | horizon
nd | e | MFD | Carte, météo, route | réglé à côté | ecrans fms radar
dcp | r | DCP (baro, échelle, repères) | Réglage des écrans | tourner → QNH, échelle | sondes ecrans
= 3 | PANNEAU CENTRAL | | 
engi | e | CADRANS MOTEUR N1, ITT, N2 | Surveiller les réacteurs | N1 = poussée, ITT = température | mot1 mot2
stbyh | e | INSTRUMENTS DE SECOURS | Attitude, vitesse, altitude | batterie dédiée | sondes bat | horizon
gearL | l | LANDING GEAR | Train | UP → rentre | train hydG
gearlt | v | VOYANTS DE TRAIN | Position du train | 3 verts → verrouillé | train
abl | b | GEAR FREE FALL / BLOW DOWN | Sortie de secours | tirer → le train descend | train
antiskid | i | ANTI-SKID | Antiblocage | OFF → freinage direct | freins
= 3 | COMMANDES DE VOL | * | Des câbles et des tringles relient le volant aux gouvernes.
yoke | c | VOLANT | Tangage et roulis | tirer → le nez monte | ailerons profondeur cables
ytrim | b | TRIM ET MASTER SWITCH | Compensateur, coupure du pilote automatique et direction au sol | appui → AP coupé | stab calc roulette | trim
pedals | c | PALONNIERS ET FREINS | Direction et freinage | haut → frein | derive freins roulette cables
= 4 | PANNEAU BAS : ÉLECTRICITÉ | | 
batt1,batt2 | i | BATT # | Batterie # | ON → le réseau s'éveille | bat reseau
genL,genR | i | GEN L / R | Démarreurs-générateurs | ON → courant 28 V | gen reseau
avMaster | i | AVIONICS | Écrans et radios | ON → après le démarrage | ecrans reseau
stbyPwr | i | STBY PWR | Batterie des instruments de secours | ON → horizon de secours alimenté | bat
emerBus | i | EMER BUS | Réseau réduit | ON → l'essentiel seulement | reseau
ir1 | i | AHRS | Centrale d'attitude | ON → alignement 20 s | irs
= 4 | PANNEAU BAS : CARBURANT ET HYDRAULIQUE | | 
stbyPL,stbyPR | i | STBY PUMP L / R | Pompes électriques d'aile | ON → pression pour démarrer | pompes reservoir
xflow | i | CROSSFLOW | Équilibrer les ailes | ON → vanne ouverte | vanne reservoir
fusXfer | i | FUSELAGE TANK XFER | Vider le réservoir de fuselage | ON → vers les ailes | pompes reservoir
hydPL,hydPR | i | HYD PUMP L / R | Pompes hydrauliques des réacteurs | ON → 1 500 psi | hydG mot1 mot2
auxHyd | i | AUX HYD | Pompe électrique | ON → freins et volets, moteurs arrêtés | hydG
= 4 | PANNEAU BAS : AIR ET GIVRE | | 
pressSrc | r | PRESS SOURCE | Air de pressurisation | BOTH → les deux réacteurs ; EMER → air chaud direct | bleed outflow | pression
pressMode | i | CABIN CONTROLLER | Pression automatique | MAN → réglage à la main | outflow
airCond | r | COOL / HEAT | Climatisation | COOL → compresseur | packs
nacL,nacR | i | NAC HEAT L / R | Dégivrer l'entrée d'air | ON → air chaud | degmot mot1 mot2 | givre
engAI1,engAI2 | i | ENG ANTI-ICE # | Dégivrer le réacteur # | ON → chauffé | degmot mot#
wingAI | i | WING / STAB HEAT | Dégivrer l'aile et l'empennage | ON → bords d'attaque chauds | degaile stab | givre
wshld | i | WSHLD HEAT | Dégivrer le pare-brise | ON → chauffé | vitres
probe | i | PITOT HEAT | Chauffer les sondes | ON → pas de fausse vitesse | sondes | pitot
paxOxy | i | PASS OXY | Masques passagers | DEPLOY → ils tombent | masques | masques
crewOxy | i | CREW OXY | Oxygène de l'équipage | ON → alimenté | bouteille
= 4 | PANNEAU BAS : FEUX ET CONSIGNES | | 
navLt | i | NAV | Feux de position | ON | nav
beacon | i | BEACON | Feu rouge | ON → avant le démarrage | beacon
strobe | i | STROBE | Éclats blancs | ON → sur la piste | strobe | collision
landL,taxiL | i | LANDING / TAXI | Phares | ON → faisceaux | phares
recog | i | RECOG | Phare de reconnaissance | ON → visible de loin | phares
logo | i | LOGO | Éclairer la dérive | ON | logo
flood,map | r | FLOOD / MAP | Éclairage du poste | tourner → intensité | eclairage
belts | i | SEAT BELT | Consigne | ON → carillon | cabine
nosmk | i | NO SMOKING | Consigne | ON | cabine
= 5 | PYLÔNE | | 
thr1,thr2 | l | THRUST LEVER # | Poussée et carburant | CUTOFF → IDLE au démarrage, puis avancer | mot# vanne
revers | l | THRUST REVERSER | Freiner avec les réacteurs | tirer → portes ouvertes | inverseurs | revlear
start1,start2 | b | ENG START # | Lancer le réacteur # | ON → le démarreur entraîne N2 | mot# bat
ignL | i | IGN | Allumage | ON → étincelles | mot1 mot2
flapL | l | FLAPS UP 8 20 DN | Volets | 8 → décollage ; DN (40) → atterrissage | volets hydG
spdbrk | l | SPOILER | Déporteurs | EXT → freinage | spoilers | spoilers
pbrake | l | PARKING BRAKE | Frein de parc | tirer → bloqué | freins
fms1,fms2 | e | FMS # (UNS) | Calculateur de vol | taper route et poids | fms
rtu | e | RTU (radios) | VHF, NAV, transpondeur | touche → fréquence active | antennes
xpdr | e | XPDR | Code radar | ALT → altitude envoyée | transpondeur | tcas
rtrim | r | RUDDER / AILERON TRIM | Compenser un réacteur arrêté | tourner | derive
wxr | r | RADAR | Radar météo | WX → pluie devant | radar | windshear
`;
export const C172 = `
= 1 | PLAFOND | | 
dome | i | PLAFONNIER | Éclairage de cabine | ON → éclairé | eclairage
vents | l | AÉRATEURS D'AILE | Air frais | tirer → air extérieur | cabine
compas | e | COMPAS MAGNÉTIQUE | Cap sans électricité | se lit en vol rectiligne | compas
= 2 | HAUT DE PLANCHE | | 
stallh | v | AVERTISSEUR DE DÉCROCHAGE | Sifflet dans le bord d'attaque | sonne 5 à 10 kt avant le décrochage | anche
annun | v | VOYANTS (OIL, LOW VOLTS, VACUUM, FUEL) | Défauts | allumé → agir | alarme
= 3 | LES SIX INSTRUMENTS | | Trois utilisent l'air, trois un gyroscope. Quand l'un ment, les autres le démasquent.
asi | e | ANÉMOMÈTRE | Vitesse dans l'air | arc vert, arc blanc (volets), trait rouge | sondes
ai | e | HORIZON ARTIFICIEL | Assiette et inclinaison | entraîné par la pompe à vide | vide
altim | e | ALTIMÈTRE | Altitude | tourner le bouton → calage QNH | sondes
tc | e | COORDINATEUR DE VIRAGE | Taux de virage et symétrie | bille au centre → vol symétrique | bat
dg | e | CONSERVATEUR DE CAP | Cap stable | recaler sur le compas toutes les 15 min | vide
vsi | e | VARIOMÈTRE | Monter ou descendre | retard de quelques secondes | sondes
= 3 | MOTEUR ET NAVIGATION | | 
tach | e | COMPTE-TOURS | Régime du moteur | 2 300 à 2 700 tr/min plein gaz | helice moteur
oil | e | HUILE (température, pression) | Santé du moteur | pas de pression en 30 s → arrêt | moteur
fuelq | e | JAUGES CARBURANT | Niveau de chaque aile | se vérifie aussi à la jauge avant le vol | reservoir
amm,vac | e | AMPÈREMÈTRE / DÉPRESSION | Alternateur et pompe à vide | vert → normal | alt1p vide
cdi | e | VOR / ILS | Écart par rapport à une route | aiguille à droite → aller à droite | antennes
egt | e | EGT / TEMP CARBURATEUR | Régler le mélange, prévoir le givre | arc jaune → réchauffage | carbu
= 3 | COMMANDES DE VOL | * | Des câbles d'acier vont du volant jusqu'aux gouvernes : on peut les suivre du doigt.
yoke | c | VOLANT | Tangage et roulis | tirer → le câble lève la profondeur | ailerons profondeur cables
pedals | c | PALONNIERS | Direction et roulette | pied droit → dérive à droite | derive roulette cables
brakes | c | FREINS | Haut des palonniers | appui → disque pincé | freins
ptt | b | PTT (alternat) | Parler à la radio | appui → émission | antennes
= 4 | BAS DE PLANCHE GAUCHE | | L'ordre des interrupteurs suit celui de la mise en route.
bat1 | i | MASTER BAT | Batterie | ON → réseau alimenté | bat reseau
alt1 | i | MASTER ALT | Alternateur | ON → recharge | alt1p reseau
avion | i | AVIONICS | Radios | ON après le démarrage | antennes ecrans
mag | r | MAGNÉTOS / START | Allumage double | START → lance ; L ou R → essai | magnetos helice
primer | l | PRIMER | Injecter de l'essence moteur froid | 2 à 3 coups → départ facile | carbu
beacon | i | BEACON | Feu rouge | ON avant le démarrage | beacon
landL,taxiL | i | LAND / TAXI | Phares | ON | phares
navLt | i | NAV | Feux de position | ON | nav
strobe | i | STROBE | Éclats | ON sur la piste | strobe
probe | i | PITOT HEAT | Chauffer la sonde | ON en nuage | sondes | pitot
panelLt,radioLt | r | PANEL / RADIO LT | Éclairage | tourner | eclairage
cb | b | DISJONCTEURS | Protéger les circuits | sorti → un seul réarmement | reseau
pbrake | l | FREIN DE PARC | Bloquer les roues | tirer | freins
elt | i | ELT | Balise de détresse | ARM → part seule au choc ; ON → manuel 
= 5 | CENTRE | | 
com1 | e | RADIO COM / NAV | Fréquences | ↔ → la fréquence préparée devient active | antennes
xpdr | e | TRANSPONDEUR | Code radar | ALT → altitude envoyée | transpondeur | collision
gps | e | GPS | Position et route | Direct-To → route directe | gps
throttle | l | GAZ (noir) | Puissance | pousser → le papillon s'ouvre | carbu helice cables
mixture | l | MÉLANGE (rouge) | Richesse air-essence | tirer à fond → le moteur s'arrête | melange moteur cables
carbheat | l | RÉCHAUFFAGE CARBURATEUR | Fondre le givre | tirer → air chaud, chute de régime | carbu cables | givre
flapL | l | VOLETS 0 10 20 30 | Portance à basse vitesse | baisser → moteur électrique | volets bat
trimw | c | COMPENSATEUR (roue) | Soulager le manche | vers le haut → nez plus bas | stab cables
fuelsel | r | ROBINET CARBURANT | Réservoir utilisé | BOTH → les deux ailes ; OFF → coupé | robinet reservoir | carburant
cabHeat,cabAir | l | CABIN HT / AIR | Chauffage et air | tirer → air réchauffé par l'échappement | cabine moteur
altstat | l | ALT STATIC | Prise statique de secours | tirer → si la prise est givrée | sondes
`;
export const H125 = `
= 1 | PLAFOND | | Sur l'Écureuil, ce qui coupe et ce qui freine est au plafond, à portée de main.
fuelSO | l | FUEL SHUT-OFF | Couper le carburant | tirer → turbine arrêtée | robinet turbine
rbrake | l | FREIN ROTOR | Arrêter le rotor au sol | tirer → le disque serre, sous le régime autorisé | freinrotor
dome | i | PLAFONNIER | Éclairage | ON | eclairage
compas | e | COMPAS DE SECOURS | Cap | se lit en ligne droite | compas
= 2 | HAUT DE PLANCHE | | 
warn | v | PANNEAU D'ALARMES | Voyants rouges et ambre | rouge → atterrir | alarme
emerSw | i | EMER SW (HYD CUT OFF voisin) | Couper l'électricité non essentielle | OFF → réseau réduit | reseau
elt | i | ELT | Balise de détresse | ARM → part au choc 
= 3 | PLANCHE DE BORD | | Un hélicoptère se pilote d'abord dehors ; la planche confirme.
vemd | e | VEMD (deux écrans) | Turbine, couple, T4, carburant, bilan du vol | FLI → un seul chiffre pour la limite la plus proche | turbine rotor
asi | e | ANÉMOMÈTRE | Vitesse | trait rouge → VNE | sondes
altim | e | ALTIMÈTRE | Altitude | calage QNH | sondes
ai | e | HORIZON | Assiette | alimenté en électricité | bat | horizon
vsi | e | VARIOMÈTRE | Monter ou descendre | attention aux 300 ft/min sous 30 kt | sondes
nr | e | NR / NF | Tours du rotor et de la turbine libre | arc vert → 375 à 394 tr/min | rotor turbine
dg | e | CONSERVATEUR DE CAP | Cap | recalé sur le compas | bat
gps | e | GPS | Route | Direct-To | gps
= 3 | COMMANDES DE VOL | * | Trois commandes agissent sur le même air : bouger l'une oblige à corriger les autres.
cyclic | c | MANCHE CYCLIQUE | Incliner le disque du rotor | pousser → le plateau bascule, on avance | plateau rotor servos
collective | c | PAS COLLECTIF | Changer l'angle de toutes les pales | lever → on monte, le couple augmente | plateau rotor turbine servos
twist | r | POIGNÉE TOURNANTE | Régime de la turbine | FLIGHT → régime régulé ; IDLE → ralenti | turbine
pedals | c | PALONNIERS | Pas du rotor arrière | pied gauche → le nez va à gauche | anticouple
hydcut | b | HYD CUT OFF (sur le collectif) | Couper l'assistance | OFF → commandes dures | servos
= 4 | CÔTÉ PILOTE | | 
handmic | b | ALTERNAT RADIO | Parler | appui → émission | antennes
door | l | PORTE LARGABLE | Évacuer | tirer → la porte se détache | portes
= 5 | CONSOLE CENTRALE | | 
bat1 | b | BAT | Batterie | ON → réseau alimenté | bat reseau
gen1 | b | GEN | Démarreur-générateur | ON → recharge | gen reseau
fuelPump | b | FUEL P | Pompes de gavage | ON → avant le démarrage | pompes reservoir
crank | b | CRANK / START | Lancer la turbine | appui → le FADEC gère tout | turbine bat
avMaster | b | AVIONICS | Radios | ON après le démarrage | antennes
hydTest | b | HYD TEST | Essayer l'accumulateur | appui → on vérifie l'assistance de secours | servos
horn | b | HORN | Alarme de tours rotor | ON → sonne si NR sort du vert | alarme rotor
backup | i | EBCAU / BACKUP | Régulation de secours | ON → si le FADEC est en panne | turbine
pitot | b | PITOT | Chauffer la sonde | ON | sondes | pitot
navLt,beacon | b | POS / ACOL (#) | Feux | ON | nav beacon
landL,search | i | LANDING / SEARCH | Phares | ON | phares
com1 | e | RADIOS COM / NAV | Fréquences | ↔ → active | antennes
xpdr | e | TRANSPONDEUR | Code radar | ALT | transpondeur
`;
export const R44 = `
= 1 | PLAFOND | | 
rbrake | l | FREIN ROTOR | Arrêter le rotor | tirer après 30 s d'attente | freinrotor
mapLt,dome | i | LAMPE DE CARTE | Éclairage | ON | eclairage
compas | e | COMPAS | Cap | ligne droite | compas
= 2 | VOYANTS | | 
warn | v | MR TEMP, MR CHIP, TR CHIP, CLUTCH, LOW RPM, OIL, ALT | Santé des boîtes et du moteur | allumé → se poser | alarme btp
lowrpm | v | LOW RPM (voyant et klaxon) | Tours rotor trop bas | sonne → baisser le collectif et ouvrir les gaz | rotor alarme | r44
= 3 | PLANCHE DE BORD | | 
nr | e | DOUBLE COMPTE-TOURS (moteur, rotor) | Régimes | les deux aiguilles ensemble, 101 à 102 % | rotor moteur | r44
map | e | PRESSION D'ADMISSION | Puissance utilisée | limite selon la plaque | moteur
asi | e | ANÉMOMÈTRE | Vitesse | VNE selon l'altitude | sondes
altim | e | ALTIMÈTRE | Altitude | calage QNH | sondes
vsi | e | VARIOMÈTRE | Monter ou descendre | moins de 300 ft/min sous 30 kt | sondes
eng6 | e | HUILE, CYLINDRE, CARBURANT, AMPÈRES | Moteur | arcs verts | moteur reservoir
carbt | e | TEMP CARBURATEUR | Prévoir le givre | hors de l'arc jaune | carbu
= 3 | COMMANDES DE VOL | * | 
cyclic | c | CYCLIQUE EN T | Incliner le disque | la barre se partage entre les deux pilotes ; mouvements doux | plateau rotor tringles
collective | c | COLLECTIF | Angle des pales | lever → on monte | plateau rotor tringles
twist | r | POIGNÉE DE GAZ | Puissance | tenue par le gouverneur | carbu moteur
pedals | c | PALONNIERS | Rotor arrière | pied gauche → nez à gauche | anticouple tringles
= 4 | CÔTÉS ET SIÈGE | | 
fuelValve | l | ROBINET CARBURANT | Couper l'essence | OFF → moteur arrêté | robinet reservoir
door | l | PORTES | Fermer, évacuer | loquet et sécurité | portes
elt | i | ELT | Balise | ARM 
= 5 | CONSOLE CENTRALE | | 
mag | r | CONTACT OFF R L BOTH START | Magnétos et démarreur | BOTH en vol | magnetos moteur
bat1 | i | MASTER BATTERY | Batterie | ON → réseau | bat reseau
alt1 | i | ALTERNATOR | Alternateur | ON | alt1p reseau
clutch | i | CLUTCH | Tendre les courroies qui entraînent le rotor | ENGAGE → un vérin monte, voyant puis extinction | embrayage rotor
gov | i | GOVERNOR (sur le collectif) | Tenir le régime | ON → 101 à 102 % automatiquement | moteur rotor | r44
hyd | i | HYD (sur le cyclique) | Assistance hydraulique | ON → commandes légères | servos
mixture | l | MÉLANGE | Riche en vol, coupé pour l'arrêt | tirer → arrêt | melange moteur
carbH44 | l | RÉCHAUFFAGE CARBURATEUR | Contre le givre | tirer → air chaud | carbu | givre
navLt,beacon | i | NAV / STROBE (#) | Feux | ON | nav beacon
landL | i | LANDING | Phares | ON | phares
avMaster | i | AVIONICS | Radio et transpondeur | ON | antennes
com1 | e | RADIO ET TRANSPONDEUR | Fréquences et code | ↔ → active | antennes transpondeur
`;
export const S76 = `
= 1 | PLAFOND : TURBINES ET FEU | | Les manettes de turbine sont au plafond, une par moteur, loin des commandes de vol.
ecl1,ecl2 | l | ECL # (OFF, IDLE, FLY) | Manette de la turbine # | IDLE → démarrage ; FLY → régime de vol | turb# | oiseau
fire1,fire2 | l | FIRE T-HANDLE # | Isoler la turbine # en feu | tirer → carburant coupé | turb# robinet extmot
fsv1,fsv2 | i | FUEL SHUT-OFF VALVE # | Vanne carburant | CLOSED → coupée | robinet
prime | i | FUEL PRIME | Amorcer | ON → circuit rempli | pompes
xfeed | i | CROSSFEED | Croiser les réservoirs | ON → une turbine sur le réservoir opposé | vanne reservoir | carburant
boost1,boost2 | i | BOOST PUMP # | Pompe de gavage | ON → pression | pompes reservoir
rbrake | l | FREIN ROTOR | Arrêter le rotor | tirer sous le régime autorisé | freinrotor
= 1 | PLAFOND : ÉLECTRICITÉ, HYDRAULIQUE, GIVRE | | 
bat1 | i | BATT | Batterie | ON | bat reseau
gen1,gen2 | i | DC GEN # | Générateur # | ON | gen reseau
ext | i | EXT PWR | Prise de parc | ON | prise reseau
inv1,inv2 | i | INVERTER # | Courant alternatif des instruments | ON | reseau ecrans
hyd1,hyd2 | i | SERVO / HYD # | Circuit hydraulique # | ON → assistance | servos
engAI1,engAI2 | i | ENG ANTI-ICE # | Dégivrer l'entrée d'air | ON | degmot turb# | givre
pitot | i | PITOT HEAT | Chauffer les sondes | ON | sondes | pitot
dome | i | DOME | Éclairage | ON | eclairage
navLt,beacon | i | POSN / ANTI-COLL (#) | Feux | ON | nav beacon
landL,search | i | LANDING / SEARCH LT | Phares | ON | phares
wiperL | r | WIPER | Essuie-glace | FAST | essuie
= 2 | AUVENT | | 
mwarn | b | MASTER WARNING / CAUTION | Alarmes | appui → son coupé | alarme
engout | v | ENG OUT, FIRE, LOW ROTOR | Alarmes majeures | rouge → action immédiate | alarme rotor
= 3 | ÉCRANS ET INSTRUMENTS | * | 
pfd | e | HORIZON / EADI | Attitude | pour voler sans voir dehors | irs bat | horizon
nd | e | HSI / EHSI | Cap et route | aiguille → écart | antennes irs
asi | e | ANÉMOMÈTRE | Vitesse | VNE 155 kt | sondes
altim | e | ALTIMÈTRE ET RADIOSONDE | Altitude et hauteur | repère de décision | sondes ra
trq | e | COUPLE, T5, N1, NR | Limites des turbines et du rotor | arcs verts | turb1 turb2 rotor
= 3 | COMMANDES DE VOL | * | 
cyclic | c | CYCLIQUE | Incliner le disque | pousser → on avance | plateau rotor servos
collective | c | COLLECTIF | Angle des pales | lever → on monte | plateau rotor servos
pedals | c | PALONNIERS | Rotor arrière | pied gauche → nez à gauche | anticouple servos
brakes | c | FREINS DE ROUE | Haut des palonniers | appui → freinage | freins
= 3 | TRAIN | | 
gearL | l | LANDING GEAR | Train rentrant | UP → les roues rentrent | train
blow | b | EMER GEAR | Sortie de secours | tirer → gaz sous pression | train
= 4 | CÔTÉS | * | 
handmic | b | INTERPHONE / RADIO | Communiquer | appui → émission | antennes
door | l | PORTE / FENÊTRE LARGABLE | Évacuer dans l'eau | tirer → elle se détache | portes
float | b | FLOTTEURS DE SECOURS | Rester à la surface | FIRE → gonflés en 3 s | flotteurs
= 5 | CONSOLE CENTRALE | | 
start1,start2 | b | START # | Lancer la turbine # | appui → le démarreur entraîne N1 | turb# bat
avMaster | i | AVIONICS | Radios et écrans | ON | ecrans antennes
afcs | b | AFCS / STABILISATEUR | Pilote automatique | ON → garde l'attitude | servos calc
com1,com2 | e | RADIO # | Fréquences | ↔ → active | antennes
fms1 | e | FMS / GPS | Route | taper la destination | gps fms
xpdr | e | TRANSPONDEUR | Code radar | ALT | transpondeur
wxr | r | RADAR MÉTÉO | Pluie devant | WX | radar
taws | b | TAWS / HTAWS | Relief et obstacles | ON → « TERRAIN » | ra gps
`;
export const RAFALE = `
= 1 | VERRIÈRE | | Niveau public seulement : les équipements d'armes et de guerre électronique ne sont pas décrits.
canopy | l | VERRIÈRE | Fermer le poste | verrouillée → pressurisation possible | vitres
mirrors | e | RÉTROVISEURS | Voir derrière | réglage au sol | vitres
= 2 | VISEUR ET BANDEAU | | Le regard reste dehors, à l'infini.
hud | e | VISEUR TÊTE HAUTE | Vitesse, altitude, assiette, vecteur vitesse | le vecteur montre où l'avion va vraiment | ecrans irs
frontp | e | POSTE DE COMMANDE FRONTAL | Radio, navigation, pilote automatique | touches → valeurs entrées | antennes fms calc
mwarn | v | ALARME GÉNÉRALE | Rouge ou ambre | appui → son coupé | alarme
= 3 | ÉCRANS | | 
htm | e | ÉCRAN TÊTE MOYENNE | Situation tactique et navigation | regardé sans changer la mise au point de l'œil | ecrans radar fms
latg,latd | e | ÉCRAN LATÉRAL # (gauche, droit) | Moteurs, carburant, circuits, gouvernes | tactile, avec les gants | ecrans mot1 reservoir
secours | e | INSTRUMENTS DE SECOURS | Attitude, vitesse, altitude | batterie | sondes bat
= 3 | COMMANDES DE VOL | | Manche à droite, manette à gauche : les mains ne les quittent pas.
stick | c | MANCHE LATÉRAL (droite) | Tangage et roulis | il bouge peu, il mesure la force ; les calculateurs protègent l'avion | elevons canards calc
pedals | c | PALONNIERS | Dérive et roulette, freins | pied droit → nez à droite | derive roulette freins
gaz | l | MANETTE DES GAZ (gauche) | Poussée | plein sec, puis post-combustion | mot1 mot2 pc
= 4 | BANQUETTES | | 
siege | l | SIÈGE ÉJECTABLE (sécurité) | Armer le siège | ARMÉ → la poignée fonctionne | siege
obogs | i | OBOGS | Fabriquer l'oxygène à partir de l'air du moteur | ON → plus de bouteille à remplir | bouteille mot1
apum | b | APU / DÉMARRAGE | Démarrer sans aide au sol | ON → l'APU lance les moteurs | apu mot1 mot2
elec | i | BATTERIE ET ALTERNATEURS | Réseau | ON | bat gen reseau
lights | i | FEUX | Formation, position, anticollision | ON | nav strobe phares
= 5 | TRAIN ET APPONTAGE | | 
gearL | l | TRAIN | Rentrer ou sortir | UP avant la vitesse limite | train
pbrake | l | FREIN DE PARC | Bloquer les roues | ON | freins
hook | l | CROSSE D'APPONTAGE | Accrocher le brin du porte-avions | BASSE → elle descend | crosse
chute | b | PARACHUTE-FREIN (version air) | Freiner sur piste mouillée | tirer → il se déploie | parachute
`;
