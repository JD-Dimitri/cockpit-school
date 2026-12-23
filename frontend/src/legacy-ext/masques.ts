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
function cabAlt(){ try { if (ac() === 'lj60' && typeof LJ !== 'undefined' && LJ.cab != null) return LJ.cab; if (typeof E320 !== 'undefined' && E320.cab != null) return E320.cab; } catch (e) {} return null; }
function manuel(){ try { return ac() === 'a320' && SYS.oxyMask === true; } catch (e) { return false; } }
function sol(){ try { return !!S.onGround; } catch (e) { return true; } }
function heure(){ try { var d = new Date(simMs); return ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2) + ':' + ('0' + d.getUTCSeconds()).slice(-2) + ' Z'; } catch (e) { return ''; } }
function note(t){ MK.log.push({ h: heure(), sim: typeof simMs !== 'undefined' ? simMs : 0, t: t }); if (MK.log.length > 60) MK.log.shift(); }
function dire(role, txt, o){ try { if (window.SND && SND.say) SND.say(role, txt, o || {}); } catch (e) {} }
function sig(){ try { return ac() + '|' + (typeof MI !== 'undefined' && MI ? (MI.id || MI.dest || '') : '') ; } catch (e) { return ''; } }
function remettre(){ MK.on = false; MK.cause = ''; MK.cab = null; MK.t = 0; MK.pax = {}; MK.crew = false; MK.log = []; detruire(); retirerPoste(); }

/* ---------- déclenchement ---------- */
var last = performance.now(), SIG = '';
function tick(){ try {
  var now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now;
  var s = sig(); if (s !== SIG) { SIG = s; remettre(); }
  MK.applicable = applicable(); if (!MK.applicable) { detruire(); retirerPoste(); return; }
  var cab = cabAlt(); MK.cabine = cab;
  if (!MK.crew && !sol() && cab != null && cab > MK.SEUIL_POSTE) { MK.crew = true; MK.tCrew = 0; note('Équipage : masques à oxygène du poste (alarme altitude cabine, ' + Math.round(cab) + ' ft)'); }
  if (!MK.on && !sol() && ((cab != null && cab > MK.SEUIL) || manuel())) {
    MK.on = true; MK.t = 0; MK.cause = cab != null && cab > MK.SEUIL ? 'automatique' : 'manuel'; MK.cab = cab;
    note('Masques passagers largués (' + MK.cause + ', altitude cabine ' + (cab == null ? '?' : Math.round(cab)) + ' ft)');
    try { if (typeof flash === 'function') flash('MASQUES PASSAGERS LARGUÉS', 'red'); } catch (e) {}
    setTimeout(function(){ if (!MK.on) return; dire('pnc', 'Mesdames et messieurs, tirez un masque vers vous, placez-le sur le nez et la bouche et respirez normalement. Ajustez votre masque avant d\'aider les autres. Restez assis, ceinture attachée.', { sub: 'Annonce cabine' }); note('Annonce cabine : consignes masques'); }, 2500);
    setTimeout(function(){ if (!MK.on) return; dire('pncEn', 'Ladies and gentlemen, pull down a mask, place it over your nose and mouth and breathe normally. Put on your own mask before helping others. Remain seated with your seat belt fastened.', { sub: 'Annonce cabine (anglais)' }); }, 14000);
  }
  var pause = typeof paused !== 'undefined' && paused; if (!pause) { if (MK.on) MK.t += dt; if (MK.crew) MK.tCrew += dt; }
  cabine(); poste();
} catch (e) { MK.err = String(e && e.stack || e); } }

