/** CENTRES SPATIAUX VUS DU CIEL (auteur, 02/01/2027 13:01) : « en vue aérienne, on pourrait voir l'indication au sol, centre spatial, suivant les vols ».
 *  Un repère est planté au vrai point GPS, dans le poste et en vue extérieure : nom, pays, distance, temps avant le passage. Il n'apparaît que si le lieu est au-dessus
 *  de l'horizon réel (altitude et courbure de la Terre) et n'est caché ni par le poste ni par une légende éteinte (bouton 🏷). Aussi sur la carte satellite.
 *  Lieux : Wikipédia « List of rocket launch sites », Orbiterwiki, Orbital Radar (dernier champ 1) ; les autres sont placés à 2 km près environ [À CONFIRMER] (dernier champ 0). */
export const CENTRES_ESPACE: [string, string, string, string, number, number, number][] = [
  ["kennedy", "Centre spatial Kennedy", "NASA, Floride", "l", 28.57, -80.65, 1],
  ["wallops", "Centre spatial de Wallops", "NASA, Virginie", "l", 37.846, -75.479, 1],
  ["goddard", "Centre spatial Goddard", "NASA, Maryland", "r", 38.99, -76.85, 0],
  ["johnson", "Centre spatial Johnson", "NASA, Houston", "r", 29.56, -95.09, 0],
  ["starbase", "Starbase", "SpaceX, Texas", "l", 25.997, -97.156, 0],
  ["stennis", "Centre spatial Stennis", "NASA, Mississippi", "r", 30.36, -89.6, 0],
  ["marshall", "Centre spatial Marshall", "NASA, Alabama", "r", 34.65, -86.67, 0],
  ["vandenberg", "Base spatiale de Vandenberg", "Californie", "l", 34.74, -120.57, 1],
  ["kourou", "Centre spatial guyanais", "Kourou, Guyane", "l", 5.222, -52.774, 1],
  ["toulouse", "Centre spatial de Toulouse", "CNES", "r", 43.56, 1.48, 0],
  ["mureaux", "Usine des fusées Ariane", "Les Mureaux", "r", 49.0, 1.92, 0],
  ["estec", "ESTEC, centre technique de l'ESA", "Pays-Bas", "r", 52.22, 4.42, 0],
  ["cologne", "Centre des astronautes européens", "ESA, Cologne", "r", 50.85, 7.12, 0],
  ["esrange", "Centre spatial d'Esrange", "Kiruna, Suède", "l", 67.89, 21.1, 0],
  ["malindi", "Centre spatial Luigi Broglio", "Malindi, Kenya", "l", -2.941, 40.213, 1],
  ["baikonour", "Cosmodrome de Baïkonour", "Kazakhstan", "l", 45.96, 63.31, 0],
  ["sriharikota", "Centre spatial Satish Dhawan", "Inde", "l", 13.737, 80.235, 1],
  ["wenchang", "Base de lancement de Wenchang", "Chine", "l", 19.61, 110.95, 1],
  ["tanegashima", "Centre spatial de Tanegashima", "Japon", "l", 30.391, 130.968, 1]];
