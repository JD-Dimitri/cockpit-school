/** Intérieurs des aérogares réelles (demande de l'auteur, 17/12/2026 09:47) : « On va se baser sur l'architecture vue aérienne des
 *  bâtiments pour construire les intérieurs de l'aéroport. Go pour tous les aéroports et parcours, sauf dans le chapitre aéroport. »
 *
 *  Le plan au sol de chaque aérogare vient d'OpenStreetMap (contours exacts, © contributeurs OSM, ODbL), déjà utilisé pour les volumes
 *  extérieurs (aeroportreel.ts). À partir de ce plan :
 *   - sol de l'aérogare au contour exact (avec les cours intérieures), façades vitrées sur tout le pourtour (meneaux tous les 3 m,
 *     traverses, vitrage) ; vu de l'intérieur, le volume extérieur devient transparent : on voit dehors la VRAIE scène (ciel, heure,
 *     météo, avions, pistes) ;
 *   - aménagement déduit de l'orientation des façades : côté pistes (façades tournées vers l'avion) salles d'embarquement avec rangées
 *     de sièges et comptoirs « PORTE n » ; côté ville, banques d'enregistrement ; poteaux de structure en trame de 18 m ; boutiques,
 *     écrans des départs (avec le vol du parcours) ; voyageurs qui marchent ;
 *   - portes : accès à l'aire de trafic face à l'avion (portes coulissantes) et entrée principale côté ville ;
 *   - le commandant se déplace avec les flèches (▲ ▼ ◀ ▶ à l'écran, clavier, Z Q S D), glisser pour regarder, vue derrière lui ou à
 *     ses yeux ; murs, sièges, comptoirs, poteaux, boutiques, autres bâtiments = obstacles ; il peut sortir sur l'aire de trafic.
 *  Tous les parcours : bouton « 🏢 Aérogare » ; aéroport sans aérogare dans les données (base de Landivisiau, porte-avions) → bâtiment-type
 *  de la salle de préparation. La page « Aéroports et pistes » (fiches, photos) n'est pas modifiée.
 *  [SIMULÉ] : aménagement intérieur générique déduit du plan ; seuls les contours extérieurs sont réels. */
