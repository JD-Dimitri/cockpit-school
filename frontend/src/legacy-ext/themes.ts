/** THÈMES AU CHOIX (demande de l'auteur, 17/12/2026 13:13 : « ajouter thème militaire (choix possible) pour Rafale : l'interface a
 *  alors une allure camouflage militaire. Thème pilote gradé costume : allure haut de gamme, couleur blanche, chemise, pantalon noir,
 *  cravate »).
 *
 *  Le thème « Cockpit de luxe » (theme.ts) reste celui par défaut ; les deux nouveaux se posent par-dessus (classe sur <body>) :
 *   - « Militaire » : proposé seulement sur le Rafale. Panneaux et boutons en camouflage centre-Europe (vert olive, brun, kaki, noir),
 *     lettrage pochoir sable, liserés kaki, voyants vert nuit. Si l'on change d'appareil, on revient au thème précédent.
 *   - « Pilote gradé » : panneaux blancs comme une chemise d'uniforme, boutons noirs comme le pantalon, cravate noire sur le titre
 *     des panneaux, galons dorés (4 galons : commandant de bord) sur le bandeau des paramètres ; texte noir, accents or.
 *  Les couleurs des instruments d'avion (magenta, cyan, vert, ambre) ne changent pas.
 *  Choix par le bouton « 🎨 Thème » de la barre, mémorisé sur l'appareil (localStorage « ps-theme2 »). État : window.__PS_THEMES__. */
