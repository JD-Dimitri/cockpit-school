/** ACCES — monter à bord et descendre sans passerelle (auteur, 24/12/2026 18:57 : « le passager traverse l'avion sans monter les escaliers et
 *  disparaît ; on doit observer les mouvements des jambes, les escaliers… ici et dans tous les modèles »).
 *
 *  Cause : le chemin des personnes était une ligne plate au niveau du sol, arrêtée dans la paroi ; l'escalier n'était qu'un décor et la
 *  coque n'avait pas d'ouverture. Ici, l'accès de chaque appareil est une suite d'APPUIS (sol, marches, seuil, plancher). La personne avance
 *  d'appui en appui : un pied porteur posé sur sa marche, l'autre qui passe à la suivante ; genoux et hanches suivent (cinématique inverse
 *  de corps.ts), le corps monte quand la jambe d'appui se tend, une main tient la rampe, l'autre porte la valise, la tête se baisse sous la porte.
 *   - Learjet 60 : escalier intégré à la porte (learjet.ts) ; S-76 : marches escamotables ; H125, R44, C172 : marchepied puis assise ;
 *     Rafale : échelle de bord, verrière ouverte.
 *   - La descente (débarquement) parcourt les mêmes appuis en sens inverse, face à la marche (dos au vide à l'échelle).
 *  Formes et cotes des marchepieds et des portes : [ESTIMÉ], ajustées à la coque des modèles du simulateur. */
