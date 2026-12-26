/**
 * ATELIER : SCANNER EN DIRECT (demande de l'auteur, 15/12/2026 14:02 : « dans l'atelier des systèmes on implémente un parcours entier
 * avec plus de détails ; l'idée est d'avoir une vue d'ensemble de tous les composants et appareils électroniques en route, comme un
 * scanner en live »).
 *  - Bouton 🛰 dans l'en-tête de l'atelier et bouton « 🛰 Parcours complet scanné » : lance le parcours complet (prévol → vol → arrivée,
 *    déjà aligné sur le vol guidé) en mode automatique avec le scanner ouvert.
 *  - Le schéma est remplacé par la radiographie de l'avion transparent (radiographie.ts, précision de l'auteur du 15/12 16:13) ;
 *    la bande verte de balayage a été retirée.
 *  - Tableau de bord de tous les composants du modèle (réservoirs, pompes, câbles, barres, vannes, gouvernes, feux…), rangés par système,
 *    avec voyant (vert / couleur du système = en route, gris = à l'arrêt, ambre clignotant = alerte) et compteur « en route / total ».
 *  - Calculateurs et appareils électroniques : barres électriques, génératrices, centrales inertielles (alignement %), commandes de vol
 *    électriques, allumage, vannes de démarrage, packs, circuits hydrauliques…, d'après l'état calculé par le modèle de l'atelier.
 *  - Valeurs en direct : N2, EGT, APU, carburant par réservoir, pressions hydrauliques, altitude cabine, altitude, vitesse, volets, train.
 *  - Journal horodaté de chaque mise en route / arrêt, et pour le parcours : en-tête de chaque étape puis la liste de ce qui a changé.
 * Tout vient du modèle de l'atelier (SYSAT.MOD[appareil].ev) : aucune valeur n'est inventée ; les durées et valeurs restent [SIMULÉ].
 */
