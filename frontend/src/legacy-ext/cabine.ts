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
var CB = window.__PS_CAB2__ = { toit: { value: 1 }, people: null, sig: '' };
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
   [remplacé le 19/12/2026] épaules, cou, tête ovale, yeux, cheveux en calotte ou longs, deux bras, deux jambes, mains, chaussures), éclairées par la
   lumière de la scène ; teintes de peau, de cheveux et de vêtements variées. Équipage : uniforme bleu marine, foulard rouge.
   PERSON(list, g) : list = [{x, y (assise), z, k ('m','f','cm','cf','cn','n'), pose ('assis'|'debout'), dir (+1 regarde vers
   l'arrière), cl (vêtement), crew}], instanciation groupée (une seule passe de dessin par partie du corps). */
/* 19/12 14:02 (« le personnage grotesque géométrique est à supprimer ») : plus aucune silhouette de cylindres et de sphères. Les personnes
   éloignées sont les vrais modèles articulés, figés dans leur pose, allégés puis dessinés en série. Tant que ces modèles ne sont pas chargés,
   la place reste vide. */
var FIG = {}, hip0 = new THREE.Vector3(), attente = 0;
function uni(a){ if (!a.normalized) return 1; var r = a.array; return r instanceof Int16Array ? 1 / 32767 : r instanceof Uint16Array ? 1 / 65535 : r instanceof Int8Array ? 1 / 127 : r instanceof Uint8Array ? 1 / 255 : 1; }
/* un corps articulé → maillages fixes. Sommets regroupés par cellules (9 mm à la tête, 16 mm ailleurs) : environ cinq fois moins de triangles */
/* 29/12/2026 21:36 (auteur : « les corps traversent d'autres corps, ce qu'on doit éviter absolument »). MESURE : assis, un corps faisait 55 cm de large pour des sièges tous les 45 cm ; un voisin sur quatre était traversé.
   Bras et épaules se serrent donc dans la largeur du siège, progressivement (rien ne change au centre du corps). Même règle de près : humains.ts, uLarg. */
var SER = [0.135, 0.214]; function serrer(x){ var a = Math.abs(x), L = SER[1] - SER[0]; return a <= SER[0] ? x : Math.sign(x) * (SER[0] + L * (1 - Math.exp(-(a - SER[0]) / L))); } CB.SER = SER;
function figer(h, assis, et, graine){ var o = h.obj, fin = [], leger = [], out = fin, v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), pel = null, tete = null; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); h.mixer.update(0); o.updateMatrixWorld(true); if (window.__PS_HUMAN__.relax) __PS_HUMAN__.relax(h);
  /* posture adossée (27/12/2026) : siège fictif derrière le personnage, incliné comme le vrai */
  if (assis && et && window.__PS_SIEGES__) { var pv0 = null, gf = new THREE.Object3D(); o.traverse(function(x){ if (!pv0 && x.isBone && /^(pelvis|hips)$/i.test(x.name)) pv0 = x; }); var hp = pv0.getWorldPosition(new THREE.Vector3()); gf.rotation.y = Math.PI; gf.position.set(hp.x, hp.y - 0.60, hp.z + 0.06); gf.updateMatrixWorld(true); h.adosse = { s: { x: 0, z: 0, inc: et === 'd' ? 0.17 : et === 'i' ? 0.30 : 0.42, sw: 0.46 }, fl: 0, g: gf, pose: poseDe(graine, et === 's'), graine: graine, dort: et === 's', cote: graine > 0.5 ? 1 : -1, bras: 1 }; }
  if (window.__PS_CORPS__ && __PS_CORPS__.poser) __PS_CORPS__.poser(h); o.traverse(function(x){ if (!x.isBone) return; if (!pel && /^(pelvis|hips)$/i.test(x.name)) pel = x; if (!tete && /^head$/i.test(x.name)) tete = x; }); hip0.set(0, 0, 0); if (assis && pel) pel.getWorldPosition(hip0); else if (et === 'l' && tete) { tete.getWorldPosition(hip0); hip0.x = 0; hip0.z = 0; } out.nez = null; out.cq = null; /* repère de la tête, pour la forme du visage de chaque personne (visages.ts, IDENT) */ var MT = null, tr = o.userData.teteRepos, HX = null; o.traverse(function(x){ if (!HX && x.isBone && x.name === 'Head') HX = x; }); if (tr && HX && o.userData.idR) { MT = new THREE.Matrix4().copy(HX.matrixWorld).invert(); MT.premultiply(new THREE.Matrix4().makeRotationFromQuaternion(tr.q.clone().invert())).premultiply(new THREE.Matrix4().makeScale(1 / tr.k, 1 / tr.k, 1 / tr.k)); if (et === 'l') MT.multiply(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, -1, hip0.y, 0, 1, 0, 0, 0, 0, 0, 1)); else MT.multiply(new THREE.Matrix4().makeTranslation(hip0.x, hip0.y, hip0.z)); } try { var VZ = window.__PS_MASK__ && __PS_MASK__.visage && __PS_MASK__.visage(h); if (VZ) { out.nez = VZ.p.clone().sub(hip0); out.cq = { n: VZ.nez.clone().sub(hip0), q: VZ.q.clone(), k: VZ.k }; if (et === 'l') out.nez.set(out.nez.x, out.nez.z, -out.nez.y); } } catch (e) {} var yT = tete ? tete.getWorldPosition(new THREE.Vector3()).y - 0.1 : 1e9;
  o.traverseVisible(function(m){ if (!m.isMesh || !m.geometry.attributes.position) return; var g = m.geometry, P = g.attributes.position, n = P.count, q = uni(P), X = new Float32Array(n * 3), sk = m.isSkinnedMesh && m.skeleton, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, uw = SW ? uni(SW) : 1, LM = window.__PS_HUMAN__ && __PS_HUMAN__.LOWMEM, M = [], i, k, MN = new Uint8Array(n), DG = sk ? sk.bones.map(function(b){ return /^(hand|thumb|index|middle|ring|pinky)/i.test(b.name); }) : [];
    if (sk) { sk.update(); for (i = 0; i < sk.bones.length; i++) M.push(new THREE.Matrix4().fromArray(sk.boneMatrices, i * 16)); }
    for (i = 0; i < n; i++) { v.set(P.getX(i) * q, P.getY(i) * q, P.getZ(i) * q); if (sk) { v.applyMatrix4(m.bindMatrix); b.set(0, 0, 0); var t = 0, I = [SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)], Wt = [SW.getX(i), SW.getY(i), SW.getZ(i), SW.getW(i)]; for (k = 0; k < 4; k++) { var w = Wt[k] * uw; if (w <= 0 || !M[I[k]]) continue; a.copy(v).applyMatrix4(M[I[k]]); b.addScaledVector(a, w); t += w; if (w > 0.4 && DG[I[k]]) MN[i] = 1; } v.copy(b).multiplyScalar(1 / (t || 1)).applyMatrix4(m.bindMatrixInverse); } v.applyMatrix4(m.matrixWorld); if (assis && et && et !== 'l') v.x = hip0.x + serrer(v.x - hip0.x); X[i * 3] = v.x; X[i * 3 + 1] = v.y; X[i * 3 + 2] = v.z; }
    [false, true].forEach(function(gros){ var out = gros ? leger : fin; var mats = Array.isArray(m.material) ? m.material : [m.material], ix = g.index, tot = ix ? ix.count : n, grs = Array.isArray(m.material) && g.groups.length ? g.groups : [{ start: 0, count: tot, materialIndex: 0 }], U = g.attributes.uv, C = g.attributes.color, K = m.userData.body && g.attributes.aCut, uu = U ? uni(U) : 1, uc = C ? uni(C) : 1;
    grs.forEach(function(gr){ var mt = mats[gr.materialIndex || 0]; if (!mt || mt.visible === false) return; /* 29/12/2026 22:06 (auteur : « les apparences précédentes étaient plus belles ») : le modèle allégé, presque seul utilisé sur téléphone, trouait les cheveux et déchiquetait les doigts ; tête et mains gardent maintenant leur finesse */ var map = new Map(), pos = [], uv = [], col = [], cut = [], idx = [], id = function(i){ var y = X[i * 3 + 1], c = /MI_Eyes/.test(mt.name || '') ? 0.0025 : MN[i] ? (gros ? (LM ? 0.0115 : 0.009) : 0.006) : gros ? (y > yT ? (LM ? 0.0135 : 0.011) : 0.034) : y > yT ? 0.007 : 0.014, key = Math.round(X[i * 3] / c) + ',' + Math.round(y / c) + ',' + Math.round(X[i * 3 + 2] / c) + (C ? ',' + Math.round(C.getX(i) * uc * 5) + ',' + Math.round(C.getZ(i) * uc * 5) : '') + (K ? ',' + (K.getZ(i) > 0 ? 3 : K.getY(i) > 0 ? 2 : K.getX(i) > 0 ? 0 : 1) : ''), r = map.get(key); if (r == null) { r = pos.length / 3; map.set(key, r); if (et === 'l') pos.push(X[i * 3], X[i * 3 + 2], -(X[i * 3 + 1] - hip0.y)); /* allongé sur le dos */ else pos.push(X[i * 3] - hip0.x, X[i * 3 + 1] - hip0.y, X[i * 3 + 2] - hip0.z); if (U) uv.push(U.getX(i) * uu, U.getY(i) * uu); if (C) col.push(C.getX(i) * uc, C.getY(i) * uc, C.getZ(i) * uc); if (K) cut.push(K.getX(i), K.getY(i), K.getZ(i)); } return r; };
      for (var e = gr.start; e < Math.min(tot, gr.start + gr.count); e += 3) { var A0 = id(ix ? ix.getX(e) : e), B0 = id(ix ? ix.getX(e + 1) : e + 1), C0 = id(ix ? ix.getX(e + 2) : e + 2); if (A0 !== B0 && B0 !== C0 && A0 !== C0) idx.push(A0, B0, C0); } if (!idx.length) return;
      var G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (U) G2.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (C) G2.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G2.setIndex(idx); G2.computeVertexNormals(); G2.userData.partage = 1; var m2 = mt.clone(); m2.visible = true; /* sourcils : peints de près, en relief de loin */ m2.skinning = false; m2.morphTargets = false; m2.userData = { partage: 1 }; var part = K && mt.userData.cols ? 'corps' : mt.psCh ? 'cheveux' : mt.psSh ? 'chaussures' : /MI_Eyes/.test(mt.name || '') ? 'yeux' : ''; if (part === 'cheveux' || part === 'chaussures') m2.color = new THREE.Color(0xffffff);
      /* vêtements : Material.clone() ne recopie pas onBeforeCompile, et c'est lui qui habille le mannequin (aCut : haut, bas, peau, chaussures). Sans
         cela, les passagers figés apparaissaient en sous-vêtements (19/12). Positions déjà en mètres : uUpm = 1. */
      if (K && mt.userData.cols) { G2.setAttribute('aCut', new THREE.Float32BufferAttribute(cut, 3)); G2.setAttribute('aSm', new THREE.Float32BufferAttribute(new Float32Array(cut.length), 3)); m2.userData.habit = 1; var hab = mt.psHabit || mt.onBeforeCompile; m2.onBeforeCompile = function(sh){ hab.call(m2, sh); sh.uniforms.uUpm = { value: 1 }; sh.uniforms.uToit = CB.toit; /* personnage figé habillé, aux teintes de CETTE personne (une couleur par exemplaire) */
        sh.vertexShader = 'attribute vec4 iTeinte;\nvarying vec3 vT0; varying vec3 vT1; varying vec3 vT2; varying vec3 vT3;\nvec3 deplier(float n){ return vec3(floor(n / 65536.0), mod(floor(n / 256.0), 256.0), mod(n, 256.0)) / 255.0; }\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT0 = deplier(iTeinte.x); vT1 = deplier(iTeinte.y); vT2 = deplier(iTeinte.z); vT3 = deplier(iTeinte.w);'); sh.fragmentShader = 'varying vec3 vT0; varying vec3 vT1; varying vec3 vT2; varying vec3 vT3;\n' + sh.fragmentShader.replace('uniform vec3 uCols[4];', '').replace(/uCols\[(\d)\]/g, 'vT$1'); }; m2.customProgramCacheKey = function(){ return 'fige-teintes'; }; }
      /* 29/12/2026 : vie des personnes éloignées (tête, souffle, paupières), calculée par la carte graphique ; un dormeur a les yeux fermés */
      if (window.__PS_MVT__ && et !== 'l') { var cou = tete ? tete.getWorldPosition(new THREE.Vector3()).sub(hip0) : new THREE.Vector3(0, 0.6, 0); cou.y -= 0.07; var lo = __PS_MVT__.lointain(cou), av = m2.onBeforeCompile, ferme = et === 's'; m2.onBeforeCompile = function(sh, r){ if (part === 'corps') av.call(m2, sh, r); sh.uniforms.uTps = __PS_MVT__.temps; sh.vertexShader = lo.dec + (part === 'yeux' ? 'attribute float iPeau;\nvarying vec4 vLid;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + lo.fait + (part === 'yeux' ? '\nvLid = vec4(vec3(floor(iPeau / 65536.0), mod(floor(iPeau / 256.0), 256.0), mod(iPeau, 256.0)) / 255.0, ' + (ferme ? '1.0' : 'step(fract(vt / (3.1 + 2.0 * fract(iVie.x * 7.0))), 0.045)') + ');' : '')); if (part === 'yeux') sh.fragmentShader = 'varying vec4 vLid;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (vLid.w > 0.5) { diffuseColor.rgb = vLid.rgb * vec3(0.56, 0.40, 0.33); totalEmissiveRadiance = vec3(0.0);\n#ifdef STANDARD\nroughnessFactor = 0.95;\n#endif\n }'); }; var cp0 = 'fige-' + part + (ferme ? 's' : '') + [cou.x, cou.y, cou.z].map(function(x){ return x.toFixed(4); }).join(); m2.customProgramCacheKey = function(){ return cp0; }; }
      if (MT && window.__PS_VISAGE__ && __PS_VISAGE__.IDENT && /^(corps|yeux|cheveux)$/.test(part)) { var av2 = m2.onBeforeCompile, ck2 = m2.customProgramCacheKey && m2.customProgramCacheKey(), MI2 = new THREE.Matrix4().copy(MT).invert(), rr = o.userData.idR; m2.onBeforeCompile = function(sh, r){ if (av2) av2.call(m2, sh, r); sh.uniforms.uTeteF = { value: MT }; sh.uniforms.uTeteFI = { value: MI2 }; sh.uniforms.uRF = { value: rr }; sh.vertexShader = 'attribute float iVis;\nuniform mat4 uTeteF;\nuniform mat4 uTeteFI;\nuniform vec4 uRF;\n' + __PS_VISAGE__.IDENT + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += mat3(uTeteFI) * identite((uTeteF * vec4(position, 1.0)).xyz, iVis, uRF, ' + (part === 'yeux' ? '1.0' : '0.0') + ');'); }; m2.customProgramCacheKey = function(){ return ck2 + '|id' + (part === 'yeux' ? 1 : 0) + (et === 'l' ? 'l' + part : ''); }; }
      out.push({ g: G2, m: m2, t: idx.length / 3, part: part, k: mt.psCh || 1 }); }); }); });
  /* 29/12/2026 00:43 (auteur : « certains totalement couverts par le plaid, ils dorment en vol de nuit ») : le plaid des dormeurs existait seulement de près ; il est drapé ici sur la même pose */
  if (et === 's' && h.adosse) [false, true].forEach(function(tot){ var b0 = h.blanket; h.blanket = { geometry: plaid(tot) }; var S0 = { g: h.adosse.g, floor: 0 }; if ((tot ? couvrir : draper)(h, null, S0)) { var gp = h.blanket.geometry; gp.applyMatrix4(h.adosse.g.matrixWorld); gp.translate(-hip0.x, -hip0.y, -hip0.z); gp.userData.partage = 1; var mp = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x0e1014, side: THREE.DoubleSide }); mp.userData.partage = 1; var pc = { g: gp, m: mp, t: gp.index.count / 3, part: tot ? 'housse' : 'plaid' }; fin.push(pc); leger.push(pc); } h.blanket = b0; });
  leger.nez = fin.nez; leger.cq = fin.cq; fin.leger = leger; return fin; }
/* tenue des bras d'un passager : propre à chaque personne ; un dormeur garde les mains jointes, à plat ou les bras croisés */
function poseDe(g, dort){ var r = (g * 7919 + 0.13) % 1; return dort ? [0, 1, 3, 0][Math.floor(r * 4)] : [0, 1, 2, 5, 3, 1, 2, 0][Math.floor(r * 8)]; }
CB.poseDe = poseDe;
/* tenue assise d'une personne : la même de près et de loin */
function etat(s){ return s.lit ? 'l' : s.quoi === 'dort' ? 's' : s.inc > 0.24 ? 'i' : 'd'; }
/* 29/12/2026 19:38 (auteur : « pas la même position plus de 10 minutes ») : chacun change de tenue toutes les 8 minutes de vol, à son heure, de près comme de loin */
var TENUE = 8; function phase(p){ return Math.floor(((typeof simMs === 'number' ? simMs : 0) / 60000 + seedOf(p.n + '|' + p.id) * TENUE * 7) / TENUE) % 2; } CB.phase = phase; CB.TENUE = TENUE;
function graineDe(i, f, et, ph){ return ((ph || 0) * 0.43 + i * 0.37 + (f ? 0.21 : 0) + (et === 'i' ? 0.5 : et === 's' ? 0.27 : 0)) % 1; }
function graineP(p){ var v = variante({ k: p.k, seed: seedOf(p.n + '|' + p.id), et: etat(p.s) }); return graineDe(v.i, v.f, v.et, phase(p)); }
function plier(c){ return new THREE.Color(c).getHex(); }
function variante(p){ var k = p.k || 'm', c = k.charAt(0) === 'c', f = k === 'f' || k === 'cf', n = p.pilot || p.crew ? 1 : 6, s = p.seed == null ? Math.abs(Math.sin((p.x || 0) * 12.9 + (p.z || 0) * 78.2)) : p.seed; return { key: [p.pose || 'assis', c ? 'c' : 'a', f ? 'f' : 'm', p.pilot ? 'p' : p.crew ? 'e' : 'v', c ? Math.floor(s * 5.999) % 2 : Math.floor(s * 0.99999 * n), p.et || '', p.ph || 0].join('-'), ph: p.ph || 0, c: c, f: f, s: p.pilot || p.crew ? 0.11 : s, i: c ? Math.floor(s * 5.999) % 2 : Math.floor(s * 0.99999 * n), fam: [p.pose || 'assis', c, f, !!p.pilot, !!p.crew].join(), et: p.et || '' }; }
/* une vue partage les tableaux du modèle figé : seuls ses tableaux propres (un par exemplaire) sont rendus, sinon tout le modèle serait renvoyé à la carte graphique */
function v0(s){ return s == null ? 0.5 : ((s % 1) + 1) % 1; }
function liberer(o){ if (o.attributes.iVie || o.attributes.iTeinte) { Object.keys(o.attributes).forEach(function(a){ if (!/^i[A-Z]/.test(a)) delete o.attributes[a]; }); o.index = null; } o.dispose(); }
/* liste de personnes → un dessin en série par variante. refaire : rappelé quand les modèles sont prêts */
function PERSON(list, g, refaire){ var G = new THREE.Group(), HU = window.__PS_HUMAN__; g.add(G); if (!list.length) return G; if (!HU || !HU.ready()) { if (HU) { HU.load(); HU.onReady && HU.onReady(function(){ if (refaire) refaire(); else if (G.parent) remplir(); }); } return G; }
  function remplir(){ var neuf = 0, t0 = performance.now(), manque = false, par = {}; list.forEach(function(p){ var v = variante(p), F = FIG[v.key]; if (!F && (neuf < 1 || performance.now() - t0 < 90)) { neuf++; var h = HU.make({ sex: v.f ? 'f' : 'm', child: v.c, seed: p.crew || p.pilot ? 0.11 : (v.i + 0.5) / 6, crew: !!(p.crew || p.pilot), pilot: !!p.pilot }); if (h) { h.play((p.pose || 'assis') === 'assis' ? 'Sitting_Idle_Loop' : 'Idle_Loop', 0); if (v.et === 'l') h.play('Idle_Loop', 0); try { F = FIG[v.key] = figer(h, (p.pose || 'assis') === 'assis' && v.et !== 'l', v.et, graineDe(v.i, v.f, v.et, v.ph)); F.i = v.i; F.s0 = F.leger.s0 = HU.teintes(p.crew || p.pilot ? 0.11 : (v.i + 0.5) / 6, v.f, !!(p.crew || p.pilot), !!p.pilot, v.c).s; F.fam = v.fam; F.et = v.et; F.leger.fam = v.fam; F.leger.et = v.et; F.leger.g = 1; } catch (e) { console.warn('personnage figé', e); } HU.drop(h); } }
      if (!F) { manque = true; /* en attendant : la même personne dans une autre tenue, sinon une autre silhouette */ var K0 = Object.keys(FIG).sort(function(a, b){ return (FIG[b].i === v.i) - (FIG[a].i === v.i); }).filter(function(k){ return FIG[k].fam === v.fam && (FIG[k].et === 'l') === (v.et === 'l'); }), alt = K0.filter(function(k){ return FIG[k].i === v.i && FIG[k].et === v.et; })[0] || K0.filter(function(k){ return FIG[k].i === v.i; })[0] || K0.filter(function(k){ return FIG[k].et === v.et; })[0] || K0[0]; if (!alt) return; v.key = alt; } var kg = v.key + (p.gros ? '~' : ''); p.vs = (v.s * 13.37 + (p.x || 0) * 0.31 + (p.z || 0) * 0.17 + 10) % 1; p.te = HU.teintes(v.s, v.f, !!(p.crew || p.pilot), !!p.pilot, v.c); (par[kg] = par[kg] || []).push(p); });
      var lot = function(k){ var F = FIG[k.replace('~', '')]; return k.slice(-1) === '~' ? F.leger : F; };
    while (G.children.length) { var o = G.children[0]; G.remove(o); if (o.geometry && !o.geometry.userData.partage) liberer(o.geometry); if (o.dispose) o.dispose(); }
    /* visage de chaque personne figée, par siège : masques à oxygène (masques.ts) */ if (list[0] && list[0].id && list[0].cab) { CB.loins = {}; Object.keys(par).forEach(function(k){ var N = lot(k).nez, s9 = lot(k).s0 || 1; if (N) par[k].forEach(function(p){ var g = ((p.dir || -1) < 0 ? -1 : 1) * p.te.s / s9; CB.loins[p.id] = new THREE.Vector3(p.x + g * N.x, p.y + 0.1 + N.y * Math.abs(g), p.z - 0.04 + g * N.z); }); }); }
    var mx = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), un = new THREE.Vector3(1, 1, 1), ps = new THREE.Vector3(); Object.keys(par).forEach(function(k){ lot(k).forEach(function(u){ var L = par[k], ug = u.g; if (u.part === 'cheveux' || u.part === 'yeux') L = L.filter(function(p){ return !p.tot; }); else if (u.part === 'plaid') L = L.filter(function(p){ return p.plaid && !p.tot; }); else if (u.part === 'housse') L = L.filter(function(p){ return p.tot; }); if (!L.length) return; if (window.__PS_MVT__ && !/^(plaid|housse)$/.test(u.part)) { ug = new THREE.BufferGeometry(); Object.keys(u.g.attributes).forEach(function(a){ ug.setAttribute(a, u.g.attributes[a]); }); ug.setIndex(u.g.index); var vv = new Float32Array(L.length * 2), pe = new Float32Array(L.length); L.forEach(function(p, i){ vv[i * 2] = p.vs; vv[i * 2 + 1] = p.et === 's' || p.et === 'l' ? 0 : p.casque ? 0 : 1; pe[i] = plier(p.te.skin); }); ug.setAttribute('iVie', new THREE.InstancedBufferAttribute(vv, 2)); var idv = new Float32Array(L.length); L.forEach(function(p, i){ idv[i] = p.crew || p.pilot ? 0.11 : v0(p.seed); }); ug.setAttribute('iVis', new THREE.InstancedBufferAttribute(idv, 1)); if (u.part === 'yeux') ug.setAttribute('iPeau', new THREE.InstancedBufferAttribute(pe, 1)); } if (u.part === 'corps') { if (ug === u.g) { ug = new THREE.BufferGeometry(); Object.keys(u.g.attributes).forEach(function(a){ ug.setAttribute(a, u.g.attributes[a]); }); ug.setIndex(u.g.index); } var tt = new Float32Array(L.length * 4); L.forEach(function(p, i){ tt[i * 4] = plier(p.te.top); tt[i * 4 + 1] = plier(p.te.pants); tt[i * 4 + 2] = plier(p.te.skin); tt[i * 4 + 3] = plier(p.te.shoes); }); ug.setAttribute('iTeinte', new THREE.InstancedBufferAttribute(tt, 4)); }
      var I = new THREE.InstancedMesh(ug, u.m, L.length), cc = new THREE.Color(), s0 = lot(k).s0 || 1; if (u.part === 'cheveux' || u.part === 'chaussures') L.forEach(function(p, i){ cc.set(u.part === 'cheveux' ? p.te.hair : p.te.shoes); if (u.part === 'cheveux') cc.multiplyScalar(u.k); cc.r = Math.min(1, cc.r); cc.g = Math.min(1, cc.g); cc.b = Math.min(1, cc.b); I.setColorAt(i, cc); }); if (u.part === 'plaid' || u.part === 'housse') L.forEach(function(p, i){ I.setColorAt(i, cc.set(teintePlaid(p.id))); }); I.frustumCulled = false; I.name = 'personnes-figees'; L.forEach(function(p, i){ var as = (p.pose || 'assis') === 'assis'; un.setScalar(p.te.s / s0); if (p.et === 'l') { q.setFromAxisAngle(up, Math.PI); q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), p.ph ? 0.30 : -0.22)); /* le dormeur se retourne */ ps.set(p.x, p.y + 0.12, p.z + 0.12); mx.compose(ps, q, un); I.setMatrixAt(i, mx); return; } q.setFromAxisAngle(up, (p.dir || -1) < 0 ? Math.PI : 0); ps.set(p.x, p.y + (as ? 0.1 : 0), p.z - (as ? 0.04 : 0)); mx.compose(ps, q, un); I.setMatrixAt(i, mx); }); I.instanceMatrix.needsUpdate = true; G.add(I); }); });
    /* casques audio des passagers éloignés */
    var CS = []; if (window.__PS_SIEGES__) Object.keys(par).forEach(function(k){ var c = lot(k).cq; if (c) c.s0 = lot(k).s0 || 1; if (c) par[k].forEach(function(p){ if (p.casque) CS.push([p, c]); }); });
    if (CS.length) { var IC = new THREE.InstancedMesh(__PS_SIEGES__.casqueGeo(), __PS_SIEGES__.casqueMat(), CS.length), dq = new THREE.Quaternion().setFromAxisAngle(up, Math.PI), q3 = new THREE.Quaternion(), s3 = new THREE.Vector3(); IC.geometry.userData.partage = 1; IC.material.userData.partage = 1; IC.frustumCulled = false; IC.name = 'casques'; CS.forEach(function(e, i){ var p = e[0], c = e[1]; var rt = p.te.s / (c.s0 || 1); /* 29/12/2026 : à la taille de la personne ; il flottait au-dessus des plus petites */ ps.copy(c.n).multiplyScalar(rt).applyQuaternion(dq); ps.x += p.x; ps.y += p.y + 0.1; ps.z += p.z - 0.04; q3.copy(dq).multiply(c.q); mx.compose(ps, q3, s3.setScalar(c.k * rt)); IC.setMatrixAt(i, mx); }); G.add(IC); }
    if (manque) { clearTimeout(attente); attente = setTimeout(function(){ if (G.parent) remplir(); else if (refaire) refaire(); }, 60); } }
  remplir(); return G; }
