/** Montée à bord de l'équipage et embarquement des passagers (demande de l'auteur du 06/12/2026 18:12) :
 *  « Entre "au sol" et "montée à bord", on ajoute une étape : montée un peu bruyante du commandant et de l'équipage (bruits de pas),
 *  nombre de bruits de pas selon le nombre de membres d'équipage. Même chose pour les passagers au moment de l'embarquement : on
 *  ajoute une étape Embarquement ; dans un écran, on clique sur l'étape et on voit apparaître les noms des passagers, ceux des
 *  documents validés pendant la préparation du vol. »
 *
 *  - Étape « Montée à bord de l'équipage » (après le tour avion, pour tous les appareils) : un marcheur par membre d'équipage de la
 *    feuille d'équipage (commandant, copilote, PNC), chacun avec son pas (poids, cadence), qui s'approche puis entre.
 *  - Étape « Embarquement des passagers » (avant la check-list « Before Start » ou la mise en route) : un marcheur par passager du
 *    manifeste (liste nominative validée en préparation), certains avec une valise à roulettes ; l'embarquement réel (20 à 40 min)
 *    est condensé en 1 min 30 au plus.
 *  - Écran « Embarquement » (déplaçable) : les noms et sièges du manifeste (ou les noms et fonctions de l'équipage) apparaissent
 *    au fur et à mesure qu'ils montent à bord, avec le compteur. Il s'ouvre au début de l'étape, avec l'œil 👁 de l'étape ou
 *    avec le bouton dans le texte de l'étape.
 *  Sons : synthèse Web Audio (pas = bruit filtré + coup sourd ; passerelle ou escalier = résonance), panoramique gauche-droite selon
 *  la marche, volume qui monte à l'approche puis s'éteint ; tout passe par le bus « simulation » du moteur (coupé en pause). */
