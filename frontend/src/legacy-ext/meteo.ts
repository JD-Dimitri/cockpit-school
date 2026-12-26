/**
 * F21 : choix de la météo et comportement physique du vol en conséquence, radio entièrement en audio.
 *
 * Le moteur d'origine (V10.42.1) tire déjà de la météo METAR : vent et rafales (dérive, vitesse sol, vent de face au décollage),
 * QNH, ATIS, turbulence mécanique, givrage dans les nuages et les précipitations (portance −22 %, traînée, sondes Pitot),
 * sons (pluie, grêle, vent, tonnerre et éclairs). Il ne propose que les METAR réels (en direct ou relevés) ou collés.
 *
 * Ajouts de cette extension (elle s'exécute DANS le cadre du moteur et passe par ses fonctions) :
 *  1. Choix de la météo (panneau radio, rubrique « Météo ») : réel, sec, nuageux, pluie, brouillard, neige, vent fort,
 *     orage, tempête, givrage. Chaque choix écrit des METAR cohérents [SIMULÉ] pour les aérodromes du vol : direction du
 *     vent et température réelles gardées quand c'est possible, le reste fixé par le scénario. ATIS, vent, rafales, QNH,
 *     givrage et sons suivent tout seuls, puisqu'ils viennent du METAR.
 *  2. Freinage selon l'état de la piste (sèche, mouillée, neige, glace) : coefficients relatifs [ESTIMÉ], ordres de grandeur
 *     du format mondial (GRF, OACI) ; ce n'est pas un calcul de performance certifié.
 *  3. Visibilité : brouillard et nuages bas réduisent la distance de vue ; dans la couche nuageuse, on ne voit plus le sol.
 *  4. Pluie et neige visibles sur l'écran ; turbulence d'orage ; impacts de foudre possibles dans l'orage (éclair, bruit,
 *     message) [SIMULÉ].
 *  5. Radio : les appels et collationnements du pilote sont dits par une voix de synthèse (différente de celle du contrôle),
 *     clairement présentée comme telle. Aucune voix réelle.
 * Rien ici ne change les caractéristiques des appareils, les fréquences ni les procédures.
 */
