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
  [['cdb', 'Commandant de bord'], ['opl', 'Copilote (OPL)'], ['cc', 'Chef de cabine'], ['pnc2', c.g2 || 'PNC'], ['pnc3', c.g3 || 'PNC'], ['pnc4', c.g4 || 'PNC']].forEach(function(r){ var n = String(c[r[0]] || '').trim(); if (n) L.push({ n: n, s: r[1], f: /Hôtesse|Chef de cabine/.test(r[1]) && /a$|e$/i.test(n.split(/\s+/)[0]) }); });
  if (!L.length) L.push({ n: 'Pilote', s: 'Commandant de bord' }); return L; }
function paxOf(){ var c = sheet(), L = String(c.paxl || '').split('\n').map(function(l){ return l.trim(); }).filter(Boolean).map(function(l){ var p = l.split(/\s*[·|;]\s*/); return { n: p[0], s: (p[1] || '').toUpperCase() }; });
  /* nombre de passagers du devis de masse supérieur à la liste nominative : les autres sont comptés (un bruit de pas chacun) sans nom */
  var n = Math.max(L.length, Math.min(600, +c.pax || 0)); for (var i = L.length; i < n; i++) L.push({ n: 'Passager n° ' + (i + 1) + ' (sans nom au manifeste)', s: '', anon: 1 }); return L; }

/* ---------- sons de pas ---------- */
function ctx(){ try { if (window.SND && SND.unlock) SND.unlock(); return (window.SND && SND.ctx) || null; } catch (e) { return null; } }
function out(){ try { return (SND.n && (SND.n.live || SND.n.out)) || SND.ctx.destination; } catch (e) { return null; } }
var NB = null; function noise(c){ if (NB) return NB; var n = Math.floor(c.sampleRate * 0.25), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); NB = b; return b; }
/* un pas : talon (bruit filtré court) + coup sourd (sinus grave) ; « hollow » = passerelle ou marche d'escalier métallique */
function step(c, t, vol, pan, w){ var o = out(); if (!o) return; var g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16 + w.heavy * 0.05);
  if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(o); } else g.connect(o);
  var s = c.createBufferSource(); s.buffer = noise(c); var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = w.heel ? 2600 : 900 + Math.random() * 300; f.Q.value = w.heel ? 2.5 : 1.2; s.connect(f); f.connect(g); s.start(t); s.stop(t + 0.2);
  var k = c.createOscillator(), kg = c.createGain(); k.type = 'sine'; k.frequency.setValueAtTime(95 + 30 * (1 - w.heavy), t); k.frequency.exponentialRampToValueAtTime(45, t + 0.09); kg.gain.setValueAtTime(0.9 * (0.6 + w.heavy), t); kg.gain.exponentialRampToValueAtTime(0.001, t + 0.11); k.connect(kg); kg.connect(g); k.start(t); k.stop(t + 0.13);
  var r = c.createBiquadFilter(); r.type = 'bandpass'; r.frequency.value = 420; r.Q.value = 9; f.connect(r); var rg = c.createGain(); rg.gain.value = 0.6; r.connect(rg); rg.connect(g); }
function roll(c, t, dur, vol, pan){ var o = out(); if (!o) return; var s = c.createBufferSource(), n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(i / c.sampleRate * 2 * Math.PI * 14)); s.buffer = b;
  var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; var g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.35, t + dur * 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  var p = c.createStereoPanner ? c.createStereoPanner() : null; s.connect(f); f.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(o); } else g.connect(o); s.start(t); s.stop(t + dur); }
/* un marcheur : n pas sur « dur » secondes, s'approche (volume croissant) puis entre (s'éteint) ; panoramique de la porte (gauche) vers sa place */
function walker(c, t0, dur, who, side, base){ var heavy = who.f ? 0.25 : 0.55 + Math.random() * 0.4, cad = (who.f ? 2.1 : 1.8) + Math.random() * 0.25, n = Math.max(4, Math.round(dur * cad)), w = { heavy: heavy, heel: !!who.f && Math.random() < 0.7 };
  for (var i = 0; i < n; i++) { var u = i / (n - 1), env = Math.sin(Math.PI * Math.min(1, u * 1.15)), t = t0 + i / cad + (Math.random() - 0.5) * 0.03;
    step(c, t, base * (0.25 + 0.75 * env) * (i % 2 ? 0.85 : 1), -0.8 + 1.6 * u * side, w); }
  if (who.bag) roll(c, t0 + 0.2, Math.min(dur, n / cad), base * 0.8, -0.5 + side * 0.4); return n; }