export const SCANNER_EXT = String.raw`(function(){
  if (window.__PS_SCAN__) return;
  var SC = window.__PS_SCAN__ = { on: false, log: [], prev: null, prevK: null, grp: {}, ti: -1, stepCh: [], err: '' };
  function err(e){ SC.err = String(e && e.message || e); }
  function A(){ return document.getElementById('sysat'); }
  function acKey(){ var s = A() && A().querySelector('[data-acsel]'); return s && s.value || 'a320'; }
  function M(){ return window.SYSAT && SYSAT.MOD[acKey()]; }
  function short(t){ t = String(t || ''); var c = t.search(/ \(|:|,| — /); return (c > 0 ? t.slice(0, c) : t).trim(); }
  function hhmmss(){ var d = new Date(); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(function(n){ return String(n).padStart(2, '0'); }).join(':'); }
  var KL = { apuAv: 'APU disponible', extOn: 'Groupe de parc branché', apuG: 'Génératrice APU', g: 'Génératrice moteur (IDG)', src1: 'Source barre AC 1', src2: 'Source barre AC 2', ac1: 'Barre AC 1 (115 V)', ac2: 'Barre AC 2 (115 V)', acAny: 'Réseau alternatif (AC)', ratG: 'RAT : génératrice de secours', acEss: 'Barre AC ESS (secours)',
    dcbat: 'Barre DC BAT (28 V)', dcAny: 'Réseau continu (DC)', pump: 'Pompes carburant', fL: 'Alimentation réservoir gauche', fR: 'Alimentation réservoir droit', fC: 'Alimentation réservoir central', lp: 'Vanne carburant BP', xf: 'Intercommunication carburant', apuBl: 'Prélèvement d\'air APU', xb: 'Vanne de croisement air', ebv: 'Vanne de prélèvement moteur',
    duct: 'Conduit pneumatique', sv: 'Vanne de démarrage', anyStart: 'Séquence de démarrage', burn: 'Combustion (chambre allumée)', ign: 'Allumage (bougies)', pack: 'Pack de climatisation', tG: 'Pression hydraulique verte', tY: 'Pression hydraulique jaune', tB: 'Pression hydraulique bleue', ptuRun: 'PTU (transfert de puissance)',
    G: 'Circuit hydraulique vert', B: 'Circuit hydraulique bleu', Y: 'Circuit hydraulique jaune', elac: 'Calculateurs de commandes de vol (ELAC / SEC / FAC)', irOn: 'Centrale inertielle (ADIRU)', lights: 'Feux extérieurs', waiOn: 'Antigivrage voilure' };
  function kLab(k, i){ var b = KL[k] || k.replace(/([A-Z])/g, ' $1'); return i == null ? b : b + ' ' + (i + 1); }
  var GROUPS = [['Électricité', /câble|barre|batter|génératr|groupe de parc|ac |dc |alimentation .* (v|ac|dc)|idg|rat|transfo|onduleur/i], ['Carburant', /réservoir|carburant|pompe|vanne bp|collecteur|kérosène|fuel/i],
    ['Hydraulique', /hydraul|ptu|accumulat/i], ['Air · pneumatique', /air|bleed|prélèv|pack|gaine|pneum|conduit|pressuris|cabine/i], ['Moteurs · APU', /moteur|réacteur|apu|turbine|nacelle|fan|démarr/i],
    ['Commandes de vol · train', /volet|bec|spoiler|gouverne|aileron|profondeur|direction|train|roue|frein|plan horizontal|rotor|pale/i], ['Antigivrage · sondes', /givr|sonde|pitot|chauff/i], ['Feux', /feu|phare|strobe|balise|beacon/i], ['Avionique · calculateurs', /adiru|calcul|écran|centrale|radio|antenne|transpond|fms|ordinateur/i]];
  function groupOf(id, name, tok){ if (tok && SYSAT.LEGN && SYSAT.LEGN[tok]) { var lg = String(SYSAT.LEGN[tok]); SC.grp[id] = lg; }
    if (SC.grp[id]) return SC.grp[id]; for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i][1].test(name)) return GROUPS[i][0]; return 'Autres'; }
  function flatK(k){ var o = {}; Object.keys(k || {}).forEach(function(n){ var v = k[n]; if (Array.isArray(v)) v.forEach(function(x, i){ o[n + '#' + i] = x; }); else o[n] = v; }); return o; }
  function onOf(v){ return typeof v === 'number' ? v > 0.5 : v != null && v !== false && v !== 0 && v !== ''; }
  function snapshot(){ var m = M(), S = SYSAT.S; if (!m || !S || !m.ev) return null; var D = m.ev(S), parts = {};
    Object.keys(m.names || {}).forEach(function(id){ var v = D.p[id], tok = v ? (Array.isArray(v) ? v[0] : v) : '', mod = v && Array.isArray(v) ? v[1] || '' : '';
      parts[id] = { n: short(m.names[id]), full: m.names[id], tok: tok, on: !!tok && !/dim/.test(mod), dim: /dim/.test(mod), al: /blink/.test(mod), c: tok ? (SYSAT.C && SYSAT.C[tok]) || tok : '#4a4f55', g: groupOf(id, m.names[id], tok) }; });
    return { D: D, parts: parts, k: flatK(D.k), S: S }; }
  /* ---------- journal ---------- */
  function addLog(t, cls){ SC.log.unshift({ h: hhmmss(), t: t, c: cls || '' }); if (SC.log.length > 80) SC.log.length = 80; }
  function diff(sn){ var ch = [];
    if (SC.prev) Object.keys(sn.parts).forEach(function(id){ var a = SC.prev[id], b = sn.parts[id]; if (!a) return; var sa = a.al ? 'al' : a.on ? 'on' : a.dim ? 'dim' : 'off', sb = b.al ? 'al' : b.on ? 'on' : b.dim ? 'dim' : 'off';
      if (sa !== sb) { ch.push(id); addLog(b.n + (sb === 'on' ? ' → en route' : sb === 'al' ? ' → ALERTE' : sb === 'dim' ? ' → en attente' : ' → à l\'arrêt'), sb); } });
    if (SC.prevK) Object.keys(sn.k).forEach(function(k){ var a = onOf(SC.prevK[k]), b = onOf(sn.k[k]); if (a !== b && typeof sn.k[k] !== 'string') { var p = k.split('#'); addLog(kLab(p[0], p[1] != null ? +p[1] : null) + (b ? ' → en service' : ' → hors service'), b ? 'on' : 'off'); ch.push('k:' + k); } });
    SC.prev = sn.parts; SC.prevK = sn.k; return ch; }
  /* ---------- rendu ---------- */
  var css = document.createElement('style');
  css.textContent = '#sysat .scan{border:1px solid #3a352c;border-radius:10px;background:repeating-linear-gradient(0deg,rgba(255,255,255,.015) 0 1px,transparent 1px 3px),linear-gradient(180deg,#101214,#0a0b0c);padding:8px 10px;margin-bottom:8px;box-shadow:inset 0 0 0 1px rgba(200,164,90,.2)}' +
    '#sysat .scan h3{margin:0 0 4px;font:700 15px "Barlow Condensed",sans-serif;letter-spacing:.14em;color:#5fe0a0;text-transform:uppercase;display:flex;gap:8px;align-items:center;flex-wrap:wrap}#sysat .scan h3 i{font-style:normal;color:#ffbdb3;font-family:"JetBrains Mono",monospace;font-size:12px;letter-spacing:0}' +
    '#sysat .scan .vals{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:4px;margin:6px 0}#sysat .scan .vals div{background:#050607;border:1px solid #23262a;border-radius:6px;padding:3px 6px;font:11px Inter,sans-serif;color:#9aa4ae}#sysat .scan .vals b{display:block;font:700 14px "JetBrains Mono",monospace;color:#7dffb0;text-shadow:0 0 6px rgba(80,255,150,.3)}' +
    '#sysat .scan details{margin:3px 0;border-top:1px solid #23262a;padding-top:3px}#sysat .scan summary{cursor:pointer;font:600 12.5px Inter,sans-serif;color:#e8dcc6;list-style:none;display:flex;justify-content:space-between}#sysat .scan summary::-webkit-details-marker{display:none}' +
    '#sysat .scan summary em{font-style:normal;font-family:"JetBrains Mono",monospace;color:#7dffb0}#sysat .scan ul{list-style:none;margin:3px 0 4px;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:2px 10px}' +
    '#sysat .scan li{display:flex;gap:6px;align-items:center;font:12px Inter,sans-serif;color:#c3cad1}#sysat .scan li.off{color:#6c737a}#sysat .scan li i{flex:none;width:9px;height:9px;border-radius:50%;background:#2b2f33;box-shadow:none}' +
    '#sysat .scan li.on i{background:var(--c);box-shadow:0 0 7px var(--c)}#sysat .scan li.dim i{background:var(--c);opacity:.45}#sysat .scan li.al i{background:#ffa21a;box-shadow:0 0 8px #ffa21a;animation:sab .6s steps(2,start) infinite}#sysat .scan li.new{animation:scnew 1.6s ease-out}' +
    '@keyframes scnew{0%{background:rgba(95,224,160,.35)}100%{background:transparent}}#sysat .scan .log{max-height:150px;overflow:auto;font:11.5px "JetBrains Mono",monospace;background:#050607;border:1px solid #23262a;border-radius:6px;padding:4px 6px;margin-top:4px}' +
    '#sysat .scan .log div{white-space:nowrap;color:#9aa4ae}#sysat .scan .log .on{color:#7dffb0}#sysat .scan .log .al{color:#ffa21a}#sysat .scan .log .st{color:#ffbdb3;font-weight:700;border-top:1px dashed #33312e;margin-top:3px;padding-top:2px}' +
    '#sysat .sch{position:relative}#sysat .sch .sc-sweep{position:absolute;left:0;right:0;height:22%;pointer-events:none;background:linear-gradient(180deg,transparent,rgba(95,224,160,.10) 70%,rgba(125,255,176,.55) 98%,transparent);animation:scsw 3.2s linear infinite;mix-blend-mode:screen}' +
    '@keyframes scsw{0%{top:-22%}100%{top:100%}}#sysat svg.ac .sc-ping{animation:scping 1.4s ease-out 2;filter:drop-shadow(0 0 6px #7dffb0)}@keyframes scping{0%{stroke:#fff;stroke-width:4}100%{}}' +
    '#sysat [data-scan].on{border-color:#5fe0a0;color:#7dffb0;box-shadow:0 0 10px rgba(95,224,160,.35)}#sysat .scan .go2{background:linear-gradient(180deg,#1d6b45,#11422b);border:1px solid #5fe0a0;color:#fff;font-weight:700}';
  document.head.appendChild(css);
  function vals(sn){ var S = sn.S, f = S.fl || {}, out = [], n2 = S.n2 || [], eg = S.eg || [], fu = S.fuel;
    if (n2.length) out.push(['N2 moteurs', n2.map(function(x){ return Math.round(x * (x <= 1.2 ? 100 : 1)) + '%'; }).join(' · ')]);
    if (eg.length) out.push(['EGT', eg.map(function(x){ return Math.round(x) + '°'; }).join(' · ')]);
    if (S.apuN != null) out.push(['APU N / trappe', Math.round(S.apuN) + '% · ' + Math.round((S.apuFlap || 0) * 100) + '%']);
    if (fu && typeof fu === 'object') { var tot = 0; Object.keys(fu).forEach(function(k){ tot += +fu[k] || 0; }); out.push(['Carburant', Math.round(tot) + ' kg']); }
    if (S.gP != null) out.push(['Hydraulique V / B / J', [S.gP, S.bP, S.yP].map(function(x){ return Math.round(x || 0); }).join(' · ') + ' psi']);
    if (S.al) out.push(['Alignement IR', S.al.map(function(x){ return Math.round(x * 100) + '%'; }).join(' ')]);
    if (S.cab != null) out.push(['Altitude cabine', Math.round(S.cab) + ' ft']);
    out.push(['Altitude · vitesse', Math.round(f.alt || 0) + ' ft · ' + Math.round(f.ias || 0) + ' kt']);
    if (S.flaps != null) out.push(['Volets · train', (S.flaps || 0) + ' · ' + (S.gear || '')]);
    var on = 0, tot2 = 0, al = 0; Object.keys(sn.parts).forEach(function(id){ tot2++; if (sn.parts[id].on) on++; if (sn.parts[id].al) al++; });
    return { rows: out, on: on, tot: tot2, al: al }; }
  function render(sn, ch){ var a = A(); if (!a) return; var box = a.querySelector('.scan'); if (!SC.on) { if (box) box.hidden = true; return; }
    if (!box) { box = document.createElement('div'); box.className = 'scan'; var mid = a.querySelector('.mid'); if (!mid) return; var tr = mid.querySelector('.tour'); if (tr) tr.after(box); else mid.prepend(box); }   /* sous la carte du parcours, au-dessus de l'explication */
    box.hidden = false; 
    var V = vals(sn), T = window.SYSAT && SYSAT._t && SYSAT._t.TOUR, TI = SYSAT._t ? SYSAT._t.TI : 0, open = {}; box.querySelectorAll('details[open]').forEach(function(d){ open[d.dataset.g] = 1; });
    var byG = {}; Object.keys(sn.parts).forEach(function(id){ var p = sn.parts[id]; (byG[p.g] = byG[p.g] || []).push([id, p]); });
    var ks = Object.keys(sn.k).filter(function(k){ return typeof sn.k[k] !== 'string'; }), kOn = ks.filter(function(k){ return onOf(sn.k[k]); }).length;
    var h = '<h3>🩻 Scanner en direct <i>' + V.on + ' / ' + V.tot + ' composants en route · ' + kOn + ' / ' + ks.length + ' calculateurs et barres' + (V.al ? ' · <span style="color:#ffa21a">' + V.al + ' alerte(s)</span>' : '') + '</i></h3>';
    if (T) h += '<div style="font:12px Inter,sans-serif;color:#ffbdb3">Parcours « ' + T.n + ' » · étape ' + Math.min(TI + 1, T.st.length) + ' / ' + T.st.length + '</div>';
    else h += '<button type="button" class="go2" data-scgo>🛰 ▶ Parcours complet scanné (prévol → vol → arrivée)</button>';
    h += '<div class="vals">' + V.rows.map(function(r){ return '<div>' + r[0] + '<b>' + r[1] + '</b></div>'; }).join('') + '</div>';
    h += '<details data-g="__k"' + (open.__k || !Object.keys(open).length ? ' open' : '') + '><summary>Calculateurs, barres et appareils électroniques <em>' + kOn + ' / ' + ks.length + '</em></summary><ul>' + ks.map(function(k){ var p = k.split('#'), v = sn.k[k], on = onOf(v), num = typeof v === 'number' && v > 1;
      return '<li class="' + (on ? 'on' : 'off') + (ch.indexOf('k:' + k) >= 0 ? ' new' : '') + '" style="--c:#7dffb0"><i></i>' + kLab(p[0], p[1] != null ? +p[1] : null) + (num ? ' · ' + Math.round(v) : '') + '</li>'; }).join('') + '</ul></details>';
    Object.keys(byG).sort().forEach(function(g){ var L = byG[g], n = L.filter(function(x){ return x[1].on; }).length;
      h += '<details data-g="' + g + '"' + (open[g] ? ' open' : '') + '><summary>' + g + ' <em>' + n + ' / ' + L.length + '</em></summary><ul>' + L.map(function(x){ var p = x[1];
        return '<li class="' + (p.al ? 'al' : p.on ? 'on' : p.dim ? 'dim' : 'off') + (ch.indexOf(x[0]) >= 0 ? ' new' : '') + '" style="--c:' + p.c + '" title="' + String(p.full).replace(/"/g, '&quot;') + '"><i></i>' + p.n + '</li>'; }).join('') + '</ul></details>'; });
    h += '<div class="log">' + (SC.log.length ? SC.log.slice(0, 60).map(function(l){ return '<div class="' + l.c + '">' + (l.c === 'st' ? '' : l.h + '  ') + l.t + '</div>'; }).join('') : '<div>Journal : les mises en route et arrêts s\'inscrivent ici.</div>') + '</div>';
    var sc = box.scrollTop; box.innerHTML = h; box.scrollTop = sc;
    var b = box.querySelector('[data-scgo]'); if (b) b.onclick = function(){ go(); };
    var svg = a.querySelector('svg.ac'); if (svg && ch.length) ch.forEach(function(id){ if (/^k:/.test(id)) return; svg.querySelectorAll('[data-p="' + id + '"]').forEach(function(el){ el.classList.remove('sc-ping'); void el.getBBox; el.classList.add('sc-ping'); setTimeout(function(){ el.classList.remove('sc-ping'); }, 2900); }); }); }
  /* ---------- parcours ---------- */
  function stepWatch(){ var t = SYSAT._t, T = t && t.TOUR; if (!T) { SC.ti = -1; return; } var TI = t.TI; if (TI === SC.ti) return;
    if (SC.ti >= 0 && SC.stepCh.length) addLog('   ↳ ' + SC.stepCh.length + ' changement(s) pendant l\'étape', 'st');
    SC.ti = TI; SC.stepCh = []; var st = T.st[TI]; if (st) { var lab = st.t || st.n || (st.c ? st.c : 'Étape'); try { var tt = st.t || st.lab || ''; if (!tt && st.c) { var cc = null; (M().ctl || []).forEach(function(g){ (g.c || []).forEach(function(x){ if (x.id === st.c) cc = x; }); }); tt = cc ? 'Action : ' + String(cc.l || cc.n || cc.id).replace(/<[^>]+>/g, '') : 'Action : ' + st.c; } lab = String(st.ph ? st.ph + ' · ' : '') + tt; } catch (e) {} addLog('▶ Étape ' + (TI + 1) + ' / ' + T.st.length + ' — ' + lab, 'st'); } }
  function go(){ SC.on = true; SC.log = []; SC.prev = null; SC.prevK = null; try { var t = M().tours.vol; t._ok = true; SYSAT.tourStart('vol', 'auto'); t._ok = false; } catch (e) { err(e); }   /* feuille d'équipage : valeurs déjà saisies (ou par défaut) */ tick(); }
  function tick(){ try { var a = A(); if (!a || a.hidden || !window.SYSAT) return; addBtn(); if (!SC.on) { render(null, []); return; } stepWatch(); var sn = snapshot(); if (!sn) return; var ch = diff(sn); SC.stepCh = SC.stepCh.concat(ch); render(sn, ch); } catch (e) { err(e); } }
  function addBtn(){ var a = A(), hd = a && a.querySelector('header'); if (!hd || hd.querySelector('[data-scan]')) return; var b = document.createElement('button'); b.type = 'button'; b.dataset.scan = '1'; b.title = 'Radiographie en direct : avion transparent, pièces et fils en action'; b.textContent = '🩻';
    var ref = hd.querySelector('[data-ckl]'); if (ref) ref.before(b); else hd.appendChild(b); b.onclick = function(){ SC.on = !SC.on; b.classList.toggle('on', SC.on); SC.prev = null; SC.prevK = null; if (SC.on) addLog('Scanner activé', 'st'); tick(); };
    /* 26/12/2026 16:17 (auteur) : le même schéma en grand, avec les moteurs, l'hélice et les roues en 3D animée */
    var n = document.createElement('button'); n.type = 'button'; n.dataset.grand = '1'; n.title = 'Ateliers en grand : avion agrandi, moteurs, hélice et roues en 3D animée'; n.textContent = '🔍 EN GRAND'; b.before(n); n.onclick = function(){ var h = '#/cours/ateliers/' + acKey() + '/moteurs'; try { parent.location.hash = h; } catch (e) { location.hash = h; } }; }
  setInterval(tick, 500);
  SC.go = go; SC.tick = tick; SC.snapshot = snapshot;
})();`;
