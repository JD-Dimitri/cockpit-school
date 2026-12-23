/**
 * AÉROPORTS RÉELS (demande de l'auteur, 16/12/2026 09:09 : « implémenter le véritable aéroport avec les vrais bâtiments »).
 * Données : frontend/assets/osm/aeroports.json, produit par tools/osm/fetch_osm.py puis convert_osm.py
 * (© contributeurs OpenStreetMap, ODbL). Aéroport absent du fichier → rien ne change : décor générique du moteur conservé.
 *
 *  - osmCore(données) : placé en tête du moteur, AVANT son décor. Géométrie seule (sans three.js) : zones où le décor générique
 *    est retiré (skip), collisions avec les contours exacts (hit), poste au contact (apron / contact), façade la plus proche (wall).
 *    Les contours exacts remplacent les boîtes orientées prévues : une boîte autour d'une aérogare en U ou en anneau bloquerait
 *    aussi les postes situés dans le creux.
 *  - OSMR_EXT : rendu (volumes fusionnés par type et par maille de 1,5 km), passerelles fixes, carte, mention de la source.
 * Simplifications : toits plats ; passerelles fixes non bloquantes pour l'avion (leur tête est, en vrai, à moins d'une
 * demi-envergure de l'avion garé) ; hauteurs absentes d'OpenStreetMap [ESTIMÉ] par type de bâtiment.
 */
export type OsmData = Record<string, unknown>;
export const osmCore = (data: OsmData) => '<script>window.__PS_OSM__=' + JSON.stringify(data).replace(/</g, '\\u003c') + ';\n' + CORE + '</script>';

