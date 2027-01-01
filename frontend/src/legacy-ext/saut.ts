/** SAUT D'ÉTAPE COHÉRENT (auteur, 26/12/2026 16:11 : « il ne faut pas que l'avion soit placé réservoir vide ou insuffisamment rempli »).
 *  Le moteur sait sauter à une étape (JUMP) ; il laissait trois états faux :
 *   1. carburant : toujours le plein du départ, même à l'atterrissage (appareil trop lourd, vitesse d'approche fausse) ;
 *   2. moteurs déjà en marche à l'étape « Démarrage » (rien à faire) et, sur le Cessna, dès l'embarquement ;
 *   3. moteurs encore en marche après l'étape d'arrêt, pendant le débarquement.
 *  Règle : à l'étape k, l'appareil a le carburant du bilan moins ce que les étapes précédentes ont consommé, jamais moins que la réserve ;
 *  un moteur tourne si son étape de démarrage est passée et si l'étape d'arrêt ne l'est pas. Parts de la consommation [ESTIMÉ].
 *  Le remplissage des réservoirs lui-même n'est pas une étape du pilote : il est fait avant, d'après le bilan carburant. */
export const SAUT_EXT = String.raw`(function(){
if (window.__PS_SAUT__ || !window.JUMP || typeof goStep !== 'function' || typeof WB === 'undefined') return;
var Q = window.__PS_SAUT__ = { k: null, n: 0, err: '' }, FROID = {}, CLES = ['master1', 'master2', 'engMode', 'bat1', 'alt1', 'avion', 'mix', 'mags', 'fuelSel'];
/* devis proposés au départ, remis dans les limites (contrôle du 26/12/2026) : A330 trop lourd de 1,8 t avec 10 t de fret ; H125 centré trop en arrière car le pilote et le passager avant étaient comptés sur la banquette. Bras H125 [ESTIMÉ] : places avant 1,55 m, banquette 2,54 m, moyenne pour 2 personnes devant et 3 derrière.
   Nombre de passagers : le même sur le devis, le manifeste, le plan de vol et dans la cabine (150 au lieu de 132 sur l'A320, 6 au lieu de 10 sur le S-76, 3 au lieu de 4 sur le H125, 1 au lieu de 2 sur le R44). */
WB.a320.pax = 132; WB.s76.pax = 10; WB.h125.pax = 4; WB.r44.pax = 2;
WB.a330.cargo = 8000; WB.h125.dowArm = 3.58; WB.h125.fuelArm = 3.475; WB.h125.zones = [['Cabine (2 places avant, banquette)', 2.17, 1], ['Coffres latéraux', 3.2, 1]];
var tt = function(s){ return s.ph + ' | ' + s.t; }, DEM = /^Mise en route \| .*(Démarrage|Mise en route du moteur)/i, ARR = /arrêt des moteurs|Arrêt du moteur|Arrêt et sécurisation|Arrêt \(POH\)|^Atterrissage \| .*arrêt$/i;
/* part de la consommation prévue déjà brûlée quand l'étape commence */
function part(k){ var s = GD.steps[k], T = tt(s), L = GD.steps, dec = L.findIndex(function(x){ return /takeoff/i.test(x.fly || '') || /^Décollage \|/.test(x.ph + ' | '); }), pos = L.findIndex(function(x){ return /^(land|hLand)$/.test(x.fly || '') || x.ph === 'Atterrissage' || x.ph === 'Appontage'; });
  if (dec < 0 || k <= dec) return 0; if (pos >= 0 && k > pos) return 1; if (k === pos) return s.fly === 'hLand' ? 0.95 : 0.985; if (s.fly === 'climb') return L.findIndex(function(x){ return x.fly === 'climb'; }) === k ? 0.02 : 0.06; if (s.fly === 'cruise') return 0.5; if (s.fly === 'hCruise') return 0.4; if (s.fly === 'descent') return 0.92; if (s.fly === 'approach') return 0.965;
  return 0.98 * (k - dec) / Math.max(1, pos - dec); }
function carburant(k){ var w = WB[ACK], base = LS.short ? LS.need : LS.block; if (!w || !(base > 0)) return null; var L = GD.steps, iD = L.findIndex(function(x){ return DEM.test(tt(x)); }), iT = L.findIndex(function(x){ return /takeoff/i.test(x.fly || '') || x.ph === 'Décollage'; }), sol = k <= iD ? 0 : k >= iT ? w.taxi : w.taxi * 0.3; return Math.max(base - sol - (LS.trip || 0) * part(k), w.res30 || 0); }
function refaire(a, b){ for (var i = a; i < b; i++) (GD.steps[i].items || []).forEach(function(it){ try { if (!it[1]() && typeof it[2] === 'function') it[2](); } catch (e) {} }); }
/* commandes en accord avec les moteurs : sinon le modèle coupe aussitôt un moteur dont le robinet ou le contact est fermé */
function commandes(m, k, der){ if (!MI.full) return; [0, 1].forEach(function(i){ var n = i + 1; if (AL()) { if (m[i]) SYS['master' + n] = true; }
    else if (ACK === 'lj60') { if (m[i]) SYS['thr' + n] = 'IDLE'; } else if (ACK === 's76') { if (m[i]) { SYS['fsv' + n] = 'OPEN'; if (SYS['ecl' + n] === 'OFF') SYS['ecl' + n] = 'FLY'; } } });
  if (AL() && k > der) SYS.engMode = 'NORM'; if (ACK === 'h125' && m[0]) { SYS.fuelSO = 'OPEN'; if (k > der) SYS.twist = 'FLIGHT'; }
  if (ACK === 'r44' && m[0]) { SYS.mix = 'RICH'; SYS.ign = 'BOTH'; SYS.fuelValve = 'ON'; if (k > der + 1) SYS.clutch = 'ENGAGE'; } if (ACK === 'c172' && m[0]) { SYS.mix = 'RICH'; SYS.mags = 'BOTH'; SYS.fuelSel = 'BOTH'; } }
/* Rafale : le moteur ne savait pas placer cet avion ; il restait posé sur la piste, train rentré, pendant tout le circuit. Positions types [SIMULÉ]. */
function placeRafale(k){ var R = window.__PS_RAFALE__, s = GD.steps[k], L = GD.steps, dec = L.findIndex(function(x){ return x.ph === 'Décollage'; }), pa = MI.dest === 'PA91', fin = k === L.length - 1; if (!R || !R.P25) return;
  if (dec >= 0 && k < dec) return; var r = rwStart('LFRJ', '25'), el = r.elev != null ? r.elev : APTS.LFRJ.elev || 0, D = Math.PI / 180, st = MI.start();
  function met(p, alt, kt, hdg, o){ o = o || {}; Object.assign(S, { lat: p[0], lon: p[1], alt: alt, V: tasFromCas(kt * KT, alt), psi: hdg * D, onGround: false, gam: (o.gam || 0) * D, th: (o.th == null ? 5 : o.th) * D, ph: 0, gear: !!o.gear, flap: 0, thr: o.thr == null ? 0.4 : o.thr, pbrake: false, brake: false, eng: [true, true], n2: [1, 1] }); AP.on = false; AP.gamHold = S.gam; }
  function sol(p, alt, hdg, frein){ Object.assign(S, { lat: p[0], lon: p[1], alt: alt, V: 0, psi: hdg * D, onGround: true, gam: 0, th: 0, ph: 0, gear: true, flap: 0, thr: 0.04, pbrake: frein, brake: false, eng: [true, true], n2: [1, 1] }); AP.on = false; }
  var ft = function(x){ return el + x * FT; }, mer = R.PA.deck, lt = {}, fig = /^Figure (\d)$/.exec(s.ph), P25_ = function(x){ return R.P25(x, 0); }, haut = { 'Montée': [6000, 330, 12], 'Instruments': [14000, 330, 12], 'Couches': [30000, 290, 10], 'Stabilisation': [47000, 240, 3], 'Observation': [50000, 235, 0], 'Descente': [49000, 235, -3], 'Retour': [25000, 330, -4] }[s.ph];
  if (k > dec) { lt = { thr: 1, pc: 1, air: 1 }; } if (k > dec + 1) { lt.gup = lt.h1000 = lt.h500 = 1; } R.lt = R.lt || {}; Object.keys(R.lt).forEach(function(x){ delete R.lt[x]; });
  if (fin) { if (pa) { var a = R.approach(-125 / 1852); sol([a.lat, a.lon], mer, a.hdg, true); R.done = true; } else sol(R.P25(1700, 0), el, r.hdg, true); S.eng = [false, false]; S.n2 = [0, 0]; S.thr = 0; lt.vda = lt.near = lt.far = lt.td = lt.stop = lt.trap = lt.palier = 1; }
  else if (k === dec) { sol([st.lat, st.lon], st.elev != null ? st.elev : el, st.hdg, !MI.cat); }
  else if (haut) { var q = R.P25(12000, 0); met(q, haut[0] * FT, haut[1], haut[2] < 0 ? wrap360(r.hdg + 180) : r.hdg, { gam: haut[2], th: haut[2] + 4, thr: haut[2] > 0 ? 1 : 0.5 }); [['fl100', 10], ['fl250', 25], ['fl360', 36.1], ['fl490', 49]].forEach(function(z){ if (haut[0] / 1000 > z[1] || haut[2] < 0) lt[z[0]] = 1; }); if (haut[2] < 0) lt.palier = 1; if (s.ph === 'Retour') lt.d300 = 1; }
  else if (s.ph === 'Après décollage') { if (MI.cat) met(R.fromLoc(8, -1400), mer + 150, 190, R.PA.hdg, { gam: 5, th: 10, gear: true, thr: 0.667 }); else met(R.P25(3200, 0), ft(400), 190, r.hdg, { gam: 5, th: 10, gear: true, thr: 0.667 }); }
  else if (/Circuit d.appontage/.test(s.t)) met(R.fromLoc(8, -2600), 200, 250, R.PA.hdg, { thr: 0.45 });
  else if (s.ph === 'Circuit') met(R.P25(4500, 0), ft(1300), 250, r.hdg, { thr: 0.45 });
  else if (fig) { var N = +fig[1], F = { 1: [P25_(400), 600, 200, 10, 1], 2: [P25_(-6500), 1100, 380, 0, 0.9], 3: [P25_(0), 1200, 360, 0, 0.8], 4: [P25_(-5500), 800, 165, 0, 0.45] }[N]; if (F) { met(F[0], ft(F[1]), F[2], r.hdg, { gam: F[3], th: F[3] + 4, thr: F[4], gear: N === 4 }); lt.gup = 1; } }
  else if (s.ph === 'Transit') { var z = pa ? [R.PA.lat, R.PA.lon] : [r.lat, r.lon]; met([(st.lat + z[0]) / 2, (st.lon + z[1]) / 2], 3000 * FT, 350, brg(st.lat, st.lon, z[0], z[1]), { thr: 0.5, th: 3 }); }
  else if (s.ph === 'Approche') { lt.vda = lt.near = lt.far = 1; lt.palier = lt.d300 = lt.d50 = 1; if (pa) { var b = R.approach(4); met([b.lat, b.lon], b.alt, 165, b.hdg, { gam: -1 }); } else met(R.P25(-8000, 0), ft(1400), 165, r.hdg, { gam: -1 }); }
  else if (s.ph === 'Appontage') { var c = R.approach(1.5); met([c.lat, c.lon], c.alt, 128, c.hdg, { gear: true, gam: -3.5, th: 12.5, thr: 0.22 }); if (R.setHook) R.setHook(true); R.done = false; lt.far = lt.near = 1; }
  else if (s.ph === 'Atterrissage') { met(R.P25(-3200, 0), el + 3500 * Math.tan(3 * D), 140, r.hdg, { gear: true, gam: -3, th: 10, thr: 0.24 }); lt.vda = lt.near = 1; lt.palier = lt.d300 = lt.d50 = 1; }
  if (MI.rsd) { var nf = fig ? +fig[1] : k > dec ? 5 : 0; R.rsd = { tour: 0, psi: null, cabre: nf > 1, rapide: nf > 2, vire: nf > 3, lent: nf > 4 }; }
  Object.keys(lt).forEach(function(x){ R.lt[x] = true; });
  setTimeout(function(){ var P = R.ap; if (!P || !P.on || !P.W) return; P.t = 0; if (fin) P.ph = 'done'; else if (/^(Appontage|Atterrissage)$/.test(s.ph)) P.ph = 'final'; else if (s.ph === 'Approche') { P.ph = 'nav'; P.i = P.W.length - 1; } else if (fig) { P.ph = 'rsd'; P.k = [0, 0, 4, 6, 10][+fig[1]]; P.dit = P.deb = P.gMin = null; } else if (haut) P.ph = haut[2] > 0 ? 'montee' : haut[2] === 0 ? 'palier' : 'desc'; else if (k > dec) { P.ph = MI.montee ? 'montee' : 'nav'; P.i = 0; } }, 60);
  try { if (typeof patchUpdate === 'function') patchUpdate(S.lat, S.lon); } catch (e) {} }
function remettre(k){ var L = GD.steps, D = [], A = -1; L.forEach(function(s, i){ if (DEM.test(tt(s))) D.push(i); if (A < 0 && ARR.test(tt(s))) A = i; });
  var deux = D.length > 1, der = D[D.length - 1], f; if (ACK === 'rafale') placeRafale(k); f = carburant(k); if (f != null) { S.fuel = f; S.mass = (LS.zfw || WB[ACK].dow + 600) + f; }
  if (D.length && k <= der) { var m = [false, false]; if (deux && k > D[0]) m[/moteur 2|droit/i.test(L[D[0]].t) ? 1 : 0] = true; CLES.forEach(function(c){ if (c in FROID) SYS[c] = FROID[c]; }); GD.primed = false; S.eng = [false, false]; S.n2 = [0, 0]; if (A2()) S.nr = 0; refaire(0, k); commandes(m, k, der); S.eng = m; S.n2 = [m[0] ? 1 : 0, m[1] ? 1 : 0]; if (A2()) S.nr = 0; }
  else if (D.length && (A < 0 || k <= A)) { var t = [true, !!(A_tw())]; commandes(t, k, der); S.eng = t; S.n2 = [1, t[1] ? 1 : 0]; }
  if (A >= 0 && k > A) { S.eng = [false, false]; S.n2 = [0, 0]; if (A2()) S.nr = 0; S.thr = 0; CLES.slice(0, 3).forEach(function(c){ if (c in FROID) SYS[c] = FROID[c]; }); if (ACK === 'c172') { SYS.mix = FROID.mix; SYS.mags = FROID.mags; } refaire(A, k); S.eng = [false, false]; S.n2 = [0, 0]; }
  var deb = L.findIndex(function(s){ return s.emb === 'deb'; }); if (deb >= 0 && k > deb && window.__PS_EMB__) __PS_EMB__.E.debDone = true;
  if (L[k].fly === 'land' && A_fw() && ACK !== 'c172' && typeof vlsNow === 'function') { var v = vlsNow(S.mass) + 5; S.V = tasFromCas(v * KT, S.alt); AP.spd = v; }
  if (MI.full && (!S.onGround || (D.length && k > der))) { if (AL()) SYS.ir1 = SYS.ir2 = SYS.ir3 = 'NAV'; else if (ACK === 'lj60') SYS.ir1 = 'ON'; SYS.irAl = 1; }   /* saut en vol : les centrales sont alignées depuis le parking ; sans cela l'écran de pilotage affichait « ATT » en rouge pendant l'alignement (vu sur A320 et 777, 28/12/2026) */
  try { pedSync(); ovhSync(); renderGuide(); } catch (e) {} }
function A_tw(){ return A.twin || AL() || ACK === 'lj60'; }
function A2(){ return A.kind === 'rw'; } function A_fw(){ return A.kind === 'fw'; }
var _g = goStep; goStep = function(i){ if (i === 0) { FROID = {}; CLES.forEach(function(c){ if (c in SYS) FROID[c] = SYS[c]; }); } var r = _g.apply(this, arguments); if (Q.k != null && i === Q.k && GD.on) { Q.k = null; try { remettre(i); Q.n++; } catch (e) { Q.err = String(e); } } return r; };
var _j = window.JUMP; window.JUMP = window.DIRECT = function(k, then){ if (GD.on && GD.steps.length && k !== GD.i) Q.k = Math.max(0, Math.min(GD.steps.length - 1, k)); return _j(k, then); };
Q.part = part; Q.carburant = carburant; Q.dem = DEM.source; Q.arr = ARR.source;
if (typeof GD !== 'undefined' && GD.on && GD.i === 0) CLES.forEach(function(c){ if (c in SYS) FROID[c] = SYS[c]; });
/* L'ÉTAPE ET L'AVION TOUJOURS D'ACCORD (auteur, 29/12/2026 21:52, capture : étape 4 « Tour avion », à pied, avec l'avion à 35 000 ft).
   CAUSE : plusieurs boutons (bandeau d'étapes, vérifications, reprise) changeaient le numéro d'étape sans déplacer l'avion. Désormais, une étape au sol ouverte en vol, ou une étape de vol ouverte au sol,
   passe par le saut d'étape, qui replace l'avion, l'heure et le carburant. Contrôle permanent, quelle que soit l'origine du changement. */
var SOL = /^(Préparation|Au sol, à pied|Cockpit|Cabine|Mise en route|Repoussage|Roulage|Point d'arrêt|Avant le vol|Dossier|Arrêt|Parking)/, VOL = /^(climb|cruise|descent|approach|hCruise)$/, mal = 0;
Q.accord = function(){ try { if (!GD.on || !GD.steps[GD.i] || typeof MI === 'undefined' || !MI || typeof crashed !== 'undefined' && crashed || $('menu').hidden === false || window.EXAM && EXAM.on || window.SCNG && SCNG.on || ACK === 'rafale') return true; var s = GD.steps[GD.i], h = (S.alt - elevAt(S.lat, S.lon)) / FT; if (SOL.test(s.ph || '') && !S.onGround && h > 200) return false; if (VOL.test(s.fly || '') && S.onGround && (S.V || 0) < 5 && s.ph !== 'Décollage' && GD.i > 0 && !Q.vole) return false; return true; } catch (e) { return true; } };
setInterval(function(){ if (Q.accord()) { mal = 0; return; } if (++mal < 3) return; mal = 0; Q.accords = (Q.accords || 0) + 1; try { if (window.RT) RT.jumpOK = true; J9(GD.i); flash('L\'avion est replacé pour l\'étape ' + (GD.i + 1) + ' : ' + GD.steps[GD.i].t, 'am'); } catch (e) { Q.err = String(e); } }, 400);
function J9(k){ /* même numéro : le saut ne faisait rien ; on repart de l'étape voisine */ var bas = !S.onGround; GD.i = bas ? Math.min(GD.steps.length - 1, k + 1) : Math.max(0, k - 1); window.JUMP(k, 'guide'); }
})();`;
