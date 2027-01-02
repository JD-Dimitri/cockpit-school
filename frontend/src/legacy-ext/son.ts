/** PHY-009 — ACOUSTIQUE ET INTELLIGIBILITÉ (consigne de l'auteur du 19/12/2026 12:41 : « les voix sont couvertes par les moteurs »).
 *
 * Moteur existant conservé : SND (Web Audio, tout est synthétisé) et son mélangeur de sept canaux. Ce module y ajoute :
 *  1. un étage d'atténuation entre chaque canal d'ambiance et la sortie. Le niveau réel de l'ambiance est mesuré ; pendant une voix il est
 *     ramené sous une cible, quel que soit l'appareil ou le régime. Retour progressif ensuite. Les alarmes ne sont jamais atténuées ;
 *  2. le casque simulé : ambiance réduite, graves surtout (réduction active) et aigus (coussinets) ;
 *  3. des volumes par type de voix, un historique des communications et la réécoute ;
 *  4. la distance en vue du sol : niveau en 1/d, aigus absorbés par l'air, retard à 340 m/s (l'effet Doppler en découle).
 *
 * Limite : les voix viennent de speechSynthesis, que le navigateur ne laisse ni filtrer ni mesurer. Seul leur volume se règle ; c'est donc
 * l'ambiance qui s'efface devant elles. Les niveaux sont [ESTIMÉ], en dB numériques (dBFS), pas des mesures acoustiques. */
