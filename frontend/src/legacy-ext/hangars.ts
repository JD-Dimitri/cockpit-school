/** HANGARS (lot bâtiments, B65 de GO_3D_SUP) : charpente et grandes portes coulissantes articulées, sur les VRAIS contours
 *  OpenStreetMap des hangars (type 2 de aeroports.json, © contributeurs OSM, ODbL) de LFPG, KJFK, FMEE, LFPO, LFPN, LFRJ, KJRB.
 *
 *  - Façade de la porte : le plus long côté du hangar (15 m au moins) tourné vers le centre de l'aérodrome ; la baie (85 % du côté,
 *    90 m au plus, hauteur 75 % du bâtiment) est laissée ouverte dans le volume extérieur (aeroportreel.ts) [SIMULÉ / ESTIMÉ] :
 *    OpenStreetMap donne le contour, pas l'emplacement des portes.
 *  - Porte : vantaux métalliques à nervures, sur des rails décalés (un rail par vantail) ; ils coulissent par moitiés vers les deux
 *    côtés et s'empilent en télescope, le vantail central partant le premier. Vitesse ≈ 0,25 m/s [ESTIMÉ], soit une à trois minutes
 *    pour une grande porte, comme les portes réelles motorisées.
 *  - Ouverture automatique quand l'avion est au sol, à moins de 250 m de la porte et à moins de 30 kt ; fermeture quand il s'éloigne.
 *    Commande directe : window.__PS_HANG__.set(id, true / false).
 *  - Intérieur : dalle béton au contour exact, charpente (fermes treillis tous les 7,5 m, parallèles à la porte, poteaux aux deux
 *    bouts, panne faîtière), rampes lumineuses sous les fermes (allumées la nuit).
 *  Limites : les collisions de l'avion avec les bâtiments (aeroportreel.ts) traitent encore le hangar comme plein ; on voit
 *  l'intérieur porte ouverte, on n'y entre pas encore avec l'avion. */
