/** BARRE « RETOUR + MENU » (demande de l'auteur, 17/12/2026 14:13 : « dans Menu on met les onglets du simulateur, Carte, etc. ;
 *  le bouton Retour remplace Menu »).
 *  La barre du bas ne montre plus que « ← Retour » (retour au choix de l'appareil) et « ☰ Menu ». « ☰ Menu » déplie tous les onglets
 *  du simulateur en grille (Carte, Pause, Cockpit, Extérieur, Cabine, Documents, Préparation, Radio, Pannes, Thème…), y compris
 *  « 🏠 Accueil » (l'ancien « ☰ Menu », écran d'accueil des missions). Un appui sur un onglet referme le menu. PC et téléphone.
 *  Les boutons gardent leurs identifiants et leurs actions : rien ne change pour le reste du simulateur. */
export const MENUBAR_EXT = String.raw`(function(){
if (window.__PS_MENUBAR__) return; var MB = window.__PS_MENUBAR__ = { open: false };
var css = document.createElement('style');
css.textContent = '#bar.ps-tabs:not(.open) > *:not(#b-back):not(#b-tabs):not(#b-jump){display:none!important}'
  + '#bar.ps-tabs{flex-wrap:nowrap;justify-content:flex-start;gap:8px}#bar.ps-tabs #b-more{display:none!important}'
  + '#bar.ps-tabs.open{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;max-height:min(62vh,560px);overflow:auto;align-content:start}'
  + '#bar.ps-tabs.open > *{display:inline-flex;align-items:center;justify-content:center;width:100%;min-height:42px}'
  + '#bar.ps-tabs.open #b-tabs{grid-column:1/-1}#bar.ps-tabs.open #b-back{grid-column:1/-1}'
  + '#bar.ps-tabs.open > span,#bar.ps-tabs.open > label{justify-content:flex-start}';
document.head.appendChild(css);
function setOpen(o){ var bar = document.getElementById('bar'); if (!bar) return; MB.open = o; bar.classList.toggle('open', o); var t = document.getElementById('b-tabs'); if (t) { t.textContent = o ? '✕ Fermer le menu' : '☰ Menu'; t.classList.toggle('on', o); } }
MB.setOpen = setOpen;
function fix(){ var bar = document.getElementById('bar'); if (!bar) return; bar.classList.add('ps-tabs'); bar.classList.remove('compact');
  var t = document.getElementById('b-tabs'); if (!t) { t = document.createElement('button'); t.type = 'button'; t.id = 'b-tabs'; t.title = 'Tous les onglets du simulateur : carte, vues, documents, radio, pannes…'; t.onclick = function(e){ e.stopPropagation(); setOpen(!MB.open); }; }
  var bk = document.getElementById('b-back'), bj = document.getElementById('b-jump'); if (bk) { if (bk.textContent !== '← Retour') bk.textContent = '← Retour'; bk.title = 'Retour au choix de l\'appareil'; if (bar.firstElementChild !== bk) bar.insertBefore(bk, bar.firstElementChild); }
  if (t.parentNode !== bar || (bk && bk.nextElementSibling !== t)) { if (bk) bk.after(t); else bar.insertBefore(t, bar.firstElementChild); }
  if (bj && t.parentNode === bar && t.nextElementSibling !== bj) t.after(bj);   /* 17/12 19:47 : « 🧭 Étapes » reste visible dans la barre */
  var m = document.getElementById('b-menu'); if (m && m.textContent !== '🏠 Accueil') { m.textContent = '🏠 Accueil'; m.title = 'Écran d\'accueil : appareils et missions'; }
  if (!MB.open && t.textContent !== '☰ Menu') t.textContent = '☰ Menu'; }
document.addEventListener('click', function(e){ if (!MB.open) return; var bar = document.getElementById('bar'); var b = e.target.closest && e.target.closest('button'); if (b && bar && bar.contains(b) && b.id !== 'b-tabs') setTimeout(function(){ setOpen(false); }, 120); else if (bar && !bar.contains(e.target)) setOpen(false); }, true);
setInterval(fix, 600); fix();
/* 17/12 19:47 (demande de l'auteur) : en marche autour de l'avion, ◀ ▶ (flèches, Q / D, joystick horizontal) font tourner sur
   soi-même au lieu de marcher de côté ; ▲ ▼ avancent et reculent dans le sens du regard. */
try { if (typeof walkStep === 'function') { var _ws = walkStep; walkStep = function(dt){ var k = IN.kb, r = (k.d || k.arrowright ? 1 : 0) - (k.q || k.a || k.arrowleft ? 1 : 0) + IN.tR.x;
  if (Math.abs(r) > 0.05) GD.walk.yaw -= r * 1.8 * dt;   /* tourner sur soi-même */
  var sv = { d: k.d, ar: k.arrowright, q: k.q, a: k.a, al: k.arrowleft, tx: IN.tR.x }; k.d = k.arrowright = k.q = k.a = k.arrowleft = false; IN.tR.x = 0;
  try { return _ws.apply(this, arguments); } finally { k.d = sv.d; k.arrowright = sv.ar; k.q = sv.q; k.a = sv.a; k.arrowleft = sv.al; IN.tR.x = sv.tx; } }; window.walkStep = walkStep; } } catch (e) {}
})();`;
