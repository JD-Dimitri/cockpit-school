/** SORTIE DE L'APPAREIL (auteur, 25/12/2026 12:54 : « les passagers et équipage doivent quitter l'appareil … le copilote est en poste plusieurs minutes après la fin »).
 *  1. Débarquement : les voyageurs se lèvent rangée par rangée, de l'avant vers l'arrière, rejoignent l'allée et sortent ; la cabine se vide au même rythme que la passerelle.
 *     Durée ramenée à 2 min 30 au plus [ESTIMÉ, accéléré] : un gros-porteur demande en réalité une vingtaine de minutes.
 *  2. Équipage : personnel de cabine, copilote, puis commandant sortent après le dernier voyageur ; poste et cabine restent vides.
 *  3. Parcours terminé ou étape passée : personne ne reste assis dans un appareil rangé. */
export const SORTIE_EXT = String.raw`(function(){
if (window.__PS_SORTIE__ || typeof startMission !== 'function') return;
var T = THREE, SO = window.__PS_SORTIE__ = { out: {}, equipage: 0, ph: '', err: '', n: 0, total: 0 };
function norm(s){ return String(s || '').toUpperCase().replace(/\s/g, ''); }
function BD(){ return window.__PS_BOARDING__; } function EM(){ return window.__PS_EMB__ && __PS_EMB__.E; }
(function hook(){ var b = BD(); if (!b || !b.hidden || !b.__vie) return setTimeout(hook, 500); if (b.__so) return; b.__so = 1; var h = b.hidden; b.hidden = function(id){ return !!SO.out[norm(id)] || h.apply(this, arguments); }; })();
function liste(){ var CB = window.__PS_CAB2__; var al = function(p){ return Math.abs(allee(p.s) - p.s.x); }; return CB && CB.list ? CB.list.slice().sort(function(a, b){ return Math.abs(a.s.z - b.s.z) > 0.25 ? a.s.z - b.s.z : al(a) - al(b); }) : []; }   /* dans une rangée, le plus proche de l'allée se lève d'abord */
function allees(z){ var AM = window.__PS_AMEN__, CB = window.__PS_CAB2__; return AM && AM.k === ACK && AM.sec ? AM.alleesA(z) : CB && CB.seats && CB.seats.aisles || [0]; }
function allee(q){ var A = allees(q.z); return A.reduce(function(a, c){ return Math.abs(c - q.x) < Math.abs(a - q.x) ? c : a; }, A[0]); }
function rafraichir(){ var b = BD(), CB = window.__PS_CAB2__; if (b) b.dirty = true; try { if (CB && CB.seatedTick) CB.seatedTick(); } catch (e) {} }
/* un voyageur se lève pour de bon (personnage complet) s'il est près de l'observateur ; ailleurs sa place se vide */
function lever(p){ var b = BD(), CB = window.__PS_CAB2__, HU = window.__PS_HUMAN__, S2 = CB && CB.seats, id = norm(p.id); SO.out[id] = 1; SO.n++; if (!(view === 'cab' && b && S2 && S2.g && HU && HU.ready() && b.W.length < 12)) return;
  var o = S2.g.worldToLocal(camera.position.clone()); if (Math.abs(o.z - p.s.z) > 9) return; var h = HU.make({ sex: p.k === 'f' || p.k === 'cf' ? 'f' : 'm', child: p.k.charAt(0) === 'c', seed: SO.graine(p.n + '|' + p.id) }); if (!h) return; h.obj.userData.trajet = 1; var g = new T.Group(); g.add(h.obj); S2.g.add(g);
  var AM = window.__PS_AMEN__, AZ = allees(p.s.z), xa = allee(p.s); (b.add = b.add || []).push({ kind: 'sortant', g: g, h: h, id: id, name: p.n, seat: p.s, xa: xa, ia: AM && AM.sec ? AZ.indexOf(xa) : null, x: p.s.x, z: p.s.z + (CB.sitDz != null ? CB.sitDz : 0.1), yaw: CB.sitRy != null ? CB.sitRy : Math.PI, ph: 'leve', t: 0, anim: '', per: { wait: 'Idle_Loop' } }); if (!b.W.length) { b.W = b.add; b.add = []; } }
SO.graine = function(t){ var h = 7; t = String(t); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 100003; return h / 100003; };
/* appelé par cabembarq.ts à chaque pas */
SO.pas = function(W, dt, K, fl){ var u = BD().util; if (W.ph === 'leve') { u.play(W, 'Sitting_Exit', 0.15); u.assoir(W, u.dg(W.seat, K), 0, dt, true); if (W.t > 1.1) { W.ph = 'sort'; W.t = 0; } }
  else if (W.ph === 'sort') { /* chacun son tour : le plus proche de l'allée d'abord, et seulement si l'allée est libre devant la rangée (sinon deux voisins se bloquaient l'un l'autre) */
    if (!W.go) { var pr = BD().W.some(function(o){ if (o === W || o.kind !== 'sortant' || Math.abs(o.xa - W.xa) > 0.3) return false; var dz = Math.abs(o.z - W.z); if (o.ph === 'marche' || o.go) return dz < 0.62; return dz < 0.3 && Math.abs(o.x - o.xa) < Math.abs(W.x - W.xa) - 0.02 + (o.id < W.id ? 0.03 : 0); }); if (pr) { u.play(W, 'Idle_Loop', 0.15); W.g.position.set(W.x, fl, W.z); W.g.rotation.set(0, W.yaw, 0); return true; } W.go = 1; }
    if (u.cote(W, W.xa, u.dg(W.seat, K), 0.45, dt)) { W.ph = 'marche'; W.t = 0; W.dz = -1; } }
  else if (W.ph === 'porte') { var dp = window.__PS_ACCUEIL__ && __PS_ACCUEIL__.depart(); if (!dp || W.t > 40) { u.drop(W); return false; } if (u.blocked(W, -1, 0)) u.play(W, 'Idle_Loop'); else { u.play(W, 'Walk_Loop'); if (u.mv(W, dp.x, dp.z, 1.05, dt)) { u.drop(W); return false; } } }   /* il sort par la porte et la passerelle, il ne disparaît plus dans l'allée */
  else { var zp = window.__PS_AMEN__ && __PS_AMEN__.zPorte != null ? __PS_AMEN__.zPorte : K.C.zmin, bl = u.blocked(W, 0, -1); if (bl) { u.play(W, 'Idle_Loop'); W.g.position.set(W.x, fl, W.z); W.g.rotation.set(0, W.yaw, 0); if (W.t > 90) { u.drop(W); return false; } return true; } u.play(W, 'Walk_Loop'); var st = 1.05 * dt, fin; if (W.ia != null && window.__PS_AMEN__.xAllee) fin = u.suitAllee(W, zp, st); else fin = u.mv(W, W.xa, zp, 1.05, dt);
    var o = K.S2.g.worldToLocal(camera.position.clone()); if (fin || Math.abs(W.z - zp) < 0.1 || Math.abs(o.z - W.z) > 14) { if ((fin || Math.abs(W.z - zp) < 0.1) && window.__PS_ACCUEIL__ && __PS_ACCUEIL__.depart()) { W.ph = 'porte'; W.t = 0; } else { u.drop(W); return false; } } }
  W.g.position.set(W.x, fl, W.z); W.g.rotation.set(0, W.yaw, 0); return true; };
function idx(){ var k = -1; (GD.steps || []).forEach(function(s, i){ if (s.emb === 'deb') k = i; }); return k; }
function gare(){ var C = window.__PS_COH__; return S.onGround && Math.abs(S.V || 0) < 0.3 && !!C && C.phase() === 'P'; }
function remettre(){ if (!SO.ph && !SO.equipage) return; SO.out = {}; SO.equipage = 0; SO.ph = ''; SO.n = 0; SO.fo = 0; SO.L = null; rafraichir(); }
SO.remettre = remettre;
var t0 = 0, tc = 0;
function tick(){ if (typeof MI === 'undefined' || !MI || typeof GD === 'undefined' || !GD.steps) return; var E = EM(), k = idx(), N = GD.steps.length, n = performance.now(); if (!E) return;
  /* dernière étape : l'appareil qui roule encore doucement s'arrête, frein de parc serré (Rafale) */ if (GD.i >= N - 1 && S.onGround && Math.abs(S.V) > 0.3 && Math.abs(S.V) < 15 && A.kind === 'fw') { S.thr = 0; S.pbrake = true; }
  var fini = !GD.on && SO.vu, ici = gare() && !(MI && MI.escale === 1) && (fini || (k >= 0 ? GD.i >= k : GD.i >= N - 1)); if (GD.on) SO.vu = 1; if (!ici) { if (SO.ph) remettre(); return; }
  if (!SO.ph) { SO.ph = 'voyageurs'; t0 = n; SO.L = liste(); SO.total = SO.L.length; }
  if (SO.ph === 'voyageurs') { if (!SO.L.length && !SO.total) { SO.L = liste(); SO.total = SO.L.length; } var D = Math.min(150000, 6000 + SO.total * 1300), q = Math.floor(SO.total * Math.max(0, n - t0 - 5000) / D), m = 0; if (fini && n - t0 > 4000) q = SO.total; while (SO.n < Math.min(q, SO.total) && m++ < 500) lever(SO.L[SO.n]); if (m) rafraichir();
    if (SO.n >= SO.total && (E.debDone || fini || n - t0 > D + 20000)) { SO.ph = 'attente'; tc = n; } }
  else if (SO.ph === 'attente') { if (fini || k >= 0 && GD.i > k || k < 0 && n - tc > 3000 || n - tc > 12000) { SO.ph = 'equipage'; tc = n; /* 01/01/2027 : personne ne quitte un appareil moteurs tournants */ if (S.eng && S.eng.some(Boolean)) { S.eng = S.eng.map(function(){ return false; }); S.thr = 0; S.pbrake = true; } var L = window.__PS_EMB__.crew().slice(), pil = L.filter(function(p){ return /Commandant|Copilote/.test(p.s); }).reverse(); L = L.filter(function(p){ return !/Commandant|Copilote/.test(p.s); }).concat(pil); SO.eq = L; var h = ''; try { h = window.__PS_BRIDGE__ ? __PS_BRIDGE__.deplane(L, 2.2, true) : ''; } catch (e) { SO.err = String(e); } SO.tFin = (h === 'passerelle' ? 7000 : 1500) + (L.length - 1) * 2200; try { flash('L\'équipage quitte l\'appareil', 'am'); } catch (e) {} } }
  else if (SO.ph === 'equipage') { var iF = SO.eq.map(function(p){ return /Copilote/.test(p.s); }).indexOf(true); if (n - tc > (iF >= 0 ? SO.tFin - (SO.eq.length - 1 - iF) * 2200 : 0) - 3000) SO.fo = 1; if (n - tc > SO.tFin - 1500) { SO.equipage = 1; SO.fo = 1; SO.ph = 'vide'; rafraichir(); try { flash('Appareil vide : passagers et équipage sortis', 'am'); } catch (e) {} } } }
SO.tick = tick; setInterval(function(){ try { tick(); } catch (e) { SO.err = String(e && e.stack || e); } }, 300);
var _sm = startMission; startMission = function(){ SO.vu = 0; remettre(); return _sm.apply(this, arguments); };
})();`;