/* ---------- cabine : blocs de service, masques suspendus ---------- */
var G = null, GS = '', INS = null, HOOK = {}, FL = null;   /* FL : sens « vers l'avant » du passager dans le repère de la cabine, mesuré sur un passager articulé */
function detruire(){ if (G) { if (G.parent) G.parent.remove(G); G.traverse(function(o){ if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } G = null; GS = ''; INS = null;
  Object.keys(HOOK).forEach(function(id){ var k = HOOK[id]; if (k.cup.parent) k.cup.parent.remove(k.cup); if (k.tube.parent) k.tube.parent.remove(k.tube); var h = k.h; if (h && h.targets) h.targets = null; }); HOOK = {}; }
function hauteurs(S2){ var d = S2.dimensions || {}, f = S2.floor; return { top: f + (d.small ? 1.30 : 1.62), bas: f + (d.small ? 1.12 : 1.38) };   /* masque suspendu devant et au-dessus du visage d'un adulte assis (tête ≈ plancher + 1,15 m) */ }
function ease(p){ p = Math.max(0, Math.min(1, p)); var b = 1 - Math.pow(1 - p, 3); return p < 1 ? b + Math.sin(p * Math.PI * 3) * 0.06 * (1 - p) : 1; }   /* chute puis léger rebond */
function seed(t){ var x = 7; t = String(t); for (var i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) % 100003; return x / 100003; }
function cabine(){
  var CB = window.__PS_CAB2__, S2 = CB && CB.seats; var vue = typeof view !== 'undefined' && view === 'cab';
  if (!MK.on || !vue || !S2 || !S2.g || S2.k !== ac()) { if (G) detruire(); return; }
  var key = S2.k + '|' + S2.seats.length + '|' + S2.floor;
  if (GS !== key) { detruire(); construire(S2); GS = key; }
  var H = hauteurs(S2), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(), p = V(), n = S2.seats.length;
  if (!FL) { var a0 = window.__PS_CAB2__.art[Object.keys(window.__PS_CAB2__.art)[0]]; if (a0) { var v0 = visage(a0); if (v0) { var o = S2.g.worldToLocal(V().set(0, 0, 0)), w = S2.g.worldToLocal(v0.f.clone()); FL = w.sub(o); FL.y = 0; FL.normalize(); MK.fl = [+FL.x.toFixed(2), +FL.z.toFixed(2)]; } } }
  var fz = FL ? FL.z : -1;
  for (var i = 0; i < n; i++) { var s = S2.seats[i], d = (seed(s.id || i) * 0.5), k = ease((MK.t - 0.3 - d) / 1.1), cy = H.top - (H.top - H.bas) * k;
    var cache = HOOK[s.id] ? 0 : 1;
    q.setFromAxisAngle(V().set(1, 0, 0), -Math.min(1, (MK.t - d) / 0.35) * 1.2); p.set(s.x, H.top + 0.01, s.z + fz * 0.30); m4.compose(p, q, sc.set(1, 1, 1)); INS.door.setMatrixAt(i, m4);
    q.identity(); p.set(s.x, cy, s.z + fz * 0.34); m4.compose(p, q, sc.set(cache, cache, cache)); INS.cup.setMatrixAt(i, m4);
    var L = Math.max(0.01, H.top - cy); p.set(s.x, H.top - L / 2, s.z + fz * 0.34); m4.compose(p, q, sc.set(cache, L, cache)); INS.tube.setMatrixAt(i, m4); }
  INS.door.instanceMatrix.needsUpdate = INS.cup.instanceMatrix.needsUpdate = INS.tube.instanceMatrix.needsUpdate = true;
  passagers(S2, H);
}
/* 21/12/2026 (auteur : formes réalistes) : coque bucco-nasale arrondie (profil de révolution), embout de raccord, sac réservoir
   transparent et élastique, au lieu d'un simple cylindre [formes ESTIMÉ d'après les masques passagers publics]. */
function coqueG(){ var P = [], i; for (i = 0; i <= 10; i++) { var t = i / 10, r = 0.018 + 0.034 * Math.sin(t * Math.PI / 2), y = -0.036 + 0.072 * (1 - Math.cos(t * Math.PI / 2)); P.push(new THREE.Vector2(r, y)); }
  P.push(new THREE.Vector2(0.054, 0.04)); var g = new THREE.LatheGeometry(P, 22); g.rotateX(-Math.PI / 2); return g; }
function masque3D(){ var cup = new THREE.Mesh(coqueG(), new THREE.MeshLambertMaterial({ color: JAUNE, side: THREE.DoubleSide }));
  var emb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.02, 10), new THREE.MeshLambertMaterial({ color: 0xd9a81f })); emb.rotation.x = Math.PI / 2; emb.position.z = -0.045; cup.add(emb);
  var sac = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshLambertMaterial({ color: 0xcfe9d8, transparent: true, opacity: 0.45, depthWrite: false })); sac.scale.set(0.03, 0.06, 0.02); sac.position.set(0, -0.08, -0.05); cup.add(sac);
  var el = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.0025, 4, 24, Math.PI), new THREE.MeshLambertMaterial({ color: 0x1d1d1d })); el.rotation.y = Math.PI / 2; el.position.z = 0.03; cup.add(el);
  return cup; }
