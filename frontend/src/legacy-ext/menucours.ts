/**
 * Menu du simulateur, réorganisé (demandes de l'auteur, 22/12/2026) :
 *  - 21:45 : Introduction au projet, test de niveau, Académie, Atelier des systèmes et QCM passent dans COURS (et ENTRÉE) ;
 *    ils sont retirés du menu du simulateur, qui garde ces liens dans son pied de page (26/12/2026 20:50). Les boutons de la barre de vol restent.
 *  - 21:47 : titres « Choix du moment du vol » et « Choix de l'aéronef » ; la ligne directrice de chaque appareil est
 *    placée dans sa boîte (le repère | mène toujours directement à l'étape).
 *  - 23/12 04:59 : « les parcours Paris ↔ La Réunion sont invisibles » : chaque boîte d'appareil liste maintenant tous ses parcours et
 *    vols (compagnie, sens, aéroports), qui lancent le vol comme le bloc Missions.
 *  - 22:50 : bouton « 🌦 Météo · incidents » placé dans les parcours du menu (avec le moment du vol, avant le choix de l'aéronef) au lieu de
 *    flotter par-dessus le menu ; en vol, il reprend sa place habituelle (« ⚡ Imprévus météorologiques »).
 *  - 21:48 : « Missions et vols libres — un clic lance » dans un bloc séparé, comme Scénarios (repliable), placé sous Scénarios.
 */
