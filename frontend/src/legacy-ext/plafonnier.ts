/**
 * PLAFONNIER A320 « COMME EN RÉALITÉ » (demande de l'auteur, 08/12/2026 17:35 : « go pour tout » — plafonnier panneau par panneau).
 * Logique d'après la description générale publique des systèmes A320 [RÉFÉRENCÉ pour l'enchaînement, ESTIMÉ pour les durées et valeurs].
 *  - APU : MASTER SW ouvre la trappe d'entrée d'air (≈ 20 s, « FLAP OPEN » sur la page APU) ; START n'agit qu'avec MASTER SW et attend
 *    la trappe ouverte ; N monte en ≈ 50 s, l'EGT allume à 7 % puis passe par un pic avant de redescendre ; AVAIL à 95 % + 2 s, le voyant
 *    START ON s'éteint ; MASTER SW sur OFF : AVAIL s'éteint, refroidissement (60 s, 120 s si la prise d'air APU servait) puis arrêt et
 *    fermeture de la trappe. Page APU de l'écran système redessinée (N, EGT, FLAP OPEN, APU GEN charge / tension / fréquence, BLEED).
 *  - DÉMARRAGE MOTEUR (automatique) : N2 croissant, allumage A ou B à 16 % N2, carburant à 22 %, l'EGT reste froide jusqu'à
 *    l'allumage puis pic et stabilisation, la vanne de démarrage se ferme à 50 % N2 ; N2 sur fond gris pendant le démarrage ; la page
 *    ENG affiche IGN A / B et la vanne de démarrage.
 *  - ADIRS : ON BAT s'allume quelques secondes à la mise sous tension des centrales (et sur batterie seule) ; voyants ALIGN par
 *    centrale (fixes pendant l'alignement, clignotants si aucune position n'a été saisie dans le MCDU) ; le voyant FAULT des boutons IR ne
 *    s'allume plus pendant un alignement normal.
 */