const CORE = String.raw`(function(){
var D = window.__PS_OSM__ || {}, RR = Math.PI / 180 * 6371000, CELL = 100, AP = {}, st = 0;
function P2(f){ var p = []; for (var i = 0; i < f.length; i += 2) p.push([f[i] / 10, f[i + 1] / 10]); return p; }
Object.keys(D).forEach(function(k){ var a = D[k]; if (!a || !a.b || !a.b.length) return;
  var o = { k: k, la: a.o[0], lo: a.o[1], r: a.r, x: a.x, d: a.d || '', kx: Math.cos(a.o[0] * Math.PI / 180) * RR, B: [], J: [], S: a.s || [], g: {} };
  function add(t, h, lo, rs, est){ var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; rs[0].forEach(function(q){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
    var b = { t: t, h: h, lo: lo, rs: rs, bb: [x0, x1, y0, y1], est: est, s: 0 }; o.B.push(b);
    for (var i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (var j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) (o.g[i + ',' + j] = o.g[i + ',' + j] || []).push(b); return b; }
  a.b.forEach(function(q){ add(q[0], q[1] / 10, q[2] / 10, q.slice(4).map(P2), q[3]); });
  /* passerelles fixes (type 4) : contour si la ligne est fermée, sinon ruban de 3 m */
  (a.j || []).forEach(function(f){ var p = P2(f), n = p.length; if (n > 3 && Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < 0.2) { add(4, 7, 3.6, [p.slice(0, -1)]); return; }
    for (var i = 0; i < n - 1; i++) { var dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dy); if (L < 1) continue; var u = -dy / L * 1.5, v = dx / L * 1.5;
      add(4, 7, 3.6, [[[p[i][0] + u, p[i][1] + v], [p[i][0] - u, p[i][1] - v], [p[i + 1][0] - u, p[i + 1][1] - v], [p[i + 1][0] + u, p[i + 1][1] + v]]]); } });
  /* hangars (type 2) : façade de la grande porte coulissante [SIMULÉ] — le plus long côté (15 m au moins) tourné vers le centre
     de l'aérodrome (aire de trafic) ; ouverture 85 % du côté (90 m au plus), hauteur 75 % du bâtiment (8 m au moins) [ESTIMÉ] */
  o.B.forEach(function(b){ if (b.t !== 2 || b.h < 8 || b.lo > 2.2) return; var p = b.rs[0], n = p.length, ar = 0, best = null;
    for (var i = 0; i < n; i++) { var A = p[i], C = p[(i + 1) % n]; ar += A[0] * C[1] - C[0] * A[1]; }
    for (var i = 0; i < n; i++) { var A = p[i], C = p[(i + 1) % n], dx = C[0] - A[0], dy = C[1] - A[1], L = Math.hypot(dx, dy); if (L < 15) continue;
      var nx = (ar > 0 ? dy : -dy) / L, ny = (ar > 0 ? -dx : dx) / L, mx = (A[0] + C[0]) / 2, my = (A[1] + C[1]) / 2, dm = Math.hypot(mx, my) || 1, face = -(nx * mx + ny * my) / dm;
      var sc = L * (0.35 + Math.max(0, face)); if (!best || sc > best.sc) best = { i: i, L: L, nx: nx, ny: ny, sc: sc }; }
    if (!best) return; var w = Math.min(best.L * 0.85, 90), f0 = (1 - w / best.L) / 2;
    b.dr = { i: best.i, f0: f0, f1: 1 - f0, w: w, hd: Math.min(b.h - 2.5, Math.max(8, b.h * 0.75)), nx: best.nx, ny: best.ny }; });
  AP[k] = o; });
function xy(o, la, lo){ return [(lo - o.lo) * o.kx, (la - o.la) * RR]; }
function at(la, lo, m){ for (var k in AP) { var q = xy(AP[k], la, lo); if (Math.hypot(q[0], q[1]) < AP[k].r + (m || 0)) return AP[k]; } return null; }
function near(o, x, y, r){ var out = [], s = ++st; for (var i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (var j = Math.floor((y - r) / CELL); j <= Math.floor((y + r) / CELL); j++) (o.g[i + ',' + j] || []).forEach(function(b){ if (b.s !== s) { b.s = s; if (x > b.bb[0] - r && x < b.bb[1] + r && y > b.bb[2] - r && y < b.bb[3] + r) out.push(b); } }); return out; }
/* distance au contour (le plus proche de tous les anneaux) et intérieur (pair / impair, trous compris) */
function dist(b, x, y){ var q = { d: 1e9, x: 0, y: 0, in: false }; b.rs.forEach(function(p){ for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var a = p[j], c = p[i];
    if ((a[1] > y) !== (c[1] > y) && x < (c[0] - a[0]) * (y - a[1]) / (c[1] - a[1]) + a[0]) q.in = !q.in;
    var dx = c[0] - a[0], dy = c[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0, ex = a[0] + dx * t, ey = a[1] + dy * t, d = Math.hypot(x - ex, y - ey); if (d < q.d) { q.d = d; q.x = ex; q.y = ey; } } }); return q; }
/* même résultat que obsHit du moteur : (lx est, lz sud) depuis l'avion, rayon R, altitude (null = piéton) */
function hit(lx, lz, R, alt){ var o = at(S.lat, S.lon, 500); if (!o) return null; var c = xy(o, S.lat, S.lon), x = c[0] + lx, y = c[1] - lz, el = APTS[o.k] ? APTS[o.k].elev : 0, best = null;
  near(o, x, y, R).forEach(function(b){ if (alt == null) { if (b.lo > 2.2) return; } else { var z = alt - el; if (z > b.h) return; if (R > 4) { if (b.t === 4 || b.lo > 18) return; } else if (z < b.lo) return; }
    var q = dist(b, x, y), pen = q.in ? R + q.d : R - q.d; if (pen <= 0 || (best && pen <= best.pen)) return; var s = q.in ? 1 : -1, nx = (q.x - x) * s / (q.d || 1), ny = (q.y - y) * s / (q.d || 1); if (!q.d) { nx = 1; ny = 0; }
    best = { pen: pen, n: [nx, -ny], b: b, o: o }; }); return best; }
/* point de façade d'aérogare le plus proche : décalage est / nord en mètres */
function wall(la, lo, max){ var o = at(la, lo); if (!o) return null; var c = xy(o, la, lo), best = null; near(o, c[0], c[1], max).forEach(function(b){ if (b.t !== 1 || b.lo > 2.2) return; var q = dist(b, c[0], c[1]); if (!q.in && q.d <= max && (!best || q.d < best.d)) best = { d: q.d, e: q.x - c[0], n: q.y - c[1], h: b.h }; }); return best; }
/* poste au contact : centre de l'avion (x, y), cap h (°), demi-longueur L, demi-envergure W. Libre de tout bâtiment ; façade à moins de 40 m du nez */
function contact(o, x, y, h, L, W){ var a = h * Math.PI / 180, f = [Math.sin(a), Math.cos(a)], r = [f[1], -f[0]], i, ok = true;
  function free(u, w, m){ var px = x + f[0] * u + r[0] * w, py = y + f[1] * u + r[1] * w; near(o, px, py, m).forEach(function(b){ if (b.t === 4) return; var q = dist(b, px, py); if (q.in || q.d < m) ok = false; }); }
  for (i = -L; i <= L && ok; i += 4) free(i, 0, 4); for (i = -W; i <= W && ok; i += 4) free(-4, i, 4); if (ok) free(0, 0, W + 0.5);   /* même cercle que le contrôle de collision du moteur */ if (!ok) return null;
  var nx = x + f[0] * L, ny = y + f[1] * L, best = null; near(o, nx, ny, 40).forEach(function(b){ if (b.t !== 1) return; var q = dist(b, nx, ny); if (!q.in && q.d <= 40 && (!best || q.d < best)) best = q.d; }); return best; }
/* meilleur poste OpenStreetMap au contact, au plus près d'un point de référence (gros porteur : 777 / A350) */
function apron(k, la, lo){ var o = AP[k], best = null; if (!o) return null; var c = xy(o, la, lo); o.S.forEach(function(s){ var a = s[3] * Math.PI / 180, x = s[1] / 10 - Math.sin(a) * 34, y = s[2] / 10 - Math.cos(a) * 34;
    if (contact(o, x, y, s[3], 37, 33) == null) return; var d = Math.hypot(x - c[0], y - c[1]); if (!best || d < best.d) best = { d: d, lat: o.la + y / RR, lon: o.lo + x / o.kx, hdg: s[3], gate: s[0] }; }); return best || facing(k, o, c); }
/* données sans postes de stationnement : poste au contact [ESTIMÉ], nez à 12 m d'une façade réelle d'aérogare tournée vers une piste,
   libre de tout bâtiment, au plus près de l'ancienne aire de trafic du moteur */
function facing(k, o, c){ var best = null, rw = ((APTS[k] || {}).rw || []).map(function(r){ var a = xy(o, r[2], r[3]), b = xy(o, r[4], r[5]); return [a, b]; }); if (!rw.length) return null;
  o.B.forEach(function(b){ if (b.t !== 1 || b.lo > 2.2) return; var p = b.rs[0], ar = 0; p.forEach(function(a, i){ var q = p[(i + 1) % p.length]; ar += a[0] * q[1] - q[0] * a[1]; }); if (Math.abs(ar) < 4000) return; var sg = ar > 0 ? 1 : -1;
    p.forEach(function(a, i){ var q = p[(i + 1) % p.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < 6) return; var n = [(q[1] - a[1]) / L * sg, -(q[0] - a[0]) / L * sg];
      for (var u = 3; u < L; u += 6) { var wx = a[0] + (q[0] - a[0]) * u / L, wy = a[1] + (q[1] - a[1]) * u / L, x = wx + n[0] * 49, y = wy + n[1] * 49, d = Math.hypot(x - c[0], y - c[1]); if (best && d >= best.d) continue;
        var air = 0, dm = 1e9; rw.forEach(function(r){ var ex = r[1][0] - r[0][0], ey = r[1][1] - r[0][1], t = Math.max(0, Math.min(1, ((wx - r[0][0]) * ex + (wy - r[0][1]) * ey) / (ex * ex + ey * ey))), px = r[0][0] + ex * t - wx, py = r[0][1] + ey * t - wy, m = Math.hypot(px, py); if (m < dm) { dm = m; air = (px * n[0] + py * n[1]) / m; } });
        var h = Math.round((Math.atan2(-n[0], -n[1]) * 180 / Math.PI + 360) % 360); if (air < 0.6 || contact(o, x, y, h, 37, 33) == null) continue;
        /* côté piste seulement : 300 m dégagés derrière l'avion (côté ville : parkings, hôtels, viaducs à moins de 300 m) */
        var open = true; for (var v = 80; v <= 340 && open; v += 20) near(o, wx + n[0] * v, wy + n[1] * v, 36).forEach(function(bb){ if (open && bb.t !== 4) { var dd = dist(bb, wx + n[0] * v, wy + n[1] * v); if (dd.in || dd.d < 36) open = false; } }); if (!open) continue; best = { d: d, lat: o.la + y / RR, lon: o.lo + x / o.kx, hdg: h, gate: '', est: 1 }; } }); }); return best; }
window.__PS_OSMR__ = { AP: AP, at: at, xy: xy, hit: hit, wall: wall, contact: contact, apron: apron, dist: dist, skip: function(la, lo){ for (var k in AP) { var x = AP[k].x; if (x && la >= x[0] && la <= x[1] && lo >= x[2] && lo <= x[3]) return true; if (!x) { var q = xy(AP[k], la, lo); if (Math.hypot(q[0], q[1]) < AP[k].r) return true; } } return false; },
  aprons: function(A0){ Object.keys(A0).forEach(function(k){ var b = apron(k, A0[k][0], A0[k][1]); if (b) A0[k] = [b.lat, b.lon, b.hdg]; }); return A0; },
  start: function(k, s){ var b = apron(k, s.lat, s.lon); return b ? Object.assign({}, s, { lat: b.lat, lon: b.lon, hdg: b.hdg, gate: b.gate }) : s; } };
})();`;

