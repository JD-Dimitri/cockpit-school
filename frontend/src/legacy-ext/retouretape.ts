/** REVENIR À UNE ÉTAPE SANS RELANCER LE SIMULATEUR (auteur, 27/12/2026 22:34 : « lorsque je retourne à une étape antérieure, le simulateur se relance
 *  au début et repasse par la salle de préparation »).
 *  Cause : le moteur revenait en arrière en relançant toute la mission (startMission), donc l'introduction, la vue aérienne et la salle.
 *  Ici, l'appareil est remis à son point de départ sans relancer la mission (mêmes documents, même devis de masse, même météo), les actions des étapes
 *  précédentes sont refaites, puis l'appareil est placé à l'étape voulue. L'heure revient à celle où l'étape avait commencé.
 *  Même chose après un accident (« Reprendre cette étape »), depuis la fiche d'une étape, et à la reprise d'un vol gardé.
 *
 *  TOUS LES VOLS, TOUS LES APPAREILS (auteur, 28/12/2026, règle « 10/1_proj_exc_chs_spec »). Quatre sortes de vols :
 *  - vols guidés complets : l'appareil est replacé par le calcul du moteur (place) ;
 *  - Rafale : le moteur ne sait pas le placer ; il est placé par saut.ts, positions types [SIMULÉ], après une remise en état sans relance ;
 *  - exercices avec panne et vols libres : ils n'ont pas de position calculable d'avance. L'état complet de l'appareil est gardé au début de
 *    chaque étape (exercice) ou de chaque phase (vol libre : roulage, montée, palier, descente, approche), puis remis tel quel.
 *  Seule exception : l'examen blanc, où aucun retour n'est permis (EXAM). */