export const SON_EXT = String.raw`(function(){
if (window.__PS_SON__ || !window.SND || !window.speechSynthesis) return;
var D = document, AMB = ['eng', 'aero', 'wx', 'env', 'ck', 'pax'], KEY = 'ps-son', RAZ = { casque: false, prio: true, sous: true, vs: 2, dehors: true, v: { peda: 1, atc: 1, pil: 1, crew: 0.95, paxv: 0.8, pax: 1 } };
var N = window.__PS_SON__ = { cfg: JSON.parse(JSON.stringify(RAZ)), log: [], duck: 1, parle: null, rms: -99, d: {}, err: '', cat: null, dist: 0 };
function lire(o){ if (!o || typeof o !== 'object') return; if (o.vs !== 2) delete o.sous;   /* 27/12/2026 : toute parole est écrite par défaut ; l'ancien réglage était enregistré sans avoir été choisi */ ['casque', 'prio', 'sous', 'dehors'].forEach(function(k){ if (typeof o[k] === 'boolean') N.cfg[k] = o[k]; }); Object.keys(RAZ.v).forEach(function(k){ var x = o.v && +o.v[k]; if (x >= 0 && x <= 1) N.cfg.v[k] = x; }); if (o.mix) Object.keys(SND.vol).forEach(function(k){ var x = +o.mix[k]; if (x >= 0 && x <= 1.5) SND.vol[k] = x; }); }
try { lire(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) {}
var tS = 0; function garder(){ var o = { casque: N.cfg.casque, prio: N.cfg.prio, sous: N.cfg.sous, vs: 2, dehors: N.cfg.dehors, v: N.cfg.v, mix: SND.vol }; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} clearTimeout(tS); tS = setTimeout(function(){ try { parent.__PS_PREFS__ && parent.__PS_PREFS__.ecrire('audio', o); } catch (e) {} }, 800); bouton(); }
try { parent.__PS_PREFS__ && parent.__PS_PREFS__.lire('audio').then(function(o){ if (o) { lire(o); bouton(); panneau(true); } }); } catch (e) {}
/* ---------- 1. étage d'atténuation ---------- */
function brancher(){ var x = SND.ctx, n = SND.n, i; N.ok = true;
  N.somme = x.createGain(); N.bas = x.createBiquadFilter(); N.bas.type = 'lowshelf'; N.bas.frequency.value = 350; N.bas.gain.value = 0; N.haut = x.createBiquadFilter(); N.haut.type = 'lowpass'; N.haut.frequency.value = 20000; N.haut.Q.value = 0.5;
  N.ret = x.createDelay(45); N.ret.delayTime.value = 0; N.air = x.createBiquadFilter(); N.air.type = 'lowpass'; N.air.frequency.value = 20000; N.air.Q.value = 0.5; N.loin = x.createGain(); N.g = x.createGain(); N.ana = x.createAnalyser(); N.ana.fftSize = 4096;
  ['eng', 'aero', 'wx', 'env', 'ck'].forEach(function(k){ var s = n['hull_' + k] || n[k]; try { s.disconnect(n.live); } catch (e) {} if (k === 'eng' || k === 'aero') s.connect(N.ret); else s.connect(N.somme); });
  N.ret.connect(N.air); N.air.connect(N.loin); N.loin.connect(N.somme);                       /* moteurs et air : seuls sons qui viennent de l'appareil lointain */
  N.pax = x.createGain(); try { SND.P.pax.disconnect(); SND.P.pax.connect(N.pax); N.pax.connect(N.somme); } catch (e) {}
  N.somme.connect(N.bas); N.bas.connect(N.haut); N.haut.connect(N.ana); N.haut.connect(N.g); N.g.connect(n.live); N.buf = new Float32Array(4096); N.dsp = x.createAnalyser(); N.dsp.fftSize = 4096; n.out.connect(N.dsp); }
function db(v){ return 20 * Math.log10(Math.max(1e-6, v)); }
function rms(a){ a.getFloatTimeDomainData(N.buf); var s = 0, i = 0; for (; i < N.buf.length; i++) s += N.buf[i] * N.buf[i]; return Math.sqrt(s / N.buf.length); }
N.sortie = function(){ if (!N.ok) return null; var r = rms(N.dsp), p = 0; for (var i = 0; i < N.buf.length; i++) p = Math.max(p, Math.abs(N.buf[i])); return { rms: db(r), crete: p, ambiance: N.rms, duck: N.duck }; };
/* voix de synthèse à volume 1 : environ -20 dBFS selon les systèmes [ESTIMÉ] ; l'ambiance est donc ramenée à 12 dB dessous (18 avec le casque) */
N.cible = function(){ return N.cfg.casque ? -38 : -32; };
/* sans voix : compression douce. Au-dessus du seuil, 3 dB de plus à la source donnent 1 dB de plus à l'oreille : le décollage reste plus fort que le roulage, sans assourdir */
N.repos = function(){ var s = N.cfg.casque ? -38 : -30; return N.rms > s ? (s - N.rms) * 2 / 3 : 0; };
var tFin = 0, lisse = null;
function tick(){ try {
  if (!SND.ready) return; if (!N.ok) brancher(); var x = SND.ctx, t = x.currentTime, now = performance.now();
  var b = speechSynthesis.speaking && N.parle && N.parle.vol > 0; if (b) tFin = now + 350; var voix = now < tFin;
  var l = rms(N.ana) * (SND.vol.master == null ? 1 : SND.vol.master); lisse = lisse == null ? l : lisse + (l - lisse) * (l > lisse ? 0.5 : 0.12); N.rms = db(lisse);
  var but = Math.pow(10, N.repos() / 20); if (voix && N.cfg.prio) but = Math.min(but * 0.5, Math.pow(10, (N.cible() - N.rms) / 20)); but = Math.max(0.02, but);
  N.duck = but; N.voix = voix; N.g.gain.setTargetAtTime(but, t, but < N.g.gain.value ? 0.09 : 0.55);   /* descente : 0,3 s ; retour : environ 1,6 s */
  N.bas.gain.setTargetAtTime(N.cfg.casque ? -14 : 0, t, 0.2); N.haut.frequency.setTargetAtTime(N.cfg.casque ? 2600 : 20000, t, 0.2); N.pax.gain.setTargetAtTime(N.cfg.v.pax, t, 0.2);
  /* 4. position de l'observateur */
  var ext = view === 'ext' || view === 'sol' || view === 'walk', d = 0; if (view === 'sol') { d = camera.position.length(); } if (N.vue !== view) { N.ret.delayTime.cancelScheduledValues(t); N.ret.delayTime.setValueAtTime(Math.min(44, d / 340), t); N.vue = view; }
  N.dist = d; N.ret.delayTime.linearRampToValueAtTime(Math.min(44, d / 340), t + 0.1); N.loin.gain.setTargetAtTime(d ? Math.min(1, 100 / Math.max(100, d)) : 1, t, 0.1); N.air.frequency.setTargetAtTime(d ? Math.max(250, 16000 / (1 + d / 400)) : 20000, t, 0.2);
  if (ext && SND.n.ck) SND.n.ck.gain.setTargetAtTime(0, t, 0.03);                             /* ventilation et bruits du poste : inaudibles dehors */
} catch (e) { if (!N.err) N.err = String(e && e.message || e); } }
setInterval(tick, 100);
/* ---------- 3. voix : type, volume, historique ---------- */
var NOM = { peda: 'Instructeur', atc: 'Contrôle aérien', pil: 'Équipage de conduite', crew: 'Équipage de cabine et sol', paxv: 'Passagers', ac: 'Voix de l\'appareil' }, NAT = { peda: 'instruction pédagogique', atc: 'radio', pil: 'interphone du poste', crew: 'annonce', paxv: 'conversation', ac: 'alarme ou annonce automatique' };
var ROL = { pnf: 'pil', capt: 'pil', pnc: 'crew', cdb: 'crew', pncEn: 'crew', sol: 'crew', ac: 'ac' };
/* OBS-13 (20/12/2026) : « Stall, stall » apparaissait sous « Contrôle aérien — radio ». Cause : SND.say('ac', …) passe par speak(), dont l'habillage
   remplaçait la catégorie déjà fixée (« ac ») par « atc ». Désormais, la catégorie fixée par l'appelant le plus extérieur est conservée ; et les alarmes
   embarquées dites directement par speak() (GPWS, TCAS, décrochage, cisaillement) sont attribuées à l'appareil, jamais au contrôle aérien. */
var ALARME = /^(whoop|pull up|sink rate|terrain|too low|glideslope|glide slope|stall|traffic, traffic|clear of conflict|monitor vertical speed|climb, climb|descend, descend|adjust vertical speed|bank angle|windshear|minimums?|retard|dual input|priority (left|right)|overspeed|[0-9]{2,4}$|hundred above)/i;
N.ALARME = ALARME;
function dans(o, k, f){ var g = o && o[k]; if (typeof g !== 'function') return; o[k] = function(){ var a = N.cat; N.cat = a || f(arguments); try { return g.apply(this, arguments); } finally { N.cat = a; } }; }
dans(window, 'speak', function(a){ return ALARME.test(String(a[0] || '').trim()) ? 'ac' : 'atc'; }); dans(SND, 'say', function(a){ return ROL[a[0]] || 'pil'; });
function type(u){ if (N.cat) return N.cat; if (/^en/i.test(u.lang || '') && ALARME.test(String(u.text || '').trim())) return 'ac';   /* alarmes de bord : énoncés anglais seulement (« Retard… » d'un passager n'est pas l'annonce RETARD) */ var C = window.__PS_CONV__; if (C && C.busy) return 'paxv'; if (window.__PS_RADIO_BUSY__) return 'atc'; if (window.__PS_NAR_BUSY__) return 'peda'; return /^en/i.test(u.lang || '') ? 'atc' : 'peda'; }
/* ---------- file unique des voix (20/12/2026, auteur : « certaines parties sont coupées ») ----------
   Trois causes relevées : le sous-titre avançait sur un minuteur plus court que la voix ; une annonce vidait toute la file du navigateur, phrase en
   cours comprise ; Chrome interrompt les voix en ligne au-delà d'une quinzaine de secondes. Ici, une seule phrase est confiée au navigateur à la
   fois. Les textes longs sont dits phrase par phrase. finir(catégorie) retire ce qui attend SANS couper la phrase en cours ; cancel() reste l'arrêt
   immédiat (son coupé, menu, annonce urgente). En pause, la phrase commencée se termine et la suite attend la reprise. */
var SS = speechSynthesis, nSpeak = SS.speak.bind(SS), nCancel = SS.cancel.bind(SS), FILE = [], EC = null, ECT = 0, TK = 0;
var dSpeak = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(SS) || {}, 'speaking'); function nParle(){ try { return dSpeak && dSpeak.get ? dSpeak.get.call(SS) : false; } catch (e) { return false; } }
try { Object.defineProperty(SS, 'speaking', { configurable: true, get: function(){ return !!EC || nParle(); } }); } catch (e) {}
function enPause(){ try { return !!paused; } catch (e) { return false; } }
/* TEXTE ET VOIX ENSEMBLE (auteur, 27/12/2026 22:34 : « un décalage entre paroles écrites et paroles prononcées »). Les blocs de texte s'affichaient au moment
   où la phrase entrait dans la file, pas au moment où elle était dite. N.quand(u, montrer, finir) : montrer() quand vient le tour de la phrase
   (la voix commence, ou l'appareil n'a pas de voix), finir() quand elle est terminée ou annulée. */
function tour(u){ if (!u || u.__tour) return; u.__tour = 1; try { u.dispatchEvent(new Event('ps-tour')); } catch (e) {} }
N.quand = function(u, montrer, finir){ var f = 0; u.addEventListener('ps-tour', function(){ montrer(); }); if (finir) ['end', 'error'].forEach(function(k){ u.addEventListener(k, function(){ if (!f) { f = 1; finir(!!u.__tour); } }); }); };
function emet(u, k){ if (k !== 'start') u.__parle = false; try { u.dispatchEvent(new Event(k)); } catch (e) {} }
function decoupe(t){ if (t.length <= 170) return [t]; var P = t.match(/[^.!?;:]+[.!?;:]*\s*/g) || [t], o = [''], q; P.forEach(function(x){ if (o[o.length - 1].length + x.length > 170 && o[o.length - 1]) o.push(''); o[o.length - 1] += x; }); return o.map(function(x){ return x.trim(); }).filter(Boolean); }
N.decoupe = decoupe;
function suite(){ if (EC) return; var i = 0; if (enPause()) while (i < FILE.length && /paxv|pil|crew/.test(FILE[i].__c)) i++; if (i >= FILE.length) return;
  var u = EC = FILE.splice(i, 1)[0], tk = ++TK, S2 = decoupe(u.text), j = 0, fini = 0; ECT = performance.now(); if (N.muet || u.volume === 0) tour(u);
  function fin(k){ if (tk !== TK || fini) return; fini = 1; EC = null; if (S2.length > 1 || k !== 'end') emet(u, k); else u.__parle = false; setTimeout(suite, 60); }
  if (S2.length === 1) { u.addEventListener('end', function(){ fin('end'); }); u.addEventListener('error', function(){ if (tk === TK && !fini) { fini = 1; EC = null; u.__parle = false; setTimeout(suite, 60); } }); nSpeak(u); return; }
  (function dire(){ if (tk !== TK) return; if (j >= S2.length) return fin('end'); var v = new SpeechSynthesisUtterance(S2[j]); v.lang = u.lang; if (u.voice) v.voice = u.voice; v.pitch = u.pitch; v.rate = u.rate; v.volume = u.volume; u.__v = v;
    if (!j) v.onstart = function(){ if (tk === TK) emet(u, 'start'); }; v.onend = function(){ if (tk !== TK) return; ECT = performance.now(); j++; dire(); }; v.onerror = function(){ fin('error'); }; nSpeak(v); })(); }
/* appareil sans voix installée : rien ne démarre jamais ; après un premier essai de 2 s, les textes avancent au temps de lecture */
N.muet = false;
/* OBS-08 (20/12/2026) : hiérarchie des communications. P1 alarmes de l'appareil (ac) ; P2 radio et interphone du poste (atc, pil) ; P3 consignes
   de sécurité aux passagers ; P4 annonces ordinaires (crew) ; P5 conversations (paxv). Avant : file unique dans l'ordre d'arrivée, si bien qu'une annonce
   de début de descente pouvait être diffusée pendant une alarme STALL, et l'alarme attendait la fin de l'annonce.
   Maintenant : une alarme passe en tête et interrompt une annonce ordinaire ou une conversation en cours (cas « annonce urgente » d'AGENTS.md) ;
   en situation d'urgence, les annonces ordinaires et conversations sont annulées comme devenues obsolètes (jamais reportées automatiquement),
   et notées dans N.annulees pour le module FIS. Les consignes de sécurité (P3) restent diffusées. [SIMULÉ : hiérarchie logicielle, adaptée par appareil plus tard] */
var SURETE = /urgence|emergency|brace|t[êe]te baiss|heads? down|masque|oxyg|[ée]vacu|restez assis|stay seated|attachez|fasten|gilet|life ?vest|issues? de secours/i;
N.annulees = [];
function prio(u){ var c = u.__c; if (c === 'ac') return 1; if (c === 'atc' || c === 'pil' || c === 'peda') return 2; if (c === 'crew') return SURETE.test(u.text || '') ? 3 : 4; return 5; }
function urgence(){ try { if (typeof crashed !== 'undefined' && crashed) return true; if (!S || S.onGround) return false; if (S.stall) return true; if (typeof GPWS !== 'undefined' && GPWS.t && performance.now() - GPWS.t < 6000) return true; if (typeof E320 !== 'undefined' && E320.cab > 9550) return true; } catch (e) {} return false; }
N.urgence = urgence; N.prio = prio;
function annuler(u, pourquoi){ N.annulees.push({ t: String(u.text || '').slice(0, 160), c: u.__c, h: (typeof simMs !== 'undefined' ? simMs : 0), r: pourquoi }); if (N.annulees.length > 40) N.annulees.shift(); }
function sp(u){ u.__parle = !N.muet; u.addEventListener('start', function(){ N.muet = false; u.__dit = 1; u.__parle = true; ECT = performance.now(); tour(u); });   /* 28/12/2026 : une voix lente à partir (réseau, appareil chargé) était crue absente, et le restait pour cette phrase : son texte était remplacé ou retiré pendant qu'elle parlait */
  var p = prio(u);
  if (p >= 4 && urgence()) { annuler(u, 'situation d\'urgence'); setTimeout(function(){ emet(u, 'error'); }, 0); return; }
  if (p === 1) { FILE.unshift(u); if (EC && prio(EC) >= 4) { var e = EC; EC = null; TK++; try { nCancel(); } catch (x) {} annuler(e, 'interrompue par une alarme'); emet(e, 'error'); } }
  else FILE.push(u);
  if (urgence()) FILE = FILE.filter(function(x){ if (prio(x) >= 4) { annuler(x, 'situation d\'urgence'); setTimeout(function(){ emet(x, 'error'); }, 0); return false; } return true; });
  suite(); }
/* voix absente ou bloquée : le navigateur ne signale jamais la fin ; on libère la file */
setInterval(function(){ if (EC) { var d = performance.now() - ECT, l = Math.min(170, EC.text.length); if (!EC.__dit && !nParle() && d > 2000) { N.muet = true; tour(EC); FILE.forEach(function(u){ u.__parle = false; }); } if ((!nParle() && d > (N.muet ? 1 : 3500 + l * 20)) || d > 9000 + l * 190) { var e = EC; EC = null; TK++; try { nCancel(); } catch (x) {} emet(e, 'error'); } } suite(); }, 500);
SS.cancel = function(){ var L = FILE, e = EC; FILE = []; EC = null; TK++; nCancel(); if (e) emet(e, 'error'); L.forEach(function(u){ emet(u, 'error'); }); };
N.finir = function(c){ var L = FILE.filter(function(u){ return !c || u.__c === c; }); FILE = FILE.filter(function(u){ return L.indexOf(u) < 0; }); L.forEach(function(u){ emet(u, 'error'); }); };
N.file = function(){ return { en: EC && EC.text, attente: FILE.map(function(u){ return u.text; }) }; };
/* fin d'une réplique : quand la voix a fini ; sans voix, après un temps de lecture. Le temps de pause ne compte pas. */
N.veille = function(u, min, end){ var a = 0, t = performance.now(), o = { stop: false }; (function v(){ if (o.stop) return; var n = performance.now(); if (!enPause()) a += Math.min(1500, n - t); t = n; if (a >= min && !u.__parle) return end(); if (a > min * 4 + 30000) return end(); setTimeout(v, 200); })(); return o; };
speechSynthesis.speak = function(u){ try { if (u && u.text && u.text.trim()) { if (!TOURS.length) setTimeout(function(){ TOURS = []; }, 0); TOURS.push(u); var c = u.__c = u.__cat || type(u), k = c === 'ac' ? 1 : N.cfg.v[c], dehors = view === 'ext' || view === 'sol' || view === 'walk', int = c === 'pil' || c === 'paxv' || c === 'crew';
    u.volume = Math.max(0, Math.min(1, (u.volume == null ? 1 : u.volume) * (k == null ? 1 : k))); if (dehors && (c === 'paxv' && !u.__ici || int && !u.__ici && !N.cfg.dehors)) u.volume = 0;   /* __ici : conversation affichée à l'écran. Vue de l'extérieur, son texte s'écrivait mais sa voix était coupée (27/12/2026 22:34) */
    var L = { c: c, t: u.text.trim(), h: simMs, vol: u.volume, re: !!u.__re, hors: dehors && int, u: { lang: u.lang, voice: u.voice, pitch: u.pitch, rate: u.rate } };
    var deb = function(){ N.parle = L; }, fin = function(){ if (N.parle === L) N.parle = null; if (afficher.l === L) { clearTimeout(afficher.t); afficher.t = setTimeout(cacher, 900); } }; u.addEventListener('start', deb); u.addEventListener('ps-tour', function(){ setTimeout(function(){ if (N.parle === L || N.muet) afficher(L); }, 0); });   /* après les autres blocs : une phrase, un seul bloc */ u.addEventListener('end', fin); u.addEventListener('error', fin); u.addEventListener('ps-tour', function(){ reprendre(u); });
    if (!speechSynthesis.speaking) N.parle = L; if (!L.re && u.volume > 0) { N.log.push(L); if (N.log.length > 60) N.log.shift(); hist(); } } } catch (e) {} return sp(u); };
N.redire = function(i){ var l = N.log[i]; if (!l) return; var u = new SpeechSynthesisUtterance(l.t); u.lang = l.u.lang; if (l.u.voice) u.voice = l.u.voice; u.pitch = l.u.pitch; u.rate = l.u.rate; u.__cat = l.c; u.__re = true; speechSynthesis.speak(u); };   /* réécoute : aucune commande, aucun message envoyé au contrôle */
function hz(ms){ var d = new Date(ms); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ' Z'; }
function el(t, c, x){ var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
function afficher(L){ var b = D.getElementById('ps-st'), Z = window.__PS_SOUS__, nar = window.__PS_NAR_BUSY__ && L.c === 'peda' && !L.re; if (!N.cfg.sous || L.vol <= 0 || nar || (Z && !L.re && Z.deja(L.t))) {   /* 20/12 : une phrase, un seul bloc */ if (b) b.remove(); return; } if (!b) { b = el('div'); b.id = 'ps-st'; b.setAttribute('role', 'status'); D.body.appendChild(b); } b.textContent = ''; b.className = L.re ? 're' : '';
  if (L.re) b.appendChild(el('em', '', 'RÉÉCOUTE — ce message n\'est pas en cours')); b.appendChild(el('b', '', NOM[L.c])); b.appendChild(el('i', '', NAT[L.c])); b.appendChild(el('i', '', hz(L.h))); if (L.hors) b.appendChild(el('i', '', 'retransmission pédagogique')); var p = el('p', '', L.t); p.dir = 'auto'; b.appendChild(p); if (Z) Z.placer(); clearTimeout(afficher.t); afficher.l = L; afficher.t = setTimeout(cacher, 6000 + L.t.length * 190); }   /* reste affiché tant que la phrase est dite */
function cacher(){ var b = D.getElementById('ps-st'); if (b) b.remove(); afficher.l = null; }
/* radio et annonces de bord : le bloc #atcsub attend lui aussi le tour de sa phrase, et reste jusqu'à la fin de la voix */
var TOURS = [], SUBU = null, sub0 = window.subtitle; if (typeof sub0 === 'function') window.subtitle = subtitle = function(a, b){ var E = TOURS, me = this, ar = arguments; if (!SND.on && !ATC.voice) return sub0.apply(me, ar); setTimeout(function(){ var n = net(a), par = function(l){ return E.filter(function(x){ return !x.__pris && n.indexOf(net(x.text).slice(0, l)) >= 0; })[0]; }, u = par(60) || par(14); if (u) u.__pris = 1; var dite = function(){ return SUBU && (SUBU === EC && SUBU.__dit || SUBU.__parle); }; if (!u || u.__tour && !u.__parle && u !== EC) { /* message écrit seulement (liaison de données) : il attend la fin de la phrase en cours au lieu de la remplacer */ var n0 = 0; return (function att(){ if ((dite() || EC || FILE.length) && ++n0 < 480) return setTimeout(att, 250); sub0.apply(me, ar); })(); } var m = function(){ sub0.apply(me, ar); clearTimeout(subtitle.t); u.__sub = 1; SUBU = u; }; if (u.__tour) m(); else u.addEventListener('ps-tour', m); ['end', 'error'].forEach(function(k){ u.addEventListener(k, function(){ if (!u.__sub || SUBU !== u) return; /* une phrase plus récente est affichée : on n'y touche pas */ clearTimeout(subtitle.t); subtitle.t = setTimeout(function(){ var e = D.getElementById('atcsub'); if (e) e.hidden = true; }, 1200); }); }); }, 0); };
/* 28/12/2026 : une phrase répétée aussitôt (le contrôle redit sa consigne) trouvait son texte déjà affiché ; ce texte appartenait à la première et partait 1,2 s après elle, pendant que la seconde parlait. La phrase en cours reprend le bloc à son compte. */
function reprendre(u){ var e = D.getElementById('atcsub'); if (!e || e.hidden || SUBU === u || net(e.textContent).indexOf(net(u.text).slice(0, 60)) < 0 || net(u.text).length < 12) return; clearTimeout(subtitle.t); u.__sub = 1; SUBU = u; ['end', 'error'].forEach(function(k){ u.addEventListener(k, function(){ if (SUBU !== u) return; clearTimeout(subtitle.t); subtitle.t = setTimeout(function(){ e.hidden = true; }, 1200); }); }); }
function net(t){ return String(t || '').toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, ''); }
/* ---------- panneau ---------- */
D.head.appendChild(Object.assign(D.createElement('style'), { textContent: '#ps-cas{font-weight:700}#ps-cas.on{border-color:#3ddc84!important;color:#86efac!important}#ps-sonp{border-bottom:1px solid #353330;margin-bottom:10px;padding-bottom:10px}#ps-sonp h4{margin:8px 0 6px;font:700 16px Barlow Condensed,Inter,sans-serif;letter-spacing:.04em}#ps-sonp .tb{display:flex;gap:6px;margin-bottom:8px}#ps-sonp .tb button{flex:1;min-height:44px;border-radius:22px;text-transform:none}#ps-sonp .tb button[aria-pressed=true]{background:#123524;border-color:#3ddc84;color:#fff}'
  + '#ps-sonp label.s{display:grid;grid-template-columns:minmax(0,1fr) 110px 44px;gap:8px;align-items:center;margin:4px 0;font-size:13px}#ps-sonp label.s input{width:100%;accent-color:#22a35a}#ps-sonp label.s[data-k=alert] input{accent-color:#e5312b}#ps-sonp label.c{display:flex;gap:8px;align-items:center;min-height:32px;font-size:13px}#ps-sonp p{color:#a9b4be;font-size:12px;line-height:1.4;margin:6px 0}#ps-sonp .ac{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#ps-sonp .ac button{min-height:40px;text-transform:none}'
  + '#ps-sonp ol{list-style:none;margin:6px 0 0;padding:0;max-height:190px;overflow:auto}#ps-sonp li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;padding:6px 0;border-top:1px solid #2d2b27;font-size:12.5px}#ps-sonp li small{color:#93a3b3;grid-column:1}#ps-sonp li button{grid-row:1/3;grid-column:2;min-height:40px;min-width:44px}'
  + '#ps-st{position:fixed;z-index:3400;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));width:min(680px,calc(100vw - 24px));background:#0b0f14e8;color:#fff;border-radius:10px;padding:8px 14px;font:15px/1.4 Inter,sans-serif;pointer-events:none}#ps-st b{margin-right:8px}#ps-st i{font-style:normal;color:#a9c3da;font-size:12.5px;margin-right:8px}#ps-st em{display:block;font:700 12.5px Inter,sans-serif;color:#ffcf6b}#ps-st p{margin:2px 0 0}#ps-st.re{outline:2px dashed #ffcf6b}' }));
function bouton(){ var b = D.getElementById('ps-cas'); if (!b) { var r = D.getElementById('b-snd'); if (!r) return; b = el('button'); b.type = 'button'; b.id = 'ps-cas'; b.onclick = function(){ N.casque(!N.cfg.casque); }; r.after(b); } var t = N.cfg.casque ? '🎧 Casque : oui' : '🎧 Casque : non'; if (b.textContent !== t) b.textContent = t; b.classList.toggle('on', N.cfg.casque); b.setAttribute('aria-pressed', N.cfg.casque); b.title = 'Casque aéronautique simulé : l\'ambiance baisse, les voix et les alarmes restent claires'; }
N.casque = function(v){ N.cfg.casque = !!v; garder(); panneau(true); };
function cur(p, k, nom, o, max){ var l = el('label', 's'), i = el('input'), v = el('span', '', Math.round(o[k] * 100) + ' %'); l.dataset.k = k; l.appendChild(el('span', '', nom)); i.type = 'range'; i.min = 0; i.max = max; i.step = 0.05; i.value = o[k]; i.oninput = function(){ o[k] = +i.value; v.textContent = Math.round(i.value * 100) + ' %'; garder(); }; l.appendChild(i); l.appendChild(v); p.appendChild(l); }
function coche(p, k, nom){ var l = el('label', 'c'), i = el('input'); i.type = 'checkbox'; i.checked = N.cfg[k]; i.dataset.o2 = k; i.onchange = function(){ N.cfg[k] = i.checked; garder(); }; l.appendChild(i); l.appendChild(el('span', '', nom)); p.appendChild(l); }
function hist(){ var o = D.querySelector('#ps-sonp ol'); if (!o) return; o.textContent = ''; if (!N.log.length) o.appendChild(el('li', '', 'Aucune communication pour le moment.')); N.log.map(function(l, i){ return [l, i]; }).reverse().slice(0, 30).forEach(function(a){ var l = a[0], li = el('li'), p = el('span', '', l.t), s = el('small'); p.dir = 'auto'; li.appendChild(p); [NOM[l.c], NAT[l.c], hz(l.h)].forEach(function(x, j){ if (j) s.appendChild(D.createTextNode(' · ')); s.appendChild(el('span', '', x)); }); li.appendChild(s); var b = el('button', '', '↻'); b.type = 'button'; b.title = 'Réécouter'; b.setAttribute('aria-label', 'Réécouter'); b.onclick = function(){ N.redire(a[1]); }; li.appendChild(b); o.appendChild(li); }); }
function panneau(maj){ var h = D.getElementById('snd'); if (!h) return; var p = D.getElementById('ps-sonp'); if (p && !maj) return; if (p) p.remove(); p = el('div'); p.id = 'ps-sonp';
  p.appendChild(el('h4', '', 'Environnement sonore du cockpit')); var tb = el('div', 'tb'); [['Sans casque', false], ['Avec casque', true]].forEach(function(a){ var b = el('button', '', a[0]); b.type = 'button'; b.setAttribute('aria-pressed', N.cfg.casque === a[1]); b.onclick = function(){ N.casque(a[1]); }; tb.appendChild(b); }); p.appendChild(tb);
  var v = N.cfg.v, m = SND.vol; cur(p, 'master', 'Volume général', m, 1); cur(p, 'peda', 'Voix pédagogiques', v, 1); cur(p, 'atc', 'Communications radio', v, 1); cur(p, 'pil', 'Pilote et copilote', v, 1); cur(p, 'crew', 'Équipage de cabine et sol', v, 1); cur(p, 'paxv', 'Conversations des passagers', v, 1); cur(p, 'alert', 'Alarmes', m, 1.5); cur(p, 'eng', 'Moteurs', m, 1.5); cur(p, 'aero', 'Vent et roulement', m, 1.5); cur(p, 'wx', 'Météorologie', m, 1.5); cur(p, 'env', 'Environnement', m, 1.5); cur(p, 'ck', 'Poste et cabine', m, 1.5); cur(p, 'pax', 'Brouhaha de la cabine', v, 1);
  coche(p, 'prio', 'Priorité aux voix : l\'ambiance baisse quand quelqu\'un parle'); coche(p, 'sous', 'Sous-titres des communications'); coche(p, 'dehors', 'Entendre le poste depuis l\'extérieur (retransmission pédagogique)');
  var a = el('div', 'ac'), t = el('button', '', 'Test audio'), r = el('button', '', 'Réinitialiser les réglages'); t.type = r.type = 'button'; t.onclick = function(){ try { SND.unlock(); } catch (e) {} var u = new SpeechSynthesisUtterance('Test audio : cette phrase doit rester claire, moteurs en marche.'); u.lang = 'fr-FR'; u.__cat = 'peda'; u.__re = true; speechSynthesis.speak(u); };
  r.onclick = function(){ N.cfg = JSON.parse(JSON.stringify(RAZ)); Object.assign(SND.vol, { master: 0.85, eng: 0.9, aero: 0.85, wx: 0.85, ck: 0.9, alert: 1, vox: 0.95, env: 0.8 }); garder(); panneau(true); }; a.appendChild(t); a.appendChild(r); p.appendChild(a);
  p.appendChild(el('p', '', 'Le casque simule une écoute en vol. Il ne protège pas votre audition et ne change pas votre matériel. Niveaux estimés, à ajuster à l\'oreille.')); p.appendChild(el('h4', '', 'Communications')); p.appendChild(el('ol')); h.insertBefore(p, h.children[1] || null); hist();
  if (!h.__psR) { h.__psR = 1; [].forEach.call(h.querySelectorAll(':scope>.row'), function(q){ q.style.display = 'none'; }); } }                                     /* anciens curseurs : les mêmes valeurs sont dans le nouveau panneau */
N.panneau = panneau; setInterval(function(){ bouton(); panneau(); }, 600);
})();`;