/** Raccords dans le moteur : remplacements de texte, tous sans effet si l'aéroport n'a pas de données. */
export const OSM_PATCH: [string, string][] = [
  ['function place(obj,lat,lon,elev,hdg){ regObs(', 'function place(obj,lat,lon,elev,hdg){ if(window.__PS_OSMR__&&__PS_OSMR__.skip(lat,lon)) return new T.Group(); regObs('],
  ['function nearHeli(lat,lon){ try{ ', 'function nearHeli(lat,lon){ try{ if(window.__PS_OSMR__&&__PS_OSMR__.skip(lat,lon)) return true; '],
  ['    best={pen,n:[nx*c+nz*s,-nx*s+nz*c],o,b}; } } } return best; }', "    best={pen,n:[nx*c+nz*s,-nx*s+nz*c],o,b}; } } } try{ const q=window.__PS_OSMR__&&__PS_OSMR__.hit(lx,lz,R,altM); if(q&&(!best||q.pen>best.pen)) best=q; }catch(e){} return best; }"],
];
const APRON_OLD = 'const APRON={FMEE:[-20.8925,55.5195,282],LFPO:[48.7290,2.3640,240]};';
const RUN_OLD = 'APRON_RUN=()=>({lat:-20.8917,lon:55.5195,hdg:282,elev:20})';
export const osmPatch = (h: string) => OSM_PATCH.reduce((s, [a, b]) => s.replace(a, () => b), h)
  .split(APRON_OLD).join('const APRON=(a=>window.__PS_OSMR__?__PS_OSMR__.aprons(a):a)({FMEE:[-20.8925,55.5195,282],LFPO:[48.7290,2.3640,240]});')
  .split(RUN_OLD).join("APRON_RUN=()=>(s=>window.__PS_OSMR__?__PS_OSMR__.start('FMEE',s):s)({lat:-20.8917,lon:55.5195,hdg:282,elev:20})");

