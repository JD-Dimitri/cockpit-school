/** THÈMES AU CHOIX (demande de l'auteur, 17/12/2026 13:13 : « ajouter thème militaire (choix possible) pour Rafale : l'interface a
 *  alors une allure camouflage militaire. Thème pilote gradé costume : allure haut de gamme, couleur blanche, chemise, pantalon noir,
 *  cravate »).
 *
 *  Le thème « Cockpit de luxe » (theme.ts) reste celui par défaut ; les deux nouveaux se posent par-dessus (classe sur <body>) :
 *   - « Militaire » : proposé seulement sur le Rafale. Panneaux et boutons en camouflage centre-Europe (vert olive, brun, kaki, noir),
 *     lettrage pochoir sable, liserés kaki, voyants vert nuit. Si l'on change d'appareil, on revient au thème précédent.
 *   - « Pilote gradé » : menu blanc comme une chemise d'uniforme ; en vol, panneaux noirs (veste d'uniforme) à texte clair
 *     (auteur, 18/12/2026 20:14 : « les textes doivent être clairs sur fond noir, ici on ne voit rien »), cravate sur le titre
 *     des panneaux, galons dorés (4 galons : commandant de bord) sur le bandeau des paramètres ; accents or.
 *     Garde de contraste : tout texte resté peu lisible sur son fond (rapport < 4,5) reçoit une couleur claire ou foncée.
 *  Les couleurs des instruments d'avion (magenta, cyan, vert, ambre) ne changent pas.
 *  Choix par le bouton « 🎨 Thème » de la barre, mémorisé sur l'appareil (localStorage « ps-theme2 »). État : window.__PS_THEMES__. */