export const HANGARS_EXT = String.raw`(function(){
if (window.__PS_HANG__ || typeof THREE === 'undefined') return;
var T = THREE, H = window.__PS_HANG__ = { list: [], built: {}, err: '', ov: {} };
var MET = new T.MeshLambertMaterial({ color: 0xa9b1b8, side: T.DoubleSide }), RIB = new T.MeshLambertMaterial({ color: 0x8c959d }),
    STEEL = new T.MeshLambertMaterial({ color: 0x6e7780 }), SLAB = new T.MeshLambertMaterial({ color: 0x9a9893, side: T.DoubleSide }),
    LAMP = new T.MeshBasicMaterial({ color: 0x4a4a44 }), RAIL = new T.MeshLambertMaterial({ color: 0x3b3f44 });
LAMP.userData.win = true;
function decorate(k){ var O = window.__PS_OSMR__, V = O && O.view, g = V && V.g[k], o = O && O.AP[k]; if (!g || !o) return false;
  var root = new T.Group(); root.name = 'ps-hangars-' + k; g.add(root); var n = 0;
  o.B.forEach(function(b, bi){ if (b.t !== 2 || !b.dr) return; try { H.list.push(make(o, b, bi, root)); n++; } catch (e) { H.err = String(e && e.message || e); } });
  H.built[k] = n; return true; }
function make(o, b, bi, root){
  var p = b.rs[0], d = b.dr, A = p[d.i], C = p[(d.i + 1) % p.length], L = Math.hypot(C[0] - A[0], C[1] - A[1]), ux = (C[0] - A[0]) / L, uy = (C[1] - A[1]) / L;
  var cx = (b.bb[0] + b.bb[1]) / 2, cy = (b.bb[2] + b.bb[3]) / 2, dz = -(cx * cx + cy * cy) / 2 / 6371000, y0 = dz + (b.lo || -0.5), y1 = dz + b.h;
  /* repère du hangar : origine au milieu de la baie, x le long de la façade, z vers l'extérieur (normale), y vers le haut */
  var mx = A[0] + (C[0] - A[0]) * (d.f0 + d.f1) / 2, my = A[1] + (C[1] - A[1]) * (d.f0 + d.f1) / 2;
  /* sol réel du simulateur au droit de la porte : la dalle et les vantaux posés dessus (sinon l'herbe du terrain recouvre la dalle) */
  var la0 = o.la + my / (Math.PI / 180 * 6371000), lo0 = o.lo + mx / o.kx, terr = y0;
  try { var ap = APTS[o.k]; if (ap && typeof elevAt === 'function') { var e0 = elevAt(la0, lo0) - ap.elev; if (Number.isFinite(e0)) terr = Math.max(y0, dz + e0 + 0.05); } } catch (e) {}
  var G = new T.Group(); G.position.set(mx, terr, -my); G.rotation.y = Math.atan2(uy, ux); root.add(G);   /* scène : x = est, z = −nord ; x local → (ux, −uy) dans la scène */
  /* le repère local suit (ux, uy) ; la normale extérieure (nx, ny) doit être côté +z local */
  var sideZ = (d.nx * uy - d.ny * ux) > 0 ? 1 : -1;   /* z local ↔ vecteur (uy, −ux) du plan OSM : signe du côté extérieur */
  var depth = 0; p.forEach(function(q){ var v = -((q[0] - mx) * d.nx + (q[1] - my) * d.ny); if (v > depth) depth = v; }); depth = Math.max(10, Math.min(depth, 200));
  var W = d.w, hd = d.hd, nL = Math.max(4, 2 * Math.round(W / 24)), lw = W / nL * 1.04, leaves = [];
  for (var i = 0; i < nL; i++) { var half = i < nL / 2 ? -1 : 1, j = half < 0 ? nL / 2 - 1 - i : i - nL / 2;   /* j = 0 : vantail central */
    var lg = new T.Group(), pan = new T.Mesh(new T.BoxGeometry(lw, hd - 0.2, 0.12), MET); pan.position.y = (hd - 0.2) / 2 + 0.1; lg.add(pan);
    for (var r = 0; r < Math.floor(lw / 1.2); r++) { var rb = new T.Mesh(new T.BoxGeometry(0.08, hd - 0.4, 0.06), RIB); rb.position.set(-lw / 2 + 0.6 + r * 1.2, (hd - 0.2) / 2 + 0.1, sideZ * 0.08); lg.add(rb); }
    var track = 0.35 + j * 0.22;   /* un rail par vantail : ils s'empilent sans se traverser */
    var closed = -W / 2 + (i + 0.5) * (W / nL), open = half * (W / 2 + lw * 0.5 + j * 0.15);
    lg.position.set(closed, 0, sideZ * track); G.add(lg); leaves.push({ g: lg, closed: closed, open: open, j: j }); }
  /* rails haut et bas, débordant de part et d'autre de la baie (garages des vantaux) */
  [0.05, hd + 0.05].forEach(function(y){ var rl = new T.Mesh(new T.BoxGeometry(W * 2 + 4, 0.18, 0.35 + nL * 0.11), RAIL); rl.position.set(0, y, sideZ * (0.35 + nL * 0.055)); G.add(rl); });
  /* intérieur : dalle, fermes, poteaux, panne faîtière, rampes lumineuses */
  var shape = new T.Shape(p.map(function(q){ var lx = (q[0] - mx) * ux + (q[1] - my) * uy, lz = ((q[0] - mx) * d.nx + (q[1] - my) * d.ny); return new T.Vector2(lx, lz); }));
  var slab = new T.Mesh(new T.ShapeGeometry(shape), SLAB); slab.rotation.x = Math.PI / 2; slab.scale.y = sideZ; slab.position.y = 0.04; G.add(slab);
  var span = L * 0.98, yT = (y1 - terr) - 1.3, nT = Math.max(1, Math.floor((depth - 3) / 7.5)), lamps = [];
  for (var t = 1; t <= nT; t++) { var z = -sideZ * t * 7.5, F = new T.Group(); F.position.set(0, 0, z);
    [0, -1.6].forEach(function(dy){ var ch = new T.Mesh(new T.BoxGeometry(span, 0.25, 0.25), STEEL); ch.position.y = yT + dy; F.add(ch); });   /* membrures haute et basse */
    var nd = Math.max(4, Math.floor(span / 3)); for (var q = 0; q < nd; q++) { var dg = new T.Mesh(new T.BoxGeometry(0.12, 1.95, 0.12), STEEL); dg.position.set(-span / 2 + (q + 0.5) * span / nd, yT - 0.8, 0); dg.rotation.z = q % 2 ? 0.95 : -0.95; F.add(dg); }
    [-1, 1].forEach(function(s2){ var col = new T.Mesh(new T.BoxGeometry(0.45, yT, 0.45), STEEL); col.position.set(s2 * span / 2 * 0.985, yT / 2, 0); F.add(col); });
    var lp = new T.Mesh(new T.BoxGeometry(span * 0.7, 0.08, 0.35), LAMP); lp.position.y = yT - 1.75; F.add(lp); lamps.push(lp);
    G.add(F); }
  var ridge = new T.Mesh(new T.BoxGeometry(0.3, 0.45, nT * 7.5), STEEL); ridge.position.set(0, yT + 0.2, -sideZ * (nT * 7.5) / 2); G.add(ridge);
  var lat = o.la + my / (Math.PI / 180 * 6371000), lon = o.lo + mx / o.kx;
  return { id: o.k + '#' + bi, k: o.k, b: b, g: G, leaves: leaves, f: 0, tgt: 0, w: W, hd: hd, depth: depth, nT: nT, lamps: lamps, lat: lat, lon: lon, x: mx, y: my, sideZ: sideZ, nx: d.nx, ny: d.ny }; }
H.set = function(id, on){ H.ov[id] = on == null ? undefined : !!on; };
var last = performance.now();
function tick(){ try { var O = window.__PS_OSMR__, V = O && O.view; if (!V) return; for (var k in V.g) if (!(k in H.built)) decorate(k);
    var now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now; var night = typeof SKY !== 'undefined' && SKY.u && SKY.u.night ? SKY.u.night.value : 0;
    H.list.forEach(function(h){ var want = false;
      if (H.ov[h.id] != null) want = H.ov[h.id];
      else if (typeof S !== 'undefined' && S.onGround && Math.abs(S.V) < 30 * KT) { var o = O.AP[h.k], c = O.xy(o, S.lat, S.lon); want = Math.hypot(c[0] - h.x, c[1] - h.y) < 250; }
      h.tgt = want ? 1 : 0; var sp = 0.25 / Math.max(10, h.w / 2) * (typeof rate === 'number' && rate > 1 ? Math.min(rate, 8) : 1);   /* fraction de course par seconde */
      if (h.f !== h.tgt) { h.f = h.tgt > h.f ? Math.min(h.tgt, h.f + sp * dt) : Math.max(h.tgt, h.f - sp * dt);
        var nH = h.leaves.length / 2; h.leaves.forEach(function(L){ var lag = L.j / nH * 0.5, e = Math.max(0, Math.min(1, (h.f - lag) / (1 - lag)));   /* télescope : le central part le premier */
          L.g.position.x = L.closed + (L.open - L.closed) * e; }); }
    });
    LAMP.color.setHex(night > 0.35 ? 0xfff6dc : 0x4a4a44);
  } catch (e) { H.err = String(e && e.message || e); } }
setInterval(tick, 100);
})();`;
