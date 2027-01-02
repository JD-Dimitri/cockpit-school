/**
 * PORTE-AVIONS CHARLES-DE-GAULLE (R91) EN 3D — extérieur, intérieurs, équipe de pont, configuration.
 * Demandes de l'auteur du 21/12/2026 (07:07 à 07:10) : « le porte-avions doit être dans la mer » ; « il doit être configuré » ;
 * « implémente la 3D du porte-avions entier, extérieurs et intérieurs » ; « ajouter le nombre de personnages requis (militaires,
 * habits réels) ».
 *
 * Données publiques [RÉFÉRENCÉ] :
 *  - longueur hors-tout 261,5 m ; largeur 64,36 m au pont, 31,5 m à la flottaison ; tirant d'eau 8,5 m ; tirant d'air 66,5 m ;
 *    vitesse maximale 27 nœuds ; armement 4 lanceurs Sylver A43 ; port d'attache Toulon (fiches publiques du Charles-de-Gaulle) ;
 *  - pont d'envol d'environ 12 000 m² ; hangar de 138 × 29 m, 6,1 m sous plafond, en deux demi-hangars séparables par un rideau
 *    pare-feu ; deux ascenseurs latéraux à tribord derrière l'îlot, capacité 36 t (sources publiques ; dimensions des ascenseurs
 *    données à 19 × 13 m ou 21 × 12 m selon les sources : 20 × 12,5 m retenu, ESTIMÉ) ;
 *  - passerelle « avia » ; directeurs de pont d'envol en tenue jaune, dits « chiens jaunes » (Journal de l'aviation, musée national
 *    de la Marine, Marine nationale) ;
 *  - catapultes C13 de 75 m, trois brins d'arrêt (déjà dans rafale.ts).
 * [ESTIMÉ] : forme de la coque, emplacement exact de l'îlot, des ascenseurs et des lanceurs, aménagement des intérieurs, couleurs de
 *  tenue autres que le jaune (convention des ponts d'envol : vert catapultes et brins, rouge sécurité incendie et armement, violet
 *  carburant, bleu manutention, marron mécaniciens, blanc sécurité, officiers d'appontage, médical). L'effectif présent sur le pont
 *  pendant les opérations n'est pas publié : 48 personnes sur le pont et 8 au hangar, réparties par fonction, ESTIMÉ.
 * [SIMULÉ] : position, cap et vitesse du navire (réglables par l'élève, en mer seulement).
 * Aucune procédure militaire sensible n'est représentée.
 */
