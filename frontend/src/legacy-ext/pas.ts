/** PAS — chaque bruit de pas vient d'un pied qui se pose (auteur, 24/12/2026 19:18 : « les pas des personnages doivent être synchronisés avec la
 *  cadence audio des pas »).
 *
 *  Cause : les sons étaient programmés d'avance avec une cadence tirée au hasard (embarquement.ts, narration.ts) ou déduite de la distance
 *  (moteur), sans rapport avec l'animation ; et l'animation de marche tournait à vitesse fixe, quelle que soit la vitesse de déplacement.
 *   1. allure : l'animation de marche est jouée à la vitesse exacte du déplacement (vitesse propre du geste mesurée sur le squelette) ;
 *   2. frame : l'instant où le talon touche le sol est mesuré une fois par animation ; quand la lecture le franchit, le son part. Dans
 *      un escalier ou une échelle, c'est le pied posé sur la marche (acces.ts) qui le déclenche ;
 *   3. le volume et le côté dépendent de la place de la personne par rapport à la caméra ; la matière (béton, métal, moquette) du sol où elle est ;
 *   4. valise à roulettes : le roulement s'entend tant qu'une valise tirée avance. */
export const PAS_EXT = String.raw`(function(){
if (window.__PS_PAS__ || typeof THREE === 'undefined') return;
var T = THREE, PS = window.__PS_PAS__ = { err: '', n: 0, log: null, dernier: -1e9, vu: function(){ return performance.now() - PS.dernier < 900; }, allure: allure, frame: frame, mesure: mesure };
var MES = {}, v0 = new T.Vector3(), v1 = new T.Vector3(), rec = [];
/* geste de marche : vitesse propre (m/s, taille 1) et instants de pose du talon, mesurés sur 60 images de l'animation */
function mesure(h, cl){ var k = h.sexe + cl.uuid; if (MES[k]) return MES[k]; var B = {}, sv = []; h.obj.traverse(function(o){ if (o.isBone) { B[o.name] = o; sv.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); } }); if (!B.foot_l || !B.foot_r) return null;
  var N = 60, mx = new T.AnimationMixer(h.obj), ac = mx.clipAction(cl), D = cl.duration, Q = { l: [], r: [] }, i; ac.play(); h.obj.updateMatrixWorld(true);
  for (i = 0; i < N; i++) { mx.setTime(D * i / N); h.obj.updateMatrixWorld(true); ['l', 'r'].forEach(function(s){ var p = h.obj.worldToLocal(B['foot_' + s].getWorldPosition(new T.Vector3())); Q[s].push([p.y, p.z]); }); }
  mx.stopAllAction(); mx.uncacheClip(cl); sv.forEach(function(q){ q[0].position.copy(q[1]); q[0].quaternion.copy(q[2]); q[0].scale.copy(q[3]); }); h.obj.updateMatrixWorld(true);
  var vs = [], C = {}; ['l', 'r'].forEach(function(s){ var L = Q[s], ys = L.map(function(p){ return p[0]; }), lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), am = 0, j; for (i = 0; i < N; i++) if (L[i][1] > L[am][1]) am = i;   /* pied le plus en avant */
    for (j = 0; j < N / 3; j++) if (L[(am + j) % N][0] < lo + 0.22 * (hi - lo)) break; C[s] = ((am + j) % N) / N * D; for (i = 0; i < N; i++) { var a = L[i], b = L[(i + 1) % N]; if (a[0] < lo + 0.25 * (hi - lo) && b[0] < lo + 0.25 * (hi - lo) && a[1] > b[1]) vs.push((a[1] - b[1]) * N / D); } });
  vs.sort(function(a, b){ return a - b; }); return MES[k] = { v: vs.length ? vs[Math.floor(vs.length / 2)] : 1.3, c: C, d: D }; }
function marche(h){ return /Walk/.test(h.clip || ''); }
/* 1. vitesse du geste = vitesse du déplacement (avancer, reculer, ralentir, courir) */
function allure(h, now){ try { var g = h.obj.parent; if (!g || h.acc) { h.pv = null; return; } g.updateMatrix(); v0.copy(h.obj.position).applyMatrix4(g.matrix); var q = h.pv; if (!q || q.g !== g.parent) { h.pv = { g: g.parent, p: v0.clone(), t: now, v: null, s: 1 }; return; }
  var dt = (now - q.t) / 1000; if (dt < 0.004) return; v1.copy(v0).sub(q.p); q.p.copy(v0); q.t = now; var d = Math.hypot(v1.x, v1.z), v = d / dt; if (v > 6) return; q.v = q.v == null ? Math.min(v, 1.4) : q.v + (v - q.v) * (1 - Math.exp(-dt * 9));
  if (d > 1e-4) { var y = g.rotation.y + h.obj.rotation.y; q.s = v1.x * Math.sin(y) + v1.z * Math.cos(y) < -0.35 * d ? -1 : 1; } if (!marche(h)) return;
  var a = h.action && h.action(); if (!a) return; var M = mesure(h, a.getClip()); if (!M) return; var ts = (h.mixer.timeScale || 1); /* 29/12/2026 19:38 (auteur : « un pied se lève et se pose plus loin sans alterner avec l'autre jambe »). CAUSE : le geste avançait avec les images (un dixième de seconde au plus par image), le corps avec le temps réel. Quand l'image est lente, le corps glissait et une seule jambe avait le temps de bouger.
     Le pas suit maintenant la DISTANCE parcourue : un mètre fait toujours le même nombre de pas, à toute cadence. */ a.timeScale = 0; if (h.pasA !== a) { h.pasA = a; q.r = 0; } q.r = (q.r || 0) + d; var pr = Math.min(q.r, M.v * h.obj.scale.y * M.d * 0.45); q.r = 0; a.time = ((a.time + q.s * pr / (M.v * h.obj.scale.y)) % M.d + M.d) % M.d; } catch (e) { PS.err = String(e && e.stack || e); } }
/* 2. pose du pied → son */
function frame(h, now){ try { var g = h.obj.parent; if (!g) return; if (h.sac && !h.sac.b.userData.porte && h.pv && h.pv.v > 0.15) roule(h);
  if (h.acc && h.acc.F) { var f = h.acc.F; PS.dernier = now; if (h.pasI != null && f.i !== h.pasI) son(h, f.i % 2 ? 'l' : 'r', 'met', now); h.pasI = f.i; h.pt = null; return; } h.pasI = null;
  var a = marche(h) && h.action && h.action(); if (!a) { h.pt = null; return; } var M = mesure(h, a.getClip()); if (!M) return; if (h.pv && h.pv.v > 0.25) PS.dernier = now; var t = ((a.time % M.d) + M.d) % M.d, p = h.pt; h.pt = { a: a, t: t }; if (!p || p.a !== a || !(h.pv && h.pv.v > 0.12)) return;
  ['l', 'r'].forEach(function(s){ var c = M.c[s], x = !(h.pv && h.pv.s < 0) ? (p.t <= t ? c > p.t && c <= t : c > p.t || c <= t) : (t <= p.t ? c >= t && c < p.t : c >= t || c < p.t); if (x && Math.abs(t - p.t) > 1e-6) son(h, s, sol(h), now); }); } catch (e) { PS.err = String(e && e.stack || e); } }
function sol(h){ for (var o = h.obj.parent; o; o = o.parent) { if (o.name === 'ps-passerelle') return 'met'; if (typeof CABIN !== 'undefined' && o === CABIN.G) return 'cpt'; } return 'tar'; }
function place(h){ h.obj.getWorldPosition(v0); camera.getWorldPosition(v1); var d = v0.distanceTo(v1); v0.project(camera); return { d: d, pan: v0.z > 1 ? 0 : Math.max(-0.9, Math.min(0.9, v0.x * 0.7)) }; }
function son(h, s, surf, now){ PS.n++; if (PS.log) PS.log.push({ h: h, s: s, t: now, surf: surf }); var E = window.__PS_EMB__, c = window.SND && SND.ctx; if (!E || !E.pas || !c || c.state !== 'running' || SND.on === false) return; var q = place(h); if (q.d > 45) return;
  rec = rec.filter(function(t){ return now - t < 250; }); if (rec.length > 5) return; rec.push(now); var f = h.sexe === 'f', gr = h.obj.userData.graine || 0.5; E.pas(c, c.currentTime + 0.002, (surf === 'cpt' ? 0.07 : surf === 'met' ? 0.2 : 0.15) / (1 + q.d * 0.22), q.pan, { heavy: f ? 0.25 : 0.55 + gr * 0.35, heel: surf !== 'cpt' && f && gr > 0.4 }, true); }
/* 4. roulettes */
var RL = null; function roule(h){ var q = place(h), v = Math.min(1, h.pv.v / 1.3) / (1 + q.d * 0.25); PS.rv = Math.max(PS.rv || 0, v); PS.rp = q.pan; }
setInterval(function(){ try { var c = window.SND && SND.ctx, E = window.__PS_EMB__, v = PS.rv || 0; PS.rv = 0; if (!c || c.state !== 'running' || !E || !E.sortie) return; if (!RL) { if (!v) return; var n = Math.floor(c.sampleRate * 1.5), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.55 + 0.45 * Math.sin(i / c.sampleRate * 2 * Math.PI * 14));
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(E.sortie()); s.start(); RL = g; } RL.gain.setTargetAtTime(SND.on === false ? 0 : v * 0.05, c.currentTime, 0.08); } catch (e) { PS.err = String(e); } }, 120);
})();`;
