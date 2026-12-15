/**
 * THÈME « COCKPIT DE LUXE » (demande de l'auteur, 15/12/2026 08:59 : « design haut de gamme, luxueux ; supprimer les roses → rouges /
 * orangés ; l'interface doit faire penser à un cockpit à l'intérieur d'un avion ; styliser le thème entièrement »).
 * Couche de style posée en dernier sur le moteur : tôle anthracite brossée, liserés laiton, vis aux coins des panneaux, boutons à
 * poussoir rétroéclairés (ambre / orange), écrans noirs à verre, titres façon plaques gravées. Les couleurs des instruments
 * (magenta du plan de vol, cyan, vert, ambre des écrans d'avion) ne sont pas touchées : ce sont celles des vrais avions.
 */
export const THEME_EXT = String.raw`(function(){
  if (window.__PS_THEME__) return; window.__PS_THEME__ = 1;
  var css = document.createElement('style'); css.id = 'ps-theme';
  css.textContent = [
  ':root{--bg:#060708;--pan:#121417f2;--line:#3a352c;--tx:#f1ece2;--mut:#a39a8a;--acc:#ff6a1a;--acc2:#e3402a;--gold:#c8a45a;--am:#ffae2a;--cy:#5fd0e6;',
  '--metal:linear-gradient(180deg,#24272b 0%,#181a1d 46%,#121416 100%);--brush:repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px);',
  '--screw:radial-gradient(circle at 35% 35%,#9a948a 0 1.2px,#4a463f 1.6px 2.6px,transparent 3px)}',
  'html,body{background:#060708}',
  /* boutons : poussoirs rétroéclairés */
  'button,select{background:var(--brush),linear-gradient(180deg,#2c3035,#1a1c20);border:1px solid #0b0c0e;border-radius:6px;color:#efe6d6;',
  'box-shadow:inset 0 1px 0 rgba(255,255,255,.09),inset 0 -2px 0 rgba(0,0,0,.45),0 1px 2px rgba(0,0,0,.6);text-shadow:0 1px 0 #000}',
  'button:hover{border-color:#5a4a30;color:#fff}',
  'button:active{transform:translateY(1px);box-shadow:inset 0 2px 4px rgba(0,0,0,.6)}',
  'button.on{background:linear-gradient(180deg,#3a2210,#24150a);border-color:var(--acc);color:#ffd2a8;box-shadow:inset 0 0 10px rgba(255,106,26,.35),0 0 8px rgba(255,106,26,.25)}',
  /* panneaux : tôle brossée, liseré laiton, vis */
  '.panel{background:var(--screw) 6px 6px/8px 8px no-repeat,var(--screw) calc(100% - 6px) 6px/8px 8px no-repeat,var(--screw) 6px calc(100% - 6px)/8px 8px no-repeat,var(--screw) calc(100% - 6px) calc(100% - 6px)/8px 8px no-repeat,var(--brush),var(--metal);',
  'border:1px solid #050506;border-radius:10px;box-shadow:inset 0 0 0 1px rgba(200,164,90,.28),inset 0 1px 0 rgba(255,255,255,.06),0 6px 18px rgba(0,0,0,.55)}',
  '.lbl{color:#b9a886;letter-spacing:.14em}',
  '.num,#hud .v{color:#ffcf8a;text-shadow:0 0 6px rgba(255,160,60,.35)}',
  /* menu d'accueil : planche de bord vue du siège */
  '#menu{background:radial-gradient(ellipse at 50% -10%,rgba(255,120,40,.10),transparent 55%),radial-gradient(ellipse at 50% 120%,#1a1410 0,#060708 60%),#060708}',
  '#menu .box{position:relative}',
  '#menu h1{font:700 42px/1 "Barlow Condensed",sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#f3eadb;text-shadow:0 2px 0 #000,0 0 18px rgba(255,106,26,.15)}',
  '#menu h1 b{color:var(--acc);text-shadow:0 0 14px rgba(255,106,26,.45)}',
  '#menu h2{color:var(--gold);letter-spacing:.22em;border-bottom:1px solid rgba(200,164,90,.25);padding-bottom:4px}',
  '.card{background:var(--brush),linear-gradient(180deg,#1d2024,#131518);border:1px solid #070708;box-shadow:inset 0 0 0 1px rgba(200,164,90,.16),inset 0 1px 0 rgba(255,255,255,.05),0 3px 10px rgba(0,0,0,.5)}',
  '.card:hover{box-shadow:inset 0 0 0 1px rgba(255,106,26,.5),0 3px 14px rgba(255,106,26,.12)}',
  '.card.on{background:linear-gradient(180deg,#2a1a0e,#170e07);border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc),0 0 16px rgba(255,106,26,.25)}',
  '.card b{color:#f6eee0}.card .k{color:var(--gold)}',
  '#go{background:linear-gradient(180deg,#ff7a2a,#d8461a);border-color:#7a2a0a;color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 18px rgba(255,106,26,.35)}',
  /* barres et bulles : glareshield */
  '#bar,#ps-bar,.bar,#guide,#hud,#eta{backdrop-filter:blur(4px)}',
  '#msg span.am{background:#2a1a06;border-color:var(--am)}',
  /* écrans de saisie, boîtes de dialogue */
  'input,textarea{background:#0a0b0d;color:#ffe2bf;border:1px solid #3a352c;border-radius:5px;box-shadow:inset 0 1px 3px rgba(0,0,0,.8)}',
  '::-webkit-scrollbar{width:9px;height:9px}::-webkit-scrollbar-track{background:#0b0c0e}::-webkit-scrollbar-thumb{background:linear-gradient(#3a3328,#26221b);border-radius:6px;border:1px solid #000}',
  '::selection{background:rgba(255,106,26,.45);color:#fff}'
  ].join('');
  document.head.appendChild(css);
  /* reste éventuel de roses dans des styles posés à la volée : converti à l'orangé */
  var ROSE = /rgb\((224, 74, 216|240, 171, 252|176, 48, 159)\)/;
  function scrub(el){ try { var st = el.style; if (!st) return; ['background', 'backgroundColor', 'borderColor', 'color'].forEach(function(k){ var v = st[k]; if (v && ROSE.test(v)) st[k] = v.replace(/rgb\(224, 74, 216\)/g, '#ff6a1a').replace(/rgb\(240, 171, 252\)/g, '#ffc08a').replace(/rgb\(176, 48, 159\)/g, '#c8401a'); }); } catch (e) {} }
  new MutationObserver(function(ms){ ms.forEach(function(m){ if (m.type === 'attributes') scrub(m.target); else m.addedNodes.forEach(function(n){ if (n.nodeType === 1) { scrub(n); n.querySelectorAll && n.querySelectorAll('[style]').forEach(scrub); } }); }); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
})();`;
