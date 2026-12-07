/** Sons d'ambiance manquants (demande de l'auteur du 06/12/2026 20:56 : « On implémente tous les sons environnants »).
 *  Le moteur avait déjà : réacteurs, APU, aérodynamique, sol, météo, poste, brouhaha passagers, aéroport, GPU, avion lointain,
 *  oiseaux, carillons, portes, ceintures, essuie-glaces ; embarquement.ts et passerelle.ts ajoutent les pas, les valises à
 *  roulettes et le moteur de la passerelle. Ajouts ici, au poste de stationnement (au sol, arrêté, moteurs coupés) :
 *   - véhicules de piste : camion avitailleur (moteur diesel au ralenti + pompe) pendant les étapes carburant / préparation,
 *     tapis à bagages (cliquetis de chaîne et chocs de valises), tracteur (diesel) et bip de recul ;
 *   - annonces de l'aérogare : carillon à trois notes suivi d'une voix lointaine (formants), toutes les 2 à 4 minutes ;
 *   - pendant l'embarquement des passagers : coffres à bagages qui se ferment, boucles de ceinture, brouhaha plus fort.
 *  Chaque son a une source, une position (panoramique gauche-droite), une intensité et un contexte ; les sons extérieurs passent
 *  par le bus « environnement » du moteur (assourdis par le fuselage dans le poste et la cabine), les sons de cabine par le bus
 *  « poste ». Les volumes suivent le mélangeur existant (SND.vol). Jamais tous en même temps : au plus deux sources ponctuelles. */
