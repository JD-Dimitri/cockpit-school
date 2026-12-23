/**
 * TA1 (demande de l'auteur, 20/11/2026 07:18) : visite de contrôle visuel (tour avion) plus réaliste.
 *  - plus de bip de recul (« signal sonore ») pendant la visite : retiré au chargement du moteur (pages/Simulator.tsx) ;
 *  - visite automatique plus lente, avec un ARRÊT devant chaque point numéroté (≈ 3 min, réglable) : le marcheur s'arrête,
 *    les bruits de pas cessent, la vue reste sur la pièce ; « Point suivant ▸ » permet d'écourter ;
 *  - logements de train : vue accroupie vers le haut, contrôle de l'intérieur (trappes ouvertes) ajouté au texte du point ;
 *    les ailes et l'empennage étaient déjà des points de la visite ;
 *  - flèches rouges qui montrent la pièce à contrôler (et le bord de l'écran quand elle est hors champ) ;
 *  - bouton « Bilan contrôle visuel » à la fin : tableau des points (contrôlé, anomalie, durée) → « Valider » → le bilan est
 *    rangé dans les documents de vol (📁 Documents, rubrique « Appareil et équipage »).
 *  - 20/12/2026 : 30 secondes par point, bouton Pause, panneau « But · À contrôler · Pas de vol si » ; en mode automatique, les contrôles, les
 *    anomalies et le bilan se valident seuls ; en mode guidé, l'élève coche lui-même.
 * Limite honnête : les trappes de train ne s'ouvrent pas encore en 3D (texte et vue seulement). « On améliorera encore après. »
 */
