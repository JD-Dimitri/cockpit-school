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
  function start(k, L){ if (k === 'crew' || !L || !L.length) return; BD.st = {}; L.forEach(function(p){ if (p.s) BD.st[norm(p.s)] = 'dehors'; }); BD.active = true; BD.t0 = performance.now(); BD.dirty = true; clearW(); manifest(L); binsReset(); }
  BR.board = function(k, L){ try { start(k, L); } catch (e) {} return b0.apply(this, arguments); }; BR.board.__psc = 1;
  if (r0) BR.replay = function(k, L){ try { start(k, L); } catch (e) {} return r0.apply(this, arguments); }; }
setInterval(hookBoard, 800); hookBoard();


/* ---------- manifeste centralisé (GO_3D_SUP § 02) : identité, siège, bagages, état ; source de vérité de l'embarquement ---------- */
var MF = window.__PS_MANIFEST__ = { list: [], bySeat: {}, byId: {}, luggage: {}, anomalies: [], flight: '' };
var BAGT = [['VALISE_CABINE_ROULETTES', 0.62], ['SAC_A_DOS', 0.18], ['SAC_A_MAIN', 0.14], ['SACOCHE', 0.06]];
function manifest(L){ var K = cab(), seats = K ? K.S2.byId : {}, fl = ''; try { fl = (DOCS.ctx() || {}).flt || ''; } catch (e) {}
  MF.list = []; MF.bySeat = {}; MF.byId = {}; MF.luggage = {}; MF.anomalies = []; MF.flight = fl; var n = 0;
  L.forEach(function(p){ var sid = norm(p.s), sd = hash(String(p.n) + '|' + (p.s || '')); n++;
    if (!sid) return; if (MF.bySeat[sid]) { MF.anomalies.push('Siège ' + sid + ' attribué deux fois (' + p.n + ')'); return; } if (K && !seats[sid]) { MF.anomalies.push('Siège ' + sid + ' inexistant sur cet appareil (' + p.n + ')'); }
    var parts = String(p.n || '').trim().split(/\s+/), id = 'PAX-' + String(n).padStart(4, '0'), m = /^(\d+)([A-Z]+)$/.exec(sid) || [0, '', ''];
    var child = /enfant|CHD/i.test(p.n || ''), r1 = rnd(sd, 11), r2 = rnd(sd, 12), lug = [], pers = [];
    if (!child && r1 < 0.72) lug.push('VALISE_CABINE_ROULETTES'); if (!child && r2 < 0.42) pers.push(r2 < 0.2 ? 'SAC_A_DOS' : r2 < 0.34 ? 'SAC_A_MAIN' : 'SACOCHE');
    var P = { passengerId: id, flightId: fl, firstName: parts.slice(1).join(' ') || parts[0] || '', lastName: parts[0] || '', ageCategory: child ? 'ENFANT' : 'ADULTE', assignedSeat: sid, seatRow: +m[1] || 0, seatLetter: m[2] || '', boardingOrder: n, boardingStatus: 'EN ATTENTE', currentAction: 'attend', seated: false, seatbeltFastened: false, luggageIds: [], personalItemIds: [], appearanceSeed: sd, name: p.n };
    lug.concat(pers).forEach(function(t, j){ var lid = id + '-B' + (j + 1); MF.luggage[lid] = { luggageId: lid, ownerPassengerId: id, luggageType: t, color: ['#1d2b4f', '#7a1f2b', '#2b2b2b', '#3d5a40', '#8a6d3b', '#4a4f57'][Math.floor(rnd(sd, 20 + j) * 6)], luggageStatus: t === 'VALISE_CABINE_ROULETTES' ? 'TIRÉ SUR ROULETTES' : t === 'SAC_A_DOS' ? 'PORTÉ SUR LE DOS' : 'PORTÉ À LA MAIN', storageLocation: '', storageCompartmentId: '' }; (j < lug.length ? P.luggageIds : P.personalItemIds).push(lid); });
    MF.list.push(P); MF.bySeat[sid] = P; MF.byId[id] = P; });
  p0 = null; }
var p0 = null;
MF.passengerOfSeat = function(s){ return MF.bySeat[norm(s)] || null; }; MF.luggageOf = function(pid){ var P = MF.byId[pid]; return P ? P.luggageIds.concat(P.personalItemIds).map(function(l){ return MF.luggage[l]; }) : []; };
function pset(sid, k, v){ var P = MF.bySeat[sid]; if (P) P[k] = v; }
function lset(sid, type, st, where, comp){ var P = MF.bySeat[sid]; if (!P) return; P.luggageIds.concat(P.personalItemIds).forEach(function(l){ var B = MF.luggage[l]; if (B && (type === '*' || (type === 'valise') === (B.luggageType === 'VALISE_CABINE_ROULETTES'))) { B.luggageStatus = st; if (where) B.storageLocation = where; if (comp) B.storageCompartmentId = comp; } }); }

/* ---------- coffres à bagages articulés (GO_3D_SUP § 08) : porte à charnière haute, capacité, contenu, réservation d'accès ---------- */
var BINS = [];
function binsReset(){ BINS.forEach(function(b){ b.target = 0; b.contents = []; b.busy = null; if (b.door) b.door.rotation.z = 0; b.ang = 0; b.state = 'FERMÉ'; }); (BD.bagObjs || []).forEach(function(o){ try { o.parent && o.parent.remove(o); } catch (e) {} }); BD.bagObjs = []; }
function binTex(rows){ var c = document.createElement('canvas'); c.width = 256; c.height = 96; var q = c.getContext('2d'); q.fillStyle = '#f4f5f6'; q.fillRect(0, 0, 256, 96); q.strokeStyle = '#c9ced3'; q.lineWidth = 3; q.strokeRect(2, 2, 252, 92);
  q.fillStyle = '#8d949b'; q.fillRect(108, 70, 40, 10); q.fillStyle = '#25303a'; q.font = 'bold 26px sans-serif'; q.textAlign = 'center'; q.fillText(rows, 128, 44); var t = new T.CanvasTexture(c); return t; }
function buildBins(K){ var S2 = K.S2; if (S2.binsK === S2 && BINS.length) return; BINS = []; S2.binsK = S2; var g = S2.g, found = [];
  g.traverse(function(o){ if (!o.isMesh || !o.geometry || !o.geometry.parameters) return; var pr = o.geometry.parameters; if (Math.abs(pr.width - 0.62) < 0.01 && Math.abs(pr.height - 0.42) < 0.01 && pr.depth > 3) found.push({ m: o, w: 0.62, h: 0.42, side: o.position.x < 0 ? -1 : 1 }); else if (Math.abs(pr.width - 1.6) < 0.01 && Math.abs(pr.height - 0.38) < 0.01 && pr.depth > 3) { found.push({ m: o, w: 1.6, h: 0.38, side: -1, center: 1 }); found.push({ m: o, w: 1.6, h: 0.38, side: 1, center: 1 }); } });
  var rows = (K.C.rows || []).filter(function(r){ return r.r; });
  found.forEach(function(f){ var m = f.m, L = m.geometry.parameters.depth, zc = m.position.z, x0 = m.position.x + (f.center ? f.side * f.w / 2 : -f.side * f.w / 2), ytop = m.position.y + f.h / 2, seg = 1.7, n = Math.max(1, Math.round(L / seg)), sl = L / n;
    for (var i = 0; i < n; i++) { var z0 = zc - L / 2 + i * sl, z1 = z0 + sl, rr = rows.filter(function(r){ return r.z >= z0 - 0.2 && r.z < z1 - 0.2; }).map(function(r){ return r.r; });
      var hinge = new T.Group(); var face = f.center ? f.side : -f.side; hinge.position.set(x0 + face * 0.006, ytop, (z0 + z1) / 2);
      var mat = new T.MeshStandardMaterial({ color: 0xffffff, map: binTex(rr.length ? (rr[0] + (rr.length > 1 ? '–' + rr[rr.length - 1] : '')) : ''), roughness: 0.5 });
      var GE = window.__PS_GEO__, door = new T.Mesh(GE ? GE.binDoor(face, f.h, sl - 0.012) : new T.BoxGeometry(0.016, f.h - 0.02, sl - 0.03), mat); if (GE) { mat = door.material = new T.MeshBasicMaterial({ map: mat.map, color: 0xf0f0ee, side: T.DoubleSide }); }   /* même éclairage que la coque */ else door.position.set(face * 0.008, -(f.h - 0.02) / 2, 0); hinge.add(door); g.add(hinge);
      BINS.push({ id: 'BIN-' + (f.center ? 'C' : '') + (f.side < 0 ? 'G' : 'D') + '-' + (i + 1), side: f.side, center: !!f.center, face: face, x: x0, inX: x0 - face * (f.center ? 0.4 : 0.3), y: ytop - f.h / 2, yb: ytop - f.h + 0.015, z0: z0, z1: z1, rows: rr, door: hinge, ang: 0, target: 0, state: 'FERMÉ', cap: Math.max(1, Math.floor((sl - 0.1) / 0.4)), contents: [], busy: null }); } });
  BD.bins = BINS; }