export const PORTEAVIONS_EXT = String.raw`(function(){
if (window.__PS_PA3D__ || typeof THREE === 'undefined') return;
var D2 = Math.PI / 180, P3 = window.__PS_PA3D__ = { err: '', vue: null, equipe: [], hangar: null, avia: null, asc: [], cfgMsg: '' };
function M(c, o){ return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0.15 }, o || {})); }
function B(w, h, d, m){ return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); }
function at(o, x, y, z){ o.position.set(x, y, z); return o; }
var GRIS = M(0x6b747c), GRIS2 = M(0x59626a), SOMBRE = M(0x2c3136, { roughness: 0.9 }), VITRE = new THREE.MeshStandardMaterial({ color: 0x1d2a33, metalness: 0.6, roughness: 0.15, transparent: true, opacity: 0.55, depthWrite: false }),
  BLANC = new THREE.MeshBasicMaterial({ color: 0xe9ecef }), JAUNE = new THREE.MeshBasicMaterial({ color: 0xf2c200 });
/* ---------- coque profilée : sections de la proue (z = −131) à la poupe (z = +131) ---------- */
var LWL = 131, TE = 8.5;
function demiFlot(z){ /* demi-largeur à la flottaison : 31,5 m au maître-bau */ if (z < -LWL) return 0; if (z < -60) return 15.75 * Math.pow((z + LWL) / 71, 0.62); if (z < 95) return 15.75; return 15.75 - (z - 95) / 36 * 3.2; }
function demiHaut(z){ /* demi-largeur sous les encorbellements, à 12 m au-dessus de l'eau */ return Math.min(demiFlot(z) * 1.2 + 1.2, 21); }
function coque(deckY){ var N = 64, R = [], pos = [], col = [], idx = [];
  var prof = function(z){ var w = demiFlot(z), u = demiHaut(z), k = z < -110 ? Math.max(0.05, (z + LWL) / 21) : 1;
    return [[0, -TE * k], [w * 0.55, -TE * k], [w * 0.92, -TE * 0.55 * k], [w, -1.2], [w, 0.6], [(w + u) / 2, 6], [u, deckY - 6.5]]; };
  for (var i = 0; i <= N; i++) { var z = -LWL + i * (2 * LWL / N), p = prof(z), ring = [];
    for (var s = -1; s <= 1; s += 2) for (var j = 0; j < p.length; j++) { var q = s < 0 ? p[p.length - 1 - j] : p[j]; ring.push([s * q[0], q[1], z]); }
    R.push(ring); }
  var nR = R[0].length; R.forEach(function(r){ r.forEach(function(v){ pos.push(v[0], v[1], v[2]); var y = v[1], c = y < -0.4 ? [0.42, 0.12, 0.1] : y < 0.7 ? [0.08, 0.08, 0.09] : [0.42, 0.46, 0.49]; col.push(c[0], c[1], c[2]); }); });
  for (var i = 0; i < N; i++) for (var j = 0; j < nR - 1; j++) { var a = i * nR + j, b = a + 1, c = a + nR, d = c + 1; idx.push(a, c, b, b, c, d); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  var m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.1, side: THREE.DoubleSide })); m.name = 'coque';
  /* tableau arrière */ var t = B(2 * demiHaut(LWL - 1), deckY - 6.5 + 1.5, 0.6, GRIS2); at(t, 0, (deckY - 6.5 - 1.5) / 2, LWL - 0.3); var h = new THREE.Group(); h.add(m); h.add(t); return h; }
/* ---------- encorbellement : dessous du pont, entre la coque et le bord du pont ---------- */
function encorbellement(DECK, deckY){ var sh = new THREE.Shape(); sh.moveTo(DECK[0][0], DECK[0][1]); DECK.slice(1).forEach(function(p){ sh.lineTo(p[0], p[1]); }); sh.closePath();
  var g = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }), m = new THREE.Mesh(g, GRIS2); m.rotation.x = Math.PI / 2; m.position.y = deckY - 2.5; return m; }
/* ---------- îlot à tribord : passerelles, mâts, radars ---------- */
function ilot(deckY){ var g = new THREE.Group(), x0 = 26, z0 = -24;
  g.add(at(B(10, 6.5, 32, GRIS), x0, deckY + 3.25, z0));
  g.add(at(B(9.2, 5, 27, GRIS), x0, deckY + 9, z0 + 1.5));
  g.add(at(B(8, 4.2, 19, GRIS), x0, deckY + 13.6, z0 + 0.5));
  g.add(at(B(6.5, 3.4, 11, GRIS), x0, deckY + 17.4, z0 - 1));
  /* passerelle de navigation : vitrages vers l'avant ; passerelle aviation : vitrages vers l'arrière et bâbord (vue sur le pont) */
  g.add(at(B(8.1, 1.6, 0.2, VITRE), x0, deckY + 14.1, z0 - 9.06));
  g.add(at(B(0.2, 1.6, 17, VITRE), x0 - 4.06, deckY + 14.1, z0 + 0.5));
  g.add(at(B(0.2, 1.8, 24, VITRE), x0 - 4.66, deckY + 9.2, z0 + 1.5));
  g.add(at(B(9.3, 1.8, 0.2, VITRE), x0, deckY + 9.2, z0 + 15.06));
  /* hublots des niveaux inférieurs */ for (var i = 0; i < 9; i++) g.add(at(B(0.12, 0.6, 1.4, VITRE), x0 - 5.06, deckY + 4.2, z0 - 13 + i * 3.2));
  /* mâts et radars (formes génériques : volumes et emplacements ESTIMÉS) */
  var mt = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 16, 8), GRIS2); at(mt, x0, deckY + 27, z0 - 2); g.add(mt);
  var mt2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 10, 8), GRIS2); at(mt2, x0, deckY + 24, z0 + 8); g.add(mt2);
  var r1 = new THREE.Group(), pan = B(7.5, 2.2, 0.35, SOMBRE); r1.add(pan); at(r1, x0, deckY + 35.5, z0 - 2); g.add(r1);
  var r2 = new THREE.Group(); r2.add(B(4.2, 1.2, 0.25, SOMBRE)); at(r2, x0, deckY + 29.6, z0 + 8); g.add(r2);
  var dome = new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 10), M(0xd8dadc)); at(dome, x0 + 2.6, deckY + 20.3, z0 - 6); g.add(dome);
  var dome2 = dome.clone(); dome2.position.x = x0 - 2.6; g.add(dome2);
  g.userData.radars = [r1, r2]; return g; }
/* ---------- lanceurs Sylver A43 (4) sur les encorbellements, emplacements ESTIMÉS ---------- */
function sylver(deckY){ var g = new THREE.Group(); [[13.6, -100], [15.2, -94], [-27, 100], [-23, 106]].forEach(function(p){ var b = B(4.2, 0.8, 3.4, GRIS2); at(b, p[0], deckY - 0.6, p[1]); g.add(b); for (var i = 0; i < 2; i++) for (var j = 0; j < 4; j++) g.add(at(B(0.9, 0.06, 0.7, SOMBRE), p[0] - 1.3 + i * 2.6, deckY - 0.17, p[1] - 1.3 + j * 0.86)); }); return g; }
/* ---------- ascenseurs latéraux (2) derrière l'îlot ---------- */
var ASC = [{ z: 10, w: 12.5, l: 20 }, { z: 42, w: 12.5, l: 20 }], XA = 32 - 6.25;
function ascenseurs(deckY){ return ASC.map(function(a, i){ var p = new THREE.Group(), pl = B(a.w, 0.6, a.l, M(0x40454a, { roughness: 0.95 })); p.add(pl);
  [[-1, 0], [1, 0]].forEach(function(s){ var l = B(0.25, 0.02, a.l - 0.6, JAUNE); at(l, s[0] * (a.w / 2 - 0.4), 0.31, 0); p.add(l); });
  at(p, XA, deckY - 0.3, a.z); p.name = 'ascenseur-' + (i + 1); p.userData = { bas: deckY - 2.5 - 6.1 - 0.3 + 0.3, haut: deckY - 0.3, cible: 'haut' }; return p; }); }
/* trémies : le pont est refait avec deux ouvertures aux emplacements des ascenseurs */
function trous(dk, DECK){ var sh = new THREE.Shape(); sh.moveTo(DECK[0][0], DECK[0][1]); DECK.slice(1).forEach(function(p){ sh.lineTo(p[0], p[1]); }); sh.closePath();
  ASC.forEach(function(a){ var h = new THREE.Path(), x0 = XA - a.w / 2, x1 = Math.min(31.9, XA + a.w / 2), z0 = a.z - a.l / 2, z1 = a.z + a.l / 2; h.moveTo(x0, z0); h.lineTo(x0, z1); h.lineTo(x1, z1); h.lineTo(x1, z0); h.closePath(); sh.holes.push(h); });
  var g = new THREE.ExtrudeGeometry(sh, { depth: 2.5, bevelEnabled: false }); dk.geometry.dispose(); dk.geometry = g; }
/* ---------- équipe de pont : silhouettes en tenue de pont (gilet, casque cranial, lunettes, protège-oreilles) ---------- */
/* 02/01/2027 : couleurs FRANÇAISES (l'ancien violet pour le carburant et le marron étaient la convention américaine). Source : Éducation à la Défense, deux récits de bord (SOURCES_BORD.md).
   Désaccord relevé : deux autres sites donnent le vert aux catapultes. Les barres noires des tenues vertes, rouges (armement) et blanches ne sont pas encore dessinées. Les clés gardent leur ancien nom : elles désignent une fonction. */
var TENUES = { jaune: [0xf2c200, 'Directeur de pont d\'envol (« chien jaune »)'], vert: [0xe9ebea, 'Installations aviation : catapultes, brins d\'arrêt, ascenseurs, optique (blanc barré de noir)'], rouge: [0xc8242b, 'Armement (rouge barré de noir), sécurité incendie'], violet: [0xc8242b, 'Ravitaillement en carburant (rouge)'],
  bleu: [0x2a5fb8, 'Engins de pont, saisines et cales'], marron: [0x2f9a3e, 'Techniciens aéronautiques, patron d\'appareil (vert barré de noir)'], blanc: [0xeeeeee, 'Officier d\'appontage, médical'] };
var PEAU = [0xe0b18f, 0xc68d6b, 0x9a6648, 0x6e452e, 0xf0c8a8];
function marin(t, k){ var c = TENUES[t][0], g = new THREE.Group(), jer = M(c, { roughness: 0.9 }), pant = M(t === 'marron' ? 0x4a3a2a : 0x2a3340), peau = M(PEAU[k % PEAU.length]), noir = M(0x15171a);
  [-0.11, 0.11].forEach(function(x){ var l = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.86, 8), pant); at(l, x, 0.47, 0); g.add(l); var f = B(0.12, 0.08, 0.27, noir); at(f, x, 0.04, -0.05); g.add(f); });
  var tr = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.62, 10), jer); at(tr, 0, 1.2, 0); g.add(tr);
  var gil = B(0.42, 0.34, 0.28, M(c, { roughness: 0.6, emissive: c, emissiveIntensity: 0.08 })); at(gil, 0, 1.3, 0); g.add(gil);
  [0.05, -0.05].forEach(function(dz, i){ var bd = B(0.43, 0.04, 0.29, new THREE.MeshBasicMaterial({ color: 0xd8dde0 })); at(bd, 0, 1.2 + i * 0.12, 0); g.add(bd); });
  var cou = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8), peau); at(cou, 0, 1.55, 0); g.add(cou);
  var te = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), peau); at(te, 0, 1.68, 0); g.add(te);
  var cas = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), jer); at(cas, 0, 1.69, 0.01); g.add(cas);
  [-1, 1].forEach(function(s){ var o = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), noir); o.rotation.z = Math.PI / 2; at(o, s * 0.12, 1.67, 0); g.add(o); });
  var lun = B(0.2, 0.05, 0.04, M(0x223344, { metalness: 0.6, roughness: 0.2 })); at(lun, 0, 1.72, -0.1); g.add(lun);
  var bras = [-1, 1].map(function(s){ var a = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.6, 8), jer); b.position.y = -0.3; a.add(b); var m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), M(0x1a1c1f)); m.position.y = -0.62; a.add(m); at(a, s * 0.24, 1.46, 0); a.rotation.z = s * 0.12; g.add(a); return a; });
  g.userData = { bras: bras, t: t, ph: Math.random() * 6.28 }; return g; }
/* répartition sur le pont : [tenue, x, z, cap en degrés, geste] — ESTIMÉ (positions de travail plausibles, hors des trajectoires des avions) */
var POSTES = [
  ['jaune', 0, -70, 180, 'signal'], ['vert', 0, -45, 90, 0], ['vert', 16.5, -46, -90, 0], ['vert', 5, -40, 0, 0], ['vert', 12, -38, 0, 0], ['blanc', 15, -62, -90, 0],
  ['jaune', -14, 10, 180, 'signal'], ['vert', -10, 28, 90, 0], ['vert', -1, 24, -90, 0],
  ['vert', -29, 72, 90, 0], ['vert', -29, 80, 90, 0], ['vert', -28, 88, 90, 0], ['vert', -27, 96, 90, 0],
  ['blanc', -30, 106, 60, 'lso'], ['blanc', -29, 108, 60, 'lso'],
  ['rouge', 18, -36, -90, 0], ['rouge', 18, -32, -90, 0], ['rouge', 18, -16, -90, 0], ['rouge', 18, -12, -90, 0], ['rouge', 24, -92, 180, 0], ['rouge', 21, -98, 180, 0], ['rouge', 13, 70, 180, 0], ['rouge', 13, 90, 180, 0],
  ['violet', 22, 24, -90, 0], ['violet', 22, 30, -90, 0], ['violet', 15, 78, 0, 0], ['violet', 15, 98, 0, 0],
  ['bleu', 16, -110, 0, 0], ['bleu', 16, -100, 0, 0], ['bleu', 16, -88, 0, 0], ['bleu', 29, -112, 0, 0], ['bleu', 29, -96, 0, 0], ['bleu', 12, 66, 0, 0], ['bleu', 12, 86, 0, 0], ['bleu', 12, 104, 0, 0], ['bleu', 27, 74, 0, 0], ['bleu', 27, 100, 0, 0],
  ['marron', 20, -116, 0, 0], ['marron', 26, -106, 0, 0], ['marron', 20, -84, 0, 0], ['marron', 18, 62, 0, 0], ['marron', 24, 84, 0, 0], ['marron', 18, 108, 0, 0],
  ['jaune', 24, -78, 180, 'signal'], ['jaune', 22, 112, 0, 'signal'], ['jaune', 20, 4, 180, 0], ['jaune', 18, -22, -90, 0], ['blanc', 17, -26, -90, 0]];
/* Rafale parqués sur le pont (4) : à tribord avant et arrière, hors de la catapulte avant et de la piste oblique */
/* 27/12/2026 : deux avions et onze personnes étaient hors du pont, au-dessus de la mer (le pont n'a que 13 à 24 m de demi-largeur à l'avant). Avions entre la piste oblique et le bord droit ; équipe
   ramenée vers l'arrière et gardée à 1,5 m au moins du bord. */
var PARC = [[22.4, 61, 140], [20.6, 78, 140], [18.6, 95, 140]], BORD = [[-131, 11], [-130, 12], [-90, 20], [-40, 32], [60, 32], [120, 24], [131, 14]];
var EPI = [];
function bordD(z){ for (var i = 0; i < BORD.length - 1; i++) if (z <= BORD[i + 1][0]) { var a = BORD[i], b = BORD[i + 1]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); } return 14; }
/* 27/12/2026 : un directeur de pont se tenait au milieu de la piste oblique pendant l'appontage. Personne à moins de 13,5 m de son axe (8,3°) : décalé vers tribord. */
POSTES.forEach(function(p){ var ca = Math.cos(8.3 * D2), sa = Math.sin(8.3 * D2), of = (p[1] - 4) * ca - (p[2] - 131) * sa; if (p[2] > -68 && Math.abs(of) < 13.5) { p[1] += (13.5 - of) * ca; p[2] -= (13.5 - of) * sa; } });
POSTES.forEach(function(p){ if (p[2] < -80 && p[1] >= 16) p[2] += 36; p[1] = Math.min(p[1], bordD(p[2]) - 1.5); /* personne dans une aile ni un fuselage parqué */ PARC.forEach(function(q){ var a = q[2] * D2, dx = p[1] - q[0], dz = p[2] - q[1], c = Math.cos(a), s = Math.sin(a), u = dx * c + dz * s, v = -dx * s + dz * c; if (Math.abs(u) < 6.3 && Math.abs(v) < 8.4) { u = (u < 0 ? -1 : 1) * 6.4; p[1] = q[0] + u * c - v * s; p[2] = q[1] + u * s + v * c; } }); p[1] = Math.min(p[1], bordD(p[2]) - 1.2); /* 01/01/2027 19:52 : les deux officiers d'appontage flottaient au-dessus de la mer, à bâbord ; seul le bord droit était contrôlé */ p[1] = Math.max(p[1], bordG(p[2]) + 1.5); });
P3.flot = demiFlot; P3.bordD = bordD; P3.parc = PARC; P3.bordG = bordG; function bordG(z){ var L = [[-130, -12], [-100, -20], [-60, -30], [-20, -33], [40, -33], [110, -26], [131, -18]]; for (var i = 0; i < 6; i++) if (z <= L[i + 1][0]) return L[i][1] + (L[i + 1][1] - L[i][1]) * (z - L[i][0]) / (L[i + 1][0] - L[i][0]); return -18; } P3.surPont = function(){ /* nez, saumons d'aile et tuyères de chaque avion parqué, plus l'équipe */ var C = []; PARC.forEach(function(q){ var r = -q[2] * D2, c = Math.cos(r), n = Math.sin(r); [[0, -7.7], [5.5, 4.2], [-5.5, 4.2], [1.2, 7.7], [-1.2, 7.7]].forEach(function(v){ C.push(['', q[0] + v[0] * c + v[1] * n, q[1] - v[0] * n + v[1] * c]); }); }); return POSTES.concat(C).filter(function(p){ return p[1] > bordD(p[2]) - 0.3 || p[1] < bordG(p[2]) + 0.3; }).length; };
/* ---------- hangar (138 × 29 × 6,1 m) ---------- */
function hangar(deckY){ var g = new THREE.Group(), y0 = deckY - 2.5 - 6.1, H = 6.1, L = 138, W = 29, xc = 3.5, zc = 9;
  if (!window.__PS_BORD__) {   /* 02/01/2027 : murs, sol et éclairage refaits en détail dans bord*.ts */ var sol = B(W, 0.2, L, M(0x4a4f54, { roughness: 0.95 })); at(sol, xc, y0 - 0.1, zc); g.add(sol);
  /* plafond et murs : panneaux orientés vers l'intérieur (une boîte retournée restait noire) */
  var mm = M(0xb9c0c6, { roughness: 0.9, emissive: 0x5c6268 }), mp = M(0xc9ced2, { roughness: 0.9, emissive: 0x8a9096 }), pc = new THREE.Mesh(new THREE.PlaneGeometry(W, L), mp);   /* éclairage propre au hangar (plafonniers) : le soleil de la scène n'éclaire pas l'intérieur */ pc.rotation.x = Math.PI / 2; at(pc, xc, y0 + H - 0.06, zc); g.add(pc);
  [[xc - W / 2, Math.PI / 2, L], [xc + W / 2, -Math.PI / 2, L]].forEach(function(w){ var m = new THREE.Mesh(new THREE.PlaneGeometry(w[2], H), mm); m.rotation.y = w[1]; at(m, w[0], y0 + H / 2, zc); g.add(m); });
  [[zc - L / 2, 0], [zc + L / 2, Math.PI]].forEach(function(w){ var m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mm); m.rotation.y = w[1]; at(m, xc, y0 + H / 2, w[0]); g.add(m); });
  for (var z = -60; z <= 76; z += 6) { var p = B(W, 0.5, 0.35, M(0x8f979e, { emissive: 0x4a5055 })); at(p, xc, y0 + H - 0.3, zc + z * 0.98); g.add(p); }
  for (var i = 0; i < 22; i++) { var l = B(0.4, 0.05, 2.4, new THREE.MeshBasicMaterial({ color: 0xfff6dd })); at(l, xc + (i % 2 ? 6 : -6), y0 + H - 0.58, zc - 64 + i * 6.2); g.add(l); }
  [-1, 1].forEach(function(s){ var ln = B(0.18, 0.02, L - 4, JAUNE); at(ln, xc + s * 9, y0 + 0.02, zc); g.add(ln); });
  /* rideau pare-feu entre les deux demi-hangars, relevé */ var rd = B(W - 0.4, 1.2, 0.3, M(0xb03a2e)); at(rd, xc, y0 + H - 0.8, zc + 4); g.add(rd);
  /* ouvertures des ascenseurs (côté tribord) */ ASC.forEach(function(a){ var o = B(0.3, H - 0.4, a.l - 1, M(0x22262a)); at(o, xc + W / 2 - 0.16, y0 + H / 2, a.z); g.add(o); }); }
  /* tracteurs de manutention */ if (window.__PS_ENG__) __PS_ENG__.poser(g, 'tracteur', [[xc - 6, y0, zc - 40, 0.2, 8], [xc + 8, y0, zc + 30, 2.9, 9], [xc - 6, y0, zc + 62, 0, 10]]);
  g.userData = { y0: y0, xc: xc, zc: zc, L: L, W: W, H: H }; g.name = 'hangar'; return g; }
/* ---------- passerelle aviation (intérieur) ---------- */
function avia(deckY){ var g = new THREE.Group(), x0 = 26, z0 = -22.5, y0 = deckY + 6.5;
  if (!window.__PS_BORD__) { var sol = B(8.8, 0.1, 25, M(0x3b4046)); at(sol, x0, y0 + 0.05, z0); g.add(sol);
  var pl = B(8.8, 0.1, 25, M(0xc7ccd0)); at(pl, x0, y0 + 4.9, z0); g.add(pl);
  var fond = B(0.2, 4.8, 25, M(0x9aa2a8)); at(fond, x0 + 4.5, y0 + 2.45, z0); g.add(fond);
  var av = B(8.8, 4.8, 0.2, M(0x9aa2a8)); at(av, x0, y0 + 2.45, z0 - 12.5); g.add(av);
  for (var i = 0; i < 5; i++) { var c = B(1.6, 1.0, 0.8, SOMBRE); at(c, x0 - 3.2, y0 + 0.6, z0 - 9 + i * 4.2); g.add(c);
    var e = B(1.3, 0.7, 0.05, new THREE.MeshBasicMaterial({ color: [0x2c6a8a, 0x2f7d4a, 0x6a5a2a, 0x2c6a8a, 0x4a3a7a][i] })); e.rotation.x = 0.45; at(e, x0 - 3.2, y0 + 1.25, z0 - 9 + i * 4.2 + 0.36); g.add(e);
    var s = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.51, 12), M(0x1f2328)); at(s, x0 - 3.2, y0 + 0.355, z0 - 9 + i * 4.2 + 1.45);   /* opérateur face aux vitres (−z), écran côté opérateur ; assise à 0,51 m */ g.add(s); }
  /* table du pont : maquette du pont d'envol avec ses pastilles (méthode décrite publiquement) */ var tb = B(2.2, 0.9, 5.5, M(0x6d5a44)); at(tb, x0 + 1.5, y0 + 0.45, z0 + 6); g.add(tb);
  var pt = B(1.6, 0.02, 5, M(0x5a6066)); at(pt, x0 + 1.5, y0 + 0.91, z0 + 6); g.add(pt);
  for (var k = 0; k < 9; k++) { var j = B(0.12, 0.05, 0.16, new THREE.MeshBasicMaterial({ color: [0x3fae4f, 0xd8c13a, 0xc0392b][k % 3] })); at(j, x0 + 1.1 + (k % 3) * 0.35, y0 + 0.94, z0 + 4 + Math.floor(k / 3) * 1.4); g.add(j); } }
  g.name = 'passerelle-aviation'; g.userData = { x0: x0, z0: z0, y0: y0 }; return g; }
/* ---------- assemblage, appelé par rafale.ts ---------- */
P3.complete = function(g, PA, X){ var dY = PA.deck, DECK = window.__PS_RAFALE__ && __PS_RAFALE__.PA ? null : null;
  var dk = g.children.find(function(o){ return o.geometry && o.geometry.type === 'ExtrudeGeometry'; });
  var DK = [[-12, -130], [12, -130], [20, -90], [32, -40], [32, 60], [24, 120], [14, 131], [-18, 131], [-26, 110], [-33, 40], [-33, -20], [-30, -60], [-20, -100]];
  if (dk) trous(dk, DK);
  g.add(coque(dY)); g.add(encorbellement(DK, dY)); var X3 = window.__PS_PAX__, il = null; if (X3) try { il = X3.ilot(dY); } catch (e) { X3.err = String(e && e.stack || e); X3 = null; } if (!il) il = ilot(dY);   /* version détaillée : porteavions3d.ts ; boîtes gardées en secours */ g.add(il); P3.radars = il.userData.radars; g.add(sylver(dY));
  P3.asc = ascenseurs(dY); P3.asc.forEach(function(a){ g.add(a); });
  if (X3) X3.coque(g, function(z, y){ var w = demiFlot(z), u = demiHaut(z), m = (w + u) / 2; return y < 0.6 ? w : y < 6 ? w + (m - w) * (y - 0.6) / 5.4 : m + (u - m) * (y - 6) / (dY - 12.5); });
  else [-1, 1].forEach(function(s){ var n = mkNum('91', 9); n.position.set(s * 13.8, 9, -112); n.rotation.y = s * Math.PI / 2 + (s < 0 ? Math.PI : 0); n.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(n); });
  if (X3) try { X3.pont(g, PA, X.angAxis(), DK); } catch (e) { X3.err = String(e && e.stack || e); }
  /* équipe de pont */ P3.equipe = []; POSTES.forEach(function(p, i){ var m = marin(p[0], i); at(m, p[1], dY, p[2]); m.rotation.y = -p[3] * D2; m.userData.geste = p[4]; g.add(m); P3.equipe.push(m); });
  /* Rafale parqués */ try { var RF = window.__PS_RAFALE__; if (RF && RF.rafaleModel && X3) g.add(X3.parc(RF.rafaleModel(), PARC.concat(EPI).map(function(p){ return [p[0], dY + 1.95, p[1], -p[2] * D2]; }))); else if (RF && RF.rafaleModel) PARC.forEach(function(p){ var r = RF.rafaleModel(); r.position.set(p[0], dY + 1.95, p[1]); r.rotation.y = -p[2] * D2; g.add(r); }); } catch (e) { P3.err = String(e && e.message || e); }
  /* intérieurs (visibles seulement depuis l'intérieur) */ var hg = hangar(dY); g.add(hg); P3.hangar = hg; var av = avia(dY); g.add(av); P3.avia = av;
  try { var RF2 = window.__PS_RAFALE__; var HG = [[-5, -48, 30], [9, -32, -30], [-5, -14, 30], [9, 24, -30], [-5, 40, 30], [9, 54, -30]]; P3.jetsHangar = []; HG.forEach(function(p){ var x = hg.userData.xc + p[0], r = p[2] * D2; P3.jetsHangar.push([x, p[1], r, 1.35, 7.9], [x + Math.sin(r) * 1.2, p[1] + Math.cos(r) * 1.2, r, 5.6, 3.7]); }); [[-6, -31], [8, 39], [-6, 71]].forEach(function(t){ P3.jetsHangar.push([3.5 + t[0], t[1], 0, 1.3, 2.1]); }); if (RF2 && RF2.rafaleModel && X3) hg.add(X3.parc(RF2.rafaleModel(), HG.map(function(p){ return [hg.userData.xc + p[0], hg.userData.y0 + 1.95, p[1], p[2] * D2]; }))); else if (RF2 && RF2.rafaleModel) HG.forEach(function(p){ var r = RF2.rafaleModel(); r.position.set(hg.userData.xc + p[0], hg.userData.y0 + 1.95, p[1]); r.rotation.y = p[2] * D2; hg.add(r); }); } catch (e) { P3.err = String(e && e.message || e); }
  [['marron', -9, -38], ['bleu', -8, -20], ['marron', 13, -28], ['bleu', 6, 36], ['marron', -9, 60], ['jaune', 12, 10], ['bleu', 13, 44], ['marron', -2, 72]].forEach(function(p, i){ var m = marin(p[0], i + 3); at(m, hg.userData.xc + p[1], hg.userData.y0, p[2]); m.rotation.y = i; hg.add(m); P3.equipe.push(m); });
  [[-3.2, -9], [-3.2, -4.8], [-3.2, -0.6], window.__PS_BORD__ ? [0.0, 9.5] : [2.95, 6]].forEach(function(p, i){ var m = marin(i === 3 ? 'jaune' : 'blanc', i + 7); at(m, av.userData.x0 + p[0], av.userData.y0 + 0.1, av.userData.z0 + p[1] + (i < 3 ? 1.08 : 0)); m.rotation.y = i < 3 ? 0 : Math.PI / 2; if (i === 3) m.userData.geste = 'table';   /* handler debout au bord de la table du pont (et non au milieu), mains sur la maquette */ if (i < 3) { m.scale.y = 0.78; m.userData.assis = true; } av.add(m); P3.equipe.push(m); });
  P3.stats = compter(); P3.g = g; vivants(); };
function mkNum(t, h){ var c = document.createElement('canvas'); c.width = 256; c.height = 256; var x = c.getContext('2d'); x.fillStyle = '#e9ecef'; x.font = '900 190px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 136);
  return new THREE.Mesh(new THREE.PlaneGeometry(h, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); }
function compter(){ var o = { pont: 0, hangar: 0, avia: 0, parTenue: {} }; P3.equipe.forEach(function(m){ var w = m.parent === P3.hangar ? 'hangar' : m.parent === P3.avia ? 'avia' : 'pont'; o[w]++; var t = m.userData.t; o.parTenue[t] = (o.parTenue[t] || 0) + 1; }); return o; }
/* ---------- personnages articulés (auteur, 21/12/2026 07:29 : « Tu dois créer les mêmes personnages que pour l'avion ») ----------
   Mêmes personnages que la cabine et le poste (humains.ts : squelette, animations, mains, cinématique inverse de corps.ts), habillés
   en tenue de pont : maillot de la couleur de la fonction, gilet à bandes réfléchissantes, casque « cranial » de la même couleur avec
   coquilles anti-bruit et lunettes ; les silhouettes en blocs ne restent qu'en secours (personnages pas encore chargés ou carte
   graphique insuffisante). Gestes : directeur de pont = bras levés qui alternent, officier d'appontage = bras tendu vers l'avant,
   passerelle aviation = assis aux consoles. Téléphones mobiles et appareils pauvres : 24 personnages articulés au plus (les plus utiles). */
var POSES = ['Idle_Loop', 'Idle_LookAround_Loop', 'Idle_Loop', 'Idle_FoldArms_Loop'];
/* tête réelle mesurée dans son repère (mètres, avant +z) : crâne au-dessus des sourcils, hauteur des yeux, menton ; une mesure par maillage de tête */
var TETES = {};
function tete(h){ var R = h.obj.userData.teteRepos, o = { a: 0.07, zmin: -0.1, zmax: 0.09, haut: 0.2, oeil: 0.08, menton: -0.03, zm: 0.08 }, V = [], yo = [0, 0], v = new THREE.Vector3(), cle = ''; h.obj.traverse(function(m){ if (!m.isSkinnedMesh) return; var hi = -1; m.skeleton.bones.forEach(function(b, i){ if (b.name === 'Head') hi = i; }); if (hi < 0) return; cle += m.geometry.uuid + '|';
    var g = m.geometry, P = g.attributes.position, A = P.array, dq = P.normalized ? (A instanceof Int16Array ? 1 / 32767 : A instanceof Uint16Array ? 1 / 65535 : A instanceof Int8Array ? 1 / 127 : 1 / 255) : 1, I = g.attributes.skinIndex, W = g.attributes.skinWeight, M = new THREE.Matrix4().multiplyMatrices(m.skeleton.boneInverses[hi], m.bindMatrix).premultiply(new THREE.Matrix4().makeRotationFromQuaternion(R.q.clone().invert())).premultiply(new THREE.Matrix4().makeScale(1 / R.k, 1 / R.k, 1 / R.k));
    var oeil = /^eyes?$/i.test(m.name), cil = /brow|hair|lash/i.test(m.name); if (cil) return; for (var i = 0; i < P.count; i++) { var ix = I.array[i * I.itemSize], k = W.array[i * W.itemSize], kt = 0, n; for (n = 0; n < 4; n++) { kt += W.array[i * W.itemSize + n]; if (I.array[i * I.itemSize + n] === hi && W.array[i * W.itemSize + n] > k) { ix = hi; k = W.array[i * W.itemSize + n]; } } if (ix !== hi || k < kt * 0.5) continue; v.set(P.getX(i) * dq, P.getY(i) * dq, P.getZ(i) * dq).applyMatrix4(M); if (oeil) { yo[0] += v.y; yo[1]++; } else V.push([v.x, v.y, v.z]); } });
  if (TETES[cle]) return TETES[cle]; if (V.length < 50) return o; if (yo[1]) o.oeil = yo[0] / yo[1]; var b = o.oeil + 0.03, S = V.filter(function(q){ return q[1] > b; }); if (S.length > 10) { o.a = Math.max.apply(0, S.map(function(q){ return Math.abs(q[0]); })); o.zmin = Math.min.apply(0, S.map(function(q){ return q[2]; })); o.zmax = Math.max.apply(0, S.map(function(q){ return q[2]; })); o.haut = Math.max.apply(0, S.map(function(q){ return q[1]; })); } o.a = Math.min(0.08, o.a); o.zmin = Math.max(-0.1, o.zmin); o.zmax = Math.min(0.104, o.zmax); o.haut = Math.min(o.oeil + 0.118, o.haut);   /* chignon et buste ne comptent pas comme crâne */ o.menton = o.oeil - 0.112; o.zm = o.zmax; return TETES[cle] = o; }
/* un casque = 18 pièces : fondues en un seul maillage à couleurs de sommets, partagé par tous ceux de même tête et de même couleur (60 marins : 60 tracés au lieu de 1 080) */
var CASQUES = {}, MCAS = null; function fondre(g){ var P = [], N = [], C = []; g.updateMatrixWorld(true); g.children.forEach(function(m){ m.updateMatrix(); var q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix), a = q.attributes.position.array, b = q.attributes.normal.array, c = m.material.color, i; for (i = 0; i < a.length; i++) { P.push(a[i]); N.push(b[i]); } for (i = 0; i < a.length; i += 3) C.push(c.r, c.g, c.b); });
  var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); MCAS = MCAS || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.08, side: THREE.DoubleSide }); var r = new THREE.Group(); r.add(new THREE.Mesh(G, MCAS)); return r; }
function poserCasque(h, hd, R, Q, g){ g.position.copy(R.p); g.quaternion.copy(R.q); g.scale.setScalar(R.k); hd.add(g); /* cheveux ras : ils tiennent sous la coque et se voient aux tempes et à la nuque */ (h.obj.userData.cheveux || []).forEach(function(o){ o.visible = /^buzzed/.test(h.obj.userData.coupe) && !h.ras; }); h.casque = g; h.obj.userData.teteMesure = Q; }
/* casque de pont « cranial » ajusté à la tête (01/01/2027 22:40 : depuis les visages validés, l'ancien, de taille fixe, cachait les yeux et laissait dépasser le crâne) :
   coque au-dessus des sourcils, arrière descendant sur la nuque, coques anti-bruit, lunettes relevées, jugulaire, bandes réfléchissantes */
function casque(h, t){ var R = h.obj.userData.teteRepos, hd = null; h.obj.traverse(function(o){ if (!hd && o.isBone && o.name === 'Head') hd = o; }); if (!R || !hd) return; var Q = tete(h), cs = Q.a.toFixed(3) + Q.haut.toFixed(3) + Q.oeil.toFixed(3) + t; if (CASQUES[cs]) { poserCasque(h, hd, R, Q, CASQUES[cs].clone()); return; } var PI = Math.PI, seg = (window.__PS_HUMAN__ || {}).LOWMEM ? 0.6 : 0.85, g = new THREE.Group(), c = TENUES[t][0], coq = M(c, { roughness: 0.5, metalness: 0.04, side: THREE.DoubleSide }), noir = M(0x141619, { roughness: 0.55 }), gris = M(0x5d6367, { roughness: 0.4, metalness: 0.5 }), refl = M(0xe3e7ea, { roughness: 0.25, emissive: 0x2c2c2c });
  var y0 = Q.oeil + 0.036, zc = (Q.zmin + Q.zmax) / 2, ax = Q.a + 0.015, az = (Q.zmax - Q.zmin) / 2 + 0.016, ay = Q.haut - y0 + 0.018, ec = function(k){ return [ax * k, ay * k, az * k]; }, pose = function(m, k){ var e = ec(k || 1); m.scale.set(e[0], e[1], e[2]); m.position.set(0, y0, zc); g.add(m); return m; }, bande = function(p0, pl, t0, tl, mt, k, n){ return pose(new THREE.Mesh(new THREE.SphereGeometry(1, Math.round((n || 24) * seg), Math.round(10 * seg), p0, pl, t0, tl), mt), k); };
  bande(0, PI * 2, 0, PI * 0.5, coq, 1, 36); bande(PI * 0.97, PI * 1.06, PI * 0.49, PI * 0.2, coq, 1, 28);   /* coque, puis nuque */
  var b = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 24, PI), noir); b.rotation.x = PI / 2; b.scale.set(ax, az, ax); b.position.set(0, y0, zc); g.add(b);   /* joint du bord avant */
  bande(PI * 0.46, PI * 0.08, PI * 0.04, PI * 0.3, refl, 1.012); bande(PI * 1.44, PI * 0.12, PI * 0.18, PI * 0.1, refl, 1.012); [0, 1].forEach(function(s){ bande(s * PI - PI * 0.07, PI * 0.14, PI * 0.24, PI * 0.06, refl, 1.012); });
  /* lunettes relevées sur le front de la coque : monture, deux verres, sangle */ bande(PI * 0.2, PI * 0.6, PI * 0.33, PI * 0.14, noir, 1.07); [PI * 0.235, PI * 0.515].forEach(function(p){ bande(p, PI * 0.25, PI * 0.35, PI * 0.1, M(0x22343f, { metalness: 0.65, roughness: 0.12, emissive: 0x0a1216 }), 1.095); }); bande(PI * 0.8, PI * 1.4, PI * 0.375, PI * 0.05, noir, 1.018, 32);
  /* coques anti-bruit, arceaux, micro-réglages, jugulaire */ var yo = Q.oeil - 0.022, xo = Q.a + 0.012; [-1, 1].forEach(function(s){ var co = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), noir); co.scale.set(0.024, 0.042, 0.034); co.position.set(s * (xo + 0.012), yo, zc - 0.012); g.add(co); var an = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.007, 6, 16), noir); an.rotation.y = PI / 2; an.scale.y = 1.2; an.position.set(s * xo, yo, zc - 0.012); g.add(an); var ba = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.07, 0.014), gris); ba.position.set(s * (xo + 0.013), yo + 0.052, zc - 0.012); ba.rotation.z = s * 0.12; g.add(ba); });
  var ju = new THREE.CatmullRomCurve3([[-xo - 0.004, yo - 0.03, zc + 0.01], [-Q.a * 0.80, Q.menton + 0.036, zc + 0.030], [-0.024, Q.menton + 0.001, Q.zm - 0.040], [0.024, Q.menton + 0.001, Q.zm - 0.040], [Q.a * 0.80, Q.menton + 0.036, zc + 0.030], [xo + 0.004, yo - 0.03, zc + 0.01]].map(function(q){ return new THREE.Vector3(q[0], q[1], q[2]); })); g.add(new THREE.Mesh(new THREE.TubeGeometry(ju, 20, 0.0042, 5, false), noir));
  CASQUES[cs] = g = fondre(g); poserCasque(h, hd, R, Q, g.clone()); }
/* ÉQUIPAGE AUX VISAGES DIFFÉRENTS (auteur, 01/01/2027 22:49 : « les mêmes formes, pas les mêmes visages ; ils doivent ressembler à d'autres personnages »).
   Formes validées inchangées (visages.ts). Chaque marin reçoit sa peau, la couleur de ses cheveux et de ses sourcils et la forme de ses yeux ; la couleur de son iris, l'épaisseur de ses lèvres, ses oreilles, son visage validé (trois par sexe), ses cheveux ras ou son crâne rasé.
   Deux voisins n'ont jamais la même combinaison, et la graine évite celles des pilotes et des hôtes des avions. [peau, cheveux, yeux bridés] */
var GENS = [[0xf1cfb4, 0xb08a52, 0], [0x6b4429, 0x15100e, 0], [0xe3bb92, 0x16120f, 1], [0xc08a5e, 0x2a1a10, 0], [0xf0c8ac, 0x8a3f1c, 0], [0x4a2f20, 0x100c0a, 0], [0xdcae8a, 0x4a3020, 0], [0xcf9f72, 0x15110e, 1], [0x8a5a3a, 0x1a1210, 0], [0xe8c0a0, 0x6b6a68, 0], [0xae7a50, 0x1c1410, 0], [0xf3d5be, 0x5a3a22, 0], [0x5a3826, 0x2a1a14, 0]], PRIS = [0.11, 0.37, 0.39, 0.533, 0.61, 0.86], GR = [];
function graineMarin(k, b){ for (var i = 0, s; i < 400; i++) { s = (0.0137 + (k + 1) * 0.618034 + i * 0.0731) % 1; var q = Math.floor(s * 13.7 % 1 * 6) === 2; if (q !== !!b) continue; if (PRIS.concat(GR).every(function(g){ return Math.abs(g - s) > 0.006; })) break; } GR.push(s); return s; }
function vivant(m, k){ var HU = window.__PS_HUMAN__, u = m.userData, t = u.t, f = k % 3 === 1, assis = !!u.assis, qui = GENS[(k * 5 + Math.floor(k / 13)) % 13], clair = qui[1] > 0x500000, ma = { levres: [-0.9, 0.7, -0.2, 1, 0.3][(k * 2 + (qui[0] < 0x900000 ? 1 : 0)) % 5], forme: (k + Math.floor(k / 3)) % 3, oreilles: [-1, 0.2, 0.9, -0.3][k % 4], iris: qui[2] || qui[0] < 0xd80000 ? (k % 3 ? null : 0x3a2415) : clair ? [0x3f6f95, 0x5a7a52][k % 2] : [0x6b4a24, 0x56704a, 0x4a7390][k % 3] }, ras = !f && k % 5 === 3;
  var h = HU.make({ sex: f ? 'f' : 'm', seed: graineMarin(k, qui[2]), skin: qui[0], hair: qui[1], top: TENUES[t][0], pants: t === 'marron' ? 0x3a2e22 : 0x1f2733, shoes: 0x18140f, hairStyle: f ? 'buzzedfemale' : 'buzzed', marin: ma }); if (!h) return null; h.ras = ras;
  var o = h.obj; o.position.copy(m.position); if (!assis) o.position.y = m.position.y; o.rotation.y = m.rotation.y + Math.PI;   /* silhouette : face vers −z ; personnage : face vers +z */
  o.userData.tenueFixe = 1; o.userData.dehors = !assis;      /* « dehors » : gestes résolus jusqu'à 40 m de la caméra (corps.ts) */ o.userData.t = t; o.userData.geste = u.geste; o.userData.nom = 'Équipe de pont · ' + TENUES[t][1];
  if (h.mat && h.mat.userData.uCoat) { h.mat.userData.uCoat.value = 0.35; h.mat.userData.uBand.value = 1; }
  if (assis) { o.userData.seatFloor = m.position.y; h.play('Sitting_Idle_Loop', 0); } else h.play(u.geste ? 'Idle_Loop' : POSES[k % POSES.length], 0);
  try { casque(h, t); } catch (e) { P3.err = 'casque : ' + (e && e.message || e); }
  var L = function(x, y, z){ return o.localToWorld(new THREE.Vector3(x, y, z)); }, ph = k * 1.7;
  if (u.geste === 'signal') h.targets = { arm_l: function(){ var a = Math.sin(performance.now() / 1000 * 2.2 + ph); return L(0.42, 1.62 + 0.3 * a, 0.18); }, arm_r: function(){ var a = Math.sin(performance.now() / 1000 * 2.2 + ph); return L(-0.42, 1.62 - 0.3 * a, 0.18); }, opt: { l: { dir: [0.15, 1, 0.1], paume: [0, 0, 1], coude: [1, -0.6, 0] }, r: { dir: [-0.15, 1, 0.1], paume: [0, 0, 1], coude: [-1, -0.6, 0] } } };
  else if (u.geste === 'table') h.targets = { arm_l: function(){ return L(0.24, 0.84, 0.5 + 0.05 * Math.sin(performance.now() / 1700)); }, arm_r: function(){ return L(-0.22, 0.84, 0.55); }, opt: { l: { dir: [-0.1, -0.15, 1], paume: [0, -1, 0] }, r: { dir: [0.1, -0.15, 1], paume: [0, -1, 0] } } };
  else if (u.geste === 'lso') h.targets = { arm_r: function(){ return L(-0.2, 1.38, 0.5); }, opt: { r: { dir: [0, 0.1, 1], paume: [1, 0, 0] } } };
  m.parent.add(o); m.visible = false; m.userData.h = h; return h; }
function vivants(){ var HU = window.__PS_HUMAN__; if (!HU) return; if (!HU.ready()) { if (!P3.attente) { P3.attente = 1; HU.onReady(function(){ P3.attente = 0; vivants(); }); } return; }
  var max = HU.LOWMEM ? 24 : 999, n = 0, ord = P3.equipe.slice().sort(function(a, b){ return (b.userData.geste ? 1 : 0) - (a.userData.geste ? 1 : 0); });
  ord.forEach(function(m, i){ if (m.userData.h || n >= max) return; try { if (vivant(m, P3.equipe.indexOf(m))) n++; } catch (e) { P3.err = 'personnage : ' + (e && e.message || e); } });
  P3.articules = P3.equipe.filter(function(m){ return m.userData.h; }).length; }
P3.vivants = vivants;
/* ---------- animation : gestes, radars, ascenseurs, intérieurs visibles seulement de l'intérieur ---------- */
var t0 = performance.now();
function anim(){ try { var R = window.__PS_RAFALE__, PA = R && R.PA; if (!PA || !PA.mesh || !PA.mesh.visible || !P3.g) return; var t = (performance.now() - t0) / 1000;
  (P3.radars || []).forEach(function(r, i){ r.rotation.y = t * [1.1, 0.8, 2.4][i]; }); if (window.__PS_PAX__) __PS_PAX__.tick(t);
  P3.equipe.forEach(function(m){ var u = m.userData, b = u.bras; if (!b || u.h) return; var ph = u.ph + t;
    if (u.geste === 'signal') { b[0].rotation.z = -1.2 - 0.6 * Math.sin(ph * 2.2); b[1].rotation.z = 1.2 + 0.6 * Math.sin(ph * 2.2); }
    else if (u.geste === 'lso') { b[1].rotation.x = -1.3; b[0].rotation.z = -0.15; }
    else { b[0].rotation.x = 0.08 * Math.sin(ph * 0.7); b[1].rotation.x = -0.08 * Math.sin(ph * 0.7); } });
  P3.asc.forEach(function(a){ var u = a.userData, y = u.cible === 'bas' ? u.bas : u.haut; a.position.y += Math.max(-0.05, Math.min(0.05, (y - a.position.y) * 0.04)); });
  var BD = window.__PS_BORD__, niv = BD && BD.on && BD.p ? BD.p.l : -1, dedans = P3.vue === 'hangar' || P3.vue === 'avia'; if (P3.hangar) P3.hangar.visible = niv === 2 || P3.vue === 'hangar' || P3.asc.some(function(a){ return a.userData.cible === 'bas' || a.position.y < a.userData.haut - 0.2; }); if (P3.avia) P3.avia.visible = niv === 6 || P3.vue === 'avia' || P3.vue === 'pont';
} catch (e) { P3.err = String(e && e.message || e); } }
setInterval(anim, 40);
/* ---------- visites : caméras placées dans le repère du navire ---------- */
var VUES = { equipe: { p: [-4, 18.2, -58], c: [4, 17.2, -72] }, ensemble: { p: [-150, 70, 210], c: [0, 10, -10] }, pont: { p: [-6, 18.3, 112], c: [8, 17, -60] }, avia: { p: [29.6, 25.3, -32], c: [-14, 15.5, 22] }, hangar: { p: [3.5, 11.2, 77], c: [3.5, 9.3, -40] }, passerelle: { p: [26, 30.6, -29], c: [0, 16.5, -140] } };
P3.vues = Object.keys(VUES);
/* tirage d'identité partagé avec l'équipage de l'intérieur */ P3.identite = function(k){ var q = GENS[(k * 5 + Math.floor(k / 13)) % 13]; return { seed: (0.0137 + (k + 101) * 0.618034) % 1, skin: q[0], hair: q[1], marin: { levres: [-0.9, 0.7, -0.2, 1, 0.3][k % 5], forme: k % 3, oreilles: [-1, 0.2, 0.9, -0.3][k % 4], iris: null } }; };
P3.obstacles = [-38, -34.4, -30.8, -20.2, -16.6, -13].map(function(z){ return [20, z, 1.2, 2]; }).concat([[20, -26, 1.3, 2.8], [20, -8.3, 1.3, 2.8], [24.2, 66, 1, 1.9], [26.8, 66, 1, 1.9], [24.2, 71.2, 1, 1.9]]);   /* engins posés par porteavions3d.ts */
P3.voir = function(k){ var BD = window.__PS_BORD__; if (BD && BD.entrer && /^(hangar|avia|passerelle|interieur)$/.test(k || '')) { BD.entrer(k === 'hangar' ? BD.local('hangar') : k === 'avia' ? BD.local('avia') : k === 'passerelle' ? BD.local('nav') : null); return; } P3.vue = VUES[k] ? k : null; try { if (P3.vue && typeof setView === 'function' && view !== 'ext') setView('ext'); } catch (e) {} };
/* la caméra de visite est posée juste avant le rendu : d'autres modules la déplacent après placeCamera (constaté : +6 m dans le hangar) */
function poser(){ try { var R = window.__PS_RAFALE__, PA = R && R.PA;
    if (P3.vue && PA && PA.mesh && PA.mesh.visible && typeof camera !== 'undefined') { var v = VUES[P3.vue], m = PA.mesh; m.updateMatrixWorld(true); var p = m.localToWorld(new THREE.Vector3(v.p[0], v.p[1], v.p[2])), c = m.localToWorld(new THREE.Vector3(v.c[0], v.c[1], v.c[2]));
      var yaw = (typeof LK !== 'undefined' ? (LK.yaw || 0) : 0) * (P3.vue === 'ensemble' ? 1 : 0.6); if (yaw) { var d = c.clone().sub(p), cs = Math.cos(yaw), sn = Math.sin(yaw); c.set(p.x + d.x * cs - d.z * sn, c.y, p.z + d.x * sn + d.z * cs); }
      camera.position.copy(p); camera.lookAt(c); camera.near = P3.vue === 'ensemble' ? 1 : 0.1; camera.updateProjectionMatrix(); }
    else if (P3.vue && !(PA && PA.mesh && PA.mesh.visible)) P3.vue = null; } catch (e) { P3.err = String(e && e.message || e); } }
(function brancher(){ if (typeof renderer === 'undefined' || !renderer || !renderer.render) { setTimeout(brancher, 300); return; } if (renderer.__pa3d) return; renderer.__pa3d = true;
  var _r = renderer.render; renderer.render = function(sc, cam){ if (P3.vue && cam === camera) poser(); return _r.apply(this, arguments); }; })();
/* ---------- configuration du porte-avions (zone en mer, cap, vitesse) ---------- */
var ZONES = { iroise: ['Mer d\'Iroise, au large de Brest', 48.20, -5.20], toulon: ['Méditerranée, au large de Toulon (port d\'attache)', 42.80, 6.00], corse: ['Mer Tyrrhénienne, à l\'est de la Corse', 42.30, 10.30], golfe: ['Golfe de Gascogne', 45.60, -3.40] };
function enMer(lat, lon){ try { for (var i = 0; i < 9; i++) { var a = i * 40 * D2, d = i ? 0.04 : 0; if (reliefAt(lat + d * Math.cos(a), lon + d * Math.sin(a) / Math.cos(lat * D2)) > 0) return false; } return true; } catch (e) { return true; } }
P3.enMer = enMer;
P3.appliquer = function(c){ var z = ZONES[c.zone], lat = z ? z[1] : +c.lat, lon = z ? z[2] : +c.lon, hdg = ((+c.hdg % 360) + 360) % 360, kt = Math.max(0, Math.min(27, +c.kt));
  if (!isFinite(lat) || !isFinite(lon) || !isFinite(hdg) || !isFinite(kt)) return 'Valeurs invalides.';
  if (!enMer(lat, lon)) return 'Position refusée : il y a de la terre à moins de 4 km. Le porte-avions doit être en mer.';
  try { localStorage.setItem('ps-pa-cfg', JSON.stringify({ zone: z ? c.zone : 'libre', lat: lat, lon: lon, hdg: hdg, kt: kt })); } catch (e) {}
  return null; };
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var st = document.createElement('style'); st.textContent = '#ps-pab{position:fixed;left:10px;bottom:calc(var(--barh,56px) + 70px);z-index:56;display:none;padding:8px 12px;border-radius:10px;border:1px solid #3fd0ff;background:#0d1a24e6;color:#bfeaff;font:700 13px system-ui;cursor:pointer}'
  + '#ps-pap{position:fixed;left:10px;bottom:calc(var(--barh,56px) + 112px);z-index:57;width:min(380px,calc(100vw - 20px));max-height:min(70vh,560px);overflow:auto;display:none;padding:12px 14px;border-radius:12px;border:1px solid #2f5f7a;background:#0b141bf2;color:#dbe7ee;font:13px/1.4 system-ui}'
  + '#ps-pap h4{margin:8px 0 6px;color:#3fd0ff;font-size:12px;letter-spacing:.06em;text-transform:uppercase}#ps-pap label{display:flex;justify-content:space-between;gap:8px;margin:5px 0}#ps-pap input,#ps-pap select{background:#14212b;color:#e6f1f7;border:1px solid #2f4a5c;border-radius:6px;padding:3px 6px;max-width:190px}'
  + '#ps-pap button{margin:3px 4px 3px 0;padding:5px 9px;border-radius:8px;border:1px solid #2f5f7a;background:#13283a;color:#cfeeff;cursor:pointer}#ps-pap button.on{background:#1f5a7d;color:#fff}#ps-pap .nt{color:#8fa6b4;font-size:12px}#ps-pap .x{float:right}';
document.head.appendChild(st);
var bt = document.createElement('button'); bt.id = 'ps-pab'; bt.type = 'button'; bt.textContent = '⚓ Porte-avions'; document.body.appendChild(bt);
var pn = document.createElement('div'); pn.id = 'ps-pap'; document.body.appendChild(pn);
function rendre(){ var R = window.__PS_RAFALE__, c = R && R.config ? R.config() : { zone: 'iroise', hdg: 250, kt: 15 }, s = P3.stats || compter();
  var h = '<button class="x" data-pa="fermer">✕</button><b>Porte-avions Charles-de-Gaulle (R91)</b>'
    + '<h4>Intérieur, à pied</h4><button data-vue="interieur" style="font-weight:700">🚶 Entrer par la porte de l\'îlot</button><div class="nt">Huit étages reliés par des échelles, du pont 2 à la passerelle de navigation, et le pont d\'envol.</div>' + '<h4>Visiter</h4>' + [['ensemble', 'Vue d\'ensemble'], ['pont', 'Pont d\'envol'], ['equipe', 'Équipe de pont (de près)'], ['passerelle', 'Passerelle de navigation'], ['avia', 'Passerelle aviation'], ['hangar', 'Hangar']].map(function(v){ return '<button data-vue="' + v[0] + '"' + (P3.vue === v[0] ? ' class="on"' : '') + '>' + v[1] + '</button>'; }).join('') + '<button data-vue="">Vue normale</button>'
    + '<div class="nt">Glisser horizontalement pour tourner le regard.</div>'
    + '<h4>Ascenseurs (36 t)</h4><button data-asc="0">Ascenseur 1 ' + (P3.asc[0] && P3.asc[0].userData.cible === 'bas' ? '▲ monter' : '▼ descendre') + '</button><button data-asc="1">Ascenseur 2 ' + (P3.asc[1] && P3.asc[1].userData.cible === 'bas' ? '▲ monter' : '▼ descendre') + '</button>'
    + '<h4>Configuration [SIMULÉ]</h4><label>Zone <select data-cfg="zone">' + Object.keys(ZONES).map(function(k){ return '<option value="' + k + '"' + (c.zone === k ? ' selected' : '') + '>' + esc(ZONES[k][0]) + '</option>'; }).join('') + '<option value="libre"' + (c.zone === 'libre' ? ' selected' : '') + '>Position libre</option></select></label>'
    + '<label>Latitude <input data-cfg="lat" type="number" step="0.01" value="' + (+c.lat).toFixed(2) + '"></label><label>Longitude <input data-cfg="lon" type="number" step="0.01" value="' + (+c.lon).toFixed(2) + '"></label>'
    + '<label>Cap (°) <input data-cfg="hdg" type="number" min="0" max="359" value="' + Math.round(c.hdg) + '"></label><label>Vitesse (kt, 27 au plus) <input data-cfg="kt" type="number" min="0" max="27" value="' + Math.round(c.kt) + '"></label>'
    + '<button data-pa="appliquer">Appliquer</button><div class="nt">' + esc(P3.cfgMsg || 'Pris en compte au prochain départ (bouton Recommencer). Les missions Landivisiau ↔ porte-avions supposent la mer d\'Iroise.') + '</div>'
    + '<h4>Personnel visible : ' + (s.pont + s.hangar + s.avia) + ' (pont ' + s.pont + ', hangar ' + s.hangar + ', passerelle ' + s.avia + ') [ESTIMÉ]</h4>'
    + Object.keys(TENUES).map(function(k){ return '<div><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:#' + ('00000' + TENUES[k][0].toString(16)).slice(-6) + ';margin-right:6px;vertical-align:-1px"></span>' + esc(TENUES[k][1]) + ' : ' + (s.parTenue[k] || 0) + '</div>'; }).join('')
    + '<div class="nt" style="margin-top:6px">Seule la tenue jaune des directeurs de pont d\'envol est documentée publiquement ; les autres couleurs suivent la convention des ponts d\'envol [ESTIMÉ]. L\'effectif présent sur le pont n\'est pas publié.</div>';
  pn.innerHTML = h; }
bt.addEventListener('click', function(){ var o = pn.style.display !== 'block'; pn.style.display = o ? 'block' : 'none'; if (o) rendre(); });
pn.addEventListener('click', function(e){ var t = e.target; if (!(t instanceof Element)) return; var v = t.closest('[data-vue]'), a = t.closest('[data-asc]'), p = t.closest('[data-pa]');
  if (v) { P3.voir(v.getAttribute('data-vue') || null); if (window.__PS_BORD__ && __PS_BORD__.on) pn.style.display = 'none'; else rendre(); }
  else if (a) { var x = P3.asc[+a.getAttribute('data-asc')]; if (x) { var R = window.__PS_RAFALE__; if (x.userData.cible === 'haut' && R && typeof S !== 'undefined' && S.onGround && R.onDeck(S.lat, S.lon)) { var l = R.loc(S.lat, S.lon), az = ASC[+a.getAttribute('data-asc')]; if (Math.abs(l.z - az.z) < az.l && l.x > 14) { P3.cfgMsg = 'Ascenseur occupé par votre avion : impossible de le descendre.'; rendre(); return; } } x.userData.cible = x.userData.cible === 'bas' ? 'haut' : 'bas'; } rendre(); }
  else if (p && p.getAttribute('data-pa') === 'fermer') pn.style.display = 'none';
  else if (p && p.getAttribute('data-pa') === 'appliquer') { var c = {}; pn.querySelectorAll('[data-cfg]').forEach(function(i){ c[i.getAttribute('data-cfg')] = i.value; }); var m = P3.appliquer(c); P3.cfgMsg = m || 'Enregistré : appliqué au prochain départ (bouton Recommencer).'; rendre(); } });
pn.addEventListener('change', function(e){ var t = e.target; if (t && t.getAttribute && t.getAttribute('data-cfg') === 'zone') { var z = ZONES[t.value]; if (z) { pn.querySelector('[data-cfg="lat"]').value = z[1].toFixed(2); pn.querySelector('[data-cfg="lon"]').value = z[2].toFixed(2); } } });
setInterval(function(){ try { var on = typeof ACK !== 'undefined' && ACK === 'rafale' && typeof MI !== 'undefined' && MI && MI.pa; bt.style.display = on ? 'block' : 'none'; if (!on) { pn.style.display = 'none'; P3.vue = null; } } catch (e) {} }, 500);
})();`;
