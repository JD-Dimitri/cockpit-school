/**
 * PLANCHE DE BORD 2D RÉALISTE POUR TOUS LES AÉRONEFS (demande de l'auteur, 23/12/2026 13:49 ; COCKPIT2D-01).
 *
 * Partie 1 — équipements du panneau central dessinés autour des écrans (vue « Planche 2D » seulement : en vue 3D, ces
 * équipements sont modélisés dans le poste et la planche ne sert que de source aux écrans) :
 *  - Airbus A320 / A330 / A350 : instrument de secours intégré (ISIS) et horloge à gauche de l'ECAM ; à droite, panneau
 *    LDG GEAR (3 triangles verts / UNLK rouge), levier de train, AUTO/BRK LO · MED · MAX et indicateur triple
 *    ACCU / BRAKES [RÉFÉRENCÉ : liste des éléments du panneau central A320, FlyByWire A32NX, docs.flybywiresim.com ; positions ESTIMÉES].
 *  - Boeing 777 : afficheur de secours ISFD à gauche de l'EICAS ; levier de train et ses voyants à droite ; sélecteur
 *    d'autofreinage RTO · OFF · DISARM · 1 · 2 · 3 · 4 · MAX AUTO ; horloges extérieures des deux pilotes
 *    [RÉFÉRENCÉ : EICAS sur l'afficheur central haut, MFD en bas (manuels d'exploitation publics) ; positions ESTIMÉES].
 *  - Learjet 60 : levier de train et voyants à droite de l'afficheur moteur.
 *  - voyants MASTER WARN (rouge) / MASTER CAUT (ambre) sur l'auvent de chaque pilote pour les avions à écrans, allumés d'après
 *    l'état des alarmes du simulateur.
 * Partie 2 — Boeing 777 : écran primaire au format Boeing (annonces de mode en trois cases vertes, rose de cap en arc
 *    au lieu de la bande Airbus) et écran inférieur au format Boeing (page moteur secondaire N2 / FF / huile / vibrations)
 *    au lieu de la page roues Airbus. Ces deux écrans servent aussi au poste 3D.
 * États : train S.gear, autofreinage SYS.abrk, frein S.brake, alarmes S320.mw / S320.mc, heure simMs ; valeurs moteur
 *    d'après engData() [SIMULÉ].
 */
