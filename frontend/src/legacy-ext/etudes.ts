/**
 * Études publiées à part (frontend/etudes, ex. N722BD) : en ligne, un lien « etudes/… » s'ouvre normalement.
 * Version autonome (file://, pas de serveur) : le fichier porte les études dans window.__PT_ETUDES__ (tools/standalone.py) ;
 * l'étude est alors écrite dans un nouvel onglet vide (un Blob ouvert depuis file:// est refusé par le navigateur).
 */
export const ETUDES_EXT = String.raw`(function(){ var E = window.parent && window.parent.__PT_ETUDES__; if (!E) return;
/* version autonome (file://) : l'étude est écrite dans un nouvel onglet vide (un Blob ouvert depuis file:// est refusé par le navigateur) */
function cle(h){ var m = /etudes\/[^?#]+/.exec(String(h || '')); return m && E[m[0]] ? m[0] : null; }
function ouvrir(k){ var b = atob(E[k]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  var html = new TextDecoder('utf-8').decode(a), w = null; try { w = o.call(window, '', '_blank'); } catch (e) { w = null; }
  if (w) { try { w.document.open(); w.document.write(html); w.document.close(); return w; } catch (e) { try { w.close(); } catch (e2) {} } }
  return calque(html); }
/* aperçu sans nouvel onglet (fenêtres bloquées, ex. aperçu dans une application) : l'étude s'ouvre dans un calque plein écran, bouton « ✕ Fermer » (22/12/2026) */
function calque(html){ var P = window.parent || window, d = P.document, old = d.getElementById('pt-etude'); if (old) old.remove();
  var c = d.createElement('div'); c.id = 'pt-etude'; c.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;flex-direction:column';
  var b = d.createElement('button'); b.type = 'button'; b.textContent = '✕ Fermer l\'étude'; b.style.cssText = 'position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:2;padding:8px 14px;border-radius:8px;border:1px solid #6e1410;background:linear-gradient(180deg,#f0463a,#c42a22);color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer';
  b.onclick = function(){ c.remove(); };
  var f = d.createElement('iframe'); f.title = 'Étude'; f.style.cssText = 'flex:1;width:100%;border:0;background:#000'; f.srcdoc = html;
  c.appendChild(f); c.appendChild(b); d.body.appendChild(c); return f.contentWindow; }
var o = window.open; window.open = function(h){ var k = cle(h); return k ? ouvrir(k) : o.apply(window, arguments); };
document.addEventListener('click', function(e){ var l = e.target.closest && e.target.closest('a[href*="etudes/"]'); if (!l) return; var k = cle(l.getAttribute('href')); if (k) { e.preventDefault(); ouvrir(k); } }, true); })();`;
