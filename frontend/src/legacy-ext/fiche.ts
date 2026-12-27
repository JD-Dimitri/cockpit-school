/**
 * Fiche de l'appareil dans le simulateur (demande de l'auteur du 20/11 20:12) : choix de l'aéronef → fiche → simulateur.
 * Toucher un appareil du menu du moteur ouvre sa fiche (illustration, caractéristiques, tous ses parcours) ; un bouton de la
 * fiche lance le vol par les gestes du menu d'origine (mode coché puis appareil ou mission). Le contenu de l'ancienne page
 * « Parcours » est ainsi dans le choix des aéronefs, en deux touchers.
 * Posé dans le document du moteur dès son chargement (texte ajouté avant </body>) : rien ne dépend de l'accès au cadre
 * depuis la page, qui n'est pas toujours permis (aperçu de fichier sur téléphone).
 * Caractéristiques : réglages du simulateur (objet AC du moteur), pas des données constructeur certifiées.
 */
const SCRIPT = String.raw`(function(){
var IMG = __IMG__, CRED = __CRED__;
window.__PS_FICHE_IMG__ = IMG;
var BYP = 0; window.__PS_BYP__ = 0;
var st = document.createElement('style');
st.textContent = '#ps-fiche{position:fixed;inset:0;z-index:90;background:rgba(3,8,14,.86);overflow:auto;padding:16px}'
 + '#ps-fiche .w{max-width:760px;margin:0 auto;background:#1a1815;border:1px solid #1f3a52;border-radius:14px;padding:16px;color:#e6f1fa;font:14px/1.45 Inter,system-ui,sans-serif}'
 + '#ps-fiche .top{display:flex;justify-content:space-between;align-items:center;gap:8px}#ps-fiche .top button{font:600 14px Inter,sans-serif;padding:8px 12px;border-radius:9px;border:1px solid #3fd0ff;background:#24221f;color:#fff}'
 + '#ps-fiche img{width:100%;max-height:240px;object-fit:cover;border-radius:10px;margin:10px 0 2px}#ps-fiche figcaption{font-size:11px;opacity:.75}#ps-fiche figcaption a{color:inherit}'
 + '#ps-fiche h2{margin:10px 0 2px;font-size:22px}#ps-fiche .sub{opacity:.75;margin:0 0 8px}#ps-fiche h3{margin:14px 0 6px;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#3fd0ff}'
 + '#ps-fiche table{width:100%;border-collapse:collapse}#ps-fiche th,#ps-fiche td{padding:5px 4px;border-bottom:1px solid #32302d;text-align:left;font-size:13px}#ps-fiche th{font-weight:500;opacity:.75}'
 + '#ps-fiche .go{display:block;width:100%;text-align:left;margin:6px 0;padding:11px 12px;border-radius:10px;border:1px solid #3fd0ff;background:#24221f;color:#fff;font:600 14px Inter,sans-serif;cursor:pointer}'
 + '#ps-fiche .go.full{border-color:#f0463a;background:#1c1a17}#ps-fiche .go small{display:block;font-weight:400;opacity:.75;margin-top:2px}#ps-fiche .note{font-size:12px;opacity:.65;margin-top:10px}'
 + '#ps-fiche .pc{border:1px solid #2c3f52;border-radius:12px;padding:10px 12px 6px;margin:10px 0;background:#1d1b18}#ps-fiche .pc.full{border-color:#7a2a24}#ps-fiche .pc h4{margin:0 0 2px;font-size:15px;line-height:1.3}#ps-fiche .pc h4 .pn{color:#3fd0ff;text-transform:uppercase;letter-spacing:.05em;margin-right:6px}#ps-fiche .pc.full h4 .pn{color:#ff7a6e}#ps-fiche .pc .pd{margin:2px 0 6px;font-size:12.5px;opacity:.78}#ps-fiche .pc .go{margin:5px 0 5px 10px;width:calc(100% - 10px);padding:9px 12px}#ps-fiche .pc .go b{color:#3fd0ff;margin-right:6px}';
document.head.appendChild(st);
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function n(v, u, d){ return v == null || isNaN(v) ? null : Number(v).toLocaleString('fr-FR', { maximumFractionDigits: d || 0 }) + (u ? ' ' + u : ''); }
function fullOf(k){ try { if (window.FULLOF) return FULLOF(k); } catch (e) {} return AC[k].kind === 'fw' ? 'full-fw' : 'full-rw'; }
/* mêmes règles que la page Parcours (parcours.ts) : parcours complet de l'appareil, puis missions et scénarios */
function list(k){
  var keys = Object.keys(AC), fulls = {}, out = [];
  keys.forEach(function(x){ fulls[fullOf(x)] = 1; });
  var f = fullOf(k); if (MISSIONS[f]) out.push({ key: f, n: MISSIONS[f].n, d: MISSIONS[f].d, full: true });
  var fwK = keys.filter(function(x){ return AC[x].kind === 'fw' && !AC[x].sep; }), rwK = keys.filter(function(x){ return AC[x].kind !== 'fw'; });
  Object.keys(MISSIONS).forEach(function(key){ var m = MISSIONS[key];
    if ((/^full|^parcours/.test(key) && !/^full-(777|lj60)/.test(key)) || fulls[key] || m.soon || m.link || /^sc-/.test(key)) return;   /* 21/12 : les scénarios ne sont plus dans les parcours, ils ont leur rubrique en tête du simulateur */
    var ks = m.acs ? m.acs.filter(function(x){ return AC[x]; }) : m.ac ? [m.ac] : m.fw ? fwK : m.rw ? rwK : [];
    if (AC[k].ownMis && m.ac !== k) return;   // appareil militaire : ses propres missions seulement
    if (ks.indexOf(k) >= 0) out.push({ key: key, n: m.n, d: m.d, full: false }); });
  return out;
}
function rows(a){
  var e = a.ext || {}, r = a.kind === 'fw'
    ? [['Type', 'Avion' + (a.sep ? ' école' : '')], ['Masse de référence', n(a.m / 1000, 't', 1)], ['Poussée maximale (total)', n(a.Tmax && a.Tmax / 1000, 'kN')],
       ['VR / V2', a.Vr ? n(a.Vr, 'kt') + ' / ' + (n(a.V2, 'kt') || '—') : null], ['VMO / MMO', a.Vmo ? n(a.Vmo, 'kt') + ' / ' + (a.Mmo || '—') : null],
       ['Plafond', n(a.ceil, 'ft')], ['Longueur / envergure', e.len ? n(e.len, 'm', 1) + ' / ' + (n(e.span, 'm', 2) || '—') : null]]
    : [['Type', 'Hélicoptère ' + (a.twin ? 'biturbine' : 'monomoteur')], ['Masse de référence', n(a.m, 'kg')], ['VNE', n(a.Vne, 'kt')],
       ['Longueur / rotor', e.len ? n(e.len, 'm', 1) + ' / ' + (n(e.rotor, 'm', 1) || '—') : null]];
  return r.filter(function(x){ return x[1]; });
}
function close(){ var d = document.getElementById('ps-fiche'); if (d) d.remove(); }
function go(k, mi, mode){
  var p = document.getElementById('m-peda'), a = document.getElementById('m-auto');
  if (p) p.checked = mode === 'guide'; if (a) a.checked = mode === 'auto';
  try { localStorage.setItem('sim-intro', '1'); } catch (e) {}
  selAC = k; renderMenu();
  var b = fullOf(k) === mi ? document.querySelector('#c-ac [data-ac="' + k + '"]') : document.querySelector('.m2-mis [data-mi="' + mi + '"][data-k="' + k + '"]');
  close(); if (!b) return; BYP = 1; try { b.click(); } finally { BYP = 0; }
}
/* 21/12/2026 (auteur : « PARCOURS 1 / BOEING : → PÉDAGOGIQUE → automatique… ; on garde les descriptions mais on ne répète pas le nom
   du même aéronef ») : un bloc par parcours, numéroté, avec ses modes en sous-choix ; le nom de l'appareil de la fiche est retiré des
   intitulés et des descriptions (il est déjà en titre de la fiche). */
var ALIAS = { a320: ['Airbus A320-200', 'A320-200', 'A320'], b777: ['Boeing 777-300ER', '777-300ER', 'Boeing 777', '777'], a350: ['Airbus A350-900', 'A350-900', 'A350'], a330: ['Airbus A330-900 (A330neo)', 'Airbus A330-900', 'A330-900', 'A330neo', 'A330'], lj60: ['Learjet 60'],
  c172: ['Cessna 172P Skyhawk', 'Cessna 172P', 'Cessna 172', 'C172'], rafale: ['Dassault Rafale M (tandem simulé)', 'Dassault Rafale M', 'Rafale M', 'Rafale'], h125: ['Airbus H125 (AS350 B3)', 'Airbus H125', 'H125'],
  r44: ['Robinson R44 Raven II', 'Robinson R44', 'R44'], s76: ['Sikorsky S-76B', 'S-76B', 'S-76'] };
function rx(t){ return t.replace(new RegExp('[-.*+?^$' + '{}()|[\\]\\\\]', 'g'), '\\$&'); }
function sans(txt, k){ var t = String(txt || ''), L = (ALIAS[k] || []).concat(AC[k] && AC[k].name ? [AC[k].name] : []).sort(function(a, b){ return b.length - a.length; });
  t = t.replace(/^Parcours pilote complet\s*/i, '').replace(/^Parcours\s+/i, '');
  L.forEach(function(a){ t = t.replace(new RegExp('(^|[\\s(·/,])' + rx(a) + '(?=[\\s.,·)/:]|$)', 'g'), '$1'); });
  t = t.replace(/\(\s*\)/g, '').replace(/\s*·\s*(·\s*)+/g, ' · ').replace(/^[\s·\/,.:–-]+/, '').replace(/[\s·\/,:–-]+$/, '').replace(/\s{2,}/g, ' ').trim();
  t = t.replace(/^\(([^)]*)\)\s*,?\s*/, '$1, ');
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''; }
window.__PS_FICHE_SANS__ = sans;
function open(k){
  var a = AC[k]; if (!a) return; close();
  var L = list(k), d = document.createElement('div'); d.id = 'ps-fiche'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Fiche ' + a.name);
  d.innerHTML = '<div class="w"><div class="top"><button type="button" data-x>← Appareils</button><small>' + (a.kind === 'fw' ? 'Avion' : 'Hélicoptère') + '</small></div>'
    + (IMG[k] ? '<figure style="margin:0"><img src="' + IMG[k] + '" alt="' + esc(CRED[k] ? CRED[k].alt : '') + '"><figcaption>' + (CRED[k] ? '<a href="' + esc(CRED[k].url) + '" target="_blank" rel="noopener">' + esc(CRED[k].text) + '</a>' : 'Illustration générée, pas une photo') + '</figcaption></figure>' : '')
    + '<h2>' + esc(a.name) + '</h2><p class="sub">' + esc(a.sub) + '</p>'
    + '<table><tbody>' + rows(a).map(function(r){ return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>'
    + '<h3>Choisissez votre parcours</h3>'
    + L.map(function(x){ x.full = x.full || /^full/.test(x.key); return x; }).sort(function(p, q){ return (q.full ? 1 : 0) - (p.full ? 1 : 0); }).map(function(x, i){ var m = MISSIONS[x.key] || {}, propre = x.full || m.ac === k, t = propre ? (sans(x.n, k) || x.n) : x.n, d = x.d ? (propre ? sans(x.d, k) : String(x.d)) : '', auto = x.full || a.ownMis;   /* parcours complets en tête ; nom de l'appareil retiré seulement des parcours propres à l'appareil (un scénario commun garde le nom de l'avion de l'événement réel) */
        return '<section class="pc' + (x.full ? ' full' : '') + '"><h4><span class="pn">Parcours ' + (i + 1) + '</span>' + esc(t) + '</h4>' + (d ? '<p class="pd">' + esc(d.slice(0, 220)) + (d.length > 220 ? '…' : '') + '</p>' : '')
          + '<button type="button" class="go' + (x.full ? ' full' : '') + '" data-mi="' + x.key + '" data-mode="guide"><b>→</b>Pédagogique<small>Étapes numérotées, actions guidées' + (x.full ? ', calculs papier' : '') + '</small></button>'
          + (auto ? '<button type="button" class="go' + (x.full ? ' full' : '') + '" data-mi="' + x.key + '" data-mode="auto"><b>→</b>Automatique<small>Le simulateur fait tout le vol, vous regardez et écoutez</small></button>' : '')
          + '</section>'; }).join('')
    + '<p class="note">Caractéristiques : réglages du simulateur [SIMULÉ], pas des données constructeur certifiées.</p></div>';
  document.body.appendChild(d); d.scrollTop = 0;
  d.querySelector('[data-x]').onclick = close;
  d.addEventListener('click', function(e){ if (e.target === d) close(); });
  d.querySelectorAll('.go').forEach(function(b){ b.onclick = function(){ go(k, b.dataset.mi, b.dataset.mode); }; });
}
window.__PS_FICHE__ = open;
/* ---------- rubrique SCÉNARIOS en tête du menu du simulateur (auteur, 21/12/2026 09:01 : « réorganiser tous les scénarios et les intégrer au
   début du simulateur, mais pas dans les parcours eux-mêmes ») : reconstitutions historiques puis scénarios fictifs d'entraînement, chacun
   avec ses appareils ; les missions-scénarios (sc-…) et les scénarios pédagogiques détaillés (avec débriefing) sont réunis ici. ---------- */
var st2 = document.createElement('style');
st2.textContent = '#ps-scn-top{margin:4px 0 14px;border:1px solid #7a2a24;border-radius:14px;padding:10px 12px;background:#1c1916}#ps-scn-top>h2{margin:0 0 2px}#ps-scn-top .sn{font-size:12.5px;opacity:.75;margin:0 0 8px}'
 + '#ps-scn-top h3{font:700 13px Barlow Condensed,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#ff7a6e;margin:10px 0 6px}#ps-scn-top .sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:8px}'
 + '#ps-scn-top .sc{border:1px solid #2b3d50;border-radius:12px;padding:9px 11px;background:#1d1b18;display:flex;flex-direction:column;gap:3px}#ps-scn-top .sc b{font-size:14px}#ps-scn-top .sc span{font-size:12px;opacity:.78}#ps-scn-top .sc small{font:700 10.5px Barlow Condensed,sans-serif;letter-spacing:.12em;color:#3fd0ff;text-transform:uppercase}'
 + '#ps-scn-top .ab{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}#ps-scn-top .ab button{font:600 12.5px Inter,sans-serif;padding:6px 9px;border-radius:8px;border:1px solid #3fd0ff;background:#24221f;color:#fff;cursor:pointer}#ps-scn-top .ab button.d{border-color:#f0463a}'
 + '#ps-scn-top details>summary{cursor:pointer;list-style:none}#ps-scn-top details>summary::-webkit-details-marker{display:none}#ps-scn-top details>summary h2:after{content:" ▾";color:#ff7a6e}#ps-scn-top details:not([open])>summary h2:after{content:" ▸"}';
document.head.appendChild(st2);
var HIST = { 'sc-1549': 1, 'sc-9525': 1, 'sc-n722': 1, 'sc-s76': 1 }, LIEN = { 'sc-1549': 'US1549' };
function acsOf(key){ var m = MISSIONS[key] || {}, keys = Object.keys(AC); var fwK = keys.filter(function(x){ return AC[x].kind === 'fw' && !AC[x].sep; }), rwK = keys.filter(function(x){ return AC[x].kind !== 'fw'; });
  var mi = typeof MI_AC !== 'undefined' ? MI_AC[key] : null; return m.acs ? m.acs.filter(function(x){ return AC[x]; }) : mi ? [mi] : m.ac ? [m.ac] : m.fw ? fwK : m.rw ? rwK : []; }
function court(k){ return (AC[k] && AC[k].name || k).replace(/^(Airbus|Boeing|Dassault|Sikorsky|Robinson|Cessna)\s+/, '').replace(/\s*\(.*\)$/, ''); }
function scnTop(){ var box = document.querySelector('#menu .box'); if (!box) return;
  /* les missions-scénarios restent dans la liste d'origine (leurs boutons servent au lancement) mais n'y sont plus affichées */
  var nomsSc = {}; Object.keys(MISSIONS).forEach(function(k){ if (/^sc-/.test(k)) nomsSc[MISSIONS[k].n] = 1; });
  box.querySelectorAll('.m2-mis .m2-card').forEach(function(c){ var t = c.querySelector('b'); if (c.querySelector('[data-mi^="sc-"]') || (t && nomsSc[t.textContent])) c.style.display = 'none'; });
  var h2 = box.querySelector('.m2-mis h2'); if (h2) h2.textContent = 'Missions et vols libres — un clic lance';
  var S0 = []; try { S0 = SCNS || []; } catch (e) {}
  var mk = Object.keys(MISSIONS).filter(function(k){ return /^sc-/.test(k); });
  function carte(o){ return '<div class="sc"><small>' + o.tag + '</small><b>' + esc(o.n) + '</b>' + (o.d ? '<span>' + esc(String(o.d).slice(0, 190)) + (String(o.d).length > 190 ? '…' : '') + '</span>' : '') + '<div class="ab">' + o.b + '</div></div>'; }
  function mis(k){ var m = MISSIONS[k], lk = LIEN[k] && S0.find(function(x){ return x.id === LIEN[k]; });
    if (m.link || m.soon) return carte({ tag: HIST[k] ? 'Reconstitution' : 'Scénario fictif', n: m.n, d: m.d, b: m.link ? '<a href="' + esc(m.link) + '" target="_blank" rel="noopener" style="color:#3fd0ff;font-size:12.5px">Ouvrir l\'étude ↗</a>' : '<span>À venir</span>' });
    var nn = String(m.n).replace(/^Scénario fictif\s*·\s*/, ''); nn = nn.charAt(0).toUpperCase() + nn.slice(1);
    return carte({ tag: HIST[k] ? 'Reconstitution' : 'Scénario fictif', n: nn, d: m.d, b: acsOf(k).map(function(a){ return '<button type="button" data-smi="' + k + '" data-sk="' + a + '">▶ ' + esc(court(a)) + '</button>'; }).join('') + (lk ? '<button type="button" class="d" data-scn="' + lk.id + '">▶ Version détaillée avec débriefing</button>' : '') }); }
  function base(x){ var n = String(x.name), c = court(x.ac); return n.replace(new RegExp('\\s*·\\s*' + c.replace(/[-.()]/g, '.') + '\\s*$'), '').replace(/\s*·\s*(Boeing 777|A350-900|Learjet 60|Cessna 172)\s*$/, ''); }
  function grp(list){ var G = [], ix = {}; list.forEach(function(x){ var b = base(x); if (ix[b] == null) { ix[b] = G.length; G.push({ n: b, d: x.context, cat: x.cat, L: [] }); } G[ix[b]].L.push(x); }); return G; }
  function det(g){ return carte({ tag: g.cat === 'B' ? 'Reconstitution · débriefing' : 'Entraînement · débriefing', n: g.n, d: g.d, b: g.L.map(function(x){ return '<button type="button" class="d" data-scn="' + x.id + '">▶ ' + esc(court(x.ac)) + '</button>'; }).join('') }); }
  var lies = {}; Object.keys(LIEN).forEach(function(k){ lies[LIEN[k]] = 1; });
  var H = mk.filter(function(k){ return HIST[k]; }).map(mis).concat(grp(S0.filter(function(x){ return x.cat === 'B' && !lies[x.id]; })).map(det)),
      F = mk.filter(function(k){ return !HIST[k]; }).map(mis).concat(grp(S0.filter(function(x){ return x.cat === 'A'; })).map(det));
  var el = document.getElementById('ps-scn-top'), open0 = el ? el.querySelector('details').open : true;
  if (!el) { el = document.createElement('section'); el.id = 'ps-scn-top'; var sub = box.querySelector('.sub'); if (sub && sub.parentNode === box) sub.after(el); else box.insertBefore(el, box.firstChild); }
  el.innerHTML = '<details' + (open0 ? ' open' : '') + '><summary><h2>Scénarios — reconstitutions et urgences</h2></summary><p class="sn">Séparés des parcours : situations d\'entraînement (pannes, urgences) et reconstitutions d\'événements réels d\'après les rapports officiels. Une reconstitution n\'est jamais une reproduction exacte [SIMULÉ].</p>'
    + '<h3>Reconstitutions historiques</h3><div class="sg">' + H.join('') + '</div><h3>Scénarios fictifs d\'entraînement</h3><div class="sg">' + F.join('') + '</div></details>';
  el.querySelectorAll('[data-smi]').forEach(function(b){ b.onclick = function(e){ e.preventDefault(); var t = box.querySelector('.m2-mis [data-mi="' + b.dataset.smi + '"][data-k="' + b.dataset.sk + '"]'); if (t) { BYP = 1; try { t.click(); } finally { BYP = 0; } } }; });
  el.querySelectorAll('[data-scn]').forEach(function(b){ b.onclick = function(e){ e.preventDefault(); try { scnStart(b.dataset.scn); } catch (er) { console.warn('scénario', er); } }; });
}
try { if (typeof renderMenu === 'function') { var _rmS = renderMenu; renderMenu = function(){ var r = _rmS.apply(this, arguments); try { scnTop(); } catch (e) { console.warn('rubrique scénarios', e); } return r; }; setTimeout(function(){ try { scnTop(); } catch (e) {} }, 0); } } catch (e) {}
window.__PS_SCNTOP__ = scnTop;

/* Calculateur (24/11/2026) : bouton « 🧮 Calculatrice » de la barre ; la page affiche le module par-dessus le simulateur.
   Mode automatique (observation) → version « cours » ; vol libre et mode guidé → version « simulateur » et pause du vol,
   reprise à la fermeture (seulement si c'est le calculateur qui a mis en pause). Échange par messages (sans accès au cadre). */
/* Vol en cours (menu fermé) signalé à la page, qui masque la bande du site (C12) ; fonctionne sans accès au cadre (24/11/2026) */
var VOL0 = null;
setInterval(function(){ try { var m = document.getElementById('menu'), v = !!(m && m.hidden); if (v !== VOL0) { VOL0 = v; parent.postMessage({ type: 'ps-vol', vol: v }, '*'); } } catch (e) {} }, 400);
/* Voix plus posées (demande de l'auteur du 24/11/2026 19:25) : dialogues pilote / copilote / contrôle (selon la position de
   l'avion) à vitesse normale et posée. Toutes les voix de synthèse passent ici (moteur et extensions) : vitesse ramenée
   entre 0,85 et 0,95 (avant : 0,97 à 1,12), hauteur de voix (rôle) inchangée. */
try {
  if (window.speechSynthesis && !speechSynthesis.__psRate) {
    var sp0 = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = function(u){ try { if (u && u.text && u.text.trim()) u.rate = Math.max(0.85, Math.min(0.95, (u.rate || 1) * 0.88)); } catch (e) {} return sp0(u); };
    speechSynthesis.__psRate = true;
  }
} catch (e) {}
var CALCP = false;
window.__PS_CALC__ = function(){
  var auto = false; try { auto = !!(AUTO && AUTO.on); } catch (e) {}
  if (!auto) { try { if (!paused) { var bp = document.getElementById('b-pause'); if (bp) { bp.click(); CALCP = true; } } } catch (e) {} }
  try { parent.postMessage({ type: 'ps-calc-open', variant: auto ? 'cours' : 'simulateur' }, '*'); } catch (e) {}
};
window.addEventListener('message', function(e){
  if (e.source !== window.parent || !e.data || e.data.type !== 'ps-calc-closed') return;
  if (CALCP) { CALCP = false; try { if (paused) { var bp = document.getElementById('b-pause'); if (bp) bp.click(); } } catch (x) {} }
});
/* Fin du parcours (20/11 23:21) : une fois les dernières procédures faites (« Terminer »), tous les écrans se referment :
   panneau plafond, pylône, carte, radio, documents, check-list, tablette, sous-titres de l'équipage, planche de bord 2D. */
window.__PS_ENDALL__ = function(){
  function off(id, btn){ var e = document.getElementById(id); if (e) e.hidden = true; var b = btn && document.getElementById(btn); if (b) b.classList.remove('on'); }
  try { ovhPinned = false; } catch (e) {}
  off('ovh', 'b-ovh'); off('ped', 'b-ped'); off('help');
  var mw = document.getElementById('mapw'); if (mw && !mw.hidden) { var bm = document.getElementById('b-map'); if (bm) bm.click(); if (!mw.hidden) mw.hidden = true; }
  try { if (typeof atcOpen === 'function') atcOpen(false); } catch (e) {}
  try { if (window.DOCS && DOCS.cur && DOCS.cur()) DOCS.close(); } catch (e) {}
  try { var ck = document.getElementById('ckl'); if (ck && !ck.hidden) ck.hidden = true; } catch (e) {}
  ['ps-efb', 'ps-eq', 'ps-ta', 'ps-arrow'].forEach(function(id){ var e = document.getElementById(id); if (e) e.style.display = 'none'; });
  try { if (!scrHidden) { var s = [].slice.call(document.querySelectorAll('#bar button')).find(function(b){ return /Masquer écrans/i.test(b.textContent); }); if (s) s.click(); } } catch (e) {}
  try { var g = document.getElementById('guide'); if (g) g.classList.add('min'); } catch (e) {}
};
/* Bas du poste de pilotage pour les 8 appareils (20/11 20:53) : planche de bord (face), pylône central, plancher, parois basses.
   Repère : œil du pilote (0,0,0), x vers la droite, y vers le haut, z vers l'arrière ; cx = axe de l'appareil. Cotes [ESTIMÉ]. */
window.__PS_LOWER__ = function(g, k, cx, box, M){
  var air = k === 'a320' || k === 'b777' || k === 'a350' || k === 'a330', heli = k === 'h125' || k === 'r44';
  var W = k === 'b777' ? 1.45 : k === 'a350' || k === 'a330' ? 1.4 : k === 'a320' ? 1.3 : k === 's76' ? 0.95 : k === 'lj60' ? 0.85 : k === 'c172' ? 0.56 : k === 'r44' ? 0.62 : 0.72;
  var gz = k === 'lj60' ? -0.78 : air || k === 's76' ? -0.95 : -0.72, y0 = k === 'c172' ? -0.29 : -0.35;
  /* 23/12/2026 (GO_COCKPIT_3D_REALISM_TOTAL § 04, occultation involontaire) : la face basse était posée 0,2 m DEVANT la planche
     d'instruments du poste 3D sur le C172 et les hélicoptères (face à z −0,78, instruments à z −0,95) et masquait les cadrans.
     La face se place désormais juste derrière la planche d'instruments quand le poste 3D en définit une. */
  try { var PD = window.P3D && P3D.DATA && P3D.DATA[k]; if (PD && typeof PD.z === 'number' && PD.z - 0.01 < gz - 0.06) gz = PD.z - 0.09; /* marge de 0,15 m : planche 3D inclinée et décalée par rapport au repère de l'œil */ } catch (e) {}
  var face = M(k === 'b777' ? 0x2f2b28 : 0x2a2e33), ped = M(k === 'b777' ? 0x3b3631 : 0x3a4048), floor = M(0x1c1e21), wall = M(k === 'c172' ? 0x8c8577 : 0x30353b);
  var yF = air ? -1.25 : -1.1;                                                        // plancher sous les pieds
  box(g, 2 * W, y0 - yF, 0.06, face, cx, (y0 + yF) / 2, gz - 0.06);                  // face de la planche de bord, jusqu'au plancher
  box(g, 2 * W + 0.1, 0.04, 2.4, floor, cx, yF, gz + 1.1);                          // plancher
  [-1, 1].forEach(function(s){ box(g, 0.05, y0 - yF + 0.1, 2.4, wall, cx + s * W, (y0 + yF) / 2, gz + 1.1); });   // parois basses
  if (!heli) box(g, air ? 0.5 : 0.3, 0.32, air ? 1.0 : 0.6, ped, cx, yF + 0.2, gz + (air ? 0.55 : 0.4));            // pylône central
  else box(g, 0.22, 0.25, 0.45, ped, cx, yF + 0.15, gz + 0.3);                                                       // console centrale
};
/* Écran de départ (demande de l'auteur du 20/11 20:27) : reste affiché tant qu'on n'a pas touché « Démarrer » ; ensuite le
   choix de l'appareil. Pas d'écran de départ quand un vol est lancé directement (cours, parcours) ; jamais par-dessus un vol. */
if (window.__PS_START__) {
  /* l'écran est posé dès l'ouverture du document (au début de <body>, voir startEarly) : il ne s'affiche qu'une fois */
  var sc = document.getElementById('ps-start');
  if (!sc) { sc = document.createElement('div'); sc.id = 'ps-start'; sc.innerHTML = __START_HTML__;
    var sst = document.createElement('style'); sst.textContent = __START_CSS__; document.head.appendChild(sst); document.body.appendChild(sc); }
  /* 15/12/2026 19:07 (« au 1er clic sur Démarrer le simulateur doit se lancer tout de suite ») : l'introduction du moteur (#intro, plan 95)
     passait au-dessus de l'écran de départ et prenait le premier toucher. L'écran de départ passe au premier plan et « Démarrer » ferme aussi
     l'introduction (toujours accessible par le bouton INTRODUCTION). */
  sc.style.zIndex = '120';
  /* 16/12/2026 10:38 (« le simulateur doit se lancer au 1er clic ») : deux causes corrigées. 1) Le bouton était visible pendant le chargement
     mais branché seulement ici, à la fin : le toucher était perdu. Il est maintenant branché dès son affichage (startEarly) ; un toucher
     précoce est retenu (__PS_GO__) et exécuté ici. 2) L'introduction s'ouvrait après coup, par-dessus le menu : elle est retenue fermée
     pendant 8 s, sauf si l'élève l'ouvre lui-même. */
  /* 16/12 13:18 (« ne se lancent pas ») : nommée goStart — « var go » écrasait la fonction go() des boutons de vol de la fiche */
  var goStart = function(){ sc.remove(); var t1 = performance.now() + 8000, asked = false;
    try { localStorage.setItem('sim-intro', '1'); } catch (e) {}
    var ask = function(){ asked = true; }; document.addEventListener('click', ask, true);   /* tout geste suivant rend la main à l'élève */
    (function hold(){ var it = document.getElementById('intro'); if (asked || performance.now() > t1) { document.removeEventListener('click', ask, true); return; } if (it && !it.hidden) it.hidden = true; requestAnimationFrame(hold); })();
    try { var m = document.getElementById('menu'); if (m) m.scrollTop = 0; } catch (e) {} };
  sc.querySelector('[data-start]').onclick = function(e){ e.stopPropagation(); goStart(); };
  if (window.__PS_GO__) goStart();
  var w0 = setInterval(function(){ var m = document.getElementById('menu'); if (!document.getElementById('ps-start')) return clearInterval(w0); if (m && m.hidden) { sc.remove(); clearInterval(w0); } }, 300);
}
document.addEventListener('click', function(e){
  if (BYP || window.__PS_BYP__) return;
  var c = e.target && e.target.closest ? e.target.closest('#c-ac [data-ac]') : null; if (!c) return;
  e.stopPropagation(); e.preventDefault(); open(c.dataset.ac);
}, true);
})();`;