export const OSMR_EXT = String.raw`(function(){
var O = window.__PS_OSMR__; if (!O || O.view || typeof THREE === 'undefined' || typeof world === 'undefined') return;
var V = O.view = { g: {}, tri: 0, err: '' }, T = THREE, MS = 1500;
/* façades : une texture par type, 8 m de large × 4 m (un étage) */
function tex(t){ var c = document.createElement('canvas'), e = document.createElement('canvas'); c.width = e.width = 128; c.height = e.height = 64; var g = c.getContext('2d'), q = e.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 128, 64);
  function r(x, y, w, h, col, lit){ g.fillStyle = col; g.fillRect(x, y, w, h); if (lit) { q.fillStyle = lit; q.fillRect(x, y, w, h); } }
  if (t === 1) { r(0, 0, 128, 64, '#d5dade'); r(0, 8, 128, 48, '#5f87a3', '#5a4a2c'); for (var i = 0; i < 128; i += 32) r(i, 8, 3, 48, '#e6eaed', '#000'); }
  else if (t === 2) { for (var j = 0; j < 128; j += 8) { r(j, 0, 8, 64, '#b4bcc3'); r(j, 0, 2, 64, '#98a2aa'); } }
  else if (t === 3) r(0, 0, 128, 64, '#c9c6bf');
  else if (t === 4) { r(0, 0, 128, 64, '#b9c0c7'); r(0, 14, 128, 26, '#4b6a80', '#4a3d24'); }
  else { r(0, 0, 128, 64, '#bdb6aa'); for (var k = 0; k < 128; k += 32) r(k + 7, 16, 18, 30, '#42505c', k % 64 ? '#4a3d24' : '#000'); }
  return [c, e].map(function(x){ var m = new T.CanvasTexture(x); m.wrapS = m.wrapT = T.RepeatWrapping; return m; }); }
var WALL = [0, 1, 2, 3, 4].map(function(t){ var x = tex(t); return new T.MeshLambertMaterial({ map: x[0], emissiveMap: x[1], emissive: new T.Color(0, 0, 0), side: T.DoubleSide }); }), ROOF = new T.MeshLambertMaterial({ color: 0x7b8187, side: T.DoubleSide }), GLASS = new T.MeshLambertMaterial({ color: 0x3f6076, emissive: new T.Color(0, 0, 0), side: T.DoubleSide });
V.WALL = WALL; V.ROOF = ROOF;   /* intérieurs (interieurs.ts) : façades d'aérogare vitrées vues de l'intérieur */
function build(o){ var ap = APTS[o.k]; if (!ap) return; var M = {}, grp = new T.Group(), b = enuBasis(o.la, o.lo), p0 = ecef(o.la, o.lo, ap.elev); grp.name = 'ps-osm-' + o.k;
  function buf(key, m){ return M[key] || (M[key] = { m: m, p: [], n: [], u: [] }); }
  function tri(B, a, c, d, n, ua, uc, ud){ B.p.push(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]); for (var i = 0; i < 3; i++) B.n.push(n[0], n[1], n[2]); B.u.push(ua[0], ua[1], uc[0], uc[1], ud[0], ud[1]); }
  o.B.forEach(function(q){ var cx = (q.bb[0] + q.bb[1]) / 2, cy = (q.bb[2] + q.bb[3]) / 2, dz = -(cx * cx + cy * cy) / 2 / 6371000, cell = Math.floor(cx / MS) + ',' + Math.floor(cy / MS), y0 = dz + (q.lo || -0.5), y1 = dz + q.h, W = buf(q.t + '|' + cell, WALL[q.t]), Z = 0, R = buf('r|' + cell, ROOF);
    var cab = q.t === 3 && q.h > 18 ? buf('g|' + cell, GLASS) : null, yc = y1 - 5;   /* tour : vigie vitrée sur les 5 derniers mètres */
    q.rs.forEach(function(p, k){ var ar = 0; p.forEach(function(a, i){ var c = p[(i + 1) % p.length]; ar += a[0] * c[1] - c[0] * a[1]; }); var sg = (ar > 0 ? 1 : -1) * (k ? -1 : 1); Z = 0;
      for (var i = 0; i < p.length; i++) { var a = p[i], c = p[(i + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.05) continue; var n = [(c[1] - a[1]) / L * sg, 0, (c[0] - a[0]) / L * sg];
        var seg = function(B, lo, hi){ var A = [a[0], lo, -a[1]], C = [c[0], lo, -c[1]], D = [c[0], hi, -c[1]], E = [a[0], hi, -a[1]], u0 = Z / 8, u1 = (Z + L) / 8, v0 = (lo - dz) / 4, v1 = (hi - dz) / 4; tri(B, A, C, D, n, [u0, v0], [u1, v0], [u1, v1]); tri(B, A, D, E, n, [u0, v0], [u1, v1], [u0, v1]); };
        if (cab) { seg(W, y0, yc); seg(cab, yc, y1); }
        else if (q.dr && k === 0 && i === q.dr.i) { /* hangar : baie de la porte coulissante laissée ouverte dans la façade (vantaux : hangars.ts) */
          var A1 = a, C1 = c, P0 = [a[0] + (c[0] - a[0]) * q.dr.f0, a[1] + (c[1] - a[1]) * q.dr.f0], P1 = [a[0] + (c[0] - a[0]) * q.dr.f1, a[1] + (c[1] - a[1]) * q.dr.f1];
          c = P0; seg(W, y0, y1); a = P0; c = P1; seg(W, y0 + q.dr.hd, y1); a = P1; c = C1; seg(W, y0, y1); a = A1; c = C1; }
        else seg(W, y0, y1); Z += L; } });
    var vs = q.rs.map(function(p){ return p.map(function(a){ return new T.Vector2(a[0], a[1]); }); });
    if (T.ShapeUtils.isClockWise(vs[0])) vs[0].reverse(); vs.slice(1).forEach(function(h){ if (!T.ShapeUtils.isClockWise(h)) h.reverse(); }); var all = [].concat.apply([], vs);
    T.ShapeUtils.triangulateShape(vs[0], vs.slice(1)).forEach(function(f){ var v = f.map(function(i){ return [all[i].x, y1, -all[i].y]; }); tri(R, v[0], v[1], v[2], [0, 1, 0], [0, 0], [0, 0], [0, 0]); if (q.lo > 2) { v.forEach(function(w){ w[1] = y0; }); tri(R, v[0], v[2], v[1], [0, -1, 0], [0, 0], [0, 0], [0, 0]); } }); });
  Object.keys(M).forEach(function(k){ var B = M[k], g = new T.BufferGeometry(); if (!B.p.length) return; g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(B.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(B.u, 2)); grp.add(new T.Mesh(g, B.m)); V.tri += B.p.length / 9; });
  var mx = new T.Matrix4().makeBasis(new T.Vector3(b.E[0], b.E[1], b.E[2]), new T.Vector3(b.U[0], b.U[1], b.U[2]), new T.Vector3(-b.N[0], -b.N[1], -b.N[2])); mx.setPosition(p0[0], p0[1], p0[2]); grp.matrixAutoUpdate = false; grp.matrix.copy(mx); world.add(grp); V.g[o.k] = grp; }
/* mention obligatoire (ODbL), affichée quand des bâtiments OpenStreetMap sont proches */
var at = document.createElement('a'); at.id = 'ps-osm-c'; at.href = 'https://www.openstreetmap.org/copyright'; at.target = '_blank'; at.rel = 'noopener'; at.hidden = true; at.textContent = '© contributeurs OpenStreetMap (ODbL)';
at.style.cssText = 'position:fixed;left:6px;bottom:2px;z-index:30;font:10px/1.4 system-ui,sans-serif;color:#e8e6e1;background:#000000a6;padding:1px 6px;border-radius:4px;text-decoration:none'; document.body.appendChild(at);
/* construction à l'approche (30 km), masquage au loin, fenêtres éclairées la nuit */
function tick(){ try { if (typeof S === 'undefined') return; var o = O.at(S.lat, S.lon, 30000); for (var k in O.AP) { var q = O.AP[k], c = O.xy(q, S.lat, S.lon), n = Math.hypot(c[0], c[1]) < q.r + 30000; if (n && !V.g[k] && (typeof MI === 'undefined' || MI)) build(q); if (V.g[k]) V.g[k].visible = n; }
    at.hidden = !(o && V.g[o.k]); var nt = SKY.u.night.value; WALL.forEach(function(m){ m.emissive.setScalar(nt * 1.6); }); GLASS.emissive.setRGB(0.16 * nt, 0.2 * nt, 0.2 * nt); } catch (e) { V.err = String(e && e.message || e); } }
setInterval(tick, 700); V.tick = tick; V.build = build;
/* poste au contact pour New York et Roissy : postes du plan de roulage du moteur (le roulage guidé reste valable) */
if (typeof bestGate === 'function' && Object.keys(O.AP).length) { try { GD.stands = {}; } catch (e) {}   /* postes déjà choisis au démarrage du moteur, avant ce module */
  var _bg = bestGate; bestGate = function(code, rw, minR){ try { var o = O.AP[code]; if (o) { var big = ACK === 'b777' || ACK === 'a350' || ACK === 'a330', L = big ? 37 : 19, W = big ? 33 : 18, r = rwStart(code, rw), G = GN[code], Mn = gnMain(code), best = null, bd = 1e9;
    G.p.forEach(function(p, k){ if (p[3] < minR || !gnAdj(code)[p[1]].length || !Mn(p[1])) return; var n = G.n[p[1]], d = gcKm(n[0], n[1], r.lat, r.lon); if (d >= bd || d <= 0.6) return; var c = O.xy(o, n[0], n[1]); if (O.contact(o, c[0], c[1], p[2], L, W) == null) return; bd = d; best = k; }); if (best != null) return best; } } catch (e) { V.err = String(e && e.message || e); } return _bg.apply(this, arguments); }; }
/* carte plein écran du moteur : contours réels */
var _mw = window.__PS_MAPWX__; window.__PS_MAPWX__ = function(g, P, kpp, w, h){ try { if (kpp < 0.03) for (var k in O.AP) { var o = O.AP[k], c = P(o.la, o.lo), s = 1 / 1000 / kpp; if (c[0] + o.r * s < 0 || c[0] - o.r * s > w || c[1] + o.r * s < 0 || c[1] - o.r * s > h) continue; g.fillStyle = 'rgba(170,182,196,.75)'; g.beginPath(); o.B.forEach(function(b){ b.rs.forEach(function(p){ p.forEach(function(q, i){ g[i ? 'lineTo' : 'moveTo'](c[0] + q[0] * s, c[1] - q[1] * s); }); g.closePath(); }); }); g.fill('evenodd'); } } catch (e) {} if (_mw) return _mw.apply(this, arguments); };
})();`;
