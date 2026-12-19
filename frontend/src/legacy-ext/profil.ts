/** Profil pilote dans le simulateur (19/12/2026) : le personnage piloté par l'élève est celui de « Mon profil pilote », du même début à la même fin
 * du parcours (préparation, aérogare, visite extérieure, poste). Le nom et l'avatar sont des choix explicites ; un prénom ne décide jamais. */
export const PROFIL_EXT = String.raw`(function debut(){
if (window.__PS_PROFIL__) return; if (!window.__PS_CREW__ || !window.__PS_SEXE__) return void setTimeout(debut, 60);   /* la cabine est installée un peu plus tard */
var P = window.__PS_PROFIL__ = { d: null };
function pose(d){ P.d = d && (d.avatar === 'm' || d.avatar === 'f') ? d : null; }
try { pose(JSON.parse(localStorage.getItem('ps-pref-profil') || 'null')); } catch (e) {}
try { parent.__PS_PREFS__ && parent.__PS_PREFS__.lire('profil').then(function(d){ if (d) pose(d); }); } catch (e) {}
addEventListener('storage', function(e){ if (e.key === 'ps-pref-profil') try { pose(JSON.parse(e.newValue)); } catch (x) {} });
var c0 = window.__PS_CREW__, s0 = window.__PS_SEXE__;
function nom(){ return P.d ? (String(P.d.nom || '').trim() || 'Élève pilote') : null; }
window.__PS_CREW__ = function(k){ var c = c0(k), n = nom(); if (n && c) { var r = P.d.role === 'opl' ? 'opl' : 'cdb'; if (c[r] !== n) c[r] = n; } return c; };
window.__PS_SEXE__ = function(n){ if (P.d && String(n || '').trim() === nom()) return P.d.avatar; return s0(n); };
})();`;