CB.figes = FIG;
window.__PS_PERSON__ = PERSON;
function SG(){ return window.__PS_SIEGES__ && __PS_SIEGES__.g && !__PS_SIEGES__.err ? __PS_SIEGES__ : null; }
function people(k, seats, floor, g){
  if (CB.people) { if (CB.people.parent) CB.people.parent.remove(CB.people); var geometries = new Set(), materials = new Set(); CB.people.traverse(function(o){ if (o.geometry && !o.geometry.userData.partage) geometries.add(o.geometry); if (o.material && !(o.material.userData || {}).partage) materials.add(o.material); }); geometries.forEach(liberer); materials.forEach(function(o){ o.dispose(); }); }
  var L = paxList(), by = {}; seats.forEach(function(s){ if (s.id) by[s.id] = s; });
  var used = Object.create(null); var list = L.filter(function(p){ if (!p.s || !by[p.s] || used[p.s]) return false; used[p.s] = true; return true; }).map(function(p){ return { s:by[p.s], k:sexe(p.n), n:p.n, id:p.s }; });
  CB.list = list; if (SG() && SG().k === k) SG().maj(); var skip = CB.skip || {};
  CB.count = list.length; CB.stats = { m:0, f:0, c:0, n:0 };
  var hid = window.__PS_BOARDING__ && __PS_BOARDING__.hidden;   /* 17/12 : pendant l'embarquement, seuls les passagers déjà assis sont à leur place */
  var pl = list.filter(function(p){ var child = p.k.charAt(0) === 'c'; CB.stats[child ? 'c' : p.k === 'n' ? 'n' : p.k]++; return !skip[p.id] && !(hid && hid(p.id)); }).map(function(p){
    return { x: p.s.x, y: floor + 0.5 - (window.__PS_GEO__ ? __PS_GEO__.drop(k) : 0), z: p.s.z + 0.1, k: p.k, id: p.id, cab: 1, seed: seedOf(p.n + '|' + p.id), pose: 'assis', dir: -1, et: !SG() ? '' : etat(p.s), ph: phase(p), plaid: sousPlaid(p), tot: couvert(p), casque: SG() && /^(musique|carte|film|escale)$/.test(p.s.quoi || '') && /^(a320|a350|a330|b777)$/.test(k) }; });
  /* « hélicos vides » (liste de l'auteur, 27/12/2026) : dans les petites cabines, le pilote est assis à sa place, visible depuis la cabine */
  if (SG() && !(window.__PS_SORTIE__ && __PS_SORTIE__.ph)) seats.forEach(function(s, i){ if (s.cls === 'CREW') pl.push({ x: s.x, y: floor + 0.5 - (window.__PS_GEO__ ? __PS_GEO__.drop(k) : 0), z: s.z + 0.1, k: 'm', id: 'PIL' + i, cab: 1, seed: 0.37, pilot: true, pose: 'assis', dir: -1, et: 'd' }); });
  /* 29/12/2026 19:48 (auteur, Cessna : « je ne vois ni le pilote ni le copilote ») : la place avant droite restait vide vue de la cabine alors que quelqu'un l'occupe au poste */
  if (A.kind === 'fw' && k === 'c172' && SG() && !(window.__PS_SORTIE__ && __PS_SORTIE__.ph)) { var PI0 = pl.filter(function(p){ return p.pilot; })[0], PC = window.__PS_POSTE_CREW__, CR9 = PC && PC.sex; if (PI0 && !pl.some(function(p){ return !p.pilot && Math.abs(p.z - PI0.z) < 0.3 && p.x * PI0.x < 0; })) { PI0.k = CR9 && CR9.cdb || 'm'; pl.push(Object.assign({}, PI0, { x: -PI0.x, id: 'PILD', seed: 0.61, k: CR9 && CR9.opl || 'm' })); } }
  // Pas de figurants anonymes dans les cloisons : l'équipage mobile appartient au système d'embarquement / service.
  /* 27/12/2026 (auteur : « il y a beaucoup de places vides dans certains aéronefs ») : seules les 110 personnes les plus proches étaient dessinées, sur 290 dans l'A350.
     Tout le monde est maintenant à sa place : modèle fin près de l'œil, modèle allégé au-delà. */
  try { var cp = g.worldToLocal(camera.position.clone()), mxn = window.__PS_HUMAN__ && __PS_HUMAN__.LOWMEM ? 24 : 70; if (pl.length > mxn) pl.sort(function(a, b){ return Math.hypot(a.x - cp.x, a.z - cp.z) - Math.hypot(b.x - cp.x, b.z - cp.z); }).forEach(function(p, i){ p.gros = i >= mxn; }); pl.sort(function(a, b){ return (b.et === 'l') - (a.et === 'l'); }); CB.zc = cp.z; } catch (e) {}
  var P = PERSON(pl, g, function(){ var s2 = CB.seats; if (s2) people(s2.k, s2.seats, s2.floor, s2.g); }); P.name = 'passagers'; CB.people = P;
}
/* détails de la cabine (06/12/2026, « ON AUGMENTE LES DETAILS 3D … INTÉRIEUR ») : housses d'appui-tête, écrans de divertissement
   et poches au dos des sièges (avions de ligne), balisage lumineux du sol le long de l'allée. Placés d'après les cotes des sièges
   du simulateur (dossier à z + 0,29 m, appui-tête à 1,31 m du plancher). */
