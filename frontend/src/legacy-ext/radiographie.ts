/**
 * ATELIER : RADIOGRAPHIE DE L'AVION EN DIRECT (précision de l'auteur, 15/12/2026 16:13 : « par scanner je voulais voir l'avion comme
 * s'il était transparent et voir les pièces et fils électriques, même les plus petits, en action » ; la bande verte est retirée).
 * Vue de dessus de l'avion en verre : chaque réseau est dessiné à l'intérieur, alimenté et animé d'après l'état calculé par le modèle
 * de l'atelier (SYSAT.MOD[appareil].ev) à chaque étape :
 *  - électricité : génératrices (IDG) et câbles triphasés jusqu'à la soute avionique, APU, prise de parc, batteries, barres AC 1 / 2 /
 *    ESS, DC 1 / 2 / BAT / ESS, transformateurs, éolienne de secours, faisceaux de cabine (un rameau par rangée de sièges et ses
 *    liseuses), offices, feux (navigation, éclats, atterrissage, logo, anticollision), réchauffage des sondes et du pare-brise ;
 *    courant animé (tirets qui avancent) dans les fils sous tension, fils éteints en gris ;
 *  - calculateurs et bus de données : ADIRU 1-3, FMGC, ELAC, SEC, FAC, FWC, SDAC, DMC, BSCU, CFDIU, FADEC dans les nacelles, six écrans
 *    du poste, servocommandes de gouvernes ; paquets de données qui circulent quand le calculateur est alimenté ;
 *  - poste : plafonnier (boutons allumés selon l'état), auvent (FCU), pédestal (MCDU, manettes, RMP), sièges ;
 *  - carburant (pompes, vannes, tuyaux vers moteurs et APU), hydraulique vert / bleu / jaune (pompes, PTU, vérins), air (prélèvements,
 *    packs, antigivrage, distribution cabine), moteurs (soufflante qui tourne, chambre qui s'allume, étincelles d'allumage), APU, trains.
 * Zoom (boutons, molette, pincement) et déplacement au doigt ; un appui sur une pièce affiche son nom et son état ; plein écran.
 * Géométrie schématique d'un biréacteur moyen-courrier [SIMULÉ] ; les états viennent du modèle de l'atelier [CALCULÉ].
 */