export const PLANCHE2D_EXT = String.raw`(function(){
  if (window.__PS_P2D__ || typeof drawCockpit !== 'function' || typeof CK === 'undefined') return;
  var R = window.__PS_P2D__ = { on: true, frames: 0, err: '' };
  function pa(){ return typeof ACK !== 'undefined' ? ACK : ''; }
  function airbus(){ return ['a320', 'a330', 'a350'].indexOf(pa()) >= 0; }
  function deux(){ return airbus() || pa() === 'b777' || pa() === 'lj60'; }
  function vue2d(){ try { return !(window.P3D && P3D.on); } catch (e) { return true; } }
  function sous(){ try { return typeof hasPower !== 'function' || hasPower(); } catch (e) { return true; } }
  function nuit(){ try { return SKY.u.night.value > 0.5; } catch (e) { return false; } }
  function rr(g, x, y, w, h, r){ w = Math.max(0, w); h = Math.max(0, h); r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function T(g, s, x, y, c, sz, al, f){ g.fillStyle = c; g.font = (f || '600 ') + sz + 'px "JetBrains Mono",monospace'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
  function boitier(g, x, y, w, h){ g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 4; g.shadowOffsetY = 1.5;
    var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#3b3f44'); gr.addColorStop(1, '#202326'); g.fillStyle = gr; rr(g, x, y, w, h, 3); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; rr(g, x + 0.5, y + 0.5, w - 1, h - 1, 3); g.stroke(); }
  function voyant(g, x, y, w, h, txt, on, col){ g.fillStyle = on ? col : '#1b1d1f'; rr(g, x, y, w, h, 2); g.fill(); g.strokeStyle = '#0b0c0d'; g.lineWidth = 1; g.stroke();
    if (on) { g.save(); g.shadowColor = col; g.shadowBlur = 6; g.fillStyle = col; rr(g, x, y, w, h, 2); g.fill(); g.restore(); }
    var l = txt.split('\n'); l.forEach(function(t, i){ T(g, t, x + w / 2, y + h * (l.length === 1 ? 0.5 : 0.3 + i * 0.42), on ? '#1a0d00' : '#5b5f63', Math.max(5.5, Math.min(h * (l.length === 1 ? 0.55 : 0.36), w / (t.length * 0.62))), 'center', '700 '); }); }
  function heure(){ try { var d = new Date(typeof simMs === 'number' ? simMs : Date.now()); return ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2); } catch (e) { return '--:--'; } }
  function horloge(g, cx, cy, r){ boitier(g, cx - r * 1.15, cy - r * 1.15, r * 2.3, r * 2.5);
    g.fillStyle = '#060606'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = '#6d7276'; g.lineWidth = 1.2; g.stroke();
    for (var i = 0; i < 60; i += 5) { var a = i / 60 * Math.PI * 2; g.strokeStyle = '#d9dee2'; g.lineWidth = i % 15 ? 0.8 : 1.6; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * 0.82, cy - Math.cos(a) * r * 0.82); g.lineTo(cx + Math.sin(a) * r * 0.95, cy - Math.cos(a) * r * 0.95); g.stroke(); }
    var s = (typeof simMs === 'number' ? simMs : Date.now()) / 1000 % 60, a2 = s / 60 * Math.PI * 2; g.strokeStyle = '#f2f4f6'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a2) * r * 0.8, cy - Math.cos(a2) * r * 0.8); g.stroke();
    g.fillStyle = '#0a0a0a'; g.fillRect(cx - r * 0.62, cy + r * 0.12, r * 1.24, r * 0.42); T(g, sous() ? heure() : '', cx, cy + r * 0.33, '#ffa21a', r * 0.32, 'center', '700 ');
    T(g, 'UTC', cx, cy - r * 0.32, '#9aa3ab', r * 0.22, 'center', '600 '); T(g, 'CHR · ET', cx, cy + r * 1.22, '#9aa3ab', Math.max(6, r * 0.2), 'center', '600 '); }
  /* afficheur de secours : horizon + bandes vitesse / altitude */
  function secours(g, x, y, w, h, nom){ boitier(g, x - 3, y - 3, w + 6, h + 14); g.fillStyle = '#000'; g.fillRect(x, y, w, h);
    T(g, nom, x + w / 2, y + h + 6, '#9aa3ab', Math.max(6, w * 0.085), 'center', '600 ');
    var bat = true; try { bat = (typeof SYS === 'undefined') || SYS.bat1 !== false || sous(); } catch (e) {}
    if (!bat) return; var ad = airdata(), cx = x + w / 2, cy = y + h * 0.5;
    /* 25/12/2026 : horizon avec échelles de tangage et d'inclinaison, rubans de vitesse et d'altitude (avant : deux nombres sans échelle) */
    var hx = x + w * 0.23, hw = w * 0.52, hy = y + h * 0.1, hh = h * 0.8, dg = hh / 44, fs = Math.max(5, w * 0.06), roll = (ad.bank || 0) * Math.PI / 180, off = (ad.pitch || 0) * dg; cx = hx + hw / 2;
    g.save(); g.beginPath(); g.rect(hx, hy, hw, hh); g.clip(); g.translate(cx, cy); g.rotate(-roll); g.fillStyle = '#1d7fd6'; g.fillRect(-w, -3 * h + off, 2 * w, 3 * h); g.fillStyle = '#8a5230'; g.fillRect(-w, off, 2 * w, 3 * h);
    g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(-w, off); g.lineTo(w, off); for (var p = -30; p <= 30; p += 5) { if (!p) continue; var l = p % 10 ? hw * 0.08 : hw * 0.16, yy = off - p * dg; g.moveTo(-l, yy); g.lineTo(l, yy); } g.stroke(); [-20, -10, 10, 20].forEach(function(p){ T(g, String(Math.abs(p)), hw * 0.25, off - p * dg, '#fff', fs * 0.8, 'center', '600 '); }); g.restore();
    var R = hh * 0.42; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); [-60, -45, -30, -20, -10, 10, 20, 30, 45, 60].forEach(function(d){ var a = d * Math.PI / 180, q = d % 30 ? 1.06 : 1.12; g.moveTo(cx + Math.sin(a) * R, cy - Math.cos(a) * R); g.lineTo(cx + Math.sin(a) * R * q, cy - Math.cos(a) * R * q); }); g.stroke();
    var tri = function(a, r1, r2){ g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(0, -r1); g.lineTo(-w * 0.018, -r2); g.lineTo(w * 0.018, -r2); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore(); }; tri(0, R, R * 1.12); tri(-roll, R * 0.98, R * 0.86);
    g.fillStyle = '#000'; g.strokeStyle = '#fff'; g.lineWidth = 1.2; [[-0.36, -0.12], [0.12, 0.36]].forEach(function(s){ g.fillRect(cx + s[0] * hw, cy - 1.5, (s[1] - s[0]) * hw, 3); g.strokeRect(cx + s[0] * hw, cy - 1.5, (s[1] - s[0]) * hw, 3); }); g.fillRect(cx - 1.5, cy - 1.5, 3, 3); g.strokeRect(cx - 1.5, cy - 1.5, 3, 3);
    var ruban = function(rx, rw, val, pas, gr, vis, gau, fmt){ g.save(); g.beginPath(); g.rect(rx, hy, rw, hh); g.clip(); g.fillStyle = '#3a3b3d'; g.fillRect(rx, hy, rw, hh); var k = hh / vis, v0 = Math.floor((val - vis / 2) / pas) * pas; g.strokeStyle = '#fff'; g.lineWidth = 0.9; for (var v = v0; v <= val + vis / 2 + pas; v += pas) { if (gau && v < 0) continue; var ty = cy - (v - val) * k, tx = gau ? rx + rw : rx; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + (gau ? -1 : 1) * rw * 0.13, ty); g.stroke(); if (v % gr === 0) T(g, String(v), gau ? rx + rw * 0.8 : rx + rw * 0.18, ty, '#fff', fs * 0.82, gau ? 'right' : 'left', '600 '); } g.restore();
      g.fillStyle = '#000'; g.strokeStyle = '#fff'; g.lineWidth = 1; var bh = fs * 1.7; g.fillRect(rx + 0.5, cy - bh / 2, rw - 1, bh); g.strokeRect(rx + 0.5, cy - bh / 2, rw - 1, bh); T(g, fmt, rx + rw / 2, cy, '#fff', fs, 'center', '700 '); };
    var kt = Math.max(0, ad.cas), al = ad.alt; ruban(x, w * 0.22, kt < 30 ? 30 : kt, 10, 20, 90, true, kt < 30 ? '30' : String(Math.round(kt))); ruban(x + w * 0.76, w * 0.24, al, 100, 200, 900, false, String(Math.round(al / 10) * 10));
    var std = !!(SYS.baroStdL), q = SYS.baroL || 1013; T(g, std ? 'STD' : q + ' HPA', x + w * 0.88, y + h * 0.05, '#3ddc84', fs * 0.9, 'center', '700 '); }
  function train(g, x, y, w, h, boe){ boitier(g, x, y, w, h); var bas = !!S.gear, mvt = false;
    T(g, boe ? 'GEAR' : 'LDG GEAR', x + w / 2, y + h * 0.07, '#d9dee2', Math.max(6, w * 0.1), 'center', '600 ');
    [[0.5, 0.18], [0.24, 0.32], [0.76, 0.32]].forEach(function(p){ var px = x + w * p[0], py = y + h * p[1], s = w * 0.11;
      if (boe) voyant(g, px - s, py - s * 0.55, s * 2, s * 1.1, 'DN', bas && sous(), '#3ddc84');
      else { g.fillStyle = bas && sous() ? '#3ddc84' : '#123a22'; g.beginPath(); g.moveTo(px, py + s); g.lineTo(px - s, py - s * 0.6); g.lineTo(px + s, py - s * 0.6); g.closePath(); g.fill();
        if (bas && sous()) { g.save(); g.shadowColor = '#3ddc84'; g.shadowBlur = 6; g.fill(); g.restore(); } } });
    /* levier : gousset, glissière, roue au bout du levier (forme réglementaire) */
    var lx = x + w * 0.5, ly0 = y + h * 0.46, ly1 = y + h * 0.95; g.fillStyle = '#0d0e0f'; rr(g, lx - w * 0.07, ly0, w * 0.14, ly1 - ly0, 3); g.fill();
    T(g, 'UP', lx + w * 0.26, ly0 + h * 0.04, '#d9dee2', Math.max(5.5, w * 0.085)); T(g, 'DN', lx + w * 0.26, ly1 - h * 0.04, '#d9dee2', Math.max(5.5, w * 0.085));
    var ky = bas ? ly1 - h * 0.06 : ly0 + h * 0.06; g.strokeStyle = '#c8ced4'; g.lineWidth = Math.max(2, w * 0.05); g.beginPath(); g.moveTo(lx, (ly0 + ly1) / 2); g.lineTo(lx, ky); g.stroke();
    var gr = g.createRadialGradient(lx - 2, ky - 2, 0, lx, ky, w * 0.14); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#8d949a'); g.fillStyle = gr; g.beginPath(); g.ellipse(lx, ky, w * 0.15, w * 0.09, 0, 0, 7); g.fill(); g.strokeStyle = '#3a3d40'; g.lineWidth = 1; g.stroke(); }
  function autofreinA(g, x, y, w, h){ boitier(g, x, y, w, h); T(g, 'AUTO/BRK', x + w / 2, y + h * 0.13, '#d9dee2', Math.max(6, w * 0.1), 'center', '600 ');
    var ab = (typeof SYS !== 'undefined' && SYS.abrk) || 'OFF'; ['LO', 'MED', 'MAX'].forEach(function(k, i){ var bw = w * 0.27, bx = x + w * 0.06 + i * (bw + w * 0.04), by = y + h * 0.3;
      g.fillStyle = '#121314'; rr(g, bx, by, bw, h * 0.58, 2); g.fill(); T(g, k, bx + bw / 2, by + h * 0.18, '#d9dee2', Math.max(5.5, bw * 0.3), 'center', '700 ');
      voyant(g, bx + bw * 0.12, by + h * 0.32, bw * 0.76, h * 0.2, 'ON', ab === k && sous(), '#3ddc84'); }); }
  function triple(g, x, y, w, h){ boitier(g, x, y, w, h); g.fillStyle = '#0b0b0b'; g.beginPath(); g.arc(x + w / 2, y + h * 0.55, Math.min(w, h) * 0.42, 0, 7); g.fill();
    var cx = x + w / 2, cy = y + h * 0.6, r = Math.min(w, h) * 0.36, park = !!S.brake, v = sous() ? 3000 : 3000;
    function ag(val, max, a0, a1, xx, yy, rr2){ var a = a0 + (Math.min(val, max) / max) * (a1 - a0); g.strokeStyle = '#f2f4f6'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + Math.cos(a) * rr2, yy + Math.sin(a) * rr2); g.stroke(); }
    ag(v, 4000, Math.PI * 1.15, Math.PI * 1.85, cx, cy - r * 0.15, r * 0.75);
    ag(park ? 2000 : 0, 3000, Math.PI * 0.95, Math.PI * 0.55, cx - r * 0.1, cy + r * 0.25, r * 0.65); ag(park ? 2000 : 0, 3000, Math.PI * 0.05, Math.PI * 0.45, cx + r * 0.1, cy + r * 0.25, r * 0.65);
    T(g, 'ACCU', cx, cy - r * 0.62, '#9aa3ab', Math.max(5, w * 0.09)); T(g, 'BRAKES', cx, cy + r * 0.72, '#9aa3ab', Math.max(5, w * 0.09)); T(g, 'L      R', cx, cy + r * 0.42, '#9aa3ab', Math.max(5, w * 0.08)); }
  function autofreinB(g, cx, cy, r){ boitier(g, cx - r * 1.5, cy - r * 1.35, r * 3, r * 2.85); var pos = ['RTO', 'OFF', 'DISARM', '1', '2', '3', '4', 'MAX AUTO'];
    var ab = (typeof SYS !== 'undefined' && SYS.abrk) || 'OFF', i0 = ab === 'LO' ? 3 : ab === 'MED' ? 5 : ab === 'MAX' ? 7 : 1;
    pos.forEach(function(t, i){ var a = (-150 + i * 300 / 7) * Math.PI / 180; T(g, t, cx + Math.sin(a) * r * 1.08, cy - Math.cos(a) * r * 1.0, i === i0 ? '#f2f4f6' : '#8f979d', Math.max(5, r * 0.26), 'center', '600 '); });
    var gr = g.createRadialGradient(cx - r * 0.2, cy - r * 0.2, 0, cx, cy, r * 0.62); gr.addColorStop(0, '#5a5f64'); gr.addColorStop(1, '#151719'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r * 0.6, 0, 7); g.fill();
    var a = (-150 + i0 * 300 / 7) * Math.PI / 180; g.strokeStyle = '#f2f4f6'; g.lineWidth = Math.max(2, r * 0.12); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * r * 0.56, cy - Math.cos(a) * r * 0.56); g.stroke();
    T(g, 'AUTOBRAKE', cx, cy + r * 1.3, '#9aa3ab', Math.max(5.5, r * 0.25), 'center', '600 '); }
  function auvent(g, W, H, xs){ var hh = Math.max(8, H * 0.04), mw = false, mc = false; try { mw = !!(S320 && S320.mw); mc = !!(S320 && S320.mc); } catch (e) {}
    var cl = (Date.now() % 800) < 500; xs.forEach(function(x){ var w = Math.min(46, Math.max(30, W * 0.03)); voyant(g, x, H * 0.004, w, hh, 'MASTER\nWARN', mw && cl, '#ff3b30'); voyant(g, x + w + 4, H * 0.004, w, hh, 'MASTER\nCAUT', mc, '#ffa21a'); }); }
  function equipements(){ var g = CK.g, W = CK.w, H = CK.h; if (!g || !W || !H || H < 90 || W < 300) return; /* planche hors écran ou trop basse : rien (rayons négatifs sinon) */
    if (!deux()) return;
    if (pa() === 'a350') { a350Planche(); return; }
    var s = Math.min(H * 0.66, W / 5.7), gap = (W - 5 * s) / 6, y0 = H * 0.08, X = function(i){ return gap + i * (s + gap); };
    var sc = Math.min(s, (H - y0 - 10) / 2), mg = (s - sc) / 2;
    var gx = X(1) + s + 4, gw = gap + (pa() === 'lj60' ? 0 : mg) - 8, dx = X(2) + s - (pa() === 'lj60' ? 0 : mg) + 4, dw = gw;
    if (gw < 26) return;
    if (airbus()) {
      var is = Math.min(gw, sc * 0.95); secours(g, gx + (gw - is) / 2, y0 + 2, is, is * 0.92, 'ISIS');
      var rc = Math.min(gw * 0.36, (H - (y0 + is + 22)) * 0.36); if (rc > 9) horloge(g, gx + gw / 2, y0 + is + 18 + rc * 1.1, rc);
      var th = Math.min(sc * 1.05, H * 0.5); train(g, dx, y0 + 2, dw, th, false);
      var ah = Math.min(H * 0.17, dw * 0.5); autofreinA(g, dx, y0 + th + 6, dw, ah);
      var tt = H - (y0 + th + ah + 12) - 4; if (tt > 22) triple(g, dx + (dw - Math.min(dw, tt * 1.15)) / 2, y0 + th + ah + 10, Math.min(dw, tt * 1.15), tt);
      auvent(g, W, H, [X(0) + s * 0.04, X(4) + s * 0.96 - 2 * Math.min(46, Math.max(30, W * 0.03)) - 4]);
    } else if (pa() === 'b777') {
      var is2 = Math.min(gw, sc * 0.95); secours(g, gx + (gw - is2) / 2, y0 + 2, is2, is2 * 0.92, 'ISFD');
      var th2 = Math.min(sc * 1.05, H * 0.5); train(g, dx, y0 + 2, dw, th2, true);
      var ra = Math.min(dw * 0.3, (H - (y0 + th2 + 14)) * 0.32); if (ra > 8) autofreinB(g, dx + dw / 2, y0 + th2 + 10 + ra * 1.35, ra);
      var rc2 = Math.min(gap * 0.36, H * 0.1); if (rc2 > 9) { horloge(g, X(0) / 2, y0 + rc2 * 1.4, rc2); horloge(g, X(4) + s + gap / 2, y0 + rc2 * 1.4, rc2); }
      auvent(g, W, H, [X(0) + s * 0.04, X(4) + s * 0.96 - 2 * Math.min(46, Math.max(30, W * 0.03)) - 4]);
    } else {
      train(g, dx + 2, y0 + 2, Math.min(dw, 70), Math.min(H * 0.55, s * 0.9), true);
      auvent(g, W, H, [X(0) + s * 0.04, X(4) + s * 0.96 - 2 * Math.min(46, Math.max(30, W * 0.03)) - 4]);
    } }

  /* ---------- A350 : six grands écrans (23/12 → 24/12/2026) ----------
     [RÉFÉRENCÉ] cinq écrans côte à côte d'une paroi à l'autre, le sixième sous l'écran central au-dessus du pylône (Flight Global,
     essai en vol A350, 2014) ; écrans extérieurs avec la zone OIS (Leeham News, 2015) ; zone basse de l'ND = affichage vertical VD.
     [ESTIMÉ] partage exact des zones à l'intérieur des écrans. Dessiné en vue « Planche 2D » seulement : en 3D, les écrans du poste
     restent alimentés par la planche commune. */
  function lay350(W, H){ var y0 = H * 0.075, gap = W * 0.012, hr = H * 0.56, wd = Math.min((W - 6 * gap) / 5, hr * 1.45), tot = 5 * wd + 4 * gap, x0 = (W - tot) / 2;
    var X = function(i){ return x0 + i * (wd + gap); }, hn = hr * 0.72, sy = y0 + hr + 6;
    return { y0: y0, hr: hr, wd: wd, X: X, hn: hn, sd: [X(2), sy, wd, H - sy - 22],
      pfd: [X(0) + wd - hr, y0, hr, hr], ois: [X(0), y0, wd - hr - 3, hr], nd: [X(1), y0, wd, hn], vd: [X(1), y0 + hn + 3, wd, hr - hn - 3],
      ewd: [X(2), y0, wd, hr], nd2: [X(3), y0, wd, hn], vd2: [X(3), y0 + hn + 3, wd, hr - hn - 3], pfd2: [X(4), y0, hr, hr], ois2: [X(4) + hr + 3, y0, wd - hr - 3, hr] }; }
  function ois(g, r, cote){ var x = r[0], y = r[1], w = r[2], h = r[3]; screen(g, x, y, w, h); if (!sous()) return;
    T(g, 'OIS', x + w / 2, y + h * 0.07, '#3fd0ff', Math.max(7, w * 0.13), 'center', '700 ');
    ['FLT OPS', 'T.O PERF', 'LDG PERF', 'W&B', 'eLOGBOOK', 'DOCS'].forEach(function(t, i){ var yy = y + h * (0.2 + i * 0.12);
      g.strokeStyle = '#3d4650'; g.lineWidth = 1; g.strokeRect(x + w * 0.08, yy - h * 0.045, w * 0.84, h * 0.09); T(g, t, x + w / 2, yy, '#dfe6ea', Math.max(5.5, Math.min(w * 0.11, h * 0.045)), 'center', '600 '); });
    T(g, cote, x + w / 2, y + h * 0.95, '#6b7680', Math.max(5, w * 0.09), 'center'); }
  function vdisp(g, r, ad){ var x = r[0], y = r[1], w = r[2], h = r[3]; screen(g, x, y, w, h); if (!sous()) return;
    var top = 45000, alt = Math.max(0, ad.alt || 0), tgt = (typeof AP !== 'undefined' && AP.alt) ? AP.alt : 0;
    var Y = function(a){ return y + h * 0.88 - (a / top) * h * 0.75; };
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 4, y + h * 0.9); g.lineTo(x + w - 4, y + h * 0.9); g.stroke();
    if (tgt > 0) { g.setLineDash([5, 4]); g.strokeStyle = '#ff5ad1'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + w * 0.15, Y(tgt)); g.lineTo(x + w - 6, Y(tgt)); g.stroke(); g.setLineDash([]); }
    g.fillStyle = '#ffe14a'; var ax = x + w * 0.15, ay = Y(alt); g.beginPath(); g.moveTo(ax + 9, ay); g.lineTo(ax - 4, ay - 4); g.lineTo(ax - 4, ay + 4); g.closePath(); g.fill();
    T(g, 'VD', x + 10, y + h * 0.16, '#3fd0ff', Math.max(6, h * 0.18), 'left', '700 '); T(g, String(Math.round(alt / 100) * 100), x + w * 0.15, ay - h * 0.18, '#3ddc84', Math.max(6, h * 0.17), 'center');
    T(g, '[SIMULÉ]', x + w - 6, y + h * 0.16, '#5b5f63', Math.max(5, h * 0.13), 'right'); }
  /* le dessin dans le canevas à part ne doit pas laisser de zones d'écran fantômes dans la planche (rendu2d) */
  function R2save(){ try { return window.__PS_R2D__ && __PS_R2D__.rects ? __PS_R2D__.rects.length : -1; } catch (e) { return -1; } }
  function R2rest(n){ try { if (n >= 0) __PS_R2D__.rects.length = n; } catch (e) {} }
  function a350Planche(){ var g = CK.g, W = CK.w, H = CK.h; if (H < 90 || W < 300) return; var ad = airdata(), L = lay350(W, H), n = nuit();
    var pan = '#525d68', grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#1a1d20'); grd.addColorStop(0.07, n ? '#15181b' : pan); grd.addColorStop(1, n ? '#0c0e10' : pan); g.fillStyle = grd; g.fillRect(0, 0, W, H);
    var flag = false; try { flag = SYS.ir1 === 'OFF' || !irOK() || !hasPower(); } catch (e) {}
    var P = L.pfd; drawPFD(g, P[0], P[1], P[2], P[3], ad, 'airbus', flag); ois(g, L.ois, 'CDB');
    drawND(g, L.nd[0], L.nd[1], L.nd[2], L.nd[3], ad, 'airbus'); vdisp(g, L.vd, ad);
    drawEWD(g, L.ewd[0], L.ewd[1], L.ewd[2], L.ewd[3]); if (L.sd[3] > 30) { /* écran inférieur : dessiné à sa taille dans un canevas à part puis réduit dans la place disponible (dessiné directement trop bas, ses cadrans avaient des rayons négatifs) */
      var oc = R.oc || (R.oc = document.createElement('canvas')), ow = 240, oh = 170, dp = 2; if (oc.width !== ow * dp) { oc.width = ow * dp; oc.height = oh * dp; }
      var og = oc.getContext('2d'); og.setTransform(dp, 0, 0, dp, 0, 0); og.clearRect(0, 0, ow, oh); var sav = R2save(); drawSD(og, 6, 6, ow - 12, oh - 12); R2rest(sav);
      var k = Math.min(L.sd[2] / ow, L.sd[3] / oh), dw = ow * k, dh = oh * k; g.drawImage(oc, L.sd[0] + (L.sd[2] - dw) / 2, L.sd[1], dw, dh); }
    drawND(g, L.nd2[0], L.nd2[1], L.nd2[2], L.nd2[3], ad, 'airbus'); vdisp(g, L.vd2, ad);
    P = L.pfd2; drawPFD(g, P[0], P[1], P[2], P[3], ad, 'airbus', false); ois(g, L.ois2, 'OPL');
    var lx = L.sd[0] + L.sd[2] + 10, lw = Math.min(70, L.X(3) + L.wd - lx - 4); if (lw > 30) train(g, lx, L.sd[1], lw, Math.min(L.sd[3], 110), false);
    T(g, 'COMMANDANT DE BORD', L.X(0) + L.wd / 2, H - 8, '#c9d2da', 10, 'center', '600 '); T(g, 'COPILOTE', L.X(4) + L.wd / 2, H - 8, '#c9d2da', 10, 'center', '600 ');
    g.fillStyle = '#0e1012'; g.fillRect(0, 0, W, H * 0.045); auvent(g, W, H, [L.X(0) + 4, L.X(4) + L.wd - 2 * Math.min(46, Math.max(30, W * 0.03)) - 8]); }
  R.lay350 = lay350;
  var zr0 = window.__PS_ZR__;
  window.__PS_ZR__ = function(W, H){ if (pa() === 'a350' && vue2d()) { var L = lay350(W, H); return [['pfd'].concat(L.pfd), ['nd'].concat(L.nd), ['ewd'].concat(L.ewd), ['sd'].concat(L.sd), ['nd2'].concat(L.nd2), ['pfd2'].concat(L.pfd2)]; } return zr0 ? zr0(W, H) : null; };
  if (typeof PT !== 'undefined' && PT.scrRect) { var sr0 = PT.scrRect; PT.scrRect = function(k){ if (pa() === 'a350' && vue2d() && view === 'ck') { var cv = document.getElementById('ckc'); if (cv) { var r = cv.getBoundingClientRect(); if (r.height >= 20) { var L = lay350(r.width, r.height), q = L[k === 'pfd' ? 'pfd' : k === 'nd' ? 'nd' : k === 'ewd' ? 'ewd' : k === 'sd' ? 'sd' : '']; if (q) return { left: r.left + q[0], top: r.top + q[1], width: q[2], height: q[3] }; } } } return sr0.apply(this, arguments); }; }
  var _dc = drawCockpit;
  drawCockpit = function(){ var r = _dc.apply(this, arguments); try { if (R.on && vue2d() && typeof view !== 'undefined' && view === 'ck') { equipements(); R.frames++; } } catch (e) { R.err = String(e); } return r; };

  /* ---------- Boeing 777 : écran primaire et écran inférieur au format Boeing ---------- */
  if (typeof drawPFD === 'function') { var pfd0 = drawPFD; drawPFD = function(g, x, y, w, h, ad, style, flag){
    if (pa() !== 'b777') return pfd0.apply(this, arguments);
    var r = pfd0.call(this, g, x, y, w, h, ad, 'collins', flag);
    try { if (!sous()) return r;
      /* annonces de mode : trois cases (poussée · latéral · vertical), état du pilote automatique au centre */
      g.fillStyle = '#000'; g.fillRect(x + 1, y + 1, w - 2, h * 0.115);
      var lat = AP.on ? (AP.appr ? 'LOC' : (AP.lat === 'NAV' ? 'LNAV' : 'HDG SEL')) : '', ver = AP.on ? (AP.appr ? 'G/S' : (Math.abs(AP.alt * FT - S.alt) < 30 ? 'ALT' : 'V/S')) : '';
      var thr = AP.ath ? 'SPD' : (S.thr > 0.95 && S.onGround ? 'THR REF' : '');
      [thr, lat, ver].forEach(function(t, i){ var cx = x + w * (0.2 + i * 0.3); T(g, t, cx, y + h * 0.04, '#3ddc84', h * 0.042, 'center', '700 '); if (i) { g.strokeStyle = '#6d7276'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + w * (0.05 + i * 0.3), y + 2); g.lineTo(x + w * (0.05 + i * 0.3), y + h * 0.075); g.stroke(); } });
      T(g, AP.on ? 'A/P' : (S.onGround ? '' : 'FD'), x + w * 0.5, y + h * 0.093, '#3ddc84', h * 0.04, 'center', '700 ');
      /* rose de cap en arc (au lieu de la bande) */
      var cx = x + w * 0.46, by = y + h * 0.82; g.fillStyle = '#000'; g.fillRect(x + w * 0.18, by - h * 0.02, w * 0.56, h * 0.18);
      var rad = w * 0.36, ccy = by + rad * 0.93; g.save(); g.beginPath(); g.rect(x + w * 0.18, by - h * 0.02, w * 0.56, h * 0.18); g.clip();
      g.fillStyle = '#3a3936'; g.beginPath(); g.arc(cx, ccy, rad, 0, 7); g.fill();
      for (var d = -60; d <= 60; d += 5) { var hd = Math.round(ad.hdg / 5) * 5 + d, a = (hd - ad.hdg) * Math.PI / 180; if (Math.abs(a) > 1.1) continue;
        var l = hd % 10 ? rad * 0.05 : rad * 0.09; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx + Math.sin(a) * rad, ccy - Math.cos(a) * rad); g.lineTo(cx + Math.sin(a) * (rad - l), ccy - Math.cos(a) * (rad - l)); g.stroke();
        if (hd % 30 === 0) { var n = ((hd % 360) + 360) % 360 / 10; T(g, String(n), cx + Math.sin(a) * (rad - rad * 0.2), ccy - Math.cos(a) * (rad - rad * 0.2), '#fff', h * 0.036, 'center'); } }
      g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx, by - h * 0.005); g.lineTo(cx - 5, by - h * 0.035); g.lineTo(cx + 5, by - h * 0.035); g.closePath(); g.fill();
      T(g, ('00' + Math.round(((ad.hdg % 360) + 360) % 360)).slice(-3) + ' H MAG', cx, y + h * 0.965, '#3ddc84', h * 0.036, 'center', '700 ');
    } catch (e) { R.err = String(e); } return r; }; }
  if (typeof drawSD === 'function') { var sd0 = drawSD; drawSD = function(g, x, y, w, h){
    if (pa() !== 'b777') return sd0.apply(this, arguments);
    screen(g, x, y, w, h); if (!sous()) return;
    try { var e = engData() || {}, C = '#f2f4f6', CY = '#3fd0ff', run = function(i){ return !!(S.eng && S.eng[i]); };
      T(g, 'ENGINE', x + w * 0.5, y + h * 0.06, C, h * 0.045, 'center', '700 ');
      var DF = function(n, i, b, m){ return window.__PS_DEF__ ? __PS_DEF__.val(n, i, b, m) : b; }, lig = [['N2', function(i){ return run(i) ? (e.n2 || 0).toFixed(1) : '0.0'; }, '%'],
                 ['FF', function(i){ return run(i) ? ((e.ff || 0) / 1000).toFixed(1) : '0.0'; }, 'KG/H ×1000'],
                 ['OIL PRESS', function(i){ return run(i) ? String(Math.round(DF('oilP', i, 40 + S.thr * 45))) : '0'; }, 'PSI'],
                 ['OIL TEMP', function(i){ return run(i) ? String(Math.round(DF('oilT', i, 80 + S.thr * 45, 172))) : String(Math.round(15)); }, '°C'],
                 ['OIL QTY', function(i){ return String(Math.round(DF('oilQ', i, 19))); }, 'QT'],
                 ['VIB', function(i){ return run(i) ? DF('vib', i, 0.3 + S.thr * 0.6).toFixed(1) : '0.0'; }, 'N1']];
      lig.forEach(function(l, k){ var yy = y + h * (0.17 + k * 0.135); T(g, l[0], x + w * 0.5, yy, CY, h * 0.038, 'center', '600 ');
        [0, 1].forEach(function(i){ var bx = x + w * (i ? 0.66 : 0.08), bw = w * 0.26; g.strokeStyle = '#f2f4f6'; g.lineWidth = 1; g.strokeRect(bx, yy - h * 0.04, bw, h * 0.08); T(g, l[1](i), bx + bw - 4, yy, window.__PS_DEF__ && { 'OIL PRESS': 1, 'OIL TEMP': 1, 'OIL QTY': 1, VIB: 1 }[l[0]] ? __PS_DEF__.col({ 'OIL PRESS': 'oilP', 'OIL TEMP': 'oilT', 'OIL QTY': 'oilQ', VIB: 'vib' }[l[0]], i, C) : C, h * 0.05, 'right', '700 '); });
        T(g, l[2], x + w * 0.5, yy + h * 0.045, '#8f979d', h * 0.026, 'center'); });
      T(g, '[SIMULÉ]', x + w * 0.5, y + h * 0.97, '#5b5f63', h * 0.028, 'center');
    } catch (e2) { R.err = String(e2); } }; }
})();`;