function seatDetails(k, seats, floor, g){
  if (CB.det && CB.det.parent) CB.det.parent.remove(CB.det);
  var G = new THREE.Group(); G.name = 'details-cabine'; CB.det = G; g.add(G);
  var S2 = seats.filter(function(x){ return x.cls !== 'CREW'; }), N = S2.length; if (!N) return;
  var big = /^(a320|a350|a330|b777)$/.test(k), mx = new THREE.Matrix4(), floor0 = floor; floor -= window.__PS_GEO__ ? __PS_GEO__.drop(k) : 0;   /* assise abaissée des petites cabines */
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
function updateScreens(clock){ if (SG()) return; /* écrans animés : sieges.ts */ var Q = CB.screens; if (!Q || !Q.mesh || !CB.list) return;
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
  var a = cabinActivity(sd, clock, night, cruiseState()), sg = SG();
  if (sg && a !== 'securite') { var qo = p.s.quoi || 'calme'; a = qo === 'dort' ? (sd < 0.55 ? 'couverture' : 'repos') : !cruiseState() && qo === 'calme' ? 'attache' : qo; if (h.adosse) { h.adosse.dort = qo === 'dort'; h.adosse.pose = qo !== 'dort' && h.poseVie != null ? h.poseVie : poseDe(graineP(p), qo === 'dort'); } sg.casque(h, /^(musique|carte|film|escale)$/.test(a) && sg.ecrans); }
  if (h.activity === a) { housser(h, a === 'couverture' && couvert(p)); return; }
  h.activity = a; h.obj.userData.activity = a; h.brace = a === 'securite';   /* 21/12 (auteur : « leurs têtes ne doivent pas traverser le siège ») : penchée réduite quand le pas des sièges est court ;
     en classe économique (≈ 0,76 m) la tête s'arrête contre le dossier de devant au lieu de le traverser [ESTIMÉ] */
  if (h.brace) { var dd = S2 && S2.dimensions, pt = dd && dd.pitch ? Math.min.apply(null, Object.keys(dd.pitch).map(function(c){ return dd.pitch[c]; })) : 1; try { var cz = p.cls || (p.s && p.s.cls); if (cz && dd.pitch[cz]) pt = dd.pitch[cz]; } catch (e) {} h.braceK = Math.max(0.4, Math.min(1, (pt - 0.6) / 0.5)); }   /* position de sécurité : buste penché, mains vers le siège de devant (corps.ts) */
  h.play(a === 'calme' && sd > 0.6 && !h.adosse ? 'Sitting_Nodding_Loop' : 'Sitting_Idle_Loop', 0.5);
  h.obj.userData.sleep = a === 'repos' || a === 'couverture'; housser(h, a === 'couverture' && couvert(p));
  h.mixer.timeScale = a === 'securite' ? 0 : a === 'repos' || a === 'couverture' ? 0.45 + sd * 0.2 : 0.8 + sd * 0.35;
  if (h.blanket) h.blanket.visible = a === 'couverture';
}
/* plaid (auteur, 26/12/2026 20:26 : « le plaid est traversé par la jambe »). CAUSE RACINE : une forme unique, dessinée pour des cuisses serrées ; un passager aux genoux écartés passait au travers.
   L'étoffe est maintenant posée sur CE passager : points réels de la peau de ses jambes, dans leur pose, puis tissu tendu par-dessus, qui retombe sur les côtés et devant les tibias. */
var NU = 30, NH = 24, NB = 12;
function jambes(h, g, tous){ var body = null; h.obj.traverse(function(o){ if (o.isSkinnedMesh && o.userData.body) body = o; }); if (!body) return null; h.obj.updateMatrixWorld(true); g.updateWorldMatrix(true, false);
  var G = body.geometry, P = G.attributes.position, SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, sk = body.skeleton, q = function(a){ if (!a.normalized) return 1; var r = a.array; return r instanceof Int16Array ? 1 / 32767 : r instanceof Uint16Array ? 1 / 65535 : r instanceof Int8Array ? 1 / 127 : r instanceof Uint8Array ? 1 / 255 : 1; }, kp = q(P), ks = q(SW), X = ['getX', 'getY', 'getZ', 'getW'], inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), M = sk.bones.map(function(b, i){ return new THREE.Matrix4().multiplyMatrices(b.matrixWorld, sk.boneInverses[i]).multiply(body.bindMatrix).premultiply(inv); }), ok = sk.bones.map(function(b){ return tous ? !/^(foot|ball|root)/.test(b.name) : /^(thigh|calf)_[lr]$/.test(b.name); }), th = sk.bones.map(function(b){ return b.name === 'Head'; }), out = [], v = new THREE.Vector3(), t = new THREE.Vector3();
  for (var i = 0; i < P.count; i++) { var bi = 0, bw = -1, k, w; for (k = 0; k < 4; k++) { w = SW[X[k]](i); if (w > bw) { bw = w; bi = SI[X[k]](i); } } if (!ok[bi]) continue; v.set(P.getX(i) * kp, P.getY(i) * kp, P.getZ(i) * kp); var o = new THREE.Vector3(), W = 0; for (k = 0; k < 4; k++) { w = SW[X[k]](i) * ks; if (w < 1e-4) continue; o.addScaledVector(t.copy(v).applyMatrix4(M[SI[X[k]](i)]), w); W += w; } o.divideScalar(W || 1); if (th[bi]) o.tete = 1; out.push(o); }
  return out; }
