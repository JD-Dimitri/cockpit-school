/**
 * Compréhension des parcours (demande de l'auteur, 23/12/2026 05:03) :
 *  - à chaque étape de tous les parcours : [✓ Compris] / [✗ Pas compris] (dans le panneau du guide) ;
 *  - à la fin d'un parcours : rapport des notions non comprises, avec renvoi vers les cours ;
 *  - si c'est toujours pas compris : demande d'éclaircissement (espace suggestions, CONTACT) → l'auteur ajoute de la matière.
 * Réponses gardées sur l'appareil (localStorage « cs-compris »), pour l'élève seul : aucune note.
 */
export const COMPRIS_EXT = String.raw`(function(){ if (window.__PS_COMPRIS__) return;
var CLE = 'cs-compris', C = window.__PS_COMPRIS__ = { err: '' };
function lire(){ try { return JSON.parse(localStorage.getItem(CLE) || '{}'); } catch (e) { return {}; } }
function ecrire(d){ try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} }
function cle(){ return (typeof selMI !== 'undefined' && selMI ? selMI : 'vol') + '@' + (typeof ACK !== 'undefined' ? ACK : '?'); }
function nomParcours(){ try { var m = MISSIONS[selMI]; return (m && m.n ? m.n : 'Parcours') + ' · ' + (AC[ACK] ? AC[ACK].name : ACK); } catch (e) { return 'Parcours'; } }
C.lire = lire; C.cle = cle;
/* cours conseillés selon la phase de l'étape */
function cours(ph){ ph = String(ph || '');
  if (/Préparation|Au sol|Parking|Fin/.test(ph)) return [['Les documents du pilote', '#/cours/documents'], ['Cours complet des calculs', '#/cours/calculs']];
  if (/Cockpit|Mise en route|Avant/.test(ph)) return [['Atelier des systèmes', '#/simulateur/sys:' + (typeof ACK !== 'undefined' ? ACK : 'a320')], ['QCM', '#/simulateur/qcm']];
  if (/Roulage/.test(ph)) return [['QCM (roulage)', '#/simulateur/qcm'], ['Les documents du pilote', '#/cours/documents']];
  if (/Météo|Croisière/.test(ph)) return [['Météorologie', '#/cours/meteo'], ['Physique du vol', '#/cours/physique']];
  return [['Physique du vol', '#/cours/physique'], ['Météorologie', '#/cours/meteo'], ['Mathématiques du pilote', '#/cours/maths']]; }
C.cours = cours;
function marquer(i, v){ var d = lire(), k = cle(); d[k] = d[k] || { n: nomParcours(), etapes: {} }; var st = GD.steps[i] || {};
  d[k].etapes[i] = { v: v, t: st.t || ('Étape ' + i), ph: st.ph || '', date: new Date().toISOString() }; d[k].n = nomParcours(); ecrire(d); barre(); }
var st = document.createElement('style');
st.textContent = '#guide .ps-cp{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:8px 0 2px;padding-top:6px;border-top:1px solid rgba(255,255,255,.12)}#guide .ps-cp small{font:700 10.5px Barlow Condensed,sans-serif;letter-spacing:.1em;text-transform:uppercase;opacity:.75}'
 + '#guide .ps-cp button{font:700 12px Inter,sans-serif;padding:4px 9px;border-radius:7px}#guide .ps-cp button.on[data-cp="1"]{background:#1b7a3e!important;color:#fff!important;border-color:#0d4d25!important}#guide .ps-cp button.on[data-cp="0"]{background:#c42a22!important;color:#fff!important;border-color:#6e1410!important}'
 + '#ps-cprap{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px}#ps-cprap .w{max-width:720px;width:100%;max-height:88vh;overflow:auto;background:#14110f;color:#f1ece2;border:1px solid #7a2a24;border-radius:14px;padding:16px 18px;font:14px/1.45 Inter,sans-serif}'
 + '#ps-cprap h2{margin:0 0 6px;font:700 20px Barlow Condensed,sans-serif;letter-spacing:.06em}#ps-cprap li{margin:8px 0}#ps-cprap a,#ps-cprap .lk{color:#3fd0ff;cursor:pointer;text-decoration:underline;background:none;border:0;padding:0;font:inherit}#ps-cprap .ab{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}'
 + 'body.th-clair #ps-cprap .w{background:#fff;color:#13202b;border-color:#c8261f}body.th-clair #ps-cprap a,body.th-clair #ps-cprap .lk{color:#0a6c9a}';
document.head.appendChild(st);
function barre(){ var g = document.getElementById('guide'); if (!g || !GD.on || g.hidden) return; var i = GD.i, e = (lire()[cle()] || { etapes: {} }).etapes[i], v = e ? e.v : null;
  var b = g.querySelector('.ps-cp'); if (!b) { b = document.createElement('div'); b.className = 'ps-cp'; g.appendChild(b); }
  var html = '<small>Cette étape :</small><button type="button" data-cp="1" class="' + (v === 1 ? 'on' : '') + '" aria-pressed="' + (v === 1) + '">✓ Compris</button><button type="button" data-cp="0" class="' + (v === 0 ? 'on' : '') + '" aria-pressed="' + (v === 0) + '">✗ Pas compris</button><button type="button" data-cpr="1" title="Rapport des notions non comprises">📋</button>';
  if (b.dataset.h !== html) { b.innerHTML = html; b.dataset.h = html;
    b.querySelectorAll('[data-cp]').forEach(function(x){ x.onclick = function(ev){ ev.stopPropagation(); marquer(GD.i, +x.dataset.cp); }; });
    b.querySelector('[data-cpr]').onclick = function(ev){ ev.stopPropagation(); rapport(false); }; } }
function aller(h){ try { parent.location.hash = h; } catch (e) { location.hash = h; } }
function eclaircir(k, i){ var d = lire()[k], e = d && d.etapes[i]; if (!e) return;
  try { parent.sessionStorage.setItem('cs-contact-prefill', JSON.stringify({ nature: 'Demande d\'éclaircissement', message: 'Parcours : ' + d.n + '\nÉtape ' + i + ' (' + e.ph + ') : « ' + e.t + ' »\nToujours pas compris après le cours conseillé. Ce que je ne comprends pas : ' })); } catch (er) {}
  aller('#/contact'); }
function rapport(fin){ var k = cle(), d = lire()[k] || { n: nomParcours(), etapes: {} }, N = GD.steps.length;
  var non = [], nonVu = 0; for (var i = 0; i < N; i++) { var e = d.etapes[i]; if (e && e.v === 0) non.push([i, e]); else if (!e) nonVu++; }
  var w = document.getElementById('ps-cprap'); if (w) w.remove(); w = document.createElement('div'); w.id = 'ps-cprap'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Rapport de compréhension');
  w.innerHTML = '<div class="w"><h2>' + (fin ? 'Parcours terminé — ' : '') + 'Rapport de compréhension</h2><p>' + HTM(TXT(d.n)) + '</p>'
    + (non.length ? '<p><b>Notions non comprises (' + non.length + ') :</b> revoyez le cours conseillé ; si c\'est toujours flou, demandez un éclaircissement : l\'auteur ajoutera de la matière.</p><ol>' + non.map(function(x){ var e = x[1]; return '<li><b>Étape ' + x[0] + ' · ' + HTM(TXT(e.ph)) + '</b> — ' + HTM(TXT(e.t)) + '<br>Cours : ' + cours(e.ph).map(function(c){ return '<a data-go="' + c[1] + '">' + c[0] + '</a>'; }).join(' · ') + '<br><button type="button" class="lk" data-rev="' + x[0] + '">↺ Revoir l\'étape</button> · <button type="button" class="lk" data-ecl="' + x[0] + '">✉ Toujours pas compris : demander un éclaircissement</button></li>'; }).join('') + '</ol>'
      : '<p>Aucune étape marquée « pas compris ».</p>')
    + (nonVu ? '<p style="opacity:.75">' + nonVu + ' étape(s) sans réponse : vous pouvez les marquer en les revoyant.</p>' : '')
    + '<p style="opacity:.75">Pour vous seul : aucune note. Toutes vos notions à revoir : COURS › Outils › Mes notions à revoir.</p><div class="ab"><button type="button" data-x="1">Fermer</button><button type="button" data-tous="1">Toutes mes notions à revoir</button></div></div>';
  document.body.appendChild(w);
  w.querySelectorAll('[data-go]').forEach(function(a){ a.onclick = function(){ aller(a.dataset.go); }; });
  w.querySelectorAll('[data-ecl]').forEach(function(a){ a.onclick = function(){ eclaircir(k, +a.dataset.ecl); }; });
  w.querySelectorAll('[data-rev]').forEach(function(a){ a.onclick = function(){ w.remove(); try { GD.on = true; goStep(+a.dataset.rev); } catch (e) {} }; });
  w.querySelector('[data-x]').onclick = function(){ w.remove(); };
  w.querySelector('[data-tous]').onclick = function(){ aller('#/cours/notions'); }; }
C.rapport = rapport; C.marquer = marquer;
try { if (typeof renderGuide === 'function') { var _rg = renderGuide; renderGuide = function(){ var r = _rg.apply(this, arguments); try { barre(); } catch (e) { C.err = String(e); } return r; }; } } catch (e) { C.err = String(e); }
try { if (typeof goStep === 'function') { var _gs = goStep; goStep = function(i){ var fin = GD.on && i >= GD.steps.length; var r = _gs.apply(this, arguments); if (fin) { try { rapport(true); } catch (e) { C.err = String(e); } } return r; }; } } catch (e) { C.err = String(e); }
setInterval(function(){ try { barre(); } catch (e) {} }, 1000);
})();`;