export const RADIO_EXT = String.raw`(function(){
  if (window.__PS_XRAY__) return;
  var XR = window.__PS_XRAY__ = { on: false, z: 1, px: 0, py: 0, t0: performance.now(), err: '', frames: 0, hit: null, full: false };
  function err(e){ XR.err = String(e && e.message || e); }
  function A(){ return document.getElementById('sysat'); }
  function acKey(){ var s = A() && A().querySelector('[data-acsel]'); return s && s.value || 'a320'; }
  function M(){ return window.SYSAT && SYSAT.MOD[acKey()]; }
  /* ---------- état ---------- */
  function st(){ var m = M(), S = window.SYSAT && SYSAT.S; if (!m || !S || !m.ev) return null; var D = m.ev(S), k = D.k || {};
    var b = function(v){ return !!v && v !== 0; }, ar = function(v, i){ return Array.isArray(v) ? b(v[i]) : b(v); };
    var n2 = S.n2 || [0, 0], N = function(i){ var x = +n2[i] || 0; return x > 1.2 ? x / 100 : x; };
    var acAny = b(k.acAny), ac1 = b(k.ac1 != null ? k.ac1 : acAny), ac2 = b(k.ac2 != null ? k.ac2 : acAny), dc = b(k.dcAny != null ? k.dcAny : acAny), dcbat = b(k.dcbat != null ? k.dcbat : dc);
    return { D: D, k: k, S: S, ac1: ac1, ac2: ac2, acAny: acAny, acEss: b(k.acEss != null ? k.acEss : acAny), dc: dc, dcbat: dcbat, g1: ar(k.g, 0), g2: ar(k.g, 1), apuG: b(k.apuG), ext: b(k.extOn), rat: b(k.ratG),
      apuN: (+S.apuN || 0) / 100, n1: N(0), n2: N(1), burn1: ar(k.burn, 0), burn2: ar(k.burn, 1), ign1: ar(k.ign, 0), ign2: ar(k.ign, 1), sv1: ar(k.sv, 0), sv2: ar(k.sv, 1),
      pumps: b(k.pump), fL: b(k.fL), fR: b(k.fR), fC: b(k.fC), lp1: ar(k.lp, 0), lp2: ar(k.lp, 1), xf: b(k.xf), apuBl: b(k.apuBl), xb: b(k.xb), ebv1: ar(k.ebv, 0), ebv2: ar(k.ebv, 1), duct1: ar(k.duct, 0), duct2: ar(k.duct, 1),
      pack1: ar(k.pack, 0), pack2: ar(k.pack, 1), G: b(k.G), B: b(k.B), Y: b(k.Y), ptu: b(k.ptuRun), elac: b(k.elac != null ? k.elac : dc), ir: [ar(k.irOn, 0), ar(k.irOn, 1), ar(k.irOn, 2)], lights: b(k.lights), wai: b(k.waiOn),
      alt: (S.fl && S.fl.alt) || 0, gearDn: !(S.fl && S.fl.alt > 400) }; }
  /* ---------- dessin ---------- */
  var C = { el: '#ffd23f', ac: '#ffb020', dc: '#7df0ff', dat: '#5fa8ff', fu: '#ff8a2a', G: '#3ddc84', B: '#4a8cff', Y: '#ffe14a', air: '#ff5a3c', cold: '#7fd6ff', off: 'rgba(150,170,190,.22)', glass: 'rgba(150,200,255,.10)', edge: 'rgba(170,210,255,.55)' };
  var W = 1000, H = 1600, cv, g, T = 0, hits = [];
  function P(x, y){ return [x, y]; }
  function path(pts){ g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); }
  /* fil : allumé = trait coloré + tirets qui avancent (sens du courant) ; éteint = gris fin */
  function wire(pts, on, col, w, speed, label){ w = w || 1.2; path(pts); g.lineCap = 'round'; g.lineJoin = 'round';
    if (!on) { g.setLineDash([]); g.strokeStyle = C.off; g.lineWidth = w; g.stroke(); }
    else { g.setLineDash([]); g.strokeStyle = col; g.globalAlpha = .22; g.lineWidth = w * 4; g.stroke(); g.globalAlpha = .85; g.lineWidth = w; g.stroke();
      g.globalAlpha = 1; g.setLineDash([w * 2.5, w * 5]); g.lineDashOffset = -T * (speed || 40); g.strokeStyle = '#fff'; g.lineWidth = w * .7; path(pts); g.stroke(); g.setLineDash([]); }
    if (label) hits.push({ pts: pts, n: label, on: on }); }
  function harness(pts, on, col, n, gap, w, label){ for (var i = 0; i < n; i++) { var o = (i - (n - 1) / 2) * gap; wire(pts.map(function(p){ return [p[0] + o, p[1]]; }), on, col, w || .7, 55); } if (label) hits.push({ pts: pts, n: label, on: on }); }
  function box(x, y, w, h, on, col, label, r){ g.beginPath(); if (g.roundRect) g.roundRect(x - w / 2, y - h / 2, w, h, r || 2); else g.rect(x - w / 2, y - h / 2, w, h);
    g.fillStyle = on ? col : 'rgba(40,50,62,.7)'; g.globalAlpha = on ? .55 + .25 * Math.sin(T * 4 + x) : 1; g.fill(); g.globalAlpha = 1; g.strokeStyle = on ? col : 'rgba(160,180,200,.45)'; g.lineWidth = .8; g.stroke();
    if (label) hits.push({ x: x, y: y, r: Math.max(w, h) / 2 + 4, n: label, on: on }); }
  function led(x, y, on, col, label){ g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fillStyle = on ? col : 'rgba(90,100,110,.8)'; g.fill(); if (on) { g.globalAlpha = .35; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.globalAlpha = 1; } if (label) hits.push({ x: x, y: y, r: 6, n: label, on: on }); }
  function txt(s, x, y, col, sz, al){ if (XR.z < (sz < 9 ? 1.6 : 1)) return; g.font = '600 ' + (sz || 9) + 'px Inter,sans-serif'; g.fillStyle = col || 'rgba(200,220,240,.8)'; g.textAlign = al || 'center'; g.fillText(s, x, y); }
  function fan(x, y, r, spin, burn, ign, label){ g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.strokeStyle = 'rgba(170,210,255,.6)'; g.lineWidth = 1; g.stroke();
    g.rotate(T * spin * 25); for (var i = 0; i < 18; i++) { g.rotate(Math.PI * 2 / 18); g.beginPath(); g.moveTo(r * .22, 0); g.quadraticCurveTo(r * .6, r * .12, r * .95, 0); g.strokeStyle = spin > .05 ? 'rgba(220,235,255,.8)' : 'rgba(150,170,190,.5)'; g.lineWidth = .8; g.stroke(); } g.restore();
    if (label) hits.push({ x: x, y: y, r: r, n: label, on: spin > .05 }); }
  function core(x, y0, y1, w, spin, burn, ign, label){ g.fillStyle = burn ? 'rgba(255,120,40,' + (.35 + .2 * Math.sin(T * 9 + x)) + ')' : 'rgba(60,70,80,.55)'; g.fillRect(x - w / 2, y0, w, y1 - y0); g.strokeStyle = 'rgba(170,210,255,.5)'; g.strokeRect(x - w / 2, y0, w, y1 - y0);
    for (var i = 0; i < 9; i++) { var yy = y0 + (y1 - y0) * (i / 9); g.beginPath(); g.moveTo(x - w / 2, yy); g.lineTo(x + w / 2, yy); g.strokeStyle = spin > .05 ? 'rgba(200,230,255,' + (.25 + .25 * Math.sin(T * 30 * spin + i)) + ')' : 'rgba(120,140,160,.3)'; g.stroke(); }
    if (ign && Math.sin(T * 40 + x) > .3) { [-1, 1].forEach(function(s){ g.beginPath(); g.arc(x + s * w * .45, y0 + (y1 - y0) * .55, 3, 0, 7); g.fillStyle = '#e8f6ff'; g.fill(); }); }
    if (label) hits.push({ x: x, y: (y0 + y1) / 2, r: w, n: label, on: burn }); }
  /* ---------- géométrie de l'avion (vue de dessus, nez en haut) ---------- */
  var FX = 500, FW = 44, NOSE = 60, TAIL = 1545;
  function hull(){ g.beginPath(); g.moveTo(FX, NOSE); g.bezierCurveTo(FX + FW * .9, NOSE + 20, FX + FW, NOSE + 120, FX + FW, NOSE + 170); g.lineTo(FX + FW, 1350); g.bezierCurveTo(FX + FW, 1450, FX + 14, TAIL - 20, FX + 6, TAIL); g.lineTo(FX - 6, TAIL);
    g.bezierCurveTo(FX - 14, TAIL - 20, FX - FW, 1450, FX - FW, 1350); g.lineTo(FX - FW, NOSE + 170); g.bezierCurveTo(FX - FW, NOSE + 120, FX - FW * .9, NOSE + 20, FX, NOSE); g.closePath(); }
  function wingPoly(s){ return [[FX + s * FW, 640], [FX + s * 430, 880], [FX + s * 405, 930], [FX + s * FW, 860]]; }
  function htpPoly(s){ return [[FX + s * 16, 1380], [FX + s * 190, 1470], [FX + s * 178, 1505], [FX + s * 16, 1485]]; }
  function shell(){ /* verre : remplissage léger, arêtes lumineuses */
    [wingPoly(-1), wingPoly(1), htpPoly(-1), htpPoly(1)].forEach(function(p){ path(p); g.closePath(); g.fillStyle = C.glass; g.fill(); g.strokeStyle = C.edge; g.lineWidth = 1.2; g.stroke(); });
    hull(); g.fillStyle = C.glass; g.fill(); g.strokeStyle = C.edge; g.lineWidth = 1.4; g.stroke();
    /* nervures et cadres (structure) */
    g.strokeStyle = 'rgba(160,200,255,.10)'; g.lineWidth = .6; for (var y = 240; y < 1350; y += 22) { g.beginPath(); g.moveTo(FX - FW + 2, y); g.lineTo(FX + FW - 2, y); g.stroke(); }
    [-1, 1].forEach(function(s){ for (var i = 1; i < 12; i++) { var f = i / 12, a = [FX + s * FW, 640 + 220 * f * 0], le = [FX + s * (FW + (430 - FW) * f), 640 + 240 * f], te = [FX + s * (FW + (405 - FW) * f), 860 + 70 * f]; g.beginPath(); g.moveTo(le[0], le[1]); g.lineTo(te[0], te[1]); g.stroke(); }
      g.beginPath(); g.moveTo(FX + s * FW, 700); g.lineTo(FX + s * 420, 895); g.stroke(); g.beginPath(); g.moveTo(FX + s * FW, 820); g.lineTo(FX + s * 410, 915); g.stroke(); });
    g.beginPath(); g.moveTo(FX, 1380); g.lineTo(FX, TAIL - 4); g.strokeStyle = C.edge; g.lineWidth = 2; g.stroke(); /* dérive vue de dessus */ }
  function nacelle(s){ var x = FX + s * 200, y0 = 650, y1 = 800; g.beginPath(); if (g.roundRect) g.roundRect(x - 32, y0, 64, y1 - y0, 18); else g.rect(x - 32, y0, 64, y1 - y0); g.fillStyle = 'rgba(120,170,230,.08)'; g.fill(); g.strokeStyle = C.edge; g.lineWidth = 1.2; g.stroke(); return x; }
  /* ---------- scène ---------- */
  function scene(s){ var on, i, y;
    shell();
    var x1 = nacelle(-1), x2 = nacelle(1);
    /* MOTEURS */
    fan(x1, 668, 26, s.n1, s.burn1, s.ign1, 'Moteur 1 : soufflante et compresseurs (régime N2 ' + Math.round(s.n1 * 100) + ' %)'); fan(x2, 668, 26, s.n2, s.burn2, s.ign2, 'Moteur 2 : soufflante et compresseurs (régime N2 ' + Math.round(s.n2 * 100) + ' %)');
    core(x1, 700, 790, 22, s.n1, s.burn1, s.ign1, 'Moteur 1 : compresseur, chambre de combustion, turbine' + (s.burn1 ? ' — allumée' : '')); core(x2, 700, 790, 22, s.n2, s.burn2, s.ign2, 'Moteur 2 : compresseur, chambre de combustion, turbine' + (s.burn2 ? ' — allumée' : ''));
    box(x1 - 22, 745, 10, 16, s.g1, C.ac, 'IDG 1 : génératrice moteur 1 (115 V 400 Hz)'); box(x2 + 22, 745, 10, 16, s.g2, C.ac, 'IDG 2 : génératrice moteur 2 (115 V 400 Hz)');
    box(x1 + 22, 760, 9, 12, s.dc, C.dat, 'FADEC moteur 1 (calculateur moteur)'); box(x2 - 22, 760, 9, 12, s.dc, C.dat, 'FADEC moteur 2 (calculateur moteur)');
    led(x1 - 10, 735, s.ign1, '#e8f6ff', 'Allumeurs moteur 1 (bougies A / B)'); led(x2 + 10, 735, s.ign2, '#e8f6ff', 'Allumeurs moteur 2 (bougies A / B)');
    box(x1 + 12, 715, 8, 8, s.sv1, C.air, 'Vanne de démarrage moteur 1'); box(x2 - 12, 715, 8, 8, s.sv2, C.air, 'Vanne de démarrage moteur 2');
    /* APU */
    fan(FX, 1505, 10, s.apuN, s.apuN > .9, false, 'APU : turbine ' + Math.round(s.apuN * 100) + ' %'); box(FX + 14, 1480, 9, 10, s.apuG, C.ac, 'Génératrice APU');
    if (s.apuN > .5) { g.fillStyle = 'rgba(255,140,60,' + (.2 + .2 * Math.sin(T * 12)) + ')'; g.beginPath(); g.arc(FX, TAIL + 6, 6, 0, 7); g.fill(); }
    /* POSTE : sièges, plafonnier, auvent, pédestal, écrans */
    box(FX - 18, 175, 14, 16, false, '#888', 'Siège commandant'); box(FX + 18, 175, 14, 16, false, '#888', 'Siège copilote');
    var oh = [['BAT', s.dcbat], ['EXT', s.ext], ['APU', s.apuN > .9], ['GEN1', s.g1], ['GEN2', s.g2], ['IR1', s.ir[0]], ['IR2', s.ir[1]], ['IR3', s.ir[2]], ['PMP', s.pumps], ['PACK', s.pack1 || s.pack2], ['HYD', s.G || s.Y], ['LT', s.lights]];
    for (i = 0; i < oh.length; i++) { var ox = FX - 22 + (i % 6) * 8.8, oy = 120 + Math.floor(i / 6) * 7; g.fillStyle = s.dcbat ? (oh[i][1] ? '#5dff6a' : '#2a3a2c') : '#1a1d20'; g.fillRect(ox - 3, oy - 2.5, 6, 5); hits.push({ x: ox, y: oy, r: 4, n: 'Plafonnier : ' + oh[i][0] + (oh[i][1] ? ' — en service' : ' — arrêt'), on: oh[i][1] }); }
    txt('PLAFONNIER', FX, 112, 'rgba(200,220,240,.7)', 6);
    [-30, -18, -6, 6, 18, 30].forEach(function(dx, j){ box(FX + dx, 146, 10, 9, s.acEss || s.dcbat, '#3fd0ff', ['PFD 1', 'ND 1', 'E/WD', 'SD', 'ND 2', 'PFD 2'][j] + ' (écran)'); });
    box(FX, 137, 40, 5, s.dc, '#ffcf8a', 'Auvent : FCU (pilote automatique)');
    box(FX - 7, 188, 9, 10, s.acEss || s.dcbat, '#7dffb0', 'Pédestal : MCDU 1'); box(FX + 7, 188, 9, 10, s.ac2 || s.dcbat, '#7dffb0', 'Pédestal : MCDU 2'); box(FX, 202, 18, 7, s.burn1 || s.burn2, '#ffcf8a', 'Pédestal : manettes de poussée'); box(FX, 213, 16, 5, s.dcbat, '#7dffb0', 'Pédestal : RMP, ACP, transpondeur');
    txt('PÉDESTAL', FX, 226, 'rgba(200,220,240,.7)', 6);
    /* SOUTE AVIONIQUE : barres et calculateurs */
    var bayY = 255; txt('SOUTE AVIONIQUE', FX, bayY - 14, 'rgba(200,220,240,.75)', 7);
    box(FX - 26, bayY, 12, 6, s.ac1, C.ac, 'Barre AC 1 (115 V 400 Hz)'); box(FX + 26, bayY, 12, 6, s.ac2, C.ac, 'Barre AC 2 (115 V 400 Hz)'); box(FX, bayY, 12, 6, s.acEss, C.ac, 'Barre AC ESS (secours)');
    box(FX - 26, bayY + 12, 12, 6, s.dc, C.dc, 'Barre DC 1 (28 V)'); box(FX + 26, bayY + 12, 12, 6, s.dc, C.dc, 'Barre DC 2 (28 V)'); box(FX, bayY + 12, 12, 6, s.dcbat, C.dc, 'Barre DC BAT / DC ESS');
    box(FX - 13, bayY + 6, 6, 6, s.ac1 && s.dc, '#c8a45a', 'TR 1 (transformateur-redresseur)'); box(FX + 13, bayY + 6, 6, 6, s.ac2 && s.dc, '#c8a45a', 'TR 2 (transformateur-redresseur)');
    box(FX - 14, bayY + 26, 10, 9, s.dcbat, '#9fffb0', 'Batterie 1 (28 V)'); box(FX + 14, bayY + 26, 10, 9, s.dcbat, '#9fffb0', 'Batterie 2 (28 V)'); box(FX + 40, bayY - 12, 7, 8, s.ext, '#ffcf8a', 'Prise de parc (groupe électrique au sol)');
    var comps = ['ADIRU 1', 'ADIRU 2', 'ADIRU 3', 'FMGC 1', 'FMGC 2', 'ELAC 1', 'ELAC 2', 'SEC 1', 'SEC 2', 'SEC 3', 'FAC 1', 'FAC 2', 'FWC 1', 'FWC 2', 'SDAC 1', 'SDAC 2', 'DMC 1', 'DMC 2', 'DMC 3', 'BSCU', 'CFDIU'];
    var cpos = {}; comps.forEach(function(n, j){ var cx = FX - 36 + (j % 7) * 12, cy = bayY + 44 + Math.floor(j / 7) * 11, o = /ADIRU/.test(n) ? s.ir[+n.slice(-1) - 1] : /ELAC|SEC|FAC/.test(n) ? s.elac : s.dc; cpos[n] = [cx, cy, o]; box(cx, cy, 9, 8, o, C.dat, n + ' (calculateur)'); led(cx + 3, cy - 2, o && Math.sin(T * 7 + j) > 0, '#5dff6a'); });
    /* ÉLECTRICITÉ : câbles triphasés des génératrices, APU, prise de parc */
    harness([[x1 - 22, 745], [x1 - 22, 640], [FX - 34, 620], [FX - 34, 300], [FX - 26, bayY + 3]], s.g1, C.ac, 3, 1.6, .7, 'Câbles triphasés GEN 1 → barre AC 1');
    harness([[x2 + 22, 745], [x2 + 22, 640], [FX + 34, 620], [FX + 34, 300], [FX + 26, bayY + 3]], s.g2, C.ac, 3, 1.6, .7, 'Câbles triphasés GEN 2 → barre AC 2');
    harness([[FX + 14, 1480], [FX + 8, 1300], [FX + 8, 320], [FX, bayY + 3]], s.apuG, C.ac, 3, 1.6, .7, 'Câbles triphasés génératrice APU → barres AC (liaison)');
    harness([[FX + 40, bayY - 12], [FX + 30, bayY - 4], [FX + 26, bayY]], s.ext, C.ac, 3, 1.6, .7, 'Câbles de la prise de parc');
    wire([[FX - 26, bayY], [FX - 13, bayY + 6], [FX - 26, bayY + 12]], s.ac1 && s.dc, C.dc, .8, 30); wire([[FX + 26, bayY], [FX + 13, bayY + 6], [FX + 26, bayY + 12]], s.ac2 && s.dc, C.dc, .8, 30);
    wire([[FX - 14, bayY + 26], [FX, bayY + 12]], s.dcbat, C.dc, .9, 25, 'Câble batterie 1'); wire([[FX + 14, bayY + 26], [FX, bayY + 12]], s.dcbat, C.dc, .9, 25, 'Câble batterie 2');
    if (s.rat) { box(FX + 52, 900, 10, 10, true, C.B, 'RAT (éolienne de secours) déployée'); }
    /* bus de données : calculateurs → écrans, FADEC, servocommandes */
    var dat = function(from, to, o, n){ var a = cpos[from]; if (!a) return; var sd = to[0] < FX - 2 ? -1 : to[0] > FX + 2 ? 1 : (a[0] < FX ? -1 : 1), tx = FX + sd * 28, pts;
      /* câblage réaliste : les bus de données suivent des chemins de câbles le long du fuselage, puis le longeron de l'aile ou de l'empennage */
      if (to[1] < a[1] - 20) pts = [[a[0], a[1]], [a[0], 232], [to[0], 232], to];
      else if (Math.abs(to[0] - FX) > FW + 10 && to[1] > 600 && to[1] < 960) { var spY = to[1] > 860 ? 850 : 660; pts = [[a[0], a[1]], [tx, a[1]], [tx, spY], [FX + sd * FW, spY], to]; }
      else pts = [[a[0], a[1]], [tx, a[1]], [tx, to[1]], to];
      g.setLineDash([2, 3]); wire(pts, o && a[2], C.dat, .5, 70, n); g.setLineDash([]); };
    [-30, -18, -6, 6, 18, 30].forEach(function(dx, j){ dat(['DMC 1', 'DMC 1', 'DMC 3', 'DMC 3', 'DMC 2', 'DMC 2'][j], [FX + dx, 146], s.acEss || s.dcbat, 'Bus de données DMC → écran'); });
    dat('FMGC 1', [x1 + 22, 760], s.dc, 'Bus ARINC FMGC → FADEC 1'); dat('FMGC 2', [x2 - 22, 760], s.dc, 'Bus ARINC FMGC → FADEC 2');
    dat('FMGC 1', [FX, 137], s.dc, 'Bus FMGC → FCU'); dat('FMGC 1', [FX - 7, 188], s.dc, 'Bus FMGC → MCDU 1'); dat('FMGC 2', [FX + 7, 188], s.dc, 'Bus FMGC → MCDU 2');
    /* servocommandes : ailerons, déporteurs, profondeur, direction, plan horizontal */
    var srv = [];
    [-1, 1].forEach(function(sd){ srv.push([FX + sd * 360, 905, 'Servocommande aileron ' + (sd < 0 ? 'gauche' : 'droit'), sd < 0 ? 'ELAC 1' : 'ELAC 2']); for (i = 0; i < 5; i++) srv.push([FX + sd * (120 + i * 48), 875 + i * 8, 'Vérin de déporteur ' + (i + 1) + (sd < 0 ? ' gauche' : ' droit'), 'SEC ' + (1 + i % 3)]);
      srv.push([FX + sd * 120, 1488, 'Servocommande de profondeur ' + (sd < 0 ? 'gauche' : 'droite'), sd < 0 ? 'ELAC 1' : 'ELAC 2']); });
    srv.push([FX, 1530, 'Servocommandes de direction (3)', 'FAC 1']); srv.push([FX - 6, 1400, 'Vérin du plan horizontal réglable (THS)', 'ELAC 1']);
    srv.forEach(function(v){ dat(v[3], [v[0], v[1]], s.elac, 'Commande électrique de vol → ' + v[2]); box(v[0], v[1], 7, 7, s.elac && (s.G || s.B || s.Y), '#d5b3ff', v[2]); });
    /* faisceau cabine : deux faisceaux longitudinaux, un rameau et une liseuse par rangée */
    var cab = s.ac1 || s.ac2 || s.apuG || s.ext; wire([[FX - 36, 320], [FX - 36, 1300]], cab, C.el, .6, 30, 'Faisceau d\'éclairage cabine gauche'); wire([[FX + 36, 320], [FX + 36, 1300]], cab, C.el, .6, 30, 'Faisceau d\'éclairage cabine droit');
    for (y = 330, i = 1; y <= 1290; y += 31, i++) { [-1, 1].forEach(function(sd){ for (var c = 0; c < 3; c++) { var sx = FX + sd * (12 + c * 9); g.fillStyle = 'rgba(120,140,170,.35)'; g.fillRect(sx - 3.5, y - 4, 7, 8); }
        wire([[FX + sd * 36, y], [FX + sd * 10, y]], cab, C.el, .35, 20); led(FX + sd * 22, y - 6, cab && ((i * 7 + (sd > 0 ? 3 : 0)) % 5 === 0), '#fff6c0', 'Rangée ' + i + (sd < 0 ? ' gauche' : ' droite') + ' : liseuses et panneau passager (PSU)'); });
      if (i % 5 === 0) txt(String(i), FX, y + 3, 'rgba(200,220,240,.55)', 5); }
    box(FX, 315, 30, 12, cab, '#ffcf8a', 'Office avant (fours, cafetières)'); box(FX, 1320, 30, 12, cab, '#ffcf8a', 'Office arrière');
    /* feux */
    led(FX - 428, 885, s.lights, '#ff3030', 'Feu de navigation rouge (bout d\'aile gauche)'); led(FX + 428, 885, s.lights, '#3ddc84', 'Feu de navigation vert (bout d\'aile droit)');
    led(FX - 420, 900, s.lights && Math.sin(T * 6) > .85, '#ffffff', 'Feu à éclats (strobe) gauche'); led(FX + 420, 900, s.lights && Math.sin(T * 6) > .85, '#ffffff', 'Feu à éclats (strobe) droit');
    led(FX, 700, s.lights && Math.sin(T * 3) > .4, '#ff3030', 'Feu anticollision (beacon)'); led(FX - 70, 668, s.lights, '#fffbe0', 'Phare d\'atterrissage gauche'); led(FX + 70, 668, s.lights, '#fffbe0', 'Phare d\'atterrissage droit'); led(FX - 150, 1470, s.lights, '#fff6c0', 'Feu de logo'); led(FX + 150, 1470, s.lights, '#fff6c0', 'Feu de logo');
    wire([[FX - 34, 640], [FX - 428, 885]], s.lights, C.el, .5, 35, 'Faisceau des feux d\'aile gauche'); wire([[FX + 34, 640], [FX + 428, 885]], s.lights, C.el, .5, 35, 'Faisceau des feux d\'aile droite');
    /* réchauffage : sondes et pare-brise */
    led(FX - 32, 150, s.acAny, '#ff9a5a', 'Tube de Pitot 1 (réchauffé)'); led(FX + 32, 150, s.acAny, '#ff9a5a', 'Tube de Pitot 2 (réchauffé)'); led(FX - 38, 210, s.acAny, '#ff9a5a', 'Sonde d\'incidence (réchauffée)');
    wire([[FX - 26, bayY], [FX - 32, 150]], s.acAny, C.ac, .4, 25); wire([[FX + 26, bayY], [FX + 32, 150]], s.acAny, C.ac, .4, 25);
    g.strokeStyle = s.acAny ? 'rgba(255,150,80,' + (.35 + .2 * Math.sin(T * 2)) + ')' : C.off; g.lineWidth = 2; g.beginPath(); g.arc(FX, 130, 34, Math.PI * 1.18, Math.PI * 1.82); g.stroke(); hits.push({ x: FX, y: 98, r: 16, n: 'Réchauffage du pare-brise', on: s.acAny });
    /* CARBURANT : pompes, vannes, tuyaux */
    [[-1, s.fL, s.lp1, x1], [1, s.fR, s.lp2, x2]].forEach(function(q){ var sd = q[0]; box(FX + sd * 120, 760, 8, 8, q[1], C.fu, 'Pompes de réservoir ' + (sd < 0 ? 'gauche' : 'droit') + ' (2)'); box(q[3], 690, 7, 7, q[2], C.fu, 'Vanne carburant BP moteur ' + (sd < 0 ? '1' : '2'));
      wire([[FX + sd * 120, 760], [q[3], 760], [q[3], 690], [q[3], 720]], q[1] && q[2], C.fu, 1.1, 25, 'Tuyau carburant → moteur ' + (sd < 0 ? '1' : '2')); g.strokeStyle = 'rgba(255,138,42,.10)'; path(wingPoly(sd).slice(0, 2).concat([[FX + sd * 300, 900], [FX + sd * FW, 860]])); g.closePath(); g.fillStyle = 'rgba(255,138,42,.06)'; g.fill(); });
    box(FX - 14, 750, 8, 8, s.fC, C.fu, 'Pompe du réservoir central gauche'); box(FX + 14, 750, 8, 8, s.fC, C.fu, 'Pompe du réservoir central droit'); box(FX, 780, 7, 7, s.xf, C.fu, 'Vanne d\'intercommunication carburant');
    wire([[FX - 14, 750], [FX - 120, 760]], s.fC, C.fu, .9, 25); wire([[FX + 14, 750], [FX + 120, 760]], s.fC, C.fu, .9, 25); wire([[FX - 120, 770], [FX, 780], [FX + 120, 770]], s.xf, C.fu, .8, 20);
    wire([[FX - 6, 780], [FX - 6, 1480], [FX, 1495]], s.apuN > .05 && (s.fL || s.pumps), C.fu, .7, 25, 'Tuyau carburant APU');
    /* HYDRAULIQUE : vert (moteur 1), jaune (moteur 2 + pompe électrique), bleu (pompe électrique + RAT) */
    wire([[x1 - 14, 790], [x1 - 14, 830], [FX - 20, 860], [FX - 20, 1470]], s.G, C.G, 1, 30, 'Circuit hydraulique vert (pompe moteur 1)');
    wire([[x2 + 14, 790], [x2 + 14, 830], [FX + 20, 860], [FX + 20, 1470]], s.Y, C.Y, 1, 30, 'Circuit hydraulique jaune (pompe moteur 2, pompe électrique)');
    wire([[FX + 4, 880], [FX + 4, 1470]], s.B, C.B, 1, 30, 'Circuit hydraulique bleu (pompe électrique, RAT)');
    wire([[FX - 20, 860], [FX - 380, 905]], s.G, C.G, .7, 30); wire([[FX + 20, 860], [FX + 380, 905]], s.Y, C.Y, .7, 30); wire([[FX + 4, 870], [FX - 370, 910]], s.B, C.B, .6, 30); wire([[FX + 4, 870], [FX + 370, 910]], s.B, C.B, .6, 30);
    box(FX, 900, 9, 7, s.ptu, '#ffffff', 'PTU (transfert de puissance vert ↔ jaune)'); box(FX - 40, 840, 14, 20, s.G && !s.gearDn, C.G, 'Train principal gauche (vérin, freins)'); box(FX + 40, 840, 14, 20, s.G && !s.gearDn, C.G, 'Train principal droit'); box(FX, 225, 8, 12, s.G && !s.gearDn, C.G, 'Train avant');
    /* AIR : prélèvements, packs, antigivrage, distribution */
    wire([[x1 + 12, 715], [x1 + 12, 650], [FX - 30, 625], [FX - 16, 610]], s.duct1 || s.ebv1, C.air, 1.6, 35, 'Prélèvement d\'air moteur 1 (conduit chaud)'); wire([[x2 - 12, 715], [x2 - 12, 650], [FX + 30, 625], [FX + 16, 610]], s.duct2 || s.ebv2, C.air, 1.6, 35, 'Prélèvement d\'air moteur 2');
    wire([[FX + 10, 1490], [FX + 12, 640], [FX, 615]], s.apuBl, C.air, 1.4, 35, 'Conduit d\'air APU'); box(FX, 615, 8, 6, s.xb, C.air, 'Vanne de croisement air');
    box(FX - 16, 600, 12, 10, s.pack1, C.cold, 'Pack de climatisation 1'); box(FX + 16, 600, 12, 10, s.pack2, C.cold, 'Pack de climatisation 2');
    g.setLineDash([4, 4]); wire([[FX, 590], [FX, 330]], s.pack1 || s.pack2, C.cold, .9, 30, 'Distribution d\'air frais cabine (avant)'); wire([[FX, 620], [FX, 1300]], s.pack1 || s.pack2, C.cold, .9, 30, 'Distribution d\'air frais cabine (arrière)'); g.setLineDash([]);
    [-1, 1].forEach(function(sd){ wire([[FX + sd * 160, 715], [FX + sd * 400, 870]], s.wai, C.air, 1.1, 40, 'Antigivrage voilure (becs 3 à 5) ' + (sd < 0 ? 'gauche' : 'droit')); });
  }
  /* ---------- canevas, zoom, déplacement ---------- */
  var css = document.createElement('style');
  css.textContent = '#sysat .xr{position:relative;width:100%;height:100%;min-height:340px;background:radial-gradient(ellipse at 50% 40%,#0e1c2e,#03070d 75%);border-radius:8px;overflow:hidden;touch-action:none}' +
    '#sysat .xr canvas{width:100%;height:100%;display:block}#sysat .xr .xb{position:absolute;right:6px;top:6px;display:flex;flex-direction:column;gap:4px;z-index:2}#sysat .xr .xb button{min-width:36px;min-height:34px;font:700 15px Inter,sans-serif}' +
    '#sysat .xr .xi{position:absolute;left:8px;bottom:8px;right:52px;font:12px Inter,sans-serif;color:#e8f2ff;background:rgba(5,10,18,.78);border:1px solid rgba(120,170,230,.4);border-radius:6px;padding:4px 8px;pointer-events:none}' +
    '#sysat .xr .xt{position:absolute;left:8px;top:6px;font:700 11px "Barlow Condensed",sans-serif;letter-spacing:.16em;color:#9fd0ff}' +
    '#sysat .xr .xt{right:50px;line-height:1.2}#sysat .xr .xl{position:absolute;left:8px;top:36px;font:10px Inter,sans-serif;color:#9aa8b8;line-height:1.5}#sysat .xr .xl i{display:inline-block;width:14px;height:3px;margin-right:4px;vertical-align:middle}' +
    '#sysat .xr .xi.idle{opacity:0;transition:opacity 1s}@media (max-width:700px){#sysat .xr .xt{font-size:10px}#sysat .xr .xl{font-size:9px}#sysat .xr .xi{font-size:11px}}#sysat .top .sch.xron{min-height:62vh}#sysat .sch.xron > svg.ac{display:none}#sysat .xr.full{position:fixed;inset:0;z-index:9999;border-radius:0}';
  document.head.appendChild(css);
  function mount(){ var a = A(); if (!a) return null; var sch = a.querySelector('.sch'); if (!sch) return null; var x = sch.querySelector('.xr');
    if (!XR.on) { if (x) x.remove(); sch.classList.remove('xron'); return null; }
    if (!x) { x = document.createElement('div'); x.className = 'xr'; x.innerHTML = '<canvas></canvas><div class="xt">RADIOGRAPHIE · AVION TRANSPARENT</div><div class="xl"><span><i style="background:#ffb020"></i>courant AC</span> <span><i style="background:#7df0ff"></i>DC</span> <span><i style="background:#5fa8ff"></i>données</span><br><span><i style="background:#ff8a2a"></i>carburant</span> <span><i style="background:#3ddc84"></i>hydraulique</span> <span><i style="background:#ff5a3c"></i>air</span></div>' +
        '<div class="xb"><button type="button" data-x="+">＋</button><button type="button" data-x="-">－</button><button type="button" data-x="0">⟲</button><button type="button" data-x="f">⛶</button></div><div class="xi">Touchez une pièce ou un fil pour voir son nom et son état. Zoom : ＋ / －, molette ou deux doigts.</div>';
      sch.prepend(x); sch.classList.add('xron'); setTimeout(function(){ var i = x.querySelector('.xi'); if (i && !XR.hit) i.classList.add('idle'); }, 6000); cv = x.querySelector('canvas'); g = cv.getContext('2d'); bind(x); }
    cv = x.querySelector('canvas'); g = cv.getContext('2d'); return x; }
  function view(){ var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    var k = Math.min(r.width / W, r.height / H) * XR.z * dpr; return { k: k, ox: cv.width / 2 - W / 2 * k + XR.px * dpr, oy: cv.height / 2 - H / 2 * k + XR.py * dpr, dpr: dpr }; }
  function bind(x){ var drag = null, pin = null;
    x.querySelectorAll('[data-x]').forEach(function(b){ b.onclick = function(e){ e.stopPropagation(); var v = b.dataset.x; if (v === '+') XR.z = Math.min(12, XR.z * 1.5); else if (v === '-') XR.z = Math.max(.6, XR.z / 1.5); else if (v === '0') { XR.z = 1; XR.px = XR.py = 0; } else { XR.full = !XR.full; x.classList.toggle('full', XR.full); } }; });
    x.addEventListener('wheel', function(e){ e.preventDefault(); XR.z = Math.max(.6, Math.min(12, XR.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); }, { passive: false });
    x.addEventListener('pointerdown', function(e){ if (e.target.closest('.xb')) return; drag = { x: e.clientX, y: e.clientY, px: XR.px, py: XR.py, moved: false }; try { x.setPointerCapture(e.pointerId); } catch (er) {} });
    x.addEventListener('pointermove', function(e){ if (!drag || pin) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; XR.px = drag.px + dx; XR.py = drag.py + dy; });
    x.addEventListener('pointerup', function(e){ if (drag && !drag.moved) pick(e); drag = null; });
    x.addEventListener('touchstart', function(e){ if (e.touches.length === 2) { pin = { d: dist(e.touches), z: XR.z }; } }, { passive: true });
    x.addEventListener('touchmove', function(e){ if (pin && e.touches.length === 2) { e.preventDefault(); XR.z = Math.max(.6, Math.min(12, pin.z * dist(e.touches) / pin.d)); } }, { passive: false });
    x.addEventListener('touchend', function(e){ if (e.touches.length < 2) pin = null; }); }
  function dist(t){ return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
  function pick(e){ var r = cv.getBoundingClientRect(), v = view(), mx = ((e.clientX - r.left) * v.dpr - v.ox) / v.k, my = ((e.clientY - r.top) * v.dpr - v.oy) / v.k, best = null, bd = 1e9, tol = 10 / (v.k / v.dpr);
    hits.forEach(function(h){ var d; if (h.pts) { d = 1e9; for (var i = 1; i < h.pts.length; i++) d = Math.min(d, segD(mx, my, h.pts[i - 1], h.pts[i])); } else d = Math.max(0, Math.hypot(mx - h.x, my - h.y) - h.r);
      if (d < bd) { bd = d; best = h; } });
    var info = cv.parentNode.querySelector('.xi'); if (best && bd < tol) { XR.hit = best; info.classList.remove('idle'); info.innerHTML = '<b>' + best.n + '</b> — ' + (best.on ? '<span style="color:#7dffb0">en service</span>' : '<span style="color:#9aa4ae">à l\'arrêt</span>'); } }
  function segD(px, py, a, b){ var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l)); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
  function frame(){ try { var sc = window.__PS_SCAN__; XR.on = !!(sc && sc.on) && !!A() && !A().hidden; if (mount() && cv.offsetParent) { var s = st(); if (s) { T = (performance.now() - XR.t0) / 1000; var v = view(); hits = []; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(v.k, 0, 0, v.k, v.ox, v.oy); scene(s); XR.frames++; XR.n = hits.length; } } } catch (e) { err(e); } requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  XR.state = st;
})();`;
