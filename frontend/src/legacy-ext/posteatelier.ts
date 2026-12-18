/**
 * ATELIER : ÉCRANS DU POSTE (demande de l'auteur, 15/12/2026 17:42 : « dans l'atelier ajouter les mêmes écrans : pédestal, plafonnier,
 * MCDU, pédales, manette de gaz, inverseurs de poussée, manche (décollage, atterrissage, etc.) »).
 * Un bloc « POSTE DE PILOTAGE » sous le schéma, en quatre onglets, animés pendant les parcours (et en mode libre) d'après l'état de
 * l'atelier (SYSAT.S) :
 *  - COMMANDES : manettes de poussée avec crans (REV, IDLE, CL, FLX/MCT, TOGA) et leviers d'inversion, inverseurs de poussée sur les
 *    nacelles (portes ouvertes, « REV » vert), mini-manche (piqué, cabré, gauche, droite ; rotation au décollage, arrondi à
 *    l'atterrissage), palonnier et freins aux pieds, levier des volets, aérofreins, levier de train, frein de parc ;
 *  - PÉDESTAL : ENG MASTER 1 / 2, ENG MODE, manettes, aérofreins, volets, frein de parc, RMP, transpondeur, deux MCDU ;
 *  - PLAFONNIER : électricité, APU, carburant, ADIRS (ALIGN), hydraulique, air, antigivrage, feux extérieurs, consignes ;
 *  - MCDU : page adaptée à la phase (INIT, PERF TAKE OFF, PROG, PERF APPR), valeurs de vol en direct.
 * Positions et crans d'après la description générale publique du poste A320 [RÉFÉRENCÉ] ; valeurs de vol de l'atelier [SIMULÉ].
 */