export const RETOUR_EXT = String.raw`(function(){
if (window.__PS_RETOUR__ || typeof window.JUMP !== 'function' || typeof startMission !== 'function') return;
var R = window.__PS_RETOUR__ = { err: '', n: 0, H: {} }, J0 = window.JUMP, D = document;
function sansIntro(){ if (window.__PS_INTROV__) __PS_INTROV__.sauter = 1; }
/* heure du vol au début de chaque étape */
var sm = startMission; startMission = function(){ R.H = {}; return sm.apply(this, arguments); };
var gs = goStep; goStep = function(i){ var r = gs.apply(this, arguments); try { if (GD.on && GD.i === i && R.H[i] == null) R.H[i] = simMs; } catch (e) {} return r; };
/* la salle de préparation restait affichée par-dessus un autre vol ou une étape en vol */
function sansSalle(){ try { var P = window.__PS_PREP__, e = D.getElementById('ps-prep'); if (P && P.open && e) { e.style.display = 'none'; P.open = false; } } catch (e) {} }
/* accident effacé : fenêtres, épave, secours, pause ; dit s'il y avait un accident */
function effacer(){ sansSalle(); try { if (window.__PS_CONV__ && __PS_CONV__.stop) __PS_CONV__.stop('étape'); if (window.__PS_NAR_STOP__) __PS_NAR_STOP__(); } catch (e) {}
  try { if (window.__PS_ENQ__ && __PS_ENQ__.fermer) __PS_ENQ__.fermer(); } catch (e) {} var c = D.getElementById('crash'); if (c) c.remove(); try { if (window.CRASHFX) CRASHFX.clear(); window.CRASH_KIND = null; } catch (e) {}
  var acc = !!crashed; crashed = null; paused = false; try { $('b-pause').textContent = 'Pause'; } catch (e) {} return acc; }
/* une panne survenue plus tard dans le vol n'existe pas encore à l'étape où l'on revient (seul startMission l'effaçait) */
function sansPanne(){ try { Object.keys(FAIL).forEach(function(k){ delete FAIL[k]; }); E320.imb = 0; E320.emer = false; } catch (e) {} }
/* l'appareil comme au départ de la mission, systèmes à l'arrêt ; ni introduction, ni salle, ni nouveaux documents */
function remettre(k){ var h = R.H[k];
  var acc = effacer(); sysDefaults(); resetState(); sansPanne();
  GD.landed = GD.taxiInStarted = GD.taxiDone = GD.walkDone = GD.cAir = GD.cLanded = false; GD.cLeg = null; GD.walkInit = false; GD.seen = new Set(); GD.brief = GD.lsOK = GD.fuelOK = GD.bugs = GD.cruiseSeen = false; GD.sig = '';
  window.__DIRDONE = new Set(); try { if (CKL.raz) CKL.raz(k); } catch (e) {}
  try { S.fuel = LS.block; S.mass = LS.zfw + S.fuel; } catch (e) {} coldDark(); try { showRoute(null); } catch (e) {} TX.auto = false; GD.stands = {}; GD.i = 0;
  Object.keys(R.H).forEach(function(i){ if (+i > k) delete R.H[i]; }); if (h != null) simMs = h; if (acc) try { __PS_ENQ__.demarrer(); } catch (e) {} R.n++; }
R.guide = function(k, then){ then = then || (window.AUTO && AUTO.on ? 'auto' : 'guide'); k = Math.max(0, Math.min(GD.steps.length - 1, k)); var v = view; try { remettre(k); if (k > 0) J0(k, then); else { goStep(0); if (then === 'auto') { if (!AUTO.on) autoStart(true); } else { if (AUTO.on) autoStart(false); GD.peda = true; renderGuide(); } flash('Étape 0 : retour au début du vol', 'am'); }
  /* pas de changement de vue inutile : on ne quitte que la vue d'une épave ou d'une marche terminée */ if (view === 'ext' && v !== 'ext') setView('ck'); if (!(GD.steps[GD.i] || {}).walk && view === 'walk') setView('ck'); } catch (e) { R.err = String(e && e.stack || e); } };
/* ---------- quelle sorte de vol ---------- */
var genre0 = ''; function raf(){ return typeof ACK !== 'undefined' && ACK === 'rafale' && !!window.__PS_RAFALE__; }
function exo(){ try { return SCN.run && !SCN.ended && SCN.cur ? SCN.cur : null; } catch (e) { return null; } }
function genre(){ if (window.EXAM && EXAM.on) return 'examen'; if (exo()) return 'exercice'; if (GD.on && GD.steps.length) { if (raf()) return 'rafale'; if (MI && MI.full) return 'guide'; } return 'libre'; }
R.genre = function(){ return crashed && genre0 ? genre0 : genre(); };

/* ---------- 2. Rafale : saut.ts sait le placer à chaque étape ; il manquait la remise en état sans relancer la mission ---------- */
function mid(){ for (var k in MISSIONS) if (MISSIONS[k] === MI) return k; return selMI; }
R.rafale = function(k, then){ k = Math.max(0, Math.min(GD.steps.length - 1, k)); var RF = __PS_RAFALE__, auto = !!(RF.ap && RF.ap.on) || then === 'auto', h = R.H[k], Z = window.__PS_SAUT__, vu = {}, i; try { var acc = effacer(); sysDefaults(); resetState(); sansPanne(); GD.sig = ''; window.__DIRDONE = new Set(); try { if (CKL.raz) CKL.raz(k); } catch (e) {} if (h != null && k < GD.i) simMs = h;
  /* gestes déjà faits, sauf ceux du vol lui-même (catapultage…) : ces contrôles-là répondent toujours « fait » */
  RF.lt = new Proxy({}, { get: function(){ return true; }, set: function(){ return true; } }); for (i = 0; i < k; i++) (GD.steps[i].items || []).forEach(function(x, j){ try { if (!x[1]() && x[2]) x[2](); if (window.CKL && CKL.mark) CKL.mark(i, j); } catch (e) {} }); RF.lt = {}; RF.cat = null;
  if (auto) RF.apStart(mid()); else RF.ap = null; if (Z && k > 0) Z.k = k; else if (Z) { var f = Z.carburant(k); if (f != null) { S.fuel = f; S.mass = LS.zfw + f; } } if (acc) try { __PS_ENQ__.demarrer(); } catch (e) {} fin(); goStep(k); try { renderGuide(); } catch (e) {} R.n++; flash('Étape ' + k + (auto ? ' (vol automatique)' : ' : à vous'), 'am'); } catch (e) { R.err = String(e && e.stack || e); } };

/* ---------- 3. exercices et vols libres : l'état complet, gardé puis remis ---------- */
function copie(v, m){ if (v === null || typeof v !== 'object') return v; if (m.has(v)) return m.get(v); var r; if (Array.isArray(v)) { r = []; m.set(v, r); for (var i = 0; i < v.length; i++) r[i] = copie(v[i], m); return r; } if (v instanceof Set) { r = new Set(); m.set(v, r); v.forEach(function(x){ r.add(copie(x, m)); }); return r; }
  var p = Object.getPrototypeOf(v); if (p !== Object.prototype && p !== null) return v; r = {}; m.set(v, r); Object.keys(v).forEach(function(k){ var d = Object.getOwnPropertyDescriptor(v, k); if (!d.get && !d.set) r[k] = copie(v[k], m); }); return r; }
function remplir(o, s){ Object.keys(o).forEach(function(k){ var d = Object.getOwnPropertyDescriptor(o, k); if (!d.get && !d.set && !(k in s)) delete o[k]; }); Object.keys(s).forEach(function(k){ try { o[k] = s[k]; } catch (e) {} }); }
var CIB = { S: function(){ return S; }, AP: function(){ return AP; }, SYS: function(){ return SYS; }, E320: function(){ return E320; }, EGA: function(){ return EGA; }, HYX: function(){ return HYX; }, FAIL: function(){ return FAIL; }, ATC: function(){ return ATC; }, LS: function(){ return LS; } };
var RK = ['cat', 'arr', 'hook', 'done', 'bolter', 'lt', 'ap'], SPK = ['i', 'fill', 'water', 'drops', 'fire', 'hold', 'done'];
function prendre(nom, k){ var d = {}, e; Object.keys(CIB).forEach(function(n){ try { d[n] = CIB[n](); } catch (x) {} }); e = exo(); if (e) d.log = SCN.log; if (raf()) { d.rf = {}; RK.forEach(function(x){ d.rf[x] = __PS_RAFALE__[x]; }); }
  try { var sp = __PS_ECOLE__.sp; if (sp) { d.sp = {}; SPK.forEach(function(x){ d.sp[x] = sp[x]; }); d.sp.photos = sp.photos; } } catch (x) {}
  return { nom: nom, k: k, T: SIMT, ms: simMs, ex: e && e.id, tr: e ? SCN.trig.map(function(t){ return !!t.done; }) : null, t0: e ? SCN.t0 : 0, rng: RNG.s, sched: SCHED.slice(), vue: view, d: copie(d, new WeakMap()) }; }
var PT = R.points = [], MEM = { t: 0, nom: '', dep: 0, k: -1, alt: null, pos: null, vol: 0 };
function vider(){ PT.length = 0; MEM.nom = ''; MEM.k = -1; MEM.alt = null; MEM.pos = null; MEM.vol = 0; }
/* phase d'un vol libre ; vide pendant une manœuvre brutale : on ne garde jamais un état dont on ne peut pas sortir */
function phase(dt){ var h = aglFt(), vs = MEM.alt != null && dt > 0 ? (S.alt - MEM.alt) / FT / dt * 60 : 0; if (S.onGround) return S.V < 1.5 ? (MEM.vol ? 'Au sol, après le vol' : 'Au sol, au départ') : S.V < 16 ? (MEM.vol ? 'Roulage à l\'arrivée' : 'Roulage au départ') : ''; MEM.vol = 1; if (S.stall || Math.abs(S.ph) > 0.8 || vs < -4500 || h < 60) return '';
  return vs > 300 ? (h < 1500 ? 'Après le décollage' : 'Montée') : vs < -300 ? (h < 2500 ? 'Approche' : 'Descente') : 'Palier'; }
var pt = function(){ try { var m = D.getElementById('menu'); if (!MI || !m || !m.hidden || crashed) return; genre0 = genre(); if (paused || window.__PS_INTROV__ && __PS_INTROV__.on) return;
  if (GD.on && GD.i !== MEM.gi) { MEM.gi = GD.i; if (R.H[GD.i] == null) R.H[GD.i] = simMs; }   /* étape atteinte par le bouton « Étape suivante » : son heure était oubliée */
  var g = genre0, dt = SIMT - MEM.t; if (g === 'exercice') { if (SCNG.on && GD.on && SCNG.run === SCN.t0 + ':' + SCN.cur.id && GD.i !== MEM.k) { MEM.k = GD.i; PT.push(prendre(GD.steps[GD.i].t, GD.i)); } else if (!PT.length) PT.push(prendre('Début de l\'exercice', 0)); return; }
  if (g !== 'libre') return; if (dt < 0) { MEM.t = SIMT; MEM.alt = S.alt; return; } if (dt < 2 && PT.length) return;
  if (MEM.pos && gcKm(S.lat, S.lon, MEM.pos[0], MEM.pos[1]) * 1000 > 3000 + Math.max(60, S.V) * dt * 3) { vider(); MEM.t = SIMT; MEM.alt = S.alt; MEM.pos = [S.lat, S.lon]; return; }   /* appareil déplacé par un réglage : les anciens points ne valent plus */
  var n = phase(dt); MEM.t = SIMT; MEM.alt = S.alt; MEM.pos = [S.lat, S.lon]; if (!PT.length) { PT.push(prendre(S.onGround ? n || 'Au sol, au départ' : 'Début du vol', 0)); MEM.nom = n; return; }
  if (!n) { MEM.cand = ''; return; } if (n !== MEM.cand) { MEM.cand = n; MEM.dep = SIMT; return; } var der = PT[PT.length - 1]; if (SIMT - MEM.dep < 5 || n === MEM.nom && SIMT - der.T < 600) return;
  MEM.nom = n; PT.push(prendre(n, PT.length)); if (PT.length > 40) PT.splice(1, 1); } catch (e) { R.err = String(e && e.stack || e); } }; setInterval(pt, 250); R.noter = pt;
function fin(){ try { patchUpdate(S.lat, S.lon); } catch (e) {} ['fcuSync', 'ovhSync', 'pedSync', 'a320Sync', 'syncBar'].forEach(function(n){ try { window[n] && window[n](); } catch (e) {} }); try { setRate(1); rateUI(true); } catch (e) {} if (view === 'ext' || view === 'walk') try { setView('ck'); } catch (e) {} try { DIR.iv = 0; } catch (e) {} }
function remettrePoint(p){ try { var acc = effacer(), d = copie(p.d, new WeakMap()), j = PT.indexOf(p); try { scnOpen(false); } catch (e) {} Object.keys(CIB).forEach(function(n){ if (d[n]) try { remplir(CIB[n](), d[n]); } catch (e) {} }); if (d.rf) Object.assign(__PS_RAFALE__, d.rf); try { if (d.sp && __PS_ECOLE__.sp) Object.assign(__PS_ECOLE__.sp, d.sp); } catch (e) {}
    SIMT = p.T; simMs = p.ms; RNG.s = p.rng; SCHED.length = 0; p.sched.forEach(function(x){ SCHED.push(x); });
    if (p.ex) { SCN.cur = SCNS.find(function(x){ return x.id === p.ex; }); SCN.run = true; SCN.ended = false; SCN.t0 = p.t0; SCN.log = d.log; SCN.last = {}; for (var i = 0; i < TCAS.list.length; i++) if (TCAS.list[i].scen) TCAS.list.splice(i--, 1); TCAS.scen = TCAS.scenDone = false; TCAS.ra = null;
      SCN.trig.forEach(function(t, n){ t.done = !!p.tr[n]; if (t.done && p.ex.indexOf('F-TCAS') === 0) t.f(); });   /* le trafic en conflit est reparti : il revient */
      var L = SCNG.steps(p.ex); if (L.length) { if (GD.steps !== SCNG.prevSteps && !GD.steps.some(function(x){ return x.part; })) SCNG.prevSteps = GD.steps; SCNG.run = p.t0 + ':' + p.ex; SCNG.on = true; SCNG.demo = false; SCNG.doneT = 0; GD.steps = L; GD.on = true; GD.peda = false; GD.i = Math.min(p.k, L.length - 1); GD.sig = ''; MEM.k = GD.i; } }
    PT.length = j + 1; MEM.t = SIMT; MEM.alt = S.alt; MEM.pos = [S.lat, S.lon]; MEM.nom = p.nom; MEM.cand = ''; MEM.vol = !S.onGround || /arrivée|après/.test(p.nom) ? 1 : 0; if (acc) try { __PS_ENQ__.demarrer(); } catch (e) {}
    fin(); try { renderGuide(); } catch (e) {} R.n++; flash('Reprise : ' + p.nom.toLowerCase(), 'am'); } catch (e) { R.err = String(e && e.stack || e); } }
/* après un accident : le début de la phase, mais jamais les dernières secondes avant l'impact */
function pointSur(marge){ for (var i = PT.length - 1; i > 0; i--) if (SIMT - PT[i].T >= marge) return PT[i]; return PT[0]; }
function pointEtape(k){ for (var i = PT.length - 1; i >= 0; i--) if (PT[i].k <= k) return PT[i]; return PT[0]; }

/* ---------- une seule porte d'entrée, la même pour tous ---------- */
R.possible = function(){ var g = R.genre(); return g === 'guide' || g === 'rafale' ? GD.steps.length > 0 : g !== 'examen' && PT.length > 0; };
R.aller = function(k, then){ var g = R.genre(); if (g === 'rafale') return R.rafale(k, then); if (g === 'exercice') return PT.length && remettrePoint(pointEtape(k)); if (g === 'libre') return PT.length && remettrePoint(PT[Math.max(0, Math.min(PT.length - 1, k))]); return R.guide(k, then); };
R.reprendre = function(){ var g = R.genre(); if (g === 'libre') return PT.length && remettrePoint(pointSur(20)); if (g === 'exercice') return PT.length && remettrePoint(pointSur(8)); return R.aller(GD.i); };
window.JUMP = window.DIRECT = function(k, then){ if (k > 0) sansSalle(); try { if (window.RT_LOCK && !(window.RT && RT.jumpOK)) return J0(k, then); } catch (e) {} if (!GD.on || !GD.steps.length || window.EXAM && EXAM.on || k === GD.i) return J0(k, then); if (raf() && genre() === 'rafale') return R.rafale(k, then); if (k > GD.i) return J0(k, then); return R.aller(k, then); };
var sm2 = startMission; startMission = function(){ vider(); sansSalle(); genre0 = ''; MEM.gi = -1; MEM.t = 0; return sm2.apply(this, arguments); };
/* vol libre : le bouton « Étapes » montre les phases déjà volées (il répondait « Démarrez d'abord un parcours ») */
R.liste = function(){ var m = D.getElementById('jmp'); if (m) m.remove(); if (!PT.length) { flash('Aucune étape pour l\'instant', 'am'); return; } m = D.createElement('div'); m.id = 'jmp'; m.innerHTML = '<div class="w"><div class="hd"><b>Revenir à une étape de ce vol</b><button type="button" data-x aria-label="Fermer">✕</button></div><div class="bd"><p>L\'appareil est remis comme il était au début de l\'étape choisie.</p>' + PT.map(function(p, i){ return '<button type="button" class="st done" data-pt="' + i + '"><span class="n">' + i + '</span><span>' + p.nom + ', ' + new Date(p.ms).toISOString().slice(11, 16) + ' UTC</span></button>'; }).join('') + '</div></div>'; D.body.appendChild(m);
  m.addEventListener('click', function(e){ var b = e.target.closest('button'); if (e.target === m || b && b.dataset.x != null) return m.remove(); if (b && b.dataset.pt) { var p = PT[+b.dataset.pt]; m.remove(); if (p) remettrePoint(p); } }); };
D.addEventListener('click', function(e){ var b = e.target && e.target.closest && e.target.closest('#b-jump'); if (b && MI && D.getElementById('menu').hidden && R.genre() === 'libre') { e.stopImmediatePropagation(); e.preventDefault(); R.liste(); } }, true);
/* bouton ◀ du guide : quand l'étape précédente est à pied ou en mouvement, l'appareil y revient vraiment (seul le texte changeait) */
D.addEventListener('click', function(e){ var b = e.target && e.target.closest && e.target.closest('#g-prev'); if (!b || b.disabled || !GD.on || GD.i < 1 || window.EXAM && EXAM.on) return; var a = GD.steps[GD.i - 1], c = GD.steps[GD.i]; if (genre() === 'guide' && !(a.fly || a.walk || c.fly)) return; e.stopImmediatePropagation(); e.preventDefault(); window.JUMP(GD.i - 1, window.AUTO && AUTO.on ? 'auto' : 'guide'); }, true);
/* fiche d'une étape : « Voir dans le simulateur » et « La faire en mode guidé » relançaient aussi la mission */
D.addEventListener('click', function(e){ var b = e.target && e.target.closest && e.target.closest('#vism [data-auto],#vism [data-guide]'); if (!b || !GD.on || !MI || !MI.full) return; var m = D.getElementById('vism'), q = /étape (\d+) \//.exec((m.querySelector('small') || {}).textContent || ''); if (!q || window.BR && BR.steps && BR.steps !== GD.steps && !D.getElementById('menu').hidden) return; var br = D.getElementById('brief'); if (br && !br.hidden) return; e.stopImmediatePropagation(); e.preventDefault(); m.remove(); var k = +q[1], t = b.dataset.guide != null ? 'guide' : 'auto'; if (k === GD.i) { if (t === 'auto' !== !!AUTO.on) autoStart(t === 'auto'); return; } window.JUMP(k, t); }, true);
/* vol gardé : on reprend à l'étape, sans refaire l'introduction */
try { var Q = window.__PS_QUIT__, r0 = Q && Q.reprendre; if (r0) Q.reprendre = function(){ sansIntro(); return r0.apply(this, arguments); }; } catch (e) {}
R.sansIntro = sansIntro;
})();`;
