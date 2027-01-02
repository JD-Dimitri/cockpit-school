/** Tous les outils des petits appareils (demande de l'auteur du 06/12/2026 : « AJOUTER TOUS LES OUTILS. DÉCIDE POUR MOI »).
 *  Learjet 60, Cessna 172P, H125, R44 et S-76 : commandes réelles qui manquaient au plafonnier, au pédestal ou en bas de planche,
 *  branchées sur des systèmes simulés, et ajoutées aux procédures guidées quand elles en font partie. Ordre choisi : Learjet 60
 *  (avion d'affaires pressurisé, le plus riche), puis hélicoptères, puis Cessna. Disposition et valeurs [ESTIMÉ] d'après la
 *  documentation publique de ces appareils (manuels de vol non fournis).
 *  Effets : batterie qui se décharge sans génératrice ni alternateur (panne électrique à 0 %), avionique coupée = pilote
 *  automatique hors service ; Learjet : pompes de secours carburant nécessaires au démarrage, pressurisation (altitude cabine,
 *  alarme à 10 000 ft, masques passagers à 14 000 ft en AUTO), hydraulique (volets et train sans pression = bloqués), allumage,
 *  inverseurs et destructeurs de portance au sol seulement ; H125 : pompe carburant nécessaire au démarrage, test hydraulique
 *  (commandes dures) ; S-76 : pompes de gavage nécessaires au démarrage ; R44 : robinet carburant fermé = arrêt du moteur ;
 *  Cessna : chauffage et aération cabine, balise de détresse ELT, éclairage des instruments, ampèremètre et dépression. */