setInterval(function(){ try { if (view === 'cab' && window.__PS_GEO__) { var K = cab(); if (K) buildBins(K); } } catch (e) { BD.err = String(e && e.stack || e); } }, 500);   /* les portes des coffres existent dès que la cabine est vue (caissons creux, geometrie3d.ts) */
function binFor(seat, xa, z){ var side = seat.x < xa ? -1 : 1, center = Math.abs(seat.x) < 0.9 && BINS.some(function(b){ return b.center; });
  var c = BINS.filter(function(b){ return (center ? b.center && b.face === (xa > b.x ? 1 : -1) : !b.center && b.side === side); });   /* coffre central : celui qui s'ouvre vers SON allée (avant : parfois pris par le dos) */ if (!c.length) c = BINS.filter(function(b){ return b.side === side; });
  c.sort(function(a, b){ return Math.abs((a.z0 + a.z1) / 2 - z) - Math.abs((b.z0 + b.z1) / 2 - z); }); return c.filter(function(b){ return b.contents.length < b.cap && Math.abs((b.z0 + b.z1) / 2 - z) < 4; })[0] || null; }
function binTick(dt){ BINS.forEach(function(b){ var d = b.target - b.ang; if (Math.abs(d) > 0.001) { b.ang += Math.sign(d) * Math.min(Math.abs(d), dt * 1.8); b.state = d > 0 ? 'EN OUVERTURE' : 'EN FERMETURE'; } else b.state = b.ang > 0.5 ? (b.busy ? 'EN COURS D\'UTILISATION' : (b.contents.length >= b.cap ? 'PLEIN' : 'OUVERT')) : 'FERMÉ';
  b.door.rotation.z = b.face * b.ang * 1.32; }); }
/* fin de l'embarquement : le PNC referme les coffres un par un, de l'avant vers l'arrière */
function closeAll(){ var k = 0; BINS.slice().sort(function(a, b){ return a.z0 - b.z0; }).forEach(function(b){ if (b.target > 0) setTimeout(function(){ if (!b.busy) b.target = 0; }, 400 * k++); }); }
/* sac personnel visible : sac à dos sur le dos, sac à main à l'épaule */
function persBag(W, type, col){ var gb = new T.Group(), m = new T.MeshStandardMaterial({ color: col || '#4a4f57', roughness: 0.7 });
  if (type === 'SAC_A_DOS') { var b = new T.Mesh(new T.BoxGeometry(0.3, 0.4, 0.16), m); b.position.set(0, 1.22, -0.2); gb.add(b); [-1, 1].forEach(function(u){ var sg = new T.Mesh(new T.TorusGeometry(0.15, 0.013, 6, 18, Math.PI * 1.15), m); sg.rotation.y = Math.PI / 2; sg.rotation.x = 0; sg.position.set(u * 0.12, 1.24, 0.005); sg.scale.set(1, 1.35, 1); gb.add(sg); }); var pk = new T.Mesh(new T.BoxGeometry(0.22, 0.16, 0.05), m); pk.position.set(0, 1.12, -0.3); gb.add(pk); }
  else if (type === 'SAC_A_MAIN') { var h = new T.Mesh(new T.BoxGeometry(0.28, 0.2, 0.1), m); h.position.set(-0.24, 0.98, 0); gb.add(h); var st = new T.Mesh(new T.TorusGeometry(0.1, 0.008, 6, 12, Math.PI), new T.MeshStandardMaterial({ color: '#222' })); st.position.set(-0.24, 1.08, 0); st.rotation.y = Math.PI / 2; gb.add(st); }
  else { var s2 = new T.Mesh(new T.BoxGeometry(0.38, 0.28, 0.08), m); s2.position.set(0.26, 0.82, 0.02); gb.add(s2); var an = new T.Mesh(new T.TorusGeometry(0.05, 0.009, 6, 12, Math.PI), new T.MeshStandardMaterial({ color: '#222' })); an.position.set(0.26, 0.96, 0.02); gb.add(an); }
  gb.userData.pers = type; W.g.add(gb); W.pbag = gb; }

/* ---------- cabine : sièges, allées, plancher ---------- */
function cab(){ var CB = window.__PS_CAB2__, C = CABIN.cam && CABIN.cam(); if (!CB || !CB.seats || CB.seats.k !== ACK || !C) { try { CABIN.build(ACK); } catch (e) {} CB = window.__PS_CAB2__; C = CABIN.cam && CABIN.cam(); }
  if (!CB || !CB.seats || !C) return null; var S2 = CB.seats; if (!S2.aisles) { var xs = []; S2.seats.forEach(function(s){ if (s.cls !== 'CREW' && xs.every(function(x){ return Math.abs(x - s.x) > 0.2; })) xs.push(s.x); }); xs.sort(function(a, b){ return a - b; });
    var ai = []; for (var i = 0; i < xs.length - 1; i++) if (xs[i + 1] - xs[i] > 0.62) ai.push((xs[i] + xs[i + 1]) / 2); if (!ai.length) ai.push(C.x || 0); if (window.__PS_AMEN__ && __PS_AMEN__.k === ACK && __PS_AMEN__.sec) ai = __PS_AMEN__.aisles.slice(); S2.aisles = ai; S2.byId = {}; S2.seats.forEach(function(s){ if (s.id) S2.byId[norm(s.id)] = s; }); }
  return { S2: S2, C: C, CB: CB }; }

