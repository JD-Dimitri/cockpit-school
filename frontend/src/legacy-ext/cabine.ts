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
    if (Number.isFinite(p.seed)) seed = 1 + Math.floor(p.seed * 2147483645);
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
  if (CB.people) { if (CB.people.parent) CB.people.parent.remove(CB.people); var geometries = new Set(), materials = new Set(); CB.people.traverse(function(o){ if (o.geometry) geometries.add(o.geometry); if (o.material) materials.add(o.material); }); geometries.forEach(function(o){ o.dispose(); }); materials.forEach(function(o){ o.dispose(); }); }
  var L = paxList(), by = {}; seats.forEach(function(s){ if (s.id) by[s.id] = s; });
  var used = Object.create(null); var list = L.filter(function(p){ if (!p.s || !by[p.s] || used[p.s]) return false; used[p.s] = true; return true; }).map(function(p){ return { s:by[p.s], k:sexe(p.n), n:p.n, id:p.s }; });
  CB.list = list; var skip = CB.skip || {};
  CB.count = list.length; CB.stats = { m:0, f:0, c:0, n:0 };
  var hid = window.__PS_BOARDING__ && __PS_BOARDING__.hidden;   /* 17/12 : pendant l'embarquement, seuls les passagers déjà assis sont à leur place */
  var pl = list.filter(function(p){ var child = p.k.charAt(0) === 'c'; CB.stats[child ? 'c' : p.k === 'n' ? 'n' : p.k]++; return !skip[p.id] && !(hid && hid(p.id)); }).map(function(p){
    return { x: p.s.x, y: floor + 0.5 - (window.__PS_GEO__ ? __PS_GEO__.drop(k) : 0), z: p.s.z + 0.1, k: p.k, seed: seedOf(p.n + '|' + p.id), pose: 'assis', dir: -1 }; });
  // Pas de figurants anonymes dans les cloisons : l'équipage mobile appartient au système d'embarquement / service.
  var P = PERSON(pl, g); P.name = 'passagers'; CB.people = P;
}
/* détails de la cabine (06/12/2026, « ON AUGMENTE LES DETAILS 3D … INTÉRIEUR ») : housses d'appui-tête, écrans de divertissement
   et poches au dos des sièges (avions de ligne), balisage lumineux du sol le long de l'allée. Placés d'après les cotes des sièges
   du simulateur (dossier à z + 0,29 m, appui-tête à 1,31 m du plancher). */
function seatDetails(k, seats, floor, g){
  if (CB.det && CB.det.parent) CB.det.parent.remove(CB.det);
  var G = new THREE.Group(); G.name = 'details-cabine'; CB.det = G; g.add(G);
  var S2 = seats.filter(function(x){ return x.cls !== 'CREW'; }), N = S2.length; if (!N) return;
  var big = /^(a320|a350|b777)$/.test(k), mx = new THREE.Matrix4(), floor0 = floor; floor -= window.__PS_GEO__ ? __PS_GEO__.drop(k) : 0;   /* assise abaissée des petites cabines */
  function inst(geo, mat, n){ var m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; G.add(m); return m; }
  var cover = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xf4f4f0 }), N);
  var scr = big ? inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), N) : null;
  var bez = big ? inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x15181c }), N) : null;
  var poc = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x30353b }), N);
  CB.screens = scr ? { mesh:scr, seats:S2 } : null;
  S2.forEach(function(st, i){ var w = (st.sw || 0.46) * 0.92;
    mx.makeScale(w * 0.72, 0.15, 0.012); mx.setPosition(st.x, floor + 1.3, st.z + 0.272); cover.setMatrixAt(i, mx);
    if (big) { mx.makeScale(0.25, 0.17, 0.012); mx.setPosition(st.x, floor + 1.05, st.z + 0.358); bez.setMatrixAt(i, mx);
      mx.makeScale(0.22, 0.14, 0.006); mx.setPosition(st.x, floor + 1.05, st.z + 0.366); scr.setMatrixAt(i, mx); scr.setColorAt(i, new THREE.Color(0x121922)); }
    mx.makeScale(w * 0.7, 0.2, 0.02); mx.setPosition(st.x, floor + 0.66, st.z + 0.36); poc.setMatrixAt(i, mx); });
  [cover, scr, bez, poc].forEach(function(m){ if (m) m.instanceMatrix.needsUpdate = true; }); if (scr && scr.instanceColor) scr.instanceColor.needsUpdate = true;
  // balisage du sol (chemin lumineux vers les issues) : petites lampes le long de l'allée
  try { var C = CABIN.cam && CABIN.cam(); if (C && big) { var ax = C.x || 0, L0 = C.zmin, L1 = C.zmax, n = Math.max(2, Math.floor((L1 - L0) / 0.9));
    var lamp = inst(new THREE.BoxGeometry(0.04, 0.012, 0.12), new THREE.MeshBasicMaterial({ color: 0xfff1b8 }), n * 2);
    for (var j = 0; j < n; j++) [-1, 1].forEach(function(u, q){ mx.makeTranslation(ax + u * 0.27, floor0 + 0.012, L0 + (L1 - L0) * j / (n - 1)); lamp.setMatrixAt(j * 2 + q, mx); });
    lamp.instanceMatrix.needsUpdate = true; } } catch (e) {}
}
/* R3DI : passagers assis articulés (Universal Base Characters) aux sièges les plus proches de la caméra, même sexe et même siège que
   le plan de cabine ; les autres sièges gardent la silhouette légère (performances). Vue « Cabine » seulement. */
