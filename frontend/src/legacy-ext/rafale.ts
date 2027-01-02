/**
 * DASSAULT RAFALE M (demande de l'auteur, 15/12/2026 17:43 – 18:12 : « on ajoute le Rafale, version réaliste, atterrissage sur un
 * porte-avions ; la totalité des équipements et procédures ; le Rafale a le choix d'atterrir sur porte-avions et sur piste de base
 * aérienne (vraie base aérienne) »).
 *
 * Données publiques [RÉFÉRENCÉ] :
 *  - Ministère des Armées, fiche technique Rafale F3-R (2019) : envergure 10,90 m, longueur 15,30 m, hauteur 5,30 m, 2 M88, poussée
 *    maximale 2 × 7,5 t, facteur de charge −3,2 / +9 g, carburant interne 4,7 t, 14 points d'emport, Mach 1,8, vitesse d'approche
 *    < 120 kt, plafond 50 000 ft.
 *  - Ministère des Armées, Rafale M : appontage sur 105 m, catapultage sur 112 m.
 *  - Safran : M88 de 0 à la poussée maximale en 4 s ; siège éjectable Martin-Baker Mk16F.
 *  - Ministère des Armées, catapulte C13 mod 3 du Charles-de-Gaulle : course 75 m, vitesse de sortie 185 à 296 km/h ; pont d'envol
 *    de 261,5 m (Journal de l'aviation), vent relatif de 28 kt au catapultage ; trois brins d'arrêt.
 *  - SIA, AIP France AD 2 LFRJ : Landivisiau, piste 07/25 de 2 700 m, seuil 07 48°31'36.28"N 004°10'09.42"W, seuil 25
 *    48°32'01.40"N 004°08'03.35"W, altitude 348 ft, optiques d'appontage à 25 m à gauche de l'axe (193 m du seuil 07, 175 m du seuil 25).
 * [ESTIMÉ] : coefficients aérodynamiques, traînée d'onde, masse en mission d'entraînement (15,5 t), géométrie détaillée du pont, hauteur
 *  du pont (16,5 m), pente d'appontage (3,5°), position des brins. [SIMULÉ] : position et route du porte-avions (mer d'Iroise).
 * L'armement n'est décrit qu'au niveau public (rôle, emports) ; aucune procédure d'emploi n'est simulée.
 */
