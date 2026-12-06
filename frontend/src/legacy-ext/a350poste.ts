/** A350 : poste conforme à l'A350, et non plus copié de l'A320 (règle de l'auteur du 06/12/2026 : « LE COCKPIT D'UN AVION DOIT ÊTRE
 *  CONFORME AU MODÈLE : A350 = COCKPIT A350, A320 = COCKPIT A320 »). Sources : documentation publique Airbus A350 (présentations
 *  du poste, Leeham News 2015) ; disposition et intitulés [ESTIMÉ] tant qu'une source constructeur détaillée n'est pas fournie.
 *  Différences appliquées par rapport à l'A320 :
 *  - commandes de vol : 3 PRIM et 3 SEC (pas d'ELAC ni de FAC) ; la loi se dégrade seulement si les 3 PRIM sont coupés ;
 *  - hydraulique : 2 circuits seulement, VERT (moteur 1, pompes A et B) et JAUNE (moteur 2, pompes A et B), une pompe électrique
 *    par circuit ; pas de circuit bleu ni de PTU ; page HYD de l'écran système à deux circuits ;
 *  - électricité : 4 génératrices à fréquence variable (GEN 1A, 1B, 2A, 2B), batteries BAT 1, BAT 2, BAT EMER et APU BAT, prises
 *    de parc EXT A et EXT B ; pas d'IDG ; un côté reste alimenté tant qu'une de ses deux génératrices marche ;
 *  - carburant sans MODE SEL ; consignes NO MOBILE ; pas de N1 MODE ;
 *  - au pédestal, le MFD (écran multifonction) et le KCCU (clavier et boule de commande) remplacent le MCDU : onglets FMS,
 *    ATCCOM, SURV, FCU BKUP et touches DIR, PERF, INIT, NAVAID, F-PLN, DEST, SEC INDEX, FUEL&LOAD, POSITION, DATA, MAILBOX.
 *  Les fonctions restent celles du simulateur (mêmes pages FMS derrière les nouveaux intitulés). */
