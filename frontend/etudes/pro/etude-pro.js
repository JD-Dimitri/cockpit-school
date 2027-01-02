/* LEARJET ÉTUDE PRO — couche COCKPIT SCHOOL sur l'étude N722BD (GO_LEARJET_SYNC_PRO, 22/12/2026).
 * Principe : l'étude d'origine (frontend/etudes/N722BD.html) n'est pas réécrite ; cette couche s'exécute après elle et
 * réutilise ses fonctions (boutons, caméras, panneaux). Données : window.__LJ_PRO__ (fiche d'accidentologie, historique,
 * version), injecté par tools/learjet_etude.mjs. Traductions de la couche : 7 langues de COCKPIT SCHOOL (clé « cs-lang »).
 * Le contenu scientifique de l'étude reste en français (indiqué à l'utilisateur).
 * État : window.__LJ_ETUDE__ (rubrique, historique, erreurs). */
(function(){
'use strict';
if (window.__LJ_ETUDE__) return;
var P = window.__LJ_PRO__ || {}, F = P.fiche || {}, E = window.__LJ_ETUDE__ = { rub: null, hist: [], err: '', vue: '' };
var $ = function(id){ return document.getElementById(id); };
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function cat(c){ return c ? String(c).split(/\s*\/\s*/).map(function(x){ return '<span class="cs-cat ' + esc(x) + '">' + esc(x) + '</span>'; }).join('') : ''; }
function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

/* ---------- langues (mêmes codes et même mémoire que COCKPIT SCHOOL) ---------- */
var LANGS = [['fr', 'Français'], ['en', 'English'], ['de', 'Deutsch'], ['it', 'Italiano'], ['es', 'Español'], ['ja', '日本語'], ['ar', 'العربية']];
var T = {
  back: { fr: '← Retour', en: '← Back', de: '← Zurück', it: '← Indietro', es: '← Volver', ja: '← 戻る', ar: '→ رجوع' },
  menu: { fr: '☰ Rubriques', en: '☰ Sections', de: '☰ Rubriken', it: '☰ Sezioni', es: '☰ Secciones', ja: '☰ 項目', ar: '☰ الأقسام' },
  views: { fr: '👁 Vues', en: '👁 Views', de: '👁 Ansichten', it: '👁 Viste', es: '👁 Vistas', ja: '👁 視点', ar: '👁 المناظر' },
  study: { fr: 'Étude N722BD · Learjet 60', en: 'N722BD study · Learjet 60', de: 'Studie N722BD · Learjet 60', it: 'Studio N722BD · Learjet 60', es: 'Estudio N722BD · Learjet 60', ja: 'N722BD 調査 · Learjet 60', ar: 'دراسة N722BD · Learjet 60' },
  frOnly: { fr: '', en: 'Study content is in French.', de: 'Der Inhalt der Studie ist auf Französisch.', it: 'Il contenuto dello studio è in francese.', es: 'El contenido del estudio está en francés.', ja: '調査の本文はフランス語です。', ar: 'محتوى الدراسة باللغة الفرنسية.' },
  close: { fr: 'Fermer', en: 'Close', de: 'Schließen', it: 'Chiudi', es: 'Cerrar', ja: '閉じる', ar: 'إغلاق' }
};
var RT = { /* intitulés des rubriques (GO § 03) */
  accueil: ['Accueil de l\'étude', 'Study home', 'Startseite der Studie', 'Home dello studio', 'Inicio del estudio', '調査ホーム', 'الصفحة الرئيسية للدراسة'],
  aeronef: ['Présentation de l\'aéronef', 'The aircraft', 'Das Flugzeug', 'L\'aeromobile', 'La aeronave', '機体の紹介', 'الطائرة'],
  tech: ['Caractéristiques techniques', 'Technical data', 'Technische Daten', 'Dati tecnici', 'Datos técnicos', '技術データ', 'الخصائص الفنية'],
  contexte: ['Contexte documenté du vol', 'Documented flight context', 'Dokumentierter Flugkontext', 'Contesto documentato del volo', 'Contexto documentado del vuelo', '記録された飛行の状況', 'السياق الموثق للرحلة'],
  donnees: ['Données disponibles', 'Available data', 'Verfügbare Daten', 'Dati disponibili', 'Datos disponibles', '利用可能なデータ', 'البيانات المتاحة'],
  chrono: ['Chronologie documentaire', 'Documented timeline', 'Dokumentierte Chronologie', 'Cronologia documentata', 'Cronología documentada', '時系列', 'التسلسل الزمني'],
  carto: ['Cartographie', 'Maps', 'Karten', 'Cartografia', 'Cartografía', '地図', 'الخرائط'],
  meteo: ['Environnement météorologique', 'Weather', 'Wetter', 'Meteorologia', 'Meteorología', '気象', 'الأرصاد الجوية'],
  cockpit: ['Cockpit', 'Cockpit', 'Cockpit', 'Cabina di pilotaggio', 'Cabina de mando', 'コックピット', 'قمرة القيادة'],
  instruments: ['Instruments', 'Instruments', 'Instrumente', 'Strumenti', 'Instrumentos', '計器', 'الأجهزة'],
  simulation: ['Simulation pédagogique', 'Training simulation', 'Lernsimulation', 'Simulazione didattica', 'Simulación didáctica', '教育シミュレーション', 'المحاكاة التعليمية'],
  science: ['Analyse scientifique', 'Scientific analysis', 'Wissenschaftliche Analyse', 'Analisi scientifica', 'Análisis científico', '科学的分析', 'التحليل العلمي'],
  fh: ['Analyse des facteurs humains', 'Human factors', 'Menschliche Faktoren', 'Fattori umani', 'Factores humanos', 'ヒューマンファクター', 'العوامل البشرية'],
  secu: ['Étude des systèmes de sécurité', 'Safety systems', 'Sicherheitssysteme', 'Sistemi di sicurezza', 'Sistemas de seguridad', '安全システム', 'أنظمة السلامة'],
  rapports: ['Rapports officiels', 'Official reports', 'Offizielle Berichte', 'Rapporti ufficiali', 'Informes oficiales', '公式報告書', 'التقارير الرسمية'],
  conclusions: ['Conclusions documentées', 'Documented conclusions', 'Dokumentierte Schlussfolgerungen', 'Conclusioni documentate', 'Conclusiones documentadas', '記録された結論', 'الاستنتاجات الموثقة'],
  recos: ['Recommandations de sécurité', 'Safety recommendations', 'Sicherheitsempfehlungen', 'Raccomandazioni di sicurezza', 'Recomendaciones de seguridad', '安全勧告', 'توصيات السلامة'],
  sources: ['Sources et références', 'Sources and references', 'Quellen', 'Fonti e riferimenti', 'Fuentes y referencias', '出典', 'المصادر والمراجع'],
  histo: ['Historique des mises à jour', 'Update history', 'Änderungsverlauf', 'Cronologia degli aggiornamenti', 'Historial de cambios', '更新履歴', 'سجل التحديثات']
};
var LI = { fr: 0, en: 1, de: 2, it: 3, es: 4, ja: 5, ar: 6 };
var lang = ls('cs-lang'); if (!LI.hasOwnProperty(lang)) lang = 'fr';
function t(k){ var o = T[k]; return o ? (o[lang] != null ? o[lang] : o.fr) : k; }
function rt(k){ var a = RT[k]; return a ? a[LI[lang]] || a[0] : k; }

/* ---------- transition commune (voile, flou, icône d'avion : mêmes réglages que le simulateur) ---------- */
var CFG = { blur: 14, veil: 0.22, minMs: 700, pulseMs: 1000 }, busy = false, reduce = false;
try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
var OV = document.createElement('div'); OV.id = 'ps-trans'; OV.setAttribute('aria-live', 'polite'); OV.innerHTML = P.plane || ''; document.body.appendChild(OV);
OV.style.setProperty('--b', CFG.blur + 'px'); OV.style.setProperty('--v', CFG.veil); OV.style.setProperty('--p', CFG.pulseMs + 'ms');
function frames(n){ return new Promise(function(r){ (function f(){ if (n-- <= 0) return r(); requestAnimationFrame(f); })(); }); }
function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function transition(fn){ if (busy) return Promise.resolve(false); busy = true; var t0 = performance.now();
  OV.style.display = 'flex'; if (reduce) OV.classList.add('still');
  return frames(1).then(function(){ OV.classList.add('on'); return wait(320); })
    .then(function(){ try { fn(); } catch (e) { E.err = String(e && e.message || e); } return frames(4); })
    .then(function(){ return wait(Math.max(0, CFG.minMs - (performance.now() - t0))); })
    .then(function(){ OV.classList.remove('on'); return wait(340); })
    .then(function(){ OV.style.display = 'none'; busy = false; return true; }); }

/* ---------- bandeau COCKPIT SCHOOL ---------- */
var LOGO = '<svg viewBox="0 0 120 120" aria-hidden="true"><path fill="#e8322a" d="M60 6c4 0 6.5 5 6.5 12v27l38 22v9l-38-11v22l11 8v7l-17.5-5-17.5 5v-7l11-8V65l-38 11v-9l38-22V18C53.5 11 56 6 60 6z"/></svg>';
var BAR = document.createElement('header'); BAR.id = 'cs-bar'; BAR.setAttribute('role', 'banner');
BAR.innerHTML = '<button type="button" class="cs-back" data-back></button><div class="cs-logo">' + LOGO + '<span>COCKPIT <b>SCHOOL</b> PRO</span><i data-study></i></div><span class="sp"></span>'
  + '<button type="button" data-views></button><button type="button" data-menu aria-expanded="false" aria-controls="cs-nav"></button>'
  + '<select data-lang aria-label="Langue">' + LANGS.map(function(l){ return '<option value="' + l[0] + '">' + l[1] + '</option>'; }).join('') + '</select>';
document.body.appendChild(BAR);
var NAV = document.createElement('nav'); NAV.id = 'cs-nav'; NAV.className = 'panel'; NAV.setAttribute('aria-label', 'Rubriques'); document.body.appendChild(NAV);
var FI = document.createElement('section'); FI.id = 'cs-fiche'; FI.className = 'panel'; FI.hidden = true; FI.setAttribute('role', 'dialog'); FI.setAttribute('aria-modal', 'false'); document.body.appendChild(FI);
var VW = document.createElement('div'); VW.id = 'cs-views'; VW.className = 'panel'; VW.setAttribute('role', 'group'); document.body.appendChild(VW);

/* ---------- actions sur l'étude (réutilisation de ses commandes) ---------- */
function clic(sel){ var b = typeof sel === 'string' ? document.querySelector(sel) : sel; if (b && !b.disabled) { b.click(); return true; } return false; }
function cam(m){ return clic('[data-cam="' + m + '"]'); }
function sideOuvert(v){ var s = $('side'); if (!s) return; if (!!v === !s.hidden) return; clic('#btn-side'); }
function chronoVisible(){ if (document.body.classList.contains('chrono-off')) clic('#chrono-btn'); }

/* Vues dans le référentiel de l'avion de l'étude (nez vers +z, haut +y : construction de « plane ») ; la gauche est celle du
   pilote regardant vers l'avant, soit +x. Les vues ne changent que la caméra : l'état de l'avion est le même partout. */
var DIRS = { avant: [0, 0.12, 1], arriere: [0, 0.18, -1], gauche: [1, 0.1, 0], droite: [-1, 0.1, 0], dessus: [0.001, 1, 0.001], dessous: [0.001, -1, 0.001] };
/* caméra : window.__MAIN.camera (exposée par l'étude) ; contrôles d'orbite : notés par le crochet de construction
   (tools/learjet_etude.mjs) ; scène : notée au rendu. L'avion de l'étude est le groupe dont le nez (cône) est à z = 0,51. */
var AV = null;
/* scène : notée au premier rendu (WebGLRenderer r128 définit render sur l'instance, d'où l'enveloppe posée ici) */
try { var RD = window.__MAIN && __MAIN.renderer, r0 = RD && RD.render; if (r0) RD.render = function(sc){ if (sc && sc.isScene && (!window.__LJ_SCENE || sc.children.length > __LJ_SCENE.children.length)) window.__LJ_SCENE = sc; return r0.apply(this, arguments); }; } catch (e) {}
function avion(){ if (AV && AV.parent) return AV; var sc = window.__LJ_SCENE; if (!sc) return null; sc.children.forEach(function(o){ if (AV || !o.isGroup) return; o.children.forEach(function(c){ if (c.geometry && c.geometry.type === 'ConeGeometry' && Math.abs(c.position.z - 0.51) < 1e-3) AV = o; }); }); return AV; }
function ctrls(){ var L = window.__LJ_CTRLS || [], c = window.__MAIN && __MAIN.camera; for (var i = 0; i < L.length; i++) if (L[i].object === c) return L[i]; return L[0] || null; }
function vueAvion(k){ try {
  var camera = window.__MAIN && __MAIN.camera, controls = ctrls(), plane = avion();
  if (!camera || !controls || !plane) { E.err = 'caméra de l\'étude inaccessible'; return; }
  cam('orbit'); var d = DIRS[k], v = new THREE.Vector3(d[0], d[1], d[2]).normalize().applyQuaternion(plane.getWorldQuaternion(new THREE.Quaternion()));
  var tg = controls.target.clone(), dist = Math.max(camera.position.distanceTo(tg), 1.2);
  controls.maxPolarAngle = k === 'dessous' ? Math.PI : Math.PI * 0.495;   /* la vue de dessous passe sous l'horizon ; les autres gardent la limite de l'étude */
  camera.position.copy(tg).addScaledVector(v, dist); camera.lookAt(tg); controls.update(); E.vue = k; E.err = '';
} catch (e) { E.err = String(e && e.message || e); } }
var VUES = [
  ['avant', 'Avant', function(){ vueAvion('avant'); }], ['arriere', 'Arrière', function(){ vueAvion('arriere'); }],
  ['gauche', 'Gauche', function(){ vueAvion('gauche'); }], ['droite', 'Droite', function(){ vueAvion('droite'); }],
  ['dessus', 'Dessus', function(){ vueAvion('dessus'); }], ['dessous', 'Dessous', function(){ vueAvion('dessous'); }],
  ['orbite', 'Orbitale', function(){ cam('orbit'); E.vue = 'orbite'; }], ['poursuite', 'Poursuite', function(){ cam('chase'); E.vue = 'poursuite'; }],
  ['cockpit', 'Cockpit', function(){ cam('cockpit'); E.vue = 'cockpit'; }], ['sol', 'Depuis le sol', function(){ clic('#gv-btn'); E.vue = 'sol'; }],
  ['pieton', 'Piétonne', function(){ clic('#open-walk'); E.vue = 'pieton'; }], ['carte', 'Carte', function(){ cam('top'); sideOuvert(true); E.vue = 'carte'; }],
  ['globe', 'Globe', function(){ cam('globe'); E.vue = 'globe'; }],
  ['cabine', 'Cabine (à intégrer)', null], ['hublots', 'Hublots (à intégrer)', null]];
VW.innerHTML = VUES.map(function(v){ return '<button type="button" data-v="' + v[0] + '"' + (v[2] ? '' : ' disabled title="Pas encore dans l\'étude : voir le registre des fonctionnalités à intégrer"') + '>' + v[1] + '</button>'; }).join('');
VW.addEventListener('click', function(e){ var b = e.target.closest('[data-v]'); if (!b || b.disabled) return; var v = VUES.filter(function(x){ return x[0] === b.dataset.v; })[0]; transition(v[2]); });

/* ---------- fiches ---------- */
var EV = F.evenement || {}, EN = F.enquete || {}, FA = F.facteurs || {};
function ligne(lbl, o){ if (!o) return ''; return '<dt>' + esc(lbl) + '</dt><dd>' + esc(o.v) + cat(o.cat) + (o.note ? '<span class="note">' + esc(o.note) + '</span>' : '') + '</dd>'; }
function acts(list){ return '<div class="acts">' + list.map(function(a, i){ return '<button type="button" data-a="' + i + '">' + esc(a[0]) + '</button>'; }).join('') + '</div>'; }
var ACTS = [];
function fiche(titre, sub, html, actions){ ACTS = actions || [];
  FI.innerHTML = '<button type="button" class="x" data-x aria-label="' + esc(t('close')) + '">✕</button><h3>' + esc(titre) + '</h3>' + (sub ? '<p class="sub">' + sub + '</p>' : '')
    + html + (ACTS.length ? acts(ACTS) : '') + (lang !== 'fr' ? '<p class="note">' + esc(t('frOnly')) + '</p>' : '');
  FI.hidden = false; FI.scrollTop = 0; }
FI.addEventListener('click', function(e){ if (e.target.closest('[data-x]')) { FI.hidden = true; return; } var b = e.target.closest('[data-a]'); if (b) { var a = ACTS[+b.dataset.a]; if (a) transition(a[1]); } });
var AVERT = '<p class="note">Reconstruction estimée, non officielle : elle ne reproduit pas avec certitude les événements réels. Outil pédagogique non certifié, ni outil d\'enquête ni outil de formation professionnelle.</p>';
function sourcesHtml(){ return '<ul>' + (F.sources || []).map(function(s){ return '<li><b>' + esc(s.org) + '</b> — ' + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.titre) + '</a>' : esc(s.titre)) + ' · ' + esc(s.date) + cat(s.cat) + (s.note ? '<span class="note">' + esc(s.note) + '</span>' : '') + '</li>'; }).join('') + '</ul>'; }
var SIMU = P.simuUrl || '../#/simulateur/go:lj60:full-lj60-ele:guide';
var R = {
  accueil: function(){ fiche(rt('accueil'), esc(F.titre || ''), '<dl>' + ligne('Enquête', EN.etat) + ligne('Cause', EN.cause) + '</dl>'
      + '<p>Cette étude rassemble la reconstruction 3D de la trajectoire, la météo, la chronologie et des outils d\'analyse. Chaque information porte sa catégorie : '
      + Object.keys(F.categories || {}).map(function(k){ return cat(k); }).join(' ') + '</p>' + AVERT,
      [['▶ Rejouer le vol', function(){ clic('#play'); }], ['Chronologie', function(){ go('chrono'); }], ['Sources', function(){ go('sources'); }]]); },
  aeronef: function(){ fiche(rt('aeronef'), 'Learjet 60 : biréacteur d\'affaires', '<dl>' + ligne('Type', EV.aeronef) + ligne('Immatriculation', EV.immatriculation) + ligne('Exploitant', EV.exploitant) + ligne('Régime', EV.regime_vol) + '</dl>'
      + '<p class="note">Le modèle 3D de l\'étude est un symbole (fuselage, aile, empennage) ; le modèle détaillé du Learjet 60 de COCKPIT SCHOOL n\'est pas encore partagé avec l\'étude (registre).</p>',
      [['Vue avant', function(){ vueAvion('avant'); }], ['Vue gauche', function(){ vueAvion('gauche'); }], ['Cockpit', function(){ cam('cockpit'); }]]); },
  tech: function(){ fiche(rt('tech'), 'Valeurs de certification et valeurs de l\'étude', '<table><tr><th>Grandeur</th><th>Valeur</th><th>Catégorie</th></tr>'
      + (P.tech || []).map(function(r){ return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + cat(r[2]) + (r[3] ? '<span class="note">' + esc(r[3]) + '</span>' : '') + '</td></tr>'; }).join('') + '</table>'); },
  contexte: function(){ fiche(rt('contexte'), 'Faits publiés par l\'organisme d\'enquête', '<dl>' + ligne('Date', EV.date_locale) + ligne('Lieu', EV.lieu) + ligne('Trajet', EV.trajet) + ligne('Bilan', EV.bilan_humain) + ligne('Aéronef', EV.aeronef_etat) + ligne('Enquête', EN.etat) + ligne('Enregistreurs', EN.enregistreurs) + '</dl>'
      + (EV.bilan_humain && EV.bilan_humain.dignite ? '<p class="note">' + esc(EV.bilan_humain.dignite) + '</p>' : '')); },
  donnees: function(){ fiche(rt('donnees'), 'Ce que l\'étude utilise, et ce qui manque', '<ul><li>Trajectoire : ADS-B public et carte du vol' + cat('CALCULÉ') + '</li><li>Communications radio citées par l\'étude' + cat('FACTUEL') + '<span class="note">Pas d\'enregistrement ; aucune voix d\'équipage n\'est synthétisée.</span></li>'
      + '<li>Paramètres dérivés (assiette, facteur de charge) : modèle point-masse, pas un enregistreur de vol' + cat('CALCULÉ') + '</li><li>Enregistreur phonique : retrouvé, données non publiées' + cat('INCONNU') + '</li><li>Météo : sources au choix dans « Météo & données »' + cat('FACTUEL / SIMULÉ') + '</li></ul>',
      [['Importer une trace', function(){ clic('#file'); }], ['Météo & données', function(){ sideOuvert(true); }]]); },
  chrono: function(){ chronoVisible(); fiche(rt('chrono'), 'Frise du bas d\'écran : chaque événement porte son statut (rapporté, observé, hypothèse)', '<p>Touchez un événement de la frise ou du profil pour y placer la lecture. Les heures sont en UTC et en heure de l\'Est.</p>' + AVERT,
      [['▶ Lecture', function(){ clic('#play'); }], ['Profil', function(){ clic('#zoomprof'); }]]); },
  carto: function(){ cam('top'); sideOuvert(true); fiche(rt('carto'), 'Vue de dessus, fond de carte et couleurs dans « Météo & données »', '<p>Fond de carte, exagération du relief et mode de couleur se règlent dans le panneau de gauche. Vue globe disponible.</p>',
      [['Globe', function(){ cam('globe'); }], ['Dessus', function(){ cam('top'); }]]); },
  meteo: function(){ sideOuvert(true); fiche(rt('meteo'), 'Données saisies et source affichée', '<p>Vent, température, sommet des nuages et énergie convective (CAPE) sont des saisies ; la source choisie est indiquée. Les cellules orageuses sont placées d\'après les images radar citées par l\'étude' + cat('CALCULÉ') + '. Les phénomènes extérieurs ne sont pas dessinés à l\'intérieur du poste.</p>'
      + '<dl>' + ligne('Conditions rapportées', FA.environnementaux) + '</dl>'); },
  cockpit: function(){ cam('cockpit'); fiche(rt('cockpit'), 'Écrans dérivés de l\'ADS-B', '<p>PFD, ND et données moteur sont reconstitués depuis la trajectoire et un modèle point-masse' + cat('CALCULÉ') + '. N1 et ITT ne sont pas publiés' + cat('INCONNU') + '.</p>'); },
  instruments: function(){ var h = $('hud'); if (h) { h.style.outline = '2px solid var(--acc)'; setTimeout(function(){ h.style.outline = ''; }, 2600); }
      fiche(rt('instruments'), 'Panneau de droite', '<p>Altitude, vitesse verticale, vitesses sol et vraie, Mach, route, pente, inclinaison, facteur de charge, pression dynamique, température : dérivés de la trajectoire' + cat('CALCULÉ') + ', pas lus sur un enregistreur.</p>'); },
  simulation: function(){ fiche(rt('simulation'), 'Rejouer l\'étude, ou s\'entraîner sur un vol normal', '<p><b>Étude</b> : lecture, vue seule, temps réel ou accéléré.</p><p><b>Exercices génériques</b> (séparés de l\'événement) : le simulateur COCKPIT SCHOOL propose le parcours Learjet 60 « Austin → North Eleuthera » volé normalement' + cat('SIMULÉ') + '. <a href="' + esc(SIMU) + '" target="_blank" rel="noopener">Ouvrir le parcours ↗</a></p>'
      + '<p class="note">Simulateur pédagogique IFR/VFR (commandes, gouvernes, instruments) : pas encore disponible dans COCKPIT SCHOOL ; prévu au registre.</p>',
      [['▶ Lecture', function(){ clic('#play'); }], ['Vue seule', function(){ clic('#solo-btn'); }], ['Temps réel', function(){ clic('#m-real'); }]]); },
  science: function(){ fiche(rt('science'), 'Outils d\'analyse de l\'étude', '<ul><li>Graphique f(x)' + cat('CALCULÉ') + '</li><li>Profil vertical' + cat('CALCULÉ') + '</li><li>STRSS (système imaginé de chauffage de la cellule)' + cat('SIMULÉ / HYPOTHÈSE') + '</li><li>Débris en vol et retombées' + cat('CALCULÉ / HYPOTHÈSE') + '</li><li>Impact 3D' + cat('SIMULÉ') + '<span class="note">Contenu sensible : présenté avec retenue, sans personne identifiable.</span></li></ul>',
      [['Graphique f(x)', function(){ clic('#fx-btn'); }], ['Profil', function(){ clic('#zoomprof'); }], ['STRSS', function(){ clic('#strss-btn'); }], ['Débris', function(){ clic('#deb-btn'); }], ['Impact 3D', function(){ clic('#open-impact'); }]]); },
  fh: function(){ fiche(rt('fh'), 'Ce qui est établi, et ce qui ne l\'est pas', '<dl>' + ligne('Facteurs humains', FA.humains) + ligne('Facteurs organisationnels', FA.organisationnels) + '</dl><p class="note">Aucun jugement sur l\'équipage : ces facteurs ne seront décrits qu\'à partir des publications de l\'organisme d\'enquête.</p>'); },
  secu: function(){ fiche(rt('secu'), 'Alarmes représentées par l\'étude', '<ul><li>Clacker de survitesse, alertes génériques de proximité du sol (EGPWS)' + cat('SIMULÉ') + '<span class="note">Sons de synthèse, déclenchés par la trajectoire reconstruite.</span></li><li>Fonctionnement réel des systèmes de l\'avion pendant le vol' + cat('INCONNU') + '</li></ul><dl>' + ligne('Facteurs techniques', FA.techniques) + '</dl>'); },
  rapports: function(){ fiche(rt('rapports'), 'Organisme d\'enquête : ' + esc(EN.organisme || ''), '<dl><dt>Dossier</dt><dd>' + esc(EN.numero || '') + cat('FACTUEL') + '</dd>' + ligne('Rapport préliminaire', EN.etat) + ligne('Rapport final', EN.rapport_final) + '</dl>' + sourcesHtml()); },
  conclusions: function(){ fiche(rt('conclusions'), 'Aucune conclusion officielle publiée', '<dl>' + ligne('Cause', EN.cause) + '</dl><p>Pistes explorées par l\'étude, toutes non confirmées' + cat('HYPOTHÈSE') + ' : rafale convective, givrage (empennage ou sondes), décrochage à haute altitude.</p>'); },
  recos: function(){ fiche(rt('recos'), 'Recommandation publiée ≠ mesure appliquée', '<p>' + esc(F.recommandations_note || '') + cat('INCONNU') + '</p>'); },
  sources: function(){ fiche(rt('sources'), 'Sources, dates, catégories et limites', sourcesHtml() + '<p class="note">Sources citées dans l\'étude elle-même : images radar (KAMX, MyRadar), extrémités de piste FAA (AirNav), modèles météo au choix (ECMWF, GFS), données de suivi de vol.</p><h4>Limites</h4><ul>' + (F.limites || []).map(function(l){ return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>'); },
  histo: function(){ fiche(rt('histo'), 'Version ' + esc(P.version || ''), '<ul>' + (P.histo || []).map(function(h){ return '<li><b>' + esc(h[0]) + '</b> — ' + esc(h[1]) + '</li>'; }).join('') + '</ul>'); }
};
var ORDRE = Object.keys(RT);
function go(k, sansHist){ if (!R[k]) return; return transition(function(){ if (!sansHist && E.rub && E.rub !== k) E.hist.push(E.rub); E.rub = k; R[k](); majNav(); ls('lj-rub', k); }); }
function majNav(){ NAV.querySelectorAll('[data-r]').forEach(function(b){ b.classList.toggle('on', b.dataset.r === E.rub); }); BAR.querySelector('[data-back]').disabled = false; }
function retour(){ if (busy) return; var k = E.hist.pop(); if (k) return transition(function(){ E.rub = k; R[k](); majNav(); });
  if (!FI.hidden) { FI.hidden = true; E.rub = null; majNav(); return; }
  try { if (history.length > 1 && document.referrer) { history.back(); return; } } catch (e) {} try { window.close(); } catch (e) {} }

/* ---------- textes (langue) ---------- */
function textes(){ document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr'); document.documentElement.lang = lang;
  BAR.querySelector('[data-back]').textContent = t('back'); BAR.querySelector('[data-menu]').textContent = t('menu'); BAR.querySelector('[data-views]').textContent = t('views');
  BAR.querySelector('[data-study]').textContent = '· ' + t('study'); BAR.querySelector('[data-lang]').value = lang;
  NAV.innerHTML = '<h2>' + esc(t('study')) + '</h2><ol>' + ORDRE.map(function(k, i){ return '<li><button type="button" data-r="' + k + '"><span class="n">' + (i + 1) + '</span><span>' + esc(rt(k)) + '</span></button></li>'; }).join('') + '</ol>';
  majNav(); if (E.rub && !FI.hidden) R[E.rub](); }
BAR.addEventListener('click', function(e){
  if (e.target.closest('[data-back]')) return retour();
  if (e.target.closest('[data-menu]')) { var o = NAV.classList.toggle('open'); e.target.setAttribute('aria-expanded', o); VW.classList.remove('open'); return; }
  if (e.target.closest('[data-views]')) { VW.classList.toggle('open'); NAV.classList.remove('open'); return; } });
BAR.querySelector('[data-lang]').addEventListener('change', function(e){ lang = e.target.value; ls('cs-lang', lang); textes(); });
NAV.addEventListener('click', function(e){ var b = e.target.closest('[data-r]'); if (!b) return; NAV.classList.remove('open'); go(b.dataset.r); });
addEventListener('keydown', function(e){ if (e.key === 'Escape') { if (NAV.classList.contains('open')) NAV.classList.remove('open'); else if (VW.classList.contains('open')) VW.classList.remove('open'); else if (!FI.hidden) FI.hidden = true; } });
textes();
E.go = go; E.retour = retour; E.vueAvion = vueAvion; E.rubriques = ORDRE.slice(); E.lang = function(){ return lang; };
/* première ouverture : l'accueil de l'étude */
if (!ls('lj-vu')) { ls('lj-vu', '1'); setTimeout(function(){ go('accueil'); }, 900); }
})();
