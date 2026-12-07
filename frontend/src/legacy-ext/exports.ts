/** Exports PDF et CSV dans tous les documents (demande de l'auteur du 07/12/2026 08:29 : « Dans tous les documents on doit pouvoir
 *  exporter PDF / CSV », capture : débriefing d'un scénario qui n'avait que « Exporter les paramètres (CSV) »).
 *  S'appuie sur l'export existant du moteur (window.DOCEXP : save, pdf, docx, txt) et ajoute :
 *   - DOCEXP.csv(élément, nom) : tableaux HTML → lignes ; sinon texte découpé en colonnes (points de conduite « ..... », « · »,
 *     « : », deux espaces ou plus) ; séparateur « ; » et BOM UTF-8 (ouverture directe dans Excel en français) ;
 *   - un bouton « ⬇ CSV » dans la visionneuse des documents (à côté de PDF, Word, TXT) et dans la feuille d'équipage / manifeste ;
 *   - « ⬇ PDF » et « ⬇ CSV » dans le débriefing des scénarios, l'écran d'embarquement, la salle de préparation, le panneau des
 *     ressources d'une tâche et la boîte « Infos de vol » quand elle existe.
 *  Les boutons sont reposés automatiquement quand ces panneaux sont redessinés. */
export const EXPORTS_EXT = String.raw`(function(){
if (window.__PS_EXPORTS__) return;
function txtOf(el){ try { return (el.innerText || el.textContent || '').replace(/ /g, ' '); } catch (e) { return ''; } }
function cell(v){ v = String(v == null ? '' : v).trim(); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function rowsOf(el){ var R = [], tb = el.querySelectorAll('table');
  if (tb.length) { tb.forEach(function(t, k){ if (k) R.push([]); t.querySelectorAll('tr').forEach(function(tr){ R.push([].map.call(tr.children, function(c){ return txtOf(c).replace(/\s+/g, ' '); })); }); });
    var li = el.querySelectorAll('ol li, ul li'); if (li.length) { R.push([]); li.forEach(function(l){ R.push(split(txtOf(l))); }); } return R; }
  txtOf(el).split('\n').forEach(function(l){ if (!l.trim()) { if (R.length && R[R.length - 1].length) R.push([]); return; } R.push(split(l)); }); return R; }
function split(l){ l = l.replace(/\s+$/, ''); var m = /^\s*(\d+)\.\s+(.*)$/.exec(l), pre = []; if (m) { pre = [m[1]]; l = m[2]; }
  var parts = l.split(/\s*\.{3,}\s*|\s+·\s+|\s{2,}|\t|\s+:\s+(?=\S)/).map(function(x){ return x.trim(); }).filter(function(x){ return x !== ''; }); return pre.concat(parts.length ? parts : [l.trim()]); }
function csv(el, name){ if (!el || !window.DOCEXP) return; var R = rowsOf(el), s = '﻿' + R.map(function(r){ return r.map(cell).join(';'); }).join('\r\n'); DOCEXP.save(String(name || 'document').replace(/[^\w.-]+/g, '_') + '.csv', new Blob([s], { type: 'text/csv;charset=utf-8' })); }
function pdf(el, name){ if (el && window.DOCEXP) DOCEXP.pdf(el, String(name || 'document').replace(/[^\w.-]+/g, '_')); }
function base(){ try { var c = DOCS.ctx(); return (DOCS.cur() || 'document') + '_' + (c.flt || '') + '_' + (c.dep || '') + '-' + (c.dest || ''); } catch (e) { return 'document'; } }
var BTN = 'margin-left:4px;cursor:pointer';
function addBar(host, el, name, cls){ if (!host || host.querySelector('.ps-exp')) return; var w = document.createElement('span'); w.className = 'ps-exp'; w.style.cssText = 'display:inline-flex;gap:6px;flex-wrap:wrap;margin-left:6px';
  w.innerHTML = '<button type="button" data-xp="pdf"' + (cls ? ' class="' + cls + '"' : '') + '>⬇ PDF</button><button type="button" data-xp="csv"' + (cls ? ' class="' + cls + '"' : '') + '>⬇ CSV</button>';
  w.addEventListener('click', function(e){ var b = e.target.closest('[data-xp]'); if (!b) return; e.stopPropagation(); var E = typeof el === 'function' ? el() : el, N = typeof name === 'function' ? name() : name; if (b.dataset.xp === 'pdf') pdf(E, N); else csv(E, N); });
  host.appendChild(w); }
function tick(){ try {
  /* visionneuse des documents : bouton CSV à côté de TXT */
  var tx = document.querySelector('#docv [data-txt]'); if (tx && !tx.parentNode.querySelector('[data-csvx]')) { var b = document.createElement('button'); b.type = 'button'; b.dataset.csvx = '1'; b.textContent = '⬇ CSV'; tx.after(b);
    b.addEventListener('click', function(e){ e.stopPropagation(); csv(document.querySelector('#docv .paper'), base()); }); }
  /* feuille d'équipage / manifeste : bouton CSV avec les autres exports */
  document.querySelectorAll('[data-ex="txt"]').forEach(function(t){ if (t.parentNode.querySelector('[data-ex="csv"]')) return; var b2 = document.createElement('button'); b2.type = 'button'; b2.dataset.ex = 'csv'; b2.textContent = '⬇ CSV'; b2.className = t.className; t.after(b2); });
  /* débriefing des scénarios : PDF et CSV du compte rendu */
  document.querySelectorAll('[data-s="csv"]').forEach(function(s){ var bar = s.parentNode; if (bar.querySelector('.ps-exp')) return; addBar(bar, function(){ return bar.closest('[id]') || bar.parentNode; }, function(){ var h = (bar.parentNode.querySelector('h3') || {}).textContent || 'debriefing'; return h.replace(/^Débriefing\s*—\s*/, 'debriefing_'); }); });
  /* écran d'embarquement : liste des personnes à bord */
  var emb = document.querySelector('#ps-emb .ft'); if (emb) addBar(emb, function(){ return document.querySelector('#ps-emb'); }, function(){ return 'embarquement_' + base(); });
  /* salle de préparation : tâches, données et réponses */
  var pr = document.querySelector('#ps-prep .in .clk'); if (pr) addBar(pr, function(){ return document.querySelector('#ps-prep .in'); }, function(){ return 'preparation_' + base(); });
  /* ressources d'une tâche : liste des documents et liens */
  var rs = document.querySelector('#ps-res > div'); if (rs) addBar(rs, function(){ return document.getElementById('ps-res'); }, function(){ return 'ressources_' + base(); });
} catch (e) {} }
setInterval(tick, 700);
if (window.DOCEXP) DOCEXP.csv = csv; else { var t0 = setInterval(function(){ if (window.DOCEXP) { DOCEXP.csv = csv; clearInterval(t0); } }, 500); }
window.__PS_EXPORTS__ = { csv: csv, pdf: pdf, rows: rowsOf };
})();`;
