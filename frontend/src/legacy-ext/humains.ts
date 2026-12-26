/** R3DI — personnages humains 3D articulés (squelette et animations), demande de l'auteur du 07/12/2026 02:31 (« Go 1 à 6… Go 3D »)
 *  avec, pour référence de rendu, la planche « Personnages et équipage / Embarquement et passerelle » du même jour.
 *
 *  Ressources : Quaternius « Universal Base Characters » (corps homme et femme texturés : visage, yeux, sourcils ; cheveux et barbe)
 *  et « Universal Animation Library » 1 et 2 (squelette humanoïde commun, animations),
 *  licence CC0 1.0 (domaine public), voir docs/r3di/RESSOURCES.md. Réduites pour le web (tools/r3di_pack.mjs) : 14 + 5 animations
 *  retenues (marche, marche « formelle », marche en portant, attente, regard autour, discussion, téléphone, bras croisés,
 *  s'asseoir, assis, assis en parlant, hochement, se lever, interaction, ramasser, demi-tours), maillages quantifiés ; ≈ 2,7 Mo.
 *  Chargement paresseux (au premier besoin), modèles clonés avec SkeletonUtils, un AnimationMixer par personnage, transitions
 *  fondues (crossFade). Le mannequin n'a ni visage ni cheveux ni vêtements : on colore les régions du corps selon l'os qui porte
 *  chaque sommet (haut, bas, peau, chaussures) et on ajoute cheveux (calotte ou chignon), casquette et cravate / foulard pour
 *  l'équipage (cheveux et casquette : placement sur la tête à reprendre, désactivés). C'est une étape : la référence photoréaliste demandera des personnages plus détaillés (visages, cheveux, tissus).
 *  API (dans le moteur) : window.__PS_HUMAN__.make(opts) → { obj, play(nom, fondu), mixer } ; ready() ; clips. */
import M from '../../assets/r3di/ubc_m.glb';
import F from '../../assets/r3di/ubc_f.glb';
import A1 from '../../assets/r3di/anim_1.glb';
import A2 from '../../assets/r3di/anim_2.glb';
import HSP from '../../assets/r3di/hair_simpleparted.glb';
import HBZ from '../../assets/r3di/hair_buzzed.glb';
import HLG from '../../assets/r3di/hair_long.glb';
import HBN from '../../assets/r3di/hair_buns.glb';
import HBD from '../../assets/r3di/hair_beard.glb';
import HBF from '../../assets/r3di/hair_buzzedfemale.glb';
import GLTF from '../vendor/GLTFLoader.r128.txt';
import SKU from '../vendor/SkeletonUtils.r128.txt';