export const PLAFONNIER_EXT = String.raw`(function(){
  if (window.__PS_PLAF__ || typeof sysEffect !== 'function' || typeof SYS === 'undefined') return;
  var PL = window.__PS_PLAF__ = { err: '', apu: { flap: 0, n: 0, egt: 15, cool: 0, avT: 0, bleedUsed: false }, onBatT: 0, ir: {} };
  var AU = PL.apu;
  function err(e){ PL.err = String(e && e.message || e); }
  var css = document.createElement('style');
  css.textContent = '.pl-align{display:flex;gap:6px;justify-content:center;margin:2px 0}.pl-align span{font:700 9px Inter,sans-serif;padding:2px 6px;border:1px solid #444;border-radius:3px;color:#333;background:#111}' +
    '.pl-align span.on{color:#fff;border-color:#fff;text-shadow:0 0 5px #fff}.pl-align span.blink{animation:plb .8s steps(2) infinite}@keyframes plb{50%{opacity:.2}}';
  document.head.appendChild(css);
  /* ---------- APU ---------- */
  var se0 = sysEffect;
  sysEffect = function(id){ try { if (AL() && MI && MI.full) {
      if (id === 'apuStartBtn') { if (SYS.apuStartBtn) { if (!SYS.apuMaster) { SYS.apuStartBtn = false; flash('APU START sans MASTER SW : sans effet (MASTER SW d\'abord)', 'am'); try { ovhSync(); } catch (e) {} return; }
          if (!SYS.apuAvail) { SYS.apuStart = true; if (AU.flap < 1) flash('APU : démarrage dès l\'ouverture complète de la trappe d\'entrée d\'air', 'am'); } } return; }
      if (id === 'apuMaster' && !SYS.apuMaster) { if (AU.n > 90) AU.cool = AU.bleedUsed ? 120 : 60; SYS.apuStartBtn = false; }
    } } catch (e) { err(e); } return se0.apply(this, arguments); };
  var last = null;
  function tick(){ try {
    if (typeof simMs === 'undefined') return; var dt = last == null ? 0 : (simMs - last) / 1000; last = simMs; if (!(dt > 0)) return; dt = Math.min(dt, 5);
    if (!AL()) return;
    var pw = hasPower(), m = !!SYS.apuMaster && pw, amb = (S320.mcdu && S320.mcdu.f && S320.mcdu.f.gndTemp != null) ? S320.mcdu.f.gndTemp : 15;
    if (SYS.apuAvail && AU.n < 95) { AU.n = 100; AU.flap = 1; AU.egt = 450; }   // APU déjà disponible (scénario, étape du guide)
    if (m) AU.flap = Math.min(1, AU.flap + dt / 20);
    if (m && SYS.apuStart && !SYS.apuAvail && AU.flap >= 1) { AU.n = Math.min(100, AU.n + dt * 100 / 50);
      if (AU.n >= 95) { AU.avT += dt; if (AU.avT >= 2) { SYS.apuAvail = true; SYS.apuStart = false; SYS.apuStartBtn = false; AU.avT = 0; try { ovhSync(); } catch (e) {} flash('APU AVAIL', 'am'); } } }
    if (!m) { if (AU.cool > 0 && AU.n > 90) AU.cool -= dt; else { AU.n = Math.max(0, AU.n - dt * 100 / 25); if (AU.n < 7) AU.flap = Math.max(0, AU.flap - dt / 20); } }
    if (SYS.apuAvail && SYS.apuBl) AU.bleedUsed = true; if (!m && AU.n < 1) AU.bleedUsed = false;
    var tg = amb;
    if (AU.n >= 7) tg = SYS.apuAvail || (AU.n >= 95) ? 440 + (SYS.apuBl ? 60 : 0) + (!SYS.apuGen ? 15 : 0) : AU.n < 50 ? 300 + AU.n * 10 : 800 - (AU.n - 50) * 7;
    AU.egt += (tg - AU.egt) * Math.min(1, dt * (AU.n >= 7 ? 1.5 : 0.08));
  } catch (e) { err(e); } }
  setInterval(tick, 250);
  /* ---------- démarrage moteur : valeurs réalistes ---------- */
  function startVals(i){ var n2 = (S.n2 ? S.n2[i] : 0) * 58, amb = 15;
    var egt = n2 < 22 ? amb : n2 < 40 ? amb + (n2 - 22) / 18 * 625 : 640 - (n2 - 40) / 18 * 220, ff = n2 < 22 ? 0 : 180 + (n2 - 22) * 3.5, n1 = Math.max(0, (n2 - 10) / 48 * 19.5);
    return { n2: n2, n1: n1, egt: egt, ff: ff, ign: n2 >= 16 && n2 < 50 ? (i === 0 ? 'A' : 'B') : '', valve: n2 > 0.5 && n2 < 50 }; }
  PL.startVals = startVals;
  function starting(i){ return !S.eng[i] && S.n2 && S.n2[i] > 0.004; }
  if (typeof drawEWD === 'function') { var ewd0 = drawEWD; drawEWD = function(g, x, y, w, h){ var r = ewd0.apply(this, arguments); try { if (AL() && hasPower()) [0, 1].forEach(function(i){ if (!starting(i)) return;
      var v = startVals(i), cx = x + w * (0.27 + i * 0.32); g.fillStyle = '#000'; g.fillRect(cx - w * 0.12, y + h * 0.05, w * 0.24, h * 0.70);
      arcGauge(g, cx, y + h * 0.2, h * 0.13, v.n1, 0, 110, 'N1', '%', [[95, 110, COL.red]]); arcGauge(g, cx, y + h * 0.47, h * 0.1, v.egt, 0, 1100, 'EGT', '°C', [[915, 1100, COL.red]]);
      g.fillStyle = '#4a4f55'; g.fillRect(cx - w * 0.07, y + h * 0.64 - h * 0.03, w * 0.14, h * 0.06);   // N2 sur fond gris pendant le démarrage
      txt(g, v.n2.toFixed(1), cx, y + h * 0.64, COL.grn, h * 0.05, 'center'); txt(g, v.ff ? fmt(v.ff, 0) : '0', cx, y + h * 0.71, COL.grn, h * 0.05, 'center'); }); } catch (e) { err(e); } return r; }; }
  /* ---------- page APU et page ENG de l'écran système ---------- */
  if (typeof drawSD320 === 'function') { var sd0 = drawSD320; drawSD320 = function(g, x, y, w, h){ var r = sd0.apply(this, arguments); try { if (!hasPower()) return r; var page = S320.page === 'auto' ? S320.autoPage : S320.page, X = function(k){ return x + w * k; }, Y = function(k){ return y + h * k; };
      var t = function(s, a, b, c, sz, al){ txt(g, s, X(a), Y(b), c || COL.wh, h * (sz || 0.045), al || 'center'); };
      if (page === 'APU') { g.fillStyle = '#000'; g.fillRect(x + 3, y + h * 0.1, w - 6, h * 0.86); var av = SYS.apuAvail;
        t('APU', 0.5, 0.13, COL.wh, 0.055); g.strokeStyle = COL.wh; g.beginPath(); g.moveTo(X(0.45), Y(0.16)); g.lineTo(X(0.55), Y(0.16)); g.stroke();
        if (av) t('AVAIL', 0.5, 0.21, COL.grn, 0.05);
        g.strokeStyle = av ? COL.grn : '#888'; g.strokeRect(X(0.05), Y(0.24), w * 0.3, h * 0.2); t('APU GEN', 0.2, 0.27, av ? COL.grn : COL.wh, 0.04);
        var gon = av && !SYS.apuGen; t(gon ? Math.round(8 + (S.eng[0] || S.eng[1] ? 0 : 22)) + ' %' : '', 0.2, 0.32, COL.grn, 0.04); t(gon ? '115 V' : '', 0.2, 0.36, COL.grn, 0.04); t(gon ? '400 HZ' : '', 0.2, 0.40, COL.grn, 0.04);
        t('BLEED', 0.8, 0.27, COL.wh, 0.04); t(av && SYS.apuBl ? '35 PSI' : 'XX', 0.8, 0.32, av && SYS.apuBl ? COL.grn : COL.am, 0.045);
        sdLine(g, X(0.8), Y(0.36), X(0.8), Y(0.44), av && SYS.apuBl ? COL.grn : COL.am, 2);
        arcGauge(g, X(0.3), Y(0.62), h * 0.11, AU.n, 0, 110, 'N', '%', [[107, 110, COL.red]]); arcGauge(g, X(0.7), Y(0.62), h * 0.11, AU.egt, 0, 1100, 'EGT', '°C', [[1000, 1100, COL.red]]);
        t(Math.round(AU.n) + '', 0.3, 0.75, COL.grn, 0.05); t(Math.round(AU.egt) + '', 0.7, 0.75, COL.grn, 0.05);
        t(AU.flap >= 1 ? 'FLAP OPEN' : AU.flap > 0 ? 'FLAP MOVING' : '', 0.5, 0.85, AU.flap >= 1 ? COL.grn : COL.am, 0.045);
        if (!SYS.apuMaster && AU.n > 90 && AU.cool > 0) t('COOLING ' + Math.ceil(AU.cool) + ' S', 0.5, 0.91, COL.wh, 0.04); }
      if (page === 'ENG' && (starting(0) || starting(1))) [0, 1].forEach(function(i){ if (!starting(i)) return; var v = startVals(i), a = 0.3 + i * 0.4;
        g.fillStyle = '#000'; g.fillRect(X(a - 0.15), Y(0.58), w * 0.3, h * 0.2);
        t(v.ign ? 'IGN ' + v.ign : '', a, 0.62, COL.grn, 0.045); t('START VALVE', a, 0.68, COL.wh, 0.035); t(v.valve ? 'OPEN' : 'CLOSED', a, 0.73, COL.grn, 0.04); }); } catch (e) { err(e); } return r; }; }
  /* ---------- ADIRS : ON BAT, ALIGN ---------- */
  var prevIr = {};
  function adirs(){ var box = document.getElementById('ovh'); if (!box || !AL()) return;
    ['ir1', 'ir2', 'ir3'].forEach(function(k){ if (prevIr[k] === 'OFF' && SYS[k] !== 'OFF') PL.onBatT = performance.now(); prevIr[k] = SYS[k]; });
    var onBat = performance.now() - PL.onBatT < 5000 || (hasPower() && SYS.ir1 !== 'OFF' && !((SYS.extPwr && SYS.extAvail) || SYS.apuAvail || S.eng[0] || S.eng[1]));
    var lb = box.querySelector('[data-lamp="irB"]'); if (lb) lb.classList.toggle('on', !!onBat);
    var sec = lb && lb.closest('.sec'); if (sec && !sec.querySelector('.pl-align')) { var d = document.createElement('div'); d.className = 'pl-align'; d.innerHTML = '<span data-al="1">ALIGN 1</span><span data-al="3">ALIGN 3</span><span data-al="2">ALIGN 2</span>'; (sec.querySelector('.row') || sec).prepend(d); }
    var al = (SYS.irAl || 0), noPos = !(S320.mcdu && S320.mcdu.f && S320.mcdu.f.from);
    box.querySelectorAll('[data-al]').forEach(function(s){ var k = 'ir' + s.dataset.al, on = SYS[k] === 'NAV' && al > 0 && al < 1 && hasPower(); s.classList.toggle('on', on); s.classList.toggle('blink', on && noPos && al > 0.5); });
    ['irpb1', 'irpb2', 'irpb3'].forEach(function(id){ var b = box.querySelector('[data-sw="' + id + '"]'); if (b && al > 0 && al < 1 && !(typeof FAIL !== 'undefined' && FAIL.irs)) b.classList.remove('f'); }); }
  if (typeof a320Sync === 'function') { var as0 = a320Sync; a320Sync = function(){ var r = as0.apply(this, arguments); try { adirs(); } catch (e) { err(e); } return r; }; }
  setInterval(function(){ try { adirs(); } catch (e) { err(e); } }, 500);
  PL.tick = tick; PL.adirs = adirs;
})();`;
