/**
 * DERNIER LOT GO_3D_SUP (demande de l'auteur, 19/12/2026) — les personnages JOUENT les conversations existantes.
 *
 * Ce module n'est pas un moteur de conversation : conversations.ts (dialogues, voix, sous-titres) et narration.ts (commandant et copilote du
 * dossier de vol) restent les seuls. Il lit leur événement en cours (CV.cur : identifiant, participants, qui parle, texte) et le fait voir sur les
 * personnages concernés, retrouvés par identifiant stable (siège, rôle d'équipage, marcheur de la passerelle), à chaque image : changer de vue ou
 * de niveau de détail ne change ni la conversation ni qui parle.
 *
 *  - Regard : cou et tête se tournent vers l'interlocuteur (55° au plus, le corps ne tourne pas), chacun avec son délai ; l'élément cité
 *    (hublot, paysage) est regardé quand la réplique en parle.
 *  - Celui qui parle : légers mouvements de tête pendant sa parole, un geste au plus par réplique, choisi d'après le texte et jamais deux fois le
 *    même de suite. Celui qui écoute : mains au repos, un ou deux acquiescements.
 *  - Émotion : déduite du texte de la réplique et du contexte (jamais de la personne), intensité variable, retour progressif au neutre.
 *  - Priorités : valise, commandes, position de sécurité, marche, gêne géométrique → pas de geste. Un geste qui ferait traverser un corps ou
 *    un siège est abandonné (validation de corps.ts).
 *
 * LIMITE CONSTATÉE des modèles (Universal Base Characters) : ni os de mâchoire, ni os des yeux ou des paupières, ni cible d'expression. Les lèvres,
 * les paupières et la mimique ne peuvent donc PAS bouger. blendExpression (code de l'auteur) est raccordé aux canaux réellement trouvés dans le
 * modèle : il y en a zéro aujourd'hui, il s'activera seul si un modèle en apporte. Aucune bouche artificielle n'est ajoutée.
 */
