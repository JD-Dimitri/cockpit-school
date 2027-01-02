/**
 * GO_3D_SUP, morphologies (demande de l'auteur, 19/12/2026) — profils d'apparence et cibles morphologiques des personnages.
 *
 * Contrat fourni par l'auteur (characterAppearance.js) : CHARACTER_PROFILES, applyCharacterAppearance(root, profil, plan), strict (aucune
 * application partielle). Repris tel quel dans son comportement ; les cibles Appearance_* existent réellement dans ubc_m.glb et ubc_f.glb
 * (sculptées par tools/morpho/sculpter.py).
 *
 * Plan de maillages constaté : le modèle n'a pas de vêtements séparés. Corps, tête, haut et pantalon sont un seul maillage
 * (SuperHero_Male / Superhero_Female), qui porte donc les cinq cibles ; yeux et sourcils n'en ont aucune.
 *
 * Chemin « géométrie finalisée » (prévu au § 5.3 de la demande) : après validation et application des poids, le résultat est figé dans une
 * géométrie par profil, partagée par tous ses personnages : normales recalculées, articulation de l'épaule déplacée avec la chair (extras du
 * GLB), cibles d'apparence retirées du shader. Raison : cinq cibles et leurs normales dépassent les 16 attributs de sommet garantis sur
 * téléphone. Les autres cibles (expressions, parole), s'il y en a, sont conservées avec leurs poids.
 */
