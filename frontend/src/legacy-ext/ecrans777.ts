/** ÉCRANS DU BOEING 777 (auteur, 25/12/2026 11:08, cadres jaunes : « les écrans sont-ils conformes ? »).
 *
 *  Réponse au contrôle : la disposition l'était (PFD, ND, ISFD à gauche de l'EICAS, train à droite, ND, PFD), le contenu de l'ND et de l'ISFD ne l'était pas.
 *  L'ND du 777 était celui d'un Airbus : route verte, maquette jaune, carte orientée au cap, destination à la place du prochain point, vitesses négatives au repoussage.
 *
 *  ND Boeing, mode MAP [RÉFÉRENCÉ pour les symboles et couleurs : description publique des écrans du 777 ; ESTIMÉ pour les proportions] :
 *   - carte orientée à la ROUTE (TRK … MAG encadré en haut), pointeur de cap blanc, sélecteur de cap magenta ;
 *   - GS et TAS en haut à gauche (TAS masquée sous 100 kt), vent dessous ; en haut à droite le prochain point (magenta), son heure estimée et sa distance ;
 *   - route active magenta, point actif magenta, points suivants blancs (étoile à quatre branches), avion : triangle blanc ; arcs de distance blancs.
 *  L'ISFD (planche2d.ts) reçoit l'échelle de tangage, l'échelle d'inclinaison et les rubans de vitesse et d'altitude. */