CB.art = {}; CB.skip = {};
function seedOf(t){ var x = 7; for (var i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) % 100003; return x / 100003; }
// Profil et rythme indépendants de la caméra et des changements de niveau de détail.
function cabinActivity(seed, clock, night, cruise){
  if (emergency()) return 'securite';   /* accident simulé : aucune activité de routine */
  if (!cruise) return 'attache';
  var period = 180000 + Math.floor(seed * 300000), bucket = Math.floor((clock + seed * 600000) / period);
  var r = seedOf(String(seed) + '|' + bucket + '|activite');
  if (r < (night ? 0.48 : 0.15)) return seed < 0.55 ? 'couverture' : 'repos';
  if (r < (night ? 0.72 : 0.52)) return 'video';
  if (r < 0.82) return 'discussion';
  return 'calme';
}
function emergency(){ try { return !!(window.__PS_BRACE__ || (typeof crashed !== 'undefined' && crashed)); } catch (e) { return false; } }
CB.activityFor = cabinActivity;
function updateScreens(clock){ var Q = CB.screens; if (!Q || !Q.mesh || !CB.list) return;
  var night = !!(typeof SKY !== 'undefined' && SKY.u && SKY.u.night && SKY.u.night.value > 0.35), cruise = cruiseState();
  var by = Object.create(null); CB.list.forEach(function(p){ var key = Math.round(p.s.x * 100); (by[key] || (by[key] = [])).push(p); });
  Object.keys(by).forEach(function(k){ by[k].sort(function(a,b){ return a.s.z-b.s.z; }); });
  Q.seats.forEach(function(st, i){ var row = by[Math.round(st.x * 100)] || [], p = row.find(function(p){ return p.s.z > st.z + 0.2 && p.s.z < st.z + 1.8; });
    var sd = p ? seedOf(p.n + '|' + p.id) : 0, on = p && cabinActivity(sd, clock, night, cruise) === 'video';
    var color = on ? new THREE.Color().setHSL((sd + Math.floor(clock / 1600) * 0.017) % 1, 0.45, 0.40) : new THREE.Color(0x121922);
    Q.mesh.setColorAt(i, color); });
  if (Q.mesh.instanceColor) Q.mesh.instanceColor.needsUpdate = true;
}