function construire(S2){ var n = S2.seats.length; G = new THREE.Group(); G.name = 'masques-oxygene'; S2.g.add(G);
  var cupG = coqueG();
  var tubeG = new THREE.CylinderGeometry(0.004, 0.004, 1, 6); tubeG.translate(0, 0, 0);
  var doorG = new THREE.BoxGeometry(0.22, 0.012, 0.10); doorG.translate(0, 0, 0.05);
  function inst(g, m){ var x = new THREE.InstancedMesh(g, m, n); x.frustumCulled = false; G.add(x); return x; }
  INS = { cup: inst(cupG, new THREE.MeshLambertMaterial({ color: JAUNE, side: THREE.DoubleSide })), tube: inst(tubeG, new THREE.MeshBasicMaterial({ color: TUBE, transparent: true, opacity: 0.55, depthWrite: false })), door: inst(doorG, new THREE.MeshLambertMaterial({ color: 0xcfd5db })) };
  MK.nMasques = n; }

/* ---------- passagers articulés : saisir, tirer, poser, tenir ---------- */
function os(h, re){ var b = null; h.obj.traverse(function(o){ if (!b && o.isBone && re.test(o.name)) b = o; }); return b; }
function visage(h){ var t = h._tete || (h._tete = os(h, /^head$/i)); if (!t) return null; var c = t.getWorldPosition(V()), f = V().set(0, 0, 1).applyQuaternion(h.obj.getWorldQuaternion(new THREE.Quaternion())); f.y = 0; f.normalize(); return { p: c.clone().addScaledVector(f, 0.105).add(V().set(0, -0.05, 0)), f: f, tete: t }; }
function enfant(p){ return p && p.k && p.k.charAt(0) === 'c'; }
function passagers(S2, H){ var CB = window.__PS_CAB2__, list = CB.list || [], par = {}; list.forEach(function(p){ par[p.id] = p; });
  Object.keys(HOOK).forEach(function(id){ if (!CB.art[id] || CB.art[id] !== HOOK[id].h) { var k = HOOK[id]; if (k.cup.parent) k.cup.parent.remove(k.cup); if (k.tube.parent) k.tube.parent.remove(k.tube); delete HOOK[id]; } });
  Object.keys(CB.art).forEach(function(id){ var h = CB.art[id], p = par[id]; if (!p || HOOK[id]) return;
    var cup = masque3D();
    var tube = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), new THREE.MeshBasicMaterial({ color: TUBE, transparent: true, opacity: 0.55, depthWrite: false }));
    G.add(cup); G.add(tube); var st = MK.pax[id] || (MK.pax[id] = { ph: 'attente', d: 1.4 + seed(p.n + '|' + id) * 3.2, enfant: enfant(p), t: 0 });
    HOOK[id] = { h: h, p: p, cup: cup, tube: tube, st: st }; });
  var adultes = Object.keys(HOOK).map(function(id){ return HOOK[id]; }).filter(function(k){ return !k.st.enfant; });
  Object.keys(HOOK).forEach(function(id){ var k = HOOK[id], h = k.h, p = k.p, st = k.st, s = p.s, fz = FL ? FL.z : -1, base = V().set(s.x, H.top, s.z + fz * 0.34), hang = V().set(s.x, H.bas, s.z + fz * 0.34);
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
    if (acteur) { if (ph === 'saisir' || ph === 'tirer') { acteur.targets = Object.assign({}, acteur.targets || {}); acteur.targets.arm_r = (function(c){ return function(){ return c; }; })(cupW.clone()); if (st.enfant) acteur._aide = id; }
      else if (ph === 'ajuster') { var g2 = V0.p.clone().addScaledVector(V0.f, 0.05), dx = V().crossVectors(V0.f, V().set(0, 1, 0)).normalize(); acteur.targets = { arm_r: (function(c){ return function(){ return c; }; })(g2.clone().addScaledVector(dx, -0.07)), arm_l: (function(c){ return function(){ return c; }; })(g2.clone().addScaledVector(dx, 0.07)) }; }
      else if (ph === 'porte' && (!st.enfant ? acteur.targets && !acteur._aide : acteur._aide === id)) { acteur.targets = null; acteur._aide = null; } }
    /* masque : tenu par la tête une fois posé ; sinon dans le repère de la cabine */
    if (ph === 'porte' || ph === 'ajuster') { if (k.cup.parent !== V0.tete) { V0.tete.attach(k.cup); k.cup.position.copy(V0.tete.worldToLocal(V0.p.clone())); k.cup.quaternion.copy(V0.tete.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromUnitVectors(V().set(0, 0, 1), V0.f))); } }
    else { if (k.cup.parent !== G) G.attach(k.cup); k.cup.position.copy(G.worldToLocal(cupW.clone())); k.cup.quaternion.copy(G.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromUnitVectors(V().set(0, 0, 1), V0.f))); }
    /* tuyau : du bloc de service au masque */
    var cw = k.cup.getWorldPosition(V()), bl = G.worldToLocal(base.clone()), cl = G.worldToLocal(cw.clone()), L = Math.max(0.01, bl.distanceTo(cl));
    k.tube.position.copy(bl).lerp(cl, 0.5); k.tube.scale.set(1, L, 1); k.tube.quaternion.setFromUnitVectors(V().set(0, 1, 0), V().copy(bl).sub(cl).normalize());
    k.cup.visible = k.tube.visible = MK.t > 0.3;
  });
}

