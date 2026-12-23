/**
 * MCDU RÉALISTE (demande de l'auteur, 07/12/2026 21:43 : « le MCDU et tous les équipements doivent fonctionner comme en réalité »).
 *
 * Avant : quelques pages figées (route fictive de 8 points, SEC F-PLN et ATC COMM « non disponibles », pas de révision du plan de vol).
 * Maintenant, d'après la logique de l'interface Airbus A320 (FCOM, description générale du FMGS) [RÉFÉRENCÉ pour la logique, SIMULÉ pour les valeurs] :
 *  - écran de 14 lignes × 24 colonnes, couleurs réelles : titres blancs, étiquettes petites, cases orange ⎕ obligatoires, cyan modifiable,
 *    vert calculé, magenta contraintes, jaune plan temporaire, ambre messages ;
 *  - bloc-notes avec messages normalisés (FORMAT ERROR, ENTRY OUT OF RANGE, NOT ALLOWED, NOT IN DATA BASE, CHECK TAKE OFF DATA,
 *    TMPY F-PLN EXISTS) ; CLR efface le message, puis un caractère ; CLR sur bloc-notes vide affiche « CLR » pour effacer un champ ;
 *  - INIT A (CO RTE, FROM/TO, ALTN, FLT NBR, COST INDEX, CRZ FL/TEMP, TROPO, GND TEMP) ; INIT B (TAXI, ZFW/ZFWCG, BLOCK, TRIP, RTE RSV,
 *    ALTN, FINAL, EXTRA, TOW, LW, calculés) ;
 *  - F-PLN réel = le plan de vol suivi par le pilote automatique (window.FPLN) : temps de passage UTC prévus, distances, défilement,
 *    révision latérale (LAT REV : NEXT WPT, NEW DEST), insertion d'un point par son nom ou ses coordonnées, suppression (CLR),
 *    plan TEMPORAIRE en jaune avec ERASE / INSERT* comme sur l'avion, AIRPORT pour sauter à la destination ;
 *  - DIR TO : vers un point du plan (liste ou saisie), avec point tournant T-P, puis INSERT* : le pilote automatique (NAV) le suit ;
 *  - PERF par phase : TAKE OFF, CLB, CRZ, DES, APPR (QNH, TEMP, VENT, VAPP calculée, DH/MDA, CONF), GO AROUND ; PREV / NEXT PHASE ;
 *  - PROG (phase, niveaux OPT et REC MAX, BRG/DIST vers un point saisi, précision GPS), FUEL PRED (destination, dégagement, réserves,
 *    EXTRA), RAD NAV (VOR, ILS accordé automatiquement sur la destination), DATA (A/C STATUS, POSITION MONITOR, IRS MONITOR),
 *    MCDU MENU (FMGC, ATSU, AIDS, CFDS), SEC F-PLN (COPY ACTIVE, SWAP ACTIVE), ATC COMM (NOTIFICATION, demandes, journal) [SIMULÉ].
 * Compatibilité : mêmes champs que l'ancien MCDU (S320.mcdu.f) pour le guide et le bouton « Saisir INIT / PERF depuis le devis ».
 */
