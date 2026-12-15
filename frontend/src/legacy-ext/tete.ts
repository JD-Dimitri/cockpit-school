/**
 * POSTE : MOUVEMENT DE LA TÊTE AVEC PARALLAXE (demande de l'auteur, 15/12/2026 18:42 : « quand on tourne la tête dans le cockpit, le décor
 * extérieur et le pare-brise tournent ensemble ; ce sont uniquement les barres des vitres qui doivent se déplacer sur le décor extérieur »).
 * Avant : la caméra pivotait exactement sur l'œil, donc les montants du pare-brise (à 50 cm) et le décor (à des kilomètres) restaient
 * superposés de la même façon. Une vraie tête tourne autour du cou : l'œil se déplace de quelques centimètres et le pilote se penche vers
 * la vitre qu'il regarde. Les montants proches glissent alors sur le décor lointain.
 * Modèle [ESTIMÉ] : pivot du cou 9 cm derrière et 6 cm sous les yeux ; inclinaison latérale jusqu'à 10 cm vers le côté regardé, 6 cm vers
 * l'avant quand on regarde vers le bas. Tous les appareils, vue Poste uniquement.
 */
export const TETE_EXT = String.raw`(function(){
  if (window.__PS_TETE__ || typeof placeCamera !== 'function' || typeof THREE === 'undefined') return;
  var TT = window.__PS_TETE__ = { on: true, off: [0, 0, 0], err: '' };
  var qi = new THREE.Quaternion(), qr = new THREE.Quaternion(), v = new THREE.Vector3(), f = new THREE.Vector3(), N = new THREE.Vector3(0, 0.06, -0.09);
  var _pc = placeCamera; placeCamera = function(){ var r = _pc.apply(this, arguments);
    try { if (TT.on && typeof view !== 'undefined' && view === 'ck' && typeof qAtt !== 'undefined') {
      qi.copy(qAtt).invert(); qr.copy(qi).multiply(camera.quaternion);   /* regard par rapport à l'appareil */
      f.set(0, 0, -1).applyQuaternion(qr);
      v.copy(N).applyQuaternion(qr).sub(N);   /* rotation autour du cou */
      v.x += Math.max(-1, Math.min(1, f.x)) * 0.10 * Math.min(1, Math.abs(f.x) * 1.6);   /* se pencher vers la vitre regardée */
      if (f.y < -0.2) v.z -= Math.min(0.06, (-f.y - 0.2) * 0.15);   /* regarder la planche : buste un peu en avant */
      TT.off = [v.x, v.y, v.z]; v.applyQuaternion(qAtt); camera.position.add(v);
      try { if (SKY && SKY.mesh) { SKY.mesh.position.copy(camera.position); SKY.stars.position.copy(camera.position); } } catch (e) {} } } catch (e) { TT.err = String(e && e.message || e); }
    return r; };
})();`;