/** Tissu tendu sur des points : hauteur au-dessus (nappe), puis distance devant (pan qui tombe). */
function draper(h, p, S2){ var L = jambes(h, S2.g), b = h.blanket; if (!L || L.length < 60 || !b) return false; var hip = null; h.obj.traverse(function(o){ if (o.isBone && o.name === 'pelvis') hip = o; }); var hp = S2.g.worldToLocal(hip.getWorldPosition(new THREE.Vector3())), E = 0.024, zk = 9, x0 = 9, x1 = -9, ym = -9; L.forEach(function(q){ if (q.y > S2.floor + 0.42) { zk = Math.min(zk, q.z); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); } ym = Math.max(ym, q.y); });
  x0 -= 0.055; x1 += 0.055; var za = hp.z - 0.10, zb = zk - 0.012, sol = S2.floor + 0.515 - (window.__PS_GEO__ && S2.k ? __PS_GEO__.drop(S2.k) : 0), G = b.geometry, A2 = G.attributes.position, n = 0, Y = [];
  var haut = function(x, z){ var y = sol; for (var i = 0; i < L.length; i++) { var q = L[i], dx = Math.abs(q.x - x), dz = Math.abs(q.z - z); if (dx > 0.24 || dz > 0.24) continue; var c = q.y + E - 0.62 * Math.max(0, Math.hypot(dx, dz) - 0.018); if (c > y) y = c; } return y; };
  var devant = function(x, y){ var z = 9; for (var i = 0; i < L.length; i++) { var q = L[i], dx = Math.abs(q.x - x), dy = Math.abs(q.y - y); if (dx > 0.26 || dy > 0.20) continue; var c = q.z - E + 0.55 * Math.max(0, Math.hypot(dx, dy) - 0.018); if (c < z) z = c; } return z; };
  for (var j = 0; j <= NH + NB; j++) for (var i = 0; i <= NU; i++) { var u = i / NU, x = x0 + (x1 - x0) * u, y, z, pli = 0.0035 * Math.sin(u * 23 + j * 0.35); if (j <= NH) { z = za + (zb - za) * j / NH; y = haut(x, z) + Math.abs(pli); Y[i] = y; } else { var s = (j - NH) / NB; y = Y[i] - 0.19 * s - 0.012 * s * Math.sin(u * 9); z = Math.min(zb - E * Math.sin(Math.min(1, s * 4) * Math.PI / 2), devant(x, y)) - Math.abs(pli) * 2 * s; } A2.setXYZ(n++, x, y, z); }
  A2.needsUpdate = true; G.computeVertexNormals(); G.computeBoundingSphere(); h.drapT = performance.now(); return true; }