export const POSTEAT_EXT = String.raw`(function(){
  if (window.__PS_POSTEAT__) return;
  var PO = window.__PS_POSTEAT__ = { tab: 'cmd', err: '', frames: 0, sm: {}, last: null };
  function err(e){ PO.err = String(e && e.message || e); }
  function A(){ return document.getElementById('sysat'); }
  function S(){ return window.SYSAT && SYSAT.S; }
  function phase(){ if (PO.fake && PO.fake.ph) return PO.fake.ph; var t = window.SYSAT && SYSAT._t, T = t && t.TOUR, st = T && T.st[t.TI]; var s = S(); return (st && st.ph) || (s && s.fl && s.fl.ph) || ''; }
  /* ---------- état dérivé ---------- */
  function der(){ var s = S(); if (!s) return null; var f = s.fl || {}; if (PO.fake) f = Object.assign({}, f, PO.fake); var ph = phase(), gnd = s.ground !== false && !(f.alt > 30), ias = f.ias || 0, now = s.t || 0;
    var thrA = { IDLE: 0, CL: 25, FLX: 35, MCT: 35, TOGA: 45 }[s.thr] != null ? { IDLE: 0, CL: 25, FLX: 35, MCT: 35, TOGA: 45 }[s.thr] : 0;
    var land = /Atterrissage/.test(ph), rev = land && gnd && ias > 35 && s.thr === 'IDLE';
    if (rev) thrA = ias > 70 ? -20 : -8;   /* poussée inverse puis ralenti inverse sous 70 kt */
    var stickOn = s.stickT && now < s.stickT, sx = 0, sy = 0; if (stickOn || s.stick !== 'N') { if (s.stick === 'L') sx = -1; if (s.stick === 'R') sx = 1; if (s.stick === 'F') sy = -1; if (s.stick === 'A') sy = 1; }
    if (/Décollage/.test(ph) && ias > 135 && f.alt < 400) sy = Math.max(sy, .65);   /* rotation */
    if (land && f.alt > 0 && f.alt < 40) sy = Math.max(sy, .45);   /* arrondi */
    if (/Approche|Atterrissage/.test(ph) && f.alt > 40) sy += Math.sin(now * 1.3) * .08, sx += Math.sin(now * .9) * .1;   /* petites corrections */
    var px = s.ped === 'L' ? -1 : s.ped === 'R' ? 1 : 0; if (gnd && /Roulage/.test(ph)) px += Math.sin(now * .5) * .25;
    var brk = s.pbrake ? 1 : land && gnd && ias > 5 ? Math.min(1, .3 + ias / 140) : 0;
    return { s: s, f: f, ph: ph, gnd: gnd, ias: ias, thr: thrA, rev: rev, sx: Math.max(-1, Math.min(1, sx)), sy: Math.max(-1, Math.min(1, sy)), px: Math.max(-1, Math.min(1, px)), brk: brk,
      flaps: cfgF(s, ph, f), spd: s.spd ? 1 : (land && gnd && ias > 20 ? 1 : 0), gearDn: cfgG(s, ph, f), pb: !!s.pbrake, m1: !!s.m1, m2: !!s.m2, mode: s.eMode || 'NORM' }; }
  /* Configuration typique quand le parcours ne règle pas lui-même volets et train [SIMULÉ] : 1+F au décollage, 3 puis FULL en approche,
     train rentré dès la montée franche, sorti en approche. */
  function cfgF(s, ph, f){ if (s.flaps) return s.flaps; if (/Roulage(?! \(arr)|Décollage/.test(ph)) return 1; if (/Après décollage/.test(ph)) return f.alt > 1800 ? 0 : 1; if (/Approche/.test(ph)) return f.alt > 2500 ? 2 : 3; if (/Atterrissage/.test(ph)) return 4; return 0; }
  function cfgG(s, ph, f){ if (s.gear === 'UP') return false; if (/Après décollage|Montée|Croisière|Descente/.test(ph)) return false; if (/Décollage/.test(ph) && f.alt > 150) return false; if (/Approche/.test(ph) && f.alt > 3000) return false; return true; }
  function smooth(k, v, r){ var o = PO.sm[k]; if (o == null) o = v; o += (v - o) * (r || .15); PO.sm[k] = o; return o; }
  /* ---------- dessin des commandes ---------- */
  var cv, g, T = 0;
  function R(x, y, w, h, c, r){ g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r || 4); else g.rect(x, y, w, h); g.fillStyle = c; g.fill(); }
  function tx(s, x, y, c, sz, al, b){ g.font = (b ? '700 ' : '600 ') + (sz || 11) + 'px Inter,sans-serif'; g.fillStyle = c || '#cfd6dd'; g.textAlign = al || 'center'; g.fillText(s, x, y); }
  function plate(x, y, w, h, t){ R(x, y, w, h, '#1b1e22', 8); g.strokeStyle = 'rgba(200,164,90,.35)'; g.lineWidth = 1; g.stroke(); tx(t, x + w / 2, y + 16, '#c8a45a', 10, 'center', 1); }
  function levers(x, y, w, h, d){ plate(x, y, w, h, 'MANETTES DE POUSSÉE'); var cx = x + w / 2, top = y + 40, bot = y + h - 30, span = bot - top;
    var det = [['TOGA', 45], ['FLX/MCT', 35], ['CL', 25], ['IDLE', 0], ['REV', -20]], pos = function(a){ return bot - (a + 20) / 65 * span; };
    det.forEach(function(q){ var yy = pos(q[1]); g.strokeStyle = 'rgba(200,210,220,.35)'; g.beginPath(); g.moveTo(cx - 52, yy); g.lineTo(cx + 52, yy); g.stroke(); tx(q[0], x + 10, yy + 4, q[0] === 'REV' ? '#ff9a5a' : '#9aa4ae', 9, 'left'); });
    g.fillStyle = 'rgba(255,90,60,.10)'; g.fillRect(cx - 52, pos(0), 104, pos(-20) - pos(0));
    var a = smooth('thr', d.thr, .08);
    [-1, 1].forEach(function(sd, i){ var lx = cx + sd * 20, ly = pos(a); g.strokeStyle = '#5b6168'; g.lineWidth = 5; g.beginPath(); g.moveTo(lx, bot + 8); g.lineTo(lx, ly); g.stroke();
      R(lx - 15, ly - 13, 30, 26, '#2c3035', 6); g.strokeStyle = '#0b0c0e'; g.lineWidth = 1; g.stroke(); R(lx - 11, ly - 3, 22, 6, '#e6e8ea', 2); tx(String(i + 1), lx, ly - 5, '#9aa4ae', 9);
      /* levier d'inversion (sur l'avant de la manette) */ R(lx - 9, ly + 7, 18, 5, d.rev ? '#ff9a5a' : '#555b61', 2); });
    tx(d.rev ? 'POUSSÉE INVERSE' : a > 40 ? 'TOGA' : a > 30 ? 'FLX / MCT' : a > 20 ? 'CL (montée)' : 'IDLE (ralenti)', cx, y + h - 10, d.rev ? '#ff9a5a' : '#7dffb0', 11, 'center', 1); }
  function nacelles(x, y, w, h, d){ plate(x, y, w, h, 'INVERSEURS DE POUSSÉE'); var o = smooth('rev', d.rev ? 1 : 0, .06);
    [-1, 1].forEach(function(sd, i){ var cx = x + w / 2 + sd * w * .24, cy = y + h / 2 + 8; R(cx - 22, cy - 34, 44, 68, '#262a2f', 14); g.strokeStyle = 'rgba(170,210,255,.5)'; g.stroke();
      g.save(); g.translate(cx, cy + 6); [-1, 1].forEach(function(s2){ g.save(); g.translate(s2 * 22, 0); g.rotate(s2 * o * .9); R(-3, -12, 6, 24, o > .1 ? '#ff9a5a' : '#4a4f55', 2); g.restore(); }); g.restore();
      if (o > .1) { g.strokeStyle = 'rgba(255,154,90,' + (.3 + .3 * Math.sin(T * 10)) + ')'; for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(cx + 24, cy - 6 + k * 6); g.lineTo(cx + 24 + 18 * o, cy - 14 + k * 6); g.moveTo(cx - 24, cy - 6 + k * 6); g.lineTo(cx - 24 - 18 * o, cy - 14 + k * 6); g.stroke(); } }
      tx('MOT ' + (i + 1), cx, cy + 50, '#9aa4ae', 10); if (o > .5) tx('REV', cx, cy - 42, '#3ddc84', 13, 'center', 1); }); }
  function stick(x, y, w, h, d){ plate(x, y, w, h, 'MINI-MANCHE'); var cx = x + w / 2, cy = y + h / 2 + 10, r = Math.min(w, h) * .32, sx = smooth('sx', d.sx), sy = smooth('sy', d.sy);
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#121416'; g.fill(); g.strokeStyle = 'rgba(200,210,220,.3)'; g.stroke(); g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
    var kx = cx + sx * r * .8, ky = cy + sy * r * .8; g.strokeStyle = '#5b6168'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(kx, ky); g.stroke(); g.lineWidth = 1;
    g.beginPath(); g.arc(kx, ky, 14, 0, 7); g.fillStyle = '#2c3035'; g.fill(); g.strokeStyle = '#000'; g.stroke(); g.beginPath(); g.arc(kx, ky - 4, 4, 0, 7); g.fillStyle = '#d8402a'; g.fill();
    tx('PIQUER', cx, cy - r - 6, '#9aa4ae', 9); tx('CABRER', cx, cy + r + 13, '#9aa4ae', 9);
    tx(sy > .3 ? (/Décollage/.test(d.ph) ? 'ROTATION' : /Atterrissage/.test(d.ph) ? 'ARRONDI' : 'CABRER') : sy < -.3 ? 'PIQUER' : Math.abs(sx) > .3 ? (sx < 0 ? 'GAUCHE' : 'DROITE') : 'NEUTRE', cx, y + h - 10, '#7dffb0', 11, 'center', 1); }
  function pedals(x, y, w, h, d){ plate(x, y, w, h, 'PALONNIER ET FREINS'); var px = smooth('px', d.px), b = smooth('brk', d.brk), cy = y + h / 2 + 8;
    [-1, 1].forEach(function(sd){ var cx = x + w / 2 + sd * w * .2, push = (sd < 0 ? Math.max(0, -px) : Math.max(0, px)) * 16 - (sd < 0 ? Math.max(0, px) : Math.max(0, -px)) * 10;
      R(cx - 18, cy - 30 + push, 36, 60, '#2c3035', 6); g.strokeStyle = '#000'; g.stroke(); for (var k = 0; k < 5; k++) { g.fillStyle = '#3a3f45'; g.fillRect(cx - 14, cy - 24 + push + k * 11, 28, 4); }
      R(cx - 18, cy - 44 + push, 36, 12, b > .05 ? 'rgba(255,90,60,' + (.4 + b * .5) + ')' : '#3a3f45', 4); tx(sd < 0 ? 'G' : 'D', cx, cy + 46, '#9aa4ae', 10); });
    tx(b > .05 ? (d.pob ? 'FREIN DE PARC' : 'FREINAGE ' + Math.round(b * 100) + ' %') : Math.abs(px) > .2 ? (px < 0 ? 'PIED GAUCHE' : 'PIED DROIT') : 'NEUTRE', x + w / 2, y + h - 10, b > .05 ? '#ff9a5a' : '#7dffb0', 11, 'center', 1); }
  function misc(x, y, w, h, d){ plate(x, y, w, h, 'VOLETS · AÉROFREINS · TRAIN · FREIN DE PARC'); var cols = 4, cw = w / cols, top = y + 34, bot = y + h - 26;
    var lever = function(i, label, opts, val){ var cx = x + cw * (i + .5); g.strokeStyle = 'rgba(200,210,220,.3)'; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, bot); g.stroke(); var n = opts.length;
      opts.forEach(function(o, j){ var yy = top + (bot - top) * (j / (n - 1)); tx(o, cx + 26, yy + 4, '#9aa4ae', 9, 'left'); g.beginPath(); g.moveTo(cx - 6, yy); g.lineTo(cx + 6, yy); g.stroke(); });
      var v = smooth('lv' + i, val, .12), yy = top + (bot - top) * (v / (n - 1)); R(cx - 14, yy - 8, 28, 16, '#d8dadc', 5); g.strokeStyle = '#000'; g.stroke(); tx(label, cx, y + h - 8, '#cfd6dd', 10); };
    lever(0, 'VOLETS', ['0', '1', '2', '3', 'FULL'], d.flaps); lever(1, 'AÉROFREINS', ['RET', 'FULL'], d.spd); lever(2, 'TRAIN', ['UP', 'DOWN'], d.gearDn ? 1 : 0);
    var cx = x + cw * 3.5, cy = (top + bot) / 2; g.beginPath(); g.arc(cx, cy, 22, 0, 7); g.fillStyle = '#2c3035'; g.fill(); g.strokeStyle = '#000'; g.stroke(); g.save(); g.translate(cx, cy); g.rotate(d.pob ? Math.PI / 2 : 0); R(-5, -20, 10, 40, '#d8dadc', 4); g.restore();
    tx(d.pob ? 'ON' : 'OFF', cx, cy + 40, d.pob ? '#ff9a5a' : '#7dffb0', 11, 'center', 1); tx('PARK BRK', cx, y + h - 8, '#cfd6dd', 10); }
  function drawCmd(){ var r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    var d = der(); if (!d) return; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, r.width, r.height); var W = r.width, Hh = r.height, narrow = W < 560, gap = 8;
    if (!narrow) { var c3 = (W - gap * 4) / 3, h1 = (Hh - gap * 3) * .55, h2 = Hh - h1 - gap * 3; levers(gap, gap, c3, h1, d); stick(gap * 2 + c3, gap, c3, h1, d); pedals(gap * 3 + c3 * 2, gap, c3, h1, d); nacelles(gap, gap * 2 + h1, c3, h2, d); misc(gap * 2 + c3, gap * 2 + h1, c3 * 2 + gap, h2, d); }
    else { var c2 = (W - gap * 3) / 2, hh = (Hh - gap * 4) / 3; levers(gap, gap, c2, hh, d); stick(gap * 2 + c2, gap, c2, hh, d); pedals(gap, gap * 2 + hh, c2, hh, d); nacelles(gap * 2 + c2, gap * 2 + hh, c2, hh, d); misc(gap, gap * 3 + hh * 2, W - gap * 2, hh, d); }
    var bar = A().querySelector('.poste .pst'); if (bar) bar.textContent = (d.ph || 'Mode libre') + ' · ' + Math.round(d.f.alt || 0) + ' ft · ' + Math.round(d.ias) + ' kt' + (d.gnd ? ' · au sol' : '');
    PO.last = { thr: d.thr, rev: d.rev, sy: d.sy, sx: d.sx, px: d.px, brk: d.brk, flaps: d.flaps, ph: d.ph }; PO.frames++; }
  /* ---------- pédestal, plafonnier, MCDU (HTML) ---------- */
  function pb(lab, up, upCls, dn, dnOn, title){ return '<div class="pob" title="' + (title || lab) + '"><b class="' + (up ? upCls || 'am' : '') + '">' + (up || '') + '</b><i class="' + (dnOn ? 'on' : '') + '">' + (dn || '') + '</i><span>' + lab + '</span></div>'; }
  function sel(lab, val, opts){ return '<div class="posl"><span>' + lab + '</span><div>' + opts.map(function(o){ return '<em class="' + (o === val ? 'on' : '') + '">' + o + '</em>'; }).join('') + '</div></div>'; }
  function ovh(){ var s = S(), pw = !!(s.bat1 || s.bat2 || s.ext); var al = s.al || [0, 0, 0], k = (function(){ try { return SYSAT.MOD[acKey()].ev(s).k || {}; } catch (e) { return {}; } })();
    var grp = function(t, h){ return '<section><h5>' + t + '</h5><div class="rw">' + h + '</div></section>'; };
    return '<div class="poov' + (pw ? '' : ' dark') + '">' +
      grp('ELEC', pb('BAT 1', '', '', 'OFF', pw && !s.bat1) + pb('BAT 2', '', '', 'OFF', pw && !s.bat2) + pb('EXT PWR', s.ext ? '' : (pw ? 'AVAIL' : ''), 'gr', 'ON', s.ext) + pb('GEN 1', pw && !(s.n2 && s.n2[0] > .5) ? 'FAULT' : '', 'am', 'OFF', pw && !s.gen1) + pb('APU GEN', '', '', 'OFF', pw && !s.apuGen) + pb('GEN 2', pw && !(s.n2 && s.n2[1] > .5) ? 'FAULT' : '', 'am', 'OFF', pw && !s.gen2)) +
      grp('APU', pb('MASTER SW', '', '', 'ON', s.apuMaster) + pb('START', s.apuN >= 95 ? 'AVAIL' : '', 'gr', 'ON', s.apuSt === 1 && s.apuN < 95) + pb('APU BLEED', '', '', 'ON', s.apuBleed)) +
      grp('FUEL', ['pL1', 'pL2', 'pC1', 'pC2', 'pR1', 'pR2'].map(function(p){ return pb(p.replace('p', '').replace('L', 'L TK ').replace('C', 'CTR ').replace('R', 'R TK '), '', '', 'OFF', pw && !s[p]); }).join('') + pb('X FEED', s.xfeed ? 'OPEN' : '', 'gr', 'ON', s.xfeed)) +
      grp('ADIRS', ['ir1', 'ir3', 'ir2'].map(function(ir, i){ var a = al[[0, 2, 1][i]] || 0; return sel(ir.toUpperCase(), s[ir], ['OFF', 'NAV', 'ATT']) + '<div class="poal ' + (s[ir] === 'NAV' && a > 0 && a < 1 ? 'on' : '') + '">ALIGN</div>'; }).join('') + pb('ON BAT', '', '', '', false)) +
      grp('HYD', pb('ENG 1 PUMP', '', '', 'OFF', pw && !s.hEP1) + pb('ELEC PUMP B', '', '', 'OFF', pw && !s.hBE) + pb('PTU', '', '', 'OFF', pw && !s.ptu) + pb('ENG 2 PUMP', '', '', 'OFF', pw && !s.hEP2) + pb('ELEC PUMP Y', '', '', 'ON', s.hYE) + pb('RAT', '', '', '', s.rat)) +
      grp('AIR', pb('PACK 1', '', '', 'OFF', pw && !s.pack1) + pb('ENG 1 BLEED', '', '', 'OFF', pw && !s.b1) + sel('X BLEED', s.xbleed, ['SHUT', 'AUTO', 'OPEN']) + pb('ENG 2 BLEED', '', '', 'OFF', pw && !s.b2) + pb('PACK 2', '', '', 'OFF', pw && !s.pack2) + pb('DITCHING', '', '', 'ON', s.ditch)) +
      grp('ANTI ICE', pb('WING', '', '', 'ON', s.wai) + pb('ENG 1', '', '', 'ON', s.eai1) + pb('ENG 2', '', '', 'ON', s.eai2) + pb('PROBE/WINDOW', '', '', 'ON', s.probe)) +
      grp('EXT LT', sel('BEACON', s.beacon ? 'ON' : 'OFF', ['OFF', 'ON']) + sel('STROBE', s.strobe, ['OFF', 'AUTO', 'ON']) + sel('NAV & LOGO', s.nav ? 'ON' : 'OFF', ['OFF', 'ON']) + sel('LAND', s.land ? 'ON' : 'RETRACT', ['RETRACT', 'OFF', 'ON']) + sel('NOSE', s.taxi, ['OFF', 'TAXI', 'T.O'])) +
      grp('SIGNS', sel('SEAT BELTS', s.belts ? 'ON' : 'OFF', ['OFF', 'ON']) + pb('MASKS', '', '', 'ON', s.masks)) + '</div>'; }
  function acKey(){ var x = A() && A().querySelector('[data-acsel]'); return x && x.value || 'a320'; }
  function mcduTxt(){ var s = S(), f = s.fl || {}, ph = phase(), mi = (typeof MI !== 'undefined' && MI) || {}, dep = mi.dep || mi.from || '----', dst = mi.dest || '----';
    var L = function(a, b){ a = String(a || ''); b = String(b || ''); return (a + ' '.repeat(Math.max(1, 24 - a.length - b.length)) + b).slice(0, 24); }, out = [];
    if (/Décollage|Roulage(?! \()|Mise en route|Cockpit/.test(ph) && !/arrivée/.test(ph)) out = ['      TAKE OFF RWY', L(' V1', 'FLP RETR'), L('---', 'F=---'), L(' VR', 'SLT RETR'), L('---', 'S=---'), L(' V2', 'CLEAN'), L('---', 'O=---'), L(' TRANS ALT', 'FLAPS/THS'), L('18000', String(s.flaps || 0) + '/UP0.0'), L(' THR RED/ACC', 'FLEX TO TEMP'), L('1500/1500', '--°'), '', L('', 'NEXT'), L('', 'PHASE>')];
    else if (/Montée|Croisière|Descente/.test(ph)) out = [' ' + (/Croisière/.test(ph) ? 'CRZ' : /Montée/.test(ph) ? 'CLB' : 'DES') + '            ' + dst, L(' CRZ', 'OPT    REC MAX'), L('FL' + Math.round((f.tAlt || f.alt || 0) / 100), 'FL---  FL---'), '', L('<REPORT', ''), L(' ALT', 'IAS'), L(Math.round(f.alt || 0) + ' FT', Math.round(f.ias || 0) + ' KT'), L(' V/S', ''), L(Math.round(f.vs || 0) + ' FT/MN', ''), '', L(' PREDICTIVE', ''), L('<GPS', 'GPS PRIMARY'), '', ''];
    else if (/Approche|Atterrissage/.test(ph)) out = ['      APPR ' + dst, L(' QNH', 'FLP RETR'), L('1013', 'F=---'), L(' TEMP', 'SLT RETR'), L('---°', 'S=---'), L(' MAG WIND', 'CLEAN'), L('---°/---', 'O=---'), L(' TRANS FL', 'VLS'), L('FL050', '---'), L(' VAPP', 'LDG CONF'), L(Math.round(f.ias || 0) + '', s.flaps >= 4 ? 'FULL*' : 'CONF3*'), '', L('<PHASE', 'PHASE>'), ''];
    else out = ['        INIT', L(' CO RTE', 'FROM/TO'), L('[      ]', dep + '/' + dst), L(' ALTN/CO RTE', 'INIT'), L('----/---------', 'REQUEST*'), L(' FLT NBR', ''), L('[      ]', 'IRS INIT>'), L(' LAT', 'LONG'), L('----.-', '-----.-'), L(' COST INDEX', 'WIND>'), L('[ ]', ''), L(' CRZ FL/TEMP', 'GND TEMP'), L('-----/---°', '---°'), ''];
    return out; }
  function mcdu(){ var s = S(), pw = !!(s.bat1 || s.bat2 || s.ext); var lines = pw ? mcduTxt() : [];
    return '<div class="pomc"><pre>' + (pw ? lines.map(function(l, i){ return '<span class="' + (i === 0 ? 't' : i % 2 ? 'l' : 'v') + '">' + l.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; }).join('\n') : '\n\n\n      ÉCRAN ÉTEINT') + '</pre><div class="kb">' +
      ['DIR', 'PROG', 'PERF', 'INIT', 'DATA', '', 'F-PLN', 'RAD NAV', 'FUEL PRED', 'SEC F-PLN', 'ATC COMM', 'MCDU MENU'].map(function(k){ return '<em>' + k + '</em>'; }).join('') + '</div><p class="nt">Page choisie automatiquement selon la phase [SIMULÉ]. Le MCDU complet (saisies, plan de vol) est dans le simulateur.</p></div>'; }
  function ped(){ var s = S(), d = der() || {}; return '<div class="pope">' + sel('ENG 1 MASTER', s.m1 ? 'ON' : 'OFF', ['OFF', 'ON']) + sel('ENG MODE', s.eMode, ['CRANK', 'NORM', 'IGN/START']) + sel('ENG 2 MASTER', s.m2 ? 'ON' : 'OFF', ['OFF', 'ON']) +
      sel('MANETTES', d.rev ? 'REV' : s.thr, ['REV', 'IDLE', 'CL', 'FLX', 'TOGA']) + sel('AÉROFREINS', d.spd ? 'FULL' : 'RET', ['RET', 'FULL']) + sel('VOLETS', ['0', '1', '2', '3', 'FULL'][s.flaps || 0], ['0', '1', '2', '3', 'FULL']) + sel('PARK BRK', s.pbrake ? 'ON' : 'OFF', ['OFF', 'ON']) +
      sel('TRANSPONDEUR', s.xpdr, ['STBY', 'AUTO', 'ON']) + '<div class="pormp"><span>RMP 1</span><b>118.900</b><b>121.500</b></div>' + mcdu() + '</div>'; }
  /* ---------- montage ---------- */
  var css = document.createElement('style');
  css.textContent = '#sysat .poste{margin:0;flex:none;border:1px solid #3a352c;border-radius:10px;background:linear-gradient(180deg,#15171a,#0d0e10);box-shadow:inset 0 0 0 1px rgba(200,164,90,.2)}' +
    '#sysat .poste .ph{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;border-bottom:1px solid #2a2d31}#sysat .poste .ph h4{margin:0 8px 0 0;font:700 13px "Barlow Condensed",sans-serif;letter-spacing:.16em;color:#c8a45a}' +
    '#sysat .poste .ph button.on{border-color:#e8322a;color:#ffc4bd}#sysat .poste .pst{margin-left:auto;font:12px "JetBrains Mono",monospace;color:#7dffb0}#sysat .poste canvas{display:block;width:100%;height:440px}@media (max-width:700px){#sysat .poste canvas{height:620px}}' +
    '#sysat .poste .bd{padding:8px}#sysat .poov{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}#sysat .poov section{background:#1b1e22;border:1px solid #2a2d31;border-radius:8px;padding:6px}#sysat .poov h5{margin:0 0 4px;font:700 11px Inter,sans-serif;letter-spacing:.14em;color:#c8a45a}' +
    '#sysat .poov .rw,#sysat .pope{display:flex;flex-wrap:wrap;gap:6px}#sysat .pob{width:62px;text-align:center}#sysat .pob b,#sysat .pob i{display:block;height:15px;font:700 9px "JetBrains Mono",monospace;font-style:normal;background:#0b0c0e;border:1px solid #2c3035;color:transparent;line-height:14px}' +
    '#sysat .pob b{border-radius:4px 4px 0 0}#sysat .pob i{border-radius:0 0 4px 4px;border-top:0}#sysat .pob b.am{color:#ffa21a;text-shadow:0 0 5px #ffa21a}#sysat .pob b.gr{color:#3ddc84;text-shadow:0 0 5px #3ddc84}#sysat .pob i.on{color:#fff;text-shadow:0 0 5px #fff}#sysat .pob span{display:block;font:600 8.5px Inter,sans-serif;color:#cfd6dd;margin-top:2px}' +
    '#sysat .poov.dark .pob b,#sysat .poov.dark .pob i{color:transparent!important;text-shadow:none!important}#sysat .posl{display:flex;flex-direction:column;align-items:center;gap:2px}#sysat .posl span{font:600 8.5px Inter,sans-serif;color:#cfd6dd}#sysat .posl div{display:flex;border:1px solid #2c3035;border-radius:5px;overflow:hidden}' +
    '#sysat .posl em{font:700 9px Inter,sans-serif;font-style:normal;padding:3px 5px;color:#6c737a;background:#0b0c0e}#sysat .posl em.on{background:#2a0f0e;color:#ffc4bd;box-shadow:inset 0 0 0 1px #e8322a}#sysat .poal{font:700 8px "JetBrains Mono",monospace;color:#333;padding:1px 4px;border:1px solid #333;border-radius:3px;align-self:center}#sysat .poal.on{color:#fff;border-color:#fff}' +
    '#sysat .pormp{display:flex;gap:6px;align-items:center;background:#1b1e22;border:1px solid #2a2d31;border-radius:6px;padding:4px 8px}#sysat .pormp span{font:600 9px Inter,sans-serif;color:#cfd6dd}#sysat .pormp b{font:700 14px "JetBrains Mono",monospace;color:#ffb22e;background:#050607;padding:2px 6px;border-radius:3px}' +
    '#sysat .pomc{flex:1 1 280px;max-width:380px;background:#24272b;border:1px solid #000;border-radius:10px;padding:8px}#sysat .pomc pre{margin:0;background:#020303;border:2px solid #111;border-radius:4px;padding:6px 8px;font:13px/1.32 "JetBrains Mono",monospace;min-height:250px}' +
    '#sysat .pomc .t{color:#fff;font-weight:700}#sysat .pomc .l{color:#c7cdd2;font-size:11px}#sysat .pomc .v{color:#3fd0ff}#sysat .pomc .kb{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;margin-top:6px}#sysat .pomc .kb em{font:700 8px Inter,sans-serif;font-style:normal;text-align:center;padding:5px 1px;background:#3a3f45;color:#eee;border-radius:3px}' +
    '#sysat .pomc .nt{font:10.5px Inter,sans-serif;color:#9aa4ae;margin:6px 0 0}';
  document.head.appendChild(css);
  function mount(){ var a = A(); if (!a || a.hidden) return null; var mid = a.querySelector('.mid'); if (!mid) return null; var box = a.querySelector('.poste');
    if (!box) { box = document.createElement('div'); box.className = 'poste'; box.innerHTML = '<div class="ph"><h4>POSTE DE PILOTAGE</h4>' + [['cmd', 'Commandes'], ['ped', 'Pédestal'], ['ovh', 'Plafonnier'], ['mcdu', 'MCDU']].map(function(t){ return '<button type="button" data-pt="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '<span class="pst"></span></div><canvas></canvas><div class="bd" hidden></div>';
      mid.insertBefore(box, mid.firstChild); box.querySelectorAll('[data-pt]').forEach(function(b){ b.onclick = function(){ PO.tab = b.dataset.pt; html(); }; }); cv = box.querySelector('canvas'); g = cv.getContext('2d'); html(); }
    cv = box.querySelector('canvas'); g = cv.getContext('2d'); return box; }
  function html(){ var box = A() && A().querySelector('.poste'); if (!box) return; box.querySelectorAll('[data-pt]').forEach(function(b){ b.classList.toggle('on', b.dataset.pt === PO.tab); });
    var c = box.querySelector('canvas'), bd = box.querySelector('.bd'); c.style.display = PO.tab === 'cmd' ? 'block' : 'none'; bd.hidden = PO.tab === 'cmd'; if (PO.tab === 'cmd') return;
    try { bd.innerHTML = PO.tab === 'ovh' ? ovh() : PO.tab === 'mcdu' ? '<div class="pope">' + mcdu() + '</div>' : ped(); } catch (e) { err(e); } }
  var lastH = 0;
  function frame(){ try { var box = mount(); if (box && box.offsetParent) { T = performance.now() / 1000; if (PO.tab === 'cmd') drawCmd(); else if (performance.now() - lastH > 400) { lastH = performance.now(); html(); } } } catch (e) { err(e); } requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  PO.der = der; PO.html = html; PO.mcduTxt = mcduTxt;
})();`;