export const THEMES_EXT = String.raw`(function(){
if (window.__PS_THEMES__) return;
var TH = window.__PS_THEMES__ = { cur: 'luxe', list: ['luxe', 'grade', 'militaire'], names: { luxe: 'Cockpit de luxe', grade: 'Pilote gradé', militaire: 'Militaire (Rafale)' } };
var CAMO = 'radial-gradient(ellipse 38px 22px at 18% 30%,#4b5320 60%,transparent 62%),radial-gradient(ellipse 30px 18px at 72% 22%,#2f2a1d 60%,transparent 62%),radial-gradient(ellipse 44px 20px at 55% 78%,#6b5a3a 60%,transparent 62%),radial-gradient(ellipse 26px 16px at 88% 70%,#1d2316 60%,transparent 62%),radial-gradient(ellipse 34px 14px at 30% 85%,#2f2a1d 60%,transparent 62%),#56603a';
var css = document.createElement('style'); css.id = 'ps-themes';
css.textContent = [
/* ---------- militaire ---------- */
'body.th-mil{--tx:#e8dfc2;--mut:#bfb48f;--acc:#a8b84a;--acc2:#8f9c3c;--gold:#c9b98a;--line:#3d3a28}',
'body.th-mil .panel,body.th-mil #guide,body.th-mil #hud{background:linear-gradient(rgba(20,22,14,.55),rgba(20,22,14,.72)),' + CAMO + ';background-size:auto,120px 90px;border:1px solid #1a1c12;box-shadow:inset 0 0 0 1px rgba(201,185,138,.35),0 6px 18px rgba(0,0,0,.6)}',
'body.th-mil button,body.th-mil select{background:linear-gradient(rgba(25,27,17,.35),rgba(25,27,17,.55)),' + CAMO + ';background-size:auto,90px 60px;color:#efe7cc;border:1px solid #14160e;font-family:"Stencil","Black Ops One","Barlow Condensed",Impact,sans-serif;letter-spacing:.08em;text-shadow:0 1px 0 #000}',
'body.th-mil button.on{background:linear-gradient(180deg,#3d4a18,#262e10);border-color:#a8b84a;color:#e9f5b0;box-shadow:inset 0 0 10px rgba(168,184,74,.45),0 0 8px rgba(120,200,80,.25)}',
'body.th-mil .lbl,body.th-mil h2,body.th-mil h3{color:#d8cc9c;letter-spacing:.18em;text-transform:uppercase}',
'body.th-mil .num,body.th-mil #hud .v{color:#b8ff9a;text-shadow:0 0 6px rgba(120,255,90,.35)}',
'body.th-mil #menu{background:linear-gradient(rgba(10,12,6,.7),rgba(10,12,6,.85)),' + CAMO + ';background-size:auto,220px 160px}',
'body.th-mil .card{background:linear-gradient(rgba(20,22,14,.6),rgba(20,22,14,.8)),' + CAMO + ';background-size:auto,140px 100px;border:1px solid #14160e}',
'body.th-mil .card.on{border-color:#a8b84a;box-shadow:inset 0 0 0 1px #a8b84a}',
'body.th-mil #go{background:linear-gradient(180deg,#6b7a2a,#46521a);border-color:#22280c}',
'body.th-mil ::selection{background:rgba(168,184,74,.5)}',
/* ---------- pilote gradé ---------- */
'body.th-grade{--tx:#111;--mut:#4a4a4a;--acc:#111;--acc2:#2a2a2a;--gold:#b8923a;--line:#d8d4ca}',
'body.th-grade .panel,body.th-grade #guide,body.th-grade #hud{background:linear-gradient(180deg,#ffffff 0%,#f4f2ee 60%,#e9e6df 100%);color:#111;border:1px solid #cfcabe;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(184,146,58,.35),0 8px 22px rgba(0,0,0,.35)}',
'body.th-grade .panel *,body.th-grade #guide *,body.th-grade #hud *{color:inherit}',
'body.th-grade button,body.th-grade select{background:linear-gradient(180deg,#26272a,#0d0e10);color:#f7f5f0;border:1px solid #000;border-radius:6px;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.4);text-shadow:none}',
'body.th-grade .panel button,body.th-grade #guide button,body.th-grade #hud button{color:#f7f5f0}',
'body.th-grade button.on{background:linear-gradient(180deg,#d9b866,#a8822e);border-color:#6b5218;color:#111}',
'body.th-grade .panel button.on,body.th-grade #guide button.on{color:#111}',
'body.th-grade .lbl{color:#6a5a34;letter-spacing:.16em}',
'body.th-grade .num,body.th-grade #hud .v{color:#0b0b0b;text-shadow:none;font-weight:700}',
'body.th-grade #menu{background:radial-gradient(ellipse at 50% -10%,#ffffff,#ecebe7 55%,#d9d6cf)}',
'body.th-grade #menu h1{color:#111;text-shadow:none}body.th-grade #menu h1 b{color:#b8923a;text-shadow:none}body.th-grade #menu h2{color:#6a5a34;border-bottom-color:rgba(184,146,58,.45)}',
'body.th-grade #menu,body.th-grade #menu *{color:#111}',
'body.th-grade .card{background:linear-gradient(180deg,#fff,#f1efea);border:1px solid #d3cec3;box-shadow:inset 0 0 0 1px rgba(184,146,58,.2),0 3px 10px rgba(0,0,0,.12)}',
'body.th-grade .card.on{border-color:#111;box-shadow:inset 0 0 0 2px #111}',
'body.th-grade #go{background:linear-gradient(180deg,#1b1c1f,#000);color:#fff!important}',
/* cravate (sur le titre des panneaux) et galons de commandant (bandeau des paramètres) */
'body.th-grade #guide::before{content:"";position:absolute;right:62px;top:-2px;width:14px;height:34px;background:linear-gradient(180deg,#000 0 8px,transparent 8px),linear-gradient(180deg,transparent 7px,#111 7px);clip-path:polygon(25% 0,75% 0,65% 22%,100% 82%,50% 100%,0 82%,35% 22%);pointer-events:none;z-index:2}',
'body.th-grade #hud::after{content:"";position:absolute;right:64px;top:-9px;width:30px;height:15px;background:repeating-linear-gradient(180deg,#c9a24a 0 2px,#111 2px 4px);border-radius:2px;opacity:.95;pointer-events:none}',
'body.th-grade ::selection{background:rgba(184,146,58,.45);color:#000}',
/* sélecteur */
'#ps-thm{position:fixed;z-index:2147480000;min-width:220px;padding:8px;border-radius:12px;background:#121417f4;border:1px solid #3a352c;box-shadow:0 10px 30px rgba(0,0,0,.6);font:14px Inter,sans-serif;color:#f1ece2}',
'#ps-thm button{display:block;width:100%;margin:4px 0;text-align:left;padding:9px 10px}',
'#ps-thm .hd{font-weight:700;margin:0 4px 6px;cursor:move}'
].join('');
document.head.appendChild(css);
function allowed(t){ return t !== 'militaire' || (typeof ACK !== 'undefined' && ACK === 'rafale'); }
function apply(t, save){ if (!allowed(t)) t = 'luxe'; TH.cur = t; document.body.classList.toggle('th-mil', t === 'militaire'); document.body.classList.toggle('th-grade', t === 'grade');
  if (save) { try { localStorage.setItem('ps-theme2', t); } catch (e) {} } var b = document.getElementById('b-theme'); if (b) b.textContent = '🎨 ' + (t === 'luxe' ? 'Thème' : TH.names[t]); }
TH.apply = function(t){ apply(t, true); };
function menu(){ var m = document.getElementById('ps-thm'); if (m) { m.remove(); return; } m = document.createElement('div'); m.id = 'ps-thm'; m.innerHTML = '<div class="hd">🎨 Thème de l\'interface</div>';
  TH.list.forEach(function(t){ var ok = allowed(t), b = document.createElement('button'); b.type = 'button'; b.textContent = (TH.cur === t ? '✓ ' : '') + TH.names[t] + (ok ? '' : ' — sur le Rafale');
    b.disabled = !ok; b.onclick = function(){ apply(t, true); m.remove(); }; m.appendChild(b); });
  document.body.appendChild(m); var r = (document.getElementById('b-theme') || document.body).getBoundingClientRect(); m.style.left = Math.max(6, Math.min(innerWidth - 240, r.left)) + 'px'; m.style.top = Math.max(6, r.top - m.offsetHeight - 6) + 'px';
  try { if (window.__PS_DRAG__) __PS_DRAG__(m, m.querySelector('.hd')); } catch (e) {} }
TH.menu = menu;
var want = 'luxe'; try { want = localStorage.getItem('ps-theme2') || 'luxe'; } catch (e) {}
var lastAc = null;
setInterval(function(){ try {
  var bar = document.getElementById('bar'); if (bar && !document.getElementById('b-theme')) { var b = document.createElement('button'); b.type = 'button'; b.id = 'b-theme'; b.title = 'Thème de l\'interface : cockpit de luxe, pilote gradé, militaire (Rafale)'; b.onclick = function(e){ e.stopPropagation(); menu(); }; bar.appendChild(b); apply(TH.cur, false); }
  var ac = typeof ACK !== 'undefined' ? ACK : null; if (ac !== lastAc) { lastAc = ac; apply(allowed(want) ? want : (want === 'militaire' ? 'luxe' : want), false); }
  try { want = localStorage.getItem('ps-theme2') || 'luxe'; } catch (e) {}
} catch (e) {} }, 700);
apply(allowed(want) ? want : 'luxe', false);
})();`;
