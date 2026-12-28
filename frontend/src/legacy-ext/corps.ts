/**
 * O_3D_SUP § 9, 10 et 19 (demande de l'auteur, 19/12/2026) — CORPS : volumes de collision articulés, limites des articulations,
 * cinématique inverse et validation des poses, pour TOUS les personnages (créés par __PS_HUMAN__.make, humains.ts).
 *
 * Contrat de l'auteur (updateCharacter), dans cet ordre, à chaque image, après l'animation :
 *   1. mixer.update            (humains.ts)
 *   2. applyJointLimits        coude et genou : charnières de 0 à 150°, jamais à l'envers ; poignet, cou, tête, cheville : cônes
 *   3. ik.solveTargets         bras à deux os (épaule, coude, poignet) vers une cible : poignée, bagage, commande
 *   4. resolveSelf             avant-bras et mains hors du torse, de la tête, des cuisses et de l'autre bras ; jambes entre elles
 *   5. resolveOtherCharacters  bras hors du corps des voisins ; deux personnes debout ne partagent pas la même place
 *   6. resolveFurniture        bras hors des sièges, des accoudoirs et de la paroi courbe de la cabine
 *   7. validatePose            profondeurs recalculées ; pose valide mémorisée, sinon le membre fautif reprend sa dernière pose valide
 *                              et une nouvelle place est demandée à la navigation
 *   8. updateMatrixWorld, puis rendu
 * Les étapes 4 à 6 sont répétées jusqu'à convergence (au plus PASSES tours).
 *
 * Volumes : capsules dont le rayon est MESURÉ sur le maillage de chaque modèle (distance des sommets à l'axe de leur os), pas saisi à
 * la main. Le torse et le bassin, plus larges que profonds, sont chacun deux capsules côte à côte. Un contact est permis (main posée
 * sur la cuisse) ; une pénétration de plus de TOL est une anomalie.
 * Écart assumé avec le contrat : seul le membre fautif est restauré, et non tout le corps ; restaurer les jambes d'une personne qui marche
 * la ferait glisser sur place.
 * Au-delà de RANGE mètres de la caméra, la résolution n'est pas faite (invisible à cette distance, coût inutile sur téléphone).
 */
