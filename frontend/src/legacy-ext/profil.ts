/** Profil pilote dans le simulateur (19/12/2026) : le personnage piloté par l'élève est celui de « Mon profil pilote », du même début à la même fin
 * du parcours (préparation, aérogare, visite extérieure, poste). Le nom et l'avatar sont des choix explicites ; un prénom ne décide jamais. */
export const PROFIL_EXT = String.raw`(function debut(){
if (window.__PS_PROFIL__) return; if (!window.__PS_CREW__ || !window.__PS_SEXE__) return void setTimeout(debut, 60);   /* la cabine est installée un peu plus tard */
var P = window.__PS_PROFIL__ = { d: null, v: 0 };
function pose(d){ var a = JSON.stringify(P.d || null); P.d = d && (d.avatar === 'm' || d.avatar === 'f') ? d : null; if (JSON.stringify(P.d) !== a) P.v++; }   /* v : l'apparence a changé, les personnages déjà créés sont refaits */
try { pose(JSON.parse(localStorage.getItem('ps-pref-profil') || 'null')); } catch (e) {}
try { parent.__PS_PREFS__ && parent.__PS_PREFS__.lire('profil').then(function(d){ if (d) pose(d); }); } catch (e) {}
addEventListener('storage', function(e){ if (e.key === 'ps-pref-profil') try { pose(JSON.parse(e.newValue)); } catch (x) {} });
var c0 = window.__PS_CREW__, s0 = window.__PS_SEXE__;
function nom(){ return P.d ? (String(P.d.nom || '').trim() || 'Élève pilote') : null; }
/* un seul pilote à bord (H125, R44) : l'élève est forcément à cette place */
function opl(){ return P.d.role === 'opl' && !(typeof ACK !== 'undefined' && /^(r44|h125)$/.test(ACK)); }
/* le personnage dirigé par l'élève : lui-même, à son poste (commandant ou copilote) ; est(r) : ce siège est-il le sien ? */
P.eleve = function(){ return P.d ? { nom: nom(), sex: P.d.avatar, rank: opl() ? 3 : 4 } : null; };
P.est = function(r){ return !!P.d && (opl() ? 'fo' : 'cap') === r; };
/* Rafale : le moteur n'a pas de plan de cabine et sa fiche équipage lève une erreur ; la salle de préparation restait vide (26/12) */
var SEUL = { cdb: 'Pilote', opl: 'Navigateur', cab: [] };
window.__PS_CREW__ = function(k){ var c, n = nom(); try { c = c0(k); } catch (e) { c = SEUL; } if (n && c) { var r = opl() ? 'opl' : 'cdb'; if (c[r] !== n) c[r] = n; } return c; };
window.__PS_SEXE__ = function(n){ if (P.d && String(n || '').trim() === nom()) return P.d.avatar; return s0(n); };
})();`;