export const TOUR_EXT = String.raw`(function(){
if (window.__PS_TA__ || typeof WALKPTS === 'undefined' || typeof autoWalk !== 'function') return;
var TA = window.__PS_TA__ = { hold: 30, pause: false, ck: {}, cur: -1, until: 0, t0: {}, dur: {}, last: 0, bilan: null, key: '' };

/* ---------- 1. Logements de train : contrôle de l'intérieur ---------- */
var WELL = ' Intérieur du logement de train (trappes ouvertes, accroupi, lampe) : pas de fuite hydraulique ni de liquide, ' +
  'câblages et canalisations attachés, pas de corps étranger (FOD), vérins et mécanismes de verrouillage propres, trappes sans dommage.';
function enrich(){ Object.keys(WALKPTS).forEach(function(k){ (WALKPTS[k] || []).forEach(function(p){
  if (/train/i.test(p[2]) && !/Intérieur du logement/.test(p[3])) p[3] += WELL; }); }); }
enrich();
function isGear(i){ var p = (WALKPTS[ACK] || [])[i]; return !!p && /train/i.test(p[2]); }

/* ---------- 2. Arrêt devant chaque point (visite automatique) ---------- */
function seenN(){ return GD && GD.seen ? GD.seen.size : 0; }
function nextIdx(){ var pts = WALKPTS[ACK] || [], i = 0; while (i < pts.length && GD.seen.has(i)) i++; return i; }
function key(){ return (typeof MI !== 'undefined' && MI ? (MI.n || '') : '') + '|' + ACK; }
function reset(){ TA.asked = 0; TA.cur = -1; TA.until = 0; TA.t0 = {}; TA.dur = {}; TA.last = 0; TA.bilan = null; TA.ck = {}; TA.pause = false; }
function auto(){ return typeof AUTO !== 'undefined' && !!AUTO.on; }
function gele(){ return TA.pause || (typeof paused !== 'undefined' && !!paused); }
var walkBox0 = window.walkBox;
window.walkBox = function(i){
  walkBox0(i);
  var now = performance.now();
  if (TA.cur >= 0 && TA.t0[TA.cur] != null && TA.dur[TA.cur] == null) TA.dur[TA.cur] = (now - TA.t0[TA.cur]) / 1000;
  if (TA.cur === i && TA.t0[i] != null) return;   /* même point réaffiché : le compte à rebours ne repart pas */
  if (auto() && TA.cur >= 0 && TA.ck[TA.cur]) TA.ck[TA.cur] = TA.ck[TA.cur].map(function(){ return true; });   /* temps du point écoulé : contrôle complet, même si l'affichage a pris du retard */
  TA.pause = false; TA.fz = null; TA.cur = i; TA.t0[i] = now; TA.until = now + TA.hold * 1000;
  decorate();
};
/* un point à la fois (20/12/2026) : le moteur validait d'un coup tous les points proches (la porte L1 et « Retour porte L1 » sont à 2 m) ; deux ou trois
   points passaient sans contrôle. En automatique : ordre numéroté. Guidé : ordre libre, mais le dernier point (monter à bord) vient en dernier. */
window.walkCheck = function(){ var pts = WALKPTS[ACK] || [], R = A.kind === 'fw' ? 5 : 2.6, dist = function(i){ var q = m2l(pts[i][0], pts[i][1]); return Math.hypot(GD.walk.x - q[0], GD.walk.z - q[1]); };
  var tenu = TA.cur >= 0 && TA.until > performance.now() && (auto() || dist(TA.cur) < R), best = -1, bd = R;
  if (!tenu) { if (auto()) { var nx = nextIdx(); if (nx < pts.length) { var pl = place(nx); if (pl ? Math.hypot(GD.walk.x - pl.x, GD.walk.z - pl.z) < 0.3 : dist(nx) < R) best = nx; } }
    else for (var i = 0; i < pts.length; i++) { if (GD.seen.has(i) || (i === pts.length - 1 && seenN() < pts.length - 1)) continue; var d = dist(i); if (d < bd) { bd = d; best = i; } } }
  if (best >= 0) { GD.seen.add(best); window.walkBox(best); }
  if (GD.markers) GD.markers.children.forEach(function(s){ s.material.opacity = GD.seen.has(s.userData.i) ? 0.35 : 1; s.material.transparent = true; }); };
/* visite terminée et bilan validé : on n'attend pas la fin de la « durée réelle » de l'étape devant un avion déjà contrôlé */
(function(){ var d0 = window.DUR_LEFT; if (typeof d0 === 'function') window.DUR_LEFT = function(){ try { var st = GD.steps[GD.i]; if (TA.bilan && st && st.walk && /Tour|visite/i.test(st.t)) return 0; } catch (e) {} return d0.apply(this, arguments); }; })();
var auto0 = window.autoWalk;
window.autoWalk = function(dt){
  if (key() !== TA.key) { TA.key = key(); reset(); }
  if (typeof AUTO !== 'undefined' && AUTO.on && TA.cur >= 0 && performance.now() < TA.until) return;   /* à l'arrêt devant la pièce : le pilote la regarde, la vue tourne librement */
  if (typeof paused !== 'undefined' && paused) return;
  marcher(dt);   /* ≈ 0,9 m/s, jusqu'à la place devant la pièce */
};
/* fin de visite : l'étape « Tous les points contrôlés » n'est validée qu'avec le bilan, si la visite a vraiment été faite à pied
   (points atteints un par un) ; un saut d'étape (points cochés d'un coup) ne l'exige pas */
function walked(){ var n = (WALKPTS[ACK] || []).length; return n > 0 && Object.keys(TA.t0).length >= n; }
var done0 = window.walkDone;
window.walkDone = function(){ var d = done0(); if (!d || !walked()) return d; if (!TA.bilan && !document.getElementById('ps-bilan') && !TA.asked) { TA.asked = 1; setTimeout(bilanOpen, 600); } return !!TA.bilan; };
/* pause (bouton du panneau ou pause du simulateur) : le compte à rebours et la durée du point s'arrêtent */
function gel(){ var n = performance.now(); try { if (gele() && TA.cur >= 0) { if (TA.fz == null) TA.fz = { r: TA.until - n, e: n - TA.t0[TA.cur] }; if (TA.fz.r > 0) { TA.until = n + TA.fz.r; TA.t0[TA.cur] = n - TA.fz.e; } } else TA.fz = null; } catch (e) {} }
setInterval(gel, 200);
/* ---------- 2 bis. la pièce, la place du pilote et la caméra (20/12/2026, auteur : « le personnage doit être placé devant l'équipement à contrôler ;
   on doit pouvoir déplacer la vue autour de l'équipement ») ----------
   Cible 3D : position du point (WALKPTS) et hauteur MESURÉE sur le modèle (rayons verticaux). Place : du côté d'où l'on contrôle vraiment la pièce
   (devant une entrée d'air, à l'extérieur d'un train, devant un bord d'attaque…), hors de la coque, d'autant plus loin que la pièce est haute.
   Caméra : elle tourne autour de la pièce (glisser), s'approche (molette, pincement) et garde le pilote dans le champ au départ. */
var CB = {}, ray = new THREE.Raycaster(), HB = function(){ return (window.__PS_HULL__ && __PS_HULL__.HULL[ACK]) || []; };
function libreH(x, z){ return HB().length && window.WALKAUTO ? WALKAUTO.clr(x, z, 0, ACK) : 9; }
function pieces(){ var L = []; MODEL.updateMatrixWorld(true); MODEL.traverse(function(o){ if (!o.isMesh || !o.visible || !o.geometry || !o.geometry.attributes.position) return; var p = o; while (p && p !== MODEL) { if (!p.visible || p === GD.markers) return; p = p.parent; } if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); L.push(o); }); return L; }
function hauteurs(L, lx, lz){ var up = new THREE.Vector3(0, 1, 0), out = [], o = new THREE.Vector3(lx, 0.02, lz); [[o, up], [new THREE.Vector3(lx, 40, lz), up.clone().negate()]].forEach(function(q, k){ ray.set(q[0], q[1]); ray.camera = camera; ray.far = 60; var b = null; L.forEach(function(m){ try { var h = ray.intersectObject(m, false); h.forEach(function(x){ if (x.point.y > 0.05 && (b == null || (k ? x.point.y > b : x.point.y < b))) b = x.point.y; }); } catch (e) {} }); out.push(b); }); return out; }
function cote(n, x){ var s = Math.sign(x) || -1; if (/retour|monter à bord/i.test(n)) return [s, -0.15, 1.6]; if (/train avant/i.test(n)) return [-1, -0.45, 2.4]; if (/train/i.test(n)) return [s, -0.35, 2.6]; if (/moteur|réacteur/i.test(n) && !/capot/i.test(n)) return [s * 0.55, -1, 3.4]; if (/saumon|aile/i.test(n)) return [s * 0.3, -1, 2.6]; if (/empennage|dérive/i.test(n)) return x ? [s, 0.25, 3] : [-0.9, 0.7, 3.4]; if (/queue|APU|anticouple|rotor arrière/i.test(n)) return [-0.85, 0.75, 3]; if (/tête rotor|mât/i.test(n)) return [1, -0.35, 2.2]; if (/nez|radôme|verrière|pare-brise/i.test(n)) return [-0.35, -1, 2.8]; return [s, -0.2, 2.2]; }
function cible(i){ var k = ACK + i + '|' + MODEL.children.length; if (CB[i] && CB[i].k === k) return CB[i]; var p = (WALKPTS[ACK] || [])[i]; if (!p) return null; var L = pieces(), q = m2l(p[0], p[1]), gros = A.kind === 'fw' && (A.ext.len || 0) > 15, y = null, best = null;
  [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.6], [0, -0.6], [0.9, 0], [-0.9, 0], [0, 1.4], [0, -1.4]].some(function(d){ var r = m2l(p[0] + d[0], p[1] + d[1]), h = hauteurs(L, r[0], r[1]); if (h[0] == null && h[1] == null) return false; best = h; return true; });
  if (best) { var lo = best[0] == null ? best[1] : best[0], hi = best[1] == null ? lo : best[1]; y = /train/i.test(p[2]) ? Math.min(1.1, (lo + Math.min(hi, 2.4)) / 2) : /aile|saumon/i.test(p[2]) ? lo + Math.min(0.2, (hi - lo) / 2) : /nez|radôme/i.test(p[2]) ? (lo + hi) / 2 : /empennage|queue|APU/i.test(p[2]) ? (lo + Math.min(hi, lo + 3)) / 2 : (lo + Math.min(hi, lo + 3.5)) / 2; } if (!(y > 0.2)) y = gros ? 2.4 : 1.4;
  var c = cote(p[2], p[0]), n = Math.hypot(c[0], c[1]), ux = c[0] / n, uz = c[1] / n, d = gros ? Math.max(c[2], Math.min(5.5, (y - 1.6) * 1.15 + 1.2)) : Math.min(c[2], 2.1), dm = d + 7; while (d < dm && libreH(p[0] + ux * d, p[1] + uz * d) < 0.7) d += 0.2;
  return (CB[i] = { k: k, y: y, p: p, m: [p[0] + ux * d, p[1] + uz * d], d: d, mesure: !!best }); }
TA.cible = cible;
function place(i){ var c = cible(i); if (!c) return null; var q = m2l(c.m[0], c.m[1]); return { x: q[0], z: q[1] }; }
TA.place = place;
function point3(i, v){ var c = cible(i), q = m2l(c.p[0], c.p[1]); return v.set(q[0], c.y, q[1]); }
/* marche automatique vers la place, en contournant l'appareil : même principe que le moteur (ellipse), mais vers la place choisie ci-dessus */
var bloque = 0;
function marcher(dt){ if (!AUTO.on || view !== 'walk' || AUTO.stage === 'read') return; var pts = WALKPTS[ACK] || [], i = nextIdx(); if (i >= pts.length) return; var c = cible(i); if (!c) return auto0(dt); var T = c.m, w = l2m(GD.walk.x, GD.walk.z), cx = w[0], cz = w[1], gx = T[0], gz = T[1], vue = true, d0 = Math.hypot(T[0] - cx, T[1] - cz);
  if (HB().length) { var n = Math.max(2, Math.ceil(d0 / 0.4)), ok = true; for (var q = 1; q < n && ok; q++) if (libreH(cx + (T[0] - cx) * q / n, cz + (T[1] - cz) * q / n) < 0.45) ok = false;
    if (!ok) { var e = WALKAUTO.ext(ACK), ea = e[0] + 2.4, eb = e[1] + 2.4, tc = Math.atan2(cz / eb, cx / ea), tt = Math.atan2(T[1] / eb, T[0] / ea), dl = wrapPi(tt - tc), ded = (cx * cx) / (ea * ea) + (cz * cz) / (eb * eb) < 0.95, th = ded ? tc : tc + (Math.sign(dl) || 1) * Math.min(Math.abs(dl), 0.35); gx = ea * Math.cos(th); gz = eb * Math.sin(th); vue = false; } }
  var dx = gx - cx, dz = gz - cz, d = Math.hypot(dx, dz); if (d < 0.04) { if (vue) return; d = 0.04; } var pas = Math.min(d, 0.9 * dt), nx = cx + dx / d * pas, nz = cz + dz / d * pas, a = m2l(nx, nz), ox = GD.walk.x, oz = GD.walk.z; GD.walk.x = a[0]; GD.walk.z = a[1];
  var av = m2l(cx, cz), vx = a[0] - av[0], vz = a[1] - av[1]; GD.walk.yaw += wrapPi(Math.atan2(-vx, -vz) - GD.walk.yaw - LK.yaw) * Math.min(1, dt * 2.5);
  if (Math.hypot(GD.walk.x - ox, GD.walk.z - oz) < pas * 0.15) { bloque += dt; if (bloque > 4) { bloque = 0; GD.walk.x = place(i).x; GD.walk.z = place(i).z; } } else bloque = 0; }
TA.enControle = function(){ return TA.cur >= 0 && performance.now() < TA.until && typeof view !== 'undefined' && view === 'walk'; };
var cam0 = window.placeWalkCam, vT = new THREE.Vector3(), vC = new THREE.Vector3(), OR = { i: -1, az: 0, r: 0, el: 0, k: 0 }, LIST = { k: '', L: [] };
/* dans la matière ? une peau au-dessus ET une peau au-dessous de l'œil */
function dedans(v){ if (LIST.k !== ACK + MODEL.children.length) { LIST.k = ACK + MODEL.children.length; LIST.L = pieces(); } var h = hauteurs(LIST.L, v.x, v.z); return h[0] != null && h[1] != null && v.y > h[0] - 0.35 && v.y < h[1] + 0.25; }
window.placeWalkCam = function(){
  cam0.apply(this, arguments);
  try { var MW = window.__PS_MARCHE__, i = TA.cur, on = TA.enControle() && cible(i), h = MW && MW.h; if (GD.markers) GD.markers.children.forEach(function(s){ s.visible = !(on && s.userData.i === i); });   /* la pastille du point en cours cacherait la pièce : la flèche rouge suffit */
    if (h) h.regard = on ? point3(i, h.regardV || (h.regardV = new THREE.Vector3())) : null; if (MW) MW.face = on ? point3(i, MW.faceV || (MW.faceV = new THREE.Vector3())) : null;
    if (!on || (MW && !MW.tp)) { OR.i = -1; OR.k = 0; if (on) { point3(i, vT); camera.lookAt(vT); camera.rotateY(LK.yaw); camera.rotateX(-LK.pitch * 0.8); } return; }
    point3(i, vT); var px = GD.walk.x - vT.x, pz = GD.walk.z - vT.z, dp = Math.hypot(px, pz); if (OR.i !== i) { OR.i = i; OR.az = Math.atan2(px, pz); OR.r = Math.max(4.4, dp + 2.8 + Math.max(0, vT.y - 2) * 0.8); OR.mx = vT.x + px * 0.42; OR.mz = vT.z + pz * 0.42; OR.sg = Math.sign(cible(i).p[0]) || 1; LK.ty = LK.tp = LK.yaw = LK.pitch = 0; LK.tz = LK.zoom = 1; OR.vu = ''; }
    /* pivot entre la pièce et le pilote quand la vue est de face, sur la pièce dès que l'on tourne ou que l'on s'approche */
    var m = Math.min(1, Math.abs(LK.yaw) / 0.7 + Math.max(0, 1 - LK.zoom) * 1.6), az = OR.az + 0.5 * OR.sg - LK.yaw, bas = isGear(i) ? 0.2 : 0.8, el = Math.max(-0.35, Math.min(1.2, (isGear(i) ? 0.02 : 0.10) + LK.pitch)), r = OR.r * Math.max(0.3, Math.min(2.6, LK.zoom)), fx = OR.mx + (vT.x - OR.mx) * m, fz = OR.mz + (vT.z - OR.mz) * m, fy = (vT.y * 0.5 + 0.9 * 0.5) * (1 - m) + vT.y * m;
    var cle = [az.toFixed(2), el.toFixed(2), r.toFixed(1), fx.toFixed(1)].join(); if (OR.vu !== cle) { OR.vu = cle; OR.f = 1; for (var q = 0; q < 9; q++) { var rr = r * OR.f; vC.set(fx + Math.sin(az) * Math.cos(el) * rr, Math.max(0.45, fy * 0.55 + bas + Math.sin(el) * rr), fz + Math.cos(az) * Math.cos(el) * rr); if (!dedans(vC)) break; OR.f *= q < 5 ? 0.85 : 0.75; } }
    r *= OR.f; vC.set(fx + Math.sin(az) * Math.cos(el) * r, Math.max(0.45, fy * 0.55 + bas + Math.sin(el) * r)   /* train : œil bas, pour voir l'intérieur du logement */, fz + Math.cos(az) * Math.cos(el) * r);
    OR.k += (1 - OR.k) * 0.14; camera.position.lerp(vC, OR.k > 0.985 ? 1 : OR.k); vC.set(fx, fy, fz); if (OR.k < 0.985) { var ac = new THREE.Vector3(0, 0, -6).applyQuaternion(camera.quaternion).add(camera.position); vC.lerpVectors(ac, vC, OR.k); } camera.up.set(0, 1, 0); camera.lookAt(vC); OR.cible = [fx, fy, fz];
  } catch (e) { TA.err = String(e && e.stack || e); }
};
TA.orbite = OR;

/* ---------- 3. Flèches rouges vers la pièce à contrôler ---------- */
var css = document.createElement('style');
css.textContent = '#ps-arrow{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:64;display:none}'
 + '#ps-arrow svg{position:absolute;left:-60px;top:-60px;width:120px;height:120px;overflow:visible;filter:drop-shadow(0 0 3px #000)}'
 + '@media (max-width:600px){#ps-arrow span{font-size:11px!important;max-width:46vw;overflow:hidden;text-overflow:ellipsis}}'
 + '#ps-arrow span{position:absolute;left:18px;top:24px;white-space:nowrap;background:#d7261e;color:#fff;font:700 13px/1.2 "Barlow Condensed",sans-serif;letter-spacing:.04em;padding:3px 7px;border-radius:4px}'
 + '#ps-ta{box-sizing:border-box;position:fixed;left:50%;bottom:var(--ps-ta-b,120px);transform:translateX(-50%);z-index:65;width:min(520px,calc(100vw - 20px));background:#191714ee;border:1px solid #2b3d50;border-left:4px solid #d7261e;border-radius:10px;padding:8px 10px;color:#e8eef2;font:13px/1.35 Inter,sans-serif;display:none}'
 + '.ps-hold{flex-wrap:wrap;gap:6px 8px;align-items:center}.ps-hold [hidden]{display:none!important}.ps-hold .ps-pt{flex:1 1 100%;font:700 14px "Barlow Condensed",sans-serif;letter-spacing:.04em}.ps-hold .bar{flex:1 1 120px;height:6px;background:#353330;border-radius:3px;overflow:hidden}.ps-hold .bar i{display:block;height:100%;background:#d7261e}'
 + '.ps-hold button,.ps-bilan button{background:#262421;color:#fff;border:1px solid #2b3d50;border-radius:8px;padding:6px 10px;font:700 13px "Barlow Condensed",sans-serif;letter-spacing:.05em;text-transform:uppercase;cursor:pointer}'
 + '.ps-hold button.go,.ps-bilan button.go{background:#1f8a4c;border-color:#3ddc84}'
 + '#ps-ta h4{margin:0;flex:1 1 100%;font:700 12px Inter,sans-serif;color:#ffb4a8}#ps-ta .ps-why,#ps-ta .ps-no{flex:1 1 100%;margin:0}#ps-ta .ps-no{color:#ffb4a8}#ps-ta ul{flex:1 1 100%;list-style:none;margin:0;padding:0;max-height:26vh;overflow:auto}#ps-ta li label{display:flex;gap:8px;align-items:flex-start;padding:3px 0;cursor:pointer}#ps-ta li input{margin:2px 0 0;width:16px;height:16px;accent-color:#3ddc84;flex:none}#ps-ta li.ok{color:#a9efc5}#ps-ta .ps-aide{flex:1 1 100%;font-size:12px;color:#9fb3c4}#ps-ta .ps-et{flex:1 1 100%;font-size:12px;color:#9fb3c4}'
 + '@media (min-width:1000px){#ps-ta{left:12px;transform:none;width:min(430px,36vw);max-height:calc(100vh - var(--ps-ta-h,330px) - var(--ps-ta-b,120px));overflow:auto}}@media (max-width:600px){#ps-ta{max-height:46vh;overflow:auto}}'
 + '#ps-bilan{position:fixed;inset:0;z-index:72;background:#000a;display:flex;align-items:center;justify-content:center;padding:12px}'
 + '#ps-bilan .ps-bilan{background:#1c1a17;color:#e8eef2;border:1px solid #2b3d50;border-radius:12px;max-width:680px;width:100%;max-height:90vh;overflow:auto;padding:14px 16px;font:14px/1.45 Inter,sans-serif}'
 + '#ps-bilan table{width:100%;border-collapse:collapse;font-size:13px}#ps-bilan td,#ps-bilan th{border-bottom:1px solid #33312e;padding:5px 4px;text-align:left;vertical-align:top}'
 + '#ps-bilan .ok{color:#3ddc84}#ps-bilan .ano{color:#ffb4a8}#ps-bilan h3{margin:0 0 6px;font:700 20px "Barlow Condensed",sans-serif;letter-spacing:.05em}';
document.head.appendChild(css);
var ar = document.createElement('div'); ar.id = 'ps-arrow'; ar.setAttribute('aria-hidden', 'true');
ar.innerHTML = '<svg viewBox="-60 -60 120 120"><g id="ps-arrow-g"><line x1="0" y1="0" x2="0" y2="52" stroke="#e02a1f" stroke-width="7" stroke-linecap="round"/>'
 + '<path d="M0 0 L-15 22 L15 22 Z" fill="#e02a1f"/></g></svg><span></span>';
document.body.appendChild(ar);
var V3 = new THREE.Vector3();
function arrowTick(){
  try {
    var on = typeof view !== 'undefined' && view === 'walk' && MI && $('menu').hidden, pts = WALKPTS[ACK] || [];
    var i = TA.cur >= 0 && performance.now() < TA.until ? TA.cur : nextIdx();
    if (!on || i >= pts.length || !GD.markers || !GD.markers.children[i]) { ar.style.display = 'none'; return; }
    point3(i, V3);
    var behind = V3.clone().sub(camera.position).dot(camera.getWorldDirection(new THREE.Vector3())) < 0;
    V3.project(camera); var W = innerWidth, H = innerHeight, x = (V3.x + 1) / 2 * W, y = (1 - V3.y) / 2 * H, ang = 0;
    if (behind) { x = W - x; y = H - y; }
    var off = behind || x < 30 || x > W - 30 || y < 60 || y > H - 60;
    if (off) {   // hors champ : flèche au bord de l'écran, tournée vers la pièce
      var cx = W / 2, cy = H / 2, dx = x - cx, dy = y - cy, k = Math.min((W / 2 - 40) / Math.max(1, Math.abs(dx)), (H / 2 - 80) / Math.max(1, Math.abs(dy)));
      x = cx + dx * k; y = cy + dy * k; ang = Math.atan2(dy, dx) * 180 / Math.PI - 90 + 180;
    }
    ar.style.display = 'block'; ar.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    document.getElementById('ps-arrow-g').setAttribute('transform', 'rotate(' + Math.round(ang) + ')');
    ar.querySelector('span').textContent = (i + 1) + ' · ' + pts[i][2] + (off ? ' ←' : '');
  } catch (e) { ar.style.display = 'none'; }
}
setInterval(arrowTick, 100);

/* ---------- 4. Compte à rebours, « Point suivant », « Bilan contrôle visuel » ---------- */
/* bandeau propre à la visite, toujours visible (le panneau du guide peut être replié) ; structure fixe : les boutons ne sont
   jamais recréés pendant le compte à rebours, ils restent cliquables */
var ctl = document.createElement('div'); ctl.id = 'ps-ta'; ctl.className = 'ps-hold'; ctl.setAttribute('role', 'status');
ctl.innerHTML = '<b class="ps-pt"></b><span class="ps-left"></span><span class="bar"><i></i></span><p class="ps-why"></p><h4>À contrôler</h4><ul></ul><p class="ps-no"></p><span class="ps-et"></span><button type="button" data-ta="pause" aria-pressed="false">❚❚ Pause</button><button type="button" data-ta="next">Point suivant ▸</button><button type="button" data-ta="vue" title="Revenir à la vue de départ">⟲ Recentrer la vue</button><span class="ps-aide">Glissez sur l\'image pour tourner autour de la pièce ; molette ou pincement pour vous approcher.</span>'
  + '<button type="button" class="go" data-ta="bilan">Bilan contrôle visuel</button>';
document.body.appendChild(ctl);
/* fiche du point : but, contrôles et cas de refus viennent des fiches du moteur (ANO.fiche), sinon du texte du point */
function fiche(i){ var p = (WALKPTS[ACK] || [])[i]; if (!p) return null; var f = null, w = ''; try { f = window.ANO && ANO.fiche ? ANO.fiche(p[2]) : null; } catch (e) {} try { w = window.__PS_WHYW__ ? __PS_WHYW__(p[2]) : ''; } catch (e) {}
  var c = f && f.check && f.check.length ? f.check.slice() : String(p[3]).split(/[;.]\s+/).map(function(x){ return x.trim().replace(/\.$/, ''); }).filter(function(x){ return x.length > 3; });
  if (isGear(i) && !c.some(function(x){ return /logement/i.test(x); })) c.push('Intérieur du logement de train : pas de fuite, câbles et canalisations attachés, pas de corps étranger');
  return { why: w || 'Constater de ses yeux que la pièce est en état avant le vol.', check: c, stop: (f && f.ano || []).filter(function(a){ return a[1] === 'stop'; }).map(function(a){ return a[0]; }) }; }
TA.fiche = fiche;
var FI = -1; function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function remplir(i){ var k = ACK + i; if (FI === k) return; FI = k; var F = fiche(i); if (!F) return; TA.ck[i] = TA.ck[i] || F.check.map(function(){ return false; });
  ctl.querySelector('.ps-why').innerHTML = '<b>But :</b> ' + esc(F.why); ctl.querySelector('ul').innerHTML = F.check.map(function(c, j){ return '<li><label><input type="checkbox" data-ck="' + j + '"> <span>' + esc(c) + '</span></label></li>'; }).join('');
  ctl.querySelector('.ps-no').innerHTML = F.stop.length ? '<b>Pas de vol si :</b> ' + esc(F.stop.join(' ; ')) : ''; }
ctl.addEventListener('change', function(e){ var j = e.target.dataset && e.target.dataset.ck; if (j == null || TA.cur < 0) return; TA.ck[TA.cur][+j] = e.target.checked; decorate(); });
function cocher(left){ var C = TA.ck[TA.cur]; if (!C) return; if (auto()) { var fait = TA.hold - left; C.forEach(function(v, j){ if (fait >= TA.hold * (j + 1) / (C.length + 0.6) || left <= 0) C[j] = true; }); }   /* mode automatique : l'instructeur contrôle point après point */
  ctl.querySelectorAll('li').forEach(function(li, j){ var b = li.querySelector('input'); if (b.checked !== C[j]) b.checked = C[j]; b.disabled = auto(); li.classList.toggle('ok', !!C[j]); });
  var n = C.filter(Boolean).length, t = n === C.length ? 'Point contrôlé (' + n + '/' + C.length + ')' : (auto() ? 'L\'instructeur contrôle : ' : 'Cochez ce que vous avez contrôlé : ') + n + '/' + C.length; var E = ctl.querySelector('.ps-et'); if (E.textContent !== t) E.textContent = t; }
function decorate(){
  // toujours juste au-dessus de la barre de boutons (sa hauteur change : 1 à 3 rangées selon l'écran)
  try { var bar = document.getElementById('bar'); if (bar && bar.getBoundingClientRect().height > 0) ctl.style.setProperty('--ps-ta-b', Math.round(innerHeight - bar.getBoundingClientRect().top + 8) + 'px'); } catch (e) {}
  try { var gu = document.getElementById('guide'), gb = gu && !gu.hidden ? gu.getBoundingClientRect() : null; ctl.style.setProperty('--ps-ta-h', Math.round(gb && gb.height && gb.left < 440 ? gb.bottom + 8 : 130) + 'px'); } catch (e) {}
  var pts = WALKPTS[ACK] || [], inWalk = typeof view !== 'undefined' && view === 'walk' && MI && $('menu').hidden;
  gel(); var left = Math.max(0, (TA.until - performance.now()) / 1000), done = seenN() >= pts.length && pts.length > 0;
  var holding = left > 0 && TA.cur >= 0;
  ctl.style.display = inWalk && (holding || done || TA.cur >= 0) ? 'flex' : 'none';
  var P = ctl.querySelector('.ps-pt'), nm = TA.cur >= 0 && pts[TA.cur] ? (TA.cur + 1) + ' · ' + pts[TA.cur][2] : '';
  if (P.textContent !== nm) P.textContent = nm;
  if (TA.cur >= 0 && pts[TA.cur]) { remplir(TA.cur); cocher(left); }
  var t = (TA.pause ? 'en pause : ' : 'contrôle en cours : ') + Math.ceil(left) + ' s'; var pb = ctl.querySelector('[data-ta=pause]'), pl = TA.pause ? '▶ Reprendre' : '❚❚ Pause'; if (pb.textContent !== pl) { pb.textContent = pl; pb.setAttribute('aria-pressed', TA.pause); } pb.hidden = !holding;
  var L = ctl.querySelector('.ps-left'); if (L.textContent !== t) L.textContent = t;
  L.hidden = !holding; ctl.querySelector('.bar').hidden = !holding; ctl.querySelector('[data-ta=next]').hidden = !holding; ctl.querySelector('[data-ta=vue]').hidden = ctl.querySelector('.ps-aide').hidden = !holding;
  ctl.querySelector('.bar i').style.width = Math.round(100 * (1 - left / TA.hold)) + '%';
  ctl.querySelector('[data-ta=bilan]').hidden = !done;
}
setInterval(function(){ try { decorate(); } catch (e) { TA.err = String(e && e.stack || e); } }, 250);
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-ta]'); if (!b) return;
  if (b.dataset.ta === 'next') { TA.pause = false; if (auto() && TA.ck[TA.cur]) TA.ck[TA.cur] = TA.ck[TA.cur].map(function(){ return true; }); TA.until = 0; decorate(); }
  if (b.dataset.ta === 'pause') { gel(); TA.pause = !TA.pause; gel(); decorate(); }
  if (b.dataset.ta === 'vue') { LK.ty = LK.tp = 0; LK.tz = 1; }
  if (b.dataset.ta === 'bilan') bilanOpen();
  if (b.dataset.ta === 'ok') bilanValidate();
  if (b.dataset.ta === 'x') { var m = document.getElementById('ps-bilan'); if (m) m.remove(); }
});
function anomalies(){ return (window.ANO_LOG || []).slice(); }
function rows(){
  var pts = WALKPTS[ACK] || [], ano = anomalies();
  if (auto() && TA.cur >= 0 && TA.ck[TA.cur] && TA.until <= performance.now()) TA.ck[TA.cur] = TA.ck[TA.cur].map(function(){ return true; });
  if (TA.cur >= 0 && TA.t0[TA.cur] != null && TA.dur[TA.cur] == null) TA.dur[TA.cur] = (performance.now() - TA.t0[TA.cur]) / 1000;
  return pts.map(function(p, i){
    var a = ano.filter(function(x){ return x.pt === p[2] || x.pt === (i + 1) + '. ' + p[2] || String(x.pt).indexOf(p[2]) >= 0; })[0];
    return { n: i + 1, pt: p[2], seen: GD.seen.has(i), ck: TA.ck[i] ? TA.ck[i].filter(Boolean).length + '/' + TA.ck[i].length : '', dur: TA.dur[i] || 0, ano: a ? a.txt + ' — ' + a.act : '' };
  });
}
function fmtD(s){ s = Math.round(s); return s >= 60 ? Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s' : s + ' s'; }
function bilanOpen(){
  var R = rows(), tot = R.reduce(function(a, r){ return a + r.dur; }, 0), nA = R.filter(function(r){ return r.ano; }).length;
  var m = document.getElementById('ps-bilan'); if (m) m.remove();
  m = document.createElement('div'); m.id = 'ps-bilan'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Bilan contrôle visuel');
  m.innerHTML = '<div class="ps-bilan"><h3>Bilan contrôle visuel</h3><p>' + A.name + ' · ' + R.length + ' points · durée ' + fmtD(tot) + ' · '
    + (nA ? nA + ' anomalie(s) traitée(s)' : 'aucune anomalie') + '</p><table><tr><th>N°</th><th>Point</th><th>État</th><th>Durée</th></tr>'
    + R.map(function(r){ return '<tr><td>' + r.n + '</td><td>' + r.pt + '</td><td class="' + (r.ano ? 'ano' : 'ok') + '">' + (r.seen ? (r.ano ? r.ano : 'Contrôlé · RAS' + (r.ck ? ' · ' + r.ck : '')) : 'non contrôlé') + '</td><td>' + (r.dur ? fmtD(r.dur) : '—') + '</td></tr>'; }).join('')
    + '</table><p style="font-size:12px;color:#8fa4b8">Le commandant de bord (ou son délégué) atteste la visite ; une anomalie est inscrite au compte rendu matériel et traitée avant le vol. [SIMULÉ]</p>'
    + '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button type="button" data-ta="x">Fermer</button><button type="button" class="go" data-ta="ok">Valider</button></div></div>';
  document.body.appendChild(m);
  /* mode automatique : le bilan reste 10 s à l'écran, puis se valide seul */
  if (auto()) { var ok = m.querySelector('[data-ta=ok]'), rest = 10, iv = setInterval(function(){ if (!m.isConnected) return clearInterval(iv); if (!gele()) rest -= 0.5; ok.textContent = 'Valider (' + Math.ceil(Math.max(0, rest)) + ' s)'; if (rest <= 0) { clearInterval(iv); bilanValidate(true); } }, 500); }
}
function bilanValidate(seul){
  var R = rows(), d = new Date(), tot = R.reduce(function(a, r){ return a + r.dur; }, 0);
  TA.bilan = { date: d.toISOString().slice(0, 16).replace('T', ' ') + 'Z', ac: A.name, rows: R, tot: tot };
  if (window.DOCS && DOCS.D) {
    DOCS.D.walkcheck = { t: 'Bilan contrôle visuel (tour avion)', cat: 'Appareil et équipage', gen: function(c){
      var B = TA.bilan; if (!B) return { txt: 'Aucun bilan validé.' };
      return { txt: 'BILAN CONTRÔLE VISUEL (VISITE PRÉVOL EXTÉRIEURE) — ' + (c.reg || '') + ' (' + B.ac + ')\n'
        + 'VOL ' + (c.flt || '') + '   ' + (c.dep || '') + ' → ' + (c.dest || '') + '   validé le ' + B.date + '\n'
        + 'DURÉE TOTALE : ' + fmtD(B.tot) + '\n\n'
        + B.rows.map(function(r){ return String(r.n).padStart(2, ' ') + '. ' + r.pt + ' : ' + (r.seen ? (r.ano ? 'ANOMALIE — ' + r.ano : 'contrôlé, RAS') : 'NON CONTRÔLÉ') + (r.dur ? '   (' + fmtD(r.dur) + ')' : ''); }).join('\n')
        + '\n\nAnomalies : reportées au compte rendu matériel (tech log).\nVisa CDB : ' + ((c.crew && c.crew.cdb) || '________') + '\n[SIMULÉ] exercice pédagogique.' }; } };
  }
  var m = document.getElementById('ps-bilan'); if (m) m.remove();
  decorate();
  flash('Bilan contrôle visuel validé : rangé dans 📁 Documents (Appareil et équipage)', 'am');
  if (!seul) try { DOCS.open('walkcheck'); } catch (e) {}   /* validation automatique : rangé sans ouvrir de document à refermer */
}

/* ---------- 5. Moteurs en marche : zones de danger (MET2, demande de l'auteur du 20/11 08:41) ----------
   Une personne près de l'entrée d'air d'un réacteur en marche est aspirée ; derrière, le souffle la projette. Hélice et rotors
   tournants : zone interdite. Rayons et longueurs : ordres de grandeur au ralenti [ESTIMÉ] ; les valeurs exactes sont dans les
   documents des constructeurs (Airbus « Aircraft Characteristics – Airport and Maintenance Planning », § 6-3 « Danger areas of the
   engines » ; Boeing « Airplane Characteristics for Airport Planning », § 6) et dans le manuel de l'exploitant. Diamètres de rotor
   [RÉFÉRENCÉ constructeurs] : S-76 13,41 m, H125 10,69 m, R44 10,06 m. */
var DZ = { a320: { j: 1, rin: 4, lex: 45, hw: 4 }, a350: { j: 1, rin: 5.5, lex: 60, hw: 5 }, a330: { j: 1, rin: 5.3, lex: 58, hw: 5 }, b777: { j: 1, rin: 6, lex: 60, hw: 5.5 }, lj60: { j: 1, rin: 2.5, lex: 25, hw: 2.5 },
  c172: { prop: [0, -3.6], r: 2.6 }, s76: { rot: 6.7 }, h125: { rot: 5.35 }, r44: { rot: 5.03 } };
function l2m(x, z){ var t = S.psi, c = Math.cos(t), s2 = Math.sin(t); return [x * c + z * s2, -x * s2 + z * c]; }
function engOn(i){ return !!(S.eng && (S.eng[i] || (S.n2 && S.n2[i] > 0.05))); }
function danger(){
  var d = DZ[ACK]; if (!d || !GD.walk) return null; var m = l2m(GD.walk.x, GD.walk.z), x = m[0], z = m[1];
  if (d.j) { var pts = (WALKPTS[ACK] || []).filter(function(p){ return /[Mm]oteur|[Rr]éacteur/.test(p[2]) && !/[Cc]apot/.test(p[2]); });
    for (var i = 0; i < pts.length; i++) { var e = pts[i], on = engOn(e[0] < 0 ? 0 : 1); if (!on) continue; var dx = x - e[0], dz = z - e[1];
      if (Math.hypot(dx, dz) < d.rin && dz < 2) return 'ASPIRÉ PAR L\'ENTRÉE D\'AIR du ' + e[2].toLowerCase() + ' en marche : à moins de ' + d.rin + ' m devant un réacteur, l\'aspiration emporte une personne.';
      if (dz >= 2 && dz < d.lex && Math.abs(dx) < d.hw) return 'PROJETÉ PAR LE SOUFFLE du ' + e[2].toLowerCase() + ' en marche : derrière un réacteur, même au ralenti, le jet (plusieurs centaines de km/h près de la tuyère) renverse et projette sur des dizaines de mètres.'; } }
  if (d.prop && S.eng && S.eng[0] && Math.hypot(x - d.prop[0], z - d.prop[1]) < d.r) return 'HAPPÉ PAR L\'HÉLICE en rotation : une hélice qui tourne est presque invisible ; on ne passe jamais dans son plan ni devant.';
  if (d.rot && (S.nr || 0) > 0.05) { var tail = (WALKPTS[ACK] || []).filter(function(p){ return /queue|arrière|anticouple/i.test(p[2]); })[0];
    if (tail && Math.hypot(x - tail[0], z - tail[1]) < 2.5) return 'HEURTÉ PAR LE ROTOR DE QUEUE en rotation : zone mortelle, on ne passe jamais derrière un hélicoptère rotor tournant.';
    if (Math.hypot(x, z) < d.rot + 0.5) return 'ENTRÉE SOUS LE ROTOR EN ROTATION sans le signe du pilote : on n\'approche qu\'à l\'avant, dans le champ de vision du pilote, après son accord, en se baissant.'; }
  return null;
}
setInterval(function(){
  try { if (typeof view === 'undefined' || view !== 'walk' || !MI || TA.acc) return; var why = danger(); if (!why) return;
    TA.acc = 1; showCrash('ACCIDENT AU SOL [SIMULÉ] — ' + why + ' Règle : moteurs ou rotors en marche, personne ne s\'approche des zones de danger ; le feu anticollision (BEACON) allumé signifie « moteurs en marche ou sur le point de démarrer ».');
    setTimeout(function(){ TA.acc = 0; }, 8000);
  } catch (e) {}
}, 200);
window.__PS_DANGER__ = danger;

/* Atelier des systèmes : véhicule ou personne près d'un moteur au démarrage ou en marche → interdit, sinon accident */
setInterval(function(){
  try { var sa = window.SYSAT, root = document.getElementById('sysat'); if (!sa || !root || root.hidden) return; var st = sa.S; if (!st || !st.es || !st.act) return;
    var svg = root.querySelector('svg.ac'); if (!svg) return;
    for (var i = 0; i < st.es.length; i++) { if (!st.es[i]) continue; var r = svg.querySelector('[data-p="e' + (i + 1) + '"]'); if (!r) continue; var b = r.getBBox(), cx = b.x + b.width / 2, R = b.width * 1.6;
      for (var id in st.act) { var a = st.act[id]; if (!a || /^(cdb|opl|cc|pnc|pax)/.test(id)) continue;   // équipage et passagers à bord
        var dIn = Math.hypot(a.x - cx, a.y - b.y), behind = a.y > b.y + b.height && a.y < b.y + b.height * 7 && Math.abs(a.x - cx) < b.width * 1.2;
        if ((dIn < R && a.y < b.y + b.height * 0.4) || behind) {
          st.es[i] = 0; delete st.act[id];
          var m = root.querySelector('#ps-acc'); if (!m) { m = document.createElement('div'); m.id = 'ps-acc'; m.setAttribute('role', 'alert'); root.appendChild(m); }
          m.innerHTML = '<b>ACCIDENT AU SOL [SIMULÉ]</b><p>' + (a.l || id) + ' ' + (behind ? 'dans le souffle' : 'dans la zone d\'aspiration') + ' du moteur ' + (i + 1) + ' au démarrage ou en marche. Moteur coupé.</p>'
            + '<p>Règle : avant la mise en route, tout véhicule (GPU, tracteur, bus) et toute personne sont hors des zones de danger des moteurs ; le mécanicien reste à l\'avant, relié par l\'interphone, dans le champ de vision du commandant.</p><button type="button" onclick="this.parentNode.remove()">Compris</button>';
          return; } } }
  } catch (e) {}
}, 300);
var cssA = document.createElement('style');
cssA.textContent = '#ps-acc{position:absolute;left:50%;top:20%;transform:translateX(-50%);z-index:20;max-width:min(460px,92vw);background:#3b0d0d;border:2px solid #ff3b30;border-radius:12px;padding:12px 14px;color:#fff;font:14px/1.45 Inter,sans-serif;box-shadow:0 10px 40px #000}'
 + '#ps-acc b{font:700 18px "Barlow Condensed",sans-serif;letter-spacing:.06em;color:#ff8a80}#ps-acc button{background:#ff3b30;color:#fff;border:0;border-radius:8px;padding:6px 14px;font:700 14px "Barlow Condensed",sans-serif;cursor:pointer}';
document.head.appendChild(cssA);
})();`;

export function installTourExt(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!d || !w || typeof w.autoWalk !== 'function' || !w.DOCS) return false;
  if (w.__PS_TA__) return true;
  const s = d.createElement('script');
  s.textContent = TOUR_EXT;
  d.body.appendChild(s);
  return !!w.__PS_TA__;
}