export const MENUCOURS_EXT = String.raw`(function(){ if (window.__PS_MENUCOURS__) return; window.__PS_MENUCOURS__ = 1;
var st = document.createElement('style'); st.id = 'ps-menucours';
st.textContent = '#menu #m-intro,#menu .acad-b,#menu #samenu,#menu .ps-qcm-menu{display:none!important}'
 + '#menu .ps-vers-cours{display:flex;flex-wrap:wrap;gap:0 22px;margin:26px 0 0;padding:10px 0 4px;border-top:1px solid #8a7c5a88}#menu .ps-vers-cours button{background:none!important;border:0!important;box-shadow:none!important;padding:0;min-height:42px;color:#3fd0ff;font:500 15px Inter,sans-serif;letter-spacing:0;text-transform:none;text-decoration:underline;cursor:pointer;text-shadow:none}'
 + '#c-ac.ps-acld{display:flex!important;flex-direction:column;gap:10px}#c-ac .ac-box{display:grid;grid-template-columns:minmax(230px,300px) 1fr;gap:10px;align-items:stretch;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:8px}'
 + '#c-ac .ac-box>.card{margin:0;min-width:0}#c-ac .ac-box>.ld-row{margin:0;min-width:0;overflow-x:auto}#menu .ld.ps-vide{display:none}'
 + '#menu .m2-mis.ps-bloc{margin:4px 0 14px;border:1px solid #7a2a24;border-radius:14px;padding:10px 12px;background:#1c1916}#menu .m2-mis.ps-bloc>h2{cursor:pointer;margin:0 0 6px}#menu .m2-mis.ps-bloc>h2:after{content:" ▾";color:#ff7a6e}#menu .m2-mis.ps-bloc.ps-ferme>h2:after{content:" ▸"}#menu .m2-mis.ps-ferme>*:not(h2){display:none}'
 + '#menu .m2-mis.ps-bloc .m2-mg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:8px}#menu .m2-mis.ps-bloc .m2-card{border:1px solid #2b3d50;border-radius:12px;padding:9px 11px;background:#1d1b18;display:flex;flex-direction:column;gap:3px}'
 + '#menu .m2-mis.ps-bloc .m2-card small{font:700 10.5px Barlow Condensed,sans-serif;letter-spacing:.12em;color:#3fd0ff;text-transform:uppercase}#menu .m2-mis.ps-bloc .m2-card b{font-size:14px}#menu .m2-mis.ps-bloc .m2-card span{font-size:12px;opacity:.8}'
 + '#menu .m2-mis.ps-bloc .m2-ab{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}#menu .m2-mis.ps-bloc .m2-ab button{font:600 12.5px Inter,sans-serif;padding:6px 9px;border-radius:8px;border:1px solid #3fd0ff}'
 + '#menu #ps-wxb.ps-wx-in{position:static!important;display:inline-flex;align-items:center;margin:6px 0 12px;top:auto;right:auto}#menu .ps-wx-note{display:inline-block;margin-left:10px;font-size:12.5px;opacity:.75}'
 + '#c-ac .ac-mis{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:2px}#c-ac .ac-mis small{font:700 10.5px Barlow Condensed,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin-right:4px}'
 + '#c-ac .ac-mis button{font:600 12px Inter,sans-serif;padding:5px 9px;border-radius:8px;border:1px solid #3fd0ff}#c-ac .ac-mis button.full{border-color:#e8322a}'
 + '@media (max-width:760px){#c-ac .ac-box{grid-template-columns:1fr}}';
document.head.appendChild(st);
function titres(){ var tm = document.getElementById('c-tm'), h = tm && tm.previousElementSibling; if (h && h.tagName === 'H2' && h.textContent !== 'Choix du moment du vol — heure de départ') h.textContent = 'Choix du moment du vol — heure de départ';
  var ac = document.getElementById('c-ac'), h2 = ac && ac.previousElementSibling; if (h2 && h2.tagName === 'H2' && h2.textContent !== 'Choix de l\'aéronef — un clic lance le parcours') h2.textContent = 'Choix de l\'aéronef — un clic lance le parcours'; }
function deplaces(){ var box = document.querySelector('#menu .box'); if (!box) return;
  box.querySelectorAll('.card').forEach(function(c){ var b = c.querySelector('b'); if (c.tagName === 'BUTTON' && b && b.textContent.trim() === 'QCM') c.classList.add('ps-qcm-menu'); });
  if (!box.querySelector('.ps-vers-cours')) { var a = document.createElement('div'); a.className = 'ps-vers-cours';
    /* 22/12/2026 22:55 (auteur) : chaque entrée mène directement à sa page (l'Atelier des systèmes s'ouvre sur l'atelier, pas sur COURS) */
    a.setAttribute('role', 'navigation'); a.setAttribute('aria-label', 'Étudier'); a.innerHTML = [['intro', 'Introduction au projet'], ['niveau', 'Test de niveau'], ['acad', 'Académie'], ['sys', 'Atelier des systèmes'], ['qcm', 'QCM'], ['cours', 'Tous les cours']].map(function(q){ return '<button type="button" data-go="' + q[0] + '">' + q[1] + '</button>'; }).join('');
    a.querySelectorAll('[data-go]').forEach(function(b){ b.onclick = function(e){ e.preventDefault(); var k = b.dataset.go;
      try { if (k === 'intro') INTRO.open(); else if (k === 'niveau') INTRO.test(); else if (k === 'acad') ACAD.open(); else if (k === 'sys') SYSAT.open(); else if (k === 'qcm') qcmOpen(); else parent.location.hash = '#/cours'; } catch (er) { try { parent.location.hash = '#/cours'; } catch (e2) {} } }; });
    box.appendChild(a); }
  var pied = box.querySelector('.ps-vers-cours'); if (box.lastElementChild !== pied) box.appendChild(pied); }   /* 26/12/2026 20:50 (auteur) : plus au milieu de la liste des aéronefs, mais dans le pied de page */
function lignes(){ var ac = document.getElementById('c-ac'), ld = document.querySelector('#menu .ld'); if (!ac || !ld) return;
  var n = 0;
  ac.querySelectorAll(':scope > [data-ac], :scope > .ac-box').forEach(function(el){ var card = el.classList.contains('ac-box') ? el.querySelector('[data-ac]') : el; if (!card) return; var k = card.dataset.ac;
    var box = el.classList.contains('ac-box') ? el : null;
    if (!box) { box = document.createElement('div'); box.className = 'ac-box'; box.dataset.k = k; card.before(box); box.appendChild(card); }
    var row = ld.querySelector('.ld-row[data-k="' + k + '"]'); if (row) { var old = box.querySelector('.ld-row'); if (old && old !== row) old.remove(); box.appendChild(row); n++; } });
  if (n || ac.querySelector('.ac-box')) ac.classList.add('ps-acld');
  ld.classList.toggle('ps-vide', !ld.querySelector('.ld-row')); }
var misFerme = false;
function missions(){ var ms = document.querySelector('#menu .m2-mis'), sc = document.getElementById('ps-scn-top'); if (!ms) return;
  ms.classList.add('ps-bloc'); ms.classList.toggle('ps-ferme', misFerme);
  var h = ms.querySelector('h2'); if (h && !h.dataset.ps) { h.dataset.ps = 1; h.title = 'Replier / déplier'; h.onclick = function(){ misFerme = !misFerme; ms.classList.toggle('ps-ferme', misFerme); }; }
  if (sc && sc.parentNode && sc.nextElementSibling !== ms) sc.after(ms); }
function meteo(){ var b = document.getElementById('ps-wxb'), m = document.getElementById('menu'), box = m && m.querySelector('.box'); if (!b) return;
  var ouvert = m && !m.hidden && box;
  if (ouvert) { var ac = document.getElementById('c-ac'), h = ac && ac.previousElementSibling; if (!h || h.parentNode !== box) return;
    var w = box.querySelector('.ps-wx-wrap'); if (!w) { w = document.createElement('div'); w.className = 'ps-wx-wrap'; w.innerHTML = '<span class="ps-wx-note">Météo du vol et incidents, appliqués au parcours choisi ci-dessous</span>'; }
    if (w.nextElementSibling !== h) box.insertBefore(w, h);
    if (b.parentNode !== w) { w.insertBefore(b, w.firstChild); b.classList.add('ps-wx-in'); } }
  else if (b.parentNode !== document.body) { b.classList.remove('ps-wx-in'); document.body.appendChild(b); } }
function parcoursAppareils(){ var ac = document.getElementById('c-ac'); if (!ac || typeof MISSIONS === 'undefined') return;
  ac.querySelectorAll('.ac-box').forEach(function(box){ var k = box.dataset.k; if (!k || box.querySelector('.ac-mis')) return;
    var L = Object.keys(MISSIONS).filter(function(m){ var x = MISSIONS[m]; return x && x.ac === k && !x.soon && !x.link && !x.retire; }); if (!L.length) return;
    L.sort(function(a, b){ return (MISSIONS[b].full ? 1 : 0) - (MISSIONS[a].full ? 1 : 0); });
    var d = document.createElement('div'); d.className = 'ac-mis';
    d.innerHTML = '<small>Parcours et vols de cet appareil</small>' + L.map(function(m){ return '<button type="button" class="' + (MISSIONS[m].full ? 'full' : '') + '" data-ami="' + m + '" title="' + String(MISSIONS[m].d || '').replace(/"/g, '&quot;') + '">▶ ' + String(MISSIONS[m].n).replace(/^Parcours pilote complet /, 'Parcours complet ') + '</button>'; }).join('');
    d.querySelectorAll('[data-ami]').forEach(function(b){ b.onclick = function(){ var t = document.querySelector('#menu .m2-mis [data-mi="' + b.dataset.ami + '"][data-k="' + k + '"]'); if (t && !t.offsetParent) t = null; if (t) t.click(); else { try { parent.location.hash = '#/simulateur/go:' + k + ':' + b.dataset.ami + ':guide'; } catch (er) {} } }; });
    box.appendChild(d); }); }
function tout(){ try { parcoursAppareils(); } catch (e) {}  try { meteo(); } catch (e) {}  try { missions(); } catch (e) {}  try { titres(); } catch (e) {} try { deplaces(); } catch (e) {} try { lignes(); } catch (e) { console.warn('ligne directrice', e); } }
try { if (typeof renderMenu === 'function') { var _r = renderMenu; renderMenu = function(){ var r = _r.apply(this, arguments); tout(); return r; }; } } catch (e) {}
setInterval(tout, 700); tout();
})();`;