export const RAFALE_EXT = String.raw`(function(){
if (typeof AC === 'undefined' || !AC.a320 || AC.rafale || typeof THREE === 'undefined') return;
var K = 'rafale', D2 = Math.PI / 180, RF = window.__PS_RAFALE__ = { err: '', cat: null, arr: null, hook: false, log: [] };
function err(e){ RF.err = String(e && e.message || e); }
function C(){ return typeof ACK !== 'undefined' && ACK === K; }

/* ---------- appareil ---------- */
AC.rafale = { kind: 'fw', name: 'Dassault Rafale M (tandem simulé)', sub: 'Configuration pédagogique biplace non réelle · Chasseur omnirôle embarqué · 2 Safran M88-2 avec post-combustion · commandes de vol électriques · Marine nationale', law: 'fbw', cockpit: 'rafale',
  m: 15500, S: 45.7, Tmax: 2 * 75000, CD0: 0.019, k: 0.17, CL0: 0.15, CLa: 4.4, CLmax: 1.8, gearCD: 0.02, Vr: 125, V2: 140, Vmo: 750, Mmo: 1.8, ceil: 50000, range: 1850,
  flaps: [{ n: '0', a: 0, b: 0, c: 0 }, { n: 'AUTO', a: 0, b: 0, c: 0 }], vsMax: 7.5, ownCk: true, ownMis: true,
  eye: [0, 2.97, -3.55], /* 27/12/2026 : hauteur au-dessus du sol, comme les autres appareils (1,02 m au-dessus de l'axe du fuselage + 1,95 m) ; l'œil était à 1 m du sol, plancher sous la piste */ yOff: 1.95, ap: 'fcu', ext: { len: 15.3, span: 10.9 }, fighter: true };
var CD0 = AC.rafale.CD0;
if (typeof WB !== 'undefined') WB.rafale = { unit: 'kg', dow: 10600, seats: 1, pax: 0, stdPax: 0, child: 0, bag: 0, cargo: 0, mzfw: 14000, mtow: 24500, mlw: 16500, fuelMax: 4700, burn: 3500, taxi: 150, alt: 1200, res30: 800, gs: 480,
  lemac: 8.0, mac: 5.0, dowArm: 9.0, zones: [], fuelArm: 9.0, cgLim: [20, 40], crewMass: 90 };
if (typeof REFS !== 'undefined') REFS.rafale = [['Ministère des Armées — fiche technique Rafale F3-R (dimensions, poussée, carburant, limites)', 'https://archives.defense.gouv.fr/content/download/559583/9683729/fiche_technique_rafale_F3R_BD.pdf'],
  ['Ministère des Armées — Rafale M : appontage sur 105 m, catapultage sur 112 m', 'https://www.defense.gouv.fr/en/rafale-m'],
  ['Ministère des Armées — catapulte C13 du porte-avions Charles-de-Gaulle', 'https://archives.defense.gouv.fr/content/download/600747/10125560/CatpulteV12.pdf'],
  ['SIA — AIP France AD 2 LFRJ Landivisiau (carte d\'aérodrome)', 'https://www.sia.aviation-civile.gouv.fr/'],
  ['Dassault Aviation — dossier de presse Rafale (versions C, M, B ; cellule, commandes de vol)', 'https://www.dassault-aviation.com/'],
  ['Manuel de vol et consignes de la Marine nationale : documents non publics — procédures reformulées, valeurs [ESTIMÉ]', null]];
if (typeof WALKPTS !== 'undefined') WALKPTS.rafale = [[0, -8.2, 'Perche et radôme', 'Radôme sans impact ; sonde pitot et sondes d\'incidence libres, caches retirés ; radar RBE2 derrière le radôme.'],
  [0, -4.6, 'Train avant (jambe d\'appontage)', 'Pneu, amortisseur long (jambe « sauteuse » du Rafale M), barre de catapultage relevée, goupilles retirées.'],
  [-1.6, -3.0, 'Plan canard gauche · entrée d\'air gauche', 'Canard libre et sans dommage ; entrée d\'air dégagée, pas d\'objet (FOD) ; trappes fermées.'],
  [-1.5, 1.2, 'Train principal gauche', 'Pneu, frein, amortisseur, trappes ; pas de fuite hydraulique.'],
  [-5.4, 3.4, 'Aile gauche · rail de bout d\'aile', 'Bord d\'attaque et becs ; élevons libres ; rail de bout d\'aile ; feu de navigation rouge.'],
  [-0.6, 7.6, 'Tuyères', 'Tuyères à section variable sans fissure ; pas de fuite ; crosse d\'appontage verrouillée en position haute.'],
  [0, 5.6, 'Dérive · crosse d\'appontage', 'Dérive et gouverne de direction ; crosse, son crochet et son amortisseur.'],
  [5.4, 3.4, 'Aile droite', 'Élevons, rail de bout d\'aile, feu de navigation vert.'],
  [1.5, 1.2, 'Train principal droit', 'Pneu, frein, amortisseur.'],
  [1.6, -3.0, 'Canard droit · entrée d\'air droite', 'Canard, entrée d\'air, trappes.'],
  [-1.3, -3.6, 'Échelle : monter à bord', 'Sécurités du siège éjectable (goupilles) vérifiées depuis l\'échelle ; installation, harnais, masque à oxygène.']];
if (typeof OVH !== 'undefined') OVH.rafale = { t: 'RAFALE · CONSOLES LATÉRALES (pas de panneau plafond)', cols: 2, src: 'Le Rafale n\'a pas de panneau plafond : l\'électricité, le démarrage, l\'oxygène et l\'éclairage sont sur les consoles latérales ; la plupart des réglages passent par les écrans tactiles latéraux et la commande vocale [RÉFÉRENCÉ dossier de presse Dassault]. Disposition simplifiée [SIMPLIFICATION].',
  secs: [[['ÉLECTRICITÉ · DÉMARRAGE (console gauche)', [['bat1', 'BATTERIE', 'tog', 1], ['apu', 'APU (groupe auxiliaire)', 'tog'], ['avion', 'AVIONIQUE', 'tog']]], ['OXYGÈNE · SIÈGE', [['probe', 'RÉCHAUFFAGE SONDES', 'tog'], ['obogs', 'OBOGS (oxygène)', 'tog'], ['seat', 'SIÈGE ÉJECTABLE', 'knob', ['SÉCURITÉ', 'ARMÉ']]]]],
    [['FEUX (console droite)', [['beacon', 'ANTICOLLISION', 'tog'], ['navLt', 'NAVIGATION', 'tog'], ['strobe', 'FEUX À ÉCLATS', 'knob', ['OFF', 'ON']], ['landL', 'PHARE', 'knob', ['OFF', 'ON']]]], ['VERRIÈRE', [['canopy', 'VERRIÈRE', 'knob', ['OUVERTE', 'FERMÉE']]]]]] };
var GAZ = { 'ARRÊT': 0, 'RALENTI': 0.04, 'PLEIN SEC': 0.667, 'PC MINI': 0.74, 'PC MAX': 1 };
if (typeof PED !== 'undefined') PED.rafale = [['MANETTE DES GAZ (main gauche)', [['gaz', 'MANETTE', 'knob', ['ARRÊT', 'RALENTI', 'PLEIN SEC', 'PC MINI', 'PC MAX']], ['eng', 'DÉMARRAGE MOTEURS', 'knob', ['ARRÊT', 'MOTEUR 2', 'MOTEURS 1 ET 2']]]],
  ['TRAIN · CROSSE · FREINS (planche gauche)', [['gearL', 'TRAIN', 'knob', ['UP', 'DOWN']], ['hook', 'CROSSE D\'APPONTAGE', 'knob', ['HAUTE', 'BASSE']], ['pbrake', 'FREIN DE PARC', 'tog']]],
  ['CATAPULTAGE (pont)', [['catBar', 'BARRE DE CATAPULTAGE', 'knob', ['RELEVÉE', 'ABAISSÉE']]]],
  ['TRANSPONDEUR', [['xpdr', 'IFF / XPDR', 'knob', ['OFF', 'STBY', 'ON', 'ALT']]]]];
if (typeof DCX !== 'undefined') DCX.rafale = { bats: ['bat1'], gens: [['gen1', 0], ['gen2', 1]], ah: 40, load: 60, txt: '2 alternateurs entraînés par les moteurs (via le boîtier d\'accessoires), batterie, APU' };

/* ---------- Landivisiau (LFRJ), base d'aéronautique navale, données AIP France ---------- */
function dms(d, m, s, neg){ var v = d + m / 60 + s / 3600; return neg ? -v : v; }
if (typeof APTS !== 'undefined' && !APTS.LFRJ) APTS.LFRJ = { n: 'BAN Landivisiau (LFRJ)', lat: 48.5303, lon: -4.1515, elev: 106, mil: true,
  rw: [['07', '25', dms(48, 31, 36.28), dms(4, 10, 9.42, true), dms(48, 32, 1.40), dms(4, 8, 3.35, true), 148]] };   /* largeur en pieds (45 m) */
try { if (typeof buildAirport === 'function' && APTS.LFRJ && !APTS.LFRJ.__rw) { APTS.LFRJ.__rw = true; buildAirport('LFRJ'); } } catch (e) {}   /* 16/12/2026 : la piste n'était jamais dessinée (seuls ses feux l'étaient) */

/* ---------- porte-avions Charles-de-Gaulle (position et route [SIMULÉ], dimensions publiques / [ESTIMÉ]) ---------- */
var PA = RF.PA = { lat: 48.20, lon: -5.20, hdg: 250, kt: 15, deck: 16.5, ang: 8.3, wires: [40, 52, 64], gs: 3.5, mesh: null, t: 0 };
var DECK = [[-12, -130], [12, -130], [20, -90], [32, -40], [32, 60], [24, 120], [14, 131], [-18, 131], [-26, 110], [-33, 40], [-33, -20], [-30, -60], [-20, -100]];
function inPoly(x, z, P){ var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var a = P[i], b = P[j]; if (((a[1] > z) !== (b[1] > z)) && (x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0])) c = !c; } return c; }
function loc(lat, lon){ var dn = (lat - PA.lat) * 111320, de = (lon - PA.lon) * 111320 * Math.cos(PA.lat * D2), p = PA.hdg * D2, fwd = de * Math.sin(p) + dn * Math.cos(p), rt = de * Math.cos(p) - dn * Math.sin(p); return { x: rt, z: -fwd }; }
function fromLoc(x, z){ var p = PA.hdg * D2, fwd = -z, de = fwd * Math.sin(p) + x * Math.cos(p), dn = fwd * Math.cos(p) - x * Math.sin(p); return [PA.lat + dn / 111320, PA.lon + de / (111320 * Math.cos(PA.lat * D2))]; }
/* 27/12/2026 : l'axe partait de −6 m : la piste oblique débordait du pont à bâbord avant ; il part de +4 m, comme sur les vues arrière */
/* axe de la piste oblique : du point arrière (+4, 131) vers l'avant à gauche, 8,3° */
RF.axe = function(){ return angAxis(); };
function angAxis(){ var a = PA.ang * D2; return { x0: 4, z0: 131, dx: -Math.sin(a), dz: -Math.cos(a) }; }
function sAlong(l){ var A = angAxis(); return (l.x - A.x0) * A.dx + (l.z - A.z0) * A.dz; }
function onDeck(lat, lon){ var l = loc(lat, lon); return inPoly(l.x, l.z, DECK); }
function paActive(){ return C() && typeof MI !== 'undefined' && MI && MI.pa; }
/* altitude d'une surface du porte-avions, pour relief.ts : pont (16,5 m) ; mer (0 m) dans un rayon de 14 km autour du navire ; null ailleurs */
RF.deckAt = function(lat, lon){ if (!paActive()) return null; if (!RF.mer && onDeck(lat, lon)) return PA.deck; var dk = Math.hypot((lat - PA.lat) * 111.32, (lon - PA.lon) * 111.32 * Math.cos(lat * D2)); return dk < 14 ? Math.max(0, reliefAt(lat, lon)) : null; };
/* configuration du porte-avions choisie par l'élève (porteavions.ts) : position, cap, vitesse ; valeurs par défaut : mer d'Iroise, 250°, 15 kt */
RF.config = function(){ try { var c = JSON.parse(localStorage.getItem('ps-pa-cfg') || 'null'); if (c && isFinite(c.lat) && isFinite(c.lon) && isFinite(c.hdg) && isFinite(c.kt)) return c; } catch (e) {} return { lat: 48.20, lon: -5.20, hdg: 250, kt: 15, zone: 'iroise' }; };
RF.onDeck = onDeck; RF.loc = loc; RF.fromLoc = fromLoc; RF.sAlong = sAlong;
if (typeof APTS !== 'undefined' && !APTS.PA91) APTS.PA91 = { n: 'Porte-avions Charles-de-Gaulle (R91)', lat: PA.lat, lon: PA.lon, elev: 0, rw: [], ship: true };
function paSync(){ if (APTS.PA91) { APTS.PA91.lat = PA.lat; APTS.PA91.lon = PA.lon; } }

/* ---------- terrain : pont du porte-avions, mer autour ---------- */
var _el = elevAt; elevAt = function(lat, lon){ try { if (paActive()) { if (onDeck(lat, lon)) return PA.deck; var dk = Math.hypot((lat - PA.lat) * 111.32, (lon - PA.lon) * 111.32 * Math.cos(lat * D2)); if (dk < 14) return Math.max(0, reliefAt(lat, lon)); } } catch (e) { err(e); } return _el.apply(this, arguments); };
var _nr = nearRunway; nearRunway = function(lat, lon){ try { if (paActive() && onDeck(lat, lon)) return true; } catch (e) {} return _nr.apply(this, arguments); };
var _wh = windHead; windHead = function(){ var w = _wh.apply(this, arguments); try { if (paActive() && S.onGround && onDeck(S.lat, S.lon)) { var rel = Math.cos((PA.hdg * D2) - S.psi); w += PA.kt * KT * rel; } } catch (e) {} return w; };

/* ---------- physique : traînée d'onde, catapulte, brins d'arrêt, pont qui avance ---------- */
function wave(M){ return M < 0.85 ? 0 : M < 1.05 ? 0.028 * (M - 0.85) / 0.2 : 0.028 - 0.006 * Math.min(1, (M - 1.05) / 0.75); }   /* [ESTIMÉ] */
var _fw = fwStep; fwStep = function(dt){ if (!C()) return _fw.apply(this, arguments);
  try { var a = typeof sos === 'function' ? sos(S.alt) : 340, M = (S.V || 0) / a; A.CD0 = CD0 + wave(M); } catch (e) {}
  var was = S.onGround, wasDeck = paActive() && was && onDeck(S.lat, S.lon), l0 = paActive() ? loc(S.lat, S.lon) : null;
  /* pont qui avance : le navire et l'avion posé sur lui se déplacent ensemble */
  if (paActive()) { var d = PA.kt * KT * dt, p = PA.hdg * D2, dn = d * Math.cos(p), de = d * Math.sin(p); PA.lat += dn / 111320; PA.lon += de / (111320 * Math.cos(PA.lat * D2)); paSync(); if (wasDeck) { S.lat += dn / 111320; S.lon += de / (111320 * Math.cos(S.lat * D2)); } }
  /* catapulte : 75 m en ≈ 2 s, sortie ≈ 150 kt par rapport au pont */
  var CT = RF.cat; if (CT && CT.go) { CT.t += dt; var acc = 38; S.V = Math.min(CT.vEnd, S.V + acc * dt); S.thr = Math.max(S.thr, 0.74); S.brake = false; S.pbrake = false;
    var l = loc(S.lat, S.lon); if (l.z < -128 || CT.t > 3) { RF.cat = null; SYS.catBar = 'RELEVÉE'; S.onGround = false; S.gam = 0.03; S.th = 9 * D2; S.alt = PA.deck + 0.5; flash('Catapultage : ' + Math.round((S.V + PA.kt * KT) / KT) + ' kt — rentrez le train', 'am'); log('Catapulté'); } }
  var r = _fw.apply(this, arguments);
  /* 16/12 13:56 (« le Rafale n'a pas décollé et s'est crashé ») : sur la catapulte, l'avion est retenu par la barre de retenue (holdback)
     jusqu'à l'envoi — il ne peut plus avancer au ralenti ni aux gaz et tomber du pont avant le catapultage */
  try { if (paActive() && S.onGround && !RF.cat && SYS.catBar === 'ABAISSÉE' && l0) { var hp = fromLoc(l0.x, l0.z); S.lat = hp[0]; S.lon = hp[1]; S.V = 0; S.psi = PA.hdg * D2;
      if (S.thr > 0.5 && (!RF.holdT || performance.now() - RF.holdT > 6000)) { RF.holdT = performance.now(); flash('Retenu par la catapulte : touche K (ou « Faire ») pour l\'envoi', 'am'); } } } catch (e) { err(e); }
  try { if (paActive()) {
    /* toucher sur le pont */
    if (!was && S.onGround && onDeck(S.lat, S.lon)) { var lt = loc(S.lat, S.lon), s = sAlong(lt);
      if (RF.hook && s > 28 && s < 76) { var w = 1 + RF.wires.filter(function(x){ return x < s; }).length; RF.arr = { t: 0, v0: S.V, n: Math.min(3, w) }; var bn = ' (' + ['Athéna', 'Aphrodite', 'Andromède'][Math.min(3, w) - 1] + ')'; flash('Appontage : brin n° ' + Math.min(3, w) + bn + ' accroché', 'am'); log('Brin ' + Math.min(3, w) + bn); }
      else { RF.bolter = performance.now(); flash(RF.hook ? 'BOLTER ! Brins manqués : plein gaz, remise des gaz' : 'Crosse haute : aucun brin accroché — plein gaz !', 'am'); log('Bolter'); } }
    /* brin d'arrêt : arrêt en ≈ 90 m (≈ 3 g) */
    var AR = RF.arr; if (AR && S.onGround) { AR.t += dt; S.V = Math.max(0, S.V - 30 * dt); if (S.V <= 0.1) { S.V = 0; RF.arr = null; RF.done = true; flash('Avion arrêté par le brin — crosse haute, dégagez la piste oblique', 'am'); log('Arrêté'); } }
    /* bord du pont sans être arrêté : l'avion quitte le pont */
    if (S.onGround && !onDeck(S.lat, S.lon) && wasDeck) { S.onGround = false; S.gam = S.V > 55 ? 0.02 : -0.2; S.alt = PA.deck; }
  } } catch (e) { err(e); }
  return r; };
RF.wires = PA.wires; RF.rafaleModel = function(){ return rafaleModel(); };
function log(t){ RF.log.push([Math.round(performance.now() / 1000), t]); if (RF.log.length > 40) RF.log.shift(); }
RF.catapult = function(){ if (!paActive() || !S.onGround) return false; var l = loc(S.lat, S.lon); if (Math.abs(l.x - 8) > 4 || l.z < -70) { flash('Pas sur la catapulte avant', 'am'); return false; } if (S.thr < 0.6) { flash('Plein sec ou PC au minimum avant le catapultage', 'am'); return false; }
  RF.cat = { go: true, t: 0, vEnd: 78 }; flash('« Paré catapulte… » — envoi', 'am'); log('Envoi catapulte'); return true; };
RF.setHook = function(v){ RF.hook = v == null ? !RF.hook : !!v; try { SYS.hook = RF.hook ? 'BASSE' : 'HAUTE'; } catch (e) {} flash('Crosse d\'appontage ' + (RF.hook ? 'BASSE' : 'HAUTE'), 'am'); };
/* raccourcis clavier : H crosse, K catapulte */
addEventListener('keydown', function(e){ if (!C() || e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'h' || e.key === 'H') RF.setHook(); if (e.key === 'k' || e.key === 'K') RF.catapult(); });
/* manette des gaz, train, crosse depuis la console */
if (typeof pedSet === 'function') { var _ps = pedSet; pedSet = function(id, v){ if (!C()) return _ps.apply(this, arguments);
  if (id === 'gaz') { SYS.gaz = v; S.thr = GAZ[v] != null ? GAZ[v] : S.thr; if (v === 'ARRÊT') S.eng = [false, false]; try { pedSync(); } catch (e) {} return; }
  if (id === 'hook') { RF.setHook(v === 'BASSE'); try { pedSync(); } catch (e) {} return; }
  if (id === 'catBar') { SYS.catBar = v; if (v === 'ABAISSÉE') flash('Barre de catapultage abaissée : avion prêt à être accroché à la navette', 'am'); try { pedSync(); } catch (e) {} return; }
  if (id === 'eng') { SYS.eng = v; S.eng = v === 'ARRÊT' ? [false, false] : v === 'MOTEUR 2' ? [false, true] : [true, true]; try { pedSync(); } catch (e) {} return; }
  return _ps.apply(this, arguments); }; }

/* ---------- départs en vol (approche) ---------- */
var _rs = resetState; resetState = function(){ var r = _rs.apply(this, arguments); try { if (C()) { RF.cat = null; RF.arr = null; RF.done = false; RF.bolter = 0; RF.hook = false; SYS.hook = 'HAUTE'; SYS.gaz = 'RALENTI'; SYS.catBar = 'RELEVÉE';
    if (MI && MI.pa) { var cf = RF.config(); PA.lat = MI.paLat || cf.lat; PA.lon = MI.paLon || cf.lon; PA.hdg = cf.hdg; PA.kt = cf.kt; paSync(); if (PA.mesh) PA.mesh.userData.cfg = cf; }
    var air = MI && MI.air && MI.air(); if (air) { Object.assign(S, { lat: air.lat, lon: air.lon, alt: air.alt, psi: air.hdg * D2, V: air.v * KT, onGround: false, gam: air.gam || 0, th: air.th || 0, thr: air.thr || 0.45, gear: !!air.gear, eng: [true, true], pbrake: false }); RF.hook = !!air.hook; SYS.hook = RF.hook ? 'BASSE' : 'HAUTE'; SYS.gaz = 'PLEIN SEC'; AP.gamHold = S.gam; AP.on = false; }
    else if (MI && MI.cat) { var p = fromLoc(8, -55); S.lat = p[0]; S.lon = p[1]; S.psi = PA.hdg * D2; S.alt = PA.deck; S.eng = [true, true]; S.thr = 0.04; S.pbrake = false; SYS.catBar = 'ABAISSÉE'; }
  } } catch (e) { err(e); } return r; };

/* ---------- missions ---------- */
function lfrj25(){ var r = rwStart('LFRJ', '25'), q = P25(45, 0); return Object.assign({}, r, { lat: q[0], lon: q[1] }); }   /* 45 m après le seuil : l'avion entier est sur la piste, plus à moitié dans l'herbe (vu le 28/12/2026) */
function paCat(){ var p = fromLoc(8, -55); return { lat: p[0], lon: p[1], hdg: PA.hdg, elev: PA.deck }; }
function approach(nm, ft){ /* sur l'axe de la piste oblique, à nm milles, pente 3,5° */ var A = angAxis(), d = nm * 1852, x = A.x0 - A.dx * d, z = A.z0 - A.dz * d, p = fromLoc(x, z), brgAx = PA.hdg - PA.ang;
  return { lat: p[0], lon: p[1], alt: PA.deck + (ft != null ? ft * 0.3048 : d * Math.tan(PA.gs * D2)), hdg: brgAx, v: 128, gear: true, hook: true, thr: 0.22, th: 12.5 * D2, gam: -PA.gs * D2 }; }
function M(key, o){ MISSIONS[key] = Object.assign({ fw: true, ac: K }, o); if (typeof MI_AC !== 'undefined') MI_AC[key] = K; }
M('rafale-pa-pa', { n: 'Rafale M · catapultage et appontage sur le Charles-de-Gaulle', d: 'Rafale M sur la catapulte avant du porte-avions Charles-de-Gaulle (mer d\'Iroise, position [SIMULÉ]), cap 250, 15 kt. Plein sec ou PC, touche K (ou bouton CATAPULTE) : 75 m de catapulte. Tour de piste, crosse basse (touche H), appontage sur la piste oblique (3 brins).', pa: true, cat: true, start: paCat, dest: 'PA91', destRw: null });
M('rafale-pa-lfrj', { n: 'Rafale M · catapultage, retour à terre à Landivisiau (LFRJ)', d: 'Catapultage depuis le Charles-de-Gaulle, transit vers la base d\'aéronautique navale de Landivisiau (≈ 80 km), atterrissage piste 25 (2 700 m, données AIP France).', pa: true, cat: true, start: paCat, dest: 'LFRJ', destRw: '25' });
M('rafale-lfrj-lfrj', { n: 'Rafale M · Landivisiau : décollage et tour de piste (base aérienne réelle)', d: 'Rafale M aligné piste 25 de Landivisiau (LFRJ). Décollage, tour de piste, atterrissage sur la même piste.', start: lfrj25, dest: 'LFRJ', destRw: '25' });
M('rafale-lfrj-pa', { n: 'Rafale M · Landivisiau → appontage sur le Charles-de-Gaulle', d: 'Décollage piste 25 de Landivisiau, rejoindre le porte-avions en mer d\'Iroise (≈ 80 km au sud-ouest), crosse basse, appontage.', pa: true, start: lfrj25, dest: 'PA91', destRw: null });
M('rafale-pa-app', { n: 'Rafale M · appontage : finale à 1,5 NM (en vol)', d: 'En finale sur l\'axe de la piste oblique, 128 kt, train et crosse sortis, pente 3,5°. Suivre l\'optique d\'appontage, ne pas réduire au toucher (plein gaz au contact en cas de bolter).', pa: true, start: function(){ var a = approach(1.5); return { lat: a.lat, lon: a.lon, hdg: a.hdg, elev: 0 }; }, air: function(){ return approach(1.5); }, dest: 'PA91', destRw: null });
M('rafale-lfrj-app', { n: 'Rafale M · Landivisiau : finale piste 25 (en vol)', d: 'Finale à 4 NM de la piste 25 de Landivisiau, 1 300 ft, 140 kt.', start: lfrj25, air: function(){ var r = rwStart('LFRJ', '25'), h = r.hdg * D2, d = 4 * 1852, p = offsetLL(r.lat, r.lon, -d * Math.cos(h), -d * Math.sin(h)); return { lat: p[0], lon: p[1], alt: r.elev + d * Math.tan(3 * D2), hdg: r.hdg, v: 140, gear: true, thr: 0.24, th: 10 * D2, gam: -3 * D2 }; }, dest: 'LFRJ', destRw: '25' });
M('rafale-montee', { n: 'Rafale M · montée rapide à haute altitude, descente et atterrissage (Landivisiau)', d: 'Parcours pédagogique : décollage piste 25 de Landivisiau en post-combustion, montée rapide dans l\'enveloppe du simulateur jusqu\'au plafond opérationnel de 50 000 ft [RÉFÉRENCÉ ministère des Armées], palier avec accélération en post-combustion, puis descente et atterrissage. On observe la pression, la température, la densité, l\'écart entre vitesse indiquée et vitesse vraie, et la couleur du ciel. Profil simplifié de simulation, pas une procédure militaire ni un profil opérationnel.', start: lfrj25, dest: 'LFRJ', destRw: '25', montee: true });
/* présentation en vol (auteur, 28/12/2026 : « ajouter Rafale RSD », Rafale Solo Display) : livrée de démonstration, figures simplifiées, ce n'est pas le programme réel de l'armée de l'Air et de l'Espace */
M('rafale-rsd', { n: 'Rafale Solo Display · présentation en vol à Landivisiau', d: 'Le Rafale de démonstration, bleu nuit et tricolore : décollage en post-combustion, montée très cabrée, passage rapide, virage serré complet, passage lent train sorti, atterrissage. Figures simplifiées [SIMULÉ] : ce n\'est pas le programme réel d\'un Rafale Solo Display.', start: lfrj25, dest: 'LFRJ', destRw: '25', rsd: true });
RF.approach = approach; RF.lfrj25 = lfrj25;
RF.missions = ['rafale-rsd', 'rafale-montee', 'rafale-pa-pa', 'rafale-pa-lfrj', 'rafale-lfrj-lfrj', 'rafale-lfrj-pa', 'rafale-pa-app', 'rafale-lfrj-app'];
try { var _fo = window.FULLOF; window.FULLOF = function(k){ return k === K ? 'rafale-lfrj-lfrj' : (_fo ? _fo(k) : 'full-fw'); }; } catch (e) {}

/* ---------- modèle 3D extérieur ---------- */
function mat(c, o){ return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.25 }, o || {})); }
function delta(pts, th, m){ var s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath();
  var g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: th * 0.45, bevelSize: th * 0.6, bevelSegments: 2 }); g.translate(0, 0, -th / 2); var me = new THREE.Mesh(g, m); me.rotation.x = Math.PI / 2; return me; }
function tuyere(noz, blk){ var g = new THREE.Group(), i, ch = new THREE.MeshStandardMaterial({ color: 0x8a7a66, metalness: 0.5, roughness: 0.6, side: THREE.DoubleSide }), so = new THREE.MeshStandardMaterial({ color: 0x3a3430, metalness: 0.4, roughness: 0.8, side: THREE.DoubleSide }), N = 20, pet = new THREE.Group();
  function tronc(r0, r1, z0, z1, m, seg){ var o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1 - z0, seg || 32, 1, true), m); o.rotation.x = Math.PI / 2; o.position.z = (z0 + z1) / 2; o.material.side = THREE.DoubleSide; g.add(o); return o; }
  /* volet : de z = 6.95 (charnière) à 7.75 (bord de fuite), légère convergence ; extérieur sombre, intérieur céramique clair */
  for (i = 0; i < N; i++) { var h = new THREE.Group(); h.rotation.z = i / N * 2 * Math.PI; var q = 2 * Math.PI / N; [[0.475, 0.40, noz, 1.04], [0.440, 0.375, ch, 0.90]].forEach(function(p, k){ var v = [], z0 = 6.92, z1 = 7.74 - k * 0.02, a = q * p[3] / 2; function P(r, s, z){ v.push(r * Math.sin(s * a), r * Math.cos(s * a), z); } P(p[0], -1, z0); P(p[0], 1, z0); P(p[1], 1, z1); P(p[0], -1, z0); P(p[1], 1, z1); P(p[1], -1, z1); var b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.computeVertexNormals(); p[2].side = THREE.DoubleSide; h.add(new THREE.Mesh(b, p[2])); });
    var nerv = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 0.80), so); nerv.position.set(0, 0.448, 7.33); nerv.rotation.x = 0.092; h.add(nerv); pet.add(h); } g.add(pet); g.userData.pet = pet;
  var br = new THREE.Mesh(new THREE.TorusGeometry(0.388, 0.013, 8, 48), noz); br.position.z = 7.735; pet.add(br);
  tronc(0.44, 0.44, 5.55, 6.95, ch); [5.85, 6.15, 6.45, 6.75].forEach(function(z){ var a = new THREE.Mesh(new THREE.TorusGeometry(0.436, 0.008, 6, 40), so); a.position.z = z; g.add(a); });
  /* anneau de raccord avec le fuselage */ var ra = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.50, 36), so); ra.position.z = 6.93; g.add(ra); tronc(0.50, 0.485, 6.60, 7.02, so);
  /* accroche-flamme : deux anneaux et huit bras */ [0.17, 0.31].forEach(function(r){ var a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.016, 8, 40), so); a.position.z = 6.05; g.add(a); }); for (i = 0; i < 8; i++) { var b2 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.34, 0.04), so); b2.position.set(Math.sin(i * 0.7854) * 0.26, Math.cos(i * 0.7854) * 0.26, 6.03); b2.rotation.z = -i * 0.7854; g.add(b2); }
  /* dernier étage de turbine et cône d'échappement : le fond du moteur */ var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'); x.fillStyle = '#0d0b0a'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); for (i = 0; i < 64; i++) { x.rotate(2 * Math.PI / 64); x.fillStyle = i & 1 ? '#5c5048' : '#7b6c5f'; x.beginPath(); x.moveTo(-1.5, -38); x.lineTo(3.4, -122); x.lineTo(-2.6, -122); x.lineTo(-3.2, -38); x.fill(); } x.strokeStyle = '#2a2420'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 124, 0, 7); x.stroke();
  var tu = new THREE.Mesh(new THREE.CircleGeometry(0.44, 40), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.7, metalness: 0.3 })); tu.position.z = 5.56; g.add(tu); var co = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.36, 24), so); co.rotation.x = Math.PI / 2; co.position.z = 5.74; g.add(co);
  /* chaleur : le fond rougeoie moteur en marche */ var lu = new THREE.Mesh(new THREE.CircleGeometry(0.43, 32), new THREE.MeshBasicMaterial({ color: 0xff5a1c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); lu.position.z = 5.60; g.add(lu); g.userData.lu = lu; g.userData.tu = tu; return g; }
function rafaleModel(){ if (window.__PS_RAF3D__) { try { __PS_RAF3D__.demo = !!(typeof MI !== 'undefined' && MI && MI.rsd); return __PS_RAF3D__.model(tuyere); } catch (e) { __PS_RAF3D__.err = String(e && e.stack || e); } }   /* cellule détaillée : rafale3d.ts ; ce modèle simple reste en secours */
  var g = new THREE.Group(), L = {}, U = {};
  var skin = mat(0x8d969f, { roughness: 0.6, metalness: 0.2 }), dark = mat(0x5f676f), rad = mat(0x6f767d, { roughness: 0.4 }), blk = mat(0x15171a, { roughness: 0.8 }), noz = mat(0x4a4038, { metalness: 0.8, roughness: 0.35 }),
    glass = new THREE.MeshPhysicalMaterial ? new THREE.MeshStandardMaterial({ color: 0xc9a85a, metalness: 0.9, roughness: 0.08, transparent: true, opacity: 0.32, depthWrite: false }) : mat(0xc9a85a), tire = mat(0x1a1a1a, { roughness: 0.9 }), strut = mat(0xc9ccd0, { metalness: 0.7, roughness: 0.3 });
  /* fuselage : profil de révolution, aplati */
  var prof = [[0, -7.65], [0.08, -7.5], [0.28, -6.9], [0.44, -6.1], [0.55, -5.2], [0.64, -4.2], [0.72, -3.1], [0.82, -1.8], [0.86, 0], [0.84, 2.5], [0.8, 4.5], [0.74, 6.2], [0.66, 7.0]].map(function(p){ return new THREE.Vector2(p[0], p[1]); });
  var fus = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), skin); fus.rotation.x = 0; fus.scale.set(1.18, 1, 0.86);
  var fg = new THREE.Group(); fus.rotation.set(Math.PI / 2, 0, 0); fg.add(fus); fg.scale.set(1, 0.86, 1); g.add(fg);
  var radome = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.7, 28), rad); radome.rotation.x = -Math.PI / 2; radome.position.set(0, 0, -6.75); radome.scale.set(1.08, 0.9, 1); g.add(radome);
  var pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.9, 8), strut); pitot.rotation.x = Math.PI / 2; pitot.position.set(0, 0, -8.05); g.add(pitot);
  /* dos et épine dorsale */
  var spine = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 7.6), skin); spine.position.set(0, 0.55, 1.4); g.add(spine);
  /* Verrière tandem [SIMULÉ] : le Rafale M de série reste monoplace. */
  var can = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass); can.scale.set(0.66, 0.93, 2.35);   /* 21/12 : verrière rehaussée, les têtes des deux pilotes (casque compris) restent sous la vitre */ can.position.set(0, 0.45, -2.8); g.add(can); U.canopy = can;
  var arc = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 24, Math.PI), blk); arc.position.set(0, 0.45, -2.8); arc.scale.set(1.24, 1.72, 1); g.add(arc);
  /* Deux sièges fixés au repère local du fuselage, jamais dans la scène au niveau du sol. */
  U.seats = new THREE.Group(); U.seats.name = "rafale-tandem-seats";
  [-3.55, -2.05].forEach(function(z, i){ var y = i * 0.06, seat = new THREE.Group(); seat.name = i ? "rear-seat" : "front-seat"; seat.position.set(0, y, z);
    function piece(w,h,d,x,yy,zz,material,rx){ var o = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); o.position.set(x,yy,zz); o.rotation.x = rx || 0; seat.add(o); }
    piece(0.46,0.12,0.47,0,0.12,0.1,blk); piece(0.43,0.65,0.12,0,0.43,0.38,blk,-0.16); piece(0.28,0.24,0.18,0,0.86,0.43,dark); U.seats.add(seat); }); g.add(U.seats);
  /* entrées d'air sous les canards */
  [-1, 1].forEach(function(s){ var ia = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 3.8), skin); ia.position.set(s * 0.95, -0.32, -0.9); g.add(ia);
    var mouth = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.06), blk); mouth.position.set(s * 0.95, -0.32, -2.81); g.add(mouth);
    var lip = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.4), dark); lip.position.set(s * 0.95, -0.72, -2.65); g.add(lip);
    /* cocarde */ var r = [0x1e3a8a, 0xffffff, 0xc8102e].map(function(c, i){ var d = new THREE.Mesh(new THREE.CircleGeometry(0.26 - i * 0.085, 24), new THREE.MeshBasicMaterial({ color: c })); d.position.set(s * 1.265, -0.28, -1.2); d.rotation.y = s * Math.PI / 2; d.position.x += s * i * 0.002; return d; }); r.forEach(function(d){ g.add(d); }); });
  /* aile delta (flèche ≈ 48°) avec élevons */
  [-1, 1].forEach(function(s){ var w = delta([[s * 0.8, -1.9], [s * 5.45, 3.55], [s * 5.45, 4.55], [s * 0.8, 5.2]], 0.12, skin); w.position.y = -0.35; g.add(w);
    var el = delta([[s * 1.0, 4.75], [s * 3.2, 4.65], [s * 3.2, 5.05], [s * 1.0, 5.25]], 0.05, dark), el2 = delta([[s * 3.25, 4.55], [s * 5.3, 4.45], [s * 5.3, 4.75], [s * 3.25, 4.95]], 0.05, dark); el.position.y = el2.position.y = -0.33; g.add(el); g.add(el2); U['el' + s] = [el, el2];
    var rail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 10), dark); rail.rotation.x = Math.PI / 2; rail.position.set(s * 5.5, -0.35, 3.6); g.add(rail);
    var mica = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.1, 12), mat(0xe8e6df)); mica.rotation.x = Math.PI / 2; mica.position.set(s * 5.5, -0.48, 3.4); g.add(mica);
    var mn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 12), mat(0xe8e6df)); mn.rotation.x = -Math.PI / 2; mn.position.set(s * 5.5, -0.48, 1.7); g.add(mn);
    /* plan canard */ var cd = delta([[s * 0.85, -3.15], [s * 2.75, -2.05], [s * 2.75, -1.75], [s * 0.85, -1.85]], 0.06, skin); cd.position.y = 0.02; cd.rotation.z = s * 0.06; g.add(cd); U['cd' + s] = cd;
    /* tuyère du M88 (auteur, 25/12/2026 20:51 : « l'arrière des moteurs avait du vide, on voyait l'intérieur du moteur ») : le disque du fond regardait vers l'avant, on voyait donc au travers.
       Canal fermé : volets extérieurs et intérieurs, chemise, anneaux accroche-flamme, turbine et cône au fond. */ var T0 = tuyere(noz, blk); T0.position.set(s * 0.45, -0.05, 0); g.add(T0); (U.tuy = U.tuy || []).push(T0);
    var fl = new THREE.Mesh(new THREE.ConeGeometry(0.34, 3.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); fl.rotation.x = Math.PI / 2; fl.position.set(s * 0.45, -0.05, 9.2); g.add(fl);
    var core = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.6, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x9ab8ff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })); core.rotation.x = Math.PI / 2; core.position.set(s * 0.45, -0.05, 8.2); g.add(core);
    (U.ab = U.ab || []).push([fl, core]); });
  /* culot du fuselage : ferme l'arrière autour des deux moteurs */ var cs = new THREE.Shape(); cs.absellipse(0, 0, 0.98, 0.60, 0, Math.PI * 2, false, 0); [-0.45, 0.45].forEach(function(x){ var h = new THREE.Path(); h.absarc(x, -0.05, 0.445, 0, Math.PI * 2, true); cs.holes.push(h); }); var cu = new THREE.Mesh(new THREE.ShapeGeometry(cs, 40), new THREE.MeshStandardMaterial({ color: 0x4b5157, roughness: 0.7, metalness: 0.3, side: THREE.DoubleSide })); cu.position.z = 6.90; g.add(cu); var cv2 = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.02, 0.7, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x7b848c, roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide })); cv2.rotation.x = Math.PI / 2; cv2.scale.set(0.98, 1, 0.60); cv2.position.z = 6.55; g.add(cv2);
  /* dérive */ var fin = delta([[0, 2.3], [0, 6.9], [0, 7.0], [0, 6.2]], 0.1, skin); g.remove(fin);
  var fs = new THREE.Shape(); fs.moveTo(2.3, 0); fs.lineTo(5.6, 3.25); fs.lineTo(6.5, 3.3); fs.lineTo(7.0, 0); fs.closePath(); var fgm = new THREE.ExtrudeGeometry(fs, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 1 }); fgm.translate(0, 0, -0.05);
  var fn = new THREE.Mesh(fgm, skin); fn.rotation.y = -Math.PI / 2; fn.position.set(0, 0.6, 0); g.add(fn);
  var rud = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.55), dark); rud.position.set(0, 1.9, 6.85); g.add(rud);
  /* crosse d'appontage */ var hk = new THREE.Group(), hb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 2.3), strut); hb.position.z = 1.15; hk.add(hb); var hh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.16), blk); hh.position.z = 2.3; hk.add(hh);
  hk.position.set(0, -0.62, 5.1); g.add(hk); U.hook = hk;
  /* train : jambe avant longue (Rafale M), principaux */ var gear = new THREE.Group();
  var nl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 10), strut); nl.position.set(0, -1.05, -4.6); gear.add(nl);
  [-1, 1].forEach(function(s){ var w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 18), tire); w.rotation.z = Math.PI / 2; w.position.set(s * 0.13, -1.67, -4.65); gear.add(w); });
  var bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.8), strut); bar.position.set(0, -1.55, -5.05); bar.rotation.x = 0.5; gear.add(bar); U.catBar = bar;
  [-1, 1].forEach(function(s){ var ml = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.35, 10), strut); ml.position.set(s * 1.38, -1.1, 1.25); ml.rotation.z = s * 0.12; gear.add(ml);
    var mw = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.26, 20), tire); mw.rotation.z = Math.PI / 2; mw.position.set(s * 1.5, -1.57, 1.25); gear.add(mw);
    var dr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.9, 1.1), skin); dr.position.set(s * 1.12, -0.95, 1.25); gear.add(dr); });
  g.add(gear); U.gear = gear;
  /* feux */ L.port = mkLight('#ff2020', 1.6); L.port.position.set(-5.5, -0.35, 2.4); L.stbd = mkLight('#20ff40', 1.6); L.stbd.position.set(5.5, -0.35, 2.4); L.tail = mkLight('#ffffff', 1.3); L.tail.position.set(0, 3.3, 6.6);
  L.bcn = mkLight('#ff3020', 2); L.bcn.position.set(0, 0.9, 1.5); L.bcn2 = mkLight('#ff3020', 2); L.bcn2.position.set(0, -0.8, 0.5); L.strL = mkLight('#ffffff', 2.4); L.strL.position.copy(L.port.position); L.strR = mkLight('#ffffff', 2.4); L.strR.position.copy(L.stbd.position);
  L.land = mkLight('#fff4d0', 5); L.land.position.set(0, -1.2, -4.4);
  Object.values(L).forEach(function(o){ o.visible = false; g.add(o); }); g.userData.L = L; g.userData.real = true; g.userData.detDone = 1; g.userData.raf = U;
  g.traverse(function(o){ if (o.isMesh) { o.castShadow = true; } }); return g; }
var _bm = buildModel; buildModel = function(key){ if (key === K) { try { return rafaleModel(); } catch (e) { err(e); } } return _bm.apply(this, arguments); };
RF.model = rafaleModel;
/* animation : post-combustion, gouvernes, crosse, train, verrière */
var _pc = placeCamera; placeCamera = function(){ var r = _pc.apply(this, arguments); try { if (C() && MODEL && MODEL.userData.raf) { var U = MODEL.userData.raf, th = S.thr || 0, run = S.eng && (S.eng[0] || S.eng[1]), pc = run && th > 0.7 ? (th - 0.7) / 0.3 : 0, t = performance.now() / 1000;
    U.ab.forEach(function(q, i){ var on = run && (i === 0 ? S.eng[0] : S.eng[1]); q[0].material.opacity = on ? pc * (0.55 + 0.1 * Math.sin(t * 40 + i)) : 0; q[0].scale.set(1, 0.6 + pc * 0.7, 1); q[1].material.opacity = on ? 0.15 + th * 0.25 + pc * 0.4 : 0; });
    (U.tuy || []).forEach(function(q, i){ var on = run && (i === 0 ? S.eng[0] : S.eng[1]), k = 1 + pc * 0.10 - (on ? th * 0.05 * (1 - pc) : 0); q.userData.pet.scale.set(k, k, 1); q.userData.lu.material.opacity = on ? 0.10 + th * 0.20 + pc * 0.55 : 0; if (on) q.userData.tu.rotation.z += 0.7; });
    var pin = (typeof IN !== 'undefined' ? IN.pitch : 0) || 0, rin = (typeof IN !== 'undefined' ? IN.roll : 0) || 0; [-1, 1].forEach(function(s){ (U['el' + s] || []).forEach(function(e){ e.rotation[e.userData.gond ? 'x' : 'y'] = (e.userData.gond ? -1 : 1) * (pin * 0.2 + s * rin * 0.25); }); if (U['cd' + s]) U['cd' + s].rotation.x = U['cd' + s].userData.gond ? pin * 0.25 : Math.PI / 2 - pin * 0.25; });
    U.hook.rotation.x = RF.hook ? 0.55 : 0; U.gear.visible = S.onGround || S.gear !== false; U.catBar.rotation.x = SYS.catBar === 'ABAISSÉE' ? 0.9 : 0.1;
    if (U.canopy) U.canopy.visible = view !== 'ck'; } } catch (e) { err(e); } return r; };

/* ---------- porte-avions : coque, îlot, pont, catapultes, brins, optique ---------- */
function shipModel(){ var g = new THREE.Group(), hull = mat(0x5c6670, { roughness: 0.8 }), deckM = mat(0x3a3e42, { roughness: 0.95, metalness: 0.05 }), wht = new THREE.MeshBasicMaterial({ color: 0xe9ecef }), yel = new THREE.MeshBasicMaterial({ color: 0xf2c200 }), red = new THREE.MeshBasicMaterial({ color: 0xd22 });
  var sh = new THREE.Shape(); sh.moveTo(DECK[0][0], DECK[0][1]); DECK.slice(1).forEach(function(p){ sh.lineTo(p[0], p[1]); }); sh.closePath();
  var dg = new THREE.ExtrudeGeometry(sh, { depth: 2.5, bevelEnabled: false }); var dk = new THREE.Mesh(dg, deckM); dk.rotation.x = Math.PI / 2; dk.position.y = PA.deck; g.add(dk);
  var P3 = window.__PS_PA3D__;   /* porteavions.ts : coque, îlot, ascenseurs, hangar, passerelle aviation, personnel ; sinon modèle simplifié d'origine */
  if (!P3) {
  /* coque : flancs vers la flottaison */ var hs = new THREE.Shape(); [[-10, -128], [10, -128], [16, -80], [16, 110], [10, 126], [-10, 126], [-16, 110], [-16, -80]].forEach(function(p, i){ i ? hs.lineTo(p[0], p[1]) : hs.moveTo(p[0], p[1]); }); hs.closePath();
  var hg = new THREE.ExtrudeGeometry(hs, { depth: PA.deck + 8, bevelEnabled: false }); var hu = new THREE.Mesh(hg, hull); hu.rotation.x = Math.PI / 2; hu.position.y = PA.deck - 2.4; g.add(hu);
  /* îlot à tribord */ var isl = new THREE.Mesh(new THREE.BoxGeometry(9, 14, 30), hull); isl.position.set(26, PA.deck + 7, -5); g.add(isl);
  var isl2 = new THREE.Mesh(new THREE.BoxGeometry(7, 8, 18), hull); isl2.position.set(26, PA.deck + 18, -8); g.add(isl2);
  var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 12, 8), hull); mast.position.set(26, PA.deck + 28, -8); g.add(mast);
  var radar = new THREE.Mesh(new THREE.BoxGeometry(6, 1.6, 0.3), mat(0x2b2f33)); radar.position.set(26, PA.deck + 33, -8); g.add(radar); RF.radar = radar;
  }
  var num = makeTextPlane('91', 7); num.position.set(16, PA.deck + 2, -95); num.rotation.x = -Math.PI / 2; g.add(num);
  /* marquages : axe de la piste oblique, bords, zone des brins */ var A = angAxis(), ln = 200, ax = new THREE.Mesh(new THREE.PlaneGeometry(0.5, ln), wht); ax.rotation.x = -Math.PI / 2; ax.rotation.z = PA.ang * D2; ax.position.set(A.x0 + A.dx * ln / 2, PA.deck + 0.03, A.z0 + A.dz * ln / 2); g.add(ax);
  [-1, 1].forEach(function(s){ var e = new THREE.Mesh(new THREE.PlaneGeometry(0.35, ln), wht); e.rotation.x = -Math.PI / 2; e.rotation.z = PA.ang * D2; var ox = s * 13 * Math.cos(PA.ang * D2), oz = -s * 13 * Math.sin(PA.ang * D2); e.position.set(A.x0 + A.dx * ln / 2 + ox, PA.deck + 0.03, A.z0 + A.dz * ln / 2 + oz); g.add(e); });
  PA.wires.forEach(function(s){ var w = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 24, 6), mat(0xb0b4b8, { metalness: 0.9 })); w.rotation.z = Math.PI / 2; w.rotation.y = -PA.ang * D2; w.position.set(A.x0 + A.dx * s, PA.deck + 0.12, A.z0 + A.dz * s); g.add(w); });
  /* catapultes : avant (x = 8) et latérale ; navette */ [[8, -55, -130], [-6, 20, -55]].forEach(function(c, i){ var len = c[1] - c[2], tr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, len), mat(0x777b80, { metalness: 0.8 })); tr.rotation.x = -Math.PI / 2; if (i === 1) tr.rotation.z = PA.ang * D2 * 0.6; tr.position.set(c[0], PA.deck + 0.04, (c[1] + c[2]) / 2); g.add(tr);
    var jbd = new THREE.Mesh(new THREE.BoxGeometry(10, 0.15, 3.5), mat(0x55595e)); jbd.position.set(c[0], PA.deck + 0.1, c[1] + 6); jbd.rotation.x = i ? 0 : -0.15; g.add(jbd); });   /* déflecteur de jet */
  /* optique d'appontage (lentille de Fresnel) à bâbord */ var opt = new THREE.Group(), ob = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, 0.6), mat(0x2a2d30)); opt.add(ob);
  var ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffb020 })); ball.position.z = -0.32; opt.add(ball); RF.ball = ball;
  [-1, 1].forEach(function(s){ var dat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 0.2), new THREE.MeshBasicMaterial({ color: 0x20ff40 })); dat.position.set(s * 1.25, 0, -0.32); opt.add(dat); });
  var op = (function(){ var s = 80, x = A.x0 + A.dx * s - 20, z = A.z0 + A.dz * s; return [x, z]; })(); opt.position.set(op[0], PA.deck + 1.8, op[1]); g.add(opt); RF.opt = opt;
  if (P3) { try { P3.complete(g, PA, { angAxis: angAxis, wires: PA.wires }); } catch (e) { err(e); } }
  /* sillage */ if (window.__PS_PAX__ && P3 && P3.flot) { __PS_PAX__.mer(g, P3.flot, PA.kt); return g; } var wake = new THREE.Mesh(new THREE.PlaneGeometry(40, 600), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false })); wake.rotation.x = -Math.PI / 2; wake.position.set(0, 0.25, 430); g.add(wake);
  return g; }
function makeTextPlane(t, h){ var c = document.createElement('canvas'); c.width = 1024; c.height = 1024; var x = c.getContext('2d'); x.scale(4, 4); x.fillStyle = 'rgba(0,0,0,0)'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#fff'; x.lineWidth = 10; x.font = '900 200px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText(t, 128, 135);
  var m = new THREE.Mesh(new THREE.PlaneGeometry(h * 1.6, h * 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); return m; }
/* placement du navire dans la scène (comme l'ancrage au sol de la passerelle) + optique d'appontage : boule selon l'écart de pente */
var _pc2 = placeCamera; placeCamera = function(){ var r = _pc2.apply(this, arguments); try {
    if (paActive()) { if (PA.mesh && PA.simple && window.__PS_PA3D__) { scene.remove(PA.mesh); PA.mesh = null; }   /* 27/12/2026 : mission lancée avant le chargement de porteavions.ts : le navire en boîtes restait affiché */ if (!PA.mesh) { PA.simple = !window.__PS_PA3D__; PA.mesh = shipModel(); scene.add(PA.mesh); } PA.mesh.visible = true; var p = llRel(PA.lat, PA.lon); PA.mesh.position.set(p[0], -S.alt, -p[1]);   /* 27/12/2026 : le sol est à y = 0 et l'avion à y = yOff ; yOff était compté deux fois, l'avion s'enfonçait de 1,95 m dans le pont */ PA.mesh.rotation.set(0, -PA.hdg * D2, 0);
      if (RF.radar) RF.radar.rotation.y = performance.now() / 1000 * 1.5;
      var l = loc(S.lat, S.lon), s = sAlong(l), h = S.alt - PA.deck, dist = Math.max(1, 60 - s), ang = Math.atan2(h, dist) / D2, dev = ang - PA.gs; RF.dev = dev; RF.dist = dist;
      if (RF.ball) { RF.ball.position.y = Math.max(-0.9, Math.min(0.9, dev * 0.6)); RF.ball.material.color.setHex(dev < -0.9 ? 0xff2020 : 0xffb020); } }
    else if (PA.mesh) PA.mesh.visible = false; } catch (e) { err(e); } return r; };


/* ================= POSTE DE PILOTAGE ================= */
/* Disposition publique du poste du Rafale [RÉFÉRENCÉ dossier de presse Dassault] : affichage tête haute grand champ (HUD), écran tête
   moyenne (ETM, collimaté) sous le HUD, deux écrans latéraux tactiles (ELG à gauche, ELD à droite), manette des gaz à gauche, mini-manche
   latéral à droite (HOTAS), siège Martin-Baker Mk16F incliné. Pages et symbologie : reconstitution pédagogique [SIMULÉ]. */
var GR = '#3dff7a';
function ad(){ try { return airdata(); } catch (e) { return { cas: 0, M: 0, vs: 0, gs: 0, trk: 0, hdg: 0, pitch: 0, bank: 0, alt: 0, ra: 0 }; } }
function T(g, s, x, y, c, sz, al, b, mw){ var f = (b || '600 '), z = sz; g.font = f + z + 'px "JetBrains Mono",monospace';
  /* 16/12 : texte ajusté à la place disponible (écrans étroits sur téléphone) : on réduit la police, puis on comprime au besoin */
  if (mw > 0) { while (z > 7 && g.measureText(s).width > mw) { z -= 0.5; g.font = f + z + 'px "JetBrains Mono",monospace'; } }
  g.fillStyle = c; g.textAlign = al || 'left'; if (mw > 0) g.fillText(s, x, y, mw); else g.fillText(s, x, y); }
function frameScr(g, x, y, w, h, t){ g.fillStyle = '#121416'; g.fillRect(x - 6, y - 6, w + 12, h + 12); g.fillStyle = '#020305'; g.fillRect(x, y, w, h); g.strokeStyle = '#2b2f33'; g.lineWidth = 2; g.strokeRect(x - 6, y - 6, w + 12, h + 12); if (t) T(g, t, x + w / 2, y + h + 18, '#9aa4ae', 11, 'center', null, w + 8); }
function eng(i){ var on = S.eng && S.eng[i], th = S.thr || 0; return { n: on ? (th < 0.05 ? 68 : 68 + Math.min(1, th / 0.667) * 32) : 0, t5: on ? 450 + Math.min(1, th / 0.667) * 350 + (th > 0.7 ? 80 : 0) : 15, ff: on ? Math.round((th < 0.05 ? 450 : 450 + th / 0.667 * 3200) * (th > 0.7 ? 2.1 : 1)) : 0, pc: on && th > 0.7 }; }
function drawELG(g, x, y, w, h){ T(g, 'MOTEURS · CARBURANT', x + w / 2, y + 18, '#cfd6dd', 12, 'center', '700 ', w - 12);
  [0, 1].forEach(function(i){ var e = eng(i), cx = x + w * (0.27 + i * 0.46), cy = y + h * 0.36, r = Math.min(w, h) * 0.17;
    g.strokeStyle = '#3a4046'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
    g.strokeStyle = e.pc ? '#ff9a3c' : GR; g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * e.n / 105); g.stroke();
    T(g, Math.round(e.n) + ' %', cx, cy + 5, '#fff', 15, 'center', '700 ', r * 1.6); T(g, 'M88 ' + (i + 1), cx, cy + r + 18, '#9aa4ae', 11, 'center', null, w * 0.44); T(g, 'T5 ' + Math.round(e.t5) + '°', cx, cy + r + 34, '#cfd6dd', 11, 'center', null, w * 0.44); if (e.pc) T(g, 'PC', cx, cy - r - 6, '#ff9a3c', 13, 'center', '700 '); });
  var fu = Math.round(S.fuel != null ? S.fuel : 4200); T(g, 'CARBURANT ' + fu + ' kg', x + 10, y + h - 46, GR, 12, null, null, w - 20); T(g, 'DÉBIT ' + (eng(0).ff + eng(1).ff) + ' kg/h', x + 10, y + h - 28, '#cfd6dd', 11, null, null, w - 20); T(g, '[SIMULÉ]', x + w - 8, y + h - 10, '#6c737a', 9, 'right'); }
function drawETM(g, x, y, w, h){ var a = ad(), cx = x + w / 2, cy = y + h * 0.58, r = Math.min(w * 0.42, h * 0.5);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = '#2f6f8f'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, r / 2, 0, 7); g.stroke();
  for (var d = 0; d < 360; d += 10) { var an = (d - a.hdg) * D2 - Math.PI / 2, r1 = r, r2 = r - (d % 30 ? 6 : 12); g.strokeStyle = '#7fb3cc'; g.beginPath(); g.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); g.lineTo(cx + Math.cos(an) * r2, cy + Math.sin(an) * r2); g.stroke(); if (!(d % 30)) T(g, d === 0 ? 'N' : d === 90 ? 'E' : d === 180 ? 'S' : d === 270 ? 'W' : String(d / 10), cx + Math.cos(an) * (r - 22), cy + Math.sin(an) * (r - 22) + 4, '#cfe6f2', 11, 'center'); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx, cy - 10); g.lineTo(cx - 7, cy + 8); g.lineTo(cx + 7, cy + 8); g.closePath(); g.fill();
  var tg = [], rng = window.__PS_AVIO__ && __PS_AVIO__.rafR || 20; if (APTS.LFRJ) tg.push(['LFRJ', APTS.LFRJ.lat, APTS.LFRJ.lon, '#ffd27a']); if (MI && MI.pa) tg.push(['R91', PA.lat, PA.lon, '#3fd0ff']);
  tg.forEach(function(t){ var km = gcKm(S.lat, S.lon, t[1], t[2]), nm = km / 1.852, b = brg(S.lat, S.lon, t[1], t[2]), an = (b - a.hdg) * D2 - Math.PI / 2, rr = Math.min(r, nm / rng * r), px = cx + Math.cos(an) * rr, py = cy + Math.sin(an) * rr;
    g.fillStyle = t[3]; if (t[0] === 'R91') { g.beginPath(); g.moveTo(px, py - 7); g.lineTo(px + 4, py + 7); g.lineTo(px - 4, py + 7); g.closePath(); g.fill(); } else { g.fillRect(px - 5, py - 5, 10, 10); }
    T(g, t[0] + ' ' + Math.round(b) + '° ' + nm.toFixed(1) + ' NM', px + 8, py + 4, t[3], 11, null, null, Math.max(40, x + w - px - 12)); });
  T(g, 'ETM · SITUATION · ' + rng + ' NM', x + 8, y + 16, '#9aa4ae', 11, null, null, w * 0.58 - 12); T(g, 'CAP ' + String(Math.round(a.hdg)).padStart(3, '0'), x + w - 8, y + 16, '#fff', 12, 'right', '700 ', w * 0.38 - 8);
  g.restore(); }
function drawELD(g, x, y, w, h){ var a = ad(), L = [], al = (S.th - S.gam) / D2;
  T(g, 'CONFIGURATION · SYSTÈMES', x + w / 2, y + 18, '#cfd6dd', 12, 'center', '700 ', w - 12);
  L.push(['TRAIN', S.gear ? 'SORTI 3 VERTS' : 'RENTRÉ', S.gear ? GR : '#cfd6dd']); L.push(['CROSSE', RF.hook ? 'BASSE' : 'HAUTE', RF.hook ? GR : '#cfd6dd']); L.push(['INCIDENCE', al.toFixed(1) + '°', al > 18 ? '#ff5a3c' : GR]);
  L.push(['FACTEUR DE CHARGE', (1 + (S.V || 0) * ((S.gam - (RF.g0 || S.gam)) || 0)).toFixed(1) + ' g', GR]); RF.g0 = S.gam; L.push(['MACH', (a.M || 0).toFixed(2), '#cfd6dd']);
  L.push(['FREIN DE PARC', S.pbrake ? 'SERRÉ' : 'DESSERRÉ', S.pbrake ? '#ffb22e' : '#cfd6dd']); L.push(['OXYGÈNE OBOGS', SYS.obogs === false ? 'ARRÊT' : 'EN SERVICE', GR]); L.push(['SIÈGE', SYS.seat === 'ARMÉ' ? 'ARMÉ' : 'SÉCURITÉ', SYS.seat === 'ARMÉ' ? GR : '#ffb22e']);
  if (MI && MI.pa) { L.push(['PA R91', PA.hdg + '° · ' + PA.kt + ' kt', '#3fd0ff']); if (RF.dev != null && !S.onGround && RF.dist < 3000) L.push(['OPTIQUE', Math.abs(RF.dev) < 0.25 ? 'BOULE AU CENTRE' : RF.dev > 0 ? 'HAUT +' + RF.dev.toFixed(1) + '°' : 'BAS ' + RF.dev.toFixed(1) + '°', Math.abs(RF.dev) < 0.25 ? GR : '#ffb22e']); }
  /* écran étroit : libellé sur une ligne, valeur dessous (pas de chevauchement) ; large : libellé à gauche, valeur à droite */
  var two = w < 250, step = Math.min(two ? 34 : 20, (h - 40) / Math.max(1, L.length)), sz = Math.max(6, Math.min(11, step * (two ? 0.36 : 0.55)));   /* 2 lignes : libellé + valeur tiennent dans le pas (plus de chevauchement) */
  L.forEach(function(l, i){ var yy = y + 36 + i * step + (two ? 0 : step * 0.5);
    if (two) { T(g, l[0], x + 8, yy + sz * 0.9, '#9aa4ae', sz, null, null, w - 16); T(g, l[1], x + w - 8, yy + sz * 2.15, l[2], sz + 1, 'right', '700 ', w - 16); }
    else { T(g, l[0], x + 10, yy, '#9aa4ae', 11, null, null, w * 0.52 - 12); T(g, l[1], x + w - 10, yy, l[2], 12, 'right', '700 ', w * 0.48 - 12); } }); }
function lay(W, H){ var m = 14, sh = H - 2 * m - 22, sw = Math.min(sh, (W - 6 * m) * 0.27), ew = Math.min(W - 2 * sw - 8 * m, sh * 1.9); return { m: m, sh: sh, sw: sw, ew: ew, x0: (W - (2 * sw + ew + 4 * m)) / 2 }; }
/* écrans agrandis au toucher (loupe) : les trois écrans du Rafale, pas les instruments d'un autre appareil */
window.__PS_ZR__ = function(W, H){ if (!C()) return null; var L = lay(W, H); return [['elg', L.x0, L.m, L.sw, L.sh], ['etm', L.x0 + L.sw + 2 * L.m, L.m, L.ew, L.sh], ['eld', L.x0 + L.sw + L.ew + 4 * L.m, L.m, L.sw, L.sh]]; };
if (typeof drawCockpit === 'function') { var _dc = drawCockpit; drawCockpit = function(){ if (!C()) return _dc.apply(this, arguments); if (!ckSize()) return; try {
  var g = CK.g, W = CK.w, H = CK.h, gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#16181b'); gr.addColorStop(1, '#0b0c0e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  var L = lay(W, H), m = L.m, sh = L.sh, sw = L.sw, ew = L.ew, x0 = L.x0;
  frameScr(g, x0, m, sw, sh, 'ELG · écran latéral gauche'); drawELG(g, x0, m, sw, sh);
  frameScr(g, x0 + sw + 2 * m, m, ew, sh, 'ETM · écran tête moyenne'); drawETM(g, x0 + sw + 2 * m, m, ew, sh);
  frameScr(g, x0 + sw + ew + 4 * m, m, sw, sh, 'ELD · écran latéral droit'); drawELD(g, x0 + sw + ew + 4 * m, m, sw, sh);
  } catch (e) { err(e); } }; }
/* ---------- affichage tête haute (HUD) : superposé à la vue du poste ---------- */
var hud = document.createElement('canvas'); hud.id = 'raf-hud'; hud.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;display:none'; document.body.appendChild(hud);
var _bv = null;
function boresight(W, H){ try { if (!_bv) _bv = new THREE.Vector3(); var e = new THREE.Vector3(A.eye[0], A.eye[1], A.eye[2]); _bv.set(0, 0, -200).add(e).applyQuaternion(qAtt); camera.updateMatrixWorld(); _bv.project(camera); if (_bv.z > 1 || _bv.z < -1) return null;
    var r = renderer.domElement.getBoundingClientRect(); return [r.left + (_bv.x + 1) / 2 * r.width, r.top + (1 - _bv.y) / 2 * r.height]; } catch (e) { return [W / 2, H * 0.4]; } }
function drawHUD(){ var on = C() && typeof view !== 'undefined' && view === 'ck' && $('menu').hidden; hud.style.display = on ? 'block' : 'none'; if (!on) return;
  var dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (hud.width !== Math.round(W * dpr)) { hud.width = Math.round(W * dpr); hud.height = Math.round(H * dpr); } var g = hud.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  /* 16/12 13:48 : le HUD est fixé à l'avion (vue avant), pas à l'écran : on projette l'axe de visée de l'avion ; tourner la tête le fait sortir du champ */
  var a = ad(), fov = (camera.fov || 62), f = (H / 2) / Math.tan(fov * D2 / 2), ppd = f * D2, ck = $('ckc'), top = ck ? ck.getBoundingClientRect().top : H;
  var bs = boresight(W, H); if (!bs) { return; } var cx = bs[0], cy = bs[1], bw = Math.min(W * 0.62, 30 * ppd), bh = Math.min(24 * ppd, H * 0.7);
  if (cx < -bw / 2 || cx > W + bw / 2 || cy < -bh / 2 || cy > H + bh / 2) return;
  g.save(); g.beginPath(); g.rect(cx - bw / 2, cy - bh / 2, bw, bh); g.clip(); g.strokeStyle = GR; g.fillStyle = GR; g.lineWidth = 1.6; g.shadowColor = GR; g.shadowBlur = 4;
  var pit = a.pitch, bank = a.bank * D2, lp = 0;
  /* échelle d'assiette conforme (tourne avec l'inclinaison) */ g.save(); g.translate(cx, cy + lp * ppd); g.rotate(-bank);
  for (var p = -30; p <= 30; p += 5) { var yy = (pit - p) * ppd; if (Math.abs(yy) > bh) continue; var wl = p === 0 ? bw * 0.9 : 70; g.setLineDash(p < 0 ? [8, 6] : []); g.beginPath(); g.moveTo(-wl / 2, yy); g.lineTo(-18, yy); g.moveTo(18, yy); g.lineTo(wl / 2, yy); g.stroke(); g.setLineDash([]); if (p) { T(g, String(Math.abs(p)), -wl / 2 - 6, yy + 4, GR, 12, 'right'); T(g, String(Math.abs(p)), wl / 2 + 6, yy + 4, GR, 12, 'left'); } }
  g.restore();
  /* vecteur vitesse (trajectoire) */ var fy = cy + lp * ppd + (pit - S.gam / D2) * ppd; g.beginPath(); g.arc(cx, fy, 7, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 20, fy); g.lineTo(cx - 7, fy); g.moveTo(cx + 7, fy); g.lineTo(cx + 20, fy); g.moveTo(cx, fy - 7); g.lineTo(cx, fy - 14); g.stroke();
  /* maquette avion */ g.beginPath(); g.moveTo(cx - 12, cy + lp * ppd + 6); g.lineTo(cx, cy + lp * ppd); g.lineTo(cx + 12, cy + lp * ppd + 6); g.stroke();
  /* cap */ var hx = cx, hy = cy - bh / 2 + 22; for (var d = -30; d <= 30; d += 5) { var hd = Math.round(a.hdg / 5) * 5 + d, xx = hx + (hd - a.hdg) * 5; g.beginPath(); g.moveTo(xx, hy); g.lineTo(xx, hy + (hd % 10 ? 5 : 9)); g.stroke(); if (!(hd % 10)) T(g, String(((hd % 360) + 360) % 360 / 10 | 0).padStart(2, '0'), xx, hy - 4, GR, 12, 'center'); }
  g.beginPath(); g.moveTo(hx, hy + 12); g.lineTo(hx - 5, hy + 20); g.lineTo(hx + 5, hy + 20); g.closePath(); g.fill();
  /* vitesse, altitude, Mach, g, incidence */ var lx = cx - bw / 2 + 12, rx = cx + bw / 2 - 12; g.strokeRect(lx, cy - 13, 62, 26); T(g, String(Math.round(a.cas)), lx + 56, cy + 6, GR, 17, 'right', '700 '); T(g, 'M ' + (a.M || 0).toFixed(2), lx, cy + 34, GR, 13);
  g.strokeRect(rx - 76, cy - 13, 76, 26); T(g, String(Math.round(a.alt / 10) * 10), rx - 6, cy + 6, GR, 17, 'right', '700 '); T(g, (a.vs >= 0 ? '+' : '') + Math.round(a.vs / 10) * 10, rx, cy + 34, GR, 12, 'right'); if (a.ra < 2500) T(g, Math.round(Math.max(0, a.ra)) + ' H', rx, cy + 52, GR, 12, 'right');
  var al = (S.th - S.gam) / D2; T(g, 'α ' + al.toFixed(1), lx, cy + 52, al > 18 ? '#ff5a3c' : GR, 13);
  var th = S.thr || 0; T(g, (th > 0.7 ? 'PC ' : 'GAZ ') + Math.round(th * 100) + ' %', lx, cy + bh / 2 - 34, th > 0.7 ? '#ffb020' : GR, 13, 'left', '700 ');
  T(g, (S.gear ? 'TRAIN ' : '') + (RF.hook ? 'CROSSE' : ''), rx, cy + bh / 2 - 34, GR, 13, 'right', '700 ');
  /* appontage : indice d'incidence (crochets) et écart de pente de l'optique */ if (MI && MI.pa && !S.onGround && RF.dist < 4000) { var dv = Math.max(-1.5, Math.min(1.5, RF.dev || 0)); T(g, 'OPTIQUE', rx - 20, cy - 60, GR, 11, 'right'); g.strokeRect(rx - 12, cy - 110, 10, 100); g.beginPath(); g.arc(rx - 7, cy - 60 - dv * 30, 5, 0, 7); g.fillStyle = Math.abs(dv) < 0.25 ? GR : '#ffb020'; g.fill(); g.fillStyle = GR;
    var ok = al > 14 && al < 17.5; T(g, ok ? '◇ INCIDENCE BONNE' : al <= 14 ? '▽ TROP VITE' : '△ TROP LENT', cx, cy + bh / 2 - 12, ok ? GR : '#ffb020', 13, 'center', '700 '); }
  if (RF.bolter && performance.now() - RF.bolter < 5000) T(g, 'BOLTER — PLEIN GAZ', cx, cy - 40, '#ff5a3c', 20, 'center', '900 ');
  if (S.onGround && MI && MI.cat && RF.cat == null && !RF.done && view === 'ck') T(g, 'CATAPULTE : PLEIN SEC (PgUp) PUIS K', cx, cy + 70, GR, 14, 'center', '700 ');
  g.restore(); }
var _pc3 = placeCamera; placeCamera = function(){ var r = _pc3.apply(this, arguments); try { drawHUD(); ck3d(); } catch (e) { err(e); } return r; };
/* ---------- structure 3D du poste : verrière, arceau, HUD, consoles, manette et mini-manche ---------- */
var CKG = null;
function ck3d(){ var on = C() && view === 'ck' && $('menu').hidden; if (!on) { if (CKG) CKG.visible = false; return; }
  if (!CKG) { CKG = new THREE.Group(); var fr = new THREE.MeshBasicMaterial({ color: 0x1c1f22 }), gl = new THREE.MeshBasicMaterial({ color: 0x9fd9b0, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }), pan = new THREE.MeshBasicMaterial({ color: 0x24282c });
    var bow = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.014, 8, 30, Math.PI), fr); bow.position.set(0, -0.12, -0.72); bow.scale.set(1, 0.75, 1); bow.name = 'ancien'; CKG.add(bow);
    [-1, 1].forEach(function(s){ var rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.6), fr); rail.position.set(s * 0.52, -0.2, -0.1); rail.name = 'ancien'; CKG.add(rail); var con = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.9), pan); con.position.set(s * 0.38, -0.5, -0.1); CKG.add(con); });
    var glare = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.25), pan); glare.position.set(0, -0.26, -0.78); glare.name = 'ancien'; CKG.add(glare);
    var comb = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.17), gl); comb.position.set(0, -0.14, -0.66); comb.rotation.x = -0.35; CKG.add(comb); var cf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.012), fr); cf.position.set(0, -0.225, -0.64); CKG.add(cf);
    var thr = new THREE.Group(), tb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.05), new THREE.MeshBasicMaterial({ color: 0x3a3f45 })); tb.position.y = 0.06; thr.add(tb); thr.position.set(-0.36, -0.47, -0.05); CKG.add(thr); CKG.userData.thr = thr;
    var stk = new THREE.Group(), sb = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 10), new THREE.MeshBasicMaterial({ color: 0x2b2e31 })); sb.position.y = 0.07; stk.add(sb); var sk = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0x1a1c1e })); sk.position.y = 0.15; stk.add(sk); stk.position.set(0.36, -0.47, -0.12); CKG.add(stk); CKG.userData.stk = stk;
    /* 16/12 13:48 (« l'intérieur doit être réaliste, ici on a des trous ») : cuve du poste fermée — planche de bord, auvent, parois
       latérales jusqu'au rebord de verrière, consoles, plancher, cloison avant et arrière, siège ; on ne voit plus le sol au travers */
    var wl = new THREE.MeshBasicMaterial({ color: 0x2c3136, side: THREE.DoubleSide }), dk = new THREE.MeshBasicMaterial({ color: 0x171a1d, side: THREE.DoubleSide }), sm = new THREE.MeshBasicMaterial({ color: 0x3a4046 });
    function bx(w, h, d, x, y, z, m, rx){ var o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; CKG.add(o); return o; }
    bx(0.98, 0.06, 0.42, 0, -0.26, -0.82, dk).name = 'ancien';                 /* auvent de planche */
    bx(0.94, 0.36, 0.04, 0, -0.46, -0.86, dk, 0.25);           /* planche de bord */
    bx(0.94, 0.7, 0.04, 0, -0.95, -0.95, wl);                  /* cloison avant, puits des palonniers */
    [-1, 1].forEach(function(sd){
      bx(0.04, 0.82, 2.1, sd * 0.47, -0.69, -0.2, wl);          /* paroi latérale jusqu'au rebord (0,28 m sous l'œil) */
      bx(0.09, 0.04, 2.1, sd * 0.45, -0.28, -0.2, sm).name = 'ancien';          /* rebord de verrière */
      bx(0.22, 0.05, 1.1, sd * 0.35, -0.52, -0.15, dk);         /* console latérale */
      bx(0.04, 0.42, 1.1, sd * 0.24, -0.75, -0.15, wl); });     /* flanc de console */
    bx(0.98, 0.04, 2.1, 0, -1.1, -0.2, dk);                    /* plancher */
    bx(0.98, 0.9, 0.04, 0, -0.66, 0.85, wl);                   /* cloison arrière */
    bx(0.5, 0.95, 0.12, 0, -0.42, 0.5, dk, -0.2);              /* dossier du siège Mk16F (incliné) */
    bx(0.34, 0.34, 0.14, 0, 0.1, 0.56, dk, -0.2);              /* appui-tête et boîtier du parachute */
    bx(0.94, 1.25, 2.4, 0, -0.62, 2.0, wl);                    /* dos du fuselage derrière le poste (sous la verrière arrière) */
    var rb = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.02, 8, 30, Math.PI), sm); rb.position.set(0, -0.26, 0.82); rb.scale.set(0.95, 0.62, 1); rb.name = 'ancien'; CKG.add(rb);   /* arceau arrière de verrière */
    /* 25/12/2026 : les trois écrans existent aussi en 3D (la planche était vide), dessinés par les mêmes fonctions que le tableau 2D */
    CKG.userData.ecr = [[-0.262, 0.2, 384, 400, drawELG], [0, 0.29, 560, 400, drawETM], [0.262, 0.2, 384, 400, drawELD]].map(function(q){ var c = document.createElement('canvas'); c.width = q[2]; c.height = q[3]; var t = new THREE.CanvasTexture(c); t.anisotropy = 8;
      bx(q[1] + 0.024, 0.232, 0.09, q[0], -0.478, -0.79, new THREE.MeshBasicMaterial({ color: 0x0c0e10 }), -0.32); var m = new THREE.Mesh(new THREE.PlaneGeometry(q[1], 0.208), new THREE.MeshBasicMaterial({ map: t })); m.position.set(q[0], -0.478 + 0.0465 * Math.sin(0.32), -0.79 + 0.0465 * Math.cos(0.32)); m.rotation.x = -0.32; m.name = 'rafale-ecran'; CKG.add(m); return { c: c, t: t, d: q[4] }; });
    CKG.userData.poste = 1; RF.ckg = CKG; scene.add(CKG); }
  if (CKG.userData.ecr && !(performance.now() - CKG.userData.te < 180)) { CKG.userData.te = performance.now(); var pw3 = true; try { pw3 = hasPower(); } catch (e) {} CKG.userData.ecr.forEach(function(q){ var g = q.c.getContext('2d'); g.fillStyle = '#020305'; g.fillRect(0, 0, q.c.width, q.c.height); if (pw3) { g.save(); /* le bloc central et l'auvent cachent un bord des écrans latéraux : le dessin s'en écarte */ var iq = CKG.userData.ecr.indexOf(q), mg = iq === 0 ? [6, 52] : iq === 2 ? [58, 64] : [0, 0]; q.d(g, mg[0], iq === 1 ? 0 : 26, q.c.width - mg[1], q.c.height - (iq === 1 ? 0 : 32)); g.restore(); } q.t.needsUpdate = true; }); }
  CKG.visible = true; CKG.quaternion.copy(qAtt); var e = new THREE.Vector3(A.eye[0], A.eye[1], A.eye[2]).applyQuaternion(qAtt); CKG.position.copy(e);
  CKG.userData.thr.position.z = -0.02 - (S.thr || 0) * 0.14; var IN2 = typeof IN !== 'undefined' ? IN : { pitch: 0, roll: 0 }; CKG.userData.stk.rotation.set((IN2.pitch || 0) * 0.3, 0, -(IN2.roll || 0) * 0.3); }
/* pilote automatique : bandeau simplifié (cap, altitude) — commandes communes aux biréacteurs d'affaires du simulateur */
if (typeof buildFCU === 'function') { var _bf = buildFCU; buildFCU = function(){ if (!C()) return _bf.apply(this, arguments); var k = ACK; try { ACK = 'lj60'; return _bf.apply(this, arguments); } finally { ACK = k; try { var f = $('fcu'); if (f && !f.querySelector('.rafap')) f.insertAdjacentHTML('afterbegin', '<span class="lbl rafap" style="align-self:center;padding:4px 8px">RAFALE · PA</span>'); if (f) f.querySelectorAll('.tag').forEach(function(t){ t.textContent = 'RAFALE · PILOTE AUTOMATIQUE [SIMULÉ]'; }); } catch (e) {} } }; }

/* ---------- carte du menu (16/12 10:39 : « ajouter le Rafale dans cette liste ») : le menu était dessiné avant l'ajout du Rafale ;
   on le redessine, et les missions sont séparées : missions Rafale pour le Rafale seulement, missions civiles pour les autres appareils ---------- */
if (typeof renderMenu === 'function') { var _rm = renderMenu; renderMenu = function(){ var keep = [];
    try { Object.keys(MISSIONS).forEach(function(k){ var m = MISSIONS[k], raf = m.ac === K; if (typeof selAC !== 'undefined' && selAC === K ? !raf : raf) { keep.push([m, m.fw]); m.fw = false; } }); } catch (e) {}
    try { return _rm.apply(this, arguments); } finally { keep.forEach(function(q){ q[0].fw = q[1]; }); } };
  try { renderMenu(); } catch (e) { err(e); } }
/* ---------- parcours guidé du Rafale (16/12 12:46 : « la checklist est vide ») : étapes numérotées propres à chaque mission Rafale.
   Procédures : reconstitution pédagogique d'après sources publiques [SIMULÉ] ; vitesses [ESTIMÉ]. ---------- */
RF.lt = {};
function latch(n, fn){ return function(){ if (RF.lt[n]) return true; var v = false; try { v = !!fn(); } catch (e) {} if (v) RF.lt[n] = true; return v; }; }
function agl(){ try { return (S.alt - elevAt(S.lat, S.lon)) / FT; } catch (e) { return 0; } }
function air(){ return !S.onGround; }
function ps(){ try { pedSync(); } catch (e) {} }
function destKm(m){ try { if (m.dest === 'PA91') return gcKm(S.lat, S.lon, PA.lat, PA.lon); var a = APTS[m.dest]; return gcKm(S.lat, S.lon, a.lat, a.lon); } catch (e) { return 999; } }
function rafSteps(id){ var m = MISSIONS[id] || {}, onPA = m.dest === 'PA91', inAir = !!m.air, P = [];
  if (m.montee) return monteeSteps(m); if (m.rsd) return rsdSteps();
  if (!inAir) {
    P.push({ ph: 'Poste', t: 'Vérifications avant ' + (m.cat ? 'catapultage' : 'décollage'), txt: 'Siège éjectable Martin-Baker Mk16F armé (goupilles de sécurité retirées), oxygène OBOGS en service, verrière fermée et verrouillée, commandes de vol électriques libres et dans le bon sens (gouvernes vues sur l\'écran latéral droit), crosse d\'appontage HAUTE, frein de parc serré jusqu\'à l\'alignement.',
      items: [['Siège ARMÉ', function(){ return SYS.seat === 'ARMÉ'; }, function(){ SYS.seat = 'ARMÉ'; }], ['OBOGS en service', function(){ return SYS.obogs !== false; }, function(){ SYS.obogs = true; }], ['Crosse HAUTE', function(){ return !RF.hook; }, function(){ RF.setHook(false); }]] });
    if (m.cat) P.push({ ph: 'Décollage', t: 'Catapultage', txt: 'Sur la catapulte avant (75 m) : frein de parc desserré, plein sec (ou post-combustion), mains sur la manette, tête contre l\'appui-tête. Au signal du chien jaune, envoi : touche <b>K</b> ou bouton CATAPULTE. L\'avion quitte le pont à environ ' + Math.round(78 * 1.944) + ' kt [SIMULÉ].',
      items: [['Frein de parc desserré', function(){ return !S.pbrake; }, function(){ S.pbrake = false; ps(); }], ['Gaz : plein sec ou PC', latch('thr', function(){ return S.thr >= 0.6 || !S.onGround; }), function(){ S.thr = 0.667; ps(); }], ['Catapulté, en vol', latch('air', air), function(){ RF.catapult(); }]] });
    else P.push({ ph: 'Décollage', t: 'Décollage piste 25 de Landivisiau', txt: 'Frein de parc desserré, plein sec (ou post-combustion), rotation vers ' + (A.Vr || 125) + ' kt [ESTIMÉ], assiette 10 à 12°, puis maintenir l\'assiette jusqu\'à l\'envol.',
      items: [['Frein de parc desserré', function(){ return !S.pbrake; }, function(){ S.pbrake = false; ps(); }], ['Gaz : plein sec ou PC', latch('thr', function(){ return S.thr >= 0.6 || !S.onGround; }), function(){ S.thr = 0.667; ps(); }], ['En vol', latch('air', air), null]] });
    P.push({ ph: 'Après décollage', t: 'Train rentré, montée', txt: 'Vario positif : train rentré (avant 250 kt [ESTIMÉ]), réduire la PC, montée vers 1 500 ft.',
      items: [['Train rentré', latch('gup', function(){ return !S.gear; }), function(){ S.gear = false; ps(); }], ['Au-dessus de 1 000 ft', latch('h1000', function(){ return agl() > 1000; }), null]] });
    if (id === 'rafale-lfrj-lfrj') P.push({ ph: 'Circuit', t: 'Tour de piste', txt: 'Virage à gauche, vent arrière à 1 500 ft environ, parallèle à la piste ; puis virage de base et alignement en finale piste 25.',
      items: [['Vent arrière : 1 200 à 1 800 ft', latch('vda', function(){ return agl() > 1200 && agl() < 1800; }), null], ['Retour vers la piste (< 4 NM)', latch('near', function(){ return RF.lt.vda && destKm(m) < 7.4; }), null]] });
    else if (id === 'rafale-pa-pa') P.push({ ph: 'Circuit', t: 'Circuit d\'appontage', txt: 'Montée vers 600 à 800 ft, virage à gauche en vent arrière, parallèle au bâtiment à environ 1 à 1,5 NM [ESTIMÉ] ; dernier virage pour se présenter dans l\'axe de la piste oblique (8,3° à gauche de l\'axe du navire).',
      items: [['Hauteur ≥ 500 ft', latch('h500', function(){ return agl() > 500; }), null], ['Écarté à plus de 1 NM du bâtiment', latch('far', function(){ return destKm(m) > 1.85; }), null]] });
    else P.push({ ph: 'Transit', t: onPA ? 'Transit vers le porte-avions' : 'Transit vers Landivisiau', txt: (onPA ? 'Cap vers le Charles-de-Gaulle (triangle bleu sur l\'écran tête moyenne), contact avec le contrôle du bâtiment, entrée dans le circuit d\'appontage.' : 'Cap vers Landivisiau (carré jaune sur l\'écran tête moyenne), approche de la piste 25.') + ' Distance affichée sur l\'ETM.',
      items: [['À moins de 5 NM de la destination', latch('near', function(){ return destKm(m) < 9.3; }), null]] });
  }
  if (onPA) {
    P.push({ ph: 'Approche', t: 'Configuration d\'appontage', txt: 'Train sorti, crosse BASSE (touche <b>H</b>), vitesse d\'approche ≈ 128 kt [ESTIMÉ] à l\'incidence d\'appontage, pente 3,5°. Suivre l\'optique (boule au centre, entre les barres vertes) et l\'axe de la piste oblique.',
      items: [['Train sorti', function(){ return S.gear; }, function(){ S.gear = true; ps(); }], ['Crosse BASSE', function(){ return !!RF.hook; }, function(){ RF.setHook(true); }]] });
    P.push({ ph: 'Appontage', t: 'Appontage : accrocher un brin', txt: 'Pas d\'arrondi : l\'avion « tape » le pont. Au contact, plein gaz (en cas de brins manqués, c\'est un « bolter » : on remet les gaz et on recommence). Brins à 40, 52 et 64 m du seuil [SIMULÉ].',
      items: [['Au contact du pont', latch('td', function(){ return S.onGround; }), null], ['Brin accroché, avion arrêté', latch('trap', function(){ return RF.done; }), null]] });
  } else {
    P.push({ ph: 'Approche', t: 'Finale piste 25', txt: 'Train sorti, vitesse ≈ 140 kt [ESTIMÉ], pente 3°, crosse HAUTE (piste à terre). Visez le seuil de piste.',
      items: [['Train sorti', function(){ return S.gear; }, function(){ S.gear = true; ps(); }], ['Crosse HAUTE', function(){ return !RF.hook; }, function(){ RF.setHook(false); }]] });
    P.push({ ph: 'Atterrissage', t: 'Atterrissage et arrêt', txt: 'Arrondi léger, réduction plein réduit, freinage (et parachute-frein réservé au Rafale air sur piste mouillée [RÉFÉRENCÉ]). Arrêt sur la piste.',
      items: [['Posé', latch('td', function(){ return S.onGround && (inAir || RF.lt.air); }), null], ['Vitesse < 5 kt', latch('stop', function(){ return S.onGround && S.V < 5 * KT && (inAir || RF.lt.air); }), null]] });
  }
  P.push({ ph: 'Fin', t: 'Mission terminée', txt: 'Bravo : mission Rafale effectuée. Le journal de bord simulé reprend les événements (catapultage, brins, bolters).', items: [] });
  return P; }
/* ---------- parcours n° 2 : montée rapide à haute altitude (directive GO_PRO_METEO_SUP_19122026 § 10, 12 étapes) ----------
   Enveloppe du simulateur : plafond 50 000 ft et Mach 1,8 [RÉFÉRENCÉ fiche Rafale du ministère des Armées] ; poussée PC des deux M88 75 kN
   chacun au sol, diminuée avec la densité de l'air [SIMULÉ] ; pas de traînée d'onde transsonique (limite du modèle, signalée).
   La vitesse ascensionnelle affichée est celle CALCULÉE par le simulateur : le chiffre de 18 000 m/min qui circule ne vient que de
   sources secondaires et n'est pas repris. Valeurs d'atmosphère : atmosphère type OACI [CALCULÉ]. */
var FL_CIBLE = 50000;
function isa(h){ var T = h < 11000 ? 288.15 - 0.0065 * h : 216.65, p = 101325 * (typeof isaPr === 'function' ? isaPr(h) : Math.exp(-h / 7400)); return { T: T - 273.15, p: p / 100, rho: p / (287.05 * T), a: Math.sqrt(1.4 * 287.05 * T) }; }
RF.isa = isa;
function monteeSteps(m){ var P = [], A0 = function(){ return S.alt / FT; };
  P.push({ ph: 'Briefing', t: 'Briefing et préparation', txt: 'Profil : décollage en post-combustion (PC), montée rapide à Mach 0,95 environ, palier à 50 000 ft (≈ 15 200 m, plafond opérationnel [RÉFÉRENCÉ]) avec accélération en PC, descente, retour à Landivisiau. Au sol : 1 013 hPa, +15 °C, densité 1,225 kg/m³ (atmosphère type). À 50 000 ft : 116 hPa, −56,5 °C, 0,19 kg/m³, soit 15 % de la densité au sol [CALCULÉ]. Siège armé, oxygène OBOGS en service.',
    items: [['Siège ARMÉ', function(){ return SYS.seat === 'ARMÉ'; }, function(){ SYS.seat = 'ARMÉ'; }], ['OBOGS en service', function(){ return SYS.obogs !== false; }, function(){ SYS.obogs = true; }]] });
  P.push({ ph: 'Décollage', t: 'Décollage piste 25 en post-combustion', txt: 'Frein de parc desserré, manette sur PC MAX : les deux M88 donnent ≈ 150 kN au sol, presque le poids de l\'avion (15,5 t dans le simulateur). Rotation vers ' + (A.Vr || 125) + ' kt [ESTIMÉ], train rentré dès le vario positif.',
    items: [['Gaz : PC', latch('pc', function(){ return S.thr > 0.7 || !S.onGround; }), function(){ S.thr = 1; SYS.gaz = 'PC MAX'; ps(); }], ['En vol', latch('air', function(){ return !S.onGround; }), null], ['Train rentré', latch('gup', function(){ return !S.gear && !S.onGround; }), null]] });
  P.push({ ph: 'Montée', t: 'Montée rapide contrôlée', txt: 'Le simulateur règle la pente pour garder la vitesse : plus l\'avion a de vitesse en trop, plus il se cabre. Regardez le vario : la vitesse ascensionnelle est calculée par le modèle [CALCULÉ], ce n\'est pas une performance certifiée.',
    items: [['Passage du FL100', latch('fl100', function(){ return A0() > 10000; }), null]] });
  P.push({ ph: 'Instruments', t: 'Observation des instruments', txt: 'Comparez la vitesse indiquée (ce que « sent » l\'avion, liée à la pression dynamique) et la vitesse vraie (par rapport à l\'air) : l\'écart grandit avec l\'altitude car l\'air est moins dense. Vitesse vraie ≈ vitesse indiquée ÷ √(densité relative) : ×1,4 au FL250, ×2,6 au FL500 [CALCULÉ].',
    items: [['Passage du FL250', latch('fl250', function(){ return A0() > 25000; }), null]] });
  P.push({ ph: 'Couches', t: 'Traversée des couches de l\'atmosphère', txt: 'Vers 36 000 ft (11 km) : la tropopause. En dessous, la température baisse de 2 °C par 1 000 ft ; au-dessus (stratosphère), elle reste à −56,5 °C dans l\'atmosphère type. Les nuages restent presque tous en dessous : le temps se fait dans la troposphère.',
    items: [['Passage de la tropopause (FL360)', latch('fl360', function(){ return A0() > 36089; }), null]] });
  P.push({ ph: 'Stabilisation', t: 'Stabilisation à 50 000 ft', txt: 'Mise en palier au plafond opérationnel. Le ciel au zénith est bleu très foncé : il reste ≈ 11 % de la masse d\'air au-dessus de vous, qui diffuse encore un peu de lumière bleue. Le ciel ne devient noir qu\'au-delà de 30 à 40 km environ. L\'horizon est abaissé d\'environ 4° et se trouve à ≈ 440 km [CALCULÉ].',
    items: [['Au-dessus de 49 000 ft', latch('fl490', function(){ return A0() > 49000; }), null]] });
  P.push({ ph: 'Observation', t: 'Observation des conditions', txt: 'Regardez dehors (vue extérieure ou caméra) : bande claire et mince sur l\'horizon, zénith foncé, nuages loin en dessous. Pression ≈ 116 hPa, −56,5 °C. Sans pressurisation ni oxygène, la conscience utile ne durerait que quelques secondes à cette altitude.',
    items: [['Palier tenu une minute', latch('palier', function(){ return RF.ap && RF.ap.palierT > 60; }), null]] });
  P.push({ ph: 'Descente', t: 'Descente contrôlée', txt: 'Réduction, pente de descente modérée, retour vers Landivisiau. Le ciel s\'éclaircit au fur et à mesure.',
    items: [['Sous le FL300', latch('d300', function(){ return RF.lt.palier && A0() < 30000; }), null]] });
  P.push({ ph: 'Retour', t: 'Retour vers l\'aérodrome', txt: 'Cap vers Landivisiau, descente vers 3 000 ft, vitesse réduite.',
    items: [['Sous 5 000 ft', latch('d50', function(){ return RF.lt.palier && agl() < 5000; }), null]] });
  P.push({ ph: 'Approche', t: 'Approche finale piste 25', txt: 'Train sorti, ≈ 140 kt [ESTIMÉ], pente 3°.', items: [['Train sorti', function(){ return S.gear && RF.lt.palier; }, function(){ S.gear = true; ps(); }]] });
  P.push({ ph: 'Atterrissage', t: 'Atterrissage et arrêt', txt: 'Arrondi léger, réduction, freinage. Arrêt sur la piste.',
    items: [['Posé', latch('td', function(){ return S.onGround && RF.lt.palier; }), null], ['Vitesse < 5 kt', latch('stop', function(){ return S.onGround && S.V < 5 * KT && RF.lt.palier; }), null]] });
  var deb = { ph: 'Débriefing', t: 'Débriefing pédagogique', items: [] };
  Object.defineProperty(deb, 'txt', { enumerable: true, get: function(){ var r = RF.ap && RF.ap.rec || {}; return 'Plus haut atteint : ' + Math.round((r.hmax || 0) / FT).toLocaleString('fr-FR') + ' ft ; Mach maximal : ' + (r.mmax || 0).toFixed(2) + ' ; temps jusqu\'à 50 000 ft : ' + (r.t50 ? Math.floor(r.t50 / 60) + ' min ' + Math.round(r.t50 % 60) + ' s' : '—') + ' ; vario maximal : ' + Math.round((r.vsmax || 0) / FT * 60).toLocaleString('fr-FR') + ' ft/min [CALCULÉ par le simulateur, pas une performance certifiée]. À retenir : la densité de l\'air commande la portance, la poussée et l\'écart entre vitesse indiquée et vitesse vraie.'; } });
  P.push(deb);
  return P; }
/* ---------- présentation en vol : étapes, suivi des figures, pilote automatique ---------- */
function rsdSuivi(dt){ var R = RF.rsd || (RF.rsd = { tour: 0, psi: null }), h = agl(), v = S.V / KT, d = destKm(MISSIONS['rafale-rsd']); if (S.onGround) { R.psi = null; return; }
  if (S.gam > 0.55 && h > 2500) R.cabre = true; if (R.cabre && v > 430 && h > 500 && h < 2200 && d < 5) R.rapide = true;
  if (Math.abs(S.ph) > 0.9 && R.psi != null) R.tour += Math.abs(wrapD((S.psi - R.psi) / D2)); else if (Math.abs(S.ph) < 0.5 && R.tour < 330) R.tour = 0; R.psi = S.psi; if (R.rapide && R.tour > 330) R.vire = true;
  if (R.vire && v < 170 && h > 250 && h < 1600 && S.gear && d < 4) R.lent = true; }
function rsdSteps(){ var P = [], F = function(k){ return function(){ return !!(RF.rsd && RF.rsd[k]); }; };
  P.push({ ph: 'Poste', t: 'Vérifications avant la présentation', txt: 'Avion léger, sans charge extérieure. Combinaison anti-g branchée, siège armé, oxygène en service. Le pilote a répété chaque figure au sol, à pied, avant de la voler. Le public est derrière une ligne : on ne la survole jamais.', items: [['Siège ARMÉ', function(){ return SYS.seat === 'ARMÉ'; }, function(){ SYS.seat = 'ARMÉ'; }], ['OBOGS en service', function(){ return SYS.obogs !== false; }, function(){ SYS.obogs = true; }]] });
  P.push({ ph: 'Décollage', t: 'Décollage en post-combustion', txt: 'Frein de parc desserré, manette sur PC MAX, rotation vers ' + (A.Vr || 125) + ' kt [ESTIMÉ]. Train rentré dès que l\'avion monte.', items: [['Gaz : PC', latch('pc', function(){ return S.thr > 0.7 || !S.onGround; }), function(){ S.thr = 1; SYS.gaz = 'PC MAX'; ps(); }], ['En vol', latch('air', air), null], ['Train rentré', latch('gup', function(){ return !S.gear && !S.onGround; }), function(){ if (!S.onGround) { S.gear = false; ps(); } }]] });
  P.push({ ph: 'Figure 1', t: 'Montée très cabrée', txt: 'Tirez franchement, plein gaz : plus de 30° de pente, au-dessus de 2 500 ft. La poussée du Rafale léger approche son poids : il monte presque sans ralentir.', items: [['Montée à plus de 30° de pente', F('cabre'), null]] });
  P.push({ ph: 'Figure 2', t: 'Passage rapide', txt: 'Revenez dans l\'axe de la piste, entre 500 et 2 000 ft, à plus de 430 kt. On reste sous la vitesse du son : le « bang » est interdit au-dessus du public.', items: [['Plus de 430 kt au-dessus du terrain', F('rapide'), null]] });
  P.push({ ph: 'Figure 3', t: 'Virage serré complet', txt: 'Un tour entier, incliné à plus de 50°. Plus on incline, plus on est écrasé dans le siège : à 60°, le corps pèse deux fois son poids ; à 80°, presque six fois [CALCULÉ]. La combinaison anti-g serre les jambes pour garder le sang dans la tête.', items: [['Tour complet, plus de 50° d\'inclinaison', F('vire'), null]] });
  P.push({ ph: 'Figure 4', t: 'Passage lent, train sorti', txt: 'Moins de 170 kt, train sorti, nez haut, entre 250 et 1 500 ft. Les plans avant et les calculateurs tiennent l\'avion là où d\'autres décrocheraient. Beaucoup de poussée malgré la lenteur.', items: [['Train sorti', function(){ return S.gear; }, function(){ S.gear = true; ps(); }], ['Passage lent au-dessus du terrain', F('lent'), null]] });
  P.push({ ph: 'Approche', t: 'Finale piste 25', txt: 'Retour dans le circuit, train sorti, ≈ 140 kt [ESTIMÉ], pente 3°.', items: [['Train sorti', function(){ return S.gear; }, function(){ S.gear = true; ps(); }]] });
  P.push({ ph: 'Atterrissage', t: 'Atterrissage et arrêt', txt: 'Arrondi léger, réduction, freinage. Arrêt sur la piste, puis roulage devant le public.', items: [['Posé', latch('td', function(){ return S.onGround && RF.lt.air; }), null], ['Vitesse < 5 kt', latch('stop', function(){ return S.onGround && S.V < 5 * KT && RF.lt.air; }), null]] });
  P.push({ ph: 'Fin', t: 'Présentation terminée', txt: 'Une vraie présentation dure une dizaine de minutes et se prépare pendant des mois. Ici, les figures sont simplifiées : pas de tonneau, pas de boucle, pas de vol sur le dos [SIMULÉ].', items: [] });
  return P; }
function rsdTick(R, dt){ var el = (APTS.LFRJ && APTS.LFRJ.elev) || 0; if (R.ph === 'nav' || R.ph === 'final' || R.ph === 'land' || R.ph === 'done') return false;
  if (!R.F) R.F = [{ n: 'Montée très cabrée', cab: 1700 }, { p: P25(6000, 3500), a: 3200, v: 280 }, { p: P25(-6000, 3500), a: 2000, v: 300 }, { p: P25(-8500, 1000), a: 1400, v: 320 }, { p: P25(-4000, 0), a: 1100, v: 440 }, { n: 'Passage rapide', p: P25(2600, 0), a: 1000, v: 520, pc: 1 }, { n: 'Virage serré', tour: 1, a: 1500, v: 330 }, { p: P25(4500, 3000), a: 1500, v: 230 }, { p: P25(-5000, 3000), a: 1500, v: 200 }, { p: P25(-7500, 1000), a: 1100, v: 175 }, { p: P25(-3800, 0), a: 800, v: 150, tr: 1 }, { n: 'Passage lent', p: P25(2200, 0), a: 700, v: 145, tr: 1 }];
  if (R.ph !== 'rsd') { R.ph = 'rsd'; R.k = 0; } var q = R.F[R.k]; if (!q) { R.ph = 'nav'; R.W = wpsFor('rafale-lfrj-lfrj'); R.i = 0; if (S.gear) { S.gear = false; ps(); } return false; }
  if (q.n && R.dit !== R.k) { R.dit = R.k; flash(q.n, 'am'); } if (!!q.tr !== !!S.gear && S.alt - el > 60) { S.gear = !!q.tr; ps(); } var suivant = function(){ R.k++; R.gMin = null; R.grow2 = 0; };
  if (q.cab) { S.thr = 1; SYS.gaz = 'PC MAX'; steer(rwStart('LFRJ', '25').hdg, dt, 20); AP.gamHold = Math.min(0.85, (AP.gamHold || 0.1) + 0.22 * dt); if (S.alt - el > q.cab) suivant(); return true; }
  var z = (el + q.a * FT - S.alt) * 0.0011; AP.gamHold = Math.max(-0.16, Math.min(0.16, z)); var vk = S.V / KT; S.thr = Math.max(0.02, Math.min(q.pc || q.v > 400 ? 1 : 0.8, 0.35 + (q.v - vk) * 0.02)); SYS.gaz = S.thr > 0.7 ? 'PC' : 'PLEIN SEC';
  if (q.tour) { R.deb = R.deb || R.t; S.ph += Math.max(-0.9 * dt, Math.min(0.9 * dt, 1.25 - S.ph)); if ((RF.rsd && RF.rsd.vire) || R.t - R.deb > 90) suivant(); return true; }
  var d = gcKm(S.lat, S.lon, q.p[0], q.p[1]) * 1000; steer(brg(S.lat, S.lon, q.p[0], q.p[1]), dt, vk > 260 ? 65 : 45); if (R.gMin == null || d < R.gMin) { R.gMin = d; R.grow2 = 0; } else if (d < 5000) R.grow2 = (R.grow2 || 0) + dt; if (d < (q.n ? 250 : 900) || R.grow2 > 4) suivant(); return true; }
function monteeTick(R, dt){ var h = S.alt, V = S.V, s = isa(h), M = V / s.a, r = R.rec || (R.rec = { hmax: 0, mmax: 0, vsmax: 0 }), vs = V * Math.sin(S.gam || 0); r.hmax = Math.max(r.hmax, h); r.mmax = Math.max(r.mmax, M); r.vsmax = Math.max(r.vsmax, vs);
  var tgt = FL_CIBLE * FT, hd = 250;
  if (R.ph === 'montee') { if (S.gear) { S.gear = false; ps(); } S.thr = 1; SYS.gaz = 'PC MAX'; steer(hd, dt, 30);
    /* consigne de Mach selon l'altitude [SIMULÉ] : 0,55 au départ, 0,95 vers 9,5 km, et au-dessus : dans ce modèle, monter en
       subsonique est le plus rapide (essais du 21/12 : 4 min 23 s jusqu'à 50 000 ft à Mach 0,95, 6 min 40 s à Mach 1,05, 9 min 25 s à Mach 1,3).
       L'accélération supersonique se fait en palier. */
    var Mt = h < 9500 ? 0.55 + 0.40 * h / 9500 : Math.min(RF.mHaut || 0.95, 0.95 + 0.20 * (h - 9500) / 1500), Vc = Mt * s.a;
    var g0 = AP.gamHold || 0.1, gmax = h < 3000 ? 0.7 : 0.9; g0 += Math.max(-0.12, Math.min(0.12, (V - Vc) / Vc * 1.6)) * dt; g0 = Math.max(0, Math.min(gmax, g0));
    var room = (tgt - h) * 0.0009; if (g0 > room) g0 = Math.max(0, room);   /* arrondi de mise en palier */
    AP.gamHold = g0; if (!r.t50 && h >= tgt - 60 * FT) r.t50 = R.t; if (h > tgt - 300 * FT && Math.abs(S.gam) < 0.03) { R.ph = 'palier'; R.palierT = 0; flash('Palier 50 000 ft (plafond opérationnel)', 'am'); } return true; }
  if (R.ph === 'palier') { R.palierT = (R.palierT || 0) + dt; steer(hd, dt, 20); AP.gamHold = Math.max(-0.04, Math.min(0.04, (tgt - h) * 0.0015)); S.thr = Math.max(0.3, Math.min(1, S.thr + (1.4 * s.a - V) / (1.4 * s.a) * 2 * dt)); SYS.gaz = S.thr > 0.7 ? 'PC' : 'PLEIN SEC';
    if (R.palierT > 90) { R.ph = 'desc'; flash('Descente vers Landivisiau', 'am'); } return true; }
  if (R.ph === 'desc') { var p = P25(-16000, 0), el = (APTS.LFRJ && APTS.LFRJ.elev) || 0; steer(brg(S.lat, S.lon, p[0], p[1]), dt, 35); AP.gamHold = Math.max(-0.1, Math.min(0.02, (el + 3000 * FT - h) * 0.0012));
    var vk = h > 9000 ? 0.9 * s.a : 380 * KT; S.thr = Math.max(0.02, Math.min(0.66, 0.2 + (vk - V) / vk * 2)); SYS.gaz = 'PLEIN SEC';
    if (h < el + 4000 * FT) { R.ph = 'nav'; R.W = wpsFor('rafale-montee'); R.i = 0; } return true; }
  return false; }
RF.steps = rafSteps;
/* même liste pour la checklist de référence (vols sans parcours guidé) : sinon stepsFor() tombait dans la branche hélicoptère */
if (typeof stepsFor === 'function') { var _sfR = stepsFor; stepsFor = function(){ if (!C()) return _sfR.apply(this, arguments);
  var id = 'rafale-lfrj-lfrj'; try { Object.keys(MISSIONS).forEach(function(k){ if (MISSIONS[k] === MI || (MI && MISSIONS[k].n === MI.n)) id = k; }); } catch (e) {} return rafSteps(id); }; }
if (typeof startMission === 'function') { var _smR = startMission; startMission = function(){ var r = _smR.apply(this, arguments); try { if (C()) { RF.lt = {}; RF.done = false; RF.rsd = null; if (typeof MODEL !== 'undefined' && MODEL && !!MODEL.userData.rsd !== !!MI.rsd) setModel();
      var au = !!(document.getElementById('m-auto') || {}).checked; RF.ap = null;
      if (GD.peda !== false || au) { GD.peda = true; GD.on = true; GD.i = 0; GD.seen = new Set(); GD.sig = ''; GD.steps = rafSteps(selMI); buildGuideUI(); goStep(0); }
      if (au) { RF.apStart(selMI); flash('Vol automatique : le simulateur pilote, vous regardez', 'am'); } } } catch (e) { err(e); } return r; };
  try { var gb = $('go'); if (gb) { var prevgb = gb.onclick; gb.onclick = function(){ /* garder le gestionnaire déjà posé (scénarios sc-… : CARD du moteur), sinon passer par le nom */ if (prevgb && prevgb.name !== 'startMission') return prevgb.apply(this, arguments); startMission(); }; } } catch (e) {} }
/* ---------- mode AUTOMATIQUE du Rafale (16/12 13:18 : « ne se lancent pas » — le mode automatique n'avait pas de pilote) :
   le simulateur fait tout le vol : décollage ou catapultage, circuit, approche (pente 3° à terre, 3,5° et optique au porte-avions),
   atterrissage ou appontage avec crosse ; remise des gaz en cas de bolter. Lois de pilotage simplifiées [SIMULÉ]. */
function wrapD(x){ x = (x + 540) % 360; return x - 180; }
function P25(along, left){ var r = rwStart('LFRJ', '25'), h = r.hdg * D2, hl = h - Math.PI / 2; return offsetLL(r.lat, r.lon, along * Math.cos(h) + left * Math.cos(hl), along * Math.sin(h) + left * Math.sin(hl)); }
RF.P25 = P25;
function wpsFor(id){ var m = MISSIONS[id] || {}, el = (APTS.LFRJ && APTS.LFRJ.elev) || 0, ft = function(x){ return el + x * FT; };
  if (m.dest === 'PA91') { var W = [];
    if (id === 'rafale-pa-pa') W.push({ f: function(){ return fromLoc(-2500, -5000); }, alt: function(){ return PA.deck + 800 * FT; } }, { f: function(){ return fromLoc(-2500, 5000); }, alt: function(){ return PA.deck + 800 * FT; } });
    else W.push({ f: function(){ var a = approach(10); return [a.lat, a.lon]; }, alt: function(){ return PA.deck + 3000 * FT; } });
    W.push({ f: function(){ var a = approach(4); return [a.lat, a.lon]; }, alt: function(){ return approach(4).alt; }, fin: true }); return W; }
  var W2 = [];
  if (id === 'rafale-lfrj-lfrj') W2.push({ p: P25(4500, 0), alt: ft(1500) }, { p: P25(4500, 3500), alt: ft(1500) }, { p: P25(-4500, 3500), alt: ft(1500) }, { p: P25(-9000, 2000), alt: ft(1500) });
  else W2.push({ p: P25(-16000, 0), alt: ft(3000) });
  W2.push({ p: P25(-8000, 0), alt: ft(1400), fin: true }); return W2; }
function steer(tgt, dt, maxB){ var e = wrapD(tgt - S.psi / D2), phT = Math.max(-(maxB || 30), Math.min(maxB || 30, e * 1.4)) * D2; S.ph += Math.max(-12 * D2 * dt, Math.min(12 * D2 * dt, phT - S.ph)); }
function speed(kt, base){ var v = S.V / KT; S.thr = Math.max(0.02, Math.min(0.66, (base || 0.3) + (kt - v) * 0.02)); }
function apTick(dt){ var R = RF.ap; if (!R || !R.on || (typeof crashed !== 'undefined' && crashed)) return; R.t += dt; AP.on = false; var h = S.alt - elevAt(S.lat, S.lon), m = MISSIONS[R.id] || {};
  if (S.onGround) { if (R.ph === 'final') R.ph = 'land';
    if (R.ph === 'land') { S.thr = 0; S.brake = true; if (S.V < 1) { R.ph = 'done'; S.pbrake = true; flash('Vol automatique terminé', 'am'); } return; }
    if (R.ph !== 'roll') return;
    if (m.cat) { if (R.t > 4 && !RF.cat && !R.sent) { S.thr = 0.667; SYS.gaz = 'PLEIN SEC'; if (RF.catapult()) R.sent = true; } return; }
    if (R.t > 3) { S.pbrake = false; S.brake = false; S.thr = m.montee || m.rsd ? 1 : 0.667; SYS.gaz = m.montee || m.rsd ? 'PC MAX' : 'PLEIN SEC'; if (S.V > (A.Vr || 125) * KT * 0.95) S.th = Math.min(12 * D2, S.th + 4 * D2 * dt); } return; }
  if (m.rsd && rsdTick(R, dt)) return;
  if (R.ph === 'roll') { R.ph = m.montee ? 'montee' : 'nav'; R.i = 0; if (m.montee) AP.gamHold = 0.12; }
  if (m.montee && monteeTick(R, dt)) return;
  if (h > 60 && S.gear && R.ph === 'nav') { S.gear = false; ps(); }
  if (RF.bolter && performance.now() - RF.bolter < 1500 && R.ph === 'final') { R.ph = 'nav'; R.i = Math.max(0, R.W.length - 2); S.thr = 0.667; AP.gamHold = 0.12; flash('Remise des gaz automatique', 'am'); return; }
  if (R.ph === 'nav') { var w = R.W[R.i], p = w.f ? w.f() : w.p, at = w.alt.call ? w.alt() : w.alt, d = gcKm(S.lat, S.lon, p[0], p[1]) * 1000;
    steer(brg(S.lat, S.lon, p[0], p[1]), dt, 45); AP.gamHold = Math.max(-0.09, Math.min(0.2, (at - S.alt) * 0.0015)); speed(w.fin ? (m.dest === 'PA91' ? 135 : 160) : (R.id === 'rafale-lfrj-lfrj' || m.rsd || R.id === 'rafale-pa-pa' ? (R.i === 0 ? 300 : 230) : 420), 0.35);
    if (R.dPrev != null && d > R.dPrev && d < 4000) R.grow = (R.grow || 0) + dt; else R.grow = 0; R.dPrev = d;   /* point manqué (rayon de virage) : on passe au suivant */
    if (w.fin && d < 6000) { if (!S.gear) { S.gear = true; ps(); } if (m.dest === 'PA91' && !RF.hook) RF.setHook(true); }
    if (d < (w.fin ? 900 : 2000) || (!w.fin && R.grow > 4)) { R.dPrev = null; R.grow = 0; if (w.fin) { R.ph = 'final'; flash('Finale : pilote automatique d\'approche', 'am'); } else R.i++; }
    return; }
  if (R.ph === 'final') { if (!S.gear) { S.gear = true; ps(); }
    if (m.dest === 'PA91') { if (!RF.hook) RF.setHook(true); var l = loc(S.lat, S.lon), ax = angAxis(), lat = (l.x - ax.x0) * (-ax.dz) - (l.z - ax.z0) * (-ax.dx), sA = sAlong(l), dist = Math.max(1, 60 - sA), hd = S.alt - PA.deck, dev = Math.atan2(hd, dist) / D2 - PA.gs;
      steer(PA.hdg - PA.ang - Math.max(-12, Math.min(12, lat * 0.3)), dt, 20); AP.gamHold = -(PA.gs + Math.max(-2, Math.min(2, dev * 2.5))) * D2; speed(128 - PA.kt * 0 , 0.22);
      if (S.onGround) R.ph = 'land'; return; }
    var r = rwStart('LFRJ', '25'), aim = P25(300, 0), da = gcKm(S.lat, S.lon, aim[0], aim[1]) * 1000, b = brg(S.lat, S.lon, r.lat, r.lon), le = wrapD(b - r.hdg) * (da / 1000) * 17.45;
    steer(r.hdg + Math.max(-15, Math.min(15, wrapD(b - r.hdg) * 3)), dt, h < 40 ? 4 : 20);
    if (h > 12) { var gs = Math.atan2(h, Math.max(50, da)) / D2; AP.gamHold = -(3 + Math.max(-2, Math.min(2, (gs - 3) * 2))) * D2; speed(140, 0.25); }
    else { AP.gamHold = -0.8 * D2; S.thr = 0; S.ph *= 0.9; }
    if (S.onGround) R.ph = 'land'; } }
/* avancée automatique des étapes guidées pendant le vol automatique */
function apSteps(){ var R = RF.ap; if (!R || !R.on || !GD.on || !GD.steps.length) return; var st = GD.steps[GD.i]; if (!st) return;
  try { st.items.forEach(function(x){ if (!x[1]() && x[2] && GD.i === 0) x[2](); }); } catch (e) {}
  var ok = true; try { ok = st.items.every(function(x){ return x[1](); }); } catch (e) { ok = false; }
  if (ok && GD.i < GD.steps.length - 1) { if (!R.okT) R.okT = R.t + 1e-6; else if (R.t - R.okT > 1.5) { R.okT = 0; goStep(GD.i + 1); } } else R.okT = 0;
  if (R.ph === 'done' && GD.i < GD.steps.length - 1 && ok) goStep(GD.steps.length - 1); }
var _fwA = fwStep; fwStep = function(dt){ if (C() && MI && MI.rsd) { try { rsdSuivi(dt); } catch (e) { err(e); } } if (C() && RF.ap && RF.ap.on) { try { apTick(dt); } catch (e) { err(e); } } var r = _fwA.apply(this, arguments); if (C() && RF.ap && RF.ap.on) { try { apSteps(); } catch (e) {} } return r; };
RF.apStart = function(id){ RF.ap = { on: true, id: id, t: 0, ph: MISSIONS[id] && MISSIONS[id].air ? 'final' : 'roll', W: wpsFor(id), i: 0 }; SYS.seat = 'ARMÉ'; SYS.obogs = true;
  if (RF.ap.ph === 'final') { var m = MISSIONS[id]; if (m.dest !== 'PA91') { RF.ap.ph = 'final'; } } };
RF.K = K;
})();`;
