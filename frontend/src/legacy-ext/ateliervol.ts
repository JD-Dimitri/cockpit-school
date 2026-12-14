/** Atelier : le « Parcours complet » suit exactement les étapes du vol guidé du simulateur (demande de l'auteur du 14/12/2026 17:04) :
 *  « intégrer exactement les étapes d'un vol entier dans l'atelier : décollage, vol, atterrissage ».
 *
 *  Avant : l'atelier avait sa propre suite (8 phases : Aéroport, Tour avion, Mise en route, Roulage, Décollage, Vol, Atterrissage,
 *  Arrivée) ; il manquait la préparation, la montée à bord de l'équipage, l'ADIRS / FMS, l'embarquement, les check-lists, l'après-
 *  décollage, la croisière, la descente, l'approche, le roulage retour, la sécurisation et la fin.
 *  Maintenant : pour chaque appareil, la séquence est reconstruite à partir des étapes du vol guidé de CE type (stepsFor, mêmes titres,
 *  mêmes phases, même ordre). Chaque étape du simulateur devient une étape de l'atelier (titre + consigne) ; les animations et actions
 *  existantes de l'atelier (interrupteurs, train, volets, poussée…) sont rangées sous l'étape correspondante, dans leur ordre d'origine.
 *  Rien n'est supprimé : toutes les actions de l'atelier restent, seule leur place dans le parcours change.
 */