/* ---------- poste de pilotage : masques de l'équipage ---------- */
var PM = [];
function retirerPoste(){ PM.forEach(function(m){ if (m.parent) m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); }); PM = []; }
function poste(){ var C = window.__PS_HUB__ && __PS_HUB__.crew, A = C && C.art; if (!MK.crew || !A) { if (PM.length && !MK.crew) retirerPoste(); return; }
  if (PM.length || MK.tCrew < 3) return;   /* masque à pose rapide : quelques secondes [ESTIMÉ] */
  ['cap', 'fo'].forEach(function(r){ var h = A[r]; if (!h || !h.obj) return; var V0 = visage(h); if (!V0) return;
    var m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.09, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0x2a2f36, side: THREE.DoubleSide })); m.geometry.rotateX(Math.PI / 2);
    V0.tete.add(m); m.position.copy(V0.tete.worldToLocal(V0.p.clone().addScaledVector(V0.f, 0.01))); m.quaternion.copy(V0.tete.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromUnitVectors(V().set(0, 0, 1), V0.f))); PM.push(m); });
  if (PM.length) note('Équipage : masques en place (' + PM.length + ')'); }

MK.remettre = remettre; MK.hooks = function(){ return HOOK; }; MK.etat = function(){ var n = 0, p = 0; Object.keys(MK.pax).forEach(function(id){ n++; if (MK.pax[id].ph === 'porte') p++; }); return { on: MK.on, cause: MK.cause, cabine: MK.cabine, t: +MK.t.toFixed(1), articules: n, portes: p, masques: MK.nMasques || 0, poste: PM.length, applicable: MK.applicable }; };
setInterval(tick, 50);
})();`;
