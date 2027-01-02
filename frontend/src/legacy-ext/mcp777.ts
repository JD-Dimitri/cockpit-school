/** Boeing 777 : vrai panneau de pilote automatique Boeing (MCP, Mode Control Panel), au lieu de la disposition A320 reprise
 *  jusqu'ici (demande de l'auteur du 05/12/2026 : « ON IMPLEMENTE LE FONCTIONNEMENT DE TOUS LES OUTILS DU COCKPIT » ; ordre choisi :
 *  B777 d'abord). Disposition et noms des commandes du MCP du 777 (manuel d'exploitation FCOM 777, chapitre 4 « Automatic Flight ») :
 *  F/D, A/T ARM gauche et droite, CLB/CON, A/T, fenêtre IAS/MACH, LNAV, VNAV, FLCH, fenêtre HDG/TRK avec HDG SEL et HDG HOLD,
 *  fenêtre V/S-FPA avec V/S, fenêtre ALTITUDE avec AUTO/1000 et ALT HOLD, LOC, APP, A/P gauche et droite, barre A/P DISENGAGE.
 *  Chaque bouton est branché sur le pilote automatique du simulateur ; son voyant (barre) s'allume quand le mode est actif.
 *  [SIMPLIFIÉ] : VNAV suit la vitesse gérée et monte ou descend vers l'altitude affichée à taux fixe ; FLCH monte à 2 000 ft/min
 *  ou descend à 2 500 ft/min vers l'altitude affichée (le vrai FLCH tient la vitesse avec l'assiette) ; le panneau EFIS reste
 *  celui de l'Airbus (BARO, F/D, mode et échelle du ND). */