CB.draper = draper; CB.jambes = jambes;
function plaid(tot){ return new THREE.PlaneGeometry(1, 1, NU, tot ? NT : NH + NB); }
/* 29/12/2026 : qui se cache entièrement sous son plaid : adultes endormis la nuit, environ un dormeur sous plaid sur quatre [ESTIMÉ] ; toujours les mêmes personnes, de près comme de loin */
var NT = 64, PLAIDS = [0xa9c2e0, 0xd2c4b4, 0xa6c9b8];
function teintePlaid(id){ return PLAIDS[Math.floor(seedOf(id) * 3)]; }
function sousPlaid(p){ return !!(p.s && p.s.quoi === 'dort' && !p.s.lit && CB.seats && /^(a320|a350|a330|b777)$/.test(CB.seats.k) && seedOf(p.n + '|' + p.id) < 0.55); }
function couvert(p){ return sousPlaid(p) && p.k.charAt(0) !== 'c' && !!(window.__PS_SIEGES__ && __PS_SIEGES__.nuit && __PS_SIEGES__.nuit()) && seedOf(p.id + '|' + p.n + '|housse') < 0.27; }
CB.sousPlaid = sousPlaid; CB.couvert = couvert;
/** Plaid remonté par-dessus la tête : enveloppe tendue du corps entier, vue du bassin, des tibias jusqu'au sommet du crâne et derrière. */
function couvrir(h, p, S2){ var L = jambes(h, S2.g, true), b = h.blanket; if (!L || L.length < 200 || !b) return false; var hip = null; h.obj.traverse(function(o){ if (o.isBone && o.name === 'pelvis') hip = o; }); var O = S2.g.worldToLocal(hip.getWorldPosition(new THREE.Vector3())), A2 = b.geometry.attributes.position, n = 0, x0 = 9, x1 = -9, tm = -9, Q = []; O.y -= 0.02; O.z += 0.02;
  var cx = 0, cn = 0; L.forEach(function(q){ if (q.tete) { cx += q.x; cn++; } }); cx /= cn || 1; L.forEach(function(q){ if (q.tete) q.x = cx + (q.x - cx) * 1.55; });   /* l'étoffe ne moule pas la tête : elle reste ronde et large */
  L.forEach(function(q, i){ x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); if (i % 2) return; var y = q.y - O.y, z = O.z - q.z, r = Math.hypot(y, z) + (q.tete ? 0.040 : 0.030), t = Math.atan2(y, z); if (t < -1.0 && t > -2) return; if (q.tete) tm = Math.max(tm, t); Q.push([q.x, t, r]); }); x0 -= 0.05; x1 += 0.05; var t0 = -0.62, t1 = Math.min(2.1, tm + 0.05);
  var RR = [], at = function(j, i){ return RR[Math.max(0, Math.min(NT, j)) * (NU + 1) + Math.max(0, Math.min(NU, i))]; }; for (var j = 0; j <= NT; j++) for (var i = 0; i <= NU; i++) { var x = x0 + (x1 - x0) * i / NU, t = t0 + (t1 - t0) * j / NT, r = 0.13; for (var k = 0; k < Q.length; k++) { var e = Q[k], dx = Math.abs(e[0] - x); if (dx > 0.34) continue; var dt = Math.abs(e[1] - t); if (dt > 0.7) continue; var c = e[2] - 2.4 * Math.max(0, Math.hypot(dx, dt * e[2]) - 0.028); if (c > r) r = c; } RR.push(r); }
  /* étoffe lissée, sans jamais rentrer dans le corps de plus d'un centimètre et demi (la marge en donne deux et demi) */ for (var ps = 0; ps < 4; ps++) RR = RR.map(function(r, k){ var j = Math.floor(k / (NU + 1)), i = k % (NU + 1); return Math.max(r - (ps ? 0.002 : 0.006), (at(j - 1, i) + at(j + 1, i) + at(j, i - 1) + at(j, i + 1) + 2 * r) / 6); });
  for (var j = 0; j <= NT; j++) for (var i = 0; i <= NU; i++) { var x = x0 + (x1 - x0) * i / NU, t = t0 + (t1 - t0) * j / NT, r = at(j, i) + 0.0045 * Math.sin(i * 1.1 + j * 0.35) + 0.004 * Math.sin(i * 0.5 - j * 0.62); A2.setXYZ(n++, x, O.y + Math.sin(t) * r, O.z - Math.cos(t) * r); }
  A2.needsUpdate = true; b.geometry.computeVertexNormals(); b.geometry.computeBoundingSphere(); return true; }
