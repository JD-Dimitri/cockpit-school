/**
 * CAB2 (demandes de l'auteur du 26/11/2026 13:05 et 13:06) :
 *  1. Passagers dans la vue « Cabine » selon la liste nominative du manifeste (NOM Prénom · siège) : homme, femme ou enfant.
 *     Règle, dans l'ordre : titre ou catégorie écrit dans la ligne (MR, M., MRS, MS, MME, MLLE → adulte ; MSTR, MISS, CHD, INF,
 *     « enfant », « bébé » → enfant), puis prénom usuel (liste ci-dessous), sinon silhouette neutre (on ne devine pas).
 *     Silhouettes simples générées par le simulateur, sans visage ni personne réelle ; couleurs de vêtements variées.
 *  2. Toute la longueur de l'appareil est parcourable : de la cloison du poste jusqu'à l'office arrière. Boutons « ‹ Avant » et
 *     « Arrière › » (un clic = un rang, appui maintenu = déplacement continu), « ⟲ » pour se retourner, repère de position
 *     (office avant, rang 12, issue d'aile…). Toucher le haut ou le bas de la vue avance ou recule aussi d'un rang.
 */
export const CABINE_EXT = String.raw`(function(){
if (window.__PS_CAB2__ || !window.CABIN || typeof THREE === 'undefined') return;
var CB = window.__PS_CAB2__ = { people: null, sig: '' };
var F = 'Ana Emma Chloé Léa Manon Camille? Sarah Inès Jade Louise Lina Zoé Alice Lola Mila Rose Nina Yasmine Aïcha Sofia Olga Fatou Priya Mei Julie Claire Marie Anne Sophie Isabelle Linh? Sacha? Laura Lucie Juliette Clara Eva Anaïs Pauline Nathalie Sandrine Céline Aurélie Émilie Elodie Valérie Christine Catherine Martine Françoise Monique Nicole Sylvie Patricia Fatima Khadija Amina Mariam Salma Leila Nour Hanna Maria Elena Carmen Lucia Giulia Anna Olivia Mia Charlotte Amelia Grace Chen Yuki Aiko Ines Lea Chloe Zoe Aicha Emilie Elodie'.split(' ');
var M = 'Paul Jan Lucas Hugo Louis Nathan Jules Gabriel Arthur Adam Raphaël Mathis Noah Ethan Tom Théo Malik Karim Kenji Marco Pedro Mamadou Ravi David Pierre Jean Michel Nicolas Thomas Marc Léo Liam Sami Yanis Rayan Mohamed Ahmed Ali Omar Youssef Ibrahim Moussa Antoine Julien Maxime Alexandre Baptiste Romain Guillaume Kevin Florian Vincent Laurent Philippe Patrick Alain Bernard Daniel François Jacques Christophe Stéphane Frédéric Olivier Sébastien Eric Luis Carlos Diego Juan José Luca Matteo Giovanni John James William Oliver Jack Harry George Wei Hiroshi Raphael Theo Leo Andre Francois'.split(' ');
var G = {}; F.forEach(function(n){ if (n) G[n.replace('?', '').toLowerCase()] = /\?$/.test(n) ? 'n' : 'f'; }); M.forEach(function(n){ if (n) G[n.toLowerCase()] = 'm'; });
['camille','sacha','linh','dominique','claude','alex','charlie','andrea','eden','sasha','noa'].forEach(function(n){ G[n] = 'n'; });
function kind(name){
  var t = ' ' + String(name || '').replace(/[().,]/g, ' ') + ' ', u = t.toUpperCase();
  if (/\s(CHD|INF|MSTR|ENFANT|BÉBÉ|BEBE|BB)\s/.test(u)) return /\s(MISS|FILLE)\s/.test(u) ? 'cf' : (/\sMSTR\s|\sGARÇON\s/.test(u) ? 'cm' : 'cn');
  if (/\sMISS\s/.test(u)) return 'cf';
  if (/\s(MR|M|MONSIEUR)\s/.test(u)) return 'm';
  if (/\s(MRS|MS|MME|MLLE|MADAME)\s/.test(u)) return 'f';
  var words = String(name || '').trim().split(/\s+/).filter(function(w){ return w && w !== w.toUpperCase(); });   // le NOM est en capitales, le prénom non
  for (var i = 0; i < words.length; i++){ var g = G[words[i].toLowerCase()]; if (g) return g; }
  return 'n';
}
CB.kind = kind;
/* sexe affiché partout (plan de cabine, embarquement, personnages 3D) : prénoms neutres (Camille, Sacha, Linh…) départagés de façon
   stable par le nom complet, pour que la cabine 3D corresponde exactement au plan (07/12/2026 08:46) */
function sexe(name){ var k = kind(name); if (k === 'n' || k === 'cn') { var h = 7, t = String(name || ''); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 100003; var f = h % 2 === 0; return k === 'cn' ? (f ? 'cf' : 'cm') : (f ? 'f' : 'm'); } return k; }
CB.sexe = sexe; window.__PS_SEXE__ = sexe;
function paxList(){ var k = ACK, txt = '';
  try { txt = window.PAXOF ? PAXOF(k) : ''; } catch (e) {}
  return String(txt || '').split('\n').map(function(l){ return l.trim(); }).filter(Boolean).map(function(l){ var p = l.split(/\s*[·|;]\s*/); return { n:p[0], s:(p[1] || '').toUpperCase().replace(/\s/g, '') }; }); }

/* ---------- silhouettes (instances) ---------- */
var SH = [0.82, 0.82, 1.0, 0.55, 0.92, 0.92];
function mats(){ return SH.map(function(f){ return new THREE.MeshBasicMaterial({ color:new THREE.Color(f, f, f) }); }); }
var CLOTH = [0x2f5d8a, 0x8a2f3d, 0x3d7a4a, 0x6b4f9a, 0x444b55, 0xb5843a, 0x1f2a36, 0x9a5b2f, 0x2b7a78, 0x7a2b5c, 0xc9ccd1, 0x5b6b2f];
var SKIN = [0xf1c9a5, 0xe0ac84, 0xc68863, 0x8d5a3b, 0x5c3a24, 0xf5d7bd];
var HAIR = [0x1c1714, 0x3a2a1e, 0x6b4a2b, 0xb08a52, 0x8e8e8e, 0x2a1d14];
/* Silhouettes réalistes (03/12/2026, « apparences réalistes des passagers et de l'équipage ») : formes arrondies (buste,
   épaules, cou, tête ovale, yeux, cheveux en calotte ou longs, deux bras, deux jambes, mains, chaussures), éclairées par la
   lumière de la scène ; teintes de peau, de cheveux et de vêtements variées. Équipage : uniforme bleu marine, foulard rouge.
   PERSON(list, g) : list = [{x, y (assise), z, k ('m','f','cm','cf','cn','n'), pose ('assis'|'debout'), dir (+1 regarde vers
   l'arrière), cl (vêtement), crew}], instanciation groupée (une seule passe de dessin par partie du corps). */
function PERSON(list, g){
  var N = list.length, G = new THREE.Group();
  if (!N) return G;
  var MAT = function(){ return new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x262626 }); };
  var geo = {
    cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12), cylT: new THREE.CylinderGeometry(0.5, 0.42, 1, 14),
    sph: new THREE.SphereGeometry(0.5, 22, 16), cap: new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), box: new THREE.BoxGeometry(1, 1, 1)
  };
  /* détails ajoutés le 06/12/2026 (« ON AUGMENTE LES DETAILS DES VISAGES ET CORPS ») : menton, oreilles, nez, bouche, sourcils, blanc
     des yeux et pupilles, lunettes pour certains passagers, bassin, ceinture, col de chemise, cravate (équipage masculin et pilotes),
     épaulettes dorées des pilotes, coudes, genoux et pouces. Toujours des silhouettes génériques, sans visage de personne réelle. */
  var parts = {}, cnt = { torso:1, shoulder:1, neck:1, head:1, jaw:1, ear:2, nose:1, mouth:1, brow:2, white:2, eye:2, lens:2, hair:1, hairL:1, scarf:1, collar:2, tie:1, epaul:2,
    pelvis:1, belt:1, thigh:2, knee:2, shin:2, shoe:2, uarm:2, elbow:2, farm:2, hand:2, thumb:2 };
  var G2 = { torso:'cylT', shoulder:'sph', neck:'cyl', head:'sph', jaw:'sph', ear:'sph', nose:'sph', mouth:'box', brow:'box', white:'sph', eye:'sph', lens:'box', hair:'cap', hairL:'sph',
    scarf:'box', collar:'box', tie:'box', epaul:'box', pelvis:'sph', belt:'cyl', thigh:'cyl', knee:'sph', shin:'cyl', shoe:'box', uarm:'cyl', elbow:'sph', farm:'cyl', hand:'sph', thumb:'sph' };
  Object.keys(cnt).forEach(function(k){ var m = new THREE.InstancedMesh(geo[G2[k]], MAT(), N * cnt[k]); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * cnt[k] * 3), 3); m.frustumCulled = false; parts[k] = m; G.add(m); });
  var mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sv = new THREE.Vector3(), c = new THREE.Color(), idx = {};
  Object.keys(cnt).forEach(function(k){ idx[k] = 0; });
  function put(k, x, y, z, sx, sy, sz, col, rx, ry, rz){ e.set(rx || 0, ry || 0, rz || 0); q.setFromEuler(e); v.set(x, y, z); sv.set(sx, sy, sz); mx.compose(v, q, sv); var i = idx[k]++; parts[k].setMatrixAt(i, mx); c.setHex(col); parts[k].setColorAt(i, c); }
  function hide(k){ put(k, 0, -999, 0, 0.0001, 0.0001, 0.0001, 0); }
  var seed = 9871, rnd = function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  list.forEach(function(p){
    var child = (p.k || 'm').charAt(0) === 'c', fem = p.k === 'f' || p.k === 'cf', sc = child ? 0.7 : (fem ? 0.95 : 1), d = p.dir || -1;   // d = −1 : regarde vers l'avant (−z)
    var sk = p.skin || SKIN[Math.floor(rnd() * SKIN.length)], hr = p.hairc || HAIR[Math.floor(rnd() * HAIR.length)], cl = p.cl || CLOTH[Math.floor(rnd() * CLOTH.length)];
    var pant = p.crew ? 0x1b2a49 : [0x2b3440, 0x23262b, 0x3b4a5e, 0x54483a][Math.floor(rnd() * 4)], shoe = 0x15171a, sh = (fem ? 0.36 : 0.42) * sc, x = p.x, z = p.z;
    var stand = p.pose === 'debout', yh = stand ? p.y + 0.86 * sc : p.y;    // y = hauteur de l'assise (ou du sol pour « debout »)
    // buste, épaules, cou, tête
    if (p.pilot) cl = 0xf4f6f8;   // pilotes en chemise blanche
    put('torso', x, yh + 0.3 * sc, z, sh, 0.56 * sc, 0.24 * sc, cl);
    put('shoulder', x, yh + 0.55 * sc, z, sh * 1.05, 0.12 * sc, 0.24 * sc, cl);
    put('neck', x, yh + 0.65 * sc, z, 0.09 * sc, 0.1 * sc, 0.09 * sc, sk);
    var hy = yh + 0.79 * sc;
    put('head', x, hy, z, 0.18 * sc, 0.235 * sc, 0.2 * sc, sk);
    put('jaw', x, hy - 0.06 * sc, z + d * 0.012 * sc, 0.15 * sc, 0.13 * sc, 0.17 * sc, sk);                              // menton et mâchoire
    var c2 = new THREE.Color(sk).multiplyScalar(0.9).getHex(), lip = fem ? 0xa8505a : new THREE.Color(sk).multiplyScalar(0.72).getHex(), brow = p.k === 'n' || p.k === 'cn' ? 0x6d7278 : hr;
    put('nose', x, hy - 0.01 * sc, z + d * 0.1 * sc, 0.024 * sc, 0.043 * sc, 0.032 * sc, c2);
    put('mouth', x, hy - 0.058 * sc, z + d * 0.094 * sc, 0.038 * sc, 0.009 * sc, 0.01 * sc, lip);
    [-1, 1].forEach(function(s2){
      put('ear', x + s2 * 0.09 * sc, hy - 0.005 * sc, z, 0.02 * sc, 0.05 * sc, 0.035 * sc, c2);
      put('white', x + s2 * 0.038 * sc, hy + 0.02 * sc, z + d * 0.088 * sc, 0.034 * sc, 0.022 * sc, 0.014 * sc, 0xf1efe8);
      put('eye', x + s2 * 0.038 * sc, hy + 0.02 * sc, z + d * 0.095 * sc, 0.016 * sc, 0.017 * sc, 0.008 * sc, rnd() < 0.3 ? 0x2f5d7a : 0x2a1a10);   // iris
      put('brow', x + s2 * 0.04 * sc, hy + 0.047 * sc, z + d * 0.094 * sc, 0.045 * sc, 0.009 * sc, 0.012 * sc, brow, 0, 0, -s2 * 0.12);
    });
    if (!p.crew && !child && rnd() < 0.22) [-1, 1].forEach(function(s2){ put('lens', x + s2 * 0.04 * sc, hy + 0.02 * sc, z + d * 0.106 * sc, 0.048 * sc, 0.032 * sc, 0.004, 0x1d2329); });   // lunettes
    else { hide('lens'); hide('lens'); }
    if (p.k === 'n' || p.k === 'cn') put('hair', x, hy + 0.035 * sc, z - d * 0.01, 0.205 * sc, 0.2 * sc, 0.215 * sc, 0x8a8f96);          // bonnet gris (silhouette neutre)
    else put('hair', x, hy + 0.025 * sc, z - d * 0.012, 0.195 * sc, 0.21 * sc, 0.212 * sc, hr, d < 0 ? 0.18 : -0.18);
    if (fem) put('hairL', x, hy - 0.1 * sc, z - d * 0.07 * sc, 0.2 * sc, 0.34 * sc, 0.1 * sc, hr); else hide('hairL');
    if (p.crew && fem && !p.pilot) put('scarf', x, yh + 0.6 * sc, z + d * 0.11 * sc, 0.1 * sc, 0.07 * sc, 0.03, 0xb3122e); else hide('scarf');
    // col de chemise (équipage, pilotes, une partie des passagers), cravate (pilotes et équipage masculin), épaulettes (pilotes)
    var shirt = p.pilot ? 0xf4f6f8 : 0xe9edf2, tie = (p.crew && !fem) || p.pilot;
    if (p.crew || p.pilot || rnd() < 0.35) [-1, 1].forEach(function(s2){ put('collar', x + s2 * 0.035 * sc, yh + 0.63 * sc, z + d * 0.112 * sc, 0.055 * sc, 0.03 * sc, 0.012, shirt, 0, 0, s2 * 0.55); });   // pointes du col
    else { hide('collar'); hide('collar'); }
    if (tie) put('tie', x, yh + 0.43 * sc, z + d * 0.125 * sc, 0.035 * sc, 0.26 * sc, 0.012, p.pilot ? 0x14181f : 0x1b2a49); else hide('tie');
    if (p.pilot) [-1, 1].forEach(function(s2){ put('epaul', x + s2 * sh * 0.36, yh + 0.61 * sc, z, 0.1 * sc, 0.014, 0.06 * sc, 0xd4af37); });
    else { hide('epaul'); hide('epaul'); }
    // bassin et ceinture
    put('pelvis', x, yh + 0.03 * sc, z + (stand ? 0 : d * 0.04 * sc), sh * 0.95, 0.17 * sc, 0.24 * sc, pant);
    if (!fem || p.crew) put('belt', x, yh + 0.07 * sc, z, sh * 0.9, 0.035 * sc, 0.245 * sc, 0x24201c); else hide('belt');
    // bras : le long du buste, avant-bras vers l'avant (accoudoirs) ou le long du corps (debout)
    [-1, 1].forEach(function(s){
      var ax = x + s * (sh / 2 + 0.035 * sc);
      put('uarm', ax, yh + 0.38 * sc, z, 0.075 * sc, 0.3 * sc, 0.075 * sc, cl);
      put('elbow', ax, yh + 0.24 * sc, z, 0.072 * sc, 0.072 * sc, 0.072 * sc, cl);
      if (stand) { put('farm', ax, yh + 0.1 * sc, z, 0.065 * sc, 0.27 * sc, 0.065 * sc, cl); put('hand', ax, yh - 0.06 * sc, z, 0.07 * sc, 0.09 * sc, 0.06 * sc, sk); put('thumb', ax - s * 0.01, yh - 0.04 * sc, z + d * 0.03 * sc, 0.025 * sc, 0.045 * sc, 0.025 * sc, sk); }
      else { put('farm', ax, yh + 0.22 * sc, z + d * 0.14 * sc, 0.065 * sc, 0.28 * sc, 0.065 * sc, cl, Math.PI / 2); put('hand', ax, yh + 0.22 * sc, z + d * 0.3 * sc, 0.07 * sc, 0.05 * sc, 0.09 * sc, sk); put('thumb', ax - s * 0.03 * sc, yh + 0.235 * sc, z + d * 0.28 * sc, 0.025 * sc, 0.025 * sc, 0.045 * sc, sk); }
      var lx = x + s * sh * 0.24;
      if (stand) { put('thigh', lx, yh - 0.2 * sc, z, 0.13 * sc, 0.44 * sc, 0.13 * sc, pant); put('knee', lx, yh - 0.41 * sc, z, 0.11 * sc, 0.1 * sc, 0.11 * sc, pant); put('shin', lx, yh - 0.62 * sc, z, 0.1 * sc, 0.44 * sc, 0.1 * sc, pant);
        put('shoe', lx, p.y + 0.04, z + d * 0.05, 0.1 * sc, 0.07, 0.25 * sc, shoe); }
      else { put('thigh', lx, yh + 0.02 * sc, z + d * 0.2 * sc, 0.135 * sc, 0.42 * sc, 0.135 * sc, fem && !p.crew && rnd() < 0.3 ? cl : pant, Math.PI / 2);
        put('knee', lx, yh + 0.02 * sc, z + d * 0.4 * sc, 0.125 * sc, 0.12 * sc, 0.125 * sc, pant);
        put('shin', lx, yh - 0.2 * sc, z + d * 0.4 * sc, 0.105 * sc, 0.42 * sc, 0.105 * sc, pant);
        put('shoe', lx, yh - 0.42 * sc, z + d * 0.46 * sc, 0.1 * sc, 0.07, 0.24 * sc, shoe); }
    });
  });
  Object.keys(parts).forEach(function(k){ var m = parts[k]; m.count = idx[k]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
  if (g) g.add(G);
  return G;
}
window.__PS_PERSON__ = PERSON;
function people(k, seats, floor, g){
  if (CB.people && CB.people.parent) CB.people.parent.remove(CB.people);
  var L = paxList(), by = {}; seats.forEach(function(s){ if (s.id) by[s.id] = s; });
  var list = L.filter(function(p){ return p.s && by[p.s]; }).map(function(p){ return { s:by[p.s], k:sexe(p.n), n:p.n, id:p.s }; });
  CB.list = list; var skip = CB.skip || {};
  CB.count = list.length; CB.stats = { m:0, f:0, c:0, n:0 };
  var hid = window.__PS_BOARDING__ && __PS_BOARDING__.hidden;   /* 17/12 : pendant l'embarquement, seuls les passagers déjà assis sont à leur place */
  var pl = list.filter(function(p){ var child = p.k.charAt(0) === 'c'; CB.stats[child ? 'c' : p.k === 'n' ? 'n' : p.k]++; return !skip[p.id] && !(hid && hid(p.id)); }).map(function(p){
    return { x: p.s.x, y: floor + 0.5, z: p.s.z + 0.1, k: p.k, pose: 'assis', dir: -1 }; });
  // équipage de cabine : debout dans les offices avant et arrière, tourné vers la cabine
  try { var C = CABIN.cam && CABIN.cam(); if (C && C.w) { var off = C.w / 4;
    pl.push({ x: (C.x != null ? C.x : -off) + 0.85, y: floor, z: C.zmin + 0.25, k: 'f', pose: 'debout', dir: 1, crew: true, cl: 0x1b2a49, hairc: 0x2a1d14 });   /* 14/12 : à côté de l'allée (elle bouchait l'accès à la porte du poste) */
    if (!(C.zmax - C.zmin < 4)) pl.push({ x: off, y: floor, z: C.zmax + 0.2, k: 'm', pose: 'debout', dir: -1, crew: true, cl: 0x1b2a49, hairc: 0x1c1714 }); } } catch (e) {}
  var P = PERSON(pl, g); P.name = 'passagers'; CB.people = P;
}
/* détails de la cabine (06/12/2026, « ON AUGMENTE LES DETAILS 3D … INTÉRIEUR ») : housses d'appui-tête, écrans de divertissement
   et poches au dos des sièges (avions de ligne), balisage lumineux du sol le long de l'allée. Placés d'après les cotes des sièges
   du simulateur (dossier à z + 0,29 m, appui-tête à 1,31 m du plancher). */
function seatDetails(k, seats, floor, g){
  if (CB.det && CB.det.parent) CB.det.parent.remove(CB.det);
  var G = new THREE.Group(); G.name = 'details-cabine'; CB.det = G; g.add(G);
  var S2 = seats.filter(function(x){ return x.cls !== 'CREW'; }), N = S2.length; if (!N) return;
  var big = !/lj60|c172|r44|h125|s76/.test(k), mx = new THREE.Matrix4();
  function inst(geo, mat, n){ var m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; G.add(m); return m; }
  var cover = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xf4f4f0 }), N);
  var scr = big ? inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0x3f86c4 }), N) : null;
  var bez = big ? inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x15181c }), N) : null;
  var poc = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x30353b }), N);
  S2.forEach(function(st, i){ var w = (st.sw || 0.46) * 0.92;
    mx.makeScale(w * 0.72, 0.15, 0.012); mx.setPosition(st.x, floor + 1.3, st.z + 0.272); cover.setMatrixAt(i, mx);
    if (big) { mx.makeScale(0.25, 0.17, 0.012); mx.setPosition(st.x, floor + 1.05, st.z + 0.358); bez.setMatrixAt(i, mx);
      mx.makeScale(0.22, 0.14, 0.006); mx.setPosition(st.x, floor + 1.05, st.z + 0.366); scr.setMatrixAt(i, mx); }
    mx.makeScale(w * 0.7, 0.2, 0.02); mx.setPosition(st.x, floor + 0.66, st.z + 0.36); poc.setMatrixAt(i, mx); });
  [cover, scr, bez, poc].forEach(function(m){ if (m) m.instanceMatrix.needsUpdate = true; });
  // balisage du sol (chemin lumineux vers les issues) : petites lampes le long de l'allée
  try { var C = CABIN.cam && CABIN.cam(); if (C && big) { var ax = C.x || 0, L0 = C.zmin, L1 = C.zmax, n = Math.max(2, Math.floor((L1 - L0) / 0.9));
    var lamp = inst(new THREE.BoxGeometry(0.04, 0.012, 0.12), new THREE.MeshBasicMaterial({ color: 0xfff1b8 }), n * 2);
    for (var j = 0; j < n; j++) [-1, 1].forEach(function(u, q){ mx.makeTranslation(ax + u * 0.27, floor + 0.012, L0 + (L1 - L0) * j / (n - 1)); lamp.setMatrixAt(j * 2 + q, mx); });
    lamp.instanceMatrix.needsUpdate = true; } } catch (e) {}
}
/* R3DI : passagers assis articulés (Universal Base Characters) aux sièges les plus proches de la caméra, même sexe et même siège que
   le plan de cabine ; les autres sièges gardent la silhouette légère (performances). Vue « Cabine » seulement. */
CB.art = {}; CB.skip = {};
function seatedTick(){ try { var HU = window.__PS_HUMAN__, S2 = CB.seats; if (!S2 || !CB.list) return;
  var on = typeof view !== 'undefined' && view === 'cab'; if (!on) { if (Object.keys(CB.art).length) { clearArt(); people(S2.k, S2.seats, S2.floor, S2.g); } return; }
  if (!HU) return; if (!HU.ready()) { HU.load(); return; }
  var g = S2.g, cp = g.worldToLocal(camera.position.clone()), K = HU.LOWMEM ? 10 : 24;
  var hid2 = window.__PS_BOARDING__ && __PS_BOARDING__.hidden, near = CB.list.filter(function(p){ return !(hid2 && hid2(p.id)); }).sort(function(a, b){ return Math.hypot(a.s.x - cp.x, a.s.z - cp.z) - Math.hypot(b.s.x - cp.x, b.s.z - cp.z); }).slice(0, K);
  var want = {}; near.forEach(function(p){ want[p.id] = p; }); var changed = false;
  Object.keys(CB.art).forEach(function(id){ if (!want[id]) { var a = CB.art[id]; g.remove(a.obj); HU.drop(a); delete CB.art[id]; changed = true; } });
  near.forEach(function(p){ if (CB.art[p.id]) return; var ch = p.k.charAt(0) === 'c', h = HU.make({ sex: (p.k === 'f' || p.k === 'cf') ? 'f' : 'm', child: ch, seed: (function(t){ var x = 7; for (var i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) % 100003; return x / 100003; })(p.n + '|' + p.id) });
    if (!h) return; h.play(['Sitting_Idle_Loop', 'Sitting_Idle_Loop', 'Sitting_Talking_Loop', 'Sitting_Nodding_Loop'][p.n.length % 4], 0); h.obj.position.set(p.s.x, S2.floor + (CB.sitDy || 0), p.s.z + (CB.sitDz != null ? CB.sitDz : 0)); h.obj.rotation.y = CB.sitRy != null ? CB.sitRy : Math.PI;   /* 14/12 : face à l'avant, sur l'assise (ils regardaient le dossier) */ h.obj.userData.seat = p.id; h.obj.userData.nom = p.n; g.add(h.obj); CB.art[p.id] = h; changed = true; });
  if (changed) { CB.skip = {}; Object.keys(CB.art).forEach(function(id){ CB.skip[id] = 1; }); people(S2.k, S2.seats, S2.floor, S2.g); }
} catch (e) { console.warn('cabine R3DI', e); } }
function clearArt(){ var HU = window.__PS_HUMAN__, g = CB.seats && CB.seats.g; Object.keys(CB.art).forEach(function(id){ var a = CB.art[id]; if (g) g.remove(a.obj); if (HU) HU.drop(a); }); CB.art = {}; CB.skip = {}; }
setInterval(seatedTick, 1200);
CB.seatedTick = seatedTick;
CB.rebuild = function(){ if (CB.seats) people(CB.seats.k, CB.seats.seats, CB.seats.floor, CB.seats.g); };   /* 17/12 : embarquement (cabembarq.ts) */
window.__CAB_ONBUILD__ = function(k, seats, floor, g){ try { seatDetails(k, seats, floor, g); } catch (e) { console.warn('cabine', e); } try { people(k, seats, floor, g); CB.seats = { k:k, seats:seats, floor:floor, g:g }; CB.sig = k + '|' + (window.PAXOF ? PAXOF(k) : ''); } catch (e) { console.warn('passagers', e); } };
// le manifeste a changé (liste nominative, sièges) : on replace les passagers
setInterval(function(){ try { if (typeof view === 'undefined' || view !== 'cab' || !CB.seats || CB.seats.k !== ACK) return;
  var sig = ACK + '|' + (window.PAXOF ? PAXOF(ACK) : ''); if (sig !== CB.sig){ CB.sig = sig; people(CB.seats.k, CB.seats.seats, CB.seats.floor, CB.seats.g); } } catch (e) {} }, 2000);

/* ---------- 2. parcours de toute la longueur ---------- */
var css = document.createElement('style');
css.textContent = '#cabnav[hidden]{display:none!important}#cabnav .h2{display:flex;gap:6px}#cabnav .h2 button{width:auto;min-width:46px;padding:0 10px;font:700 14px "Barlow Condensed",sans-serif;letter-spacing:.04em}' +
  '#cabnav .where{max-width:150px;text-align:center;color:#e8eef2!important;font-size:12px!important}#cabnav .pax{max-width:150px;text-align:center}' +
  /* 14/12 (capture téléphone : boutons Avant / Arrière cachés sous le panneau d'étape) : commandes de cabine au-dessus de tout ; sur téléphone en haut à droite */
  '#cabnav{z-index:78!important}#cabnav .h2 button[data-door]{border-color:#e0b34a;color:#ffd77a}' +
  '@media (max-width:760px){#cabnav{top:calc(150px + env(safe-area-inset-top))!important;bottom:auto!important;right:8px!important;flex-direction:column}#cabnav>button{width:40px!important;height:40px!important}#cabnav .h2{flex-wrap:wrap;justify-content:flex-end;max-width:190px}#cabnav .h2 button{min-height:40px}#cabnav .pax,#cabnav .csrc{display:none}}';
document.head.appendChild(css);
var anim = null;
function cam(){ try { return CABIN.cam(); } catch (e) { return null; } }
function rowsOf(C){ return (C && C.rows || []).map(function(r){ return r.z; }); }
function stepTo(dir){   // dir = +1 vers l'avant (cockpit), −1 vers l'arrière
  var C = cam(); if (!C || !CABIN.setPos) return; var p = CABIN.pos(); if (p == null) p = C.z;
  var stops = [C.zmin].concat(rowsOf(C).map(function(z){ return z - 0.05; }), [C.zmax]).sort(function(a, b){ return a - b; });
  var tgt = null;
  if (dir > 0){ for (var i = stops.length - 1; i >= 0; i--) if (stops[i] < p - 0.05){ tgt = stops[i]; break; } }
  else { for (var j = 0; j < stops.length; j++) if (stops[j] > p + 0.05){ tgt = stops[j]; break; } }
  if (tgt == null) return; var a = p, t0 = performance.now();
  if (anim) cancelAnimationFrame(anim);
  (function f(){ var k = Math.min(1, (performance.now() - t0) / 260); CABIN.setPos(a + (tgt - a) * (1 - Math.pow(1 - k, 3))); if (k < 1) anim = requestAnimationFrame(f); })();
}
CB.stepTo = stepTo;
function where(){ var C = cam(); if (!C) return ''; var p = CABIN.pos(); if (p == null) return '';
  var rows = C.rows || []; if (!rows.length) return 'cabine';
  if (p < rows[0].z - 0.5) return 'office avant';
  if (p > rows[rows.length - 1].z + 0.6) return 'office arrière';
  var best = rows[0]; rows.forEach(function(r){ if (Math.abs(r.z - p) < Math.abs(best.z - p)) best = r; });
  var cl = { J:'affaires', W:'premium', Y:'économique', C:'cabine', P:'cabine' }[best.cls] || '';
  return 'rang ' + best.r + (cl ? ' · ' + cl : ''); }
function extend(){ var C = cam(); if (!C || C.__ext || !C.back) return; C.__ext = 1;
  var rows = C.rows || []; if (rows.length){ C.zmin = Math.min(C.zmin, rows[0].z - 1.6); C.zmax = Math.max(C.zmax, rows[rows.length - 1].z + 1.6); } }
function ui(){
  var n = document.getElementById('cabnav'); if (!n || n.hidden){ return; }
  extend();
  if (!n.querySelector('.h2')){
    var h = document.createElement('div'); h.className = 'h2';
    h.innerHTML = '<button type="button" data-s="1" title="Avancer d\'un rang vers le poste de pilotage">‹ Avant</button><button type="button" data-s="-1" title="Reculer d\'un rang vers l\'arrière">Arrière ›</button><button type="button" data-turn title="Se retourner">⟲</button><button type="button" data-door title="Aller jusqu\'à la porte du poste, l\'ouvrir et entrer dans le poste de pilotage">🚪 Poste</button>';
    n.appendChild(h);
    h.querySelectorAll('[data-s]').forEach(function(b){ var d = +b.dataset.s, hold = null;
      b.addEventListener('click', function(){ stepTo(d); });
      b.addEventListener('pointerdown', function(){ hold = setTimeout(function(){ /* vers l'avant = z décroissant */ window.CAB_MV = -d; }, 380); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(t){ b.addEventListener(t, function(){ clearTimeout(hold); window.CAB_MV = 0; }); }); });
    h.querySelector('[data-turn]').onclick = function(){ var C = cam(); if (C){ C.back = !C.back; } };
    h.querySelector('[data-door]').onclick = function(){ cockpitDoor(); };
    var w = document.createElement('span'); w.className = 'where'; n.appendChild(w);
    var px = document.createElement('span'); px.className = 'pax'; n.appendChild(px);
  }
  n.querySelector('.where').textContent = '📍 ' + where();
  var s = CB.stats; n.querySelector('.pax').textContent = CB.count ? CB.count + ' passagers : ' + s.m + ' H · ' + s.f + ' F · ' + s.c + ' enf.' + (s.n ? ' · ' + s.n + ' ?' : '') : 'manifeste : aucun passager nommé';
}
setInterval(ui, 400);
/* 14/12/2026 17:06 (« un bouton pour ouvrir la porte du cockpit afin d'y entrer ») : porte du poste sur la cloison avant de la cabine ;
   « 🚪 Poste » : on remonte l'allée jusqu'à la porte, on se tourne vers l'avant, la porte s'ouvre (bruit de porte), puis vue Cockpit.
   Porte [SIMULÉ] : 0,80 × 1,95 m, gris clair, hublot de contrôle ; refermée en revenant en cabine. */
var DOOR = null;
function wallZ(S2, C){ try { var g = S2.g, z1 = C.rows && C.rows.length ? C.rows[0].z + 0.3 : C.zmin + 1.5, o = g.localToWorld(new THREE.Vector3(C.x || 0, S2.floor + 1.5, z1)),
    t = g.localToWorld(new THREE.Vector3(C.x || 0, S2.floor + 1.5, z1 - 6)), dir = t.sub(o).normalize(), rc = new THREE.Raycaster(o, dir, 0.05, 7), obst = [], seen = {};
    var hits = rc.intersectObjects(g.children, true).filter(function(h){ var p = h.object; while (p) { if (p.name === 'ps-porte-poste' || p.name === 'ps-cloison-poste') return false; p = p.parent; } return h.object.visible && h.object.isMesh; });
    for (var k = 0; k < hits.length; k++) { var ob = hits[k].object, w = 0; try { ob.geometry.computeBoundingBox(); var bb = ob.geometry.boundingBox; w = (bb.max.x - bb.min.x) * ob.scale.x; } catch (e) {}
      if (w >= (C.w || 4) * 0.75) return { z: z1 - hits[k].distance, obst: obst };   /* cloison pleine largeur */
      if (!seen[ob.uuid]) { seen[ob.uuid] = 1; obst.push(ob); } }   /* office, rideau… entre l'allée et la cloison */
    return hits.length ? { z: z1 - hits[hits.length - 1].distance, obst: obst.slice(0, -1) } : null; } catch (e) { return null; } }   /* cloison avant réelle du modèle de cabine */
function doorMesh(){ var S2 = CB.seats, C = cam(); if (!S2 || !C || !S2.g) return null; if (DOOR && DOOR.k === ACK && DOOR.h.parent === S2.g) return DOOR;
  var WZ = wallZ(S2, C), z0 = WZ ? WZ.z + 0.1 : (C.rows && C.rows.length ? C.rows[0].z - 1.6 : C.zmin) - 0.9;
  if (DOOR && DOOR.h.parent) { DOOR.h.parent.remove(DOOR.h); if (DOOR.fr.parent) DOOR.fr.parent.remove(DOOR.fr); }
  var ax = C.x || 0;   /* face à l'allée où se tient l'élève (deux allées sur les gros porteurs) */
  var h = new THREE.Group(); h.name = 'ps-porte-poste'; h.position.set(ax - 0.4, S2.floor, z0);
  var m = new THREE.MeshLambertMaterial({ color: 0x5b6573 }), p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.95, 0.05), m);   /* porte blindée foncée, bien visible sur la cloison claire */ p.position.set(0.4, 0.975, 0); h.add(p);
  var w = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0x223040 })); w.position.set(0.4, 1.55, -0.03); h.add(w);   // judas
  var hd = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.05), new THREE.MeshLambertMaterial({ color: 0x55595f })); hd.position.set(0.7, 1.0, 0.04); h.add(hd);   // poignée
  var fr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.04), new THREE.MeshLambertMaterial({ color: 0xe6e3dc })); fr.position.set(0.4, 1.05, -0.06); fr.material.side = THREE.DoubleSide;
  fr.position.add(h.position);
  var ct = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.08, 0.04), new THREE.MeshLambertMaterial({ color: 0x9aa3ad })); ct.position.set(0, 1.0, 0.02);   /* chambranle */
  /* cloison avant pleine largeur avec l'ouverture de la porte, et couloir sombre derrière (on ne voit plus le dehors) */
  var wm = new THREE.MeshLambertMaterial({ color: 0xe6e3dc, side: THREE.DoubleSide }), W = 7, H = 2.6, wall = new THREE.Group();
  [[-(W / 2 + 0.45) / 2 - 0.0, (W / 2 - 0.45)], [(W / 2 + 0.45) / 2, (W / 2 - 0.45)]].forEach(function(q, i){ var m2 = new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 0.45, H, 0.06), wm); m2.position.set(i ? 0.45 + (W / 2 - 0.45) / 2 : -0.45 - (W / 2 - 0.45) / 2, H / 2, 0); wall.add(m2); });
  var top = new THREE.Mesh(new THREE.BoxGeometry(0.9, H - 2.0, 0.06), wm); top.position.set(0, 2.0 + (H - 2.0) / 2, 0); wall.add(top);
  var cor = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.0), new THREE.MeshBasicMaterial({ color: 0x0e1217, side: THREE.DoubleSide })); cor.position.set(0, 1.0, -0.03); wall.add(cor);   /* passage sombre vers le poste */
  wall.name = 'ps-cloison-poste';
  var ctl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.08, 0.08), ct.material), ctr = ctl.clone(), ctt = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.08), ct.material); ctl.position.set(-0.47, 1.0, 0.03); ctr.position.set(0.47, 1.0, 0.03); ctt.position.set(0, 2.03, 0.03); wall.add(ctl); wall.add(ctr); wall.add(ctt);
  wall.position.set(ax, S2.floor, z0 - 0.04); S2.g.add(wall); fr.visible = false;
  S2.g.add(h); DOOR = { h: h, fr: wall, k: ACK, z: z0, open: 0, obst: WZ ? WZ.obst : [] }; return DOOR; }   /* cloison + porte sur charnière */
function cockpitDoor(){ var C = cam(), D = doorMesh(), S2y = CB.seats ? CB.seats.floor : 0; if (!C || !D || !CABIN.setPos) { try { setView('ck'); } catch (e) {} return; }
  /* l'équipage debout devant la porte s'écarte (masqué le temps du passage, rendu en revenant en cabine) */
  try { var ax0 = C.x || 0, G0 = CB.seats.g, v = new THREE.Vector3(), skip = function(o){ return o === D.h || o === D.fr; };
    (function walk(o){ o.children.slice().forEach(function(c){ if (skip(c) || !c.visible) return; if (c.isGroup || c.type === 'Object3D') { c.getWorldPosition(v); G0.worldToLocal(v);
        if (Math.abs(v.z - (D.z + 0.8)) < 1.4 && Math.abs(v.x - ax0) < 0.8 && v.y < S2y + 2.2 && v.y > S2y - 0.5 && c.children.length && c !== G0) { c.visible = false; (D.hid = D.hid || []).push(c); return; } }
      else if (c.isMesh || c.isSkinnedMesh) { c.getWorldPosition(v); G0.worldToLocal(v); if (Math.abs(v.z - (D.z + 0.8)) < 1.2 && Math.abs(v.x - ax0) < 0.6 && v.y < S2y + 2.1 && v.y > S2y + 0.05) { c.visible = false; (D.hid = D.hid || []).push(c); return; } }   /* silhouettes faites de pièces posées à l'origine du groupe */
      walk(c); }); })(CABIN.G || G0); } catch (e) {}
  D.busy = true; (D.obst || []).forEach(function(o){ if (o.visible) { o.visible = false; (D.hid = D.hid || []).push(o); } });   /* on contourne l'office avant */
  C.back = false; var a = CABIN.pos(), tgt = D.z + 1.35, t0 = performance.now(), dur = Math.min(9000, Math.abs(a - tgt) * 480 + 400); if (anim) cancelAnimationFrame(anim);   /* au pas (≈ 2 m/s) */
  (function f(){ var k = Math.min(1, (performance.now() - t0) / dur); CABIN.setPos(a + (tgt - a) * (1 - Math.pow(1 - k, 3)));
    if (k < 1) { anim = requestAnimationFrame(f); return; }
    setTimeout(function(){ try { if (typeof door === 'function') door('ck'); } catch (e) {}
    var t1 = performance.now(); (function o(){ var q = Math.min(1, (performance.now() - t1) / 1600); D.h.rotation.y = 1.75 * (1 - Math.pow(1 - q, 2));   /* s'ouvre vers le poste */ D.open = q;
      if (q < 1) requestAnimationFrame(o); else setTimeout(function(){ D.busy = false; try { setView('ck'); } catch (e) {} }, 900); })(); }, 600); })(); }   /* arrêt devant la porte, ouverture, puis on entre */
setInterval(function(){ try { if (typeof view === 'undefined') return; if (view === 'cab') { doorMesh(); if (DOOR && DOOR.open && !DOOR.busy) { DOOR.h.rotation.y = 0; DOOR.open = 0; }   /* 17/12 : retour en cabine avant le relevé suivant : la porte se referme quand même */
      if (DOOR && DOOR.hid && !DOOR.open && !DOOR.busy) { DOOR.hid.forEach(function(o){ o.visible = true; }); DOOR.hid = null; } } else if (DOOR && DOOR.open) { DOOR.h.rotation.y = 0; DOOR.open = 0; } } catch (e) {} }, 1000);
CB.cockpitDoor = cockpitDoor; CB.door = function(){ return DOOR; };
/* 17/12 13:08 (capture mobile de l'auteur) : flèches « allée » et cote de cabine encore affichées en vue extérieure : masquées hors vue Cabine */
setInterval(function(){ try { var cn = document.getElementById('cabnav'); if (cn && typeof view !== 'undefined' && view !== 'cab' && !cn.hidden) cn.hidden = true; } catch (e) {} }, 400);
// toucher le haut / le bas de la vue : un rang vers l'avant / l'arrière (sans gêner le regard à la souris : simple toucher, sans glisser)
var down = null;
addEventListener('pointerdown', function(e){ if (typeof view === 'undefined' || view !== 'cab' || e.target.tagName !== 'CANVAS') { down = null; return; } down = { x:e.clientX, y:e.clientY, t:performance.now() }; }, true);
addEventListener('pointerup', function(e){ if (!down || view !== 'cab') return; var d = down; down = null;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || performance.now() - d.t > 350) return;
  var C = cam(); if (!C) return; var top = e.clientY < innerHeight * 0.33, bot = e.clientY > innerHeight * 0.62; if (!top && !bot) return;
  var fwd = top ? !C.back : C.back; stepTo(fwd ? 1 : -1); }, true);
try { if (typeof view !== 'undefined' && view === 'cab') CABIN.build(ACK); } catch (e) {}
})();`;

export function installCabineExt(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!d || !w || !w.CABIN || !w.THREE) return false;
  if (w.__PS_CAB2__) return true;
  const s = d.createElement('script');
  s.textContent = CABINE_EXT;
  d.body.appendChild(s);
  return !!w.__PS_CAB2__;
}
