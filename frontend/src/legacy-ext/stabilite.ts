/** Affichages stables et croix de fermeture (demande de l'auteur du 06/12/2026 21:18 : « Tous les affichages ne doivent pas sauter
 *  pendant la simulation. Le clic sur tout X doit fermer la boîte sur laquelle se trouve un X »).
 *
 *  1. Croix : un appui sur un bouton « ✕ / × / X / ✖ » (ou marqué « Fermer ») ferme la boîte qui le porte. Le gestionnaire propre
 *     de la boîte agit d'abord ; si, 250 ms plus tard, la boîte est toujours affichée, elle est masquée ici (attribut hidden et
 *     display:none ; pour les fenêtres créées à la volée : retirée). La « boîte » est le plus proche ancêtre en position fixe ou
 *     absolue (fenêtre, bulle, panneau), jamais la page elle-même.
 *  2. Défilement : quand un panneau est redessiné (contenu remplacé) pendant la simulation, sa position de défilement est rétablie
 *     au lieu de revenir en haut ; les zones défilantes réservent la place de leur barre (pas de décalage latéral) et ne
 *     « tirent » plus la page entière (overscroll contenu). */
export const STAB_EXT = String.raw`(function(){
if (window.__PS_STAB__) return;
var css = document.createElement('style');
css.textContent = '[style*="overflow:auto"],[style*="overflow-y:auto"],#ckl .bd,#docv .paper,#ps-emb ol,#ps-prep,#brief,#acad{scrollbar-gutter:stable;overscroll-behavior:contain;overflow-anchor:none}';
document.head.appendChild(css);
/* fermeture « douce » : attribut hidden + classe ; si la boîte est rouverte (hidden retiré ou display remis par son propre code), elle réapparaît normalement */
css.textContent += '.ps-xclosed[hidden]{display:none!important}';
function close(box){ var d0 = box.style.display; box.hidden = true; box.classList.add('ps-xclosed');
  var o = new MutationObserver(function(){ if (!box.hidden || (box.style.display && box.style.display !== 'none' && box.style.display !== d0)) { box.classList.remove('ps-xclosed'); box.hidden = false; o.disconnect(); } });
  o.observe(box, { attributes: true, attributeFilter: ['hidden', 'style'] }); }
var XRE = /^\s*(✕|×|✖|✗|x|X)\s*$/;
function isX(b){ if (!b || b.tagName !== 'BUTTON' && b.getAttribute('role') !== 'button') return false; var t = (b.textContent || '').trim(), al = (b.getAttribute('aria-label') || b.title || '').trim();
  return XRE.test(t) || (/^fermer$/i.test(al) && t.length <= 2) || b.dataset.x != null && t.length <= 2; }
function boxOf(el){ for (var e = el.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) { var cs = getComputedStyle(e); if ((cs.position === 'fixed' || cs.position === 'absolute') && e.offsetWidth > 60 && e.offsetHeight > 30) return e; } return null; }
function shown(e){ if (!e || !e.isConnected || e.hidden) return false; var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && e.getClientRects().length > 0; }
document.addEventListener('click', function(ev){ var b = ev.target && ev.target.closest && ev.target.closest('button,[role=button]'); if (!isX(b)) return; var box = boxOf(b); if (!box) return;
  setTimeout(function(){ if (!shown(box)) return; if (!box.id && !box.className) { box.remove(); return; } close(box); }, 250); }, false);
/* défilement conservé quand un panneau est redessiné */
var SY = new WeakMap(), LAST = 0; ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function(k){ document.addEventListener(k, function(){ LAST = performance.now(); }, true); });
document.addEventListener('scroll', function(e){ var t = e.target; if (t && t.nodeType === 1) SY.set(t, t.scrollTop); }, true);
new MutationObserver(function(muts){ if (performance.now() - LAST < 700) return;   /* action de l'utilisateur : on le laisse naviguer */
  var seen = new Set(); muts.forEach(function(m){ for (var e = m.target; e && e.nodeType === 1 && e !== document.body; e = e.parentElement) { if (seen.has(e)) break; seen.add(e); var y = SY.get(e); if (y && e.scrollTop === 0 && e.scrollHeight > e.clientHeight) { e.scrollTop = y; } } }); })
  .observe(document.body, { childList: true, subtree: true });
window.__PS_STAB__ = { isX: isX, boxOf: boxOf };
})();`;
