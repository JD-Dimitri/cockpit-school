/** REVENIR À UNE ÉTAPE SANS RELANCER LE SIMULATEUR (auteur, 27/12/2026 22:34 : « lorsque je retourne à une étape antérieure, le simulateur se relance
 *  au début et repasse par la salle de préparation »).
 *  Cause : le moteur revenait en arrière en relançant toute la mission (startMission), donc l'introduction, la vue aérienne et la salle.
 *  Ici, l'appareil est remis à son point de départ sans relancer la mission (mêmes documents, même devis de masse, même météo), les actions des étapes
 *  précédentes sont refaites, puis l'appareil est placé à l'étape voulue. L'heure revient à celle où l'étape avait commencé.
 *  Même chose après un accident (« Reprendre cette étape »), depuis la fiche d'une étape, et à la reprise d'un vol gardé. */
export const RETOUR_EXT = String.raw`(function(){
if (window.__PS_RETOUR__ || typeof window.JUMP !== 'function' || typeof startMission !== 'function') return;
var R = window.__PS_RETOUR__ = { err: '', n: 0, H: {} }, J0 = window.JUMP, D = document;
function sansIntro(){ if (window.__PS_INTROV__) __PS_INTROV__.sauter = 1; }
/* heure du vol au début de chaque étape */
var sm = startMission; startMission = function(){ R.H = {}; return sm.apply(this, arguments); };
var gs = goStep; goStep = function(i){ var r = gs.apply(this, arguments); try { if (GD.on && GD.i === i && R.H[i] == null) R.H[i] = simMs; } catch (e) {} return r; };
/* l'appareil comme au départ de la mission, systèmes à l'arrêt ; ni introduction, ni salle, ni nouveaux documents */
function remettre(k){ var h = R.H[k];
  try { if (window.__PS_CONV__ && __PS_CONV__.stop) __PS_CONV__.stop('étape'); if (window.__PS_NAR_STOP__) __PS_NAR_STOP__(); } catch (e) {}
  try { if (window.__PS_ENQ__ && __PS_ENQ__.fermer) __PS_ENQ__.fermer(); } catch (e) {} var c = D.getElementById('crash'); if (c) c.remove(); try { if (window.CRASHFX) CRASHFX.clear(); window.CRASH_KIND = null; } catch (e) {}
  var acc = !!crashed; sysDefaults(); resetState(); crashed = null; paused = false; try { $('b-pause').textContent = 'Pause'; } catch (e) {}
  GD.landed = GD.taxiInStarted = GD.taxiDone = GD.walkDone = GD.cAir = GD.cLanded = false; GD.cLeg = null; GD.walkInit = false; GD.seen = new Set(); GD.brief = GD.lsOK = GD.fuelOK = GD.bugs = GD.cruiseSeen = false; GD.sig = '';
  window.__DIRDONE = new Set(); try { if (CKL.raz) CKL.raz(k); } catch (e) {}
  try { S.fuel = LS.block; S.mass = LS.zfw + S.fuel; } catch (e) {} coldDark(); try { showRoute(null); } catch (e) {} TX.auto = false; GD.stands = {}; GD.i = 0;
  Object.keys(R.H).forEach(function(i){ if (+i > k) delete R.H[i]; }); if (h != null) simMs = h; if (acc) try { __PS_ENQ__.demarrer(); } catch (e) {} R.n++; }
R.aller = function(k, then){ then = then || (window.AUTO && AUTO.on ? 'auto' : 'guide'); k = Math.max(0, Math.min(GD.steps.length - 1, k)); var v = view; try { remettre(k); if (k > 0) J0(k, then); else { goStep(0); if (then === 'auto') { if (!AUTO.on) autoStart(true); } else { if (AUTO.on) autoStart(false); GD.peda = true; renderGuide(); } flash('Étape 0 : retour au début du vol', 'am'); }
  /* pas de changement de vue inutile : on ne quitte que la vue d'une épave ou d'une marche terminée */ if (view === 'ext' && v !== 'ext') setView('ck'); if (!(GD.steps[GD.i] || {}).walk && view === 'walk') setView('ck'); } catch (e) { R.err = String(e && e.stack || e); } };
window.JUMP = window.DIRECT = function(k, then){ try { if (window.RT_LOCK && !(window.RT && RT.jumpOK)) return J0(k, then); } catch (e) {} if (!GD.on || !GD.steps.length || window.EXAM && EXAM.on || k >= GD.i) return J0(k, then); return R.aller(k, then); };
/* étape précédente (bouton du guide) : une étape à pied ou de vol déjà faite se rejoue vraiment */
/* fiche d'une étape : « Voir dans le simulateur » et « La faire en mode guidé » relançaient aussi la mission */
D.addEventListener('click', function(e){ var b = e.target && e.target.closest && e.target.closest('#vism [data-auto],#vism [data-guide]'); if (!b || !GD.on || !MI || !MI.full) return; var m = D.getElementById('vism'), q = /étape (\d+) \//.exec((m.querySelector('small') || {}).textContent || ''); if (!q || window.BR && BR.steps && BR.steps !== GD.steps && !D.getElementById('menu').hidden) return; var br = D.getElementById('brief'); if (br && !br.hidden) return; e.stopImmediatePropagation(); e.preventDefault(); m.remove(); var k = +q[1], t = b.dataset.guide != null ? 'guide' : 'auto'; if (k === GD.i) { if (t === 'auto' !== !!AUTO.on) autoStart(t === 'auto'); return; } window.JUMP(k, t); }, true);
/* vol gardé : on reprend à l'étape, sans refaire l'introduction */
try { var Q = window.__PS_QUIT__, r0 = Q && Q.reprendre; if (r0) Q.reprendre = function(){ sansIntro(); return r0.apply(this, arguments); }; } catch (e) {}
R.sansIntro = sansIntro;
})();`;