/* ---------- passage de relais depuis la passerelle ---------- */
var _v = new T.Vector3(), _up = new T.Vector3(0, 1, 0);
window.__PS_CABIN_IN__ = function(w, from){ try { var K = cab(); if (!K || !w.g) return false; var p = w.p || {}, g = K.S2.g, seat = K.S2.byId[norm(p.s)], crew = !!w.crew;
    if (!crew && !seat) return false;
    g.updateMatrixWorld(true); w.g.updateMatrixWorld(true);
    /* porte occupée : la personne attend sur la passerelle (ou au pied de l'escalier) au lieu d'apparaître dans quelqu'un */
    /* 26/12/2026 22:47 (auteur : « dans l'entrée de l'avion on voit des personnages imbriqués »). CAUSE RACINE : la place libre était cherchée au bout de la passerelle, puis la personne était posée ailleurs,
       au seuil, sans nouveau contrôle : tout le monde arrivait au même point. Le contrôle porte maintenant sur le point exact où elle sera posée, et l'entrée ne reçoit que trois personnes à la fois. */
    { var C1 = K.C, hw1 = (C1.w || 3.6) / 2, q0 = w.g.getWorldPosition(new T.Vector3()), AM0 = window.__PS_AMEN__; g.worldToLocal(q0); if (AM0 && (AM0.k !== ACK || !AM0.d || !AM0.d.bins)) AM0 = null; if (Math.abs(q0.x) > hw1 + 1.2 || q0.z < C1.zmin - 4 || q0.z > C1.zmax + 4) { q0.x = -hw1 + 0.25; q0.z = C1.zmin + 0.15; } if (AM0 && AM0.zPorte != null) q0.z = Math.max(AM0.zPorte - 0.1, Math.min(AM0.zPorte + 0.1, q0.z)); var dep = AM0 && window.__PS_ACCUEIL__ ? __PS_ACCUEIL__.depart() : null; if (dep) { q0.x = dep.x; q0.z = dep.z; } /* on arrive à pied par la passerelle, puis on passe la porte (accueil.ts) */
      if (BD.W.filter(function(o){ return upright(o) && o.i <= 1 && o.ph === 'marche'; }).length > 2) return 'wait';
      for (var qi = 0; qi < BD.W.length; qi++) { var oq = BD.W[qi]; if (upright(oq) && Math.hypot(oq.x - q0.x, oq.z - q0.z) < MINP + 0.08) { SEP.door = (SEP.door || 0) + 1; return 'wait'; } } }
    g.attach(w.g); var x = w.g.position.x, z = w.g.position.z, fl = K.S2.floor, C0 = K.C, hw = (C0.w || 3.6) / 2, AMN = window.__PS_AMEN__; if (AMN && (AMN.k !== ACK || !AMN.d || !AMN.d.bins)) AMN = null;
    if (Math.abs(x) > hw + 1.2 || z < C0.zmin - 4 || z > C0.zmax + 4) { x = -hw + 0.25; z = C0.zmin + 0.15; } if (AMN && AMN.zPorte != null) z = Math.max(AMN.zPorte - 0.1, Math.min(AMN.zPorte + 0.1, z));   /* le couloir d'entrée, devant le rang 1 */   /* passerelle pas encore recalée : seuil de la porte avant gauche */
    if (dep) { x = dep.x; z = dep.z; w.g.rotation.y = Math.PI / 2; } w.g.position.y = fl; w.g.rotation.set(0, w.g.rotation.y, 0);
    var sd = hash(String(p.n) + '|' + (p.s || '')), h = w.g.userData.h, bag = null; w.g.children.forEach(function(c){ if (c.userData.bag) bag = c; });
    var pers = { spd: 0.85 + rnd(sd, 1) * 0.6, ts: 0.85 + rnd(sd, 2) * 0.3, wait: ['Idle_Loop', 'Idle_LookAround_Loop', 'Idle_TalkingPhone_Loop', 'Idle_FoldArms_Loop'][Math.floor(rnd(sd, 3) * 4)], stow: 1.8 + rnd(sd, 4) * 2.6, hes: rnd(sd, 5) < 0.35, greet: rnd(sd, 6) < 0.55, sway: 0.02 + rnd(sd, 7) * 0.05, ph: rnd(sd, 8) * 6 };
    if (/enfant|CHD/i.test(p.n || '')) { pers.spd = 1.35; pers.stow = 0; }
    if (h && h.mixer) h.mixer.timeScale = pers.ts;
    var ai = K.S2.aisles, C = K.C, P = [[x, z]], zDoor = z, tgt = null, kind = 'pax';
    var front = Math.min(C.zmin, zDoor), xa, iaS = null;
    if (crew) { if (/Commandant|Copilote/.test(p.s || '')) { kind = 'pilote'; xa = ai[0]; P.push([xa, zDoor], [xa, AMN ? AMN.zA + 0.35 : front - 0.6]); } else { kind = 'pnc'; xa = AMN ? ai[0] - 0.75 : (C.x != null ? C.x : ai[0]) + 0.85; P.push([AMN ? ai[0] : xa, AMN ? zDoor : zDoor + 0.2]); if (AMN) P.push([xa, AMN.zA + 0.95]); } }
    else { xa = ai.reduce(function(a, b){ return Math.abs(b - seat.x) < Math.abs(a - seat.x) ? b : a; }, ai[0]); P.push([ai[0], zDoor]); if (Math.abs(xa - ai[0]) > 0.1) { var zx = AMN ? zDoor : Math.max(zDoor, front) + 0.6; P.push([ai[0], zx], [xa, zx]); } P.push([xa, dg(seat, K)]); tgt = seat; if (AMN || window.__PS_AMEN__ && __PS_AMEN__.k === ACK && __PS_AMEN__.sec) { var AZ = __PS_AMEN__.alleesA(seat.z); xa = AZ.reduce(function(a, b){ return Math.abs(b - seat.x) < Math.abs(a - seat.x) ? b : a; }, AZ[0]); iaS = AZ.indexOf(xa); P[P.length - 1][0] = xa; } }
    buildBins(K); var W0 = { w: w, g: w.g, h: h, bag: bag, P: P, i: 1, x: x, z: z, yaw: w.g.rotation.y, seat: tgt, id: norm(p.s), kind: kind, per: pers, ph: 'marche', t: 0, wait: 0, anim: '', name: p.n, xa: xa, ia: iaS }; BD.W.push(W0);
    if (!crew) { var MP = MF.bySeat[norm(p.s)]; if (MP) { MP.boardingStatus = 'EN CABINE'; MP.currentAction = 'cherche son siège'; if (!MP.luggageIds.length && bag) { bag.visible = false; W0.bag = null; } MP.personalItemIds.forEach(function(l){ persBag(W0, MF.luggage[l].luggageType, MF.luggage[l].color); }); } }
    if (!crew) BD.st[norm(p.s)] = 'cabine'; BD.dirty = true; return true; } catch (e) { BD.err = String(e && e.stack || e); return false; } };

/* ---------- animation ---------- */
function play(W, n, f){ if (W.arret && /^Walk/.test(n)) n = 'Idle_Loop'; if (W.h && n !== 'Idle_Loop') W.h.cote = null; if (n === 'Walk_Loop' && W.fige > 0.22) n = 'Idle_Loop';   /* 25/12 : on ne marche pas sur place ; immobile depuis 0,2 s = debout */ if (W.anim === n || !W.h) return; W.h.play(n, f == null ? 0.25 : f); W.anim = n; }
function blocked(W, hx, hz){ for (var i = 0; i < BD.W.length; i++) { var o = BD.W[i]; if (o === W || o.ph === 'assis' || o.ph === 'assoit' || o.ph === 'glisse' && Math.abs(o.x - W.x) > 0.4) continue; /* celui qui entre dans sa rangée est encore à moitié dans l'allée : on attend */ var dx = o.x - W.x, dz = o.z - W.z, a = dx * hx + dz * hz, l = Math.abs(-dx * hz + dz * hx); if (a > 0.05 && a < 0.85 && l < 0.4) return o; } return null; }
/* ---------- entre les sièges (25/12/2026 11:26 et 11:29 : jambes et corps à travers les sièges) ----------
   CAUSE RACINE : pour gagner sa place, on marchait sur la ligne des assises (z du siège), donc dans les coussins et le dossier de devant.
   Maintenant : debout dans le dégagement devant le siège, face à l'avant, pas de côté ; puis on s'assoit sans bouger les pieds. */
