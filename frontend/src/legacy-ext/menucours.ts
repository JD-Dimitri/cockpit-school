/**
 * Menu du simulateur, réorganisé (demandes de l'auteur, 22/12/2026) :
 *  - 21:45 : Introduction au projet, test de niveau, Académie, Atelier des systèmes et QCM passent dans COURS (et ENTRÉE) ;
 *    ils sont retirés du menu du simulateur, qui garde ces liens dans son pied de page (26/12/2026 20:50). Les boutons de la barre de vol restent.
 *  - 22:50 : bouton « 🌦 Météo · incidents » placé dans les parcours du menu (avec le moment du vol, avant le choix de l'aéronef) au lieu de
 *    flotter par-dessus le menu ; en vol, il reprend sa place habituelle (« ⚡ Imprévus météorologiques »).
 *  - 26/12 23:48 : parcours, vols libres, scénarios et étapes sont rangés par aéronef dans aeronefs.ts.
 */
export const MENUCOURS_EXT = String.raw`(function(){ if (window.__PS_MENUCOURS__) return; window.__PS_MENUCOURS__ = 1;
var st = document.createElement('style'); st.id = 'ps-menucours';
st.textContent = '#menu #m-intro,#menu .acad-b,#menu #samenu,#menu .ps-qcm-menu{display:none!important}'
 + '#menu .ps-vers-cours{display:flex;flex-wrap:wrap;gap:0 22px;margin:26px 0 0;padding:10px 0 4px;border-top:1px solid #8a7c5a88}#menu .ps-vers-cours button{background:none!important;border:0!important;box-shadow:none!important;padding:0;min-height:42px;color:#3fd0ff;font:500 15px Inter,sans-serif;letter-spacing:0;text-transform:none;text-decoration:underline;cursor:pointer;text-shadow:none}'
 + '#menu #ps-wxb.ps-wx-in{position:static!important;display:inline-flex;align-items:center;margin:6px 0 12px;top:auto;right:auto}#menu .ps-wx-note{display:inline-block;margin-left:10px;font-size:12.5px;opacity:.75}';
document.head.appendChild(st);
function titres(){ var tm = document.getElementById('c-tm'), h = tm && tm.previousElementSibling; if (h && h.tagName === 'H2' && h.textContent !== 'Choix du moment du vol — heure de départ') h.textContent = 'Choix du moment du vol — heure de départ'; }
function deplaces(){ var box = document.querySelector('#menu .box'); if (!box) return;
  box.querySelectorAll('.card').forEach(function(c){ var b = c.querySelector('b'); if (c.tagName === 'BUTTON' && b && b.textContent.trim() === 'QCM') c.classList.add('ps-qcm-menu'); });
  if (!box.querySelector('.ps-vers-cours')) { var a = document.createElement('div'); a.className = 'ps-vers-cours';
    /* 22/12/2026 22:55 (auteur) : chaque entrée mène directement à sa page (l'Atelier des systèmes s'ouvre sur l'atelier, pas sur COURS) */
    a.setAttribute('role', 'navigation'); a.setAttribute('aria-label', 'Étudier'); a.innerHTML = [['intro', 'Introduction au projet'], ['niveau', 'Test de niveau'], ['acad', 'Académie'], ['sys', 'Atelier des systèmes'], ['qcm', 'QCM'], ['cours', 'Tous les cours']].map(function(q){ return '<button type="button" data-go="' + q[0] + '">' + q[1] + '</button>'; }).join('');
    a.querySelectorAll('[data-go]').forEach(function(b){ b.onclick = function(e){ e.preventDefault(); var k = b.dataset.go;
      try { if (k === 'intro') INTRO.open(); else if (k === 'niveau') INTRO.test(); else if (k === 'acad') ACAD.open(); else if (k === 'sys') SYSAT.open(); else if (k === 'qcm') qcmOpen(); else parent.location.hash = '#/cours'; } catch (er) { try { parent.location.hash = '#/cours'; } catch (e2) {} } }; });
    box.appendChild(a); }
  var pied = box.querySelector('.ps-vers-cours'); if (box.lastElementChild !== pied) box.appendChild(pied); }   /* 26/12/2026 20:50 (auteur) : plus au milieu de la liste des aéronefs, mais dans le pied de page */
function meteo(){ var b = document.getElementById('ps-wxb'), m = document.getElementById('menu'), box = m && m.querySelector('.box'); if (!b) return;
  var ouvert = m && !m.hidden && box;
  if (ouvert) { var h = document.getElementById('c-tm'); if (!h) return;
    var w = box.querySelector('.ps-wx-wrap'); if (!w) { w = document.createElement('div'); w.className = 'ps-wx-wrap'; w.innerHTML = '<span class="ps-wx-note">Météo du vol et incidents, appliqués au vol choisi</span>'; }
    if (!w.parentNode) h.after(w);
    if (b.parentNode !== w) { w.insertBefore(b, w.firstChild); b.classList.add('ps-wx-in'); } }
  else if (b.parentNode !== document.body) { b.classList.remove('ps-wx-in'); document.body.appendChild(b); } }
function tout(){ try { meteo(); } catch (e) {} try { titres(); } catch (e) {} try { deplaces(); } catch (e) {} }
try { if (typeof renderMenu === 'function') { var _r = renderMenu; renderMenu = function(){ var r = _r.apply(this, arguments); tout(); return r; }; } } catch (e) {}
setInterval(tout, 700); tout();
})();`;
