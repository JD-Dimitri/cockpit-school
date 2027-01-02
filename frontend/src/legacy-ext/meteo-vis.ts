import WS_IMG from '../../assets/incidents/micro-rafale.webp';
/**
 * MÉTÉO VISIBLE (demande de l'auteur du 03/12/2026 13:34 : « afficher un bouton afin de sélectionner les différentes
 * situations météorologiques ; apparence réaliste de la pluie, orage, foudre, éclair, vent, tempête, grêle, neige »).
 *
 * 1. Bouton « 🌦 Météo » toujours visible en vol : fiche de choix (réel, soleil, nuageux, pluie, brouillard, neige, grêle,
 *    vent fort, orage, tempête, ouragan, givrage). Le choix passe par l'extension météo existante (METAR [SIMULÉ], ATIS,
 *    vent, piste, sons, physique du vol inchangés).
 * 2. Rendu par particules sur toute la vue (remplace les rayures CSS d'origine) :
 *    - pluie : stries obliques qui tombent au sol (inclinées par le vent) ; en vol, elles jaillissent du point de fuite
 *      et s'allongent avec la vitesse ; gouttes sur le pare-brise en vue cockpit ;
 *    - neige : flocons de tailles variées qui ondulent et dérivent avec le vent ;
 *    - grêle : grêlons blancs rapides, rebonds au sol, impacts sur le pare-brise ;
 *    - éclairs dans les nuages (lueur diffuse qui scintille) et foudre (arc ramifié jusqu'au sol, halo, scintillement),
 *      tonnerre retardé selon la distance ;
 *    - vent fort et tempête : rafales visibles (traînées), poussières et feuilles au sol, ciel assombri.
 * Les intensités viennent de l'état météo du moteur (wxHere : pluie, neige, grêle, orage, vent, rafales).
 */