export const ECRANS777_EXT = String.raw`(function(){
if (window.__PS_E777__ || typeof drawND320 !== 'function') return;
var E7 = window.__PS_E777__ = { err: '', n: 0 }, MAG = '#ff4ff0', BL = '#ffffff', VE = '#2bff6a';
/* vitesse sol : toujours positive à l'écran, aussi au repoussage (elle était affichée « -3 ») */
if (typeof airdata === 'function') { var _ad = airdata; airdata = function(){ var d = _ad.apply(this, arguments); if (d && d.gs < 0) d.gs = -d.gs; return d; }; }
function etoile(g, x, y, r){ g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * 0.34 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.stroke(); }
function nd(g, x, y, w, h, ad, side){ screen(g, x, y, w, h); if (!hasPower()) return; if (!irOK()) { txt(g, 'MAP', x + w / 2, y + h * 0.47, '#ffa21a', h * 0.06, 'center', '700 '); return; }
  var mode = SYS['ndMode' + side] || 'ARC', rng = SYS['ndRng' + side] || 40, plan = mode === 'PLAN', rose = mode.indexOf('ROSE') === 0, lent = ad.gs < 5, trk = lent ? ad.hdg : ad.trk, up = plan ? 0 : trk;
  var cx = x + w / 2, cy = rose || plan ? y + h * 0.56 : y + h * 0.86, r = rose || plan ? h * 0.36 : h * 0.66, nm = rose || plan ? rng / 2 : rng, F = h * 0.042;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  var P = function(la, lo){ var d = gcKm(S.lat, S.lon, la, lo) / 1.852, b = (brg(S.lat, S.lon, la, lo) - up) * D2R, k = r / nm * d; return [cx + Math.sin(b) * k, cy - Math.cos(b) * k, d]; };
  /* rose : arc de 45° de chaque côté, ou cercle entier */
  g.strokeStyle = BL; g.lineWidth = 1.4; var A0 = rose || plan ? Math.PI : 48 * D2R; if (!plan) { g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2 - A0, -Math.PI / 2 + A0); g.stroke();
    for (var d = 0; d < 360; d += 5) { var rel = wrapPi((d - up) * D2R); if (Math.abs(rel) > A0) continue; var sx = Math.sin(rel), sy = -Math.cos(rel), l = d % 10 ? h * 0.014 : h * 0.026; g.beginPath(); g.moveTo(cx + sx * r, cy + sy * r); g.lineTo(cx + sx * (r - l), cy + sy * (r - l)); g.stroke(); if (d % 30 === 0) txt(g, String(d / 10), cx + sx * (r - h * 0.055), cy + sy * (r - h * 0.055), BL, F, 'center'); } }
  else { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); txt(g, 'N', cx, cy - r - 7, BL, F, 'center'); }
  /* arcs de distance (quart, moitié, trois quarts) et ligne de route */
  g.lineWidth = 0.8; [0.25, 0.5, 0.75].forEach(function(q){ g.globalAlpha = 0.65; g.beginPath(); g.arc(cx, cy, r * q, -Math.PI / 2 - A0, -Math.PI / 2 + A0); g.stroke(); g.globalAlpha = 1; });
  if (!plan) { g.beginPath(); g.moveTo(cx, cy - h * 0.05); g.lineTo(cx, cy - r); g.stroke(); txt(g, String(nm / 2), cx - h * 0.03, cy - r * 0.5 - h * 0.02, BL, F * 0.9, 'right'); }
  /* route du plan de vol */
  var FP = window.FPLN && FPLN.pts, act = null; if (FP) { g.strokeStyle = MAG; g.lineWidth = 2; g.beginPath(); FP.forEach(function(q, k){ if (k < Math.max(0, FPLN.i - 1)) return; var p = P(q[0], q[1]); g[k === Math.max(0, FPLN.i - 1) ? 'moveTo' : 'lineTo'](p[0], p[1]); }); g.stroke();
    FP.forEach(function(q, k){ if (k < FPLN.i) return; if (k === FPLN.i) act = q; if (!q[2]) return; var p = P(q[0], q[1]); if (p[2] > nm * 1.35) return; g.strokeStyle = k === FPLN.i ? MAG : BL; g.lineWidth = 1.4; etoile(g, p[0], p[1], h * 0.022); txt(g, q[2], p[0] + h * 0.03, p[1] + h * 0.03, k === FPLN.i ? MAG : BL, F * 0.9); }); }
  else if (MI.dest) { var p1 = P(APTS[MI.dest].lat, APTS[MI.dest].lon); g.strokeStyle = MAG; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(p1[0], p1[1]); g.stroke(); act = [APTS[MI.dest].lat, APTS[MI.dest].lon, MI.dest]; }
  /* pistes des aérodromes du parcours et itinéraire de roulage, à petite échelle */
  if (nm <= 20) [MI.dep, MI.dest].forEach(function(k){ if (!k || !APTS[k]) return; (APTS[k].rw || []).forEach(function(q){ var a = P(q[2], q[3]), b = P(q[4], q[5]); if (Math.min(a[2], b[2]) > nm * 1.2) return; g.strokeStyle = BL; g.lineWidth = 2.4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }); });
  if ((SYS.arptL && side === 'L') || (SYS.arptR && side === 'R')) for (var k2 in APTS) { var pa = P(APTS[k2].lat, APTS[k2].lon); if (pa[2] > nm * 1.2) continue; g.strokeStyle = '#3fd0ff'; g.lineWidth = 1.2; g.beginPath(); g.arc(pa[0], pa[1], h * 0.014, 0, 7); g.stroke(); txt(g, k2, pa[0] + h * 0.025, pa[1], '#3fd0ff', F * 0.85); }
  /* sélecteur de cap (magenta) et pointeur de cap (triangle blanc) */
  if (!plan) { var bug = wrapPi((AP.hdg - up) * D2R); if (Math.abs(bug) < A0) { g.save(); g.translate(cx, cy); g.rotate(bug); g.strokeStyle = MAG; g.lineWidth = 2; g.strokeRect(-h * 0.026, -r - h * 0.022, h * 0.018, h * 0.02); g.strokeRect(h * 0.008, -r - h * 0.022, h * 0.018, h * 0.02); if (AP.on && AP.lat === 'HDG') { g.setLineDash([5, 5]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -h * 0.05); g.lineTo(0, -r); g.stroke(); } g.restore(); }
    var hp = wrapPi((ad.hdg - up) * D2R); if (Math.abs(hp) < A0) { g.save(); g.translate(cx, cy); g.rotate(hp); g.strokeStyle = BL; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -r); g.lineTo(-h * 0.016, -r - h * 0.028); g.lineTo(h * 0.016, -r - h * 0.028); g.closePath(); g.stroke(); g.restore(); } }
  /* avion : triangle blanc */
  g.save(); g.translate(cx, cy); if (plan) g.rotate(ad.hdg * D2R); g.strokeStyle = BL; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(-h * 0.028, h * 0.075); g.lineTo(h * 0.028, h * 0.075); g.closePath(); g.stroke(); g.restore();
  /* bandeau du haut */
  var bw = h * 0.15, by = y + h * 0.018, T3 = String(Math.round(wrap360(plan ? ad.hdg : trk)) || 360); while (T3.length < 3) T3 = '0' + T3; g.fillStyle = '#000'; g.fillRect(cx - h * 0.21, y, h * 0.42, h * 0.1); g.strokeStyle = BL; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - bw / 2, by); g.lineTo(cx - bw / 2, by + h * 0.068); g.lineTo(cx + bw / 2, by + h * 0.068); g.lineTo(cx + bw / 2, by); g.stroke();
  txt(g, T3, cx, by + h * 0.034, BL, h * 0.062, 'center', '700 '); txt(g, 'TRK', cx - bw / 2 - h * 0.012, by + h * 0.036, VE, F, 'right'); txt(g, 'MAG', cx + bw / 2 + h * 0.012, by + h * 0.036, VE, F);
  var tas = Math.abs(S.V / KT); txt(g, 'GS', x + 6, y + h * 0.05, BL, F * 0.8); txt(g, String(Math.round(ad.gs)), x + 6 + h * 0.05, y + h * 0.05, BL, F * 1.1); if (tas >= 100) { txt(g, 'TAS', x + 6, y + h * 0.105, BL, F * 0.8); txt(g, String(Math.round(tas)), x + 6 + h * 0.07, y + h * 0.105, BL, F * 1.1); }
  try { if (!S.onGround || tas > 60) { var wd = windNow(), wv = Math.hypot(wd[0], wd[1]) / KT; if (wv >= 6) { var wf = wrap360(Math.atan2(-wd[0], -wd[1]) * R2D); txt(g, pad(wf) + '° / ' + Math.round(wv), x + 6, y + h * 0.16, BL, F * 0.9); g.save(); g.translate(x + h * 0.05, y + h * 0.215); g.rotate((wf + 180 - up) * D2R); g.strokeStyle = BL; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, h * 0.03); g.lineTo(0, -h * 0.03); g.lineTo(-h * 0.01, -h * 0.015); g.moveTo(0, -h * 0.03); g.lineTo(h * 0.01, -h * 0.015); g.stroke(); g.restore(); } } } catch (e) {}
  if (act) { var da = gcKm(S.lat, S.lon, act[0], act[1]) / 1.852, X = x + w - 6; txt(g, act[2] || 'WPT', X, y + h * 0.05, MAG, F * 1.05, 'right'); if (ad.gs > 60) { var t = new Date(simMs + da / ad.gs * 3600e3), s = String(t.getUTCHours()).padStart(2, '0') + String(t.getUTCMinutes()).padStart(2, '0') + '.' + Math.floor(t.getUTCSeconds() / 6) + 'z'; txt(g, s, X, y + h * 0.105, BL, F, 'right'); } else txt(g, '----.-z', X, y + h * 0.105, BL, F, 'right'); txt(g, (da < 100 ? da.toFixed(1) : String(Math.round(da))) + ' NM', X, y + h * 0.16, BL, F, 'right'); }
  /* sources, météo, TCAS */
  txt(g, 'GPS', cx, y + h * 0.975, VE, F * 0.85, 'center'); if (SYS.wxSys && SYS.wxSys !== 'OFF') txt(g, SYS.wxMode || 'WX', x + 6, y + h * 0.80, '#3fd0ff', F * 0.85); if (SYS.tcas && SYS.tcas !== 'STBY' && SYS.xpdr !== 'STBY') txt(g, SYS.tcas === 'TA' ? 'TA ONLY' : 'TFC', x + 6, y + h * 0.85, '#3fd0ff', F * 0.85);
  if (SYS['terr' + side] && nm <= 40 && !S.onGround) txt(g, 'TERR', x + 6, y + h * 0.75, '#3fd0ff', F * 0.85);
  if (mode === 'ROSE ILS' && MI.destRw) { var I = ilsDev(), re = (I.crs - up) * D2R; g.save(); g.translate(cx, cy); g.rotate(re); g.strokeStyle = MAG; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, -r * 0.85); g.lineTo(0, -r * 0.3); g.moveTo(0, r * 0.3); g.lineTo(0, r * 0.85); var dv = clamp(-I.loc / 2.5, -1, 1) * r * 0.4; g.moveTo(dv, -r * 0.26); g.lineTo(dv, r * 0.26); g.stroke(); g.restore(); txt(g, 'ILS ' + MI.destRw, X, y + h * 0.9, MAG, F, 'right'); }
  if (S320.chrono != null) { var c = (simMs - S320.chrono) / 1000; txt(g, Math.floor(c / 60) + ':' + String(Math.floor(c % 60)).padStart(2, '0'), x + w - 6, y + h * 0.975, BL, F, 'right'); }
  txt(g, plan ? 'PLAN' : mode === 'ROSE ILS' ? 'APP' : mode === 'ROSE VOR' ? 'VOR' : 'MAP', x + 6, y + h * 0.975, '#8f979d', F * 0.8); g.restore(); E7.n++; E7.vu = { trk: T3, tas: tas >= 100, act: act && act[2], gs: ad.gs }; }
var n0 = drawND320; drawND320 = function(g, x, y, w, h, ad, side){ if (ACK !== 'b777') return n0.apply(this, arguments); try { return nd(g, x, y, w, h, ad, side); } catch (e) { E7.err = String(e && e.stack || e); g.restore(); return n0.apply(this, arguments); } };
})();`;
