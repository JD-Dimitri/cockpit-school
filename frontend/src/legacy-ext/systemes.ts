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
  r44:  { ovh: [[['MOTEUR +', [['carbH44', 'CARB HEAT', 'knob', ['OFF', 'ON']], ['fuelValve', 'FUEL VALVE', 'knob', ['ON', 'OFF']]]], ['DIVERS', [['avMaster', 'AVIONICS', 'tog'], ['mapLt', 'MAP LT', 'tog']]]]] },
  c172: { ovh: [[['CABINE', [['cabHeat', 'CABIN HEAT', 'knob', ['OFF', '1/2', 'ON']], ['cabAir', 'CABIN AIR', 'knob', ['OFF', '1/2', 'ON']]]],
                 ['DIVERS +', [['elt', 'ELT', 'knob', ['ARM', 'ON', 'RESET']], ['panelLt', 'PANEL LT', 'knob', ['OFF', 'DIM', 'BRT']], ['radioLt', 'RADIO LT', 'knob', ['OFF', 'DIM', 'BRT']]]]]] }
};
var DEF = { avMaster: false, stbyPwr: false, emerBus: false, stbyPL: false, stbyPR: false, xflow: false, fusXfer: false, hydPL: false, hydPR: false, auxHyd: false, pressSrc: 'OFF', pressMode: 'AUTO', airCond: 'OFF',
  wshld: false, nacL: false, nacR: false, paxOxy: 'AUTO', crewOxy: false, logo: false, ignR: false, engSync: false, trArm: false, spoil: 'RET', wxr: 'OFF', fuelPump: false, hydTest: false, crank: false,
  emerSw: false, search: false, hyd1: false, hyd2: false, boost1: false, boost2: false, pitot: false, inv1: false, inv2: false, carbH44: 'OFF', fuelValve: 'ON', mapLt: false,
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
  if (ACK === 'r44') { var m = find(/^(IGNITION|Clé|Magnéto|NR|Embrayage|CLUTCH)/i); if (m) m[0].items.push(it('AVIONICS ON', on('avMaster'), set(['avMaster']), '[data-sw="avMaster"]')); }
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
function ind(){ var c = document.getElementById('ovh-c'); if (!c || !ADD[ACK]) return; var b = document.getElementById('ps-ind'); if (!b) { b = document.createElement('div'); b.id = 'ps-ind'; b.style.cssText = 'grid-column:1/-1;font:600 12px JetBrains Mono,monospace;color:#7CFF6B;background:#05090c;border-radius:6px;padding:6px 8px;margin-top:6px'; c.appendChild(b); }
  var t = 'BATT ' + Math.round(Y.batt) + ' % · ' + (genOn() ? 'GÉNÉRATRICE EN LIGNE' : 'SUR BATTERIE');
  if (ACK === 'lj60') t += ' · CABIN ALT ' + Math.round((Y.cab || 0) / 100) * 100 + ' ft · ΔP ' + Math.max(0, ((S.alt / FT - (Y.cab || 0)) / 1000 * 0.5)).toFixed(1) + ' psi';
  if (ACK === 'c172') t += ' · AMPÈREMÈTRE ' + (genOn() ? '+' + (avOn() ? 8 : 3) : (batOn() ? '−' + (avOn() ? 12 : 5) : '0')) + ' A · DÉPRESSION ' + (S.eng[0] ? '5,0' : '0,0') + ' inHg';
  if (ACK === 'h125') t += ' · VEMD : ' + (S.eng[0] ? 'NG ' + Math.round((S.n2 && S.n2[0] || 0) * 100) + ' % · T4 OK' : 'MOTEUR ARRÊTÉ');
  b.textContent = t; }
var bo0 = buildOVH; buildOVH = function(){ var r = bo0.apply(this, arguments); try { var o = document.getElementById('ps-ind'); if (o) o.remove(); ind(); } catch (e) {} return r; };
Y.ADD = ADD; Y.genOn = genOn; Y.defaults = defaults;
})();`;
