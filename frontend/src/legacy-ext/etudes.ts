/**
 * Études publiées à part (frontend/etudes, ex. N722BD) : en ligne, un lien « etudes/… » s'ouvre normalement.
 * Version autonome (file://, pas de serveur) : le fichier porte les études dans window.__PT_ETUDES__ (tools/standalone.py) ;
 * l'étude est alors écrite dans un nouvel onglet vide (un Blob ouvert depuis file:// est refusé par le navigateur).
 */
export const ETUDES_EXT = String.raw`(function(){ var E = window.parent && window.parent.__PT_ETUDES__; if (!E) return;
/* version autonome (file://) : l'étude est écrite dans un nouvel onglet vide (un Blob ouvert depuis file:// est refusé par le navigateur) */
function cle(h){ var m = /etudes\/[^?#]+/.exec(String(h || '')); return m && E[m[0]] ? m[0] : null; }
function ouvrir(k){ var b = atob(E[k]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  var w = o.call(window, '', '_blank'); if (!w) return null; w.document.open(); w.document.write(new TextDecoder('utf-8').decode(a)); w.document.close(); return w; }
var o = window.open; window.open = function(h){ var k = cle(h); return k ? ouvrir(k) : o.apply(window, arguments); };
document.addEventListener('click', function(e){ var l = e.target.closest && e.target.closest('a[href*="etudes/"]'); if (!l) return; var k = cle(l.getAttribute('href')); if (k) { e.preventDefault(); ouvrir(k); } }, true); })();`;
