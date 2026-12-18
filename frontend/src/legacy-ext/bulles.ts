/**
 * BULLES (demande de l'auteur, 07/12/2026 20:29 : « les bulles doivent se fermer après 3 s »).
 * Avant : un même message (« Accélération > ×4 : pilote auto requis ») était relancé à chaque image et s'empilait sur tout l'écran.
 * Maintenant : chaque bulle reste 3 s ; un message identique n'est pas répété tant qu'il est affiché ni dans les 12 s qui suivent ;
 * au plus 3 bulles à la fois (les plus récentes). Le bouton « 🎯 Vue avant » se range aussi après 3 s (il revient si l'on regarde ailleurs).
 */
export const BULLES_EXT = String.raw`(function(){
  if (window.__PS_BUL__ || typeof flash !== 'function') return;
  var BU = window.__PS_BUL__ = { last: {}, dropped: 0 };
  flash = function(t, c){ var now = performance.now(), k = String(t);
    if (BU.last[k] && now - BU.last[k] < 15000) { BU.dropped++; return; }   // affiché (3 s) puis 12 s de silence
    BU.last[k] = now; flashes.push({ t: t, c: c === 'red' ? '' : 'am', until: now + 3000 }); if (flashes.length > 3) flashes.splice(0, flashes.length - 3); };
  /* « Vue avant » : rangé après 3 s */
  var fb = null, shownAt = 0;
  setInterval(function(){ fb = fb || document.getElementById('b-front'); if (!fb) return; if (fb.hidden) { shownAt = 0; fb.style.removeProperty('display'); return; }
    if (!shownAt) shownAt = performance.now(); if (performance.now() - shownAt > 3000) fb.style.setProperty('display', 'none', 'important'); }, 250);
})();`;