function dg(s, K){ var AM = window.__PS_AMEN__; try { return AM ? AM.degagement(s, K.S2) : s.z - 0.3; } catch (e) { return s.z - 0.3; } }
function dgZ(z, K){ var b = null; K.S2.seats.forEach(function(s){ if (s.cls !== 'CREW' && Math.abs(s.z - z) < 0.06) b = b == null ? dg(s, K) : Math.max(b, dg(s, K)); }); return b == null ? z : b; }
function face(){ return window.__PS_CAB2__ && __PS_CAB2__.sitRy != null ? __PS_CAB2__.sitRy : Math.PI; }
function tourne(W, y, dt, v){ var d = y - W.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); W.yaw += Math.sign(d) * Math.min(Math.abs(d), (v || 5) * dt); return Math.abs(d) < 0.12; }
function cote(W, tx, tz, v, dt){ var ok = tourne(W, face(), dt), dx = tx - W.x; W.z += Math.sign(tz - W.z) * Math.min(Math.abs(tz - W.z), 0.5 * dt); play(W, 'Idle_Loop', 0.15); if (!ok || Math.abs(tz - W.z) > 0.03) return false;
  if (Math.abs(dx) < 0.012) { W.x = tx; if (W.h) W.h.cote = null; return true; } var st = Math.min(Math.abs(dx), v * dt); W.x += Math.sign(dx) * st; W.uc = ((W.uc || 0) + st / 0.28) % 1; if (W.h) W.h.cote = { u: W.uc, dir: Math.sign(dx) * (Math.cos(W.yaw) >= 0 ? 1 : -1) }; return false; }
/* pieds fixes : le corps recule vers l'assise exactement de ce que les pieds avancent dans le geste */
function pieds(h){ var B = h && h.rig && h.rig.B; if (!B || !B.foot_l) return null; h.obj.updateMatrixWorld(true); var a = h.obj.worldToLocal(B.foot_l.getWorldPosition(_v)).z, b = h.obj.worldToLocal(B.foot_r.getWorldPosition(_v)).z; return (a + b) / 2 * h.obj.scale.y; }
function assoir(W, zd, zf, dt, lever){ var p = pieds(W.h), k = Math.min(1, W.t / (lever ? 1.1 : 1.6)); if (p == null) { W.z += ((lever ? zd : zf) - W.z) * Math.min(1, dt * 3); return; } if (W.p0 == null) W.p0 = lever ? null : p; var z = lever ? zd + Math.max(0, p) * (1 - ez(0.75, 1, k)) : zd + Math.max(0, p - W.p0); if (lever) W.z = Math.min(W.z, Math.max(zd, z)); else W.z = z + (zf - z) * ez(0.55, 1, k); }
/* avancer dans l'allée n° ia, qui se décale d'une classe à l'autre */
function suitAllee(W, tz, st){ if (window.__PS_MOI__ && __PS_MOI__.devant(W, W.x, tz)) return false; var AM = window.__PS_AMEN__, z0 = W.z, x0 = W.x; W.z += Math.sign(tz - W.z) * Math.min(Math.abs(tz - W.z), st); var x = AM.xAllee(W.ia, W.z); W.x += Math.max(-st, Math.min(st, x - W.x)); if (Math.hypot(W.x - x0, W.z - z0) > 1e-5) W.yaw = Math.atan2(W.x - x0, W.z - z0); return Math.abs(tz - W.z) < 0.02 && Math.abs(x - W.x) < 0.03; }
BD.util = { play: play, blocked: blocked, mv: mv, drop: drop, suitAllee: suitAllee, dg: dg, dgZ: dgZ, cote: cote, assoir: assoir, face: face, tourne: tourne };
function bagHand(){}   /* 24/12/2026 : la valise suit la main après la pose du corps (acces.ts, sac) */
/* ---------- prendre, soulever et ranger la valise (STAB-002, 19/12) ----------
   Avant, la valise suivait son propre trajet et les mains essayaient de la rejoindre : au-delà de 60 % du geste elle montait seule (0,5 à 1,4 m
   des mains, pour un bras de 0,47 m). Désormais la charge est toujours ramenée dans la portée des bras ; c'est le corps qui s'accroupit, avance
   d'un pas, se penche et tend les bras. Temps u : 0 à côté ; 0,14 devant soi ; 0,22 poignée rentrée (accroupi) ; 0,40 à hauteur de poitrine,
   seconde main ; 0,62 le haut de la valise posé sur le rebord du coffre ; 0,90 poussée à bout de bras, plus de la moitié de la valise est dans
   le coffre ; 1 elle a fini de glisser à plat, mains lâchées. */
