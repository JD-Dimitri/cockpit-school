/** Panneaux de pilote automatique propres à chaque appareil léger (demande de l'auteur du 05/12/2026 : « ON IMPLEMENTE LE
 *  FONCTIONNEMENT DE TOUS LES OUTILS DU COCKPIT » ; inventaire du 06/12 : toutes les commandes existantes fonctionnent, mais le
 *  Cessna 172 et le Learjet 60 n'avaient qu'un panneau générique de 8 boutons).
 *  - Cessna 172 : pilote automatique Bendix/King KAP 140 à deux axes (manuel de l'équipement KAP 140) : AP, HDG, NAV, APR, REV,
 *    ALT, UP / DN, ARM (capture de l'altitude affichée), BARO, bouton d'affichage d'altitude ; écran à cristaux liquides
 *    (ROL / HDG / NAV / APR / REV, VS / ALT, ARM, altitude affichée). Engagé, il prend ROL et VS (maintien du taux actuel).
 *  - Learjet 60 : panneau de commande du directeur de vol et du pilote automatique Collins Pro Line 4 : HDG, NAV, APR, BC, ALT,
 *    VS, SPD (montée ou descente à vitesse tenue), 1/2 BANK, YD, AP, AP/YD DISC, molettes HDG, ALT SEL et VS.
 *  Chaque bouton commande le pilote automatique du simulateur ; voyants allumés quand le mode est actif.
 *  REV / BC : suit l'axe arrière du localizer (approche par l'autre extrémité, cap de l'ILS + 180°), sans alignement de descente.
 *  1/2 BANK : inclinaison du pilote automatique limitée à 12,5° au lieu de 25°. YD : amortisseur de lacet ; sans lui, le Learjet
 *  entre en roulis hollandais (oscillation lacet-roulis peu amortie) dans la turbulence ou après un coup de manche [ESTIMÉ].
 *  [SIMPLIFIÉ] : NAV suit la route du plan de vol ; SPD monte à 1 500 ft/min ou descend à 2 000 ft/min vers l'altitude affichée. */
