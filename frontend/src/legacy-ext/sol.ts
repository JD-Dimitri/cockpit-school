/** SOL — tout ce qui se pose touche vraiment le sol (demande de l'auteur, 20/12/2026 11:34 : « les pieds des personnages ne doivent pas
 * s'enfoncer dans les sols ; tout sol doit respecter les lois physiques ; idem pour tous les parcours »).
 *
 * Cause : les voies, les postes et les pistes étaient dessinés 21 à 30 cm AU-DESSUS du sol physique (altitude de l'aérodrome), pour ne pas se
 * mélanger avec le terrain. Les pieds et les roues, posés au vrai niveau, disparaissaient donc de 21 à 30 cm dans le revêtement.
 *  1. solPatch : revêtements ramenés à 1 ou 3 cm du sol physique ; la piste, longue de 4 km, suit la courbure de la Terre (elle était une
 *     planche droite : 30 cm d'écart au milieu).
 *  2. SOL_EXT : ordre des couches (terrain, béton, voie, piste, peinture) donné au calcul de profondeur et non plus par la hauteur. Le décalage
 *     d'origine (polygonOffset) est sans effet avec la profondeur logarithmique du moteur : d'où les rayures qui scintillaient.
 *  3. Aires de stationnement en béton : l'avion était garé sur l'herbe. Dalles sous chaque poste connu et sous l'appareil du vol [ESTIMÉ].
 */
const REP: [string, string][] = [
  ['h=a.elev+0.3,   // largeur absente', 'h=a.elev+0.03,   // largeur absente'],
  ["const v=[P(A,-w/2),P(A,w/2),P(B,-w/2),P(B,w/2)];", "const NS=Math.max(1,Math.ceil(L/120)), v=[], uvS=[], ixS=[]; for(let q=0;q<=NS;q++){ const k=q/NS, p=ecef(la1+(la2-la1)*k,lo1+(lo2-lo1)*k,h); v.push(P(p,-w/2),P(p,w/2)); uvS.push(0,1-k,1,1-k); if(q<NS){ const z=q*2; ixS.push(z,z+2,z+1,z+1,z+2,z+3); } }"],
  ["new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2)); g.setIndex([0,2,1,1,2,3]);", 'new THREE.Float32BufferAttribute(uvS,2)); g.setIndex(ixS);'],
  ['const c=ecef(a.lat,a.lon,a.elev+0.3), cv=', 'const c=ecef(a.lat,a.lon,a.elev+0.009), cv='],
  ['pos.push(...L(a,0.22,nx,ny),...L(a,0.22,-nx,-ny),...L(b,0.22,nx,ny),...L(b,0.22,-nx,-ny));', 'pos.push(...L(a,0.012,nx,ny),...L(a,0.012,-nx,-ny),...L(b,0.012,nx,ny),...L(b,0.012,-nx,-ny));'],
  ['cl.push(...L(a,0.3),...L(b,0.3));', 'cl.push(...L(a,0.016),...L(b,0.016));'],
  ['const c=L(i,0.21), b=enuBasis', 'const c=L(i,0.012), b=enuBasis'],
  ['hp.push(...L(i,0.32,nx+ox*o,ny+oy*o),...L(i,0.32,-nx+ox*o,-ny+oy*o));', 'hp.push(...L(i,0.016,nx+ox*o,ny+oy*o),...L(i,0.016,-nx+ox*o,-ny+oy*o));'],
  ['if(rad<20) return; const c=L(i,0.3), b=', 'if(rad<20) return; const c=L(i,0.016), b='],
  ['q=P(-Math.max(rad,40)-6,0,0.33), bb=', 'q=P(-Math.max(rad,40)-6,0,0.002), bb='],
];
export const solPatch = (h: string) => REP.reduce((s, [a, b]) => { if (!s.includes(a)) console.warn('SOL : raccord introuvable', a.slice(0, 60)); return s.replace(a, () => b); }, h);

