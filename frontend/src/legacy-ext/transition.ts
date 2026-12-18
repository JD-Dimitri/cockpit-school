/** GO_3D_SUP § 28 à 41 (demande de l'auteur, 17/12/2026 10:36) — transition universelle entre les étapes, retour arrière, historique.
 *
 *  - Toute navigation d'étape voulue par l'élève (étape suivante, précédente, numéro d'étape, liste des étapes, clavier, toucher)
 *    passe par la même transition : la scène reste visible puis tout l'écran se floute (3D, poste, cabine, panneaux, boutons), voile
 *    sombre léger, icône d'avion vectorielle nette au centre qui apparaît et disparaît doucement tant que la nouvelle scène n'est pas
 *    prête ; puis l'icône s'efface, le voile et le flou se retirent, les commandes reviennent.
 *  - La durée dépend de la préparation réelle : l'étape est installée sous le voile, puis on attend plusieurs images rendues et une
 *    caméra stable (position qui ne bouge plus) ; durée minimale courte pour éviter un flash, délai maximal avec message
 *    « Réessayer / Revenir à l'étape précédente ».
 *  - Les avancées automatiques d'une simulation continue (pilote automatique, vol réel) ne sont pas floutées (§ 39).
 *  - Bouton « ← Retour » : revient à l'étape réellement visitée avant (historique, pas simplement « numéro − 1 ») et restaure l'état
 *    mémorisé : position, altitude, cap, vitesse, assiette, train, volets, moteurs, vue, regard (§ 34, 35). « ↻ Recommencer l'étape »
 *    remet l'étape dans ses conditions initiales ; « Recommencer le parcours » demande confirmation.
 *  - Une seule transition à la fois ; doubles clics ignorés ; sons de la scène atténués pendant la transition (§ 38).
 *  - Réglages centralisés dans window.__PS_TRANS__.cfg ; réduction des animations respectée (icône fixe, pas de pulsation).
 *  API : __PS_TRANS__.navigateToStep(i), goToNextStep(), goToPreviousStep(), restartCurrentStep(), restoreStep(n). */
