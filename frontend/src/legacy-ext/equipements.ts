/**
 * ÉQUIPEMENTS RÉALISTES (demande de l'auteur, 07/12/2026 21:43 puis 08/12 04:02 : « tous les équipements doivent fonctionner comme en
 * réalité » ; « continue tous les équipements »). Logique d'après la description générale publique des panneaux Airbus A320
 * [RÉFÉRENCÉ pour le fonctionnement, SIMULÉ pour les valeurs]. S'applique à tous les avions à poste Airbus (A320, A350).
 *
 * 1. FCU : vitesse, cap, altitude, vitesse verticale comme sur l'avion.
 *    - Gérée = tirets + point blanc ; sélectionnée = valeur. Tourner le bouton en mode géré présélectionne la valeur (affichée 45 s pour
 *      le cap, 10 s pour la vitesse) sans changer de mode ; tirer engage la valeur, pousser revient en géré.
 *    - ALT : pousser = montée / descente gérée (CLB / DES, NAV requis), tirer = OP CLB / OP DES ; capture puis ALT à l'altitude affichée ;
 *      tourner après la capture ne fait que présélectionner (l'avion reste en palier jusqu'au prochain push / pull).
 *    - V/S : tirer = V/S au taux actuel, pousser = mise en palier immédiate (00oo), affichage « +18oo » ; V/S vers l'altitude affichée :
 *      capture ; V/S à l'opposé : l'avion s'éloigne de l'altitude affichée (comme sur l'avion).
 *    - Accélération des boutons tournés (1, 5 puis 10 unités par cran), MACH en centièmes, étiquettes SPD/MACH, HDG/TRK, V/S/FPA.
 * 2. FMA (bandeau des modes en haut du PFD) : 5 colonnes (poussée, vertical, latéral, catégorie d'approche, AP/FD/A-THR), modes actifs
 *    en vert, armés en bleu, MAN TOGA / MAN FLX 45 / THR CLB / THR IDLE / SPEED / MACH, SRS / CLB / OP CLB / DES / OP DES / ALT* / ALT /
 *    ALT CRZ / V/S / G/S* / G/S, RWY / NAV / HDG / TRK / LOC* / LOC, CAT 1 / CAT 3 DUAL, DH / MDA, 1FD2, et le cadre blanc de 10 s
 *    autour de chaque mode qui vient de changer.
 * 3. RMP (Radio Management Panel) : deux fenêtres ACTIVE et STBY/CRS, touche de transfert, double bouton (extérieur = MHz, intérieur =
 *    canaux 8,33 kHz en VHF, 1 kHz en HF), touches VHF1 / VHF2 / VHF3 (DATA) / HF1 / HF2 / AM, voyant SEL quand le RMP 1 règle une radio
 *    qui n'est pas la sienne, secours navigation (NAV sous cache, VOR / ILS / ADF / BFO, cap CRS après transfert), interrupteur ON/OFF.
 * 4. Panneau ATC / TCAS : afficheur du code, clavier 0 à 7 (le chiffre 8 et 9 n'existent pas), saisie chiffre par chiffre avec retour à
 *    l'ancien code au bout de 7 s si la saisie n'est pas finie, CLR, IDENT (18 s), STBY / AUTO / ON, SYS 1 / 2, ALT RPTG, voyant FAIL,
 *    codes d'urgence 7500 / 7600 / 7700 annoncés, TCAS STBY / TA / TA-RA et THRT / ALL / ABV / BLW.
 * 5. ECP : ALL fait défiler les pages système, CLR allumé seulement s'il y a un message, RCL et STS affichent NORMAL s'il n'y a rien.
 * Tout est tactile (boutons d'au moins 34 px, retour visuel immédiat) et la mise en page reste valable sur téléphone.
 */
