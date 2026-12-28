// Équipements du poste Airbus (A320, puis différences A330 et A350). Une ligne = un équipement ou une série identique :
//   ids | type | nom | sert à | action → effet | pièces | origine (facultatif) | pourquoi (facultatif)
// « # » dans un texte = numéro de l'équipement dans la série. Panneau : « = zone | nom | * si présent des deux côtés | pourquoi ce panneau existe ».
// Fonctions : description générale publique des postes Airbus et logique du simulateur [RÉFÉRENCÉ] ; positions du dessin [ESTIMÉ].
export const A320 = `
= 1 | ADIRS | | Trois centrales mesurent la position, l'attitude, la vitesse et l'altitude. Il y en a trois pour qu'une centrale fausse soit repérée par comparaison avec les deux autres.
ir1,ir3,ir2 | r | IR # OFF / NAV / ATT | Mettre en route la centrale inertielle # | NAV → la centrale s'aligne sur la rotation de la Terre (6 à 10 min, avion immobile) | irs
irpb1,irpb3,irpb2 | b | IR # poussoir | Isoler la partie inertielle # en panne | OFF → les écrans prennent une autre centrale | irs
adr1,adr3,adr2 | b | ADR # | Isoler les données de vitesse et d'altitude # douteuses | OFF → la sonde Pitot # n'alimente plus les écrans | sondes irs | pitot
adiData | r | DATA | Choisir l'information affichée (route, position, vent, état) | tourner → l'afficheur change de rubrique | irs
adiSys | r | SYS | Choisir la centrale affichée (1, 2 ou 3) | tourner → données de cette centrale | irs
= 1 | F/CTL (commandes de vol) | | Les ordres du mini-manche passent par des calculateurs. Plusieurs calculateurs différents se relaient : une panne n'enlève pas le contrôle de l'avion.
elac1,elac2 | b | ELAC # | Calculateur des ailerons et de la gouverne de profondeur | OFF → l'autre ELAC, puis les SEC, prennent le relais | calc ailerons profondeur
sec1,sec2,sec3 | b | SEC # | Calculateur des spoilers et secours de la profondeur | OFF → les spoilers qu'il commande restent rentrés | calc spoilers
fac1,fac2 | b | FAC # | Calculateur de la gouverne de direction, amortit le lacet, calcule les vitesses limites | OFF → l'autre FAC prend le relais | calc derive | rudder
= 1 | EVAC | | Déclencher l'évacuation au même instant dans le poste et la cabine évite les ordres contradictoires.
evacCmd | b | COMMAND | Ordonner l'évacuation | ON → l'alarme EVAC sonne dans toute la cabine | portes cabine | evac
evacHorn | b | HORN SHUT OFF | Couper la sonnerie dans le poste | appui → silence dans le poste seulement | cabine
evacSel | i | CAPT & PURS / CAPT | Choisir qui peut déclencher l'alarme | CAPT → seul le commandant | cabine
= 1 | EMER ELEC PWR | | Si les deux alternateurs s'arrêtent, il reste une petite éolienne qui sort dans le vent relatif.
emerTest | b | EMER GEN TEST | Essayer le générateur de secours au sol | appui → contrôle du générateur | rat reseau
gen1line | b | GEN 1 LINE | Isoler la ligne du générateur 1 en cas de fumée | OFF → la barre 1 est reprise par le générateur 2 | gen reseau | fumee
ratMan | b | RAT & EMER GEN MAN ON | Sortir l'éolienne de secours | ON → la RAT sort du fuselage et fournit courant et pression bleue | rat hydB reseau
= 1 | GPWS | | Le calculateur compare la hauteur et la descente à une carte du relief et crie avant l'impact.
gpwsSys | b | SYS | Alarmes de proximité du sol | OFF → plus d'alarme « PULL UP » de base | ra | gpws
gpwsGs | b | G/S MODE | Alarme sous le plan d'approche | OFF → plus d'annonce « GLIDE SLOPE » | ra | gpws
gpwsFlap | b | FLAP MODE | Alarme de volets non sortis près du sol | OFF → à utiliser seulement volets bloqués | ra volets | gpws
gpwsF3 | b | LDG FLAP 3 | Annoncer un atterrissage en CONF 3 | ON → pas de fausse alarme de volets | ra volets
gpwsTerr | b | TERR | Carte du relief et alarme prédictive | OFF → plus d'alerte relief en avance | ra fms | taws
= 1 | RCDR (enregistreurs) | | Les voix et les paramètres sont gardés pour comprendre un accident et éviter le suivant.
rcdr | b | GND CTL | Alimenter les enregistreurs avant la mise en route | ON → les boîtes noires tournent au sol | cvr
cvrErase | b | CVR ERASE | Effacer les voix (au sol, frein de parc serré) | appui long → effacement | cvr
cvrTest | b | CVR TEST | Essayer l'enregistreur de voix | appui → un son confirme l'enregistrement | cvr
= 1 | OXYGEN | | À 35 000 ft, une personne sans oxygène perd ses moyens en moins d'une minute.
oxyMask | b | MASK MAN ON | Faire tomber les masques à la main | ON → les masques tombent sur tous les passagers | masques | masques
oxy | b | CREW SUPPLY | Ouvrir l'oxygène des pilotes | ON → les masques du poste sont alimentés | bouteille
= 1 | CALLS | | Un appel sonore distinct pour chaque poste : on sait qui répond avant de décrocher.
callMech,callFwd,callAft | b | CALLS # (mécano, avant, arrière) | Appeler le mécanicien au sol ou un poste de la cabine | appui → sonnerie ou klaxon | cabine
callEmer | b | EMER | Appel d'urgence de toute la cabine | ON → trois carillons et voyants dans la cabine | cabine
= 1 | WIPER / RAIN RPLNT | | Voir la piste sous la pluie, au moment où l'on regarde dehors.
wiperL,wiperR | r | WIPER # (gauche, droit) | Essuie-glace de chaque pilote | SLOW ou FAST → l'essuie-glace bat | essuie
rainL,rainR | b | RAIN RPLNT | Produit qui fait glisser la pluie | appui → une dose sur le pare-brise | vitres
= 1 | FIRE | | Une seule poignée arrête tout ce qui nourrit le feu : carburant, air, huile hydraulique, courant.
fire1,fire2 | b | ENG # FIRE | Isoler le moteur # en feu | pousser → carburant, hydraulique, air et alternateur coupés, extincteurs armés | mot# vanne pompes
ag11,ag12,ag21,ag22 | b | AGENT moteur # | Percuter une bouteille d'extincteur | appui → le gaz éteint le feu dans la nacelle | extmot
fireT1,fireT2,fireTA | b | TEST # (ENG 1, ENG 2, APU) | Essayer la détection et les alarmes de feu | appui → voyants et sonnerie | extmot
fireA | b | APU FIRE | Isoler l'APU en feu | pousser → arrêt de l'APU | apu
agA | b | AGENT APU | Percuter l'extincteur de l'APU | appui → gaz dans le compartiment APU | apu extmot
= 1 | HYD | | Trois circuits indépendants (vert, bleu, jaune) : perdre un circuit laisse les gouvernes pilotables.
hydG,hydY | b | ENG # PUMP | Pompe hydraulique entraînée par le moteur (vert, jaune) | OFF → la pression baisse, le PTU compense | hydG hydY mot1 | hydraulique
hydB | b | BLUE ELEC PUMP | Pompe électrique du circuit bleu | OFF → plus de pression bleue | hydB
hydYe | b | YELLOW ELEC PUMP | Pompe jaune au sol, moteurs arrêtés | ON → pression jaune (portes de soute, freins) | hydY soute
ptu | b | PTU | Transférer la puissance entre vert et jaune | AUTO → s'enclenche si 500 psi d'écart | hydG hydY
ratManH | b | RAT MAN ON (HYD) | Sortir l'éolienne pour la pression bleue seule | ON → la RAT entraîne la pompe bleue | rat hydB
= 1 | FUEL | | Le carburant est aussi un poids : l'ordre dans lequel on vide les réservoirs protège la voilure.
fpL1,fpL2,fpR1,fpR2 | b | TK PUMP # (gauche 1, gauche 2, droite 1, droite 2) | Pompes des réservoirs d'aile | ON → carburant sous pression vers le moteur | pompes reservoir
fpC1,fpC2 | b | CTR TK PUMP # | Pompes du réservoir central, vidé en premier | ON → le central se vide avant les ailes | pompes reservoir | inerte
fMode | b | MODE SEL | Gestion automatique du réservoir central | MAN → l'équipage gère à la main | pompes
xfeed | b | X FEED | Alimenter un moteur avec le réservoir opposé | ON → la vanne d'intercommunication s'ouvre | vanne reservoir | carburant
= 1 | ELEC | | Chaque source peut remplacer l'autre ; les barres essentielles restent alimentées en dernier recours.
bat1,bat2 | b | BAT # | Brancher la batterie # sur le réseau | AUTO → les premières barres s'alimentent, l'avion se réveille | bat reseau
acEss | b | AC ESS FEED | Choisir la source de la barre essentielle | ALTN → alimentée par la barre 2 | reseau
galy | b | GALLEY & CAB | Alimenter offices et cabine | OFF → délestage | office cabine
comml | b | COMMERCIAL | Couper toute l'électricité commerciale | OFF → fours, écrans et liseuses éteints | office cabine | fumee
idg1,idg2 | b | IDG # | Désaccoupler l'alternateur # du moteur | appui (gardé) → découplage définitif jusqu'au sol | gen
gen1,gen2 | b | GEN # | Connecter l'alternateur du moteur # | ON → il alimente sa barre | gen reseau
apuGen | b | APU GEN | Connecter l'alternateur de l'APU | ON → courant sans moteur ni prise de parc | apu reseau
btie | b | BUS TIE | Relier les deux barres | OFF → les barres sont séparées | reseau
extPwr | b | EXT PWR | Brancher la prise de parc | ON → le courant vient du groupe au sol | prise reseau
= 1 | AIR COND | | L'air des moteurs est très chaud : les packs le refroidissent, puis on remet un peu d'air chaud par zone.
pack1,pack2 | b | PACK # | Groupe de conditionnement d'air | OFF → la cabine ne reçoit plus que l'autre pack | packs
packFlow | r | PACK FLOW | Débit d'air (LO, NORM, HI) | HI → plus d'air frais, plus de carburant | packs
hotAir | b | HOT AIR | Air chaud de réglage des zones | OFF → température commune | packs
bl1,bl2 | b | ENG # BLEED | Prélever l'air du moteur # | OFF → la vanne se ferme | bleed mot#
apuBl | b | APU BLEED | Air de l'APU : climatisation et démarrage | ON → l'air de l'APU remplit la conduite | apu bleed
xbl | r | X BLEED | Relier les conduites gauche et droite | OPEN → un seul côté alimente les deux | bleed
ramAir | b | RAM AIR | Air extérieur direct si les deux packs sont perdus ou en cas de fumée | ON → une trappe s'ouvre dans le vent | packs | fumee
tPoste,tAvant,tArr | r | TEMP # (poste, avant, arrière) | Température de chaque zone | tourner → la zone chauffe ou refroidit | packs cabine
= 1 | ANTI ICE | | Quelques millimètres de glace suffisent à faire décrocher une aile.
wingAI | b | WING | Dégivrer les becs par air chaud | ON → l'air chaud passe dans les becs | degaile becs | givre
engAI1,engAI2 | b | ENG # | Dégivrer l'entrée d'air du moteur # | ON → la lèvre chauffe | degmot mot# | givre
probe | b | PROBE / WINDOW HEAT | Chauffer sondes et pare-brise | ON → chauffage au sol, sinon automatique en vol | sondes vitres | pitot
iceInd | b | ICE IND LT | Éclairer le témoin de glace | ON → on voit la glace la nuit | vitres
= 1 | CABIN PRESS | | On respire à 11 000 m comme à 2 000 m d'altitude parce que la cabine est gonflée et fuit juste ce qu'il faut.
manVs | i | MAN V/S CTL | Régler la pression à la main | UP → la vanne s'ouvre, l'altitude cabine monte | outflow
cpMode | b | MODE SEL | Pression automatique ou manuelle | MAN → l'équipage commande la vanne | outflow | pression
ldgElev | r | LDG ELEV | Altitude du terrain d'arrivée | AUTO → prise dans le plan de vol | outflow fms
ditch | b | DITCHING | Fermer les ouvertures sous la ligne d'eau | ON → vannes et trappes fermées | outflow packs | amerrissage
= 1 | EXT LT | | Se faire voir, puis voir : chaque feu a un sens pour les autres pilotes et pour les équipes au sol.
strobe | i | STROBE | Éclats blancs d'anticollision | ON → éclats aux bouts d'ailes | strobe | collision
beacon | i | BEACON | Feu rouge : « moteurs en marche ou qui vont démarrer » | ON → éclat rouge dessus et dessous | beacon
wingLt | i | WING | Éclairer l'aile pour chercher la glace | ON → le bord d'attaque est éclairé | ailelt becs
navLt | i | NAV & LOGO | Feux de position : rouge à gauche, vert à droite, blanc derrière | 1 → feux de position et logo | nav logo
rwyTo | i | RWY TURN OFF | Éclairer les côtés au roulage | ON → deux phares latéraux | phares
landL,landR | i | LAND # (gauche, droite) | Phares d'atterrissage | ON → le phare sort de l'aile et s'allume | phares
nose | i | NOSE | Phare du train avant | TAXI ou T.O → éclaire devant | phares train
= 1 | APU | | Un petit réacteur dans la queue rend l'avion autonome au sol.
apuMaster | b | MASTER SW | Préparer l'APU | ON → la trappe d'air s'ouvre | apu
apuStartBtn | b | START | Démarrer l'APU | ON → AVAIL après environ 1 min | apu bat
= 1 | SIGNS / INT LT | | Consignes et éclairage, réglés pour garder les yeux des pilotes adaptés à la nuit.
belts | i | SEAT BELTS | Consigne « attachez vos ceintures » | ON → panneau allumé et carillon | cabine
nosmk | i | NO SMOKING | Consigne « ne pas fumer » | AUTO → allumé train sorti | cabine | toilettes
emer | i | EMER EXIT LT | Éclairage de secours | ARM → s'allume seul si le courant manque | portes cabine | toilettes
dome | i | DOME | Plafonnier du poste | DIM ou BRT → éclairage | eclairage
annLt | i | ANN LT | Luminosité et essai des voyants | TEST → tous les voyants s'allument | eclairage
= 1 | CARGO / VENTILATION | | Une soute ne se voit pas en vol : la fumée doit être détectée et éteinte à distance.
cargo | b | CARGO SMOKE DISCH | Éteindre un feu de soute | appui (gardé) → le gaz remplit la soute | soute extmot | soute
cargoT | b | CARGO SMOKE TEST | Essayer la détection | appui → voyants SMOKE | soute
cargoHt | b | CARGO HEAT | Chauffer la soute (animaux) | OFF → soute froide | soute
blower,extract | b | VENT # (BLOWER, EXTRACT) | Refroidir les calculateurs | OVRD → air pris sur la climatisation | calc packs | fumee
cabFans | b | CAB FANS | Recirculer l'air de la cabine | OFF → air neuf seulement | cabine packs
= 1 | MAINTENANCE | | Réservé au sol : utile au mécanicien, à ne pas toucher en vol.
ms1,ms2 | b | ENG # MAN START | Démarrer le moteur # à la main | ON → la vanne de démarrage s'ouvre | mot# bleed
n1mode | b | N1 MODE | Forcer le mode N1 | ON → la poussée suit N1 et non l'EPR | mot1 mot2
fadecG1,fadecG2 | b | FADEC GND PWR # | Alimenter le calculateur moteur au sol | ON → contrôle sans démarrer | mot#
blueOvrd | b | BLUE PUMP OVRD | Pression bleue au sol | ON → pompe bleue en marche | hydB
apuAutoEx | b | APU AUTO EXTING | Essai de l'extinction automatique | appui → test | apu
hydLeak | b | LEAK MEASUREMENT | Rechercher une fuite hydraulique | OFF → vannes fermées | hydG
= 2 | MASTER WARN / CAUT | * | Placés devant les yeux : le rouge demande une action immédiate, l'ambre une attention.
mwarn | b | MASTER WARN | Alarme rouge | appui → coupe la sonnerie, l'alarme reste écrite sur l'ECAM | alarme
mcaut | b | MASTER CAUT | Alerte ambre | appui → coupe le carillon | alarme
sspri | v | SIDE STICK PRIORITY | Dire quel mini-manche commande | rouge → l'autre pilote a pris la priorité | calc
chrono | b | CHRONO | Chronomètre sur l'écran de navigation | appui → départ, arrêt, remise à zéro | ecrans
= 2 | EFIS | * | Chaque pilote règle ses propres écrans, sans gêner l'autre.
baro | r | QNH / STD | Pression de référence de l'altimètre | tirer → STD (1013) ; pousser → QNH | sondes ecrans
fd | b | FD | Barres du directeur de vol | ON → elles montrent l'assiette à prendre | ecrans calc
ls | b | LS | Échelles d'approche ILS | ON → axe et plan apparaissent | antennes ecrans
ndmode | r | ND MODE (LS, VOR, NAV, ARC, PLAN) | Présentation de la carte | ARC → secteur de 90° devant l'avion | ecrans fms
ndrange | r | ND RANGE | Échelle de la carte (10 à 320 NM) | tourner → la carte s'agrandit | ecrans
ndopt | b | CSTR WPT VOR.D NDB ARPT | Ajouter des repères sur la carte | appui → les symboles choisis | ecrans fms
adfvor | i | ADF / VOR 1 et 2 | Aiguilles des balises | VOR → l'aiguille pointe la balise | antennes ecrans
= 2 | FCU (pilote automatique) | | Le pilote choisit QUOI faire, l'automatisme s'occupe du COMMENT.
fspd | r | SPD / MACH | Vitesse choisie | tirer → vitesse affichée ; pousser → gérée par le plan de vol | mot1 mot2 fms
fhdg | r | HDG / TRK | Cap ou route | tirer → suit le cap affiché ; pousser → suit le plan de vol | ailerons fms
falt | r | ALT | Altitude à atteindre | tirer → montée ou descente directe ; pousser → gérée | profondeur | altitude
fvs | r | V/S / FPA | Vitesse verticale ou angle | tirer → applique la valeur ; pousser → palier | profondeur | vs148
ftrk | b | HDG-V/S / TRK-FPA | Changer de couple d'unités | appui → passe à route et angle | ecrans | vs148
fap1,fap2 | b | AP # | Pilote automatique # | ON → il tient les gouvernes | calc ailerons profondeur
fathr | b | A/THR | Poussée automatique | ON → les moteurs suivent la vitesse voulue | mot1 mot2
floc | b | LOC | Suivre l'axe de piste | ON → capture l'alignement | antennes ailerons
fappr | b | APPR | Suivre l'axe et le plan | ON → approche automatique | antennes profondeur ailerons
fexped | b | EXPED | Changer d'altitude au plus vite | ON → vitesse de meilleure pente | profondeur mot1
= 3 | ÉCRANS DU PILOTE | * | Tout ce qui sert à voler tient dans un seul regard : attitude, vitesse, altitude, cap.
pfd | e | PFD (écran de vol principal) | Attitude, vitesse, altitude, cap, modes du pilote automatique | on le lit ; la luminosité se règle à côté | ecrans irs sondes | horizon
nd | e | ND (écran de navigation) | Route, balises, météo, relief, autres avions | réglé par l'EFIS | ecrans fms radar | taws
= 3 | ÉCRANS CENTRAUX | | L'avion explique lui-même la panne et la liste d'actions.
ewd | e | E/WD (ECAM haut) | Moteurs, carburant, volets, alarmes et actions à faire | se lit de haut en bas | mot1 mot2 volets alarme
sd | e | SD (ECAM bas) | Schéma des circuits | page automatique ou choisie sur l'ECP | reseau hydG reservoir
isis | e | ISIS (instrument de secours) | Attitude, vitesse et altitude si tout le reste s'éteint | toujours alimenté par la batterie | sondes bat | horizon
clock | e | CLOCK | Heure UTC et temps de vol | CHR, ET, GPS | ecrans
= 3 | COMMANDES DE VOL | * | Les mains et les pieds : le mini-manche demande un mouvement, il ne tire aucun câble.
stick | c | SIDE STICK (mini-manche) | Tangage et roulis | tirer → le nez monte ; à gauche → l'avion s'incline à gauche | ailerons profondeur calc
stickpb | b | Poussoir rouge du manche | Couper le pilote automatique ou prendre la priorité | appui → AP coupé | calc
pedals | c | PALONNIERS | Gouverne de direction en vol, roulette au sol | pied droit → le nez va à droite | derive roulette | rudder
brakes | c | FREINS (haut des palonniers) | Freiner les roues | appui des deux pieds → freinage | freins
= 3 | TRAIN ET FREINAGE | | Le levier a la forme d'une roue : on le reconnaît sans le regarder.
gearL | l | LDG GEAR (levier de train) | Sortir ou rentrer le train | UP → les trappes s'ouvrent, le train rentre en 10 s environ | train hydG
gearlt | v | LDG GEAR (voyants) | Position de chaque jambe | 3 triangles verts → sorti et verrouillé | train
abrk | b | AUTO BRK LO / MED / MAX | Freinage automatique | MAX → freine seul si le décollage est interrompu | freins spoilers | freinage
askid | i | A/SKID & N/W STRG | Antiblocage et direction de la roulette | OFF → freinage sans antiblocage | freins roulette
brkFan | b | BRK FAN | Ventiler les freins | ON → ils refroidissent | freins
terrL,terrR | b | TERR ON ND | Afficher le relief sur la carte | ON → relief en vert, jaune, rouge | ecrans ra | taws
gsInh | b | GPWS G/S | Couper l'alarme du plan ou l'essayer | appui → silence | ra
brkind | v | ACCU / BRAKES | Pression de secours des freins | aiguille → réserve de freinage | freins hydY
= 3 | GRAVITÉ ET PORTE | | Si l'hydraulique manque, le poids du train suffit à le faire descendre.
grav | l | GRAVITY GEAR EXTN | Sortir le train par gravité | 3 tours de manivelle → les verrous s'ouvrent | train
= 4 | CONSOLE LATÉRALE | * | Ce que chaque pilote atteint sans se lever, du côté de sa fenêtre.
tiller | c | STEERING (volant de roulette) | Diriger l'avion au roulage | tourner → la roue avant pivote jusqu'à 75° | roulette
oxmask | e | MASQUE À OXYGÈNE | Respirer en 5 secondes, une seule main | pincer → les sangles se gonflent, relâcher → elles serrent | bouteille | masques
efb | e | EFB / tablette | Cartes, performances, documents | toucher → la carte s'ouvre | ecrans
handmic | b | MICRO À MAIN | Parler si le casque tombe en panne | appui → émission radio | antennes
window | l | FENÊTRE COULISSANTE | Aérer au sol, évacuer | manivelle → la vitre recule | vitres
sidelt,consL | r | CONSOLE LT / MAP LT # (gauche, droite) | Éclairage de la console et de la carte | tourner → intensité | eclairage
xfrL,xfrR | b | PFD / ND XFR # (gauche, droit) | Échanger les deux écrans | appui → le PFD passe sur l'autre écran | ecrans
= 5 | MCDU | | Le clavier du calculateur de vol : on y entre la route, le poids et les vitesses avant le départ.
mcdu1,mcdu2 | e | MCDU # | Écrire et lire le plan de vol et les performances | touches de ligne → envoient le texte tapé dans la case voisine | fms
= 5 | SWITCHING | | Si une source tombe en panne, on branche l'écran sur une autre.
attHdg | r | ATT HDG | Source d'attitude et de cap | CAPT 3 → le commandant prend la centrale 3 | irs ecrans
airData | r | AIR DATA | Source de vitesse et d'altitude | CAPT 3 → sonde et centrale 3 | sondes irs | pitot
eisDmc | r | EIS DMC | Calculateur d'affichage | CAPT 3 → calculateur 3 | ecrans
ecamNd | r | ECAM / ND XFR | Mettre l'ECAM sur un écran de navigation | CAPT → l'ECAM bas passe à gauche | ecrans
= 5 | ECP (ECAM) | | Un bouton par circuit : on cherche la panne dans l'ordre.
ecpg | b | ENG BLEED PRESS ELEC HYD FUEL APU COND DOOR WHEEL F/CTL | Appeler la page d'un circuit | appui → le schéma apparaît sur le SD | ecrans
toconf | b | T.O CONFIG | Vérifier l'avion avant le décollage | appui → « T.O CONFIG NORMAL » si tout est réglé | volets spoilers freins | toconfig
clr,rcl,sts | b | # (CLR, RCL, STS) | Effacer, rappeler, voir l'état | appui → la liste avance | ecrans
emercanc | b | EMER CANC | Couper une alarme fausse | appui → silence | alarme
= 5 | RMP (radios) | | Deux fréquences : l'active sert, l'autre est prête. On ne perd jamais le contact pendant le réglage.
rmp1,rmp2 | e | RMP # | Régler VHF et HF | touche ↔ → la fréquence préparée devient active | antennes
rmpnav | b | NAV (gardé) | Régler les balises à la main | appui → secours des moyens radio | antennes
acp | b | ACP (panneau audio) | Choisir la radio écoutée et utilisée | CALL → on parle sur VHF 1 | antennes
= 5 | ATC / TCAS / WXR | | Voir les autres avions, être vu, et voir la pluie.
xpdr | e | ATC (transpondeur) | Répondre au radar avec un code | code à 4 chiffres → l'étiquette apparaît chez le contrôleur | transpondeur | collision
tcas | i | TCAS | Alerte de collision entre avions | TA/RA → ordre de monter ou descendre | transpondeur antennes | tcas
wxSys | i | WXR SYS | Radar météo | 1 → l'antenne du nez balaie | radar
wxMode | r | WXR MODE | Type d'image radar | WX+T → pluie et turbulence | radar
pws | i | PWS | Détection du cisaillement devant l'avion | AUTO → alerte sous 2 300 ft | radar | windshear
wxtilt | r | TILT / GAIN | Orienter l'antenne | tourner → on vise plus haut ou plus bas | radar
= 5 | MANETTES ET MOTEURS | | Des crans : la main sent la position sans la regarder.
thrSel | l | THRUST LEVERS (manettes de poussée) | Demander la poussée | TOGA → plein gaz ; CL → poussée automatique ; IDLE → ralenti | mot1 mot2
revers | l | REVERSE (inverseurs) | Freiner avec le souffle des moteurs | tirer → les portes s'ouvrent, l'air part vers l'avant | inverseurs | inverseur
adisc | b | A/THR DISC | Couper la poussée automatique | appui → la main reprend les moteurs | mot1
engMode | r | ENG MODE CRANK / NORM / IGN | Démarrage et allumage | IGN START → la séquence se prépare | mot1 mot2 bleed
master1,master2 | l | ENG MASTER # | Ouvrir le carburant du moteur # | ON → démarrage automatique ; OFF → arrêt | mot# vanne
ptrim | c | PITCH TRIM (roues) | Régler le plan horizontal | tourner → le plan pivote | stab | trim
= 5 | VOLETS, FREINS, PORTE | | Leviers de formes différentes, éloignés les uns des autres, pour ne pas les confondre.
flapL | l | FLAPS 0 1 2 3 FULL | Sortir becs et volets | 1 → l'aile porte plus à basse vitesse | volets becs hydG | toconfig
spdbrk | l | SPEED BRAKE | Freiner en l'air, coller l'avion au sol | tirer → les panneaux se lèvent ; relever → armé | spoilers | spoilers
pbrake | l | PARKING BRK | Frein de parc | ON → pression gardée sur les roues | freins hydY
door | i | COCKPIT DOOR | Verrouiller la porte du poste | LOCK → interdit l'entrée | porteposte | porte
rTrim | r | RUD TRIM | Régler la dérive | tourner → compense un moteur arrêté | derive
rTrimR | b | RUD TRIM RESET | Remettre la dérive à zéro | appui → retour au neutre | derive
print | b | PRINTER | Imprimer messages et clairances | appui → le papier sort | ecrans
`;
export const A330 = { sans: ['fac1', 'fac2', 'idg1x', 'ditchx'], renomme: { elac1: ['PRIM 1', 'Calculateur principal des gouvernes'], elac2: ['PRIM 2', 'Calculateur principal des gouvernes'], sec3: ['PRIM 3', 'Calculateur principal des gouvernes'], hydB: ['BLUE ENG 1 PUMP', 'Pompe bleue entraînée par le moteur 1'] }, plus: `
= 1 | FUEL (A330) | | Un réservoir dans l'empennage sert à centrer l'avion : moins de traînée, moins de carburant.
ttk | b | T TANK MODE | Transfert vers le réservoir d'empennage | FWD → le carburant revient vers l'avant | reservoir stab | carburant
outr | b | OUTR TK XFR | Transférer les réservoirs d'extrémité | ON → ils se vident vers l'intérieur | reservoir
= 1 | COMMANDES DE VOL (A330) | | 
turbd | b | TURB DAMP | Amortir les secousses de la voilure | OFF → amortissement coupé | calc derive
` };
export const A350 = { sans: ['fac1', 'fac2', 'hydB', 'hydYe', 'ptu', 'ratManH', 'blueOvrd', 'mcdu1', 'mcdu2', 'isis', 'ewd', 'sd', 'pfd', 'nd', 'idg1', 'idg2', 'rmp1', 'rmp2'], renomme: { elac1: ['PRIM 1', 'Calculateur principal des gouvernes'], elac2: ['PRIM 2', 'Calculateur principal des gouvernes'], sec3: ['PRIM 3', 'Calculateur principal des gouvernes'] }, plus: `
= 3 | GRANDS ÉCRANS (A350) | | Six grands écrans identiques : si l'un tombe en panne, son contenu passe sur un autre.
pfd | e | PFD (écran de vol) | Attitude, vitesse, altitude, cap et modes | se lit en continu | ecrans irs sondes | horizon
nd | e | ND + VD (navigation et coupe verticale) | Route vue de dessus et profil du relief | réglé par l'EFIS | ecrans fms radar | taws
ois | e | OIS (système d'information de bord) | Cartes, performances, manuels sur l'écran extérieur | souris KCCU → ouvre un document | ecrans
ewd | e | WD (alarmes) + EWD (moteurs) | Moteurs, alarmes et actions à faire | se lit de haut en bas | mot1 mot2 alarme
sd | e | SD (circuits) | Schéma des circuits sous l'écran central | page automatique ou choisie | reseau hydG
mfd | e | MFD (FMS) | Le calculateur de vol : route, poids, vitesses | KCCU → on clique dans les cases | fms
isis | e | ISIS (secours) | Attitude, vitesse et altitude de secours | alimenté par la batterie | sondes bat | horizon
= 5 | KCCU | * | Un clavier et une boule : on écrit dans l'avion comme sur un ordinateur.
kccu | c | KCCU (clavier et curseur) | Déplacer le curseur et saisir dans le MFD et l'OIS | clic → la case devient active | fms ecrans
= 5 | RMP (A350) | * | Radio, audio et transpondeur réunis sur un écran.
rmp1 | e | RMP | VHF, HF, téléphone et transpondeur | touche → la fréquence préparée devient active | antennes transpondeur
` };
