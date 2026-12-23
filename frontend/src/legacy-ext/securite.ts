/**
 * SÉCURITÉ CABINE — OBS-04 « Démonstration de sécurité avant décollage » et gilets de sauvetage (demandes de l'auteur du 21/12/2026,
 * directive 08 § 10 ; « ajouter gilet de sauvetage dans les situations correspondantes sur tous les parcours »).
 *
 * 1. Démonstration : sur A320, A350 et 777, au roulage vers la piste (au sol, moteurs en marche, l'avion avance) ou à la demande (bouton
 *    « 🦺 Démo sécurité » de la vue Cabine), un membre d'équipage de cabine par allée se place face aux passagers (deux sur A320 : avant et
 *    issues au-dessus des ailes ; quatre sur les gros-porteurs : avant et milieu de chaque allée). Il manipule réellement les objets : sangle de
 *    ceinture, masque à oxygène, gilet de sauvetage (enfilé, sangles nouées, gonflé), montre les issues, les coffres à bagages, un téléphone.
 *    Les gestes (cinématique inverse de corps.ts) sont synchronisés avec l'annonce, en français puis en anglais (voix de synthèse, catégorie
 *    « annonce cabine »). Jamais en vol : si l'avion décolle, la démonstration s'interrompt.
 *    Texte générique inspiré des démonstrations publiques des compagnies [ESTIMÉ] : chaque compagnie a sa propre formulation.
 * 2. Gilets de sauvetage portés : préparation à l'amerrissage (bouton DITCHING sur ON), panne de tous les moteurs au-dessus de l'eau,
 *    après un amerrissage. Tous les occupants articulés (cabine, poste, équipage de cabine) l'enfilent ; il reste dégonflé à bord (consigne :
 *    on ne le gonfle qu'à la sortie de l'avion) et se gonfle après l'amerrissage. Le pilote de Rafale M porte en permanence son gilet de
 *    sauvetage au-dessus de la mer (équipement de vol des pilotes embarqués [ESTIMÉ, d'après les photographies publiques]).
 * État : window.__PS_SECU__.
 */
