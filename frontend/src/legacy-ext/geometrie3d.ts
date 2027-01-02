/**
 * O_3D_SUP § 3, 4 et 8 (demande de l'auteur, 19/12/2026) — GÉOMÉTRIE PARAMÉTRIQUE et CABINES COURBES.
 *
 * 1. loft(sections, segments, options) : le générateur fourni par l'auteur (createLoftGeometry), complété :
 *    profils non elliptiques (exposants haut et bas, ou contour imposé), raccord sans couture (normales égales au premier et au dernier
 *    point de l'anneau), faces toujours vers l'extérieur quel que soit l'ordre des sections, nez pointu et bouchons facultatifs,
 *    double peau avec épaisseur.
 * 2. cabin(...) : la cabine du moteur était une boîte (parois et plafond plats, cloisons carrées). Elle reçoit, pour chaque appareil,
 *    sa propre section : paroi courbe qui suit le fuselage, plafond en voûte, hublots percés dans la paroi avec leur embrasure,
 *    coffres à bagages creux à face galbée, cloisons découpées au contour, passages d'allée ouverts dans les séparations de classe.
 *
 * Cotes : largeur et hauteur de cabine = celles du moteur (leur source y est indiquée : CABIN, D). Centre de la section, exposants, épaisseur
 * de paroi et profil des coffres : [ESTIMÉ], d'après la forme générale de chaque appareil. Ce ne sont pas des mesures constructeur.
 * Les parois du Cessna 172 restent presque planes (exposant élevé), comme sur l'avion réel.
 */
