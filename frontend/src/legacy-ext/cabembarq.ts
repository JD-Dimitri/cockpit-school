/** Embarquement dans la cabine (demande de l'auteur, 17/12/2026 09:51) : « En mode PC, les personnages une fois entrés dans l'avion
 *  disparaissent. INCOHÉRENCE À CORRIGER. On doit voir les personnages entrer, placer leurs valises et s'asseoir. Chaque personnage doit
 *  avoir un mouvement unique, comme de vrais personnages, de vraies réactions. »
 *
 *  Au seuil de la porte, le personnage de la passerelle (même corps, même valise) passe dans la cabine :
 *   1. il entre, traverse l'office jusqu'à l'allée (la plus proche de son siège sur les gros porteurs) et la remonte ;
 *   2. il fait la queue : il s'arrête derrière la personne qui range sa valise, attend à sa manière (regarde autour de lui, téléphone,
 *      bras croisés), hésite parfois à sa rangée en cherchant le numéro ;
 *   3. il soulève sa valise dans le coffre à bagages au-dessus de sa rangée (geste « attraper »), la valise y reste ;
 *   4. il se glisse vers son siège, se tourne vers l'avant et s'assoit (geste « s'asseoir ») ; il devient alors un passager assis.
 *  Chaque personne a son tempérament, tiré de son nom : vitesse de marche, rythme des gestes, façon d'attendre, temps pour ranger
 *  la valise, hésitation, salut de tête à l'équipage. Équipage : les pilotes vont au poste, les PNC à l'office avant.
 *  Pendant l'embarquement, seuls les passagers déjà assis sont à leur place (avant, tous étaient assis d'avance), et la cabine est
 *  montrée aussi depuis l'extérieur (on les voit par la porte, les hublots et la passerelle vitrée). [SIMULÉ] */