export const SECURITE_EXT = String.raw`(function(){
if (window.__PS_SECU__ || typeof THREE === 'undefined' || !window.CABIN) return;
var T = THREE, SE = window.__PS_SECU__ = { etat: 'attente', fait: false, pnc: [], etape: '', err: '', gilets: 0, raison: '' };
var JAUNE = new T.MeshStandardMaterial({ color: 0xf2c400, roughness: 0.55 }), ROUGE = new T.MeshStandardMaterial({ color: 0xd8282c, roughness: 0.5 }),
  GRIS = new T.MeshStandardMaterial({ color: 0x8c949c, metalness: 0.6, roughness: 0.3 }), NOIR = new T.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.6 }),
  TISSU = new T.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.9 }), MASQ = new T.MeshStandardMaterial({ color: 0xf0d04a, roughness: 0.5 }),
  TUYAU = new T.MeshStandardMaterial({ color: 0xe8e2c8, roughness: 0.7 });
function err(e){ SE.err = String(e && e.message || e); }
function os(h){ if (h.__os) return h.__os; var B = {}; h.obj.traverse(function(o){ if (o.isBone) B[o.name] = o; }); return (h.__os = B); }
/* repère du personnage (avant +z, gauche +x) exprimé dans un os (même principe que teteRepos de humains.ts), pris à la pose courante */
function repere(h, os1){ var b = os(h)[os1]; if (!b) return null; h.obj.updateMatrixWorld(true); var bq = b.getWorldQuaternion(new T.Quaternion()), bs = b.getWorldScale(new T.Vector3());
  return { b: b, q: bq.invert().multiply(h.obj.getWorldQuaternion(new T.Quaternion())), k: h.obj.scale.y / bs.x }; }

/* ---------- gilet de sauvetage (modèle des gilets d'avion de ligne : deux chambres avant reliées par un col autour du cou,
   sangle de taille, poignées rouges de percussion, embouts buccaux, bandes réfléchissantes [RÉFÉRENCÉ, notices de sécurité publiques ;
   dimensions ESTIMÉ]). Repère : l'avant du corps est +z, la gauche +x (vérifié sur le squelette : pieds en +z, os « _l » en +x).
   À bord il reste PLAT (non gonflé, consigne) ; gonflé seulement après un amerrissage ou à la démonstration. ---------- */
var REFL = new T.MeshStandardMaterial({ color: 0xd9dde2, metalness: 0.5, roughness: 0.3 });
function gilet(h){ if (h.gilet) return h.gilet; var R = repere(h, 'spine_03') || repere(h, 'spine_02'); if (!R) return null; var g = new T.Group(); g.name = 'gilet';
  var lobes = [];
  [-1, 1].forEach(function(s){
    var l = new T.Mesh(new T.SphereGeometry(1, 18, 12), JAUNE); l.userData.s = s; g.add(l); lobes.push(l);
    var r = new T.Mesh(new T.BoxGeometry(0.05, 0.012, 0.004), REFL); r.userData.refl = s; g.add(r);                       /* bande réfléchissante */
    var t = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.05, 6), ROUGE); t.userData.tab = s; g.add(t);               /* poignée de percussion */
    var m = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.07, 6), new T.MeshStandardMaterial({ color: 0x2a2a2a })); m.userData.emb = s; g.add(m);   /* embout buccal */
    var b = new T.Mesh(new T.BoxGeometry(0.03, 0.12, 0.012), JAUNE); b.userData.bret = s; g.add(b);                       /* bretelle vers le col */
  });
  var col = new T.Mesh(new T.TorusGeometry(0.075, 0.016, 8, 28, Math.PI * 1.35), JAUNE); col.userData.col = 1; g.add(col);   /* col (ouvert devant) */
  var sg = new T.Mesh(new T.TorusGeometry(0.15, 0.006, 4, 32), NOIR); sg.rotation.x = Math.PI / 2; sg.scale.set(1.05, 0.78, 1); sg.position.set(0, -0.2, -0.04); g.add(sg);   /* sangle de taille */
  var bk = new T.Mesh(new T.BoxGeometry(0.035, 0.02, 0.012), NOIR); bk.position.set(0, -0.2, 0.135); g.add(bk);             /* boucle */
  g.quaternion.copy(R.q); g.scale.setScalar(R.k); R.b.add(g); g.visible = false; h.gilet = g; gonfler(g, 0); return g; }
function gonfler(g, k){ if (!g) return; g.userData.gonfle = k; var z0 = 0.118 + 0.025 * k;
  g.children.forEach(function(c){ var d = c.userData;
    if (d.s) { c.scale.set(0.068 + 0.02 * k, 0.12 + 0.02 * k, 0.016 + 0.05 * k); c.position.set(d.s * 0.072, -0.02, z0); c.rotation.z = -d.s * 0.12; }
    else if (d.refl) c.position.set(d.refl * 0.075, 0.03, z0 + 0.018 + 0.05 * k);
    else if (d.tab) c.position.set(d.tab * 0.07, -0.16, z0 + 0.01 + 0.03 * k);
    else if (d.emb) { c.position.set(d.emb * 0.035, 0.1, z0 + 0.012 + 0.04 * k); c.rotation.x = 0.3; }
    else if (d.bret) { c.position.set(d.bret * 0.065, 0.14, 0.06 + 0.02 * k); c.rotation.x = -0.6; }
    else if (d.col) { c.geometry.dispose(); c.geometry = new T.TorusGeometry(0.075 + 0.012 * k, 0.016 + 0.03 * k, 8, 28, Math.PI * 1.35); c.rotation.set(Math.PI / 2, 0, -Math.PI * 0.175 + Math.PI / 2); c.position.set(0, 0.2, -0.01); } }); }

/* ---------- objets tenus en main ---------- */
function enMain(h, cote, fab){ var b = os(h)['hand_' + cote]; if (!b) return null; var R = repere(h, 'hand_' + cote), g = new T.Group(); fab(g); if (R) { g.quaternion.copy(R.q); g.scale.setScalar(R.k); }
  g.position.set(0, 0.07, 0.02); b.add(g); g.visible = false; return g; }
function ceintureG(g){ var s = new T.Mesh(new T.BoxGeometry(0.045, 0.28, 0.006), TISSU); s.position.y = -0.1; g.add(s); var bk = new T.Mesh(new T.BoxGeometry(0.06, 0.05, 0.012), GRIS); bk.position.y = 0.04; g.add(bk); }
function ceintureD(g){ var s = new T.Mesh(new T.BoxGeometry(0.045, 0.28, 0.006), TISSU); s.position.y = -0.1; g.add(s); var lg = new T.Mesh(new T.BoxGeometry(0.035, 0.05, 0.004), GRIS); lg.position.y = 0.05; g.add(lg); }
function masqueG(g){ var c = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 0.06, 16, 1, true), MASQ); c.rotation.x = Math.PI / 2; c.position.z = 0.04; g.add(c);
  var t = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.45, 6), TUYAU); t.position.set(0, 0.22, 0.02); g.add(t); }
function giletG(g){ var p = new T.Mesh(new T.BoxGeometry(0.16, 0.2, 0.05), JAUNE); g.add(p); }
function telG(g){ var p = new T.Mesh(new T.BoxGeometry(0.075, 0.15, 0.01), NOIR); g.add(p); }

/* ---------- étapes de la démonstration : texte français, texte anglais, gestes (points dans le repère du personnage, face vers +z) ---------- */
var ETAPES = [
  { k: 'intro', fr: 'Mesdames et messieurs, votre attention s\'il vous plaît. Nous allons vous présenter les consignes de sécurité de cet avion. Même si vous voyagez souvent, merci de suivre cette démonstration.',
    en: 'Ladies and gentlemen, may we have your attention please. We will now show you the safety features of this aircraft. Even if you travel frequently, please pay attention.',
    g: function(t){ return { l: [0.12, 1.05, 0.22], r: [-0.12, 1.05, 0.22] }; } },
  { k: 'ceinture', obj: 'ceinture', fr: 'Votre ceinture se boucle ainsi, et se règle en tirant sur la sangle. Pour la détacher, soulevez la boucle. Gardez-la attachée lorsque vous êtes assis.',
    en: 'To fasten your seat belt, insert the metal tip into the buckle and tighten the strap. To release it, lift the buckle. Keep it fastened whenever you are seated.',
    g: function(t){ var u = Math.min(1, t * 2.2), lev = t > 0.65 ? 0.18 : 0; return { l: [0.28 - 0.17 * u, 1.0 + lev, 0.3], r: [-0.28 + 0.17 * u, 1.0 + lev, 0.3] }; } },
  { k: 'masque', obj: 'masque', fr: 'En cas de dépressurisation, des masques à oxygène tomberont automatiquement. Tirez le masque vers vous, placez-le sur le nez et la bouche, passez l\'élastique derrière la tête et respirez normalement. Ajustez votre masque avant d\'aider les autres.',
    en: 'In case of a loss of cabin pressure, oxygen masks will drop automatically. Pull the mask towards you, place it over your nose and mouth, slip the elastic band over your head and breathe normally. Secure your own mask before helping others.',
    g: function(t){ var r = t < 0.3 ? [-0.2, 1.9, 0.3] : [-0.04, 1.58, 0.17], l = t < 0.45 ? [0.2, 1.3, 0.3] : [0.06, 1.72, -0.06]; return { l: l, r: r }; } },
  { k: 'gilet', obj: 'gilet', fr: 'Votre gilet de sauvetage se trouve sous votre siège. Passez-le par la tête, attachez les sangles autour de la taille. Gonflez-le à la sortie de l\'avion en tirant sur les poignées rouges ; vous pouvez compléter en soufflant dans les embouts.',
    en: 'Your life jacket is under your seat. Slip it over your head, fasten the straps around your waist. Inflate it only when leaving the aircraft by pulling the red tabs; you can top it up by blowing into the tubes.',
    g: function(t){ if (t < 0.25) return { l: [0.15, 1.15, 0.32], r: [-0.15, 1.15, 0.32] }; if (t < 0.42) return { l: [0.12, 1.85, 0.12], r: [-0.12, 1.85, 0.12] };
      if (t < 0.65) return { l: [0.16, 0.98, 0.2], r: [-0.16, 0.98, 0.2] }; if (t < 0.85) return { l: [0.1, 0.92 - (t - 0.65) * 0.5, 0.22], r: [-0.1, 0.92 - (t - 0.65) * 0.5, 0.22] }; return { l: [0.15, 1.1, 0.25], r: [-0.03, 1.5, 0.2] }; } },
  { k: 'issues', fr: 'Les issues de secours se trouvent à l\'avant, au-dessus des ailes et à l\'arrière de la cabine. Repérez la plus proche, elle peut être derrière vous. Un balisage lumineux au sol vous y guidera.',
    en: 'Emergency exits are located at the front, over the wings and at the rear of the cabin. Locate the nearest one, which may be behind you. Floor path lighting will guide you to the exits.',
    g: function(t){ if (t < 0.25) return { l: [0.45, 1.75, -0.25], r: [-0.45, 1.75, -0.25] }; if (t < 0.5) return { l: [0.72, 1.4, 0.05], r: [-0.72, 1.4, 0.05] };
      if (t < 0.75) return { l: [0.35, 1.35, 0.62], r: [-0.35, 1.35, 0.62] }; return { l: [0.3, 0.75, 0.5], r: [-0.3, 0.75, 0.5] }; } },
  { k: 'bagages', obj: 'tel', fr: 'Rangez vos bagages dans les coffres ou sous le siège devant vous. Les appareils électroniques doivent être en mode avion. Il est interdit de fumer à bord, y compris dans les toilettes.',
    en: 'Please store your hand baggage in the overhead bins or under the seat in front of you. Electronic devices must be in flight mode. Smoking is prohibited on board, including in the lavatories.',
    g: function(t){ return t < 0.4 ? { l: [0.18, 1.1, 0.25], r: [-0.25, 2.0, 0.2] } : { l: [0.08, 1.2, 0.32], r: [-0.08, 1.22, 0.34] }; } },
  { k: 'fin', fr: 'La notice de sécurité placée devant vous complète ces informations. Merci de votre attention et bon vol.',
    en: 'Please read the safety card in your seat pocket. Thank you for your attention and enjoy your flight.',
    g: function(t){ return { l: [0.12, 1.05, 0.22], r: [-0.12, 1.05, 0.22] }; } } ];
function duree(e){ return Math.max(7, e.fr.length / 15 + e.en.length / 16); }   /* secondes : temps de lecture des deux annonces [ESTIMÉ] */
function dire(role, txt){ try { if (window.SND && SND.say) SND.say(role, txt, { sub: 'Annonce cabine' }); } catch (e) {} }

function eligible(){ try { return /^(a320|a350|a330|b777)$/.test(ACK) && !!(CABIN.cam && CABIN.cam()) && !!(window.__PS_CAB2__ && __PS_CAB2__.seats && __PS_CAB2__.seats.g); } catch (e) { return false; } }
function postes(){ var C = CABIN.cam(), A2 = (C.aisles && C.aisles.length ? C.aisles : [C.x]), rows = C.rows.filter(function(r){ return r.cls !== 'CREW'; }), z1 = rows.length ? rows[0].z - 0.9 : C.z0 + 1;
  var zMid = C.exits && C.exits.length ? C.exits[0] - 0.35 : rows.length ? rows[Math.floor(rows.length / 2)].z : z1 + 8, P = [];
  if (A2.length < 2) { P.push([A2[0], z1], [A2[0], zMid]); } else A2.forEach(function(x){ P.push([x, z1], [x, zMid]); });
  return { P: P, floor: C.floor != null ? C.floor : C.y - 1.62 }; }
function creerPnc(){ var HU = window.__PS_HUMAN__; if (!HU || !HU.ready()) { if (HU) HU.load(); return false; } var S2 = __PS_CAB2__.seats, L = postes(); SE.pnc = [];
  L.P.forEach(function(p, i){ var h = HU.make({ sex: i % 3 === 1 ? 'm' : 'f', crew: true, seed: 0.23 + i * 0.17 }); if (!h) return; var o = h.obj; o.position.set(p[0], L.floor, p[1]); o.rotation.y = 0;   /* face aux passagers : les passagers sont tournés de π (cabine.ts, seatAnchor) ; vérifié par calcul (avant du navigant vers les rangées) */
    o.userData.tenueFixe = 1; o.userData.dehors = true; o.userData.nom = 'Équipage de cabine · démonstration de sécurité'; h.play('Idle_Loop', 0); S2.g.add(o);
    h.props = { ceinture: [enMain(h, 'l', ceintureG), enMain(h, 'r', ceintureD)], masque: [enMain(h, 'r', masqueG)], gilet: [enMain(h, 'r', giletG)], tel: [enMain(h, 'r', telG)] }; gilet(h);
    SE.pnc.push(h); }); return SE.pnc.length > 0; }
function retirer(){ SE.pnc.forEach(function(h){ if (h.obj.parent) h.obj.parent.remove(h.obj); try { __PS_HUMAN__.drop(h); } catch (e) {} }); SE.pnc = []; }
var ET = -1; SE.t0 = 0;   /* début de la démonstration (performance.now) */
function montrer(h, k){ Object.keys(h.props).forEach(function(n){ h.props[n].forEach(function(o){ if (o) o.visible = n === k; }); }); }
function lancer(manuel){ if (SE.etat === 'en cours' || !eligible()) return false; if (!creerPnc()) { SE.raison = 'personnages pas encore chargés'; return false; }
  SE.etat = 'en cours'; SE.manuel = !!manuel; SE.t0 = performance.now(); ET = -1; return true; }
SE.lancer = function(){ return lancer(true); };
function tick(){ try {
  if (SE.etat !== 'en cours') return;
  if (typeof S !== 'undefined' && !S.onGround && !SE.manuel) { SE.etat = 'interrompue (décollage)'; retirer(); return; }
  var t = (performance.now() - SE.t0) / 1000, acc = 0, i = 0; for (i = 0; i < ETAPES.length; i++) { var d = duree(ETAPES[i]); if (t < acc + d) break; acc += d; }
  if (i >= ETAPES.length) { SE.etat = 'terminée'; SE.fait = true; SE.etape = ''; retirer(); return; }
  var E = ETAPES[i], u = (t - acc) / duree(E);
  if (i !== ET) { ET = i; SE.etape = E.k; dire('pnc', E.fr); setTimeout(function(){ if (SE.etat === 'en cours' && SE.etape === E.k) dire('pncEn', E.en); }, (E.fr.length / 15) * 1000);
    SE.pnc.forEach(function(h){ montrer(h, E.obj || ''); if (h.gilet) { h.gilet.visible = false; gonfler(h.gilet, 0); } }); }
  SE.pnc.forEach(function(h){ var g = E.g(u), L = function(p){ return function(){ return h.obj.localToWorld(new T.Vector3(p[0], p[1], p[2])); }; };   /* repère du personnage : avant +z, gauche +x */ h.targets = { arm_l: L(g.l), arm_r: L(g.r) };
    if (E.k === 'gilet') { var on = u > 0.38; h.gilet.visible = on; montrer(h, on ? '' : 'gilet'); gonfler(h.gilet, u > 0.72 ? Math.min(1, (u - 0.72) / 0.1) : 0); } });
} catch (e) { err(e); } }
/* déclenchement : au roulage vers la piste (au sol, moteur en marche, l'avion avance), une fois par vol */
var dernier = null;
function auto(){ try { if (typeof MI === 'undefined' || !MI) return; if (MI !== dernier) { dernier = MI; SE.fait = false; if (SE.etat === 'en cours') retirer(); SE.etat = 'attente'; }
  if (SE.fait || SE.etat === 'en cours' || !eligible()) return; var eng = S.eng && (S.eng[0] || S.eng[1]); if (S.onGround && eng && (S.V || 0) > 1.5 && !(typeof crashed !== 'undefined' && crashed)) lancer(false); } catch (e) { err(e); } }

/* ---------- gilets portés : situations au-dessus de l'eau ---------- */
function dansAvion(h){ var gs = [window.__PS_CAB2__ && __PS_CAB2__.seats && __PS_CAB2__.seats.g, window.__PS_POSTE_CREW__ && __PS_POSTE_CREW__.g, typeof MODEL !== 'undefined' ? MODEL : null]; for (var p = h.obj; p; p = p.parent) if (gs.indexOf(p) >= 0) return true; return false; }
function situation(){ try { if (typeof S === 'undefined' || !MI) return 0; var amer = typeof crashed !== 'undefined' && crashed && crashed.ditch; if (amer) return 2;
    if (typeof SYS !== 'undefined' && SYS.ditch) return 1;
    var tousArret = S.eng && !S.eng.some(Boolean), eau = typeof waterAt === 'function' && waterAt(S.lat, S.lon); var hagl = typeof aglFt === 'function' ? aglFt() : 9999; if (!S.onGround && hagl > 50 && tousArret && eau && A.kind === 'fw') return 1;
    if (ACK === 'rafale' && MI && MI.pa) return 3;   /* pilote embarqué au-dessus de la mer */
    return 0; } catch (e) { return 0; } }
function gilets(){ try { var s = situation(), H = window.__PS_HUMAN__ && __PS_HUMAN__.H, n = 0; SE.situation = s; if (!H) return;
  H.mix.forEach(function(h){ if (SE.pnc.indexOf(h) >= 0) return; var dedans = dansAvion(h), veut = s > 0 && dedans && (s !== 3 || (window.__PS_POSTE_CREW__ && __PS_POSTE_CREW__.art && (__PS_POSTE_CREW__.art.cap === h || __PS_POSTE_CREW__.art.fo === h)));
    if (veut) { var g = gilet(h); if (g) { g.visible = true; gonfler(g, s === 2 ? 1 : 0); n++; } } else if (h.gilet) h.gilet.visible = false; });
  SE.gilets = n; } catch (e) { err(e); } }

/* ---------- bouton dans la vue Cabine ---------- */
setInterval(function(){ try { var nav = document.getElementById('cabnav'), ex = nav && nav.querySelector('[data-secu]'); if (ex) { ex.hidden = !/^(a320|a350|a330|b777)$/.test(ACK); return; } if (!nav) return; var b = document.createElement('button'); b.type = 'button'; b.dataset.secu = '1';
  b.textContent = '🦺 Démo sécurité'; b.title = 'Démonstration de sécurité par l\'équipage de cabine'; b.style.cssText = 'width:auto;min-width:46px;padding:0 10px;font:700 13px "Barlow Condensed",sans-serif';
  b.onclick = function(e){ e.stopPropagation(); if (!SE.lancer()) { try { flash(eligible() ? 'Démonstration déjà en cours ou personnages en chargement' : 'Démonstration de sécurité : A320, A350, A330neo et 777', 'am'); } catch (er) {} } };
  nav.appendChild(b); } catch (e) {} }, 1500);
setInterval(tick, 100); setInterval(auto, 1000); setInterval(gilets, 700); SE.situationDe = situation; SE.majGilets = gilets;
SE.etapes = ETAPES.map(function(e){ return e.k; }); SE.debuts = (function(){ var a = 0; return ETAPES.map(function(e){ var d = a; a += duree(e); return d; }); })();
})();`;
