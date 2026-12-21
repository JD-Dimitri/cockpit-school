/** TENUE ET MÉTÉO (demande de l'auteur, 20/12/2026 11:36 : « le personnage doit réagir aux conditions météo ; même chose pour tous les
 * personnages »). Lit l'état météo déjà calculé par le moteur à la position de l'avion (SND.wxHere) : aucun second moteur météo.
 *  Dehors (userData.dehors : pilote de la visite à pied) :
 *   pluie : veste haute visibilité à bandes, capuche, tête rentrée, buste penché, pas plus rapide ; neige et froid (< 5 °C) : parka, capuche sous la
 *   neige, mains frottées à l'arrêt, buée, frissons sous 0 °C ; vent (> 20 kt) : buste penché, une main tient la capuche au-delà de 30 kt ;
 *   chaleur (> 28 °C, sec, de jour) : main en visière par moments ; nuit ou brouillard : gilet haute visibilité.
 *  En chemin (userData.trajet : aérogare, passerelle, allée avant de s'asseoir) : manteau s'il pleut, neige ou fait froid.
 *  À bord, en vol : le buste suit les secousses de la turbulence (WXR.turb).
 * Aucun nouveau modèle : même corps, vêtement changé dans le shader de humains.ts. Seuils [ESTIMÉ]. */