/* ---------- déroulé ---------- */
function start(k){ if (E.run && E.run.k === k) return; stop(); var L = k === 'crew' ? crewOf() : paxOf(); E.list[k] = L; E.on[k] = 0; E.done[k] = false;
  var c = ctx(), N = L.length, gap = k === 'crew' ? 2.6 : Math.max(0.12, Math.min(1.4, 90 / Math.max(1, N))), walk = k === 'crew' ? 7 : 5.5, steps = 0;
  L.forEach(function(p){ p.bag = k === 'pax' && Math.random() < 0.45; });
  var conc = Math.max(1, walk / gap), base = (k === 'crew' ? 0.55 : 0.42) / Math.sqrt(conc);
  var R = E.run = { k: k, t0: Date.now(), gap: gap, walk: walk, timers: [] };
  L.forEach(function(p, i){ var dt = i * gap;
    if (c) { var tt = c.currentTime + 0.1 + dt; try { steps += walker(c, tt, walk, p, k === 'crew' ? (i < 2 ? 0.9 : 0.3) : (Math.random() < 0.5 ? 1 : 0.6), base); } catch (e) {} }
    R.timers.push(setTimeout(function(){ if (E.run !== R) return; E.on[k] = i + 1; p.in = 1; paint(); if (i === N - 1) { E.done[k] = true; E.run = null; paint(); try { flash(k === 'crew' ? 'Équipage à bord (' + N + ')' : 'Embarquement terminé : ' + N + ' passagers à bord', 'g'); } catch (e) {} } }, (dt + walk * 0.8) * 1000)); });
  if (!N) { E.done[k] = true; E.run = null; }
  E.steps = steps; open(k); paint(); }
function stop(){ if (E.run) { E.run.timers.forEach(clearTimeout); E.run = null; } }
function finish(k){ stop(); var L = E.list[k].length ? E.list[k] : (k === 'crew' ? crewOf() : paxOf()); E.list[k] = L; L.forEach(function(p){ p.in = 1; }); E.on[k] = L.length; E.done[k] = true; paint(); }

/* ---------- écran déplaçable ---------- */
var css = document.createElement('style'); css.textContent = '#ps-emb{position:fixed;z-index:3950;right:10px;top:70px;width:min(380px,calc(100vw - 20px));max-height:min(70vh,560px);display:flex;flex-direction:column;background:#0d1a26f2;color:#e8eef2;border:2px solid #e04ad8;border-radius:14px;box-shadow:0 10px 30px #000a;font:13px/1.4 Inter,sans-serif}'
  + '#ps-emb .hd{cursor:move;touch-action:none;padding:8px 12px;border-bottom:1px solid #2b3d50;display:flex;justify-content:space-between;align-items:center;gap:8px}#ps-emb .hd b{font:700 17px Barlow Condensed,sans-serif;letter-spacing:.05em;color:#f0abfc}'
  + '#ps-emb .ct{font:700 12px JetBrains Mono,monospace;color:#86efac}#ps-emb .bar{height:5px;background:#132232}#ps-emb .bar i{display:block;height:100%;background:#22c55e;transition:width .3s}'
  + '#ps-emb ol{list-style:none;margin:0;padding:6px 10px;overflow-y:auto;overscroll-behavior:contain;flex:1}#ps-emb li{display:flex;justify-content:space-between;gap:8px;padding:3px 6px;border-radius:6px;color:#475569}#ps-emb li.in{color:#e8eef2;background:#13223299;animation:psin .5s}#ps-emb li.in::before{content:"✓ ";color:#22c55e}'
  + '#ps-emb li span{font:600 11px JetBrains Mono,monospace;color:#7dd3fc}#ps-emb .ft{display:flex;gap:6px;padding:8px 10px;border-top:1px solid #2b3d50;flex-wrap:wrap}#ps-emb button{background:#132232;color:#fff;border:1px solid #2b3d50;border-radius:8px;padding:6px 10px;font:700 13px Barlow Condensed,sans-serif;text-transform:uppercase;cursor:pointer}#ps-emb .x{background:none;border:0;font-size:18px;padding:0 4px}'
  + '@keyframes psin{from{background:#22c55e66}to{background:#13223299}}';
document.head.appendChild(css);
var P = null, cur = 'pax';
function open(k){ cur = k || cur; if (!P) { P = document.createElement('div'); P.id = 'ps-emb'; document.body.appendChild(P); drag(P);
    P.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'x') P.hidden = true; else if (b.dataset.a === 'go') start(cur); else if (b.dataset.a === 'end') finish(cur); else if (b.dataset.a === 'doc') { try { DOCS.open('manifest'); } catch (er) {} } }); }
  P.hidden = false; paint(true); }
