/** COHÉRENCE DU PARCOURS (auteur, 25/12/2026 10:20 : « en passant d'une étape à une autre, des passagers restent debout sur la passerelle alors que
 *  l'avion est poussé puis roule ; toutes les conversations doivent être adaptées à chaque situation, il ne doit pas y avoir de décalage »).
 *
 *  Une seule source pour savoir OÙ EN EST LE VOL : phase(), lue par les personnages, les dialogues et la narration.
 *    A  avant le départ (préparation, visite, montée à bord, poste) ; S mise en route ; R roulage et décollage ;
 *    M  montée ; V croisière ; D descente, approche, atterrissage ; T roulage d'arrivée ; P au parking, débarquement.
 *  L'état réel de l'appareil l'emporte sur le numéro d'étape (en l'air, on n'est jamais « avant le départ »).
 *  À chaque changement d'étape :
 *    1. mise en route, roulage, vol : l'embarquement en cours est terminé et enregistré, tout le monde est assis, la passerelle est vide et se retire ;
 *    2. hors débarquement : plus personne ne descend de l'appareil ;
 *    3. une voix finit sa phrase, puis ce qui parlait de l'étape d'avant n'est plus dit. */
export const COHERENCE_EXT = String.raw`(function(){
if (window.__PS_COH__ || typeof goStep !== 'function') return;
var CO = window.__PS_COH__ = { err: '', n: 0, phase: phase, depart: depart };
function etape(){ try { return GD.on && GD.steps && GD.steps[GD.i] || null; } catch (e) { return null; } }
function apresAtterrissage(){ try { if (GD.on && GD.steps && GD.steps.length) { var k = -1; GD.steps.forEach(function(s, i){ if (s.ph === 'Atterrissage' || /^(land|hLand)$/.test(s.fly || '')) k = i; }); if (k >= 0) return GD.i > k || ((GD.landed || ATC.flown) && GD.i === k); } return !!GD.landed || !!(ATC && ATC.flown); } catch (e) { return false; } }
function phase(){ try { var st = etape(), ph = st ? st.ph || '' : '', v = Math.abs(S.V || 0);
  if (!S.onGround) { if (/Croisière|Transit/.test(ph)) return 'V'; if (/Descente|Approche|Atterrissage/.test(ph)) return 'D'; if (/Montée|Décollage/.test(ph)) return 'M';
    var D = MI && APTS[MI.dest], km = D ? gcKm(S.lat, S.lon, D.lat, D.lon) : 999, h = (S.alt - elevAt(S.lat, S.lon)) / FT, vz = (typeof airdata === 'function' ? airdata().vs : 0) || 0; if (vz > 400) return 'M'; if (h < 10000 && km < 90 || vz < -400) return 'D'; return 'V'; }
  if (apresAtterrissage()) return v > 0.5 || /Roulage|[Aa]tterrissage/.test(ph) ? 'T' : 'P';
  if (v > 0.5 || /Roulage|Décollage|Point d'arrêt/.test(ph)) return 'R'; if (/Mise en route/.test(ph)) return 'S'; return 'A'; } catch (e) { CO.err = String(e && e.message || e); return 'A'; } }
/* l'avion part (ou est parti) : fin de l'embarquement */
function depart(){ var EM = window.__PS_EMB__, BR = window.__PS_BRIDGE__, BD = window.__PS_BOARDING__, E = EM && EM.E; try {
  if (E && E.run && E.run.k !== 'deb') EM.finish(E.run.k); if (E && GD.on) ['crew', 'pax'].forEach(function(k){ if (!E.done[k] && EM.finish && (GD.steps || []).some(function(s){ return s.emb === k; })) EM.finish(k, true); });
  if (EM && EM.unwatch && view === 'emb') EM.unwatch(); var p = document.getElementById('ps-emb'); if (p) p.hidden = true;
  if (BR && BR.vider) BR.vider(); if (BD && BD.finir && (BD.active || BD.W.length)) BD.finir(); CO.n++; } catch (e) { CO.err = String(e && e.stack || e); } }
function monde(){ var BR = window.__PS_BRIDGE__, BD = window.__PS_BOARDING__, E = window.__PS_EMB__ && __PS_EMB__.E; return !!(E && E.run && E.run.k !== 'deb') || !!(BR && (BR.B.walkers.length || BR.ground().length)) || !!(BD && BD.W.length); }
CO.monde = monde;
function accorder(){ var p = phase(), st = etape(), deb = p === 'P' && (!st || st.emb === 'deb' || GD.i >= GD.steps.length - 1); if (deb) return; if ('SRMVDT'.indexOf(p) >= 0) { if (monde()) depart(); return; }
  /* retour à une étape d'avant : personne ne continue de descendre */ var BR = window.__PS_BRIDGE__; if (BR && BR.B.walkers.concat(BR.ground()).some(function(w){ return w.out || (w.inb !== true && w.dep != null && w.arr == null); })) BR.vider(); }
CO.accorder = accorder;
/* étapes « Parking », « Arrêt », « Fin » : l'avion est à son poste, plus sur la piste (les sauts d'étape le laissaient au bout de la piste, passagers compris) */
function poste(d){ var s = null; try { s = standOf(d); } catch (e) {} if (s && s.lat) return s; for (var k in MISSIONS) { var m = MISSIONS[k]; if (m.full && m.dep === d && m.start) try { s = m.start(); if (s && s.lat) return s; } catch (e) {} }
  if (!MI.destRw) return null; var r = rwStart(d, MI.destRw), h = r.hdg * D2R, p = offsetLL(r.lat, r.lon, 900 * Math.cos(h) + 220 * Math.cos(h - Math.PI / 2), 900 * Math.sin(h) + 220 * Math.sin(h - Math.PI / 2)); return { lat: p[0], lon: p[1], hdg: Math.round((r.hdg + 90) % 360) }; }
function garer(){ try { var st = etape(), D = MI && APTS[MI.dest]; if (!st || !D || !/^(Parking|Arrêt|Fin)/.test(st.ph || '') || A.kind !== 'fw' || ACK === 'rafale' || !S.onGround || Math.abs(S.V) > 3) return; var G = window.__PS_MONDE__; if (!G || !G.distPistes || gcKm(S.lat, S.lon, D.lat, D.lon) > 12 || G.distPistes(D, S.lat, S.lon, 9) > 0.06) return;
  var s = poste(MI.dest); if (!s) return; S.lat = s.lat; S.lon = s.lon; S.psi = s.hdg * D2R; S.V = 0; S.alt = elevAt(S.lat, S.lon); S.pbrake = true; TX.auto = false; try { showRoute(null); } catch (e) {} CO.poste = s; } catch (e) { CO.err = String(e && e.message || e); } }
/* voix : la phrase en cours se termine, le reste est abandonné */
function taire(){ [window.__PS_CONV__, window.__PS_NARS__, window.__PS_EQ__].forEach(function(o){ try { if (o && o.finir) o.finir(); } catch (e) {} }); }
var _go = goStep; goStep = function(i){ var a = GD && GD.i, on = GD && GD.on, r; r = _go.apply(this, arguments); try { if (Math.abs(GD.i - a) !== 1) volOk = false; if (on && GD.i !== a) { taire(); accorder(); garer(); setTimeout(accorder, 60); } } catch (e) { CO.err = String(e); } return r; };
/* appareil déjà en vol, moteurs en marche (saut direct à une étape) : ses centrales sont forcément alignées ; plus d'« ATT » ni de « MAP NOT AVAIL » en croisière. Une panne choisie garde ses drapeaux. */
var tVol = 0, volOk = false; function aligner(){ try { if (!S || S.onGround || !MI || !MI.full) { tVol = 0; volOk = false; return; } if (volOk) return; if (!tVol) { tVol = performance.now(); return; } if (performance.now() - tVol < 400 || !(S.eng[0] || S.eng[1]) || !hasPower()) return;
  volOk = true; if (SYS.irAl != null && SYS.irAl < 1 && !FAIL.ir1) { if (ACK === 'lj60') SYS.ir1 = 'ON'; SYS.irAl = 1; CO.align = (CO.align || 0) + 1; } } catch (e) { CO.err = String(e && e.message || e); } }   /* une seule fois par saut : si le pilote coupe ensuite une centrale, elle reste coupée */
setInterval(aligner, 500);
/* l'appareil bouge sans passer par une étape (gaz, vol libre) ; changement de phase en vol */
var der = ''; setInterval(function(){ try { if (typeof MI === 'undefined' || !MI) return; var p = phase(); if (p !== der) { if (der && window.__PS_CONV__ && __PS_CONV__.finir) __PS_CONV__.finir(); der = p; } accorder(); } catch (e) { CO.err = String(e && e.message || e); } }, 400);
/* ---------- téléphone : le copilote et les côtés du poste ne disparaissent plus quand l'écran tourne ----------
   Mesuré le 25/12/2026 : le champ de vision vertical était fixe (62°). Téléphone couché : 105° de large ; debout : 31° seulement. Le même regard montrait donc
   le copilote dans un sens et plus dans l'autre. Maintenant : au moins 46° de large debout, et le bord regardé reste le même quand l'écran tourne. */
var LARGE = 46 * Math.PI / 180, asp0 = 0; function demi(asp){ var z = (typeof LK !== 'undefined' && LK.zoom) || 1, fv = Math.max(15, Math.min(100, 62 * z)) * Math.PI / 180; if (asp < 1) fv = vert(asp, z, fv); return Math.atan(Math.tan(fv / 2) * asp); }
function vert(asp, z, fv){ return Math.max(fv, Math.min(100 * Math.PI / 180, 2 * Math.atan(Math.tan(LARGE * Math.min(1, z) / 2) / asp))); }
CO.demi = demi;
asp0 = innerWidth / innerHeight; addEventListener('resize', function(){ var asp = innerWidth / innerHeight; try { if ((view === 'ck' || view === 'cab') && (asp < 1) !== (asp0 < 1) && Math.abs(LK.ty) > 0.25) { var k = Math.abs(LK.ty) + demi(asp0) - demi(asp); if (k > 0.1) LK.ty = LK.yaw = Math.sign(LK.ty) * Math.min(2.3, k); } } catch (e) {} asp0 = asp; });
if (typeof placeCamera === 'function') { var _pcP = placeCamera; placeCamera = function(){ var asp = camera.aspect || 1;
  var r = _pcP.apply(this, arguments); if (view === 'ck' && asp < 1) { var f = vert(asp, LK.zoom || 1, camera.fov * Math.PI / 180) * 180 / Math.PI; if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); } } return r; }; }
})();`;

/** Regard dans le poste : après 4 s sans toucher l'écran, le moteur ramenait toujours la tête vers l'avant ; le copilote que l'on regardait sortait donc de l'image
 *  tout seul. Maintenant, un petit écart (moins de 26°) se recentre, un regard voulu sur le côté reste (bouton « 🎯 Vue avant » ou double toucher pour revenir). */
const REGARD = "if(view==='ck'&&off&&LK.tp<0.6&&";
export const regardPatch = (h: string) => { if (!h.includes(REGARD)) console.warn('REGARD : raccord introuvable'); return h.replace(REGARD, () => REGARD + 'Math.abs(LK.ty)<0.45&&').split("' TAS '+fmt(S.V/KT,0)").join("' TAS '+(S.V/KT>60?fmt(S.V/KT,0):'---')"); };   /* TAS : tirets à basse vitesse, jamais négative (repoussage) */
