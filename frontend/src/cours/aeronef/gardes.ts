// CE QU'IL NE FAUT PAS FAIRE, commande par commande (demande de l'auteur, 28/12/2026 08:23 : encadré rouge « ne s'utilise pas à telle étape », « que se passerait-il si… », « mais si c'était possible ? »).
// Une ligne = une FONCTION, valable pour toutes les commandes qui la remplissent, sur tous les appareils (règle « 10/1_proj_exc_chs_spec »). La même table sert à comparer deux appareils :
// deux commandes de la même ligne font le même travail, même si leur nom ou leur place change.
//   clé | commandes (« * » en fin = toutes celles qui commencent ainsi) | appareils (« - » = tous) | quand ne pas y toucher | si on le fait quand même | protection | suite possible | niveau
// Protection : B = l'appareil l'empêche ; G = un cache ou un double geste ralentit la main ; P = rien ne l'empêche, seule la procédure protège.
// Niveau : 0 gênant, 1 sérieux, 2 dangereux. Principes généraux publics [RÉFÉRENCÉ] ; le détail exact dépend de la version de l'appareil et de la compagnie [À CONFIRMER].
const T = `
inertie | ir1 ir2 ir3 adiru | a320 a330 a350 b777 | En vol, et au sol dès que l'appareil bouge pendant l'alignement | La centrale perd sa position ou son alignement | P Aucun blocage sur un sélecteur Airbus ; le 777 ignore l'arrêt en vol | L'attitude et le cap disparaissent des écrans qui dépendaient de cette centrale | 2
ahrs | ir1 | lj60 | En vol | L'écran de vol de ce côté perd l'attitude et le cap | P Aucun blocage | Il faut voler avec l'autre côté ou l'instrument de secours | 2
irpb | irpb* adr* | - | En vol normal, sans panne annoncée | Une source de vitesse, d'altitude ou d'attitude est retirée | P Aucun blocage : la check-list dit laquelle couper | Couper la bonne source au lieu de la fausse laisse la fausse seule | 2
adidata | adiData adiSys | - | Pendant un moment chargé (décollage, finale) | Seul l'afficheur change | P Aucun blocage | On perd du temps à lire une donnée inutile | 0
calcvol | elac* sec1 sec2 sec3 fac* pfcd | - | En vol, sauf demande de la check-list | Un calculateur de vol s'arrête, un autre prend le relais | G Sur le 777, la coupure est sous cache | Plusieurs coupures : les protections disparaissent, l'avion passe en commande directe | 2
poussdiss | thrasym | - | Au décollage et en vol | L'avion ne corrige plus seul un moteur arrêté | P Aucun blocage | Embardée à contrer au pied, tout de suite | 1
evac | evacCmd bevac | - | Tant que l'avion roule ou vole | L'alarme d'évacuation sonne dans la cabine | G Sous cache | Des passagers se lèvent et ouvrent une issue alors que les moteurs tournent | 2
evachorn | evacHorn evacSel | - | Pendant une vraie évacuation, avant que l'ordre soit entendu | La sonnerie du poste se tait, celle de la cabine continue | P Aucun blocage | L'équipage croit l'évacuation finie | 1
eolienne | ratMan ratManH brat | - | En vol normal | Une petite hélice sort sous l'avion et y reste | G Sous cache | Bruit, traînée ; seule la maintenance peut la ranger, au sol | 1
gensecours | emerTest gen1line | - | En vol sans fumée ni panne électrique | Une partie du réseau électrique est coupée ou essayée | G Sous cache | Des écrans s'éteignent au mauvais moment | 1
gpws | gpwsSys gpwsGs gpwsFlap gpwsF3 gpwsTerr gsInh bgpws taws | - | En approche et près du relief, sauf procédure écrite | L'alarme de sol ne parle plus | P Aucun blocage | L'avion descend vers le sol sans être prévenu : c'est ainsi que des avions en bon état ont percuté une montagne | 2
enregistreur | rcdr cvrErase cvrTest bcvr | - | Après un incident : ne rien effacer | L'effacement des voix ne marche qu'au sol, frein de parc serré | B Bloqué en vol | L'enquête perd les dernières paroles de l'équipage | 1
masquespax | oxyMask bpaxoxy paxOxy | - | En vol normal | Les masques tombent dans toute la cabine | G Sous cache | L'oxygène chimique d'un siège ne sert qu'une fois : l'avion doit descendre et rentrer | 1
oxyequip | oxy crewOxy oxmask obogs | - | Ne jamais fermer en vol | Plus d'oxygène dans le masque du pilote | P Aucun blocage | Cabine dépressurisée à 35 000 ft : 30 à 60 secondes de conscience utile | 2
appels | callMech callFwd callAft callEmer bservint handmic ptt acp bobs | - | Pendant qu'un contrôleur parle, ou pour bavarder sous 10 000 ft | Un message est couvert | P Aucun blocage | Une clairance n'est pas entendue | 1
essuie | wiperL wiperR bwiper | - | Sur pare-brise sec, et au-dessus de la vitesse limite | Les balais rayent la vitre ou s'abîment | P Aucun blocage | Mauvaise vue de la piste sous la pluie suivante | 0
antipluie | rainL rainR | - | Sur pare-brise sec | Le produit colle et brouille la vue | P Aucun blocage | On ne voit plus la piste de ce côté | 1
feumoteur | fire1 fire2 bfire1 bfire2 | - | Sur un moteur sain | Le moteur est isolé : carburant, air, hydraulique et électricité coupés | G Cache ou poignée à tirer | Se tromper de moteur : celui qui marchait s'arrête aussi. On identifie à deux, à voix haute | 2
agent | ag11 ag12 ag21 ag22 agA ag1 ag2 | - | Avant d'avoir isolé le moteur en feu | L'extincteur se vide une seule fois | B Sur Airbus, le poussoir n'est armé qu'après la poignée feu | Plus rien pour un vrai feu | 2
testfeu | fireT1 fireT2 fireTA bfiretest cargoT apuAutoEx | - | En vol, sauf demande | Toutes les alarmes de feu sonnent | P Aucun blocage | L'équipage traite un feu qui n'existe pas | 1
feuapu | fireA bapufire | - | Quand l'APU est le seul à donner du courant | L'APU s'arrête et sa vanne de carburant se ferme | G Sous cache | Au sol sans prise de parc : l'avion s'éteint | 1
hydromot | hydG hydY hydB hydPL hydPR hyd1 hyd2 bhydeng | - | En vol, sauf demande de la check-list | La pression de ce circuit tombe | P Aucun blocage | Des gouvernes, le train ou les freins perdent une de leurs sources de force | 2
hydelec | hydYe blueOvrd bhydelec bhyddem auxHyd | - | Au sol sans prévenir : quelqu'un peut avoir la main dans une trappe | Un circuit monte en pression, des gouvernes bougent | P Aucun blocage : on demande d'abord au mécanicien | Une personne blessée par une gouverne ou une trappe | 2
hydhelico | hydcut hydTest hyd | h125 r44 | En vol, sauf panne hydraulique et à la vitesse prévue | L'assistance disparaît : le manche devient lourd | P Aucun blocage en vol sur ces appareils | Les efforts surprennent le pilote, l'appareil peut partir en roulis | 2
ptu | ptu | - | En vol, sauf fuite annoncée | Le vert et le jaune ne s'aident plus | P Aucun blocage | Une panne de pompe retire tout un circuit | 1
fuite | hydLeak | - | En vol | Le circuit des gouvernes serait isolé | B Actif au sol seulement | Commandes de vol privées de pression | 2
pompecarb | fpL1 fpL2 fpR1 fpR2 fpC1 fpC2 fMode bfuelfwd bfuelaft bfuelctr stbyPL stbyPR boost1 boost2 fuelPump prime | - | Ne pas couper en vol, sauf fuite ou réservoir vide | Le moteur n'est plus alimenté que par gravité | P Aucun blocage | À haute altitude, il peut s'éteindre | 2
intercom | xfeed bxfeed xflow fusXfer ttk outr | - | S'il y a une fuite de carburant | Les deux côtés sont reliés | P Aucun blocage : chercher la fuite AVANT d'ouvrir | Le bon réservoir se vide par la fuite : c'est arrivé au vol Air Transat 236, en 2001 | 2
delestage | bjett | - | Tant que l'atterrissage immédiat est plus sûr, et bas au-dessus des villes | Le carburant est vidé dans l'air | G Sous cache, deux gestes | Vidage involontaire : plus assez pour rejoindre la destination | 2
batterie | bat1 bat2 bbat batt1 batt2 bstby stbyPwr elec | - | En vol, et tant que les moteurs tournent | La réserve de secours est débranchée | P Aucun blocage | Si les générateurs lâchent ensuite, tous les écrans s'éteignent | 2
alternateur | gen1 gen2 bgen1 bgen2 genL genR alt1 apuGen bapugen bbackup inv1 inv2 | - | En vol, sauf panne à traiter | Une source de courant est retirée | P Aucun blocage | Il ne reste qu'une source, puis la batterie : le temps est compté | 1
desaccoupl | idg1 idg2 bdrive1 bdrive2 | - | En vol, sauf surchauffe annoncée ; jamais moteur arrêté | L'alternateur est séparé du moteur, sans retour possible en vol | G Sous cache | Perdu jusqu'à l'atterrissage : seule la maintenance le remet, au sol | 2
liaisonelec | btie acEss bbustie emerBus ext extPwr bext | - | Ne pas débrancher la prise de parc avant qu'une autre source soit prête | L'avion peut s'éteindre au sol | B En vol, la prise de parc n'est pas branchée : sans effet | Alignement des centrales et saisies perdus : on recommence tout | 0
delestelec | galy comml bcabutil | - | Pendant le service, sans prévenir la cabine | Offices, prises et écrans des passagers s'éteignent | P Aucun blocage | Utile contre une fumée électrique, gênant sinon | 0
avionique | avMaster avion | - | En vol | Écrans et radios s'éteignent d'un coup | P Aucun blocage | Plus de navigation ni de radio | 2
delestheli | emerSw | - | En vol normal | L'électricité non essentielle est coupée | G Protégé | Écrans et radios perdus | 1
climat | pack1 pack2 packFlow bpack hotAir btrim brecirc cabFans airCond cabHeat cabAir vents gasper bheater | - | Ne pas tout couper en croisière | L'air ne se renouvelle plus, la pression de cabine baisse | P Aucun blocage | Cabine qui monte en altitude, masques, descente d'urgence | 1
temperature | tPoste tAvant tArr btemp cargoHt | - | Rien d'interdit ; éviter pendant un moment chargé | La température change en quelques minutes | P Aucun blocage | Passagers ou animaux en soute mal à l'aise | 0
prelevair | bl1 bl2 xbl bbleed bisln pressSrc | - | En vol, sauf fuite d'air chaud annoncée | L'air de ce moteur n'arrive plus | P Aucun blocage | Plus de dégivrage d'aile ni de pression si l'autre côté lâche | 1
airapu | apuBl bapubleed | - | Très haut : l'APU ne peut plus fournir l'air | L'air ne suffit pas | B Fermé tout seul au-dessus de sa limite d'altitude | Démarrage d'un moteur impossible | 0
airdyn | ramAir | - | En croisière | L'air extérieur entre directement | B Sans effet tant que la cabine est sous pression ; et sous cache | Perte de la pression et froid intense si on l'ouvrait vraiment | 2
givre | wingAI engAI* nacL nacR wshld bwingai bengai bwindow | - | L'antigivrage d'aile ne sert pas au sol ; le reste ne se coupe jamais dans le givre | Au sol, le bord d'attaque chauffe sans être refroidi | B Au sol, l'antigivrage d'aile se limite à un court essai sur les avions de ligne | Dans le givre : aile qui ne porte plus, glaçons avalés par le moteur | 2
sondes | probe pitot | - | Ne pas couper dans les nuages | La sonde gèle | P Aucun blocage | La vitesse affichée devient fausse : début de l'accident du vol AF447, en 2009 | 2
temoinglace | iceInd | - | Rien d'interdit | Un petit témoin s'allume | P Aucun blocage | Oublié la nuit, il gêne la vue | 0
pression | manVs cpMode ldgElev boutflow blandalt pressMode | - | En vol, sauf panne de la régulation automatique | La vanne de sortie s'ouvre ou se ferme à la main | G Il faut d'abord passer en manuel | Ouverte en croisière : l'air de la cabine s'échappe en quelques secondes ou minutes | 2
amerrissage | ditch | - | Partout, sauf juste avant un amerrissage | Les ouvertures sous la ligne d'eau se ferment | G Sous cache | Au sol, l'air soufflé gonfle la cabine : les portes ne s'ouvrent plus | 1
eclats | strobe bstrobe recog logo search | - | Au parking et dans le brouillard dense | Les éclats éblouissent le personnel au sol, et le pilote dans le nuage | P Aucun blocage | Éteint sur une piste active : on ne vous voit pas | 1
beacon | beacon bbeacon | - | Ne pas éteindre tant qu'un moteur ou un rotor tourne | Le personnel au sol croit pouvoir approcher | P Aucun blocage | Une personne aspirée par un réacteur ou touchée par une pale | 2
feuxpos | navLt bnav lights | - | Ne pas éteindre la nuit | On ne sait plus dans quel sens va l'appareil | P Aucun blocage | Collision au roulage ou en vol | 1
feuaile | wingLt bwinglt | - | Rien d'interdit | L'aile s'éclaire | P Aucun blocage | Oublié en finale, il éblouit | 0
phares | landL landR nose taxiL blanding btaxi rwyTo | - | Vers un équipage qui arrive en face, au roulage | L'autre équipage est ébloui plusieurs secondes | P Aucun blocage | Éteint au décollage : oiseaux et trafic vous voient moins | 1
apu | apuMaster bapu apum | - | Ne pas éteindre avant qu'une autre source soit branchée | Plus de courant ni d'air au sol | P Aucun blocage | L'avion s'éteint, il faut tout recommencer | 1
apudem | apuStartBtn | - | Sans MASTER SW, ou plusieurs essais de suite | Rien ne démarre | B Attend que l'APU soit prêt ; le démarreur a un temps de repos | Démarreur trop chaud | 0
ceintures | belts bbelts | - | Ne pas éteindre dans les turbulences, au roulage, au décollage ni à l'atterrissage | Les passagers se lèvent | P Aucun blocage | Personnes projetées au plafond dans une secousse | 2
tabac | nosmk bnosmk | - | Ne pas éteindre : fumer est interdit | La consigne disparaît | P Aucun blocage | Risque de feu dans les toilettes | 1
issues | emer bemerlt | - | Ne pas laisser sur OFF avec des passagers à bord | Le chemin lumineux ne s'allumera pas tout seul | P Une alerte le rappelle sur les avions de ligne | Évacuation dans le noir | 2
lumposte | dome annLt sidelt consL bdome bstorm bmaplt flood mapLt panelLt radioLt | - | Pleine lumière en finale de nuit | L'œil perd son adaptation à l'obscurité | P Aucun blocage | Il faut plusieurs minutes pour bien revoir dehors | 1
lumposte | map | lj60 | Pleine lumière en finale de nuit | L'œil perd son adaptation à l'obscurité | P Aucun blocage | Il faut plusieurs minutes pour bien revoir dehors | 1
feusoute | cargo bcargo | - | Sans alarme de fumée en soute | Le gaz extincteur se vide | G Sous cache | Dangereux pour un animal ou une personne dans la soute ; plus rien pour un vrai feu | 2
ventil | blower extract bequip | - | En vol, sauf fumée | Les calculateurs chauffent | P Une alarme prévient | Des écrans s'arrêtent un par un | 1
demman | ms1 ms2 n1mode bautost beec fadecG* | - | En vol normal | Le calculateur ne surveille plus le démarrage ou change de loi | G Sous cache pour plusieurs | Température trop haute, turbine abîmée | 1
alarme | mwarn mcaut bmaster annun warn glare lowrpm engout | - | Ne jamais éteindre avant d'avoir lu | Le son s'arrête, la panne reste | P Aucun blocage | On oublie une panne qu'on n'a pas lue | 2
priorite | sspri stickpb yap bdiseng | - | Quand l'autre pilote pilote, sans l'annoncer | Le pilote automatique se coupe ou un manche prend la main | P Une voix l'annonce | Deux pilotes agissent en sens contraire, ou personne ne pilote | 2
chrono | chrono clock bclock | - | Rien d'interdit | L'heure ou la durée change | P Aucun blocage | Temps d'attente ou d'approche faux | 0
altibaro | baro bbaro dcp altim bmins | - | Ne pas oublier de changer de référence en passant la transition | L'altitude affichée est fausse | P L'autre pilote compare | 1 hPa d'erreur = environ 28 ft ; 30 hPa = plus de 800 ft trop bas | 2
directeur | fd bfd ls bloc floc fappr | - | Ne pas armer l'approche sur la mauvaise fréquence ou trop tôt | L'avion peut suivre un faux signal | P Contrôle de l'indicatif de la balise | Descente au mauvais endroit | 2
carte | ndmode ndrange ndopt adfvor bndmode bndrange bndopt bvorl terrL terrR | - | Pendant le décollage et la courte finale | La carte change | P Aucun blocage | Relief ou météo caché par un mauvais réglage | 1
pavitesse | fspd bspd | - | Ne pas afficher une vitesse sous la limite basse | L'avion ralentit ou accélère | B Les Airbus et le 777 gardent une marge avant le décrochage | Sans cette marge, l'aile décroche | 2
pacap | fhdg bhdg lhdg ftrk | - | Sans clairance du contrôleur | L'avion vire tout de suite | P Aucun blocage | Vers un autre avion ou un relief | 2
paalt | falt balt lalt | - | Sans l'avoir répété et vérifié à deux | L'avion part vers la mauvaise altitude | P L'autre pilote relit la valeur | Collision évitée de peu : le TCAS crie | 2
pavario | fvs bvs fexped | - | Près du sol, et avec une forte valeur en montée haute altitude | L'avion tient le vario demandé en perdant de la vitesse | P Une alarme de vitesse prévient | Sortie du domaine de vol | 2
pilauto | fap1 fap2 bap1 bap2 apeng afcs | - | Juste après le décollage, sous la hauteur minimale | Il pilote avec les valeurs affichées, bonnes ou fausses | B Refuse de s'engager au sol sur les avions de ligne | Avion mal réglé qui part tout seul dans la mauvaise direction | 1
autopouss | fathr batarm bat adisc batdisc | - | Sans l'annoncer, en approche | La poussée ne suit plus la vitesse | P Un message prévient | Vitesse qui baisse sans que personne regarde : accident du vol Asiana 214, en 2013 | 2
navauto | blnav lnav | - | Sans avoir vérifié la route dans le calculateur | L'avion suit la route entrée, même fausse | P Aucun blocage | Mauvaise vallée, mauvais point | 2
yaw | yd | - | En croisière haute | L'avion se met à serpenter | P Aucun blocage | Oscillations fatigantes, parfois difficiles à arrêter | 1
ecranvol | pfd ai hud isis isfd stbyh secours asi tc | - | Ne pas le quitter des yeux plus de quelques secondes en pilotage manuel | On ne voit pas l'avion s'incliner | P L'alarme d'inclinaison existe sur les avions de ligne | Perte de contrôle dans les nuages | 2
ecrannav | nd htm cdi dg compas ois | - | Ne pas voler avec une carte non vérifiée | On suit un trait qui n'est pas la bonne route | P Aucun blocage | Relief ou zone interdite | 1
ecranmot | ewd eicas engi vemd tach trq nr map oil egt carbt eng6 vsi latg | - | Ne pas l'ignorer au décollage | Une limite est dépassée sans être vue | P Alarmes sonores sur la plupart des appareils | Moteur, turbine ou rotor abîmé | 2
ecransys | sd mfd bdsp ecpg latd frontp fuelq amm vac | - | Ne pas afficher une page inutile pendant une panne | La bonne page est cachée | P Sur les avions de ligne, la page utile revient seule | Diagnostic trop lent | 1
manche | stick yoke cyclic | - | Pas de grand coup au sol par vent fort, ni en vol à grande vitesse | L'appareil bouge aussitôt | B Les Airbus et le Rafale limitent la demande ; un volant à câbles ou un hélicoptère, non | Efforts trop forts sur la structure, ou queue qui touche le sol | 2
collectif | collective | - | Ne pas le lever d'un coup | Les pales freinent, le rotor ralentit | P Alarme de tours bas | Rotor trop lent : l'hélicoptère ne porte plus | 2
gazhelico | twist gov | - | Ne pas réduire en vol, sauf exercice d'autorotation avec un instructeur | La turbine ou le moteur ne tient plus le rotor | P Alarme de tours bas | Descente immédiate, il reste 1 à 2 secondes pour baisser le collectif | 2
palonnier | pedals | - | Pas de grands coups alternés en vol, à aucune vitesse | La dérive reçoit des efforts énormes | B Course limitée quand la vitesse augmente, sur les avions de ligne | La dérive peut casser : vol American 587, en 2001 | 2
freins | brakes | - | Pieds à plat sur les freins au décollage ou au toucher | Les roues freinent déjà | B L'antidérapage protège les pneus des avions de ligne | Pneus éclatés, sortie de piste | 1
trainlev | gearL | - | Au sol ; et au-dessus de la vitesse limite du train | Au sol, le levier ne se lève pas | B Verrouillé au sol, amortisseurs comprimés, sur les avions de ligne | S'il rentrait : l'avion tomberait sur ses moteurs. En vol trop rapide : trappes arrachées | 2
trainvoy | gearlt | - | Ne pas atterrir sans les avoir lus | On se pose avec une jambe non verrouillée | P Une alarme prévient en approche | Jambe qui s'efface au toucher | 2
trainsec | grav baltgear abl blow | - | En vol normal | Le train tombe par son poids et ne se rentre plus | G Sous cache ou manivelle | Vol à vitesse réduite, plus de carburant consommé | 1
freinauto | abrk askid antiskid brkFan brkind | - | Ne pas couper l'antidérapage | Les roues peuvent se bloquer | P Aucun blocage | Pneus éclatés, distance d'arrêt plus longue | 2
roulette | tiller | - | À grande vitesse au sol | La roue avant tourne trop | B Son effet diminue quand la vitesse augmente, sur les avions de ligne | Dérapage, sortie de piste | 2
fenetre | window | - | En vol, cabine sous pression | Elle ne bouge pas | B La différence de pression la plaque contre son cadre | Si elle cédait : air expulsé, objets et papiers aspirés. En 1990, un pare-brise du vol British Airways 5390 est parti et le commandant a été à moitié aspiré | 2
porteheli | door canopy | h125 r44 s76 rafale | En vol, sauf évacuation | Le système de largage sépare la porte ou la verrière | G Poignée protégée | Elle peut heurter le rotor arrière ou la dérive | 2
porteposte | door bdoor | a320 a330 a350 b777 | Ne pas ouvrir sans avoir reconnu la personne | La porte se déverrouille | P On regarde d'abord par la caméra ou le judas | Un inconnu entre dans le poste | 2
documents | efb print bprinter | - | Pas de tablette pendant le décollage ni la finale | Les yeux quittent les écrans | P Aucun blocage | Une dérive passe inaperçue | 1
commute | xfrL xfrR attHdg airData eisDmc ecamNd binstsrc altstat | - | En vol normal, sans panne | L'écran prend une autre source | P Aucun blocage | Les deux pilotes regardent la même source : plus de comparaison possible | 1
fms | mcdu1 mcdu2 cdu1 cdu2 cdu3 kccu mfd fms1 fms2 gps | a320 a330 a350 b777 lj60 c172 h125 s76 | Pas de longue saisie au roulage, au décollage ni en finale | Un pilote a la tête baissée | P L'autre pilote garde la surveillance | Un chiffre faux (masse, vitesse) : l'avion peut ne pas décoller avant la fin de piste | 2
config | toconf | - | Rien d'interdit : à faire avant l'alignement | L'avion vérifie volets, freins, compensateur | P Aucun blocage | L'oublier : décoller sans volets | 1
ecamact | clr rcl sts emercanc bacc | - | Ne pas effacer avant que l'autre pilote ait confirmé | Le message disparaît | P Règle : on efface à deux | Une action de panne est sautée | 1
radio | rmp* rtu com1 com2 rmpnav | - | Ne pas quitter une fréquence sans y être invité | Le contrôleur ne vous entend plus | P Aucun blocage | Avion muet : la chasse peut décoller | 1
transpondeur | xpdr | - | Ne pas éteindre en vol ; ne pas passer par 7500, 7600 ou 7700 par erreur | Le radar ne vous identifie plus | P Aucun blocage | Une fausse alerte de détournement, ou un avion invisible pour les autres | 2
anticol | tcas | - | Ne pas laisser sur STBY en vol | Plus d'alerte de collision | P Un message le rappelle | Deux avions ne se voient pas : Überlingen, en 2002, montre pourquoi on suit toujours son ordre | 2
radar | wxSys wxMode wxtilt pws wxr | - | Au sol, près de personnes ou d'un camion de carburant | L'antenne émet | P Aucun blocage | En vol, antenne mal réglée : on entre dans l'orage sans le voir | 1
manettes | thrSel thr1 thr2 throttle gaz toga | - | Pas de poussée au parking ; pas de réduction complète juste après le décollage | L'appareil accélère ou ralentit aussitôt | P Alarmes de vitesse | Souffle qui renverse un chariot ; en vol, décrochage près du sol | 2
inverseurs | revers | - | En vol | L'inverseur ne s'ouvre pas | B Exige l'avion au sol et les manettes au ralenti | S'il s'ouvrait en vol : perte de contrôle, comme le vol Lauda Air 004, en 1991 | 2
modemot | engMode ignL crank | - | Ne pas laisser sur démarrage ensuite | L'allumage reste en marche ou le démarreur est sollicité | P Aucun blocage | Pièces usées trop vite | 0
demarreur | start1 start2 bstart1 bstart2 primer | - | Moteur déjà en marche ; plusieurs essais longs à la suite | Le démarreur force ou chauffe | B Coupé automatiquement sur les avions de ligne | Démarreur détruit, début de feu | 1
robinet | master1 master2 fuelsel fuelSO fuelValve fsv1 fsv2 ecl1 ecl2 mixture mag | - | En vol, sauf feu ou panne du bon moteur | Le carburant ou l'allumage est coupé : le moteur s'arrête | G Levier à tirer, cache ou position franche selon l'appareil | Mauvais moteur coupé : TransAsia 235, en 2015. Sur un monomoteur, il faut se poser tout de suite | 2
carbu | carbheat carbH44 | - | À pleine puissance au décollage | L'air chaud retire un peu de puissance | P Aucun blocage | L'oublier par temps humide : le givre étouffe le moteur | 1
compens | ptrim ytrim trimw rtrim rTrim rTrimR bruddtrim baltpitch bstabcut turbd | - | Ne pas le laisser hors de la zone verte avant le décollage | L'appareil tire vers le haut, le bas ou un côté | B Une alarme de configuration sonne au décollage sur les avions de ligne | L'avion se cabre trop tôt ou refuse de décoller | 2
voletslev | flapL | - | Au-dessus de la vitesse limite ; et ne jamais tout rentrer d'un coup près du sol | Les volets forcent, ou l'aile perd de la portance | B Sur plusieurs avions de ligne, un cran bloque ou rentre seul en survitesse | L'avion s'enfonce vers le sol | 2
voletssec | baltflap | - | Tant que la commande normale marche | Les volets bougent lentement, sans protection | G Sous cache | Volets de deux côtés inégaux : roulis | 1
aerofrein | spdbrk | - | Près du sol en approche, et avec une forte poussée | L'aile porte moins, l'avion s'enfonce | B Les Airbus les rentrent quand on demande la pleine poussée | Atterrissage dur, ou montée trop faible : Cali, en 1995 | 2
freinparc | pbrake | - | Ne pas serrer en roulant ni avant de se poser | Les roues se bloquent | P Une alarme prévient au décollage | Pneus éclatés, feu de roue | 2
balise | belt elt | - | Hors détresse et hors essai autorisé | Un signal de détresse part vers les satellites | G Sous cache | Les secours sont envoyés pour rien | 1
disjonct | cb | - | Ne pas réenclencher un disjoncteur qui vient de sauter en vol | Le courant revient dans un circuit en défaut | P Aucun blocage | Fumée, feu électrique | 2
avertdec | stallh | - | Ne jamais ignorer | Le sifflet annonce que l'aile va décrocher | P Rien ne corrige à votre place sur un Cessna | Vrille, mortelle près du sol | 2
freinrotor | rbrake | - | En vol, et tant que le moteur entraîne le rotor | Le rotor est freiné | G Levier à tirer, souvent verrouillé | Transmission en feu, rotor arrêté | 2
embrayage | clutch | - | En vol | Les courroies se détendent | G Interrupteur protégé | Le moteur n'entraîne plus le rotor : autorotation | 2
klaxon | horn | - | Ne pas couper avant le vol | L'alarme de tours bas ne sonne plus | P Un voyant reste allumé | On ne se rend pas compte que le rotor ralentit | 2
regulsec | backup | - | En vol normal | La régulation de secours prend la main | G Protégé | Tours du rotor à tenir soi-même | 1
flotteurs | float | - | À grande vitesse, et hors survol de l'eau | Les flotteurs se gonflent d'un coup | G Sous cache, à armer | L'hélicoptère pique du nez | 2
siege | siege | - | Au parking, avec des mécaniciens autour | Le siège peut partir | G Sécurité à retirer, puis poignée à tirer | Mort de l'occupant ou d'une personne au sol | 2
retro | mirrors | - | Rien d'interdit | On voit derrière | P Aucun blocage | Mal réglés : un avion dans l'angle mort | 0
crosse | hook | - | Sur une piste sans brin, et en vol rapide | La crosse frotte le sol | P Aucun blocage | Étincelles ; oubliée sur le porte-avions, elle n'accroche rien | 2
parachute | chute | - | En vol | La voile s'ouvre derrière l'avion | B Prévu pour se détacher si on le sort trop tôt [À CONFIRMER] | Freinage brutal près du sol | 2
`;
export type Garde = { cle: string; quand: string; si: string; prot: 'B' | 'G' | 'P'; protTxt: string; maisSi: string; niv: number };
type R = Garde & { ids: string[]; acs: string[] | null };
const L: R[] = T.trim().split('\n').map((l) => { const c = l.split('|').map((x) => x.trim()); return { cle: c[0], ids: c[1].split(/\s+/), acs: c[2] === '-' ? null : c[2].split(/\s+/), quand: c[3], si: c[4], prot: c[5][0] as Garde['prot'], protTxt: c[5].slice(1).trim(), maisSi: c[6], niv: +c[7] }; });
const memo = new Map<string, Garde | undefined>();
/** La règle d'une commande : d'abord une ligne propre à l'appareil, sinon la ligne commune. */
export function garde(ac: string, id: string): Garde | undefined {
  const k = ac + ':' + id; if (memo.has(k)) return memo.get(k);
  const ok = (r: R) => r.ids.some((x) => (x.endsWith('*') ? id.startsWith(x.slice(0, -1)) : x === id)), M = L.filter(ok), g = M.find((r) => r.acs?.includes(ac)) || M.find((r) => !r.acs);
  memo.set(k, g); return g;
}
export const PROT = { B: 'L\'appareil l\'empêche', G: 'Protégé par un cache ou un double geste', P: 'Rien ne l\'empêche : seule la procédure protège' } as const;
export const NIV = ['Gênant', 'Sérieux', 'Dangereux'];
/** Exemple de l'auteur : ouvrir une porte en vol. Il n'y a pas de bouton pour cela dans le poste : l'encadré sert d'introduction. */
export const PORTE = {
  q: 'Et si on ouvrait une porte de cabine en plein vol ?',
  bloc: 'En croisière, c\'est impossible. Ce n\'est pas l\'ordinateur qui bloque la porte : c\'est l\'air. La cabine est plus gonflée que le dehors, et cette pression plaque la porte dans son cadre avec une force de plusieurs tonnes.',
  mais: 'Et si elle s\'ouvrait quand même ? L\'air sortirait avec violence : objets et personnes non attachées seraient attirés vers le trou, le froid entrerait, et il resterait moins d\'une minute pour mettre son masque.',
  vrai: 'Près du sol, la pression n\'aide presque plus. Le 26 mai 2023, un passager a ouvert une porte d\'un Airbus A321 d\'Asiana peu avant l\'atterrissage à Daegu. L\'avion s\'est posé ; des passagers ont été légèrement blessés.',
  src: [['Flightradar24, vol Asiana 8124', 'https://www.flightradar24.com/blog/flight-tracking-news/aircraft-incident/asiana-open-door/'], ['FlightGlobal, 26 mai 2023', 'https://www.flightglobal.com/ops-safety/2023/05/asiana-passenger-reportedly-opens-a321-emergency-exit-during-approach-to-daegu/']] as [string, string][],
};
