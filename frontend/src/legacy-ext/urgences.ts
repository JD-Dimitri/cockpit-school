/** URGENCES VISIBLES ET VÉCUES (auteur, 25/12/2026 11:59 : « quand on clique MAYDAY on doit voir que chaque situation est implémentée ; si feu de moteur, voir le feu
 *  dans le moteur en vue extérieure et, de l'intérieur de la cabine, côté moteur en feu ; on adapte chaque réaction, gens et émotions »).
 *  - Choisir un motif MAYDAY / PAN PAN déclenche la vraie panne du simulateur quand elle existe, sinon un état propre à l'appareil.
 *  - Une panne déclenchée autrement (instructeur, scénario) produit les mêmes effets.
 *  - Dehors : flammes et fumée au moteur concerné. Dans la cabine : aile et nacelles réelles du modèle, flammes et lueur du bon côté.
 *  - Passagers : chacun réagit selon son caractère (regarde, main à la bouche, se crispe, joint les mains, rassure). Les modèles n'ont ni bouche ni paupières
 *    mobiles : l'émotion passe par la tête, les mains, le tremblement et la parole, pas par le visage.
 *  Durées, tailles de flamme et densités de fumée : [ESTIMÉ], pédagogiques. */
export const URGENCES_EXT = String.raw`(function(){
if (window.__PS_URG__ || typeof THREE === 'undefined') return;
var T = THREE, U = window.__PS_URG__ = { e: {}, err: '', tour: 0, vus: {} }, V = function(){ return new T.Vector3(); }, rnd = Math.random;
function vol(){ return typeof S !== 'undefined' && MI && !S.onGround; }
function deux(){ return A.kind === 'fw' ? ACK !== 'c172' && ACK !== 'rafale' || ACK === 'rafale' : ACK === 's76'; }
/* ---------- 1. du motif choisi à la situation réelle ---------- */
function panne(id){ var f = FAILS.filter(function(x){ return x.id === id; })[0]; if (!f || typeof failAvail === 'function' && !failAvail(f)) return false; failSet(id, true); return !!FAIL[id]; }
function propre(k, x){ if (!U.e[k]) U.e[k] = Object.assign({ k: k, t0: performance.now(), propre: 1 }, x || {}); }
/* côté du feu : celui que l'on regarde en cabine, sinon gauche */
function coteFeu(){ try { if (view === 'cab') { var x = window.__PS_AMEN__ && __PS_AMEN__.x; if (x == null) x = CABIN.cam().x; if (x > 0.05) return 1; } } catch (e) {} return 0; }
U.declarer = function(e){ if (!vol()) return false; var m = e[1], i = coteFeu(), n0 = ATC.q.length, ok = false;
  if (/fire/.test(m)) { if (!panne(i ? 'fire2' : 'fire1')) propre('feu', { i: deux() ? i : 0 }); ok = true; tick(); var Mf = moteurs()[U.e.feu ? U.e.feu.i : 0]; if (Mf && Math.abs(Mf.x) > 0.8) setTimeout(function(){ flash(AL() ? 'Feu visible de l\'extérieur et par les hublots de ' + (Mf.x > 0 ? 'droite' : 'gauche') : 'Feu au moteur ' + (Mf.x > 0 ? 'droit' : 'gauche') + ' : visible de l\'extérieur', 'am'); }, 2600); }
  else if (/smoke/.test(m)) { if (!panne('avioSmk')) propre('fumee'); ok = true; }
  else if (/electrical/.test(m)) { if (!panne('gens')) { if (!panne('genGA0')) propre('elec'); else panne('genGA1'); } ok = true; }
  else if (/dual/.test(m)) { if (!panne('dualEng')) { propre('double'); FAIL.dead1 = FAIL.dead2 = true; } ok = true; }
  else if (/engine failure/.test(m)) { panne('engC') || panne('engH') || propre('panne', { i: 0 }); ok = true; }
  else if (/one engine/.test(m)) { panne(i ? 'eng2' : 'eng1') || panne('engH2') || propre('panne', { i: i }); ok = true; }
  else if (/medical/.test(m)) { propre('medical'); ok = true; }
  else if (/fuel leak/.test(m)) { if (!panne('fuelLeak')) propre('fuite', { i: 0 }); ok = true; }
  else if (/rough/.test(m)) { propre('rugueux', { i: 0 }); ok = true; }
  U.dernier = m; tick(); return ok && ATC.q.length > n0;   /* vrai : le message d'urgence est déjà prêt (la panne l'a préparé) */ };
U.fin = function(){ var L = U.e; U.e = {}; if (L.double && L.double.propre) { delete FAIL.dead1; delete FAIL.dead2; S.eng[0] = S.eng[1] = true; } nettoyer(); };
/* ---------- 2. état : pannes du simulateur + états propres ---------- */
var LIEN = [['feu', function(){ return FAIL.fire1 ? 0 : FAIL.fire2 ? 1 : -1; }], ['double', function(){ return FAIL.dualEng || FAIL.birds ? 0 : -1; }], ['panne', function(){ return FAIL.eng1 || FAIL.engH || FAIL.engH2 || FAIL.engC ? 0 : FAIL.eng2 ? 1 : -1; }], ['fumee', function(){ return FAIL.avioSmk || FAIL.lavSmk || FAIL.cargoSmk ? 0 : -1; }], ['elec', function(){ return FAIL.gens || FAIL.gen1 && FAIL.gen2 || FAIL.genGA0 && (FAIL.genGA1 || !deux()) ? 0 : -1; }], ['fuite', function(){ return FAIL.fuelLeak ? 0 : -1; }], ['depress', function(){ return FAIL.depress ? 0 : -1; }]];
function eteint(e){ return e.i ? SYS.fire2 && (SYS.ag21 || SYS.ag22) : SYS.fire1 && (SYS.ag11 || SYS.ag12); }
function tick(){ if (!MI) { U.e = {}; return; } var n = performance.now(), g = Math.max(1, typeof rate !== 'undefined' ? rate : 1);
  LIEN.forEach(function(q){ var i = q[1](), e = U.e[q[0]]; if (i >= 0) { if (!e || false) U.e[q[0]] = { k: q[0], i: i, t0: n }; } else if (e && !e.propre) { if (q[0] === 'feu' && !e.fume) { e.fume = n; e.propre = 1; } else delete U.e[q[0]]; } });
  var f = U.e.feu; if (f) { if (!f.fume && (f.propre ? n - f.t0 > 45000 / Math.sqrt(g) : eteint(f))) { f.fume = n; if (f.propre && !paused) { flash('Feu éteint : moteur ' + (deux() ? f.i + 1 + ' ' : '') + 'coupé', 'am'); apresFeu(f); } } if (f.fume && n - f.fume > 25000) delete U.e.feu; }
  if (U.e.fumee && U.e.fumee.propre && n - U.e.fumee.t0 > 90000) delete U.e.fumee; if (S.onGround && S.V < 1) { ['rugueux', 'fuite', 'elec'].forEach(function(k){ if (U.e[k] && U.e[k].propre) delete U.e[k]; }); }
  if (U.e.fuite && U.e.fuite.propre && S.fuel > 5 && !paused) S.fuel -= S.fuel * 0.00015 * g; }
/* moteur en feu puis coupé : la suite est celle d'une panne de ce moteur, sans second message radio */
function apresFeu(f){ var id = ACK === 'c172' ? 'engC' : A.kind === 'rw' ? (deux() ? 'engH2' : 'engH') : f.i ? 'eng2' : 'eng1', d = FAILS.filter(function(x){ return x.id === id; })[0]; if (!d || S.onGround) return; var a = d.atc; d.atc = null; try { failSet(id, true); } finally { d.atc = a; } }
U.actif = function(k){ return !!U.e[k]; };
/* clé de dialogue (reactions.ts) */
var CLE = { fire1: 'feu', fire2: 'feu', apuFire: 'feu', eng1: 'panne', eng2: 'panne', engH: 'panne', engH2: 'panne', engC: 'panne', dualEng: 'double', birds: 'double', avioSmk: 'fumee', lavSmk: 'fumee', cargoSmk: 'fumee', gens: 'elec', gen1: 0, gen2: 0, genGA0: 'elec', genGA1: 'elec', fuelLeak: 'fuite', depress: 'depress' };
U.cle = function(id){ return CLE[id] ? 'u:' + CLE[id] : null; };
U.cles = function(){ return Object.keys(U.e).filter(function(k){ return !(k === 'feu' && U.e[k].fume); }).map(function(k){ return 'u:' + k; }); };
/* ---------- 3. où sont les moteurs (repère de l'appareil : x droite, y haut, z arrière) ---------- */
var MOT = {}, box = new T.Box3(), box2 = new T.Box3();
function locale(o, out){ var inv = new T.Matrix4().copy(MODEL.matrixWorld).invert(), b = out || new T.Box3(), t = new T.Box3(); b.makeEmpty(); o.traverse(function(m){ if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); t.copy(m.geometry.boundingBox).applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)); b.union(t); }); return b; }
function moteurs(){ if (!MODEL) return []; var c = MOT[ACK]; if (c && c.m === MODEL.uuid) return c.L; MODEL.updateMatrixWorld(true); var L = [], F = MODEL.userData.fans || [], b;
  F.forEach(function(f){ var g = f.o.parent && f.o.parent !== MODEL ? f.o.parent : f.o; b = locale(g); if (b.isEmpty()) return; var r = Math.min(b.max.x - b.min.x, b.max.y - b.min.y) / 2, x = (b.min.x + b.max.x) / 2, y = b.min.y + r; if (ACK === 'c172') L[0] = { x: 0, y: y - 0.05, z: b.max.z + 0.55, r: 0.42, h: 0.3 }; else L[f.i] = { x: x, y: y, z: b.max.z - (b.max.z - b.min.z) * 0.22, r: Math.min(r, 1.9), g: g, av: b.min.z }; });
  if (!L.length) { b = locale(MODEL, box); var pal = MODEL.userData.blades, ray = new T.Raycaster(), top = function(x, z){ ray.camera = camera; ray.set(MODEL.localToWorld(new T.Vector3(x, b.max.y + 2, z)), new T.Vector3(0, -1, 0).transformDirection(MODEL.matrixWorld)); var h = ray.intersectObject(MODEL, true).filter(function(q){ var o = q.object; while (o) { if (o === pal) return false; o = o.parent; } return q.object.isMesh && !(q.object.material && q.object.material.transparent); }).map(function(q){ return MODEL.worldToLocal(q.point.clone()).y; }); var lim = pal ? MODEL.worldToLocal(pal.getWorldPosition(V())).y - 0.25 : 99; h = h.filter(function(y){ return y < lim; }); return h.length ? h[0] : (b.min.y + b.max.y) / 2; };
    if (A.kind === 'rw') { var mz = pal ? MODEL.worldToLocal(pal.getWorldPosition(V())).z : 0, zz = mz + (ACK === 'r44' ? 0.5 : 1.0); (ACK === 's76' ? [-0.45, 0.45] : [0]).forEach(function(x){ L.push({ x: x, y: top(x, zz) - 0.05, z: zz, r: ACK === 's76' ? 0.4 : 0.3, h: ACK === 's76' ? 0.24 : 0.1 }); }); }
    else { var zr = b.max.z - 0.5; [-0.42, 0.42].forEach(function(x){ L.push({ x: x, y: Math.min(top(x, zr - 0.8), 0.6) - 0.35, z: zr, r: 0.45 }); }); } }
  MOT[ACK] = { m: MODEL.uuid, L: L }; return L; }
U.moteurs = moteurs;
/* ---------- 4. flammes et fumée ---------- */
function toile(n, f){ var c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); return new T.CanvasTexture(c); }
var tFl = null, tFu = null, tLu = null;
function textures(){ if (tFl) return; tFl = toile(96, function(g, n){ for (var i = 0; i < 26; i++) { var a = rnd() * 6.28, d = rnd() * n * 0.2, x = n / 2 + Math.cos(a) * d, y = n / 2 + Math.sin(a) * d, r = n * (0.1 + rnd() * 0.18), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,236,150,.55)'); q.addColorStop(0.4, 'rgba(255,140,28,.38)'); q.addColorStop(1, 'rgba(200,30,0,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); } });
  tFu = toile(96, function(g, n){ for (var i = 0; i < 22; i++) { var a = rnd() * 6.28, d = rnd() * n * 0.24, x = n / 2 + Math.cos(a) * d, y = n / 2 + Math.sin(a) * d, r = n * (0.1 + rnd() * 0.16), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.26)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); } });
  tLu = toile(64, function(g, n){ var q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, 'rgba(255,150,60,1)'); q.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); }); }
function sprite(tx, col, add){ var s = new T.Sprite(new T.SpriteMaterial({ map: tx, color: col, transparent: true, opacity: 0, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.material.rotation = rnd() * 6.28; s.userData.a = rnd(); s.frustumCulled = false; return s; }
var G = null, FLA = [], FUM = [], LUE = null, BRU = [], AIL = null, AILk = '';
function construire(){ if (G) return; textures(); G = new T.Group(); G.name = 'urgences'; scene.add(G); for (var i = 0; i < 46; i++) { var u = sprite(tFu, 0x2a2826); FUM.push(u); G.add(u); } for (i = 0; i < 54; i++) { var s = sprite(tFl, 0xffffff, 1); FLA.push(s); G.add(s); } LUE = sprite(tLu, 0xffffff, 1); G.add(LUE); }
function nettoyer(){ if (G) { scene.remove(G); G.traverse(function(o){ if (o.material) o.material.dispose(); }); G = null; FLA = []; FUM = []; LUE = null; } brume(0); }
/* moteur en feu : flammes sortant de l'arrière et des jointures de la nacelle, couchées par le vent relatif ; fumée noire qui s'étire derrière */
function moteurFeu(M, dt, e, gaz){ var age = (performance.now() - e.t0) / 1000, vie = e.fume ? 0 : Math.min(1, age / 2.5), vent = Math.min(1, Math.abs(S.V || 0) / 60), coul = gaz ? 0xe8eef2 : 0x2a2826, nez = ACK === 'c172' && view !== 'ext', L = nez ? 0.35 : M.r * (2.2 + 3.4 * vent), av = M.av != null ? (M.z - M.av) * 0.45 : 0;
  FLA.forEach(function(s, j){ var u = s.userData; u.a += dt * (1.5 + (j % 5) * 0.22); if (u.a >= 1) { u.a %= 1; u.d = rnd(); if (av && j % 2) { var an = rnd() * 6.28; u.x = Math.cos(an) * 1.05; u.y = Math.sin(an) * 0.95; u.z0 = -av * (0.15 + 1.1 * rnd()); } else { u.x = (rnd() - 0.5) * 1.3; u.y = (rnd() - 0.35) * 1.1; u.z0 = 0; } } if (u.x == null) { u.x = u.y = 0; u.d = 0.5; u.z0 = 0; } var a = u.a, r = M.r * (0.75 + 0.6 * u.d) * (1 - 0.55 * a); s.position.set(M.x + u.x * M.r * (1 - 0.4 * a), M.y + (M.h || 0) + u.y * M.r + a * M.r * (1 - vent) * 2.2 + a * (nez ? 1.3 : 0.25) * M.r, M.z + u.z0 + a * L); s.scale.set(r * 1.7, r * 1.7, 1); s.material.opacity = gaz ? 0 : vie * Math.min(1, a * 7) * (1 - a) * (0.85 + 0.15 * Math.sin(u.d * 40 + age * 23)); s.material.rotation += dt * (u.d - 0.5) * 4; s.visible = s.material.opacity > 0.01; });
  var dens = e.fume ? Math.max(0, 1 - (performance.now() - e.fume) / 25000) : gaz ? 0.55 : Math.min(1, age / 4); FUM.forEach(function(s, j){ var u = s.userData; u.a += dt * (0.32 + 0.3 * vent); if (u.a >= 1) { u.a %= 1; u.x = rnd() - 0.5; u.y = rnd() - 0.5; } if (u.x == null) { u.x = rnd() - 0.5; u.y = rnd() - 0.5; } var a = u.a, D = nez ? 0.3 : M.r * (6 + 26 * vent), r = M.r * (nez ? 0.5 : 1) * (0.7 + (gaz ? 1.4 : 3.6) * a); s.material.color.setHex(coul); s.position.set(M.x + u.x * r * 0.7, M.y + (M.h || 0) + u.y * r * 0.5 + a * M.r * (1.2 + 7 * (1 - vent) + (nez ? 2.4 : 0)), M.z + (nez ? 0 : M.r * 0.5) + a * D); s.scale.set(r * 1.7, r * 1.7, 1); s.material.opacity = dens * (gaz ? 0.4 : 0.72) * Math.min(1, a * 5) * (1 - a); s.visible = s.material.opacity > 0.01; });
  LUE.position.set(M.x, M.y + (M.h || 0), M.z); var l = M.r * (5 + 0.8 * Math.sin(age * 17) + 0.6 * Math.sin(age * 31)); if (nez) l *= 0.35; LUE.scale.set(l, l, 1); LUE.material.opacity = gaz ? 0 : vie * 0.5; LUE.visible = LUE.material.opacity > 0.01; }
/* ---------- 5. aile et nacelles vues par les hublots : pièces du modèle extérieur situées hors du fuselage ---------- */
function ailes(){ var vue = view === 'cab' && !(window.__PS_INT__ && __PS_INT__.on); if (!vue || !MODEL || A.kind !== 'fw' || ACK === 'rafale') { if (AIL) AIL.visible = false; return; } var k = ACK + MODEL.uuid; if (AILk !== k) { AILk = k; if (AIL) scene.remove(AIL); AIL = new T.Group(); AIL.name = 'ailes-cabine'; scene.add(AIL); MODEL.updateMatrixWorld(true); var inv = new T.Matrix4().copy(MODEL.matrixWorld).invert(), tot = locale(MODEL, box), R = { a320: 2.05, b777: 3.2, a350: 3.05, a330: 2.9, lj60: 1.0, c172: 0.62 }[ACK] || 2, n = 0;
      MODEL.traverse(function(m){ if (!m.isMesh || !m.visible || m.isSkinnedMesh || m.material && m.material.transparent) return; var b = locale(m, box2); if (b.isEmpty()) return; var X = Math.max(Math.abs(b.min.x), Math.abs(b.max.x)); if (X < R * 1.35 || b.max.y > 2.5 && b.min.z > tot.max.z * 0.55) return; var q = m.clone(false); q.matrixAutoUpdate = false; q.matrix.multiplyMatrices(inv, m.matrixWorld); q.userData = {}; q.onBeforeRender = function(){}; AIL.add(q); n++; }); U.nAiles = n; }
  AIL.visible = true; }
/* ---------- 6. fumée dans l'appareil, lumière de secours ---------- */
var VOI = null; function brume(k){ if (!k) { if (VOI) VOI.visible = false; return; } textures(); if (!VOI) { VOI = new T.Group(); scene.add(VOI); for (var i = 0; i < 20; i++) { var s = sprite(tFu, 0x8d8983); s.material.depthTest = false; s.renderOrder = 60; s.userData = { x: rnd() * 2 - 1, y: rnd(), z: 0.5 + rnd() * 2.4, v: 0.05 + rnd() * 0.12 }; VOI.add(s); } } VOI.visible = true; VOI.position.copy(camera.position); VOI.quaternion.copy(qAtt); }
function fumeeCabine(dt, dens){ brume(1); VOI.children.forEach(function(s){ var u = s.userData; u.y += dt * u.v; u.x += dt * 0.03; if (u.y > 1) { u.y = 0; u.x = rnd() * 2 - 1; } s.position.set(u.x * 1.3, -0.75 + u.y * 1.5, -u.z); var r = 0.8 + u.z * 0.5; s.scale.set(r, r, 1); s.material.rotation += dt * 0.12; s.material.opacity = dens * 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, u.y))); }); }
var NUIT = null; function secours(on){ if (!on) { if (NUIT) NUIT.style.display = 'none'; return; } if (!NUIT) { NUIT = document.createElement('div'); NUIT.id = 'ps-secours'; NUIT.style.cssText = 'position:fixed;inset:0;z-index:3;pointer-events:none;background:radial-gradient(ellipse at 50% 100%,rgba(255,214,120,.10),rgba(4,8,16,.52) 62%)'; document.body.appendChild(NUIT); } NUIT.style.display = ''; }
/* ---------- 7. boucle d'image ---------- */
var last = performance.now(), sec = 0; function frame(){ requestAnimationFrame(frame); var n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; try { if (typeof MI === 'undefined' || !MI) { if (G) nettoyer(); if (AIL) AIL.visible = false; secours(0); return; } if (n - sec > 300) { sec = n; tick(); ailes(); }
    var pause = typeof paused !== 'undefined' && paused, d = pause ? 0 : dt, cab = view === 'cab' && !(window.__PS_INT__ && __PS_INT__.on), dehors = view === 'ext', f = U.e.feu, fl = U.e.fuite, e = f || fl, dedans = cab || view === 'ck';
    if (AIL && AIL.visible) { AIL.quaternion.copy(qAtt); AIL.position.set(0, A.yOff, 0).applyQuaternion(qAtt); }
    if (e && (dehors || dedans && A.kind === 'fw' && ACK !== 'rafale')) { construire(); G.visible = true; G.quaternion.copy(qAtt); if (dehors) G.position.set(0, A.yOff, 0); else G.position.set(0, A.yOff, 0).applyQuaternion(qAtt); var L = moteurs(), M = L[Math.min(e.i || 0, L.length - 1)]; if (M) moteurFeu(M, d, e, !f); } else if (G) G.visible = false;
    var fu = U.e.fumee, dens = fu ? Math.min(1, (n - fu.t0) / 9000) : 0; if (dens && dedans) fumeeCabine(d, dens * (view === 'ck' && !FAIL.lavSmk || cab ? 1 : 0.4)); else brume(0);
    secours(!!(U.e.elec && dedans)); U.vu = { feuDehors: !!(f && dehors && G && G.visible), feuCabine: !!(f && cab && G && G.visible), fumee: !!(dens && dedans), secours: !!(U.e.elec && dedans) };
    if (U.e.rugueux && !pause && dedans) { camera.position.x += Math.sin(n * 0.09) * 0.0022; camera.position.y += Math.sin(n * 0.13) * 0.003; } } catch (x) { U.err = String(x && x.stack || x); } }
frame();
/* ---------- 8. passagers : une attitude par personne ---------- */
function graine(t){ var x = 7; t = String(t); for (var i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) % 100003; return x / 100003; }
var qa = new T.Quaternion(), qb = new T.Quaternion(), ax = V(), hp = V(), fw = V(), lt = V(), UP = V();
function tourner(b, axe, ang){ b.parent.getWorldQuaternion(qa); ax.copy(axe).applyQuaternion(qa.invert()).normalize(); b.quaternion.premultiply(qb.setFromAxisAngle(ax, ang)); b.updateMatrixWorld(true); }
function os(h){ if (h.uB) return h.uB; var n = null, t = null; h.obj.traverse(function(o){ if (o.isBone) { if (o.name === 'neck_01') n = o; else if (o.name === 'Head') t = o; } }); return (h.uB = n && t ? { n: n, t: t } : { nul: 1 }); }
U.pre = function(h){ if (h.uQ) { h.uB.n.quaternion.copy(h.uQ[0]); h.uB.t.quaternion.copy(h.uQ[1]); h.uQ = null; } };
var HUMEUR = { feu: ['regarde', 'bouche', 'crispe', 'rassure', 'prie', 'regarde'], double: ['crispe', 'bouche', 'prie', 'rassure', 'crispe'], panne: ['regarde', 'crispe', 'calme', 'rassure', 'bouche'], fumee: ['nez', 'nez', 'crispe', 'nez', 'rassure'], elec: ['calme', 'crispe', 'rassure', 'calme'], fuite: ['regarde', 'calme', 'calme', 'crispe'], rugueux: ['crispe', 'regarde', 'calme'], medical: ['regarde', 'bouche', 'calme', 'calme'] };
var RANG = ['feu', 'fumee', 'double', 'medical', 'panne', 'elec', 'rugueux', 'fuite'];
U.humeur = function(id, k){ var L = HUMEUR[k]; return L ? L[Math.floor(graine(id + k) * L.length) % L.length] : null; };
function fixe(v){ var c = v.clone(); return function(){ return c; }; }
U.frame = function(h, dt){ try { var CB = window.__PS_CAB2__, ark = CB && CB.art; if (!ark) return; var id = h.uId; if (id == null || ark[id] !== h) { id = null; for (var q in ark) if (ark[q] === h) { id = q; break; } h.uId = id; } var k = null; if (id != null) for (var i = 0; i < RANG.length; i++) if (U.e[RANG[i]] && !U.e[RANG[i]].fume) { k = RANG[i]; break; }
  h.uw = (h.uw || 0) + ((k ? 1 : 0) - (h.uw || 0)) * (1 - Math.exp(-3 * (dt || 0.016))); if (k) h.uk = k; if (h.uw < 0.02 || id == null) { if (h.uT) { if (h.targets === h.uT) h.targets = null; h.uT = null; } return; } var B = os(h); if (B.nul || !B.n.parent) return; var g = graine(id), hu = U.humeur(id, h.uk), w = h.uw, e = U.e[h.uk], n = performance.now() / 1000; U.vus[id] = hu;
  if (k && n * 1000 - e.t0 < 400 + g * 1800) return;   /* chacun s'en rend compte à son tour */
  fw.set(0, 0, 1).transformDirection(h.obj.matrixWorld); lt.set(1, 0, 0).transformDirection(h.obj.matrixWorld); UP.set(0, 1, 0).transformDirection(h.obj.matrixWorld);
  h.uQ = [B.n.quaternion.clone(), B.t.quaternion.clone()]; var yaw = 0, pit = 0, trem = hu === 'calme' || hu === 'rassure' ? 0 : 0.012;
  if (k) { if (h.uk === 'feu' || h.uk === 'fuite' || h.uk === 'panne') { var M = moteurs()[Math.min(e.i || 0, 1)], cote = M && M.x > 0.1 ? 1 : -1; B.t.getWorldPosition(hp); var de = new T.Vector3(M ? M.x : cote * 5, M ? M.y + A.yOff : 0, M ? M.z : 0).applyQuaternion(qAtt).sub(hp), dv = de.dot(fw), dl = de.dot(lt); yaw = Math.max(-1.15, Math.min(1.15, Math.atan2(dl, dv))) * (hu === 'regarde' ? 1 : hu === 'prie' ? 0 : 0.75 * (Math.sin(n * 0.5 + g * 9) > -0.3 ? 1 : 0.1)); } else if (h.uk === 'medical') yaw = Math.sin(n * 0.35 + g * 6) * 0.6; else yaw = Math.sin(n * 0.6 + g * 6) * 0.45;
    if (hu === 'prie') pit = 0.42; else if (hu === 'crispe') pit = 0.12; else if (h.uk === 'medical' && U.malade(id)) { pit = 0.75; yaw = 0.25; } }
  h.uy = (h.uy || 0) + (yaw - (h.uy || 0)) * Math.min(1, 3.2 * (dt || 0.016)); h.up = (h.up || 0) + (pit - (h.up || 0)) * Math.min(1, 3 * (dt || 0.016)); var tr = trem * w * Math.sin(n * 41 + g * 50);
  tourner(B.n, UP, h.uy * 0.45); tourner(B.t, UP, h.uy * 0.55 + tr); tourner(B.t, lt, h.up * w + tr * 0.6);
  var occupe = h.targets && h.targets !== h.uT || window.__PS_MASK__ && __PS_MASK__.on || U.e.depress; if (occupe || !k) { if (h.uT && h.targets === h.uT) h.targets = null; h.uT = null; return; }
  B.t.getWorldPosition(hp); var s = h.uS || (h.uS = h.obj.getWorldScale(V()).y || 1), P = function(l, u, f){ return hp.clone().addScaledVector(lt, l * s).addScaledVector(UP, u * s).addScaledVector(fw, f * s); }, Tg = null;
  if (hu === 'bouche' || hu === 'nez') Tg = { arm_r: fixe(P(-0.015, 0.02, 0.145)) }; else if (hu === 'prie') Tg = { arm_r: fixe(P(-0.022, -0.27, 0.25)), arm_l: fixe(P(0.022, -0.27, 0.25)) }; else if (hu === 'regarde' && Math.sin(n * 0.4 + g * 11) > 0.25 && Math.abs(h.uy) > 0.35) Tg = h.uy > 0 ? { arm_l: fixe(P(0.34, -0.12, 0.3)) } : { arm_r: fixe(P(-0.34, -0.12, 0.3)) };
  h.uT = Tg; h.targets = Tg; } catch (x) { U.err = String(x && x.stack || x); } };
/* malaise à bord : un voyageur, toujours le même, assis près de l'observateur */
U.malade = function(id){ var e = U.e.medical; if (!e) return false; if (e.id == null) { var L = Object.keys(__PS_CAB2__.art); e.id = L[Math.floor(graine(ACK) * L.length)]; } return e.id === id; };
/* ---------- 9. paroles des voyageurs : plusieurs échanges, à tour de rôle ---------- */
var PAROLE = {
 feu: [['Regardez ! Il y a des flammes au moteur !', 'Ne criez pas, l\'équipage l\'a vu. Ils savent l\'éteindre.'], ['Maman, pourquoi ça brûle dehors ?', 'Donne-moi la main, je reste avec toi. Les pilotes s\'en occupent.'], ['Mes mains tremblent, je n\'arrive pas à les arrêter.', 'Respirez avec moi, lentement. L\'avion vole avec l\'autre moteur.'], ['Je préviens l\'hôtesse : feu côté {cote}.', 'Oui, dites-lui bien quel moteur.']],
 fumee: [['Ça sent le brûlé, vous sentez ?', 'Oui. Couvrez votre nez et penchez-vous.'], ['J\'ai du mal à respirer.', 'Gardez la tête basse, l\'air y est meilleur. Je fais signe à l\'équipage.'], ['On voit de moins en moins bien !', 'Restez assis. Repérez l\'issue la plus proche.']],
 'double': [['On n\'entend plus les moteurs…', 'Il plane. Attachez votre ceinture bien serrée.'], ['On descend, là ?', 'Oui. Écoutez les consignes, et mettez-vous en position quand on vous le dira.'], ['J\'ai peur.', 'Moi aussi. Tenez ma main.']],
 panne: [['Le bruit a changé de ce côté.', 'Un moteur est arrêté, je crois. Il en reste un, il est fait pour ça.'], ['On va pouvoir se poser ?', 'Oui, les pilotes s\'entraînent à cela tous les six mois.'], ['L\'avion penche un peu, non ?', 'C\'est normal, ils compensent.']],
 elec: [['Les lumières se sont éteintes !', 'Il reste l\'éclairage de secours. Restons assis.'], ['Mon écran est mort.', 'Tout ce qui n\'est pas utile est coupé, c\'est voulu.']],
 medical: [['Ce monsieur ne va pas bien, appelez quelqu\'un !', 'J\'ai sonné, l\'hôtesse arrive avec la trousse.'], ['Je suis infirmière, laissez-moi passer.', 'Bien sûr, je me lève.'], ['Est-ce qu\'il respire ?', 'Oui, il respire. Laissons-leur de la place.']],
 fuite: [['Il y a une traînée blanche derrière l\'aile.', 'Signalez-le à l\'équipage, ils préfèrent le savoir.'], ['C\'est de la vapeur ?', 'Peut-être du carburant. L\'hôtesse prévient le poste.']],
 rugueux: [['Ça vibre, c\'est normal ?', 'Non, pas à ce point. On va se poser.'], ['Le moteur tousse !', 'Je surveille la pression d\'huile et je reste près d\'un champ.']],
 depress: [['Les masques sont tombés !', 'Mettez le vôtre d\'abord, puis aidez votre voisin.'], ['Mes oreilles me font mal !', 'Avalez, l\'avion descend vite, c\'est voulu.']] };
U.PAROLE = PAROLE;
U.parole = function(){ if (S.onGround) return null; var k = null; ['depress'].concat(RANG).forEach(function(q){ if (!k && U.e[q] && !U.e[q].fume) k = q; }); if (!k || !PAROLE[k]) return null; var L = PAROLE[k], l = L[U.tour++ % L.length], M = moteurs()[U.e[k].i || 0]; return l.map(function(t){ return t.replace('{cote}', M && M.x > 0.1 ? 'droit' : 'gauche'); }); };
var _sm = startMission; startMission = function(){ U.fin(); return _sm.apply(this, arguments); };
})();`;
