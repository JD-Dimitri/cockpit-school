/**
 * Panneau « Incidents FAA — leçons des accidents » dans le menu du simulateur (demande de l'auteur, 22/12/2026 21:36 :
 * « faire un panneau pour la liste des incidents (FAA) », sur le modèle du panneau Scénarios).
 * Les 86 accidents de HISTORY (data/history/faa_lessons_learned.json), filtrables par thème ; chaque carte ouvre la fiche
 * HISTORY du site (synthèse, leçons, mesures) ou la page FAA d'origine. Replié par défaut.
 */
import { EVTS, THEMES, nomVol } from '../cours/history';

const DATA = EVTS.map((e) => ({ id: e.id, a: e.date.slice(0, 4), n: nomVol(e), av: e.aeronef, l: e.lieu, t: e.theme, c: e.facteurs[0], u: e.source.url }));
const TH = Object.fromEntries(Object.entries(THEMES).map(([k, v]) => [k, [v.n, v.c]]));

export const INCIDENTS_EXT = String.raw`(function(){ if (window.__PS_FAA__) return; window.__PS_FAA__ = 1;
var D = __D__, T = __T__, filtre = '';
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var st = document.createElement('style');
st.textContent = '#ps-faa-top{margin:4px 0 14px;border:1px solid #7a2a24;border-radius:14px;padding:10px 12px;background:#1c1916}#ps-faa-top h2{margin:0 0 2px}#ps-faa-top .sn{font-size:12.5px;opacity:.75;margin:0 0 8px}'
 + '#ps-faa-top details>summary{cursor:pointer;list-style:none}#ps-faa-top details>summary::-webkit-details-marker{display:none}#ps-faa-top details>summary h2:after{content:" ▾";color:#ff7a6e}#ps-faa-top details:not([open])>summary h2:after{content:" ▸"}'
 + '#ps-faa-top .fl{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 8px}#ps-faa-top .fl button{font:600 12px Inter,sans-serif;padding:5px 9px;border-radius:999px;border:1px solid #3a352c;background:#24221f;color:#fff;cursor:pointer}#ps-faa-top .fl button.on{background:#f1ece2;color:#111}'
 + '#ps-faa-top .sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:8px;max-height:560px;overflow:auto;padding-right:4px}'
 + '#ps-faa-top .sc{border:1px solid #2b3d50;border-left:4px solid;border-radius:12px;padding:9px 11px;background:#1d1b18;display:flex;flex-direction:column;gap:3px}#ps-faa-top .sc b{font-size:14px}#ps-faa-top .sc span{font-size:12px;opacity:.8}'
 + '#ps-faa-top .sc small{font:700 10.5px Barlow Condensed,sans-serif;letter-spacing:.12em;text-transform:uppercase}#ps-faa-top .ab{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}'
 + '#ps-faa-top .ab button,#ps-faa-top .ab a{font:600 12.5px Inter,sans-serif;padding:6px 9px;border-radius:8px;border:1px solid #3fd0ff;background:#24221f;color:#fff;cursor:pointer;text-decoration:none}';
document.head.appendChild(st);
function carte(e){ var t = T[e.t] || ['', '#888'];
  return '<div class="sc" style="border-left-color:' + t[1] + '"><small style="color:' + t[1] + '">' + e.a + ' · ' + esc(t[0]) + '</small><b>' + esc(e.n) + '</b><span>' + esc(e.av) + ' · ' + esc(e.l) + '</span><span>' + esc(String(e.c).slice(0, 150)) + (String(e.c).length > 150 ? '…' : '') + '</span>'
    + '<div class="ab"><button type="button" data-fiche="' + esc(e.id) + '">📖 Fiche et leçons</button><a href="' + esc(e.u) + '" target="_blank" rel="noopener">FAA ↗</a></div></div>'; }
function rendre(el){ var L = D.filter(function(e){ return !filtre || e.t === filtre; });
  el.querySelector('.sg').innerHTML = L.map(carte).join('');
  el.querySelectorAll('.fl button').forEach(function(b){ b.classList.toggle('on', (b.dataset.t || '') === filtre); });
  el.querySelectorAll('[data-fiche]').forEach(function(b){ b.onclick = function(ev){ ev.preventDefault(); try { parent.location.hash = '#/cours/histoire/' + b.dataset.fiche; } catch (er) { window.open('#/cours/histoire/' + b.dataset.fiche, '_blank'); } }; }); }
function faaTop(){ var box = document.querySelector('#menu .box'); if (!box) return;
  var el = document.getElementById('ps-faa-top'); if (el && el.parentNode) return;
  el = document.createElement('section'); el.id = 'ps-faa-top';
  el.innerHTML = '<details><summary><h2>Incidents FAA — leçons des accidents</h2></summary><p class="sn">' + D.length + ' accidents d\'avions de transport (bibliothèque FAA « Lessons Learned », ' + D[0].a + '–' + D[D.length - 1].a + '). Chaque fiche donne une synthèse, les leçons retenues et les mesures adoptées ; la page FAA d\'origine reste en lien. [FACTUEL]</p>'
    + '<div class="fl"><button type="button" data-t="">Tous</button>' + Object.keys(T).map(function(k){ return '<button type="button" data-t="' + k + '" style="border-color:' + T[k][1] + '">' + esc(T[k][0]) + '</button>'; }).join('') + '</div><div class="sg"></div></details>';
  var sc = document.getElementById('ps-scn-top'); if (sc && sc.parentNode === box) sc.after(el); else box.insertBefore(el, box.firstChild);
  el.querySelectorAll('.fl button').forEach(function(b){ b.onclick = function(){ filtre = b.dataset.t || ''; rendre(el); }; });
  rendre(el); }
window.__PS_FAATOP__ = faaTop;
try { if (typeof renderMenu === 'function') { var _rm = renderMenu; renderMenu = function(){ var r = _rm.apply(this, arguments); try { faaTop(); } catch (e) { console.warn('panneau incidents', e); } return r; }; } } catch (e) {}
setInterval(function(){ try { faaTop(); } catch (e) {} }, 1000);
})();`.replace('__D__', () => JSON.stringify(DATA).replace(/</g, '\\u003c')).replace('__T__', () => JSON.stringify(TH));