export const ACCES_EXT = String.raw`(function(){
if (window.__PS_ACCES__ || typeof THREE === 'undefined') return;
var T = THREE, AC2 = window.__PS_ACCES__ = { err: '', g: null, k: '', open: 0, want: 0, spec: spec, lp: lp, place: place, frame: frame, tick: tick, cam: cam };
var PAS = 0.85, ECH = 0.95, ASSISE = 2.6;   /* un pas de marche = 0,85 m équivalent (0,65 s à 1,3 m/s) */
function V(x, y, z){ return new T.Vector3(x || 0, y || 0, z || 0); }
function sm(x){ x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
function mix(a, b, k){ return a + (b - a) * k; }

/* ---------- accès de chaque appareil, en repère avion (avant −z, gauche −x) ; côté gauche décrit, droite par symétrie ---------- */
var CACHE = {};
function spec(sd, rang){ var k = ACK + '|' + sd + '|' + (rang || 0); if (CACHE[k]) return CACHE[k]; var g = -A.yOff, e = A.eye, q = null, i;
  if (ACK === 'lj60') { var sx = -0.95, sy = -0.62, run = 1.25, L = Math.hypot(run, sy - g), an = Math.atan2(sy - g, run), n = 5; q = { z: e[2] + 1.3, m: [], sol: -0.62, fin: [[-0.7, -0.62], [-0.38, -0.62]], y1: 0.76, hw: 0.42, bag: 1, duck: 0.5, rampe: { x0: sx - 0.75 * Math.sin(an), y0: sy + 0.75 * Math.cos(an), p: (sy - g) / run, dz: 0.41 }, porte: 'haut' };
    for (i = n - 1; i >= 0; i--) { var px = -(i + 0.5) * L / n; q.m.push([sx + px * Math.cos(an) - 0.075 * Math.sin(an), sy + px * Math.sin(an) + 0.075 * Math.cos(an)]); } }
  else if (ACK === 's76') { q = { z: e[2] + 1.9, m: [], sol: -0.7, fin: [[-0.74, -0.7], [-0.4, -0.7]], y1: 0.8, hw: 0.45, bag: 1, duck: 0.36, marches: 1, porte: 'arriere' }; var N = 5, R = (-0.7 - g) / (N + 1); for (i = 1; i <= N; i++) q.m.push([-1.08 - (N - i) * 0.27, g + R * i]);
    q.rampe = { x0: -1.08, y0: g + R * N + 0.88, p: R / 0.27, dz: 0.43 }; }
  else if (ACK === 'h125') q = { z: e[2] + 0.55, m: [[-1.2, g + 0.36], [-1.0, g + 0.74]], sol: -0.55, fin: [[-0.7, -0.55]], y1: 0.7, hw: 0.4, duck: 0.8, plaques: 1, siege: [-0.3, -0.6], porte: 'avant' };
  else if (ACK === 'r44') q = { z: e[2] + 0.5, m: [[-1.14, g + 0.34], [-0.86, g + 0.7]], sol: -0.42, fin: [[-0.52, -0.42]], y1: 0.58, hw: 0.36, duck: 1.0, plaques: 1, siege: [-0.2, -0.55], porte: 'avant' };
  else if (ACK === 'c172') q = { z: e[2] + 0.62, m: [[-0.86, g + 0.4]], sol: -0.2, y1: 0.68, hw: 0.38, duck: 0.95, plaques: 1, siege: [-0.12, -0.42], porte: 'avant' };
  else if (ACK === 'rafale') { q = { z: e[2] + 0.05, m: [], sol: 0, echelle: 1, duck: 0.15, siege: [0, -0.12], dz: rang ? 1.5 : 0, porte: '' }; for (i = 1; i <= 9; i++) q.m.push([-1.22 + 0.042 * i, g + 0.3 * i]); }
  else q = { z: e[2] + 0.6, m: [], sol: g, fin: [[-0.5, g]], duck: 0, porte: '' };
  q.g = g; q.sd = sd; q.gap = q.echelle ? 15 : q.siege ? 5.2 : 2.6;
  var m0 = q.m[0] || [-1.2, g], b = m0[0] - (q.echelle ? 0.12 : 0.36); q.base = b;
  q.pl = [[b, g]].concat(q.m, q.fin || []).map(function(p){ return [-sd * p[0], p[1], q.z]; });
  q.ap = [[sd * 23.2, g, q.z + 8.4], [sd * (Math.abs(b) + 5.2), g, q.z + 1.6], [sd * (Math.abs(b) + 0.75), g, q.z], [sd * Math.abs(b), g, q.z]];
  q.La = 0; for (i = 0; i < q.ap.length - 1; i++) q.La += Math.hypot(q.ap[i + 1][0] - q.ap[i][0], q.ap[i + 1][2] - q.ap[i][2]);
  q.N = q.pl.length - 1; q.pas = q.echelle ? ECH : PAS; q.Li = q.fin && !q.siege ? 1.9 : 0; q.Lp = q.La + q.N * q.pas + (q.siege ? ASSISE : q.Li);   /* Li : couloir de la cabine, après le seuil */ return CACHE[k] = q; }
function cote(p, crew){ return typeof A !== 'undefined' && A.kind === 'rw' && crew && /Commandant/.test((p && p.s) || '') && ACK !== 's76' ? 1 : -1; }   /* hélicoptères légers : le commandant est assis à droite */
AC2.pour = function(w){ var q = spec0(w); return window.__PS_RAFALE__ ? surPont(q) : q; };
function spec0(w){ return spec(cote(w.p, w.crew), ACK === 'rafale' && /Copilote/.test((w.p && w.p.s) || '') ? 1 : 0); }
/* ---------- porte-avions (01/01/2027 19:52) : le chemin ordinaire (23 m sur le côté) sortait du pont et finissait au-dessus de la mer. À bord, les pilotes passent devant le nez,
   longent l'îlot en évitant l'équipe, les véhicules et les avions parqués, et entrent par sa porte arrière (PORTE, repère du navire : x tribord, z arrière). ---------- */
var PORTE = [23.7, -7.9], PC = { k: '' };
function surPont(q){ var B = window.__PS_BRIDGE__, a = B && B.anc && B.anc(), n = a && a.userData.pont, R = window.__PS_RAFALE__, P3 = window.__PS_PA3D__; if (!n || !q.echelle) return q; var d = S.psi - R.PA.hdg * Math.PI / 180, k = [n.x.toFixed(1), n.z.toFixed(1), d.toFixed(2)].join('|'); if (PC.k !== k) PC = { k: k, q: {} }; var c = (q.dz ? 1 : 0); if (PC.q[c]) return PC.q[c];
  var C = Math.cos(d), N = Math.sin(d), nav = function(x, z){ return [n.x + x * C - z * N, n.z + x * N + z * C]; }, av = function(p){ var x = p[0] - n.x, z = p[1] - n.z; return [x * C + z * N, -x * N + z * C]; };
  var e = q.ap.length, L = [nav(q.ap[e - 2][0], q.ap[e - 2][2]), nav(q.ap[e - 2][0] * 1.25, -9.6), nav(0, -11.4), nav(5.5, -9.6)], f = L[L.length - 1], G = [[23.4, -2.6], PORTE], O = [], i, j;
  (P3 && P3.equipe || []).forEach(function(m){ if (m.parent && m.parent === (P3.g || R.PA.mesh)) O.push([m.position.x, m.position.z, 1.1]); }); for (i = -40; i <= -6; i += 1.5) O.push([20, i, 2]); (P3 && P3.parc || []).forEach(function(p){ O.push([p[0], p[1], 9.5]); });
  /* trajet vers l'arrière de l'îlot : points tous les 2 m, écartés des obstacles et de l'avion, puis lissés */ var g = G[0], D = Math.hypot(g[0] - f[0], g[1] - f[1]), m = Math.max(2, Math.round(D / 2)), T2 = []; for (i = 1; i < m; i++) T2.push([f[0] + (g[0] - f[0]) * i / m, f[1] + (g[1] - f[1]) * i / m]);
  for (j = 0; j < 60; j++) { for (i = 0; i < T2.length; i++) { var p0 = T2[i - 1] || f, p1 = T2[i + 1] || g, p = T2[i]; p[0] += ((p0[0] + p1[0]) / 2 - p[0]) * 0.3; p[1] += ((p0[1] + p1[1]) / 2 - p[1]) * 0.3; }
    T2.forEach(function(p){ O.forEach(function(o){ var x = p[0] - o[0], z = p[1] - o[1], l = Math.hypot(x, z) || 0.01; if (l < o[2]) { p[0] = o[0] + x / l * o[2]; p[1] = o[1] + z / l * o[2]; } }); var v = av(p); if (Math.abs(v[0]) < 7 && v[1] > -9 && v[1] < 9) { var s = nav(7, v[1]); p[0] = s[0]; p[1] = s[1]; } var b = P3 && P3.bordD ? P3.bordD(p[1]) - 2 : 1e9; p[0] = Math.min(p[0], b); }); }
  var W = L.concat(T2, G).map(av).map(function(p){ return [p[0], q.g, p[1]]; }).reverse(); W.push(q.ap[e - 1]); var r = Object.assign({}, q, { ap: W, La: 0, pont: 1 }); for (i = 0; i < W.length - 1; i++) r.La += Math.hypot(W[i + 1][0] - W[i][0], W[i + 1][2] - W[i][2]); r.Lp = r.La + q.N * q.pas + ASSISE; AC2.chemin = L.concat(T2, G); return PC.q[c] = r; }
function lp(){ return spec(-1).Lp; }

/* ---------- position et pose d'une personne à la distance s ---------- */
function tourne(w, y, dt){ if (w.yaw == null) w.yaw = y; var d = y - w.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; w.yaw += d * (1 - Math.exp(-dt * 7)); return w.yaw; }
function clip(w, n, f){ var h = w.g.userData.h; if (h && w.qa !== n) { h.play(n, f == null ? 0.25 : f); w.qa = n; } }
function place(w, s, held){ var q = AC2.pour(w), h = w.g.userData.h, now = performance.now(), dt = Math.min(0.2, (now - (w.lt || now)) / 1000); w.lt = now; var x = w.inb ? s : q.Lp - s, dir = q.sd < 0 ? Math.PI / 2 : -Math.PI / 2, u = 0; x = Math.max(0, Math.min(q.Lp, x));
  if (h) { h.acc = null; h.penche = 0; } devant(w.g); dedans(w.g, !!(q.Li || (q.siege && !q.echelle)) && x >= q.La + q.N * q.pas && (x < q.Lp || !!q.siege)); w.phase = 'sol';
  if (x < q.La) { var acc = 0, i = 0; for (; i < q.ap.length - 2; i++) { var l = Math.hypot(q.ap[i + 1][0] - q.ap[i][0], q.ap[i + 1][2] - q.ap[i][2]); if (acc + l > x) break; acc += l; } var a = q.ap[i], b = q.ap[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), t = Math.min(1, (x - acc) / L);
    w.g.position.set(mix(a[0], b[0], t), q.g, mix(a[2], b[2], t)); w.g.rotation.set(0, tourne(w, Math.atan2(b[0] - a[0], b[2] - a[2]) + (w.inb ? 0 : Math.PI), dt) + (h ? 0 : Math.PI), 0); clip(w, held ? 'Idle_Loop' : w.crew ? 'Walk_Formal_Loop' : 'Walk_Loop'); return; }
  u = (x - q.La) / q.pas;
  if (q.Li && u >= q.N) { var ri = racine(q, q.N - 1e-4), di = Math.min(q.Li, x - q.La - q.N * q.pas); w.g.position.set(ri[0], ri[1], ri[2] + di); w.phase = 'couloir'; if (h) h.penche = q.duck; clip(w, held ? 'Idle_Loop' : w.crew ? 'Walk_Formal_Loop' : 'Walk_Loop'); w.g.rotation.set(0, tourne(w, w.inb ? 0 : Math.PI, dt) + (h ? 0 : Math.PI), 0); return; }
  if (u < q.N || !q.siege) { u = Math.min(q.N - 1e-4, u); var r = racine(q, u); w.g.position.set(r[0], r[1], r[2]); w.phase = q.echelle ? 'echelle' : 'marches'; clip(w, 'Idle_Loop', 0.2);
    w.g.rotation.set(0, tourne(w, q.echelle || w.inb ? dir : dir + Math.PI, dt) + (h ? 0 : Math.PI), 0); if (h) h.acc = { q: q, u: u, face: q.echelle || w.inb ? 1 : -1, w: w, k: Math.min(1, w.inb ? u / 0.3 : (q.N - u) / 0.3 + (q.Li ? 0 : 1)) }; return; }
  /* assise : pivote vers l'avant en s'asseyant, la tête baissée passe sous l'encadrement */
  var k = Math.min(1, (x - q.La - q.N * q.pas) / ASSISE), r1 = racine(q, q.N - 1e-4), e = sm(k), sx = -q.sd * q.siege[0] , sz = q.z + (q.dz || 0);
  w.g.position.set(mix(r1[0], sx, sm(k * (q.echelle ? 1.15 : 1.9))), mix(r1[1], q.siege[1], sm(k * 1.5 - 0.1)) + (q.echelle ? 0.62 * Math.sin(Math.PI * Math.min(1, k * 1.1)) : 0), mix(r1[2], sz, e)); w.phase = 'assise';
  var dy = Math.PI - dir; while (dy > Math.PI) dy -= 2 * Math.PI; w.yaw = dir + dy * sm(k * 1.4 - 0.15); w.g.rotation.set(0, w.yaw + (h ? 0 : Math.PI), 0);  clip(w, k > (q.echelle ? 0.12 : 0.34) ? 'Sitting_Idle_Loop' : 'Idle_Loop', 0.45);
  if (h) h.acc = { q: q, u: q.N, assise: k, face: 1, w: w, k: 1 }; }
/* corps entre ses deux pieds ; hauteur : le plus bas des deux appuis, il monte pendant que la jambe porteuse se tend */
function racine(q, u){ var P = q.pl, i = Math.floor(u), f = u - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[Math.min(q.N, i + 1)], dec = q.echelle ? q.sd * 0.27 : 0;
  return [mix((a[0] + b[0]) / 2, (b[0] + c[0]) / 2, f) + dec * Math.min(1, u), mix(Math.min(a[1], b[1]), Math.min(b[1], c[1]), sm(f)) - (q.echelle ? 0.05 * Math.min(1, u) : 0), b[2]]; }   /* échelle : genou d'appui gardé souple */
AC2.racine = racine;
/* appui de chaque pied : { l: [x, y, z], r: … , vol: pied en l'air } */
function pieds(q, u){ var P = q.pl, i = Math.floor(u), f = u - i, st = P[i], a = P[Math.max(0, i - 1)], c = P[Math.min(q.N, i + 1)], haut = c[1] > a[1] + 0.02;
  var kx = haut ? sm((f - 0.2) / 0.8) : sm(f), ky = haut ? sm(f * 1.45) : sm(f), bosse = (q.echelle ? 0.05 : 0.09) * Math.sin(Math.PI * f), rec = q.echelle ? q.sd * 0.13 * Math.sin(Math.PI * f) : 0;
  var vol = [mix(a[0], c[0], kx) + rec, mix(a[1], c[1], ky) + bosse, st[2]], o = {}, port = i % 2 ? 'l' : 'r', air = port === 'l' ? 'r' : 'l'; o[port] = st.slice(); o[air] = vol; o.vol = air; o.i = i; o.f = f; return o; }
AC2.pieds = pieds;

/* ---------- pose : après l'animation et corps.ts (humains.ts, tick) ---------- */
var qa = new T.Quaternion(), qb = new T.Quaternion();
function tourner(b, ax, an){ b.parent.getWorldQuaternion(qa); var a = ax.clone().applyQuaternion(qa.invert()).normalize(); b.quaternion.premultiply(qb.setFromAxisAngle(a, an)); b.updateMatrixWorld(true); }
function os(h){ if (h.accB) return h.accB; var B = {}; h.obj.traverse(function(o){ if (o.isBone) B[o.name] = o; }); return h.accB = B; }
function frame(h){ var a = h.acc; if (!a || !h.obj.parent) { try { if (h.penche && h.obj.parent) { var BP = os(h), la = V(1, 0, 0).transformDirection(h.obj.parent.matrixWorld); ['spine_01', 'spine_02', 'spine_03'].forEach(function(n){ if (BP[n]) tourner(BP[n], la, h.penche / 3); }); } sac(h, null); } catch (e) { AC2.err = String(e && e.stack || e); } return; } try {
  var CO = window.__PS_CORPS__; if (!CO) return; var q = a.q, B = os(h), g = h.obj.parent, anc = g.parent; if (!anc || !B.thigh_l) return; g.updateMatrixWorld(true);
  var fw = V(0, 0, 1).transformDirection(g.matrixWorld), lat = V(1, 0, 0).transformDirection(g.matrixWorld), up = V(0, 1, 0).transformDirection(g.matrixWorld), W = function(p){ return anc.localToWorld(V(p[0], p[1], p[2])); };
  /* buste : légère inclinaison dans la montée, puis on se baisse sous la porte */
  var bas = a.assise != null ? 1 - sm(a.assise * 1.6 - 0.3) : q.fin ? sm((a.u - (q.N - (q.siege ? 1.7 : 2.6))) / 1.5) : sm((a.u - (q.N - 0.9)) / 0.9) * 0.55, pen = (q.echelle ? 0.03 : 0.1 * a.face) + q.duck * Math.max(0, bas);
  [['spine_01', 0.4], ['spine_02', 0.35], ['spine_03', 0.25]].forEach(function(p){ if (B[p[0]]) tourner(B[p[0]], lat, pen * p[1]); }); if (B.neck_01) tourner(B.neck_01, lat, -pen * 0.35);
  if (a.assise != null) { a.ecart = 0; if (B.neck_01 && B.pelvis) { var tr = B.neck_01.getWorldPosition(V()).sub(B.pelvis.getWorldPosition(V())), an = Math.atan2(tr.dot(fw), tr.dot(up)) - 0.1; tourner(B.spine_01, lat, -an * sm(a.assise * 2.2 - 0.5)); } return; }   /* assis : dos droit contre le siège */
  /* pieds : cheville à sa hauteur au-dessus de la semelle, pointe vers l'avant du pas */
  var F = pieds(q, a.u), ech = h.obj.scale.y, ch = h.accH; if (ch == null) { ch = h.accH = 0.088; } a.ecart = 0; a.F = F;
  /* jambe trop courte pour l'appui (marchepied du Cessna : 3 à 4 cm d'écart) : le bassin descend juste ce qu'il faut */
  if (a.k >= 1 && B.pelvis) { var des = 0; ['l', 'r'].forEach(function(s){ var t = W(F[s]).addScaledVector(up, ch * ech).addScaledVector(fw, q.echelle ? -0.1 : -0.055).addScaledVector(lat, (s === 'l' ? 1 : -1) * 0.095), hh = B['thigh_' + s].getWorldPosition(V()), kk = B['calf_' + s].getWorldPosition(V()), ff = B['foot_' + s].getWorldPosition(V()), Lj = (hh.distanceTo(kk) + kk.distanceTo(ff)) * 0.99, dd = hh.sub(t), v0 = dd.dot(up), ho = Math.sqrt(Math.max(0, dd.lengthSq() - v0 * v0)); if (dd.length() > Lj) des = Math.max(des, v0 - Math.sqrt(Math.max(0.01, Lj * Lj - ho * ho))); }); if (des > 0.0005) { des = Math.min(0.14, des); var pw = B.pelvis.getWorldPosition(V()).addScaledVector(up, -des); B.pelvis.parent.worldToLocal(pw); B.pelvis.position.copy(pw); B.pelvis.updateMatrixWorld(true); } }
  ['l', 'r'].forEach(function(s){ var c = W(F[s]).addScaledVector(up, ch * ech).addScaledVector(fw, q.echelle ? -0.1 : -0.055).addScaledVector(lat, (s === 'l' ? 1 : -1) * 0.095); var fo = B['foot_' + s], p0 = fo.getWorldPosition(V());
    if (a.k < 1) c.lerpVectors(p0, c.clone(), a.k); CO.reach(h, 'leg', s, c); a.ecart = Math.max(a.ecart, a.k < 1 ? 0 : fo.getWorldPosition(V()).distanceTo(c));
    if (s === F.vol && a.k >= 1) tourner(fo, lat, (q.echelle ? -0.05 : 0.22) * Math.sin(Math.PI * F.f)); });
  /* mains */
  if (q.echelle) ['l', 'r'].forEach(function(s){ var autre = s === 'l' ? 'r' : 'l', y = F[autre][1] + 1.18, x = q.sd * (-(-1.22 + 0.14 * (y - q.g))) , pt = W([q.sd * Math.abs(-1.22 + 0.14 * (Math.min(y, 1.0) - q.g)), Math.min(y, 1.12), q.z]).addScaledVector(lat, (s === 'l' ? 1 : -1) * 0.2).addScaledVector(fw, -0.03); CO.reach(h, 'arm', s, pt); });
  else { var main = h.accSac !== undefined && a.w.g.userData.sac ? 'r' : (a.face > 0 ? 'r' : 'l');
    if (q.rampe) { var r = q.rampe, root = racine(q, a.u), xx = Math.abs(root[0]) - 0.2 * a.face, xm = Math.max(Math.abs(r.x0) + 0.03, xx), yy = r.y0 - (xm - Math.abs(r.x0)) * r.p, k = sm(Math.min(1, a.u / 0.8)) * (1 - sm((Math.abs(r.x0) - xx) / 0.25)); if (k > 0.02) { var hz = main === 'r' ? -1 : 1, but = W([q.sd * xm, yy + 0.03, q.z]).addScaledVector(lat, hz * r.dz), m0 = B['hand_' + main].getWorldPosition(V()); CO.reach(h, 'arm', main, m0.lerp(but, k)); } }
    else if (q.plaques) { var ku = sm(Math.min(1, a.u / 0.8)), prise = W([q.sd * 0.62, q.y1 - 0.12, q.z]).addScaledVector(lat, -0.36), m1 = B.hand_r.getWorldPosition(V()); CO.reach(h, 'arm', 'r', m1.lerp(prise, ku * 0.9)); } }
  sac(h, a);
 } catch (e) { AC2.err = String(e && e.stack || e); } }
/* VALISE (auteur, 24/12/2026 19:17 : « la poignée de la valise doit être dans la main du personnage, dans 100 % des parcours »). Cause : la valise
   était calée avant la pose finale, sur le poignet, doigts ouverts. Ici, une seule fonction pour tous (passerelle, tarmac, escalier, cabine), appelée
   après la pose : le bras prend sa place, la main se referme, la barre de la poignée passe au creux des doigts, et la valise en découle. */
function poing(h, B, s, k){ var R = h.rx; if (R) R.fingers.forEach(function(f){ if (f.poing && f.b.name.slice(-2) === '_' + s) f.b.quaternion.slerp(f.poing, k); }); B['hand_' + s].updateMatrixWorld(true); }
function creux(B, s, o){ var n = 0, t = V(); o.set(0, 0, 0); ['middle_01_', 'middle_02_', 'middle_03_', 'ring_01_', 'ring_02_', 'ring_03_'].forEach(function(b){ if (B[b + s]) { o.add(B[b + s].getWorldPosition(t)); n++; } }); return n ? o.divideScalar(n) : B['hand_' + s].getWorldPosition(o); }
/* la barre est perpendiculaire à l'avant-bras : la main tourne autour de lui jusqu'à ce que la ligne des phalanges soit parallèle à la barre */
function aligner(B, s, axe){ var ha = B['hand_' + s], a = B['index_01_' + s], b = B['pinky_01_' + s] || B['ring_01_' + s]; if (!a || !b) return; var p = ha.getWorldPosition(V()), d = p.clone().sub(B['lowerarm_' + s].getWorldPosition(V())).normalize(), l = b.getWorldPosition(V()).sub(a.getWorldPosition(V())), x = axe.clone();
  l.addScaledVector(d, -l.dot(d)); x.addScaledVector(d, -x.dot(d)); if (l.length() < 1e-4 || x.length() < 1e-4) return; l.normalize(); x.normalize(); if (l.dot(x) < 0) x.negate(); tourner(ha, d, Math.atan2(V().crossVectors(l, x).dot(d), l.dot(x))); }
/* sac personnel (25/12/2026) : le sac à main ou la sacoche pend à la main droite (au coude pendant qu'on range la valise) ; le sac à dos est posé contre le dos, bretelles aux épaules.
   Avant : place fixe à côté du corps, la poignée flottait près du bras et le sac à dos entrait dans le dos. */
function perso(h){ var g = h.obj.parent, q = null, i; if (!g) return; for (i = 0; i < g.children.length; i++) if (g.children[i].userData.pers) q = g.children[i]; if (!q) return; var B = os(h); if (!B.hand_r) return; g.updateMatrixWorld(true);
  if (q.userData.pers === 'SAC_A_DOS') { var a = g.worldToLocal((B.spine_02 || B.spine_01).getWorldPosition(V())), b = g.worldToLocal((B.spine_03 || B.neck_01).getWorldPosition(V())), m = a.lerp(b, 0.6); q.position.set(m.x, m.y - 1.20, m.z - 0.03); return; }
  var c = h.lift ? g.worldToLocal(B.lowerarm_r.getWorldPosition(V())) : g.worldToLocal(creux(B, 'r', V())), p = q.userData.pers === 'SAC_A_MAIN' ? [-0.24, 1.175, 0] : [0.26, 1.008, 0.02]; if (!h.lift) poing(h, B, 'r', 0.85); q.position.set(c.x - p[0], c.y - p[1], c.z - p[2]); q.updateMatrixWorld(true); h.persE = 0; }
AC2.perso = perso;
function sac(h, a){ perso(h); var g = h.obj.parent, b = null, i; if (!g) return; if (h.adosse && !a) { h.accSac = 0; h.sac = null; return; }   /* 27/12/2026 : assis, il partage le groupe de toute la cabine ; la valise d'un autre, posée là, lui tirait la main 40 cm en arrière */ for (i = 0; i < g.children.length; i++) if (g.children[i].userData.bag) b = g.children[i]; if (!b || !b.visible || h.lift) { h.accSac = 0; h.sac = null; return; }
  var CO = window.__PS_CORPS__, B = os(h), ech = h.obj.scale.y, porte = !!a, tel = b.userData.tel || (b.userData.tel = b.children.filter(function(c){ return c.position.y > 0.8; }).map(function(c){ return { c: c, y: c.position.y }; })); if (!CO || !B.hand_l) return;
  tel.forEach(function(q){ if (q.y < 1) q.c.visible = !porte; q.c.position.y = porte && q.y > 1 ? 0.6 : q.y; if (q.y > 1) q.c.position.z = porte ? 0 : -0.09; }); b.userData.porte = porte ? 1 : 0; h.accSac = 1; g.userData.sac = 1; g.updateMatrixWorld(true);
  CO.reach(h, 'arm', 'l', g.localToWorld(porte ? V(0.25, 0.9 * ech, 0.02) : V(0.25, 0.78 * ech, -0.13))); poing(h, B, 'l', 0.9);
  aligner(B, 'l', V(porte ? 0 : 1, 0, porte ? 1 : 0).transformDirection(g.matrixWorld)); var C = g.worldToLocal(creux(B, 'l', V())), P = porte ? V(0, 0.6, 0) : V(0, 1.195, -0.09);
  if (porte) b.quaternion.setFromAxisAngle(V(0, 1, 0), Math.PI / 2); else b.quaternion.setFromAxisAngle(V(1, 0, 0), Math.acos(Math.max(0.2, Math.min(1, (C.y - 0.035) / 1.155))));   /* roues au sol derrière : l'inclinaison découle de la hauteur de la main */
  b.position.copy(C).sub(P.clone().applyQuaternion(b.quaternion)); b.userData.held = 1; b.updateMatrixWorld(true); h.sac = { b: b, P: P }; }
AC2.sac = sac;
/* contrôle : distance entre la barre de la poignée et le creux de la main ; hauteur des roues (valise tirée) */
AC2.ecartPoignee = function(h){ var q = h.sac; if (!q || !q.b.parent) return null; q.b.updateMatrixWorld(true); return { main: q.b.localToWorld(q.P.clone()).distanceTo(creux(os(h), 'l', V())), porte: !!q.b.userData.porte, roue: q.b.parent.worldToLocal(q.b.localToWorld(V(0, 0.04, -0.08))).y - 0.035 }; };

/* ---------- porte ouverte, marches, marchepied, échelle ---------- */
var RC = new T.Raycaster();
function mat(c, o){ var m = new T.MeshLambertMaterial({ color: c }); if (o) for (var k in o) m[k] = o[k]; return m; }
function box(w, h, d, m, x, y, z, par){ var b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); par.add(b); return b; }
/* surface de la coque relevée par lancer de rayons : le panneau épouse le fuselage du modèle */
function coque(sd, y0, y1, z0, z1, ep, m, ny, nz){ ny = ny || 10; nz = nz || 5; var L = [], pos = [], idx = [], last = 0.6; RC.camera = camera; MODEL.updateMatrixWorld(true);
  MODEL.traverse(function(o){ if (o.isMesh && o.geometry && !o.userData.acces && !/escalier/.test((o.parent && o.parent.name) || '')) L.push(o); });
  function x(y, z){ var o = MODEL.localToWorld(V(sd * 1.5, y, z)), d = MODEL.localToWorld(V(0, y, z)).sub(o).normalize(); RC.set(o, d); var h = RC.intersectObjects(L, false).map(function(q){ return Math.abs(MODEL.worldToLocal(q.point.clone()).x); }).filter(function(v){ return v < 1.12; })[0]; return h == null ? null : h; }
  for (var i = 0; i <= ny; i++) for (var j = 0; j <= nz; j++) { var y = mix(y0, y1, i / ny), z = mix(z0, z1, j / nz), h = x(y, z); if (h == null) h = last; last = h; pos.push(sd * (h + ep), y, z); }
  for (i = 0; i < ny; i++) for (j = 0; j < nz; j++) { var a = i * (nz + 1) + j; idx.push(a, a + 1, a + nz + 1, a + 1, a + nz + 2, a + nz + 1); }
  var ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals(); m.side = T.DoubleSide; var me = new T.Mesh(ge, m); me.userData.acces = 1; return me; }
/* VRAIE OUVERTURE dans la coque : la porte ouverte n'est plus une plaque sombre. Pochoir (réf. 2) sur l'embrasure, profondeur remise au
   lointain à cet endroit, puis l'entrée de cabine (sol, parois, plafond éclairé) et les personnes sont dessinées dedans : on les voit
   passer le seuil et s'éloigner dans le couloir au lieu de buter sur une paroi. */
function ouverture(q, vest){ var a = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }); a.stencilWrite = true; a.stencilRef = 2; a.stencilFunc = T.AlwaysStencilFunc; a.stencilZPass = T.ReplaceStencilOp; q.material = a; q.renderOrder = 2;
  var b = new T.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.09, 0.075, 0.055, 1.0); gl_FragDepthEXT = 1.0; }', side: T.DoubleSide, depthFunc: T.AlwaysDepth, extensions: { fragDepth: true } });
  b.stencilWrite = true; b.stencilRef = 2; b.stencilFunc = T.EqualStencilFunc; b.stencilWriteMask = 0; var m = new T.Mesh(q.geometry, b); m.renderOrder = 3; m.position.copy(q.position); m.userData.acces = 1; q.parent.add(m);
  vest.traverse(function(o){ if (o.isMesh) { o.renderOrder = 4; o.material.stencilWrite = true; o.material.stencilRef = 2; o.material.stencilFunc = T.EqualStencilFunc; o.material.stencilWriteMask = 0; } }); return m; }
/* entrée de cabine : couloir qui part vers l'arrière ; x0 (paroi de porte) → x1, sol y0, plafond y1, de z0 à z1 */
function vestibule(sd, x0, x1, y0, y1, z0, z1){ var g = new T.Group(), M = function(c){ return new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }); }, xm = sd * (x0 + x1) / 2, w = Math.abs(x0 - x1), l = z1 - z0, zm = (z0 + z1) / 2;
  box(w, 0.02, l, M(0x4d5a68), xm, y0 - 0.01, zm, g); box(w, 0.02, l, M(0xf4efe4), xm, y1, zm, g); box(0.02, y1 - y0, l, M(0xcfcabf), sd * x1, (y0 + y1) / 2, zm, g); box(w, y1 - y0, 0.02, M(0xbdb8ae), xm, (y0 + y1) / 2, z0, g); box(w, y1 - y0, 0.02, M(0xa39e94), xm, (y0 + y1) / 2, z1, g);
  box(0.03, 0.03, l, M(0xffffff), sd * (x1 + (x0 > x1 ? 0.05 : -0.05)), y1 - 0.06, zm, g); box(0.03, 0.7, 0.5, M(0x9aa3ac), sd * (x1 + (x0 > x1 ? 0.03 : -0.03)), y0 + (y1 - y0) * 0.52, z0 + 0.75, g); g.traverse(function(o){ o.userData.acces = 1; }); return g; }
/* les personnes sont dessinées après l'ouverture (sinon elles seraient effacées dans l'embrasure) */
function devant(g){ if (g.userData.ordre) return; g.userData.ordre = 1; g.traverse(function(o){ if (o.isMesh) o.renderOrder = Math.max(5, o.renderOrder + 5); }); }
/* dans le couloir de la cabine : on ne voit la personne et sa valise qu'à travers la porte (la tête ne dépasse pas du toit) */
function dedans(g, on){ if (!!g.userData.dedans === !!on) return; g.userData.dedans = on ? 1 : 0; g.traverse(function(o){ if (!o.isMesh) return; if (!on) { if (o.userData.mD) { o.material = o.userData.mD; o.userData.mD = null; } return; }
  var f = function(m){ if (!m.userData.mI) { var c = m.clone(); c.userData = {}; c.onBeforeCompile = m.onBeforeCompile; if (m.hasOwnProperty('customProgramCacheKey')) c.customProgramCacheKey = m.customProgramCacheKey; c.stencilWrite = true; c.stencilRef = 2; c.stencilFunc = T.EqualStencilFunc; c.stencilWriteMask = 0; Object.defineProperty(m.userData, 'mI', { value: c, enumerable: false, configurable: true }); } return m.userData.mI; };
  o.userData.mD = o.material; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); }); }
AC2.dedans = dedans; AC2.ouverture = ouverture; AC2.vestibule = vestibule; AC2.devant = devant;
function construire(sd){ var q = spec(sd), g = new T.Group(); g.name = 'ps-acces'; var alu = mat(0xb9bfc6), noir = mat(0x3a3e44);
  if (q.porte) { var z0 = q.z - q.hw, z1 = q.z + q.hw, y0 = q.sol, trou = new T.Group(); g.add(trou);
    trou.add(coque(sd, y0 - 0.05, q.y1 + 0.05, z0 - 0.05, z1 + 0.05, 0.012, mat(0x8c949c))); var qt = coque(sd, y0, q.y1, z0, z1, 0.02, new T.MeshBasicMaterial({ color: 0x17130e })); trou.add(qt); if (q.siege) ouverture(qt, new T.Group()); else { var ve = vestibule(sd, 0.92, -0.62, y0, q.y1 + 0.12, z0 - 0.1, z1 + 2.6); trou.add(ve); ouverture(qt, ve); }
    var coul = ACK === 'h125' ? 0xc93a3a : 0xeef1f4, haut = q.porte === 'haut', yb = haut ? 0.12 : y0, v = new T.Group(), pan = coque(sd, yb, q.y1, z0, z1, 0.03, mat(coul)), piv; v.add(pan);
    if (!haut) v.add(coque(sd, mix(y0, q.y1, 0.52), q.y1 - 0.1, z0 + 0.08, z1 - 0.08, 0.04, mat(0x1c2c3a)));
    var bb = new T.Box3().setFromObject(pan); piv = new T.Group(); var P = haut ? [sd * 0.62, q.y1, q.z] : [sd * Math.abs(sd > 0 ? bb.max.x : bb.min.x), 0, z0]; piv.position.set(P[0], P[1], P[2]); v.position.set(-P[0], -P[1], -P[2]); piv.add(v); g.add(piv);
    g.userData.porte = function(o){ trou.visible = o > 0.02; piv.visible = o > 0.02; if (haut) piv.rotation.z = sd * 1.75 * o; else if (q.porte === 'arriere') piv.position.set(P[0] + sd * 0.12 * Math.min(1, o * 4), 0, P[2] + (2 * q.hw + 0.06) * Math.max(0, o * 1.25 - 0.25)); else piv.rotation.y = sd * 1.35 * o; }; }
  if (q.marches) { var M = q.m, n = M.length; M.forEach(function(p){ box(0.27, 0.035, 0.82, noir, -sd * p[0], p[1] - 0.018, q.z, g); }); [-0.43, 0.43].forEach(function(dz){ var a = M[0], b = M[n - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) + 0.3, li = box(L, 0.09, 0.03, alu, -sd * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.05, q.z + dz, g); li.rotation.z = -sd * Math.atan2(dy, dx);
      var ra = box(L, 0.03, 0.03, alu, -sd * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.88, q.z + dz, g); ra.rotation.z = -sd * Math.atan2(dy, dx); [a, M[2], b].forEach(function(p){ box(0.025, 0.88, 0.025, alu, -sd * p[0], p[1] + 0.44, q.z + dz, g); }); }); }
  if (q.plaques) q.m.forEach(function(p, i){ box(0.24, 0.03, 0.34, noir, -sd * p[0], p[1] - 0.015, q.z, g); [-0.13, 0.13].forEach(function(dz){ var x1 = 0.42, y1 = -0.35, dx = Math.abs(p[0]) - x1, dy = y1 - p[1], L = Math.hypot(dx, dy), t = box(L, 0.028, 0.028, alu, sd * (Math.abs(p[0]) + x1) / 2, (p[1] + y1) / 2 - 0.02, q.z + dz, g); t.rotation.z = Math.atan2(dy, -sd * dx); }); });
  if (q.echelle) { var bas = [-1.22, q.g + 0.02], ht = [-1.22 + 0.14 * (1.05 - q.g), 1.05], dx = ht[0] - bas[0], dy = ht[1] - bas[1], Le = Math.hypot(dx, dy); [-0.2, 0.2].forEach(function(dz){ var m = box(0.04, Le, 0.035, mat(0xe3b23a), -sd * (bas[0] + ht[0]) / 2, (bas[1] + ht[1]) / 2, q.z + dz, g); m.rotation.z = sd * Math.atan2(dx, dy); box(0.42, 0.035, 0.035, mat(0xe3b23a), -sd * (ht[0] + 0.2), ht[1], q.z + dz, g); }); q.m.forEach(function(p){ box(0.045, 0.03, 0.4, mat(0xe3b23a), -sd * p[0], p[1] - 0.015, q.z, g); }); }
  g.traverse(function(o){ o.userData.acces = 1; }); if (g.userData.porte) g.userData.porte(0); return g; }
function verriere(o){ var c = AC2.can; if (!c || c.parent !== MODEL) { c = AC2.can = MODEL.userData.raf3d ? MODEL.userData.raf.canopy : null; if (!c) MODEL.children.forEach(function(m){ if (m.isMesh && m.geometry.type === 'SphereGeometry' && Math.abs(m.scale.z - 2.35) < 0.01) AC2.can = c = m; }); if (!c) return; c.userData.p0 = c.position.clone(); }
  var p = c.userData.p0, an = -1.15 * o, r = 0.66; c.rotation.z = an; c.position.set(p.x + r - r * Math.cos(an), p.y - r * Math.sin(an), p.z); }   /* basculée vers la droite, charnière sur le bord droit */
/* appelé à chaque image par passerelle.ts : L = personnes en chemin */
function tick(L){ try { if (typeof MODEL === 'undefined' || !MODEL || !spec(-1).pl) return; var parc = S.onGround && Math.abs(S.V || 0) < 0.6, now = performance.now(), dt = Math.min(0.2, (now - (AC2.lt || now)) / 1000); AC2.lt = now;
  var cotes = {}; L.forEach(function(w){ cotes[AC2.pour(w).sd] = 1; }); if (L.length) AC2.dern = now; AC2.want = parc && (L.length || now - (AC2.dern || -1e9) < 2500) ? 1 : 0;
  if (AC2.g && (AC2.k !== ACK || AC2.g[0].parent !== MODEL)) { AC2.g.forEach(function(g){ if (g.parent) g.parent.remove(g); }); AC2.g = null; AC2.open = 0; }
  if (!AC2.want && !AC2.open) { if (AC2.g) AC2.g.forEach(function(g){ g.visible = false; }); return; }
  if (!AC2.g) { AC2.k = ACK; AC2.g = [construire(-1)]; if (A.kind === 'rw' && ACK !== 's76') AC2.g.push(construire(1)); AC2.g.forEach(function(g){ MODEL.add(g); }); }
  AC2.open += Math.sign(AC2.want - AC2.open) * Math.min(Math.abs(AC2.want - AC2.open), dt / 1.6); AC2.g.forEach(function(g, i){ var sd = i ? 1 : -1; if (cotes[sd]) g.userData.vu = 1; if (!AC2.want && !AC2.open) g.userData.vu = 0; g.visible = !!g.userData.vu && AC2.open > 0; if (g.userData.porte) g.userData.porte(sm(AC2.open)); });
  if (ACK === 'rafale') verriere(sm(AC2.open)); } catch (e) { AC2.err = String(e && e.stack || e); } }
/* vue « 👁 Voir » : de profil par rapport à l'escalier, assez loin en portrait pour garder la personne et la porte à l'écran */
function cam(L, por){ var w = L.filter(function(x){ return x.g && x.g.visible; }).sort(function(a, b){ return Math.abs(a.g.position.x) - Math.abs(b.g.position.x); })[0], sd = w ? AC2.pour(w).sd : -1, q = spec(sd), d = q.echelle ? 5.4 : 4.4, h = (q.pl[q.N][1] - q.g) / 2 + 1; if (por < 1) d *= 1.25;
  return { c: [sd * (Math.abs(q.base) + d * 0.62), q.g + h + 0.75, q.z + (q.porte === 'avant' ? d : -d)], t: [sd * (Math.abs(q.base) * 0.85), q.g + h, q.z] }; }
})();`;
