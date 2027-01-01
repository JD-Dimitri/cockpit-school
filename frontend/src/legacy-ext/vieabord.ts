/** VIE À BORD — lot RC03 (GO_3D_SUP) : toilettes et file d'attente, service à la place (chariots, plateaux, plusieurs PNC),
 *  interruption par la consigne ceinture puis reprise. Avions de ligne (A320, A350, B777), vue « Cabine ».
 *
 *  Toilettes :
 *   - en croisière, consigne ceinture éteinte, des passagers se lèvent (rythme [ESTIMÉ] : environ 0,8 passage par passager et
 *     par heure de vol au total, tirage reproductible d'après l'horloge du simulateur) ;
 *   - seuls les passagers assis côté allée partent : personne n'enjambe un voisin (« retour au siège sans traversée ») ;
 *     le lever des voisins (système P10 de l'embarquement) n'est pas encore branché sur les toilettes ;
 *   - ils vont aux toilettes les plus proches de LEUR allée (avant ou arrière de cabine), font la queue (une personne à la fois
 *     par cabinet, voyant rouge « occupé » / vert « libre »), y restent 45 à 110 s [ESTIMÉ], puis reviennent à LEUR siège ;
 *   - la consigne ceinture rallumée renvoie tout le monde à sa place.
 *  Service à la place :
 *   - 1er service 30 min après le décollage ; 2e service 90 min avant l'arrivée si le vol dure plus de 5 h [ESTIMÉ] ;
 *   - nature selon l'heure LOCALE (fuseau approché par la longitude [ESTIMÉ]) : petit-déjeuner, déjeuner, collation, dîner ;
 *     vol de moins de 1 h 15 : boissons seulement ;
 *   - un chariot par allée, poussé par deux PNC, rang par rang depuis l'avant ; chaque rang servi reçoit son plateau
 *     (repas) ou un gobelet (boissons) ; plateaux débarrassés 45 min après la fin du service ;
 *   - consigne ceinture allumée : service interrompu, chariot ramené à l'office ; il reprend au rang où il s'était arrêté.
 *  Non fait (reste RC03) : vrais médias sur les écrans, bruitages du service et des toilettes, lever des voisins pour les
 *  sièges hublot. Les horaires et rythmes sont des valeurs de travail [ESTIMÉ], pas des procédures de compagnie.
 *  État et tests : window.__PS_VIE__. */
