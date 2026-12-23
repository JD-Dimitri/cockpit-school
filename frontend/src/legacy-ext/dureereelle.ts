/**
 * ATELIER : PARCOURS EN DURÉE RÉELLE (demande de l'auteur, 15/12/2026 17:43 : « le parcours atelier doit faire la même durée qu'un vol réel »).
 * Activé par défaut ; le bouton ⏱ de l'en-tête de l'atelier repasse en mode accéléré (comportement d'origine).
 * En durée réelle :
 *  - les taux de montée et de descente du parcours sont appliqués en pieds par MINUTE (et non plus par seconde), l'accélération est réaliste ;
 *  - chaque phase au sol reçoit sa durée habituelle en exploitation [ESTIMÉ], répartie sur les séquences de la phase ;
 *  - la croisière dure le temps du trajet : distance orthodromique entre les aéroports du dossier (départ → arrivée) / vitesse sol
 *    de croisière de l'appareil [CALCULÉ], moins la montée et la descente.
 * Un bandeau affiche le temps écoulé, le temps restant estimé et l'heure d'arrivée prévue (horloge de l'appareil, Europe/Paris).
 */
export const DUREE_EXT = String.raw`(function(){
  if (window.__PS_RT__) return;
  var on = true; try { if (localStorage.getItem('ps-rt') === '0') on = false; } catch (e) {}
  var RT = window.__PS_RT__ = { on: on, err: '', plan: null };
  /* minutes par phase au sol [ESTIMÉ] ; null = durée fixée par la physique (montée, descente, approche) */
  var PH = { fw: { 'Préparation': 30, 'Au sol, à pied': 12, 'Cockpit': 15, 'Cabine': 25, 'Cockpit (suite)': 6, 'Mise en route': 4, 'Roulage': 12, 'Décollage': 1, 'Atterrissage': 1.5, 'Roulage (arrivée)': 8, 'Parking': 12, 'Fin': 1 },
             light: { 'Préparation': 20, 'Au sol, à pied': 15, 'Cockpit': 8, 'Cabine': 3, 'Cockpit (suite)': 3, 'Mise en route': 3, 'Roulage': 6, 'Décollage': 1, 'Atterrissage': 1, 'Roulage (arrivée)': 4, 'Parking': 5, 'Fin': 1 },
             rw: { 'Préparation': 20, 'Au sol, à pied': 12, 'Cockpit': 8, 'Cabine': 3, 'Cockpit (suite)': 3, 'Mise en route': 4, 'Roulage': 2, 'Décollage': 1, 'Atterrissage': 1, 'Roulage (arrivée)': 2, 'Parking': 5, 'Fin': 1 } };
  /* vitesse sol de croisière en nœuds et temps montée + descente en minutes [ESTIMÉ] */
  var GS = { a320: [450, 45], a350: [490, 50], a330: [470, 50], b777: [490, 50], b737: [450, 45], c172: [110, 12], s76: [145, 8], h125: [120, 6], r44: [100, 6], rafale: [480, 12] };
  function ac(){ var x = document.querySelector('#sysat [data-acsel]'); return x && x.value || 'a320'; }
  function kind(k){ return /^(s76|h125|r44)$/.test(k) ? 'rw' : /^(c172)$/.test(k) ? 'light' : 'fw'; }
  var FB = { FMEE: { lat: -20.8871, lon: 55.5103 }, LFPN: { lat: 48.7519, lon: 2.1062 }, LFMN: { lat: 43.6584, lon: 7.2159 }, LFLL: { lat: 45.7256, lon: 5.0811 }, LFBO: { lat: 43.6291, lon: 1.3638 } };   /* repli si l'aéroport n'est pas dans la base [RÉFÉRENCÉ] */
  function apt(c){ if (FB[c]) return FB[c]; try { if (typeof APTS !== 'undefined' && APTS[c] && APTS[c].lat != null) return APTS[c]; } catch (e) {} return null; }
  function nm(a, b){ var r = Math.PI / 180, d = Math.acos(Math.min(1, Math.sin(a.lat * r) * Math.sin(b.lat * r) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r))); return d * 3440.065; }
  function crew(){ try { if (window.__PS_CREW__) return window.__PS_CREW__() || {}; } catch (e) {} return {}; }
  function cruiseMin(k){ var g = GS[k] || GS.a320, c = crew(), A = apt(c.dep), B = apt(c.arr); if (!A || !B) return { min: k === 'c172' ? 45 : 60, dist: null, est: true };
    var d = nm(A, B); return { min: Math.max(5, Math.round(d / g[0] * 60 - g[1])), dist: Math.round(d), est: false }; }
  /* plan : durée (s) de chaque séquence du parcours */
  function build(T){ var k = ac(), K = PH[kind(k)], cr = cruiseMin(k), ph = '', groups = {}, cruiseIdx = -1;
    T.st.forEach(function(st, i){ if (st.ph) ph = st.ph; st._rph = ph; if (!st.c) { (groups[ph] = groups[ph] || []).push(i); if (/Croisière/.test(ph) && cruiseIdx < 0) cruiseIdx = i; } });
    var dur = {}, total = 0;
    Object.keys(groups).forEach(function(p){ var ids = groups[p], m = K[p]; if (m == null) return; var w = ids.reduce(function(a, i){ return a + (T.st[i].d || 2.6); }, 0); ids.forEach(function(i){ dur[i] = Math.max(T.st[i].d || 2.6, m * 60 * (T.st[i].d || 2.6) / w); }); total += m; });
    if (cruiseIdx >= 0) dur[cruiseIdx] = cr.min * 60;
    var g = GS[k] || GS.a320; total += cr.min + g[1];
    return { k: k, dur: dur, cr: cr, totalMin: Math.round(total), t0: performance.now() }; }
  RT.dur = function(st, T, i){ try { if (!RT.plan || RT.plan.T !== T) { RT.plan = build(T); RT.plan.T = T; } var d = RT.plan.dur[i]; return d != null ? d : (st.d || 2.6); } catch (e) { RT.err = String(e && e.message || e); return st.d || 2.6; } };
  RT.build = build; RT.cruiseMin = cruiseMin;
  /* ---------- bouton et bandeau ---------- */
  var css = document.createElement('style');
  css.textContent = '#sysat [data-rt].on{border-color:#e8322a;color:#ffc4bd}#sysat .rtb{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;padding:6px 10px;border:1px solid #3a352c;border-radius:8px;background:#121315;font:12px "JetBrains Mono",monospace;color:#cfd6dd}#sysat .rtb b{color:#7dffb0}#sysat .rtb i{font-style:normal;color:#9aa4ae;font-family:Inter,sans-serif;font-size:11px}';
  document.head.appendChild(css);
  function hms(s){ s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ' h ' : '') + String(m).padStart(2, '0') + ' min ' + String(x).padStart(2, '0') + ' s'; }
  function tick(){ try { var a = document.getElementById('sysat'); if (!a || a.hidden) return; var hd = a.querySelector('header'); if (hd && !hd.querySelector('[data-rt]')) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-rt', ''); b.title = 'Durée réelle du parcours (comme un vol réel) / mode accéléré'; b.onclick = function(){ RT.on = !RT.on; try { localStorage.setItem('ps-rt', RT.on ? '1' : '0'); } catch (e) {} RT.plan = null; tick(); }; var ref = hd.querySelector('[data-scan]') || hd.querySelector('[data-ckl]'); if (ref) ref.before(b); else hd.appendChild(b); }
      var bt = hd && hd.querySelector('[data-rt]'); if (bt) { bt.textContent = RT.on ? '⏱ Durée réelle' : '⏩ Accéléré'; bt.classList.toggle('on', RT.on); }
      var t = window.SYSAT && SYSAT._t, T = t && t.TOUR, tour = a.querySelector('.tour'), bar = a.querySelector('.rtb');
      if (!T || !tour || tour.hidden) { if (bar) bar.remove(); return; }
      if (!bar) { bar = document.createElement('div'); bar.className = 'rtb'; tour.before(bar); }
      if (!RT.on) { bar.innerHTML = '<span>⏩ Mode accéléré : le parcours dure quelques minutes.</span><i>Touchez « ⏩ Accéléré » pour revenir à la durée d\'un vol réel.</i>'; return; }
      if (!RT.plan || RT.plan.T !== T) { RT.plan = build(T); RT.plan.T = T; }
      var P = RT.plan, el = (performance.now() - P.t0) / 1000, c = crew(), rest = 0, ti = t.TI; for (var i = ti; i < T.st.length; i++) { var d = P.dur[i]; if (d != null) rest += i === ti ? Math.max(0, d - (performance.now() - (T.st[i].t0 || performance.now())) / 1000) : d; }
      var now = new Date(), eta = new Date(now.getTime() + rest * 1000), fmt = function(x){ try { return x.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }); } catch (e) { return x.toTimeString().slice(0, 5); } };
      bar.innerHTML = '<span>⏱ Durée réelle</span><span>' + (c.dep || '') + (c.arr ? ' → ' + c.arr : '') + (P.cr.dist ? ' · ' + P.cr.dist.toLocaleString('fr-FR') + ' NM' : '') + '</span><span>croisière <b>' + hms(P.cr.min * 60) + '</b> ' + (P.cr.est ? '[ESTIMÉ]' : '[CALCULÉ]') + '</span><span>écoulé <b>' + hms(el) + '</b></span><span>reste ≈ <b>' + hms(rest) + '</b></span><span>fin prévue <b>' + fmt(eta) + '</b> (Paris)</span><i>Durées au sol [ESTIMÉ] ; montée et descente aux taux réels.</i>';
    } catch (e) { RT.err = String(e && e.message || e); } }
  setInterval(tick, 1000); RT.tick = tick;
})();`;