export const EQUIPEMENTS_EXT = String.raw`(function(){
  if (window.__PS_EQP__ || typeof fcu320 !== 'function' || typeof SYS === 'undefined') return;
  /* __PS_EQP__ (et non __PS_EQ__, déjà pris par l'extension de l'équipage : le même nom bloquait annonces, comptes rendus GPS et tablette ; corrigé le 11/12) */
  var EQ = window.__PS_EQP__ = { err: '', fx: null, rmp: null, atc: null };
  function isAB(){ try { return AL() && (function(f){ return f && f.classList.contains('fcu320') && !f.classList.contains('mcp777'); })(document.getElementById('fcu')); } catch (e) { return false; } }
  function now(){ return performance.now(); }
  function p3(n){ return String(Math.round(n)).padStart(3, '0'); }
  var css = document.createElement('style');
  css.textContent = '.eq-face{background:linear-gradient(#3a3f44,#2e3237);border:1px solid #555b61;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px;min-width:250px;box-shadow:inset 0 1px 0 #50565c}' +
    '.eq-row{display:flex;flex-wrap:wrap;gap:5px;align-items:center;justify-content:center}' +
    '.eq-seg{font:700 17px "JetBrains Mono",monospace;color:#ffb22e;text-shadow:0 0 6px rgba(255,170,40,.55);background:#0a0b0c;border:2px solid #1a1c1e;border-radius:4px;padding:3px 8px;min-width:88px;text-align:center;letter-spacing:.08em}' +
    '.eq-seg.off{color:#2a2016;text-shadow:none}.eq-lab{font:600 9px Inter,sans-serif;color:#d8dde2;letter-spacing:.05em;text-align:center}' +
    '.eq-k{position:relative;min-width:40px;min-height:34px;padding:6px 7px 9px;font:700 10px Inter,sans-serif;color:#eef1f4;background:linear-gradient(#5b6168,#43484e);border:1px solid #23272b;border-radius:5px;touch-action:manipulation;cursor:pointer;user-select:none;-webkit-user-select:none}' +
    '.eq-k:active,.eq-k.pr{transform:translateY(1px);background:linear-gradient(#4a4f55,#373b40)}' +
    '.eq-k.on::after{content:"";position:absolute;left:22%;right:22%;bottom:3px;height:3px;border-radius:2px;background:#5dff6a;box-shadow:0 0 6px #5dff6a}' +
    '.eq-k.sel.on::after{background:#fff;box-shadow:0 0 6px #fff}.eq-k.wh{color:#fff}.eq-k.grd{outline:2px dashed #c8a400;outline-offset:1px}' +
    '.eq-knob{display:flex;align-items:center;gap:3px;background:#24272a;border-radius:20px;padding:3px 6px}.eq-knob .eq-k{border-radius:50%;min-width:36px;padding:6px 0}' +
    '.eq-lamp{font:700 9px Inter,sans-serif;padding:3px 6px;border-radius:3px;border:1px solid #444;color:#3b2f20;background:#151515}.eq-lamp.on{color:#ffb22e;text-shadow:0 0 5px #ffb22e;border-color:#ffb22e}.eq-lamp.wh.on{color:#fff;text-shadow:0 0 5px #fff;border-color:#fff}' +
    '#fcu .eq-dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-left:3px;background:transparent;vertical-align:middle}#fcu .eq-dot.on{background:#fff;box-shadow:0 0 5px #fff}' +
    '#fcu.fcu320 .num.eq-pre{animation:eqblink 1s steps(2) infinite}@keyframes eqblink{50%{opacity:.35}}' +
    '#fcu.fcu320 button{touch-action:manipulation}html.ps-mob .eq-k{min-width:44px;min-height:40px}';
  document.head.appendChild(css);
  function tap(el, fn){ el.addEventListener('click', function(e){ e.preventDefault(); try { fn(e); } catch (x) { EQ.err = String(x && x.message || x); } try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) {} }); }
  /* =================== 1. FCU =================== */
  var FX = EQ.fx = { vert: null, altSel: null, wrote: null, hold: null, vsT: null, hdgPre: null, hdgPreT: 0, spdPre: null, spdPreT: 0, vsPre: null, vsPreT: 0, acc: {} };
  function accel(k){ var t = now(), a = FX.acc[k] || { t: 0, n: 0 }; a.n = t - a.t < 320 ? a.n + 1 : 0; a.t = t; FX.acc[k] = a; return a.n > 8 ? 10 : a.n > 3 ? 5 : 1; }
  function curAlt(){ try { return (AL() && MI ? altInd('L') : S.alt) / FT; } catch (e) { return S.alt / FT; } }
  function machOf(cas){ var tas = cas * KT; for (var i = 0; i < 8; i++) tas *= cas / Math.max(1, casFromTas(tas, S.alt) / KT); return tas / sos(S.alt); }
  function curVs(){ try { return airdata().vs; } catch (e) { return 0; } }
  function curCas(){ return Math.round(casFromTas(S.V, S.alt) / KT); }
  function setAlt(v){ AP.alt = Math.round(v); FX.wrote = AP.alt; }
  function altSel(){ if (FX.altSel == null) FX.altSel = AP.alt; return FX.altSel; }
  function engageVert(mode){ FX.vert = mode; FX.flag = now(); AP.althold = false; tickV(); }
  function fcuHandle(c){
    var d = /[+]$/.test(c) ? 1 : -1;
    if (c === 'spd+' || c === 'spd-') { var st = accel('spd');
      if (!SYS.spdMan) { var base = FX.spdPre != null && now() - FX.spdPreT < 10000 ? FX.spdPre : (SYS.spdMach ? +(S.V / sos(S.alt)).toFixed(2) : curCas()); FX.spdPre = SYS.spdMach ? +(base + d * 0.01 * st).toFixed(2) : Math.max(100, Math.min(399, base + d * st)); FX.spdPreT = now(); return true; }
      if (SYS.spdMach) { var m = FX.mach || +machOf(AP.spd).toFixed(2);
        m = Math.max(0.1, Math.min(0.82, +(m + d * 0.01 * st).toFixed(2))); AP.spd = Math.round(casFromTas(m * sos(S.alt), S.alt) / KT); FX.mach = m; }
      else AP.spd = Math.max(100, Math.min(399, AP.spd + d * st));
      return true; }
    if (c === 'spdPull') { SYS.spdMan = true; if (FX.spdPre != null && now() - FX.spdPreT < 10000) { AP.spd = SYS.spdMach ? Math.round(casFromTas(FX.spdPre * sos(S.alt), S.alt) / KT) : FX.spdPre; if (SYS.spdMach) FX.mach = FX.spdPre; } else AP.spd = curCas(); FX.spdPre = null; return true; }
    if (c === 'spdPush') { FX.spdPre = null; return false; }
    if (c === 'hdg+' || c === 'hdg-') { var sh = accel('hdg');
      if (AP.lat === 'NAV' || AP.lat === 'LOC' || AP.appr) { var b0 = FX.hdgPre != null && now() - FX.hdgPreT < 45000 ? FX.hdgPre : Math.round(wrap360(S.psi * R2D)); FX.hdgPre = Math.round(wrap360(b0 + d * sh)); FX.hdgPreT = now(); return true; }
      AP.hdg = Math.round(wrap360((AP.hdg || 0) + d * sh)); if (AP.lat !== 'HDG') AP.lat = 'HDG'; return true; }
    if (c === 'hdgPull') { var pre = FX.hdgPre != null && now() - FX.hdgPreT < 45000 ? FX.hdgPre : null; var wasHdg = AP.lat === 'HDG';
      AP.lat = 'HDG'; AP.appr = false; SYS.loc = false; AP.locOnly = false; AP.hdg = pre != null ? pre : (wasHdg ? AP.hdg : Math.round(wrap360(S.psi * R2D))); FX.hdgPre = null; FX.latT = now(); return true; }
    if (c === 'nav') { if (!window.FPLN || !FPLN.pts || FPLN.pts.length < 2) { flash('NAV : pas de plan de vol actif dans le FMS', 'am'); return true; } AP.lat = 'NAV'; FX.hdgPre = null; FX.latT = now(); return true; }
    if (c === 'alt+' || c === 'alt-') { var a = altSel() + d * (SYS.altStep || 1000); a = Math.max(100, Math.min(39000, Math.round(a / (SYS.altStep || 1000)) * (SYS.altStep || 1000))); FX.altSel = a; if (!FX.vert) setAlt(a); return true; }
    if (c === 'altPush' || c === 'altPull') { var tgt = altSel(), cur = curAlt(), dir = tgt - cur;
      if (Math.abs(dir) < 60) { engageVert('ALT'); FX.hold = tgt; return true; }
      if (c === 'altPush' && AP.lat !== 'NAV' && !S.onGround) { flash('CLB / DES gérés : NAV doit être engagé (sinon tirer le bouton ALT : OP CLB / OP DES)', 'am'); return true; }
      engageVert(c === 'altPush' ? (dir > 0 ? 'CLB' : 'DES') : (dir > 0 ? 'OP CLB' : 'OP DES')); return true; }
    if (c === 'vs+' || c === 'vs-') { var sv = accel('vs') > 1 ? 500 : 100;
      if (FX.vert === 'V/S') { FX.vsT = Math.max(-6000, Math.min(6000, (FX.vsT || 0) + d * sv)); tickV(); return true; }
      var v0 = FX.vsPre != null && now() - FX.vsPreT < 45000 ? FX.vsPre : Math.round(curVs() / 100) * 100; FX.vsPre = Math.max(-6000, Math.min(6000, v0 + d * sv)); FX.vsPreT = now(); return true; }
    if (c === 'vsPull') { FX.vsT = FX.vsPre != null && now() - FX.vsPreT < 45000 ? FX.vsPre : Math.max(-6000, Math.min(6000, Math.round(curVs() / 100) * 100)); FX.vsPre = null; FX.hold = Math.round(curAlt()); engageVert('V/S'); return true; }
    if (c === 'vsPush') { FX.vsT = 0; FX.vsPre = null; FX.hold = Math.round(curAlt() / 10) * 10; engageVert('V/S'); return true; }
    if (c === 'exped') { return false; }
    return false; }
  function tickV(){ try {
    if (!FX.vert) { FX.altSel = AP.alt; return; }
    if (FX.wrote != null && AP.alt !== FX.wrote) { FX.vert = null; FX.altSel = AP.alt; FX.wrote = null; return; }   // altitude changée par une autre fonction (guide, contrôle) : on lui rend la main
    var cur = curAlt(), sel = altSel(), vs = 1000, tgt = sel, ex = !!SYS.exped;
    if (FX.vert === 'ALT') { tgt = FX.hold != null ? FX.hold : sel; vs = 1000; }
    else if (FX.vert === 'V/S') {
      if (!FX.vsT) { tgt = FX.hold; vs = 500; }
      else if (((FX.vsT > 0) === (sel > cur) && Math.abs(sel - cur) < 80) || Math.abs(sel - cur) < 20) { FX.vert = 'ALT'; FX.hold = sel; FX.flag = now(); tgt = sel; vs = 1000; }   // capture
      else if ((FX.vsT > 0) === (sel > cur)) { tgt = sel; vs = Math.abs(FX.vsT); }
      else { tgt = cur + (FX.vsT > 0 ? 3000 : -3000); vs = Math.abs(FX.vsT); } }
    else { vs = ex ? 4500 : ({ 'CLB': 2000, 'OP CLB': 2500, 'DES': 2200, 'OP DES': 3000 })[FX.vert] || 1800;
      if (Math.abs(sel - cur) < 60) { FX.vert = 'ALT'; FX.hold = sel; FX.flag = now(); tgt = sel; } }
    setAlt(tgt); AP.vs = vs;
  } catch (e) { EQ.err = String(e && e.message || e); } }
  setInterval(tickV, 200);
  function fcuDisplay(){ if (!isAB()) return; var g = function(id){ return document.getElementById(id); }, t = now();
    var sp = g('f-spd'), hd = g('f-hdg'), al = g('f-alt'), vs = g('f-vs');
    var spPre = FX.spdPre != null && t - FX.spdPreT < 10000, hdPre = FX.hdgPre != null && t - FX.hdgPreT < 45000, vsPre = FX.vsPre != null && t - FX.vsPreT < 45000;
    if (sp) { var mach = SYS.spdMach ? (FX.mach || +machOf(AP.spd).toFixed(2)) : null;
      sp.textContent = spPre ? (SYS.spdMach ? '.' + String(Math.round(FX.spdPre * 100)).padStart(2, '0') : p3(FX.spdPre)) : SYS.spdMan ? (SYS.spdMach ? '.' + String(Math.round(mach * 100)).padStart(2, '0') : p3(AP.spd)) : '---'; sp.classList.toggle('eq-pre', spPre); }
    if (hd) { var mg = AP.lat === 'NAV' || AP.lat === 'LOC' || !!AP.appr; hd.textContent = hdPre ? p3(FX.hdgPre) : mg ? '---' : p3(AP.hdg || 0); hd.classList.toggle('eq-pre', hdPre); }
    if (al) al.textContent = String(altSel()).padStart(5, '0');
    if (vs) { var v = FX.vert === 'V/S' ? FX.vsT : vsPre ? FX.vsPre : null; vs.textContent = v == null ? '-----' : (v < 0 ? '-' : '+') + String(Math.abs(Math.round(v / 100))).padStart(2, '0') + 'oo'; vs.classList.toggle('eq-pre', vsPre && FX.vert !== 'V/S'); }
    var dot = function(id, on){ var e = g(id); if (e) e.classList.toggle('on', !!on); };
    dot('eq-dspd', !SYS.spdMan); dot('eq-dhdg', AP.lat === 'NAV'); dot('eq-dalt', FX.vert === 'CLB' || FX.vert === 'DES');
    var l = function(id, s){ var e = g(id); if (e) e.textContent = s; }; l('f-spdl', SYS.spdMach ? 'MACH' : 'SPD'); l('f-hdgl', SYS.hdgTrk ? 'TRK' : 'HDG'); l('f-vsl', SYS.hdgTrk ? 'FPA' : 'V/S'); }
  var fcu0 = fcu320; fcu320 = function(c, v){ if (isAB()) { try { if (fcuHandle(c)) { fcuSync(); return; } } catch (e) { EQ.err = String(e && e.message || e); } } return fcu0.apply(this, arguments); };
  if (typeof a320Sync === 'function') { var a3s = a320Sync; a320Sync = function(){ var r = a3s.apply(this, arguments); try { fcuDisplay(); } catch (e) {} return r; }; }
  var sync0 = fcuSync; fcuSync = function(){ var r = sync0.apply(this, arguments); try { fcuDisplay(); } catch (e) { EQ.err = String(e && e.message || e); } return r; };
  function enhanceFCU(){ var f = document.getElementById('fcu'); if (!f || !isAB() || f.dataset.eq) return; f.dataset.eq = '1';
    var addDot = function(numId, id){ var n = document.getElementById(numId); if (n && !document.getElementById(id)) { var s = document.createElement('i'); s.className = 'eq-dot'; s.id = id; n.after(s); } };
    addDot('f-spd', 'eq-dspd'); addDot('f-hdg', 'eq-dhdg'); addDot('f-alt', 'eq-dalt');
    var addBtns = function(numId, push, pull, tipP, tipT){ var n = document.getElementById(numId); if (!n) return; var box = n.parentNode.querySelector('span:last-child'); if (!box || box.querySelector('[data-f="' + push + '"]')) return;
      [[push, '⦿', tipP], [pull, '⊙', tipT]].forEach(function(q){ var b = document.createElement('button'); b.type = 'button'; b.dataset.f = q[0]; b.textContent = q[1]; b.title = q[2]; b.onclick = function(){ fcu320(q[0]); }; box.appendChild(b); }); };
    addBtns('f-alt', 'altPush', 'altPull', 'Pousser : montée / descente gérée (CLB / DES)', 'Tirer : montée / descente ouverte (OP CLB / OP DES)');
    addBtns('f-vs', 'vsPush', 'vsPull', 'Pousser : mise en palier immédiate (V/S 0)', 'Tirer : V/S au taux affiché');
    fcuDisplay(); }
  if (typeof buildFCU320 === 'function') { var b320 = buildFCU320; buildFCU320 = function(){ var r = b320.apply(this, arguments); try { var f = document.getElementById('fcu'); if (f) delete f.dataset.eq; enhanceFCU(); } catch (e) { EQ.err = String(e && e.message || e); } return r; }; }
  setInterval(function(){ try { enhanceFCU(); fcuDisplay(); } catch (e) {} }, 500);
  /* =================== 2. FMA =================== */
  var FM = { last: ['', '', '', '', ''], t: [0, 0, 0, 0, 0] };
  function fmaCols(){ var f = (S320.mcdu && S320.mcdu.f) || {}, out = [[], [], [], [], []], G = 'g', B = 'c', W = 'w', ag = 0;
    try { ag = (S.alt - elevAt(S.lat, S.lon)) / FT; } catch (e) {}
    var lever = SYS.thrSel || '', fd = SYS.fdL || SYS.fdR, IL = null; try { IL = AP.appr || SYS.loc ? ilsDev() : null; } catch (e) {}
    /* colonne 1 : poussée */
    if (lever === 'TOGA' || (S.onGround && S.thr > 0.95)) out[0].push(['MAN', W, 1], ['TOGA', W, 1]);
    else if (lever === 'FLX/MCT' && (S.onGround || ag < 1500) && f.flx) out[0].push(['MAN', W, 1], ['FLX ' + f.flx, W, 1]);
    else if (AP.ath) { var v = FX.vert; out[0].push([v === 'CLB' || v === 'OP CLB' ? 'THR CLB' : v === 'DES' || v === 'OP DES' ? 'THR IDLE' : SYS.spdMach ? 'MACH' : 'SPEED', G]); }
    if (S.onGround && f.flx && lever !== 'TOGA' && lever !== 'FLX/MCT') out[0].push(['', W]);
    /* colonne 2 : vertical */
    var on = AP.on || (fd && !S.onGround);
    if (S.onGround) { if (fd && f.v2) { out[1].push(['SRS', G]); out[1].push(['CLB', B]); } }
    else if (on) { var cur = curAlt(), tgt = FX.vert ? altSel() : AP.alt, crz = f.crz ? f.crz * 100 : null;
      if (AP.appr && AP.gsCap) out[1].push([IL && Math.abs(IL.gs) < 0.15 ? 'G/S' : 'G/S*', G]);
      else if (FX.vert === 'V/S') out[1].push(['V/S ' + (FX.vsT > 0 ? '+' : '') + FX.vsT, G]);
      else if (FX.vert === 'ALT' || (!FX.vert && Math.abs(AP.alt - cur) < 30)) out[1].push([crz && Math.abs(cur - crz) < 60 ? 'ALT CRZ' : 'ALT', G]);
      else if (Math.abs(tgt - cur) < Math.max(400, Math.abs(curVs()) / 6)) out[1].push(['ALT*', G]);
      else if (FX.vert) out[1].push([FX.vert + (SYS.exped ? '' : ''), G]);
      else out[1].push([AP.alt > cur ? (ag < 1500 && fd ? 'SRS' : 'CLB') : 'DES', G]);
      if (AP.appr && !AP.gsCap) out[1].push(['G/S', B]); else if (out[1][0] && /CLB|DES|V\/S|SRS/.test(out[1][0][0])) out[1].push(['ALT', B]); }
    /* colonne 3 : latéral */
    if (S.onGround) { if (fd && f.v2) { out[2].push(['RWY', G]); if (window.FPLN) out[2].push(['NAV', B]); } }
    else if (on) { var locCap = IL && IL.d < 40000 && Math.abs(IL.loc) < 2.5;
      if ((AP.appr || SYS.loc) && locCap) out[2].push([Math.abs(IL.loc) < 0.4 ? 'LOC' : 'LOC*', G]);
      else out[2].push([AP.lat === 'NAV' ? 'NAV' : SYS.hdgTrk ? 'TRK' : AP.lat === 'HDG' ? 'HDG' : String(AP.lat || ''), G]);
      if ((AP.appr || SYS.loc) && !locCap) out[2].push(['LOC', B]); }
    /* colonne 4 : capacité d'approche */
    if (AP.appr) { out[3].push([AP.on && SYS.ap2 ? 'CAT 3' : 'CAT 1', W]); out[3].push([AP.on && SYS.ap2 ? 'DUAL' : '', W]); if (f.dh != null) out[3].push(['DH ' + f.dh, B]); else if (f.mda != null) out[3].push(['MDA ' + f.mda, B]); }
    /* colonne 5 : AP / FD / A/THR */
    out[4].push([(AP.on ? 'AP1' : '') + (AP.on && SYS.ap2 ? '+2' : (!AP.on && SYS.ap2 ? 'AP2' : '')), W]);
    out[4].push([(SYS.fdL ? '1' : '-') + ' FD ' + (SYS.fdR ? '2' : '-'), W]);
    var athArm = !AP.ath && (lever === 'TOGA' || lever === 'FLX/MCT') && SYS.athArmed;
    out[4].push([AP.ath ? 'A/THR' : athArm ? 'A/THR' : '', AP.ath ? W : B]);
    return out; }
  function drawFMA(g, x, y, w, h){ var COLS = { g: '#3ddc84', c: '#3fd0ff', w: '#ffffff' }, cols = fmaCols(), sz = h * 0.040, t = now();
    g.fillStyle = '#000'; g.fillRect(x + 3, y + 3, w - 6, h * 0.125);
    var xs = [0.01, 0.21, 0.42, 0.62, 0.80, 0.99];
    for (var i = 0; i < 5; i++) { var key = cols[i].map(function(q){ return q[0]; }).join('|'); var main = cols[i][0] ? cols[i][0][0] : '';
      if (main !== FM.last[i].split('|')[0]) { FM.t[i] = main ? t : 0; } FM.last[i] = key;
      var cx = x + w * (xs[i] + xs[i + 1]) / 2;
      cols[i].forEach(function(q, j){ if (!q[0]) return; var yy = y + h * (0.035 + j * 0.04); g.fillStyle = COLS[q[1]] || '#fff'; g.font = '600 ' + sz + 'px "JetBrains Mono",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q[0], cx, yy);
        if (q[2]) { var tw = g.measureText(q[0]).width; g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.strokeRect(cx - tw / 2 - 3, yy - sz * 0.62, tw + 6, sz * 1.24); } });
      if (FM.t[i] && t - FM.t[i] < 10000 && i < 3) { var mw = 0; g.font = '600 ' + sz + 'px "JetBrains Mono",monospace'; mw = g.measureText(main).width; g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.strokeRect(cx - mw / 2 - 4, y + h * 0.035 - sz * 0.7, mw + 8, sz * 1.4); }
      if (i) { g.strokeStyle = '#7a7a7a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + w * xs[i], y + 4); g.lineTo(x + w * xs[i], y + h * 0.12); g.stroke(); } }
    EQ.fma = cols.map(function(c){ return c.map(function(q){ return q[0]; }).filter(Boolean).join('/'); }); }
  if (typeof drawPFD === 'function') { var pfd0 = drawPFD; drawPFD = function(g, x, y, w, h, ad, style, flag){ var r = pfd0.apply(this, arguments); try { if (style === 'airbus' && hasPower()) drawFMA(g, x, y, w, h); } catch (e) { EQ.err = String(e && e.message || e); } return r; }; }
  /* =================== 3. RMP =================== */
  var RM = EQ.rmp = { sel: 'VHF1', on: true, nav: false, navSel: 'VOR', am: false, bfo: false, crsMode: false,
    f: { VHF2: [121.5, 123.45], VHF3: ['DATA', 131.725], HF1: [8.879, 5.649], HF2: [5.649, 8.879] }, nv: { VOR: [108.0, 108.0, 0], ILS: [110.1, 110.1, 0], ADF: [415, 415] } };
  function pair(){ if (RM.nav) return RM.nv[RM.navSel]; if (RM.sel === 'VHF1') return null; return RM.f[RM.sel]; }
  function getAS(){ if (RM.nav) { var n = RM.nv[RM.navSel]; return [n[0], n[1]]; } if (RM.sel === 'VHF1') return [SYS.rmpAct, SYS.rmpStby]; return RM.f[RM.sel]; }
  function setStby(v){ if (RM.nav) { RM.nv[RM.navSel][1] = v; return; } if (RM.sel === 'VHF1') SYS.rmpStby = v; else RM.f[RM.sel][1] = v; }
  function band(){ return RM.nav ? RM.navSel : /^HF/.test(RM.sel) ? 'HF' : 'VHF'; }
  var CH833 = (function(){ var L = []; for (var b = 0; b < 40; b++) for (var k = 0; k < 4; k++) L.push(b * 25 + k * 5); return L; })();   // canaux 8,33 kHz (offsets en kHz dans un MHz)
  function stepF(v, outer, d){ var B = band();
    if (B === 'VHF') { var mhz = Math.floor(v + 1e-6), khz = Math.round((v - mhz) * 1000); if (outer) { mhz += d; if (mhz > 136) mhz = 118; if (mhz < 118) mhz = 136; }
      else { var i = 0, best = 1e9; CH833.forEach(function(o, j){ if (Math.abs(o - khz) < best) { best = Math.abs(o - khz); i = j; } }); i += d; if (i >= CH833.length) i = 0; if (i < 0) i = CH833.length - 1; khz = CH833[i]; if (mhz === 136 && khz > 990) khz = 990; }
      return +(mhz + khz / 1000).toFixed(3); }
    if (B === 'HF') { var n = outer ? v + d : v + d * 0.001; if (n > 29.999) n = 2; if (n < 2) n = 29.999; return +n.toFixed(3); }
    if (B === 'VOR') { var n2 = outer ? v + d : v + d * 0.05; if (n2 > 117.95) n2 = 108; if (n2 < 108) n2 = 117.95; return +n2.toFixed(2); }
    if (B === 'ILS') { var n3 = v; do { n3 = outer ? n3 + d : n3 + d * 0.05; if (n3 > 111.95) n3 = 108.1; if (n3 < 108.1) n3 = 111.95; n3 = +n3.toFixed(2); } while (Math.floor(n3 * 10 + 1e-6) % 2 === 0); return n3; }   // ILS : dixièmes impairs seulement
    if (B === 'ADF') { var n4 = outer ? v + d * 100 : v + d * 0.5; if (n4 > 1750) n4 = 190; if (n4 < 190) n4 = 1750; return +n4.toFixed(1); }
    return v; }
  function fmtF(v){ if (v === 'DATA') return 'DATA'; var B = band(); return B === 'ADF' ? Number(v).toFixed(1) : B === 'VOR' || B === 'ILS' ? Number(v).toFixed(2) : Number(v).toFixed(3); }
  function rmpPowered(){ try { return RM.on && radioPowered(); } catch (e) { return RM.on; } }
  function rmpKey(k){
    if (k === 'ONOFF') { RM.on = !RM.on; return; } if (!rmpPowered()) return;
    if (/^(VHF[123]|HF[12])$/.test(k)) { RM.sel = k; RM.nav = false; RM.crsMode = false; SYS.rmpSel = k; return; }
    if (k === 'AM') { if (/^HF/.test(RM.sel)) RM.am = !RM.am; return; }
    if (k === 'NAV') { RM.nav = !RM.nav; RM.crsMode = false; flash(RM.nav ? 'RMP : secours navigation (NAV) — réglage des moyens radio par le RMP, réglage automatique du FMS interrompu' : 'RMP : NAV relâché, réglage automatique du FMS', 'am'); return; }
    if (/^(VOR|ILS|ADF)$/.test(k)) { if (!RM.nav) { flash('Touches VOR / ILS / ADF actives seulement en secours NAV (cache soulevé)', 'am'); return; } RM.navSel = k; RM.crsMode = false; return; }
    if (k === 'MLS') { flash('MLS : non installé sur cet avion', 'am'); return; }
    if (k === 'BFO') { if (RM.nav && RM.navSel === 'ADF') RM.bfo = !RM.bfo; return; }
    if (k === 'XFR') { if (RM.nav) { var n = RM.nv[RM.navSel], a = n[0]; n[0] = n[1]; n[1] = a; RM.crsMode = RM.navSel !== 'ADF'; applyNav(); return; }
      if (RM.sel === 'VHF1') { var t = SYS.rmpAct; SYS.rmpAct = SYS.rmpStby; SYS.rmpStby = t; } else { var p = RM.f[RM.sel], q = p[0]; p[0] = p[1]; p[1] = q; } return; }
    var m = /^(O|I)([+-])$/.exec(k); if (m) { var d = m[2] === '+' ? 1 : -1, outer = m[1] === 'O';
      if (RM.crsMode) { var nn = RM.nv[RM.navSel]; nn[2] = ((nn[2] || 0) + d * (outer ? 10 : 1) + 360) % 360; applyNav(); return; }
      var as = getAS(); if (as[1] === 'DATA') return; setStby(stepF(+as[1], outer, d)); } }
  function applyNav(){ try { var f = S320.mcdu.f; if (RM.navSel === 'VOR') { f.vor1 = RM.nv.VOR[0].toFixed(2); f.crs1 = RM.nv.VOR[2]; } if (RM.navSel === 'ILS') { f.ils = RM.nv.ILS[0].toFixed(2); f.ilsCrs = RM.nv.ILS[2]; } } catch (e) {} }
  function rmpHTML(){ var K = function(k, t, cls){ return '<button type="button" class="eq-k ' + (cls || '') + '" data-rmp="' + k + '">' + t + '</button>'; };
    return '<div class="eq-face" id="eq-rmp"><div class="eq-row"><div><div class="eq-lab">ACTIVE</div><div class="eq-seg" id="eq-ra">---</div></div>' + K('XFR', '⇆', 'wh') +
      '<div><div class="eq-lab" id="eq-rsl">STBY/CRS</div><div class="eq-seg" id="eq-rs">---</div></div></div>' +
      '<div class="eq-row">' + K('VHF1', 'VHF1') + K('VHF2', 'VHF2') + K('VHF3', 'VHF3') + '<span class="eq-lamp wh" id="eq-rsel">SEL</span>' + K('HF1', 'HF1') + K('HF2', 'HF2') + K('AM', 'AM') + '</div>' +
      '<div class="eq-row">' + K('NAV', 'NAV', 'grd') + K('VOR', 'VOR') + K('ILS', 'ILS') + K('MLS', 'MLS') + K('ADF', 'ADF') + K('BFO', 'BFO') + '</div>' +
      '<div class="eq-row"><div class="eq-knob" title="Double bouton : extérieur = MHz, intérieur = kHz (canaux 8,33 kHz)">' + K('O-', '«') + K('I-', '‹') + K('I+', '›') + K('O+', '»') + '</div>' + K('ONOFF', 'ON/OFF', 'wh') + '</div>' +
      '<div class="eq-lab">RMP 1 · « et » : MHz (bouton extérieur) · ‹ et › : kHz (bouton intérieur) · ⇆ : transfert STBY → ACTIVE</div></div>'; }
  function rmpSync(){ var r = document.getElementById('eq-rmp'); if (!r) return; var pw = rmpPowered(), as = getAS();
    var a = document.getElementById('eq-ra'), s = document.getElementById('eq-rs'), sl = document.getElementById('eq-rsl');
    a.textContent = pw ? fmtF(as[0]) : ''; a.classList.toggle('off', !pw);
    s.textContent = pw ? (RM.crsMode ? 'C-' + p3(RM.nv[RM.navSel][2] || 0) : fmtF(as[1])) : ''; s.classList.toggle('off', !pw); sl.textContent = RM.crsMode ? 'CRS' : 'STBY/CRS';
    r.querySelectorAll('[data-rmp]').forEach(function(b){ var k = b.dataset.rmp; b.classList.toggle('on', pw && ((k === RM.sel && !RM.nav) || (k === 'NAV' && RM.nav) || (RM.nav && k === RM.navSel) || (k === 'AM' && RM.am) || (k === 'BFO' && RM.bfo))); });
    document.getElementById('eq-rsel').classList.toggle('on', pw && !RM.nav && RM.sel !== 'VHF1'); }
  /* =================== 4. ATC / TCAS =================== */
  var AT = EQ.atc = { entry: '', entryT: 0, identT: 0 };
  function code4(){ return String(SYS.xpdrCode == null ? 2000 : SYS.xpdrCode).padStart(4, '0'); }
  function atcPowered(){ try { return radioPowered() && !(typeof FAIL !== 'undefined' && FAIL.xpdr); } catch (e) { return true; } }
  function atcKey(k){ if (!atcPowered() && !/^(STBY|AUTO|ON)$/.test(k)) return;
    if (/^[0-7]$/.test(k)) { if (now() - AT.entryT > 7000) AT.entry = ''; AT.entry += k; AT.entryT = now();
      if (AT.entry.length === 4) { SYS.xpdrCode = parseInt(AT.entry, 10); var cd = AT.entry; AT.entry = '';
        var em = { '7500': 'SQUAWK 7500 : intervention illicite', '7600': 'SQUAWK 7600 : panne de radio', '7700': 'SQUAWK 7700 : urgence' }[cd]; flash(em || ('Transpondeur : code ' + cd + ' affiché'), em ? 'red' : 'am'); }
      return; }
    if (k === 'CLR') { if (AT.entry) AT.entry = AT.entry.slice(0, -1); AT.entryT = now(); return; }
    if (k === 'IDENT') { if (SYS.xpdr === 'STBY') { flash('IDENT : transpondeur en STBY, rien n\'est émis', 'am'); return; } AT.identT = now(); SYS.ident = true; flash('IDENT émis (18 s) : le contrôleur voit votre plot clignoter', 'am'); setTimeout(function(){ SYS.ident = false; }, 18000); return; }
    if (/^(STBY|AUTO|ON)$/.test(k)) { try { pedSet('xpdr', k); } catch (e) {} SYS.xpdr = k; return; }
    if (k === 'SYS1' || k === 'SYS2') { SYS.xSys = k.slice(-1); return; }
    if (k === 'ALT') { SYS.altRpt = !SYS.altRpt; return; }
    if (/^T_/.test(k)) { SYS.tcas = k.slice(2).replace('TARA', 'TA/RA'); return; }
    if (/^R_/.test(k)) { SYS.tcasRng = k.slice(2); return; } }
  function atcHTML(){ var K = function(k, t, cls){ return '<button type="button" class="eq-k ' + (cls || '') + '" data-atc="' + k + '">' + t + '</button>'; };
    return '<div class="eq-face" id="eq-atc"><div class="eq-row"><div><div class="eq-lab">ATC CODE</div><div class="eq-seg" id="eq-code">----</div></div><span class="eq-lamp" id="eq-afail">FAIL</span><span class="eq-lamp wh" id="eq-aid">IDENT</span></div>' +
      '<div class="eq-row">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function(n){ return K(String(n), String(n)); }).join('') + K('CLR', 'CLR', 'wh') + K('IDENT', 'IDENT', 'wh') + '</div>' +
      '<div class="eq-row" data-pd="xpdr"><span class="eq-lab">ATC</span>' + K('STBY', 'STBY') + K('AUTO', 'AUTO') + K('ON', 'ON') + K('SYS1', 'SYS 1') + K('SYS2', 'SYS 2') + K('ALT', 'ALT RPTG') + '</div>' +
      '<div class="eq-row" data-sw="tcas"><span class="eq-lab">TCAS</span>' + K('T_STBY', 'STBY') + K('T_TA', 'TA') + K('T_TARA', 'TA/RA') + '</div>' +
      '<div class="eq-row"><span class="eq-lab">TRAFFIC</span>' + K('R_THRT', 'THRT') + K('R_ALL', 'ALL') + K('R_ABV', 'ABV') + K('R_BLW', 'BLW') + '</div>' +
      '<div class="eq-lab">Code : tapez 4 chiffres (0 à 7) ; sans 4e chiffre en 7 s, l\'ancien code revient · CLR efface le dernier chiffre</div></div>'; }
  function atcSync(){ var r = document.getElementById('eq-atc'); if (!r) return; var pw = atcPowered(), ent = AT.entry && now() - AT.entryT < 7000; if (!ent) AT.entry = '';
    var c = document.getElementById('eq-code'); c.textContent = !pw ? '' : ent ? (AT.entry + '----').slice(0, 4) : code4(); c.classList.toggle('off', !pw);
    document.getElementById('eq-afail').classList.toggle('on', !pw && (function(){ try { return radioPowered(); } catch (e) { return false; } })());
    document.getElementById('eq-aid').classList.toggle('on', pw && now() - AT.identT < 18000);
    r.querySelectorAll('[data-atc]').forEach(function(b){ var k = b.dataset.atc; b.classList.toggle('on', pw && (k === SYS.xpdr || k === 'SYS' + SYS.xSys || (k === 'ALT' && SYS.altRpt) || k === 'T_' + String(SYS.tcas).replace('/', '') || k === 'R_' + SYS.tcasRng)); }); }
  /* =================== 5. ECP =================== */
  var ECPL = ['ENG', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL', 'APU', 'COND', 'DOOR', 'WHEEL', 'F/CTL'];
  if (typeof ecpCmd === 'function') { var ecp0 = ecpCmd; ecpCmd = function(p){ try {
      if (p === 'ALL') { var i = ECPL.indexOf(S320.page); S320.page = ECPL[(i + 1) % ECPL.length]; document.querySelectorAll('[data-ecp]').forEach(function(b){ b.classList.toggle('on', b.dataset.ecp === S320.page || b.dataset.ecp === 'ALL'); }); EQ.allT = now(); return; }
      var pend = (S320.warns || []).filter(function(w){ return !S320.cautAck.has(w.t) && !S320.warnAck.has(w.t); });
      if (p === 'RCL' && !(S320.warns || []).length) { flash('RCL : NORMAL (aucune alarme mémorisée)', 'am'); return; }
      if (p === 'STS' && !(S320.warns || []).length && !(typeof FAIL !== 'undefined' && Object.keys(FAIL).some(function(k){ return FAIL[k]; }))) { flash('STATUS : NORMAL', 'am'); }
      if (p === 'CLR' && !pend.length) { return; }
    } catch (e) { EQ.err = String(e && e.message || e); } return ecp0.apply(this, arguments); }; }
  function ecpSync(){ var c = document.querySelector('[data-ecp="CLR"]'); if (!c) return; var pend = (S320.warns || []).some(function(w){ return !S320.cautAck.has(w.t) && !S320.warnAck.has(w.t); }); c.classList.toggle('eq-lit', pend); c.style.boxShadow = pend ? '0 0 0 2px #fff inset' : ''; }
  /* =================== montage dans le pédestal =================== */
  function mount(){ var box = document.getElementById('ovh'); if (!box || !AL()) return;
    box.querySelectorAll('.sec').forEach(function(s){ var h = s.querySelector('h4'); if (!h) return; var t = h.textContent, row = s.querySelector('.row');
      if (/^RMP 1/.test(t) && !s.querySelector('#eq-rmp')) { row.innerHTML = rmpHTML(); row.querySelectorAll('[data-rmp]').forEach(function(b){ tap(b, function(){ rmpKey(b.dataset.rmp); rmpSync(); try { if (typeof atcRender === 'function') atcRender(true); } catch (e) {} }); }); rmpSync(); }
      if (/^ATC \/ TCAS/.test(t) && !s.querySelector('#eq-atc')) { row.innerHTML = atcHTML(); row.querySelectorAll('[data-atc]').forEach(function(b){ tap(b, function(){ atcKey(b.dataset.atc); atcSync(); }); }); atcSync(); } }); }
  if (typeof buildA320 === 'function') { var bA = buildA320; buildA320 = function(){ var r = bA.apply(this, arguments); try { mount(); } catch (e) { EQ.err = String(e && e.message || e); } return r; }; }
  setInterval(function(){ try { mount(); rmpSync(); atcSync(); ecpSync(); } catch (e) { EQ.err = String(e && e.message || e); } }, 400);
  EQ.rmpKey = function(k){ rmpKey(k); rmpSync(); }; EQ.atcKey = function(k){ atcKey(k); atcSync(); }; EQ.fcu = function(c){ fcu320(c); }; EQ.tick = tickV; EQ.cols = fmaCols; EQ.display = fcuDisplay;
})();`;
