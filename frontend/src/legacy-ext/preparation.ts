/** Salle de préparation du vol (demande de l'auteur du 06/12/2026 05:11) :
 *  « AVANT LE PARCOURS ET AVANT LA VISITE DE CONTROLE VISUEL DE L'AVION ON AJOUTE UNE SIMULATION "EN SALLE DE PRÉPARATION DE VOL".
 *    C'EST LE MOMENT QUI DURE PRES DE 2H (METTRE TEMPS REEL OU CHOIX TEMPS ACCÉLÉRÉ) PENDANT LEQUEL LE PILOTE PREPARE SUR CALCULS ET
 *    ANALYSE DES DOCUMENTS, LE VOL AVEC TOUTES SES ETAPES ET PROCÉDURES. »  Objectif rappelé : valider la formation complète.
 *
 *  Au début d'un parcours complet, avant le dossier de vol et la visite extérieure, l'élève entre en salle de préparation.
 *  Sept tâches, chacune avec sa durée de référence (total ≈ 2 h) [ESTIMÉ, pratique courante des équipages long-courriers] :
 *   1. Météo (choix de la météo de l'exercice, lecture du METAR)   2. NOTAM et documents   3. Route et navigation
 *   4. Carburant   5. Masse et centrage   6. Vent sur la piste   7. Étapes du vol et procédures
 *  Chaque tâche pose des questions dont la réponse est calculée sur les vraies données du vol (METAR, devis du simulateur, route) ;
 *  « Voir la correction » donne la méthode et le calcul. Le temps passe au rythme choisi : temps réel (1 h = 1 h) ou accéléré
 *  (1 h = 10 min). La préparation validée, l'élève va à l'avion. En mode automatique, l'instructeur fait la préparation devant
 *  l'élève, au même rythme. */