export const EMB_EXT = String.raw`(function(){
if (window.__PS_EMB__) return;
var E = { run: null, done: { crew: false, pax: false }, list: { crew: [], pax: [] }, on: { crew: 0, pax: 0 } };
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
/* feuille d'équipage et manifeste validés pendant la préparation (par appareil, enregistrés par le moteur) */
function sheet(){ try { if (window.__PS_CREW__) return __PS_CREW__() || {}; } catch (e) {} try { return DOCS.ctx().crew || {}; } catch (e) { return {}; } }
function crewOf(){ var c = sheet(); var L = [];
  [['cdb', 'Commandant de bord'], ['opl', 'Copilote (OPL)'], ['cc', 'Chef de cabine'], ['pnc2', c.g2 || 'PNC'], ['pnc3', c.g3 || 'PNC'], ['pnc4', c.g4 || 'PNC']].forEach(function(r){ var n = String(c[r[0]] || '').trim(); if (n) L.push({ n: n, s: r[1], f: window.__PS_SEXE__ ? /f$/.test(__PS_SEXE__(n)) : (/Hôtesse|Chef de cabine/.test(r[1]) && /a$|e$/i.test(n.split(/\s+/)[0])) }   /* sexe du personnage = sexe du prénom, pilotes compris (07/12/2026 14:35) */); });
  if (!L.length) L.push({ n: 'Pilote', s: 'Commandant de bord' }); return L; }
function paxOf(){ var c = sheet(), L = String(c.paxl || '').split('\n').map(function(l){ return l.trim(); }).filter(Boolean).map(function(l){ var p = l.split(/\s*[·|;]\s*/); return { n: p[0], s: (p[1] || '').toUpperCase() }; });
  /* nombre de passagers du devis de masse supérieur à la liste nominative : les autres sont comptés (un bruit de pas chacun) sans nom */
  var n = Math.max(L.length, Math.min(600, +c.pax || 0)); for (var i = L.length; i < n; i++) L.push({ n: 'Passager n° ' + (i + 1) + ' (sans nom au manifeste)', s: '', anon: 1 }); return L; }

/* ---------- sons de pas ---------- */
function ctx(){ try { if (window.SND && SND.unlock) SND.unlock(); return (window.SND && SND.ctx) || null; } catch (e) { return null; } }
function out(){ try { return (SND.n && (SND.n.live || SND.n.out)) || SND.ctx.destination; } catch (e) { return null; } }
var NB = null; function noise(c){ if (NB) return NB; var n = Math.floor(c.sampleRate * 0.25), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); NB = b; return b; }
/* un pas : talon (bruit filtré court) + coup sourd (sinus grave) ; « hollow » = passerelle ou marche d'escalier métallique */
/* 24/12/2026 19:18 (« les pas doivent être synchronisés avec la cadence audio ») : « direct » = pas déclenché par un pied qui se pose (pas.ts). Les pas
   programmés à l'avance passent par une vanne, fermée dès que des personnages visibles marchent : on n'entend alors que leurs pieds. */
var VAN = null; function vanne(o){ if (!VAN) { VAN = SND.ctx.createGain(); VAN.connect(o); setInterval(function(){ try { VAN.gain.setTargetAtTime(window.__PS_PAS__ && __PS_PAS__.vu() ? 0 : 1, SND.ctx.currentTime, 0.02); } catch (e) {} }, 60); } return VAN; }
function step(c, t, vol, pan, w, direct){ try { if (typeof S !== 'undefined' && S && (S.V > 1 || !S.onGround)) return; } catch (e) {} var o = out(); if (!o) return; if (!direct) o = vanne(o);   /* 17/12 19:47 : plus de bruits de pas quand l'avion roule ou vole */ var g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16 + w.heavy * 0.05);
  if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(o); } else g.connect(o);
  var s = c.createBufferSource(); s.buffer = noise(c); var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = w.heel ? 2600 : 900 + Math.random() * 300; f.Q.value = w.heel ? 2.5 : 1.2; s.connect(f); f.connect(g); s.start(t); s.stop(t + 0.2);
  var k = c.createOscillator(), kg = c.createGain(); k.type = 'sine'; k.frequency.setValueAtTime(95 + 30 * (1 - w.heavy), t); k.frequency.exponentialRampToValueAtTime(45, t + 0.09); kg.gain.setValueAtTime(0.9 * (0.6 + w.heavy), t); kg.gain.exponentialRampToValueAtTime(0.001, t + 0.11); k.connect(kg); kg.connect(g); k.start(t); k.stop(t + 0.13);
  var r = c.createBiquadFilter(); r.type = 'bandpass'; r.frequency.value = 420; r.Q.value = 9; f.connect(r); var rg = c.createGain(); rg.gain.value = 0.6; r.connect(rg); rg.connect(g); }
function roll(c, t, dur, vol, pan){ var o = out(); if (!o) return; o = vanne(o); var s = c.createBufferSource(), n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(i / c.sampleRate * 2 * Math.PI * 14)); s.buffer = b;
  var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; var g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.35, t + dur * 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  var p = c.createStereoPanner ? c.createStereoPanner() : null; s.connect(f); f.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(o); } else g.connect(o); s.start(t); s.stop(t + dur); }
/* un marcheur : n pas sur « dur » secondes, s'approche (volume croissant) puis entre (s'éteint) ; panoramique de la porte (gauche) vers sa place */
function walker(c, t0, dur, who, side, base){ var heavy = who.f ? 0.25 : 0.55 + Math.random() * 0.4, cad = (who.f ? 2.1 : 1.8) + Math.random() * 0.25, n = Math.max(4, Math.round(dur * cad)), w = { heavy: heavy, heel: !!who.f && Math.random() < 0.7 };
  for (var i = 0; i < n; i++) { var u = i / (n - 1), env = Math.sin(Math.PI * Math.min(1, u * 1.15)), t = t0 + i / cad + (Math.random() - 0.5) * 0.03;
    step(c, t, base * (0.25 + 0.75 * env) * (i % 2 ? 0.85 : 1), -0.8 + 1.6 * u * side, w); }
  if (who.bag) roll(c, t0 + 0.2, Math.min(dur, n / cad), base * 0.8, -0.5 + side * 0.4); return n; }

/* ---------- déroulé ---------- */
/* enregistrement de l'embarquement validé (par appareil et par vol) : « Terminer = valide et enregistre le document » */
function key(){ var v = ''; try { v = sheet().vol || ''; } catch (e) {} return 'ps-emb-' + (typeof ACK !== 'undefined' ? ACK : '') + '-' + String(v).replace(/\s+/g, ''); }
function rec(){ try { return JSON.parse(localStorage.getItem(key()) || '{}') || {}; } catch (e) { return {}; } }
function save(k){ var r = rec(); r[k] = { n: E.list[k].length, t: new Date().toISOString() }; try { localStorage.setItem(key(), JSON.stringify(r)); } catch (e) {} return r[k]; }
function hm(t){ try { return new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
function start(k){ var R0 = rec()[k]; if (R0) { finish(k, true); try { flash('Document déjà rempli : embarquement validé le ' + hm(R0.t) + ' (' + R0.n + ')', 'am'); } catch (e) {} return; }
  if (E.run && E.run.k === k) return; stop(); var L = k === 'crew' ? crewOf() : paxOf(); E.list[k] = L; E.on[k] = 0; E.done[k] = false;
  /* 13/12/2026 17:30 (« on doit voir équipage puis passagers entrer en temps réel ») : rythme réel [ESTIMÉ] — un membre d'équipage toutes les 15 s,
     12 passagers par minute (un toutes les 5 s, ≈ 32 min pour 380) — divisé par l'accélération du temps choisie (×1 = temps réel) */
  var rate = Math.max(1, +window.RSEL || 1), c = ctx(), N = L.length, gap = (k === 'crew' ? 15 : 5) / rate, walk = k === 'crew' ? 7 : 5.5, steps = 0;
  L.forEach(function(p){ p.bag = k === 'pax' ? Math.random() < 0.45 : true;   /* l'équipage roule toujours sa valise cabine (S8.1) */ });
  var conc = Math.max(1, walk / gap), base = (k === 'crew' ? 0.55 : 0.42) / Math.sqrt(conc);
  var D = 0; try { if (window.__PS_BRIDGE__) D = (+__PS_BRIDGE__.board(k, L, gap, walk) || 0) / 1000; } catch (e) {}   /* personnages 3D sur la passerelle (passerelle.ts) ; D = temps pour arriver du début de la passerelle */
  var R = E.run = { k: k, t0: Date.now(), gap: gap, walk: walk, timers: [], delay: D };
  L.forEach(function(p, i){ var dt = D + i * gap;
    var vol = k === 'crew' ? (i < 2 ? 0.9 : 0.3) : (Math.random() < 0.5 ? 1 : 0.6);
    if (c && N <= 12) { var tt = c.currentTime + 0.1 + dt; try { steps += walker(c, tt, walk, p, vol, base); } catch (e) {} }
    else if (c) R.timers.push(setTimeout(function(){ if (E.run !== R) return; try { E.steps += walker(c, c.currentTime + 0.05, walk, p, vol, base); } catch (e) {} }, Math.max(0, dt * 1000 - 50)));   /* longs embarquements : pas programmés au fur et à mesure */
    R.timers.push(setTimeout(function(){ if (E.run !== R) return; E.on[k] = i + 1; p.in = 1; paint(); if (i === N - 1) { E.done[k] = true; E.run = null; E.justDone = k; save(k); paint(); try { flash(k === 'crew' ? 'Équipage à bord (' + N + ')' : 'Embarquement terminé : ' + N + ' passagers à bord', 'g'); } catch (e) {} } }, (dt + walk * 0.8) * 1000)); });
  if (!N) { E.done[k] = true; E.run = null; }
  E.steps = steps; open(k); paint(); }
/* « 👁 Voir » (demande de l'auteur du 13/12/2026 11:00) : vue extérieure sur la porte avant ; la montée à bord se lance si elle
   n'a pas eu lieu, sinon elle est rejouée en 3D (sans modifier ce qui est validé). Barre « ↩ Revenir » pour retrouver la vue d'avant. */
var VW = { prev: '', k: '' };
function watch(k){ k = k || cur; var L = E.list[k].length ? E.list[k] : (k === 'crew' ? crewOf() : paxOf());
  if (!E.run || E.run.k !== k) { if (!E.done[k] && !rec()[k]) start(k);
    else { E.list[k] = L; try { var gap = k === 'crew' ? 2.6 : Math.max(0.12, Math.min(1.4, 90 / Math.max(1, L.length))), walk = k === 'crew' ? 7 : 5.5; if (window.__PS_BRIDGE__ && __PS_BRIDGE__.replay) __PS_BRIDGE__.replay(k, L, gap, walk); } catch (e) {} } }
  if (P) P.hidden = true; try { var o = document.getElementById('ovh'); if (o) o.hidden = true; } catch (e) {} try { var R = document.getElementById('ps-prep'); if (R) { R.style.display = 'none'; if (window.__PS_PREP__) __PS_PREP__.open = false; } } catch (e) {}
  try { var sm = document.getElementById('ps-seatmap'); if (sm) sm.remove(); var v = document.getElementById('docv'); if (v && !v.hidden && window.DOCS && DOCS.close) DOCS.close(); } catch (e) {}
  try { var gm = document.getElementById('g-min'), gp = gm && gm.closest('.gh') && gm.closest('.gh').parentNode; if (gp && !gp.classList.contains('min')) { gp.classList.add('min'); VW.gmin = gp; } } catch (e) {}   /* panneau d'étape réduit pendant la vue */
  try { if (view !== 'emb') { VW.prev = view; VW.lk = { ty: LK.ty, tp: LK.tp, tz: LK.tz }; LK.ty = LK.tp = LK.yaw = LK.pitch = 0; LK.tz = LK.zoom = 1; } setView('emb'); } catch (e) {} VW.k = k; bar(); }
function unwatch(){ var b = document.getElementById('ps-embv'); if (b) b.remove(); try { if (VW.lk) { LK.ty = VW.lk.ty; LK.tp = VW.lk.tp; LK.tz = VW.lk.tz; VW.lk = null; } } catch (e) {} try { if (VW.gmin) { VW.gmin.classList.remove('min'); VW.gmin = null; } } catch (e) {} try { if (view === 'emb') setView(VW.prev && VW.prev !== 'emb' ? VW.prev : 'ext'); } catch (e) {} VW.k = ''; }
function bar(){ var b = document.getElementById('ps-embv'); if (!b) { b = document.createElement('div'); b.id = 'ps-embv'; document.body.appendChild(b);
    b.addEventListener('click', function(e){ var t = e.target.closest('button'); if (!t) return; if (t.dataset.z) { try { __PS_BRIDGE__.zoom(t.dataset.z); } catch (x) {} return; } if (t.dataset.v === 'back') unwatch(); else if (t.dataset.v === 'list') { var k = VW.k; unwatch(); open(k); } }); }
  var k = VW.k, L = E.list[k] || [], m = E.done[k] && !E.run ? L.length : E.on[k];
  b.innerHTML = '<span>👁 ' + (k === 'crew' ? 'Montée à bord de l\'équipage' : 'Embarquement des passagers') + ' · <span class="n">' + m + ' / ' + L.length + '</span> <small class="rt">' + rest(k) + '</small></span>'
    + '<button type="button" data-z="in" title="Zoomer (ou pincer, molette) ; glisser pour tourner">＋</button><button type="button" data-z="out" title="Dézoomer">－</button><button type="button" data-z="glass" title="Au plus près de la passerelle vitrée">🪟 Vitres</button>'
    + '<button type="button" data-v="list" title="Liste des noms">📋</button><button type="button" data-v="back">↩ Revenir</button>'; }
function rest(k){ var R = E.run; if (!R || R.k !== k) return ''; var N = (E.list[k] || []).length, left = Math.max(0, R.t0 + (R.delay + (N - 1) * R.gap + R.walk * 0.8) * 1000 - Date.now()) / 1000, rate = Math.max(1, +window.RSEL || 1);
  var mm = Math.floor(left / 60), ss = Math.round(left % 60); return '· reste ' + (mm ? mm + ' min ' + String(ss).padStart(2, '0') + ' s' : ss + ' s') + (rate > 1 ? ' (temps ×' + rate + ')' : ' (temps réel)'); }
setInterval(function(){ try { var eb = document.getElementById('ps-embv'); if (eb) eb.style.display = P && !P.hidden ? 'none' : '';   /* liste ouverte : la barre s'efface (ne couvre pas « Terminer ») */
  if (!VW.k) return; if (typeof view !== 'undefined' && view !== 'emb') { var b = document.getElementById('ps-embv'); if (b) b.remove(); VW.k = ''; return; }
  var n = document.querySelector('#ps-embv .n'), L = E.list[VW.k] || []; if (n) n.textContent = (E.done[VW.k] && !E.run ? L.length : E.on[VW.k]) + ' / ' + L.length; var rt = document.querySelector('#ps-embv .rt'); if (rt) rt.textContent = rest(VW.k); } catch (e) {} }, 500);
function stop(){ if (E.run) { E.run.timers.forEach(clearTimeout); E.run = null; } }
function finish(k, quiet){ stop(); var L = E.list[k].length ? E.list[k] : (k === 'crew' ? crewOf() : paxOf()); E.list[k] = L; L.forEach(function(p){ p.in = 1; }); E.on[k] = L.length; E.done[k] = true; if (!quiet) { var r = save(k); try { flash((k === 'crew' ? 'Montée à bord de l\'équipage' : 'Embarquement') + ' validé et enregistré : ' + r.n + (k === 'crew' ? ' membres' : ' passagers') + ' à bord', 'g'); } catch (e) {} } paint(); }

/* ---------- écran déplaçable ---------- */
var css = document.createElement('style'); css.textContent = '#ps-emb{position:fixed;z-index:69;right:10px;top:70px;width:min(380px,calc(100vw - 20px));max-height:min(70vh,560px);display:flex;flex-direction:column;background:#1e1c19f2;color:#e8eef2;border:2px solid #e8322a;border-radius:14px;box-shadow:0 10px 30px #000a;font:13px/1.4 Inter,sans-serif}'
  + '#ps-emb .hd{cursor:move;touch-action:none;padding:8px 12px;border-bottom:1px solid #2b3d50;display:flex;justify-content:space-between;align-items:center;gap:8px}#ps-emb .hd b{font:700 17px Barlow Condensed,sans-serif;letter-spacing:.05em;color:#ffb0a6}'
  + '#ps-emb .ct{font:700 12px JetBrains Mono,monospace;color:#86efac}#ps-emb .bar{height:5px;background:#262421}#ps-emb .bar i{display:block;height:100%;background:#22c55e;transition:width .3s}'
  + '#ps-emb ol{list-style:none;margin:0;padding:6px 10px;overflow-y:auto;overscroll-behavior:contain;flex:1}#ps-emb li{display:flex;justify-content:space-between;gap:8px;padding:3px 6px;border-radius:6px;color:#475569}#ps-emb li.in{color:#e8eef2;background:#26242199;animation:psin .5s}#ps-emb li.in::before{content:"✓ ";color:#22c55e}'
  + '#ps-emb li .st{background:none;border:1px solid #2b3d50;border-radius:6px;padding:1px 6px;font:600 11px JetBrains Mono,monospace;color:#7dd3fc;text-transform:none;cursor:pointer}#ps-emb li .st:hover{border-color:#7dd3fc}#ps-emb li span{font:600 11px JetBrains Mono,monospace;color:#7dd3fc}#ps-emb .ft{display:flex;gap:6px;padding:8px 10px;border-top:1px solid #2b3d50;flex-wrap:wrap}#ps-emb button{background:#262421;color:#fff;border:1px solid #2b3d50;border-radius:8px;padding:6px 10px;font:700 13px Barlow Condensed,sans-serif;text-transform:uppercase;cursor:pointer}#ps-emb .x{background:none;border:0;font-size:18px;padding:0 4px}'
  + '#ps-emb[hidden]{display:none!important}'   /* 13/12 : le display:flex ci-dessus l'emportait sur l'attribut hidden, le × et « Terminer » ne fermaient rien */
  + '#ps-embv{position:fixed;z-index:80;left:50%;transform:translateX(-50%);top:calc(132px + env(safe-area-inset-top));display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 16px);padding:8px 10px;background:#1e1c19ee;color:#e8eef2;border:2px solid #e8322a;border-radius:14px;box-shadow:0 8px 24px #000a;font:600 13px Inter,sans-serif}'
  + '#ps-embv{gap:5px;padding:6px 8px;font-size:12px}#ps-embv>span{flex-basis:100%;text-align:center}#ps-embv button{min-height:36px!important;padding:4px 9px!important;font-size:12px!important}'
  + '#ps-embv button,#ps-emb .ft button[data-a=voir],.ps-embvoir button{min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid #e8322a;background:#452312;color:#fff;font:700 13px Inter,sans-serif;cursor:pointer}'
  + '.ps-embvoir{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}'
  + '@keyframes psin{from{background:#22c55e66}to{background:#26242199}}';
document.head.appendChild(css);
var P = null, cur = 'pax';
function open(k){ cur = k || cur; E.justDone = '';   /* rouverte par l'élève : pas de fermeture automatique */ try { var R = document.getElementById('ps-prep'); if (R && R.style.display === 'block') { R.style.display = 'none'; if (window.__PS_PREP__) __PS_PREP__.open = false; } } catch (e) {}   /* la salle de préparation (plein écran) ne doit pas masquer l'écran d'embarquement */
 if (!P) { P = document.createElement('div'); P.id = 'ps-emb'; document.body.appendChild(P); drag(P);
    P.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'x') P.hidden = true; else if (b.dataset.a === 'go') start(cur); else if (b.dataset.a === 'end') { finish(cur); P.hidden = true; } else if (b.dataset.a === 'voir') watch(cur); else if (b.dataset.a === 'doc') { try { P.hidden = true; P.dataset.doc = '1'; DOCS.open('manifest'); } catch (er) {} } else if (b.dataset.a === 'seat') seatMap(b.dataset.s); }); }
  P.hidden = false; paint(true); }
function paint(full){ if (!P || P.hidden) return; var k = cur, L = E.list[k].length ? E.list[k] : (k === 'crew' ? crewOf() : paxOf()), n = E.on[k], vol = ''; try { var c = DOCS.ctx(); vol = (sheet().vol ? sheet().vol + ' · ' : '') + c.dep + ' → ' + c.dest; } catch (e) {}
  if (full || !P.querySelector('ol') || P.dataset.k !== k || P.querySelectorAll('li').length !== L.length) { P.dataset.k = k;
    P.innerHTML = '<div class="hd"><div><b>' + (k === 'crew' ? '👩‍✈️ Montée à bord de l\'équipage' : '🧳 Embarquement des passagers') + '</b><br><small style="color:#94a3b8">' + esc(vol) + (k === 'pax' ? ' · noms du manifeste validé en préparation' : ' · feuille d\'équipage') + '</small></div><button type="button" class="x" data-a="x" aria-label="Fermer">✕</button></div>'
      + '<div style="padding:6px 12px" class="ct"></div><div class="bar"><i></i></div><ol>' + L.map(function(p){ return '<li' + (p.anon ? ' style="font-style:italic"' : '') + '><b style="font-weight:600">' + esc(p.n) + '</b>' + (k === 'pax' && p.s ? '<button type="button" class="st" data-a="seat" data-s="' + esc(p.s) + '" title="Voir la place sur le plan de cabine">' + esc(p.s) + '</button>' : '<span>' + esc(p.s || '') + '</span>') + '</li>'; }).join('') + '</ol>'
      + '<div class="ft"><button type="button" data-a="go" title="Lance le remplissage (sauf si le document est déjà rempli)">▶ Lancer</button><button type="button" data-a="end" title="Valide et enregistre le document">✔ Terminer</button><button type="button" data-a="voir" title="Voir en 3D les personnages entrer dans l\'appareil">👁 Voir</button><button type="button" data-a="doc">📄 ' + (k === 'crew' ? 'Déclaration générale' : 'Manifeste') + '</button></div>'; }
  var li = P.querySelectorAll('li'); L.forEach(function(p, i){ if (li[i]) li[i].classList.toggle('in', i < n || !!(E.done[k] && p.in)); });
  var m = E.done[k] ? L.length : n; var R1 = rec()[k]; P.querySelector('.ct').textContent = m + ' / ' + L.length + (k === 'crew' ? ' membres d\'équipage à bord' : ' passagers à bord') + (E.done[k] ? ' ✓' : E.run ? ' …' : '') + (R1 ? ' · validé et enregistré le ' + hm(R1.t) : '');
  P.querySelector('.bar i').style.width = (L.length ? 100 * m / L.length : 100) + '%';
  var last = li[Math.max(0, m - 1)]; if (last && E.run) { var ol = P.querySelector('ol'); ol.scrollTop = Math.max(0, last.offsetTop - ol.clientHeight + 30); } }
/* plan de cabine vu du dessus (comme dans l'atelier « feuille d'équipage ») : places du manifeste en vert, place touchée en rouge */
function sx(n){ try { var k = window.__PS_SEXE__ ? __PS_SEXE__(n) : ''; return k ? ' · ' + ({ f: '♀ femme', m: '♂ homme', cf: '♀ enfant (fille)', cm: '♂ enfant (garçon)' }[k] || '') : ''; } catch (e) { return ''; } }
function seatMap(id){ var lay = null; try { lay = window.__PS_LAY__ ? __PS_LAY__() : null; } catch (e) {} if (!lay || !lay.rows) { try { flash('Plan de cabine indisponible pour cet appareil', 'am'); } catch (e) {} return; }
  var L = paxOf(), by = {}; L.forEach(function(p){ if (p.s) by[p.s] = p; });
  var S = 16, gap = 3, aisle = 14, maxW = Math.max.apply(null, lay.rows.map(function(r){ return r.g.reduce(function(a, g){ return a + g.length * (S + gap); }, 0) + (r.g.length - 1) * aisle; }));
  var W = maxW + 70, top = 90, y = top, cells = '', col = { J: '#8a3a14', W: '#2f6db3', Y: '#3a4656', C: '#3a4656', P: '#3a4656' }, lastC = '', ySel = 0;
  lay.rows.forEach(function(r){ if (r.c !== lastC) { y += lastC ? 14 : 4; cells += '<text x="' + W / 2 + '" y="' + y + '" text-anchor="middle" fill="#9fb3c4" font-size="9" letter-spacing="1.5">' + ({ J: 'CLASSE AFFAIRES', W: 'PREMIUM ÉCO', Y: 'ÉCONOMIQUE', C: 'CABINE', P: 'CABINE' }[r.c] || '') + '</text>'; y += 6; lastC = r.c; }
    var rw = r.g.reduce(function(a, g){ return a + g.length * (S + gap); }, 0) + (r.g.length - 1) * aisle, x = (W - rw) / 2 + 16;
    cells += '<text x="' + ((W - rw) / 2 - 4) + '" y="' + (y + 12) + '" fill="#9fb3c4" font-size="9" text-anchor="end">' + r.r + '</text>';
    r.g.forEach(function(g, gi){ g.forEach(function(l){ var sid = r.r + l, occ = !!by[sid], me = sid === id; if (me) ySel = y;
      cells += '<g class="seat" data-s="' + sid + '"><rect x="' + x + '" y="' + y + '" width="' + S + '" height="' + S + '" rx="4" fill="' + (me ? '#ff2d2d' : occ ? '#3ddc84' : col[r.c] || '#3a4656') + '" stroke="' + (me ? '#fff' : r.ex ? '#ffd166' : '#181613') + '" stroke-width="' + (me ? 2.5 : 1.2) + '"/><text x="' + (x + S / 2) + '" y="' + (y + 11.5) + '" text-anchor="middle" font-size="8.5" font-weight="700" fill="' + (me ? '#fff' : occ ? '#06210f' : '#c9d4de') + '">' + l + '</text></g>'; x += S + gap; }); if (gi < r.g.length - 1) x += aisle - gap; });
    y += S + gap + (r.ex ? 4 : 0); });
  var H = y + 70, fus = '<path d="M' + W / 2 + ' 6 C ' + W * 0.86 + ' 30, ' + (W - 6) + ' 70, ' + (W - 6) + ' ' + (top - 10) + ' L ' + (W - 6) + ' ' + (H - 60) + ' C ' + (W - 6) + ' ' + (H - 25) + ', ' + W * 0.62 + ' ' + (H - 6) + ', ' + W / 2 + ' ' + (H - 4) + ' C ' + W * 0.38 + ' ' + (H - 6) + ', 6 ' + (H - 25) + ', 6 ' + (H - 60) + ' L 6 ' + (top - 10) + ' C 6 70, ' + W * 0.14 + ' 30, ' + W / 2 + ' 6 Z" fill="#201e1b" stroke="#5f7a92" stroke-width="2"/>';
  var ck = '<path d="M' + (W / 2 - 24) + ' 46 Q ' + W / 2 + ' 30 ' + (W / 2 + 24) + ' 46" fill="none" stroke="#3fd0ff" stroke-width="3"/><text x="' + W / 2 + '" y="64" text-anchor="middle" fill="#9fb3c4" font-size="9">POSTE · avant</text>';
  var w = document.getElementById('ps-seatmap'); if (w) w.remove(); w = document.createElement('div'); w.id = 'ps-seatmap';
  w.style.cssText = 'position:fixed;inset:0;z-index:72;background:#14120ff2;display:flex;flex-direction:column;align-items:center;overflow:auto;padding:10px;color:#e8eef2;font:13px Inter,sans-serif';
  var p = by[id];
  w.innerHTML = '<div style="width:min(560px,100%);display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px"><b style="font:700 18px Barlow Condensed,sans-serif;letter-spacing:.05em">🪑 PLAN DE CABINE · VUE DU DESSUS</b><button type="button" data-back style="background:#262421;color:#fff;border:1px solid #2b3d50;border-radius:8px;padding:7px 12px;font:700 13px Barlow Condensed,sans-serif;text-transform:uppercase;cursor:pointer">↩ Retour</button></div>'
    + '<div style="width:min(560px,100%);display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:#9fb3c4;margin-bottom:6px"><span>' + esc(lay.n || '') + '</span><span><i style="display:inline-block;width:12px;height:12px;background:#ff2d2d;border-radius:3px"></i> place choisie</span><span><i style="display:inline-block;width:12px;height:12px;background:#3ddc84;border-radius:3px"></i> occupée (manifeste)</span><span><i style="display:inline-block;width:12px;height:12px;background:#3a4656;border-radius:3px"></i> libre</span></div>'
    + '<div class="info" style="width:min(560px,100%);background:#1e1c19;border:1px solid #33312e;border-radius:8px;padding:6px 10px;margin-bottom:6px">Siège <b style="color:#ff6b6b">' + esc(id) + '</b> : ' + (p ? esc(p.n) + sx(p.n) : 'libre') + '</div>'
    + '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.5 + '" style="max-width:min(560px,100%);height:auto">' + fus + ck + cells + '</svg>';
  document.body.appendChild(w);
  w.querySelector('[data-back]').onclick = function(){ w.remove(); };
  w.querySelectorAll('.seat').forEach(function(g){ g.style.cursor = 'pointer'; g.onclick = function(){ seatMap(g.dataset.s); }; });
  setTimeout(function(){ try { var sv = w.querySelector('svg'), k2 = sv.getBoundingClientRect().height / H; w.scrollTop = Math.max(0, ySel * k2 - w.clientHeight / 2 + 60); } catch (e) {} }, 30); }
/* l'écran se masque pendant la lecture du manifeste, puis revient */
setInterval(function(){ try { if (!P || !P.dataset.doc) return; var v = document.getElementById('docv'); if (v && !v.hidden && v.offsetParent !== null) return; P.dataset.doc = ''; P.hidden = false; paint(true); } catch (e) {} }, 400);
/* état enregistré affiché sous le manifeste */
setInterval(function(){ try { var v = document.getElementById('docv'); if (!v || v.hidden || !window.DOCS || !DOCS.cur || DOCS.cur() !== 'manifest') return; var host = v.querySelector('.paper') || v; if (host.querySelector('.ps-embrec')) return; var r = rec(); if (!r.crew && !r.pax) return;
  var d = document.createElement('div'); d.className = 'ps-embrec'; d.style.cssText = 'margin:10px 0;padding:8px 10px;border:1px solid #2e7d32;border-radius:8px;background:#eef8ef;color:#123d17;font:13px/1.4 Inter,sans-serif';
  d.innerHTML = '✔ <b>Embarquement enregistré</b>' + (r.crew ? ' · équipage à bord : ' + r.crew.n + ' (validé le ' + hm(r.crew.t) + ')' : '') + (r.pax ? ' · passagers à bord : ' + r.pax.n + ' (validé le ' + hm(r.pax.t) + ')' : ''); host.appendChild(d); } catch (e) {} }, 600);
/* fiche passagers (manifeste) : mêmes boutons « 👁 Voir » (13/12) */
setInterval(function(){ try { var v = document.getElementById('docv'); if (!v || v.hidden || !window.DOCS || !DOCS.cur || DOCS.cur() !== 'manifest') return; var host = v.querySelector('.paper') || v; if (host.querySelector('.ps-embvoir')) return;
  var d = document.createElement('div'); d.className = 'ps-embvoir'; d.innerHTML = '<button type="button" data-k="pax">👁 Voir les passagers entrer dans l\'appareil</button><button type="button" data-k="crew">👁 Voir l\'équipage monter à bord</button>';
  d.addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) { e.stopPropagation(); cur = b.dataset.k; watch(b.dataset.k); } }); host.insertBefore(d, host.firstChild); } catch (e) {} }, 600);
function drag(el){ var h = null, sx, sy, x0, y0; el.addEventListener('pointerdown', function(e){ if (!e.target.closest('.hd') || e.target.closest('button')) return; var r = el.getBoundingClientRect(); h = e.pointerId; sx = e.clientX; sy = e.clientY; x0 = r.left; y0 = r.top; el.setPointerCapture(h); });
  el.addEventListener('pointermove', function(e){ if (h !== e.pointerId) return; el.style.left = Math.max(0, Math.min(innerWidth - 60, x0 + e.clientX - sx)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - 40, y0 + e.clientY - sy)) + 'px'; el.style.right = 'auto'; });
  el.addEventListener('pointerup', function(e){ if (h === e.pointerId) h = null; }); }

/* ---------- étapes ---------- */
function crewStep(){ var L = crewOf(), n = L.length; return { ph: 'Au sol, à pied', t: 'Montée à bord de l\'équipage', emb: 'crew',
  txt: 'Le commandant de bord et l\'équipage montent à bord par la porte avant (passerelle ou escalier) : on entend leurs pas, un marcheur par membre d\'équipage (' + n + ' : ' + L.map(function(p){ return p.s.toLowerCase(); }).join(', ') + '). Les PNC rejoignent la cabine, les pilotes le poste. <button type="button" onclick="__PS_EMB__.open(\'crew\')">👩‍✈️ Écran de l\'équipage</button>',
  items: [['Équipage à bord (' + n + ')', function(){ return E.done.crew; }, function(){ live('crew'); }]] }; }
function paxStep(){ var L = paxOf(), n = L.length; return { ph: 'Cabine', t: 'Embarquement des passagers', emb: 'pax',
  txt: n ? 'Les ' + n + ' passagers du manifeste (liste nominative validée pendant la préparation du vol) montent à bord : l\'équipage les accueille à la porte, ils cherchent leur siège, rangent leurs bagages et attachent leur ceinture. Un bruit de pas par passager, valises à roulettes comprises ; l\'embarquement réel (20 à 40 min) est condensé. L\'écran affiche chaque nom au moment où la personne monte à bord. <button type="button" onclick="__PS_EMB__.open(\'pax\')">🧳 Écran d\'embarquement</button>' : 'Aucun passager au manifeste pour ce vol : seul l\'équipage est à bord.',
  items: [['Passagers à bord (' + n + ')', function(){ return E.done.pax || !n; }, function(){ live('pax'); }]] }; }
/* 13/12 : « Fais-le pour moi » / démonstration ne valident plus d'un coup : la montée à bord se déroule et se regarde ; l'étape se coche à la fin
   (« ✔ Terminer » dans la liste reste le moyen de valider tout de suite) */
function live(k){ if (E.done[k]) return; if (!E.run || E.run.k !== k) start(k); if (VW.k !== k || view !== 'emb') watch(k); }
function insPax(P){ try { if (!paxOf().length) return P; var i = P.findIndex(function(s){ return /Before Start/i.test(s.t || ''); }); if (i < 0) i = P.findIndex(function(s){ return s.ph === 'Mise en route'; }); if (i < 0) i = 0; return P.slice(0, i).concat([paxStep()], P.slice(i)); } catch (e) { return P; } }
/* l'œil 👁 de l'étape ouvre l'écran correspondant */
function eye(st){ if (!st || !st.emb || st.emb === 'deb') return false; cur = st.emb; open(st.emb); return true; }
/* au début de l'étape : écran ouvert et montée à bord lancée (une seule fois par étape) */
setTimeout(function(){ try { var r = rec(); if (r.crew) E.done.crew = true; if (r.pax) E.done.pax = true; } catch (e) {} }, 1500);
var seen = -1; setInterval(function(){ try { if (typeof GD === 'undefined' || !GD.on || !GD.steps) return; var st = GD.steps[GD.i]; if (!st || !st.emb || st.emb === 'deb') { seen = -1; return; }   /* le débarquement a sa propre logique (plus bas) */ if (seen === GD.i) return; seen = GD.i; if (!E.done[st.emb]) { start(st.emb); watch(st.emb); } else open(st.emb); } catch (e) {} }, 500);
/* sortie des étapes d'embarquement : la vue reste 8 s (passerelle qui se rétracte, porte), puis retour à la vue d'avant */
var leaveT = 0; setInterval(function(){ try { if (!VW.k || view !== 'emb') { leaveT = 0; return; } var st = GD.on && GD.steps && GD.steps[GD.i]; if (st && (st.emb === 'crew' || st.emb === 'pax')) { leaveT = 0; return; }
  if (!leaveT) leaveT = Date.now(); else if (Date.now() - leaveT > 8000) { leaveT = 0; unwatch(); } } catch (e) {} }, 500);
/* devis de masse : répartition nominative des passagers par zone de cabine (noms du manifeste sur tous les documents, 07/12/2026) */
window.__PS_PAXDOC__ = function(c){ try { var L = String((c.crew && c.crew.paxl) || '').split('\n').map(function(l){ return l.trim(); }).filter(Boolean); if (!L.length) return '';
  var rows = L.map(function(l){ var s = (l.split(/\s*[·|;]\s*/)[1] || ''), r = parseInt(s, 10); return isFinite(r) ? r : 0; }), mx = Math.max.apply(null, rows.concat([1])), Z = [[], [], []];
  L.forEach(function(l, i){ var r = rows[i], z = r <= mx / 3 ? 0 : r <= 2 * mx / 3 ? 1 : 2; Z[z].push(l); });
  return '\n\nRÉPARTITION NOMINATIVE DES PASSAGERS (' + L.length + ')\n' + ['ZONE OA (avant)', 'ZONE OB (milieu)', 'ZONE OC (arrière)'].map(function(t, z){ return t + ' — ' + Z[z].length + ' pax\n' + Z[z].map(function(x){ return '  ' + x; }).join('\n'); }).join('\n'); } catch (e) { return ''; } };
/* ---------- fermeture de la boîte (demande de l'auteur, 07/12/2026 20:29 : « la boîte doit se fermer ») ----------
   Le × la ferme toujours ; une fois l'embarquement terminé, elle se ferme seule après 3 s sans toucher (bouton MANIFESTE / 🎒 pour la rouvrir). */
var lastTouch = 0, autoT = 0;
document.addEventListener('pointerdown', function(e){ if (P && e.target.closest && e.target.closest('#ps-emb')) lastTouch = Date.now(); }, true);
setInterval(function(){ try { if (!P || P.hidden || E.run) { autoT = 0; return; } var done = E.done[cur] && E.justDone === cur; if (!done) { autoT = 0; return; }   /* 13/12 : seulement juste après la fin de la montée à bord */
  if (!autoT) autoT = Date.now(); if (Date.now() - autoT > 3000 && Date.now() - lastTouch > 3000) { P.hidden = true; autoT = 0; E.justDone = ''; } } catch (e) {} }, 300);
/* ---------- débarquement à l'arrivée (« à la fin de l'atterrissage on doit voir les passagers sortir ») ----------
   À la dernière étape du parcours, avion arrêté au sol : les passagers du manifeste sortent (passerelle ou à pied), avec leurs pas. */
E.deb = ''; setInterval(function(){ try { if (typeof GD === 'undefined' || !GD.on || !GD.steps || !GD.steps.length) return; var cs = GD.steps[GD.i] || {}, hasDeb = GD.steps.some(function(s){ return s.emb === 'deb'; }), last = hasDeb ? cs.emb === 'deb' || GD.steps.slice(0, GD.i).some(function(s){ return s.emb === 'deb'; }) : GD.i >= GD.steps.length - 1, k = (typeof ACK !== 'undefined' ? ACK : '') + ':' + (typeof MI !== 'undefined' && MI ? MI.dest : '');
  if (MI && MI.escale === 1) return;   /* escale technique : les voyageurs restent à bord */
  if (!last) { if (E.deb === k) E.deb = ''; return; } if (E.deb === k || !S.onGround || Math.abs(S.V) > 0.3) return;
  var L = E.list.pax.length ? E.list.pax : paxOf(), NT = L.length; E.deb = k; if (NT > 90) L = L.slice(0, 80).concat(L.slice(-10));   /* gros-porteur : 90 personnes montrées dehors, la cabine se vide entièrement (sortie.ts) */ if (!L.length) { E.debDone = true; return; }
  var how = window.__PS_BRIDGE__ && __PS_BRIDGE__.deplane ? __PS_BRIDGE__.deplane(L, 1.6) : '';
  E.debN = NT; E.debHow = how; E.debDone = false; setTimeout(function(){ E.debDone = true; try { flash('Débarquement terminé : cabine vide', 'am'); } catch (e) {} }, (how === 'passerelle' ? 9000 : 3000) + L.length * 1600 + 8000); try { flash('Débarquement : ' + NT + ' passager' + (NT > 1 ? 's' : '') + ' quittent l\'appareil' + (how === 'passerelle' ? ' par la passerelle' : ''), 'am'); } catch (e) {}
  try { var c = window.SND && SND.ctx; if (c) { var t = c.currentTime + 0.2; L.slice(0, 40).forEach(function(p, i){ try { walker(c, t + 7 + i * 1.6, 9, p, 0.6, 0.35); } catch (e) {} }); } } catch (e) {} } catch (e) {} }, 700);
window.__PS_EMB__ = { pas: step, sortie: out, bruit: noise, watch: watch, unwatch: unwatch, E: E, seatMap: seatMap, rec: rec, key: key, crewStep: crewStep, paxStep: paxStep, insPax: insPax, eye: eye, open: open, start: start, finish: finish, crew: crewOf, pax: paxOf };
})();`;