export const MCDU_EXT = String.raw`(function(){
  if (window.__PS_MCDU__ || typeof mcduDraw !== 'function' || typeof S320 === 'undefined') return;
  var MC = window.__PS_MCDU__ = { err: '', keys: 0 };
  var C = { w: '#ffffff', c: '#3fd0ff', g: '#3ddc84', a: '#ffa21a', m: '#ff4bd8', y: '#ffe14a', l: '#c7cdd2' };
  function M(){ return S320.mcdu; }
  function F(){ var m = M(); m.f = m.f || {}; return m.f; }
  function msg(t, amber){ var m = M(); m.sp = t; m.msg = { t: t, a: !!amber }; }
  function pad(s, n){ s = String(s == null ? '' : s); return s.length >= n ? s.slice(0, n) : s + ' '.repeat(n - s.length); }
  function rpad(s, n){ s = String(s == null ? '' : s); return s.length >= n ? s.slice(-n) : ' '.repeat(n - s.length) + s; }
  function box(n){ return '⎕'.repeat(n); }
  /* une ligne = segments [texte, couleur, petit?] sur 24 colonnes, gauche + droite */
  function ln(L, R, small){ return { L: L || [], R: R || [], s: !!small }; }
  function seg(t, c){ return [String(t), c || 'w']; }
  function html(lines){
    return lines.map(function(x, i){ if (typeof x === 'string') return '<span>' + esc(x) + '</span>';
      var lt = x.L.map(function(q){ return q[0]; }).join(''), rt = x.R.map(function(q){ return q[0]; }).join(''), gap = Math.max(1, 24 - lt.length - rt.length);
      var h = x.L.map(function(q){ return '<span style="color:' + C[q[1]] + '">' + esc(q[0]) + '</span>'; }).join('') + ' '.repeat(gap) + x.R.map(function(q){ return '<span style="color:' + C[q[1]] + '">' + esc(q[0]) + '</span>'; }).join('');
      return '<span style="font-size:' + (x.s ? '9.5px' : '11.5px') + (i === 0 ? ';font-weight:700' : '') + '">' + h + '</span>'; }).join('\n'); }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function title(t, c){ var p = Math.max(0, Math.floor((24 - t.length) / 2)); return ln([seg(' '.repeat(p) + t, c || 'w')], []); }
  function utc(ms){ var d = new Date(ms); return String(d.getUTCHours()).padStart(2, '0') + String(d.getUTCMinutes()).padStart(2, '0'); }
  function nm(km){ return Math.round(km / 1.852); }
  function fmtLat(la, lo){ var a = Math.abs(la), b = Math.abs(lo); return String(Math.floor(a)).padStart(2, '0') + String(Math.round((a % 1) * 60)).padStart(2, '0') + '.' + (la >= 0 ? 'N' : 'S') + '/' + String(Math.floor(b)).padStart(3, '0') + String(Math.round((b % 1) * 60)).padStart(2, '0') + '.' + (lo >= 0 ? 'E' : 'W'); }
  /* ---------- plan de vol ---------- */
  function active(){ var P = window.FPLN; if (!P || !P.pts || P.pts.length < 2) { try { if (typeof setPlan === 'function') setPlan(); } catch (e) {} P = window.FPLN; } return P; }
  function plan(){ var m = M(); return m.tmpy || active(); }
  function wname(p, i){ return p[2] || (i === 0 ? 'T-P' : 'WPT' + i); }
  function gs(){ try { var ad = airdata(); return Math.max(ad.gs || 0, S.onGround ? 0 : 200) || 450; } catch (e) { return 450; } }
  function legs(P){ var out = [], t = simMs, d0 = 0, from = S.onGround ? 0 : (P.i > 0 ? P.i - 1 : 0), v = gs() > 60 ? gs() : 450;
    for (var i = from; i < P.pts.length; i++) { var p = P.pts[i], prev = i === from ? [S.lat, S.lon] : P.pts[i - 1];
      var dk = i === from ? 0 : gcKm(prev[0], prev[1], p[0], p[1]); d0 += dk; t += dk / 1.852 / v * 3600e3;
      var trk = i === from ? 0 : Math.round(brg(prev[0], prev[1], p[0], p[1])); out.push({ i: i, n: wname(p, i), d: nm(dk), cum: nm(d0), t: utc(t), trk: trk }); }
    return out; }
  function resolve(id){ id = String(id || '').trim().toUpperCase(); if (!id) return null;
    var ll = /^(\d{2})(\d{2})?(\.\d)?([NS])\/?(\d{3})(\d{2})?(\.\d)?([EW])$/.exec(id);
    if (ll) { var la = +ll[1] + (+(ll[2] || 0)) / 60, lo = +ll[5] + (+(ll[6] || 0)) / 60; if (ll[4] === 'S') la = -la; if (ll[8] === 'W') lo = -lo; if (Math.abs(la) <= 90 && Math.abs(lo) <= 180) return [la, lo, id.replace('/', '').slice(0, 7)]; return null; }
    if (APTS[id]) return [APTS[id].lat, APTS[id].lon, id];
    var P = active(); if (P) for (var i = 0; i < P.pts.length; i++) if (P.pts[i][2] && P.pts[i][2].toUpperCase() === id) return P.pts[i].slice();
    try { if (MI && MI.route) for (var j = 0; j < MI.route.length; j++) if (String(MI.route[j][2] || '').toUpperCase() === id) return MI.route[j].slice(); } catch (e) {}
    try { var T = window.TRAJET && TRAJET(); if (T && T.pts) for (var k = 0; k < T.pts.length; k++) { var q = T.pts[k]; var n = q.n || q[2]; if (String(n || '').toUpperCase() === id) return [q.lat != null ? q.lat : q[0], q.lon != null ? q.lon : q[1], id]; } } catch (e) {}
    return null; }
  function tmpyOf(){ var m = M(); if (!m.tmpy) { var A0 = active(); if (!A0) return null; m.tmpy = { pts: A0.pts.map(function(p){ return p.slice(); }), i: A0.i, dense: 1 }; } return m.tmpy; }
  function insertTmpy(){ var m = M(); if (!m.tmpy) return; window.FPLN = m.tmpy; m.tmpy = null; m.dir = null; if (typeof AP !== 'undefined') AP.lat = 'NAV'; }
  /* ---------- pages ---------- */
  var PG = {};
  PG.INIT = function(){ var f = F(), L = LS;
    return [title('INIT', 'w'), ln([seg(' CO RTE', 'l')], [seg('FROM/TO  ', 'l')], 1), ln([seg(f.coRte || box(10), f.coRte ? 'c' : 'a')], [seg(f.from ? f.from + '/' + f.to : box(4) + '/' + box(4), f.from ? 'c' : 'a')]),
      ln([seg('ALTN/CO RTE', 'l')], [seg('INIT ', 'l')], 1), ln([seg((f.altn || 'LFPO') + '/NONE', 'c')], [seg('REQUEST*', 'a')]),
      ln([seg('FLT NBR', 'l')], [seg('', 'l')], 1), ln([seg(f.flt || box(8), f.flt ? 'c' : 'a')], [seg('IRS INIT>', 'w')]),
      ln([seg('LAT', 'l')], [seg('LONG', 'l')], 1), ln([seg(fmtLat(S.lat, S.lon).split('/')[0], 'c')], [seg(fmtLat(S.lat, S.lon).split('/')[1], 'c')]),
      ln([seg('COST INDEX', 'l')], [seg('WIND>', 'w')], 1), ln([seg(f.ci != null ? String(f.ci) : box(3), f.ci != null ? 'c' : 'a')], [seg('TROPO ', 'l'), seg(String(f.tropo || 36090), 'c')]),
      ln([seg('CRZ FL/TEMP', 'l')], [seg('GND TEMP', 'l')], 1), ln([seg(f.crz ? 'FL' + f.crz + '/' + (f.crzTemp != null ? f.crzTemp : -55) + '°' : box(5) + '/' + box(3) + '°', f.crz ? 'c' : 'a')], [seg((f.gndTemp != null ? f.gndTemp : 15) + '°', 'c')])]; };
  PG.INITB = function(){ var f = F(), L = LS, w = WB[ACK] || {}, taxi = f.taxi != null ? f.taxi : 200, blk = f.block, zfw = f.zfw;
    var trip = L.trip || 0, rsv = Math.round(trip * (f.rsvPct != null ? f.rsvPct : 5) / 100), altn = Math.round((w.altnF || 2800)), fin = f.final != null ? f.final : (w.res30 || 1200);
    var extra = blk ? blk - taxi - trip - rsv - altn - fin : null, tow = zfw && blk ? zfw + blk - taxi : null, lw = tow ? tow - trip : null, k = function(x){ return (x / 1000).toFixed(1); };
    return [title('INIT B', 'w'), ln([seg('TAXI', 'l')], [seg('ZFW/ZFWCG', 'l')], 1), ln([seg(k(taxi), 'c')], [seg(zfw ? k(zfw) + '/' + (f.zfwcg || 25).toFixed(1) : box(4) + '/' + box(3), zfw ? 'c' : 'a')]),
      ln([seg('TRIP/TIME', 'l')], [seg('BLOCK', 'l')], 1), ln([seg(k(trip) + '/' + String(Math.floor(L.tripH || 0)).padStart(2, '0') + String(Math.round(((L.tripH || 0) % 1) * 60)).padStart(2, '0'), 'g')], [seg(blk ? k(blk) : box(4), blk ? 'c' : 'a')]),
      ln([seg('RTE RSV/%', 'l')], [], 1), ln([seg(k(rsv) + '/' + (f.rsvPct != null ? f.rsvPct : 5).toFixed(1), 'g')], []),
      ln([seg('ALTN/TIME', 'l')], [seg('TOW', 'l')], 1), ln([seg(k(altn) + '/0045', 'g')], [seg(tow ? k(tow) : '---.-', 'g')]),
      ln([seg('FINAL/TIME', 'l')], [seg('LW', 'l')], 1), ln([seg(k(fin) + '/0030', 'c')], [seg(lw ? k(lw) : '---.-', 'g')]),
      ln([seg('EXTRA/TIME', 'l')], [seg('TRIP WIND', 'l')], 1), ln([seg(extra != null ? k(extra) + '/' + String(Math.max(0, Math.round(extra / 2500 * 60))).padStart(4, '0') : '---.-/----', extra != null && extra < 0 ? 'a' : 'g')], [seg('HD000', 'c')])]; };
  PG.FPLN = function(){ var m = M(), P = plan(); if (!P) return [title('F-PLN'), ln([seg('NO F-PLN', 'a')], [])];
    var Ls = legs(P), sc = Math.max(0, Math.min(m.scroll || 0, Math.max(0, Ls.length - 5))); m.scroll = sc; var tm = !!m.tmpy, col = tm ? 'y' : 'g';
    var out = [ln([seg(tm ? ' TMPY' : '', 'y')], [seg('FROM ' + (Ls[0] ? Ls[0].n : ''), tm ? 'y' : 'w')])];
    for (var r = 0; r < 5; r++) { var g = Ls[sc + r]; if (!g) { out.push(ln([], [], 1)); out.push(ln(r === 0 ? [seg('---F-PLN DISCONTINUITY--', 'w')] : [], [])); continue; }
      var lab = g.i === P.i ? ' C' + String(g.trk).padStart(3, '0') + '°  ' + g.d + 'NM' : (r === 0 && sc === 0 ? ' FROM' : ' ' + String(g.trk).padStart(3, '0') + '°  ' + g.d);
      out.push(ln([seg(lab, 'l')], [seg(r === 0 && sc === 0 ? 'UTC  SPD/ALT ' : '', 'l')], 1));
      var isDest = g.i === P.pts.length - 1, isTo = g.i === P.i;
      out.push(ln([seg(g.n, isTo && !tm ? 'w' : col)], [seg(g.t + '  ', col), seg(isDest ? ' ---/' + Math.round((APTS[MI.dest] ? APTS[MI.dest].elev : 0) / FT) : (S.onGround && g.i <= 1 ? '  */' : '.78/') + 'FL' + (F().crz || 350), isDest ? 'g' : 'm')])); }
    var last = Ls[Ls.length - 1] || { n: MI.dest, t: '----', cum: 0 }, efob = Math.max(0, S.fuel - last.cum * 1.852 / Math.max(gs(), 1) * (S.ff || 2500));
    if (tm) out.push(ln([seg(' TMPY', 'y')], [seg('TMPY ', 'y')], 1), ln([seg('<ERASE', 'a')], [seg('INSERT*', 'a')]));
    else out.push(ln([seg(' DEST   UTC  DIST  EFOB', 'l')], [], 1), ln([seg(pad(last.n, 7) + last.t + ' ' + rpad(last.cum, 5) + ' ' + rpad((efob / 1000).toFixed(1), 5), 'w')], []));
    return out; };
  PG.LATREV = function(){ var m = M(), P = plan(), i = m.latrev, p = P && P.pts[i];
    return [title('LAT REV FROM ' + (p ? wname(p, i) : ''), 'w'), ln([seg(p ? ' ' + fmtLat(p[0], p[1]) : '', 'g')], [], 1), ln([seg(i === 0 ? '<DEPARTURE' : '', 'w')], [seg(i === P.pts.length - 1 ? 'ARRIVAL>' : 'FIX INFO>', 'w')]),
      ln([], [], 1), ln([seg('<OFFSET', 'w')], [seg('', 'w')]), ln([seg('', 'l')], [seg('NEXT WPT', 'l')], 1), ln([seg('<HOLD', 'w')], [seg('[      ]', 'c')]),
      ln([seg('ENABLE', 'l')], [seg('NEW DEST', 'l')], 1), ln([seg('<ALTN', 'c')], [seg('[    ]', 'c')]), ln([], [], 1), ln([], [seg('AIRWAYS>', 'w')]), ln([], [], 1), ln([seg('<RETURN', 'w')], [])]; };
  PG.DIR = function(){ var m = M(), P = active(); var Ls = P ? legs(P).slice(1, 6) : []; var out = [title('DIR TO', 'w'), ln([seg(' WAYPOINT', 'l')], [seg('UTC   DIST', 'l')], 1), ln([seg(m.dir ? m.dir[2] : '[     ]', m.dir ? 'y' : 'c')], [seg(m.dir ? '----  ' + nm(gcKm(S.lat, S.lon, m.dir[0], m.dir[1])) : '', 'y')])];
    for (var r = 0; r < 4; r++) { var g = Ls[r]; out.push(ln([], [seg(r === 0 ? 'F-PLN WPTS' : '', 'l')], 1)); out.push(ln([seg(g ? '←' + g.n : '', 'c')], [seg(r === 0 ? 'DIRECT TO ' : r === 1 ? 'ABEAM PTS ' : r === 2 ? 'RADIAL IN ' : 'RADIAL OUT', r === 0 ? 'w' : 'l')])); }
    out.push(ln([], [], 1)); out.push(ln(m.tmpy ? [seg('<ERASE', 'a')] : [], m.tmpy ? [seg('INSERT*', 'a')] : [])); return out; };
  var PH = ['TAKE OFF', 'CLB', 'CRZ', 'DES', 'APPR', 'GO AROUND'];
  PG.PERF = function(){ var f = F(), m = M(); if (m.perf == null) m.perf = S.onGround ? 0 : (S.alt / FT > (f.crz || 350) * 100 - 1500 ? 2 : 1); var ph = PH[m.perf], vls = typeof vlsNow === 'function' ? vlsNow(S.mass) : 130;
    var out = [title(ph + (m.perf === 0 ? '  RWY ' + (MI.depRw || '--') : m.perf === 4 ? '  ' + (MI.dest || '') + (MI.destRw || '') : ''), (m.perf === (S.onGround ? 0 : 2) ? 'g' : 'w'))];
        if (m.perf === 0) out.push(ln([seg('V1', 'l'), seg('   FLP RETR', 'l')], [seg('RWY', 'l')], 1), ln([seg(f.v1 != null ? String(f.v1) : box(3), f.v1 != null ? 'c' : 'a'), seg('     F=' + (vls + 25), 'g')], [seg(MI.depRw || '--', 'g')]),
      ln([seg('VR', 'l'), seg('   SLT RETR', 'l')], [seg('TO SHIFT', 'l')], 1), ln([seg(f.vr != null ? String(f.vr) : box(3), f.vr != null ? 'c' : 'a'), seg('     S=' + (vls + 45), 'g')], [seg('[M][ ]*', 'c')]),
      ln([seg('V2', 'l'), seg('      CLEAN', 'l')], [seg('FLAPS/THS', 'l')], 1), ln([seg(f.v2 != null ? String(f.v2) : box(3), f.v2 != null ? 'c' : 'a'), seg('     O=' + (vls + 65), 'g')], [seg((f.flaps != null ? f.flaps : box(1)) + '/' + (f.ths || box(4)), f.flaps != null ? 'c' : 'a')]),
      ln([seg('TRANS ALT', 'l')], [seg('FLEX TO TEMP', 'l')], 1), ln([seg(String(f.transAlt || 18000), 'c')], [seg(f.flx != null ? f.flx + '°' : box(2) + '°', f.flx != null ? 'c' : 'a')]),
      ln([seg('THR RED/ACC', 'l')], [seg('ENG OUT ACC', 'l')], 1), ln([seg((f.thrRed || 1500) + '/' + (f.acc || 1500), 'c')], [seg(String(f.eoAcc || 1500), 'c')]));
    else if (m.perf === 1 || m.perf === 3) out.push(ln([seg('ACT MODE', 'l')], [seg('', 'l')], 1), ln([seg('MANAGED', 'g')], [seg('', 'w')]), ln([seg('CI', 'l')], [], 1), ln([seg(String(f.ci != null ? f.ci : '---'), 'c')], []),
      ln([seg('MANAGED', 'l')], [seg('PRED TO', 'l')], 1), ln([seg(m.perf === 1 ? '*250/.78' : '*.78/300', 'g')], [seg('FL' + (m.perf === 1 ? (f.crz || 350) : '100'), 'c')]),
      ln([seg('SELECTED', 'l')], [seg('UTC   DIST', 'l')], 1), ln([seg('[ ]', 'c')], [seg(utc(simMs + 20 * 60e3) + '  ' + (m.perf === 1 ? 120 : 110), 'g')]), ln([], [], 1), ln([seg(m.perf === 1 ? '' : '<EXPEDITE', 'w')], []));
    else if (m.perf === 2) out.push(ln([seg('ACT MODE', 'l')], [], 1), ln([seg('MANAGED', 'g')], []), ln([seg('CI', 'l')], [], 1), ln([seg(String(f.ci != null ? f.ci : '---'), 'c')], []),
      ln([seg('MANAGED', 'l')], [seg('', 'l')], 1), ln([seg('*.78', 'g')], []), ln([seg('SELECTED', 'l')], [seg('DES CABIN RATE', 'l')], 1), ln([seg('[ ]', 'c')], [seg('-350FT/MN', 'c')]), ln([], [], 1), ln([], []));
    else if (m.perf === 4) out.push(ln([seg('QNH', 'l')], [seg('FLP RETR', 'l')], 1), ln([seg(f.qnh != null ? String(f.qnh) : box(4), f.qnh != null ? 'c' : 'a')], [seg('F=' + (vls + 25) + ' S=' + (vls + 45) + ' O=' + (vls + 65), 'g')]),
      ln([seg('TEMP', 'l')], [seg('BARO', 'l')], 1), ln([seg(f.appTemp != null ? f.appTemp + '°' : '---°', 'c')], [seg(f.mda != null ? String(f.mda) : '[    ]', 'c')]),
      ln([seg('MAG WIND', 'l')], [seg('RADIO', 'l')], 1), ln([seg(f.appWind || '---°/---', 'c')], [seg(f.dh != null ? String(f.dh) : '[    ]', 'c')]),
      ln([seg('TRANS FL', 'l')], [seg('LDG CONF', 'l')], 1), ln([seg('FL' + (f.transFl || 50), 'c')], [seg(f.ldgConf === 3 ? 'CONF3*' : 'FULL*', 'c')]),
      ln([seg('VAPP', 'l')], [seg('VLS', 'l')], 1), ln([seg(String(f.vapp || vls + 5), f.vapp ? 'c' : 'g')], [seg(String(vls), 'g')]));
    else out.push(ln([seg('THR RED/ACC', 'l')], [], 1), ln([seg((f.thrRed || 1500) + '/' + (f.acc || 1500), 'c')], []), ln([], [], 1), ln([], []), ln([], [], 1), ln([], []), ln([], [], 1), ln([], []), ln([], [], 1), ln([], []));
    out.push(ln([seg(m.perf > 0 ? ' PREV' : '', 'l')], [seg(m.perf < 5 ? 'NEXT ' : '', 'l')], 1), ln([seg(m.perf > 0 ? '<PHASE' : '', 'w')], [seg(m.perf < 5 ? 'PHASE>' : '', 'w')])); return out; };
  PG.PROG = function(){ var f = F(), m = M(), ad = {}; try { ad = airdata(); } catch (e) {} var phase = S.onGround ? 'PREFLIGHT' : (S.alt / FT > (f.crz || 350) * 100 - 1500 ? 'CRZ' : 'CLB');
    var opt = Math.min(398, Math.round((390 - (S.mass - 60000) / 1000 * 3) / 10) * 10), rec = Math.min(398, opt + 20), P = active(), to = m.progTo ? resolve(m.progTo) : null;
    return [ln([seg(' ' + phase + ' ', 'g')], [seg('FL' + (f.crz || '---'), 'c')]), ln([seg('CRZ', 'l')], [seg('OPT   REC MAX', 'l')], 1), ln([seg('FL' + (f.crz || '---'), 'c')], [seg('FL' + opt + '   FL' + rec, 'g')]),
      ln([], [], 1), ln([seg('<REPORT', 'w')], []), ln([seg(' UPDATE AT', 'l')], [], 1), ln([seg('*[    ]', 'c')], [seg('', 'w')]),
      ln([seg(' BRG /DIST', 'l')], [seg('TO', 'l')], 1), ln([seg(to ? String(Math.round(brg(S.lat, S.lon, to[0], to[1]))).padStart(3, '0') + '°/' + nm(gcKm(S.lat, S.lon, to[0], to[1])) : ' ---°/----', 'g')], [seg(m.progTo || '[    ]', 'c')]),
      ln([seg(' PREDICTIVE', 'l')], [], 1), ln([seg('<GPS', 'w')], [seg('GPS PRIMARY', 'g')]), ln([seg('REQUIRED', 'l')], [seg('ACCUR  ESTIMATED', 'l')], 1), ln([seg('1.0NM', 'c')], [seg('HIGH   0.08NM', 'g')])]; };
  PG.FUEL = function(){ var f = F(), L = LS, w = WB[ACK] || {}, P = active(), Ls = P ? legs(P) : [], last = Ls[Ls.length - 1] || { t: '----', cum: 0 };
    var ff = S.ff || 2500, efob = Math.max(0, S.fuel - last.cum * 1.852 / Math.max(gs(), 1) * ff), fin = f.final != null ? f.final : (w.res30 || 1200), altn = w.altnF || 2800, extra = efob - fin - altn, k = function(x){ return (x / 1000).toFixed(1); };
    return [title('FUEL PRED', 'w'), ln([seg(' AT', 'l')], [seg('UTC   EFOB', 'l')], 1), ln([seg(MI.dest || '----', 'g')], [seg(last.t + '  ' + k(efob), 'g')]), ln([], [], 1), ln([seg(f.altn || 'LFPO', 'g')], [seg('----  ' + k(Math.max(0, efob - altn)), 'g')]),
      ln([seg(' ROUTE', 'l')], [seg('GW/   CG', 'l')], 1), ln([seg('', 'w')], [seg((S.mass / 1000).toFixed(1) + '/' + (L.cg || 25).toFixed(1), 'g')]),
      ln([seg(' RTE RSV/%', 'l')], [seg('FOB', 'l')], 1), ln([seg(k((L.trip || 0) * 0.05) + '/5.0', 'c')], [seg(k(S.fuel || 0) + ' FF', 'g')]),
      ln([seg(' FINAL/TIME', 'l')], [seg('CRZ TEMP', 'l')], 1), ln([seg(k(fin) + '/0030', 'c')], [seg((f.crzTemp != null ? f.crzTemp : -55) + '°', 'c')]),
      ln([seg(' MIN DEST FOB', 'l')], [seg('EXTRA/TIME', 'l')], 1), ln([seg(k(fin + altn), 'c')], [seg(k(extra) + '/' + String(Math.max(0, Math.round(extra / ff * 60))).padStart(4, '0'), extra < 0 ? 'a' : 'g')])]; };
  PG.RAD = function(){ var f = F(), near = !S.onGround && MI.dest && APTS[MI.dest] && gcKm(S.lat, S.lon, APTS[MI.dest].lat, APTS[MI.dest].lon) < 400;
    var ils = f.ils || (near || !S.onGround ? (MI.destRw ? 'ILS' + MI.destRw : '') : (MI.depRw ? 'ILS' + MI.depRw : ''));
    return [title('RADIO NAV', 'w'), ln([seg('VOR1/FREQ', 'l')], [seg('FREQ/VOR2', 'l')], 1), ln([seg(f.vor1 || '[ ]/[  . ]', 'c')], [seg(f.vor2 || '[  . ]/[ ]', 'c')]),
      ln([seg('CRS', 'l')], [seg('CRS', 'l')], 1), ln([seg(f.crs1 != null ? String(f.crs1).padStart(3, '0') : '[ ]', 'c')], [seg(f.crs2 != null ? String(f.crs2).padStart(3, '0') : '[ ]', 'c')]),
      ln([seg('ILS /FREQ', 'l')], [], 1), ln([seg(ils ? ils + (f.ils ? '' : ' (AUTO)') : '[  ]/[  . ]', f.ils ? 'c' : 'g')], []),
      ln([seg('CRS', 'l')], [], 1), ln([seg(f.ilsCrs != null ? String(f.ilsCrs).padStart(3, '0') : '---', 'c')], []),
      ln([seg('ADF1/FREQ', 'l')], [seg('FREQ/ADF2', 'l')], 1), ln([seg('[ ]/[    . ]', 'c')], [seg('[    . ]/[ ]', 'c')]), ln([], [], 1), ln([], [])]; };
  PG.DATA = function(){ return [title('DATA INDEX', 'w'), ln([seg(' POSITION', 'l')], [seg('', 'l')], 1), ln([seg('<MONITOR', 'w')], [seg('WAYPOINTS>', 'w')]), ln([seg(' IRS', 'l')], [], 1), ln([seg('<MONITOR', 'w')], [seg('NAVAIDS>', 'w')]),
    ln([seg(' GPS', 'l')], [], 1), ln([seg('<MONITOR', 'w')], [seg('RUNWAYS>', 'w')]), ln([], [], 1), ln([seg('<A/C STATUS', 'w')], [seg('ROUTES>', 'w')]), ln([], [], 1), ln([], []), ln([], [], 1), ln([], [])]; };
  PG.STATUS = function(){ return [title(A && A.n ? String(A.n).toUpperCase().slice(0, 20) : 'A/C STATUS', 'w'), ln([seg(' ENG', 'l')], [], 1), ln([seg(ACK === 'a320' ? 'CFM56-5B4' : ACK === 'a350' ? 'TRENT XWB-84' : ACK === 'a330' ? 'TRENT 7000-72' : ACK === 'b777' ? 'GE90-115B' : '----', 'g')], []),
    ln([seg(' ACTIVE DATA BASE', 'l')], [], 1), ln([seg('SIM DEC-JAN ', 'c')], [seg('[SIMULÉ]', 'g')]), ln([seg(' SECOND DATA BASE', 'l')], [], 1), ln([seg('NONE', 'c')], []),
    ln([], [], 1), ln([], []), ln([seg('CHG CODE', 'l')], [seg('IDLE/PERF', 'l')], 1), ln([seg('[ ]', 'c')], [seg('+0.0/+0.0', 'g')]), ln([], [], 1), ln([seg('<RETURN', 'w')], [])]; };
  PG.POS = function(){ var al = (SYS.irAl || 0) >= 1, p = fmtLat(S.lat, S.lon); return [title('POSITION MONITOR', 'w'), ln([seg(' FMGC1', 'l')], [], 1), ln([seg(p + '  ', 'g')], []), ln([seg(' FMGC2', 'l')], [], 1), ln([seg(p, 'g')], []),
    ln([seg(' GPIRS', 'l')], [], 1), ln([seg(al ? p : '----', 'g')], []), ln([seg(' MIX IRS', 'l')], [], 1), ln([seg(al ? p : '----', 'g')], []),
    ln([seg(' IRS1     IRS2     IRS3', 'l')], [], 1), ln([seg(al ? 'NAV      NAV      NAV' : 'ALIGN    ALIGN    ALIGN', al ? 'g' : 'a')], []), ln([], [], 1), ln([seg('<RETURN', 'w')], [seg('FREEZE>', 'c')])]; };
  PG.MENU = function(){ return [title('MCDU MENU', 'w'), ln([], [], 1), ln([seg('<FMGC', 'g'), seg(' (ACT)', 'g')], []), ln([], [], 1), ln([seg('<ATSU', 'w')], []), ln([], [], 1), ln([seg('<AIDS', 'w')], []), ln([], [], 1), ln([seg('<CFDS', 'w')], []), ln([], [], 1), ln([], []), ln([], [], 1), ln([], [seg('RETURN>', 'w')])]; };
  PG.SEC = function(){ var m = M(); return [title('SEC INDEX', 'w'), ln([], [], 1), ln([seg('<COPY ACTIVE', 'w')], [seg(m.sec ? 'SEC F-PLN>' : '', 'w')]), ln([], [], 1), ln([seg(m.sec ? '<SWAP ACTIVE' : '', 'w')], []), ln([], [], 1), ln([seg(m.sec ? '<DELETE SEC' : '', 'w')], []),
    ln([], [], 1), ln([seg(m.sec ? (m.sec.pts.length + ' WPTS EN MEMOIRE') : 'NO SEC F-PLN', m.sec ? 'g' : 'l')], []), ln([], [], 1), ln([], []), ln([], [], 1), ln([], [])]; };
  PG.ATC = function(){ var m = M(), a = m.atc || {}; return [title('ATC MENU', 'w'), ln([], [], 1), ln([seg('<LAT REQ', 'w')], [seg('VERT REQ>', 'w')]), ln([], [], 1), ln([seg('<WHEN CAN WE', 'w')], [seg('OTHER REQ>', 'w')]), ln([], [], 1), ln([seg('', 'w')], [seg('TEXT>', 'w')]),
    ln([], [], 1), ln([seg('<MSG LOG', 'w')], [seg('REPORTS>', 'w')]), ln([seg(' ATC CTR', 'l')], [seg('CONNECTION', 'l')], 1), ln([seg(a.ctr || '[    ]', 'c')], [seg(a.st || 'NOT CONNECTED', a.st === 'CONNECTED' ? 'g' : 'a')]), ln([], [], 1), ln([seg('<RETURN', 'w')], [seg('NOTIFY*', 'c')])]; };
  /* ---------- touches ---------- */
  var PAGES = { INIT: 'INIT', PERF: 'PERF', 'F-PLN': 'FPLN', PROG: 'PROG', 'FUEL PRED': 'FUEL', 'RAD NAV': 'RAD', DATA: 'DATA', DIR: 'DIR', 'MCDU MENU': 'MENU', 'SEC F-PLN': 'SEC', 'ATC COMM': 'ATC', AIRPORT: 'FPLN' };
  function num(v){ var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; }
  function lsk(k){ var m = M(), f = F(), v = (m.sp || '').trim(), clr = v === 'CLR', n = num(v), pg = m.page, done = function(){ m.sp = ''; m.msg = null; };
    var bad = function(t){ msg(t || 'FORMAT ERROR', true); }, oor = function(){ msg('ENTRY OUT OF RANGE', true); };
    if (m.msg && v === m.msg.t) { v = ''; clr = false; n = null; }
    if (pg === 'INIT') {
      if (k === 'R1') { if (/^[A-Z]{4}\/[A-Z]{4}$/.test(v)) { var ft = v.split('/'); if (!APTS[ft[0]] || !APTS[ft[1]]) return bad('NOT IN DATA BASE'); f.from = ft[0]; f.to = ft[1]; done(); } else bad(); }
      else if (k === 'L1') { if (/^[A-Z0-9]{3,10}$/.test(v)) { f.coRte = v; done(); } else if (v) bad(); }
      else if (k === 'L2') { if (/^[A-Z]{4}$/.test(v)) { if (!APTS[v]) return bad('NOT IN DATA BASE'); f.altn = v; done(); } else if (v) bad(); }
      else if (k === 'L3') { if (/^[A-Z0-9]{2,8}$/.test(v)) { f.flt = v; done(); } else if (v) bad(); }
      else if (k === 'L5') { if (n != null && n >= 0 && n <= 999) { f.ci = Math.round(n); done(); } else if (v) oor(); }
      else if (k === 'L6') { var mm = /^(?:FL)?(\d{2,3})(?:\/(-?\d{1,2}))?$/.exec(v); if (mm) { var fl = +mm[1]; if (fl < 100 || fl > 398) return oor(); f.crz = fl; if (mm[2] != null) f.crzTemp = +mm[2]; try { AP.alt = fl * 100; } catch (e) {} done(); } else if (v) bad(); }
      else if (k === 'R5') { if (n != null && n >= 20000 && n <= 60000) { f.tropo = Math.round(n); done(); } else if (v) oor(); }
      else if (k === 'R6') { if (n != null && n >= -60 && n <= 60) { f.gndTemp = Math.round(n); done(); } else if (v) oor(); }
      else if (k === 'R3' || k === 'R4' || k === 'R2') msg('NOT ALLOWED', true);
    } else if (pg === 'INITB') {
      if (k === 'R1') { var zz = v.split('/'), z = num(zz[0]), cg = zz[1] != null ? num(zz[1]) : null; if (z == null) return v ? bad() : null; if (z < 20 || z > (WB[ACK].mzfw / 1000 + 1)) return oor(); f.zfw = z * 1000; if (cg != null) { if (cg < 8 || cg > 50) return oor(); f.zfwcg = cg; } done(); if (f.v1) msg('CHECK TAKE OFF DATA', true); }
      else if (k === 'R2') { if (n != null && n > 0 && n <= WB[ACK].fuelMax / 1000) { f.block = n * 1000; done(); } else if (v) oor(); }
      else if (k === 'L1') { if (n != null && n >= 0 && n <= 9.9) { f.taxi = n * 1000; done(); } else if (v) oor(); }
      else if (k === 'L3') { var rr = /^\/?(\d{1,2}(\.\d)?)$/.exec(v); if (rr) { f.rsvPct = +rr[1]; done(); } else if (v) bad(); }
      else if (k === 'L5') { var fn2 = num(v.split('/')[0]); if (fn2 != null && fn2 >= 0 && fn2 < 20) { f.final = fn2 * 1000; done(); } else if (v) oor(); }
      else msg('NOT ALLOWED', true);
    } else if (pg === 'PERF') {
      if (k === 'L6' && m.perf > 0) { m.perf--; return; } if (k === 'R6' && m.perf < 5) { m.perf++; return; }
      if (m.perf === 0) {
        if (k === 'L1' || k === 'L2' || k === 'L3') { if (n == null) return v ? bad() : null; if (n < 90 || n > 190) return oor(); var key = k === 'L1' ? 'v1' : k === 'L2' ? 'vr' : 'v2'; f[key] = Math.round(n); done();
          if (f.v1 && f.vr && f.v1 > f.vr) msg('V1/VR/V2 DISAGREE', true); else if (f.vr && f.v2 && f.vr > f.v2) msg('V1/VR/V2 DISAGREE', true); }
        else if (k === 'L4') { if (n != null && n >= 1000 && n <= 39000) { f.transAlt = Math.round(n / 10) * 10; done(); } else if (v) oor(); }
        else if (k === 'R3') { var fl3 = /^([0-3])?(?:\/((?:UP|DN)\d(?:\.\d)?))?$/.exec(v); if (fl3 && (fl3[1] || fl3[2])) { if (fl3[1]) f.flaps = +fl3[1]; if (fl3[2]) f.ths = fl3[2]; done(); } else if (v) bad(); }
        else if (k === 'R4') { if (n != null && n >= 0 && n <= 75) { f.flx = Math.round(n); done(); } else if (v) oor(); }
        else if (k === 'L5') { var tr = v.split('/'), a1 = num(tr[0]), a2 = tr[1] != null ? num(tr[1]) : null; if (a1 != null && a1 >= 400 && a1 <= 5000) { f.thrRed = a1; if (a2 != null) f.acc = a2; done(); } else if (v) oor(); }
        else if (k === 'R5') { if (n != null && n >= 400 && n <= 5000) { f.eoAcc = n; done(); } else if (v) oor(); }
      } else if (m.perf === 4) {
        if (k === 'L1') { if (n != null && ((n >= 745 && n <= 1100) || (n >= 22 && n <= 32.5))) { f.qnh = n; done(); } else if (v) oor(); }
        else if (k === 'L2') { if (n != null && n >= -60 && n <= 60) { f.appTemp = Math.round(n); done(); } else if (v) oor(); }
        else if (k === 'L3') { if (/^\d{3}\/\d{1,3}$/.test(v)) { f.appWind = v; done(); } else if (v) bad(); }
        else if (k === 'L5') { if (n != null && n >= 90 && n <= 350) { f.vapp = Math.round(n); done(); } else if (clr) { f.vapp = null; done(); } else if (v) oor(); }
        else if (k === 'R2' || k === 'R3') { var dh = /^(?:DH|MDA)?\s*(\d{1,5})$/.exec(v); if (dh) { if (+dh[1] > (k === 'R3' ? 5000 : 20000)) return oor(); if (k === 'R2') { f.mda = +dh[1]; f.dh = null; } else { f.dh = +dh[1]; f.mda = null; } done(); } else if (clr) { f[k === 'R2' ? 'mda' : 'dh'] = null; done(); } else if (v) bad(); }
        else if (k === 'R4') { f.ldgConf = f.ldgConf === 3 ? 4 : 3; }
      } else if (m.perf === 2 && k === 'L2') { if (n != null && n >= 0 && n <= 999) { f.ci = Math.round(n); done(); } else if (v) oor(); }
    } else if (pg === 'FPLN') {
      var P = plan(); if (!P) return; var Ls = legs(P), sc = m.scroll || 0;
      if (m.tmpy && k === 'L6') { m.tmpy = null; m.dir = null; return; }
      if (m.tmpy && k === 'R6') { insertTmpy(); return; }
      var row = { L1: 0, L2: 1, L3: 2, L4: 3, L5: 4 }[k]; if (row == null) return; var g = Ls[sc + row]; if (!g) return;
      if (clr) { if (g.i <= (S.onGround ? 0 : (P.i > 0 ? P.i - 1 : 0)) || g.i === P.pts.length - 1) return msg('NOT ALLOWED', true); var T = tmpyOf(); T.pts.splice(g.i, 1); if (T.i > g.i) T.i--; if (T.i >= T.pts.length) T.i = T.pts.length - 1; done(); return; }
      if (v) { var wp = resolve(v); if (!wp) return msg('NOT IN DATA BASE', true); if (g.i === 0) return msg('NOT ALLOWED', true); var T2 = tmpyOf(); T2.pts.splice(g.i, 0, wp); if (T2.i > g.i) T2.i++; done(); return; }
      m.latrev = g.i; m.page = 'LATREV';
    } else if (pg === 'LATREV') {
      var P2 = plan(), i0 = m.latrev;
      if (k === 'R3') { var w2 = resolve(v); if (!w2) return v ? msg('NOT IN DATA BASE', true) : null; var T3 = tmpyOf(); T3.pts.splice(i0 + 1, 0, w2); done(); m.page = 'FPLN'; }
      else if (k === 'R4') { if (!/^[A-Z]{4}$/.test(v) || !APTS[v]) return v ? msg('NOT IN DATA BASE', true) : null; var T4 = tmpyOf(); T4.pts = T4.pts.slice(0, i0 + 1).concat([[APTS[v].lat, APTS[v].lon, v]]); if (T4.i >= T4.pts.length) T4.i = T4.pts.length - 1; done(); m.page = 'FPLN'; }
      else if (k === 'L6') m.page = 'FPLN'; else if (k === 'L4') msg('NOT ALLOWED', true);
    } else if (pg === 'DIR') {
      var P3 = active(); if (!P3) return; var Ld = legs(P3).slice(1, 6);
      var setDir = function(wp, idx){ var T5 = tmpyOf(); if (idx == null) { T5.pts.splice(T5.i, 0, wp); idx = T5.i; } T5.pts.splice(idx, 0, [S.lat, S.lon, 'T-P']); T5.i = idx + 1; m.dir = wp; };
      if (k === 'L1') { if (!v) return; var w3 = resolve(v); if (!w3) return msg('NOT IN DATA BASE', true); var ix = null; for (var q = 0; q < P3.pts.length; q++) if (P3.pts[q][2] === w3[2]) ix = q; done(); m.tmpy = null; setDir(w3, ix); }
      else if (/^L[2-5]$/.test(k)) { var gg = Ld[+k[1] - 2]; if (!gg) return; m.tmpy = null; setDir(P3.pts[gg.i].slice(), gg.i); }
      else if (k === 'L6' && m.tmpy) { m.tmpy = null; m.dir = null; } else if (k === 'R6' && m.tmpy) { insertTmpy(); flash('DIR TO ' + (window.FPLN.pts[window.FPLN.i][2] || ''), 'am'); m.page = 'FPLN'; }
    } else if (pg === 'PROG') { if (k === 'R4') { if (v && !resolve(v)) return msg('NOT IN DATA BASE', true); m.progTo = v || null; done(); } else if (k === 'L1' && v) { var fl4 = /^(?:FL)?(\d{2,3})$/.exec(v); if (fl4 && +fl4[1] >= 100 && +fl4[1] <= 398) { f.crz = +fl4[1]; try { AP.alt = f.crz * 100; } catch (e) {} done(); } else oor(); } }
    else if (pg === 'RAD') {
      if (k === 'L1' || k === 'R1') { if (/^[A-Z]{2,3}$/.test(v) || /^1\d{2}\.\d{1,2}$/.test(v)) { if (/^1/.test(v) && (num(v) < 108 || num(v) > 117.95)) return oor(); f[k === 'L1' ? 'vor1' : 'vor2'] = v; done(); } else if (clr) { f[k === 'L1' ? 'vor1' : 'vor2'] = null; done(); } else if (v) bad(); }
      else if (k === 'L2' || k === 'R2') { if (n != null && n >= 0 && n <= 360) { f[k === 'L2' ? 'crs1' : 'crs2'] = Math.round(n) % 360; done(); } else if (v) oor(); }
      else if (k === 'L3') { if (/^1(0[89]|1[01])\.\d{1,2}$/.test(v) || /^[A-Z]{3,4}$/.test(v)) { if (/^1/.test(v) && (num(v) < 108.1 || num(v) > 111.95)) return oor(); f.ils = v; done(); } else if (clr) { f.ils = null; done(); } else if (v) bad(); }
      else if (k === 'L4') { if (n != null && n >= 0 && n <= 360) { f.ilsCrs = Math.round(n) % 360; done(); } else if (v) oor(); }
    } else if (pg === 'DATA') { if (k === 'L1') m.page = 'POS'; else if (k === 'L4') m.page = 'STATUS'; else if (k === 'L2') m.page = 'POS'; }
    else if (pg === 'STATUS' || pg === 'POS') { if (k === 'L6') m.page = 'DATA'; }
    else if (pg === 'MENU') { if (k === 'L1') { m.page = 'INIT'; } else if (k === 'L2') m.page = 'ATC'; else if (k === 'L3' || k === 'L4') msg('NOT ALLOWED', true); }
    else if (pg === 'SEC') { var Ac = active(); if (k === 'L1' && Ac) { m.sec = { pts: Ac.pts.map(function(p){ return p.slice(); }), i: Ac.i, dense: 1 }; flash('SEC F-PLN COPIÉ', 'am'); }
      else if (k === 'L2' && m.sec && Ac) { var tmp = m.sec; m.sec = { pts: Ac.pts.map(function(p){ return p.slice(); }), i: Ac.i, dense: 1 }; window.FPLN = tmp; flash('SEC F-PLN ACTIVÉ', 'am'); } else if (k === 'L3' && m.sec) m.sec = null; }
    else if (pg === 'ATC') { var a = m.atc = m.atc || {}; if (k === 'L5') { if (/^[A-Z]{4}$/.test(v)) { a.ctr = v; a.st = 'NOT CONNECTED'; done(); } else if (v) bad(); }
      else if (k === 'R6') { if (!a.ctr) return msg('ENTER ATC CENTER', true); a.st = 'NOTIFYING'; setTimeout(function(){ var b = M().atc || a; b.st = a.st = 'CONNECTED'; /* l'état du MCDU peut avoir été recréé entre-temps */ flash('ATC : connexion CPDLC établie avec ' + a.ctr + ' [SIMULÉ]', 'am'); mcduDraw(); }, 4000); }
      else if (/^[LR][1-4]$/.test(k)) msg(a.st === 'CONNECTED' ? 'MESSAGE ENVOYÉ [SIMULÉ]' : 'NO ACTIVE ATC', a.st !== 'CONNECTED'); else if (k === 'L6') m.page = 'MENU'; }
    SYS.fmsInit = !!(f.zfw && f.block && f.v1 && f.vr && f.v2) || SYS.fmsInit;
  }
  function key(k){ var m = M(); MC.keys++;
    if (PAGES[k]) { m.page = PAGES[k]; m.sub = 0; if (k === 'AIRPORT') { var P = plan(); if (P) m.scroll = Math.max(0, legs(P).length - 5); } else if (k === 'F-PLN') m.scroll = 0; if (k === 'PERF') m.perf = null; return; }
    if (k === '▶' || k === '◀') { if (m.page === 'INIT') m.page = 'INITB'; else if (m.page === 'INITB') m.page = 'INIT'; return; }
    if (k === '▲' || k === '▼') { m.scroll = Math.max(0, (m.scroll || 0) + (k === '▼' ? 1 : -1)); return; }
    if (k === 'CLR') { if (m.msg) { m.sp = ''; m.msg = null; } else if (m.sp) m.sp = m.sp.slice(0, -1); else m.sp = 'CLR'; return; }
    if (k === 'OVFY') { if (!m.sp) m.sp = 'Δ'; return; }
    if (/^[LR][1-6]$/.test(k)) return lsk(k);
    if (k === '-' && m.sp && /^\d/.test(m.sp)) { m.sp = m.sp.replace(/^\+?/, '-'); return; }
    if (k.length <= 2) { if (m.msg) { m.sp = ''; m.msg = null; } if (m.sp === 'CLR') m.sp = ''; if (m.sp.length < 22) m.sp += k; }
  }
  /* ---------- branchement ---------- */
  function draw(){ var el = document.getElementById('mcdu'); if (!el) return; var m = M(); if (!m) return;
    var pw = true; try { if (typeof hasPower === 'function') { var c0 = typeof CUR_DISP !== 'undefined' ? CUR_DISP : null; try { CUR_DISP = 'MCDU1'; pw = hasPower(); } finally { CUR_DISP = c0; } } } catch (e) {}
    if (!pw) { el.innerHTML = ''; return; }
    var fn = PG[m.page] || PG.INIT, lines = fn(); while (lines.length < 13) lines.push(ln([], [])); lines = lines.slice(0, 13);
    var sp = m.sp || ''; lines.push(ln([seg(sp, m.msg ? (m.msg.a ? 'a' : 'w') : 'w')], []));
    el.innerHTML = html(lines); el.style.lineHeight = '1.28'; el.style.minHeight = '220px'; }
  mcduDraw = function(){ try { draw(); } catch (e) { MC.err = String(e && e.message || e); } };
  mcduKey = function(k){ var pw = true; try { var c0 = typeof CUR_DISP !== 'undefined' ? CUR_DISP : null; try { CUR_DISP = 'MCDU1'; pw = hasPower(); } finally { CUR_DISP = c0; } } catch (e) {}
    if (!pw) return; try { key(k); } catch (e) { MC.err = String(e && e.message || e); } mcduDraw(); };
  MC.key = function(k){ mcduKey(k); }; MC.text = function(){ var el = document.getElementById('mcdu'); return el ? el.textContent : ''; }; MC.resolve = resolve; MC.legs = function(){ var P = plan(); return P ? legs(P) : []; };
  setInterval(function(){ try { var m = M(); if (m && /^(FPLN|PROG|FUEL|DIR)$/.test(m.page)) mcduDraw(); } catch (e) {} }, 2000);   // prévisions (heures, carburant) rafraîchies
})();`;