/** Texte à poser dans le document du moteur avant </body> (images des appareils fournies par la page). */
export const ficheScript = (images: Record<string, string>, start = false, credits: Record<string, { text: string; url: string; alt: string }> = {}): string =>
  '<script>window.__PS_START__=' + (start ? 1 : 0) + ';' + SCRIPT.replace('__IMG__', () => JSON.stringify(images).replace(/</g, '\\u003c')).replace('__CRED__', () => JSON.stringify(credits).replace(/</g, '\\u003c')).replace('__START_HTML__', JSON.stringify(START_HTML)).replace('__START_CSS__', JSON.stringify(START_CSS)) + '</script>';

/** Écran « Démarrer » (demande de l'auteur du 20/11 20:27, affiché une seule fois : 21/11 00:01). */
const START_HTML = "<div class=\"w\"><h1>SIMULATEUR <b>COCKPIT SCHOOL</b></h1><p>Choisissez un appareil : sa fiche vous le présente, puis vous choisissez votre vol (parcours guidé ou automatique, vol libre, mission, scénario). Modèles de vol simplifiés et cockpits reconstitués d’après la documentation publique : tout ce qui est calculé est <b>[SIMULÉ]</b>.</p><button type=\"button\" data-start>DÉMARRER ▸</button><p class=\"n\">Commandes : clavier (touche « ? » pour l’aide), manette de jeu, ou manches tactiles sur téléphone.</p></div>";
const START_CSS = "#ps-start{position:fixed;inset:0;z-index:85;overflow:auto;background:radial-gradient(ellipse at 50% 30%,#0f2848,#040b18 70%);display:flex;align-items:center;justify-content:center;padding:20px}#ps-start .w{max-width:720px;color:#e6f1fa;font:16px/1.5 Inter,system-ui,sans-serif}#ps-start h1{font-size:clamp(34px,9vw,64px);line-height:1.05;margin:0 0 14px;letter-spacing:.01em}#ps-start h1 b{color:#f0463a}#ps-start p{opacity:.8}#ps-start .n{font-size:13px;opacity:.6;margin-top:16px}#ps-start [data-start]{margin-top:18px;padding:16px 30px;border:1px solid #c8a45a;border-radius:12px;background:linear-gradient(180deg,#173a6b,#0b2142);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 0 18px rgba(40,110,200,.35);color:#fff;font:700 18px Inter,sans-serif;letter-spacing:.06em;cursor:pointer}#ps-start.hud{background:radial-gradient(ellipse at 50% -15%,rgba(47,214,232,.14),transparent 55%),radial-gradient(ellipse at 85% 110%,rgba(255,138,42,.12),transparent 50%),#0b0d10}#ps-start.hud h1{background:linear-gradient(180deg,#fff 0%,#d9dee2 38%,#8e979e 52%,#c9cfd4 70%,#f4f6f8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}#ps-start.hud h1 b{-webkit-text-fill-color:#ff8a2a;color:#ff8a2a;text-shadow:0 0 14px rgba(255,138,42,.55)}#ps-start.hud [data-start]{border:1px solid #ffc27f;border-radius:3px;background:linear-gradient(180deg,#ffa24a,#e0661c);box-shadow:0 0 16px rgba(255,138,42,.55);clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}";
/** Texte à poser juste après <body> : l'écran « Démarrer » est visible dès la première image, avant le menu du moteur. */
export const startEarly = (): string => '<style>' + START_CSS + '</style><div id="ps-start">' + START_HTML + '</div>' +
  // bouton actif dès son affichage : le toucher est retenu, l'écran suivant s'ouvre dès que le moteur est prêt (16/12/2026)
  // thème 2 « HUD » (24/12/2026) : l'écran de départ précède le moteur et ses thèmes, il lit donc lui-même le choix 1 / 2
  "<script>try{if(localStorage.getItem('cs-design')==='2'&&localStorage.getItem('cs-ui')!=='clair')document.getElementById('ps-start').classList.add('hud')}catch(e){}</script>" +
  "<script>(function(){var b=document.querySelector('#ps-start [data-start]');b.onclick=function(){if(window.__PS_GO__)return;window.__PS_GO__=1;b.textContent='CHARGEMENT…';b.setAttribute('aria-busy','true');try{localStorage.setItem('sim-intro','1')}catch(e){}};})()</script>";