export const GEO_EXT = String.raw`(function(){
if (window.__PS_GEO__ || typeof THREE === 'undefined') return;
var T = THREE, LOW = /Android|iPhone|iPad|Mobile/i.test((window.navigator || {}).userAgent || '');
var G = window.__PS_GEO__ = { err: '', audit: null };

/* ---------- 1. surface entre des anneaux de points [ [ [x,y,z]… ]… ] ---------- */
function skin(rings, closed, color){ var n = rings[0].length, pos = [], uv = [], col = [], idx = [];
  rings.forEach(function(R, i){ if (R.length !== n) throw new Error('Sections de tailles différentes'); R.forEach(function(p, j){ if (!p.every(Number.isFinite)) throw new Error('Section géométrique invalide'); pos.push(p[0], p[1], p[2]); uv.push(j / (n - 1), i / Math.max(1, rings.length - 1)); if (color) { var c = color(p, i, j); col.push(c[0], c[1], c[2]); } }); });
  for (var i = 0; i < rings.length - 1; i++) for (var j = 0; j < n - 1; j++) { var a = i * n + j, b = a + 1, c = a + n, d = c + 1; idx.push(a, b, c, b, d, c); }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (color) g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (closed) { var N = g.attributes.normal, u = new T.Vector3(), v = new T.Vector3(); for (var r = 0; r < rings.length; r++) { var f = r * n, l = f + n - 1; u.fromBufferAttribute(N, f).add(v.fromBufferAttribute(N, l)).normalize(); N.setXYZ(f, u.x, u.y, u.z); N.setXYZ(l, u.x, u.y, u.z); } }
  g.computeBoundingBox(); g.computeBoundingSphere(); return g; }
function spow(v, e){ return Math.sign(v) * Math.pow(Math.abs(v), e); }
/* sections : { z, radiusX, radiusY, centerX, centerY, n (exposant, 2 = ellipse), nTop, nBottom }. options : cap, thickness */
G.loft = function(sections, segments, o){ o = o || {}; segments = segments == null ? 64 : segments;
  if (!Array.isArray(sections) || sections.length < 2) throw new Error('Deux sections au minimum sont nécessaires'); if (!Number.isInteger(segments) || segments < 3) throw new Error('Nombre de segments invalide');
  var S = sections.slice(); if (S[S.length - 1].z < S[0].z) S.reverse(); for (var k = 1; k < S.length; k++) if (!(S[k].z > S[k - 1].z)) throw new Error('Les sections doivent avoir des z distincts et ordonnés');
  var ring = function(s, dr){ var rx = s.radiusX - dr, ry = s.radiusY - dr, cx = s.centerX || 0, cy = s.centerY || 0; if (![s.z, rx, ry, cx, cy].every(Number.isFinite) || rx < 0 || ry < 0 || (dr && (rx === 0 || ry === 0))) throw new Error('Section géométrique invalide'); var R = [];
    for (var i = 0; i <= segments; i++) { var t = i === segments ? 0 : i / segments * Math.PI * 2, c = Math.cos(t), q = Math.sin(t), e = 2 / ((q >= 0 ? s.nTop : s.nBottom) || s.n || 2); R.push([cx + spow(c, e) * rx, cy + spow(q, e) * ry, s.z]); } return R; };
  if (S.slice(1, -1).some(function(s){ return s.radiusX <= 0 || s.radiusY <= 0; })) throw new Error('Section géométrique invalide');   /* rayon nul permis aux extrémités seulement (nez pointu) */
  var out = S.map(function(s){ return ring(s, 0); }), rings = out;
  if (o.thickness) { var inn = S.map(function(s){ return ring(s, o.thickness); }); rings = out.concat(inn.reverse()); rings.push(out[0]); }
  else if (o.cap) { var pt = function(R, s){ return R.map(function(){ return [s.centerX || 0, s.centerY || 0, s.z]; }); }; rings = [pt(out[0], S[0])].concat(out, [pt(out[out.length - 1], S[S.length - 1])]); }
  return skin(rings, true); };
window.createLoftGeometry = function(THREE_, sections, segments){ return G.loft(sections, segments); };

/* ---------- 2. section de cabine de chaque appareil ----------
   yc : hauteur du point le plus large au-dessus du plancher ; su / sl : demi-hauteurs de la courbe au-dessus et au-dessous ; nu / nl : exposants.
   ys : naissance de la voûte du plafond, yt : sommet. win : hublot (centre, demi-largeur, demi-hauteur, exposant, pas). */
var P = {
 a320: { R: 1.85,  yc: 0.85, su: 1.85,  sl: 1.85,  nu: 2, nl: 2.6, ys: 2.02, yt: 2.24, win: [1.05, 0.116, 0.162, 2.3, 0.53], bins: 1 },
 a330: { R: 2.64,  yc: 0.88, su: 2.64,  sl: 2.64,  nu: 2, nl: 2.6, ys: 2.12, yt: 2.44, win: [1.05, 0.118, 0.168, 2.4, 0.53], bins: 1, mid: 1 },   /* A330 : cabine 5,28 m [RÉFÉRENCÉ Airbus], reste [ESTIMÉ] */
 a350: { R: 2.805, yc: 0.90, su: 2.805, sl: 2.805, nu: 2, nl: 2.6, ys: 2.16, yt: 2.50, win: [1.05, 0.120, 0.170, 2.5, 0.53], bins: 1, mid: 1 },
 b777: { R: 2.935, yc: 0.90, su: 2.935, sl: 2.935, nu: 2, nl: 2.6, ys: 2.18, yt: 2.54, win: [1.05, 0.118, 0.170, 2.6, 0.53], bins: 1, mid: 1 },
 lj60: { R: 0.90,  yc: 0.85, su: 0.90,  sl: 1.25,  nu: 2.1, nl: 2.4, win: [1.05, 0.125, 0.170, 3.6, 0.53], rect: 1 },
 s76:  { R: 0.95,  yc: 0.62, su: 0.78,  sl: 1.30,  nu: 3.2, nl: 3, win: [0.86, 0.20, 0.19, 4, 0.53], rect: 1, drop: 0.22 },
 h125: { R: 0.80,  yc: 0.58, su: 0.77,  sl: 1.10,  nu: 2.8, nl: 2.8, win: [0.82, 0.25, 0.20, 4, 0.8], rect: 1, drop: 0.22 },
 r44:  { R: 0.61,  yc: 0.58, su: 0.72,  sl: 1.10,  nu: 3.2, nl: 3, win: [0.82, 0.25, 0.20, 4, 0.8], rect: 1, drop: 0.26 },
 c172: { R: 0.51,  yc: 0.50, su: 0.76,  sl: 1.00,  nu: 7, nl: 7, win: [0.80, 0.25, 0.19, 6, 0.8], rect: 1, drop: 0.24 } };
G.P = P;
/* demi-largeur intérieure à la hauteur y au-dessus du plancher */
G.halfWidth = function(k, y){ var p = P[k]; if (!p) return 99; var up = y >= p.yc, r = Math.min(1, Math.abs(y - p.yc) / (up ? p.su : p.sl)), n = up ? p.nu : p.nl; return p.R * Math.pow(Math.max(0, 1 - Math.pow(r, n)), 1 / n); };
/* plafond à l'abscisse x */
G.ceilingY = function(k, x){ var p = P[k]; if (!p) return 99; x = Math.abs(x); if (p.ys) { var xs = G.halfWidth(k, p.ys); return x >= xs ? p.ys : p.ys + (p.yt - p.ys) * Math.sqrt(1 - x * x / xs / xs); } var r = Math.min(1, x / p.R); return p.yc + p.su * Math.pow(1 - Math.pow(r, p.nu), 1 / p.nu); };
G.drop = function(k){ return (P[k] && P[k].drop) || 0; };
G.binX = function(k, H){ return G.halfWidth(k, H - 0.57) - 0.66; };

/* teinte cuite : la cabine n'est pas éclairée par la scène (matières sans ombrage), la courbure se lit par un dégradé d'occlusion :
   pied de paroi et dessous des coffres plus sombres, haut de paroi et voûte plus clairs */
function tone(k, y, base){ var p = P[k], t = Math.max(0, Math.min(1, y / (p.ys || p.yc + p.su))), s = 0.70 + 0.28 * Math.pow(t, 0.8); if (p.bins) { var d = Math.abs(y - (p.ys - 0.28)); if (d < 0.22) s *= 0.86 + 0.14 * d / 0.22; } if (y < 0.1) s *= 0.8; if (y > 0.30 && y < 0.325) s *= 0.8; return [base[0] * s, base[1] * s, base[2] * s]; }
function vmat(){ return new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); }
function span(a, b, n){ var L = []; for (var i = 0; i <= n; i++) L.push(a + (b - a) * i / n); return L; }
/* bande de paroi entre deux hauteurs, de z0 à z1 */
function strip(k, sd, ys, z0, z1, floor, base){ return skin([z0, z1].map(function(z){ return ys.map(function(y){ return [sd * G.halfWidth(k, y), floor + y, z]; }); }), false, function(p){ return tone(k, p[1] - floor, base); }); }
function roof(k, z0, z1, floor, base){ var p = P[k], xs, R; if (p.ys) { xs = G.halfWidth(k, p.ys); R = span(-Math.PI / 2, Math.PI / 2, 28).map(function(a){ var x = xs * Math.sin(a); return [x, floor + G.ceilingY(k, x)]; }); } else { var y1 = p.win[0] + p.win[2] + 0.07, hy = span(0, 1, 18).map(function(t){ return y1 + (p.yc + p.su - y1) * Math.sin(t * Math.PI / 2); }); R = hy.map(function(y){ return [-G.halfWidth(k, y), floor + y]; }).concat(hy.slice(0, -1).reverse().map(function(y){ return [G.halfWidth(k, y), floor + y]; })); }
  /* joints entre panneaux tous les 1,06 m : trois anneaux serrés, celui du milieu plus sombre */
  var zz = [z0], dark = {}; for (var z = z0 + 1.06; z < z1 - 0.1; z += 1.06) { dark[zz.length + 1] = 1; zz.push(z - 0.007, z, z + 0.007); } zz.push(z1);
  return skin(zz.map(function(z){ return R.map(function(q){ return [q[0], q[1], z]; }); }), false, function(q, i){ var s = tone(k, q[1] - floor, base), t = p.ys ? 0.83 + 0.15 * Math.pow(Math.abs(q[0]) / xs, 2.5) : 0.92; if (dark[i]) t *= 0.84; return [s[0] * t, s[1] * t, s[2] * t]; }); }   /* gorges lumineuses sur les côtés : la voûte est plus claire près des coffres, plus douce au centre */
/* panneau d'un hublot : trou réel, embrasure de 7 cm, lèvre arrondie ; géométrie commune, répétée le long de la paroi */
function cell(k, sd, floor, base){ var p = P[k], w = p.win, N = LOW ? 24 : 40, hz = w[4] / 2, y0 = w[0] - w[2] - 0.07, y1 = w[0] + w[2] + 0.07, e = 2 / w[3], rings = [];
  var el = function(a, b, dx){ return span(0, 2 * Math.PI, N).map(function(t, i){ t = i === N ? 0 : t; var y = w[0] + spow(Math.sin(t), e) * b, z = spow(Math.cos(t), e) * a; return [sd * (G.halfWidth(k, y) + dx), floor + y, z]; }); };
  var rect = span(0, 2 * Math.PI, N).map(function(t, i){ t = i === N ? 0 : t; var c = Math.cos(t), s = Math.sin(t), q = 1 / Math.max(Math.abs(c), Math.abs(s)), y = s > 0 ? w[0] + (y1 - w[0]) * Math.min(1, q * s) : w[0] + (w[0] - y0) * Math.max(-1, q * s); return [sd * G.halfWidth(k, y), floor + y, hz * Math.max(-1, Math.min(1, q * c))]; });
  var m = p.rect ? 0.02 : 0.034;
  rings.push(el(w[1], w[2], 0.07), el(w[1] + m * 0.5, w[2] + m * 0.5, 0.03), el(w[1] + m, w[2] + m, 0.0), el(w[1] + m + 0.006, w[2] + m + 0.006, -0.006), el(w[1] + m + 0.014, w[2] + m + 0.014, -0.004), el(w[1] + m + 0.018, w[2] + m + 0.018, 0), rect);
  return skin(rings, true, function(q, i, j){ var y = q[1] - floor, c = tone(k, y, base), up = (y - w[0]) / w[2], f = i < 3 ? 0.93 - 0.13 * up * (1 - i / 4) : i === 3 || i === 4 ? 1.07 : 1; if (i === 6 && Math.abs(Math.abs(q[2]) - hz) < 1e-4) f = 0.9; return c.map(function(v){ return Math.min(1, v * f); }); }); }
/* cadre du hublot, au fond de l'embrasure : lèvre claire arrondie, puis joint sombre au contact de la vitre ; bords nets à toute distance */
function joint(k, sd, floor){ var w = P[k].win, N = LOW ? 40 : 72, e = 2 / w[3], el = function(a, b, dx){ return span(0, 2 * Math.PI, N).map(function(t, i){ t = i === N ? 0 : t; var y = w[0] + spow(Math.sin(t), e) * b, z = spow(Math.cos(t), e) * a; return [sd * (G.halfWidth(k, y) + dx), floor + y, z]; }); }, a = w[1], b = w[2], C = [[0.80, 0.81, 0.82], [0.93, 0.935, 0.94], [0.97, 0.97, 0.97], [0.80, 0.81, 0.82], [0.16, 0.17, 0.18], [0.10, 0.11, 0.12], [0.22, 0.23, 0.25]];
  return skin([el(a + 0.006, b + 0.006, 0.060), el(a - 0.002, b - 0.002, 0.050), el(a - 0.010, b - 0.010, 0.050), el(a - 0.0135, b - 0.0135, 0.058), el(a - 0.0137, b - 0.0137, 0.0582), el(a - 0.0165, b - 0.0165, 0.0600), el(a - 0.0190, b - 0.0190, 0.0660)], true, function(q, i){ var up = (q[1] - floor - w[0]) / b, f = i < 4 ? 0.96 - 0.10 * up : 1; return C[i].map(function(v){ return v * f; }); }); }
/* contour plein, découpé entre x0 et x1 et entre y0 et y1 : cloisons, offices, tableau de bord */
function slab(k, x0, x1, y0, y1, depth, m){ var r = [], l = [], p = P[k], crown = p.ys ? p.yt : p.yc + p.su, y2 = Math.min(y1, crown - 0.002), ys = span(0, 1, 34).map(function(t){ return y0 + (y2 - y0) * Math.sin(t * Math.PI / 2); }); ys.forEach(function(y){ var hw = p.ys && y > p.ys ? (function(){ var xs = G.halfWidth(k, p.ys), t = (y - p.ys) / (p.yt - p.ys); return t >= 1 ? 0 : xs * Math.sqrt(1 - t * t); })() : G.halfWidth(k, y); hw -= 0.004; if (hw <= 0) return; var a = Math.max(x0, -hw), b = Math.min(x1, hw); if (b - a < 0.005) return; r.push([b, y]); l.push([a, y]); });
  if (r.length < 2) return null; var s = new T.Shape(); r.concat(l.reverse()).forEach(function(q, i){ s[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); s.closePath(); var g = new T.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -depth / 2); return new T.Mesh(g, m); }

/* ---------- coffres à bagages : caisson creux et porte galbée ---------- */
var FRONT = [[0, 0.055], [0.12, 0.022], [0.3, -0.012], [0.5, -0.026], [0.7, -0.018], [0.88, 0.008], [1, 0.045]];   /* [hauteur de 0 (haut) à 1 (bas), retrait vers la paroi] */
G.binDoor = function(face, h, len){ var sd = -face; var g = skin([-len / 2, len / 2].map(function(z){ return FRONT.map(function(f){ return [sd * (f[1] + 0.006), -f[0] * h, z]; }); }), false); var uv = g.attributes.uv, n = FRONT.length; for (var i = 0; i < 2; i++) for (var j = 0; j < n; j++) uv.setXY(i * n + j, sd > 0 ? i : 1 - i, 1 - FRONT[j][0]); return g; };
function binBody(k, sd, H, len, mid){ var hw = function(y){ return G.halfWidth(k, y); }, xi = mid ? 0.8 : G.binX(k, H), h = mid ? 0.38 : 0.42, top = mid ? H - 0.11 : H - 0.15, bot = top - h, L = [];
  L.push([xi + FRONT[6][1], bot + 0.02], [xi + FRONT[6][1] + 0.02, bot]); if (mid) { L.push([0, bot]); } else { L.push([hw(bot) - 0.015, bot]); span(bot, top, 6).slice(1).forEach(function(y){ L.push([hw(y) - 0.015, y]); }); } if (mid) L.push([0, top]); L.push([xi + FRONT[0][1], top]);
  var cx = mid ? 0 : xi + 0.31, cy = (top + bot) / 2; if (mid) L = L.map(function(q){ return [Math.max(0, 1.6 - q[0] - 0.8), q[1]]; });
  var pts = L.map(function(q){ return [sd * (q[0] - cx), q[1] - cy]; }), g = skin([-len / 2, len / 2].map(function(z){ return pts.map(function(q){ return [q[0], q[1], z]; }); }), false, function(q){ var b = q[1] < -h / 2 + 0.03 ? 0.86 : 0.66; return [b * 0.96, b * 0.97, b]; });
  return { g: g, x: sd * cx, y: cy, h: h }; }

/* l'œil en cabine est à quelques décimètres des gens et des sièges : avec un plan de coupe à 30 cm, il voyait l'INTÉRIEUR des corps (« corps
   évidés »). Coupe à 4 cm en cabine, dans le poste (tubes et rebords proches de l'œil, 25/12/2026) et dans les bâtiments, valeur d'origine ailleurs (tampon de profondeur logarithmique : précision inchangée). */
if (typeof placeCamera === 'function' && typeof camera !== 'undefined') { var N0 = camera.near, inn = false, _pc = placeCamera; placeCamera = function(){ var r = _pc.apply(this, arguments); try { var on = view === 'cab' || view === 'ck' || !!(window.__PS_INT__ && __PS_INT__.on); if (on !== inn) { inn = on; camera.near = on ? 0.04 : N0; camera.updateProjectionMatrix(); } } catch (e) {} return r; }; }

/* ---------- remplacement des éléments plats de la cabine ---------- */
G.cabin = function(k, seats, floor, g, d){ var p = P[k]; if (!p || g.userData.geo) return; try { g.userData.geo = 1; var W = d.w, H = d.h, small = !!d.small, near = function(a, b){ return Math.abs(a - b) < 0.012; }, L = g.children.slice(), wins = [], rm = [], zA = 1e9, zB = -1e9, len = 0, AMN = window.__PS_AMEN__, AM = p.bins && AMN, AV = AM ? AM.AV : 0, z1s = Math.min.apply(null, seats.map(function(s){ return s.z; }));
    var base = small ? [0.84, 0.82, 0.76] : [0.97, 0.97, 0.96], roofC = small ? [0.86, 0.82, 0.72] : [1, 1, 0.99];
    /* allées : espaces de plus de 40 cm entre deux sièges d'un même rang */
    var aisles = []; (function(){ var by = {}; seats.forEach(function(s){ (by[s.z.toFixed(2)] || (by[s.z.toFixed(2)] = [])).push(s); }); Object.keys(by).forEach(function(z){ var R = by[z].sort(function(a, b){ return a.x - b.x; }); for (var i = 1; i < R.length; i++) { var a = R[i - 1].x + R[i - 1].sw / 2, b = R[i].x - R[i].sw / 2; if (b - a > 0.4) aisles.push({ z: +z, x: (a + b) / 2, w: b - a }); } }); })();
    var holes = function(z){ var A = aisles.slice().sort(function(a, b){ return Math.abs(a.z - z) - Math.abs(b.z - z); }), o = []; A.forEach(function(a){ if (Math.abs(a.z - A[0].z) < 1e-6 || (A[0] && Math.abs(a.z - z) < Math.abs(A[0].z - z) + 0.9)) if (!o.some(function(q){ return Math.abs(q.x - a.x) < 0.5; })) o.push(a); }); return o; };
    /* 19/12 14:02 (« les personnages ne doivent pas être placés visages contre la paroi ») : la cloison était à 40 cm du siège du rang 1, 57 cm devant chaque
       classe. Elle passe à 1,10 m du siège, sans entrer dans le dossier du rang précédent ; s'il n'y a pas la place, elle n'est pas posée. */
    var recul = function(z){ if (small) return z; var za = 1e9, zf = -1e9; seats.forEach(function(s){ if (s.z > z - 0.2 && s.z < za) za = s.z; }); if (za - z > 1.1 || za === 1e9) return z; seats.forEach(function(s){ if (s.z < za - 0.3 && s.z > zf) zf = s.z; }); var n = Math.max(za - 1.1, zf + 0.52); G.recul = (G.recul || 0) + 1; return za - n < 0.85 ? null : n; };
    var pieces = function(x0, x1, z, m, y1, depth, par, gap){ var cuts = holes(z).map(function(a){ return [a.x - gap, a.x + gap]; }).sort(function(a, b){ return a[0] - b[0]; }), x = x0, out = []; cuts.concat([[x1, x1]]).forEach(function(c){ var b = Math.min(c[0], x1); if (b - x > 0.12) out.push([x, b]); x = Math.max(x, c[1]); }); out.forEach(function(q){ var s = slab(k, q[0], q[1], 0, y1, depth, m); if (s) { s.position.set(0, floor, z); s.name = 'cloison'; par.add(s); } }); return out.length; };
    L.forEach(function(o){ var q = o.geometry && o.geometry.parameters; if (o.material && o.material.userData && o.material.userData.win) { wins.push(o); return; } if (!q || o.isInstancedMesh || o.geometry.type !== 'BoxGeometry') return; var y = o.position.y - floor;
      if (AM && (near(q.height, 1.9) || near(q.width, 0.06) && near(q.height, 0.9) && near(q.depth, 0.04))) { rm.push(o); return; }   /* blocs pleins : remplacés par de vrais offices et toilettes (amenagements.ts) */
      if (AM && near(q.width, 0.5) && near(q.height, 0.006)) { o.scale.z = (q.depth + AV) / q.depth; o.position.z -= AV / 2; return; }
      if (AM && !o.userData.av && near(q.width, W) && (near(q.height, 0.05) && q.depth > 1.2)) { o.userData.av = 1; o.scale.z = (q.depth + AV) / q.depth; o.position.z -= AV / 2; zA = o.position.z - (q.depth + AV) / 2; zB = zA + q.depth + AV; if (y > 0.5) rm.push(o); else o.scale.x = G.halfWidth(k, 0) * 2 / W; return; }
      if (AM && near(q.width, W) && near(q.height, H) && near(q.depth, 0.05) && o.position.z < z1s) { var sv = slab(k, -9, 9, 0, 3, 0.05, o.material); o.position.z -= AV; if (sv) { sv.position.set(0, floor, o.position.z); sv.name = 'cloison'; g.add(sv); } rm.push(o); return; }
      if (near(q.width, W) && near(q.height, 0.05) && q.depth > 1.2) { zA = o.position.z - q.depth / 2; zB = o.position.z + q.depth / 2; if (y > 0.5) rm.push(o); else o.scale.x = G.halfWidth(k, 0) * 2 / W; return; }   /* plafond ; plancher ajusté à la paroi */
      if (near(q.width, 0.05) && near(q.height, H) && q.depth > 1.2) { rm.push(o); return; }   /* parois plates */
      if (near(q.width, W) && near(q.height, H) && near(q.depth, 0.05)) { var zr = recul(o.position.z), s = zr == null ? null : slab(k, -9, 9, 0, 3, 0.05, o.material); if (s) { s.position.set(0, floor, zr); s.name = 'cloison'; g.add(s); } rm.push(o); return; }
      if (near(q.width, W * 0.98) && near(q.height, 1.6)) { var zc = recul(o.position.z); if (zc != null) pieces(-9, 9, zc, new T.MeshBasicMaterial({ color: 0xb9c1c7 }), 1.72, 0.05, g, 0.30); rm.push(o); return; }   /* séparation de classe : passages d'allée ouverts */
      if (p.bins && near(q.height, 1.9)) { var arr = o.position.z + q.depth / 2, av = o.position.z - q.depth / 2, sa = 1e9; seats.forEach(function(s){ if (s.z > arr - 0.1 && s.z < sa && Math.abs(s.x - o.position.x) < q.width / 2 + 0.35) sa = s.z; }); if (sa - arr < 1.05) arr = Math.max(av + 0.3, sa - 1.05);   /* face arrière à 1,05 m du siège qui la regarde ; la face avant ne bouge pas */
        pieces(o.position.x - q.width / 2, o.position.x + q.width / 2, (arr + av) / 2, Array.isArray(o.material) ? o.material[0] : o.material, 2.0, arr - av, g, 0.33); rm.push(o); return; }   /* offices et toilettes : au contour, hors des allées */
      if (small && near(q.width, W) && near(q.height, 0.62)) { var t = slab(k, -9, 9, 0.30, 0.86, 0.12, o.material); if (t) { t.position.set(0, floor, o.position.z); g.add(t); } var hw = G.halfWidth(k, 0.86) - 0.01, cg = new T.CylinderGeometry(0.07, 0.07, 2 * hw, 18, 1, false, 0, Math.PI); cg.rotateZ(Math.PI / 2); var cq = new T.Mesh(cg, new T.MeshBasicMaterial({ color: 0x101113, side: T.DoubleSide })); cq.scale.z = 1.5; cq.position.set(0, floor + 0.86, o.position.z + 0.04); g.add(cq); rm.push(o); return; }   /* tableau de bord au contour, casquette arrondie */
      if (small && near(q.width, W * 0.9)) { o.scale.x = Math.min(1, (G.halfWidth(k, 0.6) - 0.04) * 2 / q.width); o.position.y = floor + 0.66; return; }
      if (near(q.width, 0.04) && near(q.height, 1.2)) { var se = Math.sign(o.position.x), pe = new T.Mesh(strip(k, se, span(0.12, p.win[0] - p.win[2] - 0.09, 8), o.position.z - 0.3, o.position.z + 0.3, floor, [0.62, 0.74, 0.84]), vmat()); pe.position.x = -se * 0.012; pe.name = 'issue'; g.add(pe); rm.push(o); return; }   /* 25/12 : panneau d'issue galbé comme la paroi (il était plat et dépassait dans la cabine) */   /* issues d'aile */
      if (p.bins && near(q.width, 0.62) && near(q.height, 0.42) && q.depth > 3) { var sd = Math.sign(o.position.x), B = binBody(k, sd, H, q.depth); body(o, B, q, 0.62, 0.42); len = q.depth; return; }
      if (p.mid && near(q.width, 1.6) && near(q.height, 0.38) && q.depth > 3) { midBins(o, q); return; }
      if (p.bins && near(q.width, 0.5) && near(q.height, 0.04) && q.depth > 3) { o.position.x = Math.sign(o.position.x) * (G.halfWidth(k, H - 0.6) - 0.29); return; }   /* rampe passagers sous le coffre */
      if (p.bins && near(q.width, 0.02) && near(q.height, 0.02) && q.depth > 3) { o.position.x = Math.sign(o.position.x) * (G.binX(k, H) + 0.075); o.position.y = floor + H - 0.578; return; } });
    function body(o, B, q, w, h){ B.g.parameters = { width: w, height: h, depth: q.depth }; o.geometry = B.g; o.material = vmat(); o.position.set(B.x, floor + B.y, o.position.z); ends(B.g, q.depth, o); }
    /* cloisons intérieures des caissons, aux mêmes divisions que les portes (cabembarq.ts) */
    function ends(bg, L2, o){ var n = Math.max(1, Math.round(L2 / 1.7)), A = bg.attributes.position, m = A.count / 2, sh = new T.Shape(); for (var i = 0; i < m; i++) sh[i ? 'lineTo' : 'moveTo'](A.getX(i), A.getY(i)); sh.closePath(); var sg = new T.ShapeGeometry(sh), im = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0xc4c8cc, side: T.DoubleSide }), n + 1), M = new T.Matrix4(); for (var j = 0; j <= n; j++) { M.makeTranslation(0, 0, -L2 / 2 + L2 * j / n); im.setMatrixAt(j, M); } im.frustumCulled = false; o.add(im); }
    function midBins(o, q){ var h = 0.38, x = 0.8, pts = [[x - FRONT[0][1], h / 2], [0.02, h / 2], [0.02, -h / 2], [x - FRONT[6][1] - 0.02, -h / 2], [x - FRONT[6][1], -h / 2 + 0.02]], c = function(v){ var b = v[1] < -h / 2 + 0.03 ? 0.86 : 0.66; return [b * 0.96, b * 0.97, b]; };
      var mk = function(sd){ return skin([-q.depth / 2, q.depth / 2].map(function(z){ return pts.map(function(v){ return [sd * v[0], v[1], z]; }); }), false, c); }, a = mk(1); a.parameters = { width: 1.6, height: 0.38, depth: q.depth }; o.geometry = a; o.material = vmat(); ends(a, q.depth, o); var b = mk(-1), o2 = new T.Mesh(b, o.material); o.add(o2); ends(b, q.depth, o2); var y0 = h / 2; o.add(new T.Mesh(skin([-q.depth / 2, q.depth / 2].map(function(z){ return [-0.7, -0.35, 0, 0.35, 0.7].map(function(x2){ return [x2, x2 === 0.7 || x2 === -0.7 ? y0 : Math.max(y0, G.ceilingY(k, x2) - (H - 0.3)), z]; }); }), false, function(){ return [0.9, 0.91, 0.92]; }), o.material)); }
    rm.forEach(function(o){ g.remove(o); });
    /* hublots : recalés au fond de l'embrasure, inclinés comme la paroi ; panneaux percés répétés au pas des hublots */
    var w = p.win, zs = wins.map(function(o){ return o.position.z; }), z0 = Math.min.apply(null, zs), z1 = Math.max.apply(null, zs), tilt = Math.atan2(G.halfWidth(k, w[0] - 0.1) - G.halfWidth(k, w[0] + 0.1), 0.2), yl = w[0] - w[2] - 0.07, yh = w[0] + w[2] + 0.07, pg = new T.PlaneGeometry(w[1] * 2 + (p.rect ? 0 : 0.028), w[2] * 2 + (p.rect ? 0 : 0.036));
    wins.forEach(function(o){ var sd = Math.sign(o.position.x); o.geometry = pg; o.userData.rect = !!p.rect; o.position.x = sd * (G.halfWidth(k, w[0]) + 0.069); o.position.y = floor + w[0]; o.quaternion.setFromEuler(new T.Euler(0, 0, sd * tilt)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -sd * Math.PI / 2)); });
    var mw = vmat(), shell = new T.Group(); shell.name = 'coque'; g.add(shell); var add = function(geo){ var m = new T.Mesh(geo, mw); m.name = 'coque'; shell.add(m); return m; }, tri = 0;
    [-1, 1].forEach(function(sd){ var cz = zs.filter(function(z, i){ return Math.sign(wins[i].position.x) === sd; }); if (cz.length) { var im = new T.InstancedMesh(cell(k, sd, floor, base), mw, cz.length), M = new T.Matrix4(); cz.forEach(function(z, i){ M.makeTranslation(0, 0, z); im.setMatrixAt(i, M); }); im.name = 'coque'; im.frustumCulled = false; shell.add(im); if (!p.rect) { var jo = new T.InstancedMesh(joint(k, sd, floor), mw, cz.length); cz.forEach(function(z, i){ M.makeTranslation(0, 0, z); jo.setMatrixAt(i, M); }); jo.name = 'joint_hublot'; jo.frustumCulled = false; jo.renderOrder = 22; shell.add(jo); } tri += cz.length * im.geometry.index.count / 3; }
      var top = p.ys || yh; add(strip(k, sd, [0, 0.1, 0.2, 0.298, 0.302, 0.322, 0.328, 0.45, yl].filter(function(y){ return y <= yl; }), zA, zB, floor, base)); if (top > yh) add(strip(k, sd, span(yh, top, 10), zA, zB, floor, base));
      if (z0 - w[4] / 2 > zA) add(strip(k, sd, span(yl, yh, 8), zA, z0 - w[4] / 2, floor, base)); if (z1 + w[4] / 2 < zB) add(strip(k, sd, span(yl, yh, 8), z1 + w[4] / 2, zB, floor, base)); });
    add(roof(k, zA, zB, floor, roofC)); shell.children.forEach(function(m){ if (!m.isInstancedMesh) tri += m.geometry.index.count / 3; });
    /* sièges : assise abaissée dans les petites cabines (sinon la tête des passagers traversait le toit) */
    if (p.drop) { g.children.forEach(function(o){ if (o.isInstancedMesh && o.geometry.type === 'BoxGeometry') { var q = o.geometry.parameters; if (near(q.height, 0.4) && near(q.width, 0.04)) { o.scale.y = 1 - p.drop / 0.4; o.position.y = floor * p.drop / 0.4; } else o.position.y -= p.drop; } }); }
    /* petites cabines : le moteur réservait une allée de 42 cm même sans allée réelle ; les rangs du S-76 et du H125 dépassaient alors de la
       coque. Sièges répartis côte à côte dans la largeur disponible (banquette), aucun ne traverse la paroi. Le Learjet garde son allée. */
    /* 27/12/2026 (auteur : « des personnages collés les uns aux autres ») : le premier rang est à côté du pilote, comme en vrai, et non derrière lui ; dans le H125, la banquette avant est à deux places
       (option à deux places du constructeur [À CONFIRMER]) : trois personnes derrière au lieu de quatre serrées sur 33 cm chacune. */
    var cr = seats.filter(function(s){ return s.cls === 'CREW'; })[0]; if (p.drop && cr) { var zr = seats.map(function(s){ return s.z; }).filter(function(z, i, L){ return L.indexOf(z) === i; }).sort(function(a, b){ return a - b; }), cm0 = CABIN.cam && CABIN.cam(); if (zr.length === 3) { var ar = seats.filter(function(s){ return s.z === zr[2]; }); seats.forEach(function(s){ if (s.z === zr[1]) s.z = cr.z; else if (s.z === zr[2]) s.z -= 0.75; });
      if (k === 'h125' && ar.length === 4) { ar[3].z = cr.z; ar[3].x = cr.x > 0 ? -0.6 : 0.6; } if (cm0) { cm0.rows.forEach(function(r){ if (r.z === zr[1]) r.z = cr.z; else if (r.z === zr[2]) r.z -= 0.75; }); cm0.zmax -= 0.75; cm0.z -= 0.75; } } }
    if (p.drop) { var hm = 9, rowsX = {}; span(0.3, 1.1, 12).forEach(function(y){ hm = Math.min(hm, G.halfWidth(k, y)); }); hm -= 0.03; seats.forEach(function(s, i){ (rowsX[s.z.toFixed(2)] || (rowsX[s.z.toFixed(2)] = [])).push(i); });
      var old = seats.map(function(s){ return [s.x, s.sw]; }); Object.keys(rowsX).forEach(function(z){ var R = rowsX[z].sort(function(a, b){ return seats[a].x - seats[b].x; }), n = R.length; if (n === 1) { var s1 = seats[R[0]], l = hm - s1.sw * 0.5; s1.x = Math.max(-l, Math.min(l, s1.x)); return; } var w2 = Math.min(0.54, 2 * hm / n), avecPil = R.some(function(i){ return seats[i].cls === 'CREW'; }); if (avecPil) R.sort(function(a, b){ return (seats[a].cls === 'CREW' ? Math.sign(cr.x) * 9 : seats[a].x) - (seats[b].cls === 'CREW' ? Math.sign(cr.x) * 9 : seats[b].x); }); R.forEach(function(i, j){ seats[i].x = (j - (n - 1) / 2) * w2; seats[i].sw = Math.min(seats[i].sw, w2 / 1.02); }); });
      var M4 = new T.Matrix4(), vp = new T.Vector3(), vq = new T.Quaternion(), vs = new T.Vector3(); g.children.forEach(function(o){ if (!o.isInstancedMesh || o.geometry.type !== 'BoxGeometry') return; var two = o.count === 2 * seats.length; for (var i = 0; i < o.count; i++) { var si = two ? i >> 1 : i, r = seats[si].sw / old[si][1]; o.getMatrixAt(i, M4); M4.decompose(vp, vq, vs); vp.x = seats[si].x + (vp.x - old[si][0]) * r; if (!two) vs.x *= r; M4.compose(vp, vq, vs); o.setMatrixAt(i, M4); } o.instanceMatrix.needsUpdate = true; });
      var cm = CABIN.cam && CABIN.cam(); if (cm) cm.x = 0; g.children.slice().forEach(function(o){ var q = o.geometry && o.geometry.parameters; if (q && (near(q.width, 0.5) && near(q.height, 0.006) || near(q.width, 0.03) && near(q.height, 0.01))) g.remove(o); }); }   /* plus de moquette d'allée sous les sièges */
    if (AMN) try { AMN.build(k, seats, floor, g, d, zA, zB, G, slab); } catch (e) { AMN.err = String(e && e.stack || e); console.warn('amenagements', e); }
    /* contrôle : sièges dans la coque, hublots et surface */
    var out = seats.filter(function(s){ return Math.abs(s.x) + s.sw * 0.46 > G.halfWidth(k, 0.45) + 0.005 || s.z < zA || s.z > zB; }).length;
    G.audit = { appareil: k, sieges: seats.length, siegesHorsCoque: out, hublots: wins.length, triangles: Math.round(tri), zA: +zA.toFixed(2), zB: +zB.toFixed(2) }; G.H = H; } catch (e) { G.err = String(e && e.stack || e); console.warn('geometrie3d', e); } };
})();`;