export const METEO_EXT = String.raw`(function(){
if (window.__PS_METEO__ || typeof wxSet !== 'function' || typeof WXS === 'undefined') return; window.__PS_METEO__ = 1;

/* ---------- 1. Scénarios météo ---------- */
var PRESETS = [
  ['reel', 'Réel', 'METAR observés (en direct ou relevés)'],
  ['sec', 'Soleil ☀️', 'CAVOK, ciel dégagé, vent faible'],
  ['nuageux', 'Nuageux', 'couches à 1 500 et 4 000 ft'],
  ['pluie', 'Pluie', 'pluie modérée, plafond 800 ft, piste mouillée'],
  ['brouillard', 'Brouillard', 'visibilité 200 m, ciel invisible'],
  ['neige', 'Neige', 'neige, −2 °C, piste enneigée, givrage'],
  ['vent', 'Vent fort', '25 kt, rafales 40 kt'],
  ['orage', 'Orage', 'orage et pluie, cumulonimbus, rafales, foudre'],
  ['grele', 'Grêle', 'averses de grêle sous cumulonimbus, rafales 32 kt'],
  ['tempete', 'Tempête', 'orage violent, grêle, rafales 55 kt'],
  ['ouragan', 'Ouragan', 'vent 75 kt, rafales 100 kt, pluie torrentielle : aucun vol possible'],
  ['givrage', 'Givrage', 'nuages à −4 °C, bruine verglaçante']
];
var MET = { k: 'reel', real: null, lastStrike: 0, strikes: 0 };
window.__PS_MET__ = MET;
function pad(n, w){ n = String(Math.round(n)); while (n.length < (w || 2)) n = '0' + n; return n; }
function stamp(){ var d = new Date(); return pad(d.getUTCDate()) + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + 'Z'; }
function tmp(t){ return t < 0 ? 'M' + pad(-t) : pad(t); }
/* Aérodromes du vol : départ, destination, puis ceux qui ont déjà un METAR */
function airports(){
  var L = [];
  try { if (ATC && ATC.dep) L.push(ATC.dep); } catch (e) {}
  try { if (MI && MI.dest) L.push(MI.dest); } catch (e) {}
  try { var cx = DOCS.ctx(); if (cx && cx.altn) L.push(cx.altn); } catch (e) {}   /* dégagement : même météo choisie (06/12/2026, cartes.ts) */
  for (var k in WXS.met) L.push(k);
  return L.filter(function(k, i){ return L.indexOf(k) === i && APTS[k]; });
}
function metarFor(icao, k){
  var r = (MET.real && MET.real[icao]) || WXS.met[icao] || {}, dir = r.vrb || !r.spd ? 240 : r.dir, T = r.temp == null ? 15 : r.temp,
      q = r.qnh || 1013, D = pad(Math.round(dir / 10) * 10 % 360 || 360, 3), w = '', vis = '9999', wx = '', cl = '', t = T, dp = (r.dew == null ? T - 5 : r.dew);
  /* 16/12 16:40 : « JOUR = ENSOLEILLÉ AIR SEC pas de vent ; NUIT = DÉGAGÉE AIR FRAIS SEC pas de vent » — temps sec : vent calme, CAVOK,
     air sec (point de rosée bas) ; de nuit l'air est plus frais [SIMULÉ] */
  if (k === 'sec')       { w = '00000KT'; vis = 'CAVOK'; if (isNight()) { t = Math.min(T, 12); dp = t - 12; } else { t = Math.max(T, 18); dp = Math.min(dp, t - 16); } q = Math.max(q, 1020); }
  if (k === 'nuageux')   { w = D + '10KT'; cl = 'BKN015 OVC040'; dp = T - 3; }
  if (k === 'pluie')     { w = D + '14KT'; vis = '4000'; wx = 'RA'; cl = 'BKN008 OVC020'; t = Math.min(T, 14); dp = t - 1; q -= 6; }
  if (k === 'brouillard'){ w = D + '03KT'; vis = '0200'; wx = 'FG'; cl = 'VV001'; t = Math.min(T, 8); dp = t; }
  if (k === 'neige')     { w = D + '12KT'; vis = '1500'; wx = 'SN'; cl = 'OVC008'; t = -2; dp = -3; q -= 4; }
  if (k === 'vent')      { w = D + '25G40KT'; cl = 'SCT030'; dp = T - 6; q -= 8; }
  if (k === 'orage')     { w = D + '18G35KT'; vis = '3000'; wx = 'TSRA'; cl = 'BKN012CB OVC030'; t = Math.max(T, 18); dp = t - 2; q -= 5; }
  if (k === 'grele')     { w = D + '20G32KT'; vis = '2000'; wx = 'SHGR'; cl = 'BKN015CB OVC035'; t = Math.min(T, 12); dp = t - 2; q -= 6; }
  if (k === 'tempete')   { w = D + '35G55KT'; vis = '1500'; wx = '+TSRAGR'; cl = 'BKN008CB OVC020'; t = Math.max(T, 16); dp = t - 1; q -= 18; }
  if (k === 'ouragan')   { w = D + '75G100KT'; vis = '0800'; wx = '+TSRA'; cl = 'BKN005CB OVC015'; t = Math.max(T, 26); dp = t - 1; q -= 45; }
  if (k === 'givrage')   { w = D + '10KT'; vis = '3000'; wx = 'FZDZ'; cl = 'OVC006 OVC030'; t = -4; dp = -5; }
  var qq = icao[0] === 'K' ? 'A' + pad(Math.round(q / 33.8639 * 100), 4) : 'Q' + pad(q, 4);
  return ['METAR', icao, stamp(), w, vis, wx, cl, tmp(t) + '/' + tmp(Math.min(dp, t)), qq].filter(Boolean).join(' ');
}
function snapshotReal(){ if (MET.real) return; MET.real = {}; MET.realSrc = WXS.src; MET.realLive = WXS.live;
  for (var k in WXS.met) MET.real[k] = WXS.met[k]; }
var wxSet0 = window.wxSet;
/* Pendant un scénario choisi, un METAR réel qui arrive (direct) est gardé pour le retour à « Réel », sans écraser le scénario */
window.wxSet = function(raw, src){
  if (MET.k !== 'reel' && src !== 'sim' && src !== 'user') { var m = parseMetar(raw); if (m) { MET.real = MET.real || {}; MET.real[m.icao] = m; MET.direct = true; return true; } }
  return wxSet0(raw, src);
};
function apply(k){
  /* choix direct de l'élève (pas un réglage interne) : retenu pour la suite de la visite */
  if (!MET.inSet) { try { if (k === 'reel') { MET.user = true; MET.defaut = false; localStorage.setItem('ps-wx-reel', '1'); } else localStorage.removeItem('ps-wx-reel'); } catch (e) {} }
  if (k === MET.k) return;
  if (!MET.inSet) { var back = { sec: ['soleil'] }; MET.set = k === 'reel' ? [] : back[k] || [k]; Object.keys(INC.on).forEach(function(x){ delete INC.on[x]; }); setTimeout(function(){ try { setRegions(MET.set); } catch (e) {} }, 0); }
  if (k === 'reel') {
    WXS.met = {}; if (MET.real) for (var i in MET.real) WXS.met[i] = MET.real[i];
    WXS.src = MET.direct ? 'live' : MET.realSrc || 'samples'; WXS.live = !!(MET.direct || MET.realLive); MET.real = null; MET.direct = false; MET.k = 'reel'; MET.defaut = false;
    /* plus rien de l'ancien scénario : zone choisie, imprévus, turbulence et givrage de cellule */
    MET.loc = null; if (MET.extra) MET.extra = []; try { WXR.turb = 0; WXR.ice = false; } catch (e) {}
  } else {
    snapshotReal(); MET.k = k;
    airports().forEach(function(icao){ wxSet0(metarFor(icao, k), 'sim'); });
    WXS.live = false;
  }
  WXS.ver++; try { ST.wxT = 0; } catch (e) {}
  var p = PRESETS.filter(function(x){ return x[0] === k; })[0];
  flash('Météo : ' + p[1] + (k === 'reel' ? '' : ' [SIMULÉ]') + ' — ATIS, vent, piste et sons mis à jour', 'am');
  if (k === 'ouragan') setTimeout(function(){ flash('OURAGAN [SIMULÉ] : vent moyen 75 kt, rafales 100 kt, bien au-delà des limites de vent traversier de tous les appareils : aucun décollage ni atterrissage n\'est possible. Avions amarrés ou à l\'abri, aéroport fermé.', 'red'); }, 2700);
  try { precipTick(); } catch (e) {}
  try { localStorage.setItem('ps-meteo', k); } catch (e) {}
  if (typeof ATC !== 'undefined') { ATC.ver++; atcRender(true); }
}
window.__PS_METEO_APPLY__ = apply;
window.__PS_METEO_PRESETS__ = PRESETS;

/* ---------- 1 bis. Module « Incidents et exercices » : météo combinable (demande du 05/12/2026) ----------
   Chaque élément se coche ou se décoche ; tout choix est appliqué tout de suite. Les combinaisons impossibles sont refusées,
   avec la raison. Les incidents proposés dépendent de la météo choisie. Tout est [SIMULÉ]. */
var CHIPS = [
  ['jour', 'Jour', '☀', 'moment'], ['nuit', 'Nuit', '☾', 'moment'],
  ['soleil', 'Soleil', '🌞', 'ciel'], ['degage', 'Ciel dégagé', '🔵', 'ciel'], ['nuageux', 'Nuageux', '☁️', 'ciel'], ['sec', 'Temps sec (air sec)', '🏜', 'ciel'],
  ['pluie', 'Pluie', '🌧', 'precip'], ['neige', 'Neige', '❄️', 'precip'], ['grele', 'Grêle', '🧊', 'precip'], ['givrage', 'Bruine verglaçante', '🥶', 'precip'],
  ['orage', 'Orage', '⛈', 'phen'], ['brouillard', 'Brouillard', '🌫', 'phen'], ['vent', 'Vent fort', '💨', 'phen'], ['tempete', 'Tempête', '🌪', 'phen'], ['ouragan', 'Ouragan', '🌀', 'phen'],
  ['cu', 'Cumulus de beau temps', '🌤', 'nuages'], ['tcu', 'Cumulus à croissance explosive (TCU)', '🔺', 'nuages'], ['st', 'Stratus (couche basse)', '▁', 'nuages'],
  ['sc', 'Stratocumulus', '☁', 'nuages'], ['ac', 'Altocumulus', '🌥', 'nuages'], ['as', 'Altostratus', '▒', 'nuages'], ['ns', 'Nimbostratus', '▓', 'nuages'], ['cc', 'Cirrocumulus', '⠿', 'nuages'], ['cs', 'Cirrostratus', '◌', 'nuages'], ['ci', 'Cirrus', '🪶', 'nuages'], ['lent', 'Lenticulaires (ondes de relief)', '🛸', 'nuages'],
  ['cat', 'Turbulence en air clair (CAT)', '〰', 'turb'], ['meca', 'Turbulence mécanique (relief, vent)', '⛰', 'turb'], ['therm', 'Turbulence thermique (convection)', '♨', 'turb'], ['sillage', 'Turbulence de sillage', '✈', 'turb']
];
/* Combinaisons impossibles : [a, b, raison] */
var PRECIP_SOL = 'les précipitations tombent de nuages épais qui cachent le soleil';
var NO = [
  ['jour', 'nuit', 'on ne peut pas être à la fois de jour et de nuit'],
  /* 17/12 : temps sec, combinable avec le jour OU la nuit, le soleil, le ciel dégagé, le vent, les cumulus, cirrus, turbulences */
  ['sec', 'pluie', 'il ne pleut pas par temps sec'], ['sec', 'neige', 'il ne neige pas par temps sec'], ['sec', 'grele', 'l\'air sec ne donne ni nuage épais ni précipitation'],
  ['sec', 'givrage', 'la bruine verglaçante demande un air saturé'], ['sec', 'orage', 'un orage demande un air chaud et humide'],
  ['sec', 'brouillard', 'le brouillard demande un air saturé (humidité 100 %)'], ['sec', 'ouragan', 'un ouragan est un air tropical saturé'],
  ['sec', 'tempete', 'une tempête apporte un ciel couvert et des pluies'], ['sec', 'st', 'une couche de stratus bas vient d\'un air humide'],
  ['sec', 'nuageux', 'un ciel nuageux couvert vient d\'un air humide ; choisissez des cumulus ou des cirrus'], ['sec', 'tcu', 'la croissance explosive demande de l\'air humide et instable'],
  ['soleil', 'nuit', 'il n\'y a pas de soleil la nuit'],
  ['soleil', 'pluie', PRECIP_SOL], ['soleil', 'neige', PRECIP_SOL], ['soleil', 'grele', PRECIP_SOL], ['soleil', 'givrage', PRECIP_SOL],
  ['soleil', 'orage', 'un orage se forme sous un cumulonimbus qui cache le soleil'], ['soleil', 'tempete', 'une tempête se forme sous un ciel couvert'],
  ['soleil', 'ouragan', 'un ouragan est un ciel entièrement couvert'], ['soleil', 'brouillard', 'le brouillard cache le soleil'],
  ['degage', 'nuageux', 'un ciel dégagé n\'a pas de nuages'], ['degage', 'pluie', 'il ne pleut pas par ciel dégagé'], ['degage', 'neige', 'il ne neige pas par ciel dégagé'],
  ['degage', 'grele', 'la grêle tombe d\'un cumulonimbus'], ['degage', 'givrage', 'la bruine verglaçante tombe de nuages bas'], ['degage', 'orage', 'un orage demande un cumulonimbus'],
  ['degage', 'tempete', 'une tempête se forme sous un ciel couvert'], ['degage', 'ouragan', 'un ouragan est un ciel entièrement couvert'], ['degage', 'brouillard', 'le brouillard cache le ciel'],
  ['neige', 'ouragan', 'un ouragan naît sur une mer chaude (plus de 26 °C) : pas de neige'], ['givrage', 'ouragan', 'un ouragan est chaud : pas de bruine verglaçante'],
  ['grele', 'neige', 'la grêle naît dans les orages par air chaud ; par temps de neige, ce sont des granules de glace'],
  ['givrage', 'orage', 'la bruine verglaçante vient de nuages bas et calmes, pas d\'un orage'], ['givrage', 'grele', 'la bruine verglaçante vient de nuages bas et calmes, pas d\'un cumulonimbus'],
  ['givrage', 'tempete', 'la bruine verglaçante vient de nuages bas et calmes'],
  ['brouillard', 'vent', 'le vent fort disperse le brouillard'], ['brouillard', 'tempete', 'le vent de tempête disperse le brouillard'], ['brouillard', 'ouragan', 'le vent d\'ouragan disperse le brouillard'],
  ['brouillard', 'orage', 'les rafales d\'orage dispersent le brouillard'],
  ['degage', 'cu', 'un ciel dégagé n\'a pas de nuages'], ['degage', 'tcu', 'un ciel dégagé n\'a pas de nuages'], ['degage', 'st', 'un ciel dégagé n\'a pas de nuages'], ['degage', 'sc', 'un ciel dégagé n\'a pas de nuages'],
  ['degage', 'ac', 'un ciel dégagé n\'a pas de nuages'], ['degage', 'ci', 'un ciel dégagé n\'a pas de nuages'], ['degage', 'lent', 'un ciel dégagé n\'a pas de nuages'],
  ['soleil', 'st', 'une couche de stratus cache le soleil'], ['soleil', 'ns', 'le nimbostratus est assez épais pour cacher entièrement le soleil'],
  ['degage', 'as', 'un ciel dégagé n\'a pas de nuages'], ['degage', 'ns', 'un ciel dégagé n\'a pas de nuages'], ['degage', 'cc', 'un ciel dégagé n\'a pas de nuages'], ['degage', 'cs', 'un ciel dégagé n\'a pas de nuages'],
  ['sec', 'ns', 'le nimbostratus demande un air humide sur une grande épaisseur'], ['sec', 'as', 'l\'altostratus demande un air moyen humide'], ['cu', 'ns', 'sous un nimbostratus, le sol ne chauffe pas assez pour des cumulus de beau temps'],
  ['cu', 'pluie', 'les cumulus de beau temps n\'existent que par temps sec'], ['cu', 'neige', 'les cumulus de beau temps n\'existent que par temps sec'], ['cu', 'givrage', 'les cumulus de beau temps n\'existent que par temps sec'],
  ['cu', 'grele', 'les cumulus de beau temps n\'existent que par temps sec'], ['cu', 'orage', 'par temps d\'orage, les cumulus ne sont plus « de beau temps »'], ['cu', 'tempete', 'les cumulus de beau temps n\'existent que par temps calme et sec'],
  ['cu', 'ouragan', 'les cumulus de beau temps n\'existent que par temps calme et sec'], ['cu', 'brouillard', 'les cumulus naissent des thermiques ; le brouillard vient d\'un air stable'],
  ['cu', 'nuit', 'les cumulus de beau temps naissent des thermiques de la journée'], ['therm', 'nuit', 'les thermiques naissent du soleil qui chauffe le sol : pas la nuit'],
  ['therm', 'brouillard', 'le brouillard se forme par air stable, sans thermiques'], ['tcu', 'neige', 'la croissance explosive demande de l\'air chaud et instable'],
  ['tcu', 'givrage', 'la croissance explosive demande de l\'air chaud et instable'], ['st', 'tcu', 'une couche de stratus vient d\'un air stable, la croissance explosive d\'un air instable']
];
function why(k, set){ for (var i = 0; i < NO.length; i++) { var r = NO[i]; if ((r[0] === k && set.indexOf(r[1]) >= 0) || (r[1] === k && set.indexOf(r[0]) >= 0)) return r[2]; } return ''; }
/* Incidents météorologiques : [clé, nom, explication, météo nécessaire (une au moins)] */
var INCS = [
  ['ws', 'Micro-rafale / cisaillement de vent', 'Vent de face puis vent arrière et descendance sous l\'orage, en montée initiale ou en approche. Sortie : pleine poussée, ailes à plat, assiette vers l\'avertisseur de décrochage.', ['orage', 'grele', 'tempete']],
  ['foudre', 'Foudroiement', 'Impact de foudre sur l\'avion : éclair, bruit, contrôle des instruments et des moteurs.', ['orage', 'tempete', 'ouragan']],
  ['turb', 'Turbulence sévère', 'Rafales plus fortes : ceintures attachées, vitesse de pénétration en turbulence.', ['orage', 'tempete', 'vent', 'ouragan', 'grele']],
  ['travers', 'Vent de travers rafaleux', 'Vent fort travers piste au décollage et à l\'atterrissage : correction de dérive, décrabe.', ['vent', 'tempete', 'orage']],
  ['piste', 'Piste contaminée', 'Freinage dégradé : distances d\'atterrissage et de décollage allongées.', ['pluie', 'neige', 'grele', 'givrage', 'orage', 'tempete']],
  ['minima', 'Visibilité sous les minima', 'Visibilité 150 m : approche aux instruments, remise des gaz si la piste n\'est pas en vue.', ['brouillard', 'neige']],
  ['givre', 'Givrage sévère', 'Pluie verglaçante : antigivrage voilure et moteurs indispensable.', ['givrage', 'neige', 'pluie']]
];
var INC = { on: {} }; window.__PS_INC__ = INC;
MET.set = [];
function isNight(){ try { return SKY.u.night.value > 0.5; } catch (e) { return false; } }
function setDayNight(n){ try { if (isNight() !== n && typeof dayNight === 'function') dayNight(); } catch (e) {} }
function inc0(set){ return INCS.filter(function(x){ return x[3].some(function(w){ return set.indexOf(w) >= 0; }); }).map(function(x){ return x[0]; }); }
/* METAR composé à partir des éléments cochés (un seul élément : exactement le scénario d'origine) */
var ONE = { soleil: 'sec', degage: 'sec', nuageux: 'nuageux', pluie: 'pluie', neige: 'neige', grele: 'grele', givrage: 'givrage', orage: 'orage', brouillard: 'brouillard', vent: 'vent', tempete: 'tempete', ouragan: 'ouragan' };
function wxOnly(set){ return set.filter(function(k){ return k !== 'jour' && k !== 'nuit'; }); }
function presetOf(set){ var w = wxOnly(set); if (!w.length) return 'reel'; if (w.indexOf('sec') >= 0 && w.every(function(k){ return k === 'sec' || k === 'soleil' || k === 'degage'; })) return 'sec'; if (w.length === 1 || (w.length === 2 && w.indexOf('soleil') >= 0 && w.indexOf('degage') >= 0)) return ONE[w[0]]; return null; }
/* Base d'une couche (ft au-dessus du terrain) [SIMULÉ], jamais universelle : les cumulus suivent l'écart T − Td du lieu (≈ 400 ft par °C),
   les étages moyen et supérieur montent sous les tropiques et descendent vers les pôles (OMM, Atlas international des nuages, tableau 6). */
function baseOf(k, lat, r){ var a = Math.abs(lat || 45), z = a < 25 ? 1.25 : a > 60 ? 0.72 : 1, sp = r && r.temp != null && r.dew != null ? r.temp - r.dew : 8;
  if (k === 'cu') return Math.max(1500, Math.min(8000, 400 * Math.max(4, sp))); if (k === 'tcu') return Math.max(1500, Math.min(6000, 350 * Math.max(5, sp)));
  return ({ st: 500, sc: 2500, ns: 2000, ac: 10000 * z, as: 11000 * z, ci: 28000 * z, cc: 27000 * z, cs: 25000 * z, lent: 12000 })[k] || 3000; }
window.__PS_BASEOF__ = baseOf;
function metarCombo(icao, set, I){
  I = I || INC.on;
  var r = (MET.real && MET.real[icao]) || WXS.met[icao] || {}, dir = r.vrb || !r.spd ? 240 : r.dir, T0 = r.temp == null ? 15 : r.temp, q = r.qnh || 1013,
      D = pad(Math.round(dir / 10) * 10 % 360 || 360, 3), has = function(k){ return set.indexOf(k) >= 0; };
  var sp = 6, gu = 0, vis = 9999, t = T0, dq = 0, cl = [], cb = false;
  function wind(a, g){ if (a > sp) sp = a; if (g > gu) gu = g; }
  if (has('nuageux')) { cl.push(['BKN', 15], ['OVC', 40]); wind(10, 0); }
  if (has('pluie'))   { vis = Math.min(vis, 4000); cl.push(['BKN', 8], ['OVC', 20]); wind(14, 0); t = Math.min(t, 14); dq -= 6; }
  if (has('neige'))   { vis = Math.min(vis, 1500); cl.push(['OVC', 8]); wind(12, 0); t = Math.min(t, has('pluie') ? 1 : -2); dq -= 4; }
  if (has('grele'))   { vis = Math.min(vis, 2000); cl.push(['BKN', 15]); cb = true; wind(20, 32); t = Math.min(t, 12); dq -= 6; }
  if (has('givrage')) { vis = Math.min(vis, 3000); cl.push(['OVC', 6]); wind(10, 0); t = Math.min(t, -4); }
  if (has('orage'))   { vis = Math.min(vis, 3000); cl.push(['BKN', 12]); cb = true; wind(18, 35); t = has('neige') || has('givrage') ? t : Math.max(t, 18); dq -= 5; }
  if (has('brouillard')) { vis = Math.min(vis, 200); cl.push(['VV', 1]); wind(3, 0); sp = Math.min(sp, 3); t = Math.min(t, 8); }
  if (has('vent'))    { wind(25, 40); dq -= 8; if (!cl.length) cl.push(['SCT', 30]); }
  if (has('tempete')) { vis = Math.min(vis, 1500); cl.push(['BKN', 8]); cb = true; wind(35, 55); dq -= 18; }
  if (has('ouragan')) { vis = Math.min(vis, 800); cl.push(['BKN', 5]); cb = true; wind(75, 100); t = Math.max(t, 26); dq -= 45; }
  var tcu = has('tcu') && !cb;
  var ka = APTS[icao], la0 = ka ? ka.lat : 45, kb = function(k){ return Math.round(baseOf(k, la0, r) / 100); };
  if (has('cu')) cl.push(['SCT', kb('cu')]); if (has('tcu')) cl.push(['SCT', kb('tcu')]); if (has('st')) { cl.push(['OVC', 5]); vis = Math.min(vis, 5000); }
  if (has('ns')) { cl.push(['OVC', kb('ns')]); vis = Math.min(vis, 5000); } if (has('as')) cl.push(['OVC', kb('as')]); if (has('cc')) cl.push(['SCT', kb('cc')]); if (has('cs')) cl.push(['BKN', kb('cs')]);
  if (has('sc')) cl.push(['BKN', 25]); if (has('ac')) cl.push(['BKN', kb('ac')]); if (has('ci')) cl.push(['FEW', kb('ci')]); if (has('lent')) { cl.push(['FEW', kb('lent')]); wind(20, 32); }
  if (has('meca')) wind(18, 30); if (has('therm')) wind(8, 18);
  if (I.minima) vis = Math.min(vis, 150);
  if (I.travers) { dir = ((Math.round(dir / 10) * 10) + 90) % 360 || 360; D = pad(dir, 3); wind(Math.max(sp, 22), Math.max(gu, 38)); }
  if (I.givre) t = Math.min(t, -3);
  /* phénomènes : [+]TS/SH, puis précipitations, puis brouillard */
  var ts = has('orage') || has('tempete') || has('ouragan'), heavy = has('tempete') || has('ouragan'), pr = '';
  if (has('pluie') || ts) pr += 'RA'; if (has('neige')) pr += 'SN'; if (has('grele') || has('tempete')) pr += 'GR';
  var fz = has('givrage') || I.givre, wx = [];
  if (fz && !ts) { wx.push('FZ' + (has('pluie') || I.givre ? 'RA' : 'DZ')); pr = pr.replace('RA', ''); }
  if (pr) wx.push((heavy ? '+' : '') + (ts ? 'TS' : /GR/.test(pr) ? 'SH' : '') + pr);
  if (has('brouillard') || I.minima) wx.push('FG');
  var lo = {}; cl.forEach(function(c){ var k = c[0] + c[1]; lo[k] = c; });
  var cls = Object.keys(lo).map(function(k){ return lo[k]; }).sort(function(a, b){ return a[1] - b[1]; });
  if (I.minima && !cls.some(function(c){ return c[0] === 'VV'; })) cls.unshift(['VV', 1]);
  var clouds = cls.map(function(c, i){ return c[0] + pad(c[1], 3) + ((cb || tcu) && c[0] !== 'VV' && i === cls.findIndex(function(x){ return x[0] !== 'VV'; }) ? (cb ? 'CB' : 'TCU') : ''); }).join(' ');
  var cavok = !wx.length && !cls.length && vis >= 9999, dp = fz || has('brouillard') ? t : t - (has('pluie') || ts ? 2 : 6); if (has('sec')) dp = Math.min(dp, t - 16);
  var qq = (q + Math.max(-45, dq)), Q = icao[0] === 'K' ? 'A' + pad(Math.round(qq / 33.8639 * 100), 4) : 'Q' + pad(qq, 4);
  return ['METAR', icao, stamp(), D + pad(sp) + (gu > sp ? 'G' + pad(gu) : '') + 'KT', cavok ? 'CAVOK' : pad(vis, 4), wx.join(' '), cavok ? '' : clouds, tmp(t) + '/' + tmp(Math.min(dp, t)), Q].filter(Boolean).join(' ');
}
function applySet(set){
  set = set.filter(function(k, i){ return set.indexOf(k) === i; }); if (wxOnly(set).length) { try { localStorage.removeItem('ps-wx-reel'); } catch (e) {} }
  if (set.indexOf('nuit') >= 0) setDayNight(true); else if (set.indexOf('jour') >= 0) setDayNight(false);
  var av = inc0(set).concat((MET.extra || []).some(function(e){ return (e.inc || []).indexOf('ws') >= 0; }) ? ['ws'] : []);   /* micro-rafale apportée par un imprévu : gardée même si la météo préparée est sèche */ Object.keys(INC.on).forEach(function(k){ if (av.indexOf(k) < 0) delete INC.on[k]; });
  MET.set = set;
  var pk = MET.loc || (MET.extra || []).length ? null : presetOf(set), extra = Object.keys(INC.on).some(function(k){ return k === 'minima' || k === 'travers' || k === 'givre'; });
  if (pk && !extra) { MET.inSet = true; try { if (pk !== MET.k) apply(pk); } finally { MET.inSet = false; } MET.set = set; }
  else {
    snapshotReal(); MET.k = 'combo';
    MET.regions = regions(set);
    airports().forEach(function(icao){ var a = APTS[icao], far = !a || (MET.loc && !inZone(a.lat, a.lon)) || !wxOnly(set).length, r0 = MET.real && MET.real[icao], ex = a ? exAt(a.lat, a.lon) : [];
      if (far && !ex.length) { if (r0 && r0.raw) wxSet0(r0.raw, 'sim'); return; }
      var u = far ? [] : wxOnly(set), I = far ? {} : Object.assign({}, INC.on); ex.forEach(function(e){ u = uni(u, e.set); (e.inc || []).forEach(function(k){ I[k] = 1; }); });
      wxSet0(metarCombo(icao, u, I), 'sim'); });
    WXS.live = false; WXS.ver++; try { ST.wxT = 0; } catch (e) {}
    try { localStorage.setItem('ps-meteo', 'reel'); } catch (e) {}
    if (typeof ATC !== 'undefined') { ATC.ver++; atcRender(true); }
    if (set.indexOf('ouragan') >= 0) flash('OURAGAN [SIMULÉ] : aucun décollage ni atterrissage n\'est possible.', 'red');
  }
  setRegions(set); try { precipTick(); } catch (e) {}   /* pluie ou neige à l'écran tout de suite, sans attendre la minuterie */
  flash(exName() + ' [SIMULÉ]', 'am');
  ordre(); try { localStorage.setItem('ps-wxset', JSON.stringify({ s: set, i: ordre() })); } catch (e) {}
}
/* ordre d'activation des incidents, tenu à jour après chaque changement */
function ordre(){ INC.ord = (INC.ord || []).filter(function(k){ return INC.on[k]; }); Object.keys(INC.on).forEach(function(k){ if (INC.ord.indexOf(k) < 0) INC.ord.push(k); }); return INC.ord.slice(); }
function toggle(k){ MET.user = true; if (k === 'sec') MET.secUser = MET.set.indexOf('sec') < 0;   /* 17/12 : temps sec coché par l'élève = condition imposée */
  var set = MET.set.slice(), i = set.indexOf(k);
  if (i >= 0) set.splice(i, 1);
  else { var w = why(k, set); if (w && skyOnly(k, set)) { var sk = skyK(); set = set.filter(function(x){ return sk.indexOf(x) < 0; }); w = ''; }   /* 14/12 : orage, pluie… remplacent le ciel dégagé (par défaut ou choisi) */
    if (w) { flash('Impossible : ' + w, 'red'); return w; } set.push(k); }
  applySet(set); return '';
}
var SKY_K = ['soleil', 'degage'];
/* le temps sec de la météo par défaut se remplace comme le ciel par défaut ; coché par l'élève, il reste une condition */
function skyK(){ return MET.secUser ? SKY_K : SKY_K.concat(['sec']); }
function skyOnly(k, set){ var sk = skyK(); return !!why(k, set) && !why(k, set.filter(function(x){ return sk.indexOf(x) < 0; })); }
function incToggle(k){ var av = inc0(MET.set); if (av.indexOf(k) < 0) return; if (INC.on[k]) delete INC.on[k]; else { INC.on[k] = 1; if (k === 'ws') MET.wsLast = -1e9; if (k === 'foudre') MET.lastStrike = 0; } applySet(MET.set); }
var NAMES = { as: 'altostratus', ns: 'nimbostratus', cc: 'cirrocumulus', cs: 'cirrostratus', sec: 'air sec', cu: 'cumulus', tcu: 'cumulus à croissance explosive', st: 'stratus', sc: 'stratocumulus', ac: 'altocumulus', ci: 'cirrus', lent: 'nuages lenticulaires', cat: 'turbulence en air clair', meca: 'turbulence mécanique', therm: 'turbulence thermique', sillage: 'turbulence de sillage', soleil: 'soleil', degage: 'ciel dégagé', nuageux: 'nuages', pluie: 'pluie', neige: 'neige', grele: 'grêle', givrage: 'bruine verglaçante', orage: 'orage', brouillard: 'brouillard', vent: 'vent fort', tempete: 'tempête', ouragan: 'ouragan' };
function list(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]; }
function exName(){
  var w = wxOnly(MET.set).map(function(k){ return NAMES[k]; }), n = MET.set.indexOf('nuit') >= 0 ? ' de nuit' : MET.set.indexOf('jour') >= 0 ? ' de jour' : '';
  if (MET.loc) n += { dep: ' au départ', dest: ' à l\'arrivée', ahead: ' devant l\'avion' }[MET.loc.k] || ' à l\'endroit choisi sur la carte';
  var inc = INCS.filter(function(x){ return INC.on[x[0]]; }).map(function(x){ return x[1].split(' /')[0].toLowerCase(); });
  if (!w.length) return 'Météo réelle' + n + (inc.length ? ' — incidents : ' + list(inc) : '');
  if (inc.length) return 'Incidents météorologiques : ' + list(w) + n + ' — ' + list(inc);
  return 'Entraînement par temps ' + (/^[aeiouyéèh]/i.test(w[0]) ? 'd\'' : 'de ') + list(w) + n;
}
/* ---------- 1 ter. La météo choisie partout, et ses zones sur le radar, la carte et la TEMSI (05/12/2026) ----------
   Avant : la météo d'un METAR n'agissait qu'à moins de 70 km d'un aéroport et sous 9 000 ft ; en route, un choix ne changeait
   rien. Désormais, dès qu'une météo est choisie, elle s'applique là où se trouve l'avion, jusqu'au sommet du phénomène, et
   des zones météo sont créées autour de l'avion, sur la route, au départ et à l'arrivée. Tailles et sommets [ESTIMÉ]. */
var TOP = { cu: 8000, tcu: 30000, st: 2000, sc: 8000, ac: 20000, as: 24000, ns: 18000, cc: 38000, cs: 38000, ci: 40000, lent: 40000, cat: 41000, meca: 3000, therm: 8000, sillage: 3000, orage: 40000, grele: 45000, tempete: 42000, ouragan: 48000, pluie: 16000, neige: 12000, givrage: 9000, brouillard: 1500, nuageux: 25000, vent: 40000 };
function selTop(){ if (!MET.k || MET.k === 'reel') return -1; var t = -1; var all = wxOnly(MET.set); (MET.extra || []).forEach(function(e){ all = uni(all, e.set); }); all.forEach(function(k){ t = Math.max(t, TOP[k] || -1); }); return t; }
function inZone(lat, lon){ if (!MET.loc) return true; var R = MET.regions || [], d = gcKm(lat, lon, MET.loc.lat, MET.loc.lon), m = 0, P = false; R.forEach(function(r){ if (r.ex) return; if (r.pays) { if (hit(r, lat, lon)) P = true; } else m = Math.max(m, r.r); }); return P || d < m * 1.1; }
/* METAR « sur place » dans la zone d'un imprévu, loin des aéroports : METAR composé, lu par le moteur (pluie, orage, vent) */
var EXC = {};
function exMet(agl){ var ex = exAt(S.lat, S.lon); if (!ex.length) return null; var u = inZone(S.lat, S.lon) ? wxOnly(MET.set) : [], I = {}, t = -1;
  ex.forEach(function(e){ u = uni(u, e.set); (e.inc || []).forEach(function(k){ I[k] = 1; }); }); u.forEach(function(k){ t = Math.max(t, TOP[k] || -1); }); if (agl > t) return null;
  var L = metNear(S.lat, S.lon)[0], key = u.join() + '|' + Object.keys(I).join(); if (!L) return null;
  if (!EXC[key]) { try { EXC[key] = parseMetar(metarCombo(L[1].icao || ATC.dep, u, I)); } catch (e) { EXC[key] = null; } } return EXC[key]; }
window.__PS_WXSEL__ = function(agl){ try { var x = exMet(agl); if (x) return x; if (agl > selTop() || !inZone(S.lat, S.lon) || !wxOnly(MET.set).length) return null; var L = metNear(S.lat, S.lon)[0]; return L ? L[1] : null; } catch (e) { return null; } };
var COL = { tcu: '#ff1744', cu: '#b0bec5', st: '#90a4ae', sc: '#90a4ae', ac: '#78909c', as: '#8d99a3', ns: '#546e7a', cc: '#b3c7d1', cs: '#c5d3da', ci: '#cfd8dc', lent: '#ab47bc', cat: '#ff9800', meca: '#8d6e63', therm: '#ffb300', sillage: '#26a69a', orage: '#d32f2f', grele: '#8e24aa', tempete: '#b71c1c', ouragan: '#6a1b9a', pluie: '#1e88e5', neige: '#64b5f6', givrage: '#00acc1', brouillard: '#9e9e9e', vent: '#f9a825', nuageux: '#78909c' };
var LAB = { tcu: 'Cumulus à croissance explosive', cu: 'Cumulus', st: 'Stratus', sc: 'Stratocumulus', ac: 'Altocumulus', as: 'Altostratus', ns: 'Nimbostratus', cc: 'Cirrocumulus', cs: 'Cirrostratus', ci: 'Cirrus', lent: 'Ondes de relief', cat: 'Turbulence en air clair', meca: 'Turbulence mécanique', therm: 'Turbulence thermique', sillage: 'Turbulence de sillage', orage: 'Orages (CB)', grele: 'Orages de grêle (CB)', tempete: 'Ligne de grains (tempête)', ouragan: 'Ouragan', pluie: 'Pluie', neige: 'Neige', givrage: 'Bruine verglaçante (givrage)', brouillard: 'Brouillard', vent: 'Vent fort', nuageux: 'Couche nuageuse' };
function ll(lat, lon, n, e){ return [lat + n / 111320, lon + e / (111320 * Math.cos(lat * Math.PI / 180))]; }
function regionsFor(set, LOC, force){
  var R = []; if (!MI) return R; var w = wxOnly(set || []); if (!w.length || (MET.k === 'reel' && !force)) return R;
  var A = [], D = APTS[ATC.dep], Z = APTS[MI.dest], h = S.psi || 0, k = 1;
  if (LOC) { A.push(['lieu', [LOC.lat, LOC.lon]]); k = 1.5; }                // emplacement choisi sur la carte : une seule zone, plus grande
  else {
    A.push(['avion', ll(S.lat, S.lon, 22000 * Math.cos(h), 22000 * Math.sin(h))]);       // devant l'avion : visible tout de suite
    if (D) A.push(['départ', [D.lat, D.lon]]); if (Z) A.push(['arrivée', [Z.lat, Z.lon]]);
    if (D && Z && typeof gcFrac === 'function') [0.3, 0.5, 0.7].forEach(function(f){ var q = gcFrac(D.lat, D.lon, Z.lat, Z.lon, f); A.push(['route', q]); }); }
  var conv = ['ouragan', 'tempete', 'grele', 'orage'].filter(function(k){ return w.indexOf(k) >= 0; })[0];
  var prec = ['neige', 'givrage', 'pluie'].filter(function(k){ return w.indexOf(k) >= 0; })[0];
  var apt = function(a){ return a[0] === 'départ' || a[0] === 'arrivée' || a[0] === 'lieu' || a[0] === 'avion'; };
  A.forEach(function(a, i){ var la = a[1][0], lo = a[1][1], add = function(kk, r, o){ R.push(Object.assign({ k: kk, lat: la, lon: lo, r: r * k, at: a[0] }, o || {})); };
    /* orages au voisinage (VCTS) : décalés de ≈ 17 km des aéroports et de la route, pour qu'on les voie au radar et qu'on les contourne ;
       à l'endroit choisi sur la carte, ils sont exactement là */
    if (conv) { var off = a[0] === 'lieu' || conv === 'ouragan' ? [0, 0] : [14000, 10000], cq = ll(la, lo, off[0], off[1]);
      R.push({ k: conv, lat: cq[0], lon: cq[1], r: (conv === 'ouragan' ? 120 : conv === 'tempete' ? 45 : 25) * k, at: a[0] }); }
    if (prec) { var q = ll(la, lo, 9000, -12000); R.push({ k: prec, lat: q[0], lon: q[1], r: 45 * k, at: a[0] }); }
    if (w.indexOf('brouillard') >= 0 && a[0] !== 'route') add('brouillard', 20);
    if (w.indexOf('vent') >= 0 && !conv) add('vent', 60);
    if (w.indexOf('nuageux') >= 0 && !conv && !prec) add('nuageux', 60);
    if (w.indexOf('tcu') >= 0) { var t2 = ll(la, lo, -10000, 15000); R.push({ k: 'tcu', lat: t2[0], lon: t2[1], r: 15 * k, at: a[0] }); }
    ['cu', 'st', 'sc', 'ac', 'as', 'ns', 'cc', 'cs', 'ci', 'lent'].forEach(function(c){ if (w.indexOf(c) >= 0) add(c, c === 'ci' || c === 'cs' || c === 'cc' ? 120 : c === 'lent' ? 50 : 60); });
    if (w.indexOf('cat') >= 0 && (a[0] === 'route' || a[0] === 'lieu' || a[0] === 'avion')) add('cat', 150);
    if (w.indexOf('meca') >= 0 && apt(a)) add('meca', 40);
    if (w.indexOf('therm') >= 0 && apt(a)) add('therm', 40);
    if (w.indexOf('sillage') >= 0 && (a[0] === 'départ' || a[0] === 'arrivée' || a[0] === 'lieu')) add('sillage', 8);
  });
  /* règle de l'auteur (13/12/2026 11:08) : « toute situation météo doit couvrir au minimum un rayon de 50 km » */
  R.forEach(function(r){ if (r.k !== 'sillage' && r.r < RMIN) r.r = RMIN; });
  if (!force) paysFor(w, LOC).forEach(function(r){ R.unshift(r); });
  return R;
}
var RMIN = 50;
/* … « dont l'avion est le centre » ; précision de l'auteur (13/12/2026 17:32) : le centre est la position de l'avion AU MOMENT où la
   météo est choisie, puis la zone reste fixe au sol : si l'avion se déplace, il quitte le centre et la météo agit comme en situation réelle
   (pas de cellule radar propre : les orages restent ceux des zones) */
function followReg(R, set){ try { if (!MI || MET.k === 'reel') { MET.anc = null; return null; } var w = wxOnly(set || MET.set || []).filter(function(k){ return k !== 'sillage'; }); if (!w.length) { MET.anc = null; return null; }
  var key0 = (set || MET.set || []).join(',') + '|' + JSON.stringify(MET.loc || null), anc = MET.anc && MET.anc.key === key0 ? MET.anc : null;
  var inside = !MET.loc || R.some(function(r){ return !r.ex && !r.follow && hit(r, anc ? anc.lat : S.lat, anc ? anc.lon : S.lon); }); if (!inside) return null;
  var ks = PAYS_K.filter(function(k){ return w.indexOf(k) >= 0; }); if (!ks.length) ks = w.slice(0, 3);
  var key = (set || MET.set || []).join(',') + '|' + JSON.stringify(MET.loc || null); if (!MET.anc || MET.anc.key !== key) MET.anc = { key: key, lat: S.lat, lon: S.lon };   /* ancrage au choix */
  return { k: ks[0], ks: ks, lat: MET.anc.lat, lon: MET.anc.lon, r: RMIN, at: 'avion au choix de la météo (centre fixe)', follow: true }; } catch (e) { return null; } }
/* … et dans ces 50 km, la météo choisie seule : sans orage choisi, les cellules orageuses propres au moteur sont retirées de la zone
   fixe (rendues avec la météo réelle ou quand la zone change) */
var STASH = [];
function stormFree(){ if (typeof WXR === 'undefined' || !WXR.cells) return; var keep = MET.k === 'reel' || !MI || wxOnly(MET.set || []).some(function(k){ return ['ouragan', 'tempete', 'grele', 'orage', 'tcu'].indexOf(k) >= 0; });
  if (keep) { if (STASH.length) { WXR.cells.push.apply(WXR.cells, STASH); STASH = []; } return; }
  var F = (MET.regions || []).find(function(r){ return r.follow; }); if (!F) { if (STASH.length) { WXR.cells.push.apply(WXR.cells, STASH); STASH = []; } return; }   /* zone fixe : centre = avion au choix */
  WXR.cells = WXR.cells.filter(function(c){ if (c.ps || c.strat) return true; if (gcKm(c.lat, c.lon, F.lat, F.lon) < RMIN + c.r) { if (c.m) c.m.visible = false; STASH.push(c); return false; } return true; });
  STASH = STASH.filter(function(c){ if (gcKm(c.lat, c.lon, F.lat, F.lon) >= RMIN + c.r) { WXR.cells.push(c); return false; } return true; }); }
var wbS = window.wxBuild; if (typeof wbS === 'function') window.wxBuild = function(){ STASH = []; return wbS.apply(this, arguments); };
setInterval(function(){ try { stormFree(); } catch (e) {} }, 1000);
/* (13/12 17:32) plus de recentrage sur l'avion en mouvement : la zone est recalculée seulement quand la météo ou son emplacement change */
/* météo à l'échelle du pays (demande du 06/12/2026 15:35 : « la météo doit être sur une grande partie de la carte de France, ou du pays
   duquel décolle ou atterrit l'avion ») : en plus des zones locales, une zone couvre le pays de départ et celui d'arrivée.
   France métropolitaine : contour simplifié [ESTIMÉ, ≈ 24 points] ; autres pays : disque centré sur le pays [ESTIMÉ] ;
   États-Unis et pays inconnus : disque de 400 à 450 km autour de l'aéroport (pays trop grand ou non répertorié). */
var FR_POLY = [[51.09, 2.54], [50.1, 4.2], [49.5, 5.9], [49.0, 8.2], [47.6, 7.6], [46.4, 6.1], [45.9, 7.0], [44.1, 7.7], [43.8, 7.5], [43.1, 6.0], [43.5, 3.4], [42.4, 3.2],
  [42.8, 0.7], [43.3, -1.8], [44.6, -1.25], [46.2, -1.2], [47.3, -2.5], [47.8, -4.4], [48.6, -4.8], [48.8, -3.0], [48.6, -1.5], [49.7, -1.9], [49.4, 0.1], [50.0, 1.4], [50.9, 1.6]];
var PAYS = { LF: ['France', 46.6, 2.4, 520, FR_POLY], FM: ['La Réunion', -21.12, 55.53, 110], LI: ['Italie', 42.8, 12.5, 520], LS: ['Suisse', 46.8, 8.2, 190],
  LE: ['Espagne', 40.2, -3.6, 520], ED: ['Allemagne', 51.1, 10.4, 420], EG: ['Royaume-Uni', 53.8, -2.4, 420], EB: ['Belgique', 50.6, 4.6, 130], K: ['États-Unis (région)', 0, 0, 450] };
var PAYS_K = ['ouragan', 'tempete', 'grele', 'orage', 'neige', 'givrage', 'pluie', 'brouillard', 'nuageux', 'st', 'sc', 'cu', 'ac', 'ci', 'vent'];
function paysOf(icao){ var a = APTS[icao]; if (!a) return null; var P = PAYS[String(icao).slice(0, 2)] || (/^K/.test(icao) ? PAYS.K : null);
  if (!P) return { n: 'Région de ' + icao, lat: a.lat, lon: a.lon, r: 400, id: icao };
  if (P === PAYS.K) return { n: P[0], lat: a.lat, lon: a.lon, r: P[3], id: 'K' };
  return { n: P[0], lat: P[1], lon: P[2], r: P[3], poly: P[4] || null, id: String(icao).slice(0, 2) }; }
function paysFor(w, LOC){ var ks = PAYS_K.filter(function(k){ return w.indexOf(k) >= 0; }); if (!ks.length || !MI) return [];
  var ic = LOC ? (LOC.k === 'dep' ? [ATC.dep] : LOC.k === 'dest' ? [MI.dest] : []) : [ATC.dep, MI.dest], seen = {}, R = [];
  ic.forEach(function(c){ var p = c && paysOf(c); if (!p || seen[p.id]) return; seen[p.id] = 1;
    R.push({ k: ks[0], ks: ks, lat: p.lat, lon: p.lon, r: p.r, poly: p.poly, pays: p.n, at: 'pays' }); });
  return R; }
function pip(P, la, lo){ var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var a = P[i], b = P[j];
  if ((a[0] > la) !== (b[0] > la) && lo < (b[1] - a[1]) * (la - a[0]) / (b[0] - a[0]) + a[1]) c = !c; } return c; }
function hit(r, la, lo){ return r.poly ? pip(r.poly, la, lo) : gcKm(la, lo, r.lat, r.lon) < r.r; }
window.__PS_PAYS__ = { of: paysOf, hit: hit, poly: FR_POLY, rmin: function(){ return RMIN; }, stash: function(){ return STASH; }, stormFree: stormFree };
/* zones de la météo choisie + zones des imprévus ajoutés en vol (06/12/2026) */
function regions(set){ var R = regionsFor(set || MET.set, MET.loc); (MET.extra || []).forEach(function(e){ regionsFor(e.set, e.loc, true).forEach(function(r){ r.ex = e.id; R.push(r); }); }); var f = followReg(R, set); if (f) R.push(f); return R; }
function exAt(lat, lon){ return (MET.extra || []).filter(function(e){ return gcKm(lat, lon, e.loc.lat, e.loc.lon) < e.r * 1.1; }); }
function uni(a, b){ var o = a.slice(); b.forEach(function(k){ if (o.indexOf(k) < 0) o.push(k); }); return o; }
/* cellules du radar météo (écho), des nuages 3D et de la turbulence du moteur : WXR.cells, marquées « ps » */
function cellsPays(r){ var C = [], seed = 0, i, n = 0, ks = r.ks || [r.k]; for (i = 0; i < r.pays.length; i++) seed = (seed * 31 + r.pays.charCodeAt(i)) >>> 0;
  var rnd = function(){ seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, la0, la1, lo0, lo1;
  if (r.poly) { la0 = 90; la1 = -90; lo0 = 180; lo1 = -180; r.poly.forEach(function(q){ la0 = Math.min(la0, q[0]); la1 = Math.max(la1, q[0]); lo0 = Math.min(lo0, q[1]); lo1 = Math.max(lo1, q[1]); }); }
  else { var dl = r.r / 111.32, dn = dl / Math.cos(r.lat * Math.PI / 180); la0 = r.lat - dl; la1 = r.lat + dl; lo0 = r.lon - dn; lo1 = r.lon + dn; }
  var pt = function(){ for (var t = 0; t < 40; t++) { var la = la0 + rnd() * (la1 - la0), lo = lo0 + rnd() * (lo1 - lo0); if (hit(r, la, lo)) return [la, lo]; } return [r.lat, r.lon]; };
  var conv = ['ouragan', 'tempete', 'grele', 'orage'].filter(function(k){ return ks.indexOf(k) >= 0; })[0], prec = ['neige', 'givrage', 'pluie'].filter(function(k){ return ks.indexOf(k) >= 0; })[0];
  var sc = Math.max(0.35, Math.min(1, r.r / 520));
  if (conv) { n = Math.round(14 * sc); for (i = 0; i < n; i++) { var p = pt(); C.push([p[0], p[1], 9 + rnd() * 7, conv === 'grele' ? 1 : 0.75 + rnd() * 0.2, (TOP[conv] || 40000) - rnd() * 8000]); } }
  if (prec) { n = Math.round(10 * sc); for (i = 0; i < n; i++) { var q = pt(); C.push([q[0], q[1], 30 + rnd() * 20, prec === 'pluie' ? 0.4 : prec === 'neige' ? 0.3 : 0.22, prec === 'givrage' ? 9000 : 14000, 1]); } }
  return C; }
function cellsFor(r){ if (r.follow) return []; var C = r.pays ? cellsPays(r) : [], o = { ps: 1 };
  if (r.pays) {} else if (r.k === 'orage' || r.k === 'grele') { var c1 = r.k === 'grele' ? 1 : 0.85, t1 = TOP[r.k]; C.push([r.lat, r.lon, 12, c1, t1]); var q = ll(r.lat, r.lon, 15000, 14000); C.push([q[0], q[1], 8, c1 * 0.8, t1 - 6000]); }
  else if (r.k === 'tempete') { for (var i = -2; i <= 2; i++) { var p = ll(r.lat, r.lon, i * 14000, -i * 6000); C.push([p[0], p[1], 9, 0.95, 42000]); } }
  else if (r.k === 'ouragan') { for (var j = 0; j < 10; j++) { var a = j / 10 * 2 * Math.PI, d = 45000 + j * 4000, p2 = ll(r.lat, r.lon, d * Math.cos(a), d * Math.sin(a)); C.push([p2[0], p2[1], 18, 0.9, 48000]); } }
  else if (r.k === 'pluie') { C.push([r.lat, r.lon, 35, 0.4, 16000, 1]); }
  else if (r.k === 'neige') { C.push([r.lat, r.lon, 35, 0.3, 12000, 1]); }
  else if (r.k === 'givrage') { C.push([r.lat, r.lon, 40, 0.22, 9000, 1]); }
  else if (r.k === 'tcu') { C.push([r.lat, r.lon, 10, 0.6, 15000, 0, 1]); }               // croissance explosive : l'écho grossit et vire au rouge
  return C.map(function(c, i){ return Object.assign({ lat: c[0], lon: c[1], r: c[2], core: c[3], top: c[4], seed: 50 + i * 2.3 + r.lat, strat: !!c[5], grow: c[6] ? performance.now() : 0 }, o); }); }
/* cumulus à croissance explosive : en ≈ 8 min, l'écho passe du jaune au rouge et le sommet monte de 15 000 à 40 000 ft [ESTIMÉ] */
setInterval(function(){ try { var now = performance.now(); (WXR.cells || []).forEach(function(c){ if (!c.grow) return; var g = Math.min(1, (now - c.grow) / 480000), st = Math.floor(g * 4);
  c.core = 0.6 + 0.35 * g; c.r = 10 + 4 * g; c.top = 15000 + 25000 * g; if (c.gs !== st) { c.gs = st; try { if (c.m) { scene.remove(c.m); c.m = null; } } catch (e) {} } }); } catch (e) {} }, 2000);
function placeCells(){
  if (typeof WXR === 'undefined') return;
  WXR.cells = WXR.cells.filter(function(c){ if (c.ps) { try { if (c.m) scene.remove(c.m); } catch (e) {} return false; } return true; });
  (MET.regions || []).forEach(function(r){ var C = cellsFor(r); C.forEach(function(c){ c.reg = r; }); WXR.cells.push.apply(WXR.cells, C); });
  /* incident micro-rafale : cellule de cisaillement en finale à l'arrivée, détectée par le radar (PWS) */
  try { if (INC.on.ws && MI && MI.dest && MI.destRw && typeof rwStart === 'function') { var rw = rwStart(MI.dest, MI.destRw), H = rw.hdg * Math.PI / 180, q = ll(rw.lat, rw.lon, -6500 * Math.cos(H), -6500 * Math.sin(H));
    WXR.cells.push({ lat: q[0], lon: q[1], r: 2.4, core: 0.45, top: 12000, seed: 7.7, ws: true, ps: 1 }); } } catch (e) {}
}
function setRegions(set){ MET.regions = regions(set); placeCells(); }
/* Déplacement : les zones hors aérodrome avancent avec le vent de leur altitude, à l'horloge simulée. Les zones des aérodromes restent liées
   à leur METAR. Échos radar, effets, carte et exploration lisent la même position. */
var MOV = ['orage', 'grele', 'tempete', 'tcu', 'pluie', 'neige', 'givrage', 'cat'], mvT = null;
window.__PS_MOVE__ = function(r){ if (r.pays || r.follow || r.at === 'départ' || r.at === 'arrivée' || MOV.indexOf(r.k) < 0) return null; if (!r.mv) { try { var w = windAt(r.lat, r.lon, (r.k === 'cat' ? 34000 : 12000) * FT); r.mv = [w[0] * 0.8, w[1] * 0.8]; } catch (e) { r.mv = [0, 0]; } } return r.mv; };
function moveStep(){ try { if (typeof simMs === 'undefined' || !MI) return; if (mvT == null || simMs < mvT || simMs - mvT > 3600000) { mvT = simMs; return; } var dt = (simMs - mvT) / 1000; if (dt < 1) return; mvT = simMs;
  (MET.regions || []).forEach(function(r){ var v = window.__PS_MOVE__(r); if (!v) return; var q = ll(r.lat, r.lon, v[1] * dt, v[0] * dt), da = q[0] - r.lat, d0 = q[1] - r.lon; r.lat = q[0]; r.lon = q[1];
    (WXR.cells || []).forEach(function(c){ if (c.reg === r) { c.lat += da; c.lon += d0; } }); }); } catch (e) {} }
setInterval(moveStep, 1000);
/* STAB-001 (19/12) : la minuterie seule laissait lire une position en retard quand une image longue bloquait la page (3 s mesurées). Lire les
   zones recalcule d'abord leur position à l'instant simulé : carte, coupe, radar, 3D et effets voient tous la même, pause et temps accéléré compris. */
(function(){ var R = MET.regions, busy = false; Object.defineProperty(MET, 'regions', { configurable: true, enumerable: true, set: function(v){ R = v; },
  get: function(){ if (!busy) { busy = true; try { moveStep(); } finally { busy = false; } } return R; } }); window.__PS_WXNOW__ = function(){ return MET.regions; }; })();
var wb0 = window.wxBuild; if (typeof wb0 === 'function') window.wxBuild = function(){ var r = wb0.apply(this, arguments); try { MET.regions = regions(MET.set); placeCells(); } catch (e) {} return r; };
/* sur la carte de position en vol (moteur : crochet ajouté dans prepare()) */
function paysLab(r){ return 'Météo ' + r.pays + ' : ' + (r.ks || [r.k]).map(function(k){ return LAB[k] || k; }).join(', ') + ' [SIMULÉ]'; }
window.__PS_MAPWX__ = function(g, P, kpp, w, h){ var R = MET.regions || []; if (!R.length) return;
  R.forEach(function(r){ if (!r.pays) return; var c = P(r.lat, r.lon), rr = r.r / kpp; g.save(); g.beginPath();
    if (r.poly) r.poly.forEach(function(q, i){ var z = P(q[0], q[1]); if (i) g.lineTo(z[0], z[1]); else g.moveTo(z[0], z[1]); }), g.closePath(); else g.arc(c[0], c[1], rr, 0, 2 * Math.PI);
    if (!(window.__PS_CHAMP__ && __PS_CHAMP__.remplace(r.k))) { g.globalAlpha = 0.2; g.fillStyle = COL[r.k]; g.fill(); } g.globalAlpha = 0.9; g.setLineDash([8, 5]); g.lineWidth = 2; g.strokeStyle = COL[r.k]; g.stroke(); g.setLineDash([]);
    if (rr > 30) { g.font = '700 11px Inter,sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.6)'; var t = paysLab(r), y = c[1] + Math.min(rr * 0.5, h * 0.3);
      g.strokeText(t, c[0], y); g.fillStyle = '#fff'; g.fillText(t, c[0], y); }
    g.restore(); });
  R.forEach(function(r){ if (r.pays || !LAB[r.k] || r.k === 'soleil' || r.k === 'degage') return;   /* 16/12 20:18 : beau temps par défaut = pas de zone dessinée (cercle bleu « undefined ») */ if (window.__PS_CHAMP__ && __PS_CHAMP__.remplace(r.k)) return; var c = P(r.lat, r.lon), rr = Math.max(4, r.r / kpp); if (c[0] + rr < 0 || c[0] - rr > w || c[1] + rr < 0 || c[1] - rr > h) return;
    g.save(); g.globalAlpha = 0.28; g.fillStyle = COL[r.k]; g.beginPath(); g.arc(c[0], c[1], rr, 0, 2 * Math.PI); g.fill();
    g.globalAlpha = 0.95; g.setLineDash([5, 4]); g.lineWidth = 1.6; g.strokeStyle = COL[r.k]; g.stroke(); g.setLineDash([]);
    if (rr > 14) { g.font = '600 10px Inter,sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(LAB[r.k], c[0], c[1] - Math.min(rr, 40) + 12); }
    g.restore(); }); };
/* fond géographique des cartes des documents (TEMSI, WINTEM, carte de route) : planisphère du simulateur (texture Natural Earth),
   recadré sur la zone de la carte ; projection identique (longitude et latitude linéaires) */
var BGC = {};
window.__PS_DOCBG__ = function(p){ try { if (!(p.x1 - p.x0 > 4)) return ''; var key = [p.x0, p.x1, p.y0, p.y1].map(function(v){ return v.toFixed(2); }).join();
  if (!BGC[key]) { var im = typeof texDay !== 'undefined' && texDay.image; if (!im || !im.width) return '';
    var c = document.createElement('canvas'); c.width = p.W; c.height = p.H; var g = c.getContext('2d'), IW = im.width, IH = im.height;
    var sx = (p.x0 + 180) / 360 * IW, sw = (p.x1 - p.x0) / 360 * IW, sy = (90 - p.y1) / 180 * IH, sh = (p.y1 - p.y0) / 180 * IH;
    g.drawImage(im, sx, sy, sw, sh, 0, 0, p.W, p.H); if (sx < 0) g.drawImage(im, sx + IW, sy, sw, sh, 0, 0, p.W, p.H); if (sx + sw > IW) g.drawImage(im, sx - IW, sy, sw, sh, 0, 0, p.W, p.H);
    BGC[key] = c.toDataURL('image/jpeg', 0.72); }
  return '<image href="' + BGC[key] + '" x="0" y="0" width="' + p.W + '" height="' + p.H + '" preserveAspectRatio="none" opacity=".55"/><rect width="' + p.W + '" height="' + p.H + '" fill="#ffffff" fill-opacity=".35"/>'; } catch (e) { return ''; } };
/* sur la carte TEMSI des documents (moteur : crochet ajouté dans prepare()) */
window.__PS_DOCWX__ = function(p, XY){ var R = MET.regions || []; if (!R.length) return '';
  var o = '', out = {}, inn = {};
  R.forEach(function(r){ if (!r.pays) return; var c = XY(p, r.lon, r.lat), rx = r.r / (111.32 * Math.cos(r.lat * Math.PI / 180)) / (p.x1 - p.x0) * p.W, ry = r.r / 110.57 / (p.y1 - p.y0) * p.H;
    if (c[0] < -rx || c[0] > p.W + rx || c[1] < -ry || c[1] > p.H + ry) { out[paysLab(r)] = 1; return; } inn[paysLab(r)] = 1;
    var sh = r.poly ? '<path d="' + r.poly.map(function(q, i){ var z = XY(p, q[1], q[0]); return (i ? 'L' : 'M') + z[0].toFixed(1) + ' ' + z[1].toFixed(1); }).join('') + 'Z"'
      : '<ellipse cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '"';
    o += sh + ' class="ps-pays" fill="' + COL[r.k] + '26" stroke="' + COL[r.k] + '" stroke-width="2" stroke-dasharray="9 5"/>'
      + '<text x="' + c[0].toFixed(1) + '" y="' + (c[1] + Math.min(ry * 0.5, p.H * 0.3)).toFixed(1) + '" font-size="11" font-weight="700" text-anchor="middle" fill="' + COL[r.k] + '" stroke="#fff" stroke-width="3" paint-order="stroke">' + paysLab(r).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>'; });
  R.forEach(function(r){ if (r.pays || !LAB[r.k]) return; var c = XY(p, r.lon, r.lat), rx = r.r / (111.32 * Math.cos(r.lat * Math.PI / 180)) / (p.x1 - p.x0) * p.W, ry = r.r / 110.57 / (p.y1 - p.y0) * p.H;
    if (c[0] < -rx || c[0] > p.W + rx || c[1] < -ry || c[1] > p.H + ry) { out[LAB[r.k]] = 1; return; } inn[LAB[r.k]] = 1;
    o += '<ellipse cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" rx="' + Math.max(6, rx).toFixed(1) + '" ry="' + Math.max(6, ry).toFixed(1) + '" fill="' + COL[r.k] + '33" stroke="' + COL[r.k] + '" stroke-width="2.5" stroke-dasharray="6 4"/>'
      + '<text x="' + c[0].toFixed(1) + '" y="' + (c[1] - Math.max(6, ry) - 4).toFixed(1) + '" font-size="11" font-weight="700" text-anchor="middle" fill="' + COL[r.k] + '">' + LAB[r.k] + '</text>'; });
  var leg = Object.keys(inn).concat(Object.keys(out)).filter(function(k, i, a){ return a.indexOf(k) === i; });
  var t = 'Météo choisie [SIMULÉ] : ' + (leg.join(', ') || 'par défaut (jour ensoleillé ou nuit dégagée, air sec, sans vent)') + (Object.keys(out).length ? ' — zones hors de cette carte (départ, route ou arrivée) : voir la carte de position en vol et le radar' : '');
  return o + '<rect x="6" y="' + (p.H - 46) + '" width="' + (p.W - 12) + '" height="22" rx="4" fill="#fff" fill-opacity=".88" stroke="#c62828"/><text x="12" y="' + (p.H - 31) + '" font-size="11" font-weight="700" fill="#c62828">' + t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>'; };
/* ---------- imprévus météorologiques en vol (06/12/2026) : la météo évolue comme en réalité, le pilote doit adapter ses décisions ----------
   Chaque imprévu ajoute une zone (devant l'avion, à sa position ou à destination) sans effacer la météo préparée en salle. */
var IMP = [
  ['orage-route', 'Un orage se forme sur la route, devant vous', ['orage', 'tcu'], 'ahead', 70, [], 'Éviter l\'orage largement (distance fixée par l\'exploitant), demander tôt un changement de route au contrôle'],
  ['grains', 'Ligne de grains (tempête) en travers de la route', ['tempete'], 'ahead', 110, [], 'Contourner toute la ligne, attendre ou dérouter. Une zone sans écho entre deux cellules n\'est pas un passage sûr : la pluie peut masquer ce qui est derrière'],
  ['cat', 'Turbulence en air clair à votre niveau', ['cat'], 'here', 0, [], 'Ceintures attachées, vitesse de pénétration en turbulence, demander un autre niveau'],
  ['givre', 'Givrage sévère dans les nuages devant vous', ['givrage', 'st'], 'ahead', 50, ['givre'], 'Quitter la zone givrante et utiliser les protections prévues par le manuel de l\'appareil ; un avion non certifié ne doit pas y entrer'],
  ['fog-dest', 'Brouillard à destination : visibilité sous les minima', ['brouillard'], 'dest', 0, ['minima'], 'Attendre en circuit d\'attente ou dérouter vers le terrain de dégagement'],
  ['ts-dest', 'Orage sur l\'aérodrome de destination', ['orage'], 'dest', 0, [], 'Attendre que l\'orage passe ou dérouter'],
  ['ws-dest', 'Micro-rafale en finale à destination', ['orage'], 'dest', 0, ['ws'], 'Ne pas poursuivre l\'approche ; appliquer la procédure de cisaillement de l\'appareil'],
  ['xwind-dest', 'Vent de travers fort à l\'arrivée', ['vent'], 'dest', 0, ['travers'], 'Vérifier la limite de vent de travers de l\'appareil ; autre piste ou dégagement'],
  ['snow-dest', 'Neige et piste contaminée à destination', ['neige'], 'dest', 0, ['piste'], 'Recalculer la distance d\'atterrissage, autofrein plus fort']
];
function imprevu(id){ if (MET.annT) { clearTimeout(MET.annT); MET.annT = 0; plein(); } var d = IMP.filter(function(x){ return x[0] === id; })[0]; if (!d || !MI) return; var loc, h = S.psi || 0, Z = APTS[MI.dest];
  if (d[3] === 'ahead') { var q = ll(S.lat, S.lon, d[4] * 1000 * Math.cos(h), d[4] * 1000 * Math.sin(h)); loc = { lat: q[0], lon: q[1] }; }
  else if (d[3] === 'dest' && Z) loc = { lat: Z.lat, lon: Z.lon }; else loc = { lat: S.lat, lon: S.lon };
  var e = { id: id + '-' + Date.now(), k: id, n: d[1], set: d[2].slice(), loc: loc, inc: d[5].slice(), t: simMs };
  var rr = regionsFor(e.set, loc, true); e.r = rr.reduce(function(m, r){ return Math.max(m, r.r + gcKm(loc.lat, loc.lon, r.lat, r.lon)); }, 20);
  /* OBS-09 (20/12/2026) : un imprévu s'ajoutait sans contrôle à la météo préparée et aux autres imprévus, d'où des mélanges impossibles autour de l'avion.
     Mode « météo cohérente » (par défaut) : refus si l'imprévu contredit la météo imposée par l'élève ou un autre imprévu dont la zone recouvre la sienne
     (même table NO que les cases du panneau ; un phénomène local à une autre altitude ou ailleurs reste possible). Mode instructeur : accepté, mais
     signalé partout comme TEST ARTIFICIEL, jamais présenté comme une situation naturelle. */
  var cf = conflits(e);
  if (cf.length) { if (MET.mode !== 'instructeur') { MET.refus = { n: d[1], c: cf, t: simMs }; flash('IMPRÉVU REFUSÉ (météo cohérente) : ' + d[1] + ' — ' + cf[0] + '. Le mode instructeur permet ce test, signalé comme artificiel.', 'red'); return null; }
    e.artificiel = true; e.conflits = cf; }
  MET.refus = null;
  MET.extra = (MET.extra || []).concat([e]); e.apporte = e.inc.filter(function(k){ return !INC.on[k]; }); e.inc.forEach(function(k){ if (k === 'ws' || k === 'piste' || k === 'turb' || k === 'foudre') { INC.on[k] = 1; if (k === 'ws') MET.wsLast = -1e9; } });
  if (e.set.length) { var pk1 = {}; e.set.concat(e.inc).forEach(function(k){ (TOUCHE[k] || []).forEach(function(q){ pk1[q] = 1; }); }); if (!(MET.extra.length > 1) && !wxOnly(MET.set).some(function(k){ return TOUCHE[k]; })) Object.keys(pk1).forEach(function(q){ MET.f[q] = 0.1; }); MET.fv = 1 / 7; Object.keys(pk1).forEach(function(q){ MET.fb[q] = 1; }); }
  EXC = {}; applySet(MET.set);
  flash((e.artificiel ? 'TEST INSTRUCTEUR — COMBINAISON ARTIFICIELLE (' + e.conflits[0] + ') : ' : 'IMPRÉVU MÉTÉO [SIMULÉ] : ') + d[1] + '. À décider : ' + d[6] + '.', 'red'); return e; }
function conflits(e){ var out = [], sk = skyK(), base = (MET.set || []).filter(function(x){ return sk.indexOf(x) < 0; });
  e.set.forEach(function(k){ var w = why(k, base); if (w && out.indexOf(w) < 0) out.push(w); });
  (MET.extra || []).forEach(function(x){ if (gcKm(e.loc.lat, e.loc.lon, x.loc.lat, x.loc.lon) >= (e.r || 20) + (x.r || 20)) return; e.set.forEach(function(k){ var w = why(k, x.set.filter(function(y){ return e.set.indexOf(y) < 0; })); if (w && out.indexOf(w) < 0) out.push(w); }); });
  return out; }
function artificiel(){ return (MET.extra || []).some(function(x){ return x.artificiel; }); }
try { MET.mode = localStorage.getItem('ps-wxmode') === 'instructeur' ? 'instructeur' : 'coherent'; } catch (er) { MET.mode = 'coherent'; }
/* 25/12/2026 11:17 : « annuler les imprévus » les décoche un par un, dans l'ordre inverse de leur activation (le dernier d'abord). Avant, les incidents apportés par un imprévu restaient cochés. */
function oterImprevu(id){ var L = MET.extra || [], e = L.filter(function(x){ return x.id === id; })[0]; if (!e) return; MET.extra = L.filter(function(x){ return x !== e; }); (e.apporte || []).forEach(function(k){ var h = MET.extra.filter(function(x){ return (x.inc || []).indexOf(k) >= 0; })[0]; if (h) h.apporte = (h.apporte || []).concat([k]); else delete INC.on[k]; }); EXC = {}; applySet(MET.set); }
function oterIncident(k){ if (!INC.on[k]) return; delete INC.on[k]; EXC = {}; applySet(MET.set); }
/* 26/12/2026 07:19 et 07:23 (auteur) : la météo se défait et se forme dans l'ordre de la nature : la pluie vient du nuage, donc la pluie cesse AVANT le nuage ; la tempête faiblit, puis grêle, pluie,
   vent, nuages, ciel dégagé. À l'activation, le chemin inverse : nuage, vent, pluie, orage. Remplace l'ordre inverse d'activation (25/12). Chaque phénomène faiblit peu à peu (MET.f). */
var RANG = { foudre: 0, ws: 1, travers: 2, turb: 6, ouragan: 3, tempete: 4, grele: 5, orage: 5.5, sillage: 6, cat: 6, meca: 6.2, therm: 6.4, lent: 6.6, givre: 7, givrage: 7.2, neige: 7.4, pluie: 7.6, piste: 8, vent: 9, minima: 9.5, brouillard: 10, tcu: 11, cu: 12, ns: 13, nuageux: 13.2, st: 13.4, sc: 13.5, as: 13.6, ac: 13.7, cc: 13.8, cs: 13.9, ci: 14 };
/* ce qui reste quand le phénomène s'affaiblit */
var RESTE = { ouragan: ['vent', 'pluie', 'nuageux'], tempete: ['vent', 'pluie', 'nuageux'], orage: ['pluie', 'nuageux'], grele: ['pluie', 'nuageux'], pluie: ['nuageux'], neige: ['nuageux'], givrage: ['nuageux'], tcu: ['cu'] };
var NUES = ['tcu', 'cu', 'ns', 'nuageux', 'st', 'sc', 'as', 'ac', 'cc', 'cs', 'ci'], MERE = { pluie: 'nuageux', neige: 'nuageux', givrage: 'nuageux', orage: 'tcu', grele: 'tcu', tempete: 'tcu', ouragan: 'nuageux', turb: 'cu' };
function rang(k){ return RANG[k] == null ? 9 : RANG[k]; }
function premier(L){ return L.slice().sort(function(a, b){ return rang(a) - rang(b); }); }
/* intensités de 0 à 1, lues par la pluie, la grêle, la neige, les rafales (SND.wxHere) et par la turbulence de l'avion (destabilise.ts) */
MET.f = { pluie: 1, neige: 1, grele: 1, vent: 1, turb: 1 }; MET.fb = { pluie: 1, neige: 1, grele: 1, vent: 1, turb: 1 }; MET.fv = 0.45;
var TOUCHE = { ouragan: ['pluie', 'vent', 'turb'], tempete: ['grele', 'turb'], orage: ['turb'], grele: ['grele', 'turb'], pluie: ['pluie'], givrage: ['pluie'], neige: ['neige'], vent: ['vent', 'turb'], turb: ['turb'], cat: ['turb'], meca: ['turb'], therm: ['turb'], lent: ['turb'], sillage: ['turb'], tcu: ['turb'], cu: ['turb'], ws: ['turb'], travers: ['vent'] };
function vise(k, v, sec){ MET.fv = 1 / Math.max(0.3, sec); (TOUCHE[k] || []).forEach(function(n){ MET.fb[n] = v; }); }
var tf = performance.now(); setInterval(function(){ var n = performance.now(), d = Math.min(0.5, (n - tf) / 1000); tf = n; Object.keys(MET.f).forEach(function(k){ var c = MET.fb[k] - MET.f[k]; if (c) MET.f[k] += Math.sign(c) * Math.min(Math.abs(c), MET.fv * d); }); window.__PS_FONDU__ = MET.f.turb; }, 100);
if (typeof SND !== 'undefined' && SND.wxHere) { var wh0 = SND.wxHere; SND.wxHere = function(){ var o = wh0.apply(this, arguments), f = MET.f; if (!o || f.pluie === 1 && f.neige === 1 && f.grele === 1 && f.vent === 1) return o; o = Object.assign({}, o); o.rain *= f.pluie; o.snow *= f.neige; if (f.grele < 0.35) o.hail = false; o.gust = o.wind + (Math.max(o.wind, o.gust) - o.wind) * f.vent; return o; }; }
function plein(){ Object.keys(MET.fb).forEach(function(k){ MET.fb[k] = MET.f[k] = 1; }); }
function dernier(L){ return L.slice().sort(function(a, b){ return a.r - b.r; }); }
/* liste des phénomènes en cours, dans l'ordre où ils doivent disparaître */
function ordreFin(quoi){ var L = [], g = 0; if (quoi !== 'imp') ordre().forEach(function(k){ L.push({ t: 'inc', id: k, k: k, r: rang(k) + (g -= 0.0001) }); }); if (quoi !== 'inc') (MET.extra || []).forEach(function(e){ L.push({ t: 'imp', id: e.id, e: e, k: premier(e.set)[0], r: rang(premier(e.set)[0]) + (g -= 0.0001) }); }); if (quoi === 'tout') wxOnly(MET.set).filter(function(k){ return ['soleil', 'degage', 'sec'].indexOf(k) < 0; }).forEach(function(k){ L.push({ t: 'set', id: k, k: k, r: rang(k) + (g -= 0.0001) }); }); return dernier(L); }
function annuler(quoi, vu, pas){ var L = ordreFin(quoi), nom = {}, out = [], vif = pas != null; INCS.forEach(function(x){ nom[x[0]] = x[1]; }); (MET.extra || []).forEach(function(e){ nom[e.id] = e.n; }); if (MET.annT) clearTimeout(MET.annT); MET.annT = 0;
  function fini(){ MET.annT = 0; plein(); if (quoi === 'tout') { applySet([isNight() ? 'degage' : 'soleil', 'sec']); flash('Ciel dégagé : la perturbation est passée', 'am'); } if (vu) vu(null, 0); }
  function un(){ var q = L.shift(); if (!q) { fini(); return; } if (vif) { oter(q); return; } vise(q.k, 0, 2.2); flash((nom[q.id] || (LAB[q.k] || q.k)) + ' : s\'affaiblit…', 'am'); MET.annT = setTimeout(function(){ oter(q); }, 2400); }
  function oter(q){ var reste = [], cur; if (q.t === 'inc') oterIncident(q.id); else { cur = q.t === 'imp' ? q.e.set : MET.set; if (!vif) { reste = premier(cur).filter(function(k){ return k !== q.k; }); (RESTE[q.k] || []).forEach(function(k){ if (reste.indexOf(k) < 0 && !why(k, reste)) reste.push(k); }); if (['nuageux', 'cu', 'st', 'ns', 'sc', 'as', 'ac', 'cc', 'cs', 'ci'].indexOf(q.k) >= 0) reste = reste.filter(function(k){ return k !== q.k; }); }
      if (q.t === 'imp') { if (reste.length) { q.e.set = reste; EXC = {}; applySet(MET.set); } else oterImprevu(q.id); } else { var ciel = (MET.set || []).filter(function(k){ return k === 'jour' || k === 'nuit'; }); applySet(ciel.concat(vif ? wxOnly(MET.set).filter(function(k){ return k !== q.k; }) : reste)); } }
    if (!vif) plein(); if (reste.length) { flash(NAMES[q.k] ? maj(NAMES[q.k]) + ' : terminé — reste ' + list(premier(reste).map(function(k){ return NAMES[k] || k; })) : 'Affaibli', 'am'); if (q.t === 'imp') L.push({ t: 'imp', id: q.id, e: q.e, k: premier(reste)[0], r: rang(premier(reste)[0]) }); else L = L.filter(function(x){ return x.t !== 'set'; }).concat(reste.map(function(k){ return { t: 'set', id: k, k: k, r: rang(k) }; })); L = dernier(L); }
    else { out.push(q.id); if (vif) flash('Annulé : ' + (nom[q.id] || q.id) + (L.length ? ' — encore ' + L.length : ''), 'am'); if (vu) vu(q.id, L.length); }
    if (reste.length && vu) vu(q.id, L.length); if (pas === 0) un(); else MET.annT = setTimeout(un, vif ? pas : 500); }
  un(); return out; }
function maj(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
/* choix à la main (panneau) : même logique. Cocher un phénomène forme d'abord son nuage ; le décocher laisse son nuage ; ôter un nuage qui produit encore pluie, grêle ou orage fait d'abord cesser ceux-ci. */
function clic(k){ if (MET.annT) { clearTimeout(MET.annT); MET.annT = 0; plein(); } var set = MET.set.slice(), on = set.indexOf(k) >= 0, n = NUES.indexOf(k) >= 0, m = MERE[k];
  if (!on) { var a = m && !set.some(function(x){ return NUES.indexOf(x) >= 0; }) ? [m] : [], sk = skyK(), base = set.filter(function(x){ return sk.indexOf(x) < 0; }); a = a.filter(function(x){ return !why(x, base.concat([k])); }); if (why(k, base) || !a.length) { var w = toggle(k); if (!w) { (TOUCHE[k] || []).forEach(function(q){ MET.f[q] = Math.min(MET.f[q], 0.15); }); if (/tempete|orage|ouragan|grele/.test(k) && set.indexOf('pluie') < 0) { MET.f.pluie = 0.15; MET.fb.pluie = 1; } vise(k, 1, 5); } return w; }
    applySet(base.concat(a)); MET.user = true; flash(maj(NAMES[a[0]]) + ' d\'abord : ' + NAMES[k] + ' en vient', 'am'); MET.annT = setTimeout(function(){ MET.annT = 0; (TOUCHE[k] || []).forEach(function(q){ MET.f[q] = 0.05; }); if (/tempete|orage|ouragan|grele/.test(k)) { MET.f.pluie = 0.1; MET.fb.pluie = 1; } applySet(MET.set.concat([k])); vise(k, 1, 6); if (MET.vu) MET.vu(); }, 2600); return ''; }
  var fils = n && !set.some(function(x){ return x !== k && NUES.indexOf(x) >= 0; }) ? premier(set.filter(function(x){ return MERE[x]; })) : [], L = fils.concat([k]);
  function pas1(){ var q = L.shift(); if (!q) { MET.annT = 0; plein(); if (!wxOnly(MET.set).length) applySet(MET.set.concat([isNight() ? 'degage' : 'soleil'])); if (MET.vu) MET.vu(); return; } vise(q, 0, 2); if (fils.length) flash(maj(NAMES[q]) + ' : s\'affaiblit' + (q === k ? ' et se dissipe' : ' d\'abord, le nuage ensuite'), 'am');
    MET.annT = setTimeout(function(){ var r = MET.set.filter(function(x){ return x !== q; }), mm = MERE[q]; if (mm && !r.some(function(x){ return NUES.indexOf(x) >= 0; })) { var g = mm === 'tcu' ? 'nuageux' : mm; if (!why(g, r)) r.push(g); } MET.user = true; applySet(r); plein(); if (MET.vu) MET.vu(); MET.annT = setTimeout(pas1, 400); }, 2100); }
  pas1(); return ''; }
function clearImprevus(){ return annuler('imp', null, 0); }
window.__PS_WXLAB__ = LAB; window.__PS_WXMOD__ = { reel: function(){ MET.loc = null; MET.extra = []; EXC = {}; Object.keys(INC.on).forEach(function(x){ delete INC.on[x]; }); applySet([]); apply('reel'); }, user: function(){ MET.user = true; MET.defaut = false; }, TOP: TOP, defaut: function(){ return !!MET.defaut; }, skyOnly: skyOnly, IMP: IMP, imprevu: imprevu, clearImprevus: clearImprevus, annuler: annuler, ordreFin: function(q){ return ordreFin(q).map(function(x){ return x.id; }); }, clic: clic, rang: rang, forces: function(){ return Object.assign({}, MET.f); }, vu: function(f){ MET.vu = f; }, ordre: ordre, conflits: conflits, artificiel: artificiel, refus: function(){ return MET.refus || null; }, mode: function(m){ if (m === 'coherent' || m === 'instructeur') { MET.mode = m; try { localStorage.setItem('ps-wxmode', m); } catch (er) {} } return MET.mode || 'coherent'; }, extras: function(){ return (MET.extra || []).slice(); }, setLoc: function(l){ MET.loc = l || null; applySet(MET.set); }, loc: function(){ return MET.loc || null; }, regions: function(){ return (MET.regions || []).slice(); }, CHIPS: CHIPS, INCS: INCS, NO: NO, why: why, toggle: toggle, incToggle: incToggle, available: function(){ return inc0(MET.set); }, set: function(){ return MET.set.slice(); }, name: exName, applySet: applySet, isNight: isNight, metar: metarCombo };

/* Panneau météo du moteur : boutons de choix au-dessus des METAR, source exacte affichée */
var panel0 = window.wxPanelHTML;
window.wxPanelHTML = function(){
  var h = panel0();
  if (MET.k !== 'reel') {
    var p = PRESETS.filter(function(x){ return x[0] === MET.k; })[0], nm = p ? p[1] : exName();
    h = h.replace(/<summary>Météo · [^<]*<\/summary>/, '<summary>Météo · scénario choisi : ' + nm + ' [SIMULÉ]</summary>');
  }
  var b = PRESETS.map(function(x){ return '<button type="button" data-met="' + x[0] + '" title="' + x[2] + '" class="' + (x[0] === MET.k ? 'now' : '') + '">' + x[1] + '</button>'; }).join('');
  var note = '<p class="anote">Choisissez la météo du vol. Un scénario écrit des METAR [SIMULÉ] pour les aérodromes du vol ; l\'ATIS, le vent, les rafales, le QNH, l\'état de la piste, la visibilité, le givrage, la turbulence et les sons en dépendent. « Réel » revient aux METAR observés.</p>';
  return h.replace(/(<summary>[\s\S]*?<\/summary>)/, '$1<div class="wxpick">' + b + '</div>' + note);
};
var bind0 = window.wxBind;
window.wxBind = function(p){
  bind0(p);
  p.querySelectorAll('[data-met]').forEach(function(btn){ btn.onclick = function(){ MET.user = true; apply(btn.dataset.met); }; });
};

/* ---------- 2. État de la piste et freinage ---------- */
function metHere(){ var L = metNear(S.lat, S.lon)[0]; if (!L) return null; if (L[0] < 30) return L[1];   // près d'un aéroport : son METAR (choisi s'il est dans la zone, réel sinon)
  try { var ag0 = (S.alt - elevAt(S.lat, S.lon)) / FT, x = exMet(ag0); if (x) return x; if (ag0 <= selTop() && inZone(S.lat, S.lon) && wxOnly(MET.set).length) return L[1]; } catch (e) {} return null; }   // météo choisie : partout, jusqu'au sommet du phénomène
function rwyState(){
  if (INC.on.piste && S && S.onGround) return { c: 2, n: 'contaminée (incident choisi)', k: 0.35 };   // incident « piste contaminée » [ESTIMÉ]
  var m = metHere(); if (!m) return { c: 6, n: 'sèche', k: 1 };
  var wx = (m.wx || []).join(' ');
  if (/FZ(RA|DZ)/.test(wx) || (/PL/.test(wx) && m.temp <= 0)) return { c: 1, n: 'glace', k: 0.25 };   // pluie ou bruine verglaçante (le brouillard givrant FZFG ne glace pas la piste à lui seul)
  if (/SN|SG|PL/.test(wx)) return { c: 3, n: 'neige', k: 0.45 };
  if (/GR|GS/.test(wx) || /\+/.test(wx)) return { c: 2, n: 'eau stagnante', k: 0.4 };
  if (/RA|DZ|SH|TS/.test(wx)) return { c: 5, n: 'mouillée', k: 0.65 };
  return { c: 6, n: 'sèche', k: 1 };
}
window.__PS_RWY__ = rwyState;

/* ---------- 2 bis. Densité de l'air réelle (température et pression du METAR) ----------
   Le moteur d'origine calcule la densité de l'atmosphère type (ISA, 15 °C et 1 013 hPa au niveau de la mer). Ici :
   ρ = P / (R·T) avec la pression ramenée par le QNH et la température ISA + ΔT (ΔT = écart du METAR à l'ISA, gardé en altitude),
   ce que font les calculs de performances réels [CALCULÉ]. Par temps chaud ou en altitude, l'air est moins dense : portance et
   poussée baissent, le décollage s'allonge ; par temps froid, l'inverse. Appliqué par la fonction de densité du moteur (retouche
   faite au chargement, pages/Simulator.tsx). */
function near200(){ var L = metNear(S.lat, S.lon)[0]; return L && L[0] < 200 ? L[1] : null; }
window.__PS_RHOK__ = function(h){
  try { var m = near200(); if (!m) return 1; var el = Math.max(0, elevAt(S.lat, S.lon)), Ti = isaT(Math.max(-500, h)), dT = (m.temp == null ? 15 : m.temp) - (isaT(el) - 273.15);
    var k = ((m.qnh || 1013.25) / 1013.25) * (Ti / (Ti + dT)); return isFinite(k) && k > 0.5 && k < 1.5 ? k : 1; } catch (e) { return 1; }
};
var brk0 = window.brkEff;
window.brkEff = function(){ var e = brk0(); return S && S.onGround ? e * rwyState().k : e; };

/* ---------- 3. Visibilité : brouillard, plafond, intérieur des nuages ---------- */
/* Météo d'un point quelconque (carte, exploration 3D) : mêmes règles que pour l'avion. kinds : éléments choisis actifs à cet endroit. */
window.__PS_METAT__ = function(lat, lon){ var L = metNear(lat, lon)[0]; if (!L) return null; var ex = exAt(lat, lon), here = wxOnly(MET.set).length && MET.k !== 'reel' && inZone(lat, lon), u = here ? wxOnly(MET.set) : [], I = here ? Object.assign({}, INC.on) : {}, m = L[1];
  if (ex.length) { ex.forEach(function(e){ u = uni(u, e.set); (e.inc || []).forEach(function(k){ I[k] = 1; }); }); var key = u.join() + '|' + Object.keys(I).join() + '|' + m.icao; if (!EXC[key]) { try { EXC[key] = parseMetar(metarCombo(m.icao || ATC.dep, u, I)); } catch (e) { EXC[key] = null; } } m = EXC[key] || m; }
  return { m: m, km: L[0], kinds: u, here: here || ex.length > 0, real: !here && !ex.length, src: WXS.live ? 'direct' : WXS.src, incidents: I }; };
window.__PS_TURBK__ = function(){ return TURB; };
function visNow(){
  var m = metHere(); if (!m) return null; var ag = (S.alt - elevAt(S.lat, S.lon)) / FT, v = m.vis >= 10000 ? null : m.vis;
  var AT = window.__PS_ATM__; if (AT && AT.ok) { var q = AT.cloudAt(S.lat, S.lon, S.alt / FT); if (q) return q.vis; return AT.above(S.lat, S.lon, S.alt / FT) ? null : v; }   // mêmes couches que le ciel 3D, la carte et l'exploration
  var inCloud = (m.clouds || []).some(function(c){ return (c.cov === 'BKN' || c.cov === 'OVC' || c.cov === 'VV') && ag >= c.base - 100 && ag <= c.base + 2500; });
  if (inCloud) return 60;                                   // dans la couche : on ne voit plus rien (vol aux instruments)
  var low = (m.clouds || []).filter(function(c){ return c.cov === 'BKN' || c.cov === 'OVC' || c.cov === 'VV'; }).map(function(c){ return c.base; });
  if (low.length && ag > Math.min.apply(null, low) + 2500) return null;   // au-dessus des nuages : ciel dégagé
  return v;
}
/* Le moteur exclut du brouillard les feux, les halos et les étoiles (sprites) ; par visibilité réduite, ils y entrent aussi
   (un feu de piste ne se voit pas à 2 km dans 200 m de brouillard), puis reprennent leur réglage d'origine. */
var FOGGED = false, FOG0 = new WeakMap();
function fogAll(on){
  if (on === FOGGED) return; FOGGED = on;
  try { if (typeof SKY !== 'undefined' && SKY.stars) SKY.stars.visible = !on; } catch (e) {}   // étoiles invisibles dans le brouillard ou les nuages
  scene.traverse(function(o){ var m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(function(x){
    if (!(x.isSpriteMaterial || x.isPointsMaterial)) return;          // feux, halos, étoiles ; jamais les shaders du moteur
    if (on) { if (!FOG0.has(x)) FOG0.set(x, x.fog); if (x.fog === false) { x.fog = true; x.needsUpdate = true; } }
    else if (FOG0.has(x) && x.fog !== FOG0.get(x)) { x.fog = FOG0.get(x); x.needsUpdate = true; } }); });
}
var pc0 = window.placeCamera;
window.placeCamera = function(){
  pc0.apply(this, arguments);
  try { var v = visNow(), far = v == null ? null : Math.max(80, v * 1.4);
    if (far != null && scene.fog && far < scene.fog.far) { scene.fog.far = far; scene.fog.near = Math.min(scene.fog.near, far * 0.05); fogAll(true); }   // couleur : celle du moteur (heure, jour / nuit)
    else fogAll(false); } catch (e) {}
};

/* ---------- 4. Pluie et neige à l'écran, turbulence d'orage, foudre ---------- */
var css = document.createElement('style');
css.textContent = '#ps-precip{position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity 1s}'
 + '#ps-precip.rain{background-image:repeating-linear-gradient(103deg,rgba(200,215,235,.0) 0 9px,rgba(200,215,235,.35) 9px 10px,rgba(200,215,235,0) 10px 23px);background-size:120px 120px;animation:psrain .35s linear infinite}'
 + '#ps-precip.snow{background-image:radial-gradient(circle,rgba(255,255,255,.85) 0 1.6px,transparent 2.2px),radial-gradient(circle,rgba(255,255,255,.6) 0 1.1px,transparent 1.6px);background-size:70px 70px,43px 43px;animation:pssnow 3s linear infinite}'
 + '@keyframes psrain{to{background-position:-30px 120px}}@keyframes pssnow{to{background-position:20px 70px,-15px 43px}}'
 + '#atc .wxpick{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}#atc .wxpick button{padding:3px 8px}#atc .wxpick .now{border-color:#3ddc84;color:#3ddc84}';
document.head.appendChild(css);
var pr = document.createElement('div'); pr.id = 'ps-precip'; pr.setAttribute('aria-hidden', 'true'); document.body.appendChild(pr);
function precipTick(){
  try {
    var W = SND && SND.wxHere ? SND.wxHere() : null, ag = (S.alt - elevAt(S.lat, S.lon)) / FT, on = MI && $('menu').hidden;
    var k = !on || !W ? '' : W.snow > 0.05 ? 'snow' : W.rain > 0.05 ? 'rain' : '';
    pr.className = k; pr.style.opacity = k ? String(Math.min(0.9, 0.35 + (W.snow || W.rain) * 0.45)) : '0';
    /* foudre : dans un orage du METAR ou une cellule du radar, impact possible (≈ une fois toutes les quelques minutes) */
    var ts = W && W.ts && ag > 500 && ag < 20000, cell = typeof WXR !== 'undefined' && WXR.turb > 0.5;
    if (on && !S.onGround && (ts || cell || INC.on.foudre) && performance.now() - MET.lastStrike > 90000 && (INC.on.foudre ? ag > 300 : Math.random() < 0.02)) {
      if (INC.on.foudre) { flash('FOUDROIEMENT [SIMULÉ] : impact de foudre sur l\'avion — contrôler instruments, moteurs et compas ; compte rendu matériel après le vol', 'red'); try { if (window.__PS_WXV__) window.__PS_WXV__.strike(true); } catch (e) {} }
      MET.lastStrike = performance.now(); MET.strikes++;
      try { SND.lightning(0.2); } catch (e) {}
      try { if (SND.on) SND.thunder(0.3, 'wx'); } catch (e) {}
      flash('IMPACT DE FOUDRE [SIMULÉ] : éclair et bruit violents, éblouissement possible. Contrôler les instruments, les moteurs et les systèmes ; noter l\'impact au compte rendu matériel (inspection après le vol).', 'am');
    }
  } catch (e) {}
}
setInterval(precipTick, 1000);
/* turbulence d'orage : s'ajoute à celle du moteur (rafales METAR, cellules du radar)
   Correction du 05/12/2026 (BUG-WS) : le moteur filtre GUST d'un pas à l'autre (GUST = GUST × a + bruit). L'ancien code ajoutait
   la turbulence et la micro-rafale à GUST à chaque sous-pas : le filtre les additionnait entre elles (≈ ×450), d'où environ
   100 m/s de turbulence et des descendances de centaines de milliers de ft/min, et le crash de tous les appareils sous orage.
   Désormais l'apport de l'orage est retiré avant le calcul du moteur, puis remis une seule fois : GUST = vent du moteur + orage. */
/* turbulence des zones choisies : écart-type de la rafale verticale (m/s) selon le type et la tranche d'altitude [ESTIMÉ] */
var TURB = { cat: [3.5, 28000, 41000, 'TURBULENCE EN AIR CLAIR [SIMULÉ] : invisible au radar. Ceintures attachées, vitesse de pénétration en turbulence, demander un autre niveau'],
  meca: [2.5, -1, 3000, 'TURBULENCE MÉCANIQUE [SIMULÉ] : vent fort sur le relief et les obstacles. Vitesse d\'approche majorée, mains sur les commandes'],
  therm: [1.8, -1, 8000, 'TURBULENCE THERMIQUE [SIMULÉ] : ascendances sous les cumulus. Gêne sans danger, ceintures attachées'],
  sillage: [3, -1, 3000, 'TURBULENCE DE SILLAGE [SIMULÉ] : tourbillons d\'un avion lourd devant vous. Rester au-dessus de sa trajectoire, espacement'],
  lent: [3, -1, 25000, 'ONDES DE RELIEF [SIMULÉ] : turbulence forte sous les nuages lenticulaires. Éviter la zone sous le vent du relief'],
  tcu: [3, -1, 40000, 'CUMULUS À CROISSANCE EXPLOSIVE [SIMULÉ] : écho qui grossit au radar. Éviter largement, il peut devenir un orage'],
  cu: [1.2, -1, 8000, '']};
function turbHere(ag, alt){ var o = { s: 0, k: null }; (MET.regions || []).forEach(function(r){ var T = TURB[r.k]; if (!T) return; var inBand = T[1] < 0 ? ag < T[2] : alt > T[1] && alt < T[2];
    if (inBand && hit(r, S.lat, S.lon) && T[0] > o.s) { o.s = T[0]; o.k = r.k; } });
  if (o.k && o.k !== MET.tzk && TURB[o.k][3]) flash(TURB[o.k][3], o.k === 'cu' || o.k === 'therm' ? 'am' : 'red'); MET.tzk = o.k; return o; }
var gust0 = window.gustStep;
window.gustStep = function(dt){
  /* si GUST n'a pas été touché depuis notre dernier passage, on retire l'apport de l'orage ; s'il a été remis à zéro
     ailleurs (réinitialisation, sol), il n'y a rien à retirer */
  if (GUST.w === MET.gw && GUST.u === MET.gu) { GUST.w -= MET.ew || 0; GUST.u -= MET.eu || 0; }
  MET.ew = MET.eu = 0;
  gust0(dt); MET.gw = GUST.w; MET.gu = GUST.u;
  try { if (!MI || S.onGround) { MET.ws = null; return; } var m = metHere() || { wx: [] }, ts = (m.wx || []).some(function(s){ return /TS/.test(s); }), ag = (S.alt - elevAt(S.lat, S.lon)) / FT;
    var sev = INC.on.turb ? 1.6 : 1, tz = turbHere(ag, S.alt / FT);                         // incident « turbulence sévère », zones de turbulence choisies [ESTIMÉ]
    if ((!ts && !INC.on.turb && !tz.s) || (ag > 20000 && !tz.s)) { MET.ws = null; MET.tw = MET.tu = 0; return; }
    var sw = Math.max(ts && ag <= 20000 ? (/\+/.test((m.wx || []).join(' ')) ? 4.5 : 2.5) : INC.on.turb && !tz.s ? 2 : 0, tz.s) * sev;   // σw [ESTIMÉ]
    var V = Math.max(S.V, 30), tau = Math.max(1, 300 / V), a = Math.exp(-dt / tau), kk = Math.sqrt(1 - a * a);
    MET.tw = (MET.tw || 0) * a + sw * kk * rndN(); MET.tu = (MET.tu || 0) * a + sw * 0.7 * kk * rndN();   // écart-type stable = sw
    var ew = MET.tw, eu = MET.tu;
    /* micro-rafale (cisaillement de vent) sous un orage, en basse couche : d'abord un vent de face qui augmente (la vitesse
       indiquée monte), puis un courant descendant et un vent arrière (la vitesse chute) sur ≈ 20 s. Au plus fort (orage fort) :
       ≈ 7 m/s de descendance (≈ −1 400 ft/min) et ≈ 17 m/s (33 kt) de perte de vent de face. Ordres de grandeur des micro-rafales
       documentées [ESTIMÉ ; principe : FAA AC 00-54, « Pilot Windshear Guide »]. Avec l'incident « micro-rafale » choisi,
       elle arrive à coup sûr à la première occasion (entre 80 et 1 500 ft), puis au plus toutes les 3 min. */
    var due = INC.on.ws ? performance.now() - (MET.wsLast || -1e9) > 180000 : performance.now() - (MET.wsLast || 0) > 180000 && Math.random() < dt / 60;
    if (ts && ag > 80 && ag < 1500 && !MET.ws && due) { MET.ws = { t: 0 }; MET.wsLast = performance.now();
      flash('WINDSHEAR AHEAD [SIMULÉ] : micro-rafale sous l\'orage — manœuvre de sortie : pleine poussée, ailes à plat, assiette vers l\'avertisseur de décrochage, configuration inchangée', 'red'); }
    if (MET.ws) { var T = MET.ws.t += dt, f = /\+/.test((m.wx || []).join(' ')) ? 1.4 : 1;
      if (T < 6) eu += 7 * f * Math.sin(Math.PI * T / 6);                         // vent de face qui forcit
      else if (T < 20) { var x = (T - 6) / 14; eu -= 12 * f * Math.sin(Math.PI * x); ew -= 5 * f * Math.sin(Math.PI * x); }   // vent arrière et descendance
      else MET.ws = null; }
    MET.ew = ew; MET.eu = eu; GUST.w += ew; GUST.u += eu; MET.gw = GUST.w; MET.gu = GUST.u;
  } catch (e) {}
};

/* ---------- 5. Radio en audio : voix de synthèse du pilote ---------- */
var log0 = window.atcLog;
window.atcLog = function(who, st, en, fr){
  log0(who, st, en, fr);
  try {
    if (who !== 'PIL' || !ATC.voice || !window.speechSynthesis || !en) return;
    var u = new SpeechSynthesisUtterance(String(en).replace(/\bFL(\d+)/g, 'flight level $1').replace(/(\d)\.(\d)/g, '$1 decimal $2'));
    u.lang = 'en-GB'; u.rate = 1.12; u.pitch = 0.85; u.volume = 0.9;
    var v = speechSynthesis.getVoices().filter(function(x){ return /^en/i.test(x.lang); });
    if (v.length > 1) u.voice = v[1];
    speechSynthesis.speak(u);
  } catch (e) {}
};

/* Choix gardé d'une séance à l'autre */
try { var k0 = localStorage.getItem('ps-meteo'), c0 = JSON.parse(localStorage.getItem('ps-wxset') || 'null');
  /* 14/12/2026 17:04 (« la météo doit être dégagée, ensoleillée le jour, par défaut, et dégagée les nuits, par défaut ») : chaque nouveau vol
     commence sous ciel dégagé ; un choix fait lors d'une séance précédente (neige, orage, météo réelle…) n'est plus repris au lancement.
     L'élève choisit sa météo en salle de préparation ou en vol, pour le vol en cours. */
  k0 = null; c0 = null; try { localStorage.removeItem('ps-meteo'); localStorage.removeItem('ps-wxset'); localStorage.removeItem('ps-wx-reel'); } catch (e) {}
  if (false) {}
  /* 13/12/2026 18:08 : « par défaut le temps doit être ensoleillé, jour ou nuit dégagée » — sans choix de l'élève (ni météo réelle
     demandée par « ↺ Météo réelle »), le vol commence sous un ciel dégagé : Soleil de jour, Ciel dégagé de nuit */
  else if (localStorage.getItem('ps-wx-reel') !== '1') { var defT = 0, def = setInterval(function(){ try { if (++defT > 60) { clearInterval(def); return; } if (typeof MI === 'undefined' || !MI || typeof SKY === 'undefined' || !SKY.u) return;
      clearInterval(def); if (MET.k && MET.k !== 'reel') return; applySet([isNight() ? 'degage' : 'soleil']); MET.defaut = true; } catch (e) {} }, 500); } } catch (e) {}
/* 16/12 16:40 : météo par défaut à CHAQUE vol, pour tous les aéronefs (pas seulement au premier) : soleil, air sec, vent calme le jour ;
   ciel dégagé, air frais et sec, vent calme la nuit — sauf si l'élève a lui-même choisi une météo. */
function calm(){ try { if (MET.user || !MET.defaut || typeof WXR === 'undefined') return; if (WXR.cells) WXR.cells.length = 0; WXR.turb = 0; } catch (e) {} }   /* temps par défaut : aucun orage ni averse sur la route */
/* STAB-003 (19/12) : « ↺ Météo réelle » est un choix de l'élève. Avant, la météo par défaut, reposée 0,3 s et 2,5 s après chaque départ, l'écrasait
   en silence : les METAR réels semblaient ne jamais revenir. */
function reelVoulu(){ try { return localStorage.getItem('ps-wx-reel') === '1'; } catch (e) { return false; } }
function defWx(){ try { if (MET.user || reelVoulu()) return; MET.k = null; MET.secUser = false; applySet(isNight() ? ['degage', 'sec'] : ['soleil', 'sec']); MET.defaut = true; calm(); } catch (e) {} }
var wbD = window.wxBuild; if (typeof wbD === 'function') window.wxBuild = function(){ var r = wbD.apply(this, arguments); calm(); return r; };
setInterval(calm, 2000);
if (typeof startMission === 'function') { var _smW = startMission; startMission = function(){ var r = _smW.apply(this, arguments); setTimeout(defWx, 300); setTimeout(defWx, 2500); return r; };
  try { var gbW = document.getElementById('go'); if (gbW) { var prevgbW = gbW.onclick; gbW.onclick = function(){ /* garder le gestionnaire déjà posé (scénarios sc-… : CARD du moteur), sinon passer par le nom */ if (prevgbW && prevgbW.name !== 'startMission') return prevgbW.apply(this, arguments); startMission(); }; } } catch (e) {} }
window.__PS_WXMOD__.defWx = defWx; window.__PS_WXMOD__.resetUser = function(){ MET.user = false; MET.secUser = false; };
})();`;

export function installMeteoExt(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!d || !w || typeof w.wxSet !== 'function') return false;
  if (w.__PS_METEO__) return true;
  const s = d.createElement('script');
  s.textContent = METEO_EXT;
  d.body.appendChild(s);
  return !!w.__PS_METEO__;
}
