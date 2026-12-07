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
function load(){ if (H.st) return; H.st = 1; try {
    var DD = null; try { DD = window.__PS_HUMAN_DATA__ || (window.parent && window.parent.__PS_HUMAN_DATA__); } catch (e) {} if (!DD) { H.st = -1; return; }
    if (!THREE.GLTFLoader) (0, eval)(DD.gltf); if (!THREE.SkeletonUtils) (0, eval)(DD.sku);
    var L = new THREE.GLTFLoader(), G = DD.glb, HK = Object.keys(G.hair || {}), left = 4 + HK.length, done = function(){ if (--left) return; H.st = 2; H.cb.splice(0).forEach(function(f){ try { f(); } catch (e) {} }); }, fail = function(e){ H.st = -1; console.warn('R3DI', e); };
    H.hair = {};
    L.parse(b64(G.m), '', function(g){ try { H.tpl.m = prep(g.scene); } catch (e) { console.warn('R3DI prep', e); } done(); }, fail);
    L.parse(b64(G.f), '', function(g){ try { H.tpl.f = prep(g.scene); } catch (e) { console.warn('R3DI prep', e); } done(); }, fail);
    L.parse(b64(G.a1), '', function(g){ g.animations.forEach(function(c){ H.clips[c.name] = c; }); done(); }, fail);
    L.parse(b64(G.a2), '', function(g){ g.animations.forEach(function(c){ H.clips[c.name] = c; }); done(); }, fail);
    HK.forEach(function(k){ L.parse(b64(G.hair[k]), '', function(g){ var sm = null; g.scene.traverse(function(o){ if (!sm && o.isSkinnedMesh) sm = o; }); if (sm && /buzzed/.test(k)) sm.userData.flat = 1; H.hair[k] = sm; done(); }, fail); });
  } catch (e) { H.st = -1; console.warn('R3DI', e); } }