export const CORPS_EXT = String.raw`(function(){
if (window.__PS_CORPS__ || typeof THREE === 'undefined') return;
var T = THREE, TOL = 0.02, PASSES = 5, EPS = 0.002;
var C = window.__PS_CORPS__ = { on: true, RANGE: 9, TOL: TOL, err: '', stats: { solved: 0, invalid: 0, restored: 0, moved: 0, limits: 0 }, furniture: [], log: [] };
function V(){ return new T.Vector3(); }
var a0 = V(), a1 = V(), a2 = V(), a3 = V(), n0 = V(), u0 = V(), u1 = V(), w0 = V(), ax = V(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), m0 = new T.Matrix4();

/* ---------- segments : [nom, os de départ, os d'arrivée, os dont les sommets donnent le rayon, dédoublé (torse)] ---------- */
var SEG = [
  ['bassin', 'pelvis', 'spine_02', ['pelvis', 'spine_01'], 1], ['torse', 'spine_02', 'neck_01', ['spine_02', 'spine_03'], 1], ['tete', 'neck_01', 'TOP', ['Head']],
  ['bras_l', 'upperarm_l', 'lowerarm_l', ['upperarm_l']], ['bras_r', 'upperarm_r', 'lowerarm_r', ['upperarm_r']],
  ['avb_l', 'lowerarm_l', 'hand_l', ['lowerarm_l']], ['avb_r', 'lowerarm_r', 'hand_r', ['lowerarm_r']],
  ['main_l', 'hand_l', 'middle_03_l', ['hand_l', 'index_01_l', 'middle_01_l', 'ring_01_l', 'middle_02_l']], ['main_r', 'hand_r', 'middle_03_r', ['hand_r', 'index_01_r', 'middle_01_r', 'ring_01_r', 'middle_02_r']],
  ['cuisse_l', 'thigh_l', 'calf_l', ['thigh_l']], ['cuisse_r', 'thigh_r', 'calf_r', ['thigh_r']],
  ['tibia_l', 'calf_l', 'foot_l', ['calf_l']], ['tibia_r', 'calf_r', 'foot_r', ['calf_r']],
  ['pied_l', 'foot_l', 'ball_l', ['foot_l', 'ball_l']], ['pied_r', 'foot_r', 'ball_r', ['foot_r', 'ball_r']]];
var CLOTH = { bassin: 0.012, torse: 0.012, bras_l: 0.012, bras_r: 0.012, avb_l: 0.012, avb_r: 0.012, cuisse_l: 0.014, cuisse_r: 0.014, tibia_l: 0.014, tibia_r: 0.014 };   /* épaisseur du vêtement (humains.ts) */
function pct(L, p){ if (!L.length) return 0; L.sort(function(x, y){ return x - y; }); return L[Math.min(L.length - 1, Math.floor(L.length * p))]; }

/* mesure des rayons sur le maillage, dans l'espace de liaison ; une fois par géométrie */
var MEAS = [];
function measure(mesh){ var k = MEAS.find(function(m){ return m.g === mesh.geometry; }); if (k) return k;
  var sk = mesh.skeleton, idx = {}, P = {}; sk.bones.forEach(function(b, i){ idx[b.name] = i; P[b.name] = V().setFromMatrixPosition(m0.copy(sk.boneInverses[i]).invert()); });
  var g = mesh.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, by = {}, arr = pos.array,
    dq = pos.normalized ? (arr instanceof Int16Array ? 1 / 32767 : arr instanceof Uint16Array ? 1 / 65535 : arr instanceof Int8Array ? 1 / 127 : 1 / 255) : 1;
  for (var i = 0; i < pos.count; i++) { var w = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)], j = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)], b = 0; for (var c = 1; c < 4; c++) if (w[c] > w[b]) b = c;
    var nm = sk.bones[j[b]].name; (by[nm] || (by[nm] = [])).push(V().set(pos.getX(i) * dq, pos.getY(i) * dq, pos.getZ(i) * dq).applyMatrix4(mesh.bindMatrix)); }
  var M = { g: mesh.geometry, seg: {}, top: null };
  var neck = P.neck_01, hd = (by.Head || []), up = neck.clone().sub(P.pelvis).normalize(), hi = -1e9, ctr = V(); hd.forEach(function(v){ hi = Math.max(hi, v.clone().sub(P.Head).dot(up)); ctr.add(v); }); if (hd.length) ctr.divideScalar(hd.length);
  M.top = hi; M.headC = ctr.clone().sub(P.Head); M.headL = P.Head.distanceTo(neck);
  var lat = P.thigh_l.clone().sub(P.thigh_r).normalize();
  SEG.forEach(function(s){ var A = P[s[1]], B = s[2] === 'TOP' ? ctr.clone() : P[s[2]]; if (!A || !B) return; var d = B.clone().sub(A), L = d.length(); if (!(L > 1e-9)) return; d.divideScalar(L); var R = [], X = [], Z = [];
    s[3].forEach(function(bn){ (by[bn] || []).forEach(function(v){ var r = v.clone().sub(A), t = r.dot(d) / L; if (s[2] === 'TOP') { R.push(v.distanceTo(ctr)); return; } if (t < (s[0].indexOf('bras') === 0 ? 0.35 : 0.1) || t > 0.95) return;   /* bras : sans le moignon de l'épaule */ r.addScaledVector(d, -r.dot(d)); R.push(r.length()); X.push(Math.abs(r.dot(lat))); r.addScaledVector(lat, -r.dot(lat)); Z.push(r.length()); }); });
    if (s[4]) { var hw = pct(X, 0.93), hz = pct(Z, 0.8); M.seg[s[0]] = { r: hz / L, off: Math.max(0, hw - hz) / L }; }
    else M.seg[s[0]] = { r: pct(R, s[2] === 'TOP' ? 0.5 : s[0].indexOf('bras') === 0 ? 0.85 : 0.6) / L, off: 0 }; });
  MEAS.push(M); return M; }

function rig(h){ if (h.rig !== undefined) return h.rig; h.rig = null; var B = {}, body = null; h.obj.traverse(function(o){ if (o.isBone) B[o.name] = o; if (!body && o.isSkinnedMesh && o.userData.body) body = o; });
  if (!body) h.obj.traverse(function(o){ if (o.isSkinnedMesh && (!body || o.geometry.attributes.position.count > body.geometry.attributes.position.count)) body = o; });
  if (!body || !B.pelvis || !B.upperarm_l || !B.hand_l || !B.calf_l || !B.Head) return null;
  var R = { B: B, M: measure(body), caps: {}, rest: {}, last: {}, off: V(), bad: 0, viol: [] };
  SEG.forEach(function(s){ var mk = function(){ return { n: s[0], a: V(), b: V(), r: 0 }; }; R.caps[s[0]] = s[0].indexOf('main') === 0 ? [mk(), mk(), mk()] : s[4] ? [mk(), mk()] : [mk()]; });
  Object.keys(CONE).forEach(function(k){ ['', '_l', '_r'].forEach(function(sd){ var b = B[k + sd]; if (b) R.rest[b.name] = { b: b, q: b.quaternion.clone(), lim: CONE[k] }; }); });
  return (h.rig = R); }
/* cônes d'amplitude autour de la position de repos (degrés), valeurs larges tirées des amplitudes articulaires usuelles [ESTIMÉ] */
var CONE = { hand: 85, neck_01: 50, Head: 60, foot: 60, spine_01: 45, spine_02: 45, spine_03: 45 };

function capsules(h, only){ var R = h.rig, B = R.B, X;
  SEG.forEach(function(s){ if (only && only.indexOf(s[0]) < 0) return; var m = R.M.seg[s[0]]; if (!m) return; var cs = R.caps[s[0]]; a0.setFromMatrixPosition(B[s[1]].matrixWorld);
    if (s[2] === 'TOP') { /* tête : sphère centrée sur le crâne, dans l'axe cou → tête prolongé */ a1.setFromMatrixPosition(B.Head.matrixWorld); u0.copy(a1).sub(a0); var l = u0.length() || 1, k = l / (R.M.headL || 1); u0.copy(R.M.headC).multiplyScalar(k); var up = u0.length(); a2.copy(a1).sub(a0).divideScalar(l); a3.copy(a1).addScaledVector(a2, up); cs[0].a.copy(a1); cs[0].b.copy(a3); cs[0].r = m.r * (R.M.headC.length() + R.M.headL) * k * 0.92; return; }
    a1.setFromMatrixPosition(B[s[2]].matrixWorld); var sc = h.obj.scale, kx = sc.x / sc.y, kz = sc.z / sc.y, L = a0.distanceTo(a1), r = m.r * L * (s[4] ? kz : /^(cuisse|tibia|pied)/.test(s[0]) ? (kx + kz) / 2 : 1) + (CLOTH[s[0]] || 0);   /* silhouettes féminines : plus étroites que hautes */
    if (s[4]) { X = s[0] === 'torse' ? ['upperarm_l', 'upperarm_r'] : ['thigh_l', 'thigh_r']; u0.setFromMatrixPosition(B[X[0]].matrixWorld); u1.setFromMatrixPosition(B[X[1]].matrixWorld); u0.sub(u1).normalize(); var o = m.off * L * kx;
      [1, -1].forEach(function(sg, i){ cs[i].a.copy(a0).addScaledVector(u0, sg * o); cs[i].b.copy(a1).addScaledVector(u0, sg * o * 0.75); if (s[0] === 'torse') cs[i].b.lerp(cs[i].a, 0.22); cs[i].r = r; }); }
    else { cs[0].a.copy(a0); cs[0].b.copy(a1); cs[0].r = r; if (s[0].indexOf('main') === 0) { /* paume et doigts : majeur, pouce, auriculaire, jusqu'au bout */ var sd = s[0].slice(-2); cs[0].r = Math.min(r, 0.026); ['middle_04_leaf', 'thumb_04_leaf', 'pinky_04_leaf'].forEach(function(f, i){ var b = B[f + sd] || B[f.replace('04_leaf', '03') + sd]; cs[i].a.copy(a0); if (b) cs[i].b.setFromMatrixPosition(b.matrixWorld); cs[i].r = i ? cs[0].r * 0.8 : cs[0].r; }); } } }); }

/* points les plus proches de deux segments : renvoie la distance, écrit s et t (position sur chaque segment) et n (de q vers p) */
var CP = { s: 0, t: 0, d: 0, n: V() };
function closest(p, q){ var d1 = a0.copy(p.b).sub(p.a), d2 = a1.copy(q.b).sub(q.a), r = a2.copy(p.a).sub(q.a), a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r), s, t, c = d1.dot(r), b = d1.dot(d2), den = a * e - b * b;
  if (a < 1e-12) { s = 0; t = e > 1e-12 ? Math.min(1, Math.max(0, f / e)) : 0; }
  else if (e < 1e-12) { t = 0; s = Math.min(1, Math.max(0, -c / a)); }
  else { s = den > 1e-12 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); } }
  CP.s = s; CP.t = t; CP.n.copy(p.a).addScaledVector(d1, s).sub(a3.copy(q.a).addScaledVector(d2, t)); CP.d = CP.n.length(); return CP.d; }
function depth(p, q){ return p.r + q.r - closest(p, q); }

/* rotation d'un os autour d'un axe du monde */
function turn(b, axis, ang){ if (!(Math.abs(ang) > 1e-5) || !Number.isFinite(ang)) return; b.parent.getWorldQuaternion(q0); ax.copy(axis).applyQuaternion(q0.invert()).normalize(); b.quaternion.premultiply(q1.setFromAxisAngle(ax, ang)); b.updateMatrixWorld(true); }
function turnTo(b, from, to){ var f = u0.copy(from).normalize(), g = u1.copy(to).normalize(), c = w0.crossVectors(f, g), s = c.length(); if (s < 1e-7) return; turn(b, c.divideScalar(s).clone(), Math.atan2(s, f.dot(g))); }
function wp(b, v){ return v.setFromMatrixPosition(b.matrixWorld); }

/* ---------- 2. limites des articulations ---------- */
var ju = V(), jv = V(), jn = V(), jl = V();
function hinge(h, up, mid, end, sign, lim){ var B = h.rig.B, p = wp(B[up], V()), q = wp(B[mid], V()), r = wp(B[end], V()); ju.copy(q).sub(p).normalize(); jv.copy(r).sub(q).normalize();
  var flex = Math.acos(Math.max(-1, Math.min(1, ju.dot(jv)))); if (flex > lim) { jn.crossVectors(ju, jv).normalize(); turn(B[mid], jn.clone(), lim - flex); C.stats.limits++; }
  if (sign) { /* genou : ne plie que vers l'arrière (axe latéral du bassin) */ jl.copy(wp(B.thigh_l, V())).sub(wp(B.thigh_r, V())).normalize(); jn.crossVectors(ju, jv); var s = jn.dot(jl); if (s * sign < -0.06) { turn(B[mid], jn.clone().normalize(), -flex); C.stats.limits++; } } }
function applyJointLimits(h){ var R = h.rig; Object.keys(R.rest).forEach(function(k){ var J = R.rest[k], an = J.b.quaternion.angleTo(J.q), l = J.lim * Math.PI / 180; if (an > l) { J.b.quaternion.copy(q2.copy(J.q).slerp(J.b.quaternion, l / an)); C.stats.limits++; } });
  h.obj.updateMatrixWorld(true); ['l', 'r'].forEach(function(s){ hinge(h, 'upperarm_' + s, 'lowerarm_' + s, 'hand_' + s, 0, 2.62); hinge(h, 'thigh_' + s, 'calf_' + s, 'foot_' + s, 1, 2.62); }); }

/* ---------- 3. cinématique inverse à deux os ---------- */
var LIMB = { arm: ['upperarm_', 'lowerarm_', 'hand_'], leg: ['thigh_', 'calf_', 'foot_'] };
/* 23/12/2026 (GO_REALISTIC_SHAPES § 12, geste récurrent de la main droite relevée) : CAUSE RACINE. Après avoir déplacé le bras, reach()
   redonnait à la main son orientation dans le MONDE d'avant le geste. Juste pour une main qui tient un objet (poignée, bagage, commande) ;
   faux pour une main posée (cuisse, mains jointes, position de sécurité, geste de conversation) : quand l'avant-bras change de direction,
   le poignet se casse d'autant (mesuré : main droite à 60-128° d'extension en cabine, clip « Sitting_Idle_Loop » déjà asymétrique de 13°).
   mode : 'monde' (défaut, prise d'objet), 'local' (orientation de la main par rapport à l'avant-bras conservée), 'neutre' (poignet aligné
   sur l'avant-bras, main détendue, identique à gauche et à droite). */
function reach(h, limb, s, target, mode){ var N = LIMB[limb], B = h.rig.B, A = B[N[0] + s], M = B[N[1] + s], E = B[N[2] + s]; E.getWorldQuaternion(q2); var keep = q2.clone();
  for (var it = 0; it < (limb === 'leg' ? 8 : 3); it++) { var a = wp(A, V()), m = wp(M, V()), e = wp(E, V()), l1 = a.distanceTo(m), l2 = m.distanceTo(e), d = target.distanceTo(a); if (!(l1 > 1e-4 && l2 > 1e-4)) return false;
    if (e.distanceTo(target) < 0.0015) break; d = Math.min((l1 + l2) * 0.995, Math.max(Math.abs(l1 - l2) * 1.05 + 1e-3, d));
    var cur = Math.acos(Math.max(-1, Math.min(1, u0.copy(a).sub(m).dot(u1.copy(e).sub(m)) / (l1 * l2)))), want = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
    var n = V().crossVectors(u0.copy(a).sub(m), u1.copy(e).sub(m)); if (n.length() < 1e-5) { /* membre tendu : coude vers le bas et l'arrière, genou vers l'avant */ n.copy(wp(B.thigh_l, V())).sub(wp(B.thigh_r, V())); if (limb === 'arm') n.negate(); } n.normalize();
    turn(M, n, want - cur); wp(E, e); turnTo(A, V().copy(e).sub(a), V().copy(target).sub(a)); }
  /* 25/12/2026 11:26 (« la jambe droite d'un passager est en rotation sur sa hanche ») : CAUSE RACINE. Jambe presque tendue, le plan du genou était pris sur l'animation :
     quelques millimètres de travers suffisaient pour plier le genou de côté (mesuré : jusqu'à 58° de l'axe du corps). Le genou est maintenant ramené devant la hanche. */
  if (limb === 'leg') { var ha = wp(A, V()), ka = wp(M, V()), ea = wp(E, V()), axj = ea.clone().sub(ha).normalize(), kk = ka.sub(ha); kk.addScaledVector(axj, -kk.dot(axj)); if (kk.length() > 0.004) { var dv = V().set(s === 'l' ? 0.12 : -0.12, 0, 1).transformDirection(h.obj.matrixWorld); dv.addScaledVector(axj, -dv.dot(axj)); if (dv.length() > 0.2) { dv.normalize(); kk.normalize(); var tw = Math.atan2(axj.dot(V().crossVectors(kk, dv)), kk.dot(dv)); if (Math.abs(tw) > 0.09) turn(A, axj, tw - Math.sign(tw) * 0.09); } } }
  if (limb === 'arm' && mode === 'local') { E.updateMatrixWorld(true); return true; }
  if (limb === 'arm' && mode === 'neutre') { var MI = B['middle_01_' + s]; E.updateMatrixWorld(true); if (MI) { var e2 = wp(E, new T.Vector3()), fd = e2.clone().sub(wp(M, new T.Vector3())).normalize(), gd = wp(MI, new T.Vector3()).sub(e2).normalize(), qw = new T.Quaternion().setFromUnitVectors(gd, fd), qh = E.getWorldQuaternion(new T.Quaternion()).premultiply(qw); E.parent.getWorldQuaternion(q0); E.quaternion.copy(q0.invert().multiply(qh)); E.updateMatrixWorld(true); } return true; }
  E.parent.getWorldQuaternion(q0); E.quaternion.copy(q0.invert().multiply(keep)); E.updateMatrixWorld(true); return true; }
/* 26/12/2026 (auteur : « bras tordus », « bras droit posé sur un accoudoir devant eux ») : une main a une direction (doigts) et une paume, un coude a un côté.
   Tout geste peut les donner, dans le repère du personnage (avant +z, gauche +x) : h.targets.opt = { l: { dir, paume, coude }, r: {…} }. Sans indication, la main
   prolonge l'avant-bras et le coude tombe vers le bas, légèrement en arrière et en dehors : plus de poignet cassé ni de coude levé. */
var mA = new T.Matrix4(), mB = new T.Matrix4();
function monde(h, a){ return V().set(a[0], a[1], a[2]).transformDirection(h.obj.matrixWorld); }
function coude(h, s, dir){ var B = h.rig.B, A = B['upperarm_' + s], a = wp(A, V()), m = wp(B['lowerarm_' + s], V()), e = wp(B['hand_' + s], V()), ax1 = e.sub(a).normalize(), c = m.sub(a), d = monde(h, dir); c.addScaledVector(ax1, -c.dot(ax1)); d.addScaledVector(ax1, -d.dot(ax1)); if (c.length() < 0.004 || d.length() < 0.12) return; c.normalize(); d.normalize(); turn(A, ax1, Math.atan2(ax1.dot(V().crossVectors(c, d)), c.dot(d))); }
function paume(h, s, dir, pau, max){ var B = h.rig.B, H = B['hand_' + s], M = B['middle_01_' + s], I = B['index_01_' + s], P = B['pinky_01_' + s]; if (!M || !I || !P) return; H.updateMatrixWorld(true);
  var f = wp(M, V()).sub(wp(H, V())).normalize(), c = wp(I, V()).sub(wp(P, V())), n = V(); if (s === 'l') n.crossVectors(f, c); else n.crossVectors(c, f); n.normalize();
  var F = monde(h, dir), N = monde(h, pau); if (max) { /* main posée : la main se relève de max degrés par rapport à l'avant-bras, comme une main posée à plat ; identique à gauche et à droite */
    var K = wp(H, V()).sub(wp(B['lowerarm_' + s], V())).normalize(), ax9 = V().crossVectors(K, monde(h, [0, 1, 0])); F.copy(K); if (ax9.length() > 0.05) F.applyAxisAngle(ax9.normalize(), max / 57.3); } N.addScaledVector(F, -N.dot(F)); if (N.length() < 0.05) return; N.normalize(); mA.makeBasis(f, n, V().crossVectors(f, n)); mB.makeBasis(F, N, V().crossVectors(F, N)); mB.multiply(mA.transpose());
  var q = new T.Quaternion().setFromRotationMatrix(mB), w = H.getWorldQuaternion(new T.Quaternion()).premultiply(q); H.parent.getWorldQuaternion(q0); H.quaternion.copy(q0.invert().multiply(w)); H.updateMatrixWorld(true); }
function finir(h, s, o){ var g = s === 'l' ? 1 : -1; coude(h, s, o && o.coude || [g * 0.55, -1, -0.30]); if (o && o.dir) paume(h, s, o.dir, o.paume || [0, -1, 0], o.max); }
C.coude = coude; C.paume = paume; C.serrer = function(h){ serrer(h); };
/* doigts refermés sur une commande (h.prise = { l: 0…1, r: 0…1 }) */
function serrer(h){ var R = h.rx; if (!h.prise || !R) return; /* la main ne se ferme que sur quelque chose : ouverte tant qu'elle n'a pas rejoint la commande */ var pres = {}; ['l', 'r'].forEach(function(s){ var f = h.targets && h.targets['arm_' + s], t = typeof f === 'function' ? f(h) : null, d = t && h.rig ? h.rig.B['hand_' + s].getWorldPosition(V()).distanceTo(t) : 0; pres[s] = Math.max(0, Math.min(1, (0.12 - d) / 0.08)); }); R.fingers.forEach(function(f){ var s9 = f.b.name.slice(-1), k = h.prise[s9] * pres[s9]; if (k && f.poing) f.b.quaternion.slerp(f.poing, k); }); h.obj.updateMatrixWorld(true); }
C.reach = function(h, limb, s, t){ if (!rig(h)) return false; return reach(h, limb, s, t); };
/* cibles : h.targets = { arm_l, arm_r, leg_l, leg_r } ; valeur = fonction → point du monde (ou null), avec un poids facultatif (.w) */
/* bras croisés : le geste d'origine enfonce les mains dans les biceps et l'avant-bras dans le buste (13 cm), sans solution propre avec ces
   carrures. Remplacé par l'attente mains jointes devant soi : même rôle (attendre), posée par cinématique inverse. */
C.CLIP = { Idle_FoldArms_Loop: 'Idle_Loop' };
function clasp(h, sd){ var B = h.rig.B, p = wp(B.pelvis, V()), f = forward(h), up = wp(B.neck_01, V()).sub(p).normalize(), l = wp(B.thigh_l, V()).sub(wp(B.thigh_r, V())).normalize(), c = h.rig.caps.bassin[0]; f.addScaledVector(up, -f.dot(up)).normalize();
  return p.addScaledVector(up, 0.03).addScaledVector(f, (c.r || 0.12) + (sd > 0 ? 0.06 : 0.115)).addScaledVector(l, sd * 0.075); }
var CLASP = { arm_l: function(h){ return clasp(h, 1); }, arm_r: function(h){ return clasp(h, -1); } };
/* assis en cabine étroite : poignet au-dessus du milieu de la cuisse, main à plat */
function lap(h, s){ var B = h.rig.B, a = wp(B['thigh_' + s], V()), b = wp(B['calf_' + s], V()), c = h.rig.caps['cuisse_' + s][0], up = V().set(0, 1, 0).transformDirection(h.obj.matrixWorld); return a.lerp(b, 0.5).addScaledVector(up, c.r + 0.045); }
/* repos assis, propre à chaque personne (graine) : 0 mains rapprochées, 1 mains à plat sur les cuisses, 2 une main plus avancée que l'autre */
function genre(h){ var g = h.obj.userData.graine; g = g == null ? 0.3 : g; return h.lap ? 1 : Math.floor(((g * 7919) % 1) * 3); }
/* avancée permise du poignet (m, depuis le bassin) : les doigts restent 2 cm en deçà du dossier de devant, mesuré sur les sièges réels (rangées serrées de l'A320) */
function avance(h){ var F = h.rig.furn, best = 0.40; if (!F) return best; if (h.rig.avF === F.frame && h.rig.avN === F.boxes.length && h.rig.avX && h.rig.avX.distanceToSquared(h.obj.position) < 1e-4) return h.rig.avV; var p = F.frame.worldToLocal(wp(h.rig.B.pelvis, V())), f = F.frame.worldToLocal(wp(h.rig.B.pelvis, V()).addScaledVector(V().set(0, 0, 1).transformDirection(h.obj.matrixWorld), 1)).sub(p), g = f.z < 0 ? -1 : 1;
  F.boxes.forEach(function(b){ if (b.t !== 'dossier' || p.x < b.b[0] - 0.12 || p.x > b.b[3] + 0.12) return; var d = g < 0 ? p.z - b.b[5] : b.b[2] - p.z; if (d > 0.2 && d - 0.225 < best) best = Math.max(0.18, d - 0.225); }); h.rig.avF = F.frame; h.rig.avN = F.boxes.length; h.rig.avX = h.obj.position.clone(); h.rig.avV = best; return best; }
function devant(h, s){ return wp(h.rig.B['hand_' + s], V()).sub(wp(h.rig.B.pelvis, V())).dot(V().set(0, 0, 1).transformDirection(h.obj.matrixWorld)); }
function repos(h, s){ var B = h.rig.B, t = genre(h), g = s === 'l' ? 1 : -1, c = h.rig.caps['cuisse_' + s][0], up = V().set(0, 1, 0).transformDirection(h.obj.matrixWorld), l = wp(B.thigh_l, V()).sub(wp(B.thigh_r, V())).normalize(), k = t === 0 ? 0.70 : t === 1 ? 0.80 : (((h.obj.userData.graine || 0) * 131) % 1 > 0.5) === (s === 'l') ? 0.84 : 0.62;
  var ta = wp(B['thigh_' + s], V()), ca = wp(B['calf_' + s], V()), pv = wp(B.pelvis, V()), fv = V().set(0, 0, 1).transformDirection(h.obj.matrixWorld), za = ta.clone().sub(pv).dot(fv), zc = ca.clone().sub(pv).dot(fv), mx = avance(h) - 0.02; if (zc > za + 0.1 && za + (zc - za) * k > mx) k = Math.max(0.4, (mx - za) / (zc - za));
  return ta.lerp(ca, k).addScaledVector(l, -g * (t === 0 ? 0.045 : 0.015)).addScaledVector(up, c.r + 0.034 + (h.blanket ? 0.03 : 0)); }
var LAP = { arm_l: function(h){ return repos(h, 'l'); }, arm_r: function(h){ return repos(h, 'r'); } };
var RO = [{ l: { dir: [-0.62, -0.20, 0.76], paume: [0, -1, 0], max: 13 }, r: { dir: [0.62, -0.20, 0.76], paume: [0, -1, 0], max: 13 } }, { l: { dir: [-0.16, -0.26, 0.95], paume: [0, -1, 0], max: 13 }, r: { dir: [0.16, -0.26, 0.95], paume: [0, -1, 0], max: 13 } }, { l: { dir: [-0.34, -0.22, 0.90], paume: [0, -1, 0], max: 13 }, r: { dir: [0.30, -0.24, 0.92], paume: [0, -1, 0], max: 13 } }];
/* accident simulé : position de sécurité des passagers (buste penché, tête baissée, mains vers le dossier de devant), sans aucune blessure
   représentée. Passage progressif : h.bk va de 0 à 1. */
function brace(h){ var t = performance.now(), dt = Math.min(1, (t - (h.bt || t)) / 1000); h.bt = t; h.bk = (h.bk || 0) + ((h.brace ? 1 : 0) - (h.bk || 0)) * (1 - Math.exp(-3 * dt)); if (h.bk < 0.01) return; var B = h.rig.B, ax1 = wp(B.thigh_l, V()).sub(wp(B.thigh_r, V())).normalize();
  [['spine_01', 0.20], ['spine_02', 0.18], ['spine_03', 0.12], ['neck_01', 0.22], ['Head', 0.16]].forEach(function(q){ var b = B[q[0]], k = 'q_' + q[0]; if (h.mixer && h.mixer.timeScale === 0) { h.bq = h.bq || {}; if (!h.bq[k]) h.bq[k] = b.quaternion.clone(); b.quaternion.copy(h.bq[k]); b.updateMatrixWorld(true); } turn(b, ax1, q[1] * h.bk * (h.braceK || 1)); }); capsules(h); }   /* braceK : penchée limitée par l'espace jusqu'au siège de devant (cabine.ts) */
function bracePt(h, s){ var B = h.rig.B, p = wp(B.pelvis, V()), f = V().set(0, 0, 1).transformDirection(h.obj.matrixWorld), l = wp(B.thigh_l, V()).sub(wp(B.thigh_r, V())).normalize(); return p.addScaledVector(f, 0.50).addScaledVector(l, s * 0.10).add(V().set(0, 0.50, 0).applyQuaternion(h.obj.getWorldQuaternion(new T.Quaternion()))); }
var BRACE = { arm_l: function(h){ return bracePt(h, 1); }, arm_r: function(h){ return bracePt(h, -1); } };
function solveTargets(h){ if (h.lift) h.lift.pre(h); if (h.brace || h.bk > 0.01) brace(h); if (!h.brace && h.bq) h.bq = null; var Tg = h.targets || (h.brace ? BRACE : h.clip === 'Idle_FoldArms_Loop' ? CLASP : h.lap || /^Sitting_(Idle|Nodding|Talking)/.test(h.clip || '') ? LAP : null), OP = Tg && (Tg.opt || (Tg === LAP ? RO[genre(h)] : null)); if (Tg)  ['arm_l', 'arm_r', 'leg_l', 'leg_r'].forEach(function(k){ var f = Tg[k]; if (!f) return; var p = f(h); if (!p) return; var l = k.split('_'), E = h.rig.B[LIMB[l[0]][2] + l[1]], w = f.w == null ? 1 : f.w; reach(h, l[0], l[1], w >= 1 ? p : wp(E, V()).lerp(p, w), OP || !h.targets ? 'neutre' : 'monde'); if (OP && l[0] === 'arm') finir(h, l[1], OP[l[1]]); });  if (h.gest) { var gp = h.gest.p(), gE = h.rig.B['hand_' + h.gest.s]; if (gp) reach(h, 'arm', h.gest.s, wp(gE, V()).lerp(gp, h.gest.w), 'neutre'); } }   /* geste de conversation (dialogue.ts) : fondu par-dessus la pose de repos */

/* ---------- contacts : repousser un bras ou une jambe ---------- */
var ARM = { l: ['avb_l', 'main_l'], r: ['avb_r', 'main_r'] }, ARMC = { l: ['bras_l', 'avb_l', 'main_l'], r: ['bras_r', 'avb_r', 'main_r'] }, LEGC = { l: ['cuisse_l', 'tibia_l', 'pied_l'], r: ['cuisse_r', 'tibia_r', 'pied_r'] };
/* contact au point s (0 = coude, 1 = poignet) de l'avant-bras, ou sur la main : on déplace le poignet, ou on écarte le coude */
function pushArm(h, s, seg, at, n, d){ var B = h.rig.B, sh = wp(B['upperarm_' + s], V()), el = wp(B['lowerarm_' + s], V()), wr = wp(B['hand_' + s], V()); d = Math.min(d, 0.12);
  if (seg === 'main' || at > 0.4) { var t = wr.clone().addScaledVector(n, (d + EPS) / (seg === 'main' ? 1 : at)); reach(h, 'arm', s, t, 'local'); }
  else { var axis = wr.clone().sub(sh).normalize(), r = el.clone().sub(sh); r.addScaledVector(axis, -r.dot(axis)); var rl = r.length(); if (rl < 0.02) { reach(h, 'arm', s, wr.clone().addScaledVector(n, d), 'local'); } else { var tn = V().crossVectors(axis, r.divideScalar(rl)), ang = Math.max(-0.5, Math.min(0.5, (d + EPS) * n.dot(tn) / (rl * Math.max(0.3, 1 - at)))); turn(B['upperarm_' + s], axis, ang);
      if (Math.abs(n.dot(tn)) < 0.35) { reach(h, 'arm', s, wp(B['hand_' + s], V()).addScaledVector(n, d), 'local'); } } }
  capsules(h, ARMC[s]); }
function pushLeg(h, s, n, d){ var f = wp(h.rig.B['foot_' + s], V()).addScaledVector(n, Math.min(0.08, d + EPS)); reach(h, 'leg', s, f); capsules(h, LEGC[s]); }
function each(h, names, f){ names.forEach(function(k){ (h.rig.caps[k] || []).forEach(f); }); }
var TRUNK = ['bassin', 'torse', 'tete', 'cuisse_l', 'cuisse_r', 'tibia_l', 'tibia_r'];

/* ---------- 4. auto-collision ---------- */
/* posture debout : l'animation d'attente est une garde de combat (pieds écartés de 60 cm, genoux fléchis, pied tourné de 45°). Pieds ramenés
   sous les hanches, jambes presque tendues, pointes à 12° au plus ; le balancement du haut du corps est conservé. */
var STAND = /^(Idle|Interact|PickUp|Yes|Chest|Turn)/;
function stance(h){ var R = h.rig, B = R.B; if (!STAND.test(h.clip || '') || h.obj.userData.seatFloor != null) { if (R.pel && B.pelvis.position.equals(R.pel.out)) B.pelvis.position.copy(R.pel.base); R.pel = null; return; }
  var P = B.pelvis, base = R.pel && P.position.equals(R.pel.out) ? R.pel.base : P.position.clone(); P.position.copy(base); h.obj.updateMatrixWorld(true);
  var up = V().set(0, 1, 0).transformDirection(h.obj.matrixWorld), fw = V().set(0, 0, 1).transformDirection(h.obj.matrixWorld), L = {}, lift = 9; ['l', 'r'].forEach(function(s){ var a = wp(B['thigh_' + s], V()), k = wp(B['calf_' + s], V()), f = wp(B['foot_' + s], V()), d = f.clone().sub(a), len = a.distanceTo(k) + k.distanceTo(f), side = wp(B.thigh_l, V()).sub(wp(B.thigh_r, V())).normalize().multiplyScalar(s === 'l' ? 1 : -1); var gx = d.dot(fw) * 0.22; L[s] = { a: a, f: f, fx: gx, side: side, h: -d.dot(up) }; lift = Math.min(lift, Math.sqrt(Math.max(0.01, len * len * 0.986 - gx * gx)) + d.dot(up)); });
  lift = Math.max(-0.05, Math.min(0.14, lift)); var pw = wp(P, V()).addScaledVector(up, lift); P.position.copy(P.parent.worldToLocal(pw)); R.pel = { base: base, out: P.position.clone() }; h.obj.updateMatrixWorld(true);
  ['l', 'r'].forEach(function(s){ var Q = L[s], T1 = B['thigh_' + s], K = B['calf_' + s], F = B['foot_' + s], Bl = B['ball_' + s], a = wp(T1, V()), tg = a.clone().addScaledVector(up, -(Q.h + lift)).addScaledVector(fw, Q.fx).addScaledVector(Q.side, -0.012), q = F.getWorldQuaternion(new T.Quaternion()); if (h.cote) pasCote(h, s, tg, L.l.side, up);
    turnTo(T1, wp(K, V()).sub(a), V().copy(up).negate().addScaledVector(fw, 0.12)); turnTo(K, wp(F, V()).sub(wp(K, V())), V().copy(up).negate().addScaledVector(fw, -0.06)); F.parent.getWorldQuaternion(q0); F.quaternion.copy(q0.invert().multiply(q)); F.updateMatrixWorld(true); reach(h, 'leg', s, tg);
    var t = wp(Bl, V()).sub(wp(F, V())); var x = t.dot(Q.side), z = t.dot(fw), an = Math.atan2(x, z), w = Math.max(-0.05, Math.min(0.21, an)); if (Math.abs(an - w) > 0.01) turn(F, up, (w - an) * (s === 'l' ? 1 : -1)); }); }
/* pas de côté entre les sièges (25/12/2026) : le corps reste face à l'avant ; un pied se lève et se pose, puis l'autre le rejoint. h.cote = { u : cycle, dir : +1 vers la gauche du corps } */
function pasCote(h, s, tg, gau, up){ var c = h.cote, f = (c.u + (s === 'l' ? 0 : 0.5)) % 1, A = 0.085, x = f < 0.6 ? A - 2 * A * f / 0.6 : -A + 2 * A * (f - 0.6) / 0.4, y = f < 0.6 ? 0 : Math.sin(Math.PI * (f - 0.6) / 0.4) * 0.05; tg.addScaledVector(gau, x * c.dir).addScaledVector(up, y); }
function forward(h){ var B = h.rig.B, l = wp(B.upperarm_l, V()).sub(wp(B.upperarm_r, V())), u = wp(B.neck_01, V()).sub(wp(B.spine_02, V())); return l.cross(u).normalize(); }
function resolveSelf(h){ var moved = false, R = h.rig;
  if (!h.obj.userData.noRelax) ['l', 'r'].forEach(function(s){ var o = s === 'l' ? 'r' : 'l';
    ARM[s].forEach(function(k){ R.caps[k].forEach(function(p){ each(h, TRUNK, function(q){ var d = depth(p, q); if (d > EPS && CP.d > 1e-5) { pushArm(h, s, k.split('_')[0], CP.s, CP.n.clone().divideScalar(CP.d), d); moved = true; } });
      ARM[o].concat(['bras_' + o]).forEach(function(k2){ R.caps[k2].forEach(function(q){ var d = depth(p, q); if (d > EPS && CP.d > 1e-5) { var n = CP.n.clone().divideScalar(CP.d), ps = CP.s, qt = CP.t, both = k2.indexOf('bras') !== 0; pushArm(h, s, k.split('_')[0], ps, n, both ? d * 0.5 : d); if (both) pushArm(h, o, k2.split('_')[0], qt, n.clone().negate(), d * 0.5); moved = true; } }); }); }); }); });
  [['tibia_l', 'tibia_r'], ['pied_l', 'pied_r'], ['tibia_l', 'pied_r'], ['pied_l', 'tibia_r']].forEach(function(P){ var d = depth(R.caps[P[0]][0], R.caps[P[1]][0]); if (d > EPS && CP.d > 1e-5) { var n = CP.n.clone().divideScalar(CP.d); n.y *= 0.2; n.normalize(); pushLeg(h, 'l', n, d * 0.5); pushLeg(h, 'r', n.clone().negate(), d * 0.5); moved = true; } });
  return moved; }

/* ---------- 5. autres personnages ---------- */
function list(){ var H = window.__PS_HUMAN__ && __PS_HUMAN__.H; return (C.people || (H && H.mix) || []); }
function near(h){ var p = wp(h.rig.B.pelvis, V()), out = []; list().forEach(function(o){ if (o === h || !o.obj.parent || o.obj.visible === false || !rig(o)) return; if (o.obj.parent !== h.obj.parent && o.obj.parent.parent !== h.obj.parent.parent && o.obj.parent !== h.obj.parent.parent && o.obj.parent.parent !== h.obj.parent) return; var d = wp(o.rig.B.pelvis, V()).distanceTo(p); if (d < 1.3) out.push([d, o]); }); return out.sort(function(x, y){ return x[0] - y[0]; }).slice(0, 4).map(function(x){ return x[1]; }); }
function resolveOther(h){ var moved = false; if (h.obj.userData.noRelax) return false; (h.rig.near || []).forEach(function(o){ ['l', 'r'].forEach(function(s){ ARM[s].forEach(function(k){ h.rig.caps[k].forEach(function(p){ each(o, TRUNK.concat(['bras_l', 'bras_r', 'avb_l', 'avb_r', 'main_l', 'main_r']), function(q){ var d = depth(p, q); if (d > EPS && CP.d > 1e-5) { pushArm(h, s, k.split('_')[0], CP.s, CP.n.clone().divideScalar(CP.d), d); moved = true; } }); }); }); }); }); return moved; }
/* deux personnes debout : séparation horizontale des troncs ; dans une cabine, le long de l'allée seulement (sinon on pousserait dans les sièges) */
var seated = function(h){ return h.obj.userData.seatFloor != null || h.obj.userData.psSeatAnchor || /Sitting/.test(h.clip || ''); };
function requestSafeReposition(h){ var R = h.rig; if (seated(h)) return; var p = h.obj.position; if (R.out && p.distanceToSquared(R.out) < 1e-10) p.copy(R.base); else R.base = p.clone(); R.want = R.want || V(); R.off.lerp(R.want, 0.25); if (R.off.length() < 0.002) R.off.set(0, 0, 0); p.add(R.off); R.out = p.clone(); h.obj.updateMatrixWorld(true); }
function separate(h){ var R = h.rig; R.want = R.want || V(); R.want.set(0, 0, 0); if (seated(h) || C.noRoot) return; var CB = window.__PS_CAB2__, cab = CB && CB.seats && (h.obj.parent === CB.seats.g || h.obj.parent.parent === CB.seats.g);
  (R.near || []).forEach(function(o){ var m = 0; each(h, ['bassin', 'torse'], function(p){ each(o, ['bassin', 'torse'], function(q){ var d = depth(p, q); if (d > m) { m = d; n0.copy(CP.n); } }); }); if (m < TOL) return; w0.copy(n0); h.obj.parent.getWorldQuaternion(q0); w0.applyQuaternion(q0.invert()); w0.y = 0; if (cab) w0.x = 0; if (w0.length() < 1e-4) w0.set(0, 0, h.obj.id < o.obj.id ? 1 : -1); w0.normalize(); R.want.addScaledVector(w0, m * (seated(o) ? 1 : 0.55)); });
  if (R.want.length() > 0.3) R.want.setLength(0.3); if (R.want.lengthSq() > 0) C.stats.moved++; }

/* ---------- 6. mobilier et paroi ---------- */
/* fournisseur par défaut : cabine (mêmes cotes que le moteur : assise, dossier, accoudoirs) et paroi courbe de geometrie3d.ts */
C.furniture.push(function(h){ var CB = window.__PS_CAB2__, S2 = CB && CB.seats; if (!S2 || !h.obj.parent || (h.obj.parent !== S2.g && h.obj.parent.parent !== S2.g)) return null;
  var p = S2.g.worldToLocal(wp(h.rig.B.pelvis, V())), fl = S2.floor, out = []; S2.seats.forEach(function(s){ if (Math.abs(s.x - p.x) > 1 || Math.abs(s.z - p.z) > 1.2) return; var w = s.sw * 0.92, dep = s.cls === 'J' ? 0.75 : 0.5;
    if (s.lot && s.inc != null) { w = s.sw * 0.94; var dr = window.__PS_GEO__ ? __PS_GEO__.drop(S2.k) : 0, f2 = fl - dr, zd = s.z + 0.205; if (s.lit) return; out.push({ t: 'assise', b: [s.x - w / 2, f2 + 0.34, s.z - 0.25, s.x + w / 2, f2 + 0.455, s.z + 0.21] }, { t: 'dossier', b: [s.x - w / 2, f2 + 0.50, zd + 0.02, s.x + w / 2, f2 + 1.30, zd + 0.16 + 0.22 * Math.tan(s.inc)] }); if (!s.coque) [-1, 1].forEach(function(u){ var x = s.x + u * (w / 2 + 0.02); out.push({ t: 'accoudoir', b: [x - 0.023, f2 + 0.644, s.z - 0.17, x + 0.023, f2 + 0.686, s.z + 0.17] }); }); return; }
    out.push({ t: 'assise', b: [s.x - w / 2, fl + 0.39, s.z - 0.25, s.x + w / 2, fl + 0.50, s.z + dep / 2] }, { t: 'dossier', b: [s.x - w / 2, fl + 0.51, s.z + dep / 2 + 0.02, s.x + w / 2, fl + 1.36, s.z + dep / 2 + 0.11] });
    [-1, 1].forEach(function(u){ var x = s.x + u * (w / 2 + 0.02); out.push({ t: 'accoudoir', b: [x - 0.025, fl + 0.635, s.z - 0.21, x + 0.025, fl + 0.685, s.z + 0.21] }); }); });
  var G = window.__PS_GEO__, W = G && G.halfWidth ? function(y){ return G.halfWidth(S2.k, y - fl); } : null; return { frame: S2.g, boxes: out, half: W }; });
var bp = V(), bq = V(), bn = V();
function boxHit(p, at, r, b){ /* p : point local ; renvoie la profondeur et écrit bn (normale locale) */ bq.set(Math.max(b[0], Math.min(b[3], p.x)), Math.max(b[1], Math.min(b[4], p.y)), Math.max(b[2], Math.min(b[5], p.z))); bn.copy(p).sub(bq); var d = bn.length(); if (d > 1e-6) { bn.divideScalar(d); return r - d; }
  var L = [p.x - b[0], b[3] - p.x, p.y - b[1], b[4] - p.y, p.z - b[2], b[5] - p.z], k = 0; for (var i = 1; i < 6; i++) if (L[i] < L[k]) k = i; bn.set(0, 0, 0); bn.setComponent(k >> 1, k % 2 ? 1 : -1); return r + L[k]; }
function furn(h){ for (var i = 0; i < C.furniture.length; i++) { var f = C.furniture[i](h); if (f) return f; } return null; }
function armFurn(h, F, cb){ ['l', 'r'].forEach(function(s){ ARM[s].forEach(function(k){ var c = h.rig.caps[k][0]; for (var j = 1; j <= 3; j++) { var at = k.indexOf('main') === 0 ? (j - 1) / 2 : 0.25 * j + 0.1; bp.copy(c.a).lerp(c.b, at); F.frame.worldToLocal(bp);
        F.boxes.forEach(function(B){ var d = boxHit(bp, at, c.r * 0.85, B.b); if (d > EPS) cb(s, k.split('_')[0], at, bn.clone(), d, B.t); });
        if (F.half) { var hw = F.half(bp.y), d2 = Math.abs(bp.x) + c.r - hw; if (d2 > EPS && d2 < 0.5) cb(s, k.split('_')[0], at, V().set(-Math.sign(bp.x), 0, 0), d2, 'paroi'); } } }); }); }
function resolveFurniture(h){ var F = h.rig.furn, moved = false; if (!F || h.obj.userData.noRelax) return false; F.frame.getWorldQuaternion(q2); var qf = q2.clone(); armFurn(h, F, function(s, seg, at, n, d){ pushArm(h, s, seg, at, n.applyQuaternion(qf), d); moved = true; }); return moved; }

/* ---------- 7. validation ---------- */
function validatePose(h){ var R = h.rig, L = [], add = function(a, b, d, s){ L.push({ a: a, b: b, d: +d.toFixed(3), limb: s }); };
  var pel = wp(R.B.pelvis, V()); if (!Number.isFinite(pel.x + pel.y + pel.z)) { add('squelette', 'NaN', 1); return { valid: false, violations: L }; }
  ['l', 'r'].forEach(function(s){ var o = s === 'l' ? 'r' : 'l'; ARM[s].forEach(function(k){ R.caps[k].forEach(function(p){ each(h, TRUNK, function(q){ var d = depth(p, q); if (d > TOL) add(k, q.n, d, 'arm_' + s); }); if (s === 'l') ARM[o].concat(['bras_' + o]).forEach(function(k2){ each(h, [k2], function(q){ var d = depth(p, q); if (d > TOL) add(k, k2, d, 'arm_' + s); }); });
      (R.near || []).forEach(function(q2){ each(q2, TRUNK, function(q){ var d = depth(p, q); if (d > TOL) add(k, 'voisin.' + q.n, d, 'arm_' + s); }); }); }); }); });
  [['tibia_l', 'tibia_r'], ['pied_l', 'pied_r']].forEach(function(P){ var d = depth(R.caps[P[0]][0], R.caps[P[1]][0]); if (d > TOL) add(P[0], P[1], d, 'leg_l'); });
  (R.near || []).forEach(function(o){ var m = 0; each(h, ['bassin', 'torse', 'tete'], function(p){ each(o, ['bassin', 'torse', 'tete'], function(q){ m = Math.max(m, depth(p, q)); }); }); if (m > 0.05) add('corps', 'voisin.corps', m, 'root'); });
  if (R.furn) armFurn(h, R.furn, function(s, seg, at, n, d, t){ if (d > TOL) add(seg + '_' + s, t, d, 'arm_' + s); });
  return { valid: !L.length, violations: L }; }
var POSE = { arm_l: ['upperarm_l', 'lowerarm_l', 'hand_l'], arm_r: ['upperarm_r', 'lowerarm_r', 'hand_r'], leg_l: ['thigh_l', 'calf_l', 'foot_l'], leg_r: ['thigh_r', 'calf_r', 'foot_r'] };
function capture(h, bad){ var R = h.rig; Object.keys(POSE).forEach(function(k){ if (bad && bad[k]) return; R.last[k] = { clip: h.clip, q: POSE[k].map(function(n){ return R.B[n].quaternion.clone(); }) }; }); }
/* dernière pose valide du membre, seulement si elle vient du même geste (sinon elle n'a plus de sens) */
function restore(h, bad){ var R = h.rig, n = 0; Object.keys(bad).forEach(function(k){ var L = R.last[k]; if (!L || L.clip !== h.clip) return; POSE[k].forEach(function(b, i){ R.B[b].quaternion.copy(L.q[i]); }); n++; }); if (n) C.stats.restored++; return n; }

/* ---------- pipeline (contrat updateCharacter ; mixer.update est fait par l'appelant) ---------- */
/* ---------- 3 bis. se pencher et s'accroupir (STAB-002, 19/12) ---------- */
/* h.lift = { pre, post } : geste à charge. pre penche le buste, plie les jambes et place la charge dans la portée des bras AVANT le calcul des mains ;
   post recale la charge sur les mains si un contact a déplacé un bras : elle ne flotte jamais. Pose rendue avant chaque calcul (pas de cumul). */
var BEND = ['pelvis', 'spine_01', 'spine_02', 'spine_03'];
function unbend(h){ var r = h.bnd; if (!r) return; BEND.forEach(function(n){ var b = h.rig.B[n], k = r[n]; if (b.quaternion.equals(k.oq)) b.quaternion.copy(k.q); if (b.position.equals(k.op)) b.position.copy(k.p); }); h.bnd = null; h.obj.updateMatrixWorld(true); }
C.bend = function(h, lean, squat){ var B = h.rig.B, r = {}; BEND.forEach(function(n){ r[n] = { q: B[n].quaternion.clone(), p: B[n].position.clone() }; });
  var up = V().set(0, 1, 0).transformDirection(h.obj.matrixWorld), f = { l: wp(B.foot_l, V()), r: wp(B.foot_r, V()) };
  if (squat > 0.002) { var P = B.pelvis; P.position.copy(P.parent.worldToLocal(wp(P, V()).addScaledVector(up, -squat))); h.obj.updateMatrixWorld(true); reach(h, 'leg', 'l', f.l); reach(h, 'leg', 'r', f.r); }
  if (lean > 0.002) { var ax1 = wp(B.thigh_l, V()).sub(wp(B.thigh_r, V())).normalize(); [['spine_01', 0.45], ['spine_02', 0.35], ['spine_03', 0.2]].forEach(function(q){ turn(B[q[0]], ax1, q[1] * lean); }); turn(B.neck_01, ax1, -0.35 * lean); }
  h.obj.updateMatrixWorld(true); h.bnd = r; };
/* ---------- 3 ter. passager adossé (auteur, 27/12/2026 : « les personnages doivent être adossés aux sièges », « pas tous dans la même position », « bras dans une position incohérente ») ----------
   CAUSE RACINE des bras levés : assis entre deux voisins, le calcul des contacts repoussait le bras jusqu'à trouver de la place, donc vers le haut, paume tournée. Un passager adossé garde
   maintenant une posture choisie d'avance, faite pour tenir dans la largeur de son siège ; aucun contact ne la déforme.
   h.adosse = { s : siège (sieges.ts), fl : plancher, g : repère de la cabine, pose : 0…5, dort } */
var DV = new T.Vector3(), LAT = V();
function dansSiege(h, x, y, z){ var A = h.adosse; return A.g.localToWorld(V().set(A.s.x + x, A.fl + y, A.s.z + z)); }
function pencher(h){ var A = h.adosse, B = h.rig.B, k = h.obj.scale.y || 1, S1 = A.g.worldToLocal(wp(B.spine_01, V())), S3 = A.g.worldToLocal(wp(B.spine_03, V())), N1 = A.g.worldToLocal(wp(B.neck_01, V())), inc = A.s.inc;
  LAT.copy(wp(B.thigh_l, V())).sub(wp(B.thigh_r, V())).normalize(); var hy = A.fl + 0.48, hz = A.s.z + 0.205, ny = Math.sin(inc), nz = -Math.cos(inc), M1 = S3.clone().lerp(N1, 0.35), r = Math.hypot(M1.y - S1.y, M1.z - S1.z), a = Math.atan2(M1.z - S1.z, M1.y - S1.y), c = (S1.y - hy) * ny + (S1.z - hz) * nz, ep = (A.ep || 0.125) * k;
  var veut = inc - Math.asin(Math.max(-0.9, Math.min(0.9, (ep - c) / Math.max(0.05, r)))), t = Math.max(-0.5, Math.min(0.9, veut - a)); turn(B.spine_01, LAT, -t * 0.6); turn(B.spine_02, LAT, -t * 0.4); h.obj.updateMatrixWorld(true); h.dosT = t;
  /* tête : appuyée et tournée sur le côté pour un dormeur ; sinon droite, regard vers l'écran */
  var nk = A.g.worldToLocal(wp(B.neck_01, V())), hd = A.g.worldToLocal(wp(B.Head, V())), an = Math.atan2(hd.z - nk.z, hd.y - nk.y), vn = A.dort ? inc + 0.10 : Math.min(0.02, inc - 0.30); turn(B.neck_01, LAT, -(vn - an));
  var hq = B.Head.getWorldQuaternion(new T.Quaternion()), inv = h.rig.tete0 || (h.rig.tete0 = tete0(h)); if (inv) { var q = h.obj.getWorldQuaternion(new T.Quaternion()), sd = A.cote || 1, e = new T.Quaternion().setFromEuler(new T.Euler(A.dort ? 0.10 - inc : A.pose === 4 ? 0.30 : 0.06, A.dort ? sd * 0.30 : 0, A.dort ? sd * 0.24 : 0, 'YXZ')); var D = q.multiply(e).multiply(inv); hq.slerp(D, A.dort ? 0.96 : 0.72); B.Head.parent.getWorldQuaternion(q0); B.Head.quaternion.copy(q0.invert().multiply(hq)); }
  h.obj.updateMatrixWorld(true); }
function tete0(h){ var o = null; h.obj.traverse(function(m){ if (o || !m.isSkinnedMesh) return; var i = -1; m.skeleton.bones.forEach(function(b, j){ if (b === h.rig.B.Head) i = j; }); if (i >= 0) { var M = new T.Matrix4().copy(m.skeleton.boneInverses[i]).invert(), p = V(), sc = V(), q = new T.Quaternion(); M.decompose(p, q, sc); o = q; } }); return o; }
/** Six tenues de bras : 0 mains jointes, 1 à plat sur les cuisses, 2 une main plus avancée, 3 mains jointes, l'autre dessus, 4 mains tenant un livre ou un téléphone, 5 un avant-bras sur l'accoudoir. */
function tenue(h){ var A = h.adosse, B = h.rig.B, inv3 = A.pose === 3 ? -1 : 1, po = A.pose === 3 ? 0 : A.pose,   /* 27/12/2026 14:07 (auteur) : les bras croisés laissaient les mains à plat dans le vide ; cette tenue devient des mains jointes, l'autre main dessus */
   fw = V().set(0, 0, 1).transformDirection(h.obj.matrixWorld), up = V().set(0, 1, 0).transformDirection(h.obj.matrixWorld), l = wp(B.thigh_l, V()).sub(wp(B.thigh_r, V())).normalize(), pv = wp(B.pelvis, V()), rb = (h.rig.caps.bassin[0].r || 0.12), k = h.obj.scale.y || 1;
  ['l', 'r'].forEach(function(s){ var g = s === 'l' ? 1 : -1, t, o, fin = null, cui = h.rig.caps['cuisse_' + s][0].r;
    if (po === 0) { t = pv.clone().addScaledVector(fw, rb + (g * inv3 > 0 ? 0.105 : 0.075)).addScaledVector(up, cui + (g * inv3 > 0 ? 0.062 : 0.030)).addScaledVector(l, g * 0.085); o = { dir: [-g * 0.80, -0.22, 0.52], paume: [0, -1, -0.15] }; }
    else if (po === 4) { t = pv.clone().addScaledVector(fw, rb + 0.175).addScaledVector(up, cui + 0.115).addScaledVector(l, g * 0.085); o = { dir: [-g * 0.22, 0.42, 0.85], paume: [-g * 0.92, 0.25, -0.2], coude: [g * 0.35, -1, -0.25] }; }
    else if (po === 5 && g * (A.bras || 1) > 0 && !A.s.coque) { var w = A.s.sw * 0.94; t = dansSiege(h, -g * (w / 2 + 0.012), 0.695 + h.rig.caps['avb_' + s][0].r * 0.55, -0.09); o = { dir: [-g * 0.06, -0.10, 1], paume: [0, -1, 0], coude: [g * 0.12, -1, 0.35] }; }
    else { var kk = po === 1 ? 0.52 : (A.graine > 0.5) === (g > 0) ? 0.56 : 0.40;   /* 27/12 : plus près du bassin, le bout des doigts entrait de 2 à 5 cm dans le dossier de devant */ t = wp(B['thigh_' + s], V()).lerp(wp(B['calf_' + s], V()), kk).addScaledVector(l, -g * 0.012).addScaledVector(up, cui + 0.030); o = { dir: [-g * (po === 1 ? 0.16 : 0.30), -0.22, 0.95], paume: [0, -1, 0], max: 13 }; }
    /* 27/12/2026 14:02 (auteur : « les bras sont trop collés au corps ») : le coude partait vers l'arrière, contre les côtes ; il s'écarte vers le dehors, d'autant plus que le siège est large */
    if (!o.coude) { var ec = A.s.coque || (A.s.sw || 0.45) > 0.50 ? 1.05 : 0.80; o.coude = [g * ec, -1, -0.12]; } else if (po === 4) o.coude = [g * 0.90, -0.9, 0.05];
    /* 27/12/2026 : le bout des doigts restait dans le dossier de devant (sièges 26E et 30B de l'A320, 2 à 5 cm). La main recule de ce qui manque ; le recul est gardé, donc pas d'hésitation d'une image à l'autre */
    A.recul = A.recul || { l: 0, r: 0 }; for (var n = 0; n < 4; n++) { reach(h, 'arm', s, A.recul[s] ? t.clone().addScaledVector(fw, -A.recul[s]) : t, 'neutre'); finir(h, s, o); var m = manque(h, s); if (!(m > 0) || A.recul[s] >= 0.16) break; A.recul[s] = Math.min(0.16, A.recul[s] + m + 0.004); }
  }); h.obj.updateMatrixWorld(true); }
/** Longueur dont la main ou l'avant-bras « s » dépasse dans le dossier du siège de devant (0 : libre). */
function manque(h, s){ var A = h.adosse, B = h.rig.B, S2 = (window.__PS_CAB2__ || {}).seats, L = S2 && S2.g === A.g && S2.seats; if (!L || A.s.coque || A.s.sw == null) return 0;
  if (!A.dev) A.dev = L.filter(function(o){ return o !== A.s && !o.coque && Math.abs(o.x - A.s.x) < 0.75 && A.s.z - o.z > 0.4 && A.s.z - o.z < 1.4; });
  h.obj.updateMatrixWorld(true); var d = 0; ['hand_', 'middle_03_'].forEach(function(n){ if (!B[n + s]) return; var q = A.g.worldToLocal(wp(B[n + s], V())); if (q.y - A.fl < 0.45) return; A.dev.forEach(function(o){ if (Math.abs(q.x - o.x) <= (o.sw || 0.46) * 0.48) d = Math.max(d, o.z + 0.352 - q.z); }); }); return d; }
C.adosser = function(h){ if (!h.adosse || !rig(h)) return false; pencher(h); capsules(h); tenue(h); return true; };
function solve(h){ if (h && h.adosse && !h.brace && !(h.bk > 0.01) && !h.targets && rig(h)) { try { if (h.bnd) unbend(h); applyJointLimits(h); C.adosser(h); if (h.gest) { var gp = h.gest.p(), gE = h.rig.B['hand_' + h.gest.s]; if (gp) { reach(h, 'arm', h.gest.s, wp(gE, V()).lerp(gp, h.gest.w), 'neutre'); finir(h, h.gest.s, null); } } h.obj.updateMatrixWorld(true); capsules(h); C.stats.solved++; h.rig.viol = []; h.rig.near = h.rig.near || []; return { valid: true, violations: [] }; } catch (e) { C.err = String(e && e.stack || e); return null; } }
  if (h && h.rig && h.bnd) unbend(h); var r = solve0(h); if (h && h.bnd) BEND.forEach(function(n){ var b = h.rig.B[n], k = h.bnd[n]; k.oq = b.quaternion.clone(); k.op = b.position.clone(); }); if (r && h.lift) { try { h.lift.post(h); } catch (e) { C.err = String(e && e.stack || e); } } return r; }
function solve0(h){ if (!C.on || !h || !h.obj || !rig(h)) return null; try { var R = h.rig; stance(h); applyJointLimits(h); capsules(h); solveTargets(h); h.obj.updateMatrixWorld(true); capsules(h);
    if (h.geste) { C.stats.solved++; R.viol = []; return { valid: true, violations: [] }; }   /* geste réglé à la main (démonstration, pilotage, conduite) : la main va où elle doit, sans repli */
    R.near = near(h); R.near.forEach(function(o){ o.obj.updateMatrixWorld(true); capsules(o); }); R.furn = furn(h);
    var loop = function(){ for (var i = 0; i < PASSES; i++) { var m = resolveSelf(h); m = resolveOther(h) || m; m = resolveFurniture(h) || m; if (!m) break; } return i; }, i = loop();
    /* bras coincé entre le buste, l'accoudoir et le voisin : repli sur la cuisse (pose sûre, toujours possible assis), gardé s'il est meilleur */
    if (seated(h) && !h.obj.userData.noRelax) { var v0 = validatePose(h).violations, sum = function(L, s){ return L.reduce(function(a, v){ return a + (v.limb === 'arm_' + s ? v.d : 0); }, 0); }; ['l', 'r'].forEach(function(s){ var d0 = sum(v0, s) + (h.targets || h.gest || h.brace ? 0 : Math.max(0, devant(h, s) - avance(h) - 0.01)); if (!(d0 > 0)) return; var keep = POSE['arm_' + s].map(function(n){ return R.B[n].quaternion.clone(); }), put = function(){ POSE['arm_' + s].forEach(function(n, j){ R.B[n].quaternion.copy(keep[j]); }); h.obj.updateMatrixWorld(true); capsules(h); };
        /* trois appuis possibles d'un passager assis : cuisse, accoudoir, mains au milieu des genoux ; le dernier choisi est essayé d'abord (pas d'hésitation d'une image à l'autre) */
        var up = V().set(0, 1, 0).transformDirection(h.obj.matrixWorld), fw = V().set(0, 0, 1).transformDirection(h.obj.matrixWorld), lt = wp(R.B.thigh_l, V()).sub(wp(R.B.thigh_r, V())).normalize().multiplyScalar(s === 'l' ? 1 : -1);
        var rest = { cuisse: function(){ return [repos(h, s), 0.45, -0.05]; }, accoudoir: function(){ var A = R.furn && R.furn.boxes.filter(function(b){ return b.t === 'accoudoir'; }), best = null, bo = null, bd = 0.45, sh = wp(R.B['upperarm_' + s], V()), zs = R.furn && R.furn.frame.worldToLocal(sh.clone()).z; (A || []).forEach(function(b){ if (zs < b.b[2] - 0.12 || zs > b.b[5] + 0.12) return; /* accoudoir de SA rangée : celui de devant, de même alignement, tirait la main dans le dossier (26/12/2026) */ var p = V().set((b.b[0] + b.b[3]) / 2, b.b[4] + R.caps['avb_' + s][0].r + 0.012, 0); p.z = R.furn.frame.worldToLocal(sh.clone()).z; R.furn.frame.localToWorld(p); var q = p.clone().sub(sh); if (q.dot(lt) < -0.06) return; var d = Math.abs(q.dot(lt)); if (d < bd) { bd = d; best = p; bo = b; } }); /* 26/12/2026 : la main était posée 27 cm devant l'épaule, au-delà du bout de l'accoudoir, dans le vide (« bras droit comme appuyé sur un accoudoir devant eux ») */ if (!best) return null; best.addScaledVector(fw, 0.20); var bl = R.furn.frame.worldToLocal(best.clone()); if (bo) { bl.z = Math.max(bo.b[2] + 0.05, Math.min(bo.b[5] - 0.05, bl.z)); best.copy(R.furn.frame.localToWorld(bl)); } return [best, 0.02, 0.25]; },
          genoux: function(){ var a = lap(h, s); return [a.addScaledVector(lt, -0.09).addScaledVector(up, 0.015), 0.62, 0.05]; } };
        R.pick = R.pick || {}; R.pickT = R.pickT || {}; var order = ['cuisse', 'accoudoir', 'genoux'], pk = R.pick[s], tnow = performance.now(); if (pk) order = tnow - (R.pickT[s] || 0) < 4000 ? [pk] : [pk].concat(order.filter(function(n){ return n !== pk; }));   /* 21/12 : un appui choisi est gardé au moins 4 s (plus de va-et-vient cuisse / accoudoir) */ var bestD = d0, bestQ = null, bestN = null, bestF = devant(h, s);
        for (var oi = 0; oi < order.length && bestD > 0; oi++) { var T0 = rest[order[oi]](); if (!T0) continue; put(); var shp = wp(R.B['upperarm_' + s], V()); turnTo(R.B['upperarm_' + s], wp(R.B['lowerarm_' + s], V()).sub(shp), up.clone().negate().addScaledVector(fw, T0[1]).addScaledVector(lt, T0[2])); reach(h, 'arm', s, T0[0], 'neutre'); finir(h, s, RO[1][s]); capsules(h); loop(); var dn = sum(validatePose(h).violations, s) + Math.max(0, devant(h, s) - avance(h) - 0.01); /* jamais le bras tendu vers le siège de devant */ if (dn < bestD - (oi > 0 && pk && bestN === pk ? 0.02 : 0)) {   /* 21/12 : un autre appui ne remplace celui de l'image précédente que s'il est nettement meilleur (2 cm) : plus d'hésitation */ bestD = dn; bestN = order[oi]; bestF = devant(h, s); bestQ = POSE['arm_' + s].map(function(n){ return R.B[n].quaternion.clone(); }); } }
        /* rien de libre et main encore tendue devant : cuisse, sans repousser le bras (un léger contact vaut mieux qu'une main dans le siège de devant) */
        if (!h.targets && !h.gest && !h.brace && bestF > avance(h) + 0.02) { put(); var T9 = rest.cuisse(), s8 = wp(R.B['upperarm_' + s], V()); turnTo(R.B['upperarm_' + s], wp(R.B['lowerarm_' + s], V()).sub(s8), up.clone().negate().addScaledVector(fw, T9[1]).addScaledVector(lt, T9[2])); reach(h, 'arm', s, T9[0], 'neutre'); finir(h, s, RO[1][s]); bestQ = POSE['arm_' + s].map(function(n){ return R.B[n].quaternion.clone(); }); bestN = 'cuisse'; }
        if (bestQ) { keep = bestQ; if (R.pick[s] !== bestN) R.pickT[s] = tnow; R.pick[s] = bestN; } put(); }); }
    /* main reposée à plat après les contacts : écarter un coude faisait pivoter la main avec le bras */ if (seated(h) && !h.targets && !h.gest && !h.brace && (h.lap || /^Sitting_(Idle|Nodding|Talking)/.test(h.clip || ''))) { h.obj.updateMatrixWorld(true); ['l', 'r'].forEach(function(s9){ var o9 = RO[genre(h)][s9]; paume(h, s9, o9.dir, o9.paume, o9.max); }); capsules(h); }
    R.passes = i; separate(h); requestSafeReposition(h); h.obj.updateMatrixWorld(true); capsules(h);
    var res = validatePose(h); C.stats.solved++; if (h.gest && res.violations.some(function(v){ return v.limb === 'arm_' + h.gest.s; }) && window.__PS_DIAL__) __PS_DIAL__.refuse(h); R.viol = res.violations;
    if (res.valid) { capture(h); R.bad = 0; } else { C.stats.invalid++; R.bad++; var bad = {}; res.violations.forEach(function(v){ if (POSE[v.limb]) bad[v.limb] = 1; }); capture(h, bad); if (restore(h, bad)) { h.obj.updateMatrixWorld(true); capsules(h); R.viol = validatePose(h).violations; } }
    return res; } catch (e) { C.err = String(e && e.stack || e); return null; } }
/* appelé par humains.ts à chaque image, pour les personnages proches de l'œil */
var cw = V(), hw = V();
/* 21/12/2026 (auteur : « leurs membres ne doivent pas bouger follement ») : la résolution d'une image peut choisir une autre posture
   que la précédente (appui cuisse / accoudoir / genoux, pose restaurée après une collision) ; les bras et les jambes passent donc de la
   posture précédente à la nouvelle en douceur (vitesse angulaire limitée, ≈ 2,5 rad/s ; immédiat pour un geste demandé si le personnage
   vient d'apparaître). Les gestes voulus (h.targets, gestes de conversation, masques) restent fluides : ils sont continus. */
var LISSE = ['upperarm_l', 'lowerarm_l', 'hand_l', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'thigh_r', 'calf_r'], MAXW = 2.5;
function lisser(h){ var R = h.rig; if (!R) return; var now = performance.now(), dt = R.lt ? Math.min(0.25, (now - R.lt) / 1000) : 0; R.lt = now; var P = R.prevQ || (R.prevQ = {});
  LISSE.forEach(function(n){ var b = R.B[n]; if (!b) return; var p = P[n]; if (p && dt > 0) { var ang = 2 * Math.acos(Math.min(1, Math.abs(p.dot(b.quaternion)))), lim = (/^(thigh|calf)/.test(n) ? (/Walk/.test(h.clip || '') || h.cote ? 16 : 6) : MAXW) * dt;   /* jambes : un pas normal dépasse 2,5 rad/s ; freinées, elles traînaient derrière le corps */ if (ang > lim) { var q = p.clone().slerp(b.quaternion, lim / ang); b.quaternion.copy(q); } } P[n] = b.quaternion.clone(); }); h.obj.updateMatrixWorld(true); }
function loin(h){ var A = h.adosse, B = h.rig.B, cle = [A.pose, A.dort, A.s.inc, A.s.x, A.s.z, h.clip, h.obj.position.x.toFixed(2), h.obj.position.y.toFixed(2), h.obj.position.z.toFixed(2), h.obj.quaternion.y.toFixed(2)].join('|'), n0 = performance.now();
  if (A.cle !== cle) { A.cle = cle; A.q = null; A.t0 = n0; A.n0 = 0; }
  if (!A.q) { applyJointLimits(h); C.adosser(h); if (++A.n0 < 30 || n0 - A.t0 < 2500) return;   /* il glisse vers sa place ou finit de s'asseoir : rien n'est figé (en images aussi : appareil lent, fondu d'animation plus long) */ A.q = Object.keys(B).filter(function(n){ return B[n] && !/^(root|pelvis|thigh|calf|foot|ball)/.test(n); }).map(function(n){ return [B[n], B[n].quaternion.clone()]; }); return; }
  A.q.forEach(function(e){ e[0].quaternion.copy(e[1]); }); h.obj.updateMatrixWorld(true); }
C.frame = function(h){ if (!C.on) return; if (typeof camera !== 'undefined' && camera) { camera.getWorldPosition(cw); h.obj.getWorldPosition(hw); if (cw.distanceTo(hw) > (h.obj.userData.dehors ? 40 : window.__PS_HUMAN__ && __PS_HUMAN__.LOWMEM ? 5 : C.RANGE)) { if (h.rig) h.rig.prevQ = null;
    /* 25/12/2026 : la posture debout était corrigée seulement près de l'œil (9 m, 5 m sur appareil modeste) ; plus loin on voyait la pose d'attente brute, une jambe tournée de 58° à la hanche. Elle est maintenant corrigée jusqu'à 60 m (calcul léger, sans les collisions). */
    if (cw.distanceTo(hw) < 60 && STAND.test(h.clip || '') && !seated(h) && rig(h)) try { stance(h); } catch (e) { C.err = String(e && e.stack || e); }
    /* 27/12/2026 : même chose pour les passagers assis ; loin de l'œil, leurs bras gardaient la pose brute de l'animation, doigts dans le dossier de devant. Pose calculée une fois, puis reprise telle quelle. */
    else if (h.adosse && !h.brace && !h.gest && !h.targets && !h.lift && !(h.bk > 0.01) && rig(h)) try { loin(h); } catch (e) { C.err = String(e && e.stack || e); } return; } } solve(h); try { lisser(h); serrer(h); if (h.apres) h.apres(h); } catch (e) { C.err = String(e && e.stack || e); } };
/* pose de repos seule, sans voisins ni mobilier : personnages éloignés figés (cabine.ts), qui gardaient l'animation brute, main droite levée devant eux */
C.poser = function(h){ if (!rig(h)) return false; h.obj.updateMatrixWorld(true); if (h.adosse) { applyJointLimits(h); C.adosser(h); return true; } stance(h); applyJointLimits(h); capsules(h); solveTargets(h); h.obj.updateMatrixWorld(true); return true; };
/* 26/12/2026 22:47 (auteur : « il ne doit pas y avoir de corps et objets imbriqués dans les corps ») : dernier contrôle, après tous les gestes (repos, conversation, salut, marche).
   Coude, avant-bras, main et bout des doigts sont comparés aux dossiers voisins ; ce qui entre est ramené devant le dossier (personne assise) ou vers l'allée (personne debout). */
var DS = { l: ['lowerarm_l', 'hand_l', 'middle_03_l'], r: ['lowerarm_r', 'hand_r', 'middle_03_r'] };
C.dossier = function(h){ if (h.adosse && !h.brace) return; var CB = window.__PS_CAB2__, S2 = CB && CB.seats; if (!S2 || h.lift || !h.obj.parent || h.obj.parent !== S2.g && h.obj.parent.parent !== S2.g || !rig(h)) return; var B = h.rig.B, g = S2.g, p0 = g.worldToLocal(wp(B.pelvis, new T.Vector3())), drop = window.__PS_GEO__ ? __PS_GEO__.drop(S2.k) : 0;
  var K = Math.round(p0.x * 20) + ',' + Math.round(p0.z * 20); if (h.dsK !== K) { h.dsK = K; h.dsL = S2.seats.filter(function(s){ return s.cls !== 'CREW' && Math.abs(s.x - p0.x) < 1.15 && s.z + 0.29 < p0.z + 0.75 && s.z + 0.29 > p0.z - 1.15 && !(Math.abs(s.x - p0.x) < 0.2 && Math.abs(s.z - p0.z) < 0.4); }); } if (!h.dsL.length) return; var assis = seated(h), mg = assis ? 0 : 0.07;   /* 27/12/2026 : debout, on garde l'avance d'une image (6 cm sur un appareil lent) */
  /* debout dans une rangée, entre deux dossiers : la main revient vers le corps ; l'écarter de côté l'envoyait dans le dossier voisin */
  var rang = !assis && h.dsL.some(function(q){ return Math.abs(p0.x - q.x) < (q.sw || 0.46) * 0.5; });
  ['l', 'r'].forEach(function(s){ for (var it = 0; it < 4; it++) { h.obj.updateMatrixWorld(true); var pts = DS[s].map(function(n){ return B[n] ? g.worldToLocal(wp(B[n], new T.Vector3())) : null; }).filter(Boolean), rx = 0, rz = 0; if (pts.length < 2) return; for (var i = 1; i < pts.length; i++) for (var k = 0; k <= 5; k++) { var x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k / 5, y = pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k / 5 - S2.floor + drop, z = pts[i - 1].z + (pts[i].z - pts[i - 1].z) * k / 5, r = 0.035 + (i === 1 ? 0.015 : 0); if (y < 0.4 || y > 1.42) continue;
        h.dsL.forEach(function(q){ var w = (q.sw || 0.46) * 0.5, zb = q.z + 0.29; if (Math.abs(x - q.x) > w + r + (rang ? 0.10 : 0)) return; if (rang) { var dv = p0.z > zb ? zb + 0.085 + r - z : zb - 0.055 - r - z; if (p0.z > zb ? dv > 0 && z > zb - 0.45 : dv < 0 && z < zb + 0.45) { if (Math.abs(dv) > Math.abs(rz)) rz = dv; } } else if (assis && p0.z > zb) { /* dossier de devant : la main reste de ce côté, même si elle l'a déjà traversé */ var d = zb + 0.085 + r - z; if (d > 0 && z > zb - 0.45) rz = Math.max(rz, d); } else if (z > zb - 0.05 - r - mg && z < zb + 0.08 + r + mg) { var e = w + r - Math.abs(x - q.x), v = (p0.x > q.x ? 1 : -1) * (p0.x > q.x === x > q.x ? e : e + 2 * Math.abs(x - q.x)); if (Math.abs(v) > Math.abs(rx) && Math.abs(v) < 0.4) rx = v; } }); }
      if (Math.abs(rz) < 0.004 && Math.abs(rx) < 0.004) return; var t = pts[1].clone(); t.z += rz + (rz ? Math.sign(rz) * 0.006 : 0); t.x += rx; h.dsN = (h.dsN || 0) + 1; reach(h, 'arm', s, g.localToWorld(t), 'local'); } }); };
C.solve = solve; C.rig = rig; C.capsules = capsules; C.validate = function(h){ if (!rig(h)) return null; h.obj.updateMatrixWorld(true); capsules(h); h.rig.near = near(h); h.rig.near.forEach(function(o){ capsules(o); }); h.rig.furn = furn(h); return validatePose(h); }; C.limits = applyJointLimits;

/* ---------- § 19 : mode diagnostic (développeur) : Ctrl + Alt + D, ou __PS_CORPS__.diag(true) ---------- */
var DG = null;
function capMesh(c, col){ var L = c.a.distanceTo(c.b), g = new T.CylinderGeometry(c.r, c.r, Math.max(0.001, L), 10, 1, true), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.55, depthTest: false })); m.position.copy(c.a).add(c.b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(a0.set(0, 1, 0), a1.copy(c.b).sub(c.a).normalize()); m.renderOrder = 60; return m; }
C.diag = function(on){ if (DG) { clearInterval(DG.t); if (DG.g.parent) DG.g.parent.remove(DG.g); DG.el.remove(); DG = null; } if (!on) return; if (typeof scene === 'undefined') return; var el = document.createElement('pre'); el.id = 'ps-diag3d'; el.style.cssText = 'position:fixed;left:8px;bottom:70px;z-index:4100;max-width:560px;max-height:45vh;overflow:auto;background:#000c;color:#9ff0b0;font:11px/1.4 monospace;padding:8px;border-radius:8px;margin:0'; document.body.appendChild(el); var g = new T.Group(); scene.add(g); DG = { g: g, el: el };
  var upd = function(){ while (g.children.length) { var o = g.children.pop(); o.geometry.dispose(); o.material.dispose(); } var P = C.report(); P.rows.forEach(function(r){ var bad = {}; r.violations.forEach(function(v){ bad[v.a] = bad[v.b] = 1; }); Object.keys(r.h.rig.caps).forEach(function(k){ r.h.rig.caps[k].forEach(function(c){ g.add(capMesh(c, bad[k] ? 0xff3030 : 0x30e070)); }); }); }); el.textContent = P.text; }; upd(); DG.t = setInterval(upd, 250); };
C.report = function(){ var rows = [], ids = {}, dup = []; list().forEach(function(h){ if (!h.obj.parent || !h.rig) return; var st = h.obj.userData.seat || ''; if (st) { if (ids[st]) dup.push(st); ids[st] = 1; } rows.push({ h: h, id: h.obj.userData.nom || ('#' + h.obj.id), seat: st, clip: h.clip || '', passes: h.rig.passes || 0, blocked: h.rig.bad > 60, violations: h.rig.viol || [] }); });
  var bad = rows.filter(function(r){ return r.violations.length; }), G = window.__PS_GEO__;
  return { rows: rows, duplicates: dup, invalid: bad.length, text: 'DIAGNOSTIC 3D — ' + rows.length + ' personnages suivis, ' + bad.length + ' avec pénétration > ' + TOL * 100 + ' cm, ' + dup.length + ' en double' + (dup.length ? ' (' + dup.join(', ') + ')' : '') + '\n' + JSON.stringify(C.stats) + (C.err ? '\nERREUR ' + C.err : '') + (G && G.audit ? '\nGéométrie : ' + JSON.stringify(G.audit) : '') + '\n' + rows.map(function(r){ return (r.violations.length ? '✗ ' : '· ') + r.id + (r.seat ? ' [' + r.seat + ']' : '') + ' ' + r.clip + ' · ' + r.passes + ' tours' + (r.blocked ? ' · BLOQUÉ' : '') + r.violations.slice(0, 4).map(function(v){ return '\n     ' + v.a + ' × ' + v.b + ' : ' + (v.d * 100).toFixed(1) + ' cm'; }).join(''); }).join('\n') }; };
try { addEventListener('keydown', function(e){ if (e.ctrlKey && e.altKey && e.code === 'KeyD') { e.preventDefault(); C.diag(!DG); } }); } catch (e) {}
})();`;
