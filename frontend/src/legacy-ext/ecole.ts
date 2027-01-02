/** École de pilotage (demande du 16/12/2026 21:43, après la comparaison avec Microsoft Flight Simulator et X-Plane) :
 *   1. Poste instructeur : pannes, météo et vent modifiés pendant le vol (comme le poste « IOS » de X-Plane) ;
 *   2. Carnet de vol et progression de type carrière : chaque vol est noté sur 20, des brevets se débloquent ;
 *   3. Turbulence de sillage derrière un gros porteur qui décolle devant vous, avec l'espacement réglementaire à respecter ;
 *   4. Missions spéciales : évacuation sanitaire en hélicoptère, hélicoptère bombardier d'eau, photographie aérienne en Cessna 172.
 *  Références : espacements de sillage au départ OACI PANS-ATM (Doc 4444) § 8.7.3 / 5.8.3 [RÉFÉRENCÉ] ; physique du tourbillon
 *  marginal (descente ≈ 2 à 2,5 m/s, durée de vie ≈ 2 à 3 min) : FAA AC 90-23G [RÉFÉRENCÉ] ; intensités du simulateur [SIMULÉ]. */
export const ECOLE_EXT = String.raw`(function(){
if (window.__PS_ECOLE__) return;
var E = window.__PS_ECOLE__ = { log: [], ins: { turb: 0, wind: null, orig: null, sillage: true }, wake: null, flight: null, specials: {} };
var R = Math.PI / 180;
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function fl(t, c){ try { flash(t, c || 'am'); } catch (e) {} }
function st(){ try { return (typeof S !== 'undefined') ? S : null; } catch (e) { return null; } }
function mi(){ try { return (typeof MI !== 'undefined') ? MI : null; } catch (e) { return null; } }
function ack(){ try { return (typeof ACK !== 'undefined') ? ACK : ''; } catch (e) { return ''; } }
function tsim(){ try { return (typeof simMs !== 'undefined' ? simMs : performance.now()) / 1000; } catch (e) { return performance.now() / 1000; } }
function agl(){ try { return aglFt(); } catch (e) { var s = st(); try { return (s.alt - elevAt(s.lat, s.lon)) / FT; } catch (e2) { return 0; } } }
function kmLL(a, b, c, d){ var p1 = a * R, p2 = c * R, x = Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos((d - b) * R); return 6371 * Math.acos(Math.max(-1, Math.min(1, x))); }
function auto(){ try { return typeof AUTO !== 'undefined' && AUTO.on; } catch (e) { return false; } }
var mem = {}; function load(k, d){ try { var v = localStorage.getItem(k); if (v) return JSON.parse(v); } catch (e) {} return mem[k] || d; }
function save(k, v){ mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function journal(t){ var x = { t: Math.round(tsim()), m: t }; E.log.push(x); if (E.flight) E.flight.ev.push(t); renderIns(); }

/* ---------- panneaux déplaçables (souris et doigt), fermables, adaptés au téléphone ---------- */
var css = document.createElement('style');
css.textContent = '.ps-ecp{position:fixed;z-index:97;left:50%;top:70px;transform:translateX(-50%);width:min(440px,94vw);max-height:min(72vh,calc(100vh - 90px));overflow:auto;background:#0f1b2b;color:#e8eef7;border:1px solid #35506f;border-radius:12px;box-shadow:0 10px 30px #0008;font:13px/1.4 Inter,system-ui,sans-serif}'
  + '.ps-ecp>header{position:sticky;top:0;display:flex;align-items:center;gap:8px;padding:8px 10px;background:#16263b;cursor:move;touch-action:none;border-bottom:1px solid #35506f}.ps-ecp>header b{flex:1}.ps-ecp>header button{background:#2b3f5a;color:#fff;border:0;border-radius:6px;padding:4px 9px;cursor:pointer}'
  + '.ps-ecp .bd{padding:10px}.ps-ecp h4{margin:10px 0 6px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#9fc0e8}.ps-ecp label{display:flex;align-items:center;gap:8px;margin:4px 0}.ps-ecp input[type=range]{flex:1}'
  + '.ps-ecp .chips{display:flex;flex-wrap:wrap;gap:6px}.ps-ecp .chips button{background:#22344c;color:#e8eef7;border:1px solid #3d5a7d;border-radius:14px;padding:4px 10px;cursor:pointer;font-size:12px}.ps-ecp .chips button.on{background:#c0461a;border-color:#ff8a50}'
  + '.ps-ecp .go{background:#1f7a3f;color:#fff;border:0;border-radius:6px;padding:6px 12px;cursor:pointer;font-weight:700}.ps-ecp table{width:100%;border-collapse:collapse;font-size:12px}.ps-ecp td,.ps-ecp th{border-bottom:1px solid #2b3f5a;padding:4px;text-align:left;vertical-align:top}'
  + '.ps-ecp .badge{display:inline-block;margin:3px;padding:5px 9px;border-radius:9px;background:#22344c;border:1px solid #3d5a7d;font-size:12px}.ps-ecp .badge.ok{background:#1f5a34;border-color:#4caf50}.ps-ecp small{color:#9fb2c8}'
  + '#ps-wake{position:fixed;z-index:60;left:50%;top:96px;transform:translateX(-50%);background:#3b1d00e6;color:#ffd8a8;border:1px solid #ff9800;border-radius:10px;padding:6px 12px;font:600 12.5px Inter,sans-serif;pointer-events:none;text-align:center}'
  + '#ps-sp{position:fixed;z-index:60;left:8px;bottom:120px;max-width:min(320px,80vw);background:#0f1b2be6;color:#e8eef7;border:1px solid #35506f;border-radius:10px;padding:8px 10px;font:12.5px/1.4 Inter,sans-serif}#ps-sp button{margin-top:6px;background:#c0461a;color:#fff;border:0;border-radius:6px;padding:6px 10px;font-weight:700;cursor:pointer}'
  + '@media (max-width:700px){#ps-sp{top:112px;bottom:auto;left:8px;max-width:62vw;font-size:11.5px}}';
document.head.appendChild(css);
function panel(id, title){ var p = $(id); if (p) return p; p = document.createElement('section'); p.id = id; p.className = 'ps-ecp'; p.hidden = true;
  p.innerHTML = '<header><b>' + title + '</b><button type="button" data-x>✕ Fermer</button></header><div class="bd"></div>'; document.body.appendChild(p);
  p.querySelector('[data-x]').onclick = function(){ p.hidden = true; };
  var h = p.querySelector('header'), d = null; h.addEventListener('pointerdown', function(e){ if (e.target.closest('button')) return; var r = p.getBoundingClientRect(); d = { x: e.clientX - r.left, y: e.clientY - r.top }; p.style.transform = 'none'; h.setPointerCapture(e.pointerId); });
  h.addEventListener('pointermove', function(e){ if (!d) return; p.style.left = Math.max(0, Math.min(innerWidth - 80, e.clientX - d.x)) + 'px'; p.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - d.y)) + 'px'; });
  h.addEventListener('pointerup', function(){ d = null; }); return p; }
function button(id, txt, title, fn){ if ($(id)) return; var ref = $('b-fail'); if (!ref) return; var b = document.createElement('button'); b.type = 'button'; b.id = id; b.textContent = txt; b.title = title; b.onclick = fn; ref.parentNode.insertBefore(b, ref.nextSibling); }

/* ======================= 1. POSTE INSTRUCTEUR ======================= */
var PRESETS = [['Beau temps', ['jour', 'soleil']], ['Nuageux', ['jour', 'nuageux']], ['Pluie', ['jour', 'pluie']], ['Brouillard', ['jour', 'brouillard']], ['Orage', ['jour', 'orage']], ['Neige', ['jour', 'neige']], ['Nuit claire', ['nuit', 'degage']]];
function failList(){ try { return FAILS.filter(failAvail); } catch (e) { return []; } }
function windGroup(dir, spd, gust){ return (spd < 1 ? '00000' : String(Math.round(dir / 10) * 10 || 360).padStart(3, '0') + String(Math.round(spd)).padStart(2, '0') + (gust > spd ? 'G' + String(Math.round(gust)).padStart(2, '0') : '')) + 'KT'; }
function applyWind(dir, spd, gust){ var I = E.ins; if (typeof WXS === 'undefined') return;
  try { if (window.__PS_MET__) __PS_MET__.user = true; } catch (e) {}   /* la météo par défaut du début de parcours ne l'écrase plus */
  if (!I.orig) { I.orig = { met: {}, up: Object.assign({}, WXS.upper) }; for (var k in WXS.met) I.orig.met[k] = WXS.met[k].raw; }
  for (var k2 in WXS.met) { var raw = String(WXS.met[k2].raw || ''); if (!raw) continue; var n = /\b(\d{3}|VRB)\d{2,3}(G\d{2,3})?KT\b/.test(raw) ? raw.replace(/\b(\d{3}|VRB)\d{2,3}(G\d{2,3})?KT\b/, windGroup(dir, spd, gust)) : raw.replace(/^((?:METAR |SPECI )?[A-Z0-9]{4} \d{6}Z (?:AUTO )?)/, '$1' + windGroup(dir, spd, gust) + ' ');
    try { wxSet(n.replace(/^METAR /, ''), 'user'); } catch (e) {} }
  WXS.upper.dir = (dir + 20) % 360; WXS.upper.spd = Math.max(spd * 2, I.orig.up.spd * (spd > 0 ? 1 : 0.4));
  I.wind = { dir: dir, spd: spd, gust: gust }; journal('Vent imposé : ' + windGroup(dir, spd, gust) + ' (METAR et vent en altitude mis à jour)'); fl('Instructeur : vent ' + Math.round(dir) + '° / ' + Math.round(spd) + ' kt' + (gust > spd ? ' rafales ' + Math.round(gust) : '')); }
function restoreWind(){ var I = E.ins; if (!I.orig) return; for (var k in I.orig.met) { try { wxSet(String(I.orig.met[k]).replace(/^METAR /, ''), 'user'); } catch (e) {} } Object.assign(WXS.upper, I.orig.up); I.orig = null; I.wind = null; journal('Vent rétabli (météo de l\'exercice)'); }
function renderIns(){ var p = $('ps-ins'); if (!p || p.hidden) return; var b = p.querySelector('.bd'), I = E.ins, w = I.wind || { dir: 270, spd: 0, gust: 0 }, F = failList(), on = function(id){ try { return !!FAIL[id]; } catch (e) { return false; } };
  var set = []; try { set = __PS_WXMOD__.set(); } catch (e) {}
  b.innerHTML = '<small>Comme le poste instructeur d\'un simulateur d\'entraînement : l\'instructeur modifie la situation pendant le vol, l\'élève réagit. Chaque action est notée dans le journal et dans le carnet de vol.</small>'
    + '<h4>Pannes (' + F.length + ' disponibles pour cet appareil)</h4><div class="chips">' + (F.length ? F.map(function(f){ return '<button type="button" data-f="' + f.id + '" class="' + (on(f.id) ? 'on' : '') + '">' + esc(f.n) + '</button>'; }).join('') : '<small>Démarrez un parcours pour voir les pannes de l\'appareil.</small>') + '</div>'
    + '<h4>Vent (appliqué aux METAR, à l\'ATIS et à la physique)</h4><label>Direction <input type="range" min="0" max="350" step="10" value="' + Math.round(w.dir) + '" data-w="dir"><b data-v="dir">' + Math.round(w.dir) + '°</b></label>'
    + '<label>Vitesse <input type="range" min="0" max="60" step="1" value="' + Math.round(w.spd) + '" data-w="spd"><b data-v="spd">' + Math.round(w.spd) + ' kt</b></label><label>Rafales <input type="range" min="0" max="70" step="1" value="' + Math.round(w.gust) + '" data-w="gust"><b data-v="gust">' + Math.round(w.gust) + ' kt</b></label>'
    + '<div class="chips"><button type="button" class="go" data-aw>Appliquer le vent</button><button type="button" data-rw>Rétablir</button></div>'
    + '<h4>Turbulence</h4><label>Intensité <input type="range" min="0" max="100" step="5" value="' + Math.round(I.turb * 100) + '" data-t><b data-v="t">' + (I.turb < 0.05 ? 'nulle' : I.turb < 0.3 ? 'légère' : I.turb < 0.6 ? 'modérée' : 'forte') + '</b></label>'
    + '<h4>Météo</h4><div class="chips">' + PRESETS.map(function(x, i){ var o = x[1].every(function(k){ return set.indexOf(k) >= 0; }) && set.length === x[1].length; return '<button type="button" data-p="' + i + '" class="' + (o ? 'on' : '') + '">' + x[0] + '</button>'; }).join('') + '</div>'
    + '<h4>Turbulence de sillage</h4><label><input type="checkbox" data-sl ' + (I.sillage ? 'checked' : '') + '> Gros porteur au décollage devant l\'élève (avions, au sol sur piste)</label>'
    + '<h4>Journal</h4>' + (E.log.length ? '<table>' + E.log.slice(-8).reverse().map(function(x){ var m = Math.floor(x.t / 60); return '<tr><td>' + String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') + '</td><td>' + esc(x.m) + '</td></tr>'; }).join('') + '</table>' : '<small>Aucune action.</small>');
  b.querySelectorAll('[data-f]').forEach(function(x){ x.onclick = function(){ var id = x.dataset.f, n = !on(id); try { failSet(id, n); } catch (e) {} journal((n ? 'Panne déclenchée : ' : 'Panne effacée : ') + x.textContent); if (n && E.flight) E.flight.fails++; renderIns(); }; });
  b.querySelectorAll('[data-w]').forEach(function(x){ x.oninput = function(){ var v = b.querySelector('[data-v="' + x.dataset.w + '"]'); if (v) v.textContent = x.value + (x.dataset.w === 'dir' ? '°' : ' kt'); }; });
  b.querySelector('[data-aw]').onclick = function(){ var g = function(k){ return +b.querySelector('[data-w="' + k + '"]').value; }; applyWind(g('dir'), g('spd'), g('gust')); };
  b.querySelector('[data-rw]').onclick = function(){ restoreWind(); };
  var tr = b.querySelector('[data-t]'); tr.onchange = function(){ I.turb = +tr.value / 100; journal('Turbulence : ' + tr.value + ' %'); }; tr.oninput = function(){ var v = b.querySelector('[data-v="t"]'), x = +tr.value / 100; v.textContent = x < 0.05 ? 'nulle' : x < 0.3 ? 'légère' : x < 0.6 ? 'modérée' : 'forte'; };
  b.querySelectorAll('[data-p]').forEach(function(x){ x.onclick = function(){ var P = PRESETS[+x.dataset.p]; try { __PS_WXMOD__.applySet(P[1].slice()); } catch (e) {} try { if (window.__PS_MET__) __PS_MET__.user = true; } catch (e) {} journal('Météo : ' + P[0]); setTimeout(renderIns, 300); }; });
  b.querySelector('[data-sl]').onchange = function(e){ I.sillage = e.target.checked; journal('Sillage ' + (I.sillage ? 'activé' : 'désactivé')); }; }
function openIns(){ var p = panel('ps-ins', '🎓 Poste instructeur'); p.hidden = !p.hidden; renderIns(); }
/* turbulence imposée : s'ajoute à celle des cellules orageuses (rafales GUST du moteur) */
if (typeof wxStep === 'function') { var _wx = wxStep; wxStep = function(dt){ var r = _wx.apply(this, arguments); try { if (E.ins.turb > 0 && MI) { WXR.turb = Math.max(WXR.turb || 0, E.ins.turb); var s = st(); if (s && !s.onGround) { s.ph += (Math.random() - 0.5) * E.ins.turb * 0.04; if (A.kind === 'fw') s.th += (Math.random() - 0.5) * E.ins.turb * 0.012; } } } catch (e) {} return r; }; }

/* ======================= 2. CARNET DE VOL ET PROGRESSION ======================= */
var BREVETS = [
  { id: 'solo', n: 'Lâcher solo', d: 'Un tour de piste en Cessna 172 noté 12/20 ou plus', ok: function(L){ return L.some(function(f){ return f.ac === 'c172' && f.note >= 12; }); } },
  { id: 'ppl', n: 'Licence de pilote privé PPL(A)', d: 'Navigation VFR en Cessna 172 notée 12/20 ou plus, et le lâcher solo', ok: function(L){ return L.some(function(f){ return f.mi === 'c172-nav' && f.note >= 12; }) && L.some(function(f){ return f.ac === 'c172' && f.note >= 12; }); } },
  { id: 'heli', n: 'Licence de pilote d\'hélicoptère', d: 'Un vol d\'hélicoptère noté 12/20 ou plus', ok: function(L){ return L.some(function(f){ return f.kind === 'rw' && f.note >= 12; }); } },
  { id: 'ir', n: 'Qualification de vol aux instruments', d: 'Un vol noté 12/20 ou plus avec pluie, brouillard, orage ou neige', ok: function(L){ return L.some(function(f){ return f.imc && f.note >= 12; }); } },
  { id: 'atpl', n: 'Pilote de ligne (qualification de type A320)', d: 'Un vol en A320 noté 13/20 ou plus', ok: function(L){ return L.some(function(f){ return f.ac === 'a320' && f.note >= 13; }); } },
  { id: 'lc', n: 'Long-courrier (777, A350 ou A330neo)', d: 'Un vol en Boeing 777, Airbus A350 ou A330neo noté 13/20 ou plus', ok: function(L){ return L.some(function(f){ return (f.ac === 'b777' || f.ac === 'a350' || f.ac === 'a330') && f.note >= 13; }); } },
  { id: 'chasse', n: 'Pilote de chasse embarquée', d: 'Un appontage en Rafale noté 14/20 ou plus', ok: function(L){ return L.some(function(f){ return f.ac === 'rafale' && f.dest === 'PA91' && f.note >= 14; }); } },
  { id: 'spec', n: 'Missions spéciales', d: 'Évacuation sanitaire, bombardier d\'eau et photographie aérienne réussies', ok: function(L){ return ['sp-evasan', 'sp-feu', 'sp-photo'].every(function(m){ return L.some(function(f){ return f.mi === m && f.note >= 12; }); }); } },
  { id: 'urg', n: 'Gestion des pannes', d: 'Trois vols terminés à 12/20 ou plus malgré une panne de l\'instructeur', ok: function(L){ return L.filter(function(f){ return f.fails > 0 && f.note >= 12; }).length >= 3; } }];
function carnet(){ return load('ps-carnet', []); }
function startFlight(){ endFlight('nouveau parcours'); var m = mi(), s = st(); if (!m || !s) return; var id = ''; try { for (var k in MISSIONS) if (MISSIONS[k] === m) id = k; } catch (e) {}
  var set = []; try { set = __PS_WXMOD__.set(); } catch (e) {}
  E.flight = { mi: id, n: m.n || id, ac: ack(), kind: (A && A.kind) || '', t0: tsim(), dep: '', dest: m.dest || '', air: !s.onGround, tAir: 0, tOff: null, land: [], fails: 0, ev: [], vmin: 0, imc: set.some(function(k){ return /pluie|brouillard|orage|neige|givrage|grele|tempete/.test(k); }), maxB: 0, crashed: false, done: false, wakeBad: false, special: null };
  try { E.flight.dep = (window.TRAJET && TRAJET(m) || {}).dep || ''; } catch (e) {} }
function vsFpm(){ var s = st(); try { if (typeof s.vs === 'number') return s.vs / FT * 60; } catch (e) {} return E._vs || 0; }
var lastAlt = null, lastT = 0;
function track(){ var f = E.flight, s = st(); if (!f || !s || f.done) return; var t = tsim(), dt = Math.max(0.05, t - lastT); if (lastAlt != null && t > lastT) E._vs = (s.alt - lastAlt) / dt / FT * 60; lastAlt = s.alt; lastT = t;
  try { if (typeof crashed !== 'undefined' && crashed && !f.crashed) { f.crashed = true; endFlight('accident'); return; } } catch (e) {}
  var h = agl(); if (!s.onGround && h > 30) { if (!f.air) { f.air = true; f.tOff = t; } f.tAir += 0; E._lastAirVs = E._vs; f.maxB = Math.max(f.maxB, Math.abs(s.ph || 0) / R); }
  if (f.air && s.onGround && !f._gnd) { f._gnd = true; var v = Math.abs(E._lastAirVs || 0), ap = nearestApt(s); f.land.push({ fpm: Math.round(v), apt: ap }); journal('Toucher des roues ' + Math.round(v) + ' ft/min' + (ap ? ' à ' + ap : '')); }
  if (!s.onGround && h > 30) f._gnd = false;
  if (f.air && s.onGround && s.V < 1.5 && f.land.length && (!f.special || (E.sp && E.sp.done))) { if (!f._stopT) f._stopT = t; if (t - f._stopT > 4) endFlight('arrêt complet'); } else f._stopT = 0; }
function nearestApt(s){ var b = null, bd = 4; for (var k in APTS) { var a = APTS[k], la = a.lat, lo = a.lon; if (k === 'PA91' && window.__PS_RAFALE__ && __PS_RAFALE__.PA) { la = __PS_RAFALE__.PA.lat; lo = __PS_RAFALE__.PA.lon; } var d = kmLL(s.lat, s.lon, la, lo); if (d < bd) { bd = d; b = k; } } return b; }
function grade(f){ var n = 20, why = [];
  if (f.crashed) return { note: 0, why: ['accident : vol non réussi'] };
  if (!f.air && !f.special) { n = 0; why.push('pas de décollage'); }
  var l = f.land[f.land.length - 1];
  if (l) { if (l.fpm > 600) { n -= 6; why.push('atterrissage très dur (' + l.fpm + ' ft/min) −6'); } else if (l.fpm > 400) { n -= 3; why.push('atterrissage ferme (' + l.fpm + ' ft/min) −3'); } else if (l.fpm > 240) { n -= 1; why.push('atterrissage un peu ferme (' + l.fpm + ' ft/min) −1'); } else why.push('atterrissage souple (' + l.fpm + ' ft/min)');
    if (f.dest && l.apt && l.apt !== f.dest && !f.special) { n -= 5; why.push('atterri à ' + l.apt + ' au lieu de ' + f.dest + ' −5'); } }
  else if (f.air && !f.special) { n -= 8; why.push('vol interrompu avant l\'atterrissage −8'); }
  if (f.maxB > (f.kind === 'rw' ? 40 : f.ac === 'rafale' ? 80 : 45)) { n -= 2; why.push('inclinaison excessive (' + Math.round(f.maxB) + '°) −2'); }
  if (f.wakeBad) { n -= 2; why.push('espacement de sillage non respecté −2'); }
  try { if (typeof GD !== 'undefined' && GD.on && GD.steps && GD.steps.length) { var ok = GD.i / GD.steps.length; if (ok < 0.5) { n -= 2; why.push('parcours guidé suivi à ' + Math.round(ok * 100) + ' % −2'); } } } catch (e) {}
  if (f.fails && n >= 10) { n += Math.min(2, f.fails); why.push('panne(s) de l\'instructeur gérée(s) +' + Math.min(2, f.fails)); }
  if (f.special) { n += f.special.pts || 0; (f.special.why || []).forEach(function(w){ why.push(w); }); }
  return { note: Math.max(0, Math.min(20, Math.round(n))), why: why }; }
function endFlight(why){ var f = E.flight; if (!f || f.done) return; f.done = true; E.flight = null; if (!f.air && !f.land.length && !f.crashed && !f.special) return;
  var g = grade(f), L = carnet(), before = BREVETS.filter(function(b){ return b.ok(L); }).map(function(b){ return b.id; });
  var row = { d: new Date().toISOString(), mi: f.mi, n: f.n, ac: f.ac, kind: f.kind, dep: f.dep, dest: f.dest, h: Math.max(0, (tsim() - (f.tOff || f.t0)) / 3600), ldg: f.land.length, note: g.note, why: g.why, fails: f.fails, imc: f.imc, fin: why };
  L.push(row); save('ps-carnet', L.slice(-300));
  var nw = BREVETS.filter(function(b){ return b.ok(L) && before.indexOf(b.id) < 0; });
  fl('Carnet de vol : ' + g.note + '/20' + (nw.length ? ' — brevet obtenu : ' + nw.map(function(b){ return b.n; }).join(', ') : ''), g.note >= 10 ? 'am' : 'red'); renderCarnet(); }
function renderCarnet(){ var p = $('ps-carnet'); if (!p || p.hidden) return; var L = carnet(), b = p.querySelector('.bd'), hrs = L.reduce(function(s, f){ return s + (f.h || 0); }, 0), moy = L.length ? L.reduce(function(s, f){ return s + f.note; }, 0) / L.length : 0;
  b.innerHTML = '<p><b>' + L.length + '</b> vol(s) · <b>' + Math.floor(hrs) + ' h ' + String(Math.round(hrs % 1 * 60)).padStart(2, '0') + '</b> de vol · moyenne <b>' + moy.toFixed(1) + '/20</b></p>'
    + '<h4>Brevets</h4>' + BREVETS.map(function(x){ var o = x.ok(L); return '<span class="badge ' + (o ? 'ok' : '') + '" title="' + esc(x.d) + '">' + (o ? '🏅 ' : '🔒 ') + esc(x.n) + '<br><small>' + esc(x.d) + '</small></span>'; }).join('')
    + '<h4>Vols</h4>' + (L.length ? '<table><tr><th>Date</th><th>Appareil · parcours</th><th>Temps</th><th>Note</th></tr>' + L.slice(-25).reverse().map(function(f){ return '<tr><td>' + f.d.slice(8, 10) + '/' + f.d.slice(5, 7) + '</td><td>' + esc(f.ac.toUpperCase()) + ' · ' + esc(f.n) + '<br><small>' + esc((f.why || []).join(' ; ')) + '</small></td><td>' + Math.floor(f.h) + ':' + String(Math.round(f.h % 1 * 60)).padStart(2, '0') + '</td><td><b>' + f.note + '</b>/20</td></tr>'; }).join('') + '</table>' : '<small>Aucun vol enregistré : terminez un parcours (atterrissage puis arrêt complet).</small>')
    + '<p class="chips"><button type="button" data-csv>⬇ Exporter (CSV)</button><button type="button" data-end>Terminer le vol en cours et le noter</button></p><small>Barème : 20 au départ ; atterrissage dur −1 à −6 ; mauvais terrain −5 ; vol interrompu −8 ; inclinaison excessive −2 ; sillage −2 ; parcours guidé incomplet −2 ; panne gérée +1 (max +2) ; accident 0. [SIMULÉ]</small>';
  b.querySelector('[data-csv]').onclick = function(){ var csv = 'date;appareil;parcours;depart;arrivee;temps_h;atterrissages;note;remarques\n' + L.map(function(f){ return [f.d.slice(0, 16), f.ac, f.n, f.dep, f.dest, f.h.toFixed(2), f.ldg, f.note, (f.why || []).join(' | ')].map(function(v){ return '"' + String(v).replace(/"/g, '""') + '"'; }).join(';'); }).join('\n');
    var a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('﻿' + csv); a.download = 'carnet-de-vol.csv'; document.body.appendChild(a); a.click(); a.remove(); };
  b.querySelector('[data-end]').onclick = function(){ endFlight('arrêt par l\'élève'); renderCarnet(); }; }
function openCarnet(){ var p = panel('ps-carnet', '📒 Carnet de vol et brevets'); p.hidden = !p.hidden; renderCarnet(); }
if (window.DOCS && DOCS.D) DOCS.D.carnet = { t: 'Carnet de vol et brevets', cat: 'Appareil et équipage', gen: function(){ var L = carnet(); return { txt: 'CARNET DE VOL — ' + L.length + ' vol(s)\n\nDATE        APPAREIL  PARCOURS                                  TEMPS  ATT.  NOTE\n' + L.slice(-40).map(function(f){ return f.d.slice(0, 10) + '  ' + f.ac.toUpperCase().padEnd(8) + '  ' + String(f.n).padEnd(40).slice(0, 40) + '  ' + Math.floor(f.h) + ':' + String(Math.round(f.h % 1 * 60)).padStart(2, '0') + '   ' + f.ldg + '    ' + f.note + '/20'; }).join('\n') + '\n\nBREVETS : ' + BREVETS.map(function(b){ return (b.ok(L) ? '[X] ' : '[ ] ') + b.n; }).join('\n          ') }; } };
E.grade = grade; E.endFlight = endFlight; E.carnet = carnet; E.BREVETS = BREVETS;

/* ======================= 3. TURBULENCE DE SILLAGE ======================= */
/* catégories OACI : L léger, M moyen, H lourd, J super (A380) ; espacement au départ (même piste) en minutes [RÉFÉRENCÉ : OACI Doc 4444 § 5.8.3] */
var CAT = { c172: 'L', lj60: 'M', a320: 'M', rafale: 'M', b777: 'H', a350: 'H', a330: 'H', h125: 'L', r44: 'L', s76: 'M' };
var SEP = { J: { H: 2, M: 3, L: 3 }, H: { H: 0, M: 2, L: 2 }, M: { L: 2 } };
function lead(){ var me = CAT[ack()] || 'M'; return me === 'H' ? { t: 'Airbus A380', c: 'J', span: 80, m: 560000 } : { t: 'Boeing 777-300ER', c: 'H', span: 65, m: 340000 }; }
function rwyOn(s){ var ic = nearestApt(s); if (!ic || !APTS[ic] || !APTS[ic].rw) return null; for (var i = 0; i < APTS[ic].rw.length; i++) { var r = APTS[ic].rw[i], a = [r[2], r[3]], b = [r[4], r[5]], cl = Math.cos(a[0] * R) * 111320,
    ux = (b[1] - a[1]) * cl, uy = (b[0] - a[0]) * 110570, L = Math.hypot(ux, uy), px = (s.lon - a[1]) * cl, py = (s.lat - a[0]) * 110570, along = (px * ux + py * uy) / L, cross = (px * uy - py * ux) / L;
    if (Math.abs(cross) < 35 && along > -50 && along < L + 50) { var fwd = Math.cos(Math.atan2(ux, uy) - (s.psi || 0)) > 0; return { ic: ic, r: r, a: fwd ? a : b, b: fwd ? b : a, L: L, hdg: (Math.atan2(fwd ? ux : -ux, fwd ? uy : -uy) / R + 360) % 360 }; } } return null; }
function wakeArm(){ var s = st(), m = mi(); if (!E.ins.sillage || !s || !m || auto() || E.wake || !A || A.kind !== 'fw') return; if (!s.onGround || s.V > 15) return; var w = rwyOn(s); if (!w || APTS[w.ic].mil || m.pa) return;   /* 01/01/2027 : pas de gros porteur devant soi sur une base navale ni sur un porte-avions */
  var ld = lead(), me = CAT[ack()] || 'M', min = ((SEP[ld.c] || {})[me]) || 0; if (!min) return;
  E.wake = { t0: tsim(), ld: ld, min: min, rw: w, pts: [], warned: false, hit: 0, ok: null };
  fl(ld.t + ' décolle devant vous : attention turbulence de sillage, attendre ' + min + ' min', 'am'); journal('Sillage : ' + ld.t + ' au décollage piste ' + w.ic + ' — espacement ' + min + ' min (OACI)');
  try { if (typeof say === 'function') say('Caution wake turbulence, departing ' + ld.t + ', hold position ' + min + ' minutes', 'ac'); } catch (e) {} }
/* trajectoire du gros porteur : roulage 45 s, rotation à 1 900 m, montée 7 % ; tourbillons créés le long de la trajectoire à partir de la rotation */
function lp(w, d){ var hd = w.hdg * R, la = w.a[0] + d * Math.cos(hd) / 110570, lo = w.a[1] + d * Math.sin(hd) / (Math.cos(w.a[0] * R) * 111320); return [la, lo]; }
function wakeStep(){ var W = E.wake, s = st(); if (!W || !s) return; var t = tsim() - W.t0, el = 0; try { el = elevAt(W.rw.a[0], W.rw.a[1]); } catch (e) {}
  /* positions du gros porteur : roulage accéléré jusqu'à 1 900 m (45 s), puis montée à 80 m/s, pente 7 % */
  if (t < 240) { var d = t < 45 ? 1900 * Math.pow(t / 45, 2) : 1900 + (t - 45) * 80, hgt = t < 45 ? 0 : (t - 45) * 80 * 0.07; if (t >= 45) W.pts.push({ d: d, h: hgt, t: t }); }
  var me = CAT[ack()] || 'M', box = $('ps-wake'), left = W.min * 60 - t;
  if (!box) { box = document.createElement('div'); box.id = 'ps-wake'; document.body.appendChild(box); }
  if (!s.onGround) W.parti = true; box.hidden = t > W.min * 60 + 150 || !!W.parti;   /* 01/01/2027 : le message revenait après l'atterrissage */   /* 21/12 : en vol, « attendre avant de décoller » n'a plus de sens */
  box.innerHTML = '🌀 Sillage ' + W.ld.t + ' (cat. ' + W.ld.c + ' → ' + me + ')<br>' + (left > 0 ? 'Attendre encore ' + Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0') + ' avant de décoller' : 'Espacement respecté : décollage autorisé');
  /* décollage trop tôt : mise en garde et pénalité */
  if (left > 0 && s.onGround && s.V > 10 && s.thr > 0.5 && !W.warned) { W.warned = true; if (E.flight) E.flight.wakeBad = true; fl('Espacement de sillage non respecté (' + W.min + ' min requis)', 'red'); journal('Décollage commencé ' + Math.round(t) + ' s après le gros porteur : espacement de ' + W.min + ' min non respecté'); }
  /* rencontre : tourbillons descendant de 2,2 m/s, s'arrêtant vers 0,5 envergure du sol, intensité décroissante (≈ 1/e en 120 s) */
  if (!s.onGround) { var h = s.alt - el, best = null; W.pts.forEach(function(p){ var age = t - p.t; if (age > 300) return; var vz = Math.max(W.ld.span * 0.5, p.h - 2.2 * age), c = lp(W.rw, p.d), dx = (s.lon - c[1]) * Math.cos(c[0] * R) * 111320, dy = (s.lat - c[0]) * 110570;
      var hd = W.rw.hdg * R, lat = dx * Math.cos(hd) - dy * Math.sin(hd), along = dx * Math.sin(hd) + dy * Math.cos(hd), dz = h - vz;
      if (Math.abs(along) < 60 && Math.abs(lat) < W.ld.span && Math.abs(dz) < 25) { var k = Math.exp(-age / 120) * (1 - Math.abs(lat) / W.ld.span); if (!best || k > best.k) best = { k: k, lat: lat }; } });
    if (best && best.k > 0.05) { var mf = me === 'L' ? 1.6 : me === 'M' ? 1 : 0.6; s.ph += (best.lat > 0 ? 1 : -1) * best.k * mf * 0.6 * 0.05; s.alt -= best.k * mf * 3 * 0.05;
      if (!W.hit) { fl('TURBULENCE DE SILLAGE : roulis induit — rétablir les ailes horizontales', 'red'); journal('Rencontre du sillage du ' + W.ld.t + ' (' + Math.round(t) + ' s après son décollage)'); } W.hit++; } }
  if (t > 420) { E.wake = null; if (box) box.hidden = true; } }
E.wakeArm = wakeArm; E.lead = lead; E.SEP = SEP; E.CAT = CAT;

/* ======================= 4. MISSIONS SPÉCIALES ======================= */
var SP = {
  'sp-evasan': { ac: 'h125', rw: true, n: 'Évacuation sanitaire (EVASAN) · New York', d: 'H125 au départ de l\'héliport de Downtown Manhattan : récupérer un blessé sur la plage de Coney Island (poser à moins de 150 m du panneau H, 30 s d\'embarquement), puis le déposer à l\'hélistation de l\'hôpital de Jamaica (Queens). Objectif : moins de 25 min (« heure d\'or »).',
    start: function(){ return { lat: 40.7012, lon: -74.0090, hdg: 200, elev: 2 }; }, dest: 'KJRB',
    pts: [{ n: 'Coney Island (blessé)', lat: 40.5730, lon: -73.9790, k: 'pick' }, { n: 'Hôpital de Jamaica (hélistation) [position ESTIMÉE]', lat: 40.7005, lon: -73.8160, k: 'drop' }] },
  'sp-feu': { ac: 'h125', rw: true, n: 'Hélicoptère bombardier d\'eau · Staten Island', d: 'H125 équipé d\'un seau de 900 L : remplir le seau en stationnaire au-dessus de l\'eau (moins de 20 ft, moins de 10 kt, 10 s), puis larguer au-dessus du feu de broussailles (moins de 300 ft, moins de 120 m du feu). Trois largages éteignent le feu.',
    start: function(){ return { lat: 40.7012, lon: -74.0090, hdg: 200, elev: 2 }; }, dest: 'KJRB',
    pts: [{ n: 'Prise d\'eau (baie de New York)', lat: 40.6650, lon: -74.0500, k: 'water' }, { n: 'Feu de broussailles (Staten Island) [SIMULÉ]', lat: 40.5900, lon: -74.1500, k: 'fire' }] },
  'sp-photo': { ac: 'c172', fw: true, n: 'Photographie aérienne · Versailles et Rambouillet', d: 'Cessna 172 au départ de Toussus : photographier le château de Versailles puis le château de Rambouillet, à 1 500–2 500 ft, ailes presque horizontales (moins de 15°), à moins de 400 m de la verticale. Retour et atterrissage à Toussus.',
    start: function(){ return rwStart('LFPN', '25R'); }, dest: 'LFPN', destRw: '25R',
    pts: [{ n: 'Château de Versailles', lat: 48.8049, lon: 2.1204, k: 'photo' }, { n: 'Château de Rambouillet', lat: 48.6440, lon: 2.8333 - 1.0, k: 'photo' }] } };
SP['sp-photo'].pts[1].lon = 1.8250;   /* château de Rambouillet : 48°38'38"N 1°49'30"E [RÉFÉRENCÉ, coordonnées publiques] */
function addMissions(){ if (typeof MISSIONS === 'undefined') return; Object.keys(SP).forEach(function(id){ if (MISSIONS[id]) return; var x = SP[id], m = { n: x.n, d: x.d, start: x.start, dest: x.dest, ac: x.ac, special: true };
    if (x.rw) m.rw = true; else { m.fw = true; m.destRw = x.destRw; } m.wps = (x.pts.map(function(p){ return [p.n.split(' (')[0].split(' [')[0], p.lat, p.lon]; }));
    MISSIONS[id] = m; try { if (typeof MI_AC !== 'undefined') MI_AC[id] = x.ac; } catch (e) {} }); }
addMissions();
/* repères 3D : panneau H, colonne de fumée, cible photo — de vrais objets posés dans le monde */
function placeLL(obj, la, lo, el){ try { var p = ecef(la, lo, el || 0), b = enuBasis(la, lo), g = new THREE.Group(); g.matrixAutoUpdate = false; var m = new THREE.Matrix4().makeBasis(new THREE.Vector3(b.E[0], b.E[1], b.E[2]), new THREE.Vector3(b.U[0], b.U[1], b.U[2]), new THREE.Vector3(-b.N[0], -b.N[1], -b.N[2])); m.setPosition(p[0], p[1], p[2]); g.matrix.copy(m); g.add(obj); world.add(g); return g; } catch (e) { return null; } }
function mk(k){ var g = new THREE.Group(), M = function(c, o){ return new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {})); };
  if (k === 'pick' || k === 'drop') { var pad = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.3, 32), M(0xffffff)); pad.position.y = 0.2; g.add(pad); var h1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 8), M(k === 'pick' ? 0xd32f2f : 0x1565c0)); h1.position.set(-2.5, 0.4, 0); var h2 = h1.clone(); h2.position.x = 2.5; var h3 = new THREE.Mesh(new THREE.BoxGeometry(5, 0.35, 1.2), h1.material); h3.position.y = 0.4; g.add(h1, h2, h3);
    var bc = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 25, 8), M(0xff6f00)); bc.position.set(10, 12.5, 0); g.add(bc); var lt = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 8), M(0xff1744)); lt.position.set(10, 25.5, 0); g.add(lt); g.userData.blink = lt; }
  if (k === 'fire') { for (var i = 0; i < 26; i++) { var sm = new THREE.Mesh(new THREE.SphereGeometry(14 + i * 2.2, 10, 8), M(i < 3 ? 0xff5722 : 0x555555, { transparent: true, opacity: i < 3 ? 0.85 : 0.35 - i * 0.01, depthWrite: false })); sm.position.set(Math.sin(i) * i * 2, 8 + i * 16, Math.cos(i * 1.3) * i * 2); g.add(sm); } g.userData.fire = true; }
  if (k === 'water') { var rg = new THREE.Mesh(new THREE.TorusGeometry(40, 1.5, 6, 48), M(0x00e5ff)); rg.rotation.x = Math.PI / 2; rg.position.y = 1; g.add(rg); }
  if (k === 'photo') { var tg = new THREE.Mesh(new THREE.TorusGeometry(400, 4, 6, 64), M(0xffeb3b, { transparent: true, opacity: 0.8 })); tg.rotation.x = Math.PI / 2; tg.position.y = 30; g.add(tg); }
  return g; }
function spPanel(html){ var b = $('ps-sp'); if (!b) { b = document.createElement('div'); b.id = 'ps-sp'; document.body.appendChild(b); } b.hidden = !html; if (html) b.innerHTML = html; return b; }
function spStart(){ var m = mi(), id = ''; try { for (var k in SP) if (MISSIONS[k] === m) id = k; } catch (e) {} var old = E.sp; if (old && old.objs) old.objs.forEach(function(o){ try { world.remove(o); } catch (e) {} }); E.sp = null; spPanel(null); if (!id) return;
  var x = SP[id], R0 = { id: id, x: x, i: 0, t0: tsim(), objs: [], fill: 0, water: 0, drops: 0, fire: 3, photos: [], hold: 0, done: false };
  x.pts.forEach(function(p){ var el = 0; try { el = elevAt(p.lat, p.lon); } catch (e) {} var o = placeLL(mk(p.k), p.lat, p.lon, el); if (o) R0.objs.push(o); });
  E.sp = R0; if (E.flight) E.flight.special = { pts: 0, why: [] }; spRender(); }
function spRender(){ var R0 = E.sp; if (!R0) return; var x = R0.x, p = x.pts[R0.i], s = st(), d = s && p ? kmLL(s.lat, s.lon, p.lat, p.lon) : 0, t = tsim() - R0.t0;
  var head = '<b>' + esc(x.n) + '</b><br>';
  if (R0.done) return spPanel(head + '✅ Mission accomplie en ' + Math.floor(t / 60) + ' min ' + String(Math.floor(t % 60)).padStart(2, '0') + ' s. ' + (R0.id === 'sp-photo' ? 'Rentrez vous poser à Toussus.' : 'Retour à l\'héliport.'));
  if (R0.id === 'sp-evasan') spPanel(head + (R0.i === 0 ? '1/2 · Rejoindre le blessé : ' : '2/2 · Transporter le patient : ') + esc(p.n) + '<br>Distance ' + (d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1) + ' km') + ' · temps ' + Math.floor(t / 60) + ' min' + (R0.hold ? '<br>Embarquement du patient… ' + Math.max(0, 30 - Math.round(R0.hold)) + ' s' : ''));
  if (R0.id === 'sp-feu') spPanel(head + 'Feu : ' + '🔥'.repeat(R0.fire) + (R0.fire ? '' : ' éteint') + ' · seau : ' + (R0.water ? '💧 900 L' : 'vide') + (R0.fill ? ' (remplissage ' + Math.round(R0.fill / 10 * 100) + ' %)' : '') + '<br>' + (R0.water ? 'Larguer au-dessus du feu (< 300 ft, < 120 m) · distance ' + (kmLL(s.lat, s.lon, x.pts[1].lat, x.pts[1].lon)).toFixed(1) + ' km' : 'Remplir : stationnaire < 20 ft au-dessus de l\'eau · distance ' + (kmLL(s.lat, s.lon, x.pts[0].lat, x.pts[0].lon)).toFixed(1) + ' km') + '<br><button type="button" data-drop>💧 Larguer</button>');
  if (R0.id === 'sp-photo') spPanel(head + 'Photo ' + (R0.i + 1) + '/2 : ' + esc(p.n) + ' · distance ' + (d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1) + ' km') + ' · ' + Math.round(agl()) + ' ft sol · inclinaison ' + Math.round(Math.abs(s.ph || 0) / R) + '°' + (R0.photos.length ? '<br>' + R0.photos.map(function(q){ return '<img src="' + q.img + '" alt="" style="width:64px;height:40px;object-fit:cover;border-radius:4px;margin-right:4px">' + q.note + '/5'; }).join(' ') : '') + '<br><button type="button" data-photo>📷 Photographier</button>');
  var b = $('ps-sp'); var dp = b && b.querySelector('[data-drop]'); if (dp) dp.onclick = spDrop; var ph = b && b.querySelector('[data-photo]'); if (ph) ph.onclick = spPhoto; }
function spAward(p, w){ if (E.flight && E.flight.special) { E.flight.special.pts += p; E.flight.special.why.push(w); } journal(w); }
function spFinish(){ var R0 = E.sp; R0.done = true; var t = (tsim() - R0.t0) / 60; if (R0.id === 'sp-evasan') spAward(t < 25 ? 0 : -3, 'EVASAN : patient livré en ' + Math.round(t) + ' min' + (t < 25 ? ' (heure d\'or respectée)' : ' (plus de 25 min −3)'));
  if (E.flight && E.flight.special) E.flight.special.ok = true; fl('Mission spéciale accomplie', 'am'); spRender(); }
function spDrop(){ var R0 = E.sp, s = st(); if (!R0 || R0.id !== 'sp-feu' || !s) return; if (!R0.water) { fl('Seau vide : remplissez-le au-dessus de l\'eau', 'am'); return; } var f = R0.x.pts[1], d = kmLL(s.lat, s.lon, f.lat, f.lon) * 1000, h = agl(); R0.water = 0;
  if (d < 120 && h < 300) { R0.fire--; R0.drops++; journal('Largage réussi à ' + Math.round(d) + ' m du feu, ' + Math.round(h) + ' ft'); fl('Largage sur le feu : ' + (R0.fire ? 'encore ' + R0.fire : 'feu éteint !'), 'am');
    var fo = R0.objs[1]; if (fo) fo.children[0] && fo.children[0].children.forEach(function(c, i){ c.visible = i >= (3 - R0.fire) * 9 && R0.fire > 0; });
    if (!R0.fire) spFinish(); } else { spAward(-1, 'Largage manqué (' + Math.round(d) + ' m, ' + Math.round(h) + ' ft) −1'); fl('Largage manqué : trop loin ou trop haut', 'red'); } spRender(); }
function spPhoto(){ var R0 = E.sp, s = st(); if (!R0 || R0.id !== 'sp-photo' || !s || R0.i > 1) return; var p = R0.x.pts[R0.i], d = kmLL(s.lat, s.lon, p.lat, p.lon) * 1000, h = agl(), bank = Math.abs(s.ph || 0) / R, img = '';
  try { renderer.render(scene, camera); img = renderer.domElement.toDataURL('image/jpeg', 0.6); } catch (e) {}
  var note = 5 - (d > 400 ? 3 : d > 200 ? 1 : 0) - (bank > 15 ? 2 : bank > 8 ? 1 : 0) - (h < 1500 || h > 2500 ? 1 : 0); note = Math.max(0, note);
  if (d > 1500) { fl('Trop loin de ' + p.n + ' (' + (d / 1000).toFixed(1) + ' km)', 'red'); return; }
  R0.photos.push({ img: img, note: note, n: p.n }); spAward(note >= 3 ? 0 : -2, 'Photo ' + p.n + ' : ' + note + '/5 (' + Math.round(d) + ' m, ' + Math.round(h) + ' ft, ' + Math.round(bank) + '°)' + (note >= 3 ? '' : ' −2')); R0.i++; if (R0.i > 1) spFinish(); spRender(); }
var spT = 0; function spStep(){ var now = performance.now(), dt = spT ? Math.min(3, (now - spT) / 1000) : 0.25; spT = now; var R0 = E.sp, s = st(); if (!R0 || !s || R0.done) { if (R0 && R0.done) spRender(); return; } var x = R0.x, p = x.pts[R0.i], h = agl(), kt = s.V / 0.514444;
  R0.objs.forEach(function(o){ var c = o.children[0]; if (c && c.userData.blink) c.userData.blink.visible = Math.floor(performance.now() / 500) % 2 === 0; });
  if (R0.id === 'sp-evasan') { var d = kmLL(s.lat, s.lon, p.lat, p.lon) * 1000; if (s.onGround && d < 150 && kt < 3) { R0.hold += dt; if (R0.i === 0 && R0.hold >= 30) { R0.i = 1; R0.hold = 0; journal('Patient embarqué à Coney Island'); fl('Patient à bord : cap sur l\'hôpital', 'am'); } else if (R0.i === 1 && R0.hold >= 3) { journal('Patient remis à l\'équipe de l\'hôpital'); spFinish(); } } else R0.hold = 0; }
  if (R0.id === 'sp-feu') { var w = x.pts[0], dw = kmLL(s.lat, s.lon, w.lat, w.lon) * 1000; if (!R0.water && dw < 300 && h < 20 && kt < 10) { R0.fill += dt; if (R0.fill >= 10) { R0.water = 1; R0.fill = 0; fl('Seau plein (900 L)', 'am'); journal('Seau rempli'); } } else if (R0.fill && (dw >= 300 || h >= 20)) R0.fill = 0; }
  spRender(); }
E.SP = SP; E.spDrop = spDrop; E.spPhoto = spPhoto; E.spStart = spStart;

/* ---------- branchement : boutons, début de parcours, boucle ---------- */
if (typeof startMission === 'function' && !startMission.__pse) { var _sm = startMission; startMission = function(){ var r = _sm.apply(this, arguments); E.wake = null; try { var bx = $('ps-wake'); if (bx) bx.hidden = true; } catch (e) {} setTimeout(function(){ startFlight(); spStart(); }, 400); return r; }; startMission.__pse = 1; }
function ui(){ button('b-ins', '🎓 Instructeur', 'Poste instructeur : pannes, vent, turbulence, météo, sillage', openIns); button('b-carnet', '📒 Carnet', 'Carnet de vol, notes et brevets', openCarnet); }
setInterval(function(){ ui(); try { if (typeof paused !== 'undefined' && paused) return; } catch (e) {} try { track(); } catch (e) {} try { wakeArm(); wakeStep(); } catch (e) {} try { spStep(); } catch (e) {} }, 250);
setInterval(function(){ renderInsLight(); }, 2000);
function renderInsLight(){ var p = $('ps-ins'); if (p && !p.hidden && !p.contains(document.activeElement)) renderIns(); }
})();`;
