/**
 * ATELIER DES SYSTÈMES : DASSAULT RAFALE M (demande de l'auteur, 15/12/2026 17:47 : « la totalité des équipements et procédures du Rafale
 * doivent être implémentées »).
 * Schéma vu de dessus, commandes, pages d'écran, explications et parcours :
 *  - « Parcours complet : porte-avions → mission → appontage » (préparation, tour avion, installation, mise en route, roulage sur le pont,
 *    catapultage, montée, transit, descente, approche, appontage sur brin, dégagement, arrêt) ;
 *  - « Parcours complet : base aérienne de Landivisiau » (même vol, décollage et atterrissage sur la piste 25 de LFRJ) ;
 *  - « Mise en route » seule.
 * Équipements publics [RÉFÉRENCÉ dossiers de presse Dassault Aviation et Safran, fiches du Ministère des Armées] : 2 M88-2 avec
 * post-combustion, APU de démarrage, alternateurs entraînés par les boîtiers d'accessoires, 2 circuits hydrauliques indépendants à
 * haute pression, commandes de vol électriques numériques (secours analogique), plans canard, élevons, becs, OBOGS (oxygène produit à
 * bord), siège éjectable Martin-Baker Mk16F, verrière monobloc, perche de ravitaillement en vol, radar RBE2 à antenne active, suite
 * d'autoprotection SPECTRA, optronique secteur frontal (OSF), train renforcé et crosse d'appontage (version M).
 * Valeurs de fonctionnement (régimes, temps, pressions, consommations) : [ESTIMÉ]. Armement : décrit au niveau public uniquement, aucune
 * commande d'emploi n'est simulée.
 */
