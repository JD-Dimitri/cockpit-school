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

/* ---------- étapes de la démonstration : texte français, texte anglais, gestes (repère du personnage, face vers +z, gauche +x) ----------
   26/12/2026 (auteur : « bras tordus au-dessus de leurs têtes ») : CAUSE RACINE : un geste ne donnait que la place du poignet ; la main gardait l'orientation de l'attente (doigts vers le
   sol, poignet cassé à 90°) et le coude partait n'importe où. Chaque geste donne maintenant le poignet (p), le sens des doigts (d), la paume (m) et le côté du coude (c). */
function G(p, d, m, c){ return { p: p, d: d, m: m, c: c }; }
function mir(a){ var f = function(v){ return v && [-v[0], v[1], v[2]]; }; return { p: f(a.p), d: f(a.d), m: f(a.m), c: f(a.c) }; }
function mix(a, b, u){ u = u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u); var f = function(x, y){ return [0, 1, 2].map(function(i){ return x[i] + (y[i] - x[i]) * u; }); }; return { p: f(a.p, b.p), d: f(a.d, b.d), m: f(a.m, b.m), c: f(a.c, b.c) }; }
/* positions clés, main gauche (la droite est son miroir, ou un geste propre) */
var K0 = { joint: G([0.115, 0.99, 0.315], [-0.95, -0.22, 0.06], [0, -0.2, -1], [0.55, -1, -0.15]), bas: G([0.24, 0.86, 0.10], [0, -1, 0.15], [-1, 0, 0], [0.4, -0.6, -0.8]) }; K0.jointD = mir(G([0.125, 0.98, 0.235], [-0.95, -0.20, 0.10], [0, -0.2, -1], [0.55, -1, -0.35]));   /* mains l'une devant l'autre, 6 cm d'écart : elles se traversaient (auteur, 26/12/2026 12:22) */
function suite(t, L){ for (var i = 1; i < L.length; i++) if (t < L[i][0]) { var a = L[i - 1], b = L[i], w = Math.min(b[0] - a[0], 0.07), u = (t - (b[0] - w)) / w; return u <= 0 ? a[1] : { l: mix(a[1].l, b[1].l, u), r: mix(a[1].r, b[1].r, u) }; } return L[L.length - 1][1]; }
function sym(a){ return { l: a, r: mir(a) }; }
var REPOS2 = { l: K0.joint, r: K0.jointD };
var ETAPES = [
  { k: 'intro', fr: 'Mesdames et messieurs, votre attention s\'il vous plaît. Nous allons vous présenter les consignes de sécurité de cet avion. Même si vous voyagez souvent, merci de suivre cette démonstration.',
    en: 'Ladies and gentlemen, may we have your attention please. We will now show you the safety features of this aircraft. Even if you travel frequently, please pay attention.',
    g: function(t){ return REPOS2; } },
  { k: 'ceinture', obj: 'ceinture', fr: 'Votre ceinture se boucle ainsi, et se règle en tirant sur la sangle. Pour la détacher, soulevez la boucle. Gardez-la attachée lorsque vous êtes assis.',
    en: 'To fasten your seat belt, insert the metal tip into the buckle and tighten the strap. To release it, lift the buckle. Keep it fastened whenever you are seated.',
    g: function(t){ /* deux brins présentés devant la poitrine, réunis, serrés, puis la boucle soulevée */ var o = sym(G([0.24, 1.20, 0.34], [-0.55, 0.35, 0.75], [-0.75, -0.2, -0.5], [0.6, -1, -0.1])), f = sym(G([0.175, 1.18, 0.36], [-0.8, 0.15, 0.6], [-0.4, -0.2, -0.9], [0.6, -1, -0.1])), s1 = { l: f.l, r: mir(G([0.27, 1.12, 0.30], [-0.8, 0.1, 0.6], [-0.3, -0.2, -0.9], [0.7, -1, -0.2])) }, lv = { l: f.l, r: mir(G([0.17, 1.27, 0.35], [-0.75, 0.45, 0.5], [-0.3, -0.7, -0.6], [0.7, -0.9, 0])) };
      return suite(t, [[0, REPOS2], [0.10, o], [0.38, f], [0.55, s1], [0.72, lv], [0.84, o], [1.01, o]]); } },
  { k: 'masque', obj: 'masque', fr: 'En cas de dépressurisation, des masques à oxygène tomberont automatiquement. Tirez le masque vers vous, placez-le sur le nez et la bouche, passez l\'élastique derrière la tête et respirez normalement. Ajustez votre masque avant d\'aider les autres.',
    en: 'In case of a loss of cabin pressure, oxygen masks will drop automatically. Pull the mask towards you, place it over your nose and mouth, slip the elastic band over your head and breathe normally. Secure your own mask before helping others.',
    g: function(t){ /* masque tenu haut devant soi, tiré vers le visage, posé, élastique passé derrière la tête */ var h = { l: K0.joint, r: mir(G([0.17, 1.62, 0.34], [-0.1, 0.95, 0.3], [0, 0.1, -1], [0.7, -1, 0.1])) }, v = { l: K0.joint, r: mir(G([0.09, 1.42, 0.27], [-0.35, 0.8, -0.45], [-0.4, 0.2, -0.9], [0.8, -1, 0.05])) }, e = { l: G([0.17, 1.52, 0.02], [-0.45, 0.75, -0.5], [-0.9, 0, 0.4], [0.85, -0.55, 0.35]), r: v.r };
      return suite(t, [[0, REPOS2], [0.12, h], [0.34, h], [0.46, v], [0.60, e], [0.76, v], [1.01, v]]); } },
  { k: 'gilet', obj: 'gilet', fr: 'Votre gilet de sauvetage se trouve sous votre siège. Passez-le par la tête, attachez les sangles autour de la taille. Gonflez-le à la sortie de l\'avion en tirant sur les poignées rouges ; vous pouvez compléter en soufflant dans les embouts.',
    en: 'Your life jacket is under your seat. Slip it over your head, fasten the straps around your waist. Inflate it only when leaving the aircraft by pulling the red tabs; you can top it up by blowing into the tubes.',
    g: function(t){ /* gilet présenté, passé par la tête, sangles nouées à la taille, poignées tirées vers le bas, embout */ var m = sym(G([0.15, 1.24, 0.34], [-0.15, 0.55, 0.8], [-1, 0, 0], [0.6, -1, -0.1])), t2 = sym(G([0.21, 1.60, 0.16], [-0.35, 0.85, -0.35], [-0.95, 0, 0.1], [0.75, -0.55, 0.55])), w = sym(G([0.185, 1.04, 0.25], [-0.8, -0.1, 0.45], [-0.3, 0, -1], [0.6, -0.9, -0.4])), p1 = sym(G([0.10, 1.12, 0.27], [-0.1, -0.85, 0.35], [0, -0.3, -1], [0.7, -0.8, -0.2])), p2 = sym(G([0.12, 0.99, 0.29], [-0.1, -0.85, 0.35], [0, -0.3, -1], [0.7, -0.8, -0.3])), em = { l: K0.joint, r: mir(G([0.07, 1.34, 0.24], [-0.35, 0.8, -0.35], [-0.3, 0.1, -0.95], [0.8, -1, 0])) };
      return suite(t, [[0, REPOS2], [0.10, m], [0.26, m], [0.38, t2], [0.50, w], [0.68, w], [0.76, p1], [0.86, p2], [0.94, em], [1.01, em]]); } },
  { k: 'issues', fr: 'Les issues de secours se trouvent à l\'avant, au-dessus des ailes et à l\'arrière de la cabine. Repérez la plus proche, elle peut être derrière vous. Un balisage lumineux au sol vous y guidera.',
    en: 'Emergency exits are located at the front, over the wings and at the rear of the cabin. Locate the nearest one, which may be behind you. Floor path lighting will guide you to the exits.',
    g: function(t){ /* gestes réels des équipages : avant (derrière le navigant) avant-bras relevés vers l'arrière, ailes bras tendus de côté, arrière bras tendus devant, chemin lumineux au sol */ var av = sym(G([0.33, 1.52, 0.02], [0.12, 0.75, -0.65], [-0.2, 0.6, 0.75], [0.9, -0.9, 0.25])), ai = sym(G([0.57, 1.36, 0.08], [1, 0.02, 0.12], [0, -1, 0], [0.3, -1, -0.3])), ar = sym(G([0.17, 1.34, 0.44], [0.02, 0.05, 1], [-1, 0, 0], [0.5, -1, 0])), so = sym(G([0.18, 1.06, 0.38], [0, -0.55, 0.85], [-1, 0, 0], [0.5, -1, -0.2]));
      return suite(t, [[0, REPOS2], [0.10, av], [0.26, av], [0.36, ai], [0.50, ai], [0.60, ar], [0.74, ar], [0.84, so], [0.95, so], [1.01, REPOS2]]); } },
  { k: 'bagages', obj: 'tel', fr: 'Rangez vos bagages dans les coffres ou sous le siège devant vous. Les appareils électroniques doivent être en mode avion. Il est interdit de fumer à bord, y compris dans les toilettes.',
    en: 'Please store your hand baggage in the overhead bins or under the seat in front of you. Electronic devices must be in flight mode. Smoking is prohibited on board, including in the lavatories.',
    g: function(t){ /* coffre désigné, puis téléphone présenté */ var co = { l: K0.joint, r: mir(G([0.36, 1.66, 0.22], [0.25, 0.92, 0.25], [-0.2, 0.2, 0.9], [0.9, -0.7, 0.2])) }, te = { l: K0.joint, r: mir(G([0.13, 1.26, 0.36], [-0.15, 0.95, 0.1], [0, 0.1, -1], [0.6, -1, -0.1])) };
      return suite(t, [[0, REPOS2], [0.10, co], [0.34, co], [0.46, te], [0.9, te], [1.01, REPOS2]]); } },
  { k: 'fin', fr: 'La notice de sécurité placée devant vous complète ces informations. Merci de votre attention et bon vol.',
    en: 'Please read the safety card in your seat pocket. Thank you for your attention and enjoy your flight.',
    g: function(t){ return REPOS2; } } ];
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
/* gestes écrits pour une épaule à 1,38 m : mis à la taille de chacun */
function mesure(h){ var B = os(h), y = 0; if (!B.upperarm_l) return 1; ['upperarm_l', 'upperarm_r'].forEach(function(n){ y += h.obj.worldToLocal(B[n].getWorldPosition(new T.Vector3())).y / 2; }); SE.epaule = +y.toFixed(3); return Math.max(0.8, Math.min(1.2, y / 1.38)); }
/* objets présentés : au creux de la main, droits (avant : inclinés avec la main d'attente, tuyau du masque à l'horizontale) */
var qa = new T.Quaternion(), qb = new T.Quaternion(), va = new T.Vector3(), vb = new T.Vector3();
function tenir(h){ if (!h.props) return; h.obj.getWorldQuaternion(qa); Object.keys(h.props).forEach(function(n){ h.props[n].forEach(function(o){ if (!o || !o.visible) return; var b = o.parent, sd = b.name.slice(-1), M = os(h)['middle_01_' + sd]; b.updateMatrixWorld(true); o.quaternion.copy(b.getWorldQuaternion(qb).invert().multiply(qa)); if (M) { b.getWorldPosition(va); M.getWorldPosition(vb); va.lerp(vb, 1.05); o.position.copy(b.worldToLocal(va)); } }); }); }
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
  SE.pnc.forEach(function(h){ var g = E.g(u), hk = (h.taille || (h.taille = mesure(h))), L = function(p){ return function(){ return h.obj.localToWorld(new T.Vector3(p[0] * hk, p[1] * hk, p[2] * hk)); }; }, O = function(a){ return { dir: a.d, paume: a.m, coude: a.c }; };   /* repère du personnage : avant +z, gauche +x */ h.targets = { arm_l: L(g.l.p), arm_r: L(g.r.p), opt: { l: O(g.l), r: O(g.r) } }; h.prise = E.obj ? { l: E.obj === 'ceinture' ? 0.75 : 0, r: E.k === 'gilet' || E.k === 'masque' || E.k === 'ceinture' ? 0.7 : 0.45 } : null; h.apres = tenir; h.geste = 1;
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