/* pas vers le coffre : ce qui manque à l'allonge des bras, 46 cm au plus (debout devant le siège d'allée) */
function pasDe(W, B){ var d = B.x - W.x; return (Math.sign(d) || 1) * Math.max(0, Math.min(0.46, Math.abs(d) - 0.25)); }
/* place libre du coffre la plus proche de sa rangée (valises à 38 cm d'axe en axe au moins) */
function placeLibre(B, z0){ var b = null, d = 99, pris = B.contents.map(function(c){ return c.zs; }); for (var z = B.z0 + 0.2; z <= B.z1 - 0.2 + 1e-6; z += 0.04) { if (pris.some(function(q){ return q != null && Math.abs(q - z) < 0.38; })) continue; if (Math.abs(z - z0) < d) { d = Math.abs(z - z0); b = z; } } return b == null ? Math.min(B.z1 - 0.2, B.z0 + 0.22 + B.contents.length * 0.4) : b; }
function rangee(zs, z0){ var b = z0, d = Math.abs(zs - z0) < 0.3 ? 0 : 9; if (d) try { __PS_CAB2__.list.forEach(function(p){ var z = p.s && p.s.z; if (z != null && Math.abs(z - zs) < d) { d = Math.abs(z - zs); b = z; } }); } catch (e) {} return b; }
function ez(a, b, u){ u = Math.max(0, Math.min(1, (u - a) / (b - a))); return u * u * (3 - 2 * u); }
function takeBag(W, B, zs, K, fl){ var b = W.bag, g = K.S2.g, h = W.h, fd = Math.sign(B.x - W.x) || 1, HAUT = 1.195, DESSUS = 0.60; g.attach(b);
  var b0 = b.position.clone(), q0 = b.quaternion.clone(), sd = b0.z > W.z ? 1 : -1, yaw = Math.atan2(fd, 0), qUp = new T.Quaternion().setFromAxisAngle(_up, yaw);
  var tel = b.children.filter(function(c){ return c.position.y > 0.8; }).map(function(c){ return { c: c, y: c.position.y, s: c.scale.y, tube: c.position.y < 1 }; });
  lset(W.id, 'valise', 'EN COURS DE LEVAGE');
  var X = W.x, Z = W.z, REB = new T.Vector3(B.x, B.yb + 0.11, 0), P = function(x, y, z){ return new T.Vector3(X + fd * x, y, z); }, LI = W.load = { A: null, hold: { l: 0, r: 0 }, gp: {}, ecart: 0, libre: 0 };
  var FIN = new T.Vector3(B.x + fd * 0.08, B.yb + 0.11, zs), chemin = [[0, P(0.04, fl, Z + sd * 0.40)], [0.14, P(0.34, fl, Z + sd * 0.06)], [0.22, P(0.34, fl, Z)], [0.40, P(0.34, fl + 0.86, Z)], [0.62, P(Math.min(0.72, Math.abs(B.x - X) - 0.14), Math.min(B.yb - 0.2, fl + 1.5), Z + (zs - Z) * 0.6)], [0.80, FIN], [1, FIN]], kT = 1;
  function desire(u, o){ var i = 1; while (i < chemin.length - 1 && u > chemin[i][0]) i++; var a = chemin[i - 1], c = chemin[i]; o.copy(a[1]).lerp(c[1], ez(a[0], c[0], u)); kT = ez(0, 0.55, W.t); if (kT < 1) o.lerpVectors(b0, o.clone(), kT); return o; }
  /* inclinaison : debout, puis le haut de la valise appuyé sur le rebord du coffre, puis à plat */
  function oriente(u, o){ if (kT < 1) { b.quaternion.copy(q0).slerp(qUp, kT); return; } var k = ez(0.46, 0.60, u), dx = Math.max(0.05, (REB.x - o.x) * fd), an = Math.atan2(REB.y - o.y, dx); an = Math.max(0, Math.min(Math.PI / 2, an)) * (1 - ez(0.90, 0.98, u)); an = Math.PI / 2 + (an - Math.PI / 2) * k;
    b.quaternion.setFromAxisAngle(new T.Vector3(0, 0, 1), -fd * (Math.PI / 2 - an)).multiply(qUp); }
  function poignee(u){ var e = 1 - ez(0.15, 0.22, u); tel.forEach(function(t){ if (t.tube) { t.c.scale.y = Math.max(0.02, t.s * e); t.c.position.y = 0.59 + (t.y - 0.59) * e; } else t.c.position.y = DESSUS + (t.y - DESSUS) * e; }); return DESSUS + (HAUT - DESSUS) * e; }
  function prises(u){ var hy = poignee(u), hA = new T.Vector3(0, hy, hy > 0.62 ? -0.09 : 0), ly = 0.33 - 0.25 * ez(0.46, 0.62, u), G = {}, k = ez(0.42, 0.48, u);
    var cote = function(s){ return new T.Vector3(LI.sg[s] * 0.19, ly, 0); }; LI.w = {}; var R = ez(0.90, 0.97, u);
    ['l', 'r'].forEach(function(s){ if (s === LI.A) { G[s] = hA.clone().lerp(cote(s), k); LI.w[s] = ez(0, 0.25, W.t) * (1 - R); } else { G[s] = cote(s); LI.w[s] = ez(0.36, 0.42, u) * (1 - R); } }); return G; }
  var v1 = new T.Vector3(), v2 = new T.Vector3(), pos = new T.Vector3();
  LI.place = function(hh){ var u = W.u || 0; desire(u, pos); if (!hh) { oriente(u, pos); poignee(u); b.position.copy(pos); return; }
    var R = hh.rig.B, S = {}, L = {}; ['l', 'r'].forEach(function(s){ var a = R['upperarm_' + s].getWorldPosition(new T.Vector3()), m = R['lowerarm_' + s].getWorldPosition(v1), e = R['hand_' + s].getWorldPosition(v2); L[s] = (a.distanceTo(m) + m.distanceTo(e)) * 0.985; S[s] = g.worldToLocal(a); });
    if (!LI.A) { v1.copy(b0); LI.A = S.l.distanceTo(v1) < S.r.distanceTo(v1) ? 'l' : 'r'; LI.sg = {}; v1.set(1, 0, 0).applyQuaternion(qUp); var zl = S.l.z - S.r.z; LI.sg.l = v1.z * zl > 0 ? 1 : -1; LI.sg.r = -LI.sg.l; }
    var G = prises(u), tmp = {}, voulu = pos.clone();
    for (var it = 0; it < 16; it++) { var bouge = 0; oriente(u, pos); tmp.l = G.l.clone().applyQuaternion(b.quaternion); tmp.r = G.r.clone().applyQuaternion(b.quaternion); ['l', 'r'].forEach(function(s){ if (LI.w[s] < 0.5) return; v1.copy(pos).add(tmp[s]).sub(S[s]); var d = v1.length(); if (d > L[s]) { pos.addScaledVector(v1, (L[s] / d - 1) * 0.8); bouge = 1; } }); if (pos.y < fl) pos.y = fl; if (!bouge) break; }
    /* 0,90 → 1 : la valise glisse sur l'élan, depuis le point où les bras tendus l'ont laissée */
    if (u >= 0.90) { if (!LI.fin) { LI.fin = (LI.dern || pos).clone(); LI.glisse = LI.fin.distanceTo(voulu); LI.appui = 0.33 - Math.hypot(LI.fin.x - REB.x, LI.fin.y - REB.y); } pos.copy(LI.fin).lerp(voulu, ez(0.90, 1, u)); } else LI.dern = pos.clone(); oriente(u, pos);
    b.position.copy(pos); b.updateMatrixWorld(true); LI.G = G; };
  if (!h) return; var cible = function(s){ var f = function(){ f.w = LI.w ? LI.w[s] : 0; return LI.G && f.w > 0.001 ? b.localToWorld(LI.G[s].clone()) : null; }; return f; };
  h.targets = { arm_l: cible('l'), arm_r: cible('r') };
  h.lift = { pre: function(hh){ var u = W.u || 0, acc = ez(0.14, 0.22, u) * (1 - ez(0.25, 0.38, u)), pen = ez(0.55, 0.85, u) * (1 - ez(0.92, 1, u)); __PS_CORPS__.bend(hh, 0.75 * acc + (Math.abs(B.x - X) > 0.8 ? 0.62 : 0.35) * pen, 0.30 * acc * Math.min(1, (hh.rig.H || 1.7) / 1.7)); LI.place(hh); },
    post: function(hh){ if (!LI.G || !b.parent) return; var n = 0, d = new T.Vector3(), e = 0; ['l', 'r'].forEach(function(s){ if (LI.w[s] < 0.99) return; v1.copy(LI.G[s]); b.localToWorld(v1); g.worldToLocal(v1); hh.rig.B['hand_' + s].getWorldPosition(v2); g.worldToLocal(v2); d.add(v2).sub(v1); n++; });
      if (n) { d.divideScalar(n); b.position.add(d); if (b.position.y < fl) b.position.y = fl; b.updateMatrixWorld(true); ['l', 'r'].forEach(function(s){ if (LI.w[s] < 0.99) return; v1.copy(LI.G[s]); b.localToWorld(v1); if (v1.distanceTo(hh.rig.B['hand_' + s].getWorldPosition(v2)) > 0.01) __PS_CORPS__.reach(hh, 'arm', s, v1.clone()); e = Math.max(e, v1.distanceTo(hh.rig.B['hand_' + s].getWorldPosition(v2))); }); } LI.ecart = e; LI.tenue = n; } }; }
