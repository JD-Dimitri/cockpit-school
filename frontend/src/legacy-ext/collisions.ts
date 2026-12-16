/**
 * OBSTACLES PHYSIQUES (consigne de l'auteur, 16/12/2026 08:44 : « tout objet, aussi grand ou petit, doit être un réel obstacle physique ;
 * ici l'affiche M entre dans l'avion, c'est une incohérence » ; 08:45 : « même consigne pour les personnages »).
 * En plus du déplacement des panneaux de voie et de poste (moteur, buildTaxiways) :
 *  - CAMÉRA : dans les vues extérieures (Extérieur, Vue du sol, Voir, marche à la 3e personne), la caméra ne traverse plus l'appareil
 *    (fuselage, moteurs, trains : volumes de collision du moteur, HULL), ni le sol, ni les bâtiments (OBS), ni la passerelle : elle est
 *    repoussée à la surface de l'obstacle ;
 *  - PERSONNAGES : le pilote à pied est bloqué par les pieds et la rotonde de la passerelle et par les panneaux au sol (en plus de
 *    l'appareil, des bâtiments et de l'eau, déjà gérés par le moteur) ; les autres personnages suivent des trajets qui évitent ces volumes
 *    (couloir de la passerelle, porte) ; un contrôle signale toute personne posée à l'intérieur du fuselage hors de la cabine.
 */
export const COLL_EXT = String.raw`(function(){
if (window.__PS_COLL__ || typeof placeCamera !== 'function' || typeof THREE === 'undefined') return;
var CO = window.__PS_COLL__ = { on: true, pushed: 0, last: null, err: '', ped: 0 };
var qi = new THREE.Quaternion(), v = new THREE.Vector3(), w = new THREE.Vector3(), bx = new THREE.Box3();
var HX = window.__PS_HULL__ || {};
function hull(){ try { return (HX.HULL && HX.HULL[ACK]) || null; } catch (e) { return null; } }
/* point → volumes de l'appareil, en repère modèle (x latéral, y haut, z longitudinal ; origine = centre du fuselage) */
function outOfAircraft(p, m){ var H = hull(); if (!H) return false; var moved = false;
  for (var i = 0; i < H.length; i++) { var c = H[i], r = c[4] + m;
    if (!c[0] && !c[2]) {   /* fuselage : capsule 3D d'axe z */
      var z = Math.max(Math.min(c[1], c[3]), Math.min(Math.max(c[1], c[3]), p.z)), dx = p.x, dy = p.y, dz = p.z - z, d = Math.hypot(dx, dy, dz);
      if (d < r) { if (d < 1e-4) { dy = 1; d = 1; } var k = r / d; p.x = dx * k; p.y = dy * k; p.z = z + dz * k; moved = true; } }
    else {   /* moteurs, jambes de train : colonnes verticales du sol jusqu'à l'axe du fuselage */
      var top = 0.2, bot = -(A.yOff || 2) - 0.2; if (p.y > top || p.y < bot) continue;
      var x1 = c[0], z1 = c[1], x2 = c[2], z2 = c[3], ddx = x2 - x1, ddz = z2 - z1, L2 = ddx * ddx + ddz * ddz, t = L2 ? Math.max(0, Math.min(1, ((p.x - x1) * ddx + (p.z - z1) * ddz) / L2)) : 0, qx = x1 + ddx * t, qz = z1 + ddz * t, ex = p.x - qx, ez = p.z - qz, dd = Math.hypot(ex, ez);
      if (dd < r) { if (dd < 1e-4) { ex = p.x >= 0 ? 1 : -1; ez = 0; dd = 1; } p.x = qx + ex / dd * r; p.z = qz + ez / dd * r; moved = true; } } }
  return moved; }
function passerelleBoxes(){ var B = window.__PS_BRIDGE__ && __PS_BRIDGE__.B, out = []; if (!B || !B.g || !B.g.parent) return out;
  B.g.updateMatrixWorld(true); [].concat(B.rot || [], B.pil ? [B.pil] : [], B.leg ? [B.leg] : []).forEach(function(o){ if (o) { var b = new THREE.Box3().setFromObject(o); out.push(b); } }); return out; }
function camFix(){ if (!CO.on || typeof view === 'undefined' || view === 'ck' || view === 'cab' || !MODEL) return;
  var p = camera.position, moved = false;
  /* 1. appareil */ qi.copy(qAtt).invert(); v.copy(p).sub(MODEL.position).applyQuaternion(qi);
  if (outOfAircraft(v, 0.45)) { v.applyQuaternion(qAtt).add(MODEL.position); p.copy(v); moved = true; }
  /* 2. sol */ var gy = 0; try { gy = S.onGround ? 0 : -(S.alt - elevAt(S.lat, S.lon)); } catch (e) {} if (p.y < gy + 0.35) { p.y = gy + 0.35; moved = true; }
  /* 3. bâtiments */ try { if (HX.obsHit) { var obsHit = HX.obsHit; var alt = S.alt + (p.y - (A.yOff || 0)); for (var k = 0; k < 4; k++) { var h = obsHit(p.x, p.z, 0.4, alt); if (!h) break; p.x += h.n[0] * (h.pen + 0.05); p.z += h.n[1] * (h.pen + 0.05); moved = true; } } } catch (e) {}
  /* 4. passerelle (rotonde, pieds) */ passerelleBoxes().forEach(function(b){ b.expandByScalar(0.3); if (b.containsPoint(p)) { var c = b.getCenter(w), dx = p.x - c.x, dz = p.z - c.z, n = Math.hypot(dx, dz) || 1, hw = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2; p.x = c.x + dx / n * (hw + 0.05); p.z = c.z + dz / n * (hw + 0.05); moved = true; } });
  if (moved) { CO.pushed++; CO.last = [p.x, p.y, p.z].map(function(x){ return +x.toFixed(2); }); camera.updateMatrixWorld(); } }
var _pc = placeCamera; placeCamera = function(){ var r = _pc.apply(this, arguments); try { camFix(); } catch (e) { CO.err = String(e && e.message || e); } return r; };
CO.fix = camFix; CO.outOfAircraft = outOfAircraft;
/* piéton (pilote à pied) : pieds et rotonde de la passerelle = obstacles */
window.__PS_BLK__ = function(lx, lz){
  try { var B = window.__PS_BRIDGE__ && __PS_BRIDGE__.B; if (B && B.g && B.g.parent) { var bs = passerelleBoxes(); for (var i = 0; i < bs.length; i++) { var bb = bs[i], cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, hw = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 + 0.35, dx = lx - cx, dz = lz - cz, d = Math.hypot(dx, dz);
      if (bb.min.y < 2 && d < hw) { CO.ped++; return { pen: hw - d, n: [dx / (d || 1), dz / (d || 1)], what: 'passerelle' }; } } } } catch (e) { CO.err = String(e); }
  return null; };
})();`;
