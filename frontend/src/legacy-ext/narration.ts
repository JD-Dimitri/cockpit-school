/** Narration du simulateur (demande de l'auteur du 30/11/2026 03:20).
 *  1. Au début du vol, une voix masculine présente les étapes du vol.
 *  2. Le commandant et le copilote commentent ensuite les documents du dossier de vol. Des sous-titres courts et clairs
 *     accompagnent chaque réplique.
 *  3. Chaque document ouvert (DOCS.open) est commenté et expliqué.
 *  4. Pendant l'embarquement, on entend les pas de l'équipage et des passagers, et leurs bagages (valises à roulettes,
 *     sacs posés, coffres à bagages).
 *  Toutes les voix sont des voix de synthèse, signalées comme telles. Les sons sont synthétisés (Web Audio), aucun
 *  enregistrement réel. Le son suit SND.on et le mélangeur (SND.vol.env), et les options SND.opt.pax / SND.opt.crew.
 *  Le script est injecté au chargement (règle téléphone : la page ne lit pas l'iframe). Le moteur n'est pas modifié. */
export const NARRATION_EXT = String.raw`(function(){
if (window.__PS_NAR__) return; window.__PS_NAR__ = 1;
var NA = window.__PS_NARS__ = { done: {}, docSeen: {}, tok: 0 };
/* ---------- sous-titres ---------- */
var css = document.createElement('style');
css.textContent = '#ps-nar{position:fixed;left:50%;transform:translateX(-50%);bottom:22%;z-index:950;max-width:min(680px,92vw);background:rgba(8,14,24,.86);color:#f2f5f9;border:1px solid rgba(255,255,255,.18);border-radius:10px;padding:8px 12px 9px;font:15px/1.35 system-ui,sans-serif;display:none;box-shadow:0 6px 22px rgba(0,0,0,.4);transition:opacity .35s}'
 + '#ps-nar .w{color:#9fd0ff;font-weight:600;margin-right:4px}#ps-nar p{margin:2px 0}#ps-nar small{display:block;color:#b9c4d2;font-size:12.5px;margin-top:3px}'
 + '#ps-nar .hd{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#8fa3b8;margin-bottom:2px}#ps-nar .hd span{flex:1}'
 + '#ps-nar{pointer-events:none}#ps-nar button{pointer-events:auto}'   /* sous-titres : ne masquent plus les boutons dessous (« Point suivant ▸ » du tour avion, 11/12) */
 + '#ps-nar button{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:6px;font-size:12px;padding:2px 8px;cursor:pointer}'
 + '@media (max-width:700px){#ps-nar{font-size:14px;bottom:auto}}';
document.head.appendChild(css);
var box = document.createElement('div'); box.id = 'ps-nar'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
document.body.appendChild(box);
box.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return;
  if (b.dataset.skip != null) stop(); });
function place(){ if (window.__PS_SOUS__) { setTimeout(__PS_SOUS__.placer, 0); return; } try { if (innerWidth > 700) { box.style.bottom = '22%'; box.style.top = 'auto'; return; }
  var bar = document.getElementById('bar'), y = innerHeight; if (bar && bar.getBoundingClientRect().height > 0) y = bar.getBoundingClientRect().top;
  box.style.top = 'auto'; box.style.bottom = Math.round(innerHeight - y + 10) + 'px'; } catch (e) {} }
function audible(){ try { return !!(window.SND && SND.on); } catch (e) { return false; } }
function who(w){ return w === 'NAR' ? 'Instructeur' : w === 'OPL' ? 'Copilote' : (twoCrew() ? 'Commandant' : 'Pilote'); }
function twoCrew(){ try { return ['a320','a350','a330','b777','lj60','s76'].indexOf(ACK) >= 0; } catch (e) { return true; } }
function show(L, title){ place(); clearTimeout(hide.t); box.style.display = 'block'; box.style.opacity = '1';
  box.innerHTML = '<div class="hd"><span>' + title + ' · ' + (audible() ? 'voix de synthèse' : 'son coupé : sous-titres') + '</span><button type="button" data-skip>Passer ⏭</button></div>'
   + '<p><span class="w">' + who(L[0]) + ' :</span>' + L[1] + '</p>' + (L[2] ? '<small>' + L[2] + '</small>' : ''); }
function hide(){ box.style.opacity = '0'; hide.t = setTimeout(function(){ if (box.style.opacity === '0') box.style.display = 'none'; }, 400); }
/* ---------- voix : instructeur masculin grave, commandant, copilote ---------- */
var MALE = /thomas|paul|henri|claude|nicolas|mathieu|guillaume|antoine|daniel|male|homme|fr-fr-x-(frd|vlf|frb)/i, FEM = /amelie|amélie|audrey|aurelie|julie|marie|hortense|denise|celine|female|femme|fr-fr-x-(fra|frc)/i;
function frVoices(){ try { return speechSynthesis.getVoices().filter(function(v){ return /^fr/i.test(v.lang); }); } catch (e) { return []; } }
function pick(w){ var v = frVoices(); if (!v.length) return null;
  var m = v.filter(function(x){ return MALE.test(x.name + ' ' + x.voiceURI); }), f = v.filter(function(x){ return FEM.test(x.name + ' ' + x.voiceURI); });
  if (w === 'NAR') return m[0] || v.filter(function(x){ return f.indexOf(x) < 0; })[0] || v[0];
  if (w === 'OPL') return m[1] || m[0] || v[1] || v[0];
  return m[0] || v[0]; }
/* montrer() : appelé quand la voix commence cette phrase (ou tout de suite sans synthèse vocale) */
function speak(L, done, montrer){ var t = L[3] || L[1], fin = false, vu = 0; function mo(){ if (!vu && montrer) { vu = 1; montrer(); } } function end(){ if (fin) return; fin = true; mo(); done(); }
  var SO = window.__PS_SON__, guard = 0, min = Math.max(2600, t.length * 80 + 900);   /* 20/12 : la réplique suivante attend la fin réelle de la voix */
  try { if (!window.speechSynthesis) { mo(); setTimeout(end, min); return; }
    var u = new SpeechSynthesisUtterance(t.replace(/\bV1\b/g, 'V 1').replace(/\bQNH\b/g, 'Q N H').replace(/\bOFP\b/g, 'O F P').replace(/\bMEL\b/g, 'M E L'));
    u.lang = 'fr-FR'; u.rate = 0.9; u.pitch = L[0] === 'NAR' ? 0.72 : L[0] === 'OPL' ? 0.98 : 0.85; u.volume = audible() ? 1 : 0;
    var v = pick(L[0]); if (v) u.voice = v;
    u.__cat = 'peda'; u.onend = function(){ clearTimeout(guard); setTimeout(end, 350); }; u.onerror = function(){ clearTimeout(guard); setTimeout(end, Math.max(1500, t.length * 55)); };
    if (SO && SO.quand) SO.quand(u, mo); else mo(); speechSynthesis.speak(u); if (u.__parle === undefined) mo(); /* voix remplacée : hors de la file */ if (SO && SO.veille) SO.veille(u, min, end); else guard = setTimeout(end, min); } catch (e) { setTimeout(end, min); } }
/* file de répliques : [qui, texte affiché, sous-titre explicatif, texte prononcé (facultatif)] */
var Q = [], TITLE = '', onEmpty = null;
function run(lines, title, then){ NA.tok++; Q = lines.slice(); TITLE = title; onEmpty = then || null; window.__PS_NAR_BUSY__ = true; next(NA.tok); }
function next(tk){ if (tk !== NA.tok) return; if (!Q.length) { window.__PS_NAR_BUSY__ = false; hide(); var f = onEmpty; onEmpty = null; if (f) f(); return; }
  var L = Q.shift(), ti = TITLE, ca = setTimeout(function(){ if (tk === NA.tok && NA.cur !== L) hide(); }, 900);   /* une autre voix passe avant : l'ancienne phrase ne reste pas affichée */
  speak(L, function(){ next(tk); }, function(){ clearTimeout(ca); if (tk !== NA.tok) return; NA.cur = L; show(L, ti); }); }
function stop(){ NA.tok++; Q = []; onEmpty = null; window.__PS_NAR_BUSY__ = false; try { speechSynthesis.cancel(); } catch (e) {} hide(); } NA.stop = stop;
window.__PS_NAR_STOP__ = stop;
NA.finir = function(){ if (TITLE === 'Document') return; Q = []; onEmpty = null; };   /* l'élève a changé d'étape : la phrase en cours se termine, la suite (qui parle de l'étape d'avant) n'est plus dite */
window.__PS_NAR_BRIEF__ = function(){ try { run(crewDocs(), 'Équipage · dossier de vol'); } catch (e) {} };   // briefing lancé depuis la salle de préparation
/* ---------- 1. présentation des étapes du vol ---------- */
function ctx(){ try { return DOCS.ctx(); } catch (e) { return {}; } }
function acName(){ try { var a = AC[ACK] || {}; return a.name || a.n || a.nom || String(ACK).toUpperCase(); } catch (e) { return 'votre appareil'; } }
var PH_TXT = {
  'Préparation': 'la préparation : briefing, dossier de vol, masse et centrage, carburant',
  'Au sol, à pied': 'la marche jusqu\'à l\'appareil et la visite extérieure',
  'Cockpit': 'la mise en œuvre du poste de pilotage, de l\'alimentation électrique jusqu\'aux check-lists',
  'Mise en route': 'la mise en route des moteurs',
  'Roulage': 'le roulage jusqu\'à la piste', 'Décollage': 'le décollage', 'Montée': 'la montée',
  'Croisière': 'la croisière', 'Descente': 'la descente', 'Approche': 'l\'approche', 'Atterrissage': 'l\'atterrissage',
  'Arrivée': 'l\'arrivée au parking et l\'arrêt des systèmes' };
function phases(){ var out = [], seen = {}; try { (GD.steps || []).forEach(function(s){ var p = s.ph || ''; if (!p) return; if (!seen[p]) { seen[p] = 1; out.push([p, 0]); } out[out.length - 1][1]++; }); } catch (e) {} return out; }
function intro(){ var c = ctx(), ph = phases(), n = 0; ph.forEach(function(p){ n += p[1]; });
  var dep = c.dep || '', dest = c.dest || '', L = [];
  L.push(['NAR', 'Bienvenue à bord. Je suis votre instructeur : je vous présente le vol.', 'Présentation du vol, avant de commencer.']);
  L.push(['NAR', 'Vol ' + (dep && dest ? dep + ' vers ' + dest : 'd\'entraînement') + ' sur ' + acName() + (n ? ', en ' + n + ' étapes.' : '.'),
    'Départ ' + (dep || '—') + ', destination ' + (dest || '—') + (c.altn ? ', dégagement ' + c.altn : '') + '.',
    'Vous allez effectuer le vol ' + (dep && dest ? 'de ' + dep.split('').join(' ') + ' vers ' + dest.split('').join(' ') : 'd\'entraînement') + ' sur ' + acName() + (n ? ', en ' + n + ' étapes.' : '.')]);
  var groups = ph.map(function(p){ return PH_TXT[p[0]] || p[0].toLowerCase(); });
  for (var i = 0; i < groups.length; i += 3) {
    var g = groups.slice(i, i + 3), first = i === 0, last = i + 3 >= groups.length;
    L.push(['NAR', (first ? 'D\'abord ' : last ? 'Enfin ' : 'Ensuite ') + g.join(', puis ') + '.', ph.slice(i, i + 3).map(function(p){ return p[0] + ' (' + p[1] + ')'; }).join(' · ')]);
  }
  L.push(['NAR', 'À chaque étape, la check-list vous guide. Les documents s\'ouvrent avec le bouton Documents : chacun vous sera expliqué.', 'Check-list : ce qu\'il faut faire. Documents : ce qu\'il faut savoir.']);
  return L; }
/* ---------- 2. l'équipage commente le dossier de vol ---------- */
function crewDocs(){ var c = ctx(), two = twoCrew(), F = !!c.fw, O = two ? 'OPL' : 'CDB', L = [];
  L.push(['CDB', 'On fait le point sur le dossier de vol.', 'Briefing : on vérifie chaque document avant le vol.']);
  L.push([O, 'Plan de vol exploitation : route, niveaux et carburant prévus' + (c.dep && c.dest ? ' de ' + c.dep + ' à ' + c.dest : '') + '.', 'OFP : le plan détaillé du vol, point par point.']);
  L.push(['CDB', 'Météo : METAR et TAF au départ, à destination et au dégagement' + (c.altn ? ' ' + c.altn : '') + '.', 'METAR : temps observé. TAF : prévision. On vérifie les minima.']);
  if (F) L.push([O, 'TEMSI et vents en altitude : pas de phénomène dangereux sur la route, vent pris en compte.', 'TEMSI : orages, givrage, turbulence. WINTEM : vent et température en altitude.']);
  L.push(['CDB', 'NOTAM consultés : rien qui interdise le vol.', 'NOTAM : avis du jour (piste fermée, balise en panne…).']);
  L.push([O, 'Masse et centrage dans les limites, carburant suffisant avec les réserves.', 'Devis de masse : poids et centre de gravité. Bilan carburant : délestage + réserves.']);
  if (F) L.push(['CDB', 'Performances décollage calculées : vitesses V1, VR et V2 notées.', 'TODC : longueur de piste nécessaire et vitesses de décollage.']);
  L.push([O, 'Compte rendu matériel : rien d\'ouvert qui empêche le vol.', 'Tech log et MEL : état de l\'appareil et tolérances autorisées.']);
  L.push(['CDB', 'Dossier complet. On peut y aller.', 'Le commandant décide : le vol peut commencer.']);
  return L; }
/* ---------- 3. chaque document ouvert est expliqué ---------- */
var DOCX = {
  ofp: ['Le plan de vol exploitation. Il donne, point par point, la route, le niveau, le temps et le carburant restant.', 'À vérifier : route, niveau de croisière, carburant à chaque point.'],
  fpl: ['Le plan de vol OACI déposé auprès du contrôle. C\'est lui qui fait connaître le vol aux services de la circulation aérienne.', 'À vérifier : indicatif, aéronef, route, terrains, autonomie.'],
  metar: ['La météo des terrains. Le METAR décrit le temps observé, le TAF la prévision des heures à venir.', 'À vérifier : vent, visibilité, plafond, QNH, évolution prévue.'],
  notam: ['Les NOTAM, avis aux navigants : changements temporaires sur les terrains et la route.', 'À vérifier : pistes, balises, zones actives, horaires.'],
  route: ['La carte de route : le trajet et les points de report, avec les distances.', 'À vérifier : le trajet suit le plan de vol.'],
  temsi: ['La carte TEMSI montre le temps significatif : orages, givrage, turbulence, nuages.', 'À vérifier : phénomènes dangereux sur la route et l\'altitude prévue.'],
  wintem: ['La carte WINTEM donne le vent et la température en altitude.', 'À vérifier : vent de face ou arrière, effet sur le temps de vol et le carburant.'],
  sid: ['La carte de départ normalisé, la SID : la trajectoire à suivre après le décollage.', 'À vérifier : trajectoire, altitudes imposées, fréquences.'],
  loadsheet: ['Le devis de masse et centrage : masse de l\'appareil et position du centre de gravité.', 'À vérifier : masses inférieures aux maximales, centrage dans l\'enveloppe.'],
  fuel: ['Le bilan carburant : ce qu\'il faut pour le vol, le dégagement et les réserves.', 'À vérifier : carburant embarqué supérieur au minimum requis.'],
  perf: ['Les performances décollage et atterrissage : longueurs de piste et vitesses.', 'À vérifier : piste disponible supérieure à la piste nécessaire, V1, VR, V2.'],
  notoc: ['La NOTOC informe le commandant des marchandises dangereuses à bord et de leur position.', 'À vérifier : nature, quantité, emplacement en soute.'],
  techlog: ['Le compte rendu matériel : les défauts signalés et les tolérances de la MEL.', 'À vérifier : aucun défaut ouvert qui interdit le vol.'],
  manifest: ['Le manifeste passagers et la déclaration générale : qui est à bord.', 'À vérifier : nombre de passagers conforme au devis de masse.'],
  checklist: ['Les check-lists normales : les actions à faire, dans l\'ordre, à chaque phase.', 'Lire, faire, annoncer : c\'est fait.'],
  plan: ['Le plan de vol complet, mis à jour en direct pendant le vol.', 'À suivre : l\'étape en cours et la suivante.'] };
function docTalk(id){ var d = DOCX[id]; if (!d) return;
  /* l'explication du document passe d'abord ; la présentation ou le briefing interrompu reprend ensuite à la réplique coupée */
  var rest = null; if (window.__PS_NAR_BUSY__ && TITLE !== 'Document') rest = { q: (NA.cur ? [NA.cur] : []).concat(Q), t: TITLE, f: onEmpty };
  run([['NAR', d[0], d[1]]], 'Document', rest ? function(){ run(rest.q, rest.t, rest.f); } : null); }
(function wrapDocs(){ if (!window.DOCS || !DOCS.open) return setTimeout(wrapDocs, 600); if (DOCS.__nar) return; DOCS.__nar = 1;
  var o = DOCS.open; DOCS.open = function(id, opt){ var k = id; setTimeout(function(){ var c = null; try { c = DOCS.cur && DOCS.cur(); } catch (e) {} docTalk(c || k || 'plan'); }, 250); return o.apply(this, arguments); };
  // changement de document à l'intérieur de la visionneuse (boutons de la liste)
  document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('#docv [data-doc]'); if (b) setTimeout(function(){ docTalk(b.dataset.doc); }, 250); }, true);
  var c0 = DOCS.close; DOCS.close = function(){ if (TITLE === 'Document') stop(); return c0.apply(this, arguments); };
})();
/* ---------- 4. pas et bagages (Web Audio, synthétisés) ---------- */
var AX = null, NOISE = null;
function ac(){ try { if (window.SND && SND.ctx) AX = SND.ctx; if (!AX) AX = new (window.AudioContext || window.webkitAudioContext)(); if (AX.state === 'suspended') AX.resume(); return AX; } catch (e) { return null; } }
function lvl(){ try { if (!SND.on) return 0; var v = SND.vol || {}; return (v.master == null ? 1 : v.master) * (v.env == null ? 0.8 : v.env); } catch (e) { return 0.6; } }
function noise(a){ if (NOISE && NOISE.sampleRate === a.sampleRate) return NOISE; var n = a.sampleRate * 1.2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return NOISE = b; }
/* pas et roulettes d'ambiance : muets tant que des personnages visibles marchent (leurs pieds donnent le son, pas.ts) */
var VAN = null; function dest(a){ if (!VAN || VAN.context !== a) { VAN = a.createGain(); VAN.connect(a.destination); } return VAN; }
setInterval(function(){ if (VAN) try { VAN.gain.setTargetAtTime(window.__PS_PAS__ && __PS_PAS__.vu() ? 0 : 1, VAN.context.currentTime, 0.02); } catch (e) {} }, 60);
function burst(t, dur, f, q, g, pan){ var a = AX, s = a.createBufferSource(), bp = a.createBiquadFilter(), gn = a.createGain(), p = a.createStereoPanner ? a.createStereoPanner() : null;
  s.buffer = noise(a); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
  gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), t + 0.008); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bp); bp.connect(gn); if (p) { p.pan.value = pan; gn.connect(p); p.connect(dest(a)); } else gn.connect(dest(a));
  s.start(t, Math.random() * 0.8, dur + 0.05); }
/* un marcheur : talon + semelle, cadence 1,7 à 2,1 pas/s ; surface : moquette (cabine), béton/tarmac (dehors), métal (passerelle) */
function walker(t0, n, surf, g, pan0, pan1, heels){ var a = ac(); if (!a) return; var cad = 0.47 + Math.random() * 0.12, f = surf === 'met' ? 2600 : surf === 'tar' ? 1500 : 700, q = surf === 'met' ? 3 : 1.2;
  for (var i = 0; i < n; i++) { var t = t0 + i * cad * (0.93 + Math.random() * 0.14), pan = pan0 + (pan1 - pan0) * i / Math.max(1, n - 1), k = g * (0.75 + Math.random() * 0.5);
    burst(t, heels ? 0.05 : 0.07, heels ? f * 2.2 : f, heels ? 4 : q, k, pan); burst(t + 0.045, 0.09, f * 0.6, 1, k * 0.6, pan); } }
/* valise à roulettes : roulement (bruit grave filtré) + petits chocs aux joints du sol */
function trolley(t0, dur, g, pan0, pan1){ var a = ac(); if (!a) return; var s = a.createBufferSource(), lp = a.createBiquadFilter(), gn = a.createGain(), p = a.createStereoPanner ? a.createStereoPanner() : null;
  s.buffer = noise(a); s.loop = true; lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 2.5;
  gn.gain.setValueAtTime(0.0001, t0); gn.gain.linearRampToValueAtTime(g, t0 + 0.4); gn.gain.setValueAtTime(g, t0 + dur - 0.5); gn.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  s.connect(lp); lp.connect(gn); if (p) { p.pan.setValueAtTime(pan0, t0); p.pan.linearRampToValueAtTime(pan1, t0 + dur); gn.connect(p); p.connect(dest(a)); } else gn.connect(dest(a));
  s.start(t0); s.stop(t0 + dur + 0.1);
  for (var t = t0 + 0.6; t < t0 + dur - 0.4; t += 0.55 + Math.random() * 0.5) burst(t, 0.04, 900, 2, g * 1.4, pan0 + (pan1 - pan0) * (t - t0) / dur); }
/* bagage posé ou rangé dans le coffre : choc sourd + claquement du coffre */
function thump(t, g, pan, bin){ burst(t, 0.16, 180, 0.8, g * 1.6, pan); if (bin) { burst(t + 0.9, 0.06, 1800, 2, g * 1.2, pan); burst(t + 0.92, 0.12, 400, 1, g, pan); } }
var AMB = { k: '', until: 0, tm: null };
function ambience(kind, secs){ var a = ac(); if (!a) return; AMB.k = kind; AMB.until = a.currentTime + secs; clearTimeout(AMB.tm); loop(); }
function loop(){ var a = AX; if (!a || a.currentTime > AMB.until) return; var g = lvl(); if (g > 0) { var t = a.currentTime + 0.05, opt = (window.SND && SND.opt) || {};
  if (AMB.k === 'crew' && opt.crew !== false) { walker(t, 8, 'tar', 0.09 * g, -0.6, 0.2, true); walker(t + 0.3, 8, 'tar', 0.07 * g, 0.5, -0.1, false); trolley(t + 0.1, 4.2, 0.05 * g, -0.4, 0.3); }
  if (AMB.k === 'pax' && opt.pax !== false) { var n = 2 + Math.floor(Math.random() * 3);
    for (var i = 0; i < n; i++) { var d = Math.random() * 2.5, pn = Math.random() * 1.6 - 0.8; walker(t + d, 5 + Math.floor(Math.random() * 4), 'cpt', (0.05 + Math.random() * 0.04) * g, pn, pn * 0.3, Math.random() < 0.3);
      if (Math.random() < 0.55) trolley(t + d, 2.2 + Math.random() * 1.5, (0.03 + Math.random() * 0.02) * g, pn, pn * 0.5);
      if (Math.random() < 0.45) thump(t + d + 2.5 + Math.random(), (0.05 + Math.random() * 0.03) * g, pn, Math.random() < 0.6); } } }
  AMB.tm = setTimeout(loop, 3800 + Math.random() * 1200); }
window.__PS_AMB__ = ambience;
/* ---------- déclenchement ---------- */
function shown(id){ var e = document.getElementById(id); return !!(e && !e.hidden && e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none'); }
var T0 = {};
/* 26/12/2026 (auteur, 18:54) : la présentation a sa propre introduction (introduction.ts) ; aucune voix ici tant qu'elle est ouverte */
NA.parler = speak; NA.intro = intro; NA.docx = DOCX; NA.phTxt = PH_TXT;
function ready(){ try { if (window.__PS_INTROV__ && __PS_INTROV__.on) return false; if (!(GD.on && GD.steps && GD.steps.length && !shown('menu') && !shown('ps-start') && !shown('ps-fiche') && !shown('rtdlg'))) return false;
  /* la proposition « trajet temps réel » passe d'abord ; si l'élève ne la ferme pas, la présentation démarre au bout de 20 s */
  var f = (MI && MI.n || '') + '|' + ACK; if (!T0[f]) T0[f] = Date.now(); return !shown('rtprop') || Date.now() - T0[f] > 20000; } catch (e) { return false; } }
function curT(){ try { var s = GD.steps[GD.i]; return s ? (s.t || '') + ' ' + (s.ph || '') : ''; } catch (e) { return ''; } }
setInterval(function(){ try {
  if (!ready()) return; var f = (MI && MI.n || '') + '|' + ACK;
  if (!NA.done[f] && GD.i === 0) { NA.done[f] = 1; ambience('crew', 14); run(intro(), 'Présentation du vol', function(){ var c = ctx(); if (/Briefing|dossier/i.test(curT())) run(crewDocs(), 'Équipage · dossier de vol'); }); return; }
  var t = curT(), key = f + '|' + GD.i;
  if (NA.amb !== key) { NA.amb = key;
    var stE = GD.steps && GD.steps[GD.i]; if (stE && stE.emb) { /* étapes d'embarquement : leurs propres pas (embarquement.ts), pas de doublon (07/12/2026) */ }
    else if (/Au sol, à pied|Arrivée au parking|Tour avion/i.test(t)) ambience('crew', 10);
    else if (/Monter à bord|embarquement|passagers|cabine|Installation/i.test(t)) ambience('pax', 40); }
} catch (e) {} }, 800);
})();`;
