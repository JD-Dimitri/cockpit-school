/** Vue du sol (demande de l'auteur du 05/12/2026 22:16 : « ON AJOUTE "VUE DU SOL" -> CLIQUÉ= ON VOIT L'AVION COMME SI ON ETAIT AU SOL »).
 *  Bouton « Vue du sol » à côté de « Extérieur » : la caméra est un observateur debout au sol (1,70 m), à un point fixe, qui suit
 *  l'appareil du regard, avec un zoom de photographe (téléobjectif) qui garde l'avion à une taille lisible.
 *  Au sol ou près d'un aéroport : l'observateur est au bord de la piste ou du parking, à ≈ 250 m. En vol : il est placé sous la
 *  trajectoire, ≈ 4 km devant l'appareil et 1,5 km sur le côté ; quand l'avion est passé et s'éloigne à plus de 20 km, un nouvel
 *  observateur est placé plus loin devant. La molette ou le pincement zoome. */
export const VUESOL_EXT = String.raw`(function(){
if (window.__PS_SOL__ || typeof placeCamera !== 'function') return;
var SO = window.__PS_SOL__ = { o: null };
function ll(lat, lon, n, e){ return [lat + n / 111320, lon + e / (111320 * Math.cos(lat * Math.PI / 180))]; }
function spot(){ var h = S.psi || 0, ag = (S.alt - elevAt(S.lat, S.lon)) / FT, q;
  if (S.onGround || ag < 300) q = ll(S.lat, S.lon, 120 * Math.cos(h) + 230 * Math.cos(h + Math.PI / 2), 120 * Math.sin(h) + 230 * Math.sin(h + Math.PI / 2));
  else { var ahead = Math.min(4000 + ag * 0.3, 12000); q = ll(S.lat, S.lon, ahead * Math.cos(h) + 1500 * Math.cos(h + Math.PI / 2), ahead * Math.sin(h) + 1500 * Math.sin(h + Math.PI / 2)); }
  SO.o = { lat: q[0], lon: q[1] }; }
/* 16/12 13:48 (« on doit voir uniquement le ciel, pas de bande verte ») : les étiquettes de légende (sprites à taille d'écran fixe)
   étaient agrandies par le téléobjectif (champ 1,5°) jusqu'à couvrir l'écran ; leur taille est ramenée à la normale. Tous appareils. */
function fitLabels(fov){ var k = fov ? Math.tan(fov * Math.PI / 360) / Math.tan(31 * Math.PI / 180) : 1;
  try { MODEL.traverse(function(o){ if (!o.isSprite || !o.userData.ar) return; if (o.userData.sc0 == null || o.userData.sc0k !== o.scale.y / (o.userData.k || 1)) { o.userData.sc0 = o.scale.y / (o.userData.k || 1); o.userData.sc0k = o.userData.sc0; }
    o.userData.k = k; o.scale.set(o.userData.sc0 * k * o.userData.ar, o.userData.sc0 * k, 1); }); } catch (e) {} }
var _pc = placeCamera;
placeCamera = function(){
  if (view !== 'sol') { if (SO.o) fitLabels(0); SO.o = null; return _pc.apply(this, arguments); }
  view = 'ext'; var r; try { r = _pc.apply(this, arguments); } finally { view = 'sol'; }
  try {
    if (!SO.o) spot();
    var p = llRel(SO.o.lat, SO.o.lon), d = Math.hypot(p[0], p[1]);
    if (d > 20000 && !S.onGround) { spot(); p = llRel(SO.o.lat, SO.o.lon); d = Math.hypot(p[0], p[1]); }
    var y = elevAt(SO.o.lat, SO.o.lon) + 1.7 - S.alt - d * d / (2 * RE), D3 = Math.hypot(d, y - A.yOff);
    camera.position.set(p[0], y, -p[1]); camera.up.set(0, 1, 0); camera.lookAt(0, A.yOff, 0);
    var len = (A.ext && A.ext.len) || 40, f = Math.max(1.5, Math.min(60, 2 * Math.atan(len * 1.6 / Math.max(1, D3)) * 180 / Math.PI)) * (LK.zoom || 1);
    f = Math.max(1, Math.min(70, f)); if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
    SKY.mesh.position.copy(camera.position); SKY.stars.position.copy(camera.position);
    fitLabels(f);
    if (!ovhPinned && !$('ovh').hidden) $('ovh').hidden = true;
  } catch (e) {}
  return r; };
(function add(){ var ext = document.querySelector('#bar [data-v="ext"]'); if (!ext) return setTimeout(add, 500); if (document.getElementById('b-sol')) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'b-sol'; b.dataset.v = 'sol'; b.textContent = 'Vue du sol'; b.title = 'Voir l\'appareil depuis le sol, comme un observateur au bord de la piste ou sous la trajectoire';
  b.onclick = function(){ SO.o = null; setView('sol'); }; ext.parentNode.insertBefore(b, ext.nextSibling); })();
})();`;