/* région de chaque sommet selon l'os dominant : 0 haut, 1 bas, 2 peau, 3 chaussures */
function region(name){ var n = String(name).toLowerCase(); if (/head|neck|hand|finger|thumb|index|middle|ring|pinky/.test(n)) return 2; if (/foot|toe|ball/.test(n)) return 3; if (/thigh|calf|leg|knee|shin|pelvis|hip|upperleg|lowerleg/.test(n)) return 1; return 0; }
function comp(a, i, k){ return k === 0 ? a.getX(i) : k === 1 ? a.getY(i) : k === 2 ? a.getZ(i) : a.getW(i); }   /* r128 : pas de getComponent */
function prep(root){ root.traverse(function(o){ if (!o.isSkinnedMesh) return; o.frustumCulled = false; if (!/Superhero/i.test((o.material && o.material.name) || '')) return; o.userData.body = 1; var g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bones = o.skeleton.bones, n = si.count, reg = new Float32Array(n);
    for (var i = 0; i < n; i++) { var best = 0, bw = -1; for (var k = 0; k < 4; k++) { var w = comp(sw, i, k); if (w > bw) { bw = w; best = comp(si, i, k); } } reg[i] = region(bones[best] && bones[best].name); }
    g.setAttribute('aReg', new THREE.BufferAttribute(reg, 1)); o.frustumCulled = false;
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
function mat(base, c){ var m = base.clone(); m.skinning = true; m.userData.cols = [new THREE.Color(c.top), new THREE.Color(c.pants), new THREE.Color(c.skin), new THREE.Color(c.shoes)];
  m.onBeforeCompile = function(sh){ sh.uniforms.uCols = { value: m.userData.cols };
    sh.vertexShader = 'attribute float aReg;\nvarying float vReg;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvReg = aReg;');
    sh.fragmentShader = 'uniform vec3 uCols[4];\nvarying float vReg;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat lu = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));\nif (vReg > 1.5 && vReg < 2.5) { diffuseColor.rgb *= uCols[2] / vec3(0.62, 0.40, 0.26); }\nelse { vec3 cc = vReg < 0.5 ? uCols[0] : vReg < 1.5 ? uCols[1] : uCols[3]; diffuseColor.rgb = vReg > 2.5 ? cc * (0.8 + 0.25 * lu) : cc * (0.82 + 0.35 * lu); }'); };
  return m; }
var SKINS = [0xf1c9a5, 0xe0ac69, 0xc68642, 0x8d5524, 0x5c3a21, 0xffdbac], TOPS = [0x2f4f7f, 0x7a1f2b, 0x3d6b45, 0x6b4c9a, 0xd9d4c7, 0x22262b, 0xb85c1e, 0x4f6d7a, 0x9a8f2b], PANTS = [0x23314a, 0x2b2b2b, 0x5b4636, 0x3b4f63, 0x6d6a63], HAIRS = [0x1b120c, 0x3b2414, 0x6a4a2a, 0xa07a4a, 0xd9c6a0, 0x8c8c8c, 0x101010];
function pick(a, r){ return a[Math.floor(r * a.length) % a.length]; }
function bone(root, re){ var b = null; root.traverse(function(o){ if (!b && o.isBone && re.test(o.name)) b = o; }); return b; }
var LOWMEM = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (Math.min(screen.width, screen.height) < 500);   /* téléphone : textures allégées */
function make(o){ o = o || {}; if (H.st !== 2) { load(); return null; } var r = o.seed != null ? o.seed : Math.random(), f = o.sex === 'f', tpl = H.tpl[f ? 'f' : 'm'];
  var crew = !!o.crew, pilot = !!o.pilot, c = { top: o.top != null ? o.top : crew ? (pilot ? 0xf4f6f8 : 0x1b2a49) : pick(TOPS, r * 7.3), pants: o.pants != null ? o.pants : crew ? 0x161d2c : pick(PANTS, r * 3.1), skin: o.skin != null ? o.skin : pick(SKINS, r * 5.7), shoes: crew ? 0x0d0d0d : pick([0x1a1a1a, 0x3a2a1a, 0xe8e8e8, 0x22303a], r * 2.3) };
  var obj = THREE.SkeletonUtils.clone(tpl), m = null, body = null; obj.traverse(function(q){ if (!q.isSkinnedMesh) return; q.castShadow = !LOWMEM; if (q.userData.body) { body = q; m = q.material = mat(q.material, c); } if (LOWMEM && q.material) { q.material.normalMap = null; q.material.roughnessMap = null; } });
  /* cheveux (et barbe) : maillage des packs Quaternius relié aux os du corps cloné */
  var hk = o.hairStyle || (f ? pick(['long', 'buns', 'buns', 'buzzedfemale', 'long'], r * 9.1) : pick(['simpleparted', 'buzzed', 'simpleparted', 'buzzed'], r * 9.1)), HT = H.hair && H.hair[hk];
  function attach(T, col){ if (!T || !body) return; var by = {}; body.skeleton.bones.forEach(function(b){ by[b.name] = b; }); var bones = T.skeleton.bones.map(function(b){ return by[b.name]; }); if (bones.some(function(b){ return !b; })) return;
    var mm = T.material.clone(); mm.skinning = true; mm.vertexColors = false; if (col != null) mm.color = new THREE.Color(col); if (/buzzed/i.test(T.name || '') || T.userData.flat) { mm = new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.45), roughness: 0.9, metalness: 0, skinning: true }); }   /* coupe rasée : teinte unie (la texture d'origine virait au violet) */ var hm = new THREE.SkinnedMesh(T.geometry, mm); hm.frustumCulled = false; body.parent.add(hm); hm.bind(new THREE.Skeleton(bones, T.skeleton.boneInverses), T.bindMatrix); return hm; }
  var hcol = o.hair != null ? o.hair : pick([0x2b1d14, 0x4a3020, 0x7a5636, 0x161210, 0xc8a878, 0x9c9c9c, 0x3c2416, 0x6e2a14], r * 11.9), hcolLight = (function(c){ c.r = Math.min(1, c.r); c.g = Math.min(1, c.g); c.b = Math.min(1, c.b); return c.getHex(); })(new THREE.Color(hcol).multiplyScalar(1.8));   /* bornée à 1 : sinon getHex déborde (cheveux violets) */   /* texture des cheveux en gris (≈ 0,55) : teinte multipliée */
  attach(HT, hcolLight); if (!f && !crew && (r * 23 % 1) < 0.3) attach(H.hair && H.hair.beard, hcolLight);
  var s = (o.child ? 0.62 : 1) * (f ? 0.97 : 1.0) * (0.95 + (r * 13 % 1) * 0.1); obj.scale.setScalar(s);
  /* cheveux, casquette, cravate ou foulard (accrochés aux os) */
  var head = bone(obj, /head/i), hc = new THREE.MeshStandardMaterial({ color: o.hair != null ? o.hair : pick(HAIRS, r * 11.9), roughness: 0.9 });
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
  if (crew && chest) { var tie = new THREE.Mesh(new THREE.BoxGeometry(f ? 0.09 : 0.035, f ? 0.06 : 0.22, 0.012), new THREE.MeshStandardMaterial({ color: f ? 0xb3122e : 0x141a26 })); tie.position.set(0, f ? 0.12 : 0.02, 0.12); chest.add(tie); }
  var mixer = new THREE.AnimationMixer(obj), cur = null;
  function play(n, fade){ var cl = H.clips[n]; if (!cl) return; var a = mixer.clipAction(cl); if (cur === a) return; a.reset(); a.enabled = true; a.setLoop(/_Loop$/.test(n) ? THREE.LoopRepeat : THREE.LoopOnce); a.clampWhenFinished = true; a.time = (r * 17) % (cl.duration || 1); a.play(); if (cur) cur.crossFadeTo(a, fade == null ? 0.3 : fade, false); cur = a; }
  var h = { obj: obj, mixer: mixer, play: play, mat: m }; H.mix.push(h); obj.userData.psHuman = h; return h; }
function drop(h){ var i = H.mix.indexOf(h); if (i >= 0) H.mix.splice(i, 1); try { h.mixer.stopAllAction(); } catch (e) {} }
try { var cv = document.querySelector('canvas'); if (cv) cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); }, false); } catch (e) {}   /* permet la restauration du contexte */
var last = performance.now(); (function tick(){ requestAnimationFrame(tick); var n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; for (var i = 0; i < H.mix.length; i++) { var h = H.mix[i]; if (h.obj.parent && h.obj.visible !== false) h.mixer.update(dt); } })();
window.__PS_HUMAN__ = { LOWMEM: LOWMEM, H: H, load: load, make: make, drop: drop, ready: function(){ return H.st === 2; }, onReady: function(f){ if (H.st === 2) f(); else { H.cb.push(f); load(); } } };
})();`;

/** Données intégrées (glb en base64, chargeur glTF et SkeletonUtils de three r128) : posées dans la fenêtre du moteur avant le script. */
/** Données (≈ 4 Mo en base64) gardées dans la page parente, et non recopiées dans le document du moteur (srcdoc) : moins de mémoire,
 *  surtout sur téléphone (07/12/2026 : « webgl : contexte graphique perdu »). Le moteur les lit par window.parent à la demande. */
export const HUMAN_DATA_OBJ = { glb: { m: M, f: F, a1: A1, a2: A2, hair: { simpleparted: HSP, buzzed: HBZ, long: HLG, buns: HBN, beard: HBD, buzzedfemale: HBF } }, gltf: GLTF, sku: SKU };
