/**
 * COMPORTEMENT DE L'AVION DANS LES SITUATIONS GRAVES (auteur, 26/12/2026 07:14 : tempête, cumulonimbus, cisaillement, pilote automatique coupé, fumée, feu moteur :
 * « l'avion restait stable avec uniquement des STALL STALL sans réelles déstabilisations / décrochage »).
 *
 * CAUSE RACINE (mesurée : 50 s de tempête et de pannes, roulis 0,0°, altitude à 27 ft près) :
 *  - le moteur de vol fait entrer les rafales dans la portance seulement : jamais de couple de roulis, de tangage ni de lacet ;
 *  - l'orage choisi n'agissait plus au-dessus de 20 000 ft, et la micro-rafale n'existait que sous 1 500 ft ;
 *  - le « décrochage » n'était qu'une alarme et 4°/s de nez bas, aussitôt compensés par la loi de pilotage.
 * Ici, par-dessus le moteur (aucune de ses lignes n'est changée) :
 *  1. niveau S (0 à 1,15) tiré de la météo réellement présente là où vole l'appareil (genre, altitude, cellule radar, incidents) ;
 *  2. rafales asymétriques : roulis, tangage et lacet (processus de Markov), plus fortes sur un appareil léger ;
 *  3. cisaillements en altitude : perte de vent de face, rabattant ou ascendance, embardée ;
 *  4. décrochage vrai : tremblement, abattée, aile qui tombe, perte d'altitude, sortie seulement quand l'incidence est réduite ;
 *  5. panne d'un moteur : lacet et roulis vers le moteur arrêté ;
 *  6. pilote automatique débrayé au-delà de ses limites, loi alternée quand grêle et pluie faussent les vitesses ;
 *  7. copilote : si l'élève ne corrige pas, il annonce, prend les commandes, applique la sortie de décrochage ou de position inusuelle, puis les rend.
 * Par temps calme et sans panne, S = 0 et rien ne change. Amplitudes [ESTIMÉ], pédagogiques ; principe des manœuvres : guide public de prévention et de récupération des
 * pertes de contrôle (FAA AC 120-111, AUPRTA) ; ce n'est pas un modèle certifié.
 * État : window.__PS_DEST__.
 */