function cruiseState(){ try { return !S.onGround && (S.alt - elevAt(S.lat, S.lon)) / FT > 10000; } catch (e) { return false; } }
function setActivity(h, p, S2, clock){
  var sd = seedOf(p.n + '|' + p.id), night = !!(typeof SKY !== 'undefined' && SKY.u && SKY.u.night && SKY.u.night.value > 0.35);
  var a = cabinActivity(sd, clock, night, cruiseState());
  if (h.activity === a) return;
  h.activity = a; h.obj.userData.activity = a; h.brace = a === 'securite';   /* position de sécurité : buste penché, mains vers le siège de devant (corps.ts) */
  h.play(a === 'calme' && sd > 0.6 ? 'Sitting_Nodding_Loop' : 'Sitting_Idle_Loop', 0.5);
  h.obj.userData.sleep = a === 'repos' || a === 'couverture';
  h.mixer.timeScale = a === 'securite' ? 0 : a === 'repos' || a === 'couverture' ? 0.45 + sd * 0.2 : 0.8 + sd * 0.35;
  if (h.blanket) h.blanket.visible = a === 'couverture';
}
function seatAnchor(h, p, S2){
  // Recaler le bassin dans le repère du siège après évaluation de la pose assise.
  h.obj.rotation.y = Math.PI; h.obj.position.set(p.s.x, S2.floor, p.s.z);
  h.mixer.update(0); h.obj.updateMatrixWorld(true);
  var hip = null; h.obj.traverse(function(o){ if (!hip && o.isBone && /^(pelvis|hips)$/i.test(o.name)) hip = o; });
  if (!hip) return false;
  var v = hip.getWorldPosition(new THREE.Vector3()), target = new THREE.Vector3(p.s.x, S2.floor + 0.60 - (window.__PS_GEO__ && S2.k ? __PS_GEO__.drop(S2.k) : 0), p.s.z + 0.06);
  var delta = target.sub(v); if (!Number.isFinite(delta.length()) || delta.length() > 0.85) return false;
  h.obj.position.add(delta); h.obj.updateMatrixWorld(true); return true;
}
CB.seatAnchor = seatAnchor;
function seatedTick(){ try { var HU = window.__PS_HUMAN__, S2 = CB.seats; if (!S2 || !CB.list) return;
  var on = typeof view !== 'undefined' && view === 'cab'; if (!on) { if (Object.keys(CB.art).length) { clearArt(); people(S2.k, S2.seats, S2.floor, S2.g); } return; }
  if (!HU) return; if (!HU.ready()) { HU.load(); return; }
  var g = S2.g, cp = g.worldToLocal(camera.position.clone()), K = HU.LOWMEM ? 10 : 24, clock = typeof simMs === 'number' ? simMs : 0;
  var hid2 = window.__PS_BOARDING__ && __PS_BOARDING__.hidden, near = CB.list.filter(function(p){ return !(hid2 && hid2(p.id)); }).sort(function(a, b){ return Math.hypot(a.s.x - cp.x, a.s.z - cp.z) - Math.hypot(b.s.x - cp.x, b.s.z - cp.z); }).slice(0, K);
  var want = {}; near.forEach(function(p){ want[p.id] = p; }); var changed = false;
  Object.keys(CB.art).forEach(function(id){ if (!want[id] || CB.art[id].obj.userData.nom !== want[id].n) { var a = CB.art[id]; dropArt(a); delete CB.art[id]; changed = true; } });
  near.forEach(function(p){ if (CB.art[p.id]) { setActivity(CB.art[p.id], p, S2, clock); return; } var ch = p.k.charAt(0) === 'c', h = HU.make({ sex: (p.k === 'f' || p.k === 'cf') ? 'f' : 'm', child: ch, seed: seedOf(p.n + '|' + p.id) });
    if (!h) return; h.play('Sitting_Idle_Loop', 0);
    if (!seatAnchor(h, p, S2)) { HU.drop(h); return; }
    h.obj.userData.seat = p.id; h.obj.userData.nom = p.n; h.obj.userData.seatFloor = S2.floor; h.lap = !/^(a320|a350|b777)$/.test(S2.k); g.add(h.obj);   /* cabine étroite : mains posées sur les cuisses (corps.ts) */
    // Couverture simple, posée sur les genoux (accessoire indépendant du corps articulé).
    if (/^(a320|a350|b777)$/.test(S2.k)) { var b = new THREE.Mesh(new THREE.BoxGeometry(Math.min(p.s.sw * 0.78, 0.36), 0.065, 0.32), new THREE.MeshLambertMaterial({ color: 0x8298b2, side: THREE.DoubleSide })); b.position.set(p.s.x, S2.floor + 0.68, p.s.z - 0.13); b.rotation.x = -0.07; g.add(b); h.blanket = b; }
    setActivity(h, p, S2, clock); CB.art[p.id] = h; changed = true; });
  updateScreens(clock);
  if (changed) { CB.skip = {}; Object.keys(CB.art).forEach(function(id){ CB.skip[id] = 1; }); people(S2.k, S2.seats, S2.floor, S2.g); }
} catch (e) { console.warn('cabine R3DI', e); } }
function dropArt(a){ if (a.obj.parent) a.obj.parent.remove(a.obj); if (a.blanket) { if (a.blanket.parent) a.blanket.parent.remove(a.blanket); a.blanket.geometry.dispose(); a.blanket.material.dispose(); } if (window.__PS_HUMAN__) __PS_HUMAN__.drop(a); }
function clearArt(){ Object.keys(CB.art).forEach(function(id){ dropArt(CB.art[id]); }); CB.art = {}; CB.skip = {}; }
// Une ronde toutes les trois heures simulées. Les phases non adaptées et la consigne ceinture suspendent les déplacements.
var patrol = { mission:null, airStart:null, lastClock:null, h:null, g:null, t:0, period:-1, z:0, done:false };
function dropPatrol(){ if (patrol.h) { if (patrol.h.obj.parent) patrol.h.obj.parent.remove(patrol.h.obj); if (window.__PS_HUMAN__) __PS_HUMAN__.drop(patrol.h); } patrol.h = null; patrol.g = null; }
function serviceAllowed(){ try { return cruiseState() && !(SYS.belts === true || SYS.belts === 'ON' || SYS.belts === 'AUTO') && !(window.__PS_BOARDING__ && __PS_BOARDING__.active); } catch (e) { return false; } }
function serviceTick(){ try {
  var clock = typeof simMs === 'number' ? simMs : 0, mission = typeof MI !== 'undefined' ? MI : null, S2 = CB.seats, now = performance.now(), dt = Math.min(0.1, Math.max(0, (now - patrol.t) / 1000)); patrol.t = now;
  if (mission !== patrol.mission || (patrol.lastClock != null && clock < patrol.lastClock - 60000)) { dropPatrol(); patrol.mission = mission; patrol.airStart = null; patrol.period = -1; patrol.done = false; }
  patrol.lastClock = clock; if (typeof S === 'undefined' || S.onGround) { dropPatrol(); patrol.airStart = null; patrol.period = -1; return; }
  if (patrol.airStart == null) patrol.airStart = clock;
  var elapsed = Math.max(0, clock - patrol.airStart), cycle = Math.floor(elapsed / 10800000), windowOpen = cycle > 0 && elapsed % 10800000 < 600000;
  if (cycle !== patrol.period) { dropPatrol(); patrol.period = cycle; patrol.done = false; }
  if (view !== 'cab' || !S2 || !/^(a320|a350|b777)$/.test(S2.k) || !serviceAllowed() || !windowOpen || patrol.done) { dropPatrol(); return; }
  var C = CABIN.cam(), HU = window.__PS_HUMAN__; if (!C || C.rows.length < 2 || !HU || !HU.ready()) return;
  var first = C.rows[0].z, last = C.rows[C.rows.length - 1].z, ax = C.x || 0;
  if (patrol.g !== S2.g) { dropPatrol(); var h = HU.make({sex:'f', crew:true, seed:0.39}); if (!h) return; h.play('Walk_Formal_Loop', 0); h.obj.rotation.y = 0; h.obj.userData.action = 'ronde PNC'; S2.g.add(h.obj); patrol.h = h; patrol.g = S2.g; patrol.z = first; patrol.dir = 1; }
  patrol.z += patrol.dir * dt * 0.8; if (patrol.z >= last) { patrol.z = last; patrol.dir = -1; } else if (patrol.z <= first && patrol.dir < 0) { patrol.done = true; dropPatrol(); return; }
  patrol.h.obj.position.set(ax, S2.floor, patrol.z); patrol.h.obj.rotation.y = patrol.dir > 0 ? 0 : Math.PI;
} catch(e){ dropPatrol(); } }
CB.patrol = patrol; CB.serviceAllowed = serviceAllowed; setInterval(serviceTick, 80);
setInterval(seatedTick, 1200);
CB.seatedTick = seatedTick;
CB.rebuild = function(){ if (CB.seats) people(CB.seats.k, CB.seats.seats, CB.seats.floor, CB.seats.g); };   /* 17/12 : embarquement (cabembarq.ts) */
window.__CAB_ONBUILD__ = function(k, seats, floor, g, d){ clearArt(); if (window.__PS_GEO__) __PS_GEO__.cabin(k, seats, floor, g, d);   /* 19/12 : coque courbe, hublots percés, coffres creux (geometrie3d.ts) */ try { seatDetails(k, seats, floor, g); } catch (e) { console.warn('cabine', e); } try { people(k, seats, floor, g); CB.seats = { k:k, seats:seats, floor:floor, g:g, dimensions:d }; CB.sig = k + '|' + (window.PAXOF ? PAXOF(k) : ''); } catch (e) { console.warn('passagers', e); } };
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
// Les bornes calculées par CABIN.build protègent la caméra des cloisons ; ne jamais les étendre.
function ui(){
  var n = document.getElementById('cabnav'); if (!n || n.hidden){ return; }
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
// Passage vers le poste : aucun masquage de maillage par proximité, aucune caméra hors cabine.
// La cloison reste opaque jusqu'au changement de vue ; le cockpit est rendu par le moteur existant.
function doorMesh(){ var S2 = CB.seats, C = cam(); if (!S2 || !C || !S2.g || !C.rows.length || (S2.dimensions && S2.dimensions.small)) return null;
  if (DOOR && DOOR.k === ACK && DOOR.h.parent === S2.g) return DOOR;
  if (DOOR && DOOR.h.parent) DOOR.h.parent.remove(DOOR.h);
  var h = new THREE.Group(); h.name = 'ps-porte-poste'; var z0 = C.rows[0].z - 1.45 + 0.04;
  h.position.set((C.x || 0) - 0.4, S2.floor, z0);
  var p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.95, 0.05), new THREE.MeshLambertMaterial({ color: 0x5b6573 })); p.position.set(0.4, 0.975, 0); h.add(p);
  var handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.05), new THREE.MeshLambertMaterial({ color: 0xc3c8ce })); handle.position.set(0.7, 1, 0.05); h.add(handle);
  S2.g.add(h); DOOR = { h:h, k:ACK, z:z0, open:0, obst:[], busy:false }; return DOOR;
}
function cockpitDoor(){ var C = cam(), D = doorMesh(); if (!C || !D || !CABIN.setPos) { try { setView('ck'); } catch (e) {} return; }
  if (D.busy) return; D.busy = true; C.back = false;
  var a = CABIN.pos(); if (!Number.isFinite(a)) a = C.z; var tgt = C.zmin, t0 = performance.now(), dur = Math.max(400, Math.min(9000, Math.abs(a - tgt) * 480));
  if (anim) cancelAnimationFrame(anim);
  function valid(){ return view === 'cab' && DOOR === D && ACK === D.k && cam() === C; }
  function reset(){ D.busy = false; D.open = 0; D.h.rotation.y = 0; }
  (function f(){ if (!valid()) { reset(); return; } var k = Math.min(1, (performance.now() - t0) / dur); CABIN.setPos(a + (tgt - a) * (1 - Math.pow(1 - k, 3)));
    if (k < 1) { anim = requestAnimationFrame(f); return; }
    try { if (typeof door === 'function') door('ck'); } catch (e) {}
    var t1 = performance.now(); (function o(){ if (!valid()) { reset(); return; } var q = Math.min(1, (performance.now() - t1) / 650); D.h.rotation.y = -1.35 * q; D.open = q;
      if (q < 1) anim = requestAnimationFrame(o); else { var hold = performance.now(); (function waitOpen(){ if (!valid()) { reset(); return; } if (performance.now()-hold < 700) { anim=requestAnimationFrame(waitOpen); return; } try { setView('ck'); } finally { reset(); } })(); } })(); })();
}
setInterval(function(){ try { if (view === 'cab') doorMesh(); } catch (e) {} }, 1000);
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