BD.ez = ez; BD.pasDe = pasDe;
var last = performance.now();
function tick(){ var now = performance.now(), Tt = Math.min(1, (now - last) / 1000); last = now; while (Tt > 0) { var dt = Math.min(0.05, Tt); Tt -= dt; tick1(dt, now); } }
function tick1(dt, now){ if (!BD.W.length && BINS.length) binTick(dt); if (BD.dirty && !BD.W.length && now - (BD.rb || 0) > 900) { BD.dirty = false; BD.rb = now; try { if (__PS_CAB2__.rebuild) __PS_CAB2__.rebuild(); } catch (e) {} } if (!BD.W.length) return; var K = cab(); if (!K) return; var fl = K.S2.floor;
  binTick(dt); BD.W.forEach(function(W){ W.px = W.x; W.pz = W.z; }); BD.W = BD.W.filter(function(W){ var pr = W.per; W.t += dt; if (W.kind === 'voisin') return voisinTick(W, dt, K, fl); if (W.kind === 'sortant') return window.__PS_SORTIE__.pas(W, dt, K, fl);
    if (W.ph === 'marche') { var tg = W.P[W.i]; if (!tg) { W.ph = W.kind === 'pax' ? (pr.hes ? 'cherche' : (W.bag && pr.stow ? 'range' : 'glisse')) : 'fin'; W.t = 0; return true; }
      var dx = tg[0] - W.x, dz = tg[1] - W.z, d = Math.hypot(dx, dz); W.dz = Math.abs(dz) > 0.05 ? Math.sign(dz) : W.dz;
      var bl = d > 0.01 ? blocked(W, dx / d, dz / d) : null; if (!bl && window.__PS_ACCUEIL__ && __PS_ACCUEIL__.tient(W, dt)) bl = W;
      if (W.shoveT > 0) { W.shoveT -= dt; play(W, 'Walk_Loop'); if (W.h.dir) W.h.dir(-1); }
      else if (bl) { W.wait += dt; play(W, W.wait > 1.5 ? pr.wait : 'Idle_Loop'); if (pr.greet && !W.greeted && W.wait > 0.5 && W.wait < 0.6) { /* coup d'œil au voisin */ } }
      else { W.wait = 0; var v = pr.spd * (W.i === 1 ? 0.8 : 1), st = Math.min(d, v * dt); if (d > 0.01) { if (W.ia != null && W.i === W.P.length - 1) { suitAllee(W, tg[1], st); } else { W.x += dx / d * st; W.z += dz / d * st; W.yaw = Math.atan2(dx, dz); } } play(W, 'Walk_Loop'); if (W.h && W.h.dir) W.h.dir(1); if (d < 0.02) W.i++; }
      /* salut de tête à l'équipage en entrant (une seule fois) */
      if (pr.greet && !W.greeted && W.i === 2 && W.t > 0.6) { W.greeted = 1; W.nod = 0.9; }
    } else if (W.ph === 'cherche') { play(W, 'Idle_LookAround_Loop'); if (W.t > 1.4) { W.ph = W.bag && pr.stow ? 'range' : 'glisse'; W.t = 0; } }
    else if (W.ph === 'range') { /* GO_3D_SUP § 08 : s'arrêter, se tourner vers le coffre, l'ouvrir, soulever la valise, la glisser, vérifier */
      if (!W.bin) { W.bin = binFor(W.seat, W.xa, W.seat.z); if (!W.bin) { if (!W.soute) { W.soute = 1; lset(W.id, 'valise', 'TRANSFÉRÉ EN SOUTE', 'soute', ''); if (W.bag) W.bag.visible = false; try { flash('Coffres pleins : valise de ' + W.name + ' confiée au PNC pour la soute', 'am'); } catch (e) {} } W.ph = 'glisse'; W.t = 0; return true; } }
      var B = W.bin; if (!W.stowed && B.busy && B.busy !== W) { play(W, pr.wait); W.t = 0; return true; } if (!W.stowed) { B.busy = W; pset(W.id, 'currentAction', 'range sa valise'); }
      if (W.zs == null) W.zs = placeLibre(B, W.seat.z); var zs = W.zs, zc = dgZ(rangee(zs, W.seat.z), K);   /* place dans le coffre ; rangée où se tenir (devant un siège, là où l'on a la place d'avancer) */
      /* d'abord se placer en face de la place libre, valise à la main : on ne lance pas une valise à un mètre de soi */
      if (!W.st0 && Math.abs(W.z - zc) > 0.05 && W.t < 6) { W.roule = 1; play(W, 'Walk_Loop'); mv(W, W.xa, zc, 0.6, dt); }
      else if (W.stowed) { /* rangée : retour à sa rangée */ if (Math.abs(W.z - dg(W.seat, K)) < 0.05 || W.t > 8) { W.ph = 'glisse'; W.t = 0; } else { play(W, 'Walk_Loop'); mv(W, W.xa, dg(W.seat, K), 0.6, dt); } }
      else { var yT = Math.atan2(B.x - W.x, 0); if (!W.st0) { W.st0 = 1; W.roule = 0; W.t = 0; W.openT = B.ang > 0.9 ? 0 : 0.9; play(W, 'Idle_Loop', 0.2); if (W.openT) setTimeout(function(){ B.target = 1; }, 350); if (W.bag) { W.lift = 1; takeBag(W, B, zs, K, fl); } }
        var dy = yT - W.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); W.yaw += dy * Math.min(1, dt * 6);   /* il se tourne vers le coffre */
        var tL = W.openT + 0.3, dur = Math.max(2.8, pr.stow + 1); W.u = Math.max(0, Math.min(1, (W.t - tL) / dur));
        W.pas = W.bag || W.u < 1 ? ez(0.48, 0.62, W.u) * (1 - ez(0.95, 1, W.u)) * pasDe(W, B) : 0; play(W, W.u > 0.49 && W.u < 0.61 ? 'Walk_Loop' : 'Idle_Loop', 0.15);   /* un pas vers le coffre, entre les rangées */
        if (W.u > 0.42 && !W.slid) { W.slid = 1; lset(W.id, 'valise', 'EN COURS DE RANGEMENT'); }
        if (W.bag && !(W.h && W.h.rig && window.__PS_CORPS__ && __PS_CORPS__.on)) W.load && W.load.place(null);   /* corps non calculé (téléphone, secours) : la valise suit le même trajet */
        if (W.bag && W.u >= 1) { if (W.h) { W.h.targets = null; W.h.lift = null; } W.load.place(null); B.contents.push(W); (BD.bagObjs = BD.bagObjs || []).push(W.bag); W.bag = null; lset(W.id, 'valise', 'RANGÉ EN COMPARTIMENT', 'coffre', B.id); }
        if (W.t > tL + dur + 0.4) { B.busy = null; if (W.h) { W.h.targets = null; W.h.lift = null; } W.stowed = 1; W.pas = 0; W.t = 0; } } }
    else if (W.ph === 'glisse' && !W.pchk && W.kind === 'pax') { W.pchk = 1; var Bk = blockersOf(W, K); if (Bk.length) { startPass(W, K, Bk); W.ph = 'passage'; W.t = 0; } return true; }
    else if (W.ph === 'passage') { /* recule d'un pas vers l'avant du rang, attend que les voisins soient sortis */ var G2 = W.grp;
      if (G2.out < G2.n) { if (mv(W, W.xa, dg(W.seat, K) - 0.6, 0.5, dt)) { play(W, W.t < 3 ? 'Idle_Loop' : pr.wait); W.yaw = 0; } else play(W, 'Walk_Loop'); pset(W.id, 'currentAction', 'attend que ses voisins le laissent passer'); }
      else { play(W, 'Walk_Loop'); if (mv(W, W.xa, dg(W.seat, K), 0.6, dt)) { W.ph = 'glisse'; W.t = 0; } } }
    else if (W.ph === 'glisse') { if (cote(W, W.seat.x, dg(W.seat, K), 0.42, dt)) { W.ph = 'assoit'; W.t = 0; W.p0 = null; W.yaw = face(); } }
    else if (W.ph === 'assoit') { play(W, 'Sitting_Enter', 0.15); assoir(W, dg(W.seat, K), W.seat.z + ((__PS_CAB2__ && __PS_CAB2__.sitDz) || 0.1), dt); if (W.t > 1.6) { if (W.grp) W.grp.done = true; W.ph = 'assis'; BD.st[W.id] = 'assis'; BD.seated++; BD.dirty = true; underSeat(W, K); pset(W.id, 'seated', true); pset(W.id, 'seatbeltFastened', true); pset(W.id, 'boardingStatus', 'INSTALLÉ'); pset(W.id, 'currentAction', 'assis'); drop(W); return false; } }
    else if (W.ph === 'fin') { /* pilote : passe la porte du poste ; PNC : reste à l'office (l'hôtesse « fixe » prend le relais) */ drop(W); return false; }
    /* hochement de tête (réaction) et léger balancement propre à chacun */
    if (W.nod > 0) { W.nod -= dt; play(W, 'Yes', 0.15); if (W.nod <= 0) W.anim = ''; }
    var sw = W.ph === 'marche' && !W.wait ? Math.sin(W.t * 5.4 + pr.ph) * pr.sway : 0;
    W.g.position.set(W.x + (W.pas || 0) + sw * Math.cos(W.yaw), fl, W.z - sw * Math.sin(W.yaw)); W.g.rotation.set(0, W.yaw, 0); if (W.ph === 'marche' || W.ph === 'cherche' || W.roule) bagHand(W); return true; }); if (BD.add && BD.add.length) { BD.W = BD.W.concat(BD.add); BD.add = []; }
  sep(dt); BD.W.forEach(function(W){ var m = W.px == null ? 1 : Math.hypot(W.x - W.px, W.z - W.pz) / dt; W.fige = m < 0.06 ? (W.fige || 0) + dt : 0; });
  if (BD.dirty && now - (BD.rb || 0) > 900) { BD.dirty = false; BD.rb = now; try { var CB = window.__PS_CAB2__; if (CB && CB.seats && CB.rebuild) CB.rebuild(); } catch (e) {} }
  if (BD.active && now - BD.t0 > 20 * 60000) BD.active = false; }
