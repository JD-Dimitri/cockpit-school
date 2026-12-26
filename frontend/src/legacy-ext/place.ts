/** MA PLACE À BORD (auteur, 26/12/2026 19:14, deux photos à l'appui) : « en position pilote je dois ne voir que mes bras et mes jambes […] et le copilote à côté de moi ; idem pour copilote ».
 *  CAUSES RACINES : le personnage de la place occupée par l'élève était entièrement masqué dans le poste (siège vide, aucun corps en baissant les yeux) ; l'œil était toujours au siège gauche.
 *  - Le corps de l'élève est affiché, assis, vu par ses yeux : seule sa tête est repliée, le temps du dessin. Le collègue, lui, est entier.
 *  - La place se choisit : dans l'introduction, dans la barre du vol, sur la fiche d'un pilote (« Voir en tant que… ») ou dans « Mon profil pilote ». */
export const PLACE_EXT = String.raw`(function(){
if (window.__PS_PLACE__ || typeof THREE === 'undefined' || typeof renderer === 'undefined') return;
var T = THREE, P = window.__PS_PLACE__ = { role: 'cap', err: '' }, V = function(x, y, z){ return new T.Vector3(x || 0, y || 0, z || 0); }, choisi = false;
try { var m = localStorage.getItem('ps-place'); if (m === 'cap' || m === 'fo') { P.role = m; choisi = true; } } catch (e) {}
function crew(){ return window.__PS_POSTE_CREW__ || null; } function B7(){ var b = window.__PS_B777__; return b && b.actif ? b : null; }
/** Deux places de pilotage ? (R44 et H125 : un seul pilote dans ce simulateur) */
P.deux = function(){ var c = crew(); return c && c.pos ? !!c.pos.fo : !/^(r44|h125)$/.test(ACK); };
/** Place par les yeux de laquelle on regarde à cet instant, ou '' (vue générale, personne suivie, vue extérieure). */
P.yeux = function(){ if (typeof view === 'undefined' || view !== 'ck') return ''; var q = window.__PS_QUI__; if (q && q.f) return ''; var b = B7(); if (b) return (b.vue || 0) === 0 ? 'cap' : b.vue === 1 ? 'fo' : ''; return P.role === 'fo' && P.deux() ? 'fo' : 'cap'; };
P.nom = function(r){ return r === 'fo' ? (ACK === 'c172' ? 'passager avant' : 'copilote') : 'pilote'; };
P.choisir = function(r, silence){ P.role = r === 'fo' ? 'fo' : 'cap'; choisi = true; try { localStorage.setItem('ps-place', P.role); } catch (e) {} var pf = window.__PS_PROFIL__; if (pf && pf.d && pf.changer && (pf.d.role === 'opl') !== (P.role === 'fo')) pf.changer({ role: P.role === 'fo' ? 'opl' : 'cdb' });   /* même place dans le compte */ var b = window.__PS_B777__; if (b && b.voir && ACK === 'b777') b.voir(P.role === 'fo' && P.deux() ? 1 : 0); maj(); if (!silence) try { flash(P.role === 'fo' && !P.deux() ? 'Cet appareil n\'a qu\'une place de pilotage' : 'Tu es à la place du ' + P.nom(P.role) + (P.role === 'fo' ? ', à droite' : ''), 'am'); } catch (e) {} };
P.voirEnTantQue = function(r){ try { var q = window.__PS_QUI__; if (q && q.arret) q.arret(); } catch (e) {} try { if (view !== 'ck') setView('ck'); } catch (e) {} LK.ty = LK.yaw = 0; LK.tp = LK.pitch = -0.12; P.choisir(r); };
/* rôle du profil élève, si aucune place n'a été choisie ici */
setInterval(function(){ var d = window.__PS_PROFIL__ && __PS_PROFIL__.d; if (!choisi && d) P.role = d.role === 'opl' ? 'fo' : 'cap'; maj(); }, 1500);
/* ---------- l'œil au siège droit ---------- */
var o3 = V(), pc = placeCamera; placeCamera = function(){ var r = pc.apply(this, arguments); try { var c = crew(); if (view === 'ck' && !B7() && P.yeux() === 'fo' && c && c.pos && c.pos.fo) { var e = A.eye, f = c.pos.fo; o3.set(f[0] - e[0], 0, ACK === 'rafale' ? f[2] - (e[2] + 0.12) : 0).applyQuaternion(qAtt); camera.position.add(o3); SKY.mesh.position.copy(camera.position); SKY.stars.position.copy(camera.position); } } catch (x) { P.err = String(x); } return r; };
/* ---------- dessin : la tête de celui qui regarde est repliée sur le cou, rien d'autre n'est caché ---------- */
function os(h, n){ var k = '_pl' + n; if (h[k] === undefined) { h[k] = null; h.obj.traverse(function(o){ if (!h[k] && o.isBone && o.name === n) h[k] = o; }); } return h[k]; }
var rr = renderer.render, a = V(), b = V(); renderer.render = function(s, c){ var h = null, hd = null, ps = null, ko = null, nr = 0; if (s === scene && c === camera && view === 'ck') try { var C = crew(), y = P.yeux(); h = y && C && C.art && C.art[y]; if (h && h.obj.visible && C.g.visible) { hd = os(h, 'Head'); ps = h.obj.position.clone();
      /* le buste reste sous et derrière l'œil : la posture assise du modèle ne tombe pas exactement au point de vue réglementaire de chaque poste */
      if (hd) { h.obj.updateWorldMatrix(true, false); hd.getWorldPosition(a); h.obj.parent.worldToLocal(a); b.copy(camera.position); h.obj.parent.worldToLocal(b); var dz = Math.max(-0.35, Math.min(0.35, b.z + 0.13 - a.z)), dy = Math.max(-0.30, Math.min(0.12, b.y - 0.10 - a.y)); P.ecart = [Math.round((b.x - a.x) * 100), Math.round(dy * 100), Math.round(dz * 100)]; h.obj.position.z += dz; h.obj.position.y += dy; ko = hd.scale.clone(); hd.scale.setScalar(1e-4); h.obj.updateMatrixWorld(true); }
      if (camera.near > 0.04) { nr = camera.near; camera.near = 0.03; camera.updateProjectionMatrix(); } } else h = null; } catch (x) { P.err = String(x); }
  var r = rr.apply(this, arguments); if (h && ps) { h.obj.position.copy(ps); if (hd && ko) hd.scale.copy(ko); h.obj.updateMatrixWorld(true); if (nr) { camera.near = nr; camera.updateProjectionMatrix(); } } return r; };
/** La personne touchée est-elle celle par les yeux de qui on regarde ? (on ne se « touche » pas soi-même en visant un bouton) */
P.moi = function(h){ var C = crew(), y = P.yeux(); return !!(h && y && C && C.art && C.art[y] === h); };
/* ---------- bouton de la barre du vol ---------- */
var bt = null; function maj(){ try { if (!bt) { var ref = document.getElementById('b-docs'); if (!ref) return; bt = document.createElement('button'); bt.type = 'button'; bt.id = 'b-place'; bt.onclick = function(){ P.voirEnTantQue(P.role === 'fo' ? 'cap' : 'fo'); }; ref.parentNode.insertBefore(bt, ref); } var on = typeof MI !== 'undefined' && MI && P.deux(); if (bt.hidden !== !on) bt.hidden = !on; var t = '💺 Voir en tant que ' + P.nom(P.role === 'fo' ? 'cap' : 'fo'); if (bt.textContent !== t) { bt.textContent = t; bt.title = 'Tu es à la place du ' + P.nom(P.role); } } catch (e) { P.err = String(e); } }
})();`;