export const SOL_EXT = String.raw`(function(){
if (window.__PS_SOLP__ || typeof THREE === 'undefined' || typeof world === 'undefined') return;
var T = THREE, SO = window.__PS_SOLP__ = { err: '', dalle: null, n: 0 };
/* ---------- ordre des couches au même niveau : écart RELATIF de profondeur (0,7 mm à 10 m, 20 cm à 3 000 m) ---------- */
function couche(m, k){ if (!m || m.__sol) return; m.__sol = k; var o = m.onBeforeCompile, b = (k * 4e-6).toExponential(3); m.onBeforeCompile = function(sh){ if (o) o.apply(this, arguments);
    sh.fragmentShader = sh.fragmentShader.replace('#include <logdepthbuf_fragment>', '#include <logdepthbuf_fragment>\n#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )\n gl_FragDepthEXT -= ' + b + ';\n#endif'); };
  m.customProgramCacheKey = function(){ return 'sol' + k; }; m.needsUpdate = true; }
SO.couche = couche;
function classer(){ world.traverse(function(o){ var m = o.material; if (!m || m.__sol || Array.isArray(m)) return; if (m.polygonOffset && m.isMeshBasicMaterial) couche(m, m.polygonOffsetFactor === -1 ? 2 : m.polygonOffsetFactor === -2 ? 3 : 4); else if (o.isLineSegments && m.color && m.color.getHex() === 0xf2c200) { couche(m, 4); lointain(m); } }); }
/* 25/12/2026 (« les lignes flottent ») : une ligne 3D garde 1 pixel d'épaisseur à toute distance. À 2 km, une ligne de 15 cm était dessinée comme si elle faisait 2 à 5 m de
   large : les voies lointaines formaient une bande jaune posée sur l'horizon. Son opacité suit maintenant la place réelle d'une ligne peinte. */
function lointain(m){ var o = m.onBeforeCompile; m.transparent = true; m.depthWrite = false; m.onBeforeCompile = function(sh){ if (o) o.apply(this, arguments); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )\n diffuseColor.a *= clamp(140.0 / max(1.0, vFragDepth - 1.0), 0.03, 1.0);\n#endif'); }; m.customProgramCacheKey = function(){ return 'solL' + m.__sol; }; m.needsUpdate = true; }
/* ---------- béton des aires de stationnement ---------- */
function joints(){ var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'), r = 7; function R(){ r = (r * 9301 + 49297) % 233280; return r / 233280; } g.fillStyle = '#8b8c89'; g.fillRect(0, 0, 256, 256);
  for (var i = 0; i < 2600; i++) { var v = 120 + Math.floor(R() * 34); g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v - 3) + ',.35)'; g.fillRect(R() * 256, R() * 256, 1 + R() * 2, 1 + R() * 2); }
  g.fillStyle = 'rgba(40,40,42,.05)'; for (var j = 0; j < 3; j++) { g.beginPath(); g.ellipse(R() * 256, R() * 256, 6 + R() * 16, 4 + R() * 8, R() * 3, 0, 7); g.fill(); } g.strokeStyle = '#5f605e'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256);
  var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; }
var BETON = new T.MeshLambertMaterial({ map: joints(), side: T.DoubleSide }); couche(BETON, 1); SO.beton = BETON; var BETON2 = new T.MeshLambertMaterial({ map: BETON.map, side: T.DoubleSide }); couche(BETON2, 1.5); BETON2.color = BETON.color; BETON.color.setScalar(0.56);
/* rectangle posé : centre (lat, lon), cap, de u0 à u1 le long du cap, demi-largeur w ; repère local à O (ecef) */
function rect(B, O, la, lo, el, hdg, u0, u1, w){ var b = enuBasis(la, lo), p = ecef(la, lo, el), a = hdg * Math.PI / 180, f = [Math.sin(a), Math.cos(a)], s = [f[1], -f[0]], k = B.p.length / 3, nu = Math.max(1, Math.ceil((u1 - u0) / 100));
  for (var i = 0; i <= nu; i++) [-w, w].forEach(function(v){ var u = u0 + (u1 - u0) * i / nu, e = f[0] * u + s[0] * v, n = f[1] * u + s[1] * v, d = -(e * e + n * n) / 2 / 6371000; B.p.push(p[0] - O[0] + b.E[0] * e + b.N[0] * n + b.U[0] * d, p[1] - O[1] + b.E[1] * e + b.N[1] * n + b.U[1] * d, p[2] - O[2] + b.E[2] * e + b.N[2] * n + b.U[2] * d); B.n.push(b.U[0], b.U[1], b.U[2]); B.u.push(u / 7.5, v / 7.5); });
  for (var j = 0; j < nu; j++) { var z = k + j * 2; B.i.push(z, z + 1, z + 2, z + 1, z + 3, z + 2); } }
function mesh(B, O, nom, mt){ var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(B.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(B.u, 2)); g.setIndex(B.i); var m = new T.Mesh(g, mt || BETON); m.position.set(O[0], O[1], O[2]); m.name = nom; world.add(m); return m; }
/* postes du plan de roulage (KJFK, LFPG) */
var FAIT = {};
function postes(code){ var G = window.GN ? GN[code] : (typeof GN !== 'undefined' ? GN[code] : null), ap = APTS[code]; if (!G || !ap || FAIT[code]) return; FAIT[code] = 1; var O = ecef(ap.lat, ap.lon, ap.elev), B = { p: [], n: [], u: [], i: [] };
  G.p.forEach(function(q){ var n = G.n[q[1]], r = q[3]; if (!n || !(r > 5)) return; rect(B, O, n[0], n[1], ap.elev + 0.006, q[2], -r - 22, r + 16, r + 7); }); if (B.i.length) { mesh(B, O, 'ps-beton-postes-' + code); SO.n++; } }
/* sous l'appareil du vol, où qu'il soit garé : toute la zone de la visite à pied est plane et au niveau exact du sol */
function surPiste(la, lo){ var r = false; for (var k in APTS) { var a = APTS[k]; if (!a.rw || Math.abs(a.lat - la) > 0.1 || Math.abs(a.lon - lo) > 0.15) continue; a.rw.forEach(function(w){ var kx = Math.cos(la * Math.PI / 180), ax = (w[3] - lo) * kx, ay = w[2] - la, bx = (w[5] - lo) * kx, by = w[4] - la, dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(ax + dx * t, ay + dy * t) * 111195 < (isFinite(w[6]) ? w[6] * 0.3048 : 45) / 2 + 12) r = true; }); } return r; }
function aerodrome(la, lo){ var b = null, bd = 9; for (var k in APTS) { var a = APTS[k], d; if (Math.abs(a.lat - la) > 0.12 || Math.abs(a.lon - lo) > 0.2) continue; d = gcKm(la, lo, a.lat, a.lon); if (d < bd) { bd = d; b = a; } } return b; }
function dalle(){ if (typeof MI === 'undefined' || !MI || !S.onGround || Math.abs(S.V) > 0.3) return; var k = S.lat.toFixed(5) + S.lon.toFixed(5) + ACK; if (SO.cle === k) return; SO.cle = k; if (surPiste(S.lat, S.lon) || ACK === 'rafale' || MI.vx) return; var a = aerodrome(S.lat, S.lon); if (!a) return;
  if (SO.dalle) { world.remove(SO.dalle); SO.dalle.geometry.dispose(); } var e = A.ext || { len: 20, span: 20 }, L = Math.max(e.len, e.span) * 0.5 + 24, el = elevAt(S.lat, S.lon), O = ecef(S.lat, S.lon, el), B = { p: [], n: [], u: [], i: [] }; rect(B, O, S.lat, S.lon, el + 0.008, S.psi * 180 / Math.PI, -L, L, L); SO.dalle = mesh(B, O, 'ps-beton-appareil', BETON2); SO.cote = L; }
/* revêtement mouillé : plus sombre ; enneigé : plus clair */
function etat(){ var w = typeof SND !== 'undefined' && SND.wxHere ? SND.wxHere() : null; if (!w) return; var k = w.snow > 0.05 && w.temp <= 1 ? 1.25 : w.rain > 0.05 ? 0.36 : 0.56;   /* 25/12/2026 : à 1, le soleil de midi rendait le parking tout blanc (La Réunion) */ BETON.color.setScalar(BETON.color.r + (k - BETON.color.r) * 0.3); }
function tick(){ try { classer(); if (typeof TX !== 'undefined') Object.keys(TX.built || {}).forEach(postes); dalle(); etat(); } catch (e) { SO.err = String(e && e.stack || e); } }
tick(); setInterval(tick, 900); SO.tick = tick;
})();`;
