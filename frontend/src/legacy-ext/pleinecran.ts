/** Plein écran sur PC (demande de l'auteur du 05/12/2026 22:02 : « ON AJOUTE AFFICHAGE PLEIN ECRAN [ ] EN MODE PC »).
 *  Bouton « ⛶ Plein écran » dans la barre du simulateur, sur PC seulement (souris, écran de plus de 700 px). Il met toute la
 *  page en plein écran (le simulateur et les fenêtres de la page, comme la calculatrice) ; Échap ou le même bouton en sortent.
 *  Injecté au chargement (règle téléphone : la page ne lit pas le cadre du moteur ; ils dialoguent par messages). */
export const PLEINECRAN_EXT = String.raw`(function(){
if (window.__PS_FS__) return; window.__PS_FS__ = { on: false };
var st = document.createElement('style');
st.textContent = '#b-fs{white-space:nowrap}@media (max-width:700px),(pointer:coarse){#b-fs{display:none!important}}';
document.head.appendChild(st);
function label(){ var b = document.getElementById('b-fs'); if (b) { b.textContent = window.__PS_FS__.on ? '⛶ Quitter le plein écran' : '⛶ Plein écran'; b.classList.toggle('on', window.__PS_FS__.on); b.setAttribute('aria-pressed', String(window.__PS_FS__.on)); } }
function own(){ try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {} }
function toggle(){ if (window.parent && window.parent !== window) { try { window.parent.postMessage({ type: 'ps-fs' }, '*'); } catch (e) { own(); } } else own(); }
document.addEventListener('fullscreenchange', function(){ window.__PS_FS__.on = !!document.fullscreenElement; label(); });
window.addEventListener('message', function(e){ if (e.source !== window.parent) return; if (e.data && e.data.type === 'ps-fs-state') { window.__PS_FS__.on = !!e.data.on; label(); } if (e.data && e.data.type === 'ps-fs-own') own(); });
(function add(){ var ref = document.getElementById('b-dn') || document.getElementById('b-pause'); if (!ref) return setTimeout(add, 500); if (document.getElementById('b-fs')) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'b-fs'; b.title = 'Plein écran (Échap pour sortir)'; b.onclick = toggle; ref.parentNode.insertBefore(b, ref); label(); })();
})();`;