export const AUTOPILOTES_EXT = String.raw`(function(){
if (window.__PS_APX__ || typeof buildFCU !== 'function') return;
var X = window.__PS_APX__ = { vert: null, arm: false };
var st = document.createElement('style');
st.textContent = '#fcu.apx{background:#2b2b2b}#fcu.apx .box{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:3px 6px;border-radius:6px;background:#1e1f21}' +
  '#fcu.apx .pb{position:relative;padding-bottom:6px}#fcu.apx .pb.on::after{content:"";position:absolute;left:25%;right:25%;bottom:2px;height:3px;border-radius:2px;background:#7CFF6B;box-shadow:0 0 6px #7CFF6B}' +
  '#fcu.apx .lcd{font:700 12px "JetBrains Mono",monospace;background:#1d2a12;color:#b9f26a;border:2px solid #444;border-radius:4px;padding:3px 8px;min-width:190px;letter-spacing:.06em}' +
  '#fcu.apx .tag{font:600 9px Inter,sans-serif;color:#ccc;letter-spacing:.06em}#fcu.apx .disc{background:#5a1010;color:#fff;border:1px solid #a33}';
document.head.appendChild(st);
function pb(k, t, tip){ return '<button class="pb" data-x="' + k + '" title="' + tip + '">' + t + '</button>'; }
function knob(id, lab, m, p){ return '<div class="w"><i>' + lab + '</i><span class="num" id="' + id + '"></span><span><button data-x="' + m + '">−</button><button data-x="' + p + '">+</button></span></div>'; }
function build(k){
  var f = $('fcu'); f.hidden = false; f.classList.remove('mcp777'); f.classList.add('apx');
  if (k === 'c172') f.innerHTML = '<div class="box"><span class="tag">KAP 140</span><span class="lcd" id="kap-lcd"></span>' +
    pb('ap', 'AP', 'AP : engage le pilote automatique (ROL + VS)') + pb('hdg', 'HDG', 'HDG : suit le repère de cap du conservateur') + pb('nav', 'NAV', 'NAV : suit la route (VOR / GPS)') +
    pb('apr', 'APR', 'APR : approche (axe de l\'ILS ou du VOR)') + pb('rev', 'REV', 'REV : axe arrière du localizer') + pb('alt', 'ALT', 'ALT : maintien de l\'altitude actuelle') +
    pb('up', 'UP', 'UP : taux de montée +100 ft/min (ou +20 ft en ALT)') + pb('dn', 'DN', 'DN : taux de descente −100 ft/min (ou −20 ft en ALT)') +
    pb('arm', 'ARM', 'ARM : capture de l\'altitude affichée') + pb('baro', 'BARO', 'BARO : affiche le calage altimétrique') +
    knob('f-alt', 'ALT SEL', 'alt-', 'alt+') + knob('f-hdg', 'HDG BUG', 'hdg-', 'hdg+') + '</div>';
  else f.innerHTML = '<div class="box"><span class="tag">PRO LINE 4 · FGC</span>' + knob('f-hdg', 'HDG', 'hdg-', 'hdg+') +
    pb('hdg', 'HDG', 'HDG : cap sélectionné') + pb('nav', 'NAV', 'NAV : navigation (plan de vol)') + pb('apr', 'APR', 'APR : approche (LOC + G/S)') + pb('bc', 'BC', 'BC : axe arrière du localizer') +
    pb('half', '1/2 BANK', '1/2 BANK : inclinaison limitée à la moitié') + knob('f-alt', 'ALT SEL', 'alt-', 'alt+') + pb('alt', 'ALT', 'ALT : maintien d\'altitude') +
    knob('f-vs', 'VS', 'vs-', 'vs+') + pb('vs', 'VS', 'VS : vitesse verticale') + pb('spd', 'SPD', 'SPD : montée ou descente vers l\'altitude affichée à vitesse tenue') +
    pb('yd', 'YD', 'YD : amortisseur de lacet') + pb('ap', 'AP', 'AP : engage le pilote automatique (touche A)') +
    '<button class="disc" data-x="disc" title="AP/YD DISC : désengagement">AP/YD DISC</button><span class="tag">pas d\'automanette</span></div>';
  f.querySelectorAll('[data-x]').forEach(function(b){ b.onclick = function(){ cmd(b.dataset.x); }; });
  sync(); }
function air(){ return !S.onGround; }
function cmd(c){
  if (/^(alt|hdg|vs)[+-]$/.test(c)) { fcuCmd(c); if (c.charAt(0) === 'v' && X.vert !== 'VS') X.vert = 'VS'; return sync(); }
  if (c === 'ap') { if (!air()) { flash('AP : en vol seulement', 'am'); return; } AP.on = !AP.on;
    if (AP.on) { AP.lat = 'HDG'; X.lat = 'ROL'; AP.hdg = Math.round(wrap360(S.psi * R2D)); var vs = Math.round(S.vu / FT * 60 / 100) * 100; X.vert = 'VS'; AP.vs = Math.max(400, Math.abs(vs)); AP.alt = vs >= 0 ? Math.max(AP.alt, Math.round(S.alt / FT / 100) * 100 + 500) : Math.min(AP.alt, Math.round(S.alt / FT / 100) * 100 - 500); }
    flash(AP.on ? 'AP engagé : ROL, VS ' + (AP.vs || 0) + ' ft/min' : 'AP désengagé', 'am'); }
  else if (c === 'disc') { AP.on = false; AP.bc = false; SYS.yd = false; flash('AP/YD DISC : pilote automatique et amortisseur de lacet désengagés', 'red'); }
  else if (c === 'hdg') { AP.lat = 'HDG'; X.lat = 'HDG'; }
  else if (c === 'nav') { if (!window.FPLN || !FPLN.pts || FPLN.pts.length < 2) { flash('NAV : pas de route active', 'am'); return; } AP.lat = 'NAV'; X.lat = 'NAV'; }
  else if (c === 'apr' || c === 'rev' || c === 'bc') { var was = AP.appr && ((c === 'apr') === !AP.bc); if (was) { AP.appr = false; AP.bc = false; } else { AP.appr = true; AP.bc = c !== 'apr'; AP.gsCap = false; SYS.loc = true; }
    X.lat = AP.appr ? (c === 'apr' ? 'APR' : c.toUpperCase()) : 'HDG'; if (AP.bc) flash((c === 'rev' ? 'REV' : 'BC') + ' : axe arrière du localizer, pas d\'alignement de descente (descente en VS ou ALT)', 'am'); }
  else if (c === 'alt') { AP.alt = Math.round(S.alt / FT / 20) * 20; AP.althold = true; X.vert = 'ALT'; X.arm = false; }
  else if (c === 'vs') { X.vert = 'VS'; AP.althold = false; if (!AP.vs) AP.vs = 1000; }
  else if (c === 'up' || c === 'dn') { var s2 = c === 'up' ? 1 : -1; if (X.vert === 'ALT') AP.alt += 20 * s2; else { X.vert = 'VS'; var tv = (AP.alt > S.alt / FT ? 1 : -1) * (AP.vs || 500) + s2 * 100; AP.vs = Math.max(100, Math.abs(tv)); if (tv * (AP.alt - S.alt / FT) < 0) AP.alt = Math.round(S.alt / FT / 100) * 100 + Math.sign(tv) * 1000; } }
  else if (c === 'arm') { X.arm = !X.arm; flash(X.arm ? 'ARM : capture de ' + AP.alt + ' ft armée' : 'ARM désarmé', 'am'); }
  else if (c === 'baro') { flash('BARO : calage ' + (SYS.baroL || 1013) + ' hPa (' + ((SYS.baroL || 1013) / 33.8639).toFixed(2) + ' inHg)', 'am'); }
  else if (c === 'spd') { X.vert = 'SPD'; AP.althold = false; AP.vs = AP.alt > S.alt / FT ? 1500 : 2000; X.spd = Math.round(casFromTas(S.V, S.alt) / KT); }
  else if (c === 'half') { SYS.halfBank = !SYS.halfBank; flash(SYS.halfBank ? '1/2 BANK : inclinaison limitée à 12,5°' : '1/2 BANK coupé : inclinaison jusqu\'à 25°', 'am'); }
  else if (c === 'yd') { SYS.yd = !SYS.yd; if (SYS.yd) DR.a = DR.v = 0; }
  try { fcuSync(); } catch (e) {} sync(); }
function sync(){ try {
  var f = $('fcu'); if (!f || !f.classList.contains('apx')) return;
  if (X.arm && Math.abs(AP.alt - S.alt / FT) < 100 && air()) { X.vert = 'ALT'; X.arm = false; AP.althold = true; }
  if (X.vert === 'SPD' && Math.abs(AP.alt - S.alt / FT) < 150) { X.vert = 'ALT'; AP.althold = true; }
  var on = { ap: AP.on, hdg: AP.on && AP.lat === 'HDG' && X.lat === 'HDG', nav: AP.on && AP.lat === 'NAV', apr: !!AP.appr && X.lat === 'APR', rev: !!AP.appr && X.lat === 'REV', bc: !!AP.appr && X.lat === 'BC',
    alt: X.vert === 'ALT', vs: X.vert === 'VS', spd: X.vert === 'SPD', arm: !!X.arm, half: !!SYS.halfBank, yd: !!SYS.yd, up: false, dn: false, baro: false };
  f.querySelectorAll('[data-x]').forEach(function(b){ if (b.dataset.x in on) b.classList.toggle('on', !!on[b.dataset.x]); });
  var l = document.getElementById('kap-lcd'); if (l) l.textContent = AP.on ? ((X.lat === 'ROL' || !X.lat ? 'ROL' : X.lat) + ' ' + (X.vert === 'ALT' ? 'ALT' : 'VS ' + (AP.alt >= S.alt / FT ? '+' : '−') + (AP.vs || 0)) + (X.arm ? ' ARM' : '') + ' · ' + AP.alt + ' FT') : 'AP OFF · ALT SEL ' + AP.alt + ' FT';
} catch (e) {} }
setInterval(function(){ try { var f = $('fcu'); if (typeof ACK !== 'undefined' && (ACK === 'c172' || ACK === 'lj60') && f && !f.classList.contains('apx') && MI) build(ACK); } catch (e) {} sync(); }, 500);   // aussi si un autre module a reconstruit le panneau
var b0 = buildFCU; buildFCU = function(){ if (typeof ACK !== 'undefined' && (ACK === 'c172' || ACK === 'lj60')) return build(ACK); var f = $('fcu'); if (f) f.classList.remove('apx'); return b0.apply(this, arguments); };
var fs0 = fcuSync; fcuSync = function(){ var r = fs0.apply(this, arguments); sync(); return r; };
/* roulis hollandais du Learjet 60 sans amortisseur de lacet : oscillateur lacet-roulis (période ≈ 3,5 s, amortissement 0,05 sans YD,
   0,6 avec), excité par la turbulence et les coups de manche ; il s'ajoute au roulis et au cap [ESTIMÉ] */
var DR = { a: 0, v: 0, lastRin: 0 };
window.__PS_DUTCH__ = function(st, dt, a){
  if (ACK !== 'lj60' || st.onGround || st.V < 40) { DR.a = DR.v = 0; return; }
  var w = 2 * Math.PI / 3.5, z = SYS.yd ? 0.6 : 0.05, turb = (typeof WXR !== 'undefined' && WXR.turb) || 0, f = (Math.random() - 0.5) * (0.4 + turb * 4) * D2R;
  var rin = (typeof IN !== 'undefined' && IN.roll) || 0; f += (rin - DR.lastRin) * 6 * D2R; DR.lastRin = rin;
  DR.v += (-w * w * DR.a - 2 * z * w * DR.v) * dt + f; DR.a += DR.v * dt; DR.a = Math.max(-8 * D2R, Math.min(8 * D2R, DR.a));
  st.ph += DR.v * dt * 0.8; st.psi += DR.a * 0.35 * dt; };
X.DR = DR;
X.cmd = cmd; X.build = build;
try { if (typeof ACK !== 'undefined' && (ACK === 'c172' || ACK === 'lj60')) build(ACK); } catch (e) {}
})();`;