export const RAFALE_AT_EXT = String.raw`(function(){
if (!window.SYSAT || !SYSAT.MOD || SYSAT.MOD.rafale) return;
var MOD = SYSAT.MOD, H = SYSAT.helpers, P = H.P, F = H.F, R = H.R, Ci = H.Ci, RR = H.RR, CC = H.CC, PP = H.PP, FF = H.FF, Lb = H.Lb, T = H.T, BX = H.BX, ARC = H.ARC, SCR = H.SCR, OFFSCR = H.OFFSCR, G = H.G, AM = H.AM, W = H.W, CY = H.CY, RD = H.RD, GY = H.GY, mir = H.mir;
var NONE = ['', ''], OFF = ['', 'OFF|wh'];
function pbOn(id, t){ return function(s){ return s[id] ? ['', (t || 'ON') + '|cy'] : NONE; }; }
function pbOff(id){ return function(s){ return s[id] ? NONE : OFF; }; }
function near(a, b, r){ return a + (b - a) * Math.min(1, r); }

/* ---------- schéma (vue de dessus, nez en haut) ---------- */
var fus = 'M200 14 C207 30 212 70 214 120 L222 200 L230 230 L232 520 L226 560 L174 560 L168 520 L170 230 L178 200 L186 120 C188 70 193 30 200 14 Z';
var wing = 'M178 300 L44 462 L44 478 L178 492 Z', can = 'M176 196 L120 236 L120 244 L176 236 Z', fin = 'M196 430 L198 560 L202 560 L204 430 Z';
var body = '<path class="bd" d="' + fus + '"/><path class="bd" d="' + wing + '"/><path class="bd" d="' + mir(wing) + '"/><path class="bd" d="' + can + '"/><path class="bd" d="' + mir(can) + '"/><path class="bdl" d="' + fin + '"/>' +
  '<path class="bdl" d="M188 92 C194 80 206 80 212 92 L212 150 L188 150 Z"/><path class="bdl" d="M44 470 L36 470 M356 470 L364 470"/>';
var parts = P('canopy', 'M189 94 C195 84 205 84 211 94 L211 148 L189 148 Z', 'sf') + R('radar', 192, 30, 16, 26, 5) + CC('aoa', 'aoa', 192, 70, 2.2) + Ci('pitot', 200, 16, 2.2) +
  R('hud', 194, 98, 12, 6, 1) + R('etm', 193, 106, 14, 6, 1) + RR('elg', 'eld', 186, 112, 6, 6, 1) + R('seat', 194, 116, 12, 22, 3) + R('obogs', 192, 156, 16, 8, 2) + R('osf', 196, 60, 8, 8, 2) +
  R('avio', 190, 168, 20, 22, 3) + R('fcs', 192, 194, 16, 10, 2) + R('bat', 214, 164, 8, 10, 2) + R('extp', 222, 186, 10, 8, 2) +
  RR('intL', 'intR', 168, 214, 14, 60, 4) + PP('cdL', 'cdR', 'M174 204 L124 238 L124 242 L174 234 Z') + PP('slatL', 'slatR', 'M174 306 L54 452 L50 456 L174 316 Z') +
  PP('elevL1', 'elevR1', 'M176 482 L118 478 L118 486 L176 490 Z') + PP('elevL2', 'elevR2', 'M114 478 L50 472 L50 480 L114 486 Z') + R('rud', 197, 520, 6, 36, 2) +
  PP('tL', 'tR', 'M172 330 L80 444 L80 460 L172 470 Z') + R('tF', 186, 250, 28, 120, 6) + RR('lpL', 'lpR', 178, 380, 8, 8, 2) + Ci('xfv', 200, 376, 3.2) + R('probe', 214, 120, 4, 34, 1.5) +
  RR('e1', 'e2', 176, 392, 22, 150, 8) + RR('e1fan', 'e2fan', 178, 394, 18, 14, 3) + RR('e1core', 'e2core', 180, 430, 14, 60, 3) + CC('e1ig', 'e2ig', 187, 470, 2.2) + RR('e1agb', 'e2agb', 172, 410, 6, 14, 2) + RR('e1alt', 'e2alt', 172, 428, 6, 10, 2) +
  RR('e1hp', 'e2hp', 172, 442, 6, 10, 2) + RR('e1fadec', 'e2fadec', 172, 456, 6, 8, 1) + RR('e1ab', 'e2ab', 178, 498, 18, 40, 4) + RR('e1noz', 'e2noz', 177, 540, 20, 16, 4) + R('e1fire', 176, 392, 22, 150, 8, 'sp ring') + R('e2fire', 202, 392, 22, 150, 8, 'sp ring') +
  R('apu', 192, 372, 16, 14, 3) + R('hydB', 190, 396, 10, 10, 2) + R('hydA', 202, 396, 8, 10, 2) + R('hook', 198, 540, 4, 30, 1) + R('ngear', 196, 120, 8, 22, 2) + RR('mgL', 'mgR', 160, 300, 10, 22, 2) + Ci('brk', 165, 311, 1.8) + Ci('brk', 235, 311, 1.8) +
  F('f_bat', 'M218 169 L200 176') + F('f_ext', 'M227 190 L210 186') + FF('f_alt1', 'f_alt2', 'M175 433 L190 400 L196 190') + F('f_apu', 'M200 372 L200 190') + FF('f_apuair', 'f_apuair2', 'M196 378 L178 410') +
  FF('f_fu1', 'f_fu2', 'M182 384 L186 392 L187 430') + F('f_xf', 'M182 384 L218 384') + FF('f_fuW', 'f_fuW2', 'M120 420 L176 380') + FF('f_h1', 'f_h2', 'M175 447 L176 300 L110 470') + F('f_hc', 'M195 400 L200 210 L150 238 M200 210 L250 238 M200 400 L200 520') +
  F('f_fbw', 'M200 199 L200 210 L150 238 M200 210 L250 238 M200 300 L110 480 M200 300 L290 480 M200 300 L200 520') + F('f_o2', 'M200 160 L200 138') + F('f_dat', 'M200 168 L200 60 M200 104 L188 115 M200 104 L212 115') +
  Ci('navL', 40, 470, 3) + Ci('navR', 360, 470, 3) + Ci('navT', 200, 560, 2.5) + CC('stb', 'stb', 46, 476, 2) + Ci('bcn', 200, 300, 2.6) + Ci('land', 200, 128, 2.2) + Ci('spectra', 200, 556, 2.4) + CC('spectra', 'spectra', 122, 236, 1.8);
var labels = Lb(200, 10, 'NEZ · RADÔME (RBE2)') + Lb(70, 440, 'AILE DELTA GAUCHE') + Lb(330, 440, 'AILE DELTA DROITE') + Lb(110, 228, 'CANARD', 'end') + Lb(290, 228, 'CANARD', 'start') + Lb(150, 520, 'M88 N° 1', 'end') + Lb(250, 520, 'M88 N° 2', 'start') + Lb(226, 160, 'BATTERIE', 'start') + Lb(230, 128, 'PERCHE', 'start');
var NM = { canopy: 'Verrière monobloc (teinte dorée) et pare-brise', radar: 'Radar RBE2 à antenne active (AESA)', aoa: 'Sondes d\'incidence', pitot: 'Sonde pitot sur la perche du nez', hud: 'Affichage tête haute grand champ (HUD)', etm: 'Écran tête moyenne (ETM)', elg: 'Écran latéral gauche (tactile)', eld: 'Écran latéral droit (tactile)',
  seat: 'Siège éjectable Martin-Baker Mk16F (zéro-zéro)', obogs: 'OBOGS : génération d\'oxygène à bord à partir de l\'air prélevé', osf: 'Optronique secteur frontal (OSF) : caméra infrarouge et télémètre', avio: 'Calculateurs (système modulaire intégré) et soute avionique', fcs: 'Calculateurs des commandes de vol électriques (numériques, secours analogique)',
  bat: 'Batterie', extp: 'Prise de parc (groupe électrique au sol ou à bord du porte-avions)', intL: 'Entrée d\'air gauche', intR: 'Entrée d\'air droite', cdL: 'Plan canard gauche (mobile, couplé à l\'aile)', cdR: 'Plan canard droit', slatL: 'Becs de bord d\'attaque gauches', slatR: 'Becs de bord d\'attaque droits',
  elevL1: 'Élevon intérieur gauche', elevL2: 'Élevon extérieur gauche', elevR1: 'Élevon intérieur droit', elevR2: 'Élevon extérieur droit', rud: 'Gouverne de direction', tL: 'Réservoir structural d\'aile gauche', tR: 'Réservoir d\'aile droite', tF: 'Réservoirs de fuselage', lpL: 'Pompe basse pression (gavage) gauche', lpR: 'Pompe basse pression droite', xfv: 'Vanne d\'intercommunication carburant',
  probe: 'Perche de ravitaillement en vol (amovible)', e1: 'Moteur 1 : Safran M88-2 à double flux et post-combustion', e2: 'Moteur 2 : Safran M88-2', e1fan: 'Soufflante moteur 1 (3 étages)', e2fan: 'Soufflante moteur 2', e1core: 'Corps haute pression moteur 1 (compresseur, chambre, turbine)', e2core: 'Corps haute pression moteur 2', e1ig: 'Allumeurs moteur 1', e2ig: 'Allumeurs moteur 2',
  e1agb: 'Boîtier d\'accessoires moteur 1', e2agb: 'Boîtier d\'accessoires moteur 2', e1alt: 'Alternateur 1', e2alt: 'Alternateur 2', e1hp: 'Pompe hydraulique circuit 1', e2hp: 'Pompe hydraulique circuit 2', e1fadec: 'Régulation numérique pleine autorité (FADEC) moteur 1', e2fadec: 'FADEC moteur 2', e1ab: 'Canal de post-combustion moteur 1', e2ab: 'Canal de post-combustion moteur 2', e1noz: 'Tuyère à section variable moteur 1', e2noz: 'Tuyère moteur 2', e1fire: 'Détection incendie moteur 1', e2fire: 'Détection incendie moteur 2',
  apu: 'APU : groupe auxiliaire de puissance (démarrage des moteurs, électricité au sol)', hydB: 'Circuit hydraulique 1 (bâches et accumulateurs)', hydA: 'Circuit hydraulique 2', hook: 'Crosse d\'appontage (Rafale M)', ngear: 'Atterrisseur avant renforcé et barre de catapultage (Rafale M)', mgL: 'Atterrisseur principal gauche', mgR: 'Atterrisseur principal droit', brk: 'Freins carbone',
  f_bat: 'Câble batterie → barres', f_ext: 'Câble de la prise de parc', f_alt1: 'Câble alternateur 1 → barres', f_alt2: 'Câble alternateur 2 → barres', f_apu: 'Génératrice de l\'APU → barres', f_apuair: 'Air / entraînement de démarrage vers le moteur 1', f_apuair2: 'Entraînement de démarrage vers le moteur 2',
  f_fu1: 'Alimentation carburant moteur 1', f_fu2: 'Alimentation carburant moteur 2', f_xf: 'Intercommunication carburant', f_fuW: 'Transfert aile gauche → fuselage', f_fuW2: 'Transfert aile droite → fuselage', f_h1: 'Circuit hydraulique 1 (gouvernes, train)', f_h2: 'Circuit hydraulique 2', f_hc: 'Servocommandes des gouvernes', f_fbw: 'Liaisons électriques des commandes de vol (mini-manche → calculateurs → servocommandes)', f_o2: 'Oxygène vers le masque du pilote', f_dat: 'Bus de données : capteurs, écrans, HUD',
  navL: 'Feu de navigation gauche (rouge)', navR: 'Feu de navigation droit (vert)', navT: 'Feu arrière (blanc)', stb: 'Feux à éclats', bcn: 'Feu anticollision', land: 'Phare (atterrissage, appontage)', spectra: 'Capteurs d\'autoprotection SPECTRA (alerte radar, laser, départ missile)' };
/* ---------- commandes ---------- */
var ctl = [
 { g: 'Électricité · démarrage', w: 'console gauche', c: [
  { id: 'bat', l: 'BATTERIE', t: 'pb', pg: 'ÉLEC', pt: ['bat', 'f_bat'], lt: pbOn('bat') }, { id: 'ext', l: 'PRISE DE PARC', t: 'pb', pg: 'ÉLEC', pt: ['extp', 'f_ext'], lt: function(s){ return s.ext && s.ground ? ['', 'ON|cy'] : (s.ground ? ['AVAIL|gn', ''] : NONE); } },
  { id: 'apu', l: 'APU', t: 'pb', pg: 'ÉLEC', pt: ['apu', 'f_apu'], lt: function(s){ return s.apu ? (s.apuN >= 95 ? ['AVAIL|gn', 'ON|cy'] : ['', 'ON|cy']) : NONE; } },
  { id: 'alt1', l: 'ALTERNATEUR 1', t: 'pb', pg: 'ÉLEC', pt: ['e1alt', 'f_alt1'], lt: pbOff('alt1') }, { id: 'alt2', l: 'ALTERNATEUR 2', t: 'pb', pg: 'ÉLEC', pt: ['e2alt', 'f_alt2'], lt: pbOff('alt2') },
  { id: 'st2', l: 'DÉMARRAGE MOTEUR 2', t: 'mom', pg: 'MOTEURS', pt: ['e2agb', 'e2core', 'apu', 'f_apuair2'], lt: function(s){ return s.es[1] === 1 ? ['', 'ON|cy'] : NONE; } },
  { id: 'st1', l: 'DÉMARRAGE MOTEUR 1', t: 'mom', pg: 'MOTEURS', pt: ['e1agb', 'e1core', 'apu', 'f_apuair'], lt: function(s){ return s.es[0] === 1 ? ['', 'ON|cy'] : NONE; } }]},
 { g: 'Moteurs · carburant', w: 'manette (main gauche) · console gauche', c: [
  { id: 'thr', l: 'MANETTE DES GAZ', t: 'sel', o: ['ARRET', 'RALENTI', 'SEC', 'PC'], ol: ['ARRÊT', 'RALENTI', 'PLEIN SEC', 'PC'], pg: 'MOTEURS', pt: ['e1fadec', 'e2fadec', 'e1core', 'e2core', 'e1ab', 'e2ab'] },
  { id: 'lp1', l: 'POMPE BP GAUCHE', t: 'pb', pg: 'CARBURANT', pt: ['lpL', 'f_fu1'], lt: pbOff('lp1') }, { id: 'lp2', l: 'POMPE BP DROITE', t: 'pb', pg: 'CARBURANT', pt: ['lpR', 'f_fu2'], lt: pbOff('lp2') },
  { id: 'xfeed', l: 'INTERCOMMUNICATION', t: 'pb', pg: 'CARBURANT', pt: ['xfv', 'f_xf'], lt: pbOn('xfeed', 'OPEN') }, { id: 'probeR', l: 'PERCHE DE RAVITAILLEMENT', t: 'sel', o: ['RENTRÉE', 'SORTIE'], ol: ['RENTRÉE', 'SORTIE'], pg: 'CARBURANT', pt: ['probe'] }]},
 { g: 'Commandes de vol · train · appontage', w: 'mini-manche (droite), palonnier, planche gauche', c: [
  { id: 'fcsT', l: 'TEST CDVE', t: 'mom', pg: 'CDVE', pt: ['fcs', 'f_fbw', 'cdL', 'cdR', 'elevL1', 'elevR1', 'elevL2', 'elevR2', 'rud', 'slatL', 'slatR'] },
  { id: 'stick', l: 'MINI-MANCHE', t: 'pad', o: [['L', '◀ gauche'], ['R', 'droite ▶'], ['F', '▲ piquer'], ['A', '▼ cabrer']], pg: 'CDVE', pt: ['fcs', 'f_fbw', 'cdL', 'cdR', 'elevL1', 'elevR1', 'elevL2', 'elevR2'] },
  { id: 'ped', l: 'PALONNIER', t: 'pad', o: [['L', '◀ pied gauche'], ['R', 'pied droit ▶']], pg: 'CDVE', pt: ['fcs', 'rud'] },
  { id: 'gear', l: 'TRAIN', t: 'sel', o: ['UP', 'DOWN'], ol: ['RENTRÉ', 'SORTI'], pg: 'HYDRAU', pt: ['ngear', 'mgL', 'mgR', 'f_h1'] },
  { id: 'hook', l: 'CROSSE D\'APPONTAGE', t: 'sel', o: ['HAUTE', 'BASSE'], ol: ['HAUTE', 'BASSE'], pg: 'HYDRAU', pt: ['hook'] },
  { id: 'catBar', l: 'BARRE DE CATAPULTAGE', t: 'sel', o: ['RELEVÉE', 'ABAISSÉE'], ol: ['RELEVÉE', 'ABAISSÉE'], pg: 'HYDRAU', pt: ['ngear'] },
  { id: 'pbrake', l: 'FREIN DE PARC', t: 'pb', pg: 'HYDRAU', pt: ['brk'], lt: pbOn('pbrake') }]},
 { g: 'Vie à bord · sécurité', w: 'console droite, siège', c: [
  { id: 'obogs', l: 'OXYGÈNE OBOGS', t: 'pb', pg: 'OXYGÈNE', pt: ['obogs', 'f_o2'], lt: pbOff('obogs') }, { id: 'canopy', l: 'VERRIÈRE', t: 'sel', o: ['OUVERTE', 'FERMÉE'], ol: ['OUVERTE', 'FERMÉE'], pg: 'OXYGÈNE', pt: ['canopy'] },
  { id: 'seat', l: 'SIÈGE ÉJECTABLE', t: 'sel', o: ['SÉCU', 'ARMÉ'], ol: ['SÉCURITÉ', 'ARMÉ'], pg: 'OXYGÈNE', pt: ['seat'] }, { id: 'probeH', l: 'RÉCHAUFFAGE SONDES', t: 'pb', pg: 'ÉLEC', pt: ['pitot', 'aoa'], lt: pbOn('probeH') }]},
 { g: 'Capteurs (niveau public)', w: 'écrans latéraux tactiles', c: [
  { id: 'radar', l: 'RADAR RBE2', t: 'sel', o: ['OFF', 'VEILLE', 'ON'], ol: ['ARRÊT', 'VEILLE', 'EN SERVICE'], pg: 'SYSTÈMES', pt: ['radar', 'f_dat'] }, { id: 'spectra', l: 'SPECTRA', t: 'pb', pg: 'SYSTÈMES', pt: ['spectra', 'f_dat'], lt: pbOn('spectra') }, { id: 'osfOn', l: 'OSF', t: 'pb', pg: 'SYSTÈMES', pt: ['osf', 'f_dat'], lt: pbOn('osfOn') }]},
 { g: 'Feux extérieurs', w: 'console droite', c: [{ id: 'beacon', l: 'ANTICOLLISION', t: 'sel', o: [false, true], ol: ['OFF', 'ON'], pg: 'ÉLEC', pt: ['bcn'] }, { id: 'nav', l: 'NAVIGATION', t: 'sel', o: [false, true], ol: ['OFF', 'ON'], pg: 'ÉLEC', pt: ['navL', 'navR', 'navT'] }, { id: 'strobe', l: 'ÉCLATS', t: 'sel', o: [false, true], ol: ['OFF', 'ON'], pg: 'ÉLEC', pt: ['stb'] }, { id: 'land', l: 'PHARE', t: 'sel', o: [false, true], ol: ['OFF', 'ON'], pg: 'ÉLEC', pt: ['land'] }]}];
function init(){ return { ground: true, bat: false, ext: false, apu: false, apuN: 0, alt1: true, alt2: true, es: [0, 0], n2: [0, 0], t5: [15, 15], thr: 'ARRET', lp1: true, lp2: true, xfeed: false, probeR: 'RENTRÉE', fcsT: false, fcsOK: 0, stick: 'N', stickT: 0, ped: 'N', pedT: 0, gear: 'DOWN', gp: 1, hook: 'HAUTE', catBar: 'RELEVÉE', pbrake: true,
  obogs: true, canopy: 'OUVERTE', seat: 'SÉCU', probeH: false, radar: 'OFF', spectra: false, osfOn: false, beacon: false, nav: false, strobe: false, land: false, hP: [0, 0], fuel: { w: 2100, f: 2600 }, t: 0, fl: null, flaps: 0, fp: 0, spd: 0, gearDn: true }; }
function kk(s){ var k = {}; k.ext = s.ext && s.ground; k.apuG = s.apu && s.apuN >= 95; k.g = [0, 1].map(function(i){ return s.es[i] === 2 && s['alt' + (i + 1)]; }); k.dc = s.bat || k.ext || k.apuG || k.g[0] || k.g[1]; k.ac = k.ext || k.apuG || k.g[0] || k.g[1];
  k.lp = [s.lp1 && k.dc, s.lp2 && k.dc]; k.press = [0, 1].map(function(i){ return k.lp[i] || (s.xfeed && k.lp[1 - i]) || s.es[i] === 2; }); k.fuelOn = s.thr !== 'ARRET'; k.burn = [0, 1].map(function(i){ return k.fuelOn && k.press[i] && s.es[i] >= 1 && s.n2[i] >= 20; });
  k.ign = [0, 1].map(function(i){ return s.es[i] === 1 && s.n2[i] >= 16 && k.fuelOn; }); k.motor = [0, 1].map(function(i){ return s.es[i] === 1 && s.n2[i] < 50 && k.apuG; }); k.H = [s.hP[0] > 200, s.hP[1] > 200]; k.HY = k.H[0] || k.H[1];
  k.fbw = k.dc && k.HY; k.scr = k.ac || (s.bat && !s.ground); k.ab = [0, 1].map(function(i){ return s.es[i] === 2 && s.thr === 'PC'; }); return k; }
function step(s, dt){ var k = kk(s); s.t += dt;
  if (s.apu) { if (!k.dc) s.apu = false; else s.apuN = near(s.apuN, 100, dt * 0.35); } else s.apuN = Math.max(0, s.apuN - dt * 20);
  for (var i = 0; i < 2; i++) { var tgt = s.thr === 'PC' || s.thr === 'SEC' ? 100 : 68;
    if (s.es[i] === 1) { if (!k.apuG && s.n2[i] < 50) { s.es[i] = 0; continue; } if (s.n2[i] < 50) s.n2[i] += dt * (k.burn[i] ? 4.5 : 3.5); else if (k.burn[i]) { s.n2[i] += dt * 3; if (s.n2[i] >= 68) s.es[i] = 2; } else s.n2[i] = Math.max(0, s.n2[i] - dt * 4); if (!k.fuelOn && s.n2[i] > 24) s.n2[i] = 24; }
    else if (s.es[i] === 2) { if (!k.fuelOn || !k.press[i]) s.es[i] = 0; else s.n2[i] = near(s.n2[i], tgt, dt * 0.9); } else s.n2[i] = Math.max(0, s.n2[i] - dt * 6);
    var t = k.burn[i] ? (s.es[i] === 1 ? 720 : (s.thr === 'PC' ? 880 : s.thr === 'SEC' ? 820 : 520)) : 15 + s.n2[i] * 0.5; s.t5[i] = near(s.t5[i], t, dt * (t > s.t5[i] ? 1.1 : 0.4));
    s.hP[i] = near(s.hP[i], s.es[i] === 2 ? 350 : s.n2[i] * 2, dt * 1.5); }
  var gt = s.gear === 'DOWN' ? 1 : 0; if (s.gp !== gt && k.HY && !s.ground) s.gp += Math.sign(gt - s.gp) * Math.min(Math.abs(gt - s.gp), dt / 4);
  s.stickT = Math.max(0, s.stickT - dt); if (!s.stickT) s.stick = 'N'; s.pedT = Math.max(0, s.pedT - dt); if (!s.pedT) s.ped = 'N'; if (s.fcsOK > 0 && s.fcsOK < 1) s.fcsOK = Math.min(1, s.fcsOK + dt / 6);
  var use = [0, 1].reduce(function(a, i){ return a + (k.burn[i] ? (s.thr === 'PC' ? 9000 : s.thr === 'SEC' ? 2200 : 450) : 0); }, 0) * dt / 3600; if (s.fuel.w > 0) s.fuel.w = Math.max(0, s.fuel.w - use); else s.fuel.f = Math.max(0, s.fuel.f - use);
  if (s.probeR === 'SORTIE' && !s.ground && s.fuel.w < 2100) s.fuel.w = Math.min(2100, s.fuel.w + dt * 15);   /* ravitaillement en vol [SIMULÉ] */ }
function ev(s){ var k = kk(s), p = {}, A = function(id, c, m){ p[id] = m ? [c, m] : c; };
  if (s.bat) { A('bat', 'el', k.ac ? null : 'blink'); A('f_bat', 'el', k.ac ? 'rev' : 'flow'); } if (k.ext) { A('extp', 'el'); A('f_ext', 'el', 'flow'); }
  if (s.apu && k.dc) { A('apu', s.apuN >= 95 ? 'hot' : 'me', s.apuN >= 95 ? null : 'blink'); if (k.apuG) A('f_apu', 'el', 'flow'); }
  if (k.dc) { A('avio', 'dat'); A('f_dat', 'dat', 'flow'); if (k.scr) { A('hud', 'dat'); A('etm', 'dat'); A('elg', 'dat'); A('eld', 'dat'); } }
  [0, 1].forEach(function(i){ var n = i + 1; if (k.g[i]) { A('e' + n + 'alt', 'el'); A('f_alt' + n, 'el', 'flow'); } if (k.motor[i]) { A('e' + n + 'agb', 'me', 'blink'); A(i ? 'f_apuair2' : 'f_apuair', 'ah', 'flow'); }
    if (k.ign[i]) A('e' + n + 'ig', 'ig', 'blink'); if (k.burn[i]) A('e' + n + 'core', 'hot', s.es[i] === 1 ? 'blink' : null); else if (s.n2[i] > 2) A('e' + n + 'core', 'me', 'dim'); if (s.n2[i] > 8) A('e' + n + 'fan', 'me', 'flow');
    if (k.ab[i]) { A('e' + n + 'ab', 'fire', 'flow'); A('e' + n + 'noz', 'hot'); } else if (s.es[i] === 2) A('e' + n + 'noz', 'hot', 'dim'); if (k.dc && (s.es[i] || k.fuelOn)) A('e' + n + 'fadec', 'dat');
    if (k.lp[i]) A(i ? 'lpR' : 'lpL', 'fu'); if (k.burn[i]) A(i ? 'f_fu2' : 'f_fu1', 'fu', 'flow'); else if (k.press[i]) A(i ? 'f_fu2' : 'f_fu1', 'fu', 'st'); if (s.es[i] === 2) { A('e' + n + 'hp', 'hg'); A(i ? 'f_h2' : 'f_h1', 'hg', 'flow'); A(i ? 'hydA' : 'hydB', 'hg'); } });
  ['tL', 'tR', 'tF'].forEach(function(t){ A(t, 'fu', 'dim'); }); if (s.xfeed && k.dc) { A('xfv', 'fu'); A('f_xf', 'fu', 'st'); } if (k.burn[0] || k.burn[1]) { A('f_fuW', 'fu', 'flow'); A('f_fuW2', 'fu', 'flow'); }
  if (s.probeR === 'SORTIE') A('probe', 'fu', s.ground ? null : 'blink');
  if (k.fbw) { A('fcs', 'dat'); A('f_fbw', 'dat', s.stick !== 'N' || s.ped !== 'N' || (s.fcsOK > 0 && s.fcsOK < 1) ? 'flow' : 'st'); A('f_hc', 'hg', 'st');
    if (s.stick === 'L' || s.stick === 'R') ['elevL1', 'elevL2', 'elevR1', 'elevR2'].forEach(function(x){ A(x, 'me', 'blink'); });
    if (s.stick === 'F' || s.stick === 'A') { ['cdL', 'cdR', 'elevL1', 'elevR1'].forEach(function(x){ A(x, 'me', 'blink'); }); } if (s.ped !== 'N') A('rud', 'me', 'blink');
    if (s.fcsOK > 0 && s.fcsOK < 1) ['cdL', 'cdR', 'elevL1', 'elevR1', 'elevL2', 'elevR2', 'rud', 'slatL', 'slatR'].forEach(function(x){ A(x, 'me', 'blink'); }); }
  if (s.obogs && s.es.some(function(e){ return e === 2; })) { A('obogs', 'ac'); A('f_o2', 'ac', 'flow'); } if (s.seat === 'ARMÉ') A('seat', 'warn'); if (s.canopy === 'FERMÉE') A('canopy', 'grn');
  if (s.radar !== 'OFF' && k.ac) A('radar', 'dat', s.radar === 'ON' ? 'flow' : null); if (s.spectra && k.dc) A('spectra', 'dat'); if (s.osfOn && k.dc) A('osf', 'dat'); if (s.probeH && k.dc) { A('pitot', 'el'); A('aoa', 'el'); }
  var gm = s.gp > 0.99 ? ['grn', null] : (s.gp < 0.01 ? null : ['me', 'blink']); if (gm) ['ngear', 'mgL', 'mgR'].forEach(function(x){ A(x, gm[0], gm[1]); }); if (s.hook === 'BASSE') A('hook', 'warn'); if (s.catBar === 'ABAISSÉE') A('ngear', 'warn');
  if (k.HY) A('brk', 'hg'); if (k.dc) { if (s.nav) { A('navL', 'lr'); A('navR', 'lg'); A('navT', 'lt'); } if (s.beacon) A('bcn', 'lr', 'blink'); if (s.strobe) A('stb', 'lt', 'blink'); if (s.land) A('land', 'lt'); }
  var lv = []; [0, 1].forEach(function(i){ if (s.es[i] === 1) lv.push('MOTEUR ' + (i + 1) + ' : régime HP ' + s.n2[i].toFixed(0) + ' %' + (k.motor[i] ? ' · entraîné par l\'APU' : '') + (k.ign[i] ? ' · ALLUMAGE' : '') + (k.burn[i] ? ' · combustion · T5 ' + Math.round(s.t5[i]) + ' °C' : '')); if (k.ab[i]) lv.push('MOTEUR ' + (i + 1) + ' : POST-COMBUSTION'); });
  if (s.apu && s.apuN < 95) lv.push('APU : montée en régime ' + Math.round(s.apuN) + ' %');
  var memo = []; if (k.dc && !k.ac) memo.push([AM, 'BATTERIE SEULE']); if (s.seat !== 'ARMÉ' && s.canopy === 'FERMÉE') memo.push([AM, 'SIÈGE EN SÉCURITÉ']); if (s.hook === 'BASSE') memo.push([G, 'CROSSE BASSE']); if (s.probeR === 'SORTIE') memo.push([G, 'PERCHE SORTIE']); if (k.ab[0] || k.ab[1]) memo.push([AM, 'PC']);
  return { p: p, k: k, lv: lv, memo: memo }; }
function page(pg, s, d){ var k = d.k; if (!k.dc) return OFFSCR('Aucune source électrique : batterie, prise de parc ou APU'); if (!k.scr) return OFFSCR('Batterie seule au sol : écrans éteints (délestage). Démarrez l\'APU ou branchez la prise de parc.'); var b = '';
  if (pg === 'ÉLEC') { b += T(160, 14, 'ÉLECTRICITÉ', W, 12, 'middle'); [['BATTERIE', s.bat], ['PRISE PARC', k.ext], ['APU', k.apuG], ['ALT 1', k.g[0]], ['ALT 2', k.g[1]], ['ÉCRANS', k.scr]].forEach(function(r, i){ var x = 20 + (i % 3) * 100, y = 40 + Math.floor(i / 3) * 52; b += BX(x, y, 84, 38, r[1] ? G : GY) + T(x + 42, y + 16, r[0], r[1] ? W : GY, 11, 'middle') + T(x + 42, y + 30, r[1] ? 'EN LIGNE' : '—', r[1] ? G : GY, 9.5, 'middle'); }); }
  else if (pg === 'MOTEURS') { b += T(160, 14, 'MOTEURS M88-2', W, 12, 'middle'); [0, 1].forEach(function(i){ var x = i ? 240 : 80; b += ARC(x, 62, 32, s.n2[i], 105, 'HP', '%', G, 0.95) + ARC(x, 140, 30, s.t5[i], 1000, 'T5', '°C', s.t5[i] > 900 ? RD : G, 0.85) + T(x, 186, kk(s).ab[i] ? 'PC' : s.thr, kk(s).ab[i] ? AM : CY, 11, 'middle'); }); b += T(160, 100, 'APU ' + Math.round(s.apuN) + ' %', s.apuN >= 95 ? G : W, 11, 'middle'); }
  else if (pg === 'CARBURANT') { b += T(160, 14, 'CARBURANT', W, 12, 'middle') + T(160, 34, 'TOTAL ' + Math.round(s.fuel.w + s.fuel.f) + ' KG', G, 11, 'middle'); [['AILES', s.fuel.w, 50], ['FUSELAGE', s.fuel.f, 190]].forEach(function(r){ b += BX(r[2], 56, 90, 46, W) + T(r[2] + 45, 84, Math.round(r[1]), G, 13, 'middle') + T(r[2] + 45, 118, r[0], W, 9.5, 'middle'); }); b += T(160, 150, 'PERCHE ' + s.probeR + ' · INTERCOM ' + (s.xfeed ? 'OUVERTE' : 'FERMÉE'), CY, 10, 'middle'); }
  else if (pg === 'HYDRAU') { b += T(160, 14, 'HYDRAULIQUE · TRAIN', W, 12, 'middle'); [0, 1].forEach(function(i){ b += T(i ? 240 : 80, 60, Math.round(s.hP[i]) + ' bar', k.H[i] ? G : AM, 18, 'middle') + T(i ? 240 : 80, 80, 'CIRCUIT ' + (i + 1), W, 10, 'middle'); }); b += T(160, 120, 'TRAIN ' + (s.gp > 0.99 ? 'SORTI 3 VERTS' : s.gp < 0.01 ? 'RENTRÉ' : 'EN TRANSIT'), s.gp > 0.99 ? G : W, 11, 'middle') + T(160, 140, 'CROSSE ' + s.hook + ' · BARRE ' + s.catBar, CY, 10, 'middle') + T(160, 160, 'FREIN DE PARC ' + (s.pbrake ? 'SERRÉ' : 'DESSERRÉ'), s.pbrake ? AM : W, 10, 'middle'); }
  else if (pg === 'CDVE') { b += T(160, 14, 'COMMANDES DE VOL ÉLECTRIQUES', W, 12, 'middle') + T(160, 40, k.fbw ? 'CDVE EN SERVICE · LOI NORMALE' : 'CDVE : PAS DE PRESSION HYDRAULIQUE', k.fbw ? G : AM, 11, 'middle') + T(160, 70, 'TEST : ' + (s.fcsOK >= 1 ? 'BON' : s.fcsOK > 0 ? 'EN COURS ' + Math.round(s.fcsOK * 100) + ' %' : 'À FAIRE'), s.fcsOK >= 1 ? G : CY, 11, 'middle') + T(160, 100, 'MINI-MANCHE ' + s.stick + ' · PALONNIER ' + s.ped, W, 10, 'middle') + T(160, 130, 'Canards, élevons, becs, direction', CY, 10, 'middle'); }
  else if (pg === 'OXYGÈNE') { b += T(160, 14, 'OXYGÈNE · SIÈGE · VERRIÈRE', W, 12, 'middle') + T(160, 50, 'OBOGS ' + (s.obogs ? (s.es.some(function(e){ return e === 2; }) ? 'PRODUIT L\'OXYGÈNE' : 'EN ATTENTE (moteur arrêté)') : 'ARRÊT'), s.obogs ? G : AM, 11, 'middle') + T(160, 80, 'SIÈGE ' + (s.seat === 'ARMÉ' ? 'ARMÉ' : 'EN SÉCURITÉ'), s.seat === 'ARMÉ' ? G : AM, 12, 'middle') + T(160, 110, 'VERRIÈRE ' + s.canopy, s.canopy === 'FERMÉE' ? G : AM, 12, 'middle'); }
  else if (pg === 'SYSTÈMES') { b += T(160, 14, 'CAPTEURS', W, 12, 'middle') + T(160, 50, 'RADAR RBE2 : ' + s.radar, s.radar === 'ON' ? G : W, 11, 'middle') + T(160, 75, 'SPECTRA : ' + (s.spectra ? 'EN SERVICE' : 'ARRÊT'), s.spectra ? G : W, 11, 'middle') + T(160, 100, 'OSF : ' + (s.osfOn ? 'EN SERVICE' : 'ARRÊT'), s.osfOn ? G : W, 11, 'middle') + T(160, 140, 'Fonctions décrites au niveau public', GY, 9.5, 'middle'); }
  return SCR(b, d.memo); }
function on(s, id, v, prev){ var k = kk(s);
  if (id === 'st1' || id === 'st2') { var i = +id[2] - 1; if (s.es[i] === 0 && k.apuG) s.es[i] = 1; }
  if (id === 'gear' && s.ground && v === 'UP') { s.gear = 'DOWN'; return { revert: true }; } if (id === 'ext' && !s.ground) s.ext = false;
  if (id === 'fcsT' && k.fbw) s.fcsOK = 0.01;
  if (id === 'thr' && v === 'PC' && s.ground && s.catBar !== 'ABAISSÉE' && !s.pbrake) {} }
function ex(id, s, d){ var k = d.k, o = { ln: [] }, ln = function(c, t){ o.ln.push([c, t]); }, blk = function(t, go){ o.blk = t; o.go = go; };
  switch (id) {
  case 'bat': o.h = 'BATTERIE'; ln('el', 'La batterie alimente les barres essentielles : éclairage du poste, démarrage de l\'APU, communications de secours.'); ln('el', 'Au sol, sans autre source, les écrans restent éteints pour ménager la batterie : on démarre vite l\'APU.'); break;
  case 'ext': o.h = 'PRISE DE PARC'; if (!s.ground) { blk('En vol, pas de prise de parc.'); break; } ln('el', 'Groupe électrique de la piste ou du porte-avions : il alimente l\'avion sans moteur ni APU (préparation, chargement du système).'); break;
  case 'apu': o.h = 'APU — groupe auxiliaire de puissance'; if (!k.dc) { blk('Aucune source électrique : mettez la BATTERIE.', 'bat'); break; } ln('me', 'Petite turbine logée dans le fuselage : elle fournit l\'électricité au sol et entraîne le démarrage des M88, l\'un après l\'autre.'); ln('el', 'Quand elle est disponible (≈ 100 %), sa génératrice alimente les barres : les écrans s\'allument.'); break;
  case 'alt1': case 'alt2': { var i2 = +id[3] - 1; o.h = 'ALTERNATEUR ' + (i2 + 1); ln('me', 'Entraîné par le boîtier d\'accessoires du moteur : il fournit le courant alternatif de bord dès que le moteur tourne.'); if (s.es[i2] !== 2) blk('Moteur arrêté : l\'alternateur ne produit rien.', 'st' + (i2 + 1)); break; }
  case 'st1': case 'st2': { var j = +id[2] - 1; o.h = 'DÉMARRAGE MOTEUR ' + (j + 1); if (!k.apuG) { blk('L\'APU doit tourner et être disponible pour entraîner le moteur.', 'apu'); break; }
    ln('me', '1. L\'APU entraîne le corps haute pression du M88 par le boîtier d\'accessoires.'); ln('fu', '2. Manette au moins sur RALENTI : vers 20 % de régime, la régulation numérique (FADEC) injecte le carburant.'); ln('ig', '3. Allumage automatique : combustion, la température T5 monte (surveiller).'); ln('me', '4. Vers 50 %, l\'entraînement se désaccouple ; le moteur accélère seul jusqu\'au ralenti (≈ 68 %) [ESTIMÉ].');
    ln('dat', 'Usage : moteur 2 d\'abord, puis moteur 1 [SIMULÉ].'); if (s.thr === 'ARRET') blk('Manette sur ARRÊT : le carburant ne sera pas injecté. Passez la manette sur RALENTI.', 'thr'); break; }
  case 'thr': o.h = 'MANETTE DES GAZ (main gauche)'; ln('dat', 'Une seule manette commande les deux moteurs par la régulation numérique. Ses boutons (HOTAS) donnent accès aux fonctions sans lâcher la manette.'); ln('me', 'Crans : ARRÊT, RALENTI, PLEIN SEC (poussée maximale sans post-combustion, ≈ 50 kN par moteur), PC (jusqu\'à 75 kN par moteur, consommation multipliée).');
    ln('hot', 'Post-combustion : du carburant est brûlé dans le canal derrière la turbine ; la tuyère s\'ouvre. Utilisée au catapultage avec charge lourde, à la remise des gaz, en combat.'); break;
  case 'lp1': case 'lp2': o.h = 'POMPES BASSE PRESSION'; ln('fu', 'Pompes électriques de gavage dans les réservoirs : elles alimentent les pompes haute pression des moteurs.'); break;
  case 'xfeed': o.h = 'INTERCOMMUNICATION'; ln('fu', 'Relie les deux circuits d\'alimentation : un moteur peut être alimenté par l\'autre côté.'); break;
  case 'probeR': o.h = 'PERCHE DE RAVITAILLEMENT EN VOL'; ln('fu', 'Perche fixe à droite du pare-brise : le pilote l\'engage dans le panier d\'un ravitailleur (A330 MRTT ou un autre Rafale équipé d\'une nacelle de ravitaillement « nounou »).'); if (s.ground) ln('dat', 'Au sol : sans effet [SIMULÉ].'); break;
  case 'fcsT': o.h = 'TEST DES COMMANDES DE VOL'; if (!k.fbw) { blk('Pas de pression hydraulique : démarrez au moins un moteur.', 'st2'); break; } ln('dat', 'Les calculateurs vérifient chaque voie : canards, élevons, becs et direction bougent automatiquement. À faire avant le roulage.'); break;
  case 'stick': o.h = 'MINI-MANCHE (main droite)'; ln('dat', 'Le Rafale n\'a pas de câbles : le mini-manche envoie un ordre électrique aux calculateurs, qui commandent les servocommandes hydrauliques des canards et des élevons. Instable par conception, l\'avion est stabilisé en permanence par les calculateurs.'); ln('me', 'Le pilote demande un taux de roulis ou un facteur de charge ; les protections limitent l\'incidence et le facteur de charge (+9 g).'); if (!k.fbw) blk('Pas de pression hydraulique : les gouvernes ne bougent pas.', 'st2'); break;
  case 'ped': o.h = 'PALONNIER'; ln('dat', 'Gouverne de direction en vol ; au sol, orientation de la roue avant et freins (pointes de pieds).'); break;
  case 'gear': o.h = 'TRAIN'; if (s.ground) ln('me', 'Au sol, la rentrée est interdite par les contacteurs d\'amortisseurs.'); ln('hg', 'Manœuvre hydraulique ; train renforcé du Rafale M pour encaisser l\'appontage sans arrondi.'); break;
  case 'hook': o.h = 'CROSSE D\'APPONTAGE'; ln('me', 'Sortie en approche du porte-avions : le crochet doit attraper l\'un des trois brins tendus sur la piste oblique, qui arrêtent l\'avion en ≈ 100 m. Remontée après l\'arrêt pour dégager.'); ln('dat', 'Sur une base terrestre, elle peut aussi accrocher une barrière d\'arrêt d\'urgence.'); break;
  case 'catBar': o.h = 'BARRE DE CATAPULTAGE'; ln('me', 'Sur la jambe de train avant : abaissée, elle vient s\'engager dans la navette de la catapulte. La catapulte à vapeur C13 propulse l\'avion sur 75 m jusqu\'à la vitesse de vol (sortie 185 à 296 km/h) [RÉFÉRENCÉ Ministère des Armées].'); break;
  case 'pbrake': o.h = 'FREIN DE PARC'; ln('hg', 'Serré au parking et sur le pont ; desserré avant d\'être accroché à la catapulte.'); break;
  case 'obogs': o.h = 'OBOGS'; ln('ac', 'Le Rafale produit son oxygène à bord à partir d\'air prélevé sur les moteurs (tamis moléculaires) : pas de bouteilles à remplir, autonomie illimitée.'); if (!s.es.some(function(e){ return e === 2; })) ln('dat', 'Moteurs arrêtés : pas de production (bouteille de secours dans le siège).'); break;
  case 'canopy': o.h = 'VERRIÈRE'; ln('me', 'Verrière monobloc à ouverture électrique, fermée et verrouillée avant le roulage.'); break;
  case 'seat': o.h = 'SIÈGE ÉJECTABLE MARTIN-BAKER Mk16F'; ln('warn', 'Siège « zéro-zéro » : éjection possible à vitesse et hauteur nulles. Mis en SÉCURITÉ au sol, ARMÉ juste avant le roulage, remis en sécurité au parking.'); break;
  case 'probeH': o.h = 'RÉCHAUFFAGE DES SONDES'; ln('el', 'Sondes pitot et d\'incidence chauffées électriquement : les calculateurs de commandes de vol ont besoin d\'incidence et de vitesse exactes.'); break;
  case 'radar': o.h = 'RADAR RBE2 (antenne active)'; ln('dat', 'Radar multimode à balayage électronique : air-air, air-sol, suivi de terrain, cartographie. Description publique seulement.'); if (!k.ac) blk('Pas d\'alimentation alternative : démarrez l\'APU ou un moteur.', 'apu'); break;
  case 'spectra': o.h = 'SPECTRA'; ln('dat', 'Suite d\'autoprotection intégrée : détection des radars, lasers et départs de missiles, brouillage, leurres. Description publique seulement.'); break;
  case 'osfOn': o.h = 'OSF — optronique secteur frontal'; ln('dat', 'Capteur infrarouge et télémètre laser devant la verrière : détection et identification passives. Description publique seulement.'); break;
  case 'beacon': case 'nav': case 'strobe': case 'land': o.h = { beacon: 'ANTICOLLISION', nav: 'NAVIGATION', strobe: 'ÉCLATS', land: 'PHARE' }[id]; ln('lt', { beacon: 'Feu rouge à éclats : moteurs en marche.', nav: 'Rouge à gauche, vert à droite, blanc à l\'arrière.', strobe: 'Éclats blancs : être vu.', land: 'Phare sur la jambe avant (atterrissage, appontage de nuit).' }[id]); break;
  case 'ground': o.h = 'Situation'; ln('me', s.ground ? 'Au sol.' : 'En vol.'); break; }
  return o; }
function preset(n){ var s = init(); if (n === 'cold') return s; Object.assign(s, { bat: true, apu: true, apuN: 100, nav: true }); if (n === 'elec') return s;
  Object.assign(s, { es: [2, 2], n2: [68, 68], t5: [520, 520], thr: 'RALENTI', hP: [350, 350], beacon: true, canopy: 'FERMÉE', seat: 'ARMÉ', fcsOK: 1, apu: false, apuN: 0 }); return s; }
var snd = function(s, d){ var k = d.k; return { hum: k.ac ? 1 : 0, fan: k.dc ? 1 : 0, eng: [0, 1].map(function(i){ return { n: s.n2[i], burn: k.burn[i] }; }), motor: k.motor[0] || k.motor[1] || (s.gp > 0.01 && s.gp < 0.99), hyd: 0, ign: k.ign[0] || k.ign[1], air: s.apu ? 0.5 : 0 }; };
/* ---------- parcours ---------- */
function Q(t, n, o){ return Object.assign({ t: t, n: n }, o || {}); }
function K2(c, v, n, w, wt){ return { c: c, v: v, n: n, w: w, wt: wt }; }
function vol(base){ var dep = base ? 'Landivisiau (LFRJ), piste 25' : 'porte-avions Charles-de-Gaulle', arr = base ? 'Landivisiau (LFRJ), piste 25' : 'porte-avions Charles-de-Gaulle';
  var a = [
  Q('Briefing de mission', 'Météo, NOTAM, ' + (base ? 'piste en service 25 de Landivisiau (2 700 m)' : 'position et route du porte-avions, vent sur le pont (28 kt visés au catapultage)') + ', carburant, terrains de déroutement (' + (base ? 'Brest-Guipavas' : 'Landivisiau') + '), communications, procédures d\'urgence. Chaque mission commence par ce briefing.', { ph: 'Préparation', fl: { env: 'park' }, d: 5 }),
  Q('Équipement du pilote', 'Combinaison anti-g, gilet de sauvetage (mer), casque, masque à oxygène, harnais.', { d: 4 }),
  Q('Tour avion', 'Visite extérieure avec le mécanicien : radôme et sondes, canards, entrées d\'air sans objet (FOD), trains et pneus, ' + (base ? 'crosse verrouillée haute' : 'barre de catapultage et crosse') + ', tuyères, gouvernes, goupilles de sécurité retirées.', { ph: 'Au sol, à pied', d: 6 }),
  Q('Installation', 'Montée par l\'échelle, installation sur le siège Mk16F (incliné à 29°), sangles, branchement de l\'oxygène et de la combinaison anti-g, retrait des goupilles du siège.', { ph: 'Cockpit', d: 5 }),
  K2('bat', true, 'BATTERIE : l\'éclairage du poste et l\'APU sont alimentés.'),
  K2('apu', true, 'APU : la petite turbine démarre ; attendre « disponible ».', function(s){ return s.apuN >= 95; }, 'APU disponible'),
  K2('obogs', true, 'OBOGS sur marche : l\'oxygène sera produit dès qu\'un moteur tourne.'),
  K2('canopy', 'FERMÉE', 'Verrière fermée et verrouillée.'),
  Q('Chargement du système', 'Les écrans s\'allument : chargement de la mission (route, points, fréquences), alignement de la centrale inertielle' + (base ? '' : ' (sur le porte-avions, alignement sur les données du bâtiment)') + '.', { ph: 'Cockpit (suite)', d: 5 }),
  Object.assign(K2('thr', 'RALENTI', 'Manette sur RALENTI : le carburant sera injecté pendant le démarrage.'), { ph: 'Mise en route' }),
  K2('beacon', true, 'Anticollision : moteurs en démarrage.'),
  K2('st2', true, 'DÉMARRAGE MOTEUR 2 : l\'APU entraîne le M88 ; à 20 % le carburant est injecté.', function(s){ return s.es[1] === 2; }, 'Moteur 2 au ralenti'),
  K2('st1', true, 'DÉMARRAGE MOTEUR 1.', function(s){ return s.es[0] === 2; }, 'Moteur 1 au ralenti'),
  K2('apu', false, 'Les alternateurs ont pris le relais : APU arrêté.'),
  K2('fcsT', true, 'TEST DES COMMANDES DE VOL : les gouvernes s\'animent seules.', function(s){ return s.fcsOK >= 1; }, 'Test terminé'),
  K2('stick', 'A', 'Contrôle libre débattement : mini-manche en arrière, canards et élevons bougent.'), K2('ped', 'L', 'Palonnier : gouverne de direction.'),
  K2('probeH', true, 'Réchauffage des sondes.'), K2('nav', true, 'Feux de navigation.'), K2('seat', 'ARMÉ', 'Siège ARMÉ avant de rouler.'),
  K2('pbrake', false, base ? 'Frein de parc desserré : roulage vers la piste 25.' : 'Frein de parc desserré : le directeur de pont guide l\'avion vers la catapulte avant.'),
  Q(base ? 'Roulage vers la piste 25' : 'Roulage sur le pont', base ? 'Roulage sur les voies de circulation de la base, essais des freins, point d\'arrêt.' : 'Gestes du directeur de pont (« chien jaune ») : l\'avion est amené sur la catapulte avant, déflecteur de jet levé derrière lui.', { ph: 'Roulage', fl: { env: 'taxi', tIas: 10 }, d: 6 }),
  base ? K2('strobe', true, 'Feux à éclats : alignement sur la piste.') : K2('catBar', 'ABAISSÉE', 'Barre de catapultage abaissée : elle s\'engage dans la navette ; tensionnement.'),
  K2('thr', 'SEC', base ? 'Plein sec, contrôle des paramètres moteurs.' : 'Plein sec (ou PC selon la masse) : le pilote salue l\'officier catapulte, tête appuyée.'),
  Q(base ? 'Décollage' : 'Catapultage', base ? 'Lâcher des freins, accélération, rotation vers 125 kt [ESTIMÉ], décollage en moins de 400 m [RÉFÉRENCÉ fiche technique].' : '« Paré catapulte » : 75 m, ≈ 2 s, sortie ≈ 150 kt par rapport au pont [RÉFÉRENCÉ C13 : 185 à 296 km/h]. L\'avion quitte l\'étrave et prend son assiette seul.', { ph: 'Décollage', fl: { env: 'rwy', tIas: 150, acc: 30 }, d: 4 }),
  K2('gear', 'UP', 'Train rentré.'), K2('catBar', 'RELEVÉE', 'Barre de catapultage relevée.'),
  Q('Montée', 'Montée vers le niveau de transit, contact avec le contrôle militaire.', { ph: 'Après décollage', fl: { env: 'air', tAlt: 3000, rate: 6000, tIas: 350 }, w: function(s){ return s.fl.alt > 2900; } }),
  Q('Montée vers le niveau 250', 'Plein sec, environ 350 kt puis Mach 0,85.', { ph: 'Montée', fl: { tAlt: 25000, rate: 8000, tIas: 420 }, w: function(s){ return s.fl.alt >= 24900; } }),
  K2('radar', 'ON', 'Radar en service (description publique : recherche air-air, cartographie).'), K2('spectra', true, 'SPECTRA en service.'),
  Q('Mission (transit)', 'Navigation sur les points chargés, éventuellement ravitaillement en vol.', { ph: 'Croisière', fl: { tAlt: 25000, rate: 3000, tIas: 420 }, d: 6 }),
  K2('probeR', 'SORTIE', 'Perche sortie : contact avec le panier du ravitailleur.'), K2('probeR', 'RENTRÉE', 'Plein fait, perche rentrée.'),
  K2('radar', 'VEILLE', 'Radar en veille pour le retour.'),
  Q('Descente', base ? 'Descente vers Landivisiau.' : 'Retour vers le porte-avions : attente au-dessus du bâtiment (« marshal »), heure d\'appontage donnée.', { ph: 'Descente', fl: { tAlt: 2000, rate: 7000, tIas: 300 }, w: function(s){ return s.fl.alt <= 2100; } }),
  K2('gear', 'DOWN', 'Train sorti, trois verts.'), base ? K2('land', true, 'Phare allumé.') : K2('hook', 'BASSE', 'CROSSE BASSE : contrôlée par l\'officier d\'appontage.'),
  Q(base ? 'Approche piste 25' : 'Tour de piste du porte-avions', base ? 'Approche à vue ou aux instruments, 140 kt, pente 3°.' : 'Passage au-dessus du bâtiment à 800 ft, break, vent arrière, dernier virage ; finale à ≈ 120 kt, incidence constante, suivre la boule de l\'optique d\'appontage, guidé par l\'officier d\'appontage.', { ph: 'Approche', fl: { tAlt: 400, rate: 1200, tIas: 125 }, w: function(s){ return s.fl.alt <= 420; } }),
  Q(base ? 'Atterrissage' : 'Appontage', base ? 'Arrondi, toucher, freinage ; piste de 2 700 m.' : 'Pas d\'arrondi : l\'avion « tombe » sur le pont (≈ 4 à 5 m/s, train renforcé), plein gaz au contact en cas de brin manqué (« bolter »). La crosse accroche un des trois brins : arrêt en ≈ 100 m [RÉFÉRENCÉ Rafale M : 105 m].', { ph: 'Atterrissage', fl: { tAlt: 0, rate: 900, tIas: 120 }, w: function(s){ return s.fl.alt <= 5; } }),
  Q(base ? 'Fin de roulement' : 'Arrêt par le brin', base ? 'Ralentissement, dégagement de la piste.' : 'Le brin ramène légèrement l\'avion en arrière pour libérer la crosse.', { fl: { env: 'rwy', alt: 0, tAlt: 0, tIas: 0, acc: base ? 8 : 25 }, d: 3 }),
  K2('thr', 'RALENTI', 'Manette au ralenti.'), base ? K2('land', false, 'Phare éteint.') : K2('hook', 'HAUTE', 'Crosse relevée : le directeur de pont fait dégager la piste oblique.'),
  Q(base ? 'Roulage vers l\'abri' : 'Roulage sur le pont', base ? 'Roulage vers l\'abri de la flottille.' : 'Dégagement rapide : l\'avion suivant est déjà en finale (un appontage toutes les ≈ 60 s).', { ph: 'Roulage (arrivée)', fl: { env: 'taxi', tIas: 8 }, d: 5 }),
  K2('pbrake', true, 'Frein de parc serré, cales.'), K2('seat', 'SÉCU', 'Siège en SÉCURITÉ, goupilles remises.'), K2('radar', 'OFF', 'Radar arrêté.'), K2('spectra', false, 'SPECTRA arrêté.'),
  K2('thr', 'ARRET', 'Manette sur ARRÊT : les deux M88 s\'arrêtent.'), K2('beacon', false, 'Anticollision éteint.'), K2('canopy', 'OUVERTE', 'Verrière ouverte.'),
  Q('Débriefing', 'Compte rendu de vol, défauts signalés au mécanicien, analyse de l\'appontage (note de l\'officier d\'appontage) ou de l\'atterrissage.', { ph: 'Parking', fl: { env: 'park', tIas: 0 }, d: 5 }),
  K2('bat', false, 'Batterie coupée.'),
  Q('Fin du parcours', 'Rafale M · ' + dep + ' → mission → ' + arr + '.', { ph: 'Fin', d: 3 })];
  return a; }
var tours = { vol: { n: 'Parcours complet : porte-avions → mission → appontage', pre: 'cold', __gd: 1, build: function(){ return vol(false); } }, volBase: { n: 'Parcours complet : base aérienne de Landivisiau (LFRJ)', pre: 'cold', build: function(){ return vol(true); } },
  start: { n: 'Mise en route seule', st: [['bat', true, 'Batterie.'], ['apu', true, 'APU.', function(s){ return s.apuN >= 95; }, 'APU disponible'], ['thr', 'RALENTI', 'Manette sur RALENTI.'], ['st2', true, 'Démarrage moteur 2.', function(s){ return s.es[1] === 2; }, 'Ralenti'], ['st1', true, 'Démarrage moteur 1.', function(s){ return s.es[0] === 2; }, 'Ralenti'], ['apu', false, 'APU arrêté.'], ['fcsT', true, 'Test CDVE.', function(s){ return s.fcsOK >= 1; }, 'Test terminé']] } };
MOD.rafale = { snd: snd, name: 'Dassault Rafale M', sub: '2 Safran M88-2 avec post-combustion · APU · 2 circuits hydrauliques · commandes de vol électriques · version embarquée', vb: '0 0 400 600', svg: body + parts + labels, names: NM, ctl: ctl, init: init, step: step, ev: ev, page: page, ex: ex, on: on, tours: tours, preset: preset,
  pages: ['ÉLEC', 'MOTEURS', 'CARBURANT', 'HYDRAU', 'CDVE', 'OXYGÈNE', 'SYSTÈMES'], legend: ['el', 'dat', 'fu', 'hg', 'ah', 'ac', 'me', 'ig', 'hot', 'lt', 'fire'], presets: [['cold', 'Avion froid'], ['elec', 'Sous tension (APU)'], ['run', 'Moteurs en route']] };
})();`;