export const CENTRESESPACE_EXT = `window.__PS_CENTRES_L__=${JSON.stringify(CENTRES_ESPACE)};` + String.raw`(function(){
if (window.__PS_CENTRES__ || typeof THREE === 'undefined') return;
var T = THREE, D = document, X = window.__PS_CENTRES__ = { L: window.__PS_CENTRES_L__, vus: [], dits: {}, err: '' }, v = new T.Vector3(), q = new T.Quaternion();
var css = D.createElement('style'); css.textContent = '#ps-ces{position:fixed;inset:0;z-index:14;pointer-events:none;overflow:hidden}#ps-ces svg{position:absolute;inset:0;width:100%;height:100%}#ps-ces div{position:absolute;left:0;top:0;padding:5px 10px 6px;border-radius:8px;background:#0d1319e6;border:1px solid #e7b65a;color:#f6f1e6;font:600 14px/1.25 Inter,system-ui,sans-serif;max-width:min(240px,62vw);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ps-ces small{display:block;font-weight:400;font-size:12px;color:#d5dbe1}body.ps-leg-off #ps-ces{display:none}.ps-cesm{width:max-content!important;height:auto!important;font:600 12px Inter,sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000}'; D.head.appendChild(css);
function local(la, lo, h, o){ var B = enuBasis(S.lat, S.lon), P = ecef(S.lat, S.lon, S.alt), Q = ecef(la, lo, h), d = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], s = function(b){ return d[0] * b[0] + d[1] * b[1] + d[2] * b[2]; }; return o.set(s(B.E), s(B.U), -s(B.N)); }
/* portée en km : l'horizon depuis l'œil ; une usine se voit de moins loin qu'un pas de tir */
X.portee = function(c, h){ return Math.min(Math.sqrt(2 * RE * Math.max(2, h)) / 1000, c[3] === 'l' ? 420 : 90); };
function dist(k){ return k < 10 ? k.toFixed(1).replace('.', ',') + ' km' : Math.round(k) + ' km'; }
function proches(){ return X.L.map(function(c){ return [c, gcKm(S.lat, S.lon, c[4], c[5])]; }).sort(function(a, b){ return a[1] - b[1]; }); }
X.proches = proches;
function actif(){ return typeof MI !== 'undefined' && MI && D.getElementById('menu').hidden && !crashed && !S.onGround && (view === 'ck' || view === 'ext') && !(window.__PS_SURV__ && __PS_SURV__.on && __PS_SURV__.acc) && !(window.__PS_THERM__ && __PS_THERM__.on); }
var B = null, E = {}, tL = 0, L = []; function boite(){ if (!B) { B = D.createElement('div'); B.id = 'ps-ces'; B.innerHTML = '<svg aria-hidden="true"></svg>'; D.body.appendChild(B); } return B; }
function oter(){ if (B) B.style.display = 'none'; X.vus = []; }
function dessiner(){ var n = performance.now(); if (!actif()) return oter(); if (n - tL > 1000) { tL = n; L = proches().slice(0, 4); } if (!L.length || L[0][1] > 1500) return oter();
  var cam = S.alt + camera.position.y, t = [], pris = [], svg = ''; camera.updateMatrixWorld(); q.copy(camera.quaternion).invert();
  L.forEach(function(p){ var c = p[0], k = c[0], e = E[k]; if (p[1] > X.portee(c, cam)) { if (e) e.el.style.display = 'none'; return; }
    var sol = p[1] < 60 ? Math.max(0, elevAt(c[4], c[5]) || 0) : 0; local(c[4], c[5], sol, v); var dv = v.clone().sub(camera.position).applyQuaternion(q); v.project(camera); var x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, ok = dv.z < -0.01 && x > 0 && x < innerWidth && y > 0 && y < innerHeight;
    if (!e) { e = E[k] = { el: D.createElement('div'), tx: '', tp: 0, cache: false }; boite().appendChild(e.el); }
    if (ok && view === 'ck' && n - e.tp > 500) { e.tp = n; e.cache = !!(window.__PS_AIG__ && __PS_AIG__.paroi && __PS_AIG__.paroi(x, y)); } if (!ok || view === 'ck' && e.cache) { e.el.style.display = 'none'; return; }
    if (!e.maj || n - e.maj > 500) { e.maj = n; var i = window.__PS_AIG__ && __PS_AIG__.calcul ? __PS_AIG__.calcul({ lat: c[4], lon: c[5], h: sol, type: 'sol' }) : null, tx = '<b></b><small></small>'; if (!e.tx) { e.el.innerHTML = tx; e.tx = 1; e.el.firstChild.textContent = c[1]; } e.el.lastChild.textContent = c[2] + ' · ' + dist(p[1]) + (i && i.s > 0 && i.al > 0 ? ' · travers dans ' + Math.max(1, Math.round(i.s / 60)) + ' min' : ''); e.info = i; }
    var s = e.el.style; s.display = ''; var w = e.el.offsetWidth, h = e.el.offsetHeight, bx = clamp(x - w / 2, 8, Math.max(8, innerWidth - w - 8)), by = Math.max(8, y - h - 46); pris.forEach(function(r){ if (bx < r[0] + r[2] && r[0] < bx + w && by < r[1] + r[3] && r[1] < by + h) by = Math.max(8, r[1] - h - 6); }); pris.push([bx, by, w, h]); s.transform = 'translate(' + Math.round(bx) + 'px,' + Math.round(by) + 'px)';
    var px = clamp(x, bx + 10, bx + w - 10); svg += '<path d="M' + px + ' ' + (by + h) + 'L' + x + ' ' + (y - 5) + '" stroke="#0d1319" stroke-width="5"/><path d="M' + px + ' ' + (by + h) + 'L' + x + ' ' + (y - 5) + '" stroke="#e7b65a" stroke-width="2"/><ellipse cx="' + x + '" cy="' + y + '" rx="13" ry="5" fill="none" stroke="#0d1319" stroke-width="5"/><ellipse cx="' + x + '" cy="' + y + '" rx="13" ry="5" fill="none" stroke="#e7b65a" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="2.6" fill="#fff"/>'; t.push({ id: k, x: x, y: y, km: p[1] }); });
  Object.keys(E).forEach(function(k){ if (!L.some(function(p){ return p[0][0] === k; })) E[k].el.style.display = 'none'; }); boite().style.display = ''; B.firstChild.innerHTML = svg; X.vus = t; }
X.dessiner = dessiner; (function f(){ requestAnimationFrame(f); try { dessiner(); } catch (e) { X.err = String(e && e.stack || e); } })();
/* annonce, une fois par vol et par lieu, avec le côté où regarder */
setInterval(function(){ try { if (!actif()) { if (typeof MI === 'undefined' || !MI || !D.getElementById('menu').hidden) X.dits = {}; return; } proches().slice(0, 3).forEach(function(p){ var c = p[0]; if (X.dits[c[0]] || p[1] > X.portee(c, S.alt) || p[1] > 250) return; X.dits[c[0]] = 1; var a = ((brg(S.lat, S.lon, c[4], c[5]) - airdata().trk + 540) % 360) - 180, ou = Math.abs(a) < 20 ? 'droit devant' : Math.abs(a) > 150 ? 'derrière vous' : a < 0 ? 'à gauche' : 'à droite'; X.dit = '🚀 ' + c[1] + ' : ' + ou + ', ' + dist(p[1]); flash(X.dit, 'am'); }); } catch (e) { X.err = String(e && e.stack || e); } }, 3000);
/* carte satellite et plan (Leaflet) */
var fait = null; setInterval(function(){ var M = window.__PS_MAP2__; if (!M || !M.map || fait === M.map || !window.L || !window.L.marker) return; try { X.L.forEach(function(c){ window.L.marker([c[4], c[5]], { interactive: false, keyboard: false, icon: window.L.divIcon({ className: 'ps-cesm', iconAnchor: [7, 9], html: '🚀 ' + c[1] }) }).addTo(M.map); }); fait = M.map; X.carte = X.L.length; } catch (e) { X.err = String(e); } }, 1500);
})();`;
