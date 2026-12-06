/** Cartes et météo du dossier de vol propres au vol choisi (demande de l'auteur du 06/12/2026 15:45 : « les cartes du plan de vol
 *  ne correspondent pas aux vols sélectionnés… si je choisis vol Réunion → Paris on doit avoir les données météo, soit sélectionnées
 *  dans les boutons, soit accessibles de windy.com… les cartes de plan de vol doivent montrer toutes les étapes (METAR etc.) suivant
 *  chaque choix »).
 *
 *  Avant : la carte de route, la TEMSI et la WINTEM étaient dessinées pour New York → Paris quel que soit le vol (titre « Atlantique
 *  Nord », courant-jet et orages placés près de Terre-Neuve) ; la SID était toujours « KJFK 31L » ; les TAF étaient des exemples
 *  figés du 02/12, sans lien avec la météo choisie.
 *  Maintenant (avions) :
 *   - carte de route : cadrée sur le trajet, chaque point avec la distance cumulée, et les aérodromes du trajet avec leur METAR ;
 *   - TEMSI : météo choisie (zones), stations METAR du trajet colorées selon les conditions (VMC / IMC), phénomènes de saison
 *     placés selon les latitudes réellement survolées [ESTIMÉ] ;
 *   - WINTEM : grille de vents et températures sur la zone du trajet [ESTIMÉ], composante moyenne de vent sur la route ;
 *   - METAR et TAF : départ, destination, dégagement et aérodromes du trajet ; TAF construite sur le METAR en vigueur [ESTIMÉ] ;
 *   - SID et approche : terrain et piste du vol choisi ;
 *   - lien Windy (vraie météo, centrée sur le trajet) dans les documents météo et dans la salle de préparation.
 *  Les fonctions de dessin du moteur (XY, grid, rline, svgW…) sont passées par le crochet ajouté dans prepare(). */
