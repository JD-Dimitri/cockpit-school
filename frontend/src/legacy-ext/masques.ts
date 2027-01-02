/**
 * OBS-03 (demande de l'auteur, 20/12/2026) — DÉPRESSURISATION ET MASQUES À OXYGÈNE, scène 3D de la cabine.
 *
 * Déclenchement (jamais sur le seul mot « dépressurisation ») :
 *   - automatique quand l'altitude cabine calculée dépasse 14 000 ft [RÉFÉRENCÉ : CS/FAR 25.1447, présentation automatique des
 *     masques avant 15 000 ft cabine ; seuil de 14 000 ft repris des documents de l'A320 du simulateur ; même seuil retenu pour
 *     l'A350, le 777 et le Learjet 60, ESTIMÉ] ;
 *   - manuel : bouton gardé MASK MAN ON de l'A320 (SYS.oxyMask), seulement en vol.
 *   Altitude cabine : E320.cab (moteur des systèmes, tous les avions de ligne) ; LJ.cab pour le Learjet 60.
 *   Non applicable : C172, hélicoptères (non pressurisés), Rafale (pas de cabine passagers ; le pilote porte déjà son masque).
 * Scène (vue « Cabine ») : à chaque siège, le volet du bloc de service s'ouvre et le masque descend avec son tuyau.
 *   Les passagers articulés proches (cabine.ts) réagissent avec un délai propre à chacun : bras tendu vers le masque (cinématique
 *   inverse de corps.ts), masque tiré vers le visage, posé sur le nez et la bouche, tenu par la tête ; puis les mains reviennent.
 *   Un enfant est équipé par l'adulte voisin, une fois que celui-ci a mis son propre masque. Les silhouettes lointaines (non
 *   articulées) gardent le masque suspendu devant elles : limitation documentée.
 * Poste : masques de l'équipage posés dès l'alarme CAB PR EXCESS CAB ALT (cabine > 9 550 ft), en premier.
 * Annonce de cabine (consigne de sécurité, priorité P3 de son.ts) ; journal horodaté transmis au compte rendu FIS.
 */