export const DESTABILISE_EXT = String.raw`(function(){
if (window.__PS_DEST__ || typeof fwStep !== 'function' || typeof GUST === 'undefined') return;
var D = window.__PS_DEST__ = { on: true, s: 0, but: 0, k: [], p: 0, q: 0, r: 0, ev: null, evN: 0, dec: null, decN: 0, asy: null, ass: null, vib: 0, g: 1, gx: 0, log: [], err: '', max: { ph: 0, th: 0 } };
var R2 = Math.PI / 180, cl = function(x, a, b){ return Math.max(a, Math.min(b, x)); }, rn = function(){ return typeof rndN === 'function' ? rndN() : (Math.random() + Math.random() + Math.random() - 1.5) * 1.6; };
function note(t){ D.log.push([Math.round(performance.now() / 100) / 10, t]); if (D.log.length > 60) D.log.shift(); }
function dit(t, c){ try { flash(t, c || 'red'); } catch (e) {} note(t); }
function avion(){ return A.kind === 'fw'; }
/* sensibilité : appareil léger, aile courte = secoué plus fort */
var SENS = { c172: 1.55, r44: 1.5, h125: 1.35, s76: 1.1, lj60: 1.15, rafale: 0.8, a320: 1, a330: 0.82, a350: 0.8, b777: 0.76 };
function sens(){ return SENS[ACK] || 1; }
/* ---------- 1. niveau ---------- */
var FORCE = { ouragan: 1.1, tempete: 1, grele: 0.88, orage: 0.78, tcu: 0.72, lent: 0.55, cat: 0.52, sillage: 0.5, meca: 0.4, vent: 0.3, therm: 0.26, cu: 0.16, givrage: 0.12, neige: 0.12, pluie: 0.10, ns: 0.10, nuageux: 0.05 };
D.FORCE = FORCE;
var BASSE = { vent: 4000, meca: 3000, therm: 8000, sillage: 3000, cu: 8000 };
function agl(){ return (S.alt - elevAt(S.lat, S.lon)) / FT; }
function lire(){ var b = 0, K = []; try { if (MI && !S.onGround && !(typeof crashed !== 'undefined' && crashed)) { var h = agl(), alt = S.alt / FT, z = window.__PS_METAT__ ? __PS_METAT__(S.lat, S.lon) : null, TOP = (window.__PS_WXMOD__ && __PS_WXMOD__.TOP) || {}, n = 0, I = (z && z.incidents) || {};
      (z && z.here ? z.kinds : []).forEach(function(k){ var f = FORCE[k]; if (!f || K.indexOf(k) >= 0) return; if (BASSE[k] ? h > BASSE[k] : k === 'cat' ? alt < 26000 || alt > 42000 : h > (TOP[k] || 40000)) return; K.push(k); if (f > 0.35) n++; b = Math.max(b, f); });
      if (n > 1) b += 0.05 * (n - 1); var c = (typeof WXR !== 'undefined' && WXR.turb) || 0; if (c > 0.12) { b = Math.max(b, c * 0.92); if (!K.length) K.push('cellule'); }
      var on = window.__PS_INC__ ? __PS_INC__.on : {}; if (on.turb && b > 0.05) b = Math.max(0.78, b + 0.12); if ((I.ws || on.ws) && b > 0.3) { b += 0.05; K.push('ws'); }
      var fin = window.__PS_FONDU__; if (fin != null) b *= fin; b = Math.min(1.15, b) * cl((h - 15) / 450, 0.12, 1); } } catch (e) { D.err = String(e && e.message || e); } D.but = b; D.k = K; }
/* ---------- 2. rafales au centre de gravité au-dessus de 20 000 ft (le moteur météo s'arrête là) + évènements ---------- */
var _gs = gustStep; gustStep = window.gustStep = function(dt){ if (D.lw != null && Math.abs(GUST.w - D.lw) < 1e-6 && Math.abs(GUST.u - D.lu) < 1e-6) { GUST.w = D.bw; GUST.u = D.bu; } _gs.apply(this, arguments); if (!D.on || !MI || S.onGround) { D.lw = null; return; } D.bw = GUST.w; D.bu = GUST.u; var w = 0, u = 0, V = Math.max(S.V, 30), a = Math.exp(-dt / Math.max(1, 300 / V)), k = Math.sqrt(1 - a * a);
  D.hw = (D.hw || 0) * a + D.s * 5.5 * k * rn(); D.hu = (D.hu || 0) * a + D.s * 4 * k * rn(); if (S.alt / FT > 15000 && D.s > 0.05) { w += D.hw; u += D.hu; }
  var e = D.ev; if (e) { e.t += dt; var x = e.t / e.d; if (x >= 1) { D.ev = null; } else if (e.k === 'cis') { if (x < 0.25) u += e.a * 0.45 * Math.sin(Math.PI * x / 0.25); else { var y = Math.sin(Math.PI * (x - 0.25) / 0.75); u -= e.a * y; w -= e.a * 0.33 * y; } } else w += e.a * Math.sin(Math.PI * x); }
  GUST.w += w; GUST.u += u; if (avion()) { var lw = 0.15 * V, lu = 0.28 * V; GUST.w = cl(GUST.w, -lw, lw); GUST.u = cl(GUST.u, -lu, lu); } /* incidence de rafale bornée à ≈ 8,5° : au-delà, le modèle à une seule aile n'a plus de sens */ D.lw = GUST.w; D.lu = GUST.u; };
function evenement(dt){ if (D.ev || D.s < 0.55 || S.onGround) return; var conv = D.k.some(function(k){ return /tempete|orage|grele|tcu|ouragan|cellule|ws/.test(k); }), h = agl(); if (h < 500) return; D.att = (D.att == null ? 6 : D.att) - dt; if (D.att > 0) return; D.att = (D.k.indexOf('ws') >= 0 ? 16 : 24) + Math.random() * 20; D.evN++;
  var cis = conv && Math.random() < 0.6, sg = Math.random() < 0.5 ? -1 : 1, am = cl(h / 2500, 0.35, 1); if (cis) { D.ev = { k: 'cis', t: 0, d: 10 + Math.random() * 5, a: (7 + 15 * D.s * D.s) * am * (avion() && ACK !== 'c172' ? 1 : 0.5) }; dit('CISAILLEMENT DE VENT : la vitesse chute, l\'avion s\'enfonce — ailes à plat, poussée, assiette tenue'); D.evt = 'cis'; }
  else { D.ev = { k: 'pompe', t: 0, d: 5 + Math.random() * 4, a: (Math.random() < 0.6 ? -1 : 1) * (8 + 6 * D.s) * am * (avion() && ACK !== 'c172' ? 1 : 0.5) }; if (D.s > 0.7) dit(D.ev.a < 0 ? 'FORT RABATTANT : l\'avion s\'enfonce brusquement' : 'FORTE ASCENDANCE : l\'avion est soulevé', 'am'); D.evt = 'pompe'; }
  D.emb = { t: 0, a: sg * (13 + 13 * D.s) * sens() * cl(h / 1500, 0.3, 1) }; D.tEvt = performance.now(); }
/* ---------- 4. décrochage ---------- */
function crit(){ var a = A, fl = a.flaps ? a.flaps[S.flap] : { a: 0, b: 0 }, ice = typeof ICE !== 'undefined' ? ICE.a : 0, m = (a.CLmax + fl.b) * (1 - 0.22 * ice); return cl((m - a.CL0 - fl.a) / a.CLa, 0.12, 0.45); }
function decroche(dt){ var d = D.dec, al = S.th - S.gam; D.repos = Math.max(0, (D.repos || 0) - dt); if (S.onGround) { D.dec = null; D.tS = 0; return; } if (!d) { D.tS = S.stall ? (D.tS || 0) + dt : Math.max(0, (D.tS || 0) - 2 * dt); if (D.tS < (performance.now() && D.repos > 0 ? 1.6 : 0.7)) return;
    var mort = S.eng && !S.eng[0] && S.eng[1] ? -1 : S.eng && S.eng[0] && !S.eng[1] ? 1 : 0; d = D.dec = { t: 0, ok: 0, cote: mort || (Math.random() < 0.5 ? -1 : 1), alt0: S.alt, gros: ACK !== 'c172' && ACK !== 'rafale' }; D.decN++; D.tDec = performance.now(); if (AP.on || AP.ath) { AP.on = false; AP.ath = false; } dit('DÉCROCHAGE : le nez tombe, l\'aile ' + (d.cote < 0 ? 'gauche' : 'droite') + ' s\'enfonce — manche en avant, réduire l\'incidence d\'abord'); }
  d.t += dt; var pin = IN.pitch || 0, ac = crit(), f = cl(d.t / 1.1, 0, 1), rr = ACK === 'c172' ? 26 : ACK === 'rafale' ? 9 : 15, prof = al > ac * 0.74 || d.t < 3.2, nez = (ACK === 'c172' ? -24 : -13) * R2;
  if (prof) { S.ph += d.cote * rr * R2 * f * cl(1.25 - Math.abs(S.ph) / (70 * R2), 0, 1) * dt; if (S.th > nez) S.th -= (pin > 0.2 ? 3 : 8.5) * R2 * f * dt; if (d.t < 5) S.gam -= 0.42 * 9.81 / Math.max(S.V, 45) * f * dt; } else if (S.th < nez) S.th += 3 * R2 * dt; AP.gamHold = S.gam; D.vib = Math.max(D.vib, 1);
  d.ok = al < ac * 0.82 ? d.ok + dt : 0; if (d.ok > 1.1 && d.t > 4.4 || d.t > 25) { var pf = Math.round((d.alt0 - S.alt) / FT / 100) * 100; D.dec = null; D.tS = 0; D.repos = 14; D.finDec = performance.now(); AP.gamHold = S.gam; dit('Sortie du décrochage : ' + Math.max(0, pf) + ' ft perdus — ailes à plat, ressource souple', 'am'); } }
/* ---------- 5. moteur arrêté : lacet et roulis ---------- */
var E0 = null; function moteurMort(dt){ if (ACK === 'c172' || ACK === 'rafale' || !S.eng || S.eng.length < 2) return; var e = [!!S.eng[0], !!S.eng[1]]; if (E0 && !S.onGround && (E0[0] !== e[0] || E0[1] !== e[1]) && e[0] !== e[1]) { D.asy = { t: 0, c: e[0] ? 1 : -1 }; note('Panne moteur : embardée à ' + (e[0] ? 'droite' : 'gauche')); } E0 = e; if (e[0] === e[1]) D.asy = null; var a = D.asy; if (!a || S.onGround) return; a.t += dt; var tenu = AP.on || lawNow(A) === 'fbw' || D.ass || Math.abs(IN.yaw || 0) > 0.1 || Math.abs(IN.roll || 0) > 0.1, f = Math.max(tenu ? 0 : 0.14, Math.exp(-a.t / 2.6)) * Math.min(1, a.t / 0.5) * (0.35 + 0.65 * S.thr); S.psi += a.c * 1.9 * R2 * f * dt; S.ph += a.c * 6.5 * R2 * f * dt; }
/* ---------- 6. limites du pilote automatique et loi alternée ---------- */
function automatismes(){ if (!avion() || S.onGround) return; if (AP.on && (Math.abs(S.ph) > 45 * R2 || S.th > 25 * R2 || S.th < -13 * R2)) { AP.on = false; dit('AP OFF : attitude hors limites du pilote automatique'); D.apT = performance.now(); }
  var grave = D.s > 0.85 && D.k.some(function(k){ return /tempete|grele|ouragan/.test(k); }) && agl() > 1500 && AL(); if (grave) D.gT = (D.gT || 0) + 0.25; else if (D.s < 0.4) D.gT = 0; if (AL() && D.gT > 25 && !D.alt) { D.alt = 1; if (AP.on) { AP.on = false; D.apT = performance.now(); } dit('VITESSES DISCORDANTES (grêle et pluie forte sur les sondes) : AP OFF, loi alternée, protections perdues — assiette et poussée de référence'); } if (D.alt && D.s < 0.35) { D.alt = 0; dit('Vitesses de nouveau cohérentes : loi normale rétablie', 'am'); } }
var _ln = lawNow; lawNow = function(a){ var r = _ln.apply(this, arguments); return D.on && D.alt && r === 'fbw' && !S.onGround ? 'altn' : r; };
/* ---------- 7. copilote ---------- */
function equipier(){ return avion() && ACK !== 'rafale'; }
function qui(){ return ACK === 'c172' ? 'Instructeur' : 'Copilote'; }
function main(){ return Math.abs(IN.pitch || 0) > 0.06 || Math.abs(IN.roll || 0) > 0.06; }
function assister(dt){ if (!avion()) return; if (main()) { D.tm = 0; if (D.ass) { D.ass = null; dit('Vous avez les commandes', 'am'); } return; } D.tm = (D.tm || 0) + dt; if (S.onGround || AP.on) { D.ass = null; return; }
  var ph = Math.abs(S.ph) / R2, grave = D.dec ? D.dec.t > 4.5 : ph > 33 || S.th < -10 * R2 || S.th > 22 * R2 || S.gam < -7 * R2; if (!D.ass) { D.tg = grave ? (D.tg || 0) + dt : 0; if (!(equipier() && D.tm > 3 && (D.tg > 2.2 || D.dec && D.dec.t > 4.5))) return; D.ass = { t: 0, bon: 0, alt: S.alt }; D.assN = (D.assN || 0) + 1; D.tAss = performance.now(); dit(qui() + ' : « J\'ai les commandes ! » — il réduit l\'incidence, remet les ailes à plat, puis redresse'); }
  var a = D.ass, ac = crit(), al = S.th - S.gam, lent = al > ac * 0.74 && S.gam > -12 * R2, vmax = casFromTas(S.V, S.alt) / KT > (A.Vmo || 340) * 0.93; a.t += dt; var gros = ACK === 'c172' ? 22 : 12;
  if (D.dec && al > ac * 0.7) S.th -= 5 * R2 * dt; S.ph -= Math.sign(S.ph) * Math.min(Math.abs(S.ph), gros * R2 * dt * (lent ? 0.5 : 1)); if (!D.dec) { var but = lent ? Math.min(AP.gamHold, -3 * R2) : S.alt < a.alt - 300 * FT && !vmax ? 1.5 * R2 : 0; if (Math.abs(S.ph) < 38 * R2) { var vt = S.gam < -8 * R2 ? 4.5 : 2.8; AP.gamHold = Math.max(AP.gamHold, S.gam - 1 * R2); AP.gamHold += cl(but - AP.gamHold, -2.6 * R2 * dt, vt * R2 * dt); AP.gamHold = Math.min(AP.gamHold, S.gam + ac * (lent ? 0.35 : 0.72)); } }
  if (S.eng.some(Boolean)) S.thr = cl(S.thr + ((vmax ? 0.05 : lent ? 1 : 0.72) - S.thr) * dt * 0.7, 0, 1); a.bon = !D.dec && Math.abs(S.ph) < 14 * R2 && Math.abs(S.gam) < 4 * R2 ? a.bon + dt : Math.max(0, a.bon - dt); if (a.bon > 12 && D.s < 0.5) { D.ass = null; dit(qui() + ' : « Avion stabilisé. Vos commandes. »', 'am'); } }
/* ---------- pas de vol ---------- */
function apres(dt, th0, ph0, gam0){ D.s += (D.but - D.s) * Math.min(1, dt / (D.but > D.s ? 2.5 : 5)); var s = D.s, k = sens(), rw = !avion(), h; if (S.onGround) { D.p = D.q = D.r = 0; D.ev = D.emb = null; D.vib = 0; if (D.dec) D.dec = null; moteurMort(dt); return; }
  if (s > 0.02) { var a = Math.exp(-dt / 0.7), b = Math.sqrt(1 - a * a), f = Math.pow(s, 1.35) * k; D.p = D.p * a + (rw ? 26 : 11.5) * R2 * f * b * rn(); D.q = D.q * a + (rw ? 13 : 3.6) * R2 * f * b * rn(); D.r = D.r * a + (rw ? 6 : 1.5) * R2 * f * b * rn(); S.ph += D.p * dt; S.th += D.q * dt; S.psi += D.r * dt; if (rw && AP.on && A.afcs && !main()) { /* maintien d'assiette (S-76) : il ramène l'appareil, mais lentement */ if (D.tr == null) D.tr = S.th; S.ph -= S.ph * Math.min(1, 1.5 * dt); S.th -= (S.th - D.tr) * Math.min(1, 1.5 * dt); } else D.tr = null; if (rw) { S.vu += (D.bw != null ? cl(GUST.w, -14, 14) : 0) * 0.55 * dt; } } else { D.p = D.q = D.r = 0; }
  if (D.emb) { D.emb.t += dt; if (D.emb.t > 1.3) D.emb = null; else S.ph += D.emb.a * R2 * Math.sin(Math.PI * D.emb.t / 1.3) * dt; }
  evenement(dt); D.vib *= Math.exp(-dt * 2); D.vib = Math.max(D.vib, cl(s * 0.75 - 0.08, 0, 0.8), FAIL.fire1 || FAIL.fire2 || window.__PS_URG__ && (__PS_URG__.e.feu && !__PS_URG__.e.feu.fume || __PS_URG__.e.rugueux) ? 0.28 : 0);
  if (!rw) { decroche(dt); moteurMort(dt); assister(dt); } if (!rw && !D.dec) { var tp = (ACK === 'c172' ? 58 : 46) * R2; if (Math.abs(S.ph) > tp) S.ph -= Math.sign(S.ph) * (Math.abs(S.ph) - tp) * Math.min(1, 1.1 * dt); } S.ph = cl(S.ph, -85 * R2, 85 * R2); S.th = cl(S.th, -40 * R2, 45 * R2);
  /* facteur de charge ressenti (caméra, passagers) */ if (dt > 0) { var gz = 1 + (S.gam - gam0) / dt * Math.max(S.V, 20) / 9.81; D.g += (cl(gz, -0.6, 2.8) - D.g) * Math.min(1, dt * 6); D.gx += ((S.ph - ph0) / dt - D.gx) * Math.min(1, dt * 5); }
  D.max.ph = Math.max(D.max.ph, Math.abs(S.ph) / R2); D.max.th = Math.max(D.max.th, Math.abs(S.th) / R2); }
function pas(f0){ return function(dt){ var t = S.th, p = S.ph, g = S.gam, r = f0.apply(this, arguments); if (D.on && MI && !(typeof crashed !== 'undefined' && crashed)) try { apres(dt, t, p, g); } catch (e) { D.err = String(e && e.stack || e); } return r; }; }
fwStep = window.fwStep = pas(fwStep); rwStep = window.rwStep = pas(rwStep);
var _rz = resetState; resetState = function(){ var r = _rz.apply(this, arguments); D.s = D.but = 0; D.ev = D.dec = D.ass = D.asy = D.emb = null; D.alt = 0; D.gT = 0; D.att = null; D.max = { ph: 0, th: 0 }; E0 = null; return r; };
setInterval(function(){ if (typeof MI === 'undefined' || !MI) { D.but = 0; return; } lire(); try { if (!paused) automatismes(); } catch (e) { D.err = String(e && e.message || e); } }, 250);
/* ---------- vue : secousses du poste et de la cabine ---------- */
var _pc = placeCamera, _e = new THREE.Euler(), _q = new THREE.Quaternion(); placeCamera = function(){ var r = _pc.apply(this, arguments); try { if (D.on && MI && !paused && !S.onGround && D.vib > 0.03 && (view === 'ck' || view === 'cab') && !(window.__PS_INT__ && __PS_INT__.on)) { var t = performance.now() / 1000, v = D.vib, b = D.dec ? 1 : 0.55, n = function(f, o){ return Math.sin(t * f + o) * 0.6 + Math.sin(t * f * 1.73 + o * 2.1) * 0.4; }; camera.position.x += n(23, 1) * 0.007 * v; camera.position.y += n(31, 2) * 0.012 * v * b + cl(1 - D.g, -1, 1) * 0.022; _e.set(n(27, 4) * 0.004 * v, n(17, 5) * 0.003 * v, n(21, 6) * 0.006 * v + cl(D.gx, -0.6, 0.6) * 0.05); camera.quaternion.multiply(_q.setFromEuler(_e)); camera.updateMatrixWorld(true); } } catch (e) { D.err = String(e && e.message || e); } return r; };
D.crit = crit; D.lire = lire; D.auto = automatismes;
})();`;