export const SYSTEMES_EXT = String.raw`(function(){
if (window.__PS_SYS__ || typeof OVH === 'undefined' || typeof PED === 'undefined') return;
var Y = window.__PS_SYS__ = { msg: {} };
var ADD = {
  lj60: { ovh: [[['ÉLECTRICITÉ +', [['avMaster', 'AVIONICS', 'tog'], ['stbyPwr', 'STBY PWR', 'tog'], ['emerBus', 'EMER BUS', 'tog']]],
                 ['CARBURANT', [['stbyPL', 'STBY PUMP L', 'tog'], ['stbyPR', 'STBY PUMP R', 'tog'], ['xflow', 'XFLOW', 'tog'], ['fusXfer', 'FUS TANK XFER', 'tog']]],
                 ['HYDRAULIQUE', [['hydPL', 'HYD PUMP L', 'tog'], ['hydPR', 'HYD PUMP R', 'tog'], ['auxHyd', 'AUX HYD', 'tog']]]],
                [['PRESSURISATION', [['pressSrc', 'PRESS SOURCE', 'knob', ['OFF', 'L', 'R', 'BOTH', 'EMER']], ['pressMode', 'CONTROLLER', 'knob', ['AUTO', 'MAN']], ['airCond', 'AIR COND', 'knob', ['OFF', 'COOL', 'HEAT']]]],
                 ['ANTI-ICE +', [['wshld', 'WSHLD HEAT', 'tog'], ['nacL', 'NACELLE HEAT L', 'tog'], ['nacR', 'NACELLE HEAT R', 'tog']]],
                 ['OXYGÈNE', [['paxOxy', 'PAX OXY', 'knob', ['AUTO', 'DEPLOY', 'OFF']], ['crewOxy', 'CREW OXY', 'tog']]],
                 ['FEUX +', [['taxiL', 'TAXI', 'tog'], ['logo', 'LOGO', 'tog']]]]],
          ped: [['ALLUMAGE · SYNCHRO', [['ignR', 'IGN R', 'tog'], ['engSync', 'ENG SYNC', 'tog']]], ['INVERSEURS · DESTRUCTEURS', [['trArm', 'THRUST REV ARM', 'tog'], ['spoil', 'SPOILERS', 'knob', ['RET', 'EXT']]]],
                ['RADAR · TRANSPONDEUR', [['wxr', 'WX RADAR', 'knob', ['OFF', 'STBY', 'ON']], ['xpdr', 'XPDR', 'knob', ['STBY', 'ON', 'ALT']]]]] },
  h125: { ovh: [[['CARBURANT · HYDRAULIQUE', [['fuelPump', 'FUEL PUMP', 'tog'], ['hydTest', 'HYD TEST', 'tog'], ['crank', 'CRANK', 'tog']]],
                 ['ÉLECTRICITÉ +', [['avMaster', 'AVIONICS', 'tog'], ['emerSw', 'EMER SW', 'tog']]], ['FEUX +', [['search', 'SEARCH', 'tog']]]]] },
  s76:  { ovh: [[['HYDRAULIQUE', [['hyd1', 'HYD 1', 'tog'], ['hyd2', 'HYD 2', 'tog']]], ['CARBURANT +', [['boost1', 'BOOST 1', 'tog'], ['boost2', 'BOOST 2', 'tog']]],
                 ['ANTI-ICE', [['engAI1', 'ENG 1 ANTI-ICE', 'tog'], ['engAI2', 'ENG 2 ANTI-ICE', 'tog'], ['pitot', 'PITOT HEAT', 'tog']]], ['ÉLECTRICITÉ +', [['inv1', 'INV 1', 'tog'], ['inv2', 'INV 2', 'tog'], ['avMaster', 'AVIONICS', 'tog']]]]] },
  r44:  { ovh: [[['MOTEUR +', [['fuelValve', 'FUEL VALVE', 'knob', ['ON', 'OFF']]]], ['DIVERS', [['avMaster', 'AVIONICS', 'tog'], ['mapLt', 'MAP LT', 'tog']]]]] },
  c172: { ovh: [[['CABINE', [['cabHeat', 'CABIN HEAT', 'knob', ['OFF', '1/2', 'ON']], ['cabAir', 'CABIN AIR', 'knob', ['OFF', '1/2', 'ON']]]],
                 ['DIVERS +', [['elt', 'ELT', 'knob', ['ARM', 'ON', 'RESET']], ['panelLt', 'PANEL LT', 'knob', ['OFF', 'DIM', 'BRT']], ['radioLt', 'RADIO LT', 'knob', ['OFF', 'DIM', 'BRT']]]]]] }
};
var DEF = { avMaster: false, stbyPwr: false, emerBus: false, stbyPL: false, stbyPR: false, xflow: false, fusXfer: false, hydPL: false, hydPR: false, auxHyd: false, pressSrc: 'OFF', pressMode: 'AUTO', airCond: 'OFF',
  wshld: false, nacL: false, nacR: false, paxOxy: 'AUTO', crewOxy: false, logo: false, ignR: false, engSync: false, trArm: false, spoil: 'RET', wxr: 'OFF', fuelPump: false, hydTest: false, crank: false,
  emerSw: false, search: false, hyd1: false, hyd2: false, boost1: false, boost2: false, pitot: false, inv1: false, inv2: false, fuelValve: 'ON', mapLt: false,
  cabHeat: 'OFF', cabAir: 'OFF', elt: 'ARM', panelLt: 'OFF', radioLt: 'OFF' };
Object.keys(ADD).forEach(function(k){ var d = ADD[k];
  if (d.ovh && OVH[k]) { OVH[k].secs = OVH[k].secs.concat(d.ovh); OVH[k].cols = OVH[k].secs.length; }
  if (d.ped && PED[k]) PED[k] = PED[k].concat(d.ped); });
function mine(){ return ADD[ACK] ? Object.keys(DEF).filter(function(id){ var f = false; (ADD[ACK].ovh || []).forEach(function(c){ c.forEach(function(s){ s[1].forEach(function(i){ if (i[0] === id) f = true; }); }); }); (ADD[ACK].ped || []).forEach(function(s){ s[1].forEach(function(i){ if (i[0] === id) f = true; }); }); return f; }) : []; }
function defaults(){ mine().forEach(function(id){ SYS[id] = DEF[id]; }); if (ACK === 'lj60') SYS.xpdr = 'STBY'; Y.batt = 100; Y.cab = null; Y.fv = 0; Y.msg = {}; }
var cd0 = coldDark; coldDark = function(){ var r = cd0.apply(this, arguments); try { defaults(); if (typeof buildOVH === 'function' && !AL()) buildOVH(); } catch (e) {} return r; };
var sd0 = sysDefaults; sysDefaults = function(){ var r = sd0.apply(this, arguments); try { mine().forEach(function(id){ if (SYS[id] === undefined) SYS[id] = DEF[id]; }); if (!MI.full) mine().forEach(function(id){ if (DEF[id] === false) SYS[id] = true; }); } catch (e) {} return r; };
/* procédures guidées : les nouvelles commandes à leur place */
function it(l, ok, act, sel){ return [l, ok, act, sel]; }
function on(id){ return function(){ return !!SYS[id]; }; } function set(ids, v){ return function(){ ids.forEach(function(i){ SYS[i] = v === undefined ? true : v; }); try { ovhSync(); pedSync(); } catch (e) {} }; }
/* R44 II : le manuel officiel de Robinson (section 4, avant la mise en route, mise en route et essais, arrêt). Son moteur est à injection : pas de réchauffage carburateur.
   Une ligne faite reste cochée, car la même commande sert plusieurs fois (mélange riche, coupé, puis riche). */
Y.r = {}; function fait(k, f){ return function(){ if (!Y.r[k]) { var v = false; try { v = !!f(); } catch (e) {} if (v) Y.r[k] = 1; } return !!Y.r[k]; }; } function apres(k0, f){ return function(){ return !!Y.r[k0] && f(); }; }
function mettre(k, id, v){ return function(){ Y.r[k] = 1; if (id) { if (/^(mix|ign|clutch|rbrake|gov|hyd|fuelValve)$/.test(id)) pedSet(id, v); SYS[id] = v; } try { ovhSync(); pedSync(); } catch (e) {} }; }
function attente(k, k0){ return function(){ if (!Y.r[k] && Y.r[k0]) { if (!Y.r[k + 't']) Y.r[k + 't'] = simMs; if (simMs - Y.r[k + 't'] >= 30000) Y.r[k] = 1; } return !!Y.r[k]; }; }
function r44(st, find){ Y.r = {}; var a = find(/^Frein rotor desserré/), b = find(/^MASTER BAT ON/), c = find(/^CLUTCH ENGAGE/), d = find(/^CLUTCH DISENGAGE/), S9 = '[data-pd="', eq = function(id, v){ return function(){ return SYS[id] === v; }; };
  if (a) { a[0].txt = 'Ceintures attachées. Robinet carburant ON. Collectif en bas, cyclique et palonniers au neutre. Frein rotor desserré, disjoncteurs enfoncés, phares et avionique sur OFF, embrayage débrayé, altimètre réglé. Interrupteurs hydraulique et régulateur sur ON.'; a[0].items = [it('Robinet carburant ON', eq('fuelValve', 'ON'), set(['fuelValve'], 'ON'), '[data-sw="fuelValve"]'), it('Phare OFF', function(){ return !SYS.landL || SYS.landL === 'OFF'; }, function(){ SYS.landL = typeof SYS.landL === 'string' ? 'OFF' : false; ovhSync(); }, '[data-sw="landL"]'), it('AVIONICS OFF', fait('av0', function(){ return !SYS.avMaster; }), function(){ SYS.avMaster = false; Y.r.av0 = 1; ovhSync(); }, '[data-sw="avMaster"]')].concat(a[0].items.filter(function(i){ return !/AVIONICS/.test(i[0]); })); }
  if (b) { b[0].txt = 'Batterie et feu à éclats ON, zone dégagée. Mélange riche, clé sur PRIME quelques secondes : la pompe amorce le moteur. Clé sur BOTH, puis mélange tiré sur OFF. Démarreur jusqu\'aux premières explosions : pousse alors le mélange à fond. Régime de 50 à 60 %, pression d\'huile de 25 psi en moins de 30 secondes.'; b[0].items = b[0].items.slice(0, 2).concat([it('Mélange RICH', fait('m1', eq('mix', 'RICH')), mettre('m1', 'mix', 'RICH'), S9 + 'mix"]'), it('Clé sur PRIME', fait('pr', function(){ return Y.prime || S.eng[0]; }), function(){ Y.prime = 1; Y.r.pr = 1; pedSet('ign', 'BOTH'); try { pedSync(); } catch (e) {} }, S9 + 'ign"]'), it('Clé sur BOTH', fait('bo', apres('pr', eq('ign', 'BOTH'))), mettre('bo', 'ign', 'BOTH'), S9 + 'ign"]'), it('Mélange OFF', fait('m0', apres('bo', eq('mix', 'OFF'))), mettre('m0', 'mix', 'OFF'), S9 + 'mix"]'), it('START, jusqu\'aux premières explosions', fait('st', apres('m0', function(){ return Y.feu || S.eng[0]; })), function(){ pedSet('ign', 'START'); try { pedSync(); } catch (e) {} }, S9 + 'ign"]'), it('Mélange RICH dès que le moteur part', fait('m2', apres('st', eq('mix', 'RICH'))), mettre('m2', 'mix', 'RICH'), S9 + 'mix"]'), it('Moteur tournant', function(){ return S.eng[0]; }, null)]); }
  if (c) { c[0].txt = 'Embrayage sur ENGAGE : les pales tournent en moins de 5 secondes. Alternateur ON, puis avionique ON. Attends que le voyant CLUTCH s\'éteigne. Essais à 75 % : chaque magnéto seule, 7 % de chute au plus en 2 secondes ; gaz réduits, les deux aiguilles se séparent. Hydraulique coupée puis remise. Régulateur ON, 101 à 102 %, voyants éteints ; à 97 %, l\'alarme de bas régime doit sonner.';
    var rest = c[0].items.filter(function(i){ return !/AVIONICS/.test(i[0]); }), nr = rest.pop(); c[0].items = rest.concat([it('AVIONICS ON', on('avMaster'), set(['avMaster']), '[data-sw="avMaster"]'), it('Magnéto droite seule (R)', fait('mr', eq('ign', 'R')), mettre('mr', 'ign', 'R'), S9 + 'ign"]'), it('Magnéto gauche seule (L)', fait('ml', eq('ign', 'L')), mettre('ml', 'ign', 'L'), S9 + 'ign"]'), it('Retour sur BOTH', fait('mb', function(){ return Y.r.mr && Y.r.ml && SYS.ign === 'BOTH'; }), mettre('mb', 'ign', 'BOTH'), S9 + 'ign"]'), it('HYD OFF, commandes dures', fait('h0', function(){ return SYS.hyd === false; }), mettre('h0', 'hyd', false), S9 + 'hyd"]'), it('HYD ON, commandes libres', fait('h1', apres('h0', function(){ return !!SYS.hyd; })), mettre('h1', 'hyd', true), S9 + 'hyd"]'), nr]); }
  if (d) { d[0].txt = 'Collectif en bas, régime de 60 à 70 %, puis gaz fermés quand la température baisse. Embrayage débrayé. Attends 30 secondes, mélange OFF. Attends encore 30 secondes, frein rotor. Voyant CLUTCH éteint, puis avionique, alternateur, batterie et clé sur OFF.'; d[0].items = [d[0].items[0]].concat([it('30 secondes d\'attente', attente('a1', 'dc'), mettre('a1'), ''), it('Mélange OFF', eq('mix', 'OFF'), mettre('mx', 'mix', 'OFF'), S9 + 'mix"]'), it('30 secondes d\'attente, moteur arrêté', attente('a2', 'mx'), mettre('a2'), ''), it('Frein rotor ON', eq('rbrake', 'ON'), mettre('rb', 'rbrake', 'ON'), S9 + 'rbrake"]'), it('AVIONICS OFF', function(){ return !SYS.avMaster; }, function(){ SYS.avMaster = false; ovhSync(); }, '[data-sw="avMaster"]'), it('ALT OFF', function(){ return !SYS.alt1; }, function(){ SYS.alt1 = false; ovhSync(); }, '[data-sw="alt1"]'), d[0].items[d[0].items.length - 1]]); var k0 = d[0].items[0][1]; d[0].items[0][1] = function(){ var v = k0(); if (v) Y.r.dc = 1; return v; }; var m0 = d[0].items[2][1]; d[0].items[2][1] = function(){ var v = Y.r.dc && m0(); if (v) Y.r.mx = 1; return v; }; } }
/* mise en route : sans amorçage ou mélange riche pendant le lancement, le moteur ne part pas */
if (PED.r44) PED.r44.forEach(function(q){ q[1].forEach(function(i){ if (i[0] === 'ign' && i[3].indexOf('PRIME') < 0) i[3] = i[3].concat(['PRIME']); }); });
var es0 = engStep; engStep = function(dt){ if (ACK !== 'r44' || !MI || !MI.full || !S.n2 || S.eng[0]) { if (ACK === 'r44' && SYS.ign === 'PRIME') SYS.ign = 'BOTH'; return es0.apply(this, arguments); }
  if (SYS.ign === 'PRIME') { Y.pt = (Y.pt || 0) + dt; if (Y.pt > 2.5) { Y.pt = 0; Y.prime = SYS.mix === 'RICH' && hasPower() && SYS.fuelValve !== 'OFF' ? 1 : 0; SYS.ign = 'BOTH'; flash(Y.prime ? 'Moteur amorcé : clé sur BOTH' : 'Amorçage sans effet : batterie, robinet et mélange riche d\'abord', 'am'); try { pedSync(); } catch (e) {} } }
  if (SYS.ign === 'START' && hasPower()) { if (!Y.feu && SYS.mix === 'RICH') { S.n2[0] = 0; if (performance.now() - (Y.noye || 0) > 4000) { Y.noye = performance.now(); flash('Le moteur se noie : mélange sur OFF pendant le lancement (manuel R44 II)', 'am'); } SYS.ign = 'BOTH'; try { pedSync(); } catch (e) {} return es0.apply(this, arguments); }
    if (!Y.feu) { Y.cr = (Y.cr || 0) + dt; S.n2[0] = Math.min(0.3, (S.n2[0] || 0) + dt / 4 + dt / 20); if (Y.cr > 2) { Y.cr = 0; if (Y.prime) { Y.feu = 1; Y.ft = 0; flash('Premières explosions : pousse le mélange à fond', 'am'); } else { flash('Le moteur ne part pas : il n\'est pas amorcé (clé sur PRIME)', 'am'); SYS.ign = 'BOTH'; try { pedSync(); } catch (e) {} } } } else { Y.ft += dt; if (SYS.mix !== 'RICH' && Y.ft > 12) { Y.feu = Y.prime = 0; SYS.ign = 'BOTH'; flash('Le moteur s\'éteint, faute de carburant : recommence l\'amorçage', 'am'); try { pedSync(); } catch (e) {} } } } else Y.cr = 0;
  var r = es0.apply(this, arguments); if (S.eng[0]) Y.feu = Y.prime = 0; return r; };
var sf0 = stepsFor; stepsFor = function(){ var st = sf0.apply(this, arguments); try {
  var find = function(re){ for (var i = 0; i < st.length; i++) { var its = st[i].items || []; for (var j = 0; j < its.length; j++) if (re.test(its[j][0])) return [st[i], j]; } return null; };
  if (ACK === 'lj60') { var a = find(/^ENG START R/); if (a) a[0].items.splice(a[1], 0, it('STBY PUMP L et R ON (pression carburant)', function(){ return SYS.stbyPL && SYS.stbyPR; }, set(['stbyPL', 'stbyPR']), '[data-sw="stbyPL"]'));
    var g = find(/^GEN L et R ON/); if (g) g[0].items.splice(g[1] + 1, 0, it('HYD PUMP L et R ON', function(){ return SYS.hydPL && SYS.hydPR; }, set(['hydPL', 'hydPR']), '[data-sw="hydPL"]'),
      it('AVIONICS ON', on('avMaster'), set(['avMaster']), '[data-sw="avMaster"]'), it('PRESS SOURCE BOTH, contrôleur AUTO', function(){ return SYS.pressSrc === 'BOTH'; }, set(['pressSrc'], 'BOTH'), '[data-sw="pressSrc"]'),
      it('XPDR ALT', function(){ return SYS.xpdr === 'ALT'; }, function(){ SYS.xpdr = 'ALT'; try { pedSync(); } catch (e) {} }, '[data-pd="xpdr"]'));
    // amortisseur de lacet engagé après le décollage (sans lui : roulis hollandais)
    for (var q = 0; q < st.length; q++) { if (st[q].ph !== 'Décollage' && st[q].ph !== 'Montée') continue; var its = st[q].items || [], j2 = its.findIndex(function(x){ return /train|gear/i.test(x[0]); });
      if (j2 >= 0) { its.splice(j2 + 1, 0, it('YD ON (amortisseur de lacet)', function(){ return !!SYS.yd; }, function(){ SYS.yd = true; }, '#fcu [data-x="yd"]')); break; } } }
  if (ACK === 'h125') { var h = find(/^ENG START/); if (h) h[0].items.splice(h[1], 0, it('FUEL PUMP ON', on('fuelPump'), set(['fuelPump']), '[data-sw="fuelPump"]'));
    var t = find(/^Twist grip FLIGHT/); if (t) t[0].items.splice(t[1] + 1, 0, it('AVIONICS ON', on('avMaster'), set(['avMaster']), '[data-sw="avMaster"]')); }
  if (ACK === 's76') { var s1 = find(/^START 2/); if (s1) s1[0].items.splice(s1[1], 0, it('BOOST 1 et 2 ON', function(){ return SYS.boost1 && SYS.boost2; }, set(['boost1', 'boost2']), '[data-sw="boost1"]'));
    var e1 = find(/^ECL 1 et 2 FLY/); if (e1) e1[0].items.splice(e1[1] + 1, 0, it('HYD 1 et 2 ON', function(){ return SYS.hyd1 && SYS.hyd2; }, set(['hyd1', 'hyd2']), '[data-sw="hyd1"]'), it('AVIONICS ON', on('avMaster'), set(['avMaster']), '[data-sw="avMaster"]')); }
  if (ACK === 'r44') r44(st, find);
  if (ACK === 'h125') { var tg = find(/^Twist grip FLIGHT/), es = find(/^ENG START/); if (tg && es && tg[0] === es[0] && tg[1] > es[1]) { var x9 = tg[0].items.splice(tg[1], 1)[0]; es[0].items.splice(find(/^ENG START/)[1], 0, x9); es[0].txt = 'Manette de coupure carburant ouverte. Poignée tournante sur FLIGHT avant le démarrage, voyant TWT GRIP éteint : c\'est la consigne d\'Airbus Helicopters (notice 2976-I-76, AS350 B3). START : la régulation numérique gère la mise en route, environ 30 s, en surveillant la T4.'; } }
} catch (e) {} return st; };
/* alimentation : génératrices ou alternateur entraînés par les moteurs */
function genOn(){ try { if (ACK === 'lj60') return (SYS.genL && S.eng[0]) || (SYS.genR && S.eng[1]); if (ACK === 's76') return (SYS.gen1 && S.eng[0]) || (SYS.gen2 && S.eng[1]);
  if (ACK === 'c172' || ACK === 'r44') return SYS.alt1 && S.eng[0]; return SYS.gen1 && S.eng[0]; } catch (e) { return false; } }
function batOn(){ return ACK === 'lj60' ? !!(SYS.batt1 || SYS.batt2) : !!SYS.bat1; }
function avOn(){ return ACK === 'c172' ? !!SYS.avion : !!SYS.avMaster; }
var hp0 = hasPower; hasPower = function(){ var r = hp0.apply(this, arguments); try { if (r && !AL() && MI.full && Y.batt <= 0 && !genOn()) return false; } catch (e) {} return r; };
function say(k, t, c){ if (!Y.msg[k]) { Y.msg[k] = 1; flash(t, c || 'am'); } }
/* volets et train du Learjet : pression hydraulique nécessaire */
var ps0 = pedSet; pedSet = function(id, v){ try { if (ACK === 'lj60' && MI.full && (id === 'flapL' || id === 'gearL') && !(SYS.hydPL && S.eng[0]) && !(SYS.hydPR && S.eng[1]) && !SYS.auxHyd) { flash('Pas de pression hydraulique : HYD PUMP (moteur tournant) ou AUX HYD', 'red'); try { pedSync(); } catch (e) {} return; }
  if (ACK === 'lj60' && id === 'spoil' && v === 'EXT' && !S.onGround && S.alt / FT < 1000) { flash('Destructeurs de portance : pas en dessous de 1 000 ft en vol', 'am'); } } catch (e) {} return ps0.apply(this, arguments); };
setInterval(function(){ try {
  if (!MI || !MI.full || AL() || !ADD[ACK]) return; var dt = 1;
  // batterie : décharge sans génératrice (≈ 45 min avionique en marche, ≈ 90 min sans), recharge sinon
  if (batOn() && !genOn()) Y.batt = Math.max(0, Y.batt - dt / ((avOn() ? 45 : 90) * 60) * 100 * (window.rate || 1)); else if (genOn()) Y.batt = Math.min(100, Y.batt + dt / 600 * 100 * (window.rate || 1));
  if (Y.batt <= 0 && !genOn()) { say('bat', 'BATTERIE ÉPUISÉE : panne électrique (radios, transpondeur, pilote automatique, instruments électriques)', 'red'); AP.on = false; } else if (Y.batt > 5) Y.msg.bat = 0;
  if (!S.onGround && Y.batt < 25 && batOn() && !genOn()) say('batlow', 'Batterie faible (' + Math.round(Y.batt) + ' %) : génératrice ou alternateur hors ligne', 'am');
  // avionique : sans elle, pas de pilote automatique
  if (!avOn() && AP.on) { AP.on = false; say('av', 'Avionique coupée : pilote automatique, radios et GPS hors service', 'red'); } if (avOn()) Y.msg.av = 0;
  if (ACK === 'lj60') {
    // pressurisation : altitude cabine (≈ 8 000 ft maxi en croisière) ; sans pressurisation elle rejoint l'altitude de l'avion à ≈ 3 000 ft/min
    var alt = S.alt / FT, src = SYS.pressSrc, tgt = src === 'OFF' ? alt : Math.min(alt, Math.max(0, alt * 0.2)), r2 = src === 'OFF' ? 3000 : 600;
    if (Y.cab == null) Y.cab = alt; Y.cab += Math.max(-r2 / 60, Math.min(r2 / 60, tgt - Y.cab)) * (window.rate || 1);
    if (Y.cab > 10000) say('cab', 'CABIN ALTITUDE ' + Math.round(Y.cab / 100) * 100 + ' ft [SIMULÉ] : masques équipage (CREW OXY), descente d\'urgence si la pressurisation ne revient pas', 'red'); else Y.msg.cab = 0;
    if (Y.cab > 14000 && SYS.paxOxy === 'AUTO') say('pax', 'Masques passagers déployés automatiquement (altitude cabine > 14 000 ft)', 'red');
    if (Y.cab > 10000 && !SYS.crewOxy && !S.onGround) say('hyp', 'Hypoxie : mettre le masque à oxygène (CREW OXY ON)', 'red');
    if (!S.onGround && S.eng[0] === false && S.eng[1] && !SYS.xflow && (S.fuel || 0) > 0) say('xf', 'Un réacteur arrêté : ouvrir XFLOW pour équilibrer le carburant', 'am');
    if (SYS.trArm && !S.onGround) say('tr', 'THRUST REV ARM en vol : inverseurs à n\'utiliser qu\'au sol après le toucher', 'am'); }
  if (ACK === 'h125' && SYS.hydTest && !S.onGround) say('hyd', 'HYD TEST en vol : assistance hydraulique coupée, commandes très dures. Remettre sur OFF', 'red'); else if (ACK === 'h125') Y.msg.hyd = 0;
  if (ACK === 's76' && !S.onGround && !SYS.hyd1 && !SYS.hyd2) say('hyd76', 'HYD 1 et 2 coupés : commandes sans assistance', 'red');
  if (ACK === 'r44') { if (SYS.fuelValve === 'OFF' && S.eng[0]) { Y.fv += dt; if (Y.fv > 20) { S.eng[0] = false; flash('Robinet carburant fermé : arrêt du moteur, autorotation', 'red'); } } else Y.fv = 0; }
  if (ACK === 'c172' && SYS.elt === 'ON') say('elt', 'ELT en émission sur la fréquence de détresse : à ne mettre sur ON qu\'en cas d\'accident', 'am'); else if (ACK === 'c172') Y.msg.elt = 0;
  ind();
} catch (e) {} }, 1000);
/* indications en bas du panneau */
function ind(){ var c = document.getElementById('ovh-c'); if (!c || !ADD[ACK]) return; var b = document.getElementById('ps-ind'); if (!b) { b = document.createElement('div'); b.id = 'ps-ind'; b.style.cssText = 'grid-column:1/-1;font:600 12px JetBrains Mono,monospace;color:#7CFF6B;background:#0e0c09;border-radius:6px;padding:6px 8px;margin-top:6px'; c.appendChild(b); }
  var t = 'BATT ' + Math.round(Y.batt) + ' % · ' + (genOn() ? 'GÉNÉRATRICE EN LIGNE' : 'SUR BATTERIE');
  if (ACK === 'lj60') t += ' · CABIN ALT ' + Math.round((Y.cab || 0) / 100) * 100 + ' ft · ΔP ' + Math.max(0, ((S.alt / FT - (Y.cab || 0)) / 1000 * 0.5)).toFixed(1) + ' psi';
  if (ACK === 'c172') t += ' · AMPÈREMÈTRE ' + (genOn() ? '+' + (avOn() ? 8 : 3) : (batOn() ? '−' + (avOn() ? 12 : 5) : '0')) + ' A · DÉPRESSION ' + (S.eng[0] ? '5,0' : '0,0') + ' inHg';
  if (ACK === 'h125') t += ' · VEMD : ' + (S.eng[0] ? 'NG ' + Math.round((S.n2 && S.n2[0] || 0) * 100) + ' % · T4 OK' : 'MOTEUR ARRÊTÉ');
  b.textContent = t; }
var bo0 = buildOVH; buildOVH = function(){ var r = bo0.apply(this, arguments); try { var o = document.getElementById('ps-ind'); if (o) o.remove(); ind(); } catch (e) {} return r; };
Y.ADD = ADD; Y.genOn = genOn; Y.defaults = defaults;
})();`;
