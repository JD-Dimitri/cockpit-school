/**
 * ACP, EFIS, ISIS ET HORLOGE « COMME EN RÉALITÉ » (demande de l'auteur, 08/12/2026 17:35 : « go pour tout »).
 * Logique d'après la description générale publique du poste A320 [RÉFÉRENCÉ pour le fonctionnement, ESTIMÉ / SIMULÉ pour les valeurs].
 *  - ACP (Audio Control Panel) : touches d'émission VHF1 / VHF2 / VHF3 / HF1 / HF2 / INT / CAB / PA (une seule à la fois, barre verte),
 *    boutons de réception (pousser = écoute allumée, voyant blanc ; + / − = volume), écoute des moyens radio VOR1 / VOR2 / MKR1 / MKR2 /
 *    ILS / ADF1 / ADF2, VOICE (filtre l'indicatif morse), RESET (éteint les voyants CALL), INT / RAD. Le volume VHF1 règle la voix du
 *    contrôle ; écoute VHF1 coupée = contrôle muet ; un appel émis sur une autre radio que VHF1 n'est pas entendu par le contrôle.
 *  - EFIS : sélecteurs ADF / OFF / VOR 1 et 2 ajoutés ; sur le ND, aiguilles VOR (blanches) et ADF (vertes), simple pour le 1, double pour
 *    le 2, avec l'indicatif et la distance en bas ; options WPT (points du plan non actifs, magenta), CSTR (contraintes), VOR.D / NDB
 *    (moyens réglés), ROSE VOR avec flèche de route et barre d'écart d'après la route CRS du RAD NAV.
 *  - ISIS (instrument de secours intégré) : horizon, bande de vitesse, bande d'altitude, Mach, calage propre (STD), alignement de 90 s à la
 *    mise sous tension (drapeau ATT), touches LS (écarts ILS), BUGS, RST, luminosité ; alimenté par la batterie.
 *  - HORLOGE : fenêtres CHR (min / s), UTC (h / min / s, source GPS ou INT) et ET (h / min) ; CHR : 1er appui départ, 2e arrêt, 3e remise
 *    à zéro ; ET RUN / STP / RST ; DATE affiche la date.
 */