export const MASQUES_EXT = String.raw`(function(){
if (window.__PS_MASK__ || typeof THREE === 'undefined') return;
var MK = window.__PS_MASK__ = { on: false, cause: '', cab: null, t: 0, log: [], err: '', applicable: null, pax: {}, crew: false, SEUIL: 14000, SEUIL_POSTE: 9550 };
var V = function(){ return new THREE.Vector3(); }, JAUNE = 0xf2c230, TUBE = 0xe9eef2;
function ac(){ return typeof ACK !== 'undefined' ? ACK : ''; }
function applicable(){ return /^(a320|a350|a330|b777|lj60)$/.test(ac()); }
function cabAlt(){ try { if (ac() === 'lj60') return MK.lj != null ? MK.lj : window.LJCAB != null ? window.LJCAB : null;   /* 26/12/2026 : LJ désigne ici l'étude du Learjet (learjet.ts), pas sa pressurisation : l'altitude cabine n'était jamais lue, les masques ne tombaient jamais */ if (typeof E320 !== 'undefined' && E320.cab != null) return E320.cab; } catch (e) {} return null; }
/* 29/12/2026 22:04 (auteur : « le bouton du cockpit n'a pas libéré les masques »). CAUSE : seul le bouton de l'A320 était écouté ; ceux du 777, de l'A330, de l'A350 (PASS OXYGEN, MASK MAN ON) et du Learjet (PAX OXY : DEPLOY) ne commandaient rien en cabine. */
function manuel(){ try { return SYS.oxyMask === true || ac() === 'lj60' && SYS.paxOxy === 'DEPLOY'; } catch (e) { return false; } }
function sol(){ try { return !!S.onGround; } catch (e) { return true; } }
function heure(){ try { var d = new Date(simMs); return ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2) + ':' + ('0' + d.getUTCSeconds()).slice(-2) + ' Z'; } catch (e) { return ''; } }
function note(t){ MK.log.push({ h: heure(), sim: typeof simMs !== 'undefined' ? simMs : 0, t: t }); if (MK.log.length > 60) MK.log.shift(); }
function dire(role, txt, o){ try { if (window.SND && SND.say) SND.say(role, txt, o || {}); } catch (e) {} }
function sig(){ try { return ac() + '|' + (typeof MI !== 'undefined' && MI ? (MI.id || MI.dest || '') : '') ; } catch (e) { return ''; } }
function remettre(){ MK.on = false; MK.cause = ''; MK.cab = null; MK.t = 0; MK.pax = {}; MK.crew = false; MK.tMasq = 0; MK.log = []; detruire(); retirerPoste(); }

/* ---------- déclenchement ---------- */
var last = performance.now(), SIG = '';
function tick(){ try {
  var now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now;
  var s = sig(); if (s !== SIG) { SIG = s; remettre(); MK.tMasq = 0; }
  MK.applicable = applicable(); if (!MK.applicable) { detruire(); retirerPoste(); return; }
  /* 26/12/2026 08:05 (auteur : « je ne vois pas de masque […] pendant une dépressurisation ? ») : CAUSE RACINE : la cabine ne montait que de 6 000 ft/min ; les masques passagers (14 000 ft)
     tombaient après plus d'une minute, et l'équipage attendait 9 550 ft. Une dépressurisation RAPIDE dure quelques secondes [ordre de grandeur ESTIMÉ : 40 000 ft/min] ; l'équipage met son
     masque dès l'alarme, avant tout autre geste. */
  var dep = !sol() && !!(FAIL.depress || FAIL.ljDep); if (dep && !(typeof paused !== 'undefined' && paused)) { var gg = Math.max(1, typeof rate !== 'undefined' ? rate : 1), mt = 40000 / 60 * dt * gg, pl = S.alt / FT; if (ac() === 'lj60') MK.lj = Math.min(pl, (MK.lj != null ? MK.lj : window.LJCAB || 0) + mt); else if (typeof E320 !== 'undefined') E320.cab = Math.min(pl, E320.cab + mt); }
  if (!dep) MK.lj = null; if (dep && !MK.crew) { MK.crew = true; MK.tCrew = 0; note('Équipage : masques à oxygène du poste (dépressurisation)'); }
  var cab = cabAlt(); MK.cabine = cab;
  if (!MK.crew && !sol() && cab != null && cab > MK.SEUIL_POSTE) { MK.crew = true; MK.tCrew = 0; note('Équipage : masques à oxygène du poste (alarme altitude cabine, ' + Math.round(cab) + ' ft)'); }
  if (MK.on && MK.cause === 'manuel' && sol() && !manuel()) { remettre(); note('Masques remis en place par un mécanicien'); }   /* au sol, le bouton largue aussi : en vrai, il n'y a pas de sécurité au sol */
  if (!MK.on && ((!sol() && cab != null && cab > MK.SEUIL) || manuel())) {
    MK.on = true; MK.t = 0; MK.cause = cab != null && cab > MK.SEUIL ? 'automatique' : 'manuel'; MK.cab = cab;
    note('Masques passagers largués (' + MK.cause + ', altitude cabine ' + (cab == null ? '?' : Math.round(cab)) + ' ft)');
    try { if (typeof flash === 'function') flash('MASQUES PASSAGERS LARGUÉS', 'red'); } catch (e) {}
    setTimeout(function(){ if (!MK.on) return; dire('pnc', 'Mesdames et messieurs, tirez un masque vers vous, placez-le sur le nez et la bouche et respirez normalement. Ajustez votre masque avant d\'aider les autres. Restez assis, ceinture attachée.', { sub: 'Annonce cabine' }); note('Annonce cabine : consignes masques'); }, 2500);
    setTimeout(function(){ if (!MK.on) return; dire('pncEn', 'Ladies and gentlemen, pull down a mask, place it over your nose and mouth and breathe normally. Put on your own mask before helping others. Remain seated with your seat belt fastened.', { sub: 'Annonce cabine (anglais)' }); }, 14000);
  }
  if (MK.crew && !dep && cab != null && cab < 9000) MK.crew = false;
  var pause = typeof paused !== 'undefined' && paused; if (!pause) { if (MK.on) MK.t += dt; if (MK.crew) MK.tCrew += dt; }
  cabine(); poste();
} catch (e) { MK.err = String(e && e.stack || e); } }

/* ---------- cabine : blocs de service, masques suspendus ---------- */
var G = null, GS = '', INS = null, HOOK = {}, FL = null;   /* FL : sens « vers l'avant » du passager dans le repère de la cabine, mesuré sur un passager articulé */
function detruire(){ if (G) { if (G.parent) G.parent.remove(G); G.traverse(function(o){ if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } G = null; GS = ''; INS = null;
  Object.keys(HOOK).forEach(function(id){ var k = HOOK[id]; if (k.cup.parent) k.cup.parent.remove(k.cup); if (k.tube.parent) k.tube.parent.remove(k.tube); var h = k.h; if (h && h.targets) h.targets = null; }); HOOK = {}; }
var HB = {}; /* dessous réel des coffres au-dessus de chaque siège, mesuré par un rayon vertical : avant, trappes à hauteur fixe, flottant sous les coffres */
function plafond(S2, s, fz){ var k = S2.k + '|' + S2.floor + '|' + s.x.toFixed(2); if (HB[k] != null) return HB[k]; var H0 = hauteurs(S2), y = null; try { var o = S2.g.localToWorld(V().set(s.x, S2.floor + 1.32, s.z + fz * 0.30)), d = V().set(0, 1, 0).transformDirection(S2.g.matrixWorld), rc = new THREE.Raycaster(o, d, 0.02, 1.2), W = []; rc.camera = camera; scene.traverseVisible(function(m){ if (m.isMesh && !m.isSkinnedMesh && !m.isInstancedMesh && m !== G && !(m.material && m.material.transparent)) W.push(m); }); W.forEach(function(m){ var p = m; while (p) { if (p === G) return; p = p.parent; } var h = rc.intersectObject(m, false); h.forEach(function(q){ var l = S2.g.worldToLocal(q.point.clone()).y; if (y == null || l < y) y = l; }); }); } catch (e) { MK.err = String(e && e.message || e); } if (y == null || y > S2.floor + 2.1) y = H0.top; HB[k] = Math.max(S2.floor + 1.38, y - 0.004); MK.plafonds = HB; return HB[k]; }
function hauteurs(S2){ var d = S2.dimensions || {}, f = S2.floor; return { top: f + (d.small ? 1.30 : 1.62), bas: f + (d.small ? 1.12 : 1.38) };   /* masque suspendu devant et au-dessus du visage d'un adulte assis (tête ≈ plancher + 1,15 m) */ }
function basDe(S2, H, top){ return Math.min(H.bas, top - 0.16); }
function ease(p){ p = Math.max(0, Math.min(1, p)); var b = 1 - Math.pow(1 - p, 3); return p < 1 ? b + Math.sin(p * Math.PI * 3) * 0.06 * (1 - p) : 1; }   /* chute puis léger rebond */
/* passager éloigné (modèle figé, cabine.ts) : visage relevé au moment où le modèle a été figé */
function loin(S2, s){ var CB = window.__PS_CAB2__, L = CB && CB.loins; return L && L[s.id] || null; }
function seed(t){ var x = 7; t = String(t); for (var i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) % 100003; return x / 100003; }
function cabine(){
  var CB = window.__PS_CAB2__, S2 = CB && CB.seats; var vue = typeof view !== 'undefined' && view === 'cab';
  if (!MK.on || !vue || !S2 || !S2.g || S2.k !== ac()) { if (G) detruire(); return; }
  var key = S2.k + '|' + S2.seats.length + '|' + S2.floor;
  if (GS !== key) { detruire(); construire(S2); GS = key; }
  var H = hauteurs(S2), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(), p = V(), n = S2.seats.length;
  if (!FL) { var a0 = window.__PS_CAB2__.art[Object.keys(window.__PS_CAB2__.art)[0]]; if (a0) { var v0 = visage(a0); if (v0) { var o = S2.g.worldToLocal(V().set(0, 0, 0)), w = S2.g.worldToLocal(v0.f.clone()); FL = w.sub(o); FL.y = 0; FL.normalize(); MK.fl = [+FL.x.toFixed(2), +FL.z.toFixed(2)]; } } }
  var fz = FL ? FL.z : -1;
  for (var i = 0; i < n; i++) { var s = S2.seats[i], d = (seed(s.id || i) * 0.5), k = ease((MK.t - 0.3 - d) / 1.1), Ht = plafond(S2, s, fz), Hb = basDe(S2, H, Ht), cy = Ht - (Ht - Hb) * k, F1 = !HOOK[s.id] && loin(S2, s);
    var cache = HOOK[s.id] ? 0 : 1;
    q.setFromAxisAngle(V().set(1, 0, 0), -Math.min(1, (MK.t - d) / 0.35) * 1.2); p.set(s.x, Ht, s.z + fz * 0.28); m4.compose(p, q, sc.set(1, 1, 1)); INS.door.setMatrixAt(i, m4);
    q.setFromAxisAngle(V().set(0, 1, 0), fz < 0 ? Math.PI : 0); var B1 = V().set(s.x, cy, s.z + fz * 0.34), u1 = 0; if (F1) { var dt1 = 1.4 + seed(s.id + '|l') * 3.2; u1 = Math.max(0, Math.min(1, (MK.t - dt1 - 0.9) / 0.8)); u1 = u1 * u1 * (3 - 2 * u1); B1.lerp(F1, u1); } if (u1 < 1) B1.x += Math.sin(MK.t * 2.1 + i) * 0.012 * (1 - u1) * Math.min(1, MK.t); p.copy(B1); m4.compose(p, q, sc.set(cache, cache, cache)); INS.cup.setMatrixAt(i, m4);
    var A1 = V().set(s.x, Ht, s.z + fz * 0.34), C1 = B1.clone(); C1.z += fz * 0.045; var L = Math.max(0.01, A1.distanceTo(C1)); p.copy(A1).lerp(C1, 0.5); q.setFromUnitVectors(V().set(0, 1, 0), A1.clone().sub(C1).normalize()); m4.compose(p, q, sc.set(cache, L, cache)); INS.tube.setMatrixAt(i, m4); }
  INS.door.instanceMatrix.needsUpdate = INS.cup.instanceMatrix.needsUpdate = INS.tube.instanceMatrix.needsUpdate = true;
  passagers(S2, H);
}
/* 21/12/2026 (auteur : formes réalistes) : coque bucco-nasale arrondie (profil de révolution), embout de raccord, sac réservoir
   transparent et élastique, au lieu d'un simple cylindre [formes ESTIMÉ d'après les masques passagers publics]. */
function coqueG(){ var P = [], i; for (i = 0; i <= 10; i++) { var t = i / 10, r = 0.018 + 0.034 * Math.sin(t * Math.PI / 2), y = -0.036 + 0.072 * (1 - Math.cos(t * Math.PI / 2)); P.push(new THREE.Vector2(r, y)); }
  P.push(new THREE.Vector2(0.054, 0.04)); var g = new THREE.LatheGeometry(P, 22); g.rotateX(-Math.PI / 2); return g; }   /* ouverture vers −z : côté visage */
function elastique(c, r){ var L = [[-0.050, 0, -0.030], [-0.078, 0.012, -0.075], [-0.080, 0.022, -0.130], [-0.045, 0.028, -0.190], [0, 0.030, -0.205], [0.045, 0.028, -0.190], [0.080, 0.022, -0.130], [0.078, 0.012, -0.075], [0.050, 0, -0.030]].map(function(a){ return new THREE.Vector3(a[0], a[1], a[2]); }); return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 40, r, 5, false), new THREE.MeshLambertMaterial({ color: c })); }
function masque3D(){ var cup = new THREE.Mesh(coqueG(), new THREE.MeshLambertMaterial({ color: JAUNE, side: THREE.DoubleSide }));
  var emb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.02, 10), new THREE.MeshLambertMaterial({ color: 0xd9a81f })); emb.rotation.x = Math.PI / 2; emb.position.z = 0.042; cup.add(emb);
  var sac = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshLambertMaterial({ color: 0xcfe9d8, transparent: true, opacity: 0.45, depthWrite: false })); sac.scale.set(0.03, 0.06, 0.02); sac.position.set(0, -0.075, 0.045); cup.add(sac);
  var el = elastique(0xe8e4d8, 0.0022); el.name = 'elastique'; el.visible = false; cup.add(el); cup.userData.el = el;
  return cup; }
function construire(S2){ var n = S2.seats.length; G = new THREE.Group(); G.name = 'masques-oxygene'; S2.g.add(G);
  var cupG = coqueG();
  var tubeG = new THREE.CylinderGeometry(0.004, 0.004, 1, 6); tubeG.translate(0, 0, 0);
  var doorG = new THREE.BoxGeometry(0.17, 0.008, 0.085); doorG.translate(0, 0, 0.0425);
  function inst(g, m){ var x = new THREE.InstancedMesh(g, m, n); x.frustumCulled = false; G.add(x); return x; }
  INS = { cup: inst(cupG, new THREE.MeshLambertMaterial({ color: JAUNE, side: THREE.DoubleSide })), tube: inst(tubeG, new THREE.MeshBasicMaterial({ color: TUBE, transparent: true, opacity: 0.55, depthWrite: false })), door: inst(doorG, new THREE.MeshLambertMaterial({ color: 0xcfd5db })) };
  MK.nMasques = n; }

/* ---------- passagers articulés : saisir, tirer, poser, tenir ---------- */
function os(h, re){ var b = null; h.obj.traverse(function(o){ if (!b && o.isBone && re.test(o.name)) b = o; }); return b; }
/* 26/12/2026 (auteur : « masques tombés mais mal placés ») : CAUSE RACINE : le masque était posé 5 cm SOUS l'os de la tête (dans le cou), donc sous le menton. Le bout du nez
   est maintenant mesuré sur la peau du visage de chaque modèle (sommets liés à l'os de la tête), et le masque couvre le nez et la bouche, bord contre le visage. */
function mesureNez(h){ if (h._nez) return h._nez; var t = h._tete || (h._tete = os(h, /^head$/i)), R = h.obj.userData.teteRepos; if (!t || !R) return null; var qi = R.q.clone().invert(), v = V(), P = [];
  h.obj.traverse(function(m){ if (!m.isSkinnedMesh || !m.userData.body && !m.geometry.attributes.aCut) return; var g = m.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, ib = m.skeleton.bones.indexOf(t); if (ib < 0) return; var un = function(a){ if (!a.normalized) return 1; var r = a.array; return r instanceof Int16Array ? 1 / 32767 : r instanceof Uint16Array ? 1 / 65535 : r instanceof Int8Array ? 1 / 127 : r instanceof Uint8Array ? 1 / 255 : 1; }, kp = un(p), kw = un(sw), M = new THREE.Matrix4().multiplyMatrices(m.skeleton.boneInverses[ib], m.bindMatrix), S4 = ['getX', 'getY', 'getZ', 'getW'];
    for (var i = 0; i < p.count; i++) { var w = 0; for (var k = 0; k < 4; k++) if (si[S4[k]](i) === ib) w += sw[S4[k]](i) * kw; if (w < 0.55) continue; v.set(p.getX(i) * kp, p.getY(i) * kp, p.getZ(i) * kp).applyMatrix4(M); var o = v.clone().applyQuaternion(qi); P.push([o.x, o.y, o.z, v.clone()]); } });
  if (P.length < 50) return null; var top = -1e9, bas = 1e9, lar = 0; P.forEach(function(q){ top = Math.max(top, q[1]); bas = Math.min(bas, q[1]); lar = Math.max(lar, Math.abs(q[0])); }); var H = top - bas, b = null; P.forEach(function(q){ if (Math.abs(q[0]) < lar * 0.16 && q[1] > bas + H * 0.25 && q[1] < bas + H * 0.72 && (!b || q[2] > b[2])) b = q; }); if (!b) return null;
  /* unité : le masque réel fait environ 0,46 fois la hauteur du visage */ MK.nez = { x: +b[0].toFixed(4), y: +((b[1] - bas) / H).toFixed(2), n: P.length }; return (h._nez = { p: b[3], H: H }); }
function visage(h){ var t = h._tete || (h._tete = os(h, /^head$/i)); if (!t) return null; var N = mesureNez(h), R = h.obj.userData.teteRepos, tq = t.getWorldQuaternion(new THREE.Quaternion()), oq = R ? tq.clone().multiply(R.q) : h.obj.getWorldQuaternion(new THREE.Quaternion()), f = V().set(0, 0, 1).applyQuaternion(oq).normalize(), u = V().set(0, 1, 0).applyQuaternion(oq).normalize(), k = h.obj.getWorldScale(V()).y;
  var nez = N ? t.localToWorld(N.p.clone()) : t.getWorldPosition(V()).addScaledVector(f, 0.12 * k).addScaledVector(u, 0.05 * k);
  return { nez: nez, p: nez.clone().addScaledVector(u, -0.026 * k).addScaledVector(f, 0.013 * k), f: f, u: u, q: oq, k: k, tete: t }; }
/* pose le masque m sur le visage, tenu par la tête (échelle comprise) */
function poserSur(m, V0){ var t = V0.tete; if (m.parent !== t) t.add(m); var ws = t.getWorldScale(V()); m.scale.setScalar(V0.k / ws.x); m.position.copy(t.worldToLocal(V0.p.clone())); m.quaternion.copy(t.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(V0.q)); }
MK.visage = visage;
function enfant(p){ return p && p.k && p.k.charAt(0) === 'c'; }
function passagers(S2, H){ var CB = window.__PS_CAB2__, list = CB.list || [], par = {}; list.forEach(function(p){ par[p.id] = p; });
  Object.keys(HOOK).forEach(function(id){ if (!CB.art[id] || CB.art[id] !== HOOK[id].h) { var k = HOOK[id]; if (k.cup.parent) k.cup.parent.remove(k.cup); if (k.tube.parent) k.tube.parent.remove(k.tube); delete HOOK[id]; } });
  Object.keys(CB.art).forEach(function(id){ var h = CB.art[id], p = par[id]; if (!p || HOOK[id]) return;
    var cup = masque3D();
    var tube = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), new THREE.MeshBasicMaterial({ color: TUBE, transparent: true, opacity: 0.55, depthWrite: false }));
    G.add(cup); G.add(tube); var st = MK.pax[id] || (MK.pax[id] = { ph: 'attente', d: 1.4 + seed(p.n + '|' + id) * 3.2, enfant: enfant(p), t: 0 });
    HOOK[id] = { h: h, p: p, cup: cup, tube: tube, st: st }; });
  var adultes = Object.keys(HOOK).map(function(id){ return HOOK[id]; }).filter(function(k){ return !k.st.enfant; });
  Object.keys(HOOK).forEach(function(id){ var k = HOOK[id], h = k.h, p = k.p, st = k.st, s = p.s, fz = FL ? FL.z : -1, Ht = plafond(S2, s, fz), base = V().set(s.x, Ht, s.z + fz * 0.34), hang = V().set(s.x, basDe(S2, H, Ht), s.z + fz * 0.34);
    S2.g.localToWorld(base); S2.g.localToWorld(hang); var V0 = visage(h); if (!V0) return; var t = MK.t;
    var aide = null; if (st.enfant) { var best = null, bd = 9; adultes.forEach(function(a){ var dd = Math.hypot(a.p.s.x - s.x, a.p.s.z - s.z); if (Math.abs(a.p.s.z - s.z) < 0.4 && dd < bd) { bd = dd; best = a; } }); aide = best; st.aide = best ? best.p.id : null; }
    var tAide = aide ? (aide.st.tPorte != null ? aide.st.tPorte + 0.6 : null) : st.d + 3.5;   /* enfant seul : aide du personnel de cabine, non représentée */
    var t0 = st.enfant ? tAide : st.d, ph;
    if (t0 == null || t < t0) ph = 'attente'; else if (t < t0 + 0.9) ph = 'saisir'; else if (t < t0 + 1.7) ph = 'tirer'; else if (t < t0 + 2.3) ph = 'ajuster'; else ph = 'porte';
    if (ph === 'porte' && st.tPorte == null) { st.tPorte = t0 + 2.3; note('Passager ' + p.n + ' (' + p.id + ') : masque en place' + (st.enfant ? (aide ? ' (aidé par ' + aide.p.n + ')' : ' (aide non représentée)') : '')); }
    st.ph = ph;
    var cupW;
    if (ph === 'attente' || ph === 'saisir') cupW = hang.clone();
    else if (ph === 'tirer') cupW = hang.clone().lerp(V0.p, (t - t0 - 0.9) / 0.8);
    else cupW = V0.p.clone();
    /* bras : l'adulte tend la main droite vers le masque ; pour un enfant, c'est l'adulte voisin qui agit */
    var acteur = st.enfant ? (aide && aide.h) : h, devant = V0.p.clone().addScaledVector(V0.f, 0.06);
    var pt = function(c){ return function(){ return c; }; }, gx = V().set(1, 0, 0).applyQuaternion(V0.q);
    if (acteur) { var OPT = { r: { dir: [0.25, 0.75, -0.6], paume: [0.3, 0.3, -0.9], coude: [-0.55, -1, 0.1] }, l: { dir: [-0.25, 0.75, -0.6], paume: [-0.3, 0.3, -0.9], coude: [0.55, -1, 0.1] } };
      if (ph === 'saisir') { acteur.targets = { mk: 1, arm_r: pt(cupW.clone().addScaledVector(V0.f, 0.05).addScaledVector(V0.u, -0.09).addScaledVector(gx, -0.03)), opt: { r: { dir: [0.1, 0.95, -0.2], paume: [0.2, 0, -1], coude: [-0.5, -1, 0.2] } } }; if (st.enfant) acteur._aide = id; }
      else if (ph === 'tirer') { acteur.targets = { mk: 1, arm_r: pt(cupW.clone().addScaledVector(V0.f, 0.055).addScaledVector(V0.u, -0.075).addScaledVector(gx, -0.05)), opt: OPT }; if (st.enfant) acteur._aide = id; }
      else if (ph === 'ajuster') { acteur.targets = { mk: 1, arm_r: pt(V0.p.clone().addScaledVector(gx, -0.115).addScaledVector(V0.u, -0.085).addScaledVector(V0.f, 0.02)), arm_l: pt(V0.p.clone().addScaledVector(gx, 0.115).addScaledVector(V0.u, -0.085).addScaledVector(V0.f, 0.02)), opt: { r: { dir: [0.3, 0.85, -0.42], paume: [0.9, -0.1, -0.3], coude: [-0.6, -1, 0.15] }, l: { dir: [-0.3, 0.85, -0.42], paume: [-0.9, -0.1, -0.3], coude: [0.6, -1, 0.15] } } }; }
      else if (ph === 'porte' && (!st.enfant ? acteur.targets && acteur.targets.mk && !acteur._aide : acteur._aide === id)) { acteur.targets = null; acteur._aide = null; } }
    /* masque : tenu par la tête une fois posé ; sinon dans le repère de la cabine */
    k.cup.userData.el.visible = ph === 'porte' || ph === 'ajuster';
    if (ph === 'porte' || ph === 'ajuster') { if (k.cup.parent !== V0.tete) poserSur(k.cup, V0); }
    else { if (k.cup.parent !== G) { G.add(k.cup); k.cup.scale.setScalar(1); } k.cup.position.copy(G.worldToLocal(cupW.clone())); k.cup.quaternion.copy(G.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(V0.q)); }
    /* tuyau : du bloc de service au masque */
    var cw = k.cup.localToWorld(V().set(0, 0, 0.048)), bl = G.worldToLocal(base.clone()), cl = G.worldToLocal(cw.clone()), L = Math.max(0.01, bl.distanceTo(cl));
    k.tube.position.copy(bl).lerp(cl, 0.5); k.tube.scale.set(1, L, 1); k.tube.quaternion.setFromUnitVectors(V().set(0, 1, 0), V().copy(bl).sub(cl).normalize());
    k.cup.visible = k.tube.visible = MK.t > 0.3;
  });
}

/* ---------- poste de pilotage : masques de l'équipage ----------
   26/12/2026 (auteur : « COCKPIT : pas de masque ») : CAUSE RACINE : seule l'altitude cabine les déclenchait. La fumée (panne, MAYDAY) les impose aussi : c'est le premier geste de la
   procédure. Masque à pose rapide (coque nez-bouche, régulateur, tuyau, harnais gonflable) et lunettes antifumée [formes ESTIMÉ d'après les modèles publics].
   Appareils sans circuit d'oxygène (C172, hélicoptères) : pas de masque, le pilote ouvre l'aération. Rafale : masque déjà porté. */
var PM = [], EC = null;
function fumee(){ try { return !!(FAIL.avioSmk || FAIL.cargoSmk || window.__PS_URG__ && __PS_URG__.e.fumee && !FAIL.lavSmk); } catch (e) { return false; } }
MK.fumee = fumee;
function retirerPoste(){ PM.forEach(function(m){ if (m.parent) m.parent.remove(m); m.traverse(function(o){ if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }); PM = []; if (EC) EC.style.display = 'none'; }
function masquePilote(lunettes){ var g = new THREE.Group(), GR = new THREE.MeshLambertMaterial({ color: 0x565d63, side: THREE.DoubleSide }), NO = new THREE.MeshLambertMaterial({ color: 0x1d2023, side: THREE.DoubleSide }), RO = new THREE.MeshLambertMaterial({ color: 0xb3261e }); g.name = 'masque-pilote';
  var c = new THREE.Mesh(coqueG(), GR); c.scale.set(1.08, 1.12, 1.05); g.add(c); var j = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.007, 8, 28), NO); j.position.z = -0.036; j.scale.y = 1.08; g.add(j);
  var r = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.030, 0.034, 18), NO); r.rotation.x = Math.PI / 2; r.position.z = 0.048; g.add(r); var b = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.008, 12), RO); b.rotation.x = Math.PI / 2; b.position.z = 0.068; g.add(b);
  var L = [[0, -0.02, 0.05], [-0.02, -0.09, 0.07], [-0.07, -0.20, 0.05], [-0.13, -0.34, -0.02]].map(function(a){ return new THREE.Vector3(a[0], a[1], a[2]); }); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 24, 0.010, 8, false), NO));
  var h1 = elastique(0x9a2b22, 0.0065); g.add(h1); var h2 = elastique(0x9a2b22, 0.0065); h2.position.y = 0.055; h2.scale.set(1.03, 1, 1.0); g.add(h2);
  if (lunettes) { var s = new THREE.Shape(); s.moveTo(-0.075, -0.022); s.quadraticCurveTo(-0.080, 0.034, -0.050, 0.036); s.lineTo(0.050, 0.036); s.quadraticCurveTo(0.080, 0.034, 0.075, -0.022); s.quadraticCurveTo(0.045, -0.032, 0.016, -0.014); s.quadraticCurveTo(0, 0.002, -0.016, -0.014); s.quadraticCurveTo(-0.045, -0.032, -0.075, -0.022); var pg = function(e){ var q = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 14 }), p = q.attributes.position; for (var i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - p.getX(i) * p.getX(i) * 7.5); q.computeVertexNormals(); return q; };
    var v = new THREE.Mesh(pg(0.003), new THREE.MeshLambertMaterial({ color: 0xcfe3ea, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide })); v.position.set(0, 0.066, 0.000); g.add(v); var o = new THREE.Mesh(pg(0.026), new THREE.MeshLambertMaterial({ color: 0x2a2d30, wireframe: false, transparent: true, opacity: 0.0 })); o.visible = false; g.add(o);
    var bd = []; s.getPoints(14).forEach(function(q){ bd.push(new THREE.Vector3(q.x, q.y + 0.066, -q.x * q.x * 7.5)); }); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bd, true), 70, 0.0052, 6, true), NO)); }
  return g; }
/* le commandant, c'est l'élève : son propre masque se voit au bas et sur les bords de son champ de vision */
function ecranMasque(on, lun){ if (!on) { if (EC) EC.style.display = 'none'; return; } if (!EC) { EC = document.createElement('div'); EC.id = 'ps-masque-cdb'; EC.setAttribute('aria-hidden', 'true'); EC.style.cssText = 'position:fixed;inset:0;z-index:4;pointer-events:none';
    EC.innerHTML = '<div data-l style="position:absolute;inset:-6px;border-radius:46% 46% 50% 50%/40% 40% 34% 34%;box-shadow:0 0 0 120px #14171aee,inset 0 0 26px 8px #14171a88"></div><svg viewBox="0 0 400 90" preserveAspectRatio="xMidYMax meet" style="position:absolute;left:50%;bottom:var(--barh,56px);width:min(46vw,420px);transform:translateX(-50%)"><path d="M70 90 C92 38 150 14 200 12 C250 14 308 38 330 90 Z" fill="#4b5258"/><path d="M70 90 C92 38 150 14 200 12 C250 14 308 38 330 90" fill="none" stroke="#17191b" stroke-width="9"/><ellipse cx="200" cy="66" rx="44" ry="24" fill="#1d2023"/><circle cx="200" cy="64" r="9" fill="#b3261e"/></svg>'; document.body.appendChild(EC); }
  EC.style.display = ''; EC.firstChild.style.display = lun ? '' : 'none'; }
var fin = 0;
function poste(){ var C = window.__PS_HUB__ && __PS_HUB__.crew, A = C && C.art, fu = fumee(), veut = MK.crew || fu; MK.poste = veut;
  if (veut) { if (!MK.tMasq) { MK.tMasq = performance.now(); note('Équipage : masques à oxygène (' + (fu ? 'fumée' : 'altitude cabine') + ')'); } fin = 0; } else if (MK.tMasq) { if (!fin) fin = performance.now(); if (performance.now() - fin > 6000) { MK.tMasq = 0; retirerPoste(); note('Équipage : masques retirés'); } }
  if (!MK.tMasq) { if (PM.length) retirerPoste(); return; } var dt = (performance.now() - MK.tMasq) / 1000; ecranMasque(dt > 3 && view === 'ck' && !(typeof crashed !== 'undefined' && crashed) && $('menu').hidden, fu);
  if (dt < 2.4 || !A) return; PM = PM.filter(function(m){ return m.parent && m.userData.h.obj.parent; });
  ['cap', 'fo'].forEach(function(r){ var h = A[r]; if (!h || !h.obj || PM.some(function(m){ return m.userData.h === h; })) return; var V0 = visage(h); if (!V0) return; var m = masquePilote(true); m.userData.h = h; poserSur(m, V0); PM.push(m); });
  MK.portesPoste = PM.length; }

MK.remettre = remettre; MK.hooks = function(){ return HOOK; }; MK.etat = function(){ var n = 0, p = 0; Object.keys(MK.pax).forEach(function(id){ n++; if (MK.pax[id].ph === 'porte') p++; }); return { on: MK.on, cause: MK.cause, cabine: MK.cabine, t: +MK.t.toFixed(1), articules: n, portes: p, masques: MK.nMasques || 0, poste: PM.length, applicable: MK.applicable }; };
setInterval(tick, 50);
})();`;