export const INTERIEURS_EXT = String.raw`(function(){
if (window.__PS_INT__ || typeof THREE === 'undefined') return;
var T = THREE, I = window.__PS_INT__ = { on: false, err: '', p: { x: 0, y: 0, yaw: 0, pitch: 0 }, fp: false, key: { f: 0, b: 0, l: 0, r: 0 }, npc: [], built: null, frames: 0 };
var O = function(){ return window.__PS_OSMR__; };
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function fl(t, c){ try { flash(t, c || 'am'); } catch (e) {} }
function ctx(){ try { return DOCS.ctx() || {}; } catch (e) { return {}; } }

/* ---------- aérogare la plus proche de l'avion ---------- */
function pick(){ var o0 = O(); if (!o0 || typeof S === 'undefined') return null; var o = o0.at(S.lat, S.lon, 3000); if (!o) return null; var c = o0.xy(o, S.lat, S.lon), best = null;
  o.B.forEach(function(b){ if (b.t !== 1 || b.lo > 2.2 || b.h < 4) return; var q = o0.dist(b, c[0], c[1]), d = q.in ? 0 : q.d; if (d < 1500 && (!best || d < best.d)) best = { b: b, d: d, q: q }; });
  return best ? { o: o, b: best.b, c: c, d: best.d, near: best.q } : null; }
I.available = function(){ try { return !!pick(); } catch (e) { return false; } };

/* ---------- textures ---------- */
function cv(w, h, f){ var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
function sign(txt, bg, fg, w){ return cv(w || 512, 128, function(q, W, H){ q.fillStyle = bg || '#0b3a6e'; q.fillRect(0, 0, W, H); q.fillStyle = fg || '#fff'; q.font = 'bold 64px sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, W / 2, H / 2 + 4); }); }
var MATS = null;
function mats(){ if (MATS) return MATS; var floor = cv(256, 256, function(q, W, H){ q.fillStyle = '#d8d3c8'; q.fillRect(0, 0, W, H); for (var i = 0; i < 900; i++) { q.fillStyle = Math.random() < 0.5 ? '#ffffff14' : '#0000000c'; q.fillRect(Math.random() * W, Math.random() * H, 2, 2); } q.strokeStyle = '#b9b3a7'; q.lineWidth = 2; q.strokeRect(0, 0, W, H); });
  floor.wrapS = floor.wrapT = T.RepeatWrapping; floor.repeat.set(1 / 4, 1 / 4);
  function L(c, map){ var m = new T.MeshLambertMaterial({ color: c, map: map || null }); m.emissive = new T.Color(c); m.emissiveIntensity = 0; return m; }
  MATS = { floor: L(0xffffff, floor), frame: L(0x5b636b), glass: new T.MeshBasicMaterial({ color: 0x9fc6dd, transparent: true, opacity: 0.10, side: T.DoubleSide, depthWrite: false }), seat: L(0x24476e), leg: L(0x2d3136), desk: L(0x8c949c), counter: L(0xc8ccd0), col: L(0xe9e9e4), kiosk: L(0x6d4c41), door: new T.MeshBasicMaterial({ color: 0xbfe3f5, transparent: true, opacity: 0.25, side: T.DoubleSide, depthWrite: false }) };
  MATS.lit = [MATS.floor, MATS.frame, MATS.seat, MATS.leg, MATS.desk, MATS.counter, MATS.col, MATS.kiosk]; return MATS; }

/* ---------- construction de l'intérieur à partir du plan ---------- */
function build(P){ var o = P.o, b = P.b, ap = APTS[o.k], M = mats(), G = new T.Group(); G.name = 'ps-int-' + o.k;
  var B = enuBasis(o.la, o.lo), p0 = ecef(o.la, o.lo, ap.elev), mx = new T.Matrix4().makeBasis(new T.Vector3(B.E[0], B.E[1], B.E[2]), new T.Vector3(B.U[0], B.U[1], B.U[2]), new T.Vector3(-B.N[0], -B.N[1], -B.N[2]));
  mx.setPosition(p0[0], p0[1], p0[2]); G.matrixAutoUpdate = false; G.matrix.copy(mx);
  var cx = (b.bb[0] + b.bb[1]) / 2, cy = (b.bb[2] + b.bb[3]) / 2, y0 = -(cx * cx + cy * cy) / 2 / 6371000 + 0.06, H = Math.max(4, Math.min(b.h - 0.4, 12)), OB = [], DOORS = [], SP = {};
  /* sol au contour exact */
  var vs = b.rs.map(function(p){ return p.map(function(a){ return new T.Vector2(a[0], a[1]); }); }); if (T.ShapeUtils.isClockWise(vs[0])) vs[0].reverse(); var sh = new T.Shape(vs[0]); vs.slice(1).forEach(function(h){ sh.holes.push(new T.Path(h)); });
  var fm = new T.Mesh(new T.ShapeGeometry(sh), M.floor); fm.rotation.x = -Math.PI / 2; fm.position.y = y0; G.add(fm);
  /* façades vitrées : meneaux, traverses, vitrage */
  var FR = [], gp = [], ed = [];
  b.rs.forEach(function(p, k){ for (var i = 0; i < p.length; i++) { var a = p[i], c = p[(i + 1) % p.length], dx = c[0] - a[0], dy = c[1] - a[1], Lg = Math.hypot(dx, dy); if (Lg < 0.3) continue; var ux = dx / Lg, uy = dy / Lg, mxp = (a[0] + c[0]) / 2, myp = (a[1] + c[1]) / 2;
      var nx = uy, ny = -ux; if (sharedIn(b, mxp + nx * 0.6, myp + ny * 0.6)) { nx = -nx; ny = -ny; }   /* normale vers l'extérieur */
      ed.push({ a: a, c: c, L: Lg, ux: ux, uy: uy, nx: nx, ny: ny, mx: mxp, my: myp, ring: k });
      var n = Math.max(1, Math.round(Lg / 3)); for (var j = 0; j <= n; j++) FR.push([a[0] + dx * j / n, a[1] + dy * j / n, 0.12, H, 0.12, 0]);
      [0.12, 3.1, H].forEach(function(z){ FR.push([mxp, myp, Lg, 0.12, 0.14, Math.atan2(dy, dx), z]); });
      gp.push(a[0], y0, -a[1], c[0], y0, -c[1], c[0], y0 + H, -c[1], a[0], y0, -a[1], c[0], y0 + H, -c[1], a[0], y0 + H, -a[1]); } });
  var box = new T.BoxGeometry(1, 1, 1), im = new T.InstancedMesh(box, M.frame, FR.length), m4 = new T.Matrix4(), q4 = new T.Quaternion(), e3 = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3();
  FR.forEach(function(f, i){ var zc = f.length > 6 ? f[6] : f[3] / 2; e3.set(0, f[5] || 0, 0); q4.setFromEuler(e3); m4.compose(v3.set(f[0], y0 + zc, -f[1]), q4, s3.set(f[2], f.length > 6 ? f[3] : f[3], f[4])); im.setMatrixAt(i, m4); }); G.add(im);
  var gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); G.add(new T.Mesh(gg, M.glass));
  /* côté pistes / côté ville : orientation des façades par rapport à l'avion */
  var ac = P.c, outer = ed.filter(function(e){ return e.ring === 0; });
  outer.forEach(function(e){ var vx = ac[0] - e.mx, vy = ac[1] - e.my, vd = Math.hypot(vx, vy) || 1; e.air = (vx * e.nx + vy * e.ny) / vd; e.dist = vd; });
  var air = outer.filter(function(e){ return e.air > 0.35 && e.L > 6; }).sort(function(a, c){ return a.dist - c.dist; }), land = outer.filter(function(e){ return e.air < -0.35 && e.L > 6; }).sort(function(a, c){ return c.dist - a.dist; });
  function ok(x, y, m){ var q = O().dist(b, x, y); return q.in && q.d > m; }
  function addObs(x, y, ux, uy, hw, hd){ OB.push({ x: x, y: y, ux: ux, uy: uy, hw: hw, hd: hd }); }
  function place(mesh, x, y, z, yaw){ mesh.position.set(x, y0 + z, -y); mesh.rotation.y = yaw || 0; G.add(mesh); return mesh; }
  /* portes : face à l'avion (aire de trafic) et côté ville */
  function door(e, t, name){ var x = e.a[0] + e.ux * e.L * t, y = e.a[1] + e.uy * e.L * t, yaw = Math.atan2(e.uy, e.ux); DOORS.push({ x: x, y: y, ux: e.ux, uy: e.uy, nx: e.nx, ny: e.ny, n: name, panels: [] });
    var D = DOORS[DOORS.length - 1]; [-1, 1].forEach(function(s){ var pnl = new T.Mesh(new T.BoxGeometry(1.2, 2.3, 0.05), M.door); place(pnl, x + e.ux * s * 0.6, y + e.uy * s * 0.6, 1.15, yaw); D.panels.push({ m: pnl, s: s }); });
    place(new T.Mesh(new T.PlaneGeometry(2.4, 0.45), new T.MeshBasicMaterial({ map: sign(name, '#1b5e20'), side: T.DoubleSide })), x - e.nx * 0.2, y - e.ny * 0.2, 2.6, yaw); }
  if (air[0]) { door(air[0], 0.5, 'ACCÈS AIRE DE TRAFIC'); SP.gate = { x: air[0].mx - air[0].nx * 3, y: air[0].my - air[0].ny * 3, yaw: Math.atan2(air[0].nx, air[0].ny) }; }
  if (land[0]) door(land[0], 0.5, 'ENTRÉE / SORTIE');
  /* salles d'embarquement : rangées de sièges et comptoirs « PORTE n » le long des façades côté pistes */
  var rows = [], gate = 1, seatG = new T.BoxGeometry(1, 1, 1);
  air.slice(0, 14).forEach(function(e){ for (var s = 4; s < e.L - 4 && rows.length < 160; s += 7) { [7, 10.5].forEach(function(off){ var x = e.a[0] + e.ux * s - e.nx * off, y = e.a[1] + e.uy * s - e.ny * off; if (ok(x, y, 3)) rows.push([x, y, e.ux, e.uy]); }); }
    for (var g = 10; g < e.L - 6 && gate <= 24; g += 45) { var x = e.a[0] + e.ux * g - e.nx * 3.5, y = e.a[1] + e.uy * g - e.ny * 3.5; if (!ok(x, y, 2)) continue; var yaw = Math.atan2(e.uy, e.ux);
      place(new T.Mesh(new T.BoxGeometry(2.4, 1.05, 0.8), M.desk), x, y, 0.525, yaw); addObs(x, y, e.ux, e.uy, 1.4, 0.65);
      var pole = place(new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.6, 8), M.leg), x + e.ux * 1.6, y + e.uy * 1.6, 1.3, 0);
      place(new T.Mesh(new T.PlaneGeometry(1.4, 0.38), new T.MeshBasicMaterial({ map: sign('PORTE ' + gate), side: T.DoubleSide })), x + e.ux * 1.6, y + e.uy * 1.6, 2.7, yaw); if (gate === 1) SP.porte = { x: x - e.nx * 2, y: y - e.ny * 2, yaw: Math.atan2(e.nx, e.ny), n: 'Porte 1' }; gate++; } });
  if (!rows.length) { var dp = []; for (var ax = b.bb[0]; ax < b.bb[1]; ax += 2.2) for (var ay = b.bb[2]; ay < b.bb[3]; ay += 2.6) if (ok(ax, ay, 2.6)) dp.push([ax, ay]);   /* petite aérogare (aéroclub) : salle d'attente au milieu */
    dp.filter(function(d, i){ return i % 3 === 0; }).slice(0, 8).forEach(function(d){ var e0 = air[0] || outer[0]; if (e0) rows.push([d[0], d[1], e0.ux, e0.uy]); });
    var cen = dp[Math.floor(dp.length / 2)]; if (cen && air[0]) { var ax2 = cen[0] + air[0].nx * 1.5, ay2 = cen[1] + air[0].ny * 1.5; if (ok(ax2, ay2, 1)) { place(new T.Mesh(new T.BoxGeometry(2.0, 1.05, 0.7), M.desk), ax2, ay2, 0.525, Math.atan2(air[0].uy, air[0].ux)); addObs(ax2, ay2, air[0].ux, air[0].uy, 1.2, 0.6);
      place(new T.Mesh(new T.PlaneGeometry(1.4, 0.38), new T.MeshBasicMaterial({ map: sign('ACCUEIL', '#1b5e20'), side: T.DoubleSide })), ax2, ay2, 2.2, Math.atan2(air[0].uy, air[0].ux)); SP.porte = { x: ax2 - air[0].nx * 1.6, y: ay2 - air[0].ny * 1.6, yaw: Math.atan2(air[0].nx, air[0].ny), n: 'Accueil' }; } } }
  if (rows.length) { var seat = new T.InstancedMesh(seatG, M.seat, rows.length * 2), k = 0; rows.forEach(function(r){ var yaw = Math.atan2(r[3], r[2]); e3.set(0, yaw, 0); q4.setFromEuler(e3);
      m4.compose(v3.set(r[0], y0 + 0.45, -r[1]), q4, s3.set(4.2, 0.1, 0.5)); seat.setMatrixAt(k++, m4); m4.compose(v3.set(r[0] + r[3] * 0.0 - 0, y0 + 0.72, -r[1]).add(new T.Vector3(-Math.sin(-yaw) * 0, 0, 0)), q4, s3.set(4.2, 0.5, 0.08)); seat.setMatrixAt(k++, m4); addObs(r[0], r[1], r[2], r[3], 2.25, 0.45); }); G.add(seat); }
  /* banques d'enregistrement côté ville */
  land.slice(0, 4).forEach(function(e, li){ var n = 0; for (var s = 5; s < e.L - 5 && n < 14; s += 2.6) { var x = e.a[0] + e.ux * s - e.nx * 9, y = e.a[1] + e.uy * s - e.ny * 9; if (!ok(x, y, 3)) continue; place(new T.Mesh(new T.BoxGeometry(1.9, 1.1, 0.9), M.counter), x, y, 0.55, Math.atan2(e.uy, e.ux)); addObs(x, y, e.ux, e.uy, 1.15, 0.7); n++;
      if (n === 1) { place(new T.Mesh(new T.PlaneGeometry(3.2, 0.5), new T.MeshBasicMaterial({ map: sign('ENREGISTREMENT ' + String.fromCharCode(65 + li), '#263238'), side: T.DoubleSide })), x, y, 3.2, Math.atan2(e.uy, e.ux)); if (!SP.enr) SP.enr = { x: x - e.nx * 3, y: y - e.ny * 3, yaw: Math.atan2(e.nx, e.ny), n: 'Enregistrement' }; } } });
  /* poteaux en trame de 18 m, boutiques, écrans des départs */
  var cols = []; for (var gx = Math.ceil(b.bb[0] / 18) * 18; gx < b.bb[1]; gx += 18) for (var gy = Math.ceil(b.bb[2] / 18) * 18; gy < b.bb[3]; gy += 18) if (ok(gx, gy, 4) && cols.length < 400) cols.push([gx, gy]);
  if (cols.length) { var ci = new T.InstancedMesh(new T.CylinderGeometry(0.4, 0.4, 1, 12), M.col, cols.length); cols.forEach(function(c, i){ m4.compose(v3.set(c[0], y0 + H / 2, -c[1]), q4.identity(), s3.set(1, H, 1)); ci.setMatrixAt(i, m4); addObs(c[0], c[1], 1, 0, 0.55, 0.55); }); G.add(ci); }
  var c0 = ctx(), fids = cv(512, 288, function(q, W, Hh){ q.fillStyle = '#05070a'; q.fillRect(0, 0, W, Hh); q.fillStyle = '#ffcc00'; q.font = 'bold 26px monospace'; q.fillText('DÉPARTS / DEPARTURES', 14, 36); q.font = '19px monospace';
    [[c0.flt || 'VOL', c0.dest || '', 'P1', 'EMBARQUEMENT'], ['AF0006', 'KJFK', 'P3', 'À L\'HEURE'], ['BA0305', 'EGLL', 'P5', 'RETARDÉ'], ['LH1029', 'EDDF', 'P7', 'À L\'HEURE'], ['KL1228', 'EHAM', 'P9', 'ANNULÉ']].forEach(function(r, i){ q.fillStyle = i ? '#ddd' : '#9ef0b5'; q.fillText((r[0] + '        ').slice(0, 8) + (r[1] + '      ').slice(0, 6) + r[2] + '  ' + r[3], 14, 84 + i * 38); });
    q.fillStyle = '#666'; q.font = '13px monospace'; q.fillText('[SIMULÉ] · aménagement générique', 14, Hh - 10); });
  cols.filter(function(c, i){ return i % 7 === 3; }).slice(0, 10).forEach(function(c){ place(new T.Mesh(new T.PlaneGeometry(1.5, 0.85), new T.MeshBasicMaterial({ map: fids, side: T.DoubleSide })), c[0], c[1] - 0.42, 2.6, 0); });
  var deep = []; for (var tx = b.bb[0]; tx < b.bb[1]; tx += 9) for (var ty = b.bb[2]; ty < b.bb[3]; ty += 9) if (ok(tx, ty, 14)) deep.push([tx, ty]);
  ['CAFÉ', 'PRESSE', 'DUTY FREE', 'PHARMACIE', 'RESTAURANT', 'BOUTIQUE'].forEach(function(nm, i){ var d = deep[Math.floor((i + 0.5) * deep.length / 6)]; if (!d || cols.some(function(c){ return Math.hypot(c[0] - d[0], c[1] - d[1]) < 3.5; })) return;
    place(new T.Mesh(new T.BoxGeometry(4, 3, 3), M.kiosk), d[0], d[1], 1.5, 0); addObs(d[0], d[1], 1, 0, 2.3, 1.8); place(new T.Mesh(new T.BoxGeometry(4.2, 0.5, 3.2), new T.MeshBasicMaterial({ map: sign(nm, '#4e342e', '#ffe082') })), d[0], d[1], 3.3, 0); });
  /* entrée : 3 m à l'intérieur de la façade la plus proche de l'avion, face à lui */
  var nq = P.near, ex = nq.x, ey = nq.y, vx = P.c[0] - ex, vy = P.c[1] - ey, vd = Math.hypot(vx, vy) || 1, sx = ex - vx / vd * 3.5, sy = ey - vy / vd * 3.5, tries = 0; while (!ok(sx, sy, 0.8) && tries++ < 30) { sx -= vx / vd * 1.5; sy -= vy / vd * 1.5; }
  if (!ok(sx, sy, 0.8) && cols.length) { sx = cols[0][0] + 1.5; sy = cols[0][1]; }
  SP.vitre = { x: sx, y: sy, yaw: Math.atan2(vx, vy), n: 'Baie vitrée face à l\'avion' };
  world.add(G); return { G: G, o: o, b: b, y0: y0, H: H, OB: OB, DOORS: DOORS, SP: SP, rows: rows.length, cols: cols.length, gates: gate - 1, edges: ed.length };
}
function sharedIn(b, x, y){ return O().dist(b, x, y).in; }

/* ---------- marche, obstacles, portes ---------- */
function inOther(x, y){ var o = I.built.o, b = I.built.b; for (var i = 0; i < o.B.length; i++) { var q = o.B[i]; if (q === b || q.lo > 2.2 || x < q.bb[0] - 1 || x > q.bb[1] + 1 || y < q.bb[2] - 1 || y > q.bb[3] + 1) continue; var r = O().dist(q, x, y); if (r.in || r.d < 0.4) return true; } return false; }
function walkable(x, y){ var Bt = I.built, r = 0.4; if (!Bt) return false;
  for (var i = 0; i < Bt.OB.length; i++) { var o = Bt.OB[i], dx = x - o.x, dy = y - o.y, a = Math.abs(dx * o.ux + dy * o.uy), c = Math.abs(-dx * o.uy + dy * o.ux); if (a < o.hw + r && c < o.hd + r) return false; }
  var q = O().dist(Bt.b, x, y); if (q.d > r) return q.in || (!inOther(x, y) && Math.hypot(x, y) < (Bt.o.r || 3000) + 500);
  for (var j = 0; j < Bt.DOORS.length; j++) if (Math.hypot(x - Bt.DOORS[j].x, y - Bt.DOORS[j].y) < 1.0) return true; return false; }
function local(x, y, z){ return new T.Vector3(x, I.built.y0 + z, -y).applyMatrix4(I.built.G.matrixWorld); }

/* ---------- 17/12 13:49 (demande de l'auteur) : « visiter partout sans être empêché de marcher ; les bâtiments respectent la physique :
   si une fenêtre est ouverte et qu'un personnage saute, il tombe et meurt » ----------
   - Marche : si le pas droit devant est bloqué, on glisse le long de l'obstacle (essais à ±30°, ±60°, ±80°) ; si l'on est coincé
     dans un obstacle, on peut toujours s'en dégager ; plus de zone limitée à 1,2 km : on va partout sur l'aéroport.
   - Tour de contrôle (contour OpenStreetMap de type « tour ») : porte au pied, ascenseur jusqu'à la vigie (dernier niveau, plancher
     au bas de la cabine vitrée OSM, 4,6 m sous le sommet [ESTIMÉ]), vue à 360°, pupitre ; une fenêtre de la vigie s'ouvre.
   - Pesanteur g = 9,81 m/s², saut de 0,5 m environ (vitesse initiale 3,1 m/s). Hors du plancher (fenêtre ouverte), le personnage tombe.
     À l'impact : chute de moins de 3 m sans mal ; 3 à 10 m blessé (marche ralentie) ; au-delà de 10 m, mortelle
     [RÉFÉRENCÉ : ordre de grandeur de la traumatologie des chutes, hauteur létale médiane voisine de 4 étages, 10 à 15 m]. */
var GRAV = 9.81;
function tower(){ var Bt = I.built; if (!Bt) return null; if (Bt.tw !== undefined) return Bt.tw; var best = null, bd = 1e9;
  Bt.o.B.forEach(function(q){ if (q.t !== 3 || q.h < 12) return; var cx = (q.bb[0] + q.bb[1]) / 2, cy = (q.bb[2] + q.bb[3]) / 2, d = Math.hypot(cx - Bt.ac[0], cy - Bt.ac[1]); if (d < bd) { bd = d; best = { b: q, cx: cx, cy: cy, top: Math.max(8, q.h - 4.6), d: d }; } });
  Bt.tw = best; if (best) buildVigie(best); return best; }
function inTower(x, y, m){ var tw = I.built && I.built.tw; if (!tw) return false; var q = O().dist(tw.b, x, y); return q.in && q.d > (m || 0); }
function buildVigie(tw){ var Bt = I.built, b = tw.b, ring = b.rs[0], G2 = new T.Group(), sh = new T.Shape();
  ring.forEach(function(p, i){ if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]); });
  var fg = new T.ShapeGeometry(sh); fg.rotateX(-Math.PI / 2); var fm = new T.Mesh(fg, new T.MeshLambertMaterial({ color: 0x3a4048, side: T.DoubleSide })); fm.position.y = Bt.y0 + tw.top; G2.add(fm);
  var post = new T.MeshLambertMaterial({ color: 0x22262b }), n = ring.length, L = 0, wi = 0;
  for (var i = 0; i < n; i++) { var a = ring[i], c = ring[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); var pm = new T.Mesh(new T.BoxGeometry(0.12, 3.0, 0.12), post); pm.position.set(a[0], Bt.y0 + tw.top + 1.5, -a[1]); G2.add(pm); if (l > L) { L = l; wi = i; } }
  /* pupitre du contrôleur le long des vitres (côté pistes ≈ le plus long côté) et fenêtre ouvrante au milieu de ce côté */
  var a2 = ring[wi], c2 = ring[(wi + 1) % n], ux = (c2[0] - a2[0]) / L, uy = (c2[1] - a2[1]) / L, mx = (a2[0] + c2[0]) / 2, my = (a2[1] + c2[1]) / 2, nx = uy, ny = -ux;
  if (!O().dist(b, mx + nx * 0.5, my + ny * 0.5).in) { nx = -nx; ny = -ny; }   /* normale vers l'intérieur */
  var desk = new T.Mesh(new T.BoxGeometry(Math.max(1, L * 0.6), 0.9, 0.7), new T.MeshLambertMaterial({ color: 0x5a6068 })); desk.position.set(mx + nx * 0.9 + ux * L * 0.2, Bt.y0 + tw.top + 0.45, -(my + ny * 0.9 + uy * L * 0.2)); desk.rotation.y = Math.atan2(uy, ux); G2.add(desk);
  var fr = new T.Mesh(new T.BoxGeometry(1.2, 1.6, 0.06), new T.MeshLambertMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.35 })), hinge = new T.Group(); hinge.position.set(mx - ux * 0.6, Bt.y0 + tw.top + 1.3, -(my - uy * 0.6)); hinge.rotation.y = Math.atan2(uy, ux); fr.position.x = 0.6; hinge.add(fr); G2.add(hinge);
  tw.win = { x: mx, y: my, nx: nx, ny: ny, open: false, h: hinge }; tw.door = (function(){ var q = O().dist(b, Bt.ac[0], Bt.ac[1]); return { x: q.x, y: q.y }; })();
  /* à la vigie, les volumes OSM de la tour (fusionnés avec d'autres) sont masqués et remplacés par le fût et les vitrages de la vigie */
  var VG = new T.Group(), gm = new T.MeshBasicMaterial({ color: 0xbfe3ff, transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide }), sm = new T.MeshLambertMaterial({ color: 0x9aa3ad, side: T.DoubleSide });
  for (var k = 0; k < n; k++) { var e0 = ring[k], e1 = ring[(k + 1) % n], ll = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]); if (ll < 0.05) continue; var ang = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]), cxm = (e0[0] + e1[0]) / 2, cym = (e0[1] + e1[1]) / 2;
    var gl = new T.Mesh(new T.PlaneGeometry(ll, 3.0), gm); gl.position.set(cxm, Bt.y0 + tw.top + 1.5, -cym); gl.rotation.y = ang; VG.add(gl);
    var sf = new T.Mesh(new T.PlaneGeometry(ll, tw.top), sm); sf.position.set(cxm, Bt.y0 + tw.top / 2 - 0.05, -cym); sf.rotation.y = ang; VG.add(sf); }
  VG.visible = false; G2.add(VG); tw.VG = VG;
  Bt.G.add(G2); tw.G = G2; }
function floorAt(x, y){ var tw = I.built && I.built.tw; if (tw && I.p.z > 1 && inTower(x, y, 0.05)) return tw.top; return 0; }
function setWin(o){ var tw = I.built && I.built.tw; if (!tw || !tw.win) return; tw.win.open = o; tw.win.h.children[0].rotation.y = o ? -1.25 : 0; }
function hurt(h, v){ var P = I.p; if (h < 3) return; if (h <= 10) { P.inj = performance.now() + 20000; fl('Chute de ' + h.toFixed(1) + ' m (impact ' + Math.round(v * 3.6) + ' km/h) : blessé, la marche est ralentie'); return; }
  I.dead = { h: +h.toFixed(1), v: +(v * 3.6).toFixed(0) }; I.key.f = I.key.b = I.key.l = I.key.r = 0; if (I.h) { I.h.play('Idle_Loop', 0.1); I.pg.rotation.x = 0; } deadUI(true); }
var DEAD = null;
function deadUI(on){ if (!DEAD) { DEAD = document.createElement('div'); DEAD.id = 'ps-dead'; DEAD.style.cssText = 'position:fixed;inset:0;z-index:2147470000;display:none;align-items:center;justify-content:center;background:rgba(60,0,0,.55);font:15px Inter,sans-serif;color:#fff;text-align:center';
    DEAD.innerHTML = '<div style="background:#1a0b0bf0;border:1px solid #e8322a;border-radius:14px;padding:16px 18px;max-width:340px"><div style="font:700 22px Barlow Condensed,sans-serif;letter-spacing:.06em">☠ CHUTE MORTELLE</div><p data-t></p><button type="button" data-r style="margin:6px;padding:10px 14px">↻ Recommencer au pied de la tour</button><button type="button" data-q style="margin:6px;padding:10px 14px">✕ Quitter</button></div>';
    document.body.appendChild(DEAD); DEAD.querySelector('[data-r]').onclick = function(){ revive(); }; DEAD.querySelector('[data-q]').onclick = function(){ revive(); exit(); }; }
  DEAD.style.display = on ? 'flex' : 'none'; if (on && I.dead) DEAD.querySelector('[data-t]').textContent = 'Le commandant est tombé de ' + I.dead.h + ' m par la fenêtre ouverte de la vigie : impact à environ ' + I.dead.v + ' km/h. Une chute de plus de 10 m est le plus souvent mortelle.'; }
function revive(){ var tw = I.built && I.built.tw; I.dead = null; deadUI(false); if (I.pg) I.pg.rotation.x = 0; if (tw && tw.door) { I.p.x = tw.door.x + (I.built.ac[0] - tw.door.x) * 0.02; I.p.y = tw.door.y + (I.built.ac[1] - tw.door.y) * 0.02; } I.p.z = 0; I.p.vz = 0; I.p.zmax = 0; }
function jump(){ if (I.dead || I.p.air) return; I.p.vz = 3.1; I.p.air = true; I.p.zmax = I.p.z; }
function lift(){ var tw = tower(); if (!tw) { fl('Pas de tour de contrôle dans le plan de cet aéroport'); return; } if (!inTower(I.p.x, I.p.y, 0) && Math.hypot(I.p.x - tw.door.x, I.p.y - tw.door.y) > 3) { fl('L\'ascenseur est dans la tour : allez d\'abord au pied de la tour'); return; }
  if (I.p.z > 1) { I.p.z = 0; fl('Ascenseur : rez-de-chaussée de la tour'); } else { var c = O().dist(tw.b, tw.cx, tw.cy); I.p.x = tw.cx; I.p.y = tw.cy; if (!inTower(I.p.x, I.p.y, 0.3)) { I.p.x = tw.win.x + tw.win.nx * 1.6; I.p.y = tw.win.y + tw.win.ny * 1.6; } I.p.z = tw.top; I.p.yaw = Math.atan2(-tw.win.nx, -tw.win.ny); fl('Vigie : ' + tw.top.toFixed(0) + ' m au-dessus du sol, vue sur tout l\'aéroport'); }
  I.p.vz = 0; I.p.air = false; I.p.zmax = I.p.z; towerGlass(I.p.z > 1); }
function towerGlass(on){ try { var V = O().view, tw = I.built && I.built.tw; if (tw && tw.VG) tw.VG.visible = on; if (!towerGlass.M) { towerGlass.M = []; world.traverse(function(o){ if (o.isMesh && o.material && (o.material === V.WALL[3] || (o.parent && /^ps-osm/.test(o.parent.name || '') && o.material.color && o.material.color.getHex() === 0x3f6076))) towerGlass.M.push(o); }); } towerGlass.M.forEach(function(o){ o.visible = !on; }); V.ROOF.side = on ? T.FrontSide : T.DoubleSide; V.ROOF.needsUpdate = true; } catch (e) {} }   /* à la vigie : parois vitrées ; toits vus d'en haut seulement (le toit de la vigie, au-dessus de la tête, ne masque plus la vue) */
/* déplacement libre : dans la tour à la vigie (parois sauf fenêtre ouverte), en l'air (on ne s'accroche à rien), au sol ailleurs */
function canGo(x, y){ var P = I.p, tw = I.built.tw;
  if (P.air && P.z > 1.2) return true;
  if (tw && P.z > 1) { if (inTower(x, y, 0.3)) return true; var w = tw.win; return !!(w && w.open && Math.hypot(x - w.x, y - w.y) < 1.4); }
  if (tw && (inTower(x, y, 0) || Math.hypot(x - tw.door.x, y - tw.door.y) < 1.6)) return true;
  return walkable(x, y); }
var lastStep = performance.now();
function step(){ var now = performance.now(), Tt = Math.min(1, (now - lastStep) / 1000); lastStep = now; if (!I.on || !I.built) return; while (Tt > 0) { var dt = Math.min(0.05, Tt); Tt -= dt; step1(dt); } npcStep(Math.min(1, (now - (I.npcT || now)) / 1000)); I.npcT = now; doors(); }
function step1(dt){ var k = I.key, p = I.p, mv = k.f - k.b, tr = k.r - k.l; if (I.dead) return; if (p.z == null) { p.z = 0; p.vz = 0; p.zmax = 0; } tower(); p.yaw += tr * dt * 1.7;
  if (mv) { var sp = 1.4 * mv * (mv < 0 ? 0.55 : k.run ? 2.2 : 1) * (p.inj && performance.now() < p.inj ? 0.45 : 1) * (p.air ? 0.8 : 1), stuck = !canGo(p.x, p.y), done = false;
    [0, 0.52, -0.52, 1.05, -1.05, 1.4, -1.4].some(function(a){ var c = Math.cos(a), nx = p.x + Math.sin(p.yaw + a) * sp * c * dt, ny = p.y + Math.cos(p.yaw + a) * sp * c * dt; if (stuck || canGo(nx, ny)) { p.x = nx; p.y = ny; done = true; return true; } return false; });
    I.blocked = done ? 0 : (I.blocked || 0) + dt; }
  /* verticale : pesanteur, sauts, chutes */
  var fz = floorAt(p.x, p.y); if (p.z > fz + 0.001 || p.vz > 0) { if (!p.air) { p.air = true; p.zmax = p.z; } p.vz -= GRAV * dt; p.z += p.vz * dt; p.zmax = Math.max(p.zmax, p.z);
    if (p.z <= fz) { var v = -p.vz, h = p.zmax - fz; p.z = fz; p.vz = 0; p.air = false; if (fz < 1) towerGlass(false); hurt(h, v); } }
  if (I.h) { var want = mv ? 'Walk_Loop' : 'Idle_Loop'; if (I.anim !== want) { I.h.play(want, 0.25); I.anim = want; } if (I.h.dir) I.h.dir(mv); } }
function doors(){ (I.built.DOORS || []).forEach(function(D){ var near = Math.hypot(I.p.x - D.x, I.p.y - D.y) < 4 || I.npc.some(function(n){ return Math.hypot(n.x - D.x, n.y - D.y) < 3; }); D.o = Math.max(0, Math.min(1, (D.o || 0) + (near ? 0.08 : -0.05)));
  D.panels.forEach(function(P){ var off = 0.6 + D.o * 1.1; P.m.position.set(D.x + D.ux * P.s * off, I.built.y0 + 1.15, -(D.y + D.uy * P.s * off)); }); }); }
/* voyageurs : marchent entre des points de l'aérogare, contournent les obstacles en changeant de but */
function npcStep(dt){ I.npc.forEach(function(n){ /* 19/12 : créés avant que le commandant soit placé, les passants restaient figés au point (0, 0), hors de l'aérogare */ if ((n.stuck > 1.5 && !walkableIn(n.x, n.y)) || Math.hypot(n.x - I.p.x, n.y - I.p.y) > 150) { var q0 = rndPt(); if (walkableIn(q0[0], q0[1])) { n.x = q0[0]; n.y = q0[1]; n.t = null; n.stuck = 0; } }
  if (!n.t || Math.hypot(n.t[0] - n.x, n.t[1] - n.y) < 1 || n.stuck > 1.5) { n.t = rndPt(); n.stuck = 0; }
  var dx = n.t[0] - n.x, dy = n.t[1] - n.y, d = Math.hypot(dx, dy) || 1, nx = n.x + dx / d * 1.25 * dt, ny = n.y + dy / d * 1.25 * dt;
  if (walkableIn(nx, ny)) { n.x = nx; n.y = ny; n.yaw = Math.atan2(dx, dy); } else n.stuck += dt; n.g.position.set(n.x, I.built.y0, -n.y); n.g.rotation.y = Math.PI - n.yaw; }); }
function walkableIn(x, y){ var q = O().dist(I.built.b, x, y); if (!q.in || q.d < 1) return false; var Bt = I.built; for (var i = 0; i < Bt.OB.length; i++) { var o = Bt.OB[i], dx = x - o.x, dy = y - o.y; if (Math.abs(dx * o.ux + dy * o.uy) < o.hw + 0.4 && Math.abs(-dx * o.uy + dy * o.ux) < o.hd + 0.4) return false; } return true; }
function rndPt(){ var b = I.built.b; for (var i = 0; i < 40; i++) { var x = I.p.x + (Math.random() - 0.5) * 80, y = I.p.y + (Math.random() - 0.5) * 80; if (walkableIn(x, y)) return [x, y]; } return [I.p.x, I.p.y]; }

/* ---------- caméra : derrière le commandant ou à ses yeux, dans la vraie scène ---------- */
function cam(){ if (!I.on || !I.built) return; var p = I.p, fx = Math.sin(p.yaw), fy = Math.cos(p.yaw); I.built.G.updateMatrixWorld(true);
  var pz = p.z || 0; if (I.pg) { I.pg.position.set(p.x, I.built.y0 + pz, -p.y); I.pg.rotation.y = Math.PI - p.yaw;   /* le plan (x, y) devient (x, −z) dans la scène et le mannequin regarde vers +z : sans ce demi-tour, il marchait à reculons dès qu'il allait vers le nord ou le sud (19/12/2026) */ I.pg.rotation.x = I.dead ? -Math.PI / 2 : 0; I.pg.visible = !I.fp || !!I.dead; }
  var up = new T.Vector3(0, 1, 0).transformDirection(I.built.G.matrixWorld), eye, tgt;
  if (I.fp && !I.dead) { eye = local(p.x + fx * 0.15, p.y + fy * 0.15, pz + 1.64); tgt = local(p.x + fx * 5, p.y + fy * 5, pz + 1.64 + Math.tan(p.pitch) * 5); }
  else { var d = I.dead ? 4 : 3.2; while (d > 0.8 && !I.dead && pz < 1 && !walkable(p.x - fx * d, p.y - fy * d)) d -= 0.2; eye = local(p.x - fx * d, p.y - fy * d, pz + (I.dead ? 3 : 2.1)); tgt = local(p.x + fx * 2, p.y + fy * 2, pz + (I.dead ? 0.2 : 1.3) + Math.tan(p.pitch) * 3); }
  if (I.follow && typeof MODEL !== 'undefined' && MODEL) { var mp = new T.Vector3(); MODEL.getWorldPosition(mp); tgt = mp; if (!I.fp && !I.dead) eye = local(p.x - fx * 0.6, p.y - fy * 0.6, pz + 1.9); }   /* 17/12 14:11 : de l'aérogare ou de la vigie, on regarde l'avion rouler, décoller, atterrir */
  camera.position.copy(eye); camera.up.copy(up); camera.lookAt(tgt); if (camera.fov !== 62) { camera.fov = 62; camera.updateProjectionMatrix(); }
  try { if (typeof MODEL !== 'undefined' && MODEL) MODEL.visible = true; if (GD && GD.markers) GD.markers.visible = false; } catch (e) {}   /* pastilles du guide masquées dans l'aérogare */
  var nt = 0; try { nt = SKY.u.night.value; } catch (e) {} MATS.lit.forEach(function(m){ m.emissiveIntensity = 0.12 + nt * 0.55; }); I.frames++; }

/* ---------- entrée / sortie ---------- */
var SAVE = null, glassOn = false;
function terminalGlass(on){ try { var V = O().view; if (!V || !V.WALL) return; var m = V.WALL[1]; if (on) { m.transparent = true; m.opacity = 0.16; m.depthWrite = false; } else { m.transparent = false; m.opacity = 1; m.depthWrite = true; } m.needsUpdate = true; glassOn = on; } catch (e) {} }
function enter(){ var P = pick(); if (!P) return false; try {
    if (I.built && window.__PS_PROFIL__ && __PS_PROFIL__.moi && I.cle !== __PS_PROFIL__.moi().cle) leaveScene();   /* autre personnage choisi entre-temps */
    if (!I.built || I.built.b !== P.b) { leaveScene(); I.built = build(P); I.built.ac = P.c; spawnPeople(); }
    var s = I.built.SP.vitre; I.p = { x: s.x, y: s.y, yaw: s.yaw, pitch: 0 }; I.fp = false;
    SAVE = { view: typeof view !== 'undefined' ? view : 'ck', fov: camera.fov, up: camera.up.clone() }; try { if (view !== 'ext') setView('ext'); } catch (e) {}
    I.on = true; terminalGlass(true); I.built.G.visible = true; document.body.classList.add('ps-int-on'); ui(true);
    fl('Aérogare ' + P.o.k + ' : plan réel (OpenStreetMap), aménagement intérieur simulé'); return true; } catch (e) { I.err = String(e && e.stack || e); return false; } }
function exit(){ if (!I.on) return; I.on = false; terminalGlass(false); towerGlass(false); deadUI(false); I.dead = null; if (I.built) I.built.G.visible = false; document.body.classList.remove('ps-int-on'); ui(false);
  try { camera.up.set(0, 1, 0); if (SAVE) { camera.fov = SAVE.fov; camera.updateProjectionMatrix(); setView(SAVE.view); } } catch (e) {} if (I.back) { var f = I.back; I.back = null; try { f(); } catch (e) {} } }
function leaveScene(){ if (!I.built) return; try { world.remove(I.built.G); } catch (e) {} (I.npc || []).forEach(function(n){ try { __PS_HUMAN__.drop(n.h); } catch (e) {} }); I.npc = []; if (I.h) { try { __PS_HUMAN__.drop(I.h); } catch (e) {} I.h = null; I.pg = null; } I.built = null; }
function spawnPeople(){ var HU = window.__PS_HUMAN__; if (!HU) return; if (!HU.ready()) { HU.load(); HU.onReady && HU.onReady(function(){ if (I.built && !I.h) spawnPeople(); }); return; }
  var cn = ''; try { cn = String((window.__PS_CREW__ && (__PS_CREW__() || {}).cdb) || '').trim(); } catch (e) {} var f = !!(cn && window.__PS_SEXE__ && /f$/.test(__PS_SEXE__(cn))), me = window.__PS_PROFIL__ && __PS_PROFIL__.moi ? __PS_PROFIL__.moi() : null; if (me && me.nom) f = me.sexe === 'f';
  I.h = HU.make({ sex: f ? 'f' : 'm', crew: true, pilot: true, seed: 0.37, rank: me ? me.rang : 4, eleve: !!(me && me.eleve) }); I.cle = me ? me.cle : ''; if (I.h) { I.pg = new T.Group(); I.pg.add(I.h.obj); I.built.G.add(I.pg); I.h.play('Idle_Loop', 0); I.anim = 'Idle_Loop'; }
  var nN = HU.LOWMEM ? 3 : 8; for (var i = 0; i < nN; i++) { var pt = rndPt(), h = HU.make({ sex: Math.random() < 0.5 ? 'f' : 'm', seed: Math.random() }); if (!h) break; h.obj.userData.trajet = 1; var g = new T.Group(); g.add(h.obj); I.built.G.add(g); h.play('Walk_Loop', 0); I.npc.push({ h: h, g: g, x: pt[0], y: pt[1], yaw: 0, t: null, stuck: 0 }); } }
I.enter = enter; I.exit = exit; I.walkable = walkable;

/* ---------- commandes à l'écran ---------- */
var css = document.createElement('style');
css.textContent = '#ps-intui{position:fixed;left:8px;bottom:10px;z-index:120;display:none;user-select:none!important;-webkit-user-select:none!important;-webkit-touch-callout:none;flex-direction:column;gap:6px;max-width:min(560px,96vw);font:13px Inter,sans-serif;color:#e8eef2}'
  + '#ps-intui .hd{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#0f1b2bdd;border:1px solid #35506f;border-radius:10px;padding:6px 8px}#ps-intui .hd b{flex:1 1 180px}'
  + '#ps-intui button{min-width:44px;height:42px;border-radius:10px;border:1px solid #38bdf8;background:#24221fe6;color:#e0f2fe;font:700 14px Inter,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;padding:0 10px}#ps-intui button.on{background:#0f2a1c;border-color:#3ddc84}'
  + '#ps-intui .pad{display:grid;grid-template-columns:repeat(3,46px);grid-template-rows:repeat(2,44px);gap:4px}#ps-intui .pad [data-k=f]{grid-column:2}#ps-intui .pad [data-k=l]{grid-column:1;grid-row:2}#ps-intui .pad [data-k=b]{grid-column:2;grid-row:2}#ps-intui .pad [data-k=r]{grid-column:3;grid-row:2}'
  + '#ps-intui .row{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}#ps-intui .sp{display:flex;flex-wrap:wrap;gap:6px}#ps-intui small{color:#9fb3c4}'
  + 'body.ps-int-on #stL,body.ps-int-on #stR,body.ps-int-on #ovh,body.ps-int-on #ped,body.ps-int-on #bar,body.ps-int-on #ps-embv,body.ps-int-on #ps-nar,body.ps-int-on #guide,body.ps-int-on #ps-gbul,body.ps-int-on #ps-zoom,body.ps-int-on #ps-cine{display:none!important}';
document.head.appendChild(css);
var U = null;
function ui(show){ if (!U) { U = document.createElement('div'); U.id = 'ps-intui'; document.body.appendChild(U);
    U.innerHTML = '<div class="hd"><b data-t></b><button type="button" data-a="fp">🧍 Vue de dos</button><button type="button" data-a="x">✕ Quitter</button><small data-m style="flex-basis:100%"></small></div>'
      + '<div class="row"><div class="pad"><button type="button" data-k="f" aria-label="Avancer">▲</button><button type="button" data-k="l" aria-label="Tourner à gauche">◀</button><button type="button" data-k="b" aria-label="Reculer">▼</button><button type="button" data-k="r" aria-label="Tourner à droite">▶</button></div>'
      + '<div class="sp"><button type="button" data-g="vitre">🪟 Baie vitrée</button><button type="button" data-g="porte">🛫 Porte d\'embarquement</button><button type="button" data-g="enr">🧳 Enregistrement</button><button type="button" data-a="out">🚪 Sortir vers l\'avion</button><button type="button" data-a="run">🏃 Courir</button><button type="button" data-a="jump">⤒ Sauter</button><button type="button" data-a="tour">🗼 Tour de contrôle</button><button type="button" data-a="lift">🛗 Ascenseur</button><button type="button" data-a="win">🪟 Fenêtre de la vigie</button><button type="button" data-a="follow">✈ Suivre l\'avion</button><button type="button" data-a="auto">▶ Vol automatique</button></div></div>';
    U.querySelectorAll('[data-k]').forEach(function(b){ var k = b.dataset.k; function on(e){ e.preventDefault(); I.key[k] = 1; } function off(){ I.key[k] = 0; } b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); });
    U.addEventListener('click', function(e){ var t = e.target.closest('button'); if (!t) return; var Bt = I.built;
      if (t.dataset.g && Bt) { var s = Bt.SP[t.dataset.g]; if (s) { I.p.x = s.x; I.p.y = s.y; I.p.yaw = s.yaw; I.p.pitch = 0; } else fl('Pas de ' + t.textContent.slice(3) + ' repéré dans cette aérogare'); }
      if (t.dataset.a === 'fp') I.fp = !I.fp; if (t.dataset.a === 'x') exit(); if (t.dataset.a === 'run') I.key.run = !I.key.run; if (t.dataset.a === 'jump') jump(); if (t.dataset.a === 'follow') { I.follow = !I.follow; if (I.follow) fl('Le regard suit l\'avion : roulage, décollage, atterrissage'); }
      if (t.dataset.a === 'auto') { try { if (!MI || !MI.full) fl('Vol automatique : parcours pilote complets seulement'); else { if (typeof autoStart === 'function') autoStart(!AUTO.on); I.follow = true; fl(AUTO.on ? 'Vol automatique lancé : restez dans le bâtiment pour regarder l\'avion partir (accélérez le temps si besoin)' : 'Vol automatique arrêté'); } } catch (e) { I.err = String(e); } } if (t.dataset.a === 'lift') lift();
      if (t.dataset.a === 'tour') { var tw = tower(); if (!tw) fl('Pas de tour de contrôle dans le plan de cet aéroport'); else { I.p.z = 0; I.p.vz = 0; I.p.air = false; towerGlass(false); I.p.x = tw.door.x + (Bt.ac[0] - tw.door.x) / Math.max(1, tw.d) * 2; I.p.y = tw.door.y + (Bt.ac[1] - tw.door.y) / Math.max(1, tw.d) * 2; I.p.yaw = Math.atan2(tw.cx - I.p.x, tw.cy - I.p.y); fl('Pied de la tour de contrôle (' + tw.b.h.toFixed(0) + ' m) : entrez, puis 🛗 Ascenseur'); } }
      if (t.dataset.a === 'win') { var tw2 = tower(); if (!tw2 || I.p.z < 1) fl('La fenêtre ouvrante est à la vigie, en haut de la tour'); else { setWin(!tw2.win.open); fl(tw2.win.open ? 'Fenêtre de la vigie ouverte : attention au vide' : 'Fenêtre fermée'); } }
      if (t.dataset.a === 'out' && Bt) { var D = Bt.DOORS[0]; if (D) { I.p.x = D.x + D.nx * 2.5; I.p.y = D.y + D.ny * 2.5; I.p.yaw = Math.atan2(Bt.ac[0] - I.p.x, Bt.ac[1] - I.p.y); I.fp = false; } }
      refresh(); }); }
  U.style.display = show ? 'flex' : 'none'; refresh(); }
function refresh(){ if (!U || !I.built) return; U.querySelector('[data-t]').textContent = '🏢 Aérogare ' + I.built.o.k + ' — plan réel (OpenStreetMap), intérieur simulé';
  var fb = U.querySelector('[data-a=fp]'); fb.textContent = I.fp ? '👁 À ses yeux' : '🧍 Vue de dos'; fb.classList.toggle('on', I.fp); U.querySelector('[data-a=run]').classList.toggle('on', !!I.key.run); U.querySelector('[data-a=follow]').classList.toggle('on', !!I.follow); try { U.querySelector('[data-a=auto]').classList.toggle('on', !!(AUTO && AUTO.on)); } catch (e) {}
  var q = O().dist(I.built.b, I.p.x, I.p.y); U.querySelector('[data-m]').textContent = ((I.p.z || 0) > 1 ? '📍 Vigie de la tour, ' + Math.round(I.p.z) + ' m' : q.in ? '📍 Dans l\'aérogare' : (I.built.tw && inTower(I.p.x, I.p.y, 0)) ? '📍 Pied de la tour de contrôle' : '📍 Dehors, sur l\'aire de trafic') + ' · ' + I.built.gates + ' porte(s), ' + I.built.rows + ' rangées de sièges · flèches, Z Q S D · glisser pour regarder · © contributeurs OpenStreetMap'; }
/* clavier (avant les commandes de vol) et regard au doigt / à la souris */
var KM = { ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r', z: 'f', w: 'f', s: 'b', q: 'l', a: 'l', d: 'r' };
addEventListener('keydown', function(e){ if (!I.on) return; var a = document.activeElement; if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) return; var k = KM[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) { I.key[k] = 1; e.preventDefault(); e.stopImmediatePropagation(); } if (e.key === 'Escape') exit(); if (e.key === ' ') { jump(); e.preventDefault(); e.stopImmediatePropagation(); } }, true);
addEventListener('keyup', function(e){ if (!I.on) return; var k = KM[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) { I.key[k] = 0; e.stopImmediatePropagation(); } }, true);
var drag = null; addEventListener('pointerdown', function(e){ if (!I.on || e.target.closest('#ps-intui') || e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY }; }, true);
addEventListener('pointermove', function(e){ if (!I.on || !drag) return; I.p.yaw -= (e.clientX - drag.x) * -0.005; I.p.pitch = Math.max(-0.7, Math.min(0.7, I.p.pitch - (e.clientY - drag.y) * 0.004)); drag.x = e.clientX; drag.y = e.clientY; }, true);
addEventListener('pointerup', function(){ drag = null; }, true);

/* ---------- branchements : caméra du moteur, boutons « Aérogare », changement de parcours ---------- */
if (typeof placeCamera === 'function' && !placeCamera.__psi) { var _pc = placeCamera; placeCamera = function(){ var r = _pc.apply(this, arguments); try { if (I.on) { step(); cam(); } } catch (e) { I.err = String(e && e.message || e); } return r; }; placeCamera.__psi = 1; }
if (typeof startMission === 'function' && !startMission.__psi) { var _sm = startMission; startMission = function(){ try { exit(); leaveScene(); } catch (e) {} return _sm.apply(this, arguments); }; startMission.__psi = 1; }
setInterval(function(){ try { if (I.on && I.frames % 10 === 0) refresh();
  /* bouton « 🏢 Aérogare » (salle3d.ts) : vraie aérogare si le plan existe, sinon bâtiment-type */
  var bb = $('b-bat'); if (bb && !bb.__psi) { bb.__psi = 1; var old = bb.onclick; bb.onclick = function(){ if (I.on) { exit(); return; } if (!enter()) old && old.call(bb); }; }
  var wk = $('ps-wk'); if (wk && !wk.querySelector('[data-int]')) { var x = document.createElement('button'); x.type = 'button'; x.dataset.int = '1'; x.textContent = '🏛 Vraie aérogare'; x.title = 'Entrer dans l\'aérogare réelle de l\'aéroport (plan OpenStreetMap)';
    x.onclick = function(){ var R = $('ps-prep'), wasPrep = R && R.style.display !== 'none', bat = $('ps-bat'), wasBat = bat && bat.style.display !== 'none';
      if (!I.available()) { fl('Pas de plan d\'aérogare pour cet aéroport : bâtiment-type'); return; } if (wasPrep) { R.style.display = 'none'; try { __PS_PREP__.open = false; } catch (e) {} } if (wasBat) { try { __PS_SALLE__.open(false); } catch (e) {} }
      I.back = wasPrep ? function(){ try { __PS_PREP_OPEN__(); } catch (e) {} } : null; if (!enter() && wasPrep) { R.style.display = 'block'; } };
    var sp = wk.querySelector('.sp'); if (sp) sp.appendChild(x); }
} catch (e) { I.err = String(e); } }, 700);
})();`;
