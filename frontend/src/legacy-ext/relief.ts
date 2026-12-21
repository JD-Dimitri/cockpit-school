import SOL from '../../assets/relief/sol-4096.webp';
import MONDE from '../../assets/relief/monde-10min.webp';
/** MONDE GÉOGRAPHIQUE — le vrai relief, partout (GO_PRO monde géographique § 2 et 3, 19/12/2026).
 *
 * Avant : 22 dômes gaussiens, le reste de la planète plat. La scène était déjà unique et géoréférencée (repère terrestre ECEF, origine flottante
 * sur l'appareil) : ce module ne remplace donc que la fonction d'altitude reliefAt(lat, lon), lue par le terrain 3D, la radiosonde, l'alarme de
 * terrain, les cartes, la météo et toutes les caméras.
 *  niveaux 1-2 : grille mondiale embarquée de 10 minutes d'arc (environ 18 km, ETOPO1, NOAA) ;
 *  niveau 2 bis : couronne régionale de ± 7° autour de l'appareil, pour voir les massifs jusqu'à l'horizon ;
 *  niveau 3 : tuiles fines (environ 400 m) chargées en route quand le réseau le permet ; sinon la grille reste seule ;
 *  niveau 5 : aérodromes (altitude publiée, déjà dans le moteur).
 * Altitudes au-dessus du niveau moyen de la mer. Les sommets du projet sont recalés sur leur altitude publiée ; leur forme est approchée [SIMPLIFIÉ].
 * Coordonnées sphériques du moteur (rayon 6 371 km), compatibles avec des positions WGS84 à l'échelle du simulateur, pas pour la topographie. */
