/** Dossier de vol conforme au parcours choisi (demande du 16/12/2026 20:28 : « TOUS LES DOCUMENTS DOIVENT CORRESPONDRE AUX
 *  PARCOURS. LES PLANS DE VOL ET CARTES METEO (CARTE VECTORIELLE DES VENTS, .. CARTE GPS POINTEE ETC..) »).
 *
 *  Avant : C172 et Rafale recevaient un OFP d'avion de ligne (FL350, Mach 0,78, 150 passagers, V1/VR/V2 d'A320), le C172 une
 *  check-list d'hélicoptère, le 777 celle de l'A320, tous les avions les NOTAM de l'Atlantique Nord ; dégagement KEWR à Toussus.
 *  Maintenant :
 *   - profil de vol par appareil et par parcours (altitude ou niveau, vitesse, règles de vol) dans l'OFP, le FPL, la WINTEM ;
 *   - performances, check-lists, devis, tech log, NOTOC, NOTAM propres à l'appareil et aux terrains du parcours ;
 *   - SID / approche : départ et arrivée VFR à Toussus, catapultage et appontage (niveau public) pour le Rafale ;
 *   - deux nouveaux documents : « Carte vectorielle des vents » (vecteurs vent au niveau du vol, composantes, dérive, cap et
 *     vitesse sol par branche) et « Carte GPS pointée » (points numérotés, coordonnées, routes, distances, fichier GPX).
 *  Statuts : [CALCULÉ] pour les calculs de navigation, [ESTIMÉ] pour les vents en altitude, [SIMULÉ] pour les NOTAM d'exercice. */
