/** ROULAGE — fin de repoussage dans le bon sens (passation du 17/12/2026 19:48 : « L'avion tourne sur lui-même avant de
 *  trouver la ligne verte de roulage »).
 *
 *  Constat, reproduit en intégrant le roulage automatique pas à pas (A320, KJFK, Terminal 4 poste 38, piste 31L) :
 *   - l'itinéraire réel commence par les arcs de repoussage du poste ; le dernier arc de repoussage longe la voie de
 *     circulation DANS LE SENS du roulage qui suit ;
 *   - le tracteur pousse donc l'avion queue la première dans la direction où il devra ensuite rouler : à la fin du
 *     repoussage, le nez est à l'opposé de la ligne verte (écart d'environ 170 à 190°) ;
 *   - le correctif V7.7 du moteur fait alors pivoter l'avion sur place, vitesse nulle, jusqu'au cap de la voie :
 *     c'est la rotation « sur lui-même » vue par l'auteur.
 *
 *  Correction (comme un repoussage réel, « queue au nord, face au sud ») : le tracteur choisit, sur l'itinéraire de
 *  repoussage, le dernier point K où il peut orienter la queue à l'OPPOSÉ du roulage qui suit (pivot de la queue d'au
 *  plus 150°, amorcé plus tôt quand le pivot est grand). Il recule l'avion en courbe jusqu'à quelques mètres au-delà de K, dans l'axe de la suite de
 *  l'itinéraire (0,5 longueur d'avion sur l'aire de trafic, 0,8 sur une voie de circulation). L'avion s'arrête le nez
 *  dans l'axe de la ligne verte, le tracteur se détache et le roulage part vers l'avant, sans pivot sur place.
 *  Garde-fous : sur une voie de circulation, il faut que la voie se prolonge réellement de l'autre côté (un nœud voisin
 *  du plan de roulage dans cette direction), sauf petit pivot (60° au plus) où l'avion s'arrête presque au point de
 *  jonction. Si aucun point ne convient, le comportement d'origine est conservé
 *  (rotation par le tracteur).
 *  Les itinéraires, les postes, les pistes et les vitesses de roulage ne sont pas modifiés.
 *  Deux défauts du guidage d'origine, révélés par le balayage de 84 postes, sont corrigés au passage (tous roulages
 *  automatiques) : virage en épingle jamais franchi, et avion tournant en rond autour du point visé.
 *  État et tests : window.__PS_ROUL__. */
