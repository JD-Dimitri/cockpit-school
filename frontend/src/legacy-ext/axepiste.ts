/** AXE DE PISTE (demande de l'auteur, 17/12/2026 13:08 : « L'avion atterrit hors piste. Corrige pour tous les aéronefs »).
 *
 *  Constat, reproduit par un test : par vent de travers (exemple 170/20 kt rafales 30 sur la 08L de CDG), l'avion arrive en crabe
 *  (cap 98° pour un axe de 85°). Au toucher, le moteur fait rouler l'avion selon son cap : il garde l'angle de crabe et sort de la
 *  piste (70 à 78 m de l'axe en fin de roulement). Par vent calme, il reste sur l'axe.
 *
 *  Correction, comme le font les pilotes, pour tous les avions (A320, A350, 777, Learjet, Cessna 172…) :
 *   1. décrabage : au toucher, le nez est aligné sur l'axe de la piste (le pilote le fait au palonnier pendant l'arrondi) ;
 *   2. au sol sur une piste, au-dessus de 20 kt (roulement à l'atterrissage, course au décollage), le palonnier et la roulette
 *      ramènent l'avion sur l'axe : cap visé = axe de piste corrigé de l'écart latéral (1,5° par mètre, au plus 12°), au plus 10°/s.
 *  Le pilote garde la main : dès qu'il agit au palonnier ou au manche latéral, la correction s'efface.
 *  Les hélicoptères (posés sur aire ou plateforme) ne sont pas concernés.
 *  État et tests : window.__PS_AXE__ (piste, écart latéral, nombre de corrections). */
export const AXEPISTE_EXT = String.raw`(function(){
if (window.__PS_AXE__ || typeof fwStep !== 'function' || typeof APTS === 'undefined') return;
var X = window.__PS_AXE__ = { on: true, rw: '', cross: 0, n: 0, decrab: 0, err: '' };
function wrap(a){ while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
/* piste sous l'avion (ou dans son prolongement proche), dans le sens du cap */
function rwyHere(){ var best = null, c = Math.cos(S.lat * D2R);
  for (var k in APTS) { var a = APTS[k]; if (!a.rw || !a.rw.length || Math.abs(a.lat - S.lat) > 0.08 || Math.abs(a.lon - S.lon) > 0.12) continue;
    a.rw.forEach(function(r){ var N1 = (r[4] - r[2]) * 111195, E1 = (r[5] - r[3]) * 111195 * c, L = Math.hypot(N1, E1); if (L < 50) return;
      var h = Math.atan2(E1, N1), dN = (S.lat - r[2]) * 111195, dE = (S.lon - r[3]) * 111195 * c, al = (dN * N1 + dE * E1) / L, cr = (dE * N1 - dN * E1) / L;
      var dh = wrap(S.psi - h), back = Math.abs(dh) > Math.PI / 2; if (back) { h = wrap(h + Math.PI); dh = wrap(S.psi - h); cr = -cr; al = L - al; }
      var half = (r[6] ? r[6] * 0.3048 : 45) / 2;
      if (Math.abs(dh) < 30 * D2R && Math.abs(cr) < half + 40 && al > -1500 && al < L + 150) { if (!best || Math.abs(cr) < Math.abs(best.cr)) best = { id: back ? r[1] : r[0], apt: k, h: h, cr: cr, al: al, L: L, half: half }; } }); }
  return best; }
function pilotActs(){ try { return Math.abs(IN.yaw || 0) > 0.05 || (S.onGround && Math.abs(IN.roll || 0) > 0.05); } catch (e) { return false; } }
var _fw = fwStep, wasG = true;
fwStep = function(dt){ var g0 = S.onGround; var r = _fw.apply(this, arguments); var td = !g0 && S.onGround; wasG = S.onGround;
  try { if (!X.on || !A || A.kind !== 'fw' || (typeof crashed !== 'undefined' && crashed)) return r; var R = null, agl = S.alt - elevAt(S.lat, S.lon);
    if (S.onGround && (S.V > 20 * KT || td)) R = rwyHere();
    if (!R) { X.rw = ''; return r; } X.rw = R.apt + ' ' + R.id; X.cross = +R.cr.toFixed(1); if (pilotActs()) return r;
    if (td) { S.psi = wrap(R.h - Math.max(-3, Math.min(3, R.cr * 0.2)) * D2R); X.decrab++; }   /* décrabage : le nez est aligné sur l'axe à l'instant du toucher (le pilote le fait au palonnier pendant l'arrondi) */
    if (S.onGround) { var tgt = R.h - Math.max(-12, Math.min(12, R.cr * 1.5)) * D2R, e = wrap(tgt - S.psi), m = 10 * D2R * dt * Math.min(1, S.V / (30 * KT)); S.psi = wrap(S.psi + Math.max(-m, Math.min(m, e))); X.n++; }
  } catch (e) { X.err = String(e && e.message || e); }
  return r; };
window.fwStep = fwStep;
})();`;