export const MCP777_EXT = String.raw`(function(){
if (window.__PS_MCP__ || typeof buildFCU !== 'function') return;
var M = window.__PS_MCP__ = {};
var st = document.createElement('style');
/* 24/12/2026 : sur une seule rangée, comme le vrai MCP sur l'auvent (il s'empilait sur 10 rangées et cachait le pare-brise) ; défilement horizontal si l'écran est étroit */
st.textContent = '#fcu.mcp777{background:#3a342e;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin}#fcu.mcp777 .mcp{display:flex;flex-wrap:nowrap;flex:none;align-items:center;gap:4px;padding:2px 6px;background:#3e3934;border-radius:6px}' +
  '#fcu.mcp777 .pb{position:relative;padding-bottom:6px}#fcu.mcp777 .pb::after{content:"";position:absolute;left:22%;right:22%;bottom:2px;height:3px;border-radius:2px;background:#222}' +
  '#fcu.mcp777 .pb.on::after{background:#7CFF6B;box-shadow:0 0 6px #7CFF6B}#fcu.mcp777 .w i{color:#ffb347}#fcu.mcp777 .num{color:#ffb347}' +
  '#fcu.mcp777 .sw2{display:flex;flex-direction:column;align-items:center;font:600 9px Inter,sans-serif;color:#eee}#fcu.mcp777 .sw2 button{min-width:34px}' +
  '#fcu.mcp777 .sw2 button.on{background:#2e6b2a;color:#fff}#fcu.mcp777 .disc{background:#2a2a2a;color:#ddd;border:2px solid #777;font-size:9px;padding:2px 8px}' +
  '#fcu.mcp777 .disc.on{background:#a11;color:#fff}#fcu.mcp777 .mtag{font:600 9px Inter,sans-serif;color:#cbb;letter-spacing:.06em}';
document.head.appendChild(st);
function pb(f, t, tip){ return '<button class="pb" data-m="' + f + '" title="' + tip + '">' + t + '</button>'; }
function win(id, lab, minus, plus, extra){ return '<div class="w"><i>' + lab + '</i><span class="num" id="' + id + '"></span><span><button data-m="' + minus + '">−</button><button data-m="' + plus + '">+</button>' + (extra || '') + '</span></div>'; }
function build(){
  var f = $('fcu'); f.hidden = false; f.classList.add('fcu320', 'mcp777');
  f.innerHTML = '<div class="mwc"><button class="mw" data-m="mw" title="MASTER WARNING : alarme de niveau 3 (rouge)">MASTER<br>WARNING</button><button class="mc" data-m="mc" title="MASTER CAUTION : alarme de niveau 2 (ambre)">MASTER<br>CAUTION</button></div>' + efisHTML('L') +
    '<div class="mcp"><span class="mtag">MCP 777</span>' +
    '<div class="sw2">F/D<button data-m="fdL" title="Directeur de vol (F/D) commandant">L</button></div>' +
    '<div class="sw2">A/T ARM<span><button data-m="atArmL" title="A/T ARM gauche : arme l\'automanette (moteur gauche)">L</button><button data-m="atArmR" title="A/T ARM droite : arme l\'automanette (moteur droit)">R</button></span></div>' +
    pb('clbcon', 'CLB/CON', 'CLB/CON : poussée de montée (ou continue maximale avec un moteur en panne)') + pb('at', 'A/T', 'A/T : automanette en mode vitesse (nécessite A/T ARM)') +
    win('f-spd', 'IAS/MACH', 'spd-', 'spd+', '<button data-m="spdMach" title="IAS/MACH : bascule nœuds ↔ Mach">⇄</button>') +
    pb('lnav', 'LNAV', 'LNAV : navigation latérale sur la route du FMC') + pb('vnav', 'VNAV', 'VNAV : navigation verticale (vitesse et altitude gérées par le FMC)') + pb('flch', 'FLCH', 'FLCH : changement de niveau vers l\'altitude affichée') +
    win('f-hdg', 'HDG/TRK', 'hdg-', 'hdg+', '<button data-m="hdgSel" title="HDG SEL : suivre le cap affiché">SEL</button><button data-m="hdgTrk" title="HDG/TRK : bascule cap ↔ route">⇄</button>') +
    pb('hdgHold', 'HDG HOLD', 'HDG HOLD : garder le cap actuel') +
    win('f-vs', 'V/S', 'vs-', 'vs+', '') + pb('vs', 'V/S', 'V/S : vitesse verticale affichée') +
    win('f-alt', 'ALTITUDE', 'alt-', 'alt+', '<button data-m="altStep" id="f-step" title="AUTO / 1000 : pas de réglage de l\'altitude">1000</button>') + pb('altHold', 'ALT HOLD', 'ALT HOLD : garder l\'altitude actuelle') +
    pb('loc', 'LOC', 'LOC : capture de l\'axe de l\'ILS') + pb('app', 'APP', 'APP : capture de l\'axe et de la pente de l\'ILS') +
    pb('apL', 'A/P', 'A/P gauche : engage le pilote automatique (touche A)') + pb('apR', 'A/P', 'A/P droit : engage le pilote automatique') +
    '<button class="disc" data-m="apDisc" title="A/P DISENGAGE : barre de désengagement du pilote automatique">A/P DISENGAGE</button>' +
    '<div class="sw2">F/D<button data-m="fdR" title="Directeur de vol (F/D) copilote">R</button></div></div>' + efisHTML('R');
  f.querySelectorAll('[data-f]').forEach(function(b){ if (b.tagName === 'SELECT') b.onchange = function(){ fcu320(b.dataset.f, b.value); }; else b.onclick = function(){ fcu320(b.dataset.f); }; });
  f.querySelectorAll('[data-m]').forEach(function(b){ b.onclick = function(){ cmd(b.dataset.m); }; });
  sync(); }
function air(){ return !S.onGround; }
function cmd(c){
  var map = { mw: 'mw', mc: 'mc', fdL: 'fdL', fdR: 'fdR', spdMach: 'spdMach', hdgTrk: 'hdgTrk', altStep: 'altStep', 'alt+': 'alt+', 'alt-': 'alt-', 'spd+': 'spd+', 'spd-': 'spd-', 'hdg+': 'hdg+', 'hdg-': 'hdg-', 'vs+': 'vs+', 'vs-': 'vs-' };
  if (map[c]) { fcu320(map[c]); if (/^vs[+-]$/.test(c) && M.vert === 'VS') { AP.althold = false; } return sync(); }
  if (c === 'atArmL' || c === 'atArmR') { SYS[c] = !SYS[c]; if (!SYS.atArmL && !SYS.atArmR && AP.ath) { AP.ath = false; flash('A/T désarmée : automanette coupée', 'am'); } }
  else if (c === 'at') { if (!SYS.atArmL && !SYS.atArmR) { flash('A/T : armez d\'abord A/T ARM', 'am'); return; } AP.ath = !AP.ath; if (AP.ath && !AP.spd) AP.spd = Math.round(casFromTas(S.V, S.alt) / KT); M.thr = AP.ath ? 'SPD' : null; }
  else if (c === 'clbcon') { if (!SYS.atArmL && !SYS.atArmR) { flash('CLB/CON : armez d\'abord A/T ARM', 'am'); return; } AP.ath = true; M.thr = 'CLB'; flash(S.eng && (!S.eng[0] || !S.eng[1]) ? 'CON : poussée continue maximale (un moteur)' : 'CLB : poussée de montée', 'am'); }
  else if (c === 'lnav') { if (!window.FPLN || !FPLN.pts || FPLN.pts.length < 2) { flash('LNAV : pas de route active dans le FMC', 'am'); return; } if (S.onGround) { M.lnavArm = true; flash('LNAV armé : engagé après le décollage (50 ft)', 'am'); } else AP.lat = 'NAV'; M.lat = 'LNAV'; }
  else if (c === 'vnav') { if (!window.FPLN) { flash('VNAV : pas de route active dans le FMC', 'am'); return; } M.vert = M.vert === 'VNAV' ? null : 'VNAV'; if (M.vert) { SYS.spdMan = false; try { AP.spd = managedSpd(); } catch (e) {} AP.althold = false; vsToward(1800, -1500); } }
  else if (c === 'flch') { M.vert = 'FLCH'; AP.althold = false; vsToward(2000, -2500); if (SYS.atArmL || SYS.atArmR) { AP.ath = true; M.thr = AP.alt > S.alt / FT ? 'THR' : 'IDLE'; } }
  else if (c === 'hdgSel') { AP.lat = 'HDG'; M.lat = 'HDG SEL'; M.lnavArm = false; }
  else if (c === 'hdgHold') { AP.lat = 'HDG'; AP.hdg = Math.round(wrap360(S.psi * R2D)); M.lat = 'HDG HOLD'; M.lnavArm = false; }
  else if (c === 'vs') { M.vert = 'VS'; AP.althold = false; if (!AP.vs) AP.vs = 1500; }
  else if (c === 'altHold') { AP.alt = Math.round(S.alt / FT / 50) * 50; AP.althold = true; M.vert = 'ALT'; }
  else if (c === 'loc') { fcu320('loc'); M.lat = SYS.loc ? 'LOC' : M.lat; }
  else if (c === 'app') { fcu320('appr'); M.lat = AP.appr ? 'LOC' : M.lat; M.vert = AP.appr ? 'G/S' : M.vert; }
  else if (c === 'apL') { if (!air()) { flash('A/P : en vol seulement', 'am'); return; } AP.on = !AP.on; SYS.apL = AP.on; if (AP.on && !AP.alt) AP.alt = Math.round(S.alt / FT / 100) * 100; flash(AP.on ? 'A/P engagé' : 'A/P désengagé', 'am'); }
  else if (c === 'apR') { if (!air()) { flash('A/P : en vol seulement', 'am'); return; } SYS.ap2 = !SYS.ap2; AP.on = SYS.ap2 || !!SYS.apL; flash(SYS.ap2 ? 'A/P droit engagé' : 'A/P droit désengagé', 'am'); }
  else if (c === 'apDisc') { AP.on = false; SYS.apL = SYS.ap2 = false; M.disc = !M.disc; flash('A/P DISENGAGE : pilote automatique désengagé', 'red'); }
  try { fcuSync(); } catch (e) {} sync(); }
function vsToward(up, dn){ var tgt = AP.alt, cur = S.alt / FT; if (Math.abs(tgt - cur) < 200) { AP.althold = true; M.vert = 'ALT'; return; } AP.vs = Math.abs(tgt > cur ? up : dn); }   // le pilote automatique du moteur prend |V/S| comme taux maximal vers l'altitude affichée
function sync(){ try {
  var f = $('fcu'); if (!f || !f.classList.contains('mcp777')) return;
  var on = { atArmL: !!SYS.atArmL, atArmR: !!SYS.atArmR, at: AP.ath && M.thr === 'SPD', clbcon: AP.ath && M.thr === 'CLB', lnav: AP.on && AP.lat === 'NAV' || !!M.lnavArm, vnav: M.vert === 'VNAV', flch: M.vert === 'FLCH',
    hdgHold: AP.lat === 'HDG' && M.lat === 'HDG HOLD', hdgSel: AP.lat === 'HDG' && M.lat === 'HDG SEL', vs: M.vert === 'VS' && !AP.althold, altHold: !!AP.althold, loc: !!SYS.loc || !!AP.appr, app: !!AP.appr,
    apL: AP.on && !!SYS.apL, apR: AP.on && !!SYS.ap2, fdL: !!SYS.fdL, fdR: !!SYS.fdR, apDisc: false };
  f.querySelectorAll('[data-m]').forEach(function(b){ if (b.dataset.m in on) b.classList.toggle('on', on[b.dataset.m]); });
  /* fin de FLCH ou de VNAV : altitude atteinte → ALT */
  if ((M.vert === 'FLCH' || M.vert === 'VNAV') && Math.abs(AP.alt - S.alt / FT) < 150 && air()) { AP.althold = true; M.vert = 'ALT'; }
  if (M.lnavArm && air() && (S.alt - elevAt(S.lat, S.lon)) / FT > 50) { AP.lat = 'NAV'; M.lnavArm = false; }
} catch (e) {} }
setInterval(sync, 500);
var b0 = buildFCU; buildFCU = function(){ if (typeof ACK !== 'undefined' && ACK === 'b777') { var f = $('fcu'); return build(); } var f2 = $('fcu'); if (f2) f2.classList.remove('mcp777'); return b0.apply(this, arguments); };
var fs0 = fcuSync; fcuSync = function(){ var r = fs0.apply(this, arguments); sync(); return r; };
M.cmd = cmd; M.build = build;
try { if (typeof ACK !== 'undefined' && ACK === 'b777' && $('fcu') && !$('fcu').classList.contains('mcp777')) build(); } catch (e) {}
})();`;
