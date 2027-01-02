/** COMPTEUR DE VITESSE (SPEEDOMETER V3, véhicules volants ; demande de l'auteur, 24/12/2026).
 *  Affichage seul : lit airdata() et l'heure simulée, ne calcule aucune physique et ne modifie pas l'état du vol.
 *  - « 🧭 Compteur » dans « ☰ Menu » ouvre ou ferme le panneau (déplaçable par son titre) ; fermé au départ, choix retenu ;
 *  - vitesse indiquée, sol ou Mach au cadran ; limites VMO / MMO (avions) et VNE (hélicoptères) de la fiche de l'appareil ;
 *  - max et distance repartent de zéro à chaque vol ; la distance suit l'heure simulée (accélération, pause).
 *  Le module vient de vendor/speedometer-vol.txt, construit dans le dépôt speedometer (npm run build:v3) : ne pas le modifier ici. */
import MODULE from '../vendor/speedometer-vol.txt';

export const COMPTEUR_EXT = MODULE + String.raw`
;(function(){
if (window.__PS_CPT__ || typeof SPEEDOMETER_VOL === 'undefined' || typeof airdata !== 'function') return;
var D = document, CP = window.__PS_CPT__ = { err: '', n: 0, open: false }, K = 'ps-compteur', M = { open: false, p: 'indiquee' }, inst = null, vol = 0, avant = null;
try { Object.assign(M, JSON.parse(localStorage.getItem(K) || '{}')); } catch (e) {}
function garder(){ try { localStorage.setItem(K, JSON.stringify(M)); } catch (e) {} }
var st = D.createElement('style');
st.textContent = '#ps-cpt{position:fixed;z-index:44;left:12px;top:206px;width:250px;max-height:calc(100vh - var(--barh,56px) - 214px);overflow:auto;padding:4px 10px 8px;background:#171512f2;border:1px solid #2a3a4c;border-radius:12px;color:#f1f2f2}'
 + '#ps-cpt[hidden]{display:none!important}#ps-cpt .cpt-h{display:flex;align-items:center;justify-content:space-between;cursor:move;touch-action:none;font-weight:700;margin-bottom:4px}#ps-cpt .cpt-x{min-width:44px;min-height:44px}'
 + '#ps-cpt .sv dl{gap:2px 10px}#ps-cpt .sv dt{font-size:12px}#ps-cpt .sv dd{font-size:15px}#ps-cpt .sv .sv-choice button{font-size:13px}'
 /* téléphone : cadran, altitude, V/S, cap et distance ; les autres vitesses restent au cadran (Indiquée, Sol, Mach) */
 + '@media (max-width:760px){#ps-cpt{top:124px;width:210px;max-height:calc(100vh - var(--barh,56px) - 132px)}#ps-cpt .sv dl>div:nth-child(1),#ps-cpt .sv dl>div:nth-child(2),#ps-cpt .sv dl>div:nth-child(5),#ps-cpt .sv dl>div:nth-child(7){display:none}}';
D.head.appendChild(st);
var p = D.createElement('aside'); p.id = 'ps-cpt'; p.hidden = true; p.setAttribute('aria-label', 'Compteur de vitesse');
p.innerHTML = '<div class="cpt-h"><span>Compteur de vitesse</span><button type="button" class="cpt-x" aria-label="Fermer">✕</button></div>';
D.body.appendChild(p);
function menuOuvert(){ var m = D.getElementById('menu'); return !m || !m.hidden; }
function mesure(){ var a = airdata(), kt = KT, fw = A.kind === 'fw';
  return { t: simMs / 1000, indiquee: a.cas * kt, sol: a.gs * kt, mach: a.M, altitude: a.alt * FT, verticale: a.vs * FT / 60, cap: a.hdg, limite: (fw ? A.Vmo : A.Vne) * kt || null, limiteMach: fw && A.Mmo || null, survitesse: !!overspeed(), pause: !!paused }; }
function maj(){ var voir = M.open && !menuOuvert(); if (p.hidden === voir) { p.hidden = !voir; CP.open = voir; if (voir) borner(); } if (!inst || menuOuvert()) return;
  try { var cle = vol + '|' + ACK; if (cle !== avant) { avant = cle; inst.recommencer({ appareil: A.kind === 'fw' ? 'avion' : 'helicoptere', nom: A.name }); } inst.mesurer(mesure()); CP.n++; } catch (e) { CP.err = String(e && e.message || e); } }
CP.bilan = function(){ return inst.bilan(); };
CP.basculer = function(o){ M.open = o == null ? !M.open : !!o; garder(); maj(); bouton(); };
/* un nouveau départ de mission est un nouveau vol, même avec le même appareil */
if (typeof startMission === 'function') { var _sm = startMission; startMission = function(){ vol++; return _sm.apply(this, arguments); }; window.startMission = startMission; }
function bas(){ var b = D.getElementById('bar'); return b && b.offsetHeight && !b.classList.contains('open') ? b.getBoundingClientRect().top : innerHeight; }
function borner(){ if (!p.style.left) return; var r = p.getBoundingClientRect(); p.style.left = Math.max(4, Math.min(innerWidth - r.width - 4, r.left)) + 'px'; p.style.top = Math.max(4, Math.min(bas() - r.height - 4, r.top)) + 'px'; }
var h = p.querySelector('.cpt-h'), g = null;
h.addEventListener('pointerdown', function(e){ if (e.target.closest('button')) return; var r = p.getBoundingClientRect(); g = [e.clientX - r.left, e.clientY - r.top]; h.setPointerCapture(e.pointerId); });
h.addEventListener('pointermove', function(e){ if (!g) return; p.style.left = e.clientX - g[0] + 'px'; p.style.top = e.clientY - g[1] + 'px'; borner(); });
['pointerup', 'pointercancel'].forEach(function(t){ h.addEventListener(t, function(){ g = null; }); }); addEventListener('resize', borner);
p.querySelector('.cpt-x').onclick = function(){ CP.basculer(false); };
function bouton(){ var b = D.getElementById('b-compteur'); if (!b) { var r = D.getElementById('b-pause'); if (!r) return; b = D.createElement('button'); b.type = 'button'; b.id = 'b-compteur'; b.textContent = '🧭 Compteur'; b.title = 'Compteur de vitesse : indiquée, sol, Mach'; b.onclick = function(){ CP.basculer(); }; r.after(b); }
  b.classList.toggle('on', M.open); b.setAttribute('aria-pressed', String(M.open)); }
inst = SPEEDOMETER_VOL.monter(p, { cadran: M.p, surCadran: function(x){ M.p = x; garder(); } });
bouton(); setInterval(bouton, 1000); setInterval(maj, 200);
})();`;
