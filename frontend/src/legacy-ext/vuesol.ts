/** Vue du sol (05/12/2026 ; refaite le 19/12/2026, GO_PRO monde géographique § 5 et 6).
 *
 * L'observateur a une position réelle (latitude, longitude, hauteur). L'appareil garde sa vraie distance : à champ de vision égal, un avion à
 * 35 000 ft est un point, un avion à 500 ft remplit la vue. Plus de téléobjectif automatique : le zoom optique (×1 à ×40) est un réglage affiché,
 * il change le champ de vision, jamais la distance. Relief, horizon, nuages et visibilité cachent l'appareil ; l'affichage dit pourquoi.
 *  suivre : point au sol sous la trajectoire, choisi à nouveau quand l'appareil s'éloigne ;   fixe : l'observateur ne bouge plus ;
 *  aérodrome : tour, terrasse de l'aérogare, parking, bord de piste, environs. Positions relatives à l'aérodrome [ESTIMÉ], hauteurs d'œil typiques.
 * La caméra lit l'état du vol sans jamais le modifier. */
export const VUESOL_EXT = String.raw`(function(){
if (window.__PS_SOL__ || typeof placeCamera !== 'function') return;
var D = document, SO = window.__PS_SOL__ = { o: null, mode: 'suivre', lieu: 'bord', zoom: 1, vu: true, cause: '', d: 0 };
function ll(lat, lon, n, e){ return [lat + n / 111320, lon + e / (111320 * Math.cos(lat * Math.PI / 180))]; }
function nf(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
var LIEUX = [['tour', 'Tour de contrôle', 55], ['terrasse', 'Terrasse de l\'aérogare', 14], ['parking', 'Parking', 1.7], ['bord', 'Bord de piste', 1.7], ['environs', 'Environs (5 km)', 1.7]];
function piste(){ var k = nearestApt(S.lat, S.lon), a = APTS[k], r = (a.rw || []).filter(function(x){ return x.length > 5; })[0]; if (!r) return { k: k, a: a, h: 0, m: [a.lat, a.lon], L: 400 }; return { k: k, a: a, h: Math.atan2((r[5] - r[3]) * Math.cos(a.lat * D2R), r[4] - r[2]), m: [(r[2] + r[4]) / 2, (r[3] + r[5]) / 2], L: gcKm(r[2], r[3], r[4], r[5]) * 1000 }; }
function spot(){ var h = S.psi || 0, ag = (S.alt - elevAt(S.lat, S.lon)) / FT, q, eye = 1.7, nom = 'Sous la trajectoire';
  if (SO.mode === 'lieu') { var P = piste(), L = LIEUX.filter(function(l){ return l[0] === SO.lieu; })[0], lat = { tour: 650, terrasse: 520, parking: 420, bord: 160, environs: 5000 }[L[0]], lon = { tour: 0, terrasse: 250, parking: 150, bord: -P.L * 0.3, environs: 0 }[L[0]], c = [APTS[P.k].lat - P.m[0], APTS[P.k].lon - P.m[1]], sg = (c[1] * Math.cos(P.a.lat * D2R)) * Math.cos(P.h) - c[0] * Math.sin(P.h) < 0 ? -1 : 1;
    q = ll(P.m[0], P.m[1], lon * Math.cos(P.h) - sg * lat * Math.sin(P.h), lon * Math.sin(P.h) + sg * lat * Math.cos(P.h)); eye = L[2]; nom = L[1]; SO.apt = P.k; }
  else if (S.onGround || ag < 300) q = ll(S.lat, S.lon, 120 * Math.cos(h) + 230 * Math.cos(h + Math.PI / 2), 120 * Math.sin(h) + 230 * Math.sin(h + Math.PI / 2));
  else { var ahead = Math.min(1500 + ag * 0.25, 9000); q = ll(S.lat, S.lon, ahead * Math.cos(h) + 400 * Math.cos(h + Math.PI / 2), ahead * Math.sin(h) + 400 * Math.sin(h + Math.PI / 2)); }
  SO.o = { lat: q[0], lon: q[1], eye: eye, nom: nom }; SO.t = 0; }
/* pourquoi l'appareil n'est pas visible : relief ou horizon, nuages, visibilité */
function voir(d3, y0){ var M = window.__PS_MONDE__, A = window.__PS_ATM__, z0 = elevAt(SO.o.lat, SO.o.lon) + SO.o.eye, c = ''; try {
    if (M && M.obstacle([SO.o.lat, SO.o.lon, z0], [S.lat, S.lon, S.alt]) != null) c = 'caché par le relief ou l\'horizon';
    if (!c && A) { for (var i = 1; i < 14 && !c; i++) { var t = i / 14, ft = (z0 + (S.alt - z0) * t) / FT, la = SO.o.lat + (S.lat - SO.o.lat) * t, lo = SO.o.lon + (S.lon - SO.o.lon) * t; if (A.layers(la, lo).some(function(l){ return (l.cov === 'OVC' || l.cov === 'BKN' || l.cov === 'VV') && l.g !== 'cb' && !/^(ci|cs|cc)$/.test(l.g) && S.alt / FT > l.base + 200 && z0 / FT < l.base; })) c = 'caché par les nuages'; if (window.__PS_CHAMP__ && __PS_CHAMP__.dbz(la, lo, ft) > 25) c = 'caché par une averse ou un orage'; }
      var s = A.sample(SO.o.lat, SO.o.lon, z0 / FT); if (!c && s.visM != null && s.visM < 9000 && d3 > s.visM * 1.3) c = 'trop loin pour la visibilité'; } } catch (e) {}
  SO.cause = c; SO.vu = !c; }
/* étiquettes de légende à taille d'écran fixe : ramenées à leur taille normale quand le champ change */
function fitLabels(fov){ var k = fov ? Math.tan(fov * Math.PI / 360) / Math.tan(31 * Math.PI / 180) : 1;
  try { MODEL.traverse(function(o){ if (!o.isSprite || !o.userData.ar) return; if (o.userData.sc0 == null || o.userData.sc0k !== o.scale.y / (o.userData.k || 1)) { o.userData.sc0 = o.scale.y / (o.userData.k || 1); o.userData.sc0k = o.userData.sc0; }
    if (fov) o.visible = SO.dessus; else o.visible = true; o.userData.k = k; o.scale.set(o.userData.sc0 * k * o.userData.ar, o.userData.sc0 * k, 1); }); } catch (e) {} }
var _pc = placeCamera;
placeCamera = function(){
  if (view !== 'sol') { if (SO.o) { fitLabels(0); SO.o = null; panneau(false); } return _pc.apply(this, arguments); }
  view = 'ext'; var r; try { r = _pc.apply(this, arguments); } finally { view = 'sol'; }
  try {
    if (!SO.o) spot();
    var p = llRel(SO.o.lat, SO.o.lon), d = Math.hypot(p[0], p[1]);
    if (SO.mode === 'suivre' && !S.onGround && d > Math.max(6000, 1.3 * (S.alt - elevAt(S.lat, S.lon)))) { spot(); p = llRel(SO.o.lat, SO.o.lon); d = Math.hypot(p[0], p[1]); }
    var y = elevAt(SO.o.lat, SO.o.lon) + SO.o.eye - S.alt - d * d / (2 * RE), D3 = Math.hypot(d, y - A.yOff); SO.d = D3;
    camera.position.set(p[0], y, -p[1]); camera.up.set(0, 1, 0); camera.lookAt(0, A.yOff, 0);
    var f = 2 * Math.atan(Math.tan(30 * D2R) / (SO.zoom * Math.max(0.5, 1 / (LK.zoom || 1)))) * R2D; f = Math.max(0.8, Math.min(75, f)); SO.fov = f; if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
    var now = performance.now(); if (now - (SO.t || 0) > 700) { SO.t = now; voir(D3, y); panneau(true); } MODEL.visible = SO.vu; SO.dessus = ((A.ext && A.ext.len) || 40) / D3 * R2D / f > 0.12;
    SKY.mesh.position.copy(camera.position); SKY.stars.position.copy(camera.position);
    fitLabels(f);
    if (!ovhPinned && !$('ovh').hidden) $('ovh').hidden = true;
  } catch (e) { SO.err = String(e); }
  return r; };
/* ---------- affichage et réglages ---------- */
D.head.appendChild(Object.assign(D.createElement('style'), { textContent: '#ps-solp{position:fixed;z-index:60;left:10px;top:calc(120px + env(safe-area-inset-top,0px));width:min(290px,calc(100vw - 20px));background:#10161ce0;color:#eef4f8;border:1px solid #2f4a60;border-radius:10px;padding:8px 10px;font:13.5px/1.4 Inter,system-ui,sans-serif}#ps-solp .l{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}#ps-solp button,#ps-solp select{font:600 13px Inter,sans-serif;min-height:38px;border-radius:8px;border:1px solid #38bdf8;background:#1c3346;color:#fff;padding:4px 10px;text-transform:none;letter-spacing:0}#ps-solp [aria-pressed=true]{background:#38bdf8;color:#06202f}#ps-solp dl{display:grid;grid-template-columns:auto 1fr;gap:1px 10px;margin:6px 0 0}#ps-solp dt{color:#a9bccb}#ps-solp dd{margin:0;font-weight:600;text-align:right}#ps-solp .w{color:#ffd54a;font-weight:700;margin-top:4px}@media(max-width:700px){#ps-solp{font-size:12.5px;top:auto;bottom:calc(76px + env(safe-area-inset-bottom,0px))}}' }));
function bt(t, on, f){ var b = D.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', on); b.onclick = function(){ f(); SO.t = 0; construire(); }; return b; }
function construire(){ var p = D.getElementById('ps-solp'); if (p) p.remove(); p = D.createElement('div'); p.id = 'ps-solp'; var l = D.createElement('div'); l.className = 'l'; l.append(bt('Suivre', SO.mode === 'suivre', function(){ SO.mode = 'suivre'; SO.o = null; }), bt('Rester ici', SO.mode === 'fixe', function(){ SO.mode = 'fixe'; })); p.appendChild(l);
  var s = D.createElement('select'); s.setAttribute('aria-label', 'Lieu d\'observation'); var o0 = D.createElement('option'); o0.value = ''; o0.textContent = 'Aérodrome : choisir un lieu'; s.appendChild(o0); LIEUX.forEach(function(x){ var o = D.createElement('option'); o.value = x[0]; o.textContent = x[1]; s.appendChild(o); }); s.value = SO.mode === 'lieu' ? SO.lieu : ''; s.onchange = function(){ if (!s.value) return; SO.mode = 'lieu'; SO.lieu = s.value; SO.o = null; SO.t = 0; construire(); }; p.appendChild(s);
  var z = D.createElement('div'); z.className = 'l'; var t = D.createElement('span'); t.textContent = 'Zoom optique'; t.style.alignSelf = 'center'; z.appendChild(t); [1, 3, 10, 40].forEach(function(k){ z.appendChild(bt('×' + k, SO.zoom === k, function(){ SO.zoom = k; })); }); p.appendChild(z); var d = D.createElement('dl'); p.appendChild(d); var w = D.createElement('div'); w.className = 'w'; p.appendChild(w); D.body.appendChild(p); ecrire(); }
function ecrire(){ var p = D.getElementById('ps-solp'); if (!p || !SO.o) return; var d = p.querySelector('dl'), h = S.alt - elevAt(S.lat, S.lon), R = [['Observateur', SO.o.nom + (SO.mode === 'lieu' ? ' · ' + SO.apt : '')], ['Appareil', A.name], ['Altitude', nf(S.alt / FT) + ' ft'], ['Hauteur au-dessus du sol', nf(Math.max(0, h) / FT) + ' ft'], ['Distance', SO.d < 1500 ? nf(SO.d) + ' m' : (SO.d / 1000).toFixed(1).replace('.', ',') + ' km'], ['Position', SO.o.lat.toFixed(3) + '° ' + SO.o.lon.toFixed(3) + '°']];
  d.textContent = ''; R.forEach(function(r){ var a = D.createElement('dt'), b = D.createElement('dd'); a.textContent = r[0]; b.textContent = r[1]; d.append(a, b); }); p.querySelector('.w').textContent = SO.cause ? 'Appareil ' + SO.cause : SO.d > 9000 && SO.zoom < 10 ? 'Appareil très loin : utilisez le zoom' : ''; }
function panneau(on){ var p = D.getElementById('ps-solp'); if (!on) { if (p) p.remove(); return; } if (!p) construire(); else ecrire(); }
setInterval(function(){ if (typeof view !== 'undefined' && view !== 'sol') panneau(false); }, 500);
(function add(){ var ext = document.querySelector('#bar [data-v="ext"]'); if (!ext) return setTimeout(add, 500); if (document.getElementById('b-sol')) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'b-sol'; b.dataset.v = 'sol'; b.textContent = 'Vue du sol'; b.title = 'Voir l\'appareil depuis le sol, à sa vraie distance';
  b.onclick = function(){ SO.o = null; setView('sol'); }; ext.parentNode.insertBefore(b, ext.nextSibling); })();
})();`;