export const APPEAR_EXT = String.raw`(function(){
if (window.__PS_APPEAR__ || typeof THREE === 'undefined') return;
var PREFIX = 'Appearance_', own = function(o, k){ return Object.prototype.hasOwnProperty.call(o, k); };
var N = ['FaceRefined', 'BodySlim', 'ShoulderNatural', 'MuscleNatural', 'GarmentFit'].map(function(n){ return PREFIX + n; });
function ref(a){ var o = {}; N.forEach(function(n, i){ o[n] = a[i]; }); return Object.freeze(o); }
/* 01/01/2027 : premier poids (FaceRefined) fixé à celui des visages validés par l'auteur ; seul le corps varie d'une silhouette à l'autre. */
/* F01 à H03 : les six personnages de la planche, poids fournis par l'auteur. F04, F05, H04, H05 : silhouettes ajoutées pour la diversité
   des autres passagers (la demande exclut une morphologie unique par sexe). */
var PROFILES = Object.freeze({
  F01: ref([0.40, 0.70, 0.65, 0.80, 0.70]), H01: ref([0.10, 0.15, 0.40, 0.65, 0.15]), F02: ref([0.40, 0.65, 0.60, 0.80, 0.65]),
  H02: ref([0.10, 0.12, 0.45, 0.70, 0.12]), F03: ref([0.45, 0.68, 0.60, 0.80, 0.68]), H03: ref([0.10, 0.18, 0.40, 0.65, 0.18]),
  F04: ref([0.42, 0.25, 0.55, 0.70, 0.95]), F05: ref([0.40, 0.95, 0.75, 0.90, 0.55]), H04: ref([0.10, 0.02, 0.35, 0.52, 0.28]), H05: ref([0.10, 0.38, 0.55, 0.80, 0.14]),
  E01: ref([0, 0.55, 0.75, 0.90, 0.16]) });   /* enfant, fille ou garçon : buste plat, épaules étroites (avant, une fille avait un corps de femme réduit) */
/* identités visuelles de la planche */
var REFS = {
  F01: { sex: 'f', hairStyle: 'long', hair: 0x8d9296, skin: 0xf1cfb4, top: 0xf07c1e, pants: 0x4f739c, shoes: 0x17171a },
  H01: { sex: 'm', hairStyle: 'none', hair: 0x1a1210, skin: 0x6b4429, top: 0x2a52b4, pants: 0x45474c, shoes: 0x17171a },
  F02: { sex: 'f', hairStyle: 'long', hair: 0x4a3020, skin: 0xae7a50, top: 0xb32a48, pants: 0x4f739c, shoes: 0xf0f0ee },
  H02: { sex: 'm', hairStyle: 'simpleparted', hair: 0x1c1410, skin: 0xc08a5e, top: 0xa52a3a, pants: 0x46484d, shoes: 0xc4c6ca },
  F03: { sex: 'f', hairStyle: 'buns', hair: 0x7a3018, skin: 0xf1cfb4, top: 0x2a52b4, pants: 0x9b8467, shoes: 0x17171a },
  H03: { sex: 'm', hairStyle: 'simpleparted', hair: 0x1c1410, skin: 0xb07c52, top: 0x84bcbc, pants: 0xc9c0b2, shoes: 0x3a2416 } };
var PLAN = { m: [{ mesh: 'SuperHero_Male', morphs: N.slice() }], f: [{ mesh: 'Superhero_Female', morphs: N.slice() }] };

function applyCharacterAppearance(root, profileId, meshPlan){
  if (!root || typeof root.traverse !== 'function') throw new Error('Racine 3D invalide');
  if (!own(PROFILES, profileId)) throw new Error('Profil inconnu : ' + profileId); var weights = PROFILES[profileId];
  if (!Array.isArray(meshPlan) || !meshPlan.length) throw new Error('Manifeste morphologique absent');
  var byName = new Map(), dup = new Set(), pending = [], covered = new Set(), planned = new Set();
  root.traverse(function(n){ if (!n.isMesh) return; if (byName.has(n.name)) dup.add(n.name); byName.set(n.name, n); });
  meshPlan.forEach(function(e){ if (!e || typeof e.mesh !== 'string' || !Array.isArray(e.morphs) || !e.morphs.length) throw new Error('Entrée de manifeste invalide');
    var mesh = byName.get(e.mesh); if (!mesh || dup.has(e.mesh) || planned.has(e.mesh)) throw new Error('Mesh absent, ambigu ou dupliqué : ' + e.mesh); planned.add(e.mesh);
    var d = mesh.morphTargetDictionary, v = mesh.morphTargetInfluences; if (!d || !Array.isArray(v)) throw new Error('Morph targets absents : ' + e.mesh);
    new Set(e.morphs).forEach(function(m){ if (typeof m !== 'string' || m.indexOf(PREFIX) !== 0 || !own(d, m) || !own(weights, m)) throw new Error('Morph d\'apparence manquant : ' + e.mesh + '/' + m); var i = d[m], w = weights[m]; if (!Number.isInteger(i) || i < 0 || i >= v.length) throw new Error('Index de morph invalide : ' + m); if (!Number.isFinite(w) || w < 0 || w > 1) throw new Error('Poids d\'apparence invalide : ' + m); pending.push([mesh, i, w]); covered.add(m); });
    Object.keys(d).forEach(function(m){ if (m.indexOf(PREFIX) === 0 && e.morphs.indexOf(m) < 0) throw new Error('Morph d\'apparence non déclaré : ' + e.mesh + '/' + m); }); });
  byName.forEach(function(mesh, name){ if (Object.keys(mesh.morphTargetDictionary || {}).some(function(m){ return m.indexOf(PREFIX) === 0; }) && (!planned.has(name) || dup.has(name))) throw new Error('Mesh d\'apparence non déclaré ou ambigu : ' + name); });
  Object.keys(weights).forEach(function(m){ if (weights[m] !== 0 && !covered.has(m)) throw new Error('Profil incomplet : ' + m); });
  pending.forEach(function(p){ p[0].morphTargetInfluences[p[1]] = p[2]; }); root.userData.appearanceProfileId = profileId; root.updateMatrixWorld(true); return { profileId: profileId, applied: pending.length }; }

function unit(a){ if (!a.normalized) return 1; var r = a.array; return r instanceof Int16Array ? 1 / 32767 : r instanceof Uint16Array ? 1 / 65535 : r instanceof Int8Array ? 1 / 127 : 1 / 255; }
/* fige les cibles d'apparence du maillage dans sa propre géométrie (clonée) ; les autres cibles restent vivantes */
function bake(mesh){ var d = mesh.morphTargetDictionary || {}, v = mesh.morphTargetInfluences || [], g = mesh.geometry.clone(), P = mesh.geometry.attributes.position, MA = mesh.geometry.morphAttributes.position || [], n = P.count, dq = unit(P), pos = new Float32Array(n * 3), i;
  for (i = 0; i < n; i++) { pos[i * 3] = P.getX(i) * dq; pos[i * 3 + 1] = P.getY(i) * dq; pos[i * 3 + 2] = P.getZ(i) * dq; }
  var key = {}, can = new Int32Array(n), nc = 0; for (i = 0; i < n; i++) { var k = Math.round(pos[i * 3] * 2e4) + '_' + Math.round(pos[i * 3 + 1] * 2e4) + '_' + Math.round(pos[i * 3 + 2] * 2e4); if (key[k] == null) key[k] = nc++; can[i] = key[k]; }   /* soudure d'après la pose d'origine */
  var names = Object.keys(d), keep = names.filter(function(m){ return m.indexOf(PREFIX) !== 0; });
  names.forEach(function(m){ if (m.indexOf(PREFIX) !== 0 || !v[d[m]]) return; var A = MA[d[m]], w = v[d[m]] * unit(A); for (var q = 0; q < n; q++) { pos[q * 3] += A.getX(q) * w; pos[q * 3 + 1] += A.getY(q) * w; pos[q * 3 + 2] += A.getZ(q) * w; } });
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  /* normales : moyenne des faces autour de chaque sommet soudé (aucune couture visible) */
  var nn = new Float64Array(nc * 3), I = g.index, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); for (var t = 0; t < I.count; t += 3) { var x = I.getX(t), y = I.getX(t + 1), z = I.getX(t + 2); a.fromArray(pos, x * 3); b.fromArray(pos, y * 3).sub(a); c.fromArray(pos, z * 3).sub(a); b.cross(c); [x, y, z].forEach(function(s){ var o = can[s] * 3; nn[o] += b.x; nn[o + 1] += b.y; nn[o + 2] += b.z; }); }
  var nor = new Float32Array(n * 3); for (i = 0; i < n; i++) { var o = can[i] * 3, l = Math.hypot(nn[o], nn[o + 1], nn[o + 2]) || 1; nor[i * 3] = nn[o] / l; nor[i * 3 + 1] = nn[o + 1] / l; nor[i * 3 + 2] = nn[o + 2] / l; } g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  var dict = {}, inf = [], left = []; keep.forEach(function(m){ dict[m] = left.length; left.push(MA[d[m]]); inf.push(v[d[m]]); }); g.morphAttributes = left.length ? { position: left } : {}; g.computeBoundingBox(); g.computeBoundingSphere(); mesh.geometry = g;
  if (left.length) { mesh.morphTargetDictionary = dict; mesh.morphTargetInfluences = inf; } else { mesh.morphTargetDictionary = undefined; mesh.morphTargetInfluences = undefined; if (mesh.material) { mesh.material = mesh.material.clone(); mesh.material.morphTargets = false; mesh.material.morphNormals = false; } } return g; }
/* articulations déplacées avec la chair : position de l'os et matrice de liaison (poids et rotations inchangés) */
function moveJoints(root, mesh, weights, extras){ var sh = new THREE.Vector3(), any = false; Object.keys(extras || {}).forEach(function(m){ if (extras[m].upperarm && weights[m]) { sh.addScaledVector(new THREE.Vector3().fromArray(extras[m].upperarm), weights[m]); any = true; } }); if (!any) return;
  root.updateMatrixWorld(true); var B = {}; root.traverse(function(o){ if (o.isBone) B[o.name] = o; }); var sks = []; root.traverse(function(o){ if (o.isSkinnedMesh) { o.skeleton = new THREE.Skeleton(o.skeleton.bones, o.skeleton.boneInverses.map(function(q){ return q.clone(); })); sks.push(o); } });
  ['l', 'r'].forEach(function(s){ var u = B['upperarm_' + s], dl = sh.clone(); if (s === 'r') dl.x *= -1; if (!u) return; var bones = []; u.traverse(function(o){ if (o.isBone) bones.push(o); });
    sks.forEach(function(o){ bones.forEach(function(b){ var i = o.skeleton.bones.indexOf(b); if (i < 0) return; var S = new THREE.Matrix4().multiplyMatrices(b.matrixWorld, o.skeleton.boneInverses[i]).invert(), p0 = new THREE.Vector3().applyMatrix4(S), p1 = dl.clone().applyMatrix4(S).sub(p0); o.skeleton.boneInverses[i].multiply(new THREE.Matrix4().makeTranslation(-p1.x, -p1.y, -p1.z)); }); });
    var pi = new THREE.Matrix4().copy(u.parent.matrixWorld).invert(), z = new THREE.Vector3().applyMatrix4(pi); u.position.add(dl.clone().applyMatrix4(pi).sub(z)); }); root.updateMatrixWorld(true); }
/* 27/12/2026 00:05 (auteur : « des membres plus raffinés et fins pour les femmes et des cous moins hypertrophiés pour les hommes ») : chaque membre est resserré autour de l'axe de
   son os, en proportion du poids de cet os (continu, sans marche ni couture ouverte). Les longueurs, les articulations et la peau ne changent pas. Coefficients [ESTIMÉ], réglés sur captures. */
var FIN = { f: { upperarm: 0.70, lowerarm: 0.73, hand: 0.86, doigt: 0.80, thigh: 0.88, calf: 0.80, neck: 0.84 }, m: { upperarm: 0.90, lowerarm: 0.91, hand: 0.93, doigt: 0.90, thigh: 0.96, calf: 0.94, neck: 0.70 } };
function affiner(mesh, sex){ var K = FIN[sex], g = mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, sk = mesh.skeleton, B = {}, S = [], bi = new THREE.Matrix4().copy(mesh.bindMatrix).invert(), G = ['getX', 'getY', 'getZ', 'getW'];
  sk.bones.forEach(function(b, i){ B[b.name] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()).applyMatrix4(bi); });
  sk.bones.forEach(function(b, i){ var m = /^(upperarm|lowerarm|hand|thigh|calf|thumb|index|middle|ring|pinky)(_0\d)?_([lr])$/.exec(b.name), k, e; if (b.name === 'neck_01') { k = K.neck; e = 'Head'; } else if (m) { k = K[m[1]] || K.doigt; e = m[2] ? null : { upperarm: 'lowerarm_', lowerarm: 'hand_', hand: 'middle_01_', thigh: 'calf_', calf: 'foot_' }[m[1]] + m[3]; if (m[2]) { var c = b.children.filter(function(q){ return q.isBone; })[0]; e = c && c.name; } } if (k && e && B[e]) S[i] = { a: B[b.name], d: B[e].clone().sub(B[b.name]).normalize(), k: 1 - k }; });
  var v = new THREE.Vector3(), r = new THREE.Vector3(), o = new THREE.Vector3(); for (var i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); o.set(0, 0, 0); for (var j = 0; j < 4; j++) { var s = S[SI[G[j]](i)], w = SW[G[j]](i) * unit(SW); if (!s || !w) continue; r.copy(v).sub(s.a); r.addScaledVector(s.d, -r.dot(s.d)); o.addScaledVector(r, -s.k * w); } v.add(o); P.setXYZ(i, v.x, v.y, v.z); } P.needsUpdate = true; }
/* 27/12/2026 09:17 (liste de l'auteur : « les doigts des femmes sont trop longs, diviser la longueur par deux ») : chaque doigt est raccourci le long de son axe, depuis sa première
   articulation ; les phalanges suivantes suivent, donc le doigt plie au bon endroit. Coefficients [ESTIMÉ], réglés sur captures. */
var LONG = { f: { doigt: 0.56, pouce: 0.72 }, m: { doigt: 0.78, pouce: 0.86 } };
function raccourcir(mesh, sex){ var K = LONG[sex], g = mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, sk = mesh.skeleton, bm = mesh.bindMatrix, bi = new THREE.Matrix4().copy(bm).invert(), G = ['getX', 'getY', 'getZ', 'getW'], F = [], D = [], uw = unit(SW), pos = function(i){ return new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()); };
  sk.bones.forEach(function(b, i){ var m = /^(thumb|index|middle|ring|pinky)_0\d_([lr])$/.exec(b.name); if (!m) return; var n = m[1] + m[2], f = D[n] || (D[n] = { k: m[1] === 'thumb' ? K.pouce : K.doigt, b: [] }); f.b.push([b.name, i, pos(i)]); F[i] = f; });
  Object.keys(D).forEach(function(n){ var f = D[n]; f.b.sort(function(x, y){ return x[0] < y[0] ? -1 : 1; }); f.o = f.b[0][2]; f.d = f.b[f.b.length - 1][2].clone().sub(f.o).normalize(); });
  var v = new THREE.Vector3(), r = new THREE.Vector3(), o = new THREE.Vector3(); for (var i = 0; i < P.count; i++) { var fait = null; o.set(0, 0, 0); v.fromBufferAttribute(P, i).applyMatrix4(bm); for (var j = 0; j < 4; j++) { var f = F[SI[G[j]](i)], w = SW[G[j]](i) * uw; if (!f || !w) continue; var t = r.copy(v).sub(f.o).dot(f.d); if (t > 0) { o.addScaledVector(f.d, -(1 - f.k) * t * w); fait = f; } } if (!fait) continue; v.add(o).applyMatrix4(bi); P.setXYZ(i, v.x, v.y, v.z); } P.needsUpdate = true;
  Object.keys(D).forEach(function(n){ var f = D[n], av = null; f.b.forEach(function(q){ var e = q[2].clone().sub(f.o), dl = f.d.clone().multiplyScalar(-(1 - f.k) * Math.max(0, e.dot(f.d))); if (av) { var L = new THREE.Matrix3().setFromMatrix4(sk.boneInverses[av.i]); sk.bones[q[1]].position.add(dl.clone().sub(av.dl).applyMatrix3(L)); } av = { i: q[1], dl: dl }; q.dl = dl; }); });
  Object.keys(D).forEach(function(n){ D[n].b.forEach(function(q){ sk.boneInverses[q[1]].multiply(new THREE.Matrix4().makeTranslation(-q.dl.x, -q.dl.y, -q.dl.z)); }); }); }
/* modèle d'un profil : clone du modèle d'origine, profil appliqué puis figé ; mis en cache par l'appelant */
function build(raw, sex, id){ var root = THREE.SkeletonUtils.clone(raw); applyCharacterAppearance(root, id, PLAN[sex]); var mesh = root.getObjectByName(PLAN[sex][0].mesh); bake(mesh); moveJoints(root, mesh, PROFILES[id], (mesh.userData || {}).articulations); affiner(mesh, sex); raccourcir(mesh, sex); lisserCou(mesh, sex); raccourcirCou(root, mesh); root.userData.appearanceProfileId = id; return root; }
function profileFor(sex, r, ref){ if (ref && own(PROFILES, ref)) return ref; var L = sex === 'f' ? ['F01', 'F02', 'F03', 'F04', 'F05'] : ['H01', 'H02', 'H03', 'H04', 'H05']; return L[Math.floor(((r * 31.7) % 1) * L.length) % L.length]; }
/* les clips viennent d'un mannequin dont les os n'ont pas les longueurs de nos corps : leurs pistes de position étiraient les épaules des femmes
   de 8 cm de chaque côté et allongeaient les bras de 10 %. On ne garde que les rotations, et la position du bassin à l'échelle des jambes. */
function retarget(clips, root){ var B = {}, out = {}; root.traverse(function(o){ if (o.isBone) B[o.name] = o; }); var leg = B.calf_l.position.length() + B.foot_l.position.length();
  Object.keys(clips).forEach(function(n){ var c = clips[n], T = {}; c.tracks.forEach(function(t){ T[t.name] = t; }); var q = T['calf_l.position'], f = T['foot_l.position'], L = q && f ? Math.hypot(q.values[0], q.values[1], q.values[2]) + Math.hypot(f.values[0], f.values[1], f.values[2]) : leg, k = leg / L;
    out[n] = new THREE.AnimationClip(c.name, c.duration, c.tracks.filter(function(t){ return !/\.(position|scale)$/.test(t.name) || t.name === 'pelvis.position' || /\.morphTargetInfluences/.test(t.name) && !new RegExp(PREFIX).test(t.name); }).map(function(t){ if (t.name !== 'pelvis.position') return t; t = t.clone(); for (var i = 0; i < t.values.length; i++) t.values[i] *= k; return t; })); }); return out; }
/* 29/12/2026 20:52 (auteur : « cous trop gros, diminuer la taille par 2, moins marqués, pas de creux dans la nuque »). Entre le col et la mâchoire, la peau est ramenée vers une colonne lisse : section moitié de
   l'ancienne, sans cordes ni creux (les sommets rejoignent une ellipse régulière), nuque droite du crâne au dos. Fondu progressif en haut et en bas. Coefficients [ESTIMÉ], réglés sur captures. */
var COU = { f: [0.0315, 0.0345], m: [0.0365, 0.0395] };
function lisserCou(mesh, sex){ var g = mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, sk = mesh.skeleton, bi = new THREE.Matrix4().copy(mesh.bindMatrix), G = ['getX', 'getY', 'getZ', 'getW'], uw = unit(SW), N = {}, B = {};
  sk.bones.forEach(function(b, i){ N[i] = b.name; B[b.name] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()); }); var a = B.neck_01, h = B.Head; if (!a || !h) return; var inv = new THREE.Matrix4().copy(bi).invert(), ax = h.clone().sub(a), L = ax.length(), H = (h.y - B.foot_l.y) / 1.45, v = new THREE.Vector3(), c = new THREE.Vector3(), sm = function(x, y, t){ t = Math.max(0, Math.min(1, (t - x) / (y - x))); return t * t * (3 - 2 * t); }, R = COU[sex], n = 0, NN = g.attributes.normal, un = unit(NN), NF = new Float32Array(P.count * 3), AC = new Float32Array(P.count), nv = new THREE.Vector3(), r3 = new THREE.Matrix3().setFromMatrix4(bi), ri = new THREE.Matrix3().setFromMatrix4(inv); for (var q0 = 0; q0 < P.count; q0++) { NF[q0 * 3] = NN.getX(q0) * un; NF[q0 * 3 + 1] = NN.getY(q0) * un; NF[q0 * 3 + 2] = NN.getZ(q0) * un; }
  for (var i = 0; i < P.count; i++) { var w = 0; for (var j = 0; j < 4; j++) if (/^neck_01$|^Head$|^spine_03$|^clavicle/.test(N[SI[G[j]](i)])) w += SW[G[j]](i) * uw; if (w < 0.6) continue; v.fromBufferAttribute(P, i).applyMatrix4(bi); var t = v.clone().sub(a).dot(ax) / (L * L); if (t < -0.35 || t > 1.45) continue; c.copy(a).addScaledVector(ax, t); var dx = v.x - c.x, dz = v.z - c.z, r = Math.hypot(dx, dz); if (r > 0.13 * H || r < 1e-5) continue;
    /* la mâchoire et le menton ne bougent pas : la limite haute monte vers l'arrière */ var av = dz / r, haut = 1.02 - 0.42 * Math.max(0, av) + 0.30 * Math.max(0, -av), k = sm(-0.32, 0.12, t) * (1 - sm(haut - 0.30, haut + 0.12, t)); if (k <= 0) continue; var ev = 1 + 0.24 * Math.pow(1 - Math.min(1, Math.max(0, t)), 2) + 0.10 * sm(0.6, 1.1, t), ea = R[0] * H * ev, eb = R[1] * H * ev, q = 1 / Math.hypot(dx / r / ea, dz / r / eb); q = Math.min(q, r * 1.25 + 0.012 * H); v.x += dx / r * (q - r) * k; v.z += dz / r * (q - r) * k; v.applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); /* normales régulières : plus d'ombre en creux */ nv.set(NF[i * 3], NF[i * 3 + 1], NF[i * 3 + 2]).applyMatrix3(r3).normalize(); nv.lerp(c.set(dx / r / ea, 0.10, dz / r / eb).normalize(), Math.min(1, k * 1.4)).applyMatrix3(ri).normalize(); NF[i * 3] = nv.x; NF[i * 3 + 1] = nv.y; NF[i * 3 + 2] = nv.z; AC[i] = Math.min(1, k * 1.5); n++; } P.needsUpdate = true; g.setAttribute('normal', new THREE.BufferAttribute(NF, 3)); g.setAttribute('aCou', new THREE.BufferAttribute(AC, 1)); mesh.userData.cou = n; }
/* 29/12/2026 21:27 (auteur : « diminue par 2 la longueur des cous de tous les personnages, consigne globale »). L'os de la tête est rapproché de la base du cou : tête, yeux, cheveux, barbe et casque descendent
   ensemble ; la peau tenue par l'os du cou est tassée dans la même proportion, sans pli ni marche. S'applique à tous : passagers, équipage, sol, élèves. */
var COUL = 0.50;   /* moitié exacte ; 0,62 posait la tête sur les épaules */
function raccourcirCou(root, mesh){ var hd = null; root.traverse(function(o){ if (!hd && o.isBone && o.name === 'Head') hd = o; }); if (!hd) return; var g = mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, sk = mesh.skeleton, bm = mesh.bindMatrix, inv = new THREE.Matrix4().copy(bm).invert(), G = ['getX', 'getY', 'getZ', 'getW'], uw = unit(SW), pos = function(n){ var i = -1; sk.bones.forEach(function(b, k){ if (b.name === n) i = k; }); return [i, new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert())]; }, a = pos('neck_01'), h = pos('Head'), ax = h[1].clone().sub(a[1]), L2 = ax.lengthSq(), v = new THREE.Vector3();
  hd.position.multiplyScalar(1 - COUL); for (var i = 0; i < P.count; i++) { var w = 0; for (var j = 0; j < 4; j++) if (SI[G[j]](i) === a[0]) w += SW[G[j]](i) * uw; if (!w) continue; v.fromBufferAttribute(P, i).applyMatrix4(bm); var t = v.clone().sub(a[1]).dot(ax) / L2; if (t <= 0) continue; v.addScaledVector(ax, -COUL * Math.min(1, t) * w).applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); } P.needsUpdate = true; mesh.userData.longCou = Math.sqrt(L2); }
window.__PS_APPEAR__ = { COU: COU, COUL: COUL, PROFILES: PROFILES, REFS: REFS, PLAN: PLAN, NAMES: N, apply: applyCharacterAppearance, bake: bake, build: build, profileFor: profileFor, retarget: retarget };
})();`;
