/**
 * PARCOURS LEARJET 60 au format COCKPIT SCHOOL (demande de l'auteur du 21/12/2026 19:26, ordre choisi : « 2 → 1 → 4 puis 3 ») :
 *   Parcours 1 · Austin → North Eleuthera (la route de l'étude N722BD, vol normal : l'accident n'est pas rejoué)
 *   Parcours 2 · Austin → Palm Beach
 *   Parcours 3 · New York-Teterboro → Palm Beach
 *   Parcours 4 · Paris-Le Bourget → Nice
 * Aéroports : seuils de piste OurAirports (données du domaine public, runways.csv) [RÉFÉRENCÉ OurAirports].
 * Points de route : ceux de la trajectoire reconstruite dans l'étude N722BD pour Austin → Floride [RÉFÉRENCÉ étude N722BD] ;
 * points pédagogiques ailleurs [ESTIMÉ]. Départ d'une aire de stationnement près de la piste, roulage simplifié [SIMPLIFICATION],
 * comme le départ de La Réunion des parcours 777 et A350. Personnages : ceux du moteur commun (pilotes et passagers articulés).
 */
export const LEARJET_EXT = String.raw`(function(){
if (window.__PS_LJ60__ || typeof APTS === 'undefined' || typeof MISSIONS === 'undefined') return;
var LJ = window.__PS_LJ60__ = { err: '' };
/* [code OACI, nom, altitude du terrain en mètres (comme APTS), pistes [nom1, nom2, lat1, lon1, lat2, lon2, largeur ft]] — OurAirports runways.csv */
var AD = {
  KAUS: ['Austin-Bergstrom', 165, [['18R','36L',30.2136,-97.679398,30.179899,-97.678497,150],['18L','36R',30.2038,-97.657898,30.1791,-97.657204,150]]],
  KPBI: ['Palm Beach International', 6, [['10L','28R',26.6832008,-80.1083984,26.6819000,-80.0777969,150],['14','32',26.6917992,-80.1039963,26.6783009,-80.0891037,150]]],
  MYEH: ['North Eleuthera', 4, [['07','25',25.4724998,-76.6897965,25.4787006,-76.6728973,100]]],
  KTEB: ['Teterboro', 3, [['1','19',40.838687,-74.060376,40.857868,-74.058962,150],['6','24',40.846734,-74.0703,40.857748,-74.054097,150]]],
  LFPB: ['Paris-Le Bourget', 66, [['07','25',48.963799,2.42029,48.973999,2.45825,148],['03','21',48.9487,2.42686,48.968264,2.440606,148]]],
  LFMN: ['Nice-Côte d\'Azur', 4, [['04L','22R',43.651798,7.20404,43.669498,7.22851,148],['04R','22L',43.6467018,7.2024899,43.6655998,7.2284398,148]]] };
Object.keys(AD).forEach(function(k){ if (APTS[k]) return; var a = AD[k], la = 0, lo = 0, n = 0; a[2].forEach(function(r){ la += r[2] + r[4]; lo += r[3] + r[5]; n += 2; });
  APTS[k] = { n: a[0], lat: la / n, lon: lo / n, elev: a[1], rw: a[2], src: 'OurAirports (domaine public)' }; try { buildAirport(k); } catch (e) {} });
/* aire de stationnement : à 220 m sur le côté de la piste, 300 m après le seuil, face à la piste [SIMPLIFICATION] */
function aire(apt, rw){ return function(){ var r = rwStart(apt, rw), h = r.hdg * D2R, d = 300, s = 220;
  var p = offsetLL(r.lat, r.lon, d * Math.cos(h) + s * Math.cos(h - Math.PI / 2), d * Math.sin(h) + s * Math.sin(h - Math.PI / 2));
  return { lat: p[0], lon: p[1], hdg: Math.round((r.hdg + 90) % 360), elev: r.elev }; }; }
var GOLFE = [[30.17362,-94.79533,'BEAUMONT'],[29.63909,-90.67684,'NOUVELLE-ORLÉANS'],[28.47952,-86.77415,'GOLFE DU MEXIQUE'],[27.15944,-83.09871,'LARGE DE TAMPA'],[26.39163,-82.09516,'NAPLES'],[26.13764,-81.25206,'EVERGLADES']];
var P = [
  ['full-lj60-ele', 'Parcours pilote complet Austin → North Eleuthera (Bahamas) · Learjet 60', 'KAUS', '36L', 'MYEH', '25', GOLFE.concat([[26.70948,-80.266816,'PALM BEACH']]),
   'La route de l\'étude N722BD (Learjet 60, 1er novembre 2026), volée normalement : l\'accident n\'est pas rejoué. Stationnement à Austin, tour avion, mise en route, décollage 36L, croisière ≈ FL410 au-dessus du golfe du Mexique et de la Floride, arrivée piste 25 à North Eleuthera (≈ 2 000 km, ≈ 2 h 45).'],
  ['full-lj60-pbi', 'Parcours pilote complet Austin → Palm Beach · Learjet 60', 'KAUS', '36L', 'KPBI', '10L', GOLFE,
   'Stationnement à Austin, tour avion, mise en route, décollage 36L, croisière ≈ FL410 au-dessus du golfe du Mexique, descente au-dessus des Everglades, arrivée piste 10L à Palm Beach (≈ 1 800 km, ≈ 2 h 30).'],
  ['full-lj60-teb', 'Parcours pilote complet New York-Teterboro → Palm Beach · Learjet 60', 'KTEB', '19', 'KPBI', '10L', [[38.93,-74.92,'CAP MAY'],[35.25,-75.53,'CAP HATTERAS'],[32.0,-79.4,'LARGE DE CHARLESTON'],[28.4,-80.6,'CAP CANAVERAL']],
   'L\'aéroport d\'affaires de New York. Décollage piste 19 de Teterboro, croisière le long de la côte Atlantique, arrivée piste 10L à Palm Beach (≈ 1 650 km, ≈ 2 h 15).'],
  ['full-lj60-nce', 'Parcours pilote complet Paris-Le Bourget → Nice · Learjet 60', 'LFPB', '25', 'LFMN', '04L', [[47.3,3.6,'BOURGOGNE'],[45.73,4.94,'LYON'],[44.5,6.3,'ALPES DU SUD']],
   'Le premier aéroport d\'affaires d\'Europe. Décollage piste 25 du Bourget, croisière ≈ FL390 au-dessus de la Bourgogne et des Alpes, arrivée piste 04L à Nice-Côte d\'Azur, au bord de la mer (≈ 690 km, ≈ 1 h 10).']];
P.forEach(function(x){ MISSIONS[x[0]] = { n: x[1], d: x[7], fw: true, ac: 'lj60', full: true, dep: x[2], depRw: x[3], start: aire(x[2], x[3]), dest: x[4], destRw: x[5], route: x[6], lj60: true }; if (typeof MI_AC !== 'undefined') MI_AC[x[0]] = 'lj60'; });
LJ.parcours = P.map(function(x){ return x[0]; });
/* parcours par défaut du Learjet : le parcours 1 */
var fo = window.FULLOF; window.FULLOF = function(k){ return k === 'lj60' ? 'full-lj60-ele' : (fo ? fo(k) : ((AC[k] || A).kind === 'fw' ? 'full-fw' : 'full-rw')); };
/* plan de vol par la route du parcours */
var sm = startMission; startMission = function(){ var r = sm.apply(this, arguments);
  try { if (typeof MI !== 'undefined' && MI && MI.lj60 && APTS[MI.dest]) { var D = APTS[MI.dest], st = MI.start(); window.FPLN = { pts: [[st.lat, st.lon, MI.dep]].concat(MI.route.map(function(p){ return p.slice(); })).concat([[D.lat, D.lon, MI.dest]]), i: 1 }; } } catch (e) { LJ.err = String(e); }
  return r; };
/* météo d'exemple (remplacée par la météo en direct si disponible) : bulletins types [ESTIMÉ], pas des observations */
try { var EX = { KAUS: 'METAR KAUS 011453Z 17008KT 10SM FEW035 24/17 A3002', KPBI: 'METAR KPBI 011453Z 09012KT 10SM SCT030 28/22 A3001', MYEH: 'METAR MYEH 011500Z 10012KT 9999 SCT025 28/23 Q1016',
  KTEB: 'METAR KTEB 011451Z 31010KT 10SM FEW050 12/02 A3008', LFPB: 'METAR LFPB 010600Z 24010KT 9999 FEW030 10/06 Q1017 NOSIG', LFMN: 'METAR LFMN 010600Z 04006KT CAVOK 16/10 Q1019 NOSIG' };
  Object.keys(EX).forEach(function(k){ METAR_SAMPLES[k] = METAR_SAMPLES[k] || EX[k]; if (!WXS.met[k]) wxSet(METAR_SAMPLES[k]); }); } catch (e) {}

/* ---------- au stationnement : bâtiment d'aviation d'affaires (FBO) et escalier intégré à la porte ----------
   Les aérogares réelles viennent des contours OpenStreetMap (aeroportreel.ts) ; ces six aérodromes n'en ont pas encore dans le projet :
   bâtiment générique [SIMULÉ], posé au départ du chemin des passagers (passerelle.ts, montée à bord sans passerelle, 22 m à gauche).
   Escalier : sur le Learjet 60, la porte avant gauche s'ouvre vers le bas et porte ses marches [RÉFÉRENCÉ, photographies publiques] ;
   hauteur du seuil et dimensions [ESTIMÉ]. */
var T = THREE, G = null, ESC = null, ANC = null;
function mat(c, o){ var m = new T.MeshLambertMaterial({ color: c }); if (o) for (var k in o) m[k] = o[k]; return m; }
function box(w, h, d, m, x, y, z, par){ var b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); par.add(b); return b; }
function facade(){ var c = document.createElement('canvas'); c.width = 512; c.height = 128; var x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, '#6d8ca3'); gr.addColorStop(1, '#2f4558'); x.fillStyle = gr; x.fillRect(0, 0, 512, 128); x.fillStyle = '#d5dbe0';
  for (var i = 0; i <= 512; i += 40) x.fillRect(i, 0, 4, 128); x.fillRect(0, 0, 512, 8); x.fillRect(0, 120, 512, 8);
  x.fillStyle = 'rgba(255,236,190,.45)'; for (var j = 0; j < 10; j++) x.fillRect(20 + j * 48, 70, 14, 30); var t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.repeat.set(3, 1); return t; }
function enseigne(txt){ var c = document.createElement('canvas'); c.width = 512; c.height = 64; var x = c.getContext('2d'); x.fillStyle = '#1d2733'; x.fillRect(0, 0, 512, 64);
  x.fillStyle = '#f2f4f6'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 33); return new T.CanvasTexture(c); }
function batir(){ var g = new T.Group(); g.name = 'ps-lj60-fbo'; var y0 = -A.yOff, e = A.eye, x0 = -(1.2 + 22) - 9, z0 = e[2] + 9;
  var mur = mat(0xd9d4cb), toit = mat(0x5b6168), sol = mat(0x8f8c86), verre = new T.MeshLambertMaterial({ map: facade() });
  box(16, 0.25, 34, sol, x0 - 2, y0 + 0.12, z0, g);                       /* dalle */
  box(14, 6, 30, mur, x0 - 3, y0 + 3, z0, g);                              /* volume */
  var f = box(0.2, 4.6, 26, verre, x0 + 4.1, y0 + 2.6, z0, g); f.rotation.y = 0;   /* façade vitrée côté avion */
  box(16, 0.5, 32, toit, x0 - 3, y0 + 6.25, z0, g);                         /* toit */
  box(4, 0.3, 8, toit, x0 + 5.8, y0 + 3.3, z0, g);                          /* auvent de l'entrée */
  [[-3.6], [3.6]].forEach(function(dz){ box(0.18, 3.2, 0.18, mat(0x8a9097), x0 + 7.6, y0 + 1.7, z0 + dz[0], g); });
  var sg = box(0.1, 1.1, 9, new T.MeshLambertMaterial({ map: enseigne('AVIATION D\'AFFAIRES · ' + (MI.dep || '')) }), x0 + 4.25, y0 + 5.4, z0, g);
  sg.rotation.y = 0; sg.material.side = T.DoubleSide; sg.material.map.center.set(0.5, 0.5);
  /* plots de sécurité et ligne de cheminement peinte jusqu'à la porte */
  var lig = mat(0xe8c22c); box(18, 0.02, 0.18, lig, x0 + 13, y0 + 0.02, z0 - 4.5, g).rotation.y = -0.35;
  for (var i = 0; i < 6; i++) box(0.3, 0.9, 0.3, mat(i % 2 ? 0xe14b2b : 0xf2f2f2), x0 + 9 + i * 1.6, y0 + 0.45, z0 + 6, g);
  return g; }
function escalier(){ var g = new T.Group(); g.name = 'ps-lj60-escalier'; var e = A.eye, sx = -0.95, sy = -0.62, gy = -A.yOff, zd = e[2] + 1.3, n = 5, run = 1.25;
  var tole = mat(0xeef1f4), marche = mat(0x3a3e44), main = mat(0xb9bfc6, { metalness: 0.4 });
  var piv = new T.Group(); piv.position.set(sx, sy, zd); g.add(piv);
  var L = Math.hypot(run, sy - gy), ang = Math.atan2(sy - gy, run);
  var pl = new T.Group(); pl.rotation.z = ang; piv.add(pl);    /* porte-escalier : panneau incliné, marches en surface */
  box(L, 0.06, 0.86, tole, -L / 2, 0, 0, pl);
  for (var i = 0; i < n; i++) { var m = box(0.26, 0.05, 0.78, marche, -(i + 0.5) * L / n, 0.05, 0, pl); m.rotation.z = -ang; }
  [-0.41, 0.41].forEach(function(dz){ box(L * 0.95, 0.03, 0.03, main, -L / 2, 0.75, dz, pl); [0.1, 0.5, 0.9].forEach(function(t){ box(0.025, 0.75, 0.025, main, -L * t, 0.375, dz, pl); }); });   /* 24/12 : montants, la rampe flottait */
  ESC = { g: g, piv: piv, o: 0 }; return g; }
function ancre(){ if (!ANC) { ANC = new T.Group(); ANC.name = 'ps-lj60-ancrage'; } if (ANC.parent !== scene) scene.add(ANC);
  ANC.userData = { lat: S.lat, lon: S.lon, alt: S.alt }; ANC.quaternion.copy(MODEL.quaternion); ANC.scale.copy(MODEL.scale); return ANC; }
function suivre(){ if (!ANC || ANC.userData.lat == null) return; var p = llRel(ANC.userData.lat, ANC.userData.lon); ANC.position.set(p[0], A.yOff + (ANC.userData.alt - S.alt), -p[1]); }
setInterval(function(){ try {
  var on = typeof ACK !== 'undefined' && ACK === 'lj60' && typeof MI !== 'undefined' && MI && MI.lj60 && typeof MODEL !== 'undefined' && MODEL;
  if (!on) { if (ANC) ANC.visible = false; if (ESC && ESC.g.parent) ESC.g.parent.remove(ESC.g); return; }
  if (!G || G.userData.mi !== MI) { if (G && G.parent) G.parent.remove(G); ancre(); G = batir(); G.userData.mi = MI; ANC.add(G); }
  ANC.visible = true; suivre();
  /* bâtiment montré près du point de départ seulement */
  var d = Math.hypot.apply(null, llRel(ANC.userData.lat, ANC.userData.lon)); G.visible = d < 3000;
  /* escalier : sorti au sol, moteurs arrêtés, à moins de 5 kt ; rentré sinon */
  if (!ESC) escalier(); if (ESC.g.parent !== MODEL) MODEL.add(ESC.g);
  var veut = S.onGround && Math.abs(S.V || 0) < 2.5 && !(S.eng && S.eng.some(Boolean)) ? 1 : 0; if (!S.onGround) ESC.o = 0; else ESC.o += (veut - ESC.o) * 0.12;   /* 27/12/2026 : en arrivant directement en vol, l'escalier se repliait dehors pendant plusieurs secondes */ LJ.escalier = +ESC.o.toFixed(2);
  ESC.g.visible = ESC.o > 0.02; ESC.piv.rotation.z = (1 - ESC.o) * -1.75;   /* fermé : panneau relevé contre le fuselage */
} catch (e) { LJ.err = String(e && e.message || e); } }, 60);
try { renderMenu(); } catch (e) {}
})();`;