export const ATELIERVOL_EXT = String.raw`(function(){
if (window.__PS_ATLVOL__) return;
var AV = window.__PS_ATLVOL__ = { n: 0, last: null };
function gdFor(k){ var keep; try { keep = ACK; } catch (e) { keep = null; } var L = null;
  try { if (keep !== k) ACK = k; L = stepsFor(); } catch (e) { L = null; } finally { try { if (keep != null && ACK !== keep) ACK = keep; } catch (e) {} }
  return (L || []).map(function(s){ return { t: s.t, ph: s.ph, txt: String(s.txt || '').replace(/<[^>]+>/g, '') }; }); }
function lab(G){ var seen = {}, prev = ''; return G.map(function(g){ var p = g.ph; if (p !== prev && seen[p]) p = p === 'Roulage' ? 'Roulage (arrivée)' : p + ' (suite)'; seen[g.ph] = 1; prev = g.ph; return p; }); }
function find(G, re, from){ for (var i = from || 0; i < G.length; i++) if (re.test(G[i].t) || re.test(G[i].ph)) return i; return -1; }
/* place d'une étape de l'atelier dans le vol guidé : d'après sa phase d'origine et son intitulé */
function target(G, s, oph, title, ctx){
  var t = title, q;
  if (/Aéroport/.test(oph)) return find(G, /Arrivée au parking|Au sol, à pied/);
  if (/Tour/.test(oph)) { if (/Installation|à bord|bord/i.test(t)) return find(G, /cold|Monter à bord|Cockpit/); return find(G, /Tour/); }
  if (/Embarquement/.test(oph)) return find(G, /Embarquement des passagers|Cabine/);
  if (/Mise en route/.test(oph)) { if (!ctx.started && /BEACON|ANTI.?COLL|START|DÉMARR|DEMARR|FUEL CONTROL|MASTER|MIXTURE|MAGN|ENG|IGN|TURBINE/i.test(t + ' ' + (s.c || ''))) ctx.started = true;
    if (!ctx.started) { if (/ADIRS|IRS|IR |NAV/i.test(t)) return find(G, /ADIRS|centrales/i); if (/FMS|MCDU|FMC|GPS/i.test(t)) return find(G, /FMS|GPS|initialisation/i); if (/pompe|pump|carburant|fuel|feux|light/i.test(t + ' ' + (s.c || ''))) return find(G, /Feux, consignes, carburant|carburant/i);
      if (/sol|parc|GPU|EXT PWR|APU/i.test(t + ' ' + (s.c || ''))) return find(G, /Alimentation sol|APU/i); return find(G, /Alimentation : batteries|Alimentation|Cockpit/); }
    return find(G, /Mise en route/); }
  if (/Roulage/.test(oph)) return find(G, /Roulage/);
  if (/Décollage/.test(oph)) return find(G, /Décollage/);
  if (/Montée|Vol/.test(oph)) { if (/Croisi/i.test(t)) { ctx.cruise = true; return find(G, /Croisière/); } if (ctx.cruise) return find(G, /Croisière/);
    if (/^Montée$/i.test(t) && !ctx.climb) { ctx.climb = 1; return find(G, /Après décollage/); }
    if (/volets.*rentr|flaps.*up|rentrés/i.test(t)) { ctx.climb = 2; return find(G, /Après décollage/); }
    if (ctx.climb === 2) return find(G, /^Montée/); return find(G, /Après décollage|Montée/); }
  if (/Croisière/.test(oph)) return find(G, /Croisière/);
  if (/Descente/.test(oph)) return find(G, /Descente/);
  if (/Atterrissage/.test(oph)) { if (/Roulage|parking/i.test(t) && !/^Parking$/i.test(t)) { ctx.land = 3; return find(G, /Roulage/, find(G, /Atterrissage/)); }
    if (/^Parking$|Arrêt|CUTOFF|coupure|OFF|frein de parc|parking/i.test(t) && ctx.land === 3) { ctx.land = 4; return find(G, /Parking/); }
    if (ctx.land === 4) return find(G, /Parking|Sécurisation/);
    if (/Finale|toucher|Piste|inverseur|reverse|frein/i.test(t)) { ctx.land = 2; return find(G, /^Atterrissage/); }
    if (ctx.land === 2) return find(G, /^Atterrissage/);
    if (/Descente/i.test(t) && !ctx.land) { ctx.land = 1; return find(G, /Approche/); }
    return find(G, /Approche/); }
  if (/Arrivée/.test(oph)) return find(G, /Débarquement|Parking/);
  return -1; }
function rebuild(k, orig){ var G = gdFor(k); if (G.length < 10) return orig; var L = lab(G), ctx = {}, oph = '', slot = G.map(function(){ return []; }), cur = 0;
  orig.forEach(function(s){ if (s.ph) oph = s.ph; var i = target(G, s, oph, String(s.t || ''), ctx); if (i < cur || i < 0) i = cur; cur = i; var c = Object.assign({}, s); delete c.ph; slot[i].push(c); });
  var out = [];
  G.forEach(function(g, i){ var n = g.txt.length > 260 ? g.txt.slice(0, 257).replace(/\s+\S*$/, '') + '…' : g.txt;
    out.push({ t: g.t, n: n, ph: L[i], d: Math.min(6, 2 + Math.round(n.length / 90)), atl: 'gd', gi: i });   /* étape du vol guidé (titre + consigne) */
    slot[i].forEach(function(c){ out.push(c); }); });
  AV.n++; AV.last = { k: k, gd: G.length, atl: orig.length, out: out.length, phases: L.filter(function(p, j){ return L.indexOf(p) === j; }) }; return out; }
function wrap(){ try { var MOD = window.SYSAT && SYSAT.MOD; if (!MOD) return false; Object.keys(MOD).forEach(function(k){ var t = MOD[k] && MOD[k].tours && MOD[k].tours.vol; if (!t || t.__gd) return;
    var b0 = t.build || (typeof t.st === 'function' ? t.st : null); if (typeof b0 !== 'function') return; t.__gd = 1; t.build = function(){ var o = b0.apply(this, arguments); try { return rebuild(k, o); } catch (e) { console.warn('atelier vol', e); return o; } }; }); return true; } catch (e) { return false; } }
var tries = 0, iv = setInterval(function(){ if (wrap() || ++tries > 60) clearInterval(iv); }, 500);
AV.rebuild = rebuild; AV.gdFor = gdFor; AV.wrap = wrap;
})();`;