export const VIEABORD_EXT = String.raw`(function(){
if (window.__PS_VIE__ || typeof THREE === 'undefined' || !window.CABIN) return;
var T = THREE, VB = window.__PS_VIE__ = { on: true, away: {}, W: [], lav: [], trips: 0, served: {}, svc: null, svcLog: [], err: '', rateTrip: 0.8 / 3600 };
function norm(s){ return String(s || '').toUpperCase().replace(/\s/g, ''); }
function big(){ return /^(a320|a350|a330|b777)$/.test(typeof ACK !== 'undefined' ? ACK : ''); }
function belts(){ try { return SYS.belts === true || SYS.belts === 'ON' || SYS.belts === 'AUTO'; } catch (e) { return false; } }
function cruise(){ try { return !S.onGround && (S.alt - elevAt(S.lat, S.lon)) / FT > 10000; } catch (e) { return false; } }
function boarding(){ return !!(window.__PS_BOARDING__ && __PS_BOARDING__.active); }
function free(){ return big() && cruise() && !belts() && !boarding(); }
/* même graine que le passager assis (cabine.ts) : avant, une autre personne se levait à sa place */ function graineP(t){ var x = 7; for (var i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) % 100003; return x / 100003; }
function rng(a){ var x = Math.sin(a * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
/* les passagers partis ne sont plus dessinés assis (silhouettes et personnages articulés) */
(function hook(){ var BD = window.__PS_BOARDING__; if (!BD || !BD.hidden) return setTimeout(hook, 500);
  if (BD.__vie) return; BD.__vie = true; var _h = BD.hidden; BD.hidden = function(id){ return !!VB.away[norm(id)] || _h.apply(this, arguments); }; })();
function K(){ var CB = window.__PS_CAB2__, C = CABIN.cam && CABIN.cam(); if (!CB || !CB.seats || !C || !C.rows || C.rows.length < 2) return null; var S2 = CB.seats;
  if (!S2.aisles) { var xs = []; S2.seats.forEach(function(s){ if (s.cls !== 'CREW' && xs.every(function(x){ return Math.abs(x - s.x) > 0.2; })) xs.push(s.x); }); xs.sort(function(a, b){ return a - b; });
    var ai = []; for (var i = 0; i < xs.length - 1; i++) if (xs[i + 1] - xs[i] > 0.62) ai.push((xs[i] + xs[i + 1]) / 2); if (!ai.length) ai.push(C.x || 0); if (window.__PS_AMEN__ && __PS_AMEN__.k === ACK && __PS_AMEN__.sec) ai = __PS_AMEN__.aisles.slice(); S2.aisles = ai; }
  if (!S2.byId) { S2.byId = {}; S2.seats.forEach(function(s){ if (s.id) S2.byId[norm(s.id)] = s; }); }   /* même initialisation que l'embarquement (cabembarq.ts) */
  return { CB: CB, S2: S2, C: C }; }
function aisleOf(S2, s){ var AM = window.__PS_AMEN__; if (AM && AM.k === ACK && AM.sec) { var AZ = AM.alleesA(s.z); return AZ.reduce(function(a, b){ return Math.abs(b - s.x) < Math.abs(a - s.x) ? b : a; }, AZ[0]); } return S2.aisles.reduce(function(a, b){ return Math.abs(b - s.x) < Math.abs(a - s.x) ? b : a; }, S2.aisles[0]); }
/* siège côté allée : aucun autre siège du même rang entre lui et son allée */
function onAisle(S2, s){ var xa = aisleOf(S2, s); return !S2.seats.some(function(o){ return o !== s && o.cls !== 'CREW' && Math.abs(o.z - s.z) < 0.25 && (o.x - s.x) * (xa - o.x) > 0.01; }); }
/* ---------- toilettes ---------- */
function lavs(k){ if (VB.lavK === k.S2.g && VB.lav.length) return VB.lav; VB.lav.forEach(function(L){ if (!L.reel && L.m && L.m.parent) L.m.parent.remove(L.m); }); VB.lav = [];
  var C = k.C, fl = k.S2.floor, AM = window.__PS_AMEN__; if (AM && AM.k === ACK && AM.g === k.S2.g && AM.lav.length) { VB.lav = AM.lav; VB.lavK = k.S2.g; return VB.lav; }   /* vraies cabines de toilettes (amenagements.ts) */
  k.S2.aisles.forEach(function(xa, ia){ [{ z: C.zmin - 0.15, d: 1, n: 'avant' }, { z: C.zmax + 0.3, d: -1, n: 'arrière' }].forEach(function(e){
    var g = new T.Group(); g.name = 'toilettes-' + e.n + '-' + ia; g.position.set(xa, fl, e.z); if (e.d > 0) g.rotation.y = Math.PI;
    var door = new T.Mesh(new T.BoxGeometry(0.62, 1.92, 0.04), new T.MeshLambertMaterial({ color: 0xd9d6cf })); door.position.set(0, 0.98, 0); g.add(door);
    var sign = new T.Mesh(new T.PlaneGeometry(0.2, 0.1), new T.MeshBasicMaterial({ color: 0x22aa44 })); sign.material.userData.win = true;   /* voyant lumineux : pas assombri par l'éclairage de cabine */ sign.position.set(0.18, 1.62, -0.025); sign.rotation.y = Math.PI; g.add(sign);
    var wc = new T.Mesh(new T.PlaneGeometry(0.14, 0.14), new T.MeshBasicMaterial({ color: 0x1d3f7a })); wc.material.userData.win = true; wc.position.set(-0.16, 1.62, -0.025); wc.rotation.y = Math.PI; g.add(wc);
    k.S2.g.add(g); VB.lav.push({ x: xa, z: e.z, d: e.d, ia: ia, name: e.n, m: g, sign: sign, busy: null, q: [] }); }); });
  VB.lavK = k.S2.g; return VB.lav; }
function setSign(L){ L.sign.material.color.setHex(L.busy ? 0xcc2222 : 0x22aa44); }
function spawn(id, k){ try { k = k || K(); if (!k) return false; var HU = window.__PS_HUMAN__; if (!HU || !HU.ready()) return false; var S2 = k.S2;
    var p = (k.CB.list || []).find(function(q){ return norm(q.id) === norm(id); }); if (!p || VB.away[norm(p.id)] || !onAisle(S2, p.s)) return false;
    var xa = aisleOf(S2, p.s), AM = window.__PS_AMEN__, ia = AM && AM.k === ACK && AM.sec ? AM.alleesA(p.s.z).indexOf(xa) : null, L = lavs(k).filter(function(l){ return Math.abs(l.x - (ia == null ? xa : AM.xAllee(ia, l.z))) < 0.2; }).sort(function(a, b){ return Math.abs(a.z - p.s.z) - Math.abs(b.z - p.s.z); })[0]; if (!L) return false;
    var h = HU.make({ sex: (p.k === 'f' || p.k === 'cf') ? 'f' : 'm', child: p.k.charAt(0) === 'c', seed: graineP(p.n + '|' + p.id) }); if (!h) return false;
    h.obj.userData.action = 'va aux toilettes'; h.obj.userData.nom = p.n; S2.g.add(h.obj);
    var W = { id: norm(p.id), p: p, h: h, x: p.s.x, z: p.s.z + 0.1, xa: xa, ia: ia, L: L, ph: 'leve', t: 0, yaw: 0, anim: '', stay: 45 + rng(p.s.z + p.s.x * 3) * 65 };
    VB.away[W.id] = 1; VB.W.push(W); VB.trips++; try { k.CB.rebuild(); } catch (e) {} return true; } catch (e) { VB.err = String(e && e.message || e); return false; } }
function play(W, n){ if (W.arret && /^Walk/.test(n)) n = 'Idle_Loop'; /* arrêté devant moi (moncorps.ts) */ if (W.anim !== n) { W.h.play(n, 0.25); W.anim = n; } }
function mv(W, tx, tz, v, dt){ if (window.__PS_MOI__ && __PS_MOI__.devant(W, tx, tz)) return false; var dx = tx - W.x, dz = tz - W.z, d = Math.hypot(dx, dz); if (d < 0.03) { W.x = tx; W.z = tz; return true; } var s = Math.min(d, v * dt); W.x += dx / d * s; W.z += dz / d * s; W.yaw = Math.atan2(dx, dz); return false; }
function qPos(W){ var L = W.L, i = L.q.indexOf(W); return L.z + L.d * (0.75 + 0.7 * Math.max(0, i)); }
function walkTick(W, dt, k){ var L = W.L, home = belts() || !cruise(); W.t += dt;
  if (home && /^(allee|file)$/.test(W.ph)) { var i = L.q.indexOf(W); if (i >= 0) L.q.splice(i, 1); W.ph = 'retour'; }
  var U = (window.__PS_BOARDING__ || {}).util, zd = U ? U.dg(W.p.s, k) : W.p.s.z - 0.15;
  if (W.ph === 'leve') { if (U && W.t < 1.1 && !W.debout) { W.yaw = U.face(); play(W, 'Sitting_Exit'); U.assoir(W, zd, 0, dt, true); } else { W.debout = 1; if (U ? U.cote(W, W.xa, zd, 0.45, dt) : mv(W, W.xa, zd, 0.7, dt)) { W.ph = 'allee'; L.q.push(W); } } }
  else if (W.ph === 'allee' || W.ph === 'file') { var tz = qPos(W), first = L.q[0] === W;
    var va = function(z, v){ return W.ia == null || !U ? mv(W, W.xa, z, v, dt) : U.suitAllee(W, z, v * dt); };
    if (first && !L.busy && L.reel) { if (!W.devant) { play(W, 'Walk_Loop'); if (va(L.z, 0.9)) { W.devant = 1; L.target = 1; } } else if (L.ang < 0.9) { W.yaw = Math.atan2(L.xi - W.x, 0); play(W, 'Idle_Loop'); } else { play(W, 'Walk_Loop'); if (mv(W, L.xi, L.z, 0.6, dt)) { L.busy = W; L.q.shift(); setSign(L); L.target = 0; W.ph = 'dedans'; W.t = 0; W.devant = 0; } } }
    else if (first && !L.busy) { if (mv(W, L.x, L.z + L.d * 0.35, 0.9, dt)) { L.busy = W; L.q.shift(); setSign(L); W.ph = 'dedans'; W.t = 0; W.h.obj.visible = false; } else play(W, 'Walk_Loop'); }
    else if (va(tz, 0.9)) { W.ph = 'file'; W.yaw = L.d > 0 ? Math.PI : 0; play(W, W.t > 4 ? 'Idle_LookAround_Loop' : 'Idle_Loop'); } else play(W, 'Walk_Loop'); }
  else if (W.ph === 'dedans' && L.reel) { if (L.target === 0 && L.ang < 0.1) W.h.obj.visible = false; if (W.t > W.stay - 11 && !(home && W.t > 8)) W.h.obj.visible = true; if (W.t > W.stay || (home && W.t > 8)) { W.h.obj.visible = true; L.target = 1; W.h.gest = null; W.yaw = Math.atan2(L.x - L.xi, 0); if (L.ang > 0.9) W.ph = 'sortir'; } else { play(W, 'Idle_Loop'); laver(W, L); } }
  else if (W.ph === 'sortir') { play(W, 'Walk_Loop'); if (mv(W, L.x, L.z, 0.6, dt)) { L.busy = null; setSign(L); L.target = 0; W.ph = 'retour'; W.t = 0; } }
  else if (W.ph === 'dedans') { if (W.t > W.stay || (home && W.t > 8)) { L.busy = null; setSign(L); W.h.obj.visible = true; W.ph = 'retour'; W.t = 0; } }
  else if (W.ph === 'retour') { play(W, 'Walk_Loop'); if (W.ia == null || !U ? mv(W, W.xa, zd, 0.95, dt) : U.suitAllee(W, zd, 0.95 * dt)) W.ph = 'rentre'; }
  else if (W.ph === 'rentre') { if (U ? U.cote(W, W.p.s.x, zd, 0.45, dt) : mv(W, W.p.s.x, zd, 0.55, dt)) { W.ph = 'rassoit'; W.t = 0; W.p0 = null; } }
  else if (W.ph === 'rassoit') { play(W, 'Sitting_Enter'); if (U) U.assoir(W, zd, W.p.s.z + 0.1, dt); if (W.t > 1.6) W.ph = 'fin'; }
  W.h.obj.position.set(W.x, k.S2.floor, W.z); W.h.obj.rotation.y = W.yaw; return W.ph !== 'fin'; }
/* 29/12/2026 : ce qui se passe aux toilettes reste privé, porte verrouillée : on entend seulement la chasse d'eau. Puis la porte s'entrouvre : lavage des mains, puis du visage, devant le miroir. */
function laver(W, L){ var r = W.stay - W.t, HI = window.__PS_INTER__; if (r < 15 && !W.ch) { W.ch = 1; try { if (view === 'cab') { burst('white', 1.5, 'bandpass', 900, 0.35, 'ck', null, 0.03, 0.7, 260); } } catch (e) {} } if (r > 11) return; W.lave = 1; L.target = 1; W.yaw = Math.PI; if (!W.ea) { W.ea = 1; try { if (view === 'cab') burst('white', 5, 'highpass', 2600, 0.08, 'ck', null, 0.1, 0.6); } catch (e) {} }
  var g = W.h.obj, vis = r < 4.5; W.h.gest = { s: Math.floor(W.t / 1.1) % 2 ? 'l' : 'r', w: Math.min(1, Math.sin(Math.PI * ((W.t / 1.1) % 1)) * 1.8), p: function(){ return g.localToWorld(new T.Vector3(0.03 * Math.sin(W.t * 7), vis ? 1.40 : 1.0, vis ? 0.17 : 0.30)); } }; }
function endTrip(W, k){ try { if (W.h.obj.parent) W.h.obj.parent.remove(W.h.obj); if (window.__PS_HUMAN__) __PS_HUMAN__.drop(W.h); } catch (e) {}
  delete VB.away[W.id]; if (W.L.busy === W) { W.L.busy = null; setSign(W.L); } var i = W.L.q.indexOf(W); if (i >= 0) W.L.q.splice(i, 1); try { k && k.CB.rebuild(); } catch (e) {} }
/* ---------- service ---------- */
function tzOf(lon){ return Math.round(lon / 15); }
function localH(ms, lon){ var d = new Date(ms); return ((d.getUTCHours() + d.getUTCMinutes() / 60 + tzOf(lon)) % 24 + 24) % 24; }
function mealKind(h, short){ if (short) return 'boissons'; if (h >= 5 && h < 10) return 'petit-déjeuner'; if (h >= 10 && h < 15) return 'déjeuner'; if (h >= 18 && h < 23) return 'dîner'; return 'collation'; }
function plan(){ try { if (typeof MI === 'undefined' || !MI || !MI.dest || !APTS[MI.dest] || !MI.start) return null; var st = MI.start(), D = APTS[MI.dest], km = gcKm(st.lat, st.lon, D.lat, D.lon), hrs = km / 850 + 0.4;
    return { hrs: hrs, short: hrs < 1.25, dep: st, dest: D }; } catch (e) { return null; } }
var air = { mission: null, t0: null };
function serviceClock(clock){ if (typeof MI === 'undefined') return null; if (MI !== air.mission) { air.mission = MI; air.t0 = null; VB.svcDone = {}; } if (S.onGround) { air.t0 = null; return null; } if (air.t0 == null) air.t0 = clock; return clock - air.t0; }
function maybeStart(clock){ if (VB.svc) return; var el = serviceClock(clock); if (el == null || !free()) return; var P = plan(); if (!P) return; VB.svcDone = VB.svcDone || {};
  var remain = (function(){ try { return gcKm(S.lat, S.lon, P.dest.lat, P.dest.lon) / 850 * 3600e3; } catch (e) { return 1e12; } })();
  if (!VB.svcDone.s1 && el > 30 * 60e3) { VB.svcDone.s1 = 1; startService(mealKind(localH(clock, S.lon), P.short)); }
  else if (!VB.svcDone.s2 && P.hrs >= 5 && remain < 90 * 60e3 && el > 3 * 3600e3) { VB.svcDone.s2 = 1; var h = localH(clock + remain, P.dest.lon); startService(h >= 5 && h < 11 ? 'petit-déjeuner' : 'collation'); } }
function startService(kind){ var k = K(); if (!k) return false; VB.clearTrays();
  var rows = k.C.rows.map(function(r){ return r.z; }).sort(function(a, b){ return a - b; });
  VB.svc = { kind: kind, carts: k.S2.aisles.map(function(xa, ia){ return { xa: xa, ia: ia, i: 0, z: k.C.zmin + 0.2, wait: 0, done: false, pnc: [], m: null }; }), rows: rows, paused: false, t: 0, served: 0 };
  VB.svcLog.push({ kind: kind, at: typeof simMs === 'number' ? simMs : 0 }); try { flash('Service à la place : ' + kind, 'am'); } catch (e) {} return true; }
VB.startService = startService;
function cartMesh(k){ var g = new T.Group(); g.name = 'chariot';
  var body = new T.Mesh(new T.BoxGeometry(0.3, 1.02, 0.8), new T.MeshLambertMaterial({ color: 0xb9bec4 })); body.position.y = 0.56; g.add(body);
  var top = new T.Mesh(new T.BoxGeometry(0.31, 0.03, 0.81), new T.MeshLambertMaterial({ color: 0x5a6068 })); top.position.y = 1.08; g.add(top);
  [-1, 1].forEach(function(s){ [-1, 1].forEach(function(u){ var w = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.03, 8), new T.MeshLambertMaterial({ color: 0x222222 })); w.rotation.z = Math.PI / 2; w.position.set(s * 0.12, 0.035, u * 0.32); g.add(w); }); });
  /* dessus du chariot : boissons, gobelets, thermos */ [[-0.09, 0.30, 0xc23a2e], [-0.02, 0.32, 0x2f7d4a], [0.06, 0.29, 0xe0a23a], [-0.09, 0.22, 0xdfe9f2], [0.0, 0.21, 0xdfe9f2]].forEach(function(b){ var o = new T.Mesh(new T.CylinderGeometry(0.032, 0.034, 0.24, 12), new T.MeshLambertMaterial({ color: b[2] })); o.position.set(b[0], 1.21, b[1] - 0.52); g.add(o); }); for (var q = 0; q < 3; q++) { var u2 = new T.Mesh(new T.CylinderGeometry(0.03, 0.024, 0.14, 12), new T.MeshLambertMaterial({ color: 0xf4f1e8 })); u2.position.set(-0.08 + q * 0.08, 1.165, -0.10); g.add(u2); } [0, 1, 2].forEach(function(i){ var l = new T.Mesh(new T.BoxGeometry(0.31, 0.012, 0.012), new T.MeshLambertMaterial({ color: 0x7d868e })); l.position.set(0, 0.32 + i * 0.26, 0.402); g.add(l); });
  k.S2.g.add(g); return g; }
var TR = null;
function trayMesh(k){ if (TR && TR.parent === k.S2.g) return TR; if (TR && TR.parent) TR.parent.remove(TR); var n = k.S2.seats.length;
  var IG = window.__PS_INTER__; TR = new T.InstancedMesh(IG ? IG.platGeo() : new T.BoxGeometry(0.34, 0.025, 0.26), new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: !!IG }), n); TR.count = 0; TR.frustumCulled = false; TR.name = 'plateaux'; k.S2.g.add(TR); return TR; }
var _m = new T.Matrix4(), _c = new T.Color();
function drawTrays(k){ var M = trayMesh(k), ids = Object.keys(VB.served), n = 0, by = {}; (k.CB.list || []).forEach(function(p){ by[norm(p.id)] = p; });
  ids.forEach(function(id){ var p = by[id]; if (!p || VB.away[id]) return; var cup = VB.served[id] === 'boissons';
    _m.makeScale(cup ? 0.25 : 1, cup ? 4 : 1, cup ? 0.3 : 1); _m.setPosition(p.s.x, k.S2.floor + (cup ? 0.76 : 0.747), p.s.z - 0.31); M.setMatrixAt(n, _m); M.setColorAt(n, _c.setHex(0xffffff)); n++; });
  M.count = n; M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; }
VB.clearTrays = function(){ VB.served = {}; VB.clearAt = null; };
function xa_(c){ var AM = window.__PS_AMEN__; return AM && AM.k === ACK && AM.sec ? AM.xAllee(c.ia, c.z) : c.xa; }
/* passagers d'un rang servis depuis cette allée, du plus proche au plus éloigné */
function rangee(z, xa, k){ var AM = window.__PS_AMEN__; if (AM && AM.k === ACK && AM.sec) { var AZ = AM.alleesA(z), ii = k.S2.aisles.indexOf(xa); xa = AZ[Math.min(Math.max(0, ii), AZ.length - 1)]; } return (k.CB.list || []).filter(function(p){ return Math.abs(p.s.z - z) < 0.3 && Math.abs(aisleOf(k.S2, p.s) - xa) < 0.05 && !VB.away[norm(p.id)] && !(p.s.quoi === 'dort') && !VB.served[norm(p.id)]; }).sort(function(a, b){ return Math.abs(a.s.x - xa) - Math.abs(b.s.x - xa); }); }
/* le plateau passe du chariot à la tablette ; la main de l'hôtesse ou du steward l'accompagne */
function donner(c, V, k){ var I = window.__PS_INTER__, p = c.L && c.L[c.j], P = c.pnc[1]; if (!c.tr && I) { c.tr = new T.Mesh(I.platGeo(), new T.MeshLambertMaterial({ vertexColors: true })); c.tr.visible = false; k.S2.g.add(c.tr); } if (!c.tr) return; if (!p) { c.tr.visible = false; if (P) P.h.gest = null; return; }
  var u = c.u, x0 = xa_(c), e = u < 0.25 ? 0 : u > 0.8 ? 1 : (u - 0.25) / 0.55, cup = V.kind === 'boissons'; e = e * e * (3 - 2 * e); c.tr.visible = true; c.tr.scale.setScalar(cup ? 0.45 : 1); c.tr.position.set(x0 + (p.s.x - x0) * e, k.S2.floor + 1.12 + (0.76 - 1.12) * e + 0.10 * Math.sin(Math.PI * e), c.z + 0.30 + (p.s.z - 0.30 - c.z - 0.30) * e);
  if (P) { var dx = p.s.x - x0; P.face = Math.atan2(dx, p.s.z - 0.5 - (c.z + 0.62)); var s = dx > 0 ? 'l' : 'r'; P.h.gest = { s: s, w: Math.min(1, Math.sin(Math.PI * Math.min(1, u * 1.05)) * 2), p: function(){ return c.tr && c.tr.parent ? c.tr.getWorldPosition(new T.Vector3()) : null; } }; } }
function serveRow(z, kind, xa, k){ var AM = window.__PS_AMEN__; if (AM && AM.k === ACK && AM.sec) { var AZ = AM.alleesA(z), ii = k.S2.aisles.indexOf(xa); xa = AZ[Math.min(Math.max(0, ii), AZ.length - 1)]; } (k.CB.list || []).forEach(function(p){ if (Math.abs(p.s.z - z) < 0.3 && Math.abs(aisleOf(k.S2, p.s) - xa) < 0.05 && !VB.away[norm(p.id)]) { VB.served[norm(p.id)] = kind; VB.svc.served++; } }); }
function svcTick(dt, k, clock){ var V = VB.svc; if (!V) { if (VB.clearAt && clock > VB.clearAt) VB.clearTrays(); return; }
  V.paused = belts() || !cruise(); var HU = window.__PS_HUMAN__, vis = view === 'cab';
  V.carts.forEach(function(c){ if (c.done) return; var z0 = c.z, MO = window.__PS_MOI__, pm = vis && MO && MO.pos();
    if (V.paused) { c.z = Math.max(k.C.zmin + 0.2, c.z - dt * 0.8); }   /* consigne ceinture : chariot ramené vers l'office avant */
    else if (c.i >= V.rows.length) { c.z = Math.max(k.C.zmin + 0.2, c.z - dt * 0.8); if (c.z <= k.C.zmin + 0.21) c.done = true; }
    else { var tz = V.rows[c.i] - 0.9; if (c.z < tz - 0.02) c.z = Math.min(tz, c.z + dt * 0.6); else { c.wait += dt; if (!c.L) { c.L = rangee(V.rows[c.i], c.xa, k); c.j = 0; c.u = 0; } var DU = V.kind === 'boissons' ? 3 : 4.2;   /* 29/12/2026 : chacun est servi en main propre, l'un après l'autre */ if (c.j >= c.L.length) { if (c.wait > 1.2) { if (c.tr) c.tr.visible = false; c.i++; c.wait = 0; c.L = null; } } else { c.u += dt / DU; if (c.u >= 1) { var pj = c.L[c.j]; if (!VB.away[norm(pj.id)]) { VB.served[norm(pj.id)] = V.kind; V.served++; } c.j++; c.u = 0; } } } }
    if (pm && Math.abs(pm[0] - xa_(c)) < 0.35 && c.z !== z0 && Math.abs(pm[1] - c.z) < 1.05 && Math.abs(pm[1] - c.z) < Math.abs(pm[1] - z0)) { c.z = z0; MO.nAttend++; } /* le chariot s'arrête devant moi */
    if (vis) { if (!c.m || c.m.parent !== k.S2.g) c.m = cartMesh(k); c.m.position.set(xa_(c), k.S2.floor, c.z);
      if (HU && HU.ready() && c.pnc.length < 2) { [0, 1].forEach(function(j){ if (c.pnc[j]) return; var h = HU.make({ sex: j ? 'm' : 'f', crew: true, seed: (((0.21 + j * 0.37 + c.xa) % 1) + 1) % 1 }); if (h) { h.obj.userData.action = 'service à la place'; k.S2.g.add(h.obj); c.pnc[j] = { h: h, anim: '' }; } }); }
      var moving = V.paused || c.i >= V.rows.length || c.wait === 0;
      c.pnc.forEach(function(P, j){ if (!P) return; var z = c.z + (j ? 0.62 : -0.62); P.h.obj.position.set(xa_(c), k.S2.floor, z); P.h.obj.rotation.y = j ? (moving || P.face == null ? Math.PI : P.face) : 0; var a = moving ? 'Walk_Formal_Loop' : 'Idle_Loop'; if (P.anim !== a) { P.h.play(a, 0.25); P.anim = a; } }); }
    else dropCart(c); if (vis && c.m && !V.paused && c.i < V.rows.length) donner(c, V, k); else { if (c.tr) c.tr.visible = false; if (c.pnc[1]) c.pnc[1].h.gest = null; } });
  if (V.carts.every(function(c){ return c.done; })) { V.carts.forEach(dropCart); VB.svc = null; VB.clearAt = clock + 45 * 60e3; try { flash('Service terminé', 'am'); } catch (e) {} } }
function dropCart(c){ if (c.tr && c.tr.parent) c.tr.parent.remove(c.tr); c.tr = null; if (c.m && c.m.parent) c.m.parent.remove(c.m); c.m = null; c.pnc.forEach(function(P){ if (!P) return; if (P.h.obj.parent) P.h.obj.parent.remove(P.h.obj); try { __PS_HUMAN__.drop(P.h); } catch (e) {} }); c.pnc = []; }
/* ---------- boucle ---------- */
var last = performance.now(), acc = 0;
function tick(){ try { var now = performance.now(), rdt = Math.min(1, (now - last) / 1000); last = now; if (!VB.on) return;
    var rt = (typeof rate === 'number' && rate > 0 ? rate : 1), dt = Math.min(rdt * rt, 5), clock = typeof simMs === 'number' ? simMs : 0, k = K(); VB.nTick = (VB.nTick || 0) + 1;
    if (!k || !big()) { VB.nOff = (VB.nOff || 0) + 1; VB.W.slice().forEach(function(W){ endTrip(W, null); }); VB.W = []; return; }
    if (view === 'cab' || VB.W.length) lavs(k);
    /* départs aux toilettes : processus de Poisson sur les passagers à bord */
    if (view === 'cab' && free() && !VB.svc) { acc += dt * VB.rateTrip * (k.CB.list || []).length;
      var lim = k.S2.aisles.length > 1 ? 3 : 2; while (acc > 1) { acc -= 1; if (VB.W.length >= lim) continue; var L = (k.CB.list || []).filter(function(p){ return !VB.away[norm(p.id)] && onAisle(k.S2, p.s); }); if (!L.length) break; spawn(L[Math.floor(rng(clock / 1000 + acc + VB.trips) * L.length)].id, k); } }
    VB.W = VB.W.filter(function(W){ var st = dt; while (st > 0) { var d = Math.min(0.1, st); st -= d; if (!walkTick(W, d, k)) { endTrip(W, k); return false; } } return true; });
    if (view !== 'cab') VB.W.forEach(function(W){ W.h.obj.visible = false; }); else VB.W.forEach(function(W){ W.h.obj.visible = W.ph !== 'dedans'; });
    maybeStart(clock); var st2 = dt; while (st2 > 0) { var d2 = Math.min(0.2, st2); st2 -= d2; svcTick(d2, k, clock); }
    if (view === 'cab') drawTrays(k); else if (TR) TR.count = 0;
  } catch (e) { VB.err = String(e && e.message || e); } }
VB.cote = onAisle; VB.spawn = spawn; VB.onAisle = function(id){ var k = K(); if (!k) return null; var p = (k.CB.list || []).find(function(q){ return norm(q.id) === norm(id); }); return p ? onAisle(k.S2, p.s) : null; };
VB.K = K; VB.mealKind = mealKind; VB.tick = tick;
setInterval(tick, 60);
})();`;