export const CABEMBARQ_EXT = String.raw`(function(){
if (window.__PS_BOARDING__ || typeof THREE === 'undefined' || !window.CABIN) return;
var T = THREE, BD = window.__PS_BOARDING__ = { st: {}, active: false, t0: 0, W: [], seated: 0, err: '', dirty: false };
function norm(s){ return String(s || '').toUpperCase().replace(/\s/g, ''); }
function hash(t){ var h = 7; t = String(t || ''); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 100003; return h / 100003; }
function rnd(seed, k){ var x = Math.sin(seed * 9301 + k * 49297) * 233280; return x - Math.floor(x); }
BD.hidden = function(id){ return BD.active && BD.st[norm(id)] && BD.st[norm(id)] !== 'assis'; };

/* l'embarquement commence : tous les passagers de la liste sont « dehors » */
function hookBoard(){ var BR = window.__PS_BRIDGE__; if (!BR || BR.board.__psc) return; var b0 = BR.board, r0 = BR.replay;
  function start(k, L){ if (k === 'crew' || !L || !L.length) return; BD.st = {}; L.forEach(function(p){ if (p.s) BD.st[norm(p.s)] = 'dehors'; }); BD.active = true; BD.t0 = performance.now(); BD.dirty = true; clearW(); }
  BR.board = function(k, L){ try { start(k, L); } catch (e) {} return b0.apply(this, arguments); }; BR.board.__psc = 1;
  if (r0) BR.replay = function(k, L){ try { start(k, L); } catch (e) {} return r0.apply(this, arguments); }; }
setInterval(hookBoard, 800); hookBoard();

/* ---------- cabine : sièges, allées, plancher ---------- */
function cab(){ var CB = window.__PS_CAB2__, C = CABIN.cam && CABIN.cam(); if (!CB || !CB.seats || CB.seats.k !== ACK || !C) { try { CABIN.build(ACK); } catch (e) {} CB = window.__PS_CAB2__; C = CABIN.cam && CABIN.cam(); }
  if (!CB || !CB.seats || !C) return null; var S2 = CB.seats; if (!S2.aisles) { var xs = []; S2.seats.forEach(function(s){ if (s.cls !== 'CREW' && xs.every(function(x){ return Math.abs(x - s.x) > 0.2; })) xs.push(s.x); }); xs.sort(function(a, b){ return a - b; });
    var ai = []; for (var i = 0; i < xs.length - 1; i++) if (xs[i + 1] - xs[i] > 0.62) ai.push((xs[i] + xs[i + 1]) / 2); if (!ai.length) ai.push(C.x || 0); S2.aisles = ai; S2.byId = {}; S2.seats.forEach(function(s){ if (s.id) S2.byId[norm(s.id)] = s; }); }
  return { S2: S2, C: C, CB: CB }; }

/* ---------- passage de relais depuis la passerelle ---------- */
var _v = new T.Vector3(), _up = new T.Vector3(0, 1, 0);
window.__PS_CABIN_IN__ = function(w, from){ try { var K = cab(); if (!K || !w.g) return false; var p = w.p || {}, g = K.S2.g, seat = K.S2.byId[norm(p.s)], crew = !!w.crew;
    if (!crew && !seat) return false;
    g.updateMatrixWorld(true); w.g.updateMatrixWorld(true); g.attach(w.g); var x = w.g.position.x, z = w.g.position.z, fl = K.S2.floor, C0 = K.C, hw = (C0.w || 3.6) / 2;
    if (Math.abs(x) > hw + 1.2 || z < C0.zmin - 4 || z > C0.zmax + 4) { x = -hw + 0.25; z = C0.zmin + 0.15; }   /* passerelle pas encore recalée : seuil de la porte avant gauche */
    w.g.position.y = fl; w.g.rotation.set(0, w.g.rotation.y, 0);
    var sd = hash(String(p.n) + '|' + (p.s || '')), h = w.g.userData.h, bag = null; w.g.children.forEach(function(c){ if (c.userData.bag) bag = c; });
    var pers = { spd: 0.85 + rnd(sd, 1) * 0.6, ts: 0.85 + rnd(sd, 2) * 0.3, wait: ['Idle_Loop', 'Idle_LookAround_Loop', 'Idle_TalkingPhone_Loop', 'Idle_FoldArms_Loop'][Math.floor(rnd(sd, 3) * 4)], stow: 1.8 + rnd(sd, 4) * 2.6, hes: rnd(sd, 5) < 0.35, greet: rnd(sd, 6) < 0.55, sway: 0.02 + rnd(sd, 7) * 0.05, ph: rnd(sd, 8) * 6 };
    if (/enfant|CHD/i.test(p.n || '')) { pers.spd = 1.35; pers.stow = 0; }
    if (h && h.mixer) h.mixer.timeScale = pers.ts;
    var ai = K.S2.aisles, C = K.C, P = [[x, z]], zDoor = z, tgt = null, kind = 'pax';
    var front = Math.min(C.zmin, zDoor), xa;
    if (crew) { if (/Commandant|Copilote/.test(p.s || '')) { kind = 'pilote'; xa = ai[0]; P.push([xa, zDoor], [xa, front - 0.6]); } else { kind = 'pnc'; xa = (C.x != null ? C.x : ai[0]) + 0.85; P.push([xa, zDoor + 0.2]); } }
    else { xa = ai.reduce(function(a, b){ return Math.abs(b - seat.x) < Math.abs(a - seat.x) ? b : a; }, ai[0]); P.push([ai[0], zDoor]); if (Math.abs(xa - ai[0]) > 0.1) { var zx = Math.max(zDoor, front) + 0.6; P.push([ai[0], zx], [xa, zx]); } P.push([xa, seat.z]); tgt = seat; }
    BD.W.push({ w: w, g: w.g, h: h, bag: bag, P: P, i: 1, x: x, z: z, yaw: w.g.rotation.y, seat: tgt, id: norm(p.s), kind: kind, per: pers, ph: 'marche', t: 0, wait: 0, anim: '', name: p.n, xa: xa });
    if (!crew) BD.st[norm(p.s)] = 'cabine'; BD.dirty = true; return true; } catch (e) { BD.err = String(e && e.stack || e); return false; } };

/* ---------- animation ---------- */
function play(W, n, f){ if (W.anim === n || !W.h) return; W.h.play(n, f == null ? 0.25 : f); W.anim = n; }
function blocked(W, hx, hz){ for (var i = 0; i < BD.W.length; i++) { var o = BD.W[i]; if (o === W || o.ph === 'assis' || o.ph === 'assoit' || o.ph === 'glisse') continue; var dx = o.x - W.x, dz = o.z - W.z, a = dx * hx + dz * hz, l = Math.abs(-dx * hz + dz * hx); if (a > 0.05 && a < 0.85 && l < 0.4) return o; } return null; }
function bagHand(W){ var g = W.g, bag = W.bag; if (!bag || bag.parent !== g || !W.h) return; if (g.userData.hand === undefined) return; var hb = g.userData.hand; if (!hb) return; g.updateMatrixWorld(true);
  var H = g.worldToLocal(hb.getWorldPosition(_v.set(0, 0, 0))), L = 1.155, hy = Math.min(L * 0.92, Math.max(0.2, H.y - 0.02)), r = Math.sqrt(L * L - hy * hy), Wp = new T.Vector3(H.x + 0.07, 0, H.z - r), d = new T.Vector3(H.x - Wp.x, hy, H.z - Wp.z).normalize();
  bag.position.copy(Wp).add(new T.Vector3(0, 0, 0.08)); bag.quaternion.setFromUnitVectors(_up, d); }
var last = performance.now();
function tick(){ var now = performance.now(), Tt = Math.min(1, (now - last) / 1000); last = now; while (Tt > 0) { var dt = Math.min(0.05, Tt); Tt -= dt; tick1(dt, now); } }
function tick1(dt, now){ if (BD.dirty && !BD.W.length && now - (BD.rb || 0) > 900) { BD.dirty = false; BD.rb = now; try { if (__PS_CAB2__.rebuild) __PS_CAB2__.rebuild(); } catch (e) {} } if (!BD.W.length) return; var K = cab(); if (!K) return; var fl = K.S2.floor;
  BD.W = BD.W.filter(function(W){ var pr = W.per; W.t += dt;
    if (W.ph === 'marche') { var tg = W.P[W.i]; if (!tg) { W.ph = W.kind === 'pax' ? (pr.hes ? 'cherche' : (W.bag && pr.stow ? 'range' : 'glisse')) : 'fin'; W.t = 0; return true; }
      var dx = tg[0] - W.x, dz = tg[1] - W.z, d = Math.hypot(dx, dz); W.dz = Math.abs(dz) > 0.05 ? Math.sign(dz) : W.dz;
      var bl = d > 0.01 ? blocked(W, dx / d, dz / d) : null;
      if (bl) { W.wait += dt; play(W, W.wait > 1.5 ? pr.wait : 'Idle_Loop'); if (pr.greet && !W.greeted && W.wait > 0.5 && W.wait < 0.6) { /* coup d'œil au voisin */ } }
      else { W.wait = 0; var v = pr.spd * (W.i === 1 ? 0.8 : 1), st = Math.min(d, v * dt); if (d > 0.01) { W.x += dx / d * st; W.z += dz / d * st; W.yaw = Math.atan2(dx, dz); } play(W, 'Walk_Loop'); if (d < 0.02) W.i++; }
      /* salut de tête à l'équipage en entrant (une seule fois) */
      if (pr.greet && !W.greeted && W.i === 2 && W.t > 0.6) { W.greeted = 1; W.nod = 0.9; }
    } else if (W.ph === 'cherche') { play(W, 'Idle_LookAround_Loop'); if (W.t > 1.4) { W.ph = W.bag && pr.stow ? 'range' : 'glisse'; W.t = 0; } }
    else if (W.ph === 'range') { /* face au coffre à bagages, valise soulevée puis rangée */ var side = W.seat.x < W.x ? -1 : 1; W.yaw = side > 0 ? Math.PI / 2 : -Math.PI / 2; play(W, 'Interact', 0.2);
      if (!W.binT && W.t > 0.35) { W.binT = 1; var b = W.bag; if (b) { K.S2.g.attach(b); W.b0 = b.position.clone(); W.q0 = b.quaternion.clone(); } }
      if (W.binT && W.bag) { var u = Math.min(1, (W.t - 0.35) / Math.max(0.8, pr.stow - 0.6)), b = W.bag, half = K.C.w ? K.C.w / 2 : 1.8, bx = W.seat.x + Math.sign(W.seat.x - W.xa || side) * 0.25, bin = new T.Vector3(Math.max(-half + 0.45, Math.min(half - 0.45, bx)), fl + 1.86, W.seat.z), mid = new T.Vector3((W.b0.x + bin.x) / 2, fl + 2.1, (W.b0.z + bin.z) / 2);
        var a1 = W.b0.clone().lerp(mid, Math.min(1, u * 2)), a2 = mid.clone().lerp(bin, Math.max(0, u * 2 - 1)); b.position.copy(u < 0.5 ? a1 : a2); b.quaternion.copy(W.q0).slerp(new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)), u); }
      if (W.t > pr.stow) { W.ph = 'glisse'; W.t = 0; } }
    else if (W.ph === 'glisse') { var sx = W.seat.x, dx2 = sx - W.x, st2 = Math.min(Math.abs(dx2), 0.55 * dt); W.x += Math.sign(dx2) * st2; W.yaw = dx2 > 0 ? Math.PI / 2 : -Math.PI / 2; play(W, 'Walk_Loop'); if (Math.abs(dx2) < 0.02) { W.ph = 'assoit'; W.t = 0; W.yaw = (window.__PS_CAB2__ && __PS_CAB2__.sitRy != null) ? __PS_CAB2__.sitRy : Math.PI; } }
    else if (W.ph === 'assoit') { play(W, 'Sitting_Enter', 0.15); W.z += ((W.seat.z + ((__PS_CAB2__ && __PS_CAB2__.sitDz) || 0.1)) - W.z) * Math.min(1, dt * 3); if (W.t > 1.6) { W.ph = 'assis'; BD.st[W.id] = 'assis'; BD.seated++; BD.dirty = true; drop(W); return false; } }
    else if (W.ph === 'fin') { /* pilote : passe la porte du poste ; PNC : reste à l'office (l'hôtesse « fixe » prend le relais) */ drop(W); return false; }
    /* hochement de tête (réaction) et léger balancement propre à chacun */
    if (W.nod > 0) { W.nod -= dt; play(W, 'Yes', 0.15); if (W.nod <= 0) W.anim = ''; }
    var sw = W.ph === 'marche' && !W.wait ? Math.sin(W.t * 5.4 + pr.ph) * pr.sway : 0;
    W.g.position.set(W.x + sw * Math.cos(W.yaw), fl, W.z - sw * Math.sin(W.yaw)); W.g.rotation.set(0, W.yaw, 0); if (W.ph === 'marche' || W.ph === 'cherche') bagHand(W); return true; });
  if (BD.dirty && now - (BD.rb || 0) > 900) { BD.dirty = false; BD.rb = now; try { var CB = window.__PS_CAB2__; if (CB && CB.seats && CB.rebuild) CB.rebuild(); } catch (e) {} }
  if (BD.active && now - BD.t0 > 20 * 60000) BD.active = false; }
function drop(W){ try { if (W.g && W.g.parent) W.g.parent.remove(W.g); if (W.h && window.__PS_HUMAN__) __PS_HUMAN__.drop(W.h); } catch (e) {} }
function clearW(){ BD.W.forEach(drop); BD.W = []; }
setInterval(function(){ try { tick(); } catch (e) { BD.err = String(e && e.stack || e); } }, 33);
/* fin de l'embarquement : tout le monde assis */
setInterval(function(){ if (BD.active && !BD.W.length && Object.keys(BD.st).every(function(k){ return BD.st[k] === 'assis'; }) && Object.keys(BD.st).length) { BD.active = false; BD.dirty = true; } }, 2000);

/* la cabine est montrée depuis l'extérieur pendant l'embarquement (porte, hublots, passerelle vitrée) */
if (typeof placeCamera === 'function' && !placeCamera.__psc) { var _pc = placeCamera; placeCamera = function(){ var r = _pc.apply(this, arguments); try { var on = BD.W.length > 0 && view !== 'cab' && view !== 'ck';
    if (on) { CABIN.G.visible = true; CABIN.G.quaternion.copy(qAtt); CABIN.G.position.set(0, 0, 0); } else if (view !== 'cab' && CABIN.G.visible) CABIN.G.visible = false; } catch (e) {} return r; }; placeCamera.__psc = 1; }
if (typeof startMission === 'function' && !startMission.__psc) { var _sm = startMission; startMission = function(){ BD.active = false; BD.st = {}; clearW(); return _sm.apply(this, arguments); }; startMission.__psc = 1; }
})();`;