export const TENUE_EXT = String.raw`(function(){
if (window.__PS_TENUE__ || typeof THREE === 'undefined') return;
var T = THREE, TN = window.__PS_TENUE__ = { force: null, err: '', w: { rain: 0, snow: 0, wind: 0, gust: 0, temp: 15, night: 0, fog: 0, turb: 0 } }, t0 = 0;
function lire(){ var n = performance.now(); if (n - t0 < 500) return; t0 = n; try { var w = typeof SND !== 'undefined' && SND.wxHere ? SND.wxHere() : {}, o = TN.w; o.rain = w.snow > 0.05 && w.temp <= 1 ? 0 : (w.rain || 0); o.snow = w.snow || 0; o.wind = w.wind || 0; o.gust = Math.max(w.gust || 0, o.wind); o.temp = w.temp == null ? 15 : w.temp; o.hail = !!w.hail;
    o.night = typeof SKY !== 'undefined' && SKY.u && SKY.u.night ? SKY.u.night.value : 0; o.turb = typeof WXR !== 'undefined' && !S.onGround ? WXR.turb || 0 : 0; o.fog = 0; try { var m = metNear(S.lat, S.lon)[0]; if (m && m[0] < 70) { var v = m[1].vis; o.fog = (m[1].wx || []).some(function(x){ return /FG/.test(x); }) || (v > 0 && v < 1000) ? 1 : 0; } } catch (e) {} if (TN.force) Object.assign(o, TN.force); } catch (e) { TN.err = String(e); } }
/* tenue voulue : '' (chemise), gilet, pluie, froid, neige */
function tenue(w, dehors){ if (w.rain > 0.05 || w.hail) return 'pluie'; if (w.snow > 0.05) return 'neige'; if (w.temp < 5) return 'froid'; if (dehors && (w.night > 0.5 || w.fog)) return 'gilet'; return ''; }
TN.tenue = tenue;
var CIVIL = [0x2b3a55, 0x4a3f35, 0x1f2326, 0x5b2330, 0x3c4a3a, 0x6b6253, 0x7a2f1d];
function mettre(h, k){ if (h.tenue === k) return; var m = h.mat, U = h.obj.userData; if (!m || !m.userData.uCoat) return; if (!h.tenue0) h.tenue0 = { c: m.userData.cols[0].clone(), r: m.roughness }; h.tenue = k; var crew = !!U.crew, g = k === 'gilet';
  m.userData.uCoat.value = !k ? 0 : g ? 0.35 : k === 'pluie' ? 0.8 : 1; m.userData.uBand.value = k && crew ? 1 : 0;
  if (!k) m.userData.cols[0].copy(h.tenue0.c); else m.userData.cols[0].setHex(g || (crew && k === 'pluie') ? 0xc8d41a : crew ? 0x16233c : CIVIL[Math.floor((U.graine || 0) * 97) % CIVIL.length]); m.roughness = k === 'pluie' ? 0.35 : h.tenue0.r;
  (U.unis || []).forEach(function(o){ o.visible = !k; }); }
function capuche(h, on){ var U = h.obj.userData; if (!!h.capuche === !!on) return; var hd = h.tb || (h.tb = os(h)); if (!hd.Head) return; h.capuche = on; if (on && !h.hood) h.hood = faire(h); if (h.hood) { h.hood.visible = !!on; h.hood.children.forEach(function(o){ if (o.material) o.material.color.copy(h.mat.userData.cols[0]).multiplyScalar(0.92); }); } (U.cheveux || []).forEach(function(o){ o.visible = !on; }); }
function os(h){ var B = {}; h.obj.traverse(function(o){ if (o.isBone) B[o.name] = o; }); return B; }
/* capuche : coque ouverte devant le visage et col, posée sur l'os de la tête d'après la géométrie du squelette de repos (mesurée à la création) */
function faire(h){ var R = h.obj.userData.teteRepos; if (!R) return null; var g = new T.Group(), k = R.k, M = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, side: T.DoubleSide, emissive: 0x111111 });
  var s = new T.Mesh(new T.SphereGeometry(0.128, 26, 18, Math.PI / 2 + 0.82, Math.PI * 2 - 1.64, 0, Math.PI * 0.80), M); s.scale.set(0.92, 1.16, 1.08); s.position.set(0, 0.085, 0.008); g.add(s);
  var bord = new T.Mesh(new T.TorusGeometry(0.1, 0.009, 8, 30), M); bord.scale.set(0.83, 1.22, 1); bord.position.set(0, 0.09, 0.092); bord.rotation.x = -0.1; g.add(bord);
  var col = new T.Mesh(new T.CylinderGeometry(0.082, 0.112, 0.10, 22, 1, true), M); col.position.set(0, -0.052, -0.004); g.add(col);
  g.position.copy(R.p); g.quaternion.copy(R.q); g.scale.setScalar(k); h.tb.Head.add(g); return g; }
/* rotation ajoutée à un os sans cumul d'une image à l'autre (l'animation ne réécrit pas toujours un os immobile) */
var qa = new T.Quaternion(), qb = new T.Quaternion(), ax = new T.Vector3();
function tourner(b, axe, a){ if (!b) return; if (b.__o && b.quaternion.equals(b.__o)) b.quaternion.copy(b.__b); b.__b = b.quaternion.clone(); if (Math.abs(a) > 1e-4) { b.parent.getWorldQuaternion(qa); ax.copy(axe).applyQuaternion(qa.invert()).normalize(); b.quaternion.premultiply(qb.setFromAxisAngle(ax, a)); } b.__o = b.quaternion.clone(); b.updateMatrixWorld(true); }
TN.tourner = tourner;
var LAT = new T.Vector3(), V1 = new T.Vector3(), V2 = new T.Vector3();
function local(h, x, y, z){ return h.obj.localToWorld(new T.Vector3(x, y, z)); }
function versTete(h, sd, vis){ var p = h.tb.Head.getWorldPosition(new T.Vector3()); h.obj.worldToLocal(p); return vis ? local(h, p.x + sd * 0.07, p.y + 0.125, p.z + 0.15) : local(h, p.x + sd * 0.15, p.y + 0.06, p.z + 0.05); }
/* buée : petits nuages devant la bouche */
var BT = null; function bueeTex(){ if (BT) return BT; var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (BT = new T.CanvasTexture(c)); }
function buee(h, on){ if (!on) { if (h.buee) h.buee.visible = false; return; } if (!h.buee) { h.buee = new T.Sprite(new T.SpriteMaterial({ map: bueeTex(), transparent: true, depthWrite: false, opacity: 0 })); h.obj.add(h.buee); } h.buee.visible = true; var u = ((performance.now() + (h.obj.userData.graine || 0) * 4000) % 3600) / 1500, p = h.tb.Head.getWorldPosition(V1); h.obj.worldToLocal(p); if (u > 1) { h.buee.material.opacity = 0; return; } h.buee.position.set(p.x, p.y + 0.045 + u * 0.05, p.z + 0.15 + u * 0.22); h.buee.scale.setScalar(0.05 + u * 0.2); h.buee.material.opacity = 0.6 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.02)); }
/* appelé par humains.ts après l'animation, avant la résolution des contacts (corps.ts) */
TN.frame = function(h, dt){ try { if (h.obj.userData.tenueFixe) return; /* tenue de travail imposée (équipe de pont du porte-avions) */ lire(); var U = h.obj.userData, w = TN.w, assis = /^Sitting/.test(h.clip || '') || U.seatFloor != null, deh = !!U.dehors, B = h.tb || (h.tb = os(h)); if (!B.Head || !B.spine_01) return;
    var k = deh ? tenue(w, true) : U.trajet && !assis ? tenue(w, false) : ''; mettre(h, k); capuche(h, deh && (k === 'pluie' || k === 'neige'));
    var pl = 0, tete = 0, rou = 0, arret = !/Walk/.test(h.clip || ''), n = performance.now() / 1000, f = h.tm || (h.tm = { p: 0, t: 0, r: 0 });
    if (deh) { var v = Math.max(0, Math.min(1, (w.gust - 18) / 45)); pl = v * 0.34 + (k === 'pluie' ? 0.07 + 0.05 * Math.min(1.5, w.rain) : k === 'neige' ? 0.08 : 0) + v * 0.05 * Math.sin(n * 1.7) * Math.sin(n * 0.53); tete = k === 'pluie' || k === 'neige' ? 0.16 : v * 0.12; if (h.regard) tete *= 0.2; if (w.temp < 0) pl += 0.006 * Math.sin(n * 48); }
    else if (w.turb > 0.1) { pl = w.turb * 0.07 * Math.sin(n * 5.1 + (U.graine || 0) * 9) * Math.sin(n * 1.9); rou = w.turb * 0.08 * Math.sin(n * 4.3 + (U.graine || 0) * 5) * Math.sin(n * 1.3); tete = -pl * 0.5; }
    var e = 1 - Math.exp(-4 * Math.min(0.2, dt || 0.03)); f.p += (pl - f.p) * e; f.t += (tete - f.t) * e; f.r += (rou - f.r) * e; h.penche = f.p;
    var actif = Math.abs(f.p) + Math.abs(f.t) + Math.abs(f.r) > 0.0015 || h.regard || f.on; if (actif) { f.on = Math.abs(f.p) + Math.abs(f.t) + Math.abs(f.r) > 0.0015 || !!h.regard; h.obj.updateMatrixWorld(true); LAT.set(1, 0, 0).transformDirection(h.obj.matrixWorld); tourner(B.spine_01, LAT, f.p * 0.5); if (f.r || h.tr) { V2.set(0, 0, 1).transformDirection(h.obj.matrixWorld); tourner(B.spine_02, V2, f.r); h.tr = f.r; } else tourner(B.spine_02, LAT, f.p * 0.5);
      var leve = 0; if (h.regard) { var q = B.Head.getWorldPosition(V1), dx = h.regard.x - q.x, dy = h.regard.y - q.y, dz = h.regard.z - q.z; leve = Math.max(-0.5, Math.min(0.75, Math.atan2(dy, Math.max(0.5, Math.hypot(dx, dz))))); } h.lv = (h.lv || 0) + (leve - (h.lv || 0)) * e; tourner(B.neck_01, LAT, (f.t - f.p * 0.6 - h.lv) * 0.5); tourner(B.Head, LAT, (f.t - f.p * 0.4 - h.lv) * 0.5); }
    /* bras : seulement à l'arrêt, dehors, et si aucun autre geste n'est demandé */
    var g = ''; if (deh && arret && h.clip !== 'Interact') { if (h.capuche && w.gust > 30) g = 'tenir'; else if ((k === 'froid' || k === 'neige') && Math.floor(n / 9) % 2) g = 'frotter'; else if (w.temp > 28 && !k && w.night < 0.3 && Math.floor(n / 6) % 3 === 0) g = 'visiere'; }
    if (!g) { if (h.targets && h.targets.meteo) h.targets = null; } else if (!h.targets || h.targets.meteo) { if (!h.targets || h.targets.meteo !== g) h.targets = { meteo: g, arm_l: null, arm_r: null }; var c = h.targets; if (g === 'tenir') c.arm_r = function(x){ return versTete(x, -1, 0); }; else if (g === 'visiere') c.arm_r = function(x){ return versTete(x, -1, 1); }; else [['arm_l', 1], ['arm_r', -1]].forEach(function(s){ c[s[0]] = function(x){ var p = x.tb.spine_02.getWorldPosition(new T.Vector3()); x.obj.worldToLocal(p); var o = Math.sin(performance.now() / 130) * 0.02 * s[1]; return local(x, s[1] * 0.045, p.y + 0.02 + o, p.z + 0.27 - o); }; }); }
    h.reaction = g; buee(h, deh && w.temp < 7);
  } catch (e) { TN.err = String(e && e.stack || e); } };
})();`;