export const DIALOGUE_EXT = String.raw`(function(){
if (window.__PS_DIAL__ || typeof THREE === 'undefined') return;
var T = THREE, DL = window.__PS_DIAL__ = { on: true, err: '', log: [], stats: { gestes: 0, abandons: 0, hochements: 0 } };
/* ---------- base de lissage fournie par l'auteur ---------- */
function blendExpression(mesh, targets, channels, dt, tau){ tau = tau === undefined ? 0.18 : tau; var values = mesh && mesh.morphTargetInfluences, dict = mesh && mesh.morphTargetDictionary; if (!values || !dict || !Array.isArray(channels)) return 0; if (!Number.isFinite(dt) || dt < 0 || !Number.isFinite(tau) || tau <= 0) return 0;
  var alpha = 1 - Math.exp(-Math.min(dt, 0.1) / tau), changed = 0; new Set(channels).forEach(function(name){ if (typeof name !== 'string' || name.indexOf('Appearance_') === 0 || !Object.prototype.hasOwnProperty.call(dict, name)) return; var i = dict[name]; if (!Number.isInteger(i) || i < 0 || i >= values.length) return;
    var raw = targets && targets[name] != null ? targets[name] : 0; if (!Number.isFinite(raw)) return; var target = Math.max(0, Math.min(1, raw)), previous = Number.isFinite(values[i]) ? values[i] : 0; values[i] = previous + (target - previous) * alpha; changed++; }); return changed; }
DL.blendExpression = blendExpression;
/* correspondance émotion → canaux : noms normalisés usuels (ARKit), utilisés seulement s'ils existent vraiment dans le modèle */
var FACE = { contentement: { mouthSmileLeft: 0.45, mouthSmileRight: 0.45, cheekSquintLeft: 0.2, cheekSquintRight: 0.2 }, surprise: { browInnerUp: 0.6, eyeWideLeft: 0.4, eyeWideRight: 0.4 }, inquietude: { browInnerUp: 0.5, mouthFrownLeft: 0.2, mouthFrownRight: 0.2 }, peur: { browInnerUp: 0.7, eyeWideLeft: 0.5, eyeWideRight: 0.5 }, irritation: { browDownLeft: 0.5, browDownRight: 0.5 }, concentration: { browDownLeft: 0.25, browDownRight: 0.25 }, tristesse: { browInnerUp: 0.4, mouthFrownLeft: 0.4, mouthFrownRight: 0.4 }, gene: { mouthPressLeft: 0.3, mouthPressRight: 0.3 }, interet: { browInnerUp: 0.2 }, soulagement: { mouthSmileLeft: 0.25, mouthSmileRight: 0.25 }, neutre: {} };
var ALL = Object.keys(Object.keys(FACE).reduce(function(a, k){ Object.assign(a, FACE[k]); return a; }, {}));
function channels(h){ if (h.faceCh) return h.faceCh; var L = []; h.obj.traverse(function(o){ if (o.morphTargetDictionary) { var c = ALL.filter(function(n){ return n in o.morphTargetDictionary; }); if (c.length) L.push([o, c]); } }); return (h.faceCh = L); }
DL.faceChannels = function(h){ return channels(h).reduce(function(a, c){ return a + c[1].length; }, 0); };

/* ---------- ce que dit la réplique ---------- */
var EMO = [['peur', /\bpeur\b|au secours|panique/i, 0.6], ['inquietude', /turbulence|déteste|pleurer|bouche les oreilles|travers en finale|attention|complet|travaux|chargé/i, 0.5], ['soulagement', /rassure|ouf\b|ça va aller|tranquille/i, 0.5], ['gene', /excusez|pardon|désolé|déranger/i, 0.45], ['surprise', /énorme|incroyable|vraiment si|première fois|jamais/i, 0.5], ['tristesse', /dommage|triste|manque(nt)?\b/i, 0.4], ['irritation', /trop de monde|encore en retard|inadmissible/i, 0.4], ['contentement', /merci|adorer|magnifique|magique|hâte|chance|plaisir|volontiers|super|romantique|retrouvailles|bienvenue|bonjour|parfait/i, 0.55], ['concentration', /METAR|NOTAM|carburant|briefing|plan de vol|finale|piste|cap\b|TMA|check|QNH|nœuds/i, 0.5]];
function emotion(t, role){ for (var i = 0; i < EMO.length; i++) if (EMO[i][1].test(t)) return { n: EMO[i][0], k: EMO[i][2] }; return role ? { n: 'concentration', k: 0.25 } : /\?\s*$/.test(t) ? { n: 'interet', k: 0.35 } : { n: 'neutre', k: 0 }; }
/* émotion de celui qui ÉCOUTE : réponse au propos, plus faible */
var ECHO = { peur: 'inquietude', inquietude: 'inquietude', surprise: 'interet', contentement: 'contentement', gene: 'interet', tristesse: 'tristesse', irritation: 'gene', soulagement: 'soulagement', concentration: 'concentration', interet: 'interet', neutre: 'neutre' };
function gesture(t){ if (/regarde|hublot|vitre|à gauche|à droite|là-bas|par là|au-dessus/i.test(t)) return 'montrer'; if (/^(bonjour|bienvenue|salut)/i.test(t)) return 'saluer'; if (/non,|ne .* pas|jamais|tant pis/i.test(t)) return 'refuser'; if (/aider|donnez|excusez|pardon/i.test(t)) return 'demander'; if (t.length > 38) return 'expliquer'; return ''; }
DL.emotion = emotion; DL.gesture = gesture;

/* ---------- personnage d'un participant (identifiant stable) ---------- */
function norm(s){ return String(s || '').toUpperCase().replace(/\s/g, ''); }
function handle(p){ if (!p) return null; try { if (p.role === 'pnc') return window.__PS_VISITE__ && __PS_VISITE__.h || null; if (p.role) { var H = window.__PS_HUB__ && __PS_HUB__.crew, a = H && H.art; return a ? a[p.role] || null : null; }
    if (p.id) { var BD = window.__PS_BOARDING__, w = BD && BD.W.filter(function(W){ return W.id === norm(p.id); })[0]; if (w && w.h) return w.h; var A = window.__PS_CAB2__ && __PS_CAB2__.art, k = A && Object.keys(A).filter(function(i){ return norm(i) === norm(p.id); })[0]; return k ? A[k] : null; }
    if (p.w && p.w.g && p.w.g.parent) return (p.w.g.userData && p.w.g.userData.h) || null; } catch (e) {} return null; }
DL.handle = handle;
/* événement en cours : conversation, sinon narration de l'équipage (l'instructeur, voix hors champ, n'anime personne) */
var NARP = { pair: [{ role: 'cap', n: 'CDB' }, { role: 'fo', n: 'OPL' }], id: '', sp: -1, text: '', t0: 0 };
function current(){ var CV = window.__PS_CONV__; if (CV && CV.cur) return CV.cur; var NA = window.__PS_NARS__; if (window.__PS_NAR_BUSY__ && NA && NA.cur && /^(CDB|OPL)$/.test(NA.cur[0])) { var id = 'nar-' + NA.tok + '-' + NA.cur[1]; if (NARP.id !== id) { NARP.id = id; NARP.sp = NA.cur[0] === 'CDB' ? 0 : 1; NARP.text = NA.cur[1]; NARP.t0 = performance.now(); NARP.turn = id; } return NARP; } return null; }
DL.current = current;
function rnd(s, k){ var x = Math.sin((s + 1) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }
function hash(t){ var h = 7; t = String(t || ''); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 100003; return h / 100003; }

/* ---------- application, par personnage et par image ---------- */
var v0 = new T.Vector3(), v1 = new T.Vector3(), up = new T.Vector3(), fw = new T.Vector3(), lt = new T.Vector3(), qa = new T.Quaternion(), qb = new T.Quaternion(), ax = new T.Vector3();
function turn(b, axis, ang){ if (!(Math.abs(ang) > 1e-4)) return; b.parent.getWorldQuaternion(qa); ax.copy(axis).applyQuaternion(qa.invert()).normalize(); b.quaternion.premultiply(qb.setFromAxisAngle(ax, ang)); b.updateMatrixWorld(true); }
/* avant le mixer : la tête reprend sa pose d'animation (une piste constante n'est pas réécrite : sans cela les rotations s'ajouteraient) */
DL.pre = function(h){ var d = h.dial; if (d && d.base) { d.neck.quaternion.copy(d.base[0]); d.head.quaternion.copy(d.base[1]); d.base = null; } };
function state(h){ if (h.dial) return h.dial; var n = null, hd = null; h.obj.traverse(function(o){ if (o.isBone) { if (o.name === 'neck_01') n = o; else if (o.name === 'Head') hd = o; } }); if (!n || !hd) return null; var s = hash(h.obj.userData.nom || h.obj.userData.seat || h.obj.uuid); return (h.dial = { neck: n, head: hd, yaw: 0, pit: 0, tilt: 0, s: s, turn: '', emo: { n: 'neutre', k: 0 }, k: 0, lastG: '', g: null, base: null, nods: [] }); }
function frame(h){ up.set(0, 1, 0).transformDirection(h.obj.matrixWorld); fw.set(0, 0, 1).transformDirection(h.obj.matrixWorld); lt.set(1, 0, 0).transformDirection(h.obj.matrixWorld); }
function free(h){ return !h.targets && !h.brace && !h.obj.userData.noRelax && !h.obj.userData.sleep && !/Walk|Enter|Exit|PickUp|Interact|Phone/.test(h.clip || ''); }
function gestPoint(h, d){ var g = d.g, t = (performance.now() - g.t0) / 1000, sh = h.rig && h.rig.B['upperarm_' + g.s]; if (!sh) return null; frame(h); var side = g.s === 'l' ? 1 : -1, L = h.rig.B['lowerarm_' + g.s].position.length() + h.rig.B['hand_' + g.s].position.length(), K = { montrer: [0.50, -0.10, 0.52], saluer: [0.46, -0.02, 0.20], refuser: [0.50, -0.34, 0.10], demander: [0.62, -0.38, -0.02], expliquer: [0.52, -0.46, 0.08] }[g.k], w = Math.sin(t * 4.2) * 0.035;
  v1.setFromMatrixPosition(sh.matrixWorld); var k = L * h.obj.getWorldScale(v0).y; v1.addScaledVector(fw, K[0] * k).addScaledVector(up, (K[1] + (g.k === 'expliquer' ? w : 0)) * k).addScaledVector(lt, side * (K[2] + (g.k === 'refuser' || g.k === 'saluer' ? w * 2 : 0)) * k); return v1.clone(); }
DL.post = function(h, dt){ if (!DL.on) return; try { var C = current(), idx = -1; if (C) for (var i = 0; i < C.pair.length; i++) if (handle(C.pair[i]) === h) idx = i; if (idx < 0 && !h.dial) return; var d = state(h); if (!d) return; var now = performance.now(); dt = Math.min(1, (now - (d.tl || now - 16)) / 1000); d.tl = now; var busy = h.brace || h.obj.userData.sleep;
    var talk = idx >= 0 && C.sp === idx, hear = idx >= 0 && C.sp >= 0 && C.sp !== idx; d.role = talk ? 'parle' : hear ? 'ecoute' : idx >= 0 ? 'attend' : '';
    if (idx >= 0 && C.turn !== d.turn) { d.turn = C.turn; d.t0 = now; d.delay = talk ? 60 : 160 + 520 * rnd(d.s, C.text.length); var e = emotion(C.text, C.pair[C.sp] && C.pair[C.sp].role); d.emo = talk ? e : hear ? { n: ECHO[e.n] || 'interet', k: e.k * (0.4 + 0.4 * d.s) } : { n: 'neutre', k: 0 };
      d.g = null; d.nods = []; if (hear) { var nb = 1 + (rnd(d.s, C.text.length + 3) > 0.6 ? 1 : 0); for (var q = 0; q < nb; q++) d.nods.push(now + 700 + 1500 * q + 900 * rnd(d.s, q + C.text.length)); }
      if (talk && free(h) && !(C.pair[idx].role && typeof S !== 'undefined' && !S.onGround)) { var k = gesture(C.text); if (k && k !== d.lastG && rnd(d.s, hash(C.turn) * 97) < (k === 'expliquer' ? 0.55 : 0.9)) { d.g = { k: k, t0: now + 350 + 500 * d.s, dur: 1500 + 900 * d.s, s: d.s > 0.45 ? 'r' : 'l' }; d.lastG = k; d.pendG = 1; } else if (!k || k === d.lastG) d.lastG = ''; } }
    if (idx < 0 && d.turn) { d.turn = ''; d.g = null; d.nods = []; d.emo = { n: 'neutre', k: 0 }; }
    d.k += ((idx >= 0 ? d.emo.k : 0) - d.k) * (1 - Math.exp(-dt / 0.5)); d.emoNow = d.k > 0.03 ? d.emo.n : 'neutre';
    channels(h).forEach(function(c){ var tg = {}, F = FACE[d.emo.n] || {}; Object.keys(F).forEach(function(n){ tg[n] = F[n] * d.k; }); blendExpression(c[0], tg, c[1], dt); });
    /* regard */
    var ty = 0, tp = 0; h.obj.updateMatrixWorld(true); frame(h); if (idx >= 0 && !busy && now - d.t0 > d.delay) { var o = handle(C.pair[talk ? 1 - idx : C.sp >= 0 ? C.sp : 1 - idx]), cite = talk && d.g && d.g.k === 'montrer' && now > d.g.t0 - 250 && now < d.g.t0 + d.g.dur; v0.setFromMatrixPosition(d.head.matrixWorld);
      if (cite) { ty = (d.g.s === 'l' ? 1 : -1) * 0.75; tp = 0.02; } else if (o && state(o)) { v1.setFromMatrixPosition(o.dial.head.matrixWorld).sub(v0); var f = v1.dot(fw), l = v1.dot(lt), u = v1.dot(up); ty = Math.max(-0.96, Math.min(0.96, Math.atan2(l, Math.max(f, -0.2)))); tp = Math.max(-0.35, Math.min(0.35, -Math.atan2(u, Math.hypot(f, l)))); if (talk) { var rel = Math.sin(now / 1700 + d.s * 9); if (rel > 0.75) { ty *= 0.45; } } /* on ne fixe pas en permanence */ } }
    var a = 1 - Math.exp(-dt / (0.22 + 0.16 * d.s)); d.yaw += (ty - d.yaw) * a; d.pit += (tp - d.pit) * a;
    var pit = d.pit, tilt = 0; if (talk && !busy) { pit += 0.028 * Math.sin(now / 210 + d.s * 7) * (0.5 + 0.5 * Math.sin(now / 530 + d.s * 3)); tilt = 0.02 * Math.sin(now / 900 + d.s * 5); }
    d.nods.forEach(function(t){ var x = (now - t) / 620; if (x > 0 && x < 1 && !busy) pit += 0.13 * Math.sin(x * Math.PI * 2) * (1 - x * 0.4); }); if (d.nods.length && now > d.nods[0] + 620) { d.nods.shift(); DL.stats.hochements++; }
    pit += d.k * ({ inquietude: 0.05, peur: 0.07, tristesse: 0.14, gene: 0.09, contentement: -0.05, surprise: -0.08, concentration: 0.06 }[d.emo.n] || 0); d.tilt += ((d.emo.n === 'interet' && idx >= 0 ? 0.07 * (d.s > 0.5 ? 1 : -1) : 0) + tilt - d.tilt) * a;
    if (Math.abs(d.yaw) + Math.abs(pit) + Math.abs(d.tilt) < 0.002 && idx < 0) { h.gest = null; h.dialIdle = 1; return; }
    d.base = [d.neck.quaternion.clone(), d.head.quaternion.clone()]; turn(d.neck, up, d.yaw * 0.4); turn(d.head, up, d.yaw * 0.6); ax.copy(lt); var lh = lt.clone().applyAxisAngle(up, d.yaw); turn(d.neck, lh, pit * 0.35); turn(d.head, lh, pit * 0.65); turn(d.head, fw.clone().applyAxisAngle(up, d.yaw), d.tilt);
    /* geste : poids en cloche, appliqué par la cinématique inverse de corps.ts avant les collisions */
    if (d.g && now > d.g.t0) { var x2 = (now - d.g.t0) / d.g.dur; if (x2 >= 1 || !free(h) || !talk) { d.g = null; h.gest = null; } else { if (d.pendG) { d.pendG = 0; DL.stats.gestes++; DL.log.push({ qui: C.pair[idx].n, k: d.g.k, txt: C.text.slice(0, 60) }); if (DL.log.length > 60) DL.log.shift(); } h.gest = { s: d.g.s, w: Math.min(1, Math.sin(Math.PI * x2) * 1.35), p: function(){ return d.g && gestPoint(h, d); } }; } } else if (!d.g) h.gest = null;
  } catch (e) { DL.err = String(e && e.stack || e); } };
/* geste impossible ici (signalé par la validation) : abandonné, la main revient au repos */
DL.refuse = function(h){ if (h.dial && h.dial.g) { h.dial.g = null; DL.stats.abandons++; } h.gest = null; };

/* ---------- arrêts : accident (en pause, la conversation est suspendue puis reprend : 20/12), retour au menu, autre mission, entrée ou sortie d'un bâtiment ---------- */
var last = { p: null, m: null, i: null };
DL.watch = function(){ var CV = window.__PS_CONV__; try { var p = typeof paused !== 'undefined' && !!paused, m = typeof MI !== 'undefined' ? MI : null, i = !!(window.__PS_INT__ && __PS_INT__.on), menu = document.getElementById('menu'), why = ''; if (last.m !== null && m !== last.m) why = 'mission'; else if (last.i !== null && i !== last.i) why = 'lieu'; else if (menu && !menu.hidden) why = 'menu'; if (typeof crashed !== 'undefined' && crashed) why = 'accident'; last.p = p; last.m = m; last.i = i; if (why && CV && CV.cur && CV.stop) CV.stop(why); } catch (e) { DL.err = String(e); } };
})();`;
