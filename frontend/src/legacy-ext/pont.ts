import { REPERES } from '../cours/plan/plan';
/** PONT ENTRE LE SITE ET LE MOTEUR D'ORIGINE (audit CodeQL, PR 5, 27/12/2026).
 *  Avant : la page fabriquait du code JavaScript en texte et le faisait exécuter dans le cadre (eval). Les variables du moteur (AC, MI, GD, S…)
 *  sont en effet privées à ses scripts : la page ne peut pas les lire directement.
 *  Maintenant : ce script FIXE est posé dans le document du moteur. Il voit ces variables et n'offre que les actions ci-dessous ; chaque valeur
 *  reçue est contrôlée (forme, puis présence dans les listes du moteur). La page n'envoie plus jamais de code. */
export interface Pont {
  /** L'appareil existe dans le moteur. */ connait(ac: string): boolean;
  ouvrirAppareil(ac: string): boolean;
  lancer(ac: string, mi: string, mode: string): boolean;
  action(k: string): boolean;
  meteoPrete(): boolean;
  meteo(choix: object, hauteurFt: number): void;
  position(): [number, number];
  /** Rang de l'étape qui porte ce repère ; -1 : aucune ; -2 : le parcours n'est pas prêt. */ chercherEtape(ac: string, repere: string): number;
  allerEtape(i: number, securite: boolean): void;
}
const TABLE = JSON.stringify(Object.fromEntries(Object.entries(REPERES).map(([k, r]) => [k, [r.re, r.sinon || []]]))).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
export const PONT_EXT = String.raw`(function(){ if (window.__PS_PONT__) return;
var REP = __TABLE__, MODES = ['guide', 'auto', 'free'], ACTIONS = ['auto', 'guide', 'exam', 'brief', 'acad', 'qcm'];
function a(o, k){ return typeof k === 'string' && /^[a-z0-9][a-z0-9-]{0,48}$/.test(k) && Object.prototype.hasOwnProperty.call(o, k); }
function refus(q, v){ throw new Error(q + ' : ' + String(v).slice(0, 60)); }
function intro(){ var i = document.getElementById('intro'); if (i) i.hidden = true; try { localStorage.setItem('sim-intro', '1'); } catch (e) {} }
function pret(){ return typeof AC === 'object' && typeof MISSIONS === 'object' && typeof renderMenu === 'function'; }
window.__PS_PONT__ = Object.freeze({
  connait: function(ac){ return pret() && a(AC, ac); },
  ouvrirAppareil: function(ac){ if (!pret() || !a(AC, ac)) return false; intro(); selAC = ac; renderMenu();
    var m = document.getElementById('menu'); if (m) { m.hidden = false; m.scrollTop = 0; }
    /* choix direct (auteur, 19/11 21:59) : la liste des aéronefs s'ouvre sur celui qui est demandé (aeronefs.ts, 26/12/2026) */
    var pick = function(){ if (window.__PS_AERO__) __PS_AERO__.ouvrir(ac); }; pick(); setTimeout(pick, 400);
    [500, 1200, 2500].forEach(function(t){ setTimeout(function(){ var j = document.getElementById('intro'); if (j) j.hidden = true; }, t); }); return true; },
  /* mêmes gestes que dans le menu d'origine : mode coché, puis clic sur l'appareil (parcours complet) ou sur le bouton de la mission */
  lancer: function(ac, mi, mode){ if (!a(AC, ac) || !a(MISSIONS, mi) || MODES.indexOf(mode) < 0) refus('Parcours ou appareil inconnu', mi + ' / ' + ac + ' / ' + mode);
    var p = document.getElementById('m-peda'), u = document.getElementById('m-auto'); if (p) p.checked = mode === 'guide'; if (u) u.checked = mode === 'auto'; intro(); selAC = ac; renderMenu();
    var full = (window.FULLOF ? FULLOF(ac) : null) === mi, b = full ? document.querySelector('#c-ac [data-ac="' + ac + '"]') : document.querySelector('.m2-mis [data-mi="' + mi + '"][data-k="' + ac + '"]');
    /* 25/12/2026 : trajets retour sans bouton dans le menu (A320, A330, A350, hélicoptères) */
    if (!b) { if (!MISSIONS[mi].full || mode === 'free') return false; BR.fromSim = true; renderMenu(); selAC = ac; selMI = mi; BR.launchMode(mode); return true; }
    window.__PS_BYP__ = 1; try { b.click(); } finally { window.__PS_BYP__ = 0; } return true; },
  action: function(k){ if (ACTIONS.indexOf(k) < 0) refus('Action inconnue', k); if (!selAC) selAC = 'a320'; if (!selMI || !MISSIONS[selMI]) selMI = (AC[selAC].kind === 'fw') ? 'full-fw' : 'full-rw';
    try { renderMenu(); } catch (e) {} if (k === 'brief') { if (window.BR && BR.show) BR.show(false, 0); return true; } BR.launchMode(k); return true; },
  meteoPrete: function(){ return typeof MI !== 'undefined' && !!MI && !!window.__PS_WXMOD__ && !!window.__PS_ATM__ && document.getElementById('menu').hidden; },
  /* point de départ fixe, en vol stabilisé au pilote automatique, à midi heure locale : mêmes choix, donc même situation à chaque fois */
  meteo: function(choix, haut){ haut = Math.min(41000, Math.max(0, Number(haut) || 0)); var set = JSON.parse(JSON.stringify(choix));
    [0, 700, 1500].forEach(function(t){ setTimeout(function(){ try { scnOpen(false); } catch (e) {} }, t); }); ['brief', 'guide'].forEach(function(i){ var e = document.getElementById(i); if (e) e.hidden = true; });
    var Z = APTS[MI.dest], d = new Date(simMs); simMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12); S.lat = Z.lat + (haut ? 0.2 : 0.06); S.lon = Z.lon - (haut ? 0.3 : 0.1); var ft = haut || 2500;
    S.alt = elevAt(S.lat, S.lon) + ft * FT; S.onGround = false; S.V = haut ? 150 : 52; S.gam = 0; S.ph = 0; S.th = 0.04; S.psi = haut ? 1.2 : 0.8; S.gear = A.kind === 'fw' && !haut; S.flap = 0; S.brake = false; S.thr = 0.6; S.eng = [true, true]; crashed = null;
    AP.on = true; AP.ath = true; AP.lat = 'HDG'; AP.hdg = Math.round(S.psi * R2D); AP.alt = Math.round(S.alt / FT / 100) * 100; AP.althold = true; AP.spd = haut ? 250 : 100; AP.hold = null; paused = false;
    __PS_WXMOD__.user(); __PS_WXMOD__.setLoc(null); __PS_WXMOD__.applySet(set); try { __PS_CIEL3D__.rebuild(); } catch (e) {} },
  position: function(){ return [S.lat, S.lon]; },
  chercherEtape: function(ac, repere){ if (typeof GD === 'undefined' || !GD.on || GD.steps.length < 3 || ACK !== ac || !window.JUMP || !document.getElementById('menu').hidden) return -2;
    /* le repère, puis ses remplaçants, dans l'ordre de la table (parcours en profondeur) */
    var ordre = [], f = function(c, ch){ if (!a(REP, c) || ch.indexOf(c) >= 0) return; if (ordre.indexOf(c) < 0) ordre.push(c); REP[c][1].forEach(function(x){ f(x, ch.concat(c)); }); }; f(repere, []);
    for (var j = 0; j < ordre.length; j++) { var r = new RegExp(REP[ordre[j]][0], 'i'), q = GD.steps.findIndex(function(s){ return r.test(s.ph + ' | ' + s.t); }); if (q >= 0) return q; } return -1; },
  allerEtape: function(i, secu){ if (!Number.isInteger(i) || i < 0 || i >= GD.steps.length) refus('Étape inconnue', i);
    setTimeout(function(){ var b = document.getElementById('brief'); if (i > 0) { try { BR.close ? BR.close() : (b && (b.hidden = true)); } catch (e) { if (b) b.hidden = true; } } if (i > 0) JUMP(i, 'guide'); __PS_REPERE__.fait = true;
      if (secu === true) { var n = 0, t = setInterval(function(){ if (++n > 120) return clearInterval(t); try { if (GD.i !== i) return; setView('cab'); if (window.__PS_SECU__ && __PS_SECU__.lancer()) { clearInterval(t); try { closePanels(); var m = document.getElementById('g-min'); if (m && !document.getElementById('guide').classList.contains('min')) m.click(); } catch (e2) {} } } catch (e) {} }, 700); } }, 1200); }
}); })();`.replace('__TABLE__', () => TABLE);