export const TRANSITION_EXT = String.raw`(function(){
if (window.__PS_TRANS__ || typeof goStep !== 'function') return;
var TR = window.__PS_TRANS__ = { cfg: { blur: 14, veil: 0.22, inMs: 320, outMs: 340, minMs: 700, maxMs: 9000, frames: 4, pulseMs: 1000 }, state: 'IDLE', hist: [], snaps: {}, count: 0, last: null, err: '' };
var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
var css = document.createElement('style');
css.textContent = '#ps-trans{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;pointer-events:all;-webkit-backdrop-filter:blur(0px);backdrop-filter:blur(0px);background:rgba(6,12,24,0);transition:backdrop-filter .32s ease,-webkit-backdrop-filter .32s ease,background .32s ease}'
  + '#ps-trans.on{-webkit-backdrop-filter:blur(var(--b));backdrop-filter:blur(var(--b));background:rgba(6,12,24,var(--v))}'
  + '#ps-trans svg{width:clamp(56px,9vmin,112px);height:auto;opacity:0;filter:drop-shadow(0 0 10px rgba(190,220,255,.55));transition:opacity .5s ease}'
  + '#ps-trans.on svg{animation:psPulse var(--p) ease-in-out infinite}#ps-trans.still svg{animation:none;opacity:.95}'
  + '@keyframes psPulse{0%{opacity:.15;transform:scale(.97)}50%{opacity:1;transform:scale(1)}100%{opacity:.15;transform:scale(.97)}}'
  + '#ps-trans .msg{position:absolute;left:50%;top:calc(50% + 80px);transform:translateX(-50%);background:#0f1b2bf0;color:#e8eef2;border:1px solid #35506f;border-radius:12px;padding:10px 14px;font:14px Inter,sans-serif;text-align:center;display:none}#ps-trans .msg button{margin:8px 4px 0;padding:7px 12px;border-radius:9px;border:1px solid #38bdf8;background:#24221f;color:#e0f2fe;font-weight:700}'
  + '.ps-back{white-space:nowrap}.ps-back[disabled]{opacity:.45}';
document.head.appendChild(css);
/* avion vu de dessus, blanc bleuté, sans logo */
var PLANE = '<svg viewBox="0 0 120 120" role="img" aria-label="Chargement de l\'étape"><path fill="#eef5ff" d="M60 6c4 0 6.5 5 6.5 12v27l38 22v9l-38-11v22l11 8v7l-17.5-5-17.5 5v-7l11-8V65l-38 11v-9l38-22V18C53.5 11 56 6 60 6z"/></svg>';
var OV = document.createElement('div'); OV.id = 'ps-trans'; OV.setAttribute('aria-live', 'polite'); OV.innerHTML = PLANE + '<div class="msg"><div data-t>La nouvelle étape n\'a pas pu être préparée.</div><button type="button" data-r>Réessayer</button><button type="button" data-b>Revenir à l\'étape précédente</button></div>'; document.body.appendChild(OV);
function setVars(){ OV.style.setProperty('--b', TR.cfg.blur + 'px'); OV.style.setProperty('--v', TR.cfg.veil); OV.style.setProperty('--p', TR.cfg.pulseMs + 'ms'); }

/* ---------- entrées de l'élève : seules ses navigations déclenchent la transition (pas l'avancée automatique) ---------- */
var userT = 0; ['pointerdown', 'keydown', 'click', 'touchstart'].forEach(function(ev){ addEventListener(ev, function(e){ if (e.isTrusted && !OV.contains(e.target)) userT = performance.now(); }, true); });
TR.markUser = function(){ userT = performance.now(); }; function userNav(){ return performance.now() - userT < 700; }

/* ---------- état mémorisé d'une étape (§ 35) ---------- */
var SK = ['lat', 'lon', 'alt', 'psi', 'th', 'ph', 'V', 'vs', 'thr', 'onGround', 'gear', 'flaps', 'pbrake', 'nr', 'coll', 'fuel'];
function snap(){ var s = {}; try { SK.forEach(function(k){ if (S[k] !== undefined) s[k] = Array.isArray(S[k]) ? S[k].slice() : S[k]; }); if (S.eng) s.eng = S.eng.slice(); } catch (e) {}
  return { i: GD.i, mi: (typeof MI !== 'undefined' && MI) ? (MI.n || '') : '', ac: typeof ACK !== 'undefined' ? ACK : '', view: typeof view !== 'undefined' ? view : '', S: s, look: (typeof LK !== 'undefined') ? { yaw: LK.yaw, pitch: LK.pitch, zoom: LK.zoom } : null, t: Date.now() }; }
function restore(sn){ try { if (!sn || sn.ac !== ACK || sn.mi !== ((MI && MI.n) || '')) return false; Object.keys(sn.S).forEach(function(k){ S[k] = Array.isArray(sn.S[k]) ? sn.S[k].slice() : sn.S[k]; });
    if (sn.view && sn.view !== view) setView(sn.view); if (sn.look && typeof LK !== 'undefined') { LK.yaw = sn.look.yaw; LK.pitch = sn.look.pitch; if (sn.look.zoom) LK.zoom = sn.look.zoom; } return true; } catch (e) { TR.err = String(e); return false; } }

/* ---------- préparation réelle : images rendues, caméra stable ---------- */
function ready(cb){ var t0 = performance.now(), n = 0, last = null, stable = 0;
  (function tick(){ if (TR.state === 'IDLE') return; var now = performance.now(); n++; var p = null; try { p = camera.position.clone(); } catch (e) {}
    if (p && last && p.distanceTo(last) < 0.05) stable++; else stable = 0; last = p;
    var ok = n >= TR.cfg.frames && stable >= 2 && now - t0 >= 120;
    if (ok) return cb(true); if (now - TR.t0 > TR.cfg.maxMs) return cb(false); requestAnimationFrame(tick); })(); }
function sound(on){ try { var c = window.SND && SND.ctx, m = SND.master || (SND.n && SND.n.master); if (c && m && m.gain) m.gain.setTargetAtTime(on ? (TR.vol0 != null ? TR.vol0 : 1) : 0.15, c.currentTime, 0.12); } catch (e) {} }

/* ---------- transition (machine à états, une seule à la fois) ---------- */
function transition(apply, label){ if (TR.state !== 'IDLE') return false; if (label !== 'keep') {}  TR.state = 'CAPTURING_CURRENT_STATE'; TR.t0 = performance.now(); TR.count++; setVars();
  try { var m = SND && (SND.master || (SND.n && SND.n.master)); if (m && m.gain) TR.vol0 = m.gain.value; } catch (e) {}
  OV.querySelector('.msg').style.display = 'none'; OV.style.display = 'flex'; OV.classList.toggle('still', reduce); OV.getBoundingClientRect(); OV.classList.add('on'); TR.state = 'FADING_AND_BLURRING'; sound(false);
  var svg = OV.querySelector('svg'); if (reduce) svg.style.opacity = '0.95';
  var i0 = (typeof GD !== 'undefined') ? GD.i : null;
  setTimeout(function(){ TR.state = 'PREPARING_DESTINATION'; var ok = true; try { apply(); } catch (e) { ok = false; TR.err = String(e && e.message || e); }
    /* l'étape n'a pas changé : une question du parcours attend l'élève (sous-étapes à faire, durée réelle) → on la lui montre aussitôt */
    if (ok && TR.kind !== 'restart' && typeof GD !== 'undefined' && GD.i === i0) { TR.hist.pop(); TR.state = 'REVEALING_DESTINATION'; reveal(); upd(); return; }
    TR.state = 'VALIDATING_DESTINATION'; ready(function(good){ if (!ok || !good) { TR.state = 'ERROR'; fail(apply); return; } TR.state = 'RENDERING_FIRST_FRAME';
      var wait = Math.max(0, TR.cfg.minMs - (performance.now() - TR.t0)); setTimeout(reveal, wait); }); }, TR.cfg.inMs);
  return true; }
function reveal(){ TR.kind = ''; TR.state = 'REVEALING_DESTINATION'; OV.classList.remove('on'); sound(true); setTimeout(function(){ OV.style.display = 'none'; TR.state = 'IDLE'; TR.last = { ms: Math.round(performance.now() - TR.t0), i: GD.i }; }, TR.cfg.outMs); }
function fail(apply){ var m = OV.querySelector('.msg'); m.style.display = 'block'; OV.classList.add('still');
  m.querySelector('[data-r]').onclick = function(){ m.style.display = 'none'; OV.classList.remove('still'); TR.state = 'IDLE'; OV.style.display = 'none'; transition(apply); };
  m.querySelector('[data-b]').onclick = function(){ m.style.display = 'none'; TR.state = 'ROLLBACK'; var p = TR.hist.pop(); if (p) { try { _go(p.i); restore(p); } catch (e) {} } reveal(); }; }

/* ---------- toutes les navigations d'étape passent par ici ---------- */
var _go = goStep;
goStep = function(i){ var args = arguments, self = this; if (TR.state !== 'IDLE') { if (TR.state === 'PREPARING_DESTINATION') return _go.apply(self, args); return; }
  if (!userNav() || !GD || !GD.steps || i === GD.i || i < 0) return _go.apply(self, args);
  var from = snap(); TR.snaps[GD.i] = from;
  transition(function(){ TR.hist.push(from); if (TR.hist.length > 60) TR.hist.shift(); _go.apply(self, args); upd(); }); };
TR.navigateToStep = function(i){ userT = performance.now(); goStep(i); };
TR.goToNextStep = function(){ userT = performance.now(); goStep(GD.i + 1); };
TR.goToPreviousStep = function(){ var p = TR.hist[TR.hist.length - 1]; if (!p) return false; if (TR.state !== 'IDLE') return false;
  transition(function(){ TR.hist.pop(); _go(p.i); restore(p); upd(); }); return true; };
TR.restartCurrentStep = function(){ var i = GD.i; TR.kind = 'restart'; transition(function(){ _go(i); upd(); }); };
TR.restoreStep = function(n){ var p = TR.snaps[n]; if (!p) return false; return transition(function(){ _go(p.i); restore(p); upd(); }); };
TR.snap = snap;

/* ---------- bouton « ← Retour » permanent dans le guide ---------- */
function upd(){ try { var b = document.getElementById('ps-back'); if (b) { b.disabled = !TR.hist.length; b.title = TR.hist.length ? 'Revenir à l\'étape ' + TR.hist[TR.hist.length - 1].i + ' (état restauré)' : 'Première étape visitée : pas de retour'; } } catch (e) {} }
function ensureBack(){ try { var prev = document.getElementById('g-prev'); if (!prev || document.getElementById('ps-back')) { upd(); return; }
  var b = document.createElement('button'); b.type = 'button'; b.id = 'ps-back'; b.className = 'ps-back'; b.textContent = '← Retour'; b.setAttribute('aria-label', 'Retour à l\'étape précédemment visitée');
  b.onclick = function(e){ e.stopPropagation(); TR.goToPreviousStep(); }; prev.parentNode.insertBefore(b, prev);
  var rs = document.createElement('button'); rs.type = 'button'; rs.id = 'ps-restart'; rs.className = 'ps-back'; rs.textContent = '↻'; rs.title = 'Recommencer l\'étape (conditions initiales)'; rs.onclick = function(e){ e.stopPropagation(); TR.restartCurrentStep(); }; prev.parentNode.insertBefore(rs, prev.nextSibling);
  prev.title = 'Étape précédente (numéro − 1)'; upd(); } catch (e) {} }
setInterval(ensureBack, 700);
/* le guide reconstruit sa barre à chaque changement d'étape : remettre « ← Retour » et « ↻ » tout de suite (sinon ils manquaient
   jusqu'à 0,7 s, plus longtemps quand le rendu est lent) */
if (typeof renderGuide === 'function') { var _rgB = renderGuide; renderGuide = function(){ var r = _rgB.apply(this, arguments); ensureBack(); return r; }; }
/* raccourci clavier : Alt + ← */
addEventListener('keydown', function(e){ if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); TR.goToPreviousStep(); } });
/* nouveau parcours : historique remis à zéro (les passagers et leur identité restent ceux du manifeste) */
if (typeof startMission === 'function') { var _sm = startMission; startMission = function(){ TR.hist = []; TR.snaps = {}; return _sm.apply(this, arguments); }; }
})();`;