/* GO_3D_SUP § 09 : sac gardé avec soi, glissé sous le siège de devant (sur les genoux au premier rang, faute de siège devant) */
function underSeat(W, K){ var pb = W.pbag; if (!pb) return; var S2 = K.S2, seat = W.seat, front = S2.seats.some(function(s){ return Math.abs(s.x - seat.x) < 0.1 && s.z < seat.z - 0.3 && s.z > seat.z - 1.3 && s.cls !== 'CREW'; });
  K.S2.g.attach(pb); pb.rotation.set(0, Math.PI, 0); pb.scale.set(1, 1, 1); pb.position.set(seat.x, S2.floor, seat.z + (front ? -0.62 : -0.25)); pb.children.forEach(function(c){ c.position.x = 0; c.position.z = 0; c.position.y = front ? 0.14 : 0.6; c.rotation.set(0, 0, 0); });
  (BD.bagObjs = BD.bagObjs || []).push(pb); lset(W.id, 'perso', front ? 'RANGÉ SOUS LE SIÈGE' : 'TENU SUR LES GENOUX SI AUTORISÉ', front ? 'sous le siège de devant' : 'genoux'); W.pbag = null; }

/* ---------- GO_3D_SUP § 10 : laisser passer (ex. 12A arrive, 12B et 12C déjà assis) ----------
   Les voisins assis entre l'allée et le siège visé se lèvent (du plus proche de l'allée au plus éloigné), sortent dans l'allée,
   reculent vers l'arrière ; le passager entre, s'assoit ; les voisins reviennent dans l'ordre inverse (le plus proche du hublot
   d'abord) et se rassoient. Même personnage (même graine nom|siège) avant et après. */
var PASS = BD.pass = { n: 0, log: [] };
function blockersOf(W, K){ var S2 = K.S2, seat = W.seat, xa = W.xa, sd = Math.sign(seat.x - xa), L = (window.__PS_CAB2__ && __PS_CAB2__.list) || [];
  return L.filter(function(p){ var s2 = p.s; if (!s2 || p.id === W.id || Math.abs(s2.z - seat.z) > 0.25) return false; if (Math.sign(s2.x - xa) !== sd || Math.abs(s2.x - xa) >= Math.abs(seat.x - xa) - 0.1) return false; var st = BD.st[norm(p.id)]; return st === 'assis' || st === undefined; /* hors de la liste en cours d'embarquement : déjà assis */ })
    .sort(function(a, b){ return Math.abs(a.s.x - xa) - Math.abs(b.s.x - xa); }); }
var EXC = [['Pardon, excusez-moi, je suis au {S}.', 'Bien sûr, je vous laisse passer.'], ['Désolé de vous déranger, ma place est au {S}.', 'Aucun souci, on se lève.'], ['Excusez-moi, je peux passer ? J\'ai le {S}.', 'Oui, attendez, je détache ma ceinture.'], ['Bonjour ! Je crois que je suis à côté de vous, au {S}.', 'Ah, allez-y, je sors.'], ['Pardon… le {S}, c\'est par là ?', 'Oui, c\'est le hublot, je vous laisse la place.']];
function startPass(W, K, B){ var HU = window.__PS_HUMAN__, S2 = K.S2, n = B.length, grp = { done: false, n: n, out: 0, ids: [] }; W.grp = grp; PASS.n++;
  B.forEach(function(p, i){ var id = norm(p.id); BD.st[id] = 'debout'; grp.ids.push(id); pset(id, 'currentAction', 'se lève pour laisser passer ' + W.id); pset(id, 'seatbeltFastened', false); pset(id, 'seated', false);
    var h = HU && HU.ready() ? HU.make({ sex: (p.k === 'f' || p.k === 'cf') ? 'f' : 'm', child: p.k.charAt(0) === 'c', seed: hash(p.n + '|' + p.id) }) : null; if (h) h.obj.userData.trajet = 1; if (!h) { grp.out++; BD.st[id] = 'assis'; return; }
    var g = new T.Group(); g.add(h.obj); S2.g.add(g); var sdz = (__PS_CAB2__.sitDz != null ? __PS_CAB2__.sitDz : 0.1);
    (BD.add = BD.add || []).push({ kind: 'voisin', g: g, h: h, id: id, name: p.n, seat: p.s, xa: W.xa, x: p.s.x, z: p.s.z + sdz, yaw: __PS_CAB2__.sitRy != null ? __PS_CAB2__.sitRy : Math.PI, ph: 'leve', t: -i * 0.8, anim: '', grp: grp,
      slotZ: W.seat.z + 0.8 + 0.6 * (n - 1 - i), back: (n - 1 - i) * 0.9, per: { wait: ['Idle_Loop', 'Idle_FoldArms_Loop', 'Idle_LookAround_Loop'][Math.floor(rnd(hash(p.n), 9) * 3)] } }); });
  PASS.log.push({ who: W.id, blockers: grp.ids.slice(), t: Math.round(performance.now()) }); if (PASS.log.length > 40) PASS.log.shift();
  try { if (__PS_CAB2__.seatedTick) __PS_CAB2__.seatedTick(); if (__PS_CAB2__.rebuild) __PS_CAB2__.rebuild(); } catch (e) {}
  try { var CV = window.__PS_CONV__, b0 = B[0]; if (CV && CV.on && !CV.busy && view === 'cab') { var ex = EXC[Math.floor(hash(W.name + W.id) * EXC.length)], sx = function(n){ return window.__PS_SEXE__ ? (/f$/.test(__PS_SEXE__(n)) ? 'f' : 'm') : 'm'; };
    CV.run({ where: 'Cabine · rang ' + (W.id.match(/\d+/) || [''])[0], pair: [{ id: W.id, n: W.name, sex: sx(W.name), lab: String(W.name).split(/\s+/)[1] || W.name, vol: 0.85 }, { id: b0.id, n: b0.n, sex: (b0.k === 'f' || b0.k === 'cf') ? 'f' : 'm', lab: String(b0.n).split(/\s+/)[1] || b0.n, vol: 0.85 }], lines: [[0, ex[0].replace('{S}', W.id)], [1, ex[1]]] }); } } catch (e) {} }
function mv(W, tx, tz, v, dt){ if (window.__PS_MOI__ && __PS_MOI__.devant(W, tx, tz)) return false; var dx = tx - W.x, dz = tz - W.z, d = Math.hypot(dx, dz); if (d < 0.02) { W.x = tx; W.z = tz; return true; } var st = Math.min(d, v * dt); W.x += dx / d * st; W.z += dz / d * st; W.yaw = Math.atan2(dx, dz); return false; }
function voisinTick(W, dt, K, fl){ var G = W.grp, sdz = (__PS_CAB2__.sitDz != null ? __PS_CAB2__.sitDz : 0.1), sry = __PS_CAB2__.sitRy != null ? __PS_CAB2__.sitRy : Math.PI;
  if (W.ph === 'leve') { if (W.t < 0) play(W, 'Sitting_Idle_Loop', 0); else { play(W, 'Sitting_Exit', 0.15); assoir(W, dg(W.seat, K), 0, dt, true); if (W.t > 1.1) { W.ph = 'sort'; W.t = 0; } } }
  else if (W.ph === 'sort') { if (cote(W, W.xa, dg(W.seat, K), 0.42, dt)) { W.ph = 'recule'; W.t = 0; } }
  else if (W.ph === 'recule') { play(W, 'Walk_Loop'); if (mv(W, W.xa, W.slotZ, 0.7, dt)) { W.ph = 'attend'; W.t = 0; G.out++; W.yaw = Math.PI; pset(W.id, 'currentAction', 'attend dans l\'allée'); } }
  else if (W.ph === 'attend') { W.yaw = Math.PI; play(W, W.per.wait); if (G.done) { G.dt = (G.dt || 0); if (W.t > W.back && W.tw == null) W.tw = 0; if (W.tw != null) { W.ph = 'revient'; W.t = 0; } } else W.t = 0; }
  else if (W.ph === 'revient') { play(W, 'Walk_Loop'); if (mv(W, W.xa, dg(W.seat, K), 0.7, dt)) { W.ph = 'rentre'; W.t = 0; } }
  else if (W.ph === 'rentre') { if (cote(W, W.seat.x, dg(W.seat, K), 0.42, dt)) { W.ph = 'rassoit'; W.t = 0; W.p0 = null; W.yaw = sry; } }
  else if (W.ph === 'rassoit') { play(W, 'Sitting_Enter', 0.15); assoir(W, dg(W.seat, K), W.seat.z + sdz, dt); if (W.t > 1.6) { BD.st[W.id] = 'assis'; pset(W.id, 'seated', true); pset(W.id, 'seatbeltFastened', true); pset(W.id, 'currentAction', 'assis'); drop(W);
      try { if (__PS_CAB2__.seatedTick) __PS_CAB2__.seatedTick(); if (__PS_CAB2__.rebuild) __PS_CAB2__.rebuild(); } catch (e) {} return false; } }
  W.g.position.set(W.x, fl, W.z); W.g.rotation.set(0, W.yaw, 0); return true; }
