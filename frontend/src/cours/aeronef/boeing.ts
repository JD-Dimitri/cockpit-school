// Équipements du poste du Boeing 777 : même format que airbus.ts. Description générale publique [RÉFÉRENCÉ] ; positions du dessin [ESTIMÉ].
export const B777 = `
= 1 | ADIRU / PRIMARY FLIGHT COMPUTERS | | Le 777 est piloté par des calculateurs, avec un volant qui bouge comme sur un avion à câbles.
adiru | b | ADIRU | Mettre en route la centrale unique (inertie et données air) | ON → alignement, avion immobile | irs sondes | pitot
pfcd | b | PRIMARY FLIGHT COMPUTERS DISC | Couper les calculateurs de vol principaux | DISC → commande directe des gouvernes | calc ailerons profondeur
thrasym | b | THRUST ASYM COMP | Compenser un moteur arrêté avec la dérive | AUTO → la dérive bouge seule | derive calc
= 1 | ELECTRICAL | | Chaque alternateur peut alimenter tout l'avion ; un secours s'ajoute tout seul.
bbat | b | BATTERY | Brancher la batterie | ON → l'avion se réveille | bat reseau
bapugen | b | APU GEN | Connecter l'alternateur de l'APU | ON → courant de l'APU | apu reseau
bbustie | b | BUS TIE (L, R) | Relier les barres | AUTO → liaison automatique | reseau
bext | b | EXT PWR (PRIMARY, SECONDARY) | Prises de parc | ON → courant du sol | prise reseau
bgen1,bgen2 | b | GEN CTRL # (L, R) | Alternateur du moteur # | ON → il alimente sa barre | gen reseau
bdrive1,bdrive2 | b | DRIVE DISC # | Désaccoupler l'alternateur # | appui gardé → découplé jusqu'au sol | gen
bbackup | b | BACKUP GEN (L, R) | Alternateurs de secours | ON → prêts | gen
bcabutil | b | CABIN/UTILITY, IFE/PASS SEATS | Courant de cabine | OFF → prises et écrans éteints | office cabine | fumee
bstby | i | STANDBY POWER | Réseau de secours | AUTO → la batterie prend le relais | bat reseau
= 1 | APU / START / FUEL CONTROL | | Le démarrage est surveillé par le calculateur moteur.
bapu | r | APU OFF / ON / START | Démarrer l'APU | START → environ 1 min | apu bat
bstart1,bstart2 | r | START/IGNITION # | Démarrer le moteur # | START → le démarreur entraîne N2, retour seul sur NORM | mot# bleed
bautost | b | AUTOSTART | Démarrage surveillé | ON → coupe le carburant si la température monte trop | mot1 mot2
beec | b | EEC MODE (L, R) | Calculateur moteur | ALTN → loi de secours | mot1 mot2
= 1 | HYDRAULIC | | Trois circuits : gauche, centre, droite.
bhydeng | b | ENG PUMP (L, R) | Pompes entraînées par les moteurs | ON → pression gauche et droite | hydG hydY | hydraulique
bhydelec | b | C1 / C2 ELEC | Pompes électriques du circuit central | ON → pression centrale | hydB
bhyddem | r | DEMAND PUMPS | Pompes d'appoint | AUTO → démarrent si besoin (train, volets) | hydG hydB hydY
brat | b | RAM AIR TURBINE | Sortir l'éolienne | appui → la RAT sort | rat hydB reseau
= 1 | FUEL | | 
bfuelfwd | b | FUEL PUMPS FWD (L, R) | Pompes avant d'aile | ON → pression carburant | pompes reservoir
bfuelaft | b | FUEL PUMPS AFT (L, R) | Pompes arrière d'aile | ON → pression carburant | pompes reservoir | echangeur
bfuelctr | b | CENTER PUMPS (L, R) | Pompes du réservoir central | ON → le central se vide d'abord | pompes reservoir | inerte
bxfeed | b | CROSSFEED (FWD, AFT) | Relier les deux côtés | ON → un moteur sur le réservoir opposé | vanne reservoir | carburant
bjett | b | FUEL JETTISON | Vider du carburant avant un retour | ARM puis ON → le carburant sort en bout d'aile | reservoir
= 1 | BLEED AIR / AIR CONDITIONING | | 
bpack | b | PACK (L, R) | Conditionnement d'air | AUTO → air frais en cabine | packs
btrim | b | TRIM AIR (L, R) | Air chaud de réglage | ON → chaque zone a sa température | packs
brecirc | b | RECIRC FANS | Recirculation | OFF → air neuf | cabine packs
btemp | r | FLT DECK / CABIN TEMP | Température | tourner → plus chaud, plus froid | packs cabine
bbleed | b | ENG BLEED (L, R) | Air des moteurs | OFF → vanne fermée | bleed mot1 mot2
bapubleed | b | APU BLEED | Air de l'APU | AUTO → utilisé au démarrage | apu bleed
bisln | b | ISOLATION (L, C, R) | Isoler les conduites | CLOSED → fuite confinée | bleed
bequip | b | EQUIP COOLING | Refroidir les baies électroniques | OVRD → secours en cas de fumée | calc packs | fumee
= 1 | PRESSURIZATION | | 
boutflow | b | OUTFLOW VALVE (FWD, AFT) | Vannes de sortie d'air | MAN → réglage à la main | outflow | pression
blandalt | r | LANDING ALTITUDE | Altitude d'arrivée | tirer → valeur choisie par le pilote | outflow
= 1 | ANTI-ICE | | 
bwindow | b | WINDOW HEAT | Chauffer les pare-brise | ON → vitres chauffées | vitres
bwingai | r | WING ANTI-ICE | Dégivrer l'aile | AUTO → détecteur de glace | degaile becs | givre
bengai | r | ENGINE ANTI-ICE (L, R) | Dégivrer les entrées d'air | AUTO → détecteur de glace | degmot mot1 mot2 | givre
= 1 | LIGHTS / SIGNS | | 
bbeacon | i | BEACON | Feu rouge anticollision | ON → éclat rouge | beacon
bnav | i | NAV / LOGO | Feux de position | ON → rouge, vert, blanc | nav logo
bwinglt | i | WING | Éclairer l'aile | ON → bord d'attaque éclairé | ailelt
bstrobe | i | STROBE | Éclats blancs | ON → éclats | strobe | collision
blanding | i | LANDING (L, NOSE, R) | Phares d'atterrissage | ON → faisceaux | phares
btaxi | i | TAXI / RUNWAY TURNOFF | Phares de roulage | ON → sol éclairé | phares train
bbelts | i | SEAT BELTS | Consigne ceintures | ON → panneau et carillon | cabine
bnosmk | i | NO SMOKING | Consigne tabac | ON → panneau | cabine | toilettes
bemerlt | i | EMERGENCY LIGHTS | Éclairage de secours | ARMED → s'allume seul | portes cabine | toilettes
bdome | r | DOME / GLARESHIELD | Éclairage du poste | tourner → intensité | eclairage
bstorm | b | STORM | Plein éclairage contre l'éblouissement des éclairs | ON → tout au maximum | eclairage
= 1 | FIRE / CARGO | | 
bapufire | l | APU FIRE | Isoler et éteindre l'APU | tirer puis tourner → gaz | apu extmot
bcargo | b | CARGO FIRE (FWD, AFT) ARM / DISCH | Éteindre un feu de soute | ARM puis DISCH → gaz dans la soute | soute extmot | soute
bfiretest | b | FIRE/OVHT TEST | Essayer la détection | appui → sonnerie et voyants | extmot
= 1 | DIVERS | | 
bpaxoxy | b | PASSENGER OXYGEN | Faire tomber les masques | ON → masques en cabine | masques | masques
bservint | b | SERV INTERPH / CARGO TEMP | Interphone de service et soute | ON → liaison avec le sol | cabine soute
bcvr | b | CVR TEST / ERASE | Enregistreur de voix | TEST → contrôle | cvr
bwiper | r | WIPER (L, R) | Essuie-glaces | LOW, HIGH → battement | essuie
belt | i | ELT | Balise de détresse | ON → émission 406 MHz
bevac | b | EVAC COMMAND | Ordre d'évacuation | ON → sirène cabine | portes cabine | evac
= 2 | MASTER WARNING / CAUTION | * | Devant les yeux de chaque pilote.
bmaster | b | MASTER WARNING / CAUTION | Alarme et alerte | appui → coupe le son | alarme
bacc | b | ACCEPT / CANCEL / REJECT | Répondre au contrôleur par liaison de données | ACPT → « WILCO » envoyé | antennes
= 2 | EFIS CONTROL PANEL | * | Chaque pilote règle ses écrans.
bmins | r | MINS (RADIO / BARO) | Hauteur ou altitude de décision | tourner → repère sur le PFD | ra ecrans
bbaro | r | BARO / STD | Pression de référence | STD → 1013 hPa | sondes ecrans
bndmode | r | APP VOR MAP PLN | Présentation de la carte | MAP → route devant l'avion | ecrans fms
bndrange | r | RANGE / TFC | Échelle et trafic | TFC → avions proches affichés | ecrans transpondeur | tcas
bndopt | b | WXR STA WPT ARPT DATA POS TERR | Ajouts sur la carte | TERR → relief | ecrans radar ra | taws
bvorl | i | VOR / ADF (L, R) | Aiguilles | VOR L → pointe la balise | antennes ecrans
= 2 | MCP (pilote automatique) | | Le pilote choisit la cible, l'avion y va.
bfd | i | F/D | Directeur de vol | ON → barres de guidage | ecrans calc
batarm | i | A/T ARM (L, R) | Armer l'automanette | ARM → prête | mot1 mot2
bat | b | CLB CON / A/T | Poussée automatique | appui → vitesse tenue | mot1 mot2
bspd | r | IAS / MACH | Vitesse choisie | appui → fenêtre ouverte, valeur du pilote | mot1 mot2 fms
blnav | b | LNAV / VNAV / FLCH | Suivre la route et le profil | ON → le FMC guide | fms ailerons profondeur
bhdg | r | HDG / TRK | Cap ou route | SEL → suit ; HOLD → garde | ailerons
bvs | r | V/S / FPA | Vitesse verticale ou angle | molette → l'avion monte ou descend | profondeur | vs148
balt | r | ALTITUDE / HOLD | Altitude cible | HOLD → palier | profondeur | altitude
bap1,bap2 | b | A/P # (L, R) | Pilote automatique | ON → il tient l'avion | calc ailerons profondeur
bdiseng | l | A/P DISENGAGE | Barre de coupure du pilote automatique | baisser → tout débraye | calc
bloc | b | LOC / APP | Axe et plan d'approche | APP → atterrissage automatique | antennes ailerons profondeur
bdsp | b | DISPLAY SELECT PANEL (ENG STAT ELEC HYD FUEL AIR DOOR GEAR FCTL) | Pages des circuits | appui → schéma en bas | ecrans
= 3 | ÉCRANS DU PILOTE | * | 
pfd | e | PFD | Attitude, vitesse, altitude, cap, modes | se lit en continu | ecrans irs sondes | horizon
nd | e | ND | Route, météo, relief, trafic | réglé par l'EFIS | ecrans fms radar | taws
bclock | e | CLOCK | Heure et chronomètre | CHR → départ | ecrans
= 3 | ÉCRANS CENTRAUX | | 
eicas | e | EICAS | Moteurs, volets, train et messages d'alarme | rouge, ambre, blanc : du plus urgent au moins urgent | mot1 mot2 alarme
mfd | e | MFD (écran bas) | Circuits, check-list électronique, messages | CHKL → la liste se coche seule quand l'action est faite | ecrans reseau
isfd | e | ISFD (secours) | Attitude, vitesse, altitude de secours | alimenté par la batterie | sondes bat | horizon
= 3 | COMMANDES DE VOL | * | 
yoke | c | CONTROL WHEEL (volant) | Tangage et roulis | tirer → le nez monte ; tourner → l'avion s'incline ; les deux volants bougent ensemble | ailerons profondeur calc
ytrim | b | TRIM (sur le volant) | Régler la vitesse que l'avion garde seul | pousser → le plan pivote | stab | trim
yap | b | A/P DISCONNECT (sur le volant) | Couper le pilote automatique | appui → débrayé, sirène | calc
pedals | c | RUDDER PEDALS | Direction en vol et au sol | pied droit → le nez va à droite | derive roulette | rudder
brakes | c | FREINS (haut des palonniers) | Freiner | appui → freinage | freins
= 3 | TRAIN, FREINS, SOL | | 
gearL | l | LANDING GEAR | Sortir ou rentrer le train | UP → bogies inclinés puis rentrés | train hydB
baltgear | b | ALTN GEAR DOWN | Sortie de secours | DOWN → les verrous s'ouvrent, le train tombe | train
abrk | r | AUTOBRAKE RTO 1 2 3 4 MAX | Freinage automatique | RTO → freinage maximal si le décollage est interrompu | freins spoilers | freinage
bgpws | b | GND PROX (G/S INHIB, FLAP, GEAR, TERR OVRD) | Neutraliser une alarme connue | OVRD → alarme coupée | ra | gpws
= 4 | CONSOLE LATÉRALE | * | 
tiller | c | NOSE WHEEL TILLER | Diriger au roulage | tourner → la roue pivote | roulette
oxmask | e | MASQUE À OXYGÈNE | Respirer en 5 secondes | pincer → les sangles se gonflent | bouteille | masques
efb | e | EFB (tablette) | Cartes et performances | toucher → document ouvert | ecrans
handmic | b | MICRO À MAIN | Radio de secours | appui → émission | antennes
window | l | FENÊTRE COULISSANTE | Aérer, évacuer | manivelle → ouverte | vitres
bmaplt | r | MAP / CHART LIGHT | Éclairage de carte | tourner → intensité | eclairage
bheater | r | FOOT / SHOULDER HEATER | Chauffage du pilote | HIGH → air chaud | packs
binstsrc | b | INSTRUMENT SOURCE SELECT | Changer de source d'écran | ALTN → autre calculateur | irs ecrans | pitot
= 5 | CDU | | Trois claviers pour le calculateur de vol et les communications.
cdu1,cdu2,cdu3 | e | CDU # (gauche, droite, centre) | Entrer la route, le poids, les vitesses | touche de ligne → envoie le texte ; EXEC → valide | fms
= 5 | MANETTES | | Elles bougent vraiment quand la poussée automatique agit : on la voit travailler.
thrSel | l | THRUST LEVERS | Demander la poussée | avancer → plus de poussée | mot1 mot2
toga | b | TO/GA | Poussée de décollage ou de remise de gaz | appui → les manettes avancent seules | mot1 mot2 fms
batdisc | b | A/T DISCONNECT | Couper l'automanette | appui → manuel | mot1
revers | l | REVERSE THRUST | Freiner avec les moteurs | tirer → portes ouvertes | inverseurs | inverseur
master1,master2 | l | FUEL CONTROL # | Carburant du moteur # | RUN → ouvert ; CUTOFF → arrêt | mot# vanne
bfire1,bfire2 | l | ENGINE FIRE # | Isoler et éteindre le moteur # | tirer → tout est coupé ; tourner → extincteur | mot# extmot vanne
spdbrk | l | SPEEDBRAKE | Freiner en l'air et au sol | ARMED → se lève seul au toucher | spoilers | spoilers
flapL | l | FLAPS 1 5 15 20 25 30 | Becs et volets | 15 → décollage ; 30 → atterrissage | volets becs hydB | toconfig
baltflap | b | ALTERNATE FLAPS | Volets électriques de secours | EXT → moteurs électriques | volets becs reseau
bstabcut | i | STAB CUTOUT (C, R) | Arrêter un compensateur emballé | CUTOUT → le plan s'arrête | stab | trim
pbrake | l | PARKING BRAKE | Frein de parc | tirer → pression gardée | freins
= 5 | RADIOS ET PYLÔNE ARRIÈRE | | 
rmp1,rmp2,rmp3 | e | RADIO TUNING PANEL # | Fréquences VHF et HF | touche ↔ → la fréquence préparée devient active | antennes
acp | b | AUDIO CONTROL PANEL | Écoute et émission | VHF L → on parle sur la radio gauche | antennes
xpdr | e | TRANSPONDER / TCAS | Code radar et anticollision | TA/RA → alertes actives | transpondeur | tcas
wxr | r | WXR (radar) | Radar météo | WX+T → pluie et turbulence | radar | windshear
bruddtrim | r | RUDDER TRIM / CANCEL | Régler la dérive | tourner → compense un moteur arrêté | derive
baltpitch | l | ALTN PITCH TRIM | Compensation de secours | pousser → le plan pivote | stab | trim
bdoor | i | FLT DK DOOR | Porte du poste | DENY → accès refusé | porteposte | porte
bprinter | b | PRINTER | Imprimer | appui → papier | ecrans
bobs | r | OBSERVER AUDIO / EVAC | Panneau de l'observateur | écoute | antennes
`;