const EXT = String.raw`(function(){
  if (window.__PS_WXV__ || typeof SND === 'undefined' || !SND.wxHere || !window.__PS_METEO_APPLY__) return;
  var D = document, cv = D.createElement('canvas'), g = cv.getContext('2d');
  cv.id = 'ps-wx'; cv.setAttribute('aria-hidden', 'true');
  var css = D.createElement('style');
  css.textContent = '#ps-wx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}#ps-precip{display:none!important}'
    + '#ps-wxb{position:fixed;z-index:61;right:10px;top:calc(92px + env(safe-area-inset-top,0px));height:44px;padding:0 12px;border-radius:12px;border:2px solid #38bdf8;background:#1e1c19e6;color:#e0f2fe;font:700 15px Barlow Condensed,Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;box-shadow:0 4px 14px #0008}'
    + '#ps-wxp{position:fixed;z-index:3500;left:8px;right:8px;bottom:8px;max-width:620px;margin:auto;max-height:78vh;overflow:auto;background:#1e1c19;color:#e8eef2;border:2px solid #38bdf8;border-radius:16px;padding:12px 12px 14px;box-shadow:0 12px 40px #000c;font:14px/1.4 Inter,sans-serif}'
    + '#ps-wxp .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}#ps-wxp .hd b{flex:1;font:700 20px Barlow Condensed,sans-serif;letter-spacing:.05em;color:#7dd3fc;text-transform:uppercase}'
    + '#ps-wxp .x{background:none;border:0;color:#cbd5e1;font-size:22px;cursor:pointer}#ps-wxp .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}'
    + '#ps-wxp .c{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px;border-radius:12px;border:1px solid #23384c;background:#262421;color:#e8eef2;text-align:left;cursor:pointer;min-height:84px}'
    + '#ps-wxp .c .e{font-size:26px;line-height:1}#ps-wxp .c b{font-size:15px}#ps-wxp .c small{color:#94a3b8;font-size:12px}#ps-wxp .c.now{border-color:#3ddc84;box-shadow:0 0 0 2px #3ddc8455}'
    + '#ps-wxp .nt{margin-top:8px;color:#94a3b8;font-size:12px}';
  D.head.appendChild(css); D.body.appendChild(cv);
  var ICON = { reel: '🛰', sec: '☀️', nuageux: '☁️', pluie: '🌧', brouillard: '🌫', neige: '❄️', grele: '🧊', vent: '💨', orage: '⛈', tempete: '🌪', ouragan: '🌀', givrage: '🥶' };
  /* ---------- bouton et module « Incidents et exercices » (05/12/2026) ----------
     Météo combinable : chaque élément se coche ou se décoche et s'applique tout de suite ; les combinaisons impossibles sont
     grisées avec leur raison ; les incidents météorologiques proposés dépendent de la météo choisie. */
  D.head.appendChild(Object.assign(D.createElement('style'), { textContent:
      '#ps-wxp .ex{background:#0a2a1c;border:1px solid #3ddc8466;border-radius:10px;padding:8px 10px;margin-bottom:10px;font-weight:600;color:#bbf7d0}'
    + '#ps-wxp h4{margin:12px 0 6px;font:700 15px Barlow Condensed,Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#7dd3fc}#ps-wxp h4 small{text-transform:none;letter-spacing:0;color:#94a3b8;font:400 12px Inter,sans-serif}'
    + '#ps-wxp .gl{color:#94a3b8;font-size:11.5px;margin:6px 0 3px}#ps-wxp .ch{display:flex;flex-wrap:wrap;gap:6px}'
    + '#ps-wxp .k{text-transform:none;letter-spacing:0;display:inline-flex;flex-direction:column;align-items:flex-start;max-width:200px;padding:7px 10px;border-radius:10px;border:1px solid #2b4459;background:#262421;color:#e8eef2;cursor:pointer;font:600 14px Inter,sans-serif;text-align:left}'
    + '#ps-wxp .k.on{border-color:#3ddc84;background:#123524;box-shadow:0 0 0 2px #3ddc8444}#ps-wxp .k.no{opacity:.45;cursor:not-allowed;font-weight:500}#ps-wxp .k small{font:400 11px/1.25 Inter,sans-serif;color:#fca5a5;margin-top:2px}'
    + '#ps-wxp .ic{display:flex;gap:10px;align-items:flex-start;width:100%;max-width:none;flex-direction:row}#ps-wxp .ic .t{flex:1}#ps-wxp .ic .t b{display:block}#ps-wxp .ic .t span{display:block;font:400 12px/1.35 Inter,sans-serif;color:#cbd5e1;margin-top:2px}'
    + '#ps-wxp .ic small{color:#94a3b8}#ps-wxp .ic img{width:96px;border-radius:6px;border:1px solid #2b4459;cursor:zoom-in;flex:none}#ps-wxp .bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}'
    + '#ps-wxp h4.ti{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}#ps-wxp .an{min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid #38bdf8;background:#24221f;color:#e0f2fe;font:600 13px Inter,sans-serif;text-transform:none;letter-spacing:0;cursor:pointer}#ps-wxp .an:disabled{opacity:.45;cursor:default}'
    + '#ps-wxp .bt button{padding:8px 12px;border-radius:10px;border:1px solid #38bdf8;background:#24221f;color:#e0f2fe;font:600 13px Inter,sans-serif;cursor:pointer}'
    + '#ps-wximg{position:fixed;inset:0;z-index:3600;background:#000d;display:flex;align-items:center;justify-content:center;padding:10px;cursor:zoom-out}#ps-wximg img{max-width:100%;max-height:100%;border-radius:8px}' }));
  var WS_IMG = '__WS_IMG__';
  var btn = D.createElement('button'); btn.type = 'button'; btn.id = 'ps-wxb'; btn.textContent = '🌦 Météo · incidents'; btn.title = 'Incidents et exercices : météo combinable et incidents météorologiques';
  D.body.appendChild(btn);
  setInterval(function(){ var f = inFlight(), l = f ? '⚡ Imprévus météorologiques' : '🌦 Météo · incidents'; if (btn.textContent !== l) { btn.textContent = l; btn.title = f ? 'Imprévus météorologiques : faire évoluer la météo pendant le vol' : 'Choix de la météo du vol et des incidents'; } }, 700);
  var GROUPS = [['moment', 'Moment'], ['ciel', 'Ciel'], ['precip', 'Précipitations'], ['phen', 'Phénomènes'], ['nuages', 'Types de nuages'], ['turb', 'Turbulences']];
  var NEED = { orage: 'orage', grele: 'grêle', tempete: 'tempête', ouragan: 'ouragan', vent: 'vent fort', pluie: 'pluie', neige: 'neige', givrage: 'bruine verglaçante', brouillard: 'brouillard' };
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* mini-carte de l'emplacement : route, départ, arrivée, avion, zones météo ; un clic place la météo à cet endroit */
  var MB = null;
  function box(){ var D = APTS[ATC.dep], Z = MI && APTS[MI.dest], P = [[S.lat, S.lon]]; if (D) P.push([D.lat, D.lon]); if (Z) P.push([Z.lat, Z.lon]);
    var L = window.__PS_WXMOD__.loc(); if (L) P.push([L.lat, L.lon]);
    var la0 = Math.min.apply(0, P.map(function(p){ return p[0]; })), la1 = Math.max.apply(0, P.map(function(p){ return p[0]; })), lo0 = Math.min.apply(0, P.map(function(p){ return p[1]; })), lo1 = Math.max.apply(0, P.map(function(p){ return p[1]; }));
    var pad = Math.max(0.6, (la1 - la0) * 0.15, (lo1 - lo0) * 0.1); la0 -= pad; la1 += pad; lo0 -= pad; lo1 += pad;
    var cl = Math.cos((la0 + la1) / 2 * Math.PI / 180), W = 340, H = Math.max(120, Math.min(240, W * (la1 - la0) / ((lo1 - lo0) * cl)));
    MB = { la0: la0, la1: la1, lo0: lo0, lo1: lo1, W: W, H: H, cl: cl }; return MB; }
  function xy(b, la, lo){ return [(lo - b.lo0) / (b.lo1 - b.lo0) * b.W, (b.la1 - la) / (b.la1 - b.la0) * b.H]; }
  function mini(){ try {
    var b = box(), D = APTS[ATC.dep], Z = MI && APTS[MI.dest], o = '<svg id="ps-wxmap" viewBox="0 0 ' + b.W + ' ' + b.H.toFixed(0) + '" style="width:100%;background:#22201d;border:1px solid #2b4459;border-radius:8px;cursor:crosshair;touch-action:manipulation" role="img" aria-label="Carte : touchez pour placer la météo">';
    if (D && Z && typeof gcFrac === 'function') { var pts = []; for (var i = 0; i <= 24; i++) { var q = gcFrac(D.lat, D.lon, Z.lat, Z.lon, i / 24); pts.push(xy(b, q[0], q[1]).map(function(v){ return v.toFixed(1); }).join(',')); }
      o += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#e04ad8" stroke-width="1.5" stroke-dasharray="4 3"/>'; }
    var kpx = b.W / ((b.lo1 - b.lo0) * 111.32 * b.cl);
    (window.__PS_WXMOD__.regions() || []).forEach(function(r){ if (r.pays && r.poly) { o += '<path class="ps-pays" d="' + r.poly.map(function(q, i){ var z = xy(b, q[0], q[1]); return (i ? 'L' : 'M') + z[0].toFixed(1) + ' ' + z[1].toFixed(1); }).join('') + 'Z" fill="#ff980026" stroke="#ff9800" stroke-width="1.5" stroke-dasharray="6 4"/>'; return; }
      var c = xy(b, r.lat, r.lon); o += '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="' + Math.max(3, r.r * kpx).toFixed(1) + '" fill="' + (r.k === 'tcu' ? '#ff174455' : '#ff980033') + '" stroke="' + (r.k === 'tcu' || /orage|grele|tempete/.test(r.k) ? '#ff1744' : '#ffb74d') + '" stroke-width="1"/>'; });
    [[D, ATC.dep], [Z, MI && MI.dest]].forEach(function(a){ if (!a[0]) return; var c = xy(b, a[0].lat, a[0].lon); o += '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="3.5" fill="#3fd0ff"/><text x="' + (c[0] + 5).toFixed(1) + '" y="' + (c[1] - 4).toFixed(1) + '" font-size="10" fill="#cfe3ff">' + esc(a[1]) + '</text>'; });
    var ac = xy(b, S.lat, S.lon); o += '<text x="' + ac[0].toFixed(1) + '" y="' + (ac[1] + 5).toFixed(1) + '" font-size="14" text-anchor="middle" fill="#ffd166">✈</text>';
    var L = window.__PS_WXMOD__.loc(); if (L) { var c2 = xy(b, L.lat, L.lon); o += '<path d="M' + (c2[0] - 7) + ' ' + c2[1] + 'h14M' + c2[0] + ' ' + (c2[1] - 7) + 'v14" stroke="#fff" stroke-width="2"/>'; }
    return o + '</svg>'; } catch (e) { return ''; } }
  function closeP(){ var p = D.getElementById('ps-wxp'); if (p) p.remove(); }
  /* phase du vol : en salle de préparation (ou hors parcours) → choix libre de la météo ; parcours lancé → imprévus météorologiques */
  function inFlight(){ try { if (window.__PS_PREP__ && window.__PS_PREP__.open) return false; var st = GD.on && GD.steps && GD.steps[GD.i]; return !!(st && st.ph !== 'Préparation'); } catch (e) { return false; } }
  function htmlImp(){
    var M = window.__PS_WXMOD__, ex = M.extras(), av = M.available(), on = (window.__PS_INC__ || { on: {} }).on;
    var h = '<div class="hd"><b>⚡ Imprévus météorologiques</b><button type="button" class="x" aria-label="Fermer">✕</button></div>'
      + '<div class="ex">🌦 Météo préparée en salle : ' + esc(M.name()) + ' <small>[SIMULÉ]</small></div>'
      + '<h4>🌦 Météo <small>— cochez ou décochez ; les combinaisons impossibles sont grisées avec la raison</small></h4>' + chipsHtml(M, M.set())
      + '<p style="margin:6px 0 10px"><button type="button" class="an" data-toutclr="1">🌤 Retour au ciel dégagé, par étapes</button> <small class="nt">la pluie, la grêle et le vent cessent avant les nuages</small></p>'
      + '<h4 class="ti"><span>⚡ Imprévus</span><button type="button" class="an" data-impclr="1"' + (ex.length ? '' : ' disabled') + '>↺ Annuler les imprévus' + (ex.length ? ' (' + ex.length + ')' : '') + '</button></h4><p class="nt" style="margin:0 0 8px">Comme en réalité, la météo évolue pendant le vol. Déclenchez un imprévu : à vous d\'adapter vos décisions (contourner, changer de niveau, attendre, dérouter).</p>'
      + (M.mode ? '<label class="nt" style="display:flex;gap:6px;align-items:center;margin:0 0 8px"><input type="checkbox" data-wxmode="1"' + (M.mode() === 'instructeur' ? ' checked' : '') + '> Mode instructeur — test de robustesse : les combinaisons impossibles sont acceptées et signalées « TEST ARTIFICIEL »</label>' : '')
      + (M.refus && M.refus() ? '<p class="nt" style="color:#ff8a80;margin:0 0 8px">Refusé : ' + esc(M.refus().n) + ' — ' + esc(M.refus().c[0]) + '</p>' : '')
      + (M.artificiel && M.artificiel() ? '<p class="nt" style="color:#ffd54a;margin:0 0 8px">⚠ TEST ARTIFICIEL en cours : cette combinaison n\'est pas une situation météorologique naturelle.</p>' : '')
      + '<div class="ch">';
    M.IMP.forEach(function(d){ var n = ex.filter(function(e){ return e.k === d[0]; }).length;
      h += '<button type="button" class="k ic' + (n ? ' on' : '') + '" data-imp="' + d[0] + '"><span class="t"><b>' + (n ? '✓ ' : '') + esc(d[1]) + '</b><span>À décider : ' + esc(d[6]) + '</span></span></button>'; });
    h += '</div>';
    if (ex.length) h += '<h4>En cours <small>— ' + ex.length + ' imprévu(s)</small></h4><div class="nt">' + ex.map(function(e){ var d = new Date(e.t); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ' Z — ' + esc(e.n) + (e.artificiel ? ' <b style="color:#ffd54a">[TEST ARTIFICIEL]</b>' : ''); }).join('<br>') + '</div>';
    var ni = Object.keys(on).filter(function(k){ return on[k] && av.indexOf(k) >= 0; }).length;
    h += '<h4 class="ti"><span>⚡ Incidents liés à la météo préparée</span><button type="button" class="an" data-incclr="1"' + (ni ? '' : ' disabled') + '>↺ Annuler les incidents' + (ni ? ' (' + ni + ')' : '') + '</button></h4><div class="ch">';
    M.INCS.forEach(function(x){ var ok = av.indexOf(x[0]) >= 0, isOn = !!on[x[0]]; if (!ok) return;
      h += '<button type="button" class="k ic' + (isOn ? ' on' : '') + '" data-inc="' + x[0] + '"><span class="t"><b>' + (isOn ? '✓ ' : '') + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></span></button>'; });
    h += '</div>' + (av.length ? '' : '<p class="nt">Aucun incident avec cette météo.</p>');
    return h; }
  /* 17/12 : choix conditionnés (cocher / décocher, combinaisons impossibles grisées avec la raison) — aussi dans la carte en vol */
  function chipsHtml(M, set){ var h = '';
    GROUPS.forEach(function(g){
      h += '<div class="gl">' + g[1] + '</div><div class="ch">';
      M.CHIPS.filter(function(c){ return c[3] === g[0]; }).forEach(function(c){
        var isOn = set.indexOf(c[0]) >= 0, w = isOn || (M.skyOnly && M.skyOnly(c[0], set)) ? '' : M.why(c[0], set);
        h += '<button type="button" class="k' + (isOn ? ' on' : '') + (w ? ' no' : '') + '" data-chip="' + c[0] + '"' + (w ? ' aria-disabled="true" title="' + esc(w) + '"' : '') + ' aria-pressed="' + isOn + '">'
          + '<span>' + (isOn ? '✓ ' : '') + c[2] + ' ' + c[1] + (c[0] === 'degage' ? ' <small style="color:#94a3b8">(bleu le jour, étoilé la nuit)</small>' : '') + '</span>' + (w ? '<small>Impossible : ' + esc(w) + '</small>' : '') + '</button>';
      });
      h += '</div>'; });
    return h; }
  function html(){
    var M = window.__PS_WXMOD__, set = M.set(), av = M.available(), on = (window.__PS_INC__ || { on: {} }).on;
    var h = '<div class="hd"><b>⚠ Incidents et exercices</b><button type="button" class="x" aria-label="Fermer">✕</button></div>'
      + '<div class="ex">🎯 ' + esc(M.name()) + ' <small>[SIMULÉ]</small></div>'
      + '<h4>🌦 Météo <small>— cochez ou décochez : chaque choix s\'applique tout de suite</small></h4>';
    h += chipsHtml(M, set);
    h += '<h4>📍 Emplacement <small>— touchez la carte pour placer la météo, ou choisissez</small></h4>' + mini() + '<div class="ch" style="margin-top:6px">'
      + [['all', 'Tout le parcours'], ['ahead', 'Devant l\'avion'], ['dep', 'Au départ'], ['dest', 'À l\'arrivée']].map(function(b){ var L = M.loc(), on = b[0] === 'all' ? !L : L && L.k === b[0];
          return '<button type="button" class="k' + (on ? ' on' : '') + '" data-loc="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>';
    h += '<h4>⚡ Incidents météorologiques <small>— proposés selon la météo choisie</small></h4><div class="ch">';
    M.INCS.forEach(function(x){
      var ok = av.indexOf(x[0]) >= 0, isOn = !!on[x[0]];
      h += '<button type="button" class="k ic' + (isOn ? ' on' : '') + (ok ? '' : ' no') + '" data-inc="' + x[0] + '"' + (ok ? '' : ' aria-disabled="true"') + ' aria-pressed="' + isOn + '">'
        + (x[0] === 'ws' && WS_IMG.indexOf('__') !== 0 ? '<img src="' + WS_IMG + '" alt="Micro-rafale : réalité ou bug ? (illustration)" data-zoom="1">' : '')
        + '<span class="t"><b>' + (isOn ? '✓ ' : '') + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span>'
        + (ok ? '' : '<small>Nécessite : ' + x[3].map(function(k){ return NEED[k] || k; }).join(', ') + '</small>') + '</span></button>';
    });
    h += '</div><div class="bt"><button type="button" data-reset="1">↺ Météo réelle, sans incident</button><button type="button" data-fail="1">🔧 Pannes techniques…</button></div>'
      + '<div class="nt">Tout est [SIMULÉ] : les METAR, l\'ATIS, le vent, la piste, les sons et le comportement de l\'avion suivent les choix. Les incidents se déclenchent pendant le vol (micro-rafale : entre 80 et 1 500 ft sous l\'orage ; foudroiement : en vol au-dessus de 300 ft).</div>';
    return h;
  }
  function openP(){
    var keep = D.getElementById('ps-wxp'), y = keep ? keep.scrollTop : 0; closeP();
    if (!window.__PS_WXMOD__) return;
    var p = D.createElement('div'); p.id = 'ps-wxp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Incidents et exercices');
    p.innerHTML = inFlight() ? htmlImp() : html(); D.body.appendChild(p); p.scrollTop = y;
  }
  btn.addEventListener('click', function(e){ e.stopPropagation(); D.getElementById('ps-wxp') ? closeP() : openP(); });
  D.addEventListener('click', function(e){
    var t = e.target, M = window.__PS_WXMOD__; if (!t.closest) return;
    if (t.closest('#ps-wximg')) { t.closest('#ps-wximg').remove(); return; }
    if (!t.closest('#ps-wxp')) return;
    e.stopPropagation();
    var z = t.closest('[data-zoom]'); if (z) { var o = D.createElement('div'); o.id = 'ps-wximg'; o.innerHTML = '<img src="' + z.getAttribute('src') + '" alt="' + esc(z.alt) + '">'; D.body.appendChild(o); return; }
    var mp = t.closest('#ps-wxmap'); if (mp && MB) { var pt = mp.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var q = pt.matrixTransform(mp.getScreenCTM().inverse());
      var la = MB.la1 - q.y / MB.H * (MB.la1 - MB.la0), lo = MB.lo0 + q.x / MB.W * (MB.lo1 - MB.lo0); try { M.setLoc({ k: 'map', lat: la, lon: lo }); } catch (er) {} openP(); return; }
    var lc = t.closest('[data-loc]'); if (lc) { var k = lc.dataset.loc, D = APTS[ATC.dep], Z = MI && APTS[MI.dest], l = null;
      if (k === 'ahead') { var hh = S.psi || 0; l = { k: k, lat: S.lat + 25000 * Math.cos(hh) / 111320, lon: S.lon + 25000 * Math.sin(hh) / (111320 * Math.cos(S.lat * Math.PI / 180)) }; }
      else if (k === 'dep' && D) l = { k: k, lat: D.lat, lon: D.lon }; else if (k === 'dest' && Z) l = { k: k, lat: Z.lat, lon: Z.lon };
      try { M.setLoc(l); } catch (er) {} openP(); return; }
    var c = t.closest('[data-chip]'); if (c) { try { if (M.clic && !M.artificiel()) { M.vu(function(){ if (document.getElementById('ps-wxp')) openP(); }); M.clic(c.dataset.chip); } else M.toggle(c.dataset.chip); } catch (er) {} openP(); return; }
    var i = t.closest('[data-inc]'); if (i) { if (i.getAttribute('aria-disabled')) { flash('Choisissez d\'abord une météo qui produit cet incident', 'am'); return; } try { M.incToggle(i.dataset.inc); } catch (er) {} openP(); return; }
    var wm = t.closest('[data-wxmode]'); if (wm) { try { M.mode(wm.checked ? 'instructeur' : 'coherent'); } catch (er) {} openP(); return; }
    var im = t.closest('[data-imp]'); if (im) { try { M.imprevu(im.dataset.imp); } catch (er) {} openP(); return; }
    if (t.closest('[data-impclr],[data-incclr],[data-toutclr]')) { try { M.annuler(t.closest('[data-toutclr]') ? 'tout' : t.closest('[data-incclr]') ? 'inc' : 'imp', function(){ if (document.getElementById('ps-wxp')) openP(); }); } catch (er) {} return; }
    if (t.closest('[data-reset]')) { try { localStorage.setItem('ps-wx-reel', '1'); M.reel(); } catch (er) {} openP(); return; }   /* météo réelle demandée : plus de ciel dégagé par défaut */
    if (t.closest('[data-fail]')) { closeP(); try { failOpen(true); } catch (er) {} return; }
    if (t.closest('#ps-wxp .x')) closeP();
  }, true);
  /* ---------- rendu en 3D (03/12/2026 : « tout le décor sous la même météo ; rien ne doit traverser le cockpit ») ----------
     Pluie, neige et grêle sont des particules DANS la scène, autour de la caméra : le cockpit, le fuselage, les parois de la
     cabine et le relief les cachent (on ne les voit qu'à travers le pare-brise et les hublots). Le ciel s'assombrit, le
     brouillard prend la teinte du mauvais temps et la lumière du soleil baisse sous les nuages. La foudre est un arc en 3D au
     loin, caché par le relief ; l'éclair illumine la scène. */
  /* 20/12 : chaque particule a SA boîte, de taille tirée au hasard : la densité décroît en douceur avec la distance, aucune face de volume n'est visible */
  var T = THREE, R3 = 70, NR = 1400, NS = 1700;
  var rainG = new T.BufferGeometry(), rainP = new Float32Array(NR * 6); rainG.setAttribute('position', new T.BufferAttribute(rainP, 3));
  var rainM = new T.LineBasicMaterial({ color: 0xc4d2e2, transparent: true, opacity: 0.4, depthWrite: false, fog: true });
  var rain = new T.LineSegments(rainG, rainM); rain.frustumCulled = false; rain.renderOrder = 5;
  var dotTex = (function(){ var c = D.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); })();
  var snowG = new T.BufferGeometry(), snowP = new Float32Array(NS * 3); snowG.setAttribute('position', new T.BufferAttribute(snowP, 3));
  var snowM = new T.PointsMaterial({ color: 0xffffff, size: 0.09, map: dotTex, transparent: true, depthWrite: false, sizeAttenuation: true, fog: true });
  var snow = new T.Points(snowG, snowM); snow.frustumCulled = false; snow.renderOrder = 5;
  scene.add(rain); scene.add(snow);
  var drops = [], flakes = [];
  for (var i0 = 0; i0 < NR; i0++) { var rb = 20 + 50 * Math.random(); drops.push([rnd(-rb, rb), rnd(-rb, rb), rnd(-rb, rb), rb]); }
  for (var i1 = 0; i1 < NS; i1++) { var rf = 12 + 58 * Math.pow(Math.random(), 1.7); flakes.push([rnd(-rf, rf), rnd(-rf, rf), rnd(-rf, rf), rnd(0, 6.28), rf]); }
  /* voile du ciel et teinte du brouillard */
  var veil = null; try { var rad = (SKY.mesh.geometry.boundingSphere || (SKY.mesh.geometry.computeBoundingSphere(), SKY.mesh.geometry.boundingSphere)).radius * 0.97;
    veil = new T.Mesh(new T.SphereGeometry(rad, 24, 16), new T.MeshBasicMaterial({ color: 0x59626c, transparent: true, opacity: 0, side: T.BackSide, depthWrite: false, depthTest: false, fog: false }));
    veil.renderOrder = -9; skyScene.add(veil); } catch (e) {}
  var bolt3 = null, glow = 0, nextStrike = 0, last = performance.now(), wx = null, wxT = 0, W = 0, H = 0, dpr = 1;
  function size(){ dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  addEventListener('resize', size); size();
  function rnd(a, b){ return a + Math.random() * (b - a); }
  /* ---------- volumes fermés (19/12, PHY) : aucune particule ne naît ni ne passe dans un volume clos ----------
     Avion : capsule dans le repère de l'appareil (rayon et longueur ci-dessous, [ESTIMÉ] à partir de la largeur du fuselage) ; la particule qui touche la
     coque s'arrête là, comme une vraie goutte. Bâtiment : si un toit est au-dessus de l'observateur, tout le volume sous ce toit est sec. */
  var RC = { a320: 2.05, a350: 3.05, a330: 2.90, b777: 3.15, lj60: 1.0, c172: 0.85, rafale: 0.95, h125: 1.05, s76: 1.1, r44: 0.75 }, HC = null, qInv = new T.Quaternion(), v0 = new T.Vector3(), v1 = new T.Vector3(), roof = null, roofT = 0, ray = new T.Raycaster();
  function coque(){ var e = A.eye, k = ACK, r = RC[k] || Math.max(0.8, Math.min(3, ((A.ext && A.ext.len) || 12) * 0.055)), L = (A.ext && A.ext.len) || 12; qInv.copy(qAtt).invert();
    HC = { r2: r * r, y: e[1] - r * 0.35 + (r < 1.2 ? 0 : 0.1), z0: e[2] - (r > 2 ? 2.1 : 1.5), z1: e[2] + L * 0.8, gy: 0 }; }
  function dansCoque(x, y, z, X, Y, Z){ v0.set(x, y, z).applyQuaternion(qInv); v1.set(X, Y, Z).applyQuaternion(qInv); if (Math.max(v0.z, v1.z) < HC.z0 || Math.min(v0.z, v1.z) > HC.z1) return false;
    var ax = v0.x, ay = v0.y - HC.y, dx = v1.x - v0.x, dy = v1.y - v0.y, n = dx * dx + dy * dy, dz = v1.z - v0.z, ta = 0, tb = 1;
    if (Math.abs(dz) > 1e-6) { var t0 = (HC.z0 - v0.z) / dz, t1 = (HC.z1 - v0.z) / dz; ta = Math.max(0, Math.min(t0, t1)); tb = Math.min(1, Math.max(t0, t1)); }
    var t = n > 1e-9 ? Math.max(ta, Math.min(tb, -(ax * dx + ay * dy) / n)) : ta, px = ax + dx * t, py = ay + dy * t; return px * px + py * py < HC.r2; }
  function toit(now){ if (now - roofT < 700) return; roofT = now; roof = null; if (view !== 'walk') return;
    try { var c = camera.position, L = []; scene.children.forEach(function(o){ if (o !== rain && o !== snow && o !== MODEL && o.visible && !o.isLight) o.traverseVisible(function(m){ if (!m.isMesh || m.isInstancedMesh || !m.geometry.attributes.position || m.geometry.attributes.position.count > 20000) return; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); L.push(m); }); });
      ray.set(c, v0.set(0, 1, 0)); ray.near = 0.3; ray.far = 45; var h = ray.intersectObjects(L, false)[0]; if (h) { var b = new T.Box3().setFromObject(h.object); if (b.max.x - b.min.x > 3 && b.max.z - b.min.z > 3) { b.min.y = -1e5; roof = b; } } } catch (e) {} }
  function abrite(x, y, z, X, Y, Z){ return dansCoque(x, y, z, X, Y, Z) || !!roof && x > roof.min.x && x < roof.max.x && z > roof.min.z && z < roof.max.z && Math.min(y, Y) < roof.max.y; }
  /* simulateur lancé (pluie, neige, éclairs) ; distinct d'inFlight() ci-dessus (en vol = étape hors préparation) : même nom avant le 11/12, la seconde
     déclaration remplaçait la première, et le bouton de la salle de préparation ouvrait les imprévus au lieu du choix de la météo */
  function simOn(){ try { return typeof MI !== 'undefined' && MI && D.getElementById('menu').hidden; } catch (e) { return false; } }
  function groundY(){ try { return elevAt(S.lat, S.lon) - S.alt; } catch (e) { return -2; } }
  function strike(storm){
    var cloudOnly = Math.random() < 0.45, dist = rnd(1.5, storm ? 5 : 9);   // km [SIMULÉ]
    glow = cloudOnly ? rnd(0.25, 0.45) : 0.6;
    if (!cloudOnly) {
      var a = rnd(0, 6.28), cx = camera.position.x + Math.sin(a) * dist * 1000, cz = camera.position.z + Math.cos(a) * dist * 1000, top = groundY() + 1800, bot = groundY();
      var pts = [], n = 22, x = cx, z = cz;
      for (var k = 0; k <= n; k++) { var y = top + (bot - top) * k / n; x += rnd(-60, 60); z += rnd(-60, 60); pts.push(new T.Vector3(x, y, z)); }
      var geo = new T.BufferGeometry().setFromPoints(pts);
      var m1 = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, fog: false, depthWrite: false });
      bolt3 = { o: new T.Line(geo, m1), t: 0, life: rnd(0.35, 0.6) }; scene.add(bolt3.o);
    }
    var delay = dist / 0.343;                                                 // le son parcourt ≈ 343 m/s
    setTimeout(function(){ try { if (SND.on) SND.thunder(Math.min(1, 2.2 / dist), 'wx'); } catch (e) {} }, Math.min(9000, delay * 1000));
    try { SND.lightning && SND.lightning(0.15); } catch (e) {}
  }
  /* ciel, brouillard et lumière : chaque image, après le moteur */
  var pcW = placeCamera;
  placeCamera = function(){
    pcW.apply(this, arguments);
    try {
      if (!wx) return;
      var k = (window.__PS_MET__ || {}).k, storm = k === 'tempete' || k === 'ouragan', bad = (wx.ts ? 0.45 : 0) + (storm ? 0.2 : 0) + Math.min(0.35, (wx.rain || 0) * 0.4) + ((wx.snow || 0) > 0.05 ? 0.3 : 0) + (k === 'nuageux' ? 0.25 : 0) + (k === 'brouillard' || k === 'givrage' ? 0.4 : 0);
      /* 13/12 : ciel cohérent avec les précipitations à l'avion (neige → ciel couvert gris, pas de ciel bleu ; pluie → gris) */
      var sn = wx.snow || 0; if (sn > 0.05) bad = Math.max(bad, 0.62 + Math.min(0.15, sn * 0.15)); if ((wx.rain || 0) > 0.15) bad = Math.max(bad, 0.45 + Math.min(0.2, wx.rain * 0.15)); if (wx.ts) bad = Math.max(bad, 0.6);
      bad = Math.min(0.85, bad);
      /* 21/12 : au-dessus des sommets des nuages (au-delà de 9 km, plus de voile à 12 km), le ciel est dégagé, même si le temps est couvert au sol */
      try { bad *= Math.max(0, Math.min(1, (10500 - S.alt) / 3000)); } catch (e) {}
      if (veil) { veil.position.copy(camera.position); veil.material.opacity = bad; veil.material.color.setHex((wx.snow || 0) > 0.05 || k === 'brouillard' ? 0xb4bac0 : wx.ts ? 0x3c434c : 0x6a737c); }
      /* 21/12/2026 : sous un plafond (BKN, OVC ou ciel invisible au-dessus de l'avion), la brume lointaine est grise et plus dense : le sol
         lointain et la base des nuages se fondent dans le même gris à l'horizon (avant : brume bleutée, sol net, limite droite) */
      var plaf = false; try { var AL = window.__PS_ATM__ ? __PS_ATM__.layers(S.lat, S.lon) : [], aFt = S.alt / FT; plaf = AL.some(function(l){ return /BKN|OVC|VV/.test(l.cov) && l.base > aFt; }); } catch (e) {}
      /* 27/12/2026 : la brume assombrie était relue comme couleur de départ à l'image suivante ; l'effet s'accumulait jusqu'au noir (bande sombre à l'horizon, nuages d'orage noirs en plein jour). On repart toujours de la couleur du moteur. */
      if (scene.fog && typeof earthU !== 'undefined') { var FE = earthU.fogC.value, FB = window.__PS_FOGB__ || (window.__PS_FOGB__ = { c: new T.Color(), w: null, d: 0, wd: 0 }); if (FB.w && FE.equals(FB.w)) { FE.copy(FB.c); scene.fog.color.copy(FB.c); if (earthU.fogD.value === FB.wd) { earthU.fogD.value = FB.d; scene.fog.near = FB.d * 0.2; scene.fog.far = FB.d * 1.6; } } FB.c.copy(FE); FB.d = earthU.fogD.value; FB.w = null; if (S.alt > 2500) { /* le lointain se fond plus tôt dans la brume claire : il restait une bande de terre sombre sous l'horizon [ESTIMÉ] */ earthU.fogD.value = FB.d * (1 - 0.45 * Math.min(1, (S.alt - 2500) / 4000)); FB.wd = earthU.fogD.value; FB.w = FE.clone(); } }
      if (scene.fog && (bad > 0 || plaf)) { var fc = new T.Color((wx.snow || 0) > 0.05 || k === 'brouillard' ? 0xbfc4c8 : wx.ts ? 0x4d555e : plaf ? 0x9aa1a8 : 0x7d868f); scene.fog.color.lerp(fc, Math.min(1, Math.max(plaf ? 0.85 : 0, bad * 1.1)));
        scene.fog.far = Math.min(scene.fog.far, 45000 * (1 - bad) + 3000, plaf ? 15000 : 1e9); if (sn > 0.05) scene.fog.far = Math.min(scene.fog.far, 2500 + 6000 * Math.max(0, 1 - sn)); scene.fog.near = Math.min(scene.fog.near, scene.fog.far * 0.1); }   /* neige : visibilité 2,5 à 8 km [ESTIMÉ] */
      /* 21/12/2026 : le sol (globe) prend la même brume que les nuages et les objets : sinon, par temps couvert, le sol restait net jusqu'à
         l'horizon sous des nuages fondus dans le gris, et l'on voyait une limite droite entre les deux. */
      if (scene.fog && (bad > 0 || plaf) && typeof earthU !== 'undefined') { earthU.fogC.value.copy(scene.fog.color); earthU.fogD.value = Math.min(earthU.fogD.value, plaf ? 6000 : scene.fog.far / 1.6); if (window.__PS_FOGB__) { __PS_FOGB__.w = earthU.fogC.value.clone(); __PS_FOGB__.wd = earthU.fogD.value; } }   /* sous plafond : visibilité ≈ 15 km [ESTIMÉ] ; loi de Koschmieder, contraste ≈ 2 % à la visibilité */
      var night = SKY && SKY.u && SKY.u.night ? SKY.u.night.value : 0, dim = 1 - bad * 0.7 + glow * 2.5;
      sunL.intensity = (0.15 + 0.85 * (1 - night)) * dim;
      scene.children.forEach(function(o){ if (o.isHemisphereLight) o.intensity = (0.25 + 0.7 * (1 - night)) * (1 - bad * 0.45 + glow * 2); });
      /* caméra extérieure : jamais sous le sol */
      if (view === 'ext' || view === 'walk') { var gy = groundY() + 1.2; if (camera.position.y < gy) { camera.position.y = gy; } }
    } catch (e) {}
  };
  function frame(now){
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (now - wxT > 500) { wxT = now; try { wx = SND.wxHere(); } catch (e) { wx = null; } }
    btn.style.display = typeof MI !== 'undefined' && MI ? '' : 'none';
    g.clearRect(0, 0, W, H);
    var on = !!wx && simOn();
    var rainA = on ? (wx.rain || 0) : 0, snowA = on ? (wx.snow || 0) : 0, hail = on && !!wx.hail;
    rain.visible = rainA > 0.05; snow.visible = snowA > 0.05 || hail;
    if (!on) { glow = 0; return; }
    var k = (window.__PS_MET__ || {}).k, storm = k === 'tempete' || k === 'ouragan';
    /* vitesse relative des gouttes : chute + vent − vitesse de l'avion (repère de la scène) */
    var fwd = new T.Vector3(0, 0, -1).applyQuaternion(qAtt), V = S.V || 0, wdir = 0, wv = 0;
    try { var m = metNear(S.lat, S.lon)[0]; if (m) { wdir = (m[1].dir || 0) * Math.PI / 180; wv = (m[1].spd || 0) * 0.5144; } } catch (e) {}
    var wind = new T.Vector3(-Math.sin(wdir) * wv, 0, Math.cos(wdir) * wv);     // vent qui vient de « dir » (approché dans le repère local)
    var cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    var solY = groundY(); var NB = 0; if (rain.visible || snow.visible) { coque(); toit(now); }
    if (rain.visible) {
      var nR = Math.min(NR, Math.round(300 + rainA * 700)), vr = new T.Vector3(wind.x - fwd.x * V, -9 - fwd.y * V, wind.z - fwd.z * V), sl = Math.max(0.03, Math.min(0.06, 1 / (vr.length() + 1)));
      for (var i = 0; i < NR; i++) { var d = drops[i], o = i * 6;
        if (i >= nR) { rainP[o] = rainP[o + 3] = 0; rainP[o + 1] = rainP[o + 4] = -1e5; rainP[o + 2] = rainP[o + 5] = 0; continue; }
        d[0] += vr.x * dt; d[1] += vr.y * dt; d[2] += vr.z * dt;
        for (var a2 = 0; a2 < 3; a2++) { var h2 = 2 * d[3]; if (d[a2] < -d[3] || d[a2] > d[3]) d[a2] -= h2 * Math.floor((d[a2] + d[3]) / h2); }
        var x = cx + d[0], y = cy + d[1], z = cz + d[2], L = Math.min(9, vr.length() * sl * (V > 30 ? 0.6 : 1) + 0.5);
        var ln = vr.length() || 1;
        if (y < solY || abrite(x, y, z, x - vr.x / ln * L, y - vr.y / ln * L, z - vr.z / ln * L)) { NB++; rainP[o] = rainP[o + 3] = 0; rainP[o + 1] = rainP[o + 4] = -1e5; rainP[o + 2] = rainP[o + 5] = 0; continue; }
        rainP[o] = x; rainP[o + 1] = y; rainP[o + 2] = z; rainP[o + 3] = x - vr.x / ln * L; rainP[o + 4] = y - vr.y / ln * L; rainP[o + 5] = z - vr.z / ln * L; }
      rainG.attributes.position.needsUpdate = true; rainM.opacity = Math.min(0.6, 0.25 + rainA * 0.25);
    }
    if (snow.visible) {
      var fall = hail ? -16 : -1.3, nS = Math.min(NS, Math.round(hail ? 800 : 450 + snowA * 1200)), vs = new T.Vector3(wind.x - fwd.x * V, fall - fwd.y * V, wind.z - fwd.z * V);
      for (var j = 0; j < NS; j++) { var f = flakes[j], q = j * 3;
        if (j >= nS) { snowP[q + 1] = -1e5; continue; }
        f[3] += dt * 1.7; f[0] += (vs.x + (hail ? 0 : Math.sin(f[3]) * 0.6)) * dt; f[1] += vs.y * dt; f[2] += (vs.z + (hail ? 0 : Math.cos(f[3] * 0.8) * 0.6)) * dt;
        for (var a3 = 0; a3 < 3; a3++) { var h3 = 2 * f[4]; if (f[a3] < -f[4] || f[a3] > f[4]) f[a3] -= h3 * Math.floor((f[a3] + f[4]) / h3); }
        /* 13/12 (capture de l'auteur : flocons en grosses « bulles ») : aucun flocon à moins de 9 m de l'œil, donc jamais collé
           au pare-brise ni dans le poste ; flocons plus fins (≈ 4 à 6 cm à l'écran selon la distance) */
        if (f[0] * f[0] + f[1] * f[1] + f[2] * f[2] < (view === 'ck' || view === 'cab' ? 81 : 12) || cy + f[1] < solY) { snowP[q + 1] = -1e5; continue; }
        if (abrite(cx + f[0], cy + f[1], cz + f[2], cx + f[0], cy + f[1] + 0.05, cz + f[2])) { NB++; snowP[q + 1] = -1e5; continue; }
        snowP[q] = cx + f[0]; snowP[q + 1] = cy + f[1]; snowP[q + 2] = cz + f[2]; }
      snowG.attributes.position.needsUpdate = true; snowM.size = hail ? 0.04 : 0.055;
    }
    window.__PS_WXV__.arretees = NB;   /* particules arrêtées par la coque ou un toit à cette image */
    /* foudre et éclairs */
    if (wx.ts) { if (!nextStrike) nextStrike = now + rnd(2000, 6000); if (now > nextStrike) { strike(storm); nextStrike = now + (storm ? rnd(2500, 7000) : rnd(5000, 14000)); } } else nextStrike = 0;
    if (glow > 0.005) glow *= Math.pow(0.03, dt); else glow = 0;
    if (bolt3) { bolt3.t += dt; var vis = bolt3.t < 0.06 || (bolt3.t > 0.12 && bolt3.t < 0.2) || (bolt3.t > 0.28 && bolt3.t < 0.33); bolt3.o.material.opacity = vis ? 1 : 0.25;
      if (bolt3.t > bolt3.life) { scene.remove(bolt3.o); bolt3.o.geometry.dispose(); bolt3 = null; } }
  }
  requestAnimationFrame(frame);
  window.__PS_WXV__ = { open: openP, close: closeP, strike: strike, rain: rain, snow: snow, dansCoque: function(a){ coque(); return dansCoque(a[0], a[1], a[2], a[3], a[4], a[5]); }, toit: function(){ return roof; } };
})();`;

export function installMeteoVisExt(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!d || !w || !w.SND || !w.__PS_METEO_APPLY__) return false;
  if (w.__PS_WXV__) return true;
  const s = d.createElement('script');
  s.textContent = EXT.replace('__WS_IMG__', WS_IMG);
  d.body.appendChild(s);
  return !!w.__PS_WXV__;
}