export const PREP_EXT = String.raw`(function(){
/* « Dans l'ordre réel » reprend le dossier du parcours choisi (26/12/2026 13:48) : seules les valeurs écrites dans ce dossier partent ; les autres sont marquées absentes par la page du cours */
function dossierOrdre(){ try { var c = DOCS.ctx(), L = c.L || {}, G = function(k){ try { var g = DOCS.D[k].gen(c); return String(g.txt || g.html || (typeof g === 'string' ? g : JSON.stringify(g))).replace(/<[^>]+>/g, ' '); } catch (e) { return ''; } }, v = { vol: c.flt, de: c.dep, a: c.dest, alt: c.altn }, T = function(x){ return x > 0 ? (x / 1000).toFixed(x < 10000 ? 2 : 1) : ''; }, o = G('ofp'), m;
  v.zfw = T(L.zfw); v.tow = T(L.tow); v.bloc = T(L.block); if (L.cg > 0) v.cg = L.cg.toFixed(1); else v.cg = L.cgOK ? 'dans la zone' : ''; ['v1', 'vr', 'v2', 'vapp'].forEach(function(k){ if (L[k] > 0) v[k] = String(L[k]); }); if (L.trim) v.ths = String(L.trim);
  if ((m = /NIVEAU (FL\d+)/.exec(o)) || (m = /ALTITUDE ([\d ]+ft)/.exec(o))) v.fl = m[1]; if ((m = /MACH 0?(\.\d+)/.exec(o))) v.mach = m[1];
  var N = o.match(/([A-Z0-9]{4}) \(([^)]*(?:\([^)]*\))?[^)]*)\)/g) || []; [['deN', 0], ['aN', 1]].forEach(function(q){ var x = N[q[1]] && /\((.*)\)$/.exec(N[q[1]]); if (x) v[q[0]] = x[1]; });
  if ((m = /SID (\w{4}) (\d\d[LCR]?)/.exec(G('sid'))) && m[1] === c.dep) { v.pdep = m[2]; v.sid = 'départ ' + m[2]; } if ((m = /Approche (ILS|RNP|RNAV|VOR|LOC)[^\d]*(\d\d[LCR]?) (\w{4})/.exec(G('app'))) && m[3] === c.dest) { v.parr = m[2]; v.ilsn = m[1] + ' ' + m[2]; }
  var W = G('metar'), met = function(k){ var x = new RegExp('METAR ' + k + ' \\d{6}Z (?:AUTO )?(VRB|\\d{3})(\\d{2,3})(?:G\\d+)?KT[^\\n]*? (M?\\d\\d)/M?\\d\\d (Q|A)(\\d{4})').exec(W); return x && { vent: x[1] + '/' + x[2], t: x[3].replace('M', '-').replace(/^(-?)0(\d)/, '$1$2'), q: x[4] === 'Q' ? String(+x[5]) : String(Math.round(+x[5] / 100 * 33.8639)) }; }, d = met(c.dep), a = met(c.dest); if (d) { v.vent = d.vent; v.tempd = d.t; v.qnhd = d.q; } if (a) { v.qnha = a.q; v.venta = a.vent; }
  Object.keys(v).forEach(function(k){ if (!v[k] || v[k] === 'NaN') delete v[k]; }); localStorage.setItem('ps-ordre-vol', JSON.stringify({ ac: ACK, n: (MI && MI.n) || (v.de + ' → ' + v.a), v: v, maj: (function(){ try { var a = __PS_RECAP__.amend(c); return a ? a.L.map(function(l){ return l.t; }).concat(a.L.reduce(function(o, l){ return o.concat(l.m.map(function(m){ return m.t; })); }, []), a.chif) : []; } catch (e) { return []; } })() })); return v; } catch (e) { return null; } }
window.__PS_ORDRE__ = dossierOrdre;
if (window.__PS_PREP__) return;
var P = window.__PS_PREP__ = { done: {}, open: false, key: null, ans: {}, ok: {}, t0: null, first: {} };
var css = document.createElement('style');
css.textContent = '#ps-prep{position:fixed;inset:0;z-index:900;display:none;background:radial-gradient(ellipse at 30% 20%,#1d3550 0,#1a1815 55%,#12100d 100%);color:#e8eef2;font:14px/1.45 Inter,sans-serif;overflow:auto}' +
  '#ps-prep .in{max-width:1100px;margin:0 auto;padding:14px 16px 90px}#ps-prep h2{margin:0;font:700 26px "Barlow Condensed",Inter,sans-serif;letter-spacing:.04em}#ps-prep .sub{color:#9fb3c4;font-size:13px}' +
  '#ps-prep .clk{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:10px 0;padding:8px 12px;background:#201e1b;border:1px solid #2b4459;border-radius:10px}#ps-prep .clk b{color:#7dd3fc;font:700 18px "JetBrains Mono",monospace}' +
  '#ps-prep .clk select{background:#1a1815;color:#e8eef2;border:1px solid #38bdf8;border-radius:8px;padding:5px 8px;font:600 13px Inter,sans-serif}#ps-prep .bar{height:6px;background:#2f2d2a;border-radius:4px;flex:1 1 160px;overflow:hidden}#ps-prep .bar i{display:block;height:100%;background:#3ddc84}' +
  '#ps-prep .gr{display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:14px}@media (max-width:760px){#ps-prep .gr{grid-template-columns:1fr}}' +
  '#ps-prep .tk{display:flex;flex-direction:column;gap:6px}#ps-prep .tk button{display:flex;gap:8px;align-items:center;text-align:left;padding:9px 10px;border-radius:10px;border:1px solid #2b4459;background:#24221f;color:#e8eef2;font:600 14px Inter,sans-serif;cursor:pointer}' +
  '#ps-prep .tk .ico{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:30px;border:1px solid #38bdf8;border-radius:8px;background:#24221f;cursor:pointer;font-size:17px;box-shadow:0 0 0 0 #38bdf8;transition:box-shadow .2s}#ps-prep .tk .ico:hover,#ps-prep .tk .ico:focus{box-shadow:0 0 0 3px #38bdf866;outline:none}' +
  '#ps-prep .tk button.cur{border-color:#38bdf8;box-shadow:0 0 0 2px #38bdf855}#ps-prep .tk button.ok{border-color:#3ddc84;background:#0f2a1c}#ps-prep .tk small{margin-left:auto;color:#9fb3c4;font-weight:500}' +
  '#ps-prep .card{background:#1e1c19;border:1px solid #2b4459;border-radius:12px;padding:14px}#ps-prep .card h3{margin:0 0 4px;font:700 20px "Barlow Condensed",Inter,sans-serif;color:#7dd3fc}' +
  '#ps-prep .q{margin:10px 0;padding:10px;border-radius:10px;background:#1a1815;border:1px solid #22384d}#ps-prep .q label{display:block;font-weight:600;margin-bottom:6px}#ps-prep .q input,#ps-prep .q select{background:#14120f;color:#fff;border:1px solid #38bdf8;border-radius:8px;padding:6px 8px;font:600 15px "JetBrains Mono",monospace;width:150px}' +
  '#ps-prep .q .r{margin-top:6px;font-size:13px}#ps-prep .q .r.good{color:#86efac}#ps-prep .q .r.bad{color:#fca5a5}#ps-prep .q .cor{margin-top:6px;padding:8px;border-left:3px solid #fbbf24;background:#1b1a0e;color:#fde68a;font-size:13px;display:none}' +
  '#ps-prep .data{font:13px/1.6 "JetBrains Mono",monospace;background:#14120f;border-radius:8px;padding:8px 10px;color:#cde;white-space:pre-wrap;overflow-wrap:anywhere}' +
  '#ps-prep .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#ps-prep .acts button{padding:9px 13px;border-radius:10px;border:1px solid #38bdf8;background:#24221f;color:#e0f2fe;font:700 14px "Barlow Condensed",Inter,sans-serif;letter-spacing:.04em;cursor:pointer}' +
  '#ps-prep .acts button.go{background:#1f6b3a;border-color:#3ddc84;color:#fff}#ps-prep .acts button:disabled{opacity:.45;cursor:not-allowed}#ps-prep .x.x{position:fixed;top:10px;left:auto!important;right:52px!important;width:auto!important;margin:0;padding:0;z-index:2;white-space:nowrap}#ps-prep .in [data-ordre]{max-width:calc(100% - 120px)!important}' +
  '#ps-prep .room{font-size:13px;color:#9fb3c4;margin:2px 0 8px}#b-prep{white-space:nowrap}';
document.head.appendChild(css);
var R = document.createElement('div'); R.id = 'ps-prep'; R.setAttribute('role', 'dialog'); R.setAttribute('aria-label', 'Salle de préparation du vol'); document.body.appendChild(R);

/* ---------- données du vol ---------- */
function C(){ try { return DOCS.ctx(); } catch (e) { return {}; } }
function met(i){ try { return WXS.met[i] || {}; } catch (e) { return {}; } }
function ls(){ try { if (typeof LS !== 'undefined' && LS.trip == null && typeof lsInit === 'function') lsInit(); return LS; } catch (e) { return {}; } }
function wb(){ try { return WB[ACK] || {}; } catch (e) { return {}; } }
function f0(v){ return isFinite(v) ? Math.round(v).toLocaleString('fr-FR') : '—'; }
function rwy(){ try { var d = ATC.dep || C().dep, id = MI.depRw; if (!id) { var a = APTS[d]; id = a && a.rw && a.rw[0] && a.rw[0][0]; } var r = rwStart(d, id); return { id: id, hdg: Math.round((r.hdg + 360) % 360) }; } catch (e) { return null; } }
function hm(s){ s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h + ' h ' + String(m).padStart(2, '0'); }

/* ---------- tâches : [clé, titre, minutes de référence, construction] ---------- */
function T(){
  var c = C(), dep = c.dep || (typeof ATC !== 'undefined' && ATC.dep) || '', dest = c.dest || (MI && MI.dest) || '', M = met(dep), L = ls(), W = wb(), rw = rwy(), fw = A.kind === 'fw';
  var trip = L.trip, cont = L.cont != null ? L.cont : Math.round((trip || 0) * 0.05), block = L.block, zfw = L.zfw, tow = L.tow;
  var wd = M.vrb ? null : M.dir, ws = M.spd || 0, diff = rw && wd != null ? (wd - rw.hdg) * Math.PI / 180 : 0, hw = Math.round(ws * Math.cos(diff)), xw = Math.round(Math.abs(ws * Math.sin(diff)));
  return [
    ['meteo', '🌦 Météo du vol', 20, {
      intro: 'Choisissez la météo de l\'exercice (ou gardez la météo réelle), puis lisez le METAR du terrain de départ. Les zones choisies apparaîtront au radar, sur la carte et sur la TEMSI.',
      data: 'METAR ' + dep + ' : ' + (M.raw || '—') + '\nMETAR ' + dest + ' : ' + (met(dest).raw || '—'),
      btn: [['🌦 Choisir la météo de l\'exercice', function(){ var b = document.getElementById('ps-wxb'); if (b) b.click(); }], ['📄 Ouvrir METAR / TAF', function(){ try { DOCS.open('metar'); } catch (e) {} }], ['🌍 Vraie météo du trajet (Windy)', function(){ try { var r = DOCS.route(), W = window.__PS_CARTES__ && __PS_CARTES__.windy(DOCS.ctx(), { route: function(){ return r.pts; } }); window.open(W ? W.url : 'https://www.windy.com', '_blank', 'noopener'); } catch (e) {} }]],
      q: [['qnh', 'QNH au départ (hPa)', M.qnh, 0, 'Le QNH est le groupe « Q » du METAR (ex. Q1013 → 1013 hPa) ; aux États-Unis, « A2992 » = 29,92 inHg ≈ 1013 hPa.'],
          ['ws', 'Vitesse du vent au départ (kt)', ws, 0, 'Le vent est le groupe « dddffKT » : les 3 premiers chiffres = direction, les 2 suivants = vitesse en nœuds (G = rafales).']] }],
    ['notam', '📋 NOTAM et documents', 10, {
      intro: 'Lisez les NOTAM et l\'OFP. Repérez le terrain de dégagement prévu à l\'arrivée.',
      btn: [['📋 Ouvrir les NOTAM', function(){ try { DOCS.open('notam'); } catch (e) {} }], ['🗺 Ouvrir l\'OFP', function(){ try { DOCS.open('ofp'); } catch (e) {} }]],
      q: [['altn', 'Terrain de dégagement à l\'arrivée (code OACI, 4 lettres)', c.altn || '', 'txt', 'Le dégagement figure sur l\'OFP et le plan de vol OACI (case 16 : « 2e aérodrome de dégagement »). Pour ' + dest + ' : ' + (c.altn || '—') + '.']] }],
    ['route', '🗺 Route et navigation', 15, {
      intro: 'Étudiez la route : points, distance, temps de vol. Ouvrez la carte de route.',
      data: 'Départ ' + dep + ' → arrivée ' + dest + '\nPoints du plan de vol : ' + ((window.FPLN && FPLN.pts) ? FPLN.pts.map(function(p){ return p[2] || '·'; }).join(' – ') : '—'),
      btn: [['🗺 Carte de route', function(){ try { DOCS.open('route'); } catch (e) {} }]],
      q: [['dist', 'Distance orthodromique ' + dep + ' → ' + dest + ' (km, à 2 % près)', L.dist, 0.02, 'Distance du grand cercle entre les deux aérodromes, donnée par l\'OFP (ou d = 6 371 × arccos(sin φ1 sin φ2 + cos φ1 cos φ2 cos Δλ) km).']] }],
    ['fuel', '⛽ Carburant', 20, {
      intro: 'Établissez le bilan carburant : délestage (étape), réserve de route 5 %, dégagement, réserve finale 30 min, roulage.',
      data: 'Délestage (OFP) : ' + f0(trip) + ' kg\nDégagement : ' + f0(W.alt) + ' kg · Réserve finale 30 min : ' + f0(W.res30) + ' kg · Roulage : ' + f0(W.taxi) + ' kg' + (L.extra ? ' · Supplément : ' + f0(L.extra) + ' kg' : ''),
      btn: [['⛽ Bilan carburant', function(){ try { DOCS.open('fuel'); } catch (e) {} }], ['🧮 Formulaires de calculs du vol', function(){ try { CALCF.open(); } catch (e) {} }]],
      q: [['cont', 'Réserve de route = 5 % du délestage (kg, à 2 % près)', cont, 0.02, 'Réserve de route = 5 % × délestage = 0,05 × ' + f0(trip) + ' = ' + f0(cont) + ' kg.'],
          ['block', 'Carburant au bloc = roulage + délestage + réserve de route + dégagement + réserve finale (kg, à 1 % près)', block, 0.01,
           'Bloc = ' + f0(W.taxi) + ' + ' + f0(trip) + ' + ' + f0(cont) + ' + ' + f0(W.alt) + ' + ' + f0(W.res30) + (L.extra ? ' + ' + f0(L.extra) : '') + ' = ' + f0(block) + ' kg' + (L.short ? ' (limité par la capacité des réservoirs)' : '') + '.']] }],
    ['masse', '⚖️ Masse et centrage', 20, {
      intro: 'Calculez la masse sans carburant (ZFW) et la masse au décollage (TOW), puis vérifiez les limites.',
      data: 'Masse de base (DOW) : ' + f0(W.dow) + ' kg · Passagers : ' + f0(L.pax) + ' × ' + f0(W.stdPax) + ' kg' + (L.child ? ' + ' + L.child + ' enfants × ' + f0(W.child) + ' kg' : '') + '\nBagages : ' + f0(L.bagM) + ' kg · Fret : ' + f0(L.cargo) + ' kg · Carburant au bloc : ' + f0(block) + ' kg · Roulage : ' + f0(W.taxi) + ' kg\nMTOW (masse max. au décollage) : ' + f0(W.mtow) + ' kg',
      btn: [['⚖️ Devis de masse', function(){ try { DOCS.open('loadsheet'); } catch (e) {} }]],
      q: [['zfw', 'ZFW = DOW + passagers + bagages + fret (kg, à 1 % près)', zfw, 0.01, 'ZFW = ' + f0(W.dow) + ' + ' + f0(L.paxM) + ' + ' + f0(L.bagM) + ' + ' + f0(L.cargo) + ' = ' + f0(zfw) + ' kg.'],
          ['tow', 'TOW = ZFW + carburant au bloc − roulage (kg, à 1 % près)', tow, 0.01, 'TOW = ' + f0(zfw) + ' + ' + f0(block) + ' − ' + f0(W.taxi) + ' = ' + f0(tow) + ' kg ' + (tow <= W.mtow ? '≤' : '>') + ' MTOW ' + f0(W.mtow) + ' kg.'],
          ['mtowok', 'La masse au décollage respecte-t-elle la MTOW ? (oui / non)', tow <= W.mtow ? 'oui' : 'non', 'txt', 'On compare la TOW calculée à la MTOW du devis : ' + f0(tow) + ' kg ' + (tow <= W.mtow ? '≤' : '>') + ' ' + f0(W.mtow) + ' kg.']] }],
    ['vent', '🛫 Vent sur la piste', 15, {
      intro: 'Décomposez le vent du METAR sur l\'axe de la piste de départ : vent de face et vent de travers.',
      data: 'Piste ' + (rw ? rw.id + ' (axe ' + rw.hdg + '°)' : '—') + ' · Vent : ' + (wd == null ? 'variable' : wd + '°') + ' / ' + ws + ' kt',
      btn: [['🛫 Performances', function(){ try { DOCS.open('perf'); } catch (e) {} }]],
      q: wd == null || !rw ? [['hw', 'Vent variable ou absent : composante de face (kt)', 0, 2, 'Vent variable : on ne retient pas de vent de face (sécurité).']] :
        [['hw', 'Composante de vent de face (kt, à 2 kt près ; négatif = vent arrière)', hw, 2, 'Vent de face = V × cos(θ) avec θ = ' + wd + ' − ' + rw.hdg + ' = ' + Math.round(((wd - rw.hdg) + 540) % 360 - 180) + '° → ' + ws + ' × cos(θ) ≈ ' + hw + ' kt.'],
         ['xw', 'Composante de vent de travers (kt, à 2 kt près)', xw, 2, 'Vent de travers = V × |sin(θ)| ≈ ' + ws + ' × ' + Math.abs(Math.sin(diff)).toFixed(2) + ' ≈ ' + xw + ' kt (à comparer à la limite de l\'appareil).']] }],
    ['etapes', '🧭 Étapes du vol et procédures', 20, {
      intro: 'Relisez toutes les étapes du vol, du dossier de vol au parking, et les procédures d\'urgence de départ.',
      data: phasesTxt(),
      q: [['v1', 'Panne moteur AVANT V1 : on continue le décollage ou on l\'interrompt ? (continuer / interrompre)', 'interrompre', 'txt', 'Avant V1, la piste restante permet de s\'arrêter : on interrompt le décollage. Après V1, on continue (la distance d\'arrêt n\'est plus garantie).'],
          ['clr', 'Altitude initiale de la clairance de départ du simulateur (ft)', fw ? 5000 : 1500, 0, 'La clairance IFR du simulateur : « climb and maintain 5000 feet » (avions) ; montée initiale vers 1 500 ft pour les hélicoptères.']] }]
  ];
}
function phasesTxt(){ try { var out = [], seen = {}; (GD.steps || []).forEach(function(s, i){ if (!seen[s.ph]) { seen[s.ph] = 1; out.push('▸ ' + s.ph); } out.push('   ' + (i + 1) + '. ' + String(s.t || '').replace(/<[^>]+>/g, '')); }); return out.join('\n'); } catch (e) { return ''; } }

/* ---------- vérification d'une réponse ---------- */
function check(q, v){ var tgt = q[2], tol = q[3];
  if (tol === 'txt') return String(v || '').trim().toLowerCase().replace(/\s+/g, ' ') === String(tgt).toLowerCase();
  var n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); if (!isFinite(n) || tgt == null || !isFinite(tgt)) return false;
  return tol < 1 && tol > 0 ? Math.abs(n - tgt) <= Math.abs(tgt) * tol + 0.5 : Math.abs(n - tgt) <= (tol || 0) + 0.5; }

/* ---------- affichage ---------- */
var CUR = 'meteo';
function elapsed(){ return P.t0 == null ? 0 : Math.max(0, (simMs - P.t0) / 1000); }
function render(){
  var L = T(), tot = L.reduce(function(a, t){ return a + t[2]; }, 0), done = L.filter(function(t){ return P.done[t[0]]; }), plan = done.reduce(function(a, t){ return a + t[2]; }, 0);
  var cur = L.filter(function(t){ return t[0] === CUR; })[0] || L[0], acc = +window.RSEL === 6 && !window.RT_LOCK, c = C();
  var h = '<button type="button" class="x acts" data-close aria-label="Fermer, reprendre plus tard" title="Reprendre plus tard" style="border:0;background:none"><span style="padding:8px 12px;border:1px solid #38bdf8;border-radius:10px;background:#24221f">Fermer</span></button><div class="in' + (P.mode || done.length || AUTO && AUTO.on ? '' : ' choix') + '"><p style="margin:4px 0 10px"><button type="button" data-ordre style="font:700 14px Inter,sans-serif;padding:10px 14px;min-height:44px;border-radius:10px;border:1px solid #ffd60a;background:#3a3208;color:#ffe45c;cursor:pointer;max-width:100%;text-align:left">📖 Cours : tous les gestes de ce vol, dans l\'ordre réel</button></p>'
    + '<h2>🏢 Salle de préparation du vol</h2><div class="sub">' + (c.flt || '') + ' · ' + (c.dep || '') + ' → ' + (c.dest || '') + ' · ' + (c.name || ACK) + ' — avant la visite extérieure de l\'avion</div>' + (window.__PS_PROFIL__ && __PS_PROFIL__.html ? __PS_PROFIL__.html() : '')
    + '<div class="ps-mode" role="group" aria-label="Comment veux-tu préparer ce vol ?"><button type="button" data-mode="guide" aria-pressed="' + (P.mode === 'guide') + '">' + (window.__PS_PGUIDE__ && __PS_PGUIDE__.reste() ? 'Reprendre la préparation guidée' : 'Préparation guidée') + '<small>' + (window.__PS_PGUIDE__ && __PS_PGUIDE__.reste() ? 'Étape ' + __PS_PGUIDE__.reste() : 'Chaque document, étape par étape, avec les explications') + '</small></button><button type="button" data-mode="libre" aria-pressed="' + (P.mode === 'libre') + '">Préparation sans guide<small>Tu organises seul tes sept tâches</small></button></div>'
    + '<div class="room">Table de préparation : dossier de vol, cartes, calculatrice. Durée de référence ≈ 2 h [ESTIMÉ]. ' + (AUTO && AUTO.on ? 'Mode automatique : l\'instructeur fait la préparation devant vous.' : '') + '</div>'
    + '<div class="clk">⏱ Temps de préparation <b>' + hm(elapsed()) + '</b> <span>/ ≈ ' + hm(tot * 60) + '</span><div class="bar"><i style="width:' + Math.round(plan / tot * 100) + '%"></i></div>'
    + '<label>Rythme <select data-rate><option value="real"' + (acc ? '' : ' selected') + '>Temps réel (1 h = 1 h)</option><option value="6"' + (acc ? ' selected' : '') + '>Accéléré (1 h = 10 min)</option></select></label>'
    + '<span>' + done.length + ' / ' + L.length + ' tâches validées</span></div><div class="gr"><div class="tk">'
    + L.map(function(t){ var m = /^(\S+)\s+(.*)$/.exec(t[1]) || [0, '', t[1]]; return '<button type="button" data-t="' + t[0] + '" class="' + (t[0] === cur[0] ? 'cur ' : '') + (P.done[t[0]] ? 'ok' : '') + '">' + (P.done[t[0]] ? '✅' : '⬜') + ' <span class="ico" data-res="' + t[0] + '" role="button" tabindex="0" title="Documents et ressources de l\'étape">' + m[1] + '</span> ' + m[2] + '<small>' + t[2] + ' min</small></button>'; }).join('')
    + '</div><div class="card"><h3>' + cur[1] + '</h3><p>' + cur[3].intro + '</p>' + (cur[3].data ? '<div class="data">' + esc(cur[3].data) + '</div>' : '')
    + '<div class="acts">' + (cur[3].btn || []).map(function(b, i){ return '<button type="button" data-b="' + i + '">' + b[0] + '</button>'; }).join('') + '</div>'
    + cur[3].q.map(function(q){ var id = cur[0] + '.' + q[0], a = P.ans[id], ok = P.ok[id];
        return '<div class="q"><label for="pq-' + id + '">' + q[1] + '</label><input id="pq-' + id + '" data-q="' + id + '" value="' + esc(a == null ? '' : a) + '" autocomplete="off" inputmode="' + (q[3] === 'txt' ? 'text' : 'decimal') + '">'
          + ' <span class="acts" style="display:inline-flex;margin:0"><button type="button" data-v="' + id + '">Vérifier</button><button type="button" data-c="' + id + '">Voir la correction</button></span>'
          + '<div class="r ' + (ok === true ? 'good' : ok === false ? 'bad' : '') + '">' + (ok === true ? '✔ Juste' + (P.first[id] ? ' du premier coup' : '') : ok === false ? '✘ À revoir' : '') + '</div><div class="cor" data-cor="' + id + '">' + esc(q[4]) + '</div></div>'; }).join('')
    + '<div class="acts">' + (P.done[cur[0]] ? '<span style="color:#86efac">✅ Tâche validée</span>' : '<button type="button" class="go" data-ok' + (cur[3].q.every(function(q){ return P.ok[cur[0] + '.' + q[0]] === true; }) ? '' : ' disabled') + '>Valider la tâche</button>') + '</div></div></div>'
    + '<div class="acts ps-finl" style="justify-content:flex-end;margin-top:14px"><button type="button" class="go" data-go' + (done.length === L.length ? '' : ' disabled') + '>✈ Préparation terminée : aller à l\'avion (visite extérieure)</button></div>'
    + '<p class="sub">Réponses calculées sur les données du vol du simulateur [CALCULÉ] ; les documents de l\'exploitant et de l\'appareil font foi. Score : ' + Object.keys(P.first).length + ' bonne(s) réponse(s) du premier coup.</p></div>';
  var y = R.scrollTop; R.innerHTML = h; R.scrollTop = y; }
/* ---------- icône de chaque tâche : documents liés et ressources en ligne (demande du 07/12/2026 07:30 : « en cliquant sur l'icône de
   chaque étape, on doit ouvrir tous les documents liés à l'étape ; ex. météo : le document météo, windy.com et une carte des reliefs ;
   idem pour les autres étapes : documents et ressources supplémentaires comme sur internet ») ---------- */
var RSRC = {
  meteo: { d: ['metar', 'atis', 'temsi', 'wintem'], w: function(g){ return [['🌬 Windy — vent, nuages, orages sur le trajet', g.windy], ['🌧 Windy — radar et satellite', g.windyRadar], ['📡 METAR / TAF officiels (aviationweather.gov)', 'https://aviationweather.gov/data/metar/?id=' + g.ids + '&hours=0&taf=1'], ['🛰 Météo-France Aéroweb (TEMSI, WINTEM officielles)', 'https://aviation.meteo.fr/'], ['⛰ Carte des reliefs (OpenTopoMap) au départ', g.topo], ['🗺 Google Maps relief au départ', g.gmTerrain]]; } },
  notam: { d: ['notam', 'ofp', 'fpl', 'techlog', 'manifest', 'notoc'], w: function(g){ return [['📋 NOTAM officiels (FAA NOTAM Search, mondial)', 'https://notams.aim.faa.gov/notamSearch/nsapp.html#/'], ['🇫🇷 SIA — AIP et NOTAM France', 'https://www.sia.aviation-civile.gouv.fr/'], ['🇪🇺 EUROCONTROL — information aéronautique', 'https://www.eurocontrol.int/'], ['📘 SKYbrary — documents de vol', 'https://skybrary.aero/']]; } },
  route: { d: ['route', 'sid', 'app', 'apt', 'fpl', 'ofp'], w: function(g){ return [['🧭 SkyVector — cartes aéronautiques du trajet', g.sky], ['⛰ Carte des reliefs du trajet (OpenTopoMap)', g.topoMid], ['🗺 Google Maps relief du trajet', g.gmMid], ['🛰 Google Maps satellite de l\'aérodrome de départ', g.gmSat], ['✈ Trafic en direct (Flightradar24)', g.fr24]]; } },
  fuel: { d: ['fuel', 'ofp', 'loadsheet'], w: function(g){ return [['📘 SKYbrary — politique carburant (EASA)', 'https://skybrary.aero/articles/fuel-planning'], ['🇪🇺 EASA — Easy Access Rules Air Operations', 'https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-air-operations'], ['⛽ IATA — suivi du prix du carburant', 'https://www.iata.org/en/publications/economics/fuel-monitor/']]; } },
  masse: { d: ['loadsheet', 'manifest', 'notoc', 'perf'], w: function(g){ return [['📘 SKYbrary — masse et centrage', 'https://skybrary.aero/articles/mass-and-balance'], ['🇪🇺 EASA — masses standard des passagers (Air Ops)', 'https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-air-operations'], ['✈ Airbus — caractéristiques des appareils', 'https://aircraft.airbus.com/en/customer-care/fleet-wide-care/airport-operations-and-technical-data/aircraft-characteristics']]; } },
  vent: { d: ['metar', 'atis', 'perf', 'apt'], w: function(g){ return [['🌬 Windy — vent sur l\'aérodrome de départ', g.windyDep], ['🛰 Google Maps satellite des pistes', g.gmSat], ['🧮 Calculateur de vent de travers (E6BX)', 'https://e6bx.com/crosswind-calculator/'], ['📡 METAR officiel (aviationweather.gov)', 'https://aviationweather.gov/data/metar/?id=' + g.dep + '&hours=0&taf=1']]; } },
  etapes: { d: ['checklist', 'plan', 'sid', 'app', 'apt'], w: function(g){ return [['📘 SKYbrary — procédures et phases de vol', 'https://skybrary.aero/'], ['🇪🇺 EASA — règles Air Operations', 'https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-air-operations'], ['🛰 Google Maps satellite de l\'aérodrome d\'arrivée', g.gmSatDest]]; } }
};
function GEO(){ var c = C(), dep = c.dep || (typeof ATC !== 'undefined' && ATC.dep) || '', dest = c.dest || (MI && MI.dest) || '', a = (typeof APTS !== 'undefined' && APTS[dep]) || { lat: S.lat, lon: S.lon }, b = (typeof APTS !== 'undefined' && APTS[dest]) || a;
  var la = (a.lat + b.lat) / 2, lo = (a.lon + b.lon) / 2, dl = Math.max(Math.abs(a.lat - b.lat), Math.abs(a.lon - b.lon)), z = dl > 60 ? 3 : dl > 25 ? 4 : dl > 8 ? 5 : dl > 2 ? 7 : 9, W = null; try { W = window.__PS_CARTES__ && __PS_CARTES__.windy(DOCS.ctx(), { route: function(){ return DOCS.route().pts; } }); } catch (e) {}
  function f(x){ return (+x).toFixed(4); }
  return { dep: dep, dest: dest, ids: [dep, dest, c.altn].filter(Boolean).join(','), windy: W ? W.url : 'https://www.windy.com/?' + f(la) + ',' + f(lo) + ',' + z, windyRadar: 'https://www.windy.com/-Weather-radar-radar?radar,' + f(a.lat) + ',' + f(a.lon) + ',7', windyDep: 'https://www.windy.com/?' + f(a.lat) + ',' + f(a.lon) + ',11',
    topo: 'https://opentopomap.org/#map=9/' + f(a.lat) + '/' + f(a.lon), topoMid: 'https://opentopomap.org/#map=' + Math.min(z + 1, 9) + '/' + f(la) + '/' + f(lo), gmTerrain: 'https://www.google.com/maps/@' + f(a.lat) + ',' + f(a.lon) + ',10z/data=!5m1!1e4', gmMid: 'https://www.google.com/maps/@' + f(la) + ',' + f(lo) + ',' + z + 'z/data=!5m1!1e4',
    gmSat: 'https://www.google.com/maps/@' + f(a.lat) + ',' + f(a.lon) + ',14z/data=!3m1!1e3', gmSatDest: 'https://www.google.com/maps/@' + f(b.lat) + ',' + f(b.lon) + ',14z/data=!3m1!1e3', sky: 'https://skyvector.com/?ll=' + f(la) + ',' + f(lo) + '&chart=304&zoom=' + Math.max(1, 12 - z), fr24: 'https://www.flightradar24.com/' + f(la) + ',' + f(lo) + '/' + z }; }
function RES(k){ var r = RSRC[k]; if (!r) return; var g = GEO(), t = T().filter(function(x){ return x[0] === k; })[0], id = 'ps-res';
  var w = document.getElementById(id); if (w) w.remove(); w = document.createElement('div'); w.id = id;
  w.style.cssText = 'position:fixed;z-index:950;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100vw - 20px));max-height:min(80vh,640px);overflow-y:auto;overscroll-behavior:contain;background:#1e1c19f7;color:#e8eef2;border:2px solid #38bdf8;border-radius:14px;box-shadow:0 12px 40px #000c;font:14px/1.4 Inter,sans-serif;padding:12px 14px';
  var docs = r.d.filter(function(d){ try { return !!DOCS.has ? DOCS.has(d) : true; } catch (e) { return true; } });
  w.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font:700 18px Barlow Condensed,sans-serif;letter-spacing:.05em">' + esc(t ? t[1] : k) + ' — documents et ressources</b><button type="button" data-x aria-label="Fermer" style="background:none;border:0;color:#fff;font-size:20px;cursor:pointer">✕</button></div>'
    + '<div style="color:#94a3b8;font-size:12px;margin:2px 0 8px">' + esc(g.dep) + ' → ' + esc(g.dest) + ' · documents du dossier de vol, puis ressources en ligne (s\'ouvrent dans un nouvel onglet)</div>'
    + '<div style="font:700 12px JetBrains Mono,monospace;color:#7dd3fc;margin:6px 0 4px">📁 DOCUMENTS DU DOSSIER</div>'
    + docs.map(function(d){ var tt = d; try { tt = (DOCS.title && DOCS.title(d)) || d; } catch (e) {} return '<button type="button" data-doc="' + d + '" style="display:block;width:100%;text-align:left;margin:3px 0;padding:8px 10px;background:#262421;color:#fff;border:1px solid #2b3d50;border-radius:8px;cursor:pointer">📄 ' + esc(tt) + '</button>'; }).join('')
    + '<button type="button" data-alldocs style="margin:6px 0 2px;padding:8px 10px;background:#0f3d2a;color:#bbf7d0;border:1px solid #22c55e;border-radius:8px;cursor:pointer;font-weight:700">📂 Ouvrir tous les documents de l\'étape</button>'
    + '<div style="font:700 12px JetBrains Mono,monospace;color:#7dd3fc;margin:10px 0 4px">🌍 RESSOURCES EN LIGNE</div>'
    + r.w(g).map(function(x){ return '<a href="' + x[1] + '" target="_blank" rel="noopener" style="display:block;margin:3px 0;padding:8px 10px;background:#282623;color:#bfe3ff;border:1px solid #1e4a6e;border-radius:8px;text-decoration:none">' + esc(x[0]) + ' ↗</a>'; }).join('')
    + '<div style="color:#64748b;font-size:11px;margin-top:8px">Les ressources en ligne sont externes au simulateur [OFFICIEL] ou [RÉFÉRENCÉ] ; les documents du dossier sont générés par le simulateur.</div>';
  document.body.appendChild(w);
  w.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; if (b.dataset.x != null) { w.remove(); return; }
    if (b.dataset.doc) { NAV(docs, docs.indexOf(b.dataset.doc), w); return; }
    if (b.dataset.alldocs != null) NAV(docs, 0, w); }); }
/* lecture des documents de l'étape un à un : barre « ◀ 2 / 4 ▶ » au-dessus de la visionneuse ; le panneau revient à la fermeture */
function NAV(L, i, w){ var n = document.getElementById('ps-resnav'); if (!n) { n = document.createElement('div'); n.id = 'ps-resnav'; n.style.cssText = 'position:fixed;z-index:80;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:#1e1c19f2;border:1px solid #38bdf8;border-radius:12px;padding:6px 10px;color:#e8eef2;font:700 14px Inter,sans-serif;box-shadow:0 8px 24px #000a'; document.body.appendChild(n); }
  var was = P.open; if (was) { hide(); back(true); } if (w) w.style.display = 'none';   /* comme les boutons de la salle : la salle s'efface, « ↩ Retour » la ramène */
  function go(k){ i = (k + L.length) % L.length; try { DOCS.open(L[i]); } catch (e) {} var tt = L[i]; try { tt = DOCS.title(L[i]) || L[i]; } catch (e) {}
    n.innerHTML = '<button type="button" data-p style="background:#262421;color:#fff;border:1px solid #2b3d50;border-radius:8px;padding:6px 10px;cursor:pointer">◀</button><span>' + (i + 1) + ' / ' + L.length + ' · ' + esc(String(tt).replace(/\s*\(.*$/, '').slice(0, innerWidth < 500 ? 22 : 40)) + '</span><button type="button" data-n style="background:#262421;color:#fff;border:1px solid #2b3d50;border-radius:8px;padding:6px 10px;cursor:pointer">▶</button><button type="button" data-q aria-label="Fermer" style="background:none;border:0;color:#fff;font-size:18px;cursor:pointer">✕</button>'; }
  n.onclick = function(e){ var b = e.target.closest('button'); if (!b) return; if (b.dataset.p != null) go(i - 1); else if (b.dataset.n != null) go(i + 1); else if (b.dataset.q != null) end(); };
  function end(){ clearInterval(tk); n.remove(); try { DOCS.close(); } catch (e) {} if (was) { back(false); show(); } if (w && w.isConnected) w.style.display = ''; }
  var tk = setInterval(function(){ var v = document.getElementById('docv'); if (!v || v.hidden || !v.getClientRects().length) { clearInterval(tk); if (n.isConnected) n.remove(); if (w && w.isConnected) w.style.display = ''; } }, 600);
  go(i); }
window.__PS_RES__ = { open: RES, list: RSRC, geo: GEO };
function esc(t){ return String(t).replace(/[&<>"]/g, function(x){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]; }); }
function qOf(id){ var p = id.split('.'), t = T().filter(function(x){ return x[0] === p[0]; })[0]; return t && t[3].q.filter(function(q){ return q[0] === p[1]; })[0]; }
R.addEventListener('input', function(e){ var i = e.target.closest('[data-q]'); if (i) P.ans[i.dataset.q] = i.value; });
R.addEventListener('change', function(e){ var s = e.target.closest('[data-rate]'); if (s) { var b = document.getElementById('b-rate'); if (b) { b.value = s.value; b.dispatchEvent(new Event('change')); } setTimeout(render, 300); } });
R.addEventListener('click', function(e){ var t = e.target;
  var rs = t.closest('[data-res]'); if (rs) { e.stopPropagation(); RES(rs.dataset.res); return; }
  var k = t.closest('[data-t]'); if (k) { CUR = k.dataset.t; render(); return; }
  var b = t.closest('[data-b]'); if (b) { var cur = T().filter(function(x){ return x[0] === CUR; })[0]; hide(); back(true); try { cur[3].btn[+b.dataset.b][1](); } catch (er) {} return; }   // l'outil s'ouvre par-dessus le simulateur ; un bouton ramène à la salle
  var v = t.closest('[data-v]'); if (v) { var id = v.dataset.v, q = qOf(id), ok = q && check(q, P.ans[id]); if (ok && P.ok[id] === undefined) P.first[id] = 1; P.ok[id] = !!ok; render(); return; }
  var c = t.closest('[data-c]'); if (c) { var d = R.querySelector('[data-cor="' + c.dataset.c + '"]'); if (d) d.style.display = 'block'; if (P.ok[c.dataset.c] !== true) P.seen = 1; return; }
  if (t.closest('[data-ok]')) { P.done[CUR] = 1; var L = T(), nx = L.filter(function(x){ return !P.done[x[0]]; })[0]; if (nx) CUR = nx[0]; render(); return; }
  if (t.closest('[data-go]')) { finish(); return; }
  /* 26/12/2026 (auteur, 12:16 et 12:17) : de la salle de préparation vers le cours, partie « Dans l'ordre réel », pour l'aéronef du parcours choisi. Nouvel onglet : la préparation en cours n'est pas perdue. */
  if (t.closest('[data-ordre]')) { var h9 = '#/cours/aeronef/' + ACK + '/ordre:0' + (dossierOrdre() ? ':dossier' : ''), w9 = null; try { var L9 = parent.location; w9 = window.open(L9.href.split('#')[0] + h9, '_blank'); } catch (er) {} if (!w9) try { parent.location.hash = h9; } catch (er2) {} return; }
  if (t.closest('[data-close]')) { hide(); return; }
});
var BK = document.createElement('button'); BK.type = 'button'; BK.id = 'ps-prepback'; BK.textContent = '↩ Retour à la salle de préparation'; BK.style.cssText = 'position:fixed;z-index:4000;left:50%;transform:translateX(-50%);top:8px;display:none;padding:9px 14px;border-radius:12px;border:2px solid #3ddc84;background:#0f2a1c;color:#fff;font:700 15px Barlow Condensed,Inter,sans-serif;letter-spacing:.04em;cursor:pointer;box-shadow:0 6px 20px #000a';
BK.onclick = function(){ back(false); try { DOCS.close(); } catch (e) {} try { CALCF.close(); } catch (e) {} var w = document.getElementById('ps-wxp'); if (w) w.remove(); show(); }; document.body.appendChild(BK);
function back(on){ BK.style.display = on ? 'block' : 'none'; }
function show(){ if (P.t0 == null) P.t0 = simMs; back(false); R.style.display = 'block'; P.open = true; render(); }
function hide(){ R.style.display = 'none'; P.open = false; }
function finish(){ hide(); P.finished = P.key; flash('Préparation du vol terminée [SIMULÉ] : direction l\'avion pour la visite extérieure.', 'am');
  try { if (GD.on && GD.i === 0) goStep(1); } catch (e) {} }
window.__PS_PREP_OPEN__ = show; P.T = T; P.check = check; P.render = render; P.finish = finish;
setInterval(function(){ if (P.open) { var e = R.querySelector('.clk b'); if (e) e.textContent = hm(elapsed()); } }, 1000);

/* 19/12 14:02 (« l'affichage doit correspondre et être synchronisé ») : la météo change → METAR, questions et documents ouverts sont refaits.
   Une réponse validée avec l'ancienne météo, devenue fausse, est à revoir ; les autres réponses sont gardées. */
var SIGM = null; setInterval(function(){ try { var c = C(), g = [c.dep, c.dest].map(function(k){ return met(k).raw || ''; }).join('|'); if (SIGM === g) return; var prem = SIGM == null; SIGM = g; if (prem || P.t0 == null) return;
  if (P.open) R.querySelectorAll('input[data-q]').forEach(function(i){ if (i.value !== '') P.ans[i.dataset.q] = i.value; });
  T().forEach(function(t){ t[3].q.forEach(function(q){ var id = t[0] + '.' + q[0]; if (P.ok[id] === true && !check(q, P.ans[id])) { P.ok[id] = false; delete P.done[t[0]]; } }); }); P.meteoN = (P.meteoN || 0) + 1;
  if (P.open) render(); var v = document.getElementById('docv'); if (v && !v.hidden && /metar|atis|temsi|wintem|route/.test(String(DOCS.cur && (DOCS.cur.id || DOCS.cur)))) DOCS.reopen(); } catch (e) {} }, 700);

/* ---------- mode automatique : l'instructeur prépare devant l'élève, au rythme choisi ---------- */
function autoTick(){ try {
  if (!P.open || !(AUTO && AUTO.on)) return; var L = T(), cur = L.filter(function(x){ return !P.done[x[0]]; })[0]; if (!cur) { if (!P.autoGo) { P.autoGo = performance.now(); } else if (performance.now() - P.autoGo > 4000) finish(); return; }
  CUR = cur[0]; if (!P.autoT || P.autoK !== cur[0]) { P.autoK = cur[0]; P.autoT = simMs; cur[3].q.forEach(function(q){ var id = cur[0] + '.' + q[0]; P.ans[id] = q[2]; P.ok[id] = true; }); render();
    setTimeout(function(){ R.querySelectorAll('.cor').forEach(function(d){ d.style.display = 'block'; }); }, 50); }
  if (P.autoR !== cur[0]) { P.autoR = cur[0]; P.autoR0 = performance.now(); }
  if ((simMs - P.autoT) / 1000 >= cur[2] * 60 || (!window.DUR_ON && performance.now() - P.autoR0 > 20000)) { P.done[cur[0]] = 1; P.autoT = 0; render(); }
} catch (e) {} }
setInterval(autoTick, 1000);

/* ---------- ouverture au début du parcours complet, une fois par vol ---------- */
setInterval(function(){ try {
  var on = typeof GD !== 'undefined' && GD.on && MI && MI.full && $('menu').hidden && !document.getElementById('ps-start')?.offsetHeight;
  if (!on) return; var key = (MI.n || '') + '|' + ACK;
  if (P.key !== key) { P.key = key; P.done = {}; P.ans = {}; P.ok = {}; P.first = {}; P.mode = ''; P.t0 = null; P.autoT = 0; P.autoGo = 0; CUR = 'meteo';
    if (GD.i === 0) show(); }
  var bb = document.getElementById('b-prep'), ref = document.getElementById('b-docs');
  if (!bb && ref) { bb = document.createElement('button'); bb.type = 'button'; bb.id = 'b-prep'; bb.textContent = '🏢 Préparation'; bb.title = 'Salle de préparation du vol'; bb.onclick = show; ref.parentNode.insertBefore(bb, ref); }
} catch (e) {} }, 800);
})();`;