/* Physique (auteur, 19/12/2026 : « un personnage ne traverse aucun objet », capture : passagers debout fondus les uns dans les autres) :
   deux personnes debout ne s'interpénètrent jamais. Après chaque pas, celui qui se rapprocherait à moins de MINP d'un autre reprend sa
   position précédente (il attend). Si la gêne est un passager qui fait la queue dans l'allée, celui-ci recule d'un pas (pas joué à
   l'envers) pour libérer la place : un voyageur qui recule pour laisser sortir ses voisins n'est plus bloqué. */
var MINP = 0.42, SEP = { held: 0, shoved: 0, minD: 9 };
function upright(o){ return o.g && o.ph !== 'assis' && o.ph !== 'assoit' && o.ph !== 'rassoit' && o.ph !== 'leve'; }
function lim(a, b){ return MINP * (a.child || b.child ? 0.82 : 1); }
function freeAt(o, x, z, A, skip){ for (var j = 0; j < A.length; j++) { var q = A[j]; if (q === o || q === skip) continue; var dn = Math.hypot(x - q.x, z - q.z); if (dn < lim(o, q) && dn < Math.hypot(o.x - q.x, o.z - q.z) - 1e-4) return false; } return true; }
function shove(o, by, need, dt, A, depth){ if (o.ph !== 'marche' || depth > 4) return false; var sg = Math.sign(o.z - by.z) || -(o.dz || 1), st = Math.min(need + 0.01, 0.6 * dt), nz = o.z + sg * st;
  if (!freeAt(o, o.x, nz, A, by)) { var q = null; for (var j = 0; j < A.length; j++) { var c = A[j]; if (c !== o && c !== by && Math.hypot(o.x - c.x, nz - c.z) < lim(o, c)) { q = c; break; } } if (!q || !shove(q, o, st, dt, A, depth + 1) || !freeAt(o, o.x, nz, A, by)) return false; }
  o.z = nz; o.shoveT = 0.35; if (o.g) o.g.position.z = nz; SEP.shoved++; return true; }
/* deux corps déjà l'un dans l'autre (reprise après une pause, changement de vue) : le second recule sur son propre chemin jusqu'à ce que la place soit libre */
function ecarter(A, dt){ for (var i = 0; i < A.length; i++) for (var j = i + 1; j < A.length; j++) { var a = A[i], b = A[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = lim(a, b) - 0.03; if (d >= m) continue; var q = b.ph === 'marche' || a.ph !== 'marche' ? b : a, o = q === b ? a : b, P0 = q.P && q.P[Math.max(0, (q.i || 1) - 1)], ux, uz, l; if (P0 && (l = Math.hypot(P0[0] - q.x, P0[1] - q.z)) > 0.05) { ux = (P0[0] - q.x) / l; uz = (P0[1] - q.z) / l; } else { ux = q.i <= 1 ? -1 : 0; uz = q.i <= 1 ? 0 : (q.z - o.z || 1) > 0 ? 1 : -1; } var st = Math.min(m - d + 0.01, 0.9 * dt); q.x += ux * st; q.z += uz * st; q.px = q.x; q.pz = q.z; SEP.ecart = (SEP.ecart || 0) + 1; } }
BD.debout = function(){ return BD.W.filter(upright); };
function sep(dt){ var A = BD.W.filter(upright); if (A.length < 2) return; ecarter(A, dt);
  for (var it = 0; it < 2; it++) A.forEach(function(W){ if (W.px == null || (W.x === W.px && W.z === W.pz)) return;
    for (var j = 0; j < A.length; j++) { var o = A[j]; if (o === W) continue; var m = lim(W, o), dn = Math.hypot(W.x - o.x, W.z - o.z), d0 = Math.hypot(W.px - o.x, W.pz - o.z); if (dn >= m || dn >= d0 - 1e-4) continue;
      if (W.ph !== 'marche' && o.ph === 'marche') { shove(o, W, m - dn, dt, A, 0); dn = Math.hypot(W.x - o.x, W.z - o.z); if (dn >= m || dn >= d0 - 1e-4) continue; }
      W.x = W.px; W.z = W.pz; if (W.g) { W.g.position.x = W.x; W.g.position.z = W.z; } SEP.held++; break; } });
  for (var a = 0; a < A.length; a++) for (var b = a + 1; b < A.length; b++) SEP.minD = Math.min(SEP.minD, Math.hypot(A[a].x - A[b].x, A[a].z - A[b].z)); }
BD.sep = SEP;
function drop(W){ try { if (W.g && W.g.parent) W.g.parent.remove(W.g); if (W.h && window.__PS_HUMAN__) __PS_HUMAN__.drop(W.h); } catch (e) {} }
function clearW(){ BD.W.forEach(drop); BD.W = []; }
/* tout le monde à sa place, coffres fermés (l'avion part, ou l'élève passe à une étape suivante) */
BD.finir = function(){ clearW(); Object.keys(BD.st).forEach(function(k){ BD.st[k] = 'assis'; }); BINS.forEach(function(b){ b.busy = null; b.target = 0; }); BD.dirty = true; };
setInterval(function(){ try { tick(); } catch (e) { BD.err = String(e && e.stack || e); } }, 33);
/* fin de l'embarquement : tout le monde assis */
setInterval(function(){ if (BD.active && !BD.W.length && Object.keys(BD.st).every(function(k){ return BD.st[k] === 'assis'; }) && Object.keys(BD.st).length) { BD.active = false; BD.dirty = true; closeAll(); } else if (BD.active && !BD.W.length && performance.now() - (BD.lastW || 0) > 25000 && BINS.some(function(b){ return b.target > 0; })) closeAll(); if (BD.W.length) BD.lastW = performance.now(); }, 2000);

/* 24/12/2026 : la cabine n'est plus dessinée dans les vues extérieures pendant l'embarquement ; son repère n'est pas celui de la coque et elle
   apparaissait par-dessus le fuselage (tous les appareils). Les personnes entrées continuent leur chemin, visibles en vue cabine. */
if (typeof placeCamera === 'function' && !placeCamera.__psc) { var _pc = placeCamera; placeCamera = function(){ var r = _pc.apply(this, arguments); try { if (view !== 'cab' && view !== 'ck' && CABIN.G.visible) CABIN.G.visible = false; } catch (e) {} return r; }; placeCamera.__psc = 1; }
if (typeof startMission === 'function' && !startMission.__psc) { var _sm = startMission; startMission = function(){ BD.active = false; BD.st = {}; clearW(); return _sm.apply(this, arguments); }; startMission.__psc = 1; }
})();`;