function paint(full){ if (!P || P.hidden) return; var k = cur, L = E.list[k].length ? E.list[k] : (k === 'crew' ? crewOf() : paxOf()), n = E.on[k], vol = ''; try { var c = DOCS.ctx(); vol = (sheet().vol ? sheet().vol + ' · ' : '') + c.dep + ' → ' + c.dest; } catch (e) {}
  if (full || !P.querySelector('ol') || P.dataset.k !== k || P.querySelectorAll('li').length !== L.length) { P.dataset.k = k;
    P.innerHTML = '<div class="hd"><div><b>' + (k === 'crew' ? '👩‍✈️ Montée à bord de l\'équipage' : '🧳 Embarquement des passagers') + '</b><br><small style="color:#94a3b8">' + esc(vol) + (k === 'pax' ? ' · noms du manifeste validé en préparation' : ' · feuille d\'équipage') + '</small></div><button type="button" class="x" data-a="x" aria-label="Fermer">✕</button></div>'
      + '<div style="padding:6px 12px" class="ct"></div><div class="bar"><i></i></div><ol>' + L.map(function(p){ return '<li' + (p.anon ? ' style="font-style:italic"' : '') + '><b style="font-weight:600">' + esc(p.n) + '</b><span>' + esc(p.s || '') + '</span></li>'; }).join('') + '</ol>'
      + '<div class="ft"><button type="button" data-a="go">▶ ' + (E.done[k] ? 'Rejouer' : 'Lancer') + '</button><button type="button" data-a="end">⏩ Terminer</button><button type="button" data-a="doc">📄 ' + (k === 'crew' ? 'Déclaration générale' : 'Manifeste') + '</button></div>'; }
  var li = P.querySelectorAll('li'); L.forEach(function(p, i){ if (li[i]) li[i].classList.toggle('in', i < n || !!(E.done[k] && p.in)); });
  var m = E.done[k] ? L.length : n; P.querySelector('.ct').textContent = m + ' / ' + L.length + (k === 'crew' ? ' membres d\'équipage à bord' : ' passagers à bord') + (E.done[k] ? ' ✓' : E.run ? ' …' : '');
  P.querySelector('.bar i').style.width = (L.length ? 100 * m / L.length : 100) + '%';
  var last = li[Math.max(0, m - 1)]; if (last && E.run) { var ol = P.querySelector('ol'); ol.scrollTop = Math.max(0, last.offsetTop - ol.clientHeight + 30); } }
function drag(el){ var h = null, sx, sy, x0, y0; el.addEventListener('pointerdown', function(e){ if (!e.target.closest('.hd') || e.target.closest('button')) return; var r = el.getBoundingClientRect(); h = e.pointerId; sx = e.clientX; sy = e.clientY; x0 = r.left; y0 = r.top; el.setPointerCapture(h); });
  el.addEventListener('pointermove', function(e){ if (h !== e.pointerId) return; el.style.left = Math.max(0, Math.min(innerWidth - 60, x0 + e.clientX - sx)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - 40, y0 + e.clientY - sy)) + 'px'; el.style.right = 'auto'; });
  el.addEventListener('pointerup', function(e){ if (h === e.pointerId) h = null; }); }

/* ---------- étapes ---------- */
function crewStep(){ var L = crewOf(), n = L.length; return { ph: 'Au sol, à pied', t: 'Montée à bord de l\'équipage', emb: 'crew',
  txt: 'Le commandant de bord et l\'équipage montent à bord par la porte avant (passerelle ou escalier) : on entend leurs pas, un marcheur par membre d\'équipage (' + n + ' : ' + L.map(function(p){ return p.s.toLowerCase(); }).join(', ') + '). Les PNC rejoignent la cabine, les pilotes le poste. <button type="button" onclick="__PS_EMB__.open(\'crew\')">👩‍✈️ Écran de l\'équipage</button>',
  items: [['Équipage à bord (' + n + ')', function(){ return E.done.crew; }, function(){ finish('crew'); }]] }; }
function paxStep(){ var L = paxOf(), n = L.length; return { ph: 'Cabine', t: 'Embarquement des passagers', emb: 'pax',
  txt: n ? 'Les ' + n + ' passagers du manifeste (liste nominative validée pendant la préparation du vol) montent à bord : l\'équipage les accueille à la porte, ils cherchent leur siège, rangent leurs bagages et attachent leur ceinture. Un bruit de pas par passager, valises à roulettes comprises ; l\'embarquement réel (20 à 40 min) est condensé. L\'écran affiche chaque nom au moment où la personne monte à bord. <button type="button" onclick="__PS_EMB__.open(\'pax\')">🧳 Écran d\'embarquement</button>' : 'Aucun passager au manifeste pour ce vol : seul l\'équipage est à bord.',
  items: [['Passagers à bord (' + n + ')', function(){ return E.done.pax || !n; }, function(){ finish('pax'); }]] }; }
function insPax(P){ try { if (!paxOf().length) return P; var i = P.findIndex(function(s){ return /Before Start/i.test(s.t || ''); }); if (i < 0) i = P.findIndex(function(s){ return s.ph === 'Mise en route'; }); if (i < 0) i = 0; return P.slice(0, i).concat([paxStep()], P.slice(i)); } catch (e) { return P; } }
/* l'œil 👁 de l'étape ouvre l'écran correspondant */
function eye(st){ if (!st || !st.emb) return false; cur = st.emb; open(st.emb); return true; }
/* au début de l'étape : écran ouvert et montée à bord lancée (une seule fois par étape) */
var seen = -1; setInterval(function(){ try { if (typeof GD === 'undefined' || !GD.on || !GD.steps) return; var st = GD.steps[GD.i]; if (!st || !st.emb) { seen = -1; return; } if (seen === GD.i) return; seen = GD.i; if (!E.done[st.emb]) start(st.emb); else open(st.emb); } catch (e) {} }, 500);
window.__PS_EMB__ = { E: E, crewStep: crewStep, paxStep: paxStep, insPax: insPax, eye: eye, open: open, start: start, finish: finish, crew: crewOf, pax: paxOf };
})();`;