export const A350_EXT = String.raw`(function(){
if (window.__PS_A350__ || typeof buildA320 !== 'function' || typeof P320 === 'undefined') return;
var Z = window.__PS_A350__ = {};
var O = P320.ovh;
var OVH350 = { t: 'Panneau plafond (A350)', cols: [
  [O.cols[0][0],
   ['FLT CTL', [['prim1', 'PRIM 1', 'pb'], ['sec1', 'SEC 1', 'pb']]],
   O.cols[0][2], O.cols[0][3], O.cols[0][4], O.cols[0][5], O.cols[0][6], O.cols[0][7], O.cols[0][8]],
  [O.cols[1][0],
   ['HYD', [['g1a', 'ENG 1 PUMP A (VERT)', 'pb'], ['g1b', 'ENG 1 PUMP B (VERT)', 'pb'], ['hydGe', 'G ELEC PUMP', 'pb', { u: 'FAULT', d: 'ON' }], ['hydYe', 'Y ELEC PUMP', 'pb', { u: 'FAULT', d: 'ON' }],
     ['y2a', 'ENG 2 PUMP A (JAUNE)', 'pb'], ['y2b', 'ENG 2 PUMP B (JAUNE)', 'pb'], ['ratManH', 'RAT MAN ON', 'mom']]],
   ['FUEL', [['fpL1', 'L PUMP 1', 'pb'], ['fpL2', 'L PUMP 2', 'pb'], ['fpC1', 'CTR TK L', 'pb'], ['fpC2', 'CTR TK R', 'pb'], ['xfeed', 'X FEED', 'pb', { u: 'OPEN', d: 'ON' }], ['fpR1', 'R PUMP 1', 'pb'], ['fpR2', 'R PUMP 2', 'pb']]],
   ['ELEC', [['batV1', 'BAT 1', 'disp'], ['batV2', 'BAT 2', 'disp'], ['bat1', 'BAT 1', 'pb'], ['batEmer', 'BAT EMER', 'pb'], ['bat2', 'BAT 2', 'pb'], ['batApu', 'APU BAT', 'pb'],
     ['g1A', 'GEN 1A', 'pb'], ['g1B', 'GEN 1B', 'pb'], ['apuGen', 'APU GEN', 'pb'], ['btie', 'BUS TIE', 'pb', { u: '', d: 'OFF' }], ['g2A', 'GEN 2A', 'pb'], ['g2B', 'GEN 2B', 'pb'],
     ['extPwr', 'EXT A', 'pb', { u: 'AVAIL', d: 'ON' }], ['extB', 'EXT B', 'pb', { u: 'AVAIL', d: 'ON' }], ['galy', 'GALY & CAB', 'pb'], ['comml', 'COMMERCIAL', 'pb']]],
   O.cols[1][4]],
  [O.cols[2][0], O.cols[2][1], O.cols[2][2], O.cols[2][3],
   ['SIGNS', [['belts', 'SEAT BELTS', 'sel', ['OFF', 'ON']], ['nosmk', 'NO MOBILE', 'sel', ['OFF', 'AUTO', 'ON']], ['emer', 'EMER EXIT LT', 'sel', ['OFF', 'ARM', 'ON']]]],
   O.cols[2][5]],
  [['FLT CTL', [['prim2', 'PRIM 2', 'pb'], ['prim3', 'PRIM 3', 'pb'], ['sec2', 'SEC 2', 'pb'], ['sec3', 'SEC 3', 'pb']]],
   O.cols[3][1], O.cols[3][2], O.cols[3][3],
   ['ENG', [['ms1', 'MAN START 1', 'pb', { u: '', d: 'ON' }], ['ms2', 'MAN START 2', 'pb', { u: '', d: 'ON' }]]],
   ['MAINTENANCE', [['fadecG1', 'FADEC GND PWR 1', 'pb', { u: '', d: 'ON' }], ['fadecG2', 'FADEC GND PWR 2', 'pb', { u: '', d: 'ON' }], ['apuAutoEx', 'APU AUTO EXTING', 'mom'], ['hydLeak', 'HYD LEAK MEAS', 'pb', { u: '', d: 'ON' }]]],
   O.cols[3][6]]
]};
var KEY = { 'DIR': 'DIR', 'PROG': 'POSITION', 'PERF': 'PERF', 'INIT': 'INIT', 'DATA': 'DATA', 'F-PLN': 'F-PLN', 'RAD NAV': 'NAVAID', 'FUEL PRED': 'FUEL&LOAD', 'SEC F-PLN': 'SEC INDEX', 'ATC COMM': 'ATCCOM', 'MCDU MENU': 'MAILBOX', 'AIRPORT': 'DEST' };
var css = document.createElement('style');
css.textContent = '.a350mfd .mcdu{border-color:#3a4652}.a350mfd .mtabs{display:flex;gap:3px;margin:0 0 4px}.a350mfd .mtabs span{flex:1;text-align:center;font:700 10px Inter,sans-serif;background:#1b2733;color:#8fd3ff;border-radius:4px 4px 0 0;padding:3px 0}.a350mfd .mtabs span.on{background:#2a3d50;color:#fff}' +
  '.a350mfd .mfk button{background:#2b333b}.a350mfd .kccu{font:700 10px Inter,sans-serif;color:#9fb3c4;text-align:center;margin:4px 0;letter-spacing:.08em}';
document.head.appendChild(css);
var b0 = buildA320;
buildA320 = function(){
  if (ACK !== 'a350') return b0.apply(this, arguments);
  init(); var keep = P320.ovh; P320.ovh = OVH350; var r; try { r = b0.apply(this, arguments); } finally { P320.ovh = keep; }
  try { mfd(); } catch (e) {}
  return r; };
function mfd(){
  document.querySelectorAll('.mcdu').forEach(function(m){ if (m.parentNode.classList.contains('a350mfd')) return; m.parentNode.classList.add('a350mfd');
    var t = document.createElement('div'); t.className = 'mtabs'; t.innerHTML = '<span class="on">FMS</span><span>ATCCOM</span><span>SURV</span><span>FCU BKUP</span>'; m.insertBefore(t, m.firstChild);
    m.querySelectorAll('.mfk [data-mk]').forEach(function(b){ var k = b.dataset.mk; if (KEY[k]) { b.textContent = KEY[k]; b.title = 'KCCU : ' + KEY[k]; } });
    var kb = m.querySelector('.mkb'); if (kb) { var lab = document.createElement('div'); lab.className = 'kccu'; lab.textContent = 'KCCU · CLAVIER ET BOULE DE COMMANDE'; kb.parentNode.insertBefore(lab, kb); } });
  document.querySelectorAll('.sec h4').forEach(function(h){ if (/^MCDU/.test(h.textContent)) h.textContent = h.textContent.replace(/^MCDU/, 'MFD · KCCU'); }); }
function init(){ if (Z.inited === MI) return; Z.inited = MI;
  var d = function(k, v){ if (SYS[k] === undefined) SYS[k] = !!v; };   // valeurs de départ : celles des commandes équivalentes de l'A320
  d('g1A', SYS.gen1); d('g1B', SYS.gen1); d('g2A', SYS.gen2); d('g2B', SYS.gen2); d('g1a', SYS.hydG); d('g1b', SYS.hydG); d('y2a', SYS.hydY); d('y2b', SYS.hydY);
  d('hydGe', false); d('prim1', SYS.elac1); d('prim2', SYS.elac2); d('prim3', SYS.elac2); d('batEmer', SYS.bat1); d('batApu', SYS.bat1); d('extB', false); }
/* correspondance avec les systèmes simulés (communs Airbus) : à chaque instant */
setInterval(function(){ if (typeof ACK === 'undefined' || ACK !== 'a350' || typeof SYS === 'undefined') return; try { init();
  /* convention du poste « sombre » : true = voyant OFF allumé (commande coupée), false = normal */
  SYS.gen1 = !!(SYS.g1A && SYS.g1B); SYS.gen2 = !!(SYS.g2A && SYS.g2B); SYS.idg1 = SYS.idg2 = false;
  SYS.hydG = !!(SYS.g1a && SYS.g1b && !SYS.hydGe); SYS.hydY = !!(SYS.y2a && SYS.y2b && !SYS.hydYe); SYS.hydB = false; SYS.ptu = false; SYS.blueOvrd = false;
  SYS.elac1 = !!SYS.prim1; SYS.elac2 = !!(SYS.prim2 && SYS.prim3); SYS.fac1 = SYS.fac2 = !!(SYS.prim1 && SYS.prim2 && SYS.prim3); SYS.n1mode = false;
  if (document.querySelector('.mcdu') && !document.querySelector('.a350mfd')) mfd(); } catch (e) {} }, 300);
Z.OVH = OVH350;
})();`;