const SRC = String.raw`(function(){
if (window.__PS_MONDE__ || typeof reliefAt !== 'function' || typeof sphereGrid !== 'function') return;
var T = THREE, W = 2160, H = 1081, G = null, R0 = reliefAt, Z = 8, CACHE = {}, ORDRE = [], JEU = null, att = null;
var GEO = window.__PS_MONDE__ = { pret: false, fin: false, tuiles: 0, err: '', url: 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', enLigne: !window.__PS_HORSLIGNE__ };
/* sommets : [lat, lon, altitude publiée (m), rayon (km)] */
var PICS = [[-21.0989, 55.4781, 3070, 6], [-21.10, 55.425, 2898, 4], [-21.07, 55.38, 2205, 4], [-21.2443, 55.7092, 2632, 6], [45.8326, 6.8652, 4808, 5], [45.9369, 7.8668, 4634, 5], [45.9763, 7.6586, 4478, 4], [44.9223, 6.3597, 4102, 6], [45.517, 7.266, 4061, 6], [46.5367, 7.9629, 4158, 6], [-3.0674, 37.3556, 5895, 12], [-0.1521, 37.3084, 5199, 10]];
function grille(la, lo){ var y = Math.max(0, Math.min(H - 1.0001, (90 - la) * 6)), x = ((lo + 180) * 6 % W + W) % W, i = Math.floor(y), j = Math.floor(x), v = y - i, u = x - j, j1 = (j + 1) % W, a = i * W, b = a + W; return (G[a + j] * (1 - u) + G[a + j1] * u) * (1 - v) + (G[b + j] * (1 - u) + G[b + j1] * u) * v; }
function pics(la, lo){ var e = 0; for (var i = 0; i < PICS.length; i++) { var p = PICS[i], y = (la - p[0]) * 110.57; if (y > p[3] * 4 || y < -p[3] * 4) continue; var x = (lo - p[1]) * 111.32 * Math.cos(la * D2R); if (x > p[3] * 4 || x < -p[3] * 4) continue; e += p[4] * Math.exp(-(x * x + y * y) / (2 * p[3] * p[3])); } return e; }
/* écart à combler à chaque sommet, en tenant compte du chevauchement des voisins */
function caler(){ PICS.forEach(function(p){ p[4] = 0; }); for (var k = 0; k < 60; k++) PICS.forEach(function(p){ p[4] = Math.max(0, p[4] + (p[2] - grille(p[0], p[1]) - pics(p[0], p[1])) * 0.8); }); }
/* ---------- niveau 3 : tuiles « terrarium » (altitude = R × 256 + V + B / 256 − 32768) ---------- */
function merc(la, lo){ var n = 1 << Z, s = Math.sin(Math.max(-85, Math.min(85, la)) * D2R); return [(lo + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n]; }
function tuile(x, y, f){ var n = 1 << Z; x = (x % n + n) % n; var k = x + '/' + y, c = CACHE[k]; if (c) return c.d ? f(c.d) : void c.l.push(f); if (y < 0 || y >= n) return f(null); c = CACHE[k] = { d: null, l: [f] }; ORDRE.push(k); while (ORDRE.length > 45) delete CACHE[ORDRE.shift()];
  var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function(){ try { var v = D.createElement('canvas'); v.width = v.height = 256; var q = v.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, 256, 256); var p = q.getImageData(0, 0, 256, 256).data, h = new Float32Array(65536); for (var i = 0; i < 65536; i++) h[i] = Math.max(0, p[i * 4] * 256 + p[i * 4 + 1] + p[i * 4 + 2] / 256 - 32768); c.d = h; GEO.tuiles++; c.l.forEach(function(g){ g(h); }); } catch (e) { rate(); } c.l = []; }; im.onerror = rate;
  function rate(){ delete CACHE[k]; GEO.err = 'tuiles indisponibles'; c.l.forEach(function(g){ g(null); }); c.l = []; } im.src = GEO.url.replace('{z}', Z).replace('{x}', x).replace('{y}', y); }
var D = document, tEssai = 0;
function demander(la, lo){ if (!GEO.enLigne || navigator.onLine === false || Math.abs(la) > 80) return; var m = merc(la, lo), cx = Math.floor(m[0]), cy = Math.floor(m[1]); if (JEU && JEU.cx === cx && JEU.cy === cy || att && att.cx === cx && att.cy === cy || performance.now() < tEssai) return;
  var J = att = { cx: cx, cy: cy, t: {} }, n = 9, ko = false; for (var i = -1; i < 2; i++) for (var j = -1; j < 2; j++) (function(i, j){ tuile(cx + i, cy + j, function(h){ if (!h) ko = true; J.t[i + ',' + j] = h; if (--n) return; if (att !== J) return; att = null; if (ko) { tEssai = performance.now() + 60000; return; } poser(J); }); })(i, j); }
/* nouveau jeu complet : l'appareil au sol reste au contact du sol ; en vol, son altitude ne change pas */
function poser(J){ var a = elevAt(S.lat, S.lon); JEU = J; GEO.fin = true; if (S.onGround) S.alt += elevAt(S.lat, S.lon) - a; refaire(); }
function fine(la, lo, base){ if (!JEU) return base; var m = merc(la, lo), n = 1 << Z, dx = m[0] - JEU.cx - 0.5, dy = m[1] - JEU.cy - 0.5; if (dx > n / 2) dx -= n; else if (dx < -n / 2) dx += n; var w = (1.4 - Math.max(Math.abs(dx), Math.abs(dy))) / 0.3; if (w <= 0) return base;
  var X = (dx + 1.5) * 256 - 0.5, Y = (dy + 1.5) * 256 - 0.5, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j; function at(i, j){ i = Math.max(0, Math.min(767, i)); j = Math.max(0, Math.min(767, j)); var a = i >> 8, b = j >> 8; return JEU.t[(a - 1) + ',' + (b - 1)][(j & 255) * 256 + (i & 255)]; }
  var h = (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; return w >= 1 ? h : base + (h - base) * w; }
function relief(la, lo){ var b = grille(la, lo) + pics(la, lo); b = fine(la, lo, b); return b < 1.5 ? 0 : b; }
/* elevAt : même règle que le moteur près des aérodromes, sans calculer la distance à chacun d'eux pour chaque point */
var AP = null; elevAt = function(la, lo){ try { var RFX = window.__PS_RAFALE__; if (RFX && RFX.deckAt) { var dk = RFX.deckAt(la, lo); if (dk != null) return dk; } } catch (er) {}   /* 21/12/2026 : le pont du porte-avions (rafale.ts, chargé avant) était ignoré : l'avion posé sur le pont se retrouvait au niveau de la mer */
  var e = reliefAt(la, lo); if (!AP || AP.n !== Object.keys(APTS).length) { AP = Object.keys(APTS).map(function(k){ return APTS[k]; }); AP.n = AP.length; } for (var i = 0; i < AP.length; i++) { var a = AP[i]; if (la - a.lat > 0.11 || a.lat - la > 0.11) continue; var d = gcKm(la, lo, a.lat, a.lon); if (d < 12) { var w = clamp((11 - d) / 4, 0, 1); e = e * (1 - w) + a.elev * w; if (!e) e = Math.max(e, a.elev * clamp((12 - d) / 5, 0, 1)); } } return e; };
/* ---------- terrain 3D : pièce proche affinée, couronne régionale ---------- */
var sg0 = sphereGrid; sphereGrid = function(a, b, c, d, n, m, f, o){ if (f === elevAt && n === 120) n = m = JEU ? 200 : 140; return sg0(a, b, c, d, n, m, f, o); };
var C = { m: null, lat: 999, lon: 999 };
function couronne(la, lo){ if (gcKm(la, lo, C.lat, C.lon) < 160) return; C.lat = la; C.lon = lo; var dl = 7, dlo = Math.min(60, 7 / Math.max(0.12, Math.cos(la * D2R))), O = ecef(la, lo, 0), a0 = Math.max(-89.5, la - dl), a1 = Math.min(89.5, la + dl);
  if (C.m) { world.remove(C.m); C.m.geometry.dispose(); } if (!C.mat) { C.mat = earthMat.clone(); C.mat.uniforms = Object.assign({}, earthU, { org: { value: new T.Vector3() }, dOn: { value: 0 } }); } C.mat.uniforms.org.value.set(O[0], O[1], O[2]);
  /* un peu plus bas que la pièce proche : elle reste toujours dessous, sans marche visible */
  C.m = new T.Mesh(sg0(a0, a1, lo - dlo, lo + dlo, 110, 110, function(p, q){ var h = grille(p, q) + pics(p, q); return h < 1.5 ? -99 : h - Math.min(99, 60 + h * 0.06); }, O), C.mat); C.m.position.set(O[0], O[1], O[2]); world.add(C.m); GEO.couronne = C.m; }
function refaire(){ try { PATCH.lat = 999; patchUpdate(S.lat, S.lon); } catch (e) {} }
var pu0 = patchUpdate; patchUpdate = function(la, lo){ if (GEO.pret) { couronne(la, lo); demander(la, lo); } return pu0.apply(this, arguments); };
var im = new Image(); im.onload = function(){ try { var v = D.createElement('canvas'); v.width = W; v.height = H; var q = v.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0); var p = q.getImageData(0, 0, W, H).data, g = new Uint16Array(W * H); for (var i = 0; i < g.length; i++) g[i] = p[i * 4] * 256 + p[i * 4 + 1]; G = g; caler(); var a = S ? elevAt(S.lat, S.lon) : 0; reliefAt = relief; GEO.pret = true; if (S && S.onGround) S.alt += elevAt(S.lat, S.lon) - a; if (S) refaire(); } catch (e) { GEO.err = String(e && e.message || e); } }; im.onerror = function(){ GEO.err = 'grille indisponible'; }; im.src = '__MONDE__';
/* couleur réelle des terres (NASA Blue Marble, domaine public) ; le masque terre / mer est lu avant, sur l'image d'origine */
var so = new Image(); so.onload = function(){ var k = 0, t = setInterval(function(){ if (!(texDay.image && texDay.image.width) && k++ < 60) return; clearInterval(t); try { landMask(); } catch (e) {} texDay.image = so; texDay.needsUpdate = true; GEO.px = null; GEO.sol = true; }, 250); }; so.src = '__SOL__';
/* ---------- lecture commune ---------- */
function coul(la, lo){ try { if (!GEO.px) { var i = texDay.image, v = D.createElement('canvas'); v.width = 1024; v.height = 512; var q = v.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0, 1024, 512); GEO.px = q.getImageData(0, 0, 1024, 512).data; } var k = (Math.min(511, Math.floor((90 - la) / 180 * 512)) * 1024 + (Math.floor(((lo + 180) / 360 * 1024)) % 1024 + 1024) % 1024) * 4; return [GEO.px[k], GEO.px[k + 1], GEO.px[k + 2]]; } catch (e) { return null; } }
/* nature du paysage : relief mesuré et couleur de l'image du globe ; indication, pas une carte d'occupation des sols */
GEO.nature = function(la, lo){ var h = reliefAt(la, lo), c = coul(la, lo), d = 0.12, a = [[d, 0], [-d, 0], [0, d], [0, -d]].map(function(q){ return reliefAt(la + q[0], lo + q[1]); }), amp = Math.max.apply(0, a.concat(h)) - Math.min.apply(0, a.concat(h)), eau = c && (c[0] + c[1]) < c[2] * 1.7; if (h < 1.5 && (eau || !c)) return 'mer ou océan'; if (amp > 600 || h > 2000 && amp > 300) return 'montagne'; if (c && c[0] > 150 && c[0] > c[2] * 1.25 && c[0] >= c[1] && Math.abs(la) < 48) return amp > 250 ? 'désert et massif rocheux' : 'désert'; if (c && c[0] > 215 && c[2] > 215) return 'glace ou neige'; if (amp > 220) return 'collines'; if (h > 900) return 'plateau'; return 'plaine'; };
/* ligne de visée : relief et courbure de la Terre entre deux points (lat, lon, altitude en m) ; renvoie la distance (m) du premier obstacle, ou null */
GEO.obstacle = function(a, b){ var d = gcKm(a[0], a[1], b[0], b[1]) * 1000, n = Math.max(12, Math.min(220, Math.round(d / 500))); for (var i = 1; i < n; i++) { var t = i / n, p = gcFrac(a[0], a[1], b[0], b[1], t), x = d * t, y = a[2] + (b[2] - a[2]) * t - x * (d - x) / (2 * RE); if (elevAt(p[0], p[1]) > y) return x; } return null; };
/* état géospatial de l'appareil : une seule lecture, pour l'affichage et les tests */
GEO.etat = function(){ var h = elevAt(S.lat, S.lon), q = null; try { q = window.__PS_ATM__.sample(S.lat, S.lon, S.alt / FT); } catch (e) {} return { lat: S.lat, lon: S.lon, altitudeM: S.alt, terrainM: h, hauteurM: S.alt - h, capDeg: wrap360((S.psi || 0) * R2D), tangageDeg: (S.th || 0) * R2D, roulisDeg: (S.ph || 0) * R2D, vitesseMs: S.V, heure: simMs, niveauDeVol: q ? q.fl : null, meteo: q, nature: GEO.nature(S.lat, S.lon), ecef: ecef(S.lat, S.lon, S.alt), altitudeEllipsoidale: null }; };   /* altitude ellipsoïdale : non calculée (pas de géoïde embarqué) */
})();`;
export const RELIEF_EXT = SRC.replace('__MONDE__', MONDE).replace('__SOL__', SOL);
/** Sol : couleur de l'image du globe, éclairée par les pentes ; roche et neige selon l'altitude et la latitude (avant : vert uniforme dès 20 m, même au Sahara). */
export const SOL_AVANT = ['land=mix(land,vec3(0.60,0.58,0.55),smoothstep(1800.,2700.,vH)); land=mix(land,vec3(0.93,0.95,0.97),smoothstep(3300.,3900.,vH));', 'land*(0.42+0.8*sh)', 'nr*0.75*(1.-wt)'];
export const SOL_APRES = ['float eauT=step(tex.r+tex.g,tex.b*1.7); land=mix(tex,land,eauT); float nei=5200.-49.*abs(vUv.y*180.-90.); land=mix(land,vec3(0.52,0.48,0.44),0.6*smoothstep(nei-1100.,nei-100.,vH)); land=mix(land,vec3(0.93,0.95,0.97),smoothstep(nei,nei+500.,vH));', 'land*(0.28+0.80*sh)', 'nr*0.75*(1.-wt)*(1.-0.9*smoothstep(0.50,0.64,tex.r))'];   /* parcelles cultivées : pas sur les déserts ni la neige */