export const THEMES_EXT = String.raw`(function(){
if (window.__PS_THEMES__) return;
var TH = window.__PS_THEMES__ = { cur: 'luxe', list: ['luxe', 'hud', 'or', 'grade', 'militaire', 'clair'], names: { luxe: 'Cockpit de luxe (thème 1)', hud: 'HUD acier, doré et cyan (thème 2)', or: 'Noir et or, luxe (thème 3)', grade: 'Pilote gradé', militaire: 'Militaire (Rafale)', clair: 'Clair' } };
var CAMO = 'radial-gradient(ellipse 38px 22px at 18% 30%,#4b5320 60%,transparent 62%),radial-gradient(ellipse 30px 18px at 72% 22%,#2f2a1d 60%,transparent 62%),radial-gradient(ellipse 44px 20px at 55% 78%,#6b5a3a 60%,transparent 62%),radial-gradient(ellipse 26px 16px at 88% 70%,#1d2316 60%,transparent 62%),radial-gradient(ellipse 34px 14px at 30% 85%,#2f2a1d 60%,transparent 62%),#56603a';
var css = document.createElement('style'); css.id = 'ps-themes';
css.textContent = [
/* ---------- thème 2 « HUD » (auteur, 24/12/2026 15:30) : acier anthracite, liserés cyan lumineux, accents orange, coins chanfreinés ---------- */
'body.th-or{--bg:#050505;--pan:#0c0b09f4;--line:#4d3f20;--tx:#f6f0e2;--mut:#c4b896;--acc:#d4af5a;--acc2:#d4af5a;--gold:#d4af5a;--cy:#e6cd8f}',
'body.th-or .panel,body.th-or #guide,body.th-or #hud{background:linear-gradient(180deg,#15130ff6,#080807f6);border:1px solid #d4af5a88;border-radius:6px;box-shadow:inset 0 0 0 3px #080807,inset 0 0 0 4px #d4af5a2e,0 10px 26px #000a}',
'body.th-or button,body.th-or select{background:linear-gradient(180deg,#1b1812,#0b0a08);color:#f6ecd2;border:1px solid #d4af5a80;border-radius:5px;box-shadow:inset 0 1px 0 #ffffff12;text-shadow:none}',
'body.th-or button:hover{border-color:#f0d99c;box-shadow:0 0 0 1px #d4af5a55}',
'body.th-or button.on{background:linear-gradient(180deg,#ecd08c,#b88a30);border-color:#f7e6b8;color:#171104;box-shadow:none}',
'body.th-or .lbl{color:#d9bd7c}body.th-or .num,body.th-or #hud .v{color:#f3dfa8;text-shadow:none}',
'body.th-or #menu{background:radial-gradient(ellipse at 50% -20%,#d4af5a24,transparent 55%),#050505}',
'body.th-or #menu h1,body.th-or #menu h1 b,#ps-start.or h1,#ps-start.or h1 b,body.th-or #ps-start h1,body.th-or #ps-start h1 b{background:linear-gradient(180deg,#fff6dc 0%,#ecd08c 45%,#c79a3e 62%,#f0d99c 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none}body.th-or #menu h2{color:#d9bd7c;border-bottom-color:#d4af5a80}',
'body.th-or #ps-aero .dd{border-left-color:#d4af5a}body.th-or #ps-aero .av[open]>summary b{color:#f3dfa8}body.th-or #ps-aero .tr:before{color:#d4af5a}',
'body.th-or .card{background:linear-gradient(180deg,#14120e,#090807);border:1px solid #d4af5a66;border-radius:6px}body.th-or .card.on{border-color:#d4af5a;box-shadow:inset 0 0 0 1px #d4af5a}body.th-or .card .k{color:#d9bd7c}',
'#ps-start.or,body.th-or #ps-start{background:radial-gradient(ellipse at 50% -10%,#d4af5a2b,transparent 55%),#050505!important}',
'#ps-start.or button,body.th-or #ps-start button{background:linear-gradient(180deg,#ecd08c,#b88a30)!important;border:1px solid #f7e6b8!important;color:#171104!important;border-radius:5px;box-shadow:none!important}',
'body.th-hud{--bg:#0b0d10;--pan:#171a1ef2;--line:#2b3a40;--tx:#e9eef2;--mut:#9aa7b0;--acc:#dcaa4a;--acc2:#dcaa4a;--gold:#2fd6e8}',
'body.th-hud .panel,body.th-hud #guide,body.th-hud #hud{background:linear-gradient(180deg,rgba(47,214,232,.05),transparent 40%),linear-gradient(180deg,#1d2125f2,#121518f2);border:1px solid rgba(47,214,232,.55);border-radius:0;clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 12px,100% calc(100% - 12px),calc(100% - 12px) 100%,12px 100%,0 calc(100% - 12px),0 12px);box-shadow:inset 0 0 18px rgba(47,214,232,.10)}',
'body.th-hud button,body.th-hud select{background:linear-gradient(180deg,#23282d,#15181b);color:#e9eef2;border:1px solid rgba(47,214,232,.55);border-radius:3px;box-shadow:inset 0 0 10px rgba(47,214,232,.10);text-shadow:none}',
'body.th-hud button:hover{border-color:#dcaa4a;box-shadow:0 0 10px rgba(222,170,72,.35)}',
'body.th-hud button.on{background:linear-gradient(180deg,#e9c274,#c08a2a);border-color:#f2dba6;color:#1a0f04;box-shadow:0 0 12px rgba(222,170,72,.55)}',
'body.th-hud .lbl{color:#2fd6e8}body.th-hud .num,body.th-hud #hud .v{color:#e3b75c;text-shadow:0 0 6px rgba(222,170,72,.45)}',
'body.th-hud #menu{background:radial-gradient(ellipse at 50% -15%,rgba(47,214,232,.12),transparent 55%),radial-gradient(ellipse at 85% 110%,rgba(222,170,72,.10),transparent 50%),#0b0d10}',
'body.th-hud #menu h1{background:linear-gradient(180deg,#fff 0%,#d9dee2 38%,#8e979e 52%,#c9cfd4 70%,#f4f6f8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none}body.th-hud #menu h1 b{-webkit-text-fill-color:#dcaa4a;color:#dcaa4a}body.th-hud #menu h2{color:#2fd6e8;border-bottom-color:rgba(222,170,72,.6)}',
'body.th-hud .card{background:linear-gradient(180deg,#1d2125,#121518);border:1px solid rgba(47,214,232,.5);border-radius:0;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% calc(100% - 10px),calc(100% - 10px) 100%,10px 100%,0 calc(100% - 10px),0 10px)}',
'body.th-hud .card.on{border-color:#dcaa4a;box-shadow:inset 0 0 0 1px #dcaa4a,0 0 12px rgba(222,170,72,.35)}body.th-hud .card .k{color:#2fd6e8}',
'body.th-hud #ps-start{background:radial-gradient(ellipse at 50% -15%,rgba(47,214,232,.14),transparent 55%),radial-gradient(ellipse at 85% 110%,rgba(222,170,72,.12),transparent 50%),#0b0d10!important}',
'body.th-hud #ps-start h1{background:linear-gradient(180deg,#fff 0%,#d9dee2 38%,#8e979e 52%,#c9cfd4 70%,#f4f6f8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none}body.th-hud #ps-start h1 b{-webkit-text-fill-color:#dcaa4a;color:#dcaa4a;text-shadow:0 0 14px rgba(222,170,72,.55)}',
'body.th-hud #ps-start button,body.th-hud #go{background:linear-gradient(180deg,#e9c274,#c08a2a)!important;border:1px solid #f2dba6!important;color:#171104!important;border-radius:3px;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px);box-shadow:0 0 16px rgba(222,170,72,.55)!important}',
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
'body.th-grade{--tx:#f3f1ea;--mut:#cfc8b8;--acc:#d9b866;--acc2:#2a2a2a;--gold:#d9b866;--line:#4a4232}',
'body.th-grade .panel,body.th-grade #guide,body.th-grade #hud{background:linear-gradient(180deg,#17181b 0%,#0c0d0f 60%,#050506 100%);color:#f3f1ea;border:1px solid #6b5a30;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(217,184,102,.35),0 8px 22px rgba(0,0,0,.45)}',
'body.th-grade .panel *,body.th-grade #guide *,body.th-grade #hud *{color:inherit}',
'body.th-grade button,body.th-grade select{background:linear-gradient(180deg,#2c2d31,#131417);color:#f7f5f0;border:1px solid #5a4c2a;border-radius:6px;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.4);text-shadow:none}',
'body.th-grade .panel button,body.th-grade #guide button,body.th-grade #hud button{color:#f7f5f0}',
'body.th-grade button.on{background:linear-gradient(180deg,#d9b866,#a8822e);border-color:#6b5218;color:#111}',
'body.th-grade .panel button.on,body.th-grade #guide button.on{color:#111}',
'body.th-grade .lbl{color:#d9b866;letter-spacing:.16em}',
'body.th-grade .num,body.th-grade #hud .v{color:#ffffff;text-shadow:none;font-weight:700}',
'body.th-grade #menu{background:radial-gradient(ellipse at 50% -10%,#ffffff,#ecebe7 55%,#d9d6cf)}',
'body.th-grade #menu h1{color:#111;text-shadow:none}body.th-grade #menu h1 b{color:#b8923a;text-shadow:none}body.th-grade #menu h2{color:#6a5a34;border-bottom-color:rgba(184,146,58,.45)}',
'body.th-grade #menu,body.th-grade #menu *{color:#111}',
'body.th-grade .card{background:linear-gradient(180deg,#fff,#f1efea);border:1px solid #d3cec3;box-shadow:inset 0 0 0 1px rgba(184,146,58,.2),0 3px 10px rgba(0,0,0,.12)}',
'body.th-grade .card.on{border-color:#111;box-shadow:inset 0 0 0 2px #111}',
'body.th-grade #go{background:linear-gradient(180deg,#1b1c1f,#000);color:#fff!important}',
/* cravate (sur le titre des panneaux) et galons de commandant (bandeau des paramètres) */
'body.th-grade #guide::before{content:"";position:absolute;right:62px;top:-2px;width:14px;height:34px;background:linear-gradient(180deg,#000 0 8px,transparent 8px),linear-gradient(180deg,transparent 7px,#111 7px);clip-path:polygon(25% 0,75% 0,65% 22%,100% 82%,50% 100%,0 82%,35% 22%);pointer-events:none;z-index:2}',
'body.th-grade #hud::after{content:"";position:absolute;right:64px;top:-9px;width:30px;height:15px;background:repeating-linear-gradient(180deg,#c9a24a 0 2px,#111 2px 4px);border-radius:2px;opacity:.95;pointer-events:none}',
'body.th-grade .jstrip button.cur{background:#a8241c!important;border-color:#5a0f0a!important;color:#fff!important}',
'body.th-grade ::selection{background:rgba(184,146,58,.45);color:#000}',
/* ---------- clair (interrupteur sombre / clair du site, 22/12/2026) : fonds clairs partout, textes foncés ---------- */
'body.th-clair{--bg:#eef1f4;--pan:#ffffffee;--line:#c3ccd5;--tx:#13202b;--mut:#4d5d6b;--acc:#c8261f;--acc2:#c8261f;--gold:#8a6a26}',
'body.th-clair .panel,body.th-clair #guide,body.th-clair #hud,body.th-clair #bar,body.th-clair #ps-bar,body.th-clair .bar,body.th-clair #eta{background:linear-gradient(180deg,#ffffff,#eef2f5)!important;color:#13202b;border:1px solid #c3ccd5;border-radius:10px;box-shadow:0 4px 14px rgba(20,40,60,.18)}',
'body.th-clair button,body.th-clair select{background:linear-gradient(180deg,#ffffff,#e4e9ee);color:#13202b;border:1px solid #b3bec9;border-radius:6px;box-shadow:inset 0 1px 0 #fff,0 1px 2px rgba(20,40,60,.18);text-shadow:none}',
'body.th-clair button:hover{border-color:#c8261f;color:#000}',
'body.th-clair button.on{background:linear-gradient(180deg,#e0453b,#c8261f);border-color:#8e1a14;color:#fff}',
'body.th-clair .lbl{color:#6b5a2e}',
'body.th-clair .num,body.th-clair #hud .v{color:#a3170f;text-shadow:none;font-weight:700}',
'body.th-clair #menu{background:radial-gradient(ellipse at 50% -10%,#ffffff,#eef1f4 55%,#dde3e9)}',
'body.th-clair #menu{color:#13202b}body.th-clair #menu h1{color:#13202b;text-shadow:none}body.th-clair #menu h1 b{color:#c8261f;text-shadow:none}body.th-clair #menu h2{color:#7a5f22;border-bottom-color:rgba(138,106,38,.35)}',
'body.th-clair .card{background:linear-gradient(180deg,#fff,#f2f5f8);border:1px solid #cdd5dd;box-shadow:0 3px 10px rgba(20,40,60,.12)}',
'body.th-clair .card b{color:#13202b}body.th-clair .card .k{color:#7a5f22}',
'body.th-clair .card.on{background:linear-gradient(180deg,#fff4f3,#ffe8e6);border-color:#c8261f;box-shadow:inset 0 0 0 1px #c8261f}',
'body.th-clair #go{background:linear-gradient(180deg,#e0453b,#c8261f);color:#fff!important;border-color:#8e1a14}',
'body.th-clair input,body.th-clair textarea{background:#fff;color:#13202b;border:1px solid #b3bec9;box-shadow:inset 0 1px 2px rgba(20,40,60,.12)}',
'body.th-clair ::-webkit-scrollbar-track{background:#e4e9ee}body.th-clair ::-webkit-scrollbar-thumb{background:#b3bec9;border:1px solid #fff}',
'body.th-clair #msg span.am{background:#fff4e0}',
/* bulle d'étape (auteur, 25/12/2026 12:08 : « rectangle noir sur texte noir ») : fonds clairs dès l'affichage ; elle est redessinée sans cesse, la correction périodique arrivait trop tard */
'body.th-clair #abub .ah{background:linear-gradient(90deg,#fff1ef,#f6f8fa)}body.th-clair #abub .at b,body.th-clair #abub .clk,body.th-clair #abub .crumb b{color:#13202b}body.th-clair #abub .at span{color:#0a5c8a}body.th-clair #abub .clk small,body.th-clair #abub .crumb{color:#4d5d6b}',
'body.th-clair #abub .now{background:#fff4dc;color:#13202b}body.th-clair #abub .why{background:#e9f3f9;color:#13202b}body.th-clair #abub .row3 div{background:#f4f7f9;border-color:#cdd5dd;color:#13202b}body.th-clair #abub .bar{background:#d5dce3}',
'body.th-clair #abub li.ok{color:#17663a}body.th-clair #abub li.cur{color:#8a4b00}body.th-clair #abub .subs li.cur{background:#ffecea;color:#13202b}body.th-clair #abub .subs li em{color:#8e1a14}',
'body.th-clair #ps-aero,body.th-clair #ps-regl{color:#13202b}',
'body.th-clair ::selection{background:rgba(200,38,31,.25);color:#000}',
'body.th-clair [data-thbg]{background:linear-gradient(180deg,#ffffff,#f0f3f6)!important;border-color:#cdd5dd!important;box-shadow:0 2px 8px rgba(20,40,60,.1)!important}',
'body.th-clair #ps-start{background:radial-gradient(ellipse at 50% 30%,#ffffff,#e3e9ef 70%)!important}body.th-clair #ps-start .w,body.th-clair #ps-start .w *{color:#13202b!important}body.th-clair #ps-start .w h1 b{color:#c8261f!important}body.th-clair #ps-start button{background:linear-gradient(180deg,#e0453b,#c8261f)!important;color:#fff!important;border-color:#8e1a14!important}',
'body.th-clair #intro{background:#eef1f4!important;color:#13202b!important}body.th-clair #intro h2{color:#0a6c9a!important}body.th-clair #intro button:not(.p){background:#fff!important;color:#13202b!important;border-color:#b3bec9!important}',
/* sélecteur */
'#ps-thm{position:fixed;z-index:2147480000;min-width:220px;padding:8px;border-radius:12px;background:#121417f4;border:1px solid #3a352c;box-shadow:0 10px 30px rgba(0,0,0,.6);font:14px Inter,sans-serif;color:#f1ece2}',
'#ps-thm button{display:block;width:100%;margin:4px 0;text-align:left;padding:9px 10px}',
'#ps-thm .hd{font-weight:700;margin:0 4px 6px;cursor:move}'
].join('');
document.head.appendChild(css);
function allowed(t){ return t !== 'militaire' || (typeof ACK !== 'undefined' && ACK === 'rafale'); }
function apply(t, save){ if (!allowed(t)) t = 'luxe'; TH.cur = t; document.body.classList.toggle('th-mil', t === 'militaire'); document.body.classList.toggle('th-grade', t === 'grade'); document.body.classList.toggle('th-clair', t === 'clair'); document.body.classList.toggle('th-hud', t === 'hud'); document.body.classList.toggle('th-or', t === 'or');
  if (save) { try { localStorage.setItem('ps-theme2', t); } catch (e) {} } var b = document.getElementById('b-theme'); if (b) b.textContent = '🎨 ' + (t === 'luxe' ? 'Thème' : TH.names[t]); try { guard(); } catch (e) {} }
TH.apply = function(t){ apply(t, true); };
/* garde de contraste (thème « pilote gradé ») : texte clair sur fond sombre, foncé sur fond clair */
function rgb(c){ var m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; var a = m[1].split(',').map(parseFloat); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; }
function lum(c){ function f(v){ v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); } return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
function bgOf(e){ while (e && e !== document.documentElement) { var cs = getComputedStyle(e), c = rgb(cs.backgroundColor); if (c && c.a > 0.5) return c; if (cs.backgroundImage && cs.backgroundImage !== 'none') { var g = rgb(cs.backgroundImage); if (g && g.a > 0.5) return g; } e = e.parentElement; } return null; }
TH.fixed = 0;
/* couleur de texte retenue : claire dès qu'elle atteint 4,5 de contraste (préférence de l'auteur : clair sur fond sombre), sinon la plus contrastée */
function best(L2){ if (document.body.classList.contains('th-clair')) { var d0 = (L2 + 0.05) / (0.0056 + 0.05); if (d0 >= 4.5) return '#111111'; } var cl = (L2 > 0.8495 ? L2 + 0.05 : 0.8995) / (Math.min(L2, 0.8495) + 0.05), cd = (L2 + 0.05) / (0.0056 + 0.05); return cl >= 4.5 || cl >= cd ? '#f3f1ea' : '#111111'; }
function darkBg(R){ var on = document.body.classList.contains('th-clair'); document.querySelectorAll('[data-thbg]').forEach(function(e){ if (!on) e.removeAttribute('data-thbg'); }); if (!on) return;
  (R ? R.closest('#menu,.panel') ? [R].concat([].slice.call(R.querySelectorAll('*'))) : [] : [].slice.call(document.querySelectorAll('#menu *, .panel *'))).forEach(function(e){ if (e.hasAttribute('data-thbg') || e.tagName === 'CANVAS' || e.tagName === 'BUTTON' || e.tagName === 'SELECT' || e.tagName === 'IMG' || e.tagName === 'svg' || e.closest('svg') || e.querySelector('canvas') || !e.getClientRects().length) return;
    var c = rgb(getComputedStyle(e).backgroundColor), g = rgb(getComputedStyle(e).backgroundImage); var x = (c && c.a > 0.5) ? c : (g && g.a > 0.5 ? g : null); if (x && lum(x) < 0.12) e.setAttribute('data-thbg', '1'); }); }
TH.darkBg = darkBg;
function guard(R){ try { darkBg(R); } catch (e) {} var on = document.body.classList.contains('th-grade') || document.body.classList.contains('th-clair'); document.querySelectorAll('[data-thfix]').forEach(function(e){ if (!on) { e.style.removeProperty('color'); e.removeAttribute('data-thfix'); } });
  if (!on) return; var n = 0;
  (R ? [R].concat([].slice.call(R.querySelectorAll('*'))) : [].slice.call(document.querySelectorAll('body *'))).forEach(function(e){ if (e.tagName === 'CANVAS' || e.tagName === 'SCRIPT' || e.tagName === 'STYLE') return;
    if (e.hasAttribute('data-thfix')) { var b0 = bgOf(e); if (b0) e.style.setProperty('color', best(lum(b0)), 'important'); return; }
    var t = false; for (var k = e.firstChild; k; k = k.nextSibling) if (k.nodeType === 3 && k.nodeValue.trim()) { t = true; break; } if (!t || !e.getClientRects().length) return;
    var fg = rgb(getComputedStyle(e).color), bg = bgOf(e); if (!fg || !bg) return; var L1 = lum(fg), L2 = lum(bg), cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (cr < 4.5) { e.style.setProperty('color', best(L2), 'important'); e.setAttribute('data-thfix', '1'); n++; } });
  TH.fixed += n; }
TH.guard = guard;
/* contenu redessiné (bulle d'étape, listes) : corrigé dans la même image, avant l'affichage, au lieu d'attendre la garde périodique */
new MutationObserver(function(L){ var c = document.body.classList; if (!(c.contains('th-clair') || c.contains('th-grade'))) return; try { var vus = []; for (var i = 0; i < L.length; i++) { var e = L[i].target; if (e.nodeType !== 1 || L[i].type === 'childList' && !L[i].addedNodes.length || vus.indexOf(e) >= 0 || e.tagName === 'HEAD' || e === document.body || e.closest('svg,#ps-aig')) continue; vus.push(e); } vus = vus.filter(function(e){ return e.isConnected && !vus.some(function(q){ return q !== e && q.contains(e); }); }); if (vus.length > 30) guard(); else vus.forEach(function(e){ guard(e); }); } catch (x) {} }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });   /* panneau que l'on vient d'ouvrir : corrigé aussitôt */
setInterval(function(){ try { guard(); } catch (e) {} }, 1200);

function menu(){ var m = document.getElementById('ps-thm'); if (m) { m.remove(); return; } m = document.createElement('div'); m.id = 'ps-thm'; m.innerHTML = '<div class="hd">🎨 Thème de l\'interface</div>';
  TH.list.forEach(function(t){ var ok = allowed(t), b = document.createElement('button'); b.type = 'button'; b.textContent = (TH.cur === t ? '✓ ' : '') + TH.names[t] + (ok ? '' : ' — sur le Rafale');
    b.disabled = !ok; b.onclick = function(){ m.remove(); if (t === TH.cur) return; var go = function(){ apply(t, true); }; /* même encre que le site, jouée par la page qui contient le simulateur */ var en = null; try { en = parent !== window && parent.__PS_ENCRE__; } catch (e) {} if (en) en(t === 'clair' || t === 'luxe' ? 'right' : 'left', go); else go(); }; m.appendChild(b); });
  document.body.appendChild(m); var r = (document.getElementById('b-theme') || document.body).getBoundingClientRect(); m.style.left = Math.max(6, Math.min(innerWidth - 240, r.left)) + 'px'; m.style.top = Math.max(6, r.top - m.offsetHeight - 6) + 'px';
  try { if (window.__PS_DRAG__) __PS_DRAG__(m, m.querySelector('.hd')); } catch (e) {} }
TH.menu = menu;
var want = 'luxe'; try { want = localStorage.getItem('ps-theme2') || 'luxe'; } catch (e) {}
var lastAc = null;
setInterval(function(){ try {
  var bar = document.getElementById('bar'); if (bar && !document.getElementById('b-theme')) { var b = document.createElement('button'); b.type = 'button'; b.id = 'b-theme'; b.title = 'Thème de l\'interface : cockpit de luxe, pilote gradé, militaire (Rafale)'; b.onclick = function(e){ e.stopPropagation(); menu(); }; bar.appendChild(b); apply(TH.cur, false); }
  try { want = localStorage.getItem('ps-theme2') || 'luxe'; } catch (e) {} var ac = typeof ACK !== 'undefined' ? ACK : null; var tgt = allowed(want) ? want : (want === 'militaire' ? 'luxe' : want); if (ac !== lastAc || tgt !== TH.cur) { lastAc = ac; apply(tgt, false); }
  try { want = localStorage.getItem('ps-theme2') || 'luxe'; } catch (e) {}
} catch (e) {} }, 700);
apply(allowed(want) ? want : 'luxe', false);
})();`;
