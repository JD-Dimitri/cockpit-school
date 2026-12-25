/** PAYSAGE RÉEL EN 3D (auteur, 25/12/2026 12:58 : « l'environnement doit être conforme à la réalité … l'île de La Réunion … on doit voir en 3D les mêmes paysages »).
 *  Avec Internet : photographies aériennes et satellites réelles posées sur le relief 3D, en trois anneaux centrés sur l'appareil (près : 0,6 à 1,2 m par pixel ; 20 km ; 150 km).
 *   - France métropolitaine, La Réunion, Antilles, Guyane, Mayotte : IGN Géoplateforme, orthophotographies, Licence Ouverte 2.0, sans clé [RÉFÉRENCÉ].
 *   - Ailleurs : EOX « Sentinel-2 cloudless 2016 », CC BY 4.0 (environ 10 m par pixel) [RÉFÉRENCÉ].
 *  Mentions affichées à l'écran. Hors ligne ou en cas de refus du serveur : le décor dessiné reste, sans message d'erreur.
 *  Éclairage : la photo contient déjà ses ombres ; elle est seulement assombrie selon l'heure du simulateur. */
export const PHOTO3D_EXT = String.raw`(function(){
if (window.__PS_PHOTO__ || typeof patchUpdate !== 'function') return;
var T = THREE, PH = window.__PS_PHOTO__ = { on: true, n: 0, ko: 0, err: '', src: '' }; try { PH.on = localStorage.getItem('ps-photo3d') !== '0'; } catch (e) {}
var petit = Math.min(innerWidth, innerHeight) < 700, NT = petit ? 4 : 8, PX = 256, ZG = [petit ? 16 : 17, 14, 11], HALF = Math.PI / 180;
/* zones de l'IGN : [lat min, lat max, lon min, lon max] */
var IGN = [[41.2, 51.2, -5.3, 9.7], [-21.45, -20.8, 55.15, 55.9], [15.75, 16.6, -61.9, -60.95], [14.35, 14.95, -61.3, -60.75], [-13.1, -12.55, 44.95, 45.35], [2.0, 5.9, -54.7, -51.5]];
/* bornes de la métropole trop larges : on exclut les pays voisins où l'IGN n'a pas de photo (l'image vide est alors remplacée par Sentinel-2) */
function ign(la, lo){ return IGN.some(function(b){ return la > b[0] && la < b[1] && lo > b[2] && lo < b[3]; }); }
function urlI(z, x, y){ return 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX=' + z + '&TILEROW=' + y + '&TILECOL=' + x; }
function urlE(z, x, y){ return 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/' + z + '/' + y + '/' + x + '.jpg'; }
function tx(lo, z){ return (lo + 180) / 360 * Math.pow(2, z); } function ty(la, z){ var s = Math.tan(Math.PI / 4 + la * HALF / 2); return (1 - Math.log(s) / Math.PI) / 2 * Math.pow(2, z); }
function lat(y, z){ return (2 * Math.atan(Math.exp(Math.PI * (1 - 2 * y / Math.pow(2, z)))) - Math.PI / 2) / HALF; }
var CACHE = {}, ORD = [], file = 0, attente = [];
function lancer(){ while (file < 8 && attente.length) (attente.shift())(); }
function image(u, cb){ var c = CACHE[u]; if (c && c.ok != null) return cb(c.ok ? c.im : null); if (c) { c.cb.push(cb); return; } c = CACHE[u] = { cb: [cb], ok: null }; ORD.push(u); if (ORD.length > 420) { var v = ORD.shift(); if (CACHE[v] && CACHE[v].ok != null) delete CACHE[v]; }
  attente.push(function(){ file++; var im = new Image(); im.crossOrigin = 'anonymous'; var fin = function(ok){ file--; c.ok = ok; c.im = ok ? im : null; if (ok) PH.n++; else { PH.ko++; PH.tko = performance.now(); if (!ok) setTimeout(function(){ delete CACHE[u]; }, 60000); } c.cb.forEach(function(f){ try { f(c.im); } catch (e) { PH.err = String(e); } }); c.cb = []; lancer(); }; im.onload = function(){ fin(true); }; im.onerror = function(){ fin(false); }; im.src = u; }); lancer(); }
/* un anneau : une toile carrée de NT × NT tuiles, redessinée quand l'appareil change de tuile */
function anneau(z0){ var c = document.createElement('canvas'); c.width = c.height = NT * PX; var t = new T.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 8; t.flipY = false; return { z: z0, c: c, g: c.getContext('2d'), t: t, x: null, y: null, plein: 0, tour: 0 }; }
var AN = null;
function poser(a, la, lo){ var z = a.z, X = Math.floor(tx(lo, z)) - NT / 2 + (tx(lo, z) % 1 > 0.5 ? 1 : 0), Y = Math.floor(ty(la, z)) - NT / 2 + (ty(la, z) % 1 > 0.5 ? 1 : 0); if (a.x === X && a.y === Y) return; var ox = a.x, oy = a.y, tour = ++a.tour, n = Math.pow(2, z); 
  /* ce qui est déjà affiché est déplacé, les tuiles nouvelles arrivent ensuite */
  if (ox != null && Math.abs(X - ox) < NT && Math.abs(Y - oy) < NT) { a.g.globalCompositeOperation = 'copy'; a.g.drawImage(a.c, (ox - X) * PX, (oy - Y) * PX); a.g.globalCompositeOperation = 'source-over'; var g = a.fait || {}; a.fait = {}; for (var k in g) { var q = k.split(','), i = +q[0] + ox - X, j = +q[1] + oy - Y; if (i >= 0 && j >= 0 && i < NT && j < NT) a.fait[i + ',' + j] = 1; } } else { a.g.clearRect(0, 0, NT * PX, NT * PX); a.fait = {}; }
  a.x = X; a.y = Y; a.t.needsUpdate = true; var L = []; for (var i2 = 0; i2 < NT; i2++) for (var j2 = 0; j2 < NT; j2++) if (!a.fait[i2 + ',' + j2]) L.push([i2, j2, Math.hypot(i2 - NT / 2 + 0.5, j2 - NT / 2 + 0.5)]); L.sort(function(p, q){ return p[2] - q[2]; });
  L.forEach(function(p){ var x = ((X + p[0]) % n + n) % n, y = Y + p[1]; if (y < 0 || y >= n) return; var la1 = lat(y + 0.5, z), lo1 = (X + p[0] + 0.5) / n * 360 - 180, dess = function(im, sx, sy, sw){ if (!im || tour !== a.tour) return; a.g.drawImage(im, sx || 0, sy || 0, sw || PX, sw || PX, p[0] * PX, p[1] * PX, PX, PX); a.fait[p[0] + ',' + p[1]] = 1; a.sale = 1; }, eox = function(){ var d = Math.max(0, z - 14), f = Math.pow(2, d); image(urlE(z - d, Math.floor(x / f), Math.floor(y / f)), function(im){ dess(im, (x % f) * PX / f, (y % f) * PX / f, PX / f); }); };
    if (ign(la1, lo1)) image(urlI(z, x, y), function(im){ if (im && !vide(im)) { dess(im); PH.src = 'ign'; } else eox(); }); else { eox(); } }); }
/* l'IGN renvoie une tuile blanche hors de sa couverture */
var vc = document.createElement('canvas'); vc.width = vc.height = 4; function vide(im){ try { var g = vc.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 4, 4); var d = g.getImageData(0, 0, 4, 4).data; for (var i = 0; i < 64; i += 4) if (d[i] < 250 || d[i + 1] < 250 || d[i + 2] < 250) return false; return true; } catch (e) { return false; } }
/* ---------- matière du terrain ---------- */
var U = { ph0: { value: null }, ph1: { value: null }, ph2: { value: null }, phC0: { value: new T.Vector4() }, phC1: { value: new T.Vector4() }, phC2: { value: new T.Vector4() }, phK: { value: 0 }, phS: { value: new T.Vector3() } };
PH.U = U;
var FN = 'uniform sampler2D ph0; uniform sampler2D ph1; uniform sampler2D ph2; uniform vec4 phC0; uniform vec4 phC1; uniform vec4 phC2; uniform float phK; uniform vec3 phS; varying vec3 vL;\n'
 + 'vec4 phT(sampler2D s, vec4 c, vec2 d){ vec2 u = c.xy + d * c.z; vec2 e = min(u, 1. - u); float m = smoothstep(0., .05, min(e.x, e.y)); if (m <= 0.) return vec4(0.); vec4 q = texture2D(s, u); return vec4(q.rgb, q.a * m); }\n';
function brancher(m){ if (!m || m.userData.photo || m.fragmentShader.indexOf('vec3 nig=') < 0) return; m.userData.photo = 1; Object.assign(m.uniforms, U);
  m.vertexShader = m.vertexShader.replace('uniform vec3 org;', 'uniform vec3 org; varying vec3 vL;').replace('void main(){', 'void main(){ vL = (modelMatrix * vec4(position, 1.)).xyz;');
  var i = m.fragmentShader.lastIndexOf('void main(){'); m.fragmentShader = FN + m.fragmentShader.slice(0, i) + m.fragmentShader.slice(i).replace('vec3 nig=', 'if (phK > 0.) { float n_ = -vL.z, e_ = vL.x; float dla = n_ - e_ * e_ * phS.x; float dlo = e_ * (1. + dla * phS.x * 2.); vec2 dm = vec2(dlo, -(dla + dla * dla * phS.x)); vec4 p2 = phT(ph2, phC2, dm), p1 = phT(ph1, phC1, dm), p0 = phT(ph0, phC0, dm); vec4 pc = p2; pc = vec4(mix(pc.rgb, p1.rgb, p1.a), max(pc.a, p1.a)); pc = vec4(mix(pc.rgb, p0.rgb, p0.a), max(pc.a, p0.a)); day = mix(day, pc.rgb * (0.40 + 0.72 * smoothstep(-0.05, 0.55, d)), pc.a * phK); } vec3 nig=');
  m.needsUpdate = true; PH.branche = 1; }
var pu0 = patchUpdate; patchUpdate = function(){ var r = pu0.apply(this, arguments); try { brancher(PATCH.mat); } catch (e) { PH.err = String(e); } return r; };
/* à chaque image : position de l'appareil dans chaque anneau, en double précision côté processeur */
var pw0 = placeWorld; placeWorld = function(){ var r = pw0.apply(this, arguments); if (!AN || !U.phK.value) return r; var cl = Math.cos(S.lat * HALF), circ = 2 * Math.PI * RE * cl; U.phS.value.set(Math.tan(S.lat * HALF) / (2 * RE), 0, 0); AN.forEach(function(a, i){ if (a.x == null) return; U['phC' + i].value.set((tx(S.lon, a.z) - a.x) / NT, (ty(S.lat, a.z) - a.y) / NT, Math.pow(2, a.z) / circ / NT, 0); }); return r; };
/* ---------- mise à jour et mentions ---------- */
var MEN = null; function mention(){ var actif = PH.on && PH.n > 0 && U.phK.value > 0; if (!actif) { if (MEN) MEN.hidden = true; return; } var osm = document.querySelector('.ps-osm,#ps-osm,#osm-c'); if (!MEN) { MEN = document.createElement('div'); MEN.id = 'ps-photo-c'; MEN.style.cssText = 'position:fixed;left:4px;bottom:20px;z-index:14;font:10.5px/1.3 Inter,system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.55);padding:2px 6px;border-radius:5px;pointer-events:none;max-width:70vw'; document.body.appendChild(MEN); } MEN.hidden = !!(window.view === 'cab'); var t = ign(S.lat, S.lon) ? 'Photos aériennes © IGN, Licence Ouverte 2.0 · Sentinel-2 cloudless 2016 © EOX, CC BY 4.0' : 'Sentinel-2 cloudless 2016 © EOX (données Copernicus Sentinel modifiées), CC BY 4.0'; if (MEN.textContent !== t) MEN.textContent = t; }
function tick(){ if (typeof MI === 'undefined' || !MI || !PATCH.mat) return; brancher(PATCH.mat); if (!PH.on || navigator.onLine === false) { U.phK.value = 0; mention(); return; } if (!AN) { AN = ZG.map(anneau); PH.AN = AN; AN.forEach(function(a, i){ U['ph' + i].value = a.t; }); }
  /* serveurs injoignables : on n'insiste pas (nouvel essai toutes les 2 minutes) */ if (PH.n === 0 && PH.ko > 6 && performance.now() - PH.tko < 120000) { U.phK.value = 0; return; }
  var h = S.alt - Math.max(0, elevAt(S.lat, S.lon)), v = Math.abs(S.V || 0) * Math.max(1, rate); AN.forEach(function(a, i){ if (i === 0) { var z = h < 1200 ? ZG[0] : h < 4000 ? ZG[0] - 1 : ZG[0] - 2; if (v > 400) z = Math.min(z, 14); if (a.z !== z) { a.z = z; a.x = null; } if (h > 9000 || v > 1500) return; } if (i === 1 && v > 6000) return; poser(a, S.lat, S.lon); if (a.sale) { a.sale = 0; a.t.needsUpdate = true; } }); U.phK.value = PH.n > 0 ? Math.min(1, U.phK.value + 0.25) : 0; mention(); }
PH.tick = tick; setInterval(function(){ try { tick(); } catch (e) { PH.err = String(e && e.stack || e); } }, 500);
PH.voir = function(v){ PH.on = v; try { localStorage.setItem('ps-photo3d', v ? '1' : '0'); } catch (e) {} tick(); };
})();`;
