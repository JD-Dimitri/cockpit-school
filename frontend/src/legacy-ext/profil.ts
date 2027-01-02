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
/* est(r) : ce siège est-il celui de l'élève ? */
P.est = function(r){ return !!P.d && (opl() ? 'fo' : 'cap') === r; };
/* Rafale : le moteur n'a pas de plan de cabine et sa fiche équipage lève une erreur ; la salle de préparation restait vide (26/12) */
var SEUL = { cdb: 'Pilote', opl: 'Navigateur', cab: [] };
window.__PS_CREW__ = function(k){ var c, n = nom(); try { c = c0(k); } catch (e) { c = SEUL; } if (n && c) { var r = opl() ? 'opl' : 'cdb'; if (c[r] !== n) c[r] = n; } return c; };
window.__PS_SEXE__ = function(n){ if (P.d && String(n || '').trim() === nom()) return P.d.avatar; return s0(n); };
/* 26/12/2026 20:20 (auteur, dans la salle de préparation : « ici, on donne le choix homme / femme ; cela est dans le compte élève ; donc le personnage va être adapté »).
   Un seul réglage, écrit dans le profil du compte : la salle, l'aérogare, la visite à pied, la passerelle et le poste montrent le même personnage. */
/** L'élève dans ce vol : nom, sexe du personnage, place, galons. Sans profil : le commandant de la feuille d'équipage. */
P.moi = function(){ var r = P.d && opl() ? 'opl' : 'cdb', c = {}; try { c = window.__PS_CREW__() || {}; } catch (e) {} var n = String(c[r] || '').trim(), f = !!(n && /f$/.test(window.__PS_SEXE__(n))); return { nom: n, sexe: f ? 'f' : 'm', role: r, rang: r === 'opl' ? 3 : 4, eleve: !!P.d, cle: n + '|' + f + '|' + r + '|' + P.v }; };
P.changer = function(o){ var d0 = null; try { d0 = JSON.parse(localStorage.getItem('ps-pref-profil') || 'null'); } catch (e) {} var L = window.__PS_PLACE__, d = Object.assign({ nom: '', avatar: P.moi().sexe, role: L && L.role === 'fo' ? 'opl' : 'cdb', niveau: 'debut' }, d0 || {}, o); pose(d); P.etat = ''; try { localStorage.setItem('ps-pref-profil', JSON.stringify(d)); } catch (e) {} var S3 = window.__PS_SALLE__; if (S3) S3.crewT = 0; montrer();
  var fin = function(x){ P.etat = x === 'compte' ? 'Enregistré dans ton compte.' : 'Enregistré sur cet appareil.'; montrer(); }; try { var q = parent.__PS_PREFS__; if (q) q.ecrire('profil', d).then(fin, fin); else fin(); } catch (e) { fin(); } };
var css = document.createElement('style'); css.textContent = '.ps-moi{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0;font:15px/1.4 Inter,system-ui,sans-serif;color:#eef2f5}.ps-moi b{font-weight:600;margin-right:4px}#ps-prep .ps-moi button,#ps-introv .ps-moi button{min-height:44px;padding:8px 16px;border-radius:10px;border:1px solid #ffffff3a;background:#232a32;color:#fff;font:600 15px Inter,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer}#ps-prep .ps-moi button[aria-pressed=true],#ps-introv .ps-moi button[aria-pressed=true]{background:#eef2f5;color:#14181d;border-color:#eef2f5}.ps-moi small{flex-basis:100%;color:#c3ccd4;font-size:13.5px}'; document.head.appendChild(css);
P.html = function(){ var s = P.moi().sexe; return '<div class="ps-moi" role="group" aria-label="Ton personnage"><b>Ton personnage</b>' + [['f', 'Femme'], ['m', 'Homme']].map(function(q){ return '<button type="button" data-sexe="' + q[0] + '" aria-pressed="' + (s === q[0]) + '">' + q[1] + '</button>'; }).join('') + '<small role="status">' + (P.etat || 'Ce choix est celui de ton profil élève. Il vaut pour tous tes vols.') + '</small></div>'; };
function montrer(){ var s = P.moi().sexe; document.querySelectorAll('.ps-moi').forEach(function(x){ x.querySelectorAll('[data-sexe]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.sexe === s); }); if (P.etat) x.querySelector('small').textContent = P.etat; }); }
document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('.ps-moi [data-sexe]'); if (!b) return; e.stopPropagation(); e.preventDefault(); P.changer({ avatar: b.dataset.sexe }); }, true);
})();`;