export const AMB_EXT = String.raw`(function(){
if (window.__PS_AMB2__) return;
var T = { truck: null, next: {}, live: 0 };
function C(){ return (window.SND && SND.ready && SND.ctx) || null; }
function bus(k){ try { return SND.n[k]; } catch (e) { return null; } }
function pan(c, v, o){ var p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, v)); p.connect(o); return p; }
function nz(c, kind){ var s = c.createBufferSource(); s.buffer = SND.n.buf[kind || 'pink']; s.loop = true; return s; }
function parked(){ try { return MI && S.onGround && Math.abs(S.V) < 0.5 && !(S.eng && (S.eng[0] || S.eng[1])); } catch (e) { return false; } }
function stepTxt(){ try { var s = GD && GD.on && GD.steps && GD.steps[GD.i]; return s ? (s.ph || '') + ' ' + (s.t || '') : ''; } catch (e) { return ''; } }
/* camion avitailleur : diesel au ralenti (dents de scie filtrées, modulation) + pompe (bruit filtré aigu) */
function truck(on){ var c = C(), o = bus('env'); if (!c || !o) return; if (on && !T.truck) { var t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 3); var p = pan(c, 0.55, o); g.connect(p);
    var e = c.createOscillator(); e.type = 'sawtooth'; e.frequency.value = 34; var ef = c.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 180; var lfo = c.createOscillator(); lfo.frequency.value = 7.5; var lg = c.createGain(); lg.gain.value = 0.25; var eg = c.createGain(); eg.gain.value = 0.7; lfo.connect(lg); lg.connect(eg.gain); e.connect(ef); ef.connect(eg); eg.connect(g);
    var pm = nz(c, 'white'), pf = c.createBiquadFilter(); pf.type = 'bandpass'; pf.frequency.value = 1900; pf.Q.value = 3; var pg = c.createGain(); pg.gain.value = 0.12; pm.connect(pf); pf.connect(pg); pg.connect(g);
    e.start(); lfo.start(); pm.start(); T.truck = { g: g, s: [e, lfo, pm] }; }
  else if (!on && T.truck) { var h = T.truck; T.truck = null; h.g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 2.5); setTimeout(function(){ h.s.forEach(function(x){ try { x.stop(); } catch (er) {} }); }, 2800); } }
/* tapis à bagages : chaîne qui cliquette + chocs de valises */
function belt(){ var c = C(), o = bus('env'); if (!c || !o) return; var t = c.currentTime, p = pan(c, -0.4 + Math.random() * 0.3, o), d = 6 + Math.random() * 4;
  for (var i = 0; i < d * 9; i++) { var tt = t + i / 9 + Math.random() * 0.02, s = c.createBufferSource(); s.buffer = SND.n.buf.white; var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400 + Math.random() * 600; f.Q.value = 8; var g = c.createGain(); g.gain.setValueAtTime(0.05, tt); g.gain.exponentialRampToValueAtTime(0.0005, tt + 0.04); s.connect(f); f.connect(g); g.connect(p); s.start(tt, Math.random()); s.stop(tt + 0.05); }
  for (var j = 0; j < 4; j++) thump(c, t + 0.8 + j * (1.2 + Math.random()), p, 0.25, 70); }
function thump(c, t, o, v, fr){ var k = c.createOscillator(), g = c.createGain(); k.frequency.setValueAtTime(fr || 90, t); k.frequency.exponentialRampToValueAtTime(40, t + 0.12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); k.connect(g); g.connect(o); k.start(t); k.stop(t + 0.2);
  var s = c.createBufferSource(); s.buffer = SND.n.buf.pink; var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; var g2 = c.createGain(); g2.gain.setValueAtTime(v * 0.6, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.1); s.connect(f); f.connect(g2); g2.connect(o); s.start(t, Math.random()); s.stop(t + 0.12); }
/* bip de recul (1 kHz, 0,5 s / 0,5 s) d'un tracteur ou d'un camion qui manœuvre */
function beeper(){ var c = C(), o = bus('env'); if (!c || !o) return; var t = c.currentTime, p = pan(c, Math.random() * 1.6 - 0.8, o);
  for (var i = 0; i < 6; i++) { var a = c.createOscillator(), g = c.createGain(); a.type = 'square'; a.frequency.value = 1050; var tt = t + i; g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.03, tt + 0.02); g.gain.setValueAtTime(0.03, tt + 0.45); g.gain.linearRampToValueAtTime(0.0001, tt + 0.5); a.connect(g); g.connect(p); a.start(tt); a.stop(tt + 0.52); } }
/* annonce de l'aérogare : carillon (do-mi-sol) puis « voix » lointaine (bruit modulé par trois formants qui changent) */
function pa(){ var c = C(), o = bus('env'); if (!c || !o) return; var t = c.currentTime, p = pan(c, -0.7, o);
  [523.25, 659.25, 783.99].forEach(function(f, i){ var a = c.createOscillator(), g = c.createGain(); a.type = 'sine'; a.frequency.value = f; var tt = t + i * 0.55; g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.07, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.001, tt + 1.4); a.connect(g); g.connect(p); a.start(tt); a.stop(tt + 1.5); });
  var s = nz(c, 'pink'), env = c.createGain(), d = 5 + Math.random() * 3, t0 = t + 1.8; env.gain.setValueAtTime(0.0001, t0); for (var k = 0; k < d * 6; k++) env.gain.setValueAtTime(Math.random() < 0.82 ? 0.05 + Math.random() * 0.05 : 0.002, t0 + k / 6); env.gain.setValueAtTime(0.0001, t0 + d);
  var rv = c.createBiquadFilter(); rv.type = 'lowpass'; rv.frequency.value = 2600; env.connect(rv); rv.connect(p);
  [[700, 1200], [1150, 1700], [2400, 2900]].forEach(function(r){ var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 7; for (var k2 = 0; k2 < d * 4; k2++) f.frequency.setValueAtTime(r[0] + Math.random() * (r[1] - r[0]), t0 + k2 / 4); s.connect(f); f.connect(env); });
  s.start(t0); s.stop(t0 + d + 0.1); }
/* cabine pendant l'embarquement : coffre qui se ferme (choc + loquet), boucle de ceinture */
function bin(){ var c = C(), o = bus('ck'); if (!c || !o) return; var t = c.currentTime, p = pan(c, Math.random() * 1.4 - 0.7, o); thump(c, t, p, 0.18, 120); var s = c.createBufferSource(); s.buffer = SND.n.buf.white; var f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000; var g = c.createGain(); g.gain.setValueAtTime(0.06, t + 0.09); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.13); s.connect(f); f.connect(g); g.connect(p); s.start(t + 0.09, Math.random()); s.stop(t + 0.14); }
function buckle(){ var c = C(), o = bus('ck'); if (!c || !o) return; var t = c.currentTime, p = pan(c, Math.random() * 1.4 - 0.7, o); [0, 0.07].forEach(function(dt, i){ var s = c.createBufferSource(); s.buffer = SND.n.buf.white; var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = i ? 3400 : 2600; f.Q.value = 6; var g = c.createGain(); g.gain.setValueAtTime(0.05, t + dt); g.gain.exponentialRampToValueAtTime(0.0005, t + dt + 0.03); s.connect(f); f.connect(g); g.connect(p); s.start(t + dt, Math.random()); s.stop(t + dt + 0.04); }); }
function due(k, min, max){ var n = performance.now(); if (!T.next[k]) T.next[k] = n + (min + Math.random() * (max - min)) * 1000; if (n < T.next[k]) return false; T.next[k] = n + (min + Math.random() * (max - min)) * 1000; return true; }
setInterval(function(){ try { if (!C() || (typeof paused !== 'undefined' && paused) || !MI) { truck(false); return; }
    var pk = parked(), st = stepTxt(), boarding = !!(window.__PS_EMB__ && __PS_EMB__.E.run && __PS_EMB__.E.run.k === 'pax');
    T.ctx = pk ? (boarding ? 'embarquement' : 'poste') : 'aucun';
    truck(pk && /Préparation|carburant|Alimentation|Au sol|Tour avion|Cabine|Monter à bord/i.test(st) && !/Mise en route|Roulage/i.test(st));
    if (!pk) return;
    if (due('belt', 40, 90)) belt();
    if (due('beep', 50, 120)) beeper();
    if (due('pa', 120, 240)) pa();
    if (boarding) { if (due('bin', 2.5, 6)) bin(); if (due('buckle', 1.5, 4)) buckle(); }
  } catch (e) {} }, 1000);
window.__PS_AMB2__ = { T: T, belt: belt, beeper: beeper, pa: pa, bin: bin, buckle: buckle, truck: truck };
})();`;