export const CARTES_EXT = String.raw`(function(){
if (window.__PS_CARTES__) return;
var D2 = Math.PI / 180;
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function km(a, b, c, d){ var p1 = a * D2, p2 = c * D2, dl = (d - b) * D2, x = Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl); return 6371 * Math.acos(Math.max(-1, Math.min(1, x))); }
function pts(r){ return (r || []).map(function(q){ return typeof q[0] === 'string' ? { n: q[0], la: +q[1], lo: +q[2], t: q[3] || '' } : { n: q[2] || '', la: +q[0], lo: +q[1], t: '' }; }).filter(function(q){ return isFinite(q.la) && isFinite(q.lo); }); }
/* distance d'un point à la route (approximation : au plus proche des points intermédiaires, route découpée tous les 50 km) */
function dense(P){ var o = []; for (var i = 0; i < P.length - 1; i++) { var a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(km(a.la, a.lo, b.la, b.lo) / 50)); for (var k = 0; k < n; k++) o.push([a.la + (b.la - a.la) * k / n, a.lo + (b.lo - a.lo) * k / n]); } var z = P[P.length - 1]; if (z) o.push([z.la, z.lo]); return o; }
function dRoute(Dn, la, lo){ var m = 1e9; for (var i = 0; i < Dn.length; i++) { var d = km(la, lo, Dn[i][0], Dn[i][1]); if (d < m) m = d; } return m; }

/* ---------- METAR : lecture minimale pour la catégorie de vol ---------- */
function raw(ic, H){ try { var m = (typeof WXS !== 'undefined' && WXS.met && WXS.met[ic]) || null; if (m && m.raw) return 'METAR ' + String(m.raw).replace(/^METAR /, ''); } catch (e) {} try { var s = H && H.metar ? H.metar(ic) : ''; if (s && !/NIL|pas de station/.test(s)) return s; } catch (e) {} return ''; }
function parse(s){ if (!s) return null; var o = { vis: 9999, ceil: 99999, wx: '', wind: '' }; var t = s.split(/\s+/);
  t.forEach(function(g){ var m;
    if (g === 'CAVOK') { o.vis = 9999; }
    else if (/^\d{4}$/.test(g)) o.vis = +g;
    else if ((m = /^(\d+)(?:\/(\d+))?SM$/.exec(g))) o.vis = Math.round((m[2] ? m[1] / m[2] : +m[1]) * 1609);
    else if ((m = /^(BKN|OVC|VV)(\d{3})/.exec(g))) o.ceil = Math.min(o.ceil, +m[2] * 100);
    else if (/^(\d{3}|VRB)\d{2,3}(G\d{2,3})?KT$/.test(g)) o.wind = g;
    else if (/^(\+|-|VC)?(TS|SH|FZ)?(RA|SN|DZ|GR|GS|FG|BR|HZ|PL|SQ|FC|SS|DS)+$/.test(g) || /^(\+|-)?TS/.test(g)) o.wx += (o.wx ? ' ' : '') + g; });
  o.cat = o.vis < 1600 || o.ceil < 500 ? 'LIFR' : o.vis < 5000 || o.ceil < 1000 ? 'IFR' : o.vis < 8000 || o.ceil < 3000 ? 'MVFR' : 'VFR';
  o.ts = /TS|CB/.test(s); return o; }
var CATC = { VFR: '#2e7d32', MVFR: '#1565c0', IFR: '#c62828', LIFR: '#8e24aa' };
var CATL = { VFR: 'conditions à vue (VMC)', MVFR: 'conditions marginales', IFR: 'conditions aux instruments (IMC)', LIFR: 'IMC sévères (sous les minima courants)' };
/* aérodromes du vol : départ, destination, dégagement, puis aérodromes à moins de 250 km du trajet qui ont un METAR */
function stations(c, P, H){ var L = [[c.dep, 'Départ'], [c.dest, 'Destination'], [c.altn, 'Dégagement']], seen = {}, Dn = dense(P);
  L = L.filter(function(x){ if (!x[0] || seen[x[0]]) return false; seen[x[0]] = 1; return true; });
  try { for (var k in APTS) { if (seen[k]) continue; var a = APTS[k]; if (!a || a.heli || !raw(k, null)) continue; var d = dRoute(Dn, a.lat, a.lon); if (d < 250) { L.push([k, 'En route']); seen[k] = 1; } } } catch (e) {}
  return L.map(function(x){ var a = (typeof APTS !== 'undefined' && APTS[x[0]]) || null, s = raw(x[0], H); return { ic: x[0], role: x[1], la: a ? a.lat : null, lo: a ? a.lon : null, n: H && H.apN ? H.apN(x[0]) : x[0], metar: s, p: parse(s) }; }); }

/* ---------- météo choisie (boutons) ---------- */
function chosen(){ try { var M = window.__PS_MET__; if (!M) return ''; var R = (window.__PS_WXMOD__ && __PS_WXMOD__.regions) ? __PS_WXMOD__.regions() : (M.regions || []); var k = M.k || 'reel';
  var lab = { reel: 'météo réelle (relevés)', sec: 'temps sec', nuageux: 'nuageux', pluie: 'pluie', brouillard: 'brouillard', neige: 'neige', vent: 'vent fort', orage: 'orage', grele: 'grêle', tempete: 'tempête', ouragan: 'ouragan', givrage: 'givrage' }[k] || k;
  if (k === 'combo') lab = 'combinaison : ' + (M.set || []).join(', ');
  return lab + (R && R.length ? ' · ' + R.length + ' zone(s) choisie(s)' : ''); } catch (e) { return ''; } }
function windy(P){ var la = 0, lo = 0; P.forEach(function(q){ la += q.la; lo += q.lo; }); la /= P.length || 1; lo /= P.length || 1;
  var span = 0; P.forEach(function(q){ span = Math.max(span, km(la, lo, q.la, q.lo)); }); var z = span > 4000 ? 3 : span > 1500 ? 4 : span > 500 ? 5 : 7;
  return { url: 'https://www.windy.com/?' + la.toFixed(2) + ',' + lo.toFixed(2) + ',' + z, embed: 'https://embed.windy.com/embed2.html?lat=' + la.toFixed(2) + '&lon=' + lo.toFixed(2) + '&zoom=' + z + '&level=surface&overlay=wind&product=ecmwf&menu=&message=true&marker=&calendar=now&pressure=true&type=map&location=coordinates&detail=&metricWind=kt&metricTemp=%C2%B0C' }; }

/* ---------- dessin commun ---------- */
function stepOf(p){ var s = p.x1 - p.x0; return s > 60 ? 10 : s > 25 ? 5 : s > 8 ? 2 : 1; }
function stationsSvg(p, H, S){ return S.filter(function(s){ return s.la != null; }).map(function(s){ var c = H.XY(p, s.lo, s.la), col = s.p ? CATC[s.p.cat] : '#777';
  if (c[0] < -10 || c[0] > p.W + 10 || c[1] < -10 || c[1] > p.H + 10) return '';
  return '<rect x="' + (c[0] - 6).toFixed(1) + '" y="' + (c[1] - 6).toFixed(1) + '" width="12" height="12" fill="' + col + '" stroke="#fff" stroke-width="1.5" transform="rotate(45 ' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ')"/>'
    + '<text x="' + (c[0] + 9).toFixed(1) + '" y="' + (c[1] + 14).toFixed(1) + '" font-size="10" font-weight="700" fill="' + col + '">' + esc(s.ic) + (s.p ? ' ' + s.p.cat + (s.p.ts ? ' TS' : '') : ' (pas de METAR)') + '</text>'; }).join(''); }
function legend(p, y, items){ var x = 8, o = ''; items.forEach(function(it){ o += '<rect x="' + x + '" y="' + (y - 9) + '" width="10" height="10" fill="' + it[0] + '"/><text x="' + (x + 14) + '" y="' + y + '" font-size="10" fill="#222">' + esc(it[1]) + '</text>'; x += 20 + it[1].length * 5.6; }); return '<rect x="4" y="' + (y - 14) + '" width="' + Math.min(p.W - 8, x) + '" height="18" fill="#fff" fill-opacity=".85"/>' + o; }
function head(p, t, sub){ return '<rect x="0" y="0" width="' + p.W + '" height="' + (sub ? 40 : 26) + '" fill="#fff" fill-opacity=".86"/><text x="10" y="18" font-size="13" font-weight="700">' + esc(t) + '</text>' + (sub ? '<text x="10" y="33" font-size="10" fill="#333">' + esc(sub) + '</text>' : ''); }
function isNA(c){ return /^(KJFK|LFPG)$/.test(c.dep) && /^(KJFK|LFPG)$/.test(c.dest); }

/* ---------- carte de route ---------- */
function route(c, p, r, H){ if (!c.fw) return null; var P = pts(r); if (P.length < 2) return null; var S = stations(c, P, H);
  var acc = 0, lab = '', tbl = []; P.forEach(function(q, i){ if (i) acc += km(P[i - 1].la, P[i - 1].lo, q.la, q.lo); var x = H.XY(p, q.lo, q.la);
    tbl.push(q.n + (i ? ' (' + Math.round(acc / 1.852).toLocaleString('fr-FR') + ' NM)' : '')); if (i && i < P.length - 1) lab += '<text x="' + (x[0] - 7).toFixed(1) + '" y="' + (x[1] + 4).toFixed(1) + '" text-anchor="end" font-size="9" fill="#5a1838">' + Math.round(acc / 1.852) + ' NM</text>'; });
  var inner = H.grid(p, stepOf(p)) + H.rline(p, r) + lab + stationsSvg(p, H, S)
    + head(p, 'CARTE DE ROUTE ' + c.dep + ' → ' + c.dest + ' — ' + Math.round(acc / 1.852).toLocaleString('fr-FR') + ' NM (' + Math.round(acc).toLocaleString('fr-FR') + ' km) — schéma', 'Trait rouge : route du plan de vol, distances cumulées en NM · losanges : aérodromes du trajet et leur METAR (vert VMC, bleu marginal, rouge IMC, violet IMC sévères)')
    + legend(p, p.H - 6, [[CATC.VFR, 'VMC'], [CATC.MVFR, 'marginal'], [CATC.IFR, 'IMC'], [CATC.LIFR, 'IMC sévères']]);
  return { svg: H.svgW(p, inner, 'Carte de route'), txt: 'Carte de route ' + c.dep + ' → ' + c.dest + ' (schéma) : ' + tbl.join(' → ') + '\n\nMETAR des aérodromes du trajet :\n' + S.map(function(s){ return s.role + ' ' + s.ic + ' : ' + (s.metar || 'pas de METAR disponible') + (s.p ? ' → ' + CATL[s.p.cat] : ''); }).join('\n') };
}

/* ---------- TEMSI ---------- */
function temsi(c, p, r, H){ if (!c.fw) return null; var P = pts(r); if (P.length < 2) return null; var S = stations(c, P, H);
  var la0 = Math.min.apply(null, P.map(function(q){ return q.la; })), la1 = Math.max.apply(null, P.map(function(q){ return q.la; })), o = '', txt = [];
  var mo = new Date().getUTCMonth(), itcz = mo >= 5 && mo <= 8 ? 8 : mo >= 11 || mo <= 2 ? -5 : 2;   /* zone de convergence intertropicale : position moyenne de saison */
  function band(lat, col, l, dash, w){ var a = H.XY(p, p.x0, lat), b = H.XY(p, p.x1, lat); if (a[1] < 30 || a[1] > p.H - 20) return ''; return '<line x1="0" y1="' + a[1].toFixed(1) + '" x2="' + p.W + '" y2="' + b[1].toFixed(1) + '" stroke="' + col + '" stroke-width="' + (w || 4) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' opacity=".8"/><text x="' + (p.W - 8) + '" y="' + (a[1] - 5).toFixed(1) + '" text-anchor="end" font-size="11" font-weight="700" fill="' + col + '">' + esc(l) + '</text>'; }
  if (la0 <= itcz + 4 && la1 >= itcz - 4) { var a = H.XY(p, p.x0, itcz + 4), b = H.XY(p, p.x0, itcz - 4); o += '<rect x="0" y="' + a[1].toFixed(1) + '" width="' + p.W + '" height="' + Math.max(4, b[1] - a[1]).toFixed(1) + '" fill="#c6282818" stroke="#c62828" stroke-dasharray="3 3"/>'
      + '<text x="10" y="' + ((a[1] + b[1]) / 2 + 4).toFixed(1) + '" font-size="11" font-weight="700" fill="#c62828">ZCIT (pot au noir) : ISOL/OCNL EMBD CB XXX/450 [ESTIMÉ, position de saison ' + Math.abs(itcz) + '°' + (itcz >= 0 ? 'N' : 'S') + ']</text>'; txt.push('zone de convergence intertropicale vers ' + Math.abs(itcz) + '°' + (itcz >= 0 ? 'N' : 'S') + ' : cumulonimbus noyés jusqu\'au FL450'); }
  [[35, 'JET SUBTROPICAL FL390 ≈ 110 kt [ESTIMÉ]'], [-30, 'JET SUBTROPICAL FL390 ≈ 100 kt [ESTIMÉ]'], [52, 'JET POLAIRE FL340 ≈ 130 kt [ESTIMÉ]'], [-50, 'JET POLAIRE FL320 ≈ 120 kt [ESTIMÉ]']].forEach(function(j){ if (la0 - 6 <= j[0] && la1 + 6 >= j[0]) { o += band(j[0], '#2e7d32', j[1], '', 5); txt.push(j[1].replace(' [ESTIMÉ]', '') + ' vers ' + Math.abs(j[0]) + '°' + (j[0] >= 0 ? 'N' : 'S')); } });
  [[42, 'CAT MOD FL300/380'], [-38, 'CAT MOD FL300/380']].forEach(function(t){ if (la0 - 4 <= t[0] && la1 + 4 >= t[0]) { var mid = P[Math.floor(P.length / 2)], x = H.XY(p, (p.x0 + p.x1) / 2, t[0]); o += '<ellipse cx="' + x[0].toFixed(1) + '" cy="' + x[1].toFixed(1) + '" rx="120" ry="26" fill="none" stroke="#e65100" stroke-width="2.5" stroke-dasharray="10 5"/><text x="' + (x[0] - 110).toFixed(1) + '" y="' + (x[1] - 30).toFixed(1) + '" font-size="11" font-weight="700" fill="#e65100">TURB ' + t[1] + ' [ESTIMÉ]</text>'; txt.push('turbulence en ciel clair possible ' + t[1]); } });
  var tropo = function(la){ var a = Math.abs(la); return a < 25 ? 'FL450' : a < 40 ? 'FL390' : 'FL330'; };
  [0.2, 0.5, 0.8].forEach(function(f){ var q = P[Math.min(P.length - 1, Math.round(f * (P.length - 1)))], x = H.XY(p, q.lo, q.la); o += '<rect x="' + (x[0] - 18).toFixed(1) + '" y="' + (x[1] + 12).toFixed(1) + '" width="40" height="15" fill="#fff" stroke="#111"/><text x="' + (x[0] + 2).toFixed(1) + '" y="' + (x[1] + 23).toFixed(1) + '" font-size="9.5" text-anchor="middle">' + tropo(q.la).slice(2) + '</text>'; });
  var bad = S.filter(function(s){ return s.p && (s.p.cat === 'IFR' || s.p.cat === 'LIFR' || s.p.ts); });
  var inner = H.grid(p, stepOf(p)) + o + H.rline(p, r, '#c2185b', 2) + stationsSvg(p, H, S)
    + head(p, 'TEMSI / SIGWX FL250–630 — ' + c.dep + ' → ' + c.dest + ' — VALIDITÉ ' + String(new Date().getUTCHours()).padStart(2, '0') + ' UTC (schéma)', 'Météo choisie : ' + (chosen() || '—') + ' · vert : courant-jet · rouge : cumulonimbus · orange : turbulence · encadrés : tropopause (FL) · losanges : METAR du trajet');
  return { svg: H.svgW(p, inner, 'TEMSI'), txt: 'TEMSI ' + c.dep + ' → ' + c.dest + ' (schéma) : ' + (txt.length ? txt.join(' ; ') : 'pas de phénomène de saison notable sur ces latitudes') + '.\nMétéo choisie : ' + (chosen() || '—') + '.\n' + (bad.length ? 'Aérodromes en IMC ou orage : ' + bad.map(function(s){ return s.ic + ' (' + s.p.cat + (s.p.ts ? ', orage' : '') + ')'; }).join(', ') + '.' : 'Aucun aérodrome du trajet en IMC d\'après les METAR.') + '\nPhénomènes de saison [ESTIMÉ] : positions moyennes, à confirmer avec une vraie carte (Windy, Météo-France Aéroweb).' };
}

/* ---------- WINTEM FL340 [ESTIMÉ] : vents d'ouest aux latitudes moyennes, d'est sous les tropiques ---------- */
function windAt(la, lo){ var a = Math.abs(la), dir, spd; if (a < 22) { dir = 80 + (la < 0 ? 20 : 0); spd = Math.round(15 + Math.max(0, 12 - Math.abs(la - 8)) * 2); } else { dir = 260 + Math.round(10 * Math.sin(lo * D2 * 3)); spd = Math.round(30 + 70 * Math.exp(-Math.pow((a - 40) / 10, 2))); }
  var t = Math.round(a < 25 ? -38 - a * 0.1 : -42 - (a - 25) * 0.5); return { dir: dir, spd: spd, t: t }; }
function wintem(c, p, r, H){ if (!c.fw) return null; var P = pts(r); if (P.length < 2) return null; var g = H.grid(p, stepOf(p)), st = Math.max(1, stepOf(p) * 1.5);
  for (var lo = Math.ceil(p.x0 / st) * st + st / 2; lo < p.x1; lo += st) for (var la = Math.ceil(p.y0 / st) * st + st / 2; la < p.y1; la += st) { var w = windAt(la, lo), x = H.XY(p, lo, la), ang = (w.dir + 180) * D2, x2 = x[0] + 26 * Math.sin(ang), y2 = x[1] - 26 * Math.cos(ang), bb = '';
    for (var i = 0; i < Math.min(8, Math.round(w.spd / 10)); i++) { var f = 1 - i * 0.12, bx = x[0] + (x2 - x[0]) * f, by = x[1] + (y2 - x[1]) * f, pa = ang + Math.PI / 2.4; bb += '<line x1="' + bx.toFixed(1) + '" y1="' + by.toFixed(1) + '" x2="' + (bx + 8 * Math.sin(pa)).toFixed(1) + '" y2="' + (by - 8 * Math.cos(pa)).toFixed(1) + '" stroke="#1a237e" stroke-width="1.3"/>'; }
    g += '<circle cx="' + x[0].toFixed(1) + '" cy="' + x[1].toFixed(1) + '" r="2" fill="#1a237e"/><line x1="' + x[0].toFixed(1) + '" y1="' + x[1].toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#1a237e" stroke-width="1.6"/>' + bb + '<text x="' + (x[0] + 4).toFixed(1) + '" y="' + (x[1] + 12).toFixed(1) + '" font-size="9" fill="#b71c1c">' + w.t + '</text>'; }
  /* composante moyenne le long de la route (positif = vent arrière) */
  var sum = 0, n = 0, Dn = dense(P); for (var k = 0; k < Dn.length - 1; k++) { var a = Dn[k], b = Dn[k + 1], trk = Math.atan2((b[1] - a[1]) * Math.cos(a[0] * D2), b[0] - a[0]), w2 = windAt(a[0], a[1]), from = w2.dir * D2; sum += -w2.spd * Math.cos(from - trk); n++; }
  var comp = Math.round(sum / (n || 1));
  g += H.rline(p, r, '#c2185b', 2) + head(p, 'WINTEM FL340 (250 hPa) — ' + c.dep + ' → ' + c.dest + ' — vent (10 kt par barbule) et température °C [ESTIMÉ]', 'Composante moyenne sur la route ≈ ' + (comp >= 0 ? '+' : '') + comp + ' kt (' + (comp >= 0 ? 'vent arrière' : 'vent de face') + ') · valeurs climatologiques : vraie prévision sur Windy (niveau 250 hPa)');
  return { svg: H.svgW(p, g, 'WINTEM'), txt: 'WINTEM FL340 ' + c.dep + ' → ' + c.dest + ' [ESTIMÉ] : vents d\'ouest aux latitudes moyennes, vents d\'est faibles sous les tropiques ; composante moyenne sur la route ≈ ' + (comp >= 0 ? '+' : '') + comp + ' kt (' + (comp >= 0 ? 'vent arrière' : 'vent de face') + ').' };
}

/* ---------- METAR et TAF ---------- */
function taf(m, ic){ if (!m) return 'TAF ' + ic + ' NIL'; var d = new Date(), dd = String(d.getUTCDate()).padStart(2, '0'), hh = d.getUTCHours(), v0 = dd + String(hh).padStart(2, '0'), d2 = new Date(d.getTime() + 24 * 3600e3), v1 = String(d2.getUTCDate()).padStart(2, '0') + String(hh).padStart(2, '0');
  var g = m.replace(/^METAR\s+/, '').split(/\s+/).slice(2), keep = g.filter(function(x){ return !/^(M?\d{2}\/M?\d{2}|[QA]\d{4}|NOSIG|BECMG|TEMPO|RMK)$/.test(x); }).slice(0, 6), p = parse(m), at = function(h){ var x = new Date(d.getTime() + h * 3600e3); return String(x.getUTCDate()).padStart(2, '0') + String(x.getUTCHours()).padStart(2, '0'); };
  return 'TAF ' + ic + ' ' + dd + String(hh).padStart(2, '0') + '00Z ' + v0 + '/' + v1 + ' ' + keep.join(' ') + (p && p.cat !== 'VFR' ? '\n  BECMG ' + at(6) + '/' + at(8) + ' 9999 SCT030' : '\n  TEMPO ' + at(6) + '/' + at(10) + ' 6000 SHRA BKN020'); }
function metar(c, H){ var P = pts(H.route(c)), S = stations(c, P, H), W = P.length ? windy(P) : null;
  var body = S.map(function(s){ return s.role.toUpperCase() + ' ' + s.ic + ' (' + s.n + ')\n' + (s.metar || 'METAR ' + s.ic + ' : pas de relevé disponible dans le simulateur') + (s.p ? '   → ' + CATL[s.p.cat] + (s.p.ts ? ', orage' : '') : '') + '\n' + taf(s.metar, s.ic) + '   [TAF ESTIMÉE à partir du METAR]'; }).join('\n\n');
  var src = ''; try { src = (window.__PS_MET__ && __PS_MET__.k && __PS_MET__.k !== 'reel') ? 'Météo de l\'exercice choisie avec le bouton « Météo » : ' + chosen() + ' (METAR [SIMULÉ]).' : 'Météo réelle : relevés ' + ((typeof WXS !== 'undefined' && WXS.live) ? 'en direct' : 'datés enregistrés dans le simulateur') + ' (METAR [OFFICIEL] quand ils viennent du service météo).'; } catch (e) {}
  return { txt: 'DOSSIER MÉTÉO — ' + c.dep + ' → ' + c.dest + '\n' + src + '\n\n' + body + '\n\nVRAIE MÉTÉO DU TRAJET : ' + (W ? W.url : 'windy.com') + ' (Windy, modèles ECMWF / GFS) — à ouvrir dans le navigateur.\n\nLECTURE : vent ddd/ff kt (rafales G), visibilité, nuages FEW/SCT/BKN/OVC + base en centaines de ft, température/point de rosée, QNH (Q hPa, A en pouces). TAF : prévision ; BECMG = évolution, TEMPO = temporairement.' };
}

/* ---------- SID et approche du terrain choisi ---------- */
function rwyOf(ic, id){ try { var a = APTS[ic]; if (!id && a && a.rw && a.rw[0]) id = a.rw[0][0]; var s = rwStart(ic, id); return { id: id, hdg: Math.round(((s.hdg || 0) + 360) % 360) }; } catch (e) { return { id: id || '—', hdg: null }; } }
function sid(c, H){ if (!c.fw) return null; var ic = c.dep, R = rwyOf(ic, (typeof MI !== 'undefined' && MI && MI.depRw) || null), P = pts(H.route(c)), nx = P[1] ? P[1].n : c.dest, el = (APTS[ic] && APTS[ic].elev) || 0;
  var rot = R.hdg == null ? -45 : R.hdg - 90;
  var inner = '<g transform="rotate(' + rot + ' 368 400)"><rect x="300" y="392" width="140" height="16" fill="#555"/></g><text x="300" y="470" font-size="12" font-weight="700">' + ic + ' RWY ' + esc(R.id) + (R.hdg != null ? ' (' + String(R.hdg).padStart(3, '0') + '°)' : '') + '</text>'
    + '<path d="M368 400 L470 300 L540 210 L640 130" fill="none" stroke="#c2185b" stroke-width="3"/><circle cx="640" cy="130" r="6" fill="#fff" stroke="#111" stroke-width="2"/><text x="652" y="128" font-size="12" font-weight="700">' + esc(nx) + '</text>'
    + '<text x="480" y="300" font-size="11">Montée dans l\'axe jusqu\'à 1 500 ft QNH, puis vecteurs radar</text><rect x="40" y="70" width="270" height="110" fill="#f5f5f5" stroke="#111"/><text x="50" y="92" font-size="12" font-weight="700">DÉPART ' + esc(ic) + ' RWY ' + esc(R.id) + '</text><text x="50" y="112" font-size="11">Altitude initiale : FL060 (selon clairance)</text><text x="50" y="130" font-size="11">Premier point de la route : ' + esc(nx) + '</text><text x="50" y="148" font-size="11">Élévation ' + el + ' ft</text>';
  return { svg: '<svg viewBox="0 0 820 520"><rect width="820" height="520" fill="#fff"/><rect x="0" y="0" width="820" height="46" fill="#111"/><text x="12" y="20" fill="#fff" font-size="15" font-weight="700">' + esc(ic) + ' — DÉPART RWY ' + esc(R.id) + ' (SID, schéma)</text><text x="12" y="38" fill="#ccc" font-size="11">' + esc(H.apN(ic)) + ' · rattachement : ' + esc(nx) + '</text>' + inner + '</svg>', txt: 'SID ' + ic + ' ' + R.id + ' (schéma) : montée dans l\'axe ' + (R.hdg != null ? String(R.hdg).padStart(3, '0') + '° ' : '') + 'jusqu\'à 1 500 ft, vecteurs radar vers ' + nx + ', altitude initiale FL060 selon clairance. Exemple pédagogique : la vraie SID est dans l\'AIP du pays.' }; }
function app(c, H){ if (!c.fw) return null; var ic = c.dest, R = rwyOf(ic, (typeof MI !== 'undefined' && MI && MI.destRw) || null);
  var inner = '<line x1="80" y1="300" x2="740" y2="300" stroke="#c2185b" stroke-width="3"/><rect x="40" y="292" width="60" height="16" fill="#555"/><text x="40" y="285" font-size="12" font-weight="700">RWY ' + esc(R.id) + '</text>'
    + [[260, 'FAF 5 NM — 1 600 ft AAL'], [480, 'IF 10 NM — 3 000 ft AAL'], [700, 'IAF 15 NM — 4 500 ft AAL']].map(function(q){ return '<path d="M' + q[0] + ' 290 l8 10 l-8 10 l-8 -10 z" fill="#fff" stroke="#111"/><text x="' + (q[0] - 40) + '" y="330" font-size="11">' + q[1] + '</text>'; }).join('')
    + '<path d="M100 440 L700 360" stroke="#1565c0" stroke-width="2"/><text x="520" y="350" font-size="11" fill="#1565c0">Plan de descente 3,0°</text><text x="110" y="460" font-size="11">Minima ILS CAT I : DA 200 ft AAL / RVR 550 m</text>'
    + '<rect x="460" y="70" width="320" height="110" fill="#f5f5f5" stroke="#111"/><text x="470" y="92" font-size="12" font-weight="700">ILS ' + esc(R.id) + ' — ' + esc(H.apN(ic)) + '</text><text x="470" y="112" font-size="11">Axe d\'approche finale : ' + (R.hdg != null ? String(R.hdg).padStart(3, '0') + '°' : '—') + '</text><text x="470" y="130" font-size="11">Remise des gaz : dans l\'axe, 3 000 ft</text>';
  return { svg: '<svg viewBox="0 0 820 520"><rect width="820" height="520" fill="#fff"/><rect x="0" y="0" width="820" height="46" fill="#111"/><text x="12" y="20" fill="#fff" font-size="15" font-weight="700">' + esc(ic) + ' — APPROCHE ILS RWY ' + esc(R.id) + ' (schéma)</text><text x="12" y="38" fill="#ccc" font-size="11">' + esc(H.apN(ic)) + ' · plan 3° · minima CAT I</text>' + inner + '</svg>', txt: 'Approche ILS ' + R.id + ' ' + ic + ' (schéma) : axe ' + (R.hdg != null ? String(R.hdg).padStart(3, '0') + '°' : '—') + ', IAF 4 500 ft, IF 3 000 ft, FAF 1 600 ft à 5 NM, plan 3°, DA 200 ft. Exemple pédagogique : la vraie carte est dans l\'AIP.' }; }

window.__PS_CARTES__ = { isNA: isNA, route: route, temsi: temsi, wintem: wintem, metar: metar, sid: sid, app: app, stations: stations, parse: parse, windy: function(c, H){ var P = pts(H.route(c)); return P.length ? windy(P) : null; } };

/* Lien Windy sous les cartes météo du dossier, et dans la tâche « Météo du vol » de la salle de préparation */
function addWindy(){ try { var v = document.getElementById('docv'); if (!v || v.hidden || !window.DOCS || !DOCS.cur) return; var id = DOCS.cur(); if (!/^(metar|temsi|wintem|route|atis)$/.test(id)) return;
  var host = v.querySelector('.paper') || v; if (host.querySelector('.ps-windy')) return; var r = DOCS.route && DOCS.route(); if (!r || !r.pts || r.pts.length < 2) return; var W = windy(pts(r.pts));
  var d = document.createElement('div'); d.className = 'ps-windy'; d.style.cssText = 'margin:10px 0;padding:8px 10px;border:1px solid #1565c0;border-radius:8px;background:#eef5ff;color:#0d2a52;font:13px/1.4 Inter,sans-serif';
  d.innerHTML = '🌍 <b>Vraie météo du trajet ' + esc(r.dep) + ' → ' + esc(r.dest) + '</b> : <a href="' + W.url + '" target="_blank" rel="noopener">ouvrir Windy</a> (vent, nuages, orages, niveaux de vol) · <button type="button" style="margin-left:6px;cursor:pointer">Afficher ici</button>';
  d.querySelector('button').onclick = function(){ if (d.querySelector('iframe')) return; var f = document.createElement('iframe'); f.src = W.embed; f.style.cssText = 'width:100%;height:360px;border:0;border-radius:6px;margin-top:8px'; f.loading = 'lazy'; f.title = 'Windy'; d.appendChild(f); };
  host.appendChild(d); } catch (e) {} }
setInterval(addWindy, 500);
(function wrap(){ if (!window.DOCS || !DOCS.open) return setTimeout(wrap, 500); if (DOCS.open.__psw) return; var o = DOCS.open; DOCS.open = function(){ var r = o.apply(this, arguments); setTimeout(addWindy, 30); setTimeout(addWindy, 300); return r; }; DOCS.open.__psw = 1; })();
})();`;