export const DOCSMIS_EXT = String.raw`(function(){
if (window.__PS_DOCSMIS__) return;
function boot(){ if (!window.DOCS || !DOCS.D || !DOCS.D.ofp || typeof APTS === 'undefined') return setTimeout(boot, 400); try { init(); } catch (e) { console.warn('docsmis', e); } }
var R = Math.PI / 180;
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function km(a, b){ var p1 = a[1] * R, p2 = b[1] * R, dl = (b[2] - a[2]) * R, x = Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl); return 6371 * Math.acos(Math.max(-1, Math.min(1, x))); }
function brg(a, b){ var y = Math.sin((b[2] - a[2]) * R) * Math.cos(b[1] * R), x = Math.cos(a[1] * R) * Math.sin(b[1] * R) - Math.sin(a[1] * R) * Math.cos(b[1] * R) * Math.cos((b[2] - a[2]) * R); return (Math.atan2(y, x) / R + 360) % 360; }
function p3(n){ return String(Math.round(((n % 360) + 360) % 360) || 360).padStart(3, '0'); }
function dms(v, lat){ var h = lat ? (v >= 0 ? 'N' : 'S') : (v >= 0 ? 'E' : 'W'), a = Math.abs(v), d = Math.floor(a), m = (a - d) * 60, mm = Math.floor(m), s = Math.round((m - mm) * 60); if (s === 60) { s = 0; mm++; } if (mm === 60) { mm = 0; d++; }
  return (lat ? String(d).padStart(2, '0') : String(d).padStart(3, '0')) + '°' + String(mm).padStart(2, '0') + "'" + String(s).padStart(2, '0') + '"' + h; }
function hm(h){ var m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
function nf(n){ return Math.round(n).toLocaleString('fr-FR'); }

/* ---------- profil de vol de l'appareil et du parcours ---------- */
function prof(c){ var k = c.k, id = (c.mi && c.mi.id) || '', local = c.dep === c.dest;
  if (!c.fw) return { cls: 'heli', ft: 1000, lvl: 'ALTITUDE 1 000 ft VFR', fl: 'A010', tas: 120, rules: 'V / G (VFR, aviation générale)', spd: 'N0120' };
  if (k === 'c172') return { cls: 'ga', ft: 2500, lvl: 'ALTITUDE 2 500 ft QNH (VFR, sous la TMA de Paris)', fl: 'A025', tas: 105, rules: 'V / G (VFR, aviation générale)', spd: 'N0105' };
  if (k === 'rafale') { var tr = !local; return { cls: 'mil', ft: tr ? 15000 : 1500, lvl: tr ? 'NIVEAU FL150  420 kt (transit) [SIMULÉ]' : 'ALTITUDE 1 500 ft (circuit) [SIMULÉ]', fl: tr ? 'F150' : 'A015', tas: tr ? 420 : 300, rules: 'I / M (IFR, vol militaire — circulation aérienne militaire) [SIMULÉ]', spd: tr ? 'N0420' : 'N0300' }; }
  if (k === 'lj60') return { cls: 'jet', ft: 41000, lvl: 'NIVEAU FL410  MACH 0.78', fl: 'F410', tas: 450, rules: 'I / N (IFR, aviation d\'affaires)', spd: 'N0450' };
  var m = k === 'b777' ? 0.84 : k === 'a350' ? 0.85 : k === 'a330' ? 0.82 : 0.78, t = Math.round(m * 573);
  return { cls: 'jet', ft: 35000, lvl: 'NIVEAU FL350  MACH ' + m.toFixed(2), fl: 'F350', tas: t, rules: 'I / S (IFR, régulier)', spd: 'N0' + t }; }
function pts(c){ var r = []; try { r = (DOCS.route() || {}).pts || []; } catch (e) {} if (!r.length) return []; return r.map(function(q){ return [String(q[0]), +q[1], +q[2], q[3] || '']; }).filter(function(q){ return isFinite(q[1]) && isFinite(q[2]); }); }

/* ---------- vent au niveau du vol : METAR du départ près du sol, modèle climatologique en altitude [ESTIMÉ] ---------- */
function metW(ic){ try { var m = WXS.met[ic], s = m && m.raw ? m.raw : ''; var x = /\b(\d{3}|VRB)(\d{2,3})(?:G\d+)?KT\b/.exec(s); if (x) return { dir: x[1] === 'VRB' ? 0 : +x[1], spd: +x[2] }; } catch (e) {} return null; }
function windAt(la, lo, ft, c){ var a = Math.abs(la), up, f = Math.min(1, ft / 34000);
  if (a < 22) up = { dir: 80 + (la < 0 ? 20 : 0), spd: 15 + Math.max(0, 12 - Math.abs(la - 8)) * 2 };
  else up = { dir: 260 + 10 * Math.sin(lo * R * 3), spd: 30 + 70 * Math.exp(-Math.pow((a - 40) / 10, 2)) };
  var lo0 = metW(c.dep) || { dir: up.dir, spd: 0 }, calm = lo0.spd === 0, sfc = { dir: lo0.dir + 20, spd: lo0.spd * 1.3 };
  /* météo par défaut sans vent (consigne du 16/12) : en basse couche, vent nul ; en altitude, vent climatologique */
  var wu = calm && ft < 6000 ? 0 : f, w0 = 1 - wu;
  var ux = -sfc.spd * Math.sin(sfc.dir * R) * w0 - up.spd * Math.pow(f, 0.8) * Math.sin(up.dir * R) * wu, uy = -sfc.spd * Math.cos(sfc.dir * R) * w0 - up.spd * Math.pow(f, 0.8) * Math.cos(up.dir * R) * wu;
  var spd = Math.hypot(ux, uy), dir = (Math.atan2(-ux, -uy) / R + 360) % 360; return { dir: dir, spd: spd, t: Math.round(15 - 1.98 * ft / 1000) }; }
function legs(c){ var P = pts(c), pf = prof(c), out = [], cum = 0, tt = 0;
  for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], d = km(a, b) / 1.852, tc = brg(a, b), w = windAt((a[1] + b[1]) / 2, (a[2] + b[2]) / 2, pf.ft, c),
    ang = (w.dir - tc) * R, hw = w.spd * Math.cos(ang), xw = w.spd * Math.sin(ang), wca = Math.asin(Math.max(-1, Math.min(1, xw / pf.tas))) / R, gs = Math.max(30, pf.tas * Math.cos(wca * R) - hw);
    cum += d; tt += d / gs; out.push({ a: a, b: b, d: d, cum: cum, tc: tc, w: w, hw: hw, xw: xw, wca: wca, hdg: tc + wca, gs: gs, ete: d / gs, tt: tt }); }
  return out; }
function decl(la, lo){ return lo < -40 ? -13 : lo > 40 ? -19 : la > 40 ? 1 : -3; }   /* déclinaison magnétique moyenne [ESTIMÉ] */

/* ---------- projection propre au trajet ---------- */
function frame(P, W, H){ var la0 = 90, la1 = -90, lo0 = 180, lo1 = -180; P.forEach(function(q){ la0 = Math.min(la0, q[1]); la1 = Math.max(la1, q[1]); lo0 = Math.min(lo0, q[2]); lo1 = Math.max(lo1, q[2]); });
  var k = Math.cos((la0 + la1) / 2 * R), dla = Math.max(0.05, la1 - la0), dlo = Math.max(0.05, lo1 - lo0) * k, pad = 0.22, sc = Math.min((W - 80) / (dlo * (1 + 2 * pad)), (H - 90) / (dla * (1 + 2 * pad)));
  var cx = (lo0 + lo1) / 2, cy = (la0 + la1) / 2; return { W: W, H: H, k: k, sc: sc, cx: cx, cy: cy, xy: function(la, lo){ return [W / 2 + (lo - cx) * k * sc, H / 2 + 14 - (la - cy) * sc]; }, inv: function(x, y){ return [cy - (y - H / 2 - 14) / sc, cx + (x - W / 2) / (k * sc)]; } }; }
function gridSvg(F){ var a = F.inv(0, F.H), b = F.inv(F.W, 30), span = Math.max(b[0] - a[0], (b[1] - a[1]) * F.k), st = [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 20].filter(function(s){ return span / s <= 8; })[0] || 20, g = '';
  for (var lo = Math.ceil(a[1] / st) * st; lo <= b[1]; lo += st) { var x = F.xy(0, lo)[0]; g += '<line x1="' + x.toFixed(1) + '" y1="30" x2="' + x.toFixed(1) + '" y2="' + F.H + '" stroke="#d8d2c0" stroke-width=".7"/><text x="' + (x + 2).toFixed(1) + '" y="' + (F.H - 4) + '" font-size="9" fill="#777">' + (st < 1 ? lo.toFixed(2) : Math.round(lo)) + '°</text>'; }
  for (var la = Math.ceil(a[0] / st) * st; la <= b[0]; la += st) { var y = F.xy(la, 0)[1]; g += '<line x1="0" y1="' + y.toFixed(1) + '" x2="' + F.W + '" y2="' + y.toFixed(1) + '" stroke="#d8d2c0" stroke-width=".7"/><text x="3" y="' + (y - 2).toFixed(1) + '" font-size="9" fill="#777">' + (st < 1 ? la.toFixed(2) : Math.round(la)) + '°</text>'; }
  return g; }
function head(F, t, s){ return '<rect x="0" y="0" width="' + F.W + '" height="30" fill="#0d2a52"/><text x="10" y="13" fill="#fff" font-size="12" font-weight="700">' + esc(t) + '</text><text x="10" y="25" fill="#cfe0ff" font-size="10">' + esc(s) + '</text>'; }
function apts(F, c){ var g = ''; [c.dep, c.dest, c.altn].forEach(function(ic, i){ var a = APTS[ic]; if (!a || (i === 1 && ic === c.dep)) return; var p = F.xy(a.lat, a.lon); if (p[0] < 0 || p[0] > F.W || p[1] < 30 || p[1] > F.H) return;
  g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="7" fill="none" stroke="' + (i === 2 ? '#8e24aa' : '#0d2a52') + '" stroke-width="2"/><text x="' + (p[0] + 9).toFixed(1) + '" y="' + (p[1] + 14).toFixed(1) + '" font-size="10" fill="' + (i === 2 ? '#8e24aa' : '#0d2a52') + '">' + esc(ic) + (i === 2 ? ' (dégagement)' : '') + '</text>'; }); return g; }
function svgWrap(F, inner, t){ return '<svg viewBox="0 0 ' + F.W + ' ' + F.H + '" role="img" aria-label="' + esc(t) + '" style="width:100%;height:auto"><rect width="' + F.W + '" height="' + F.H + '" fill="#f6fbff"/>' + inner + '<rect width="' + F.W + '" height="' + F.H + '" fill="none" stroke="#111" stroke-width="2"/></svg>'; }
function routeSvg(F, P, col, num){ var g = '<polyline points="' + P.map(function(q){ return F.xy(q[1], q[2]).map(function(v){ return v.toFixed(1); }).join(','); }).join(' ') + '" fill="none" stroke="' + (col || '#ad562d') + '" stroke-width="3"/>';
  P.forEach(function(q, i){ var p = F.xy(q[1], q[2]); g += num ? '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="9" fill="#fff" stroke="#111" stroke-width="1.6"/><text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 3.5).toFixed(1) + '" font-size="10" text-anchor="middle" font-weight="700">' + i + '</text>'
    : '<path d="M' + p[0].toFixed(1) + ' ' + (p[1] - 6).toFixed(1) + ' l5 10 h-10 z" fill="#fff" stroke="#111"/>'; }); return g; }
function arrow(x, y, dir, spd, F){ var to = (dir + 180) * R, L = Math.min(46, 8 + spd * 0.45), x2 = x + L * Math.sin(to), y2 = y - L * Math.cos(to), col = spd < 10 ? '#2e7d32' : spd < 30 ? '#1565c0' : spd < 60 ? '#ef6c00' : '#c62828', h = to + Math.PI;
  return '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + col + '" stroke-width="2"/><path d="M' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' L' + (x2 + 7 * Math.sin(h + 0.45)).toFixed(1) + ' ' + (y2 - 7 * Math.cos(h + 0.45)).toFixed(1) + ' L' + (x2 + 7 * Math.sin(h - 0.45)).toFixed(1) + ' ' + (y2 - 7 * Math.cos(h - 0.45)).toFixed(1) + ' z" fill="' + col + '"/>'
    + '<text x="' + (x + 3).toFixed(1) + '" y="' + (y + 11).toFixed(1) + '" font-size="8.5" fill="#333">' + p3(dir) + '/' + Math.round(spd) + '</text>'; }

/* ---------- 1. Carte vectorielle des vents ---------- */
function vents(c){ var P = pts(c), pf = prof(c); if (P.length < 2) return { txt: 'Démarrez un parcours pour obtenir la carte des vents du trajet.' };
  var F = frame(P, 820, 500), g = gridSvg(F), L = legs(c), n = 0;
  for (var y = 60; y < F.H - 20; y += 62) for (var x = 40; x < F.W - 20; x += 78) { var ll = F.inv(x, y), w = windAt(ll[0], ll[1], pf.ft, c); g += w.spd < 0.5 ? '<circle cx="' + x + '" cy="' + y + '" r="4" fill="none" stroke="#2e7d32"/>' : arrow(x, y, w.dir, w.spd, F); if (w.spd >= 0.5) n++; }
  if (!n) g += '<rect x="' + (F.W / 2 - 170) + '" y="40" width="340" height="22" rx="5" fill="#e8f5e9" stroke="#2e7d32"/><text x="' + F.W / 2 + '" y="55" font-size="11" text-anchor="middle" fill="#1b5e20">Vent calme sur tout le trajet à ce niveau (cercles verts) — météo choisie</text>';
  g += routeSvg(F, P, '#ad562d') + apts(F, c);
  L.forEach(function(l){ var m = F.xy((l.a[1] + l.b[1]) / 2, (l.a[2] + l.b[2]) / 2); g += '<rect x="' + (m[0] - 30).toFixed(1) + '" y="' + (m[1] - 22).toFixed(1) + '" width="60" height="15" rx="3" fill="#fff" stroke="#ad562d"/><text x="' + m[0].toFixed(1) + '" y="' + (m[1] - 11).toFixed(1) + '" font-size="9" text-anchor="middle" fill="#ad562d">' + (l.hw >= 0 ? 'face ' : 'arr. ') + Math.abs(Math.round(l.hw)) + ' kt</text>'; });
  g += head(F, 'CARTE VECTORIELLE DES VENTS — ' + c.dep + ' → ' + c.dest + ' — ' + pf.fl.replace(/^F/, 'FL').replace(/^A0*/, '') + (pf.fl[0] === 'A' ? '00 ft' : ''), 'Flèche = direction où va l\'air, longueur ∝ vitesse · vert < 10 kt · bleu < 30 · orange < 60 · rouge ≥ 60 · [ESTIMÉ]');
  var rows = L.map(function(l, i){ return '<tr><td>' + esc(l.a[0]) + ' → ' + esc(l.b[0]) + '</td><td>' + p3(l.tc) + '°</td><td>' + (l.w.spd < 0.5 ? 'calme' : p3(l.w.dir) + '°/' + Math.round(l.w.spd)) + '</td><td>' + (l.hw >= 0 ? '−' : '+') + Math.abs(Math.round(l.hw)) + '</td><td>' + Math.abs(Math.round(l.xw)) + (l.xw > 0.5 ? ' D' : l.xw < -0.5 ? ' G' : '') + '</td><td>' + (l.wca >= 0 ? '+' : '') + l.wca.toFixed(0) + '°</td><td>' + p3(l.hdg) + '°</td><td>' + Math.round(l.gs) + '</td><td>' + hm(l.ete) + '</td></tr>'; }).join('');
  var tot = L.length ? L[L.length - 1] : null, mean = L.reduce(function(s, l){ return s - l.hw * l.d; }, 0) / (tot ? tot.cum : 1);
  var html = svgWrap(F, g, 'Carte vectorielle des vents') + '<table style="width:100%;border-collapse:collapse;font:12px Inter,sans-serif;margin-top:8px" border="1" cellpadding="3"><tr style="background:#eef3fa"><th>Branche</th><th>Route vraie</th><th>Vent</th><th>Vent effectif (kt)</th><th>Travers (kt)</th><th>Dérive</th><th>Cap vrai</th><th>Vs (kt)</th><th>Temps</th></tr>' + rows + '</table>'
    + '<p style="font:12px/1.45 Inter,sans-serif">Vitesse propre ' + pf.tas + ' kt · composante moyenne ' + (mean >= 0 ? '+' : '') + Math.round(mean) + ' kt (' + (mean >= 0 ? 'vent arrière' : 'vent de face') + ') · temps total ' + (tot ? hm(tot.tt) : '—') + ' [CALCULÉ].<br>Calcul : dérive = arcsin(vent travers ÷ Vp) ; cap = route + dérive ; Vs = Vp·cos(dérive) − vent effectif. Vent sous 6 000 ft : METAR du départ (météo choisie) ; au-dessus : modèle climatologique [ESTIMÉ]. Ne remplace pas les cartes WINTEM officielles.</p>';
  var txt = 'CARTE VECTORIELLE DES VENTS — ' + c.dep + ' → ' + c.dest + ' — ' + pf.lvl + '\nBRANCHE              RV   VENT      EFF  TRAV  DÉR  CAP   VS   TEMPS\n' + L.map(function(l){ return (l.a[0] + '→' + l.b[0]).padEnd(20).slice(0, 20) + ' ' + p3(l.tc) + '  ' + (l.w.spd < 0.5 ? 'calme    ' : p3(l.w.dir) + '/' + String(Math.round(l.w.spd)).padStart(3) + '  ') + ' ' + String(-Math.round(l.hw)).padStart(4) + ' ' + String(Math.round(l.xw)).padStart(5) + ' ' + String(l.wca.toFixed(0)).padStart(4) + '  ' + p3(l.hdg) + ' ' + String(Math.round(l.gs)).padStart(4) + '  ' + hm(l.ete); }).join('\n') + '\nVp ' + pf.tas + ' kt · temps total ' + (tot ? hm(tot.tt) : '—') + ' [CALCULÉ ; vents ESTIMÉ]';
  return { html: html, txt: txt }; }

/* ---------- 2. Carte GPS pointée ---------- */
function gps(c){ var P = pts(c), pf = prof(c); if (P.length < 2) return { txt: 'Démarrez un parcours pour obtenir la carte GPS du trajet.' };
  var F = frame(P, 820, 500), g = gridSvg(F) + routeSvg(F, P, '#6a1b9a', true) + apts(F, c), L = legs(c);
  P.forEach(function(q, i){ if (P.slice(0, i).some(function(o){ return o[0] === q[0] && Math.abs(o[1] - q[1]) < 1e-4; })) return; var p = F.xy(q[1], q[2]), right = p[0] < F.W - 170, dy = i % 2 ? 26 : -14; g += '<text x="' + (p[0] + (right ? 12 : -12)).toFixed(1) + '" y="' + (p[1] + dy).toFixed(1) + '" font-size="9.5" text-anchor="' + (right ? 'start' : 'end') + '"><tspan font-weight="700">' + esc(q[0]) + '</tspan> <tspan fill="#555">' + dms(q[1], true) + ' ' + dms(q[2]) + '</tspan></text>'; });
  L.forEach(function(l){ var m = F.xy((l.a[1] + l.b[1]) / 2, (l.a[2] + l.b[2]) / 2); g += '<text x="' + m[0].toFixed(1) + '" y="' + (m[1] + 14).toFixed(1) + '" font-size="9" text-anchor="middle" fill="#6a1b9a">' + p3(l.tc - decl(l.a[1], l.a[2])) + '°M · ' + l.d.toFixed(1) + ' NM</text>'; });
  /* échelle : 10 NM ou 100 NM */
  var nm = F.inv(0, 0), sNM = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter(function(s){ return s * 1.852 / 111.2 * F.sc < 140; }).pop() || 1, px = sNM * 1.852 / 111.2 * F.sc;
  g += '<line x1="' + (F.W - 20 - px).toFixed(1) + '" y1="' + (F.H - 18) + '" x2="' + (F.W - 20) + '" y2="' + (F.H - 18) + '" stroke="#111" stroke-width="3"/><text x="' + (F.W - 20 - px / 2).toFixed(1) + '" y="' + (F.H - 24) + '" font-size="10" text-anchor="middle">' + sNM + ' NM</text>'
    + '<path d="M' + (F.W - 30) + ' 70 l7 18 l-7 -5 l-7 5 z" fill="#111"/><text x="' + (F.W - 30) + '" y="64" font-size="11" text-anchor="middle" font-weight="700">N</text>';
  g += head(F, 'CARTE GPS POINTÉE — ' + c.dep + ' → ' + c.dest + ' — ' + P.length + ' points — WGS 84', 'Points numérotés dans l\'ordre du vol · coordonnées en degrés-minutes-secondes · route magnétique et distance par branche [CALCULÉ]');
  var rows = P.map(function(q, i){ var l = L[i - 1]; return '<tr><td>' + i + '</td><td><b>' + esc(q[0]) + '</b></td><td>' + esc(q[3]) + '</td><td>' + dms(q[1], true) + '<br><small>' + q[1].toFixed(5) + '</small></td><td>' + dms(q[2]) + '<br><small>' + q[2].toFixed(5) + '</small></td><td>' + (l ? p3(l.tc) + '° / ' + p3(l.tc - decl(l.a[1], l.a[2])) + '°M' : '—') + '</td><td>' + (l ? l.d.toFixed(1) : '—') + '</td><td>' + (l ? l.cum.toFixed(1) : '0') + '</td><td>' + (l ? hm(l.tt) : '0:00') + '</td></tr>'; }).join('');
  var gpx = '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Cockpit School" xmlns="http://www.topografix.com/GPX/1/1">\n<rte><name>' + esc(c.dep + '-' + c.dest) + '</name>\n' + P.map(function(q){ return '<rtept lat="' + q[1].toFixed(6) + '" lon="' + q[2].toFixed(6) + '"><name>' + esc(q[0]) + '</name><type>' + esc(q[3]) + '</type></rtept>'; }).join('\n') + '\n</rte>\n</gpx>\n';
  var href = 'data:application/gpx+xml;charset=utf-8,' + encodeURIComponent(gpx);
  var html = svgWrap(F, g, 'Carte GPS pointée') + '<p style="font:12px Inter,sans-serif;margin:6px 0"><a download="' + esc(c.dep + '-' + c.dest) + '.gpx" href="' + href + '" style="font-weight:700">⬇ Fichier GPX de la route</a> (à charger dans un GPS ou une application de navigation — usage pédagogique)</p>'
    + '<table style="width:100%;border-collapse:collapse;font:12px Inter,sans-serif" border="1" cellpadding="3"><tr style="background:#f3eaf8"><th>N°</th><th>Point</th><th>Type</th><th>Latitude</th><th>Longitude</th><th>Route vraie / mag.</th><th>Dist. NM</th><th>Cumul NM</th><th>Temps cumulé</th></tr>' + rows + '</table>'
    + '<p style="font:11.5px/1.45 Inter,sans-serif;color:#444">Temps calculés avec la vitesse propre ' + pf.tas + ' kt et le vent de la carte vectorielle. Déclinaison magnétique moyenne de la région [ESTIMÉ]. EXEMPLE PÉDAGOGIQUE — ne pas utiliser pour la navigation réelle.</p>';
  var txt = 'CARTE GPS POINTÉE — ' + c.dep + ' → ' + c.dest + ' (WGS 84)\nN°  POINT        TYPE       LATITUDE      LONGITUDE      RV/RM        DIST   CUMUL  TEMPS\n' + P.map(function(q, i){ var l = L[i - 1]; return String(i).padStart(2) + '  ' + q[0].padEnd(12).slice(0, 12) + ' ' + String(q[3]).padEnd(10).slice(0, 10) + ' ' + dms(q[1], true) + '  ' + dms(q[2]) + '  ' + (l ? p3(l.tc) + '/' + p3(l.tc - decl(l.a[1], l.a[2])) + 'M' : '   —    ') + '  ' + (l ? l.d.toFixed(1).padStart(6) : '     —') + ' ' + (l ? l.cum.toFixed(1).padStart(6) : '   0.0') + '  ' + (l ? hm(l.tt) : '0:00'); }).join('\n') + '\n\nGPX :\n' + gpx;
  return { html: html, txt: txt }; }

/* ---------- textes propres à l'appareil ---------- */
function perfTxt(c){ var a = AC[c.k] || {}, L = c.L || {}, W = c.W || {}, pf = prof(c);
  if (pf.cls === 'ga') { var elev = Math.round(((APTS[c.dep] && APTS[c.dep].elev) || 164) / 0.3048);
    return 'CARTE DE PERFORMANCES — CESSNA 172P [ESTIMÉ — ordres de grandeur du manuel de vol, à vérifier dans le manuel de l\'avion]\n'
    + c.dep + ' · altitude terrain ' + elev + ' ft · masse au décollage ' + nf(L.tow || W.mtow || 1043) + ' kg (max ' + nf(W.mtow || 1089) + ')\n'
    + '  Volets 0° à 10° · plein gaz, mélange réglé pour le meilleur régime\n'
    + '  VR ' + (a.Vr || 55) + ' kt · Vx 62 kt (meilleur angle) · Vy 74 kt (meilleur taux)\n'
    + '  Roulement ≈ 270 m · distance de décollage (passage 50 ft) ≈ 480 m à 15 °C [ESTIMÉ]\n'
    + '  Croisière 2 500 ft : ≈ 2 300 tr/min, Vp ≈ 105 kt, ≈ 30 L/h (≈ 22 kg/h)\n'
    + c.dest + ' · atterrissage volets 30°\n  Vitesse d\'approche finale 60–65 kt · roulement ≈ 175 m · distance (passage 50 ft) ≈ 400 m [ESTIMÉ]\n'
    + '  Vitesse de décrochage volets 30° (VS0) 33 KIAS · volets rentrés (VS1) 44 KIAS\n'
    + 'Corriger : +10 % par tranche de 1 000 ft d\'altitude-densité, +15 % sur herbe sèche, −10 % par 9 kt de vent de face.'; }
  if (pf.cls === 'mil') { var cat = /^PA/.test(c.dep);
    return 'PERFORMANCES — DASSAULT RAFALE M [niveau public · valeurs SIMULÉES du simulateur]\n'
    + (cat ? 'DÉPART CATAPULTE — porte-avions Charles-de-Gaulle (catapulte C13-3, ≈ 75 m) : barre de catapultage abaissée, retenue (holdback) en place, plein gaz sec puis post-combustion sur ordre, éjection ≈ 140 kt en 2 s environ [SIMULÉ].\n'
       : 'DÉCOLLAGE ' + c.dep + ' — piste 25 (2 700 m environ) : VR ≈ ' + (a.Vr || 125) + ' kt, assiette 10–12°, rentrée du train positive [SIMULÉ].\n')
    + 'Masse au décollage ' + nf(L.tow || 19000) + ' kg (max ' + nf(W.mtow || 24500) + ' kg [OFFICIEL, constructeur]) · carburant interne ' + nf(L.block || 4500) + ' kg\n'
    + (/^PA/.test(c.dest) ? 'APPONTAGE — plan 3,5° sur le miroir (optique), assiette constante, pas d\'arrondi, plein gaz au toucher, brins 1 à 3 [SIMULÉ ; procédures détaillées non publiques].'
       : 'ATTERRISSAGE ' + c.dest + ' — approche finale ≈ 140 kt, plan 3°, crosse non sortie sur piste, parachute non utilisé [SIMULÉ].')
    + '\nLes domaines de vol et performances détaillés du Rafale ne sont pas publics : chiffres de l\'exercice seulement.'; }
  return null; }
function ckTxt(c){ var pf = prof(c);
  if (c.k === 'c172') return 'CESSNA 172P — CHECK-LISTS NORMALES (résumé pédagogique, le manuel de vol fait foi)\n\n'
    + 'AVANT MISE EN ROUTE\n  Visite prévol ........... FAITE           Carburant ............... ____ L VÉRIFIÉ, PURGES FAITES\n  Ceintures / portes ...... ATTACHÉES / FERMÉES     Freins de parc .......... SERRÉ\n  Sélecteur carburant ..... BOTH            Disjoncteurs ............ VÉRIFIÉS\n'
    + 'MISE EN ROUTE\n  Mélange ................. PLEIN RICHE     Pompe d\'injection ...... 2 À 3 COUPS (MOTEUR FROID)\n  Anticollision ........... ON              Magnétos ................ START\n  Pression d\'huile ........ VERTE EN 30 S   Avionique ............... ON\n'
    + 'AVANT DÉCOLLAGE\n  Point fixe .............. 1 800 TR/MIN     Magnétos ................ CHUTE < 125 TR/MIN, ÉCART < 50\n  Réchauffe carburateur ... ESSAI PUIS FROID     Volets .................. 0° À 10°\n  Compensateur ............ DÉCOLLAGE       Commandes ............... LIBRES ET DANS LE BON SENS\n'
    + 'APRÈS DÉCOLLAGE\n  Volets .................. RENTRÉS (300 FT)     Vitesse de montée ....... 74 KT\n'
    + 'ARRIVÉE\n  Altimètre ............... QNH RÉGLÉ       Réchauffe carburateur ... AU BESOIN\n  Mélange ................. RICHE           Ceintures ............... SERRÉES\n'
    + 'APRÈS ATTERRISSAGE / ARRÊT\n  Volets .................. RENTRÉS        Transpondeur ............ STBY\n  Mélange ................. ÉTOUFFOIR      Magnétos ................ OFF, CLÉ RETIRÉE\n  Maître ................ OFF';
  if (c.k === 'rafale') return 'DASSAULT RAFALE M — CHECK-LISTS NORMALES (résumé de niveau public, exercice du simulateur)\n\n'
    + 'AVANT MISE EN ROUTE\n  Visite prévol ........... FAITE           Goupilles de siège ...... RETIRÉES (COMPTÉES)\n  Harnais / casque ........ ATTACHÉS / BRANCHÉ     Oxygène ................. VÉRIFIÉ\n  Verrière ................ FERMÉE VERROUILLÉE     Batterie ................ ON\n'
    + 'MISE EN ROUTE\n  Moteur droit puis gauche ... DÉMARRÉS, PARAMÈTRES SURVEILLÉS     Commandes de vol ........ ESSAI AUTOMATIQUE BON\n  Centrale inertielle ..... ALIGNÉE        Système d\'armes .......... SÉCURITÉ\n'
    + 'AVANT DÉCOLLAGE\n  ' + (/^PA/.test(c.dep) ? 'Barre de catapultage ..... ABAISSÉE        Retenue (holdback) ...... EN PLACE\n  Trim catapulte .......... RÉGLÉ' : 'Piste ................... ALIGNÉ, CAP VÉRIFIÉ     Freins .................. SERRÉS PUIS PLEIN GAZ') + '\n  Volets automatiques ..... NORMAL          Siège éjectable ......... ARMÉ\n'
    + 'APRÈS DÉCOLLAGE\n  Train ................... RENTRÉ          Post-combustion ......... COUPÉE\n'
    + 'ARRIVÉE\n  ' + (/^PA/.test(c.dest) ? 'Crosse d\'appontage ...... SORTIE' : 'Crosse .................. RENTRÉE') + '         Train ................... SORTI 3 VERTS\n  Altimètre ............... ' + (/^PA/.test(c.dest) ? 'RÉGLÉ' : 'QNH RÉGLÉ') + '      Incidence d\'approche ..... AFFICHÉE\n'
    + 'APRÈS ATTERRISSAGE / ARRÊT\n  Siège éjectable ......... SÉCURISÉ (GOUPILLES)     Moteurs ................. COUPÉS\n  Verrière ................ OUVERTE         Batterie ................ OFF';
  if (c.k === 'lj60') return 'LEARJET 60 — CHECK-LISTS NORMALES (résumé pédagogique, le manuel de vol fait foi)\n\n'
    + 'BEFORE START\n  Preflight inspection .... COMPLETED       Battery ................. ON, 24 V MIN\n  Fuel quantity ........... ____ KG CHECKED     Takeoff data ............ V1 ___, VR ___, V2 ___\n  Beacon .................. ON              Parking brake ........... SET\n'
    + 'AFTER START\n  Generators .............. ON              Avionics ................ ON\n  Flight controls ......... FREE AND CORRECT     Trim .................... TAKEOFF\n'
    + 'TAXI\n  Flaps ................... 8° OR 20°       Brakes .................. CHECKED\n'
    + 'LINE-UP\n  Transponder ............. TA/RA           Lights .................. ON\n'
    + 'APPROACH\n  Altimeters .............. SET (BOTH)      Minimums ................ SET\n  Vref .................... ___ SET\n'
    + 'LANDING\n  Gear .................... DOWN, 3 GREEN   Flaps ................... 40°\n'
    + 'AFTER LANDING\n  Flaps ................... UP              Transponder ............. STBY\n'
    + 'PARKING\n  Engines ................. CUTOFF          Battery ................. OFF';
  if (c.k === 'a350' || c.k === 'a330') return null;
  if (c.k === 'b777') return 'BOEING 777-300ER — CHECK-LISTS NORMALES (lecture « challenge / response », logique Boeing, résumé)\n\n'
    + 'BEFORE START\n  Flight deck door ........ CLOSED AND LOCKED     Passenger signs ......... ON\n  MCP ..................... V2 ___, HDG ___, ALT ___     Takeoff speeds .......... V1, VR, V2 ___\n  CDU preflight ........... COMPLETED       Trim .................... ___ UNITS, 0, 0\n  Beacon .................. ON              Parking brake ........... SET\n'
    + 'AFTER START\n  Anti-ice ................ AS REQUIRED     Recall .................. CHECKED\n  Autobrake ............... RTO             Flight controls ......... CHECKED\n'
    + 'TAXI\n  Flaps ................... ___ GREEN       Transponder ............. TA/RA\n'
    + 'APPROACH\n  Altimeters .............. ___ SET (BOTH)     Minimums ................ ___ SET\n  Autobrake ............... ___\n'
    + 'LANDING\n  Speedbrake .............. ARMED           Landing gear ............ DOWN\n  Flaps ................... ___ GREEN\n'
    + 'AFTER LANDING\n  Speedbrake .............. DOWN            APU ..................... START\n'
    + 'PARKING\n  Fuel control switches ... CUTOFF          Hydraulic panel ......... SET\n  Seat belts .............. OFF             Parking brake ........... SET\n'
    + 'SECURING THE AIRCRAFT\n  IRS ..................... OFF             Emergency lights ........ OFF\n  Packs ................... OFF';
  return null; }
function notamTxt(c){ var pf = prof(c), fir = function(ic){ return /^(LFRR|EGGX|HSSS)$/.test(ic) ? ic : ic === 'LFMN' || ic === 'LFML' ? 'LFMM' : ic === 'KAUS' ? 'KZHU' : /^K(PBI|FLL)$/.test(ic) ? 'KZMA' : /^MY/.test(ic) ? 'MYNA' : /^LFR/.test(ic) || ic === 'PA91' ? 'LFRR' : /^LF/.test(ic) ? 'LFFF' : /^FM/.test(ic) ? 'FMMM' : /^FI/.test(ic) ? 'FIMM' : /^CY/.test(ic) ? 'CZQX' : /^K/.test(ic) ? 'KZNY' : 'XXXX'; },
    d = new Date(), y = String(d.getUTCFullYear()).slice(2), mm = String(d.getUTCMonth() + 1).padStart(2, '0'), dd = String(d.getUTCDate()).padStart(2, '0'), B = y + mm + dd + '0600', C = y + mm + String(Math.min(28, d.getUTCDate() + 7)).padStart(2, '0') + '2359', n = 4100, out = [];
  function N(ic, e, q){ n += 37; out.push('A' + n + '/' + y + ' NOTAMN\nQ) ' + fir(ic) + '/' + (q || 'QMXLC') + '/IV/NBO/A/000/999\nA) ' + ic + '  B) ' + B + '  C) ' + C + '\nE) ' + e); }
  var seen = {};
  [c.dep, c.dest, c.altn].forEach(function(ic){ if (seen[ic]) return; seen[ic] = 1;
    if (ic === 'LFPN') { N(ic, 'TWY B FERME ENTRE B2 ET B3, TRAVAUX. ROULER VIA A.', 'QMXLC'); N(ic, 'ACTIVITE PARACHUTAGE POSSIBLE A L\'OUEST DU TERRAIN, CTC TOUSSUS TWR.', 'QWPLW'); }
    else if (ic === 'LFOX') N(ic, 'PAS DE CARBURANT DISPONIBLE (AVGAS 100LL U/S).', 'QFUAU');
    else if (ic === 'LFRJ') { N(ic, 'ACTIVITE AERONAVALE INTENSE, TRANSIT CIVIL SUR AUTORISATION. CTC LANDIVISIAU APP.', 'QWELW'); N(ic, 'BARRIERE D\'ARRET RWY 25 EN SERVICE (EXERCICE).', 'QMGAO'); }
    else if (ic === 'LFRB') N(ic, 'ILS RWY 25L GP U/S DE 0200 A 0400 (MAINTENANCE).', 'QIGAS');
    else if (ic === 'PA91') N('LFRR', 'ZONE D\'ENTRAINEMENT AERONAVAL EN MER D\'IROISE, ACTIVITE PORTE-AVIONS ET AERONEFS EMBARQUES, SFC-FL195.', 'QRDCA');
    else if (ic === 'LFPG') { N(ic, 'ILS RWY 26L GP U/S 0200-0400 DAILY (MAINTENANCE).', 'QIGAS'); N(ic, 'TWY WB WIP, AIRCRAFT CODE F USE WA.', 'QMXHW'); }
    else if (ic === 'LFPO') N(ic, 'RWY 02/20 FERMEE (STATIONNEMENT AVIONS), RWY 06/24 EN SERVICE.', 'QMRLC');
    else if (ic === 'FMEE') N(ic, 'GRUE 85 FT AMSL A 1 200 M AU SUD DU SEUIL 12, BALISEE DE NUIT.', 'QOBCE');
    else if (ic === 'FIMP') N(ic, 'PAPI RWY 14 U/S.', 'QLPAS');
    else if (ic === 'KJFK') { N(ic, 'RWY 13R/31L REDL 300M NORTH SIDE U/S.', 'QLEAS'); N(ic, 'TWY K CLSD BTN TWY A AND B.', 'QMXLC'); }
    else if (ic === 'CYQX') { N(ic, 'RWY 13/31 : DENEIGEMENT EN COURS 0600-0900, RWY 03/21 EN SERVICE.', 'QMRXX'); }
    else if (ic === 'KEWR') N(ic, 'RWY 11/29 CLSD 0300-1000.', 'QMRLC');
    else N(ic, 'AUCUN NOTAM PARTICULIER EN VIGUEUR (EXERCICE).', 'QXXXX'); });
  if (pf.cls === 'ga') N('LFPN', 'TMA PARIS PARTIE 1 : PLANCHER 1 500 FT AMSL AU NORD DE LA ROUTE. NAVIGATION VFR A 2 500 FT SEULEMENT AU SUD DE RAMBOUILLET - DOURDAN. VERIFIER LA CARTE VAC.', 'QATCH');
  if (pf.cls === 'jet') { var P = pts(c), atl = P.some(function(q){ return q[2] < -30 && q[1] > 40; }); if (atl) N('EGGX', 'NAT TRACKS : CONSULTER LE MESSAGE NAT TRACK DU JOUR AVANT DEPOT DU PLAN DE VOL (OTS).', 'QXXXX');
    if (/^FM/.test(c.dest) || /^FM/.test(c.dep)) N('HSSS', 'FIR KHARTOUM : ESPACE AERIEN RESTREINT, CONTOURNEMENT PAR LA ROUTE DE L\'OUEST DE LA MER ROUGE (EXEMPLE).', 'QRTCA'); }
  return 'NOTAM — ' + c.dep + ' / EN ROUTE / ' + c.dest + ' / ' + c.altn + '  [SIMULÉ — exercice]\n\n' + out.join('\n\n') + '\n\nEXEMPLES PÉDAGOGIQUES : consulter les NOTAM officiels (SIA, FAA) avant tout vol réel.'; }

/* ---------- SID / approche : VFR à Toussus, catapulte et appontage pour le Rafale ---------- */
function frameChart(t, s, inner){ return '<svg viewBox="0 0 820 520" style="width:100%;height:auto"><rect width="820" height="520" fill="#fff"/><rect x="0" y="0" width="820" height="46" fill="#111"/><text x="12" y="20" fill="#fff" font-size="15" font-weight="700">' + esc(t) + '</text><text x="12" y="38" fill="#ddd" font-size="11">' + esc(s) + '</text>' + inner + '<rect width="820" height="520" fill="none" stroke="#111" stroke-width="2"/></svg>'; }
function vfrChart(c, arr){ var P = pts(c), ic = arr ? c.dest : c.dep, pt = arr ? P[P.length - 2] : P[1], nm = pt ? pt[0] : '—', rw = (c.mi && (arr ? c.mi.destRw : c.mi.depRw)) || '25R';
  var inner = '<rect x="250" y="270" width="320" height="18" fill="#555" transform="rotate(-10 410 279)"/><text x="300" y="315" font-size="12" font-weight="700">' + esc(ic) + ' RWY 25L/25R — 07L/07R</text>'
    + '<path d="M570 250 L640 250 L640 190 L230 190 L230 250 L300 250" fill="none" stroke="#1565c0" stroke-width="2.5" stroke-dasharray="8 5"/><text x="380" y="182" font-size="11" fill="#1565c0">Tour de piste main gauche 1 600 ft QNH (≈ 1 000 ft sol)</text>'
    + '<path d="' + (arr ? 'M120 470 L230 250' : 'M230 250 L120 470') + '" stroke="#ad562d" stroke-width="3" fill="none" marker-end="url(#ah)"/><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#ad562d"/></marker></defs>'
    + '<circle cx="120" cy="470" r="8" fill="#fff" stroke="#111" stroke-width="2"/><text x="135" y="474" font-size="12" font-weight="700">' + esc(arr ? 'Point d\'entrée — ' + nm : 'Sortie vers ' + nm) + '</text>'
    + '<rect x="520" y="330" width="280" height="150" fill="#f5f5f5" stroke="#111"/><text x="530" y="352" font-size="12" font-weight="700">' + (arr ? 'ARRIVÉE VFR' : 'DÉPART VFR') + ' — ' + esc(ic) + '</text>'
    + ['Altitude terrain 538 ft · QNH ATIS', 'Tour : 119,300 MHz [OFFICIEL, carte VAC]', 'Piste en service : ' + rw, arr ? 'Entrée : verticale point, 2 000 ft, puis TDP' : 'Sortie : montée 1 600 ft puis cap point', 'TMA Paris au-dessus : rester sous 1 500/2 500 ft', 'Carte VAC officielle : SIA (eAIP)'].map(function(t, i){ return '<text x="530" y="' + (372 + i * 17) + '" font-size="11">' + esc(t) + '</text>'; }).join('');
  return { svg: frameChart(ic + ' — ' + (arr ? 'ARRIVÉE VFR ET TOUR DE PISTE' : 'DÉPART VFR (sortie de zone)') + ' (schéma)', 'Toussus-le-Noble · ' + (arr ? 'arrivée depuis ' : 'sortie vers ') + nm + ' · d\'après la carte VAC [RÉFÉRENCÉ : SIA]', inner),
    txt: (arr ? 'Arrivée VFR ' : 'Départ VFR ') + ic + ' (schéma) : ' + (arr ? 'entrée par ' + nm + ', intégration en vent arrière main gauche à 1 600 ft QNH, piste ' + rw : 'décollage piste ' + rw + ', montée 1 600 ft, sortie vers ' + nm + ' puis 2 500 ft') + '. Vérifier la carte VAC officielle (SIA).' }; }
function paChart(c, arr){ var inner = '<rect x="330" y="240" width="200" height="40" rx="6" fill="#6b7a86" transform="rotate(-8 430 260)"/><line x1="350" y1="268" x2="520" y2="250" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/><text x="335" y="310" font-size="12" font-weight="700">PA Charles-de-Gaulle (R91) · cap ' + Math.round((window.__PS_RAFALE__ && __PS_RAFALE__.PA && __PS_RAFALE__.PA.hdg) || 250) + '° · 15 kt</text>'
    + (arr ? '<path d="M760 120 L520 120 Q440 120 440 180 L440 200 Q440 230 380 240" fill="none" stroke="#1565c0" stroke-width="2.5"/><text x="560" y="110" font-size="11" fill="#1565c0">Arrivée : passage à 800 ft, break, vent arrière, dernier virage</text><text x="80" y="420" font-size="11">Plan 3,5° au miroir optique · assiette constante · plein gaz au toucher · brins 1-3</text>'
       : '<path d="M520 250 L760 200" fill="none" stroke="#ad562d" stroke-width="3"/><text x="560" y="190" font-size="11" fill="#ad562d">Catapultage dans l\'axe, montée, rejoindre ' + esc(c.dest) + '</text><text x="80" y="420" font-size="11">Barre abaissée · retenue en place · plein gaz · salut à l\'officier catapulte · éjection</text>')
    + '<text x="80" y="445" font-size="11" fill="#c62828">Niveau public seulement : procédures détaillées non publiées [SIMULÉ].</text>';
  return { svg: frameChart('PA91 — ' + (arr ? 'APPONTAGE' : 'CATAPULTAGE') + ' (schéma)', 'Porte-avions Charles-de-Gaulle · exercice du simulateur', inner), txt: (arr ? 'Appontage' : 'Catapultage') + ' (schéma, niveau public) : ' + (arr ? 'arrivée 800 ft, break, plan 3,5°, brins.' : 'barre abaissée, retenue, plein gaz, éjection.') }; }

/* ---------- branchement ---------- */
/* ---------- corrections relevées en réunissant les documents de tous les parcours (26/12/2026) ---------- */
var D2 = Math.PI / 180, FT = 0.3048, DEG = { KPBI: 'KFLL', MYEH: 'MYNN', LFMN: 'LFML', JFKH: 'KLGA', KJRB: 'KLGA', CYQX: 'CYYT' }, NOMS = { KFLL: 'Fort Lauderdale', MYNN: 'Nassau', LFML: 'Marseille-Provence', CYYT: 'Saint-Jean de Terre-Neuve' };
var SILLAGE = { a320: 'M', b777: 'H', a350: 'H', a330: 'H', lj60: 'M', rafale: 'M', c172: 'L', s76: 'L', h125: 'L', r44: 'L' };   /* OACI Doc 4444 : L ≤ 7 000 kg, M < 136 000 kg, H ≥ 136 000 kg */
function corr(c){ if (!c) return c; if (c.k === 'a330') c.type = 'A339'; if (DEG[c.dest]) c.altn = DEG[c.dest]; if (c.etd && c.fh > 0) { var m = +c.etd.slice(0, 2) * 60 + +c.etd.slice(2) + Math.round(c.fh * 60); c.eta = String(Math.floor(m / 60) % 24).padStart(2, '0') + String(m % 60).padStart(2, '0'); } return c; }
function noms(t){ return t.replace(/\b(KFLL|MYNN|LFML|CYYT) \(\1\)/g, function(m, k){ return k + ' (' + NOMS[k] + ')'; }); }
function fplCorr(c, t){ var W = c.W || {}, L = c.L || {}, w = SILLAGE[c.k] || 'M', h = Math.max(0, ((L.block || 0) - (W.taxi || 0)) / (W.burn || 1)), mn = Math.round(h * 60), e = String(Math.floor(mn / 60)).padStart(2, '0') + String(mn % 60).padStart(2, '0');
  t = t.replace(/(TYPE \/ TURBULENCE \.+ \S+ \/ )[LMH]/, '$1' + w).replace(/(\n-[A-Z0-9]{3,4}\/)[LMH]-/, '$1' + w + '-').replace(/E\/\d{4}/g, 'E/' + e).replace(/(ROUTE \.\. N\d{4}(?:VFR|[FA]\d{3})) *\n?(16  DEST)/, '$1 DCT\n$2').replace(/(ROUTE \.\. N\d{4}VFR) *\n/, '$1 DCT\n').replace(/(\n-N\d{4}(?:VFR|[FA]\d{3})) *\n/, '$1 DCT\n');
  if (c.k === 'lj60' || c.k === 's76') t = t.replace(/P\/\d+/g, 'P/' + (((L.pax || 0) + (L.child || 0)) + 2)); return t; }
function aptChart(c){ var ic = c.dep, a = APTS[ic]; if (!a) return null; var rw = a.rw || []; if (!rw.length || ic === 'PA91') return { svg: frameChart(ic + (ic === 'PA91' ? ' — PONT D\'ENVOL (schéma)' : ' — HÉLISTATION (schéma)'), esc(a.n), '<circle cx="410" cy="260" r="120" fill="#6b7a86"/><text x="410" y="300" font-size="110" font-weight="700" fill="#fff" text-anchor="middle">' + (ic === 'PA91' ? '⚓' : 'H') + '</text><text x="410" y="420" font-size="14" text-anchor="middle">' + (ic === 'PA91' ? 'Pas de voie de circulation : l\'avion est guidé à la main jusqu\'à la catapulte.' : 'Pas de piste : l\'hélicoptère décolle et se pose sur la plate-forme.') + '</text>'), txt: (ic === 'PA91' ? 'Pont d\'envol ' : 'Hélistation ') + ic + ' (schéma) : ' + a.n + '. Aucune piste à rejoindre par des voies de circulation.' };
  var kx = 111320 * Math.cos(a.lat * D2), ky = 110540, P = rw.map(function(r){ return [(r[3] - a.lon) * kx, (r[2] - a.lat) * ky, (r[5] - a.lon) * kx, (r[4] - a.lat) * ky, r]; }), X = [], Y = []; P.forEach(function(q){ X.push(q[0], q[2]); Y.push(q[1], q[3]); });
  var x0 = Math.min.apply(0, X), x1 = Math.max.apply(0, X), y0 = Math.min.apply(0, Y), y1 = Math.max.apply(0, Y), k = Math.min(640 / Math.max(1, x1 - x0), 330 / Math.max(1, y1 - y0), 0.3), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, sx = function(x){ return 410 + (x - cx) * k; }, sy = function(y){ return 260 - (y - cy) * k; }, dr = c.mi && c.mi.depRw, L = [];
  var g = P.map(function(q){ var r = q[4], A1 = [sx(q[0]), sy(q[1])], B1 = [sx(q[2]), sy(q[3])], l = Math.round(gcKm(r[2], r[3], r[4], r[5]) * 1000), on = dr && (r[0] === dr || r[1] === dr); L.push(r[0] + '/' + r[1] + ' ' + nf(l) + ' m' + (on ? ' (départ prévu : ' + dr + ')' : ''));
    var u = B1[0] - A1[0], v = B1[1] - A1[1], n = Math.hypot(u, v) || 1, e = 16; function lab(p, s, t){ return '<text x="' + (p[0] + s * u / n * e).toFixed(0) + '" y="' + (p[1] + s * v / n * e + 5).toFixed(0) + '" font-size="14" font-weight="700" text-anchor="middle" fill="' + (t === dr ? '#c62828' : '#111') + '" paint-order="stroke" stroke="#fff" stroke-width="4">' + t + '</text>'; }
    return '<line x1="' + A1[0].toFixed(1) + '" y1="' + A1[1].toFixed(1) + '" x2="' + B1[0].toFixed(1) + '" y2="' + B1[1].toFixed(1) + '" stroke="' + (on ? '#c62828' : '#444') + '" stroke-width="9"/>' + lab(A1, -1, r[0]) + lab(B1, 1, r[1]); }).join('');
  g += '<path d="M780 110 L772 134 L780 128 L788 134 Z" fill="#111"/><text x="780" y="104" text-anchor="middle" font-size="13" font-weight="700">N</text><line x1="40" y1="478" x2="' + (40 + 1000 * k).toFixed(0) + '" y2="478" stroke="#111" stroke-width="3"/><text x="40" y="470" font-size="12">1 000 m</text><text x="300" y="484" font-size="12">Altitude du terrain : ' + Math.round((a.elev || 0) / FT) + ' ft</text>';
  return { svg: frameChart(ic + ' — CARTE D\'AÉRODROME (pistes à l\'échelle)', esc(a.n) + ' · seuils réels des pistes ; voies de circulation et parkings : voir la carte officielle', g), txt: 'Carte d\'aérodrome ' + ic + ' (pistes à l\'échelle, seuils réels) : ' + a.n + '.\nPistes : ' + L.join(' ; ') + '.\nVoies de circulation, points d\'attente et fréquences : carte officielle (AIP).' }; }

function init(){ var D = DOCS.D;
  function wrap(id, f){ var d = D[id]; if (!d || d.__psm) return; var o = d.gen; d.gen = function(c){ var r = null; try { r = f(c, o); } catch (e) { console.warn('docsmis ' + id, e); } return r || o.call(this, c); }; d.__psm = 1; }
  function title(id, f){ var d = D[id]; if (!d) return; var t0 = d.t, last = 0, cache = t0; try { Object.defineProperty(d, 't', { configurable: true, get: function(){ var n = Date.now(); if (n - last > 700) { last = n; try { cache = f(DOCS.ctx(), t0) || t0; } catch (e) { cache = t0; } } return cache; } }); } catch (e) {} }
  wrap('ofp', function(c, o){ var r = o.call(this, c), pf = prof(c), L = legs(c); if (!r || !r.txt) return r; var mean = L.length ? L.reduce(function(s, l){ return s - l.hw * l.d; }, 0) / L[L.length - 1].cum : 0;
    var t = r.txt.replace(/NIVEAU FL350 {2}MACH 0\.78|ALTITUDE 1 000 ft VFR/, pf.lvl).replace(/VENT MOYEN [^\n]*/, 'VENT MOYEN ' + (Math.abs(mean) < 0.5 ? 'calme' : (mean >= 0 ? '+' : '−') + Math.abs(Math.round(mean)) + ' kt (' + (mean >= 0 ? 'arrière' : 'de face') + ') [ESTIMÉ, carte vectorielle des vents]'));
    var code = pf.fl[0] === 'F' ? pf.fl.slice(1) : String(+pf.fl.slice(1) * 100); t = t.replace(/(LOG DE NAVIGATION[\s\S]*?\n)([\s\S]*?)(\n\nROUTE ATC)/, function(m, a, b, z){ return a + b.split('\n').map(function(l){ return l.replace(/( \d{3}) {3}(350|010) /, function(m, rv){ return rv + '  ' + code.padStart(4) + ' '; }); }).join('\n') + z; });
    t = t.replace(/(\d+):60\b/g, function(m, h){ return (+h + 1) + ':00'; });   /* 6:60 → 7:00 */
    if (pf.cls === 'ga') t = t.replace('PRÉPARÉ PAR : OCC / dispatch', 'PRÉPARÉ PAR : le pilote (log de navigation VFR)');
    if (pf.cls === 'mil') t = t.replace('PRÉPARÉ PAR : OCC / dispatch', 'PRÉPARÉ PAR : bureau des opérations de la flottille [SIMULÉ]');
    return { txt: t }; });
  wrap('fpl', function(c, o){ var r = o.call(this, c), pf = prof(c); if (!r || !r.txt || pf.cls === 'heli') return r; var P = pts(c), mid = P.slice(1, -1).map(function(q){ return q[0]; }).filter(function(n){ return n && !/^\d/.test(n); });
    var t = r.txt.replace(/( 8 {2}RÈGLES \/ TYPE DE VOL \.+ )[^\n]*/, '$1' + pf.rules).replace(pf.cls === 'jet' ? /(15 {2}VITESSE \/ NIVEAU \/ ROUTE \.\. )N\d{4}[FA]\d{3}\s*/ : /(15 {2}VITESSE \/ NIVEAU \/ ROUTE \.\. )N\d{4}[FA]\d{3}[^\n]*/, '$1' + pf.spd + pf.fl + ' ' + (pf.cls === 'jet' ? '' : (mid.join(' DCT ') || 'DCT')));
    var pob = pf.cls === 'mil' ? 1 : pf.cls === 'ga' ? 1 + ((c.L && c.L.pax) || 0) : 0;
    t = t.replace(/\n-N\d{4}[FA]\d{3}([^\n]*)/, function(m, rest){ return '\n-' + pf.spd + pf.fl + (pf.cls === 'jet' ? rest : ' ' + (mid.join(' DCT ') || 'DCT')); });
    if (pf.cls !== 'jet') t = t.replace(/(\(FPL-[A-Z0-9]+-)IS/, '$1' + (pf.cls === 'ga' ? 'VG' : 'IM'));
    if (pf.cls === 'ga') t = t.replace(/(\n-C172\/L-)\S+/, '$1SY/C').replace(/\n-PBN\/\S+ /, '\n-');
    if (pob) t = t.replace(/(\n-E\/\d+ P\/)\d+/, '$1' + pob);
    if (pf.cls === 'ga') t = t.replace(/(10 {2}ÉQUIPEMENT \.+ )[^\n]*/, '$1SY / C (VHF, transpondeur mode C)').replace(/PBN\/\S+ /, '').replace(/(19 {2}AUTONOMIE \/ POB \.+ E\/\d+ P\/)\d+/, '$1' + (1 + ((c.L && c.L.pax) || 0)));
    if (pf.cls === 'mil') t = t.replace(/OPR\/AIR TRAJECTOIRES/, 'OPR/MARINE NATIONALE RMK/EXERCICE SIMULATEUR').replace(/(19 {2}AUTONOMIE \/ POB \.+ E\/\d+ P\/)\d+/, '$11');
    return { txt: t }; });
  wrap('perf', function(c){ var t = perfTxt(c); return t ? { txt: t + '\n\nEXEMPLE PÉDAGOGIQUE — ne pas utiliser pour la navigation réelle.' } : null; });
  wrap('checklist', function(c, o){ var t = ckTxt(c); if (t) return { txt: t }; if (c.k === 'a350' || c.k === 'a330') { var r = o.call(this, c); if (r && r.txt) return { txt: r.txt.replace(/^A320 — /, c.k === 'a330' ? 'AIRBUS A330-900 — ' : 'AIRBUS A350-900 — ') }; } return null; });
  wrap('notam', function(c){ return c.fw ? { txt: notamTxt(c) } : null; });
  wrap('notoc', function(c){ var pf = prof(c); if (pf.cls === 'ga') return { txt: 'NOTOC — sans objet : avion léger, pas de soute de fret ni de marchandises dangereuses.\nBagages : ' + Math.round(((c.L && c.L.bagM) || 10)) + ' kg en soute à bagages arrière (max 54 kg, zone 1).\nObjets interdits à bord : jerricans, bouteilles de gaz, batteries lithium non protégées.' };
    if (pf.cls === 'mil') return { txt: 'NOTOC — sans objet : avion de combat monoplace.\nEmports de l\'exercice : configuration d\'entraînement (sans armement réel) [SIMULÉ].' }; return null; });
  wrap('techlog', function(c, o){ var r = o.call(this, c), pf = prof(c); if (!r || !r.txt || (pf.cls !== 'ga' && pf.cls !== 'mil')) return r;
    var e = pf.cls === 'ga' ? '  1. Éclairage du compas inopérant — vol de jour uniquement — placard posé.\n  2. Joint de porte droite usé — contrôlé, conforme — clôturé.' : '  1. Voyant d\'éclairage de console gauche faible — sans incidence, report — placard posé.\n  2. Visite après vol précédent : RAS — clôturé.';
    return { txt: r.txt.replace(/ {2}1\. Liseuse[^\n]*\n {2}2\.[^\n]*/, e).replace(/ {2}·  PNEUS[^\n]*/, '').replace(/moteurs complétés/, pf.cls === 'ga' ? 'moteur complété (6 qt)' : 'moteurs complétés') }; });
  wrap('loadsheet', function(c, o){ var pf = prof(c); if (pf.cls !== 'mil') return null; var W = c.W || {}, L = c.L || {}, dow = (W.dow || 10600) - 95,   /* le pilote est compté à part */ fuel = (L.block || W.fuelMax || 4700) - (W.taxi || 150), tow = dow + 95 + fuel;
    return { txt: 'DEVIS DE MASSE — RAFALE M ' + c.reg + '   ' + c.dep + '-' + c.dest + '   ' + c.date + '  [SIMULÉ, niveau public]\n\nMASSE À VIDE ÉQUIPÉE ...................   ' + nf(dow) + ' kg\nPILOTE ÉQUIPÉ ..........................       95 kg\nEMPORTS ................................        0 kg (configuration d\'entraînement)\nCARBURANT INTERNE AU DÉCOLLAGE .........   ' + nf(fuel) + ' kg\n---------------------------------------------------------------\nMASSE AU DÉCOLLAGE .....................   ' + nf(tow) + ' kg   max ' + nf(W.mtow || 24500) + ' kg ' + (tow <= (W.mtow || 24500) ? 'OK' : 'DÉPASSÉE') + '\nMASSE À L\'ATTERRISSAGE PRÉVUE ...........   ' + nf(tow - (L.trip || 0)) + ' kg' + (/^PA/.test(c.dest) ? '   (appontage : respecter la masse maximale d\'appontage)' : '') + '\n\nCentrage : géré par les commandes de vol électriques (avion instable par conception) — pas de calcul manuel.' }; });
  wrap('sid', function(c){ var pf = prof(c); if (pf.cls === 'ga') return vfrChart(c, false); if (pf.cls === 'mil' && /^PA/.test(c.dep)) return paChart(c, false); return null; });
  wrap('app', function(c){ var pf = prof(c); if (pf.cls === 'ga') return vfrChart(c, true); if (pf.cls === 'mil' && /^PA/.test(c.dest)) return paChart(c, true); return null; });
  wrap('wintem', function(c, o){ var pf = prof(c); if (pf.cls === 'jet') { if (pf.fl === 'F350') return null; var r = o.call(this, c), L = pf.fl.replace('F', 'FL'); if (r) { if (r.svg) r.svg = r.svg.replace(/FL340 \(250 hPa\)/g, L + ' (≈ 180 hPa)').replace(/FL340/g, L); if (r.txt) r.txt = r.txt.replace(/FL340/g, L); } return r; } var v = vents(c); return { html: v.html, txt: v.txt }; });
  wrap('apt', aptChart); try { delete D.apt.__psm; D.apt.fw = 0; } catch (e) {}
  if (D.fpl) { var f0 = D.fpl.gen; D.fpl.gen = function(c){ var r = f0.call(this, c); if (r && r.txt) r = { txt: fplCorr(c, r.txt) }; return r; }; }
  if (D.ofp) { var g0 = D.ofp.gen; D.ofp.gen = function(c){ var r = g0.call(this, c); if (r && r.txt && /NaN/.test(r.txt)) { var L = c.L || {}, W = c.W || {}; r = { txt: r.txt.replace(/VENT MOYEN −?\+?NaN[^\n]*/, 'VENT MOYEN calme').replace(/( +)NaN$/gm, function(m, e){ var v = nf((L.block || 0) - (W.taxi || 0) - (L.trip || 0)); return ' '.repeat(Math.max(1, e.length + 3 - v.length)) + v; }).replace(/NaN/g, '0') }; } return r; }; }
  Object.keys(D).forEach(function(id){ var d = D[id], g1 = d.gen; if (typeof g1 !== 'function') return; d.gen = function(c){ var r = g1.call(this, corr(c)); if (r && r.txt && /KFLL|MYNN|LFML|CYYT/.test(r.txt)) { r = Object.assign({}, r, { txt: noms(r.txt) }); } return r; }; Object.keys(g1).forEach(function(k){ d.gen[k] = g1[k]; }); });
  ['sid', 'app'].forEach(function(id){ var d = D[id], g2 = d && d.gen; if (!g2) return; d.gen = function(c){ var r = g2.call(this, c); if (r && r.svg) r = Object.assign({}, r, { svg: r.svg.replace(/Élévation (\d+) ft/g, function(m, v){ return 'Élévation ' + Math.round(v / 0.3048) + ' ft'; }) }); return r; }; Object.keys(g2).forEach(function(k){ d.gen[k] = g2[k]; }); });   /* altitude du terrain donnée en mètres par le moteur */
  if (D.perf && D.sid) { var p0 = D.perf.gen; D.perf.gen = function(c){ var r = p0.call(this, c), q = null; try { q = /SID \S+ (\d\d[LRC]?)/.exec(D.sid.gen(c).txt || ''); } catch (e) {} if (r && r.txt && q) r = { txt: r.txt.replace(/RWY \d\d[LRC]?/, 'RWY ' + q[1]) }; return r; }; Object.keys(p0).forEach(function(k){ D.perf.gen[k] = p0[k]; }); }   /* même piste que la carte de départ (Orly affichait une 27L qui n'existe pas) */
  if (DOCS.ctx) { var c0 = DOCS.ctx; DOCS.ctx = function(){ return corr(c0.apply(this, arguments)); }; }
  title('wintem', function(c){ var pf = prof(c); return pf.cls === 'jet' ? 'Carte des vents et températures (WINTEM ' + pf.fl.replace('F', 'FL') + ')' : 'Carte des vents et températures (' + (pf.ft >= 10000 ? 'FL' + Math.round(pf.ft / 100) : nf(pf.ft) + ' ft') + ')'; });
  title('sid', function(c){ var pf = prof(c); return pf.cls === 'ga' ? 'Carte de départ VFR (sortie de zone)' : pf.cls === 'mil' && /^PA/.test(c.dep) ? 'Catapultage depuis le porte-avions' : 'Carte de départ (SID) ' + c.dep; });
  title('app', function(c){ var pf = prof(c); return pf.cls === 'ga' ? 'Carte d\'arrivée VFR (tour de piste)' : pf.cls === 'mil' && /^PA/.test(c.dest) ? 'Appontage sur le porte-avions' : 'Carte d\'approche ILS ' + c.dest; });
  D.vents = { t: 'Carte vectorielle des vents (trajet)', cat: 'Météo', gen: function(c){ return vents(c); } };
  D.gps = { t: 'Carte GPS pointée (coordonnées des points)', cat: 'Plan de vol', gen: function(c){ return gps(c); } };
  /* rattachement aux étapes « briefing / dossier » */
  try { (DOCS.MAP || []).forEach(function(m){ if (m && m[1] && m[1].indexOf('wintem') >= 0 && m[1].indexOf('vents') < 0) m[1].push('vents', 'gps'); }); } catch (e) {}
  /* points du trajet Rafale (base et porte-avions), pour la carte de route, la carte GPS et la carte des vents */
  if (window.TRAJET && !TRAJET.__psm) { var T0 = window.TRAJET; window.TRAJET = function(mi){ var r = T0.apply(this, arguments); try { mi = mi || (typeof MI !== 'undefined' ? MI : null); if (r && mi && mi.ac === 'rafale' && r.pts.length <= 2) r = rafTraj(mi, r); } catch (e) {} return r; }; window.TRAJET.__psm = 1; }
  window.__PS_DOCSMIS__ = { prof: prof, legs: legs, vents: vents, gps: gps, windAt: windAt }; }
function rafTraj(mi, r){ var PA = (window.__PS_RAFALE__ && __PS_RAFALE__.PA) || { lat: 48.2, lon: -5.2, hdg: 250 }, J = APTS.LFRJ, rs = null; try { rs = rwStart('LFRJ', '25'); } catch (e) {}
  var hd = rs ? rs.hdg : 255, off = function(la, lo, h, d){ var b = h * R, dr = d / 6371; var la2 = Math.asin(Math.sin(la * R) * Math.cos(dr) + Math.cos(la * R) * Math.sin(dr) * Math.cos(b)), lo2 = lo * R + Math.atan2(Math.sin(b) * Math.sin(dr) * Math.cos(la * R), Math.cos(dr) - Math.sin(la * R) * Math.sin(la2)); return [la2 / R, lo2 / R]; };
  var thr = rs ? [rs.lat, rs.lon] : [J.lat, J.lon], back = (hd + 180) % 360, P = [], dep = r.dep || (r.pts[0] && r.pts[0][0]), dest = mi.dest;
  function A(k){ return k === 'PA91' ? ['PA91', PA.lat, PA.lon] : [k, APTS[k].lat, APTS[k].lon]; }
  P.push(A(dep).concat(['DÉP']));
  if (dep === 'PA91' && dest === 'PA91') { var a1 = off(PA.lat, PA.lon, (PA.hdg + 180) % 360, 9), a2 = off(PA.lat, PA.lon, PA.hdg, 9); P.push(['ARRIÈRE', a1[0], a1[1], 'circuit'], ['AVANT', a2[0], a2[1], 'circuit'], ['INITIALE', off(PA.lat, PA.lon, (PA.hdg + 180) % 360, 5)[0], off(PA.lat, PA.lon, (PA.hdg + 180) % 360, 5)[1], 'appontage']); }
  else if (dest === 'LFRJ') { if (dep === 'LFRJ') { var d1 = off(thr[0], thr[1], hd, 8), d2 = off(d1[0], d1[1], (hd + 90) % 360, 6.5); P.push(['VENT ARR.', d2[0], d2[1], 'circuit']); }
    var iaf = off(thr[0], thr[1], back, 16), faf = off(thr[0], thr[1], back, 8); P.push(['IAF', iaf[0], iaf[1], 'approche'], ['FAF', faf[0], faf[1], 'approche']); }
  else if (dest === 'PA91') { var ini = off(PA.lat, PA.lon, (PA.hdg + 180) % 360, 18), br = off(PA.lat, PA.lon, (PA.hdg + 180) % 360, 5); P.push(['INITIALE', ini[0], ini[1], 'approche'], ['BREAK', br[0], br[1], 'appontage']); }
  P.push(A(dest).concat(['ARR']));
  var k = 0; for (var i = 1; i < P.length; i++) k += km(P[i - 1], P[i]); return { dep: dep, dest: dest, pts: P, km: k }; }
boot();
})();`;
