// « Dans l'ordre réel » : pour chaque phase, les gestes dans l'ordre, avec le document qui donne la valeur.
// Ligne : ids | qui (CDB, OPL, INST…) | geste | document.champ (facultatif) | écran.case (facultatif)
// L'ordre suit le vol guidé du simulateur (mêmes étapes) et la logique publique des procédures [RÉFÉRENCÉ] ; valeurs du vol d'exemple [SIMULÉ / ESTIMÉ].
export type Vol = Record<string, string>;
const V = (o: Vol): Vol => ({ ci: '40', trans: '18 000 ft', altc: '10 000 ft', ...o });
export const VOLS: Record<string, Vol> = {
  /* vol simulé avec escale (26/12/2026) : premier vol, New York → Gander */
  a320: V({ vol: 'CS 320', de: 'KJFK', a: 'CYQX', alt: 'CYYT', deN: 'New York JFK', aN: 'Gander, escale vers Paris (vol simulé)', pdep: '31L', parr: '21', sid: 'départ 31L', fl: 'FL350', mach: '.78', zfw: '57.2', cg: '28.5', bloc: '9.2', tow: '66.2', v1: '135', vr: '138', v2: '143', flap: '1', ths: 'UP 2.1', flex: '45', qnhd: '1016', vent: '300/12', tempd: '8', sq: '4271', fsol: '121.900', ftwr: '119.100', fdep: '135.900', qnha: '1013', ils: 'voir carte', ilsn: 'ILS 21', da: 'voir carte', vapp: '132', flapa: 'FULL', abr: 'MED', alt3: '3 000' }),
  a330: V({ vol: 'CS 330', de: 'LFPO', a: 'FMEE', alt: 'FIMP', deN: 'Paris Orly', aN: 'La Réunion Roland-Garros', pdep: '24', parr: '12', sid: 'départ 24', fl: 'FL350', mach: '.82', zfw: '178.7', cg: '29.0', bloc: '74.7', tow: '252.9', v1: '143', vr: '148', v2: '155', flap: '1', ths: 'UP 4.6', flex: '40', qnhd: '1018', vent: '240/10', tempd: '7', sq: '3215', fsol: '121.700', ftwr: '118.700', fdep: '127.750', qnha: '1015', ils: 'RNP', ilsn: 'RNP 12', da: 'voir carte', vapp: '118', flapa: 'FULL', abr: 'MED', alt3: '3 000', trans: '5 000 ft' }),
  a350: V({ vol: 'CS 350', de: 'LFPG', a: 'FMEE', alt: 'FIMP', deN: 'Paris CDG', aN: 'La Réunion Roland-Garros', pdep: '26R', parr: '12', sid: 'départ 26R', fl: 'FL350', mach: '.85', zfw: '183.1', cg: '30.0', bloc: '75.0', tow: '257.6', v1: '145', vr: '150', v2: '157', flap: '1', ths: 'UP 4.1', flex: '42', qnhd: '1018', vent: '250/12', tempd: '7', sq: '3216', fsol: '121.800', ftwr: '119.250', fdep: '133.375', qnha: '1015', ils: 'RNP', ilsn: 'RNP 12', da: 'voir carte', vapp: '122', flapa: 'FULL', abr: 'MED', alt3: '3 000', trans: '5 000 ft' }),
  b777: V({ vol: 'CS 777', de: 'LFPG', a: 'FMEE', alt: 'FIMP', deN: 'Paris CDG', aN: 'La Réunion Roland-Garros', pdep: '26R', parr: '12', sid: 'départ 26R', fl: 'FL350', mach: '.84', zfw: '220.4', cg: '27.0', bloc: '96.9', tow: '316.4', v1: '161', vr: '167', v2: '173', flap: '15', ths: '4.6', flex: '40', qnhd: '1018', vent: '250/12', tempd: '7', sq: '3217', fsol: '121.800', ftwr: '119.250', fdep: '133.375', qnha: '1015', ils: 'RNP', ilsn: 'RNP 12', da: 'voir carte', vapp: '150', flapa: '30', abr: '2', alt3: '3 000', trans: '5 000 ft' }),
  lj60: V({ vol: 'CS 60', de: 'LFPB', a: 'LFMN', alt: 'LFML', deN: 'Paris Le Bourget', aN: 'Nice', pdep: '25', parr: '04L', sid: 'départ 25', fl: 'FL410', mach: '.76', zfw: '6.8', cg: '22.0', bloc: '3.1', tow: '9.8', v1: '117', vr: '121', v2: '129', flap: '8', ths: 'vert', flex: '—', qnhd: '1017', vent: '240/8', tempd: '9', sq: '2743', fsol: '121.900', ftwr: '119.100', fdep: '133.375', qnha: '1014', ils: '109.95', ilsn: 'ILS 04L', da: '360 ft', vapp: '132', flapa: 'DN', abr: '—', alt3: '3 000', trans: '5 000 ft' }),
  c172: V({ vol: 'F-CSCH', de: 'LFPN', a: 'LFPN', alt: 'LFPX', deN: 'Toussus-le-Noble', aN: 'Toussus-le-Noble', pdep: '25R', parr: '25R', sid: 'tour de piste', fl: '1 500 ft', mach: '—', zfw: '0.86', cg: 'dans la zone', bloc: '0.10', tow: '0.95', v1: '—', vr: '55', v2: '74', flap: '10', ths: 'DÉCOLLAGE', flex: '—', qnhd: '1019', vent: '240/6', tempd: '10', sq: '7000', fsol: '121.850', ftwr: '119.300', fdep: '119.300', qnha: '1019', ils: '—', ilsn: 'à vue 25R', da: '—', vapp: '65', flapa: '30', abr: '—', alt3: '1 500', atisf: '127.475' }),
  h125: V({ vol: 'F-CSHE', de: 'Aire H', a: 'Aire H', alt: 'JFK', deN: 'New York', aN: 'JFK, aire hélicoptères', fl: '1 000 ft', zfw: '1.55', bloc: '0.30', tow: '1.85', cg: 'dans la zone', qnhd: '1016', vent: '300/12', tempd: '8', sq: '1200', ftwr: '119.100', fsol: '121.900', qnha: '1016', vapp: '60' }),
  r44: V({ vol: 'F-CSRO', de: 'Aire H', a: 'Aire H', alt: 'JFK', deN: 'New York', aN: 'JFK, aire hélicoptères', fl: '1 000 ft', zfw: '0.90', bloc: '0.12', tow: '1.02', cg: 'dans la zone', qnhd: '1016', vent: '300/12', tempd: '8', sq: '1200', ftwr: '119.100', fsol: '121.900', qnha: '1016', vapp: '60' }),
  s76: V({ vol: 'F-CSSK', de: 'Aire H', a: 'Aire H', alt: 'JFK', deN: 'New York', aN: 'JFK, aire hélicoptères', fl: '2 000 ft', zfw: '4.10', bloc: '0.70', tow: '4.80', cg: 'dans la zone', qnhd: '1016', vent: '300/12', tempd: '8', sq: '1200', ftwr: '119.100', fsol: '121.900', qnha: '1016', vapp: '70' }),
  rafale: V({ vol: 'RAFALE 01', de: 'LFRJ', a: 'LFRJ', alt: 'LFRB', deN: 'Landivisiau', aN: 'Landivisiau', pdep: '25', parr: '25', fl: '1 500 ft', zfw: '—', bloc: '—', tow: '—', cg: '—', vr: '125', qnhd: '1013', vent: '260/14', tempd: '11', sq: 'attribué', ftwr: 'attribuée', fsol: 'attribuée', qnha: '1013', vapp: '120' }),
};
/** Vol du parcours choisi dans la salle de préparation : ses propres valeurs ; ce qui dépend d'un terrain et n'est pas dans le dossier n'est jamais emprunté au vol d'exemple. */
export const volParcours = (ac: string, d: Vol): Vol => {
  const x = VOLS[ac], v: Vol = { ...x, ...d }, abs = (ks: string[], t: string) => ks.forEach((k) => { if (!(k in d) && k in x) v[k] = t; });
  if (d.de !== x.de) { abs(['fsol', 'ftwr', 'fdep', 'atisf'], 'voir carte'); abs(['pdep'], 'voir ATIS'); abs(['sid'], 'voir carte'); abs(['trans'], 'voir carte'); }
  if (d.a !== x.a) { abs(['ils', 'ilsn', 'da', 'alt3'], 'voir carte'); abs(['parr'], 'voir ATIS'); }
  if (d.de !== x.de || d.a !== x.a) abs(['sq'], 'donné par le contrôle');
  abs(['qnhd', 'vent', 'tempd', 'qnha'], 'voir ATIS'); abs(['flex'], 'à calculer'); abs(['deN'], d.de || ''); abs(['aN'], d.a || '');
  return v;
};
/** Documents : titre, puis lignes [clé, libellé, valeur]. Vol d'exemple : ne pas utiliser en vol réel. */
export type Doc = { t: string; de: string; l: [string, string, string][] };
const u = (x: string, n: string) => (/^([-\d]|VRB)/.test(x || '') ? `${x} ${n}` : x || '—');
export const docs = (v: Vol): Record<string, Doc> => ({
  ofp: { t: 'Plan de vol exploitation (OFP)', de: 'préparé par les opérations', l: [['vol', 'Vol', v.vol], ['route', 'De / vers', `${v.de} / ${v.a}`], ['dega', 'Dégagement', v.alt], ['fl', 'Niveau de croisière', v.fl], ['ci', 'Cost index', v.ci], ['mach', 'Mach de croisière', v.mach || '—'], ['bloc', 'Carburant au parking', u(v.bloc, 't')]] },
  devis: { t: 'Devis de masse et centrage', de: 'signé par le commandant', l: [['zfw', 'Masse sans carburant (ZFW)', u(v.zfw, 't')], ['cg', 'Centrage', /\d/.test(v.cg) ? `${v.cg} %` : v.cg], ['bloc', 'Carburant', u(v.bloc, 't')], ['tow', 'Masse au décollage', u(v.tow, 't')]] },
  perf: { t: 'Carton de décollage', de: 'calculé pour la piste et la météo du jour', l: [['pdep', 'Piste', v.pdep || '—'], ['v1', 'V1 : décision', u(v.v1 || '—', 'kt')], ['vr', 'VR : rotation', u(v.vr || '—', 'kt')], ['v2', v.v1 === '—' ? 'Vitesse de montée' : 'V2 : montée moteur en panne', u(v.v2 || '—', 'kt')], ['flap', 'Volets', v.flap || '—'], ['ths', 'Compensateur', v.ths || '—'], ['flex', 'Température fictive (FLEX)', v.flex && v.flex !== '—' ? u(v.flex, '°C') : '—']] },
  atis: { t: 'ATIS de départ', de: 'écouté à la radio ou reçu par liaison', l: [['pdep', 'Piste en service', v.pdep || 'aire H'], ['vent', 'Vent', u(v.vent, 'kt')], ['temp', 'Température', u(v.tempd, '°C')], ['qnh', 'QNH', u(v.qnhd, 'hPa')]] },
  clr: { t: 'Clairance du contrôle', de: 'notée puis répétée mot à mot', l: [['dest', 'Autorisé vers', v.a], ['sid', 'Départ', v.sid || 'direct'], ['alt', 'Altitude initiale', v.sid && v.fl.startsWith('FL') ? '5 000 ft' : v.fl], ['sq', 'Code transpondeur', v.sq], ['fdep', 'Fréquence suivante', v.fdep || v.ftwr]] },
  freq: { t: 'Carte d\'aérodrome', de: 'dossier de cartes', l: [['fatis', 'ATIS', v.atisf || 'voir carte'], ['fsol', 'Sol', v.fsol], ['ftwr', 'Tour', v.ftwr], ['pdep', 'Piste', v.pdep || 'aire H']] },
  atisa: { t: 'ATIS d\'arrivée', de: 'reçu avant la descente', l: [['parr', 'Piste en service', v.parr || 'aire H'], ['vent', 'Vent', u(v.venta || v.vent, 'kt')], ['qnh', 'QNH', u(v.qnha, 'hPa')]] },
  iac: { t: 'Carte d\'approche', de: 'dossier de cartes', l: [['nom', 'Approche', v.ilsn || 'à vue'], ['ils', 'Fréquence', v.ils || '—'], ['alt', 'Altitude d\'interception', u(v.alt3 || '—', 'ft')], ['da', 'Altitude de décision', v.da || '—']] },
  perfa: { t: 'Carton d\'atterrissage', de: 'calculé avant la descente', l: [['vapp', 'Vitesse d\'approche', u(v.vapp, 'kt')], ['flap', 'Volets', v.flapa || '—'], ['abr', 'Freinage automatique', v.abr || '—']] },
  chk: { t: 'Check-list', de: 'lue par l\'un, vérifiée par l\'autre', l: [['prep', 'Avant démarrage', 'complète'], ['apres', 'Après démarrage', 'complète'], ['avant', 'Avant décollage', 'complète'], ['att', 'Atterrissage', 'complète'], ['park', 'Parking', 'complète'], ['sec', 'Mise en sécurité', 'complète']] },
  log: { t: 'Compte rendu matériel (techlog)', de: 'rempli à la fin du vol', l: [['rest', 'Carburant restant', 'à lire sur la jauge'], ['def', 'Défauts constatés', 'à noter'], ['sig', 'Signature', 'commandant']] },
  manuel: { t: 'Manuel de vol', de: 'à bord de l\'appareil', l: [['lim', 'Limites', 'vérifiées'], ['proc', 'Procédure normale', 'suivie']] },
});
/** Écrans : titre, puis cases [clé, libellé]. La valeur vient du document lié. */
export const ECRANS: Record<string, { t: string; c: [string, string][] }> = {
  inita: { t: 'MCDU · INIT A', c: [['route', 'FROM / TO'], ['alt', 'ALTN'], ['vol', 'FLT NBR'], ['ci', 'COST INDEX'], ['fl', 'CRZ FL']] },
  initb: { t: 'MCDU · INIT B', c: [['zfw', 'ZFW'], ['cg', 'ZFWCG'], ['bloc', 'BLOCK']] },
  perf: { t: 'MCDU · PERF TAKE OFF', c: [['v1', 'V1'], ['vr', 'VR'], ['v2', 'V2'], ['flap', 'FLAPS / THS'], ['flex', 'FLEX TO TEMP']] },
  fpln: { t: 'MCDU · F-PLN DEPARTURE', c: [['piste', 'RWY'], ['sid', 'SID']] },
  arr: { t: 'MCDU · F-PLN ARRIVAL', c: [['app', 'APPR'], ['piste', 'RWY']] },
  perfa: { t: 'MCDU · PERF APPR', c: [['qnh', 'QNH'], ['da', 'BARO / DA'], ['vapp', 'VAPP'], ['flap', 'LDG CONF']] },
  rte: { t: 'CDU · RTE 1', c: [['route', 'ORIGIN / DEST'], ['vol', 'FLT NO'], ['piste', 'RUNWAY']] },
  perfi: { t: 'CDU · PERF INIT', c: [['zfw', 'ZFW'], ['bloc', 'FUEL'], ['ci', 'COST INDEX'], ['fl', 'CRZ ALT'], ['cg', 'CRZ CG']] },
  toref: { t: 'CDU · TAKEOFF REF', c: [['flap', 'FLAPS'], ['v1', 'V1'], ['vr', 'VR'], ['v2', 'V2'], ['flex', 'SEL TEMP']] },
  appref: { t: 'CDU · APPROACH REF', c: [['flap', 'FLAPS'], ['vapp', 'SPEED']] },
  uns: { t: 'FMS UNS · FLIGHT PLAN', c: [['route', 'DEPART / ARRIVE'], ['zfw', 'ZFW'], ['bloc', 'FUEL']] },
  rmp: { t: 'Radio', c: [['freq', 'STBY → ACTIVE']] },
  xp: { t: 'Transpondeur', c: [['sq', 'CODE']] },
  baro: { t: 'Altimètre', c: [['qnh', 'QNH']] },
  fcu: { t: 'Pilote automatique', c: [['alt', 'ALT'], ['spd', 'SPD']] },
  gps: { t: 'GPS', c: [['route', 'DIRECT TO']] },
};
const FIN_AB = `
= Parking | Moteurs au ralenti quelques minutes pour les refroidir, puis arrêt dans l'ordre.
pbrake | CDB | Serrer le frein de parc | chk.park
apuMaster,apuStartBtn | OPL | Démarrer l'APU s'il ne tourne pas : le courant ne doit pas s'interrompre
master1,master2 | CDB | ENG MASTER 1 et 2 sur OFF : le carburant se ferme, les moteurs s'arrêtent
beacon | CDB | BEACON OFF, seulement quand les moteurs ne tournent plus : le personnel au sol peut approcher
belts | CDB | SEAT BELTS OFF : les passagers se lèvent
sd | OPL | Lire le carburant restant et l'écrire | log.rest
= Mise en sécurité | L'avion redevient « froid et sombre ». On coupe d'abord ce qui consomme, la batterie en dernier.
ir1,ir2,ir3 | OPL | IR 1, 2, 3 sur OFF | chk.sec
oxy | OPL | CREW SUPPLY OFF
strobe,navLt,nose | OPL | Feux extérieurs OFF
emer | OPL | EMER EXIT LT OFF, sinon ses batteries se vident
apuBl | OPL | APU BLEED OFF
apuMaster | OPL | APU MASTER OFF, attendre la fermeture de la trappe
bat1,bat2 | CDB | BAT 1 et 2 OFF, en dernier : tout s'éteint
print | CDB | Remplir et signer le compte rendu matériel | log.def
`;
const vol_ab = (n: string, long: boolean) => `
= Préparation du poste | L'avion est éteint. On réveille les circuits un par un, du plus vital au plus gourmand.
bat1,bat2 | OPL | BAT 1 et 2 sur AUTO ; lire la tension : plus de 25,5 V
extPwr | OPL | EXT PWR ON si le groupe au sol est branché (AVAIL allumé)
fireTA | OPL | Essayer la détection de feu de l'APU avant de le démarrer
apuMaster,apuStartBtn | OPL | APU : MASTER SW ON, puis START ; attendre AVAIL
ir1,ir2,ir3 | OPL | IR 1, 2, 3 sur NAV : ne plus bouger l'avion pendant l'alignement
navLt | OPL | NAV & LOGO sur 1
belts,nosmk,emer | OPL | SEAT BELTS ON, NO SMOKING AUTO, EMER EXIT LT ARM
oxy,oxmask | CDB | CREW SUPPLY ON, puis chaque pilote essaie son masque
fireT1,fireT2 | OPL | Essayer la détection de feu des deux moteurs
fpL1,fpL2,fpC1,fpC2,fpR1,fpR2 | OPL | Pompes carburant : voyants éteints
rcdr | CDB | GND CTL ON : les enregistreurs tournent
apuBl | OPL | APU BLEED ON : climatisation et air de démarrage
= Calculateur de vol | On recopie les documents dans l'ordinateur. Un pilote tape, l'autre vérifie avec le papier.
mcdu1 | CDB | INIT A : ville de départ et d'arrivée | ofp.route | inita.route
mcdu1 | CDB | INIT A : dégagement | ofp.dega | inita.alt
mcdu1 | CDB | INIT A : numéro du vol | ofp.vol | inita.vol
mcdu1 | CDB | INIT A : cost index | ofp.ci | inita.ci
mcdu1 | CDB | INIT A : niveau de croisière | ofp.fl | inita.fl
mcdu1 | CDB | F-PLN : piste de départ | atis.pdep | fpln.piste
mcdu1 | CDB | F-PLN : procédure de départ | clr.sid | fpln.sid
mcdu1 | CDB | INIT B : masse sans carburant | devis.zfw | initb.zfw
mcdu1 | CDB | INIT B : centrage | devis.cg | initb.cg
mcdu1 | CDB | INIT B : carburant | devis.bloc | initb.bloc
mcdu1 | CDB | PERF : V1 | perf.v1 | perf.v1
mcdu1 | CDB | PERF : VR | perf.vr | perf.vr
mcdu1 | CDB | PERF : V2 | perf.v2 | perf.v2
mcdu1 | CDB | PERF : volets et compensateur | perf.flap | perf.flap
mcdu1 | CDB | PERF : température fictive, pour ménager les moteurs | perf.flex | perf.flex
mcdu2 | OPL | Relire toutes les pages en les comparant aux documents | ofp.route
= Avant le démarrage | Radio, altimètre, dernières vérifications.
rmp1 | OPL | Régler la fréquence du sol | freq.fsol | rmp.freq
xpdr | OPL | Afficher le code donné par le contrôleur | clr.sq | xp.sq
baro | CDB et OPL | Régler le QNH, chacun son altimètre | atis.qnh | baro.qnh
fd | CDB et OPL | FD ON des deux côtés
falt | CDB | Afficher l'altitude initiale autorisée | clr.alt | fcu.alt
pbrake | CDB | Frein de parc serré
beacon | OPL | BEACON ON : « attention, les moteurs vont tourner »
${n === 'a350' ? '' : 'pack1,pack2 | OPL | PACKS : tout l\'air va au démarreur (coupure automatique)\n'}= Démarrage des moteurs | Le moteur 2 d'abord : il entraîne la pression jaune, utile au frein de parc.
engMode | CDB | ENG MODE sur IGN/START
master2 | CDB | ENG MASTER 2 ON ; surveiller N2, le carburant, la température
ewd | OPL | Annoncer « moteur 2 stabilisé »
master1 | CDB | ENG MASTER 1 ON ; même surveillance
engMode | CDB | ENG MODE sur NORM
apuBl,apuMaster | OPL | APU BLEED OFF, puis APU MASTER OFF
probe | OPL | Vérifier les sondes ; dégivrage moteur si moins de 10 °C et humide
= Roulage | On configure l'avion pour le décollage, puis on roule doucement.
flapL | OPL | Volets de décollage | perf.flap
spdbrk | OPL | Armer les spoilers
abrk | OPL | AUTO BRK MAX : freinage maximal si on s'arrête
ptrim | CDB | Régler le compensateur | perf.ths
stick,pedals | CDB et OPL | Essayer les commandes, dans les deux sens
nose,rwyTo | CDB | Phare de roulage ON
pbrake | CDB | Desserrer le frein après la clairance de roulage
tiller,brakes | CDB | Rouler au volant de roulette ; essayer les freins
toconf | OPL | T.O CONFIG : « NORMAL » | chk.avant
= Décollage | Tout se joue en 40 secondes. Chacun sait déjà ce qu'il fera si un moteur s'arrête.
rmp1 | OPL | Passer sur la fréquence de la tour | freq.ftwr | rmp.freq
tcas | OPL | TCAS sur TA/RA
wxSys,pws | OPL | Radar ON, PWS AUTO
strobe,landL,landR,nose | CDB | STROBE ON, LAND ON, NOSE sur T.O
chrono | CDB | Départ du chronomètre
thrSel | CDB | Manettes à mi-course, puis FLX ou TOGA | perf.flex
pfd | OPL | Annoncer « 100 nœuds », puis V1 | perf.v1
stick | CDB | Rotation : tirer doucement vers 15° | perf.vr
gearL | OPL | « Vario positif » : train rentré
= Montée | On réduit la poussée, on accélère, on rentre les volets.
thrSel | CDB | Manettes sur CL : la poussée devient automatique
fap1 | CDB | AP 1 ON
flapL | OPL | Volets 0, aux vitesses F puis S
falt | CDB | Afficher le niveau de croisière | ofp.fl | fcu.alt
baro | CDB et OPL | À l'altitude de transition : tirer STD (1013)
landL,landR | OPL | Au-dessus de 10 000 ft : LAND OFF
belts | CDB | SEAT BELTS OFF si l'air est calme
= Croisière | Surveiller, comparer, prévoir la suite.
sd | OPL | Toutes les 30 minutes : carburant réel comparé au prévu | ofp.bloc
nd,wxtilt | CDB | Météo devant : contourner tôt
mcdu1 | OPL | Mach de croisière | ofp.mach
rmp1 | OPL | Écouter 121,500 sur la deuxième radio
= Préparation de l'arrivée | Avant de descendre, quand on a encore le temps de réfléchir.
mcdu1 | CDB | F-PLN : type d'approche | iac.nom | arr.app
mcdu1 | CDB | F-PLN : piste d'arrivée | atisa.parr | arr.piste
mcdu1 | CDB | PERF APPR : QNH d'arrivée | atisa.qnh | perfa.qnh
mcdu1 | CDB | PERF APPR : altitude de décision | iac.da | perfa.da
mcdu1 | CDB | PERF APPR : vitesse d'approche | perfa.vapp | perfa.vapp
abrk | OPL | Choisir le freinage automatique | perfa.abr
= Descente | Règle de 3 : trois milles nautiques pour mille pieds.
falt | CDB | Afficher l'altitude autorisée, puis pousser | iac.alt | fcu.alt
belts | CDB | SEAT BELTS ON
baro | CDB et OPL | Sous le niveau de transition : QNH d'arrivée | atisa.qnh | baro.qnh
landL,landR | OPL | Sous 10 000 ft : LAND ON
= Approche et atterrissage | L'avion doit être stable à 1 000 ft : vitesse, axe, plan, configuration. Sinon, remise de gaz.
fappr | CDB | APPR ON : capture de l'axe puis du plan | iac.nom
flapL | OPL | Volets 1, puis 2, selon la vitesse
gearL | OPL | Train sorti, 3 vertes
spdbrk | OPL | Armer les spoilers
flapL | OPL | Volets d'atterrissage | perfa.flap
fspd | CDB | Vitesse d'approche gérée | perfa.vapp | fcu.spd
stickpb | CDB | Couper l'AP pour finir à la main
thrSel | CDB | À 20 ft « RETARD » : manettes sur IDLE, arrondi
revers | CDB | Inverseurs, puis ralenti à 70 kt
brakes | CDB | Reprendre le freinage aux pieds
= Roulage d'arrivée | Hors de la piste seulement.
spdbrk,flapL | OPL | Spoilers rentrés, volets 0
strobe,landL,landR | OPL | STROBE AUTO, LAND OFF
apuMaster,apuStartBtn | OPL | Démarrer l'APU
rmp1 | OPL | Fréquence du sol | freq.fsol | rmp.freq
tiller | CDB | Rouler jusqu'au poste
` + FIN_AB + (long ? '' : '');
const A350S = (s: string) => s.replace(/mcdu1/g, 'mfd').replace(/mcdu2/g, 'kccu');
const B777 = `
= Préparation du poste | L'avion est éteint. On réveille les circuits un par un.
bbat | OPL | BATTERY ON
bext | OPL | EXT PWR ON si AVAIL
bfiretest | OPL | Essayer la détection de feu
bapu | OPL | APU sur START, relâcher sur ON ; attendre le message APU RUNNING
adiru | OPL | ADIRU ON : alignement, avion immobile
bnav | OPL | NAV ON
bbelts,bemerlt | OPL | SEAT BELTS AUTO, EMERGENCY LIGHTS ARMED
oxmask | CDB et OPL | Essayer les masques
bwindow | OPL | WINDOW HEAT ON
bpack,bapubleed | OPL | PACKS AUTO, APU BLEED AUTO
= Calculateur de vol | On recopie les documents dans le CDU. EXEC valide.
cdu1 | CDB | RTE : départ et arrivée | ofp.route | rte.route
cdu1 | CDB | RTE : numéro du vol | ofp.vol | rte.vol
cdu1 | CDB | RTE : piste de départ | atis.pdep | rte.piste
cdu1 | CDB | PERF INIT : masse sans carburant | devis.zfw | perfi.zfw
cdu1 | CDB | PERF INIT : carburant | devis.bloc | perfi.bloc
cdu1 | CDB | PERF INIT : cost index | ofp.ci | perfi.ci
cdu1 | CDB | PERF INIT : altitude de croisière | ofp.fl | perfi.fl
cdu1 | CDB | PERF INIT : centrage | devis.cg | perfi.cg
cdu1 | CDB | TAKEOFF REF : volets | perf.flap | toref.flap
cdu1 | CDB | TAKEOFF REF : V1 | perf.v1 | toref.v1
cdu1 | CDB | TAKEOFF REF : VR | perf.vr | toref.vr
cdu1 | CDB | TAKEOFF REF : V2 | perf.v2 | toref.v2
cdu1 | CDB | TAKEOFF REF : température choisie | perf.flex | toref.flex
cdu2 | OPL | Relire avec les documents, puis EXEC | ofp.route
= Avant le démarrage | Radio, altimètre, pilote automatique.
rmp1 | OPL | Fréquence du sol | freq.fsol | rmp.freq
xpdr | OPL | Code du contrôleur | clr.sq | xp.sq
bbaro | CDB et OPL | QNH, chacun son altimètre | atis.qnh | baro.qnh
bfd,batarm | CDB | F/D ON, A/T ARM
bspd | CDB | Afficher V2 dans la fenêtre IAS | perf.v2 | fcu.spd
balt | CDB | Altitude initiale | clr.alt | fcu.alt
bbeacon | OPL | BEACON ON
bhydelec,bhyddem | OPL | Pompes hydrauliques : ON et AUTO
bfuelfwd,bfuelaft | OPL | Pompes carburant ON
pbrake | CDB | Frein de parc serré
= Démarrage des moteurs | 
bstart2 | OPL | Moteur droit : START
master2 | CDB | FUEL CONTROL droit sur RUN ; surveiller EGT et N1
bstart1 | OPL | Moteur gauche : START
master1 | CDB | FUEL CONTROL gauche sur RUN
eicas | OPL | Annoncer « deux moteurs stables »
bapu | OPL | APU OFF
bengai | OPL | ENGINE ANTI-ICE AUTO
= Roulage | 
flapL | OPL | Volets de décollage | perf.flap
ytrim | CDB | Compensateur | perf.ths
abrk | OPL | AUTOBRAKE sur RTO
yoke,pedals | CDB et OPL | Essai des commandes
btaxi | CDB | TAXI ON
pbrake | CDB | Desserrer le frein
tiller,brakes | CDB | Rouler, essayer les freins
mfd | OPL | Check-list électronique : tout est vert | chk.avant
= Décollage | 
rmp1 | OPL | Fréquence de la tour | freq.ftwr | rmp.freq
xpdr | OPL | TCAS sur TA/RA
bstrobe,blanding | CDB | STROBE ON, LANDING ON
thrSel | CDB | Manettes à mi-course, attendre l'égalité
toga | CDB | TO/GA : les manettes avancent seules
pfd | OPL | Annoncer « 80 nœuds », puis V1 | perf.v1
yoke | CDB | Rotation | perf.vr
gearL | OPL | « Positive rate » : train rentré
= Montée | 
blnav | CDB | LNAV et VNAV ON
bap1 | CDB | A/P ON
flapL | OPL | Volets rentrés selon la vitesse
balt | CDB | Altitude de croisière | ofp.fl | fcu.alt
bbaro | CDB et OPL | Altitude de transition : STD
blanding | OPL | Au-dessus de 10 000 ft : LANDING OFF
bbelts | CDB | SEAT BELTS OFF si calme
= Croisière | 
mfd | OPL | Page FUEL : comparer au prévu | ofp.bloc
nd,wxr | CDB | Météo devant
cdu1 | OPL | Mach de croisière | ofp.mach
= Préparation de l'arrivée | 
cdu1 | CDB | APPROACH REF : volets | perfa.flap | appref.flap
cdu1 | CDB | APPROACH REF : vitesse | perfa.vapp | appref.vapp
bmins | CDB et OPL | Altitude de décision | iac.da
blandalt | OPL | LANDING ALTITUDE AUTO
abrk | OPL | AUTOBRAKE | perfa.abr
= Descente | 
balt | CDB | Altitude autorisée | iac.alt | fcu.alt
bbelts | CDB | SEAT BELTS ON
bbaro | CDB et OPL | QNH d'arrivée | atisa.qnh | baro.qnh
blanding | OPL | Sous 10 000 ft : LANDING ON
= Approche et atterrissage | Stable à 1 000 ft, sinon remise de gaz.
bloc | CDB | APP : axe et plan | iac.nom
flapL | OPL | Volets 1, 5, 15, 20
gearL | OPL | Train sorti
spdbrk | OPL | SPEEDBRAKE ARMED
flapL | OPL | Volets d'atterrissage | perfa.flap
bspd | CDB | Vitesse d'approche | perfa.vapp | fcu.spd
yap | CDB | Couper le pilote automatique
thrSel,yoke | CDB | Réduire, arrondir vers 30 ft
revers | CDB | Inverseurs, ralenti à 60 kt
brakes | CDB | Reprendre le freinage
= Roulage d'arrivée | 
spdbrk,flapL | OPL | Spoilers rentrés, volets UP
bstrobe,blanding | OPL | STROBE OFF, LANDING OFF
bapu | OPL | Démarrer l'APU
rmp1 | OPL | Fréquence du sol | freq.fsol | rmp.freq
tiller | CDB | Rouler jusqu'au poste
= Parking | 
pbrake | CDB | Serrer le frein | chk.park
master1,master2 | CDB | FUEL CONTROL sur CUTOFF
bbelts | CDB | SEAT BELTS OFF
bbeacon | OPL | BEACON OFF, moteurs arrêtés
bfuelfwd,bfuelaft | OPL | Pompes carburant OFF
bhydelec,bhyddem | OPL | Pompes hydrauliques OFF
= Mise en sécurité | La batterie en dernier.
adiru | OPL | ADIRU OFF | chk.sec
bemerlt | OPL | EMERGENCY LIGHTS OFF
bpack | OPL | PACKS OFF
bnav | OPL | NAV OFF
bapu | OPL | APU OFF, attendre l'arrêt
bbat | CDB | BATTERY OFF
bprinter | CDB | Compte rendu matériel | log.def
`;
const LJ60 = `
= Préparation du poste | 
batt1,batt2 | OPL | BATT 1 et 2 ON ; lire la tension
stbyPwr | OPL | STBY PWR ON : horizon de secours
ir1 | OPL | AHRS ON, avion immobile
navLt | OPL | NAV ON
belts | OPL | SEAT BELT ON
crewOxy | CDB et OPL | CREW OXY ON, essai des masques
fms1 | CDB | Route | ofp.route | uns.route
fms1 | CDB | Masse sans carburant | devis.zfw | uns.zfw
fms1 | CDB | Carburant | devis.bloc | uns.bloc
rtu | OPL | Fréquence du sol | freq.fsol | rmp.freq
xpdr | OPL | Code du contrôleur | clr.sq | xp.sq
dcp | CDB et OPL | QNH | atis.qnh | baro.qnh
dcp | CDB et OPL | Repères de vitesse V1, VR, V2 | perf.v1
= Démarrage | Le moteur droit d'abord.
beacon | OPL | BEACON ON
ignL | CDB | IGN ON
stbyPL,stbyPR | OPL | STBY PUMP ON
start2 | CDB | ENG START droit ; attendre 10 % de N2
thr2 | CDB | Manette droite CUTOFF → IDLE ; surveiller l'ITT
start1 | CDB | ENG START gauche
thr1 | CDB | Manette gauche CUTOFF → IDLE
genL,genR | OPL | GEN L et R ON
hydPL,hydPR | OPL | HYD PUMP ON
avMaster | OPL | AVIONICS ON
pressSrc,pressMode | OPL | PRESS SOURCE BOTH, contrôleur AUTO
= Roulage | 
flapL | OPL | Volets 8 | perf.flap
ytrim | CDB | Compensateur dans la bande verte | perf.ths
yoke,pedals | CDB | Essai des commandes
taxiL | OPL | TAXI ON
pbrake | CDB | Desserrer le frein
= Décollage | 
rtu | OPL | Fréquence de la tour | freq.ftwr | rmp.freq
strobe,landL | OPL | STROBE et LANDING ON
probe | OPL | PITOT HEAT ON
xpdr | OPL | XPDR sur ALT
thr1,thr2 | CDB | Plein gaz
pfd | OPL | Annoncer V1 | perf.v1
yoke | CDB | Rotation | perf.vr
gearL | OPL | Train rentré
yd | CDB | YD ON
flapL | OPL | Volets UP à 140 kt
= Montée et croisière | 
apeng | CDB | AP ENG au-dessus de 1 000 ft
lalt | CDB | Niveau de croisière | ofp.fl | fcu.alt
dcp | CDB et OPL | Transition : 1013
landL,taxiL | OPL | Phares OFF
engi | OPL | Surveiller N1, ITT et carburant | ofp.bloc
xflow | OPL | Équilibrer les ailes si besoin
= Descente et approche | 
lalt | CDB | Altitude autorisée | iac.alt | fcu.alt
dcp | CDB et OPL | QNH d'arrivée | atisa.qnh | baro.qnh
lnav | CDB | APPR ON | iac.nom
landL | OPL | LANDING ON
flapL | OPL | Volets 8 puis 20
gearL | OPL | Train sorti, 3 vertes
flapL | OPL | Volets DN | perfa.flap
pfd | CDB | Tenir la vitesse d'approche | perfa.vapp
thr1,thr2 | CDB | Réduire à 50 ft
revers | CDB | Inverseurs
pedals | CDB | Freiner
= Parking et mise en sécurité | 
flapL | OPL | Volets UP
pbrake | CDB | Serrer le frein | chk.park
avMaster | OPL | AVIONICS OFF
genL,genR | OPL | GEN OFF
thr1,thr2 | CDB | Manettes CUTOFF
beacon | OPL | BEACON OFF, réacteurs arrêtés
ir1,stbyPwr | OPL | AHRS et STBY PWR OFF
crewOxy | OPL | CREW OXY OFF
batt1,batt2 | CDB | BATT OFF en dernier | log.def
`;
const C172 = `
= Avant le démarrage | Papiers et tour de l'avion faits. On s'installe, on vérifie, on ne branche rien d'inutile.
pbrake | Pilote | Frein de parc serré | manuel.proc
avion | Pilote | AVIONICS OFF : protège les radios au démarrage
fuelsel | Pilote | Robinet sur BOTH
carbheat | Pilote | Réchauffage FROID (poussé)
cb | Pilote | Disjoncteurs enfoncés
= Démarrage | 
mixture | Pilote | Mélange RICHE (poussé)
primer | Pilote | 2 à 3 injections si le moteur est froid
throttle | Pilote | Gaz ouverts d'un centimètre
bat1,alt1 | Pilote | MASTER : BAT et ALT ON
beacon | Pilote | BEACON ON, regarder dehors, crier « Dégagé hélice ! »
mag | Pilote | Clé sur START, relâcher sur BOTH
oil | Pilote | Pression d'huile dans le vert en 30 s, sinon couper
tach | Pilote | Régime 1 000 tr/min
avion | Pilote | AVIONICS ON
= Radio et réglages | 
com1 | Pilote | Écouter l'ATIS | freq.fatis | rmp.freq
altim | Pilote | Caler l'altimètre au QNH | atis.qnh | baro.qnh
com1 | Pilote | Appeler le sol | freq.fsol | rmp.freq
xpdr | Pilote | Code, sur STBY | clr.sq | xp.sq
dg | Pilote | Caler le conservateur sur le compas
= Roulage | 
pbrake | Pilote | Desserrer le frein
brakes | Pilote | Essayer les freins tout de suite
tc,ai | Pilote | En virage : bille, aiguille et horizon réagissent
= Essais au point d'arrêt | 
pbrake | Pilote | Serrer le frein
throttle | Pilote | 1 700 tr/min
mag | Pilote | Essai L puis R : chute de 125 tr/min au plus | manuel.lim
carbheat | Pilote | Tirer : le régime baisse un peu ; repousser
vac,amm | Pilote | Dépression et alternateur dans le vert
throttle | Pilote | Vérifier le ralenti
yoke,pedals | Pilote | Commandes libres et dans le bon sens
trimw | Pilote | Compensateur sur DÉCOLLAGE | perf.ths
flapL | Pilote | Volets | perf.flap
landL,strobe | Pilote | Phare et éclats ON
xpdr | Pilote | Transpondeur sur ALT
= Décollage et tour de piste | 
com1 | Pilote | Tour | freq.ftwr | rmp.freq
throttle | Pilote | Plein gaz ; vérifier le régime
yoke | Pilote | Rotation | perf.vr
asi | Pilote | Montée | perf.v2
flapL | Pilote | Volets rentrés au-dessus de 300 ft
altim | Pilote | Palier en vent arrière | ofp.fl
carbheat | Pilote | Travers du seuil : réchauffage CHAUD avant de réduire
throttle | Pilote | 1 500 tr/min
flapL | Pilote | Volets 20 en étape de base, 30 en finale | perfa.flap
asi | Pilote | Vitesse de finale | perfa.vapp
yoke | Pilote | Réduire et arrondir : toucher sur les roues principales
= Après l'atterrissage | 
flapL | Pilote | Volets rentrés, piste dégagée
carbheat | Pilote | Réchauffage FROID
landL,strobe | Pilote | Phare et éclats OFF
xpdr | Pilote | STBY
= Arrêt et mise en sécurité | On arrête le moteur en lui coupant l'essence : il n'en reste pas dans les cylindres.
pbrake | Pilote | Serrer le frein
avion | Pilote | AVIONICS OFF
mag | Pilote | Essai de coupure rapide au ralenti
mixture | Pilote | Mélange tiré à fond : le moteur s'arrête
mag | Pilote | Magnétos OFF, clé retirée
bat1,alt1 | Pilote | MASTER OFF
fuelsel | Pilote | Robinet selon l'aéroclub ; cales et housse | log.def
`;
const H125 = `
= Avant le démarrage | 
rbrake | Pilote | Frein rotor desserré | manuel.proc
bat1 | Pilote | BAT ON
navLt,beacon | Pilote | Feux ON
warn | Pilote | Essai des voyants
cyclic,collective,pedals | Pilote | Commandes libres, collectif en bas
vemd | Pilote | Carburant à bord | devis.bloc
= Démarrage | 
fuelSO | Pilote | FUEL SHUT-OFF ouvert
fuelPump | Pilote | FUEL P ON
twist | Pilote | Poignée sur IDLE
crank | Pilote | START ; surveiller la T4
vemd | Pilote | Turbine stabilisée
twist | Pilote | Poignée sur FLIGHT : le rotor accélère
nr | Pilote | NR dans le vert | manuel.lim
gen1,avMaster | Pilote | GEN et AVIONICS ON
hydTest,hydcut | Pilote | Essai hydraulique
horn | Pilote | HORN ON
com1 | Pilote | Tour | freq.ftwr | rmp.freq
altim | Pilote | QNH | atis.qnh | baro.qnh
gps | Pilote | Destination | ofp.route | gps.route
= Décollage | 
landL | Pilote | Phare ON
collective | Pilote | Lever doucement : stationnaire à 5 ft
pedals | Pilote | Tenir le nez dans l'axe
vemd | Pilote | Vérifier la marge de puissance
cyclic | Pilote | Pousser un peu : l'appareil accélère
= Croisière | 
altim | Pilote | Altitude | ofp.fl
vemd | Pilote | Carburant et heure d'arrivée | ofp.bloc
= Approche et posé | Face au vent. Jamais de descente rapide à faible vitesse.
collective | Pilote | Baisser pour descendre
asi | Pilote | Vitesse | perfa.vapp
vsi | Pilote | Moins de 300 ft/min sous 30 kt | manuel.lim
collective,pedals | Pilote | Stationnaire, puis posé
= Arrêt et mise en sécurité | 
twist | Pilote | IDLE : refroidir la turbine
avMaster,gen1 | Pilote | AVIONICS et GEN OFF
fuelSO | Pilote | FUEL SHUT-OFF fermé
rbrake | Pilote | Frein rotor, sous le régime autorisé
bat1 | Pilote | BAT OFF ; lire le bilan du VEMD avant | log.def
`;
const R44 = `
= Avant le démarrage | 
fuelValve | Pilote | Robinet carburant ON | manuel.proc
rbrake | Pilote | Frein rotor desserré
cyclic,collective,pedals | Pilote | Neutre ; collectif en bas
clutch | Pilote | Débrayé
hyd,gov | Pilote | HYD et GOVERNOR ON
eng6 | Pilote | Carburant | devis.bloc
= Démarrage | 
bat1 | Pilote | MASTER BATTERY ON
beacon | Pilote | STROBE ON, zone dégagée
mixture | Pilote | Mélange selon le manuel, puis riche au démarrage
mag | Pilote | Contact sur START, puis BOTH
clutch | Pilote | ENGAGE : les pales tournent en moins de 5 s
alt1 | Pilote | ALTERNATOR ON
eng6 | Pilote | Pression d'huile en 30 s
avMaster | Pilote | AVIONICS ON
nr | Pilote | 101 à 102 % | manuel.lim
com1 | Pilote | Tour | freq.ftwr | rmp.freq
altim | Pilote | QNH | atis.qnh | baro.qnh
= Décollage | 
warn | Pilote | Voyants éteints
collective | Pilote | Lever : léger sur les patins, puis stationnaire
pedals | Pilote | Tenir l'axe
cyclic | Pilote | Accélérer vers 60 kt
map | Pilote | Rester sous la limite de la plaque | manuel.lim
= Croisière | 
altim | Pilote | Altitude | ofp.fl
nr | Pilote | Tours rotor dans le vert, toujours
carbt,carbH44 | Pilote | Hors de l'arc jaune
= Approche et posé | 
collective | Pilote | Baisser pour descendre
asi | Pilote | Vitesse | perfa.vapp
vsi | Pilote | Moins de 300 ft/min sous 30 kt
collective,pedals | Pilote | Stationnaire, posé
= Arrêt et mise en sécurité | 
twist | Pilote | Ralenti, refroidir
clutch | Pilote | DISENGAGE, attendre 30 s
mixture | Pilote | Mélange OFF
rbrake | Pilote | Attendre 30 s, frein rotor
avMaster,alt1 | Pilote | AVIONICS et ALTERNATOR OFF
bat1,mag | Pilote | Batterie et contact OFF | log.def
`;
const S76 = `
= Avant le démarrage | 
bat1 | OPL | BATT ON | manuel.proc
ext | OPL | EXT PWR ON si disponible
navLt,beacon | OPL | Feux ON
rbrake | CDB | Frein rotor desserré
fsv1,fsv2 | OPL | Vannes carburant ouvertes
prime | OPL | FUEL PRIME ON
mwarn | OPL | Essai des alarmes
trq | OPL | Carburant et instruments | devis.bloc
= Démarrage | Turbine 2, puis turbine 1.
ecl2 | CDB | ECL 2 sur IDLE
boost1,boost2 | OPL | BOOST 1 et 2 ON
start2 | CDB | START 2 ; surveiller T5
ecl1 | CDB | ECL 1 sur IDLE
start1 | CDB | START 1
ecl1,ecl2 | CDB | ECL 1 et 2 sur FLY : NR à 107 % | manuel.lim
gen1,gen2,inv1,inv2 | OPL | Générateurs et onduleurs ON
hyd1,hyd2 | OPL | HYD 1 et 2 ON
avMaster | OPL | AVIONICS ON
fms1 | OPL | Destination | ofp.route | gps.route
com1 | OPL | Tour | freq.ftwr | rmp.freq
altim | CDB et OPL | QNH | atis.qnh | baro.qnh
xpdr | OPL | Code | clr.sq | xp.sq
taws | OPL | TAWS ON
= Décollage | 
landL | OPL | Phares ON
afcs | CDB | AFCS ON
collective,pedals | CDB | Stationnaire, contrôle des paramètres
cyclic | CDB | Accélérer
gearL | OPL | Train rentré
= Croisière | 
altim | CDB | Altitude | ofp.fl
trq | OPL | Couples égaux, carburant | ofp.bloc
engAI1,engAI2,pitot | OPL | Anti-givre si nuage et froid
= Approche et posé | 
gearL | OPL | Train sorti
collective | CDB | Baisser, réduire
asi | CDB | Vitesse | perfa.vapp
collective,pedals | CDB | Stationnaire, posé
brakes | CDB | Freins de roue
= Arrêt et mise en sécurité | 
ecl1,ecl2 | CDB | ECL sur IDLE : refroidir 2 min
avMaster | OPL | AVIONICS OFF
gen1,gen2 | OPL | GEN OFF
ecl1,ecl2 | CDB | ECL sur OFF
boost1,boost2 | OPL | BOOST OFF
rbrake | CDB | Frein rotor, sous le régime autorisé
bat1 | CDB | BATT OFF | log.def
`;
const RAF = `
= Mise en route | Niveau public : pas de procédure militaire détaillée.
siege | Pilote | Siège encore en sécurité pendant l'installation | manuel.proc
elec | Pilote | Batterie ON
canopy | Pilote | Verrière fermée et verrouillée
obogs | Pilote | Oxygène en service
apum | Pilote | APU, puis un moteur après l'autre
latg | Pilote | Paramètres moteurs normaux
stick,pedals | Pilote | Commandes libres, vues sur l'écran
frontp | Pilote | Radio et route | freq.ftwr | rmp.freq
hook | Pilote | Crosse HAUTE
= Décollage | 
siege | Pilote | Siège ARMÉ
pbrake | Pilote | Desserrer le frein
gaz | Pilote | Plein sec ou post-combustion
hud | Pilote | Vitesse de rotation | perf.vr
stick | Pilote | Assiette 10 à 12°
gearL | Pilote | Train rentré
= Circuit et approche | 
gaz | Pilote | Réduire la post-combustion
hud | Pilote | Vent arrière | ofp.fl
gearL | Pilote | Train sorti
hud | Pilote | Vitesse d'approche | perfa.vapp
stick,gaz | Pilote | Arrondi léger, plein réduit
pedals | Pilote | Freiner
= Arrêt et mise en sécurité | 
pbrake | Pilote | Frein serré
siege | Pilote | Siège en SÉCURITÉ, avant tout
gaz | Pilote | Moteurs coupés
obogs | Pilote | Oxygène OFF
elec | Pilote | Batterie OFF | log.def
`;
export const ORDRES: Record<string, string> = { a320: vol_ab('a320', false), a330: vol_ab('a330', true), a350: A350S(vol_ab('a350', true)), b777: B777, lj60: LJ60, c172: C172, h125: H125, r44: R44, s76: S76, rafale: RAF };