export const HUMAN_EXT = String.raw`(function(){
if (window.__PS_HUMAN__) return;
var H = { st: 0, tpl: {}, clips: {}, mix: [], cb: [] };
function b64(s){ var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
/* 15/12/2026 (« en mode mobile je n'ai rien vu, pas de passagers ») : sur certains processeurs graphiques de téléphone, le shader des
   personnages articulés (peau à ~70 os, couleurs par zone, drapé) ne se compile pas ; ils devenaient alors invisibles et remplaçaient
   les silhouettes simples. Essai de compilation dès le chargement : en cas d'échec, les personnages 3D sont désactivés et les
   silhouettes simplifiées (passerelle, cabine, poste) restent affichées ; un message l'indique une fois. */
function gpuOK(){ try { if (window.__PS_FORCE_GPU_FAIL__) return gpuFail('essai forcé'); if (typeof renderer === 'undefined' || !renderer.compile) return true;
    var cap = renderer.capabilities, gl = renderer.getContext(), nb = 0; H.tpl.m.traverse(function(q){ if (q.isSkinnedMesh) nb = Math.max(nb, q.skeleton.bones.length); });
    if (!cap.floatVertexTextures && nb * 4 + 80 > gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)) return gpuFail('os ' + nb + ' > uniformes ' + gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS));
    var sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), h = make({ sex: 'f', seed: 0.5 }); if (!h) return true; sc.add(h.obj); var n0 = renderer.info.programs.length;
    renderer.compile(sc, cam); var bad = renderer.info.programs.filter(function(pr){ return pr.diagnostics && pr.diagnostics.runnable === false; }); sc.remove(h.obj); drop(h);
    H.gpu = { bones: nb, floatTex: !!cap.floatVertexTextures, progs: renderer.info.programs.length - n0 };
    return bad.length ? gpuFail('shader : ' + String((bad[0].diagnostics.vertexShader || {}).log || (bad[0].diagnostics.fragmentShader || {}).log || bad[0].diagnostics.programLog || '').slice(0, 160)) : true;
  } catch (e) { console.warn('R3DI essai GPU', e); return true; } }
function gpuFail(why){ H.st = -1; H.gpuFail = why; console.warn('R3DI personnages 3D désactivés :', why); try { flash('Personnages 3D non pris en charge par cet appareil : silhouettes simplifiées affichées', 'am'); } catch (e) {} H.cb.splice(0); return false; }
function load(){ if (H.st) return; H.st = 1; try {
    var DD = null; try { DD = window.__PS_HUMAN_DATA__ || (window.parent && window.parent.__PS_HUMAN_DATA__); } catch (e) {} if (!DD) { H.st = -1; return; }
    if (!THREE.GLTFLoader) (0, eval)(DD.gltf); if (!THREE.SkeletonUtils) (0, eval)(DD.sku);
    var L = new THREE.GLTFLoader(), G = DD.glb, HK = Object.keys(G.hair || {}), left = 4 + HK.length, done = function(){ if (--left) return; H.st = 2; if (!gpuOK()) return; H.cb.splice(0).forEach(function(f){ try { f(); } catch (e) {} }); }, fail = function(e){ H.st = -1; console.warn('R3DI', e); };
    H.hair = {};
    L.parse(b64(G.m), '', function(g){ try { H.tpl.m = g.scene; } catch (e) { console.warn('R3DI prep', e); } done(); }, fail);
    L.parse(b64(G.f), '', function(g){ try { H.tpl.f = g.scene; } catch (e) { console.warn('R3DI prep', e); } done(); }, fail);
    L.parse(b64(G.a1), '', function(g){ g.animations.forEach(function(c){ H.clips[c.name] = c; }); done(); }, fail);
    L.parse(b64(G.a2), '', function(g){ g.animations.forEach(function(c){ H.clips[c.name] = c; }); done(); }, fail);
    HK.forEach(function(k){ L.parse(b64(G.hair[k]), '', function(g){ var sm = null; g.scene.traverse(function(o){ if (!sm && o.isSkinnedMesh) sm = o; }); if (sm && /buzzed/.test(k)) sm.userData.flat = 1; H.hair[k] = sm; done(); }, fail); });
  } catch (e) { H.st = -1; console.warn('R3DI', e); } }
/* région de chaque sommet selon l'os dominant : 0 haut, 1 bas, 2 peau, 3 chaussures */
function region(name){ var n = String(name).toLowerCase(); if (/head|neck|hand|finger|thumb|index|middle|ring|pinky/.test(n)) return 2; if (/foot|toe|ball/.test(n)) return 3; if (/thigh|calf|leg|knee|shin|pelvis|hip|upperleg|lowerleg/.test(n)) return 1; return 0; }
function comp(a, i, k){ return k === 0 ? a.getX(i) : k === 1 ? a.getY(i) : k === 2 ? a.getZ(i) : a.getW(i); }   /* r128 : pas de getComponent */
/* VÊTEMENTS NON COLLÉS ET SILHOUETTES (14/12/2026, demande de l'auteur : « personnages trop bodybuildés, femmes = corps fins,
   vêtements non collés au corps », sans nouveaux modèles). Sur le maillage d'origine, une fois par modèle :
   lissage de Taubin (λ 0,5 / μ −0,53, 20 passes, sans rétrécissement) des seules zones habillées (torse, bras, jambes) → le relief
   musculaire disparaît sous le tissu ; sommets soudés par position pour ne pas ouvrir les coutures. Le décalage obtenu est un attribut
   (aSm) appliqué dans le shader avant la peau, avec un léger gonflement le long de la normale (vêtement porté, pas peint) ; chez les
   femmes, un amincissement le long de la normale avant le gonflement. Unité : mètres convertis dans l'unité du maillage quantifié. */
function drape(g, reg, root){ var P = g.attributes.position, n = P.count, dq = P.normalized ? (P.array instanceof Int16Array ? 1 / 32767 : P.array instanceof Uint16Array ? 1 / 65535 : P.array instanceof Int8Array ? 1 / 127 : 1 / 255) : 1;
  var pos = new Float32Array(n * 3), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (var i = 0; i < n; i++) { pos[i * 3] = P.getX(i) * dq; pos[i * 3 + 1] = P.getY(i) * dq; pos[i * 3 + 2] = P.getZ(i) * dq; for (var a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], pos[i * 3 + a]); mx[a] = Math.max(mx[a], pos[i * 3 + a]); } }
  var ext = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]); root.userData.upm = ext / 1.78;   /* unités du maillage par mètre (≈ taille du modèle) [ESTIMÉ] */
  var eps = ext * 1e-5, key = {}, can = new Int32Array(n), nc = 0, rep = [];
  for (var j = 0; j < n; j++) { var k = Math.round(pos[j * 3] / eps) + '_' + Math.round(pos[j * 3 + 1] / eps) + '_' + Math.round(pos[j * 3 + 2] / eps); if (key[k] == null) { key[k] = nc++; rep.push(j); } can[j] = key[k]; }
  var nb = []; for (var c = 0; c < nc; c++) nb.push([]); var I = g.index, tri = I ? I.count : n, gi = function(t){ return I ? I.getX(t) : t; };
  var addE = function(x, y){ if (x !== y && nb[x].indexOf(y) < 0) nb[x].push(y); };
  for (var t = 0; t < tri; t += 3) { var A = can[gi(t)], B = can[gi(t + 1)], C = can[gi(t + 2)]; addE(A, B); addE(B, A); addE(B, C); addE(C, B); addE(A, C); addE(C, A); }
  var cur = new Float32Array(nc * 3), cloth = new Uint8Array(nc); for (var q = 0; q < nc; q++) { var r0 = rep[q]; cur[q * 3] = pos[r0 * 3]; cur[q * 3 + 1] = pos[r0 * 3 + 1]; cur[q * 3 + 2] = pos[r0 * 3 + 2]; cloth[q] = reg[r0] < 1.5 ? 1 : 0; }
  var orig = cur.slice(), tmp = new Float32Array(nc * 3);
  for (var it = 0; it < 16; it++) { var lam = it % 2 ? -0.53 : 0.5; tmp.set(cur);
    for (var v = 0; v < nc; v++) { if (!cloth[v] || !nb[v].length) continue; var L = nb[v], sx = 0, sy = 0, sz = 0; for (var u = 0; u < L.length; u++) { sx += tmp[L[u] * 3]; sy += tmp[L[u] * 3 + 1]; sz += tmp[L[u] * 3 + 2]; }
      cur[v * 3] = tmp[v * 3] + lam * (sx / L.length - tmp[v * 3]); cur[v * 3 + 1] = tmp[v * 3 + 1] + lam * (sy / L.length - tmp[v * 3 + 1]); cur[v * 3 + 2] = tmp[v * 3 + 2] + lam * (sz / L.length - tmp[v * 3 + 2]); } }
  var d = new Float32Array(n * 3); for (var w = 0; w < n; w++) { var cc = can[w]; d[w * 3] = cur[cc * 3] - orig[cc * 3]; d[w * 3 + 1] = cur[cc * 3 + 1] - orig[cc * 3 + 1]; d[w * 3 + 2] = cur[cc * 3 + 2] - orig[cc * 3 + 2]; }
  g.setAttribute('aSm', new THREE.BufferAttribute(d, 3)); }
/* 19/12/2026 (O_3D_SUP § 14) : bas du haut, encolure, poignets et chevilles coupés NET. Avant, la limite suivait l'os dominant de chaque
   sommet : ourlet en dents de scie, et une bande de la couleur du pantalon au cou et aux poignets (la valeur interpolée passait de 0 à 2
   par 1). Maintenant, chaque sommet porte trois distances signées en mètres (aCut) : au-dessus de l'ourlet, dans la peau nue (au-delà du
   poignet ou de l'encolure), dans la chaussure. Le signe interpolé donne une ligne continue, quel que soit le maillage. */
function cuts(o){ var g = o.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = o.skeleton, n = P.count, B = {}, A = P.array, dq = P.normalized ? (A instanceof Int16Array ? 1 / 32767 : A instanceof Uint16Array ? 1 / 65535 : A instanceof Int8Array ? 1 / 127 : 1 / 255) : 1;
  sk.bones.forEach(function(b, i){ B[b.name] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()); });
  var sub = function(a, b){ return a.clone().sub(b); }, up = sub(B.neck_01, B.pelvis).normalize(), u = sub(B.Head, B.foot_l).dot(up) / 1.45, lat = sub(B.thigh_l, B.thigh_r).normalize(), fwd = sub(B.ball_l, B.foot_l); fwd.addScaledVector(up, -fwd.dot(up)).normalize();
  var col = up.clone().addScaledVector(fwd, 0.5).normalize(), neck = B.neck_01.clone().addScaledVector(up, 0.008 * u), hem = B.pelvis.clone().addScaledVector(up, 0.075 * u), out = new Float32Array(n * 3), v = new THREE.Vector3(), L = function(x){ return Math.max(-0.1, Math.min(0.1, x / u)); };
  for (var i = 0; i < n; i++) { var b = 0, bw = -1; for (var k = 0; k < 4; k++) { var w = comp(sw, i, k); if (w > bw) { bw = w; b = comp(si, i, k); } } var nm = sk.bones[b].name, sd = /_r$/.test(nm) ? 'r' : 'l';
    v.set(P.getX(i) * dq, P.getY(i) * dq, P.getZ(i) * dq).applyMatrix4(o.bindMatrix); var arm = /arm_|hand|thumb|index|middle|ring|pinky/.test(nm);
    out[i * 3] = arm || /clavicle/.test(nm) ? 0.1 : L(sub(v, hem).dot(up));
    out[i * 3 + 1] = arm ? L(sub(v, B['hand_' + sd]).dot(sub(B['hand_' + sd], B['lowerarm_' + sd]).normalize()) + 0.012 * u) : /Head|neck|spine_03|clavicle/.test(nm) ? L(sub(v, neck).dot(col)) : -0.1;
    out[i * 3 + 2] = /foot|ball|calf/.test(nm) ? L(0.012 * u - sub(v, B['foot_' + sd]).dot(up)) : -0.1; }
  g.setAttribute('aCut', new THREE.BufferAttribute(out, 3)); }
/* profil du buste mesuré sur le corps figé, en mètres et en pose de repos : avant du tissu et demi-axes par hauteur (tous les 2 cm). L'uniforme
   (ceinture, cravate, insignes) se pose dessus ; ses cotes étaient saisies pour l'ancien corps, plus large. */
function bust(root, o){ root.updateMatrixWorld(true); var g = o.geometry, P = g.attributes.position, sk = o.skeleton, A = P.array, dq = P.normalized ? (A instanceof Int16Array ? 1 / 32767 : 1 / 65535) : 1, M = new THREE.Matrix4().multiplyMatrices(sk.bones[0].matrixWorld, sk.boneInverses[0]).multiply(o.bindMatrix), v = new THREE.Vector3(), T = {}, sh = [[0, -1], [0, -1], [0, -1], [0, -1]];   /* épaule gauche et droite : point intérieur, point extérieur */ var jb = sk.bones.filter(function(b){ return b.name === 'upperarm_l'; })[0], ja = jb ? Math.abs(jb.getWorldPosition(new THREE.Vector3()).x) : 0.17;
  for (var i = 0; i < P.count; i++) { var b = 0, bw = -1; for (var k = 0; k < 4; k++) { var w = comp(g.attributes.skinWeight, i, k); if (w > bw) { bw = w; b = comp(g.attributes.skinIndex, i, k); } } if (!/spine|pelvis|neck|clavicle|thigh/.test(sk.bones[b].name)) continue; v.set(P.getX(i) * dq, P.getY(i) * dq, P.getZ(i) * dq).applyMatrix4(M); [0.55 * ja, 0.95 * ja].forEach(function(xs, k){ if (Math.abs(Math.abs(v.x) - xs) < 0.014) { var e = (v.x > 0 ? 0 : 1) + 2 * k; if (v.y > sh[e][0]) sh[e] = [v.y, i]; } }); var q = Math.round(v.y / 0.02), t = T[q] || (T[q] = { f: -9, b: 9, w: 0 }); if (Math.abs(v.x) < 0.05) t.f = Math.max(t.f, v.z); t.b = Math.min(t.b, v.z); t.w = Math.max(t.w, Math.abs(v.x)); t.F = Math.max(t.F == null ? -9 : t.F, v.z); }
  root.userData.shoulder = sh; root.userData.bust = function(y){ for (var d = 0; d < 4; d++) { var a = T[Math.round(y / 0.02) + d] || T[Math.round(y / 0.02) - d]; if (a && a.f > -9) return a; } return null; }; }
function shoeCol(f, crew, r){ return crew ? 0x0d0d10 : r * 5.1 % 1 < 0.55 ? [0x111114, 0x2b1a12, 0x3a2416][Math.floor(r * 17) % 3] : (f ? [0x6b1b2a, 0xc9b49a, 0x1d2a44][Math.floor(r * 23) % 3] : [0x5a3a22, 0x6b6b6b, 0x1d2a44][Math.floor(r * 23) % 3]); }
function prep(root){ root.traverse(function(o){ if (!o.isSkinnedMesh) return; o.frustumCulled = false; if (!/Superhero/i.test((o.material && o.material.name) || '')) return; o.userData.body = 1; var g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bones = o.skeleton.bones, n = si.count, reg = new Float32Array(n);
    for (var i = 0; i < n; i++) { var best = 0, bw = -1; for (var k = 0; k < 4; k++) { var w = comp(sw, i, k); if (w > bw) { bw = w; best = comp(si, i, k); } } reg[i] = region(bones[best] && bones[best].name); }
    g.setAttribute('aReg', new THREE.BufferAttribute(reg, 1)); o.frustumCulled = false;
    try { bust(root, o); } catch (e) { console.warn('R3DI buste', e); }
    try { cuts(o); } catch (e) { console.warn('R3DI coupes', e); }
    try { drape(g, reg, root); } catch (e) { console.warn('R3DI drapé', e); }
    /* sommet du crâne dans le repère de l'os de la tête (pour poser cheveux et casquette au bon endroit) */
    try { root.updateMatrixWorld(true); var hb = -1; bones.forEach(function(b, j){ if (hb < 0 && /head/i.test(b.name)) hb = j; }); if (hb >= 0) { var P = g.attributes.position, dq = P.normalized ? (P.array instanceof Int16Array ? 1 / 32767 : P.array instanceof Uint16Array ? 1 / 65535 : P.array instanceof Int8Array ? 1 / 127 : 1 / 255) : 1, v = new THREE.Vector3(), bb = new THREE.Box3();
      for (var i2 = 0; i2 < n; i2++) { var bi = -1, bw2 = -1; for (var k2 = 0; k2 < 4; k2++) { var w2 = comp(sw, i2, k2); if (w2 > bw2) { bw2 = w2; bi = comp(si, i2, k2); } } if (bi !== hb) continue; v.set(P.getX(i2) * dq, P.getY(i2) * dq, P.getZ(i2) * dq); bb.expandByPoint(v); }
      if (!bb.isEmpty()) { var hd = bones[hb], r = (bb.max.x - bb.min.x) / 2, top = new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2), back = new THREE.Vector3(top.x, bb.max.y - r * 0.9, bb.min.z);
        /* repère de liaison exact : os ← espace de liaison (boneInverse × bindMatrix), comme le calcul de peau */
        var BI = o.skeleton.boneInverses[hb], qi = new THREE.Quaternion(), tv = new THREE.Vector3(), sv = new THREE.Vector3(); BI.decompose(tv, qi, sv);   /* monde (liaison) → os */
        var cW = new THREE.Box3(), c8 = new THREE.Vector3(); [0, 1].forEach(function(a){ [0, 1].forEach(function(b2){ [0, 1].forEach(function(c2){ c8.set(a ? bb.max.x : bb.min.x, b2 ? bb.max.y : bb.min.y, c2 ? bb.max.z : bb.min.z).applyMatrix4(o.bindMatrix); cW.expandByPoint(c8); }); }); });
        var rW = Math.max(cW.max.x - cW.min.x, cW.max.z - cW.min.z) / 2, topW = new THREE.Vector3((cW.min.x + cW.max.x) / 2, cW.max.y - rW * 0.25, (cW.min.z + cW.max.z) / 2 - rW * 0.05);
        root.userData.head = { name: hd.name, r: rW, topW: topW.clone() }; } } } catch (e) { console.warn('R3DI tête', e); }
  }); return root; }
/* 26/12/2026 12:24 (auteur : « apparence de dessin animé, surfaces lisses, formes linéaires ») : relief calculé dans la matière, pour tous les personnages.
   Tissu : plis qui suivent le corps (longs et verticaux au buste, en travers aux plis de l'aine et du genou), creux plus sombres, trame fine de près.
   Peau : grain, teinte légèrement irrégulière et moins saturée. Aucun polygone ni image en plus. [ESTIMÉ] */
var RELIEF = 'float csH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\nfloat csB(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(csH(i), csH(i + vec3(1,0,0)), f.x), mix(csH(i + vec3(0,1,0)), csH(i + vec3(1,1,0)), f.x), f.y), mix(mix(csH(i + vec3(0,0,1)), csH(i + vec3(1,0,1)), f.x), mix(csH(i + vec3(0,1,1)), csH(i + vec3(1,1,1)), f.x), f.y), f.z); }\n'
 + 'float csPli(vec3 p, float r){ vec3 w = p + 0.035 * vec3(csB(p * 7.0), csB(p * 7.0 + 9.0), csB(p * 7.0 + 21.0)); float a = csB(w * (r < 0.5 ? vec3(24.0, 7.5, 24.0) : vec3(20.0, 11.0, 20.0))), b = csB(w * vec3(15.0, 34.0, 15.0) + 4.0), c = csB(w * 58.0); a = 1.0 - abs(2.0 * a - 1.0); b = 1.0 - abs(2.0 * b - 1.0); return clamp(0.52 * a + 0.33 * b + 0.15 * c, 0.0, 1.0); }\n'
 + 'vec3 csRelief(vec3 n, float r, float pli){ float px = length(fwidth(vLie)); float h; if (r < 1.5) h = 0.0075 * pli + 0.00016 * sin(vLie.y * 2600.0) * smoothstep(0.0009, 0.0002, px); else if (r < 2.5) h = 0.00020 * csB(vLie * 520.0) * smoothstep(0.0018, 0.0005, px) + 0.00022 * csB(vLie * 150.0) * smoothstep(0.005, 0.002, px); else return n; vec3 sp = -vViewPosition, sx = dFdx(sp), sy = dFdy(sp), r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1); d *= (gl_FrontFacing ? 1.0 : -1.0); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * n - g); }\n';
function mat(base, c){ var m = base.clone(); m.skinning = true; m.transparent = false; m.opacity = 1; m.depthTest = true; m.depthWrite = true; m.side = THREE.DoubleSide; m.alphaTest = 0; m.userData.cols = [new THREE.Color(c.top), new THREE.Color(c.pants), new THREE.Color(c.skin), new THREE.Color(c.shoes)]; m.userData.uCoat = { value: 0 }; m.userData.uBand = { value: 0 };   /* veste et bandes : tenue.ts */
  m.onBeforeCompile = function(sh){ sh.uniforms.uCols = { value: m.userData.cols }; sh.uniforms.uFab = { value: c.fab ? 1 : 0 }; sh.uniforms.uSm = { value: 1 }; sh.uniforms.uUpm = { value: c.upm || 1 }; sh.uniforms.uInfT = { value: 0.007 }; sh.uniforms.uInfL = { value: 0.006 };   /* vêtements plus amples (auteur : « pas de vêtement collé ») */ sh.uniforms.uThin = { value: 0 }; sh.uniforms.uSkinInf = { value: 0 }; sh.uniforms.uCoat = m.userData.uCoat; sh.uniforms.uBand = m.userData.uBand;   /* 18/12/2026 (auteur : « membres souples et pas très fins, voir les femmes ») : amincissement féminin ramené de 3,6 à 0,6 cm, bras et jambes nus légèrement étoffés */
    sh.vertexShader = 'attribute vec3 aCut;\nattribute vec3 aSm;\nuniform float uSm, uUpm, uInfT, uInfL, uThin, uSkinInf, uCoat;\nvarying vec3 vCut;\nvarying vec3 vLie;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCut = aCut; vLie = position / uUpm;\nfloat cSk = smoothstep(-0.02, 0.004, aCut.y), cFo = smoothstep(-0.01, 0.02, aCut.z);\nfloat cInf = aCut.x > 0.0 ? uInfT + 0.007 * (1.0 - smoothstep(0.0, 0.05, aCut.x)) : uInfL;\ncInf += uCoat * 0.015 * smoothstep(-0.098, -0.07, aCut.x);\ntransformed += (aSm * (uSm + 0.9 * uCoat * step(-0.09, aCut.x)) + normalize(normal) * (cInf - uThin) * uUpm) * (1.0 - cSk) * (1.0 - cFo) + normalize(normal) * (uSkinInf * cSk * (1.0 - cFo) - 0.012 * uUpm * cFo);');   /* vêtements : drapé et gonflement, continus jusqu'au poignet, à l'encolure et à la cheville (aucune marche dans le maillage) */
    sh.fragmentShader = 'uniform vec3 uCols[4];\nuniform float uFab, uCoat, uBand;\nvarying vec3 vCut;\nvarying vec3 vLie;\n' + sh.fragmentShader.replace('void main() {', function(){ return RELIEF + 'void main() {'; }).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (uFab > 0.5 && vReg < 1.5) { normal = normalize(mix(normal, normalize(vNormal), 0.9)); }\nnormal = csRelief(normal, vReg, vPli);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.22;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat vReg = vCut.z > 0.0 ? 3.0 : vCut.y > 0.0 ? 2.0 : vCut.x > (uCoat > 0.5 ? -0.085 : uFab > 0.5 ? 0.0 : 0.030) ? 0.0 : 1.0;\nfloat vPli = vReg < 1.5 ? csPli(vLie, vReg) : 0.5;\nfloat lu = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));\nif (vReg > 1.5 && vReg < 2.5) { diffuseColor.rgb *= uCols[2] / vec3(0.62, 0.40, 0.26); float rg = csB(vLie * 55.0) * 0.6 + csB(vLie * 160.0) * 0.4; diffuseColor.rgb *= mix(vec3(0.96, 0.94, 0.93), vec3(1.03, 1.01, 1.0), rg); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), 0.14); }\nelse { vec3 cc = vReg < 0.5 ? uCols[0] : vReg < 1.5 ? uCols[1] : uCols[3]; float rib = vReg < 0.5 ? max(step(vCut.x, 0.042), step(-0.018, vCut.y)) : 0.0; if (vReg < 1.5 && uFab > 0.5) { cc *= 1.0 - 0.07 * rib - 0.16 * (smoothstep(0.004, 0.0, abs(vCut.x - 0.042)) * (vReg < 0.5 ? 1.0 : 0.0) + smoothstep(0.003, 0.0, abs(vCut.y + 0.018)) * (vReg < 0.5 ? 1.0 : 0.0) + smoothstep(0.003, 0.0, abs(vCut.z + 0.022)) * (vReg > 0.5 ? 1.0 : 0.0)); } diffuseColor.rgb = vReg > 2.5 ? cc * (0.8 + 0.25 * lu) : (uFab > 0.5 ? cc * (0.95 + 0.08 * lu) : cc * (0.82 + 0.35 * lu)); if (vReg < 1.5) diffuseColor.rgb *= 0.80 + 0.27 * vPli; if (uBand > 0.5 && vReg < 0.5 && (abs(vCut.x + 0.045) < 0.013 || abs(vCut.x - 0.065) < 0.013)) diffuseColor.rgb = vec3(0.86, 0.88, 0.9); }'); };   /* équipage : tissu (relief musculaire du mannequin gommé) ; 18/12/2026 : lumière d'appoint (22 % de la teinte propre) pour que les couleurs de peau et de vêtements restent lisibles dans la cabine */
  return m; }
var SKINS = [0xf1c9a5, 0xe0ac69, 0xc68642, 0x8d5524, 0x5c3a21, 0xffdbac], TOPS = [0x2f4f7f, 0x7a1f2b, 0x3d6b45, 0x6b4c9a, 0xd9d4c7, 0x22262b, 0xb85c1e, 0x4f6d7a, 0x9a8f2b], PANTS = [0x23314a, 0x2b2b2b, 0x5b4636, 0x3b4f63, 0x6d6a63], HAIRS = [0x1b120c, 0x3b2414, 0x6a4a2a, 0xa07a4a, 0xd9c6a0, 0x8c8c8c, 0x101010];
/* un modèle prêt par profil morphologique (apparence.ts) : proportions figées, coupes de vêtement et drapé calculés une fois */
H.prof = {}; H.fit = {};
function model(sex, id){ if (H.prof[id]) return H.prof[id]; var t0 = performance.now(), m = prep(window.__PS_APPEAR__.build(H.tpl[sex], sex, id)); H.profMs = (H.profMs || 0) + performance.now() - t0; return (H.prof[id] = m); }
function clipsFor(sex){ return H.fit[sex] || (H.fit[sex] = window.__PS_APPEAR__.retarget(H.clips, H.tpl[sex])); }
function pick(a, r){ return a[Math.floor(r * a.length) % a.length]; }
/* 16/12/2026 10:03 (« peau couleurs variées : blanc, noir, asiatique, caucasien ») : la peau et les cheveux sont tirés ensemble dans un groupe
   d'apparence cohérent (teintes de peau réalistes, cheveux qui vont avec), pour une foule variée. Proportions égales entre les groupes. */
var LOOKS = [
  { n: 'peau claire', skin: [0xf6dcc8, 0xf1cfb4, 0xe9c2a2], hair: [0xd9c6a0, 0xa07a4a, 0x6a4a2a, 0x8a3b1c, 0x3b2414] },
  { n: 'peau mate (méditerranéenne)', skin: [0xdcb08a, 0xd0a07a, 0xc99a70], hair: [0x2a1a10, 0x3b2414, 0x1b120c] },
  { n: 'Asie de l\'Est', skin: [0xf0d2ae, 0xe8c39a, 0xdcb28a], hair: [0x0d0b0a, 0x1a1210] },
  { n: 'Asie du Sud', skin: [0xa8754c, 0x9a6a44, 0x8f6240], hair: [0x0d0b0a, 0x1a1210] },
  { n: 'peau noire', skin: [0x6b4429, 0x553420, 0x3e2617, 0x2e1c12], hair: [0x0b0908, 0x161010] },
  { n: 'métissée', skin: [0xc08a5e, 0xae7a50, 0x8a5a38], hair: [0x1b120c, 0x2a1a10, 0x3b2414] }];
function look(r){ var g = LOOKS[Math.floor(((r * 13.7) % 1) * LOOKS.length) % LOOKS.length]; return { g: g, skin: pick(g.skin, (r * 5.7) % 1), hair: pick(g.hair, (r * 11.9) % 1) }; }
function bone(root, re){ var b = null; root.traverse(function(o){ if (!b && o.isBone && re.test(o.name)) b = o; }); return b; }
/* ---------- uniforme de l'équipage (08/12/2026, défaut vu en cap_ec : « tenue façon combinaison ») ----------
   Posé en pose de liaison dans le repère du modèle puis rattaché aux os (suit les mouvements) :
   pilotes = galons d'épaule (4 barrettes or pour le commandant, 3 pour le copilote), ailes dorées sur la poitrine, cravate sombre ;
   PNC = col de chemisier blanc, foulard rouge (femme) ou cravate (homme), boutons dorés ; tous = ceinture sombre. */
var STRIPES = {};
function stripeTex(n){ if (STRIPES[n]) return STRIPES[n]; var c = document.createElement('canvas'); c.width = 128; c.height = 32; var g = c.getContext('2d'); g.fillStyle = '#161411'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#d4af37';
  for (var k = 0; k < n; k++) g.fillRect(70 - k * 15, 4, 8, 24); var t = new THREE.CanvasTexture(c); STRIPES[n] = t; return t; }
function pin(obj, b, wp, wq, mesh){ var bq = new THREE.Quaternion(), bs = new THREE.Vector3(); b.updateMatrixWorld(true); b.getWorldQuaternion(bq); b.getWorldScale(bs); mesh.position.copy(b.worldToLocal(wp.clone())); mesh.quaternion.copy(bq.invert().multiply(wq || new THREE.Quaternion())); mesh.scale.set(1 / bs.x, 1 / bs.y, 1 / bs.z); b.add(mesh); (obj.userData.unis = obj.userData.unis || []).push(mesh); }
/* Chaussures (auteur, 18/12/2026 : « mettre des chaussures ») : une chaussure fermée par pied, accrochée à l'os du pied
   (empeigne arrondie, semelle, talon), posée d'après la position de repos des os foot → ball → ball_leaf. Le pied nu du
   mannequin est rentré à l'intérieur (shader, région 3). Formes et couleurs estimées, sans modèle de marque. */
/* 19/12 : bout arrondi et non pointu (contour en « super-ellipse »), cou-de-pied plus haut que le bout */
var SG = {}; function round(g){ var P = g.attributes.position; for (var i = 0; i < P.count; i++) { var x = P.getX(i) * 2, z = P.getZ(i) * 2, y = P.getY(i), l = Math.hypot(x, z); if (l > 1e-6) { var a = Math.atan2(z, x), k = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 2.9) + Math.pow(Math.abs(Math.sin(a)), 2.9), 1 / 2.9); x *= k; z *= k; } if (y > 0) y *= z > 0 ? 1 - 0.38 * Math.min(1, z) : 1; P.setXYZ(i, x / 2, y, z / 2); } g.computeVertexNormals(); return g; }
function shoeGeo(){ return SG.a || (SG.a = round(new THREE.SphereGeometry(0.5, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.55))); } function soleGeo(){ return SG.b || (SG.b = round(new THREE.CylinderGeometry(0.5, 0.5, 1, 28))); }
function shoes(obj, f, crew, r, col){ obj.updateMatrixWorld(true);
  var dark = crew || r * 5.1 % 1 < 0.55, color = col;
  var up = new THREE.MeshStandardMaterial({ color: color, roughness: dark ? 0.35 : 0.6, metalness: 0.05 }), sole = new THREE.MeshStandardMaterial({ color: f && !crew ? 0x1a1a1a : 0x2a2622, roughness: 0.85 });
  var sk = null; obj.traverse(function(o){ if (!sk && o.isSkinnedMesh && o.skeleton) sk = o.skeleton; }); if (!sk) return;
  /* repère de LIAISON de la peau (inverse des boneInverses), et non la pose de repos des nœuds : la chaussure suit le pied déformé */
  var BW = function(b){ var k = sk.bones.indexOf(b); return k < 0 ? null : new THREE.Matrix4().copy(sk.boneInverses[k]).invert(); };
  var hb = bone(obj, /^head$/i) || bone(obj, /^neck_01$/i), upB = hb ? BW(hb) : null;
  ['l', 'r'].forEach(function(sd){ var F = bone(obj, new RegExp('^foot_' + sd + '$', 'i')), Bl = bone(obj, new RegExp('^ball_' + sd + '$', 'i')), T = bone(obj, new RegExp('^ball_leaf_' + sd + '$', 'i')); if (!F || !Bl) return;
    var MF = BW(F), MB = BW(Bl), MT = T ? BW(T) : null; if (!MF || !MB) return;
    var pf = new THREE.Vector3().setFromMatrixPosition(MF), pb = new THREE.Vector3().setFromMatrixPosition(MB), pt = MT ? new THREE.Vector3().setFromMatrixPosition(MT) : pb.clone().add(pb.clone().sub(pf).multiplyScalar(0.4));
    var Lf = pt.distanceTo(pf); if (!(Lf > 1e-6)) return;
    /* axes du repère de liaison déduits du squelette (il peut ne pas être « y vers le haut ») */
    var UP = upB ? new THREE.Vector3().setFromMatrixPosition(upB).sub(pf).normalize() : new THREE.Vector3(0, 1, 0);
    var fwd = pt.clone().sub(pf); fwd.sub(UP.clone().multiplyScalar(fwd.dot(UP))); if (fwd.length() < Lf * 0.3) return; fwd.normalize();
    var len = Lf * 1.26, w = Lf * (f ? 0.40 : 0.44), h = Lf * (f ? 0.33 : 0.37);
    var gnd = Math.min(pb.dot(UP), pt.dot(UP)) - Lf * 0.07, ctr = pf.clone().add(fwd.clone().multiplyScalar(Lf * 0.42)); ctr.add(UP.clone().multiplyScalar(gnd - ctr.dot(UP)));
    var g = new THREE.Group(), body = new THREE.Mesh(shoeGeo(), up); body.scale.set(w, h * 2, len); body.position.y = Lf * 0.035; g.add(body);
    var so = new THREE.Mesh(soleGeo(), sole); so.scale.set(w * 1.04, Lf * (f ? 0.05 : 0.07), len * 1.02); so.position.y = Lf * 0.02; g.add(so);
    if (f && !crew) { var heel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45, Lf * 0.16, Lf * 0.16), sole); heel.position.set(0, Lf * 0.04, -len * 0.38); g.add(heel); }
    var q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), fwd.clone().negate(), UP));
    var SW = new THREE.Matrix4().compose(ctr, q, new THREE.Vector3(1, 1, 1)), Lm = new THREE.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(F)]).multiply(SW);
    g.matrixAutoUpdate = true; Lm.decompose(g.position, g.quaternion, g.scale); F.add(g); }); }
/* position dans la scène d'un sommet déformé par le squelette */
function skinPoint(o, i){ var g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, p = new THREE.Vector3(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i)).applyMatrix4(o.bindMatrix), out = new THREE.Vector3(), t = new THREE.Vector3(), W = 0, M = new THREE.Matrix4(); for (var k = 0; k < 4; k++) { var w = comp(sw, i, k); if (!w) continue; var b = comp(si, i, k); M.multiplyMatrices(o.skeleton.bones[b].matrixWorld, o.skeleton.boneInverses[b]); out.addScaledVector(t.copy(p).applyMatrix4(M), w); W += w; } return out.divideScalar(W || 1); }
/* 26/12/2026 (auteur, capture 08:03 : « l'objet que je n'identifie pas posé au-dessus du pectoral du copilote ») : CAUSE RACINE : cravate, pointes de col, ailes et badge étaient des
   blocs rigides accrochés à une seule vertèbre ; dès que le buste se penchait ou s'arrondissait, ils flottaient devant la chemise. Ils sont maintenant COUSUS : chaque point est posé sur la
   peau du modèle (triangle le plus en avant à cet endroit), 9 à 12 mm devant (épaisseur du tissu comprise), et suit les mêmes os avec les mêmes poids. Une géométrie par modèle, partagée. */
function peau(tpl, body, obj, s){ var U = tpl.userData; if (U.peau) return U.peau; var g = body.geometry, P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SWt = g.attributes.skinWeight, sk = body.skeleton, inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), qn = function(a){ if (!a.normalized) return 1; var r = a.array; return r instanceof Int16Array ? 1 / 32767 : r instanceof Uint16Array ? 1 / 65535 : r instanceof Int8Array ? 1 / 127 : r instanceof Uint8Array ? 1 / 255 : 1; }, kp = qn(P), kn = qn(N), ks = qn(SWt), BM = sk.bones.map(function(b, i){ return new THREE.Matrix4().multiplyMatrices(b.matrixWorld, sk.boneInverses[i]).multiply(body.bindMatrix).premultiply(inv); });
  var V = [], a = new THREE.Vector3(), t = new THREE.Vector3(), G4 = ['getX', 'getY', 'getZ', 'getW']; for (var i = 0; i < P.count; i++) { a.set(P.getX(i) * kp, P.getY(i) * kp, P.getZ(i) * kp); var o = new THREE.Vector3(), w = [], W1 = 0; for (var k = 0; k < 4; k++) { var x = SWt[G4[k]](i) * ks; if (x < 1e-4) continue; var b = SI[G4[k]](i); w.push([b, x]); W1 += x; o.addScaledVector(t.copy(a).applyMatrix4(BM[b]), x); } o.divideScalar((W1 || 1) * s); V.push({ g: a.clone(), n: new THREE.Vector3(N.getX(i) * kn, N.getY(i) * kn, N.getZ(i) * kn), p: o, w: w }); }
  var ix = g.index, n = ix ? ix.count : P.count, F = []; for (i = 0; i < n; i += 3) { var A = V[ix ? ix.getX(i) : i], B = V[ix ? ix.getX(i + 1) : i + 1], C = V[ix ? ix.getX(i + 2) : i + 2]; if (Math.max(A.p.x, B.p.x, C.p.x) < -0.16 || Math.min(A.p.x, B.p.x, C.p.x) > 0.16 || Math.max(A.p.z, B.p.z, C.p.z) < 0) continue; F.push([A, B, C]); } return (U.peau = { F: F, BM: BM, cache: {}, s: s }); }
/* point de la surface avant en (x, y) */
function surPeau(Q, x, y, d){ var best = null, bz = -1e9; for (var i = 0; i < Q.F.length; i++) { var f = Q.F[i], A = f[0].p, B = f[1].p, C = f[2].p; if (y > Math.max(A.y, B.y, C.y) || y < Math.min(A.y, B.y, C.y) || x > Math.max(A.x, B.x, C.x) || x < Math.min(A.x, B.x, C.x)) continue; var D = (B.y - C.y) * (A.x - C.x) + (C.x - B.x) * (A.y - C.y); if (Math.abs(D) < 1e-12) continue; var u = ((B.y - C.y) * (x - C.x) + (C.x - B.x) * (y - C.y)) / D, v = ((C.y - A.y) * (x - C.x) + (A.x - C.x) * (y - C.y)) / D, w = 1 - u - v; if (u < -1e-3 || v < -1e-3 || w < -1e-3) continue; var z = u * A.z + v * B.z + w * C.z; if (z > bz) { bz = z; best = [f, u, v, w]; } }
  if (!best) return null; var S4 = {}, g = new THREE.Vector3(), n = new THREE.Vector3(); [0, 1, 2].forEach(function(j){ var q = best[0][j], c = best[j + 1]; g.addScaledVector(q.g, c); n.addScaledVector(q.n, c); q.w.forEach(function(e){ S4[e[0]] = (S4[e[0]] || 0) + e[1] * c; }); }); var L = Object.keys(S4).map(function(k){ return [+k, S4[k]]; }).sort(function(a, b){ return b[1] - a[1]; }).slice(0, 4), T1 = L.reduce(function(a, e){ return a + e[1]; }, 0) || 1; n.normalize(); var m = n.clone().transformDirection(Q.BM[L[0][0]]), e = new THREE.Vector3().setFromMatrixColumn(Q.BM[L[0][0]], 0).length() || 1; return { g: g.addScaledVector(n, d / e), n: n, w: L.map(function(q){ return [q[0], q[1] / T1]; }), z: bz, m: m }; }
/* pièce de tissu : f(u, v) → [x, y] ; u et v de 0 à 1 */
function coudre(obj, tpl, body, s, nom, nu, nv, d, f, mat){ var Q = peau(tpl, body, obj, s), G = Q.cache[nom]; if (G === undefined) { var P = [], N = [], I = [], Wt = [], UV = [], X = [], bon = true; for (var j = 0; j <= nv && bon; j++) for (var i = 0; i <= nu; i++) { var q = f(i / nu, j / nv), h = surPeau(Q, q[0], q[1], d + (q[2] || 0)); if (!h) { bon = false; break; } P.push(h.g.x, h.g.y, h.g.z); N.push(h.n.x, h.n.y, h.n.z); for (var k = 0; k < 4; k++) { I.push(h.w[k] ? h.w[k][0] : 0); Wt.push(h.w[k] ? h.w[k][1] : 0); } UV.push(1 - i / nu, 1 - j / nv); }
    if (bon) { for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) { var a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, e = c + 1; X.push(a, c, b, b, c, e); } G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4)); G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Wt, 4)); G.setIndex(X); G.userData.partage = 1; } else G = null; Q.cache[nom] = G; }
  if (!G) return null; mat.skinning = true; mat.side = THREE.DoubleSide; var m = new THREE.SkinnedMesh(G, mat); m.name = 'cousu-' + nom; m.frustumCulled = false; m.position.copy(body.position); m.quaternion.copy(body.quaternion); m.scale.copy(body.scale); body.parent.add(m); m.updateMatrixWorld(true); m.bind(body.skeleton, body.bindMatrix); (obj.userData.cousu = obj.userData.cousu || []).push(m); return m; }
/* ailes dorées et badge : dessins à fond transparent */
var TXT = {}; function dessin(k){ if (TXT[k]) return TXT[k]; var c = document.createElement('canvas'); c.width = 256; c.height = 80; var g = c.getContext('2d'); if (k === 'ailes') { g.fillStyle = '#d8b24a'; g.strokeStyle = '#8a6a1c'; g.lineWidth = 2; [-1, 1].forEach(function(sd){ for (var i = 0; i < 4; i++) { g.beginPath(); g.moveTo(128 + sd * 14, 32 + i * 7); g.quadraticCurveTo(128 + sd * (70 - i * 6), 14 + i * 9, 128 + sd * (120 - i * 20), 20 + i * 11); g.quadraticCurveTo(128 + sd * (70 - i * 8), 30 + i * 9, 128 + sd * 14, 40 + i * 7); g.closePath(); g.fill(); g.stroke(); } }); g.beginPath(); g.arc(128, 42, 20, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1b2a49'; g.beginPath(); g.arc(128, 42, 11, 0, 7); g.fill(); }
  else { g.fillStyle = '#1b2a49'; g.fillRect(4, 14, 248, 52); g.strokeStyle = '#c9d2e4'; g.lineWidth = 3; g.strokeRect(8, 18, 240, 44); g.fillStyle = '#f1f4fa'; g.font = '700 30px Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ÉQUIPAGE', 128, 41); } return (TXT[k] = new THREE.CanvasTexture(c)); }
function uniform(obj, tpl, body, f, pilot, rank, s){ if (!body) return; var B = function(n){ return bone(obj, new RegExp('^' + n + '$', 'i')); };
  /* surfaces estimées à partir des os (le maillage est quantifié) : poitrine ≈ 11 à 12 cm devant spine_03, cou ≈ 6 cm devant neck_01 [ESTIMÉ] */
  obj.updateMatrixWorld(true);   /* pose de repos des nœuds glTF (skeleton.pose() est faux ici : matrices inverses du maillage quantifié) */
  var W = function(x, y, z){ return new THREE.Vector3(x * s, y * s, z * s).applyMatrix4(obj.matrixWorld); }, gold = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.7, roughness: 0.3 }), wq = new THREE.Quaternion();
  var sp3 = B('spine_03') || B('spine_02'), neck = B('neck_01'), pel = B('pelvis') || B('spine_01');
  var inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), loc = function(b){ var v = new THREE.Vector3(); b.getWorldPosition(v); return v.applyMatrix4(inv).divideScalar(s); };
  if (pilot) { /* galons posés sur l'épaule en posture debout (et non bras en croix) : point de peau du sommet de l'épaule, suivi par la clavicule */
    var mx = new THREE.AnimationMixer(obj), ic = clipsFor(f ? 'f' : 'm').Idle_Loop; if (ic) { mx.clipAction(ic).play(); mx.update(0); } obj.updateMatrixWorld(true); ['l', 'r'].forEach(function(sd){ var cl = B('clavicle_' + sd), ua = B('upperarm_' + sd); if (!cl || !ua) return; var a = loc(cl), b = loc(ua), c = a.clone().lerp(b, 0.62);
    var dir = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize(), len = Math.max(0.1, Math.hypot(b.x - a.x, b.z - a.z) * 0.85), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
    var ep = new THREE.Mesh(new THREE.BoxGeometry(len, 0.014, 0.06), new THREE.MeshStandardMaterial({ map: stripeTex(rank), roughness: 0.5 }));
    var SH = tpl.userData.shoulder, e = sd === 'l' ? 0 : 1, top = W(c.x, c.y + 0.06, c.z - 0.005); if (SH && SH[e][1] >= 0 && SH[e + 2][1] >= 0) { var pi = skinPoint(body, SH[e][1]), po = skinPoint(body, SH[e + 2][1]); top = pi.clone().lerp(po, 0.6); top.y += 0.014 * s; q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), po.sub(pi).setZ(0).normalize()); ep.geometry.dispose(); ep.geometry = new THREE.BoxGeometry(0.105, 0.012, 0.05); } pin(obj, cl, top, q, ep); }); }
  if (pilot) { mx.stopAllAction(); obj.updateMatrixWorld(true); }
  var BU = tpl.userData.bust, ch = sp3 ? loc(sp3) : null, fz = function(y, d){ var t = BU && BU(y); return t ? t.f + 0.011 : d; }, zc = ch ? fz(ch.y + 0.07, ch.z + (f ? 0.125 : 0.115)) : 0;
  var TIS = function(c, r){ return new THREE.MeshStandardMaterial({ color: c, roughness: r || 0.7 }); }, IMG = function(k){ return new THREE.MeshStandardMaterial({ map: dessin(k), transparent: true, alphaTest: 0.35, roughness: 0.5 }); }, rect = function(cx, cy, w, h){ return function(u, v){ return [cx + (0.5 - u) * -w, cy + (0.5 - v) * h]; }; };
  if (ch) { if (pilot) { coudre(obj, tpl, body, s, 'ailes', 8, 3, 0.0095, rect(-0.078, ch.y + 0.075, 0.074, 0.024), IMG('ailes')); coudre(obj, tpl, body, s, 'badge', 8, 3, 0.0095, rect(0.078, ch.y + 0.070, 0.056, 0.018), IMG('badge')); }
    else [0, 1, 2].forEach(function(k){ coudre(obj, tpl, body, s, 'bouton' + k, 2, 2, 0.011, rect(0.012, ch.y - 0.04 - k * 0.075, 0.015, 0.015), new THREE.MeshStandardMaterial({ color: 0xe2c25a, metalness: 0.35, roughness: 0.4 })); }); }
  if (neck && ch) { var nk = loc(neck), yc = nk.y - 0.028, yb = pel ? loc(pel).y + 0.085 : ch.y - 0.22;
    /* pointes de col, de part et d'autre du nœud */ [-1, 1].forEach(function(sd){ coudre(obj, tpl, body, s, 'col' + sd, 4, 4, 0.0125, function(u, v){ if (sd < 0) u = 1 - u; var a = [0.010, yc], b = [0.058, yc + 0.022], c = [0.034, yc - 0.060], d = [0.068, yc - 0.012], x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (c[0] * (1 - u) + d[0] * u) * v, y = (a[1] * (1 - u) + b[1] * u) * (1 - v) + (c[1] * (1 - u) + d[1] * u) * v; return [sd * x, y]; }, TIS(0xf6f7f9, 0.8)); });
    if (f && !pilot) coudre(obj, tpl, body, s, 'foulard', 6, 4, 0.014, function(u, v){ var w = 0.046 * (1 - 0.35 * Math.abs(v - 0.35)); return [(u - 0.5) * 2 * w, yc + 0.006 - v * 0.052]; }, TIS(0xb3122e, 0.6));
    else { coudre(obj, tpl, body, s, 'noeud', 4, 3, 0.0165, function(u, v){ return [(u - 0.5) * 2 * (0.021 - 0.007 * v), yc - 0.004 - v * 0.034, 0.003 * (1 - Math.abs(u - 0.5) * 2)]; }, TIS(0x141a26, 0.55));
      coudre(obj, tpl, body, s, 'cravate', 4, 22, 0.0125, function(u, v){ var y = yc - 0.036 - v * (yc - 0.036 - yb), w = 0.013 + 0.018 * Math.min(1, v * 1.25), pt = Math.max(0, (v - 0.93) / 0.07); return [(u - 0.5) * 2 * w * (1 - pt * 0.96), y, 0.002 * (1 - Math.abs(u - 0.5) * 2)]; }, TIS(0x141a26, 0.55)); } }
  if (pel) { var pp = loc(pel), yp = pp.y + 0.058, bt = BU && BU(yp), rx = bt ? bt.w + 0.016 : f ? 0.168 : 0.178, rz = bt ? (bt.F - bt.b) / 2 + 0.016 : f ? 0.13 : 0.135, czb = bt ? (bt.F + bt.b) / 2 : pp.z + 0.01;
    var belt = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.035, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.5, side: THREE.DoubleSide })); belt.scale.set(rx, 1, rz);
    var hold = new THREE.Group(); hold.add(belt); var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.028, 0.006), gold); buckle.position.set(0, 0, rz + 0.004); hold.add(buckle); pin(obj, pel, W(0, yp, czb), wq, hold); hold.scale.multiplyScalar(s); }
  obj.userData.uniform = { pilot: pilot, rank: rank }; }
var LOWMEM = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (Math.min(innerWidth, innerHeight) < 500) || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);   /* 15/12 : « screen » est ici une fonction du moteur (screen.width indéfini) : la détection du téléphone ne marchait pas */   /* téléphone : textures allégées */
function make(o){ o = o || {}; if (H.st !== 2) { load(); return null; } var r = o.seed != null ? o.seed : Math.random(), f = o.sex === 'f', AP = window.__PS_APPEAR__, RF = o.ref && AP.REFS[o.ref]; if (RF) { o = Object.assign({}, RF, o); f = RF.sex === 'f'; }   /* o.ref : un des six personnages de la planche */
  var sx = f && !o.child ? 'f' : 'm', prof = AP.profileFor(sx, r, o.child ? 'E01' : o.profile || o.ref), tpl = model(sx, prof);
  var crew = !!o.crew, pilot = !!o.pilot, c = { top: o.top != null ? o.top : crew ? (pilot ? 0xf4f6f8 : 0x22356b) : pick(TOPS, r * 7.3), pants: o.pants != null ? o.pants : crew ? (pilot ? 0x141a28 : 0x0a0d14) : pick(PANTS, r * 3.1), skin: o.skin != null ? o.skin : look(r).skin, shoes: o.shoes != null ? o.shoes : shoeCol(f, crew, r), fab: true, f: f, upm: tpl.userData.upm };
  var obj = THREE.SkeletonUtils.clone(tpl), m = null, body = null; obj.traverse(function(q){ if (!q.isSkinnedMesh) return; q.castShadow = !LOWMEM; if (q.userData.body) { body = q; m = q.material = mat(q.material, c); } if (LOWMEM && q.material) { q.material.normalMap = null; q.material.roughnessMap = null; } });
  /* cheveux (et barbe) : maillage des packs Quaternius relié aux os du corps cloné */
  var hk = o.hairStyle || (f ? pick(['long', 'buns', 'buns', 'buzzedfemale', 'long'], r * 9.1) : pick(['simpleparted', 'buzzed', 'simpleparted', 'buzzed'], r * 9.1)), HT = H.hair && H.hair[hk];
  function attach(T, col){ if (!T || !body) return; var by = {}; body.skeleton.bones.forEach(function(b){ by[b.name] = b; }); var bones = T.skeleton.bones.map(function(b){ return by[b.name]; }); if (bones.some(function(b){ return !b; })) return;
    var mm = T.material.clone(); mm.skinning = true; mm.vertexColors = false; if (col != null) mm.color = new THREE.Color(col); if (/buzzed/i.test(T.name || '') || T.userData.flat) { mm = new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.45), roughness: 0.9, metalness: 0, skinning: true }); /* 19/12 : décollée de 5 mm du crâne (elle s'y enfonçait par plaques : crâne qui paraissait troué) */ }   /* coupe rasée : teinte unie (la texture d'origine virait au violet) */ if (!T.geometry.boundingBox) T.geometry.computeBoundingBox(); var hb = T.geometry.boundingBox, hi = (hb.max.x - hb.min.x) / 0.2 * (T.userData.flat ? 0.0055 : 0.0035);   /* cheveux décollés du crâne */
    mm.onBeforeCompile = function(sh){ sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * ' + hi.toFixed(6) + ';'); }; mm.customProgramCacheKey = function(){ return 'cheveux' + hi.toFixed(6); };
    var hm = new THREE.SkinnedMesh(T.geometry, mm); hm.frustumCulled = false; body.parent.add(hm); hm.bind(new THREE.Skeleton(bones, T.skeleton.boneInverses), T.bindMatrix); (obj.userData.cheveux = obj.userData.cheveux || []).push(hm); return hm; }
  var hcol = o.hair != null ? o.hair : pick([0x2b1d14, 0x4a3020, 0x7a5636, 0x161210, 0xc8a878, 0x9c9c9c, 0x3c2416, 0x6e2a14], r * 11.9), hcolLight = (function(c){ c.r = Math.min(1, c.r); c.g = Math.min(1, c.g); c.b = Math.min(1, c.b); return c.getHex(); })(new THREE.Color(hcol).multiplyScalar(1.8));   /* bornée à 1 : sinon getHex déborde (cheveux violets) */   /* texture des cheveux en gris (≈ 0,55) : teinte multipliée */
  obj.traverse(function(q){ if (q.isSkinnedMesh && q !== body && q.material && /MI_Eyes/.test(q.material.name || '')) { var ey = q.material = q.material.clone(); ey.emissive = new THREE.Color(0xffffff); ey.emissiveMap = ey.map; ey.emissiveIntensity = 0.42; ey.roughness = 0.18; ey.metalness = 0; } });   /* 26/12 : blanc de l'œil lisible à l'ombre, iris et pupille nets, reflet humide */
  obj.traverse(function(q){ if (q.isSkinnedMesh && q !== body && q.material && /MI_Hair/.test(q.material.name || '')) { q.material = q.material.clone(); q.material.color = new THREE.Color(hcol).multiplyScalar(0.6); } });   /* sourcils de la couleur des cheveux (ils restaient gris clair) */
  attach(HT, hcolLight); if (!f && !crew && (r * 23 % 1) < 0.3) attach(H.hair && H.hair.beard, hcolLight);
  var s = (o.child ? 0.62 : 1) * (f ? 0.97 : 1.0) * (0.95 + (r * 13 % 1) * 0.1); obj.scale.setScalar(s); if (o.child) { var hdc = bone(obj, /^Head$/); if (hdc) hdc.scale.setScalar(1.2); } obj.userData.appearanceProfileId = prof;   /* 19/12/2026 : plus de rétrécissement global des femmes (0,82 de large) ; la silhouette vient des cibles morphologiques */
  /* cheveux, casquette, cravate ou foulard (accrochés aux os) */
  var head = bone(obj, /head/i), hc = new THREE.MeshStandardMaterial({ color: o.hair != null ? o.hair : (o.skin != null ? pick(HAIRS, r * 11.9) : look(r).hair), roughness: 0.9 });
  var HI = tpl.userData.head; if (HI) { head = null; obj.traverse(function(q){ if (!head && q.isBone && q.name === HI.name) head = q; }); }
  if (false && head && HI) { var R = HI.r, hg = new THREE.Group(); /* pose de liaison, puis repère « vertical, face vers +z » exprimé dans l'os de la tête (position, rotation et échelle de l'os compensées) */
    obj.traverse(function(q){ if (q.isSkinnedMesh) q.skeleton.pose(); }); obj.updateMatrixWorld(true);
    var hq = new THREE.Quaternion(), hs = new THREE.Vector3(); head.getWorldQuaternion(hq); head.getWorldScale(hs);
    hg.position.copy(head.worldToLocal(HI.topW.clone().multiplyScalar(s))); hg.quaternion.copy(hq.invert()); hg.scale.set(1 / hs.x, 1 / hs.y, 1 / hs.z); head.add(hg);   /* repère « vertical, face vers +z » posé sur la tête */
    var cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hc); cap.scale.set(1, 1.1, 1.18); cap.position.set(0, -R * 0.35, -R * 0.1); hg.add(cap);
    var nape = new THREE.Mesh(new THREE.SphereGeometry(R * 1.02, 16, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.22), hc); nape.rotation.x = -0.5; nape.position.set(0, 0, -R * 0.15); hg.add(nape);
    if (f) { var bun = new THREE.Mesh(new THREE.SphereGeometry(R * 0.45, 12, 8), hc); bun.position.set(0, R * 0.05, -R * 1.15); hg.add(bun); }
    if (pilot) { var hat = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.12, R * 1.05, R * 0.55, 20), new THREE.MeshStandardMaterial({ color: 0x141a26, roughness: 0.6 })); hat.position.set(0, R * 0.45, 0); hg.add(hat);
      var band = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.06, R * 1.06, R * 0.12, 20), new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.6, roughness: 0.35 })); band.position.set(0, R * 0.25, 0); hg.add(band);
      var visor = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.95, R * 0.95, R * 0.08, 16, 1, false, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0x050505, metalness: 0.4, roughness: 0.3 })); visor.position.set(0, R * 0.12, R * 0.35); hg.add(visor); } }
  var chest = bone(obj, /spine.?0?3|chest|upperchest|spine2/i) || bone(obj, /spine/i);
  if (o.gilet && body) { try { obj.updateMatrixWorld(true); var iv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), oy = function(n){ var b9 = bone(obj, new RegExp('^' + n + '$', 'i')); return b9 ? b9.getWorldPosition(new THREE.Vector3()).applyMatrix4(iv).y / s : 0; }, y3 = oy('spine_03'), yp = oy('pelvis'), yn = oy('neck_01'), BD = function(){ return new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.25, metalness: 0.35, emissive: 0x3a3f44 }); };
      /* gilet haute visibilité : bandes réfléchissantes et fermeture, cousues sur le buste */ [y3 - 0.075, yp + 0.10].forEach(function(y, k){ coudre(obj, tpl, body, s, 'bande' + k, 22, 2, 0.011, function(u, v){ return [(u - 0.5) * 0.19, y - v * 0.045]; }, BD()); }); [-1, 1].forEach(function(sd){ coudre(obj, tpl, body, s, 'bretelle' + sd, 2, 16, 0.0105, function(u, v){ return [sd * 0.082 + (sd < 0 ? -1 : 1) * (u - 0.5) * 0.04 * (sd < 0 ? -1 : 1), yn - 0.095 - v * (yn - 0.095 - (y3 - 0.075))]; }, BD()); }); coudre(obj, tpl, body, s, 'fermeture', 1, 18, 0.0100, function(u, v){ return [(u - 0.5) * 0.010, yn - 0.06 - v * (yn - 0.06 - yp - 0.05)]; }, new THREE.MeshStandardMaterial({ color: 0x23282c, roughness: 0.6 })); } catch (e) { console.warn('R3DI gilet', e); } }
  if (crew) { try { uniform(obj, tpl, body, f, pilot, o.rank || 3, s); } catch (e) { console.warn('R3DI uniforme', e); } }
  else if (false && chest) {}
  try { shoes(obj, f, crew, r, c.shoes); } catch (e) { console.warn('R3DI chaussures', e); }
  var mixer = new THREE.AnimationMixer(obj), cur = null;
  function play(n, fade){ var KM = window.__PS_CORPS__ && __PS_CORPS__.CLIP[n], cl = clipsFor(sx)[KM || n]; if (!cl) return; var a = mixer.clipAction(cl); if (cur === a) { h.clip = n; return; } a.reset(); a.timeScale = 1; a.enabled = true; a.setLoop(/_Loop$/.test(n) ? THREE.LoopRepeat : THREE.LoopOnce); a.clampWhenFinished = true; a.time = /_Loop$/.test(n) ? (r * 17) % (cl.duration || 1) : 0; a.play(); h.clip = n; if (cur) { if (fade === 0) cur.stop(); else cur.crossFadeTo(a, fade == null ? 0.3 : fade, false); } cur = a; }
  /* sens de marche (auteur, 19/12/2026 : « avancer, reculer… dans le bon sens de déplacement ») : en reculant, le pas est joué à l'envers et plus lent, jamais une glissade avec un pas en avant */
  function dir(sg){ if (cur) cur.timeScale = sg < 0 ? -0.75 : 1; }
  var h = { obj: obj, mixer: mixer, play: play, dir: dir, mat: m, action: function(){ return cur; }, sexe: sx }; H.mix.push(h); obj.userData.psHuman = h; obj.userData.crew = crew; obj.userData.graine = r; h.rx = relaxPrep(obj, clipsFor(sx)); return h; }
/* Posture (auteur, 18/12/2026 : « les bras ne doivent pas être écartés ; les poings pas serrés ») : après chaque pas d'animation,
   les bras pendants sont ramenés le long du corps (écart latéral limité à ≈ 7°) et les doigts relâchés vers leur position de repos
   (main ouverte, légèrement fléchie). Les gestes assis, les bras levés et les mains sur les commandes ne sont pas touchés. */
/* 20/12/2026 (auteur : « mains pliées des personnages : à corriger ») : l'animation d'attente est une garde de combat (avant-bras tournés, poignets
   cassés, doigts raides). Bras pendants : bras, avant-bras et main sont replacés d'après la pose de repos du squelette, abaissée le long du
   corps : poignet droit, paume vers la cuisse, coude légèrement fléchi, doigts souples. Le balancement de la marche est conservé. */
function relaxPrep(obj, clips){ var B = {}; obj.traverse(function(o){ if (o.isBone) B[o.name] = o; }); var R = { arms: [], fingers: [], w: 0 }, I = clips && clips.Idle_Loop, TRK = {}; if (I) I.tracks.forEach(function(t){ if (/quaternion$/.test(t.name)) TRK[t.name.replace(/\.quaternion$/, '').replace(/^.*[\/.]/, '')] = t.values; });
  obj.updateMatrixWorld(true); var qi = obj.getWorldQuaternion(new THREE.Quaternion()).invert(), P = function(b){ return obj.worldToLocal(b.getWorldPosition(new THREE.Vector3())); };
  ['l', 'r'].forEach(function(sd){ var u = B['upperarm_' + sd], lo = B['lowerarm_' + sd], ha = B['hand_' + sd]; if (u && lo) { var pu = P(u), pl = P(lo); R.arms.push({ b: u, low: lo, hand: ha, sg: Math.sign(pl.x - pu.x) || 1, d0: pl.clone().sub(pu).normalize(), q0: qi.clone().multiply(u.getWorldQuaternion(new THREE.Quaternion())), l0: lo.quaternion.clone(), h0: ha && ha.quaternion.clone() }); }
    ['index', 'middle', 'ring', 'pinky', 'thumb'].forEach(function(f){ ['01', '02', '03'].forEach(function(n){ var b = B[f + '_' + n + '_' + sd]; if (!b) return; var q0 = b.quaternion.clone(), t = TRK[b.name], fl = t ? new THREE.Quaternion(t[0], t[1], t[2], t[3]) : q0; R.fingers.push({ b: b, q0: q0, poing: t ? fl.clone() : null, k: f === 'thumb' ? 0.5 : 0.8, rel: q0.clone().slerp(fl, f === 'thumb' ? 0.45 : n === '01' ? 0.28 : 0.36) }); }); }); });
  /* repère de la tête au repos, pour la capuche (tenue.ts) : debout, face vers +z */
  if (B.Head) { var hs = B.Head.getWorldScale(new THREE.Vector3()), hq = B.Head.getWorldQuaternion(new THREE.Quaternion()); obj.userData.teteRepos = { p: new THREE.Vector3(), q: hq.invert().multiply(obj.getWorldQuaternion(new THREE.Quaternion())), k: obj.scale.y * (B.Head.scale.x || 1) / hs.x }; }
  return R; }
var PEND = /^(Idle_Loop|Idle_LookAround_Loop|Walk_Loop|Walk_Formal_Loop)$/, _dn = new THREE.Vector3(), _qo = new THREE.Quaternion(), _qt = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _lx = new THREE.Vector3();
function pendre(h, R, dt){ var ok = PEND.test(h.clip || '') && !h.targets && !h.gest && !h.lift && !h.brace && h.obj.userData.seatFloor == null && !h.obj.userData.mainPrise; R.w += ((ok ? 1 : 0) - R.w) * (1 - Math.exp(-7 * Math.min(0.2, dt || 0.03))); if (R.w < 0.02) return; var w = R.w > 0.97 ? 1 : R.w, walk = /Walk/.test(h.clip || ''); h.obj.getWorldQuaternion(_qo);
  R.arms.forEach(function(a){ a.b.getWorldPosition(_v1); a.low.getWorldPosition(_v2); h.obj.worldToLocal(_v1); h.obj.worldToLocal(_v2); var dy = _v2.y - _v1.y, dz = _v2.z - _v1.z; var sw = Math.atan2(dz, Math.max(0.05, -dy)); sw = walk ? Math.max(-0.5, Math.min(0.5, sw)) : Math.max(-0.06, Math.min(0.08, sw));
    _dn.set(a.sg * 0.13, -Math.cos(sw), Math.sin(sw)).normalize(); _qt.setFromUnitVectors(a.d0, _dn).multiply(a.q0); _qt.premultiply(_qo); a.b.parent.getWorldQuaternion(_qp); _qt.premultiply(_qp.invert()); a.b.quaternion.slerp(_qt, w); a.b.updateMatrixWorld(true);
    /* coude : flexion vers l'avant, autour de l'axe latéral du corps */
    a.low.quaternion.slerp(a.l0, w); a.low.updateMatrixWorld(true); _lx.set(1, 0, 0).applyQuaternion(_qo); a.low.parent.getWorldQuaternion(_qp); _lx.applyQuaternion(_qp.invert()).normalize(); a.low.quaternion.premultiply(_qc.setFromAxisAngle(_lx, -(walk ? 0.3 + Math.max(0, sw) * 0.5 : 0.22) * w)); if (a.hand) a.hand.quaternion.slerp(a.h0, w); a.low.updateMatrixWorld(true); });
  R.fingers.forEach(function(f){ f.b.quaternion.slerp(f.rel, w); }); }
var _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _ax = new THREE.Vector3();
function relaxPrepLegs(obj, R){ var B = {}; obj.traverse(function(o){ if (o.isBone) B[o.name] = o; }); R.legs = []; ['l', 'r'].forEach(function(sd){ if (B['thigh_' + sd] && B['calf_' + sd] && B['foot_' + sd]) R.legs.push({ t: B['thigh_' + sd], c: B['calf_' + sd], f: B['foot_' + sd] }); }); }
/* Assis (cabine) : la pose « Sitting » du mannequin laisse les pieds pendre ≈ 8 cm au-dessus du plancher (assise du simulateur à 0,51 m).
   On abaisse le genou (rotation de la cuisse autour de l'axe latéral du corps) et on compense au tibia pour garder la jambe
   verticale : la cheville descend jusqu'à ≈ 11,5 cm du plancher (semelle comprise), la semelle repose au sol. userData.seatFloor = plancher (repère parent). */
function seatLegs(h, R){ var fy = h.obj.userData.seatFloor; if (fy == null || !R.legs) return; var par = h.obj.parent; if (!par) return;
  R.legs.forEach(function(L){ L.f.getWorldPosition(_v1); par.worldToLocal(_v1); var drop = _v1.y - (fy + 0.115);
    if (drop < -0.02 && window.__PS_CORPS__) { /* assise basse (hélicoptères, Cessna, 19/12) : jambes allongées vers l'avant, semelles au plancher, au lieu de traverser le sol */
      var sd = /_r$/.test(L.f.name) ? 'r' : 'l', hp = L.t.getWorldPosition(new THREE.Vector3()), fw = new THREE.Vector3(0, 0, 1).transformDirection(h.obj.matrixWorld), tg = par.worldToLocal(hp.clone()); tg.y = fy + 0.115; par.localToWorld(tg); var k = h.obj.scale.y; tg.addScaledVector(fw, 0.62 * k); __PS_CORPS__.reach(h, 'leg', sd, tg); return; }
    if (drop < 0.004) return;
    L.t.getWorldPosition(_v2); L.c.getWorldPosition(_v1); var a = _v1.distanceTo(_v2); if (!(a > 0.05)) return; var th = Math.asin(Math.min(0.45, drop / a));
    _ax.set(1, 0, 0).transformDirection(h.obj.matrixWorld);
    var ax1 = _ax.clone(); L.t.parent.getWorldQuaternion(_qp); ax1.applyQuaternion(_qp.invert()).normalize(); L.t.quaternion.premultiply(_q.setFromAxisAngle(ax1, th)); L.t.updateMatrixWorld(true);
    var ax2 = _ax.clone(); L.c.parent.getWorldQuaternion(_qp); ax2.applyQuaternion(_qp.invert()).normalize(); L.c.quaternion.premultiply(_q.setFromAxisAngle(ax2, -th)); L.c.updateMatrixWorld(true); }); }
/* 24/12/2026 : à chaque image on repart de la pose de l'animation (base), puis on corrige. Sans cela, une articulation immobile dans le clip gardait la correction
   de l'image d'avant et les ajoutait toutes : dos plié en deux dans l'escalier. */
function base(h, avant){ if (!h.base) { h.base = []; h.obj.traverse(function(o){ if (o.isBone) h.base.push([o, o.quaternion.clone(), o.position.clone()]); }); return; } h.base.forEach(function(q){ if (avant) { q[0].quaternion.copy(q[1]); q[0].position.copy(q[2]); } else { q[1].copy(q[0].quaternion); q[2].copy(q[0].position); } }); }
function relax(h){ base(h, false); var R = h.rx; if (!R) return; if (h.obj.userData.seatFloor != null) { if (!R.legs) relaxPrepLegs(h.obj, R); h.obj.updateMatrixWorld(true); seatLegs(h, R); } if (h.obj.userData.noRelax) return;
  R.fingers.forEach(function(f){ f.b.quaternion.slerp(f.q0, f.k); }); if (R.arms.length) { h.obj.updateMatrixWorld(true); var n9 = performance.now(), d9 = (n9 - (R.t9 || n9)) / 1000; R.t9 = n9; pendre(h, R, d9); if (R.w > 0.5) return; }
  if (!R.arms.length) return; h.obj.updateMatrixWorld(true);
  R.arms.forEach(function(a){ a.b.getWorldPosition(_v1); a.low.getWorldPosition(_v2); h.obj.worldToLocal(_v1); h.obj.worldToLocal(_v2);
    var dx = _v2.x - _v1.x, dy = _v2.y - _v1.y, dz = _v2.z - _v1.z, L = Math.hypot(dx, dy, dz); if (!(L > 1e-4) || dy > -0.6 * L) return;   /* bras pendant seulement */
    var abd = Math.atan2(Math.abs(dx), -dy), lim = 0.12; if (abd <= lim) return;
    var th = -Math.sign(dx) * (abd - lim) * 0.9;
    _ax.set(0, 0, 1).transformDirection(h.obj.matrixWorld); a.b.parent.getWorldQuaternion(_qp); _ax.applyQuaternion(_qp.invert()).normalize();
    a.b.quaternion.premultiply(_q.setFromAxisAngle(_ax, th)); a.b.updateMatrixWorld(true); }); }
function drop(h){ var i = H.mix.indexOf(h); if (i >= 0) H.mix.splice(i, 1); try { h.mixer.stopAllAction(); } catch (e) {} }
try { var cv = document.querySelector('canvas'); if (cv) cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); }, false); } catch (e) {}   /* permet la restauration du contexte */
/* Caméra et corps (auteur, 19/12/2026, capture : la caméra de cabine dans le crâne d'un passager, « crâne vide ») : une caméra ne doit
   jamais entrer dans un corps. Quand l'œil est à moins de 0,45 m de la tête ou 0,32 m du buste d'une personne, c'est que la caméra
   occupe sa place (vue depuis son siège, ou quelqu'un passe devant l'objectif) : ce corps n'est pas dessiné tant que l'œil y est,
   comme en vue subjective où l'on ne voit pas son propre corps. H.camHid compte les corps ainsi retirés (diagnostic). */
var _ce = new THREE.Vector3(), _cb = new THREE.Vector3(); H.camHid = 0;
function camClip(h){ if (typeof camera === 'undefined' || !camera) return; var o = h.obj; camera.getWorldPosition(_ce); o.getWorldPosition(_cb); var far = _cb.distanceToSquared(_ce) > 6.25;
  var near = false; if (!far) { if (!h.cbones) h.cbones = [bone(o, /^head$/i), bone(o, /^spine_03$/i), bone(o, /^pelvis$/i)];
    var hb = h.cbones[0], sb = h.cbones[1], pb = h.cbones[2]; if (hb && hb.getWorldPosition(_cb).distanceTo(_ce) < 0.45) near = true; else if (sb && sb.getWorldPosition(_cb).distanceTo(_ce) < 0.32) near = true; else if (pb && pb.getWorldPosition(_cb).distanceTo(_ce) < 0.3) near = true; }
  if (near === !!h.camHid) return; h.camHid = near; H.camHid += near ? 1 : -1; if (!h.cmesh) { h.cmesh = []; o.traverse(function(m){ if (m.isMesh) h.cmesh.push(m); }); }
  h.cmesh.forEach(function(m){ if (near) { m.userData.cv = m.visible; m.visible = false; } else m.visible = m.userData.cv !== false; }); }
var last = performance.now(); (function tick(){ requestAnimationFrame(tick); var n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; if (window.__PS_DIAL__) __PS_DIAL__.watch(); for (var i = 0; i < H.mix.length; i++) { var h = H.mix[i]; if (h.obj.parent && h.obj.visible !== false) { var p = h.obj.parent; while (p && p.visible !== false) p = p.parent; if (!p) { if (h.sleepHead && h.sleepBase) { h.sleepHead.quaternion.copy(h.sleepBase); h.sleepBase = null; } if (window.__PS_URG__) __PS_URG__.pre(h); if (window.__PS_DIAL__) __PS_DIAL__.pre(h); if (window.__PS_PAS__) __PS_PAS__.allure(h, n); base(h, true); h.mixer.update(dt); relax(h); if (window.__PS_TENUE__) __PS_TENUE__.frame(h, dt); if (window.__PS_DIAL__) __PS_DIAL__.post(h, dt); if (window.__PS_CORPS__) __PS_CORPS__.frame(h); if (window.__PS_CONTACT__) __PS_CONTACT__.frame(h); if (window.__PS_URG__) __PS_URG__.frame(h, dt); if (window.__PS_ACCES__) __PS_ACCES__.frame(h); if (window.__PS_PAS__) __PS_PAS__.frame(h, n); camClip(h); if (h.obj.userData.sleep) { var head = h.sleepHead || (h.sleepHead = bone(h.obj, /^head$/i)); if (head) { h.sleepBase = head.quaternion.clone(); head.rotateZ(0.12); head.rotateX(0.09); } } } } } })();
window.__PS_HUMAN__ = { LOWMEM: LOWMEM, H: H, LOOKS: LOOKS, look: look, load: load, make: make, drop: drop, relax: relax, ready: function(){ return H.st === 2; }, onReady: function(f){ if (H.st === 2) f(); else { H.cb.push(f); load(); } } };
})();`;

/** Données intégrées (glb en base64, chargeur glTF et SkeletonUtils de three r128) : posées dans la fenêtre du moteur avant le script. */
/** Données (≈ 4 Mo en base64) gardées dans la page parente, et non recopiées dans le document du moteur (srcdoc) : moins de mémoire,
 *  surtout sur téléphone (07/12/2026 : « webgl : contexte graphique perdu »). Le moteur les lit par window.parent à la demande. */
export const HUMAN_DATA_OBJ = { glb: { m: M, f: F, a1: A1, a2: A2, hair: { simpleparted: HSP, buzzed: HBZ, long: HLG, buns: HBN, beard: HBD, buzzedfemale: HBF } }, gltf: GLTF, sku: SKU };