export const INSTRUMENTS_EXT = String.raw`(function(){
  if (window.__PS_INSTR__ || typeof SYS === 'undefined' || typeof AL !== 'function') return;
  var IN = window.__PS_INSTR__ = { err: '', acp: { tx: 'VHF1', rx: { VHF1: true, VHF2: false, VHF3: false, HF1: false, HF2: false, INT: true, CAB: false, PA: false }, vol: { VHF1: 6, VHF2: 3, VHF3: 0, HF1: 0, HF2: 0, INT: 5, CAB: 3, PA: 3 }, nav: {}, voice: false },
    isis: { on0: null, std: false, baro: 1013, ls: false, bugs: false, brt: 8, rstT: 0 }, clk: { chr: 0, chrRun: false, chrT0: 0, et: 0, etT0: null, date: false, src: 'GPS' } };
  function err(e){ IN.err = String(e && e.message || e); }
  function tap(el, fn){ el.addEventListener('click', function(e){ e.preventDefault(); try { fn(e); } catch (x) { err(x); } try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) {} }); }
  function pw(){ try { return hasPower(); } catch (e) { return true; } }
  /* =================== ACP =================== */
  var AC = IN.acp, TX = ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'INT', 'CAB', 'PA'], NAVR = ['VOR1', 'VOR2', 'MKR1', 'MKR2', 'ILS', 'ADF1', 'ADF2'];
  function acpApply(){ SYS.acpVhf1 = AC.rx.VHF1 ? AC.vol.VHF1 : 0; SYS.acpVhf2 = AC.rx.VHF2 ? AC.vol.VHF2 : 0; SYS.acpInt = AC.rx.INT ? AC.vol.INT : 0; SYS.acpPa = AC.rx.PA ? AC.vol.PA : 0; SYS.acpTx = AC.tx; }
  function acpKey(k){ var m;
    if (TX.indexOf(k) >= 0) { AC.tx = k; if (!AC.rx[k] && k !== 'PA') AC.rx[k] = true; if (k === 'PA') flash('ACP : PA sélectionné — l\'annonce passe dans la cabine', 'am'); acpApply(); return; }
    if ((m = /^RX_(.+)$/.exec(k))) { AC.rx[m[1]] = !AC.rx[m[1]]; acpApply(); return; }
    if ((m = /^V([+-])_(.+)$/.exec(k))) { var v = AC.vol[m[2]] + (m[1] === '+' ? 1 : -1); AC.vol[m[2]] = Math.max(0, Math.min(10, v)); if (!AC.rx[m[2]]) AC.rx[m[2]] = true; acpApply(); return; }
    if ((m = /^N_(.+)$/.exec(k))) { AC.nav[m[1]] = !AC.nav[m[1]]; if (AC.nav[m[1]]) morse(m[1]); return; }
    if (k === 'VOICE') { AC.voice = !AC.voice; return; }
    if (k === 'RESET') { AC.call = false; return; }
    if (k === 'INTRAD') { SYS.acpRad = SYS.acpRad === 'RAD' ? 'NEUTRE' : SYS.acpRad === 'INT' ? 'RAD' : 'INT'; return; } }
  var actx = null;
  function morse(src){ if (AC.voice) return; var id = src === 'ILS' ? 'ILS' : src === 'VOR1' ? 'VOR' : src === 'ADF1' || src === 'ADF2' ? 'NDB' : src.slice(0, 3); var code = { I: '..', L: '.-..', S: '...', V: '...-', O: '---', R: '.-.', N: '-.', D: '-..', B: '-...', M: '--', K: '-.-' };
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); var t = actx.currentTime + 0.05, u = 0.07;
      id.split('').forEach(function(ch){ (code[ch] || '').split('').forEach(function(s){ var o = actx.createOscillator(), gn = actx.createGain(); o.frequency.value = 1020; gn.gain.value = 0.06; o.connect(gn); gn.connect(actx.destination); o.start(t); o.stop(t + (s === '.' ? u : 3 * u)); t += (s === '.' ? u : 3 * u) + u; }); t += 2 * u; }); } catch (e) {} }   // indicatif morse à 1020 Hz [SIMULÉ]
  function acpHTML(){ var K = function(k, t, c){ return '<button type="button" class="eq-k ' + (c || '') + '" data-acp="' + k + '">' + t + '</button>'; };
    var col = function(r){ return '<div class="in-col"><div class="eq-lab">' + r + '</div>' + K('V+_' + r, '+') + '<span class="eq-seg in-vol" data-acpv="' + r + '">0</span>' + K('V-_' + r, '−') + K('RX_' + r, 'RX', 'in-rx') + '</div>'; };
    return '<div class="eq-face" id="in-acp"><div class="eq-row">' + TX.map(function(t){ return K(t, t); }).join('') + '</div>' +
      '<div class="eq-row in-cols">' + ['VHF1', 'VHF2', 'VHF3', 'HF1', 'INT', 'CAB', 'PA'].map(col).join('') + '</div>' +
      '<div class="eq-row">' + NAVR.map(function(n){ return K('N_' + n, n); }).join('') + '</div>' +
      '<div class="eq-row">' + K('VOICE', 'VOICE') + K('RESET', 'RESET', 'wh') + K('INTRAD', 'INT / RAD', 'wh') + '<span class="eq-lamp" id="in-intrad">NEUTRE</span></div>' +
      '<div class="eq-lab">Ligne du haut : émission (une seule radio) · RX : écoute (voyant blanc) · + / − : volume · ligne VOR… ADF : écoute des indicatifs morse</div></div>'; }
  function acpSync(){ var r = document.getElementById('in-acp'); if (!r) return; var p = pw();
    r.querySelectorAll('[data-acp]').forEach(function(b){ var k = b.dataset.acp, m; b.classList.toggle('on', p && (k === AC.tx || ((m = /^RX_(.+)$/.exec(k)) && AC.rx[m[1]]) || ((m = /^N_(.+)$/.exec(k)) && AC.nav[m[1]]) || (k === 'VOICE' && AC.voice)));
      if (/^RX_/.test(k)) b.classList.toggle('sel', true); });
    r.querySelectorAll('[data-acpv]').forEach(function(s){ s.textContent = p ? String(AC.vol[s.dataset.acpv]) : ''; s.classList.toggle('off', !p || !AC.rx[s.dataset.acpv]); });
    var ir = document.getElementById('in-intrad'); if (ir) ir.textContent = SYS.acpRad || 'NEUTRE'; }
  if (typeof atcCall === 'function') { var call0 = atcCall; atcCall = function(){ try { if (AL() && MI && MI.full && AC.tx !== 'VHF1' && window.event && window.event.type === 'click') { flash('ACP : émission sélectionnée sur ' + AC.tx + ' — le contrôle (VHF 1) ne vous entend pas. Touche d\'émission VHF1 sur l\'ACP.', 'am'); return; } } catch (e) {} return call0.apply(this, arguments); }; }
  /* =================== EFIS : ADF / VOR et options du ND =================== */
  function efisAdd(){ var f = document.getElementById('fcu'); if (!f || !f.classList.contains('fcu320')) return;
    f.querySelectorAll('.efis').forEach(function(e, i){ if (e.querySelector('.in-adf')) return; var s = i === 0 ? 'L' : 'R'; var d = document.createElement('div'); d.className = 'w in-adf';
      d.innerHTML = [1, 2].map(function(n){ return '<i>ADF' + n + ' / VOR' + n + '</i><select data-adf="adf' + n + s + '"><option>ADF</option><option>OFF</option><option>VOR</option></select>'; }).join('');
      e.appendChild(d); d.querySelectorAll('select').forEach(function(sel){ sel.value = SYS[sel.dataset.adf] || 'OFF'; sel.onchange = function(){ SYS[sel.dataset.adf] = sel.value; }; }); }); }
  function navSrc(n, side){ var sel = SYS['adf' + n + side] || 'OFF'; if (sel === 'OFF') return null; var f = (S320.mcdu && S320.mcdu.f) || {}, R = window.__PS_EQP__ && __PS_EQP__.rmp;
    if (sel === 'VOR') { var v = f['vor' + n]; if (!v) return { k: 'VOR', lab: 'VOR' + n, id: '', pos: null };
      var p = null; try { if (/^[A-Z]{2,4}$/.test(v) && window.__PS_MCDU__) p = __PS_MCDU__.resolve(v); } catch (e) {} return { k: 'VOR', lab: 'VOR' + n, id: v, pos: p }; }
    var fq = R && R.nv && R.nv.ADF ? R.nv.ADF[0] : null; return { k: 'ADF', lab: 'ADF' + n, id: fq ? Number(fq).toFixed(1) : '', pos: null }; }
  /* LIGNE JAUNE DU TAS (directive 05, 20/12/2026) — AIDE PÉDAGOGIQUE, distincte de l'instrument réel, à couper dans « Disposition ».
     Part de l'avion, dans l'axe du CAP ; longueur = distance parcourue DANS L'AIR (TAS) pendant la durée écrite au bout. Le trait blanc fin va du bout de la
     ligne jaune à la position réelle au même instant (route suivie × vitesse SOL) : c'est l'effet du vent. Rien à l'arrêt (TAS < 30 kt). Elle ne remplace pas
     la route du plan de vol, qui reste verte (Airbus) ou magenta (Boeing, Collins). Airbus : index fixe jaune du cap en haut de l'arc, comme sur l'avion. */
  function ligneTas(g, x, y, w, h, ad, o){ IN.tas = null; if (o.airbus && !o.plan) { g.save(); g.strokeStyle = COL.yel; g.lineWidth = 3; g.beginPath(); g.moveTo(o.cx, o.cy - o.r - 9); g.lineTo(o.cx, o.cy - o.r + 9); g.stroke(); g.restore(); }
    if (IN.tasOff) return; var tas = S.V / KT; if (!(tas > 30)) return; var T = [1, 2, 5, 10, 20], t = 1, k = o.r / o.nm, i = 0; for (; i < T.length; i++) { t = T[i]; if (tas * t / 60 * k > o.r * 0.22) break; } var L = Math.min(o.r * 0.9, tas * t / 60 * k), G2 = Math.min(o.r * 0.95, ad.gs * t / 60 * k), up = o.plan ? 0 : ad.hdg, a = (ad.hdg - up) * D2R, b = (ad.trk - up) * D2R;
    var x1 = o.cx + Math.sin(a) * L, y1 = o.cy - Math.cos(a) * L, x2 = o.cx + Math.sin(b) * G2, y2 = o.cy - Math.cos(b) * G2; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = COL.yel; g.lineWidth = 2.5; g.beginPath(); g.moveTo(o.cx, o.cy); g.lineTo(x1, y1); g.stroke(); g.beginPath(); g.arc(x1, y1, 3, 0, 7); g.fillStyle = COL.yel; g.fill();
    if (Math.hypot(x2 - x1, y2 - y1) > 4) { g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); } txt(g, 'TAS ' + Math.round(tas) + ' · ' + t + ' min', x1 + 7, y1 - 4, COL.yel, h * 0.036); g.restore(); IN.tas = { tas: tas, min: t, L: L, cap: ad.hdg, route: ad.trk, gs: ad.gs, nm: L / k }; }
  if (typeof drawND === 'function') { var ndG = drawND; drawND = function(g, x, y, w, h, ad, style){ var r = ndG.apply(this, arguments); try { if (!(typeof AL === 'function' && AL()) && hasPower() && irOK()) ligneTas(g, x, y, w, h, ad, { cx: x + w / 2, cy: y + h * 0.82, r: h * 0.68, nm: ad.alt > 15000 ? 160 : ad.alt > 5000 ? 80 : 20, airbus: false }); } catch (e) { IN.err = String(e); } return r; }; }
  if (typeof drawND320 === 'function') { var nd0 = drawND320; drawND320 = function(g, x, y, w, h, ad, side){ var r = nd0.apply(this, arguments); try { if (!pw() || !irOK()) return r;
      var mode = SYS['ndMode' + side] || 'ARC', rng = SYS['ndRng' + side] || 40, rose = mode.indexOf('ROSE') === 0, plan = mode === 'PLAN', cx = x + w / 2, cy = rose || plan ? y + h * 0.52 : y + h * 0.82, rad = rose || plan ? h * 0.38 : h * 0.68, up = plan ? 0 : ad.hdg;
      var P = function(lat, lon){ var d = gcKm(S.lat, S.lon, lat, lon) / 1.852, b = (brg(S.lat, S.lon, lat, lon) - up) * D2R, k = rad / (rose || plan ? rng / 2 : rng) * d; return [cx + Math.sin(b) * k, cy - Math.cos(b) * k, d]; };
      ligneTas(g, x, y, w, h, ad, { cx: cx, cy: cy, r: rad, nm: rose || plan ? rng / 2 : rng, plan: plan, airbus: ACK === 'a320' || ACK === 'a350' || ACK === 'a330' });
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      /* WPT : points du plan non actifs (magenta) */
      if (SYS['wpt' + side] && window.FPLN) FPLN.pts.forEach(function(q, k){ if (k >= FPLN.i || !q[2]) return; var p = P(q[0], q[1]); if (p[2] > rng * 1.3) return; g.strokeStyle = COL.mag; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p[0], p[1] - 4); g.lineTo(p[0] + 4, p[1]); g.lineTo(p[0], p[1] + 4); g.lineTo(p[0] - 4, p[1]); g.closePath(); g.stroke(); txt(g, q[2], p[0] + 7, p[1], COL.mag, h * 0.035); });
      /* CSTR : contraintes (4e élément d'un point, sinon niveau de croisière au sommet de montée) */
      if (SYS['cstr' + side] && window.FPLN) FPLN.pts.forEach(function(q, k){ if (k < FPLN.i || !q[3]) return; var p = P(q[0], q[1]); if (p[2] > rng * 1.3) return; txt(g, String(q[3]), p[0] + 7, p[1] + h * 0.04, COL.mag, h * 0.035); });
      /* aiguilles VOR / ADF et indicatifs */
      [1, 2].forEach(function(n){ var s = navSrc(n, side); if (!s) return; var col = s.k === 'VOR' ? '#ffffff' : COL.grn, yy = y + h - (n === 1 ? 38 : 24);
        txt(g, s.lab + ' ' + (s.id || '---') + (s.pos ? '  ' + Math.round(gcKm(S.lat, S.lon, s.pos[0], s.pos[1]) / 1.852) + ' NM' : ''), x + 6, yy, col, h * 0.036);
        if (!s.pos) return; var b = (brg(S.lat, S.lon, s.pos[0], s.pos[1]) - up) * D2R; g.save(); g.translate(cx, cy); g.rotate(b); g.strokeStyle = col; g.lineWidth = 2;
        var off = n === 2 ? [-3, 3] : [0]; off.forEach(function(o){ g.beginPath(); g.moveTo(o, -rad * 0.95); g.lineTo(o, -rad * 0.55); g.moveTo(o, rad * 0.55); g.lineTo(o, rad * 0.95); g.stroke(); });
        g.beginPath(); g.moveTo(-6, -rad * 0.86); g.lineTo(0, -rad * 0.95); g.lineTo(6, -rad * 0.86); g.stroke(); g.restore();
        if (SYS['vord' + side] && s.k === 'VOR') { var pp = P(s.pos[0], s.pos[1]); g.strokeStyle = COL.mag; g.beginPath(); g.arc(pp[0], pp[1], 5, 0, 7); g.moveTo(pp[0] - 8, pp[1]); g.lineTo(pp[0] + 8, pp[1]); g.moveTo(pp[0], pp[1] - 8); g.lineTo(pp[0], pp[1] + 8); g.stroke(); txt(g, s.id, pp[0] + 9, pp[1] - 8, COL.mag, h * 0.035); } });
      /* ROSE VOR : flèche de route et barre d'écart */
      if (mode === 'ROSE VOR') { var f = (S320.mcdu && S320.mcdu.f) || {}, crs = f.crs1, s1 = navSrc(1, side);
        if (crs != null) { var dev = 0; if (s1 && s1.pos) { var radial = brg(s1.pos[0], s1.pos[1], S.lat, S.lon); dev = Math.max(-10, Math.min(10, wrapPi((radial - crs) * D2R) * R2D)); }
          g.save(); g.translate(cx, cy); g.rotate((crs - up) * D2R); g.strokeStyle = COL.cy; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -rad * 0.9); g.lineTo(0, -rad * 0.3); g.moveTo(0, rad * 0.3); g.lineTo(0, rad * 0.9); g.stroke();
          g.beginPath(); g.moveTo(-8, -rad * 0.8); g.lineTo(0, -rad * 0.9); g.lineTo(8, -rad * 0.8); g.stroke(); g.strokeStyle = COL.cy; g.lineWidth = 2; var dx = -dev / 10 * rad * 0.4; g.beginPath(); g.moveTo(dx, -rad * 0.25); g.lineTo(dx, rad * 0.25); g.stroke();
          g.fillStyle = '#fff'; [-2, -1, 1, 2].forEach(function(k){ g.beginPath(); g.arc(k * rad * 0.2, 0, 3, 0, 7); g.fill(); }); g.restore(); txt(g, 'CRS ' + String(crs).padStart(3, '0') + '°', x + w - 6, y + 40, COL.cy, h * 0.04, 'right'); } }
      g.restore(); IN.ndDrawn = (IN.ndDrawn || 0) + 1; } catch (e) { err(e); } return r; }; }
  /* =================== ISIS =================== */
  var IS = IN.isis;
  function isisDraw(cv){ var g = cv.getContext('2d'), W = cv.width, H = cv.height, ad = airdata(), on = pw(); g.fillStyle = '#050607'; g.fillRect(0, 0, W, H); if (!on) { IS.on0 = null; return; }
    if (IS.on0 == null) IS.on0 = simMs; var algn = Math.max(0, 90 - (simMs - IS.on0) / 1000), rst = Math.max(0, 10 - (simMs - IS.rstT) / 1000), att = algn <= 0 && rst <= 0;
    g.globalAlpha = 0.35 + IS.brt * 0.065; var cx = W / 2, cy = H * 0.48, aw = W * 0.56, ah = H * 0.62, ppd = ah / 40;
    g.save(); g.beginPath(); g.rect(cx - aw / 2, cy - ah / 2, aw, ah); g.clip();
    if (att) { g.translate(cx, cy); g.rotate(-ad.bank * D2R); var off = ad.pitch * ppd; g.fillStyle = '#2f6fd0'; g.fillRect(-W, -H * 2 + off, W * 2, H * 2); g.fillStyle = '#7a4a22'; g.fillRect(-W, off, W * 2, H * 2);
      g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-W, off); g.lineTo(W, off); g.stroke(); g.fillStyle = '#fff'; g.font = '9px monospace'; g.textAlign = 'right';
      for (var p = -30; p <= 30; p += 10) { if (!p) continue; var yy = off - p * ppd, l = 18; g.beginPath(); g.moveTo(-l, yy); g.lineTo(l, yy); g.stroke(); g.fillText(String(Math.abs(p)), -l - 2, yy + 3); } }
    else { g.fillStyle = '#000'; g.fillRect(cx - aw / 2, cy - ah / 2, aw, ah); }
    g.restore(); if (!att) { g.fillStyle = '#ff3030'; g.font = '700 16px monospace'; g.textAlign = 'center'; g.fillText('ATT', cx, cy - 6); g.fillStyle = '#ffb22e'; g.font = '10px monospace'; g.fillText(algn > 0 ? 'ALIGN ' + Math.ceil(algn) + ' S' : 'RST ' + Math.ceil(rst) + ' S', cx, cy + 12); }
    g.strokeStyle = '#ffd400'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 30, cy); g.lineTo(cx - 10, cy); g.lineTo(cx - 10, cy + 6); g.moveTo(cx + 30, cy); g.lineTo(cx + 10, cy); g.lineTo(cx + 10, cy + 6); g.stroke(); g.fillStyle = '#ffd400'; g.fillRect(cx - 2, cy - 2, 4, 4);
    /* vitesse */
    var tape = function(x0, val, step, lab, right){ g.fillStyle = '#292724'; g.fillRect(x0, cy - ah / 2, W * 0.19, ah); g.save(); g.beginPath(); g.rect(x0, cy - ah / 2, W * 0.19, ah); g.clip(); var kpp = ah / (step * 8); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.font = '9px monospace'; g.textAlign = right ? 'left' : 'right';
      for (var v = Math.floor((val - step * 4) / step) * step; v < val + step * 4; v += step) { if (v < 0 && !right) continue; var yy = cy - (v - val) * kpp; g.beginPath(); g.moveTo(right ? x0 : x0 + W * 0.19 - 5, yy); g.lineTo(right ? x0 + 5 : x0 + W * 0.19, yy); g.stroke(); g.fillText(String(lab(v)), right ? x0 + 7 : x0 + W * 0.19 - 7, yy + 3); } g.restore();
      g.fillStyle = '#000'; g.fillRect(x0, cy - 9, W * 0.19, 18); g.strokeStyle = '#ffd400'; g.lineWidth = 1; g.strokeRect(x0, cy - 9, W * 0.19, 18); };
    tape(2, Math.max(30, ad.cas), 10, function(v){ return v; }, false); g.fillStyle = '#fff'; g.font = '700 11px monospace'; g.textAlign = 'center'; g.fillText(String(Math.round(Math.max(30, ad.cas))), 2 + W * 0.095, cy + 4);
    var baroCorr = IS.std ? 0 : (IS.baro - 1013.25) * 27.3, alt = ad.alt + baroCorr - ((SYS.baroStdL ? 0 : ((SYS.baroL || 1013) - 1013.25) * 27.3));
    tape(W - W * 0.19 - 2, alt, 100, function(v){ return Math.round(v / 100); }, true); g.fillStyle = '#3ddc84'; g.fillText(String(Math.round(alt / 10) * 10), W - W * 0.095 - 2, cy + 4);
    g.fillStyle = '#3fd0ff'; g.font = '10px monospace'; g.fillText(IS.std ? 'STD' : String(IS.baro) + ' HPA', W - W * 0.15, H - 6);
    if (ad.mach > 0.45) { g.fillStyle = '#fff'; g.fillText('M.' + String(Math.round(ad.mach * 1000)).padStart(3, '0').slice(0, 2), W * 0.12, H - 6); }
    /* cap */
    g.fillStyle = '#fff'; g.fillText(String(Math.round(wrap360(ad.hdg))).padStart(3, '0') + '°', cx, H - 6);
    if (IS.ls && att) { var I = null; try { I = MI.destRw ? ilsDev() : null; } catch (e) {} g.fillStyle = '#ff4bd8'; if (I && I.d < 40000) { g.beginPath(); g.arc(cx + Math.max(-1, Math.min(1, I.loc / 2.5)) * aw * 0.4, cy + ah / 2 - 6, 4, 0, 7); g.fill(); g.beginPath(); g.arc(cx + aw / 2 - 6, cy + Math.max(-1, Math.min(1, I.gs / 0.7)) * ah * 0.4, 4, 0, 7); g.fill(); } else { g.font = '9px monospace'; g.fillText('LS', cx - aw / 2 + 10, cy - ah / 2 + 10); } }
    if (IS.bugs) { g.fillStyle = '#3fd0ff'; g.font = '8px monospace'; g.fillText('BUGS', cx, 10); }
    g.globalAlpha = 1; IN.isisFrames = (IN.isisFrames || 0) + 1; IN.isisAtt = att; }
  function isisHTML(){ var K = function(k, t){ return '<button type="button" class="eq-k" data-isis="' + k + '">' + t + '</button>'; };
    return '<div class="eq-face" id="in-isis"><canvas id="in-isis-cv" width="190" height="170" style="width:190px;height:170px;border-radius:6px;border:3px solid #1b1e21;align-self:center"></canvas>' +
      '<div class="eq-row">' + K('BUGS', 'BUGS') + K('LS', 'LS') + K('RST', 'RST') + K('BRT-', '☼−') + K('BRT+', '☼+') + '</div><div class="eq-row">' + K('B-', 'BARO −') + K('STD', 'STD') + K('B+', 'BARO +') + '</div>' +
      '<div class="eq-lab">ISIS : alimenté par la batterie · alignement 90 s à la mise sous tension · RST : 10 s · LS : écarts ILS</div></div>'; }
  function isisKey(k){ if (k === 'LS') IS.ls = !IS.ls; else if (k === 'BUGS') IS.bugs = !IS.bugs; else if (k === 'RST') { if (S.onGround || Math.abs(airdata().bank) < 5) IS.rstT = simMs; else flash('ISIS RST : seulement ailes horizontales, en vol stabilisé', 'am'); }
    else if (k === 'BRT+' || k === 'BRT-') IS.brt = Math.max(0, Math.min(10, IS.brt + (k === 'BRT+' ? 1 : -1))); else if (k === 'STD') IS.std = !IS.std; else if (k === 'B+' || k === 'B-') { if (IS.std) IS.std = false; IS.baro = Math.max(745, Math.min(1100, IS.baro + (k === 'B+' ? 1 : -1))); }
    var c = document.getElementById('in-isis'); if (c) c.querySelectorAll('[data-isis]').forEach(function(b){ var q = b.dataset.isis; b.classList.toggle('on', (q === 'LS' && IS.ls) || (q === 'BUGS' && IS.bugs) || (q === 'STD' && IS.std)); }); }
  /* =================== HORLOGE =================== */
  var CK = IN.clk;
  function two(n){ return String(Math.floor(n)).padStart(2, '0'); }
  function clkHTML(){ var K = function(k, t){ return '<button type="button" class="eq-k" data-clk="' + k + '">' + t + '</button>'; };
    return '<div class="eq-face" id="in-clk"><div class="eq-row"><div><div class="eq-lab">CHR</div><div class="eq-seg" id="in-chr">--:--</div></div>' + K('CHR', 'CHR') + '</div>' +
      '<div class="eq-row"><div><div class="eq-lab" id="in-utcl">UTC</div><div class="eq-seg" id="in-utc">--:--:--</div></div>' + K('DATE', 'DATE') + K('SRC', 'GPS / INT') + '</div>' +
      '<div class="eq-row"><div><div class="eq-lab">ET</div><div class="eq-seg" id="in-et">--:--</div></div>' + K('RUN', 'RUN') + K('STP', 'STP') + K('RST', 'RST') + '</div>' +
      '<div class="eq-lab">CHR : 1er appui départ, 2e arrêt, 3e remise à zéro · ET : temps de vol (RUN / STP / RST)</div></div>'; }
  function clkKey(k){ if (k === 'CHR') { if (!CK.chrRun && CK.chr === 0) { CK.chrRun = true; CK.chrT0 = simMs; } else if (CK.chrRun) { CK.chr = (simMs - CK.chrT0) / 1000; CK.chrRun = false; } else { CK.chr = 0; } return; }
    if (k === 'DATE') { CK.date = !CK.date; return; } if (k === 'SRC') { CK.src = CK.src === 'GPS' ? 'INT' : 'GPS'; return; }
    if (k === 'RUN') { if (CK.etT0 == null) CK.etT0 = simMs - CK.et * 1000; SYS.etSel = 'RUN'; return; }
    if (k === 'STP') { if (CK.etT0 != null) CK.et = (simMs - CK.etT0) / 1000; CK.etT0 = null; SYS.etSel = 'STP'; return; }
    if (k === 'RST') { if (SYS.etSel !== 'RUN') { CK.et = 0; CK.etT0 = null; } SYS.etSel = 'STP'; return; } }
  function clkSync(){ var r = document.getElementById('in-clk'); if (!r) return; var p = pw(), d = new Date(simMs), set = function(id, s){ var e = document.getElementById(id); if (e) { e.textContent = p ? s : ''; e.classList.toggle('off', !p); } };
    var c = CK.chrRun ? (simMs - CK.chrT0) / 1000 : CK.chr; set('in-chr', CK.chrRun || CK.chr ? two(c / 60) + ':' + two(c % 60) : '');
    set('in-utc', CK.date ? two(d.getUTCDate()) + '.' + two(d.getUTCMonth() + 1) + '.' + String(d.getUTCFullYear()).slice(2) : two(d.getUTCHours()) + ':' + two(d.getUTCMinutes()) + ':' + two(d.getUTCSeconds()));
    var lab = document.getElementById('in-utcl'); if (lab) lab.textContent = CK.date ? 'DATE' : 'UTC · ' + CK.src;
    if (SYS.etSel === 'RUN' && CK.etT0 == null) CK.etT0 = simMs - CK.et * 1000; if (SYS.etSel !== 'RUN' && CK.etT0 != null) { CK.et = (simMs - CK.etT0) / 1000; CK.etT0 = null; }
    var et = CK.etT0 != null ? (simMs - CK.etT0) / 1000 : CK.et; set('in-et', et ? two(et / 3600) + ':' + two((et / 60) % 60) : '');
    r.querySelectorAll('[data-clk]').forEach(function(b){ var k = b.dataset.clk; b.classList.toggle('on', p && ((k === 'RUN' && SYS.etSel === 'RUN') || (k === 'STP' && SYS.etSel !== 'RUN') || (k === 'CHR' && CK.chrRun) || (k === 'DATE' && CK.date))); }); }
  /* =================== montage =================== */
  var css = document.createElement('style');
  css.textContent = '.in-cols{align-items:flex-start}.in-col{display:flex;flex-direction:column;align-items:center;gap:3px}.in-col .eq-k{min-width:36px;min-height:30px;padding:4px}.in-vol{min-width:30px!important;font-size:13px!important;padding:2px 4px!important}' +
    '#fcu .in-adf{display:flex;gap:4px;align-items:center;flex-wrap:wrap}#fcu .in-adf select{min-height:30px}';
  document.head.appendChild(css);
  function mount(){ var box = document.getElementById('ovh'); if (!box || !AL()) return;
    box.querySelectorAll('.sec').forEach(function(s){ var h = s.querySelector('h4'); if (!h) return; var t = h.textContent, row = s.querySelector('.row'); if (!row) return;
      if (/^ACP 1/.test(t) && !s.querySelector('#in-acp')) { row.innerHTML = acpHTML(); row.querySelectorAll('[data-acp]').forEach(function(b){ tap(b, function(){ acpKey(b.dataset.acp); acpSync(); }); }); acpSync(); }
      if (/^SECOURS/.test(t) && !s.querySelector('#in-isis')) { row.innerHTML = isisHTML(); row.querySelectorAll('[data-isis]').forEach(function(b){ tap(b, function(){ isisKey(b.dataset.isis); }); }); }
      if (/^HORLOGE/.test(t) && !s.querySelector('#in-clk')) { row.innerHTML = clkHTML(); row.querySelectorAll('[data-clk]').forEach(function(b){ tap(b, function(){ clkKey(b.dataset.clk); clkSync(); }); }); clkSync(); } }); }
  setInterval(function(){ try { mount(); efisAdd(); acpSync(); clkSync(); var cv = document.getElementById('in-isis-cv'); if (cv && cv.offsetParent) isisDraw(cv); } catch (e) { err(e); } }, 200);
  acpApply();
  IN.acpKey = function(k){ acpKey(k); acpSync(); }; IN.isisKey = isisKey; IN.clkKey = function(k){ clkKey(k); clkSync(); }; IN.isisDraw = isisDraw; IN.navSrc = navSrc;
})();`;
