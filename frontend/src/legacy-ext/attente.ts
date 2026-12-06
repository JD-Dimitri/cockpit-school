/** Sous-étapes « à attendre » de la check-list (demande de l'auteur du 06/12/2026 18:34, capture « Moteur 2 stabilisé —
 *  ATTENDRE » : « Étape bloquée ? »).
 *  La ligne rouge « Attendre » ne disait ni ce qu'on attend ni si cela avance : un démarrage de réacteur dure ≈ 45 s de temps
 *  simulé (bien plus en temps réel si l'appareil affiche peu d'images par seconde), et il ne démarre jamais si une condition
 *  manque (alimentation, APU, prélèvement d'air APU, ENG MODE, MASTER).
 *  Désormais, sur les lignes « Moteur N stabilisé » :
 *   - si le démarrage avance : « N2 xx % · ≈ yy s » ;
 *   - si rien ne bouge : la condition qui manque (ex. « APU BLEED OFF ») ;
 *   - un appui sur la ligne règle la condition qui manque, ou, si tout est prêt, accélère le temps (×16 à l'arrêt quand la
 *     durée réelle est active, sinon ×4). */
export const WAIT_EXT = String.raw`(function(){
if (window.__PS_WAIT__) return;
var H = {};   /* mémoire de N2 par moteur : { t, v } pour savoir si le démarrage avance */
function engIdx(l){ var m = /moteur\s*(\d)?\s*stabilis/i.exec(String(l || '')); if (!m) return -1; return m[1] ? +m[1] - 1 : 0; }
function missing(i){ var r = []; try {
  if (!hasPower()) r.push(['Pas d\'alimentation électrique', null]);
  if (AL()) {
    if (SYS.engMode !== 'IGN START') r.push(['ENG MODE sur IGN START', function(){ SYS.engMode = 'IGN START'; }]);
    if (!SYS['master' + (i + 1)]) r.push(['ENG MASTER ' + (i + 1) + ' sur ON', function(){ try { pedSet('master' + (i + 1), true); } catch (e) { SYS['master' + (i + 1)] = true; } }]);
    if (!S.eng[1 - i]) { if (!SYS.apuAvail) r.push(['APU non disponible (MASTER SW puis START, ≈ 1 min)', function(){ SYS.apuMaster = true; SYS.apuStart = true; try { sysEffect('apuMaster'); sysEffect('apuStart'); } catch (e) {} }]);
      else if (!SYS.apuBl) r.push(['APU BLEED OFF : pas d\'air pour le démarreur', function(){ SYS.apuBl = true; try { sysEffect('apuBl'); } catch (e) {} }]); }
  } else if (ACK === 'lj60') { if (!SYS['start' + (i + 1)]) r.push(['Démarreur ' + (i + 1) + ' non engagé', null]); if (SYS['thr' + (i + 1)] === 'CUTOFF' && S.n2 && S.n2[i] >= 0.1) r.push(['Manette ' + (i + 1) + ' sur CUTOFF : passer sur IDLE (N2 ≥ 10 %)', null]); }
  else if (ACK === 'h125') { if (SYS.fuelSO !== 'OPEN') r.push(['Robinet carburant fermé', null]); if (!SYS.start1) r.push(['Démarreur non engagé', null]); }
  else if (ACK === 'r44') { if (SYS.mix !== 'RICH') r.push(['Mélange sur RICH', null]); if (SYS.ign !== 'START') r.push(['Clé sur START', null]); }
  } catch (e) {} return r; }
function state(i){ var n2 = (S.n2 && S.n2[i]) || 0, now = performance.now(), h = H[i]; if (!h || now - h.t > 2500) { H[i] = h = { t: now, v: n2, d: h ? (n2 - h.v) / ((now - h.t) / 1000) : 0 }; } return { n2: n2, rate: h.d || 0 }; }
function hint(m){ try { if (!m || !m.it) return ''; var i = engIdx(m.it[0]); if (i < 0 || (S.eng && S.eng[i])) return ''; var s = state(i), r = missing(i), txt;
  if (s.rate > 0.0005 && !r.length) txt = 'démarrage en cours : N2 ' + Math.round(s.n2 * 100) + ' % · ≈ ' + Math.max(1, Math.round((1 - s.n2) / s.rate)) + ' s (appuyer pour accélérer le temps)';
  else if (r.length) txt = 'bloqué : ' + r.map(function(x){ return x[0]; }).join(' · ') + (r.some(function(x){ return x[1]; }) ? ' (appuyer pour corriger)' : '');
  else txt = 'N2 ' + Math.round(s.n2 * 100) + ' % · en attente';
  return '<small class="ps-wait" style="display:block;font:600 12px Inter,sans-serif;text-transform:none;letter-spacing:0;color:' + (r.length ? '#fca5a5' : '#fde68a') + ';margin-top:2px">' + txt + '</small>'; } catch (e) { return ''; } }
function act(i){ var r = missing(i), fix = r.filter(function(x){ return x[1]; });
  if (fix.length) { fix.forEach(function(x){ try { x[1](); } catch (e) {} }); try { ovhSync(); pedSync(); } catch (e) {} try { flash('Corrigé : ' + fix.map(function(x){ return x[0]; }).join(' · '), 'g'); } catch (e) {} return; }
  if (r.length) { try { flash('À faire au poste : ' + r.map(function(x){ return x[0]; }).join(' · '), 'am'); } catch (e) {} return; }
  try { window.__PS_ACCEL__ = { i: i, step: GD.i }; setRate(window.DUR_ON && S.onGround && Math.abs(S.V) < 0.5 ? 16 : 4); flash('Temps accéléré jusqu\'à la stabilisation du moteur', 'g'); } catch (e) {} }
/* fin de l'accélération : moteur stabilisé, autre étape ou appareil en mouvement → retour au rythme choisi */
setInterval(function(){ var A2 = window.__PS_ACCEL__; if (!A2) return; try { if ((!A2.dur && S.eng && S.eng[A2.i]) || GD.i !== A2.step || Math.abs(S.V) > 0.5) { window.__PS_ACCEL__ = null; setRate(window.DUR_ON ? (window.RSEL || 1) : 1); } } catch (e) { window.__PS_ACCEL__ = null; } }, 500);
/* appui sur une ligne « Attendre » d'un démarrage moteur */
document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('#ckl button.it.miss'); if (!b || !b.querySelector('.ps-wait')) return; try { var it = GD.steps[+b.dataset.i].items[+b.dataset.j], i = engIdx(it[0]); if (i < 0) return; e.preventDefault(); e.stopPropagation(); act(i); } catch (er) {} }, true);
window.__PS_WAIT__ = { hint: hint, act: act, missing: missing };
})();`;