/** Met ou retire la housse : le plaid change de forme, cheveux, yeux et sourcils disparaissent dessous. */
function housser(h, tot){ if (!!h.tot === !!tot || !h.blanket) return; h.tot = !!tot; h.blanket.geometry.dispose(); h.blanket.geometry = plaid(tot); h.drapK = null; h.obj.traverse(function(o){ if (o.isMesh && !(o.userData.body) && o !== h.blanket) { var pr = o.parent, tt = false; while (pr) { if (pr.name === 'Head') tt = true; pr = pr.parent; } var mn = (o.material || {}).name || ''; if (tt || /MI_Eyes|MI_Hair/.test(mn)) { if (tot) { o.userData.v0 = o.visible; o.visible = false; } else if (o.userData.v0 != null) o.visible = o.userData.v0; } } }); }
/** Redrapé quand la pose a bougé (genou déplacé de plus d'un centimètre), jamais à chaque image. */
function suivrePlaid(h, p, S2){ if (!h.blanket || !h.blanket.visible) return; var k = ''; h.obj.traverse(function(o){ if (o.isBone && /^calf_[lr]$/.test(o.name)) { var e = o.matrixWorld.elements, v = S2.g.worldToLocal(new THREE.Vector3(e[12], e[13], e[14])); k += Math.round(v.x * 80) + ',' + Math.round(v.y * 80) + ',' + Math.round(v.z * 80) + ';'; } }); if (k !== h.drapK) { h.drapK = k; (h.tot ? couvrir : draper)(h, p, S2); } }
function seatAnchor(h, p, S2){ if (h.mat && h.mat.userData.uLarg) h.mat.userData.uLarg.value = 1;
  // Recaler le bassin dans le repère du siège après évaluation de la pose assise.
  h.obj.rotation.y = Math.PI; h.obj.position.set(p.s.x, S2.floor, p.s.z);
  h.mixer.update(0); h.obj.updateMatrixWorld(true);
  var hip = null; h.obj.traverse(function(o){ if (!hip && o.isBone && /^(pelvis|hips)$/i.test(o.name)) hip = o; });
  if (!hip) return false;
  var v = hip.getWorldPosition(new THREE.Vector3()), target = new THREE.Vector3(p.s.x, S2.floor + 0.60 - (window.__PS_GEO__ && S2.k ? __PS_GEO__.drop(S2.k) : 0), p.s.z + 0.06);
  var delta = target.sub(v); if (!Number.isFinite(delta.length()) || delta.length() > 0.85) return false;
  h.obj.position.add(delta); h.obj.updateMatrixWorld(true);
  /* 26/12/2026 19:23 (auteur : « les jambes du personnage traversent le siège […] à corriger dans tous les aéronefs »). CAUSE RACINE : l'assise de la classe affaires avançait de 37 cm devant le
     centre du siège, plus loin que le genou ; et une personne petite pliait le genou au milieu du coussin. L'assise finit maintenant à 25 cm partout, et le bassin avance juste assez pour que
     le mollet descende devant le bord, jamais au travers. */
  var par = h.obj.parent, k = h.obj.scale.y || 1, g = 9; h.obj.traverse(function(o){ if (o.isBone && /^calf_[lr]$/.test(o.name)) { o.getWorldPosition(v); if (par) par.worldToLocal(v); g = g === 9 ? v.z : Math.max(g, v.z); } });
  h.avance = 0; var trop = g === 9 ? 0 : g + 0.062 * Math.min(1.1, k) - (p.s.z - 0.25); if (trop > 0) { h.avance = Math.min(0.20, trop); h.obj.position.z -= h.avance; h.obj.updateMatrixWorld(true); }
  return true;
}
CB.seatAnchor = seatAnchor;
function seatedTick(){ try { var HU = window.__PS_HUMAN__, S2 = CB.seats; if (!S2 || !CB.list) return;
  var on = typeof view !== 'undefined' && view === 'cab'; if (!on) { if (Object.keys(CB.art).length) { clearArt(); people(S2.k, S2.seats, S2.floor, S2.g); } return; }
  if (!HU) return; if (!HU.ready()) { HU.load(); return; }
  var g = S2.g, cp = g.worldToLocal(camera.position.clone()), K = HU.LOWMEM ? 10 : 24, clock = typeof simMs === 'number' ? simMs : 0;
  var hid2 = window.__PS_BOARDING__ && __PS_BOARDING__.hidden, near = CB.list.filter(function(p){ return !(hid2 && hid2(p.id)) && !p.s.lit; }).sort(function(a, b){ return Math.hypot(a.s.x - cp.x, a.s.z - cp.z) - Math.hypot(b.s.x - cp.x, b.s.z - cp.z); }).slice(0, K);
  var want = {}, changed = !!(SG() && SG().k === S2.k && SG().maj()); near.forEach(function(p){ want[p.id] = p; });
  Object.keys(CB.art).forEach(function(id){ if (!want[id] || CB.art[id].obj.userData.nom !== want[id].n) { var a = CB.art[id]; dropArt(a); delete CB.art[id]; changed = true; } });
  near.forEach(function(p){ if (CB.art[p.id]) { setActivity(CB.art[p.id], p, S2, clock); suivrePlaid(CB.art[p.id], p, S2); return; } var ch = p.k.charAt(0) === 'c', h = HU.make({ sex: (p.k === 'f' || p.k === 'cf') ? 'f' : 'm', child: ch, seed: seedOf(p.n + '|' + p.id) });
    if (!h) return; h.play('Sitting_Idle_Loop', 0);
    if (!seatAnchor(h, p, S2)) { HU.drop(h); return; }
    h.obj.userData.seat = p.id; h.obj.userData.nom = p.n; h.obj.userData.seatFloor = S2.floor; h.lap = !/^(a320|a350|a330|b777)$/.test(S2.k); g.add(h.obj); if (SG()) { var sd0 = graineP(p); h.adosse = { s: p.s, fl: S2.floor - (window.__PS_GEO__ ? __PS_GEO__.drop(S2.k) : 0), g: g, pose: poseDe(sd0, p.s.quoi === 'dort'), graine: sd0, dort: p.s.quoi === 'dort', cote: sd0 > 0.5 ? 1 : -1, bras: 1 }; }   /* cabine étroite : mains posées sur les cuisses (corps.ts) */
    // Couverture simple, posée sur les genoux (accessoire indépendant du corps articulé).
    if (/^(a320|a350|a330|b777)$/.test(S2.k)) { var b = new THREE.Mesh(plaid(), new THREE.MeshLambertMaterial({ color: teintePlaid(p.id), emissive: 0x0e1014, side: THREE.DoubleSide })); b.frustumCulled = false; g.add(b); h.blanket = b; }   /* sommets écrits dans le repère de la cabine par draper() */
    setActivity(h, p, S2, clock); CB.art[p.id] = h; changed = true; });
  /* le soleil ne traverse pas le fuselage (01/01/2027) : il frappait les passagers de plein fouet, brûlait les vêtements clairs et durcissait les visages. Même règle que pour le poste (place.ts). Petits appareils très vitrés : soleil gardé. */
  CB.toit.value = /^(c172|r44|h125)$/.test(S2.k) ? 1 : 0.10; if (!CB.toitT || performance.now() - CB.toitT > 500) { CB.toitT = performance.now(); S2.g.traverse(function(q){ var u = q.userData.body && q.material && q.material.userData; if (u && u.cols) (u.uToit = u.uToit || { value: 1 }).value = CB.toit.value; }); }
  updateScreens(clock);
  if (CB.zc != null && Math.abs(cp.z - CB.zc) > 4 && CB.list.length > 40) changed = true;   /* l'œil a avancé dans l'allée : autres personnes proches */
  var sp = CB.list.map(phase).join(''); if (sp !== CB.sp) { CB.sp = sp; changed = true; }
  if (changed) { CB.skip = {}; Object.keys(CB.art).forEach(function(id){ CB.skip[id] = 1; }); people(S2.k, S2.seats, S2.floor, S2.g); }
} catch (e) { console.warn('cabine R3DI', e); } }
function dropArt(a){ if (a.obj.parent) a.obj.parent.remove(a.obj); if (a.blanket) { if (a.blanket.parent) a.blanket.parent.remove(a.blanket); a.blanket.geometry.dispose(); a.blanket.material.dispose(); } if (window.__PS_HUMAN__) __PS_HUMAN__.drop(a); }
function clearArt(){ Object.keys(CB.art).forEach(function(id){ dropArt(CB.art[id]); }); CB.art = {}; CB.skip = {}; }
// Une ronde toutes les trois heures simulées. Les phases non adaptées et la consigne ceinture suspendent les déplacements.
var patrol = { mission:null, airStart:null, lastClock:null, h:null, g:null, t:0, period:-1, z:0, done:false };
function dropPatrol(){ if (patrol.h) { if (patrol.h.obj.parent) patrol.h.obj.parent.remove(patrol.h.obj); if (window.__PS_HUMAN__) __PS_HUMAN__.drop(patrol.h); } patrol.h = null; patrol.g = null; }
function serviceAllowed(){ try { return !(window.__PS_MASK__ && __PS_MASK__.on) && cruiseState() &&   /* OBS-03 : masques tombés, service interrompu */ !(SYS.belts === true || SYS.belts === 'ON' || SYS.belts === 'AUTO') && !(window.__PS_BOARDING__ && __PS_BOARDING__.active); } catch (e) { return false; } }
function serviceTick(){ try {
  var clock = typeof simMs === 'number' ? simMs : 0, mission = typeof MI !== 'undefined' ? MI : null, S2 = CB.seats, now = performance.now(), dt = Math.min(0.1, Math.max(0, (now - patrol.t) / 1000)); patrol.t = now;
  if (mission !== patrol.mission || (patrol.lastClock != null && clock < patrol.lastClock - 60000)) { dropPatrol(); patrol.mission = mission; patrol.airStart = null; patrol.period = -1; patrol.done = false; }
  patrol.lastClock = clock; if (typeof S === 'undefined' || S.onGround) { dropPatrol(); patrol.airStart = null; patrol.period = -1; return; }
  if (patrol.airStart == null) patrol.airStart = clock;
  var elapsed = Math.max(0, clock - patrol.airStart), cycle = Math.floor(elapsed / 10800000), windowOpen = cycle > 0 && elapsed % 10800000 < 600000;
  if (cycle !== patrol.period) { dropPatrol(); patrol.period = cycle; patrol.done = false; }
  if (view !== 'cab' || !S2 || !/^(a320|a350|a330|b777)$/.test(S2.k) || !serviceAllowed() || !windowOpen || patrol.done) { dropPatrol(); return; }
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
window.__CAB_ONBUILD__ = function(k, seats, floor, g, d){ clearArt(); if (window.__PS_GEO__) __PS_GEO__.cabin(k, seats, floor, g, d);   /* 19/12 : coque courbe, hublots percés, coffres creux (geometrie3d.ts) */ try { seatDetails(k, seats, floor, g); } catch (e) { console.warn('cabine', e); } if (window.__PS_SIEGES__) __PS_SIEGES__.build(k, seats, floor, g, d); try { people(k, seats, floor, g); CB.seats = { k:k, seats:seats, floor:floor, g:g, dimensions:d }; CB.sig = k + '|' + (window.PAXOF ? PAXOF(k) : ''); } catch (e) { console.warn('passagers', e); } };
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
  var AM = window.__PS_AMEN__; if (AM && AM.k === ACK) { if (AM.lv) return 'toilettes ' + AM.lv.name; if (AM.lav.some(function(L){ return Math.abs(L.z - p) < 0.45; })) return (p < rows[0].z ? 'avant' : 'arrière') + ' · toilettes'; if (AM.x != null && AM.zi != null) { var cote = AM.x < 0 ? 'gauche' : 'droite'; } }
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
  if (DOOR && DOOR.h.parent) { if (DOOR.h.userData.fond) DOOR.h.parent.remove(DOOR.h.userData.fond); DOOR.h.parent.remove(DOOR.h); }
  var h = new THREE.Group(); h.name = 'ps-porte-poste'; var AM = window.__PS_AMEN__, z0 = AM && AM.k === ACK && AM.d && AM.d.bins ? AM.zA + 0.06 : C.rows[0].z - 1.45 + 0.04;
  h.position.set((C.x || 0) - 0.4, S2.floor, z0);
  var p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.95, 0.05), new THREE.MeshLambertMaterial({ color: 0x5b6573 })); p.position.set(0.4, 0.975, 0); h.add(p);
  var handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.05), new THREE.MeshLambertMaterial({ color: 0xc3c8ce })); handle.position.set(0.7, 1, 0.05); h.add(handle);
  /* fond sombre du poste, vu seulement quand la porte est ouverte : on en sort, on n'apparaît plus devant */ var f = document.createElement('canvas'); f.width = 128; f.height = 312; var c2 = f.getContext('2d'), gr = c2.createLinearGradient(0, 0, 0, 312); gr.addColorStop(0, '#0b0e12'); gr.addColorStop(0.5, '#161c24'); gr.addColorStop(1, '#08090b'); c2.fillStyle = gr; c2.fillRect(0, 0, 128, 312); for (var i = 0; i < 40; i++) { c2.fillStyle = ['#2f7fae', '#d9a441', '#6fae5a', '#c9d3dc'][i % 4]; c2.globalAlpha = 0.55; c2.fillRect(20 + (i * 37) % 88, 118 + (i * 23) % 60, 3, 2); } var tf = new THREE.CanvasTexture(f), fo = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.93), new THREE.MeshBasicMaterial({ map: tf })); fo.name = 'ps-fond-poste'; fo.position.set((C.x || 0), S2.floor + 0.97, z0 - 0.028); fo.visible = false; S2.g.add(fo); h.userData.fond = fo; p.onBeforeRender = function(){ fo.visible = Math.abs(h.rotation.y) > 0.01; };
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