export const ROULAGE_EXT = String.raw`(function(){
if (window.__PS_ROUL__ || typeof taxiAuto !== 'function' || typeof TX === 'undefined' || typeof arcOf !== 'function') return;
var X = window.__PS_ROUL__ = { on: true, plans: 0, done: 0, last: null, err: '' };
var _ta = taxiAuto;
function cl(v, a, b){ return v < a ? a : v > b ? b : v; }
function dir(C, P, k){ var a = enOf(C, P[k], S.lat, S.lon), b = enOf(C, P[k + 1], S.lat, S.lon), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l, l]; }
function plan(R){
  if (R.kind !== 'out' || !R.path || R.path.length < 3) return null;
  var C = R.code, P = R.path, j = 0;
  while (j < P.length - 1) { var a = arcOf(C, P[j], P[j + 1]); if (!(a && a[3])) break; j++; }
  if (j < 1 || j >= P.length - 1) return null;                       /* pas de repoussage, ou repoussage jusqu'au bout */
  var f = dir(C, P, j), p = dir(C, P, j - 1), cosPF = p[0] * f[0] + p[1] * f[1];
  if (cosPF <= -Math.cos(30 * D2R)) return null;                       /* le nez finit déjà dans le sens de la voie (à 30° près) */
  /* point de fin de repoussage K = P[m] (m ≤ j) : le dernier point où la queue peut être orientée à l'opposé du roulage
     qui suit (pivot de la queue d'au plus 150°) */
  var len = (A && A.len) || 38, best = null, cand = [];
  for (var m = j; m >= 1 && !best; m--) {
    var u = dir(C, P, m), tin = dir(C, P, m - 1), sw = Math.acos(cl(-(tin[0] * u[0] + tin[1] * u[1]), -1, 1)) / D2R;
    cand.push(m + ':' + Math.round(sw)); if (sw > 150) continue;
    var ok = m < j;                                                    /* sur l'aire de trafic (voie de repoussage du poste) */
    if (!ok) { var K = enOf(C, P[m], S.lat, S.lon);                    /* sur une voie de circulation : elle doit se prolonger de l'autre côté */
      (gnAdj(C)[P[m]] || []).forEach(function(e){ var q = enOf(C, e[0], S.lat, S.lon), dx = q[0] - K[0], dy = q[1] - K[1], l = Math.hypot(dx, dy) || 1;
        if ((-dx * u[0] - dy * u[1]) / l > 0.8) ok = true; }); }
    var d = m < j ? Math.max(15, 0.5 * len) : Math.max(20, 0.8 * len);
    if (!ok && sw <= 60) { ok = true; d = 6; }                        /* voie sans prolongement : léger pivot de la queue, arrêt presque au point de jonction */
    if (ok) best = { m: m, j: j, u: [u[0], u[1]], d: d, sw: 14 + Math.max(0, sw - 90) * 0.2, swing: Math.round(sw), cosPF: +cosPF.toFixed(2) };
  }
  X.plans++; X.last = best ? { m: best.m, j: j, d: +best.d.toFixed(1), swing: best.swing, cosPF: best.cosPF } : { j: j, cosPF: +cosPF.toFixed(2), none: true, cand: cand.join(' ') };
  return best; }
function masked(R, dt){ var k = R.kind; R.kind = 'out-avant'; try { return _ta(dt); } finally { if (TX.route === R) R.kind = k; } }
/* garde anti-orbite (tous les roulages automatiques) : le guidage d'origine roule à 9 kt au moins dans les virages ;
   si le point visé passe à l'intérieur du cercle de virage, l'avion tourne en rond indéfiniment (constaté sur certains
   itinéraires de CDG et JFK, avec ou sans ce correctif). Si le cap a tourné de plus de 300° sans progresser d'un
   segment, la vitesse est limitée à 3 kt (rayon de virage environ 6 m) jusqu'au segment suivant. */
var og = { R: null, idx: -1, acc: 0, psi: 0, slow: false };
/* virage en épingle : le guidage d'origine ne passe au segment suivant que lorsque l'avion a dépassé la fin du segment
   courant ; dans une épingle, il coupe le virage et ne la dépasse jamais. On passe au segment suivant dès que l'avion
   en est nettement plus près (fenêtre de 3 segments, jamais pendant le repoussage). */
function segDist(C, P, k){ var a = enOf(C, P[k], S.lat, S.lon), b = enOf(C, P[k + 1], S.lat, S.lon), dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
  var t = cl((-a[0] * dx - a[1] * dy) / l2, 0, 1); return Math.hypot(a[0] + dx * t, a[1] + dy * t); }
function advance(R, fwdOnly){
  var C = R.code, P = R.path, i = TX.idx; if (S.V < 0 || i >= P.length - 2) return;
  if (!fwdOnly) { var a = arcOf(C, P[i], P[i + 1]); if (a && a[3]) return; }
  var d0 = segDist(C, P, i), best = i, bd = d0;
  for (var k = i + 1; k <= Math.min(i + 3, P.length - 2); k++) { var dk = segDist(C, P, k); if (dk < bd) { bd = dk; best = k; } }
  if (best > i && bd < d0 - 2 && bd < 15) { TX.idx = best; X.adv = (X.adv || 0) + 1; } }
function orbitGuard(R){
  if (og.R !== R || og.idx !== TX.idx) { og.R = R; og.idx = TX.idx; og.acc = 0; og.psi = S.psi; og.slow = false; return; }
  if (S.V > 0.5) { og.acc += Math.abs(wrapPi(S.psi - og.psi)); }
  og.psi = S.psi;
  if (!og.slow && og.acc > 300 * D2R) { og.slow = true; X.orbits = (X.orbits || 0) + 1; }
  if (og.slow && S.V > 3 * KT) { S.V = 3 * KT; S.thr = 0.02; } }
taxiAuto = function(dt){
  var R = TX.route;
  try {
    if (!X.on || !TX.auto || !R || !S.onGround) return _ta(dt);
    if (R.kind !== 'out' && R.kind !== 'out-avant') { advance(R, false); var r0 = _ta(dt); if (r0) orbitGuard(R); return r0; }
    if (R.__pb === undefined) R.__pb = plan(R);
    var pb = R.__pb; if (!pb) { if (TX.pushMsg) advance(R, false); var r1 = _ta(dt); if (r1) orbitGuard(R); return r1; }
    if (pb.done) { advance(R, true); var r2 = masked(R, dt); if (r2) orbitGuard(R); return r2; }
    var C = R.code, P = R.path, K = enOf(C, P[pb.m], S.lat, S.lon), dK = Math.hypot(K[0], K[1]);
    if (!pb.ph2) { if (dK < pb.sw && TX.idx >= pb.m - 1) pb.ph2 = true; else return _ta(dt); }
    var u0 = pb.u[0], u1 = pb.u[1], s = K[0] * u0 + K[1] * u1;           /* distance parcourue au-delà du point de jonction, côté opposé au roulage */
    S.thr = 0; S.pbrake = false;
    var al = Math.abs(wrapPi(Math.atan2(u0, u1) - S.psi));               /* écart entre le nez et l'axe de la suite de l'itinéraire */
    if (!pb.stop && s >= pb.d - 0.5 && (al < 15 * D2R || s >= pb.d + 15)) pb.stop = true;
    if (pb.stop) { S.V = Math.min(0, S.V + 0.6 * dt);
      if (S.V > -0.02) { S.V = 0; pb.done = true; TX.idx = pb.m; X.done++; flash('Repoussage terminé : nez dans l\'axe de la voie, le tracteur se détache', 'am'); }
      return true; }
    var la = Math.min(pb.d + 15, Math.max(s, 0) + 10), tx = K[0] - u0 * la, ty = K[1] - u1 * la;
    var h = Math.atan2(tx, ty) + Math.PI;                                 /* queue vers le point visé */
    S.psi = wrapPi(S.psi + cl(wrapPi(h - S.psi), -0.12 * dt, 0.12 * dt));
    S.V += cl(-1.4 - S.V, -0.6 * dt, 0.6 * dt);
    return true;
  } catch (e) { X.err = String(e && e.message || e); return _ta(dt); } };
window.taxiAuto = taxiAuto;
})();`;
