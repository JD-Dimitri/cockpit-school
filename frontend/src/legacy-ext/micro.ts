/** Micro-détails et air chaud — demande de l'auteur du 16/12/2026 14:03 (« apparence réaliste la plus haute… zoom sur une tête de
 *  personnage → on voit un pou accroché à son cheveu ; zoom sur la peau → on voit un pore ; zoom sur un mur d'aéroport → une fourmi
 *  qui marche ou une goutte d'eau qui ruisselle (pluie) ; voir l'air chaud (phénomène optique déformant l'image). CONSIGNE À INTÉGRER
 *  DANS TOUS LES PARCOURS »).
 *
 *  1. LOUPE (bouton « 🔍 Loupe » de la barre, toutes vues, tous parcours) : on touche un point de la scène ; la caméra s'en approche
 *     comme un objectif macro (de 3 m à 3 mm), glisser = tourner autour du point, molette / pincement / curseur = distance.
 *  2. Micro-détails, créés seulement autour du point examiné (pas de coût ailleurs) :
 *     - peau : pores, plis fins et duvet ; vêtements : trame du tissu ; cheveux : mèches (selon la couleur réellement vue au point) ;
 *     - personnages : environ un sur quatre porte un pou (≈ 2,5 mm) agrippé à un cheveu, avec une lente — attaché à l'os de la tête,
 *       il suit les mouvements ; invisible sans la loupe, comme en vrai ;
 *     - murs, sol, bâtiments : grain du matériau, fourmis qui marchent (pattes en tripode) ; sous la pluie, gouttes qui ruissellent
 *       sur les surfaces verticales en laissant une traînée humide, ondes d'impact sur les surfaces horizontales ;
 *     - carlingue d'un aéronef : rivets et micro-rayures de peinture ; gouttes si pluie (pas de fourmis en vol).
 *  3. Air chaud : derrière chaque moteur en marche (réacteurs, turbines, échappements de moteurs à pistons) l'image est déformée
 *     par un panache invisible qui réfracte ce qui est derrière (copie de l'image rendue, décalée par un bruit animé) ; au sol par
 *     temps ensoleillé, mirage léger au ras de la piste. Positions des tuyères : [ESTIMÉ] d'après les points du tour avion.
 *  Tout est procédural (aucun nouveau modèle). */
export const MICRO_EXT = String.raw`(function(){
if (window.__PS_LOUPE__ || typeof THREE === 'undefined' || typeof scene === 'undefined' || typeof placeCamera !== 'function') return;
var T = THREE, LP = window.__PS_LOUPE__ = { on: false, hit: null, d: 0.6, az: 0, el: 0, err: '', lice: 0, haze: 0 };
function err(e){ LP.err = String(e && e.message || e); }
function cnv(w, h, f){ var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
function rnd(s){ var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

/* ================= textures de détail (canvas, une fois) ================= */
var TX = {};
function soft(g, w, h){ var gr = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
function texSkin(){ return TX.skin || (TX.skin = cnv(512, 512, function(g, w, h){ g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (var i = 0; i < 2600; i++) { var x = rnd(i) * w, y = rnd(i + 9) * h; g.fillStyle = 'rgba(120,80,70,' + (0.04 + rnd(i + 3) * 0.06) + ')'; g.fillRect(x, y, 2, 2); }   /* grain */
  g.strokeStyle = 'rgba(110,70,60,0.18)'; g.lineWidth = 0.8; for (var l = 0; l < 70; l++) { var a = rnd(l + 50) * Math.PI, x0 = rnd(l + 51) * w, y0 = rnd(l + 52) * h, L = 30 + rnd(l + 53) * 90; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); g.stroke(); }   /* plis */
  for (var p = 0; p < 420; p++) { var px = rnd(p + 200) * w, py = rnd(p + 201) * h, r = 1.6 + rnd(p + 202) * 2.4, gr = g.createRadialGradient(px, py, 0, px, py, r * 1.8); gr.addColorStop(0, 'rgba(60,30,25,0.75)'); gr.addColorStop(0.5, 'rgba(90,50,40,0.35)'); gr.addColorStop(1, 'rgba(90,50,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(px, py, r * 1.8, 0, 7); g.fill();   /* pores */
    if (rnd(p + 203) < 0.35) { g.strokeStyle = 'rgba(70,45,35,0.55)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(px, py); var ha = rnd(p + 204) * 0.6 + 0.4; g.quadraticCurveTo(px + 8, py + 4, px + 18 * Math.cos(ha), py + 18 * Math.sin(ha)); g.stroke(); } }   /* duvet */
  soft(g, w, h); })); }
function texFabric(){ return TX.fab || (TX.fab = cnv(512, 512, function(g, w, h){ g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); var s = 9;
  for (var y = 0; y < h; y += s) for (var x = 0; x < w; x += s) { var o = ((x / s + y / s) & 1); g.fillStyle = o ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.25)'; g.fillRect(x + 1, y + (o ? 0 : 1), s - 2, s - 1); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, y, 1, s); }
  g.strokeStyle = 'rgba(255,255,255,0.35)'; for (var f = 0; f < 60; f++) { var a = rnd(f + 7) * 6.3, x0 = rnd(f + 8) * w, y0 = rnd(f + 9) * h; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + 9, y0 - 6, x0 + 14 * Math.cos(a), y0 + 14 * Math.sin(a), x0 + 22 * Math.cos(a), y0 + 22 * Math.sin(a)); g.stroke(); }   /* fibres qui dépassent */
  soft(g, w, h); })); }
function texHair(){ return TX.hair || (TX.hair = cnv(512, 512, function(g, w, h){ g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (var i = 0; i < 900; i++) { var x = rnd(i + 3) * w, b = 0.2 + rnd(i + 4) * 0.5; g.strokeStyle = 'rgba(' + (rnd(i) < 0.5 ? '0,0,0,' : '255,255,255,') + (0.1 + rnd(i + 5) * 0.3) + ')'; g.lineWidth = 0.8 + rnd(i + 6) * 1.4; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 20 * b, h * 0.3, x - 25 * b, h * 0.7, x + 10 * b, h); g.stroke(); }
  soft(g, w, h); })); }
function texGrain(kind){ var k = 'g' + kind; return TX[k] || (TX[k] = cnv(512, 512, function(g, w, h){ g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  if (kind === 'metal') { g.strokeStyle = 'rgba(0,0,0,0.25)'; for (var r = 0; r < 6; r++) { g.beginPath(); g.moveTo(0, 60 + r * 80); g.lineTo(w, 60 + r * 80); g.stroke(); for (var q = 0; q < 12; q++) { var cx = 20 + q * 42, cy = 60 + r * 80, gr = g.createRadialGradient(cx - 2, cy - 2, 0, cx, cy, 6); gr.addColorStop(0, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill(); } }   /* rivets */
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 0.6; for (var s = 0; s < 40; s++) { var x0 = rnd(s) * w, y0 = rnd(s + 1) * h; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 40 * (rnd(s + 2) - 0.5), y0 + 8 * (rnd(s + 3) - 0.5)); g.stroke(); } }   /* micro-rayures */
  else { for (var i = 0; i < 9000; i++) { var x = rnd(i + 11) * w, y = rnd(i + 12) * h, v = rnd(i + 13); g.fillStyle = v < 0.5 ? 'rgba(0,0,0,' + (0.08 + v * 0.3) + ')' : 'rgba(255,255,255,' + ((v - 0.5) * 0.4) + ')'; var z = 1 + rnd(i + 14) * 3; g.fillRect(x, y, z, z); }
    for (var c = 0; c < 140; c++) { var cx2 = rnd(c + 900) * w, cy2 = rnd(c + 901) * h, rr = 2 + rnd(c + 902) * 6; g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(cx2, cy2, rr, 0, 7); g.fill(); }   /* bulles et pores du béton */
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1; for (var f = 0; f < 6; f++) { var a = rnd(f + 70) * 6.3, x1 = rnd(f + 71) * w, y1 = rnd(f + 72) * h; g.beginPath(); g.moveTo(x1, y1); for (var t = 0; t < 8; t++) { a += (rnd(f * 9 + t) - 0.5) * 0.9; x1 += Math.cos(a) * 18; y1 += Math.sin(a) * 18; g.lineTo(x1, y1); } g.stroke(); } }   /* fissures fines */
  soft(g, w, h); })); }

/* ================= pou (Pediculus humanus capitis) ≈ 2,5 mm, et lente ================= */
function louse(){ var g = new T.Group(), mm = 0.001, body = new T.MeshStandardMaterial({ color: 0xb59a78, roughness: 0.45, metalness: 0, transparent: true, opacity: 0.93 }), dark = new T.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.5 }), leg = new T.MeshStandardMaterial({ color: 0x9c8462, roughness: 0.6 });
  var ab = new T.Mesh(new T.SphereGeometry(1, 16, 12), body); ab.scale.set(0.62 * mm, 0.32 * mm, 1.2 * mm); ab.position.z = -0.55 * mm; g.add(ab);
  var gut = new T.Mesh(new T.SphereGeometry(1, 10, 8), dark); gut.scale.set(0.3 * mm, 0.2 * mm, 0.6 * mm); gut.position.set(0, 0.06 * mm, -0.5 * mm); g.add(gut);   /* repas de sang visible par transparence */
  var th = new T.Mesh(new T.SphereGeometry(1, 12, 10), body); th.scale.set(0.42 * mm, 0.26 * mm, 0.45 * mm); th.position.z = 0.45 * mm; g.add(th);
  var hd = new T.Mesh(new T.SphereGeometry(1, 12, 10), body); hd.scale.set(0.25 * mm, 0.2 * mm, 0.32 * mm); hd.position.z = 0.98 * mm; g.add(hd);
  [-1, 1].forEach(function(s){ var an = new T.Mesh(new T.CylinderGeometry(0.03 * mm, 0.04 * mm, 0.6 * mm, 5), leg); an.position.set(s * 0.18 * mm, 0.05 * mm, 1.3 * mm); an.rotation.set(Math.PI / 2 - 0.3, 0, s * 0.5); g.add(an);
    for (var i = 0; i < 3; i++) { var lg = new T.Group(), a = new T.Mesh(new T.CylinderGeometry(0.05 * mm, 0.06 * mm, 0.55 * mm, 5), leg), b = new T.Mesh(new T.CylinderGeometry(0.04 * mm, 0.05 * mm, 0.5 * mm, 5), leg), cl = new T.Mesh(new T.TorusGeometry(0.09 * mm, 0.03 * mm, 4, 8, Math.PI * 1.3), dark);
      a.rotation.z = s * 1.1; a.position.set(s * 0.25 * mm, -0.05 * mm, 0); b.position.set(s * 0.5 * mm, -0.25 * mm, 0.1 * mm); b.rotation.z = s * 0.2; cl.position.set(s * 0.52 * mm, -0.5 * mm, 0.1 * mm); cl.rotation.y = Math.PI / 2;   /* griffe en crochet qui serre le cheveu */
      lg.add(a); lg.add(b); lg.add(cl); lg.position.set(0, 0, (0.65 - i * 0.28) * mm); lg.rotation.y = s * (i - 1) * 0.35; g.add(lg); } });
  return g; }
function strand(col, len){ var m = new T.Mesh(new T.CylinderGeometry(0.00004, 0.00004, len, 5), new T.MeshStandardMaterial({ color: col, roughness: 0.4 })); return m; }
function nit(){ var m = new T.Mesh(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ color: 0xe8e0c8, roughness: 0.3, transparent: true, opacity: 0.85 })); m.scale.set(0.00028, 0.00028, 0.0004); return m; }
function addLouse(h, seed){ try { var obj = h.obj, head = null; obj.traverse(function(o){ if (!head && o.isBone && /head/i.test(o.name) && !/top|end|neck/i.test(o.name)) head = o; });
    if (!head) return; obj.updateMatrixWorld(true); var hp = new T.Vector3(); head.getWorldPosition(hp);
    /* point d'accroche : surface réelle des cheveux (ou du cuir chevelu), trouvée par un rayon lancé vers le sommet arrière du crâne */
    var pt = null, dir0 = new T.Vector3(0.25 * (rnd(seed) - 0.5), 1, -0.55).normalize(), rc = new T.Raycaster(hp.clone().add(dir0.clone().multiplyScalar(0.5)), dir0.clone().negate(), 0, 0.6), ms = [];
    obj.traverse(function(o){ if (o.isMesh && !/eye|teeth|tongue|brow/i.test(o.name || '')) ms.push(o); });
    var hs0 = []; var HS = headSphere(h); if (HS) pt = HS.c.clone().add(dir0.clone().multiplyScalar(HS.r + 0.004)); hp = HS ? HS.c.clone() : hp;   /* cuir chevelu ≈ sphère de 10,5 cm ; le pou à 4 mm au-dessus, dans les cheveux */
    if (!pt) pt = hp.clone().add(dir0.clone().multiplyScalar(0.13 * obj.scale.y));
    h.louseDbg = [pt.toArray(), hp.toArray(), hs0.length ? hs0[0].object.name : 'calcul'];
    var g = new T.Group(); head.add(g); var hq = new T.Quaternion(), hs = new T.Vector3(); head.getWorldQuaternion(hq); head.getWorldScale(hs);
    g.position.copy(head.worldToLocal(pt.clone())); g.quaternion.copy(hq.invert()); g.scale.set(1 / hs.x, 1 / hs.y, 1 / hs.z);
    var dir = pt.clone().sub(hp).normalize(), up = new T.Vector3(0, 1, 0);   /* le cheveu part du cuir chevelu vers l'extérieur ; le pou s'y agrippe, tête vers la racine */
    var st = strand(h.hairCol || 0x2b1d14, 0.035); st.quaternion.setFromUnitVectors(up, dir); st.position.copy(dir.clone().multiplyScalar(0.012)); g.add(st);
    var L = louse(); L.position.copy(dir.clone().multiplyScalar(0.006)); L.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir.clone().negate()); L.rotateZ(rnd(seed) * 6.28); L.translateY(0.0005); g.add(L);
    var n = nit(); n.position.copy(dir.clone().multiplyScalar(0.003)); n.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir); n.translateY(0.0002); g.add(n);
    g.userData.louse = L; h.louse = g; LP.lice++; } catch (e) { err(e); } }
(function hookHumans(){ var H = window.__PS_HUMAN__; if (!H || !H.make) return setTimeout(hookHumans, 800); if (H.__micro) return; H.__micro = 1; var mk = H.make;
  H.make = function(o){ var h = mk.apply(this, arguments); try { if (h) { var s = o && o.seed != null ? o.seed : Math.random(); if (rnd(s * 991 + 7) < 0.25 || (o && o.louse)) addLouse(h, s * 1000); } } catch (e) { err(e); } return h; }; })();

/* ================= fourmis ================= */
function ant(){ var g = new T.Group(), k = new T.MeshStandardMaterial({ color: 0x120c08, roughness: 0.35, metalness: 0.1 }), mm = 0.001;
  [[0, 1.1, 0.5], [0, 0, 0.45], [0, -1.35, 0.75]].forEach(function(p, i){ var s = new T.Mesh(new T.SphereGeometry(1, 10, 8), k); s.scale.set(p[2] * mm * (i === 2 ? 0.95 : 0.8), p[2] * mm * 0.75, p[2] * mm * (i === 1 ? 1.5 : 1.1)); s.position.set(0, 0.35 * mm, p[1] * mm); g.add(s); });
  g.userData.legs = []; for (var i = 0; i < 6; i++) { var s2 = i < 3 ? -1 : 1, j = i % 3, lg = new T.Mesh(new T.CylinderGeometry(0.05 * mm, 0.06 * mm, 2.2 * mm, 4), k); lg.geometry.translate(0, -1.1 * mm, 0); lg.position.set(s2 * 0.25 * mm, 0.4 * mm, (0.4 - j * 0.45) * mm); lg.rotation.set(0, 0, s2 * -1.2); g.add(lg); g.userData.legs.push([lg, s2, j]); }
  [-1, 1].forEach(function(s){ var a = new T.Mesh(new T.CylinderGeometry(0.03 * mm, 0.03 * mm, 1.8 * mm, 4), k); a.geometry.translate(0, 0.9 * mm, 0); a.position.set(s * 0.15 * mm, 0.5 * mm, 1.5 * mm); a.rotation.set(1.1, 0, s * 0.5); g.add(a); });
  return g; }

/* ================= scène de micro-détails autour du point examiné ================= */
var MS = { g: null, ants: [], drops: [], trails: [], rip: [], t: 0 };
function clearMS(){ if (MS.g) { MS.g.parent && MS.g.parent.remove(MS.g); MS.g.traverse(function(o){ if (o.geometry) o.geometry.dispose(); }); } MS.g = null; MS.ants = []; MS.drops = []; MS.trails = []; MS.rip = []; }
function humanOf(o){ while (o) { if (o.userData && o.userData.psHuman) return o.userData.psHuman; o = o.parent; } return null; }
function isModel(o){ while (o) { if (typeof MODEL !== 'undefined' && o === MODEL) return true; o = o.parent; } return false; }
function rain(){ if (LP.rain != null) return LP.rain; try { return (window.__PS_WX3D__ && window.__PS_WX3D__.rain) || 0; } catch (e) { return 0; } }
function classify(rgb){ var r = rgb[0], g = rgb[1], b = rgb[2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); var sk = r > g && g >= b * 0.85 && r - b > 18 && r - b < 150 && mx > 45 && (mx - mn) / Math.max(1, mx) < 0.62; return sk ? 'skin' : 'other'; }
function build(hit, par, nW){ clearMS(); var g = MS.g = new T.Group(); par.add(g); par.updateMatrixWorld(true); var inv = new T.Matrix4().copy(par.matrixWorld).invert();
  var pq = par.getWorldQuaternion(new T.Quaternion()); g.position.copy(hit.point.clone().applyMatrix4(inv)); g.quaternion.copy(pq.clone().invert()).multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), nW));
  var ws = new T.Vector3(); par.getWorldScale(ws); g.scale.set(1 / ws.x, 1 / ws.y, 1 / ws.z);   /* repère local : z = normale (vers l'observateur), unités en mètres */   /* repère local : z = normale, échelle du monde (m) */
  var H = hit.human || humanOf(hit.object), onAc = !H && isModel(hit.object), kind = LP.kind = hit.kind || (H ? (classify(LP.rgb) === 'skin' ? 'skin' : 'fabric') : onAc ? 'metal' : 'grain');
  var tex = kind === 'skin' ? texSkin() : kind === 'fabric' ? texFabric() : kind === 'hair' ? texHair() : texGrain(kind === 'metal' ? 'metal' : 'concrete');
  var size = kind === 'skin' ? 0.03 : kind === 'fabric' ? 0.04 : kind === 'hair' ? 0.03 : 0.12;   /* peau : 3 cm de côté (≈ 420 pores) */
  var col = new T.Color(LP.rgb[0] / 255, LP.rgb[1] / 255, LP.rgb[2] / 255);
  var dm = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: tex, color: col, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  dm.position.z = 0.0002; g.add(dm); var dm2 = new T.Mesh(new T.PlaneGeometry(size * 4, size * 4), dm.material.clone()); dm2.material.map = tex; dm2.position.z = 0.00015; dm2.material.opacity = 0.5; g.add(dm2);
  var spr = 0.012; MS.R = spr;
  if (!H && !(onAc && typeof S !== 'undefined' && !S.onGround)) { var na = onAc ? 1 : 4; for (var i = 0; i < na; i++) { var a = ant(); a.userData.p = new T.Vector2((rnd(i + MS.t + 1) - 0.5) * spr, (rnd(i + 5 + MS.t) - 0.5) * spr); a.userData.h = rnd(i + 2) * 6.28; a.userData.ph = rnd(i) * 6; a.userData.sp = 0.012 + rnd(i + 3) * 0.01; g.add(a); MS.ants.push(a); } }
  var gl = new T.Vector3(0, -1, 0).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()).invert());   /* gravité dans le repère local */
  MS.grav = new T.Vector2(gl.x, gl.y); MS.vert = MS.grav.length() > 0.5;
  /* surfaces du décor (géométrie en grandes coordonnées, précision limitée sur la carte graphique) : les micro-détails sont dessinés
     par-dessus la surface examinée, sans test de profondeur, pour ne pas disparaître dans le « bruit » de la surface ; personnages : test normal */
  if (!H) { g.traverse(function(o){ if (o.material) { o.material.depthTest = false; o.renderOrder = 30; } }); MS.ants.forEach(function(a){ a.traverse(function(o){ if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.renderOrder = 34; } }); }); }   /* fourmis dessinées après le grain */ MS.noDepth = !H; }
function wrapA(a){ while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
function nd(o){ if (!MS.noDepth) return; o.traverse(function(q){ if (q.material) { q.material.depthTest = false; q.renderOrder = q === o ? 32 : 33; } }); if (o.material) { o.material.depthTest = false; o.renderOrder = 32; } }
function dropMesh(r){ var g = new T.Group(), m = new T.Mesh(new T.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhongMaterial({ color: 0xbcd0dc, specular: 0xffffff, shininess: 160, transparent: true, opacity: 0.28 })); m.rotation.x = Math.PI / 2; m.scale.z = 0.5; g.add(m);
  var hl = new T.Mesh(new T.SphereGeometry(r * 0.22, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })); hl.position.set(-r * 0.35, r * 0.35, r * 0.42); g.add(hl);   /* reflet du ciel */
  var rim = new T.Mesh(new T.RingGeometry(r * 0.85, r, 20), new T.MeshBasicMaterial({ color: 0x223040, transparent: true, opacity: 0.35 })); rim.position.z = 0.00005; g.add(rim);   /* bord sombre (réfraction) */
  g.material = m.material; g.userData.r = r; return g; }
function tickMS(dt){ if (!MS.g) return; MS.t += dt; MS.R = Math.max(0.006, Math.min(0.05, LP.d * 0.28));   /* zone de vie adaptée au champ de la loupe */
  MS.ants.forEach(function(a){ var u = a.userData; u.h += (Math.sin(MS.t * 1.7 + u.ph) * 0.9 + (Math.random() - 0.5) * 2) * dt; var v = u.sp * (0.6 + 0.4 * Math.abs(Math.sin(MS.t * 0.6 + u.ph)));
    u.p.x += Math.sin(u.h) * v * dt; u.p.y -= Math.cos(u.h) * v * dt; if (u.p.length() > MS.R) { var back = Math.atan2(-u.p.x, u.p.y); u.h += (wrapA(back - u.h)) * Math.min(1, dt * 4); }   /* revient vers le centre */
    a.position.set(u.p.x, u.p.y, 0.0003); a.quaternion.setFromAxisAngle(new T.Vector3(0, 0, 1), u.h); a.rotateX(Math.PI / 2);   /* dos selon la normale, tête vers la marche */
    u.legs.forEach(function(L){ var phase = (L[2] % 2 === (L[1] > 0 ? 1 : 0)) ? 0 : Math.PI; L[0].rotation.x = Math.sin(MS.t * 22 + phase) * 0.45; }); });   /* marche en tripode */
  var rr = rain(); if (rr > 0.05) {
    if (MS.vert) { if (Math.random() < rr * 2.2 * dt && MS.drops.length < 10) { var d = dropMesh(0.0012 + Math.random() * 0.0018); var gn = MS.grav.clone().normalize(), pp = new T.Vector2(-gn.y, gn.x); d.userData = { p: pp.multiplyScalar((Math.random() - 0.5) * MS.R * 1.4).sub(gn.clone().multiplyScalar(MS.R * 0.9)), v: 0, hold: Math.random() * 0.6, w: 0 };   /* apparaît en haut de la zone, glisse vers le bas */ nd(d); MS.g.add(d); MS.drops.push(d); }
      MS.drops.forEach(function(d){ var u = d.userData; u.hold -= dt; if (u.hold > 0) return; u.v = Math.min(MS.R * 0.5, u.v + MS.R * 0.4 * dt); if (Math.random() < 0.6 * dt) u.hold = 0.2 + Math.random() * 0.7;   /* glisse par à-coups (adhérence) */
        var prev = u.last || u.p.clone(); u.p.add(MS.grav.clone().normalize().multiplyScalar(u.v * dt)).add(new T.Vector2((Math.random() - 0.5) * 0.002, 0)); d.position.set(u.p.x, u.p.y, 0.0004);
        if (prev.distanceTo(u.p) < 0.0006) { u.last = prev; return; } u.last = u.p.clone(); if (MS.trails.length > 120) { var o0 = MS.trails.shift(); MS.g.remove(o0); o0.geometry.dispose(); }
        var tr = new T.Mesh(new T.PlaneGeometry((d.userData.r || 0.0015) * 1.3, Math.max(0.0005, prev.distanceTo(u.p)) + 0.0004), new T.MeshBasicMaterial({ color: 0x1a2630, transparent: true, opacity: 0.12, depthWrite: false })); tr.position.set((prev.x + u.p.x) / 2, (prev.y + u.p.y) / 2, 0.00025); tr.rotation.z = Math.atan2(u.p.x - prev.x, -(u.p.y - prev.y)); tr.userData.t = 0; nd(tr); MS.g.add(tr); MS.trails.push(tr); });   /* traînée humide */
      MS.drops = MS.drops.filter(function(d){ if (d.userData.p.length() > (MS.R || 0.04) * 1.2) { MS.g.remove(d); return false; } return true; }); }
    else if (Math.random() < rr * 14 * dt) { var rp = new T.Mesh(new T.RingGeometry(0.001, 0.0016, 24), new T.MeshBasicMaterial({ color: 0xcfe0ea, transparent: true, opacity: 0.6, depthWrite: false })); rp.position.set((Math.random() - 0.5) * (MS.R || 0.04), (Math.random() - 0.5) * (MS.R || 0.04), 0.0003); rp.userData.t = 0; nd(rp); MS.g.add(rp); MS.rip.push(rp); } }   /* impacts : ondes */
  MS.rip = MS.rip.filter(function(r){ r.userData.t += dt; var s = 1 + r.userData.t * 14; r.scale.set(s, s, 1); r.material.opacity = Math.max(0, 0.6 - r.userData.t * 0.8); if (r.material.opacity <= 0) { MS.g.remove(r); return false; } return true; });
  MS.trails = MS.trails.filter(function(t){ t.userData.t += dt; t.material.opacity = Math.max(0, 0.12 - t.userData.t * 0.008); if (t.material.opacity <= 0) { MS.g.remove(t); t.geometry.dispose(); return false; } return true; }); }

/* ================= loupe : caméra macro ================= */
var ray = new T.Raycaster(), N0 = { near: camera.near, far: camera.far };
function pick(cx, cy){ var r = renderer.domElement.getBoundingClientRect(), v = new T.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(v, camera);
  var hs = ray.intersectObjects(scene.children, true).filter(function(h){ var o = h.object; if (!o.isMesh || o.userData.haze || (MS.g && isIn(o, MS.g))) return false; var p = o; while (p) { if (p.visible === false) return false; p = p.parent; } var m = o.material; return !(m && (m.opacity === 0 || (m.transparent && m.opacity < 0.2))); });
  return hs[0] || null; }
function isIn(o, g){ while (o) { if (o === g) return true; o = o.parent; } return false; }
function readRGB(cx, cy){ try { var gl = renderer.getContext(), r = renderer.domElement.getBoundingClientRect(), dpr = renderer.domElement.width / r.width, px = new Uint8Array(4);
    renderer.render(scene, camera); gl.readPixels(Math.round((cx - r.left) * dpr), Math.round((r.bottom - cy) * dpr), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [px[0], px[1], px[2]]; } catch (e) { return [150, 150, 150]; } }
/* personnages : le lancer de rayon sur un maillage animé (os) n'est pas fiable ; on utilise des volumes simples portés par les os */
var BR = [[/head/i, 0.105, 0.08], [/neck/i, 0.06, 0], [/upperchest|chest|spine/i, 0.15, 0], [/hips|pelvis/i, 0.15, 0], [/upperarm|arm(?!.*fore)/i, 0.055, 0], [/forearm|lowerarm/i, 0.045, 0], [/hand|palm/i, 0.05, 0], [/thigh|upleg|upperleg/i, 0.085, 0], [/calf|shin|lowerleg|leg/i, 0.06, 0], [/foot|toe/i, 0.05, 0]];
function headSphere(h){ var hd = null; h.obj.traverse(function(o){ if (!hd && o.isBone && /head/i.test(o.name) && !/top|end/i.test(o.name)) hd = o; }); if (!hd) return null; var c = hd.getWorldPosition(new T.Vector3()); c.y += 0.08 * h.obj.scale.y; return { bone: hd, c: c, r: 0.105 * h.obj.scale.y }; }
function humanPick(rc){ var HH = window.__PS_HUMAN__, best = null; if (!HH || !HH.H || !HH.H.mix) return null; var sp = new T.Sphere(), out = new T.Vector3();
  HH.H.mix.forEach(function(h){ var o = h.obj, vis = !!o.parent; for (var q = o; q && vis; q = q.parent) if (q.visible === false) vis = false; if (!vis) return;
    o.traverse(function(b){ if (!b.isBone) return; var R = null; for (var i = 0; i < BR.length; i++) if (BR[i][0].test(b.name) && !/end|top/i.test(b.name)) { R = BR[i]; break; } if (!R) return;
      var c = b.getWorldPosition(new T.Vector3()); c.y += R[2] * o.scale.y; sp.set(c, R[1] * o.scale.y); if (!rc.ray.intersectSphere(sp, out)) return; var d = out.distanceTo(rc.ray.origin);
      if (!best || d < best.distance) best = { point: out.clone(), distance: d, bone: b, human: h, head: R[0].source === 'head', n: out.clone().sub(c).normalize(), c: c }; }); });
  return best; }
function choose(cx, cy){ var h = pick(cx, cy), hm = humanPick(ray); if (hm && (!h || hm.distance < h.distance + 0.05)) return chooseHuman(cx, cy, hm); if (!h) { msg('Rien à cet endroit : touchez un personnage, un mur, le sol ou l\'appareil'); return; }
  LP.rgb = readRGB(cx, cy); var cam = camera.position.clone(), n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new T.Vector3(0, 1, 0); if (n.dot(cam.clone().sub(h.point)) < 0) n.negate();
  var par = h.object, Hm = humanOf(h.object); if (Hm) { var bd = 1e9, bw = new T.Vector3(); Hm.obj.traverse(function(o){ if (!o.isBone) return; o.getWorldPosition(bw); var d = bw.distanceTo(h.point); if (d < bd) { bd = d; par = o; } }); }   /* sur un personnage : rattaché à l'os le plus proche, suit ses mouvements */
  par.updateMatrixWorld(true); var iv = new T.Matrix4().copy(par.matrixWorld).invert(), iq = par.getWorldQuaternion(new T.Quaternion()).invert();
  LP.hit = { obj: par, pl: h.point.clone().applyMatrix4(iv), nl: n.clone().applyQuaternion(iq) };
  LP.d = Math.min(0.6, Math.max(0.05, h.distance * 0.25)); LP.az = 0; LP.el = 0; build(h, par, n); upd(); msg(label()); }
function chooseHuman(cx, cy, hm){ LP.rgb = readRGB(cx, cy); var par = hm.bone, sk = classify(LP.rgb) === 'skin'; LP.kind = sk ? 'skin' : hm.head && hm.n.y > -0.1 && (hm.n.y > 0.35 || hm.n.dot(new T.Vector3(0, 0, 1).applyQuaternion(hm.human.obj.getWorldQuaternion(new T.Quaternion()))) < 0.2) ? 'hair' : 'fabric';
  par.updateMatrixWorld(true); var iv = new T.Matrix4().copy(par.matrixWorld).invert(), iq = par.getWorldQuaternion(new T.Quaternion()).invert();
  LP.hit = { obj: par, pl: hm.point.clone().applyMatrix4(iv), nl: hm.n.clone().applyQuaternion(iq) }; LP.d = Math.min(0.4, Math.max(0.05, hm.distance * 0.25)); LP.az = 0; LP.el = 0;
  build({ point: hm.point, object: par, human: hm.human, kind: LP.kind }, par, hm.n); upd(); msg(label() + (hm.human.louse && LP.kind === 'hair' ? '' : '')); }
function label(){ return { skin: 'Peau : pores, plis, duvet', fabric: 'Tissu : trame et fibres', hair: 'Cheveux : mèches (cherchez le pou !)', metal: 'Carlingue : rivets, micro-rayures', grain: 'Matériau : grain, fissures' + (rain() > 0.05 ? ', gouttes de pluie' : '') + ', fourmis' }[LP.kind] || ''; }
function frame(){ if (!LP.on || !LP.hit) return; var o = LP.hit.obj; if (!o.parent) { exit(); return; } o.updateMatrixWorld(true);
  var P = LP.hit.pl.clone().applyMatrix4(o.matrixWorld), n = LP.hit.nl.clone().applyQuaternion(o.getWorldQuaternion(new T.Quaternion())).normalize();
  var up = Math.abs(n.y) > 0.9 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0), side = new T.Vector3().crossVectors(up, n).normalize(), up2 = new T.Vector3().crossVectors(n, side).normalize();
  var dir = n.clone().multiplyScalar(Math.cos(LP.el) * Math.cos(LP.az)).add(side.multiplyScalar(Math.cos(LP.el) * Math.sin(LP.az))).add(up2.multiplyScalar(Math.sin(LP.el))).normalize();
  camera.position.copy(P).add(dir.multiplyScalar(LP.d)); camera.up.set(0, 1, 0); camera.lookAt(P);
  var nr = Math.max(0.0004, LP.d * 0.08); if (Math.abs(camera.near - nr) > 1e-6 || camera.fov !== 40) { camera.near = nr; camera.far = 3e5; camera.fov = 40; camera.updateProjectionMatrix(); }
  try { SKY.mesh.position.copy(camera.position); SKY.stars.position.copy(camera.position); } catch (e) {} }
function exit(){ LP.on = false; LP.hit = null; clearMS(); camera.near = N0.near; camera.far = N0.far; camera.updateProjectionMatrix(); if (ui) ui.hidden = true; if (btn) btn.classList.remove('on'); }
var _pc = placeCamera; placeCamera = function(){ var r = _pc.apply(this, arguments); try { frame(); } catch (e) { err(e); } return r; };

/* ================= interface ================= */
var css = document.createElement('style'); css.textContent = '#ps-loupe{position:fixed;inset:0;z-index:57;touch-action:none}#ps-loupe[hidden]{display:none}#ps-loupe .p{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,520px);background:#141619ee;border:1px solid #c9a227aa;border-radius:12px;padding:8px 12px;color:#e8eaec;font:13px Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:6px}#ps-loupe .r{display:flex;gap:8px;align-items:center}#ps-loupe b{font:700 14px "Barlow Condensed",sans-serif;letter-spacing:.06em;color:#f0c75e}#ps-loupe input{flex:1}#ps-loupe button{background:#262421;color:#fff;border:1px solid #2b3d50;border-radius:8px;padding:6px 10px;font:600 13px Inter,sans-serif}#ps-loupe .m{color:#9fd3e0;min-height:1.2em}#ps-loupe .x{position:absolute;inset:0}';
document.head.appendChild(css);
var ui = document.createElement('div'); ui.id = 'ps-loupe'; ui.hidden = true; ui.innerHTML = '<div class="x"></div><div class="p"><div class="r"><b>🔍 LOUPE</b><span class="dd"></span><span style="flex:1"></span><button type="button" data-q>✕ Quitter</button></div><div class="r"><span>3 m</span><input type="range" min="0" max="1000" value="500" aria-label="Distance de la loupe"><span>3 mm</span></div><div class="m"></div></div>';
document.body.appendChild(ui); var X = ui.querySelector('.x'), RG = ui.querySelector('input'), DD = ui.querySelector('.dd'), MG = ui.querySelector('.m');
function msg(t){ MG.textContent = t; }
function d2r(d){ return Math.round((1 - Math.log(d / 0.003) / Math.log(1000)) * 1000); } function r2d(v){ return 0.003 * Math.pow(1000, 1 - v / 1000); }
function upd(){ RG.value = d2r(LP.d); DD.textContent = LP.d >= 1 ? LP.d.toFixed(2) + ' m' : LP.d >= 0.01 ? Math.round(LP.d * 1000) / 10 + ' cm' : (LP.d * 1000).toFixed(1) + ' mm'; }
RG.oninput = function(){ LP.d = r2d(+RG.value); upd(); };
ui.querySelector('[data-q]').onclick = exit;
var P0 = new Map(), dn = null, pz = null;
X.addEventListener('pointerdown', function(e){ P0.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P0.size === 1) dn = { x: e.clientX, y: e.clientY, t: performance.now(), az: LP.az, el: LP.el }; if (P0.size === 2) { var a = Array.from(P0.values()); pz = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), v: LP.d }; } });
X.addEventListener('pointermove', function(e){ if (!P0.has(e.pointerId)) return; P0.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (P0.size === 2 && pz) { var a = Array.from(P0.values()), dd = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); LP.d = Math.max(0.003, Math.min(3, pz.v * pz.d / Math.max(10, dd))); upd(); return; }
  if (dn && LP.hit) { LP.az = dn.az - (e.clientX - dn.x) * 0.006; LP.el = Math.max(-1.2, Math.min(1.2, dn.el + (e.clientY - dn.y) * 0.006)); } });
X.addEventListener('pointerup', function(e){ var d = dn; P0.delete(e.pointerId); if (P0.size < 2) pz = null; if (!d || P0.size) return; dn = null; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10 && performance.now() - d.t < 600) choose(e.clientX, e.clientY); });
X.addEventListener('wheel', function(e){ e.preventDefault(); LP.d = Math.max(0.003, Math.min(3, LP.d * Math.exp(e.deltaY * 0.0012))); upd(); }, { passive: false });
var btn = null;
(function add(){ var ext = document.querySelector('#bar [data-v="ext"]'); if (!ext) return setTimeout(add, 600); if (document.getElementById('b-loupe')) return;
  btn = document.createElement('button'); btn.type = 'button'; btn.id = 'b-loupe'; btn.textContent = '🔍 Loupe'; btn.title = 'Examiner un détail de près : peau, cheveux, murs, sol, carlingue';
  btn.onclick = function(){ if (LP.on) { exit(); return; } LP.on = true; btn.classList.add('on'); ui.hidden = false; upd(); msg('Touchez un point à examiner (personnage, mur, sol, appareil). Glisser : tourner autour · pincer ou curseur : distance.'); };
  ext.parentNode.insertBefore(btn, ext); })();
/* ================= légendes ON / OFF toujours accessible (16/12 14:47 : « on doit afficher légendes off/on ») =================
   Bouton flottant sous la checklist (déplaçable), relié au bouton « Légende » de la barre : numéros et étiquettes 3D du tour avion,
   pastilles, encadré « à surveiller » du poste, flèche du point de contrôle suivant. Tous parcours, tous appareils. */
(function(){ var css2 = document.createElement('style'); css2.textContent = '#ps-legt{position:fixed;top:8px;right:62px;z-index:47;padding:8px 9px;border-radius:10px;border:2px solid #c9a227;background:#1a1608ee;color:#f0d78a;font:700 13px "Barlow Condensed",sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;touch-action:none;user-select:none}#ps-legt.off{border-color:#6c737a;color:#9aa4ae;background:#14161aee}body.ps-leg-off #ps-arrow,body.ps-leg-off #legck{display:none!important}';
  document.head.appendChild(css2); var b = document.createElement('button'); b.type = 'button'; b.id = 'ps-legt'; b.title = 'Afficher ou masquer les légendes (numéros, étiquettes, pastilles, encadrés)'; document.body.appendChild(b);
  var MEM = null; function on(){ if (window.__PS_LEG__) return !!window.__PS_LEG__.on; if (MEM != null) return MEM; try { return localStorage.getItem('sim-leg') !== 'off'; } catch (e) { return true; } }   /* 16/12 16:37 « bouton HS » : l'état vient de la légende elle-même, pas du stockage local (indisponible dans certains aperçus) */
  function sync(){ var o = on(); b.textContent = '🏷 ' + (o ? 'ON' : 'OFF'); b.setAttribute('aria-label', 'Légendes ' + (o ? 'affichées' : 'masquées')); b.classList.toggle('off', !o); document.body.classList.toggle('ps-leg-off', !o); LP.legOff = !o; var m = document.getElementById('menu'); b.style.display = m && !m.hidden ? 'none' : '';
    if (!b.dataset.moved) { var ck = document.getElementById('b-ckl'), r = ck && ck.offsetWidth ? ck.getBoundingClientRect() : null; if (r && !(r.right > innerWidth - 90 && r.top < 160)) r = null;   /* liste déplacée : bouton en haut à droite */ b.style.right = (r ? Math.round(innerWidth - r.left + 6) : 62) + 'px'; b.style.top = (r ? Math.round(r.top) : 8) + 'px'; } }   /* à gauche du bouton Checklist, quelle que soit sa largeur */
  var dn = null, moved = false; b.addEventListener('pointerdown', function(e){ dn = { x: e.clientX, y: e.clientY, l: b.offsetLeft, t: b.offsetTop }; moved = false; try { b.setPointerCapture(e.pointerId); } catch (x) {} });
  b.addEventListener('pointermove', function(e){ if (!dn) return; var dx = e.clientX - dn.x, dy = e.clientY - dn.y; if (!moved && Math.hypot(dx, dy) < 16) return; moved = true; b.dataset.moved = 1; b.style.left = Math.max(0, Math.min(innerWidth - b.offsetWidth, dn.l + dx)) + 'px'; b.style.top = Math.max(0, Math.min(innerHeight - b.offsetHeight, dn.t + dy)) + 'px'; b.style.right = 'auto'; });
  b.addEventListener('pointerup', function(){ var mv = moved; dn = null; if (mv) return; var bl = document.getElementById('b-leg'); if (bl) bl.click(); else if (window.__PS_LEG__) window.__PS_LEG__.on = !window.__PS_LEG__.on; else { MEM = !on(); try { localStorage.setItem('sim-leg', MEM ? 'on' : 'off'); } catch (e) {} } sync(); });
  sync(); setInterval(function(){ sync(); try { document.body.classList.toggle('v-notck', typeof view !== 'undefined' && view !== 'ck'); } catch (e) {} }, 400); LP.legSync = sync; })();   /* hors vue poste : panneaux du poste masqués (16/12 18:56) */
/* ================= matériaux réalistes des aéronefs (16/12 14:03 « apparence réaliste la plus haute », choix « rester procédural ») =================
   Les 9 appareils passent en matériaux physiques (PBR) avec reflets du ciel et du sol : peinture satinée, métal nu des moteurs et du
   train, caoutchouc mat, vitrages miroitants. Intensité des reflets selon la lumière du jour. Formes inchangées (pas de nouveau modèle). */
var ENV = null, DONE = new WeakSet(), MODEL0 = null;
function envTex(){ if (ENV) return ENV; try { var c = document.createElement('canvas'); c.width = 512; c.height = 256; var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#3d6fb3'); gr.addColorStop(0.42, '#a9c6e2'); gr.addColorStop(0.5, '#dfe8ef'); gr.addColorStop(0.52, '#7d8a80'); gr.addColorStop(0.7, '#4a5245'); gr.addColorStop(1, '#2c302a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    g.fillStyle = 'rgba(255,255,255,0.85)'; for (var i = 0; i < 9; i++) { g.beginPath(); g.ellipse(30 + i * 55, 70 + (i % 3) * 18, 30, 8, 0, 0, 7); g.fill(); }   /* nuages */
    var sg = g.createRadialGradient(380, 50, 0, 380, 50, 40); sg.addColorStop(0, 'rgba(255,250,235,1)'); sg.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = sg; g.fillRect(320, 0, 120, 110);   /* soleil */
    var t = new T.CanvasTexture(c); t.mapping = T.EquirectangularReflectionMapping; t.encoding = renderer.outputEncoding;
    var pm = new T.PMREMGenerator(renderer); ENV = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); } catch (e) { err(e); ENV = null; } return ENV; }
window.__PS_MICRO_ENV__ = function(){ var v = ENV; if (!v) return; ENV = null; var n = envTex(); scene.traverse(function(o){ (Array.isArray(o.material) ? o.material : [o.material]).forEach(function(m){ if (m && m.envMap === v) m.envMap = n; }); }); };   /* reflets refaits après une perte de l'image (contexte.ts) */
function pbr(m){ if (!m || DONE.has(m)) return m; var c = m.color || new T.Color(1, 1, 1), l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), sat = mx > 0 ? (mx - mn) / mx : 0;
  var glass = (m.transparent && m.opacity < 0.95) || (c.b > c.r * 1.15 && l < 0.22 && sat > 0.2), met, rough;
  if (glass) { met = 0.9; rough = 0.06; } else if (l < 0.07) { met = 0; rough = 0.85; } else if (l > 0.68) { met = 0.12; rough = 0.3; } else if (sat < 0.12) { met = 0.6; rough = 0.36; } else { met = 0.15; rough = 0.34; }
  var n = m; if (m.type === 'MeshLambertMaterial' || m.type === 'MeshPhongMaterial') { n = new T.MeshStandardMaterial({ color: c.clone(), map: m.map || null, transparent: m.transparent, opacity: m.opacity, side: m.side, vertexColors: m.vertexColors, emissive: m.emissive ? m.emissive.clone() : new T.Color(0), emissiveMap: m.emissiveMap || null, alphaTest: m.alphaTest || 0, depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, metalness: met, roughness: rough }); n.name = m.name; }
  else if (m.type !== 'MeshStandardMaterial' && m.type !== 'MeshPhysicalMaterial') return m;
  var pre = n === m;   /* matériau déjà physique (Rafale, A320 détaillé) : reflets plus discrets, peinture mate conservée */
  if (!n.envMap) n.envMap = envTex(); n.userData.envK = pre ? 0.55 : glass ? 1.4 : l > 0.68 ? 0.85 : 1; n.envMapIntensity = n.userData.envK; DONE.add(n); return n; }
function realModel(){ if (typeof MODEL === 'undefined' || !MODEL) return; MODEL.traverse(function(o){ if (!o.isMesh || o.isSprite || o.userData.haze || o.userData.psHuman || !o.material) return; for (var p = o; p; p = p.parent) { if (p.userData && (p.userData.psHuman || p.userData.noPbr)) return; }
    if (Array.isArray(o.material)) o.material = o.material.map(pbr); else o.material = pbr(o.material); }); MODEL0 = MODEL; }
setInterval(function(){ try { if (typeof MODEL !== 'undefined' && MODEL && (MODEL !== MODEL0 || (MODEL.children.length !== LP.nch))) { realModel(); LP.nch = MODEL.children.length; }
    var sun = 0.5; try { sun = SKY.u.sun.value.y; } catch (e) {} var k = Math.max(0.06, Math.min(1, sun * 3 + 0.15)); if (Math.abs(k - (LP.envK || 0)) > 0.02 && MODEL) { LP.envK = k; MODEL.traverse(function(o){ if (o.material && o.material.userData && o.material.userData.envK) o.material.envMapIntensity = o.material.userData.envK * k; }); } } catch (e) { err(e); } }, 1000);
LP.realModel = realModel;
/* ================= rotation assistée au décollage (16/12 19:58 : « VR atteinte, l'avion doit décoller ; revois tous les parcours ») =================
   Avions (tous parcours) : poussée de décollage, au sol, vitesse ≥ VR et AUCUNE action du pilote sur la profondeur → le simulateur
   effectue la rotation (≈ 3°/s jusqu'à 10° d'assiette, 12° pour le Rafale) ; l'envol vient ensuite de la portance (physique inchangée).
   Une action du pilote (flèche ↓/↑, manche, manette) reprend la main aussitôt. Pas d'effet sur hélicoptères ni pendant un roulage. */
if (typeof fwStep === 'function') { var _fwR = fwStep; fwStep = function(dt){ try { if (typeof S !== 'undefined' && S.onGround && typeof A !== 'undefined' && A && A.kind === 'fw') {
      var vr = (A.Vr || 120) * KT, inp = Math.abs((IN && IN.pitch) || 0) + Math.abs((IN && IN.tR && IN.tR.y) || 0);
      if ((S.thr || 0) >= 0.6 && S.V >= vr && inp < 0.05 && !S.pbrake) { var lim = (ACK === "rafale" ? 12 : 10) * D2R; if (S.th < lim) S.th = Math.min(lim, S.th + 3 * D2R * (dt || 0.016)); if (!LP.rotSaid) { LP.rotSaid = 1; try { flash('« Rotate » : rotation à VR', 'am'); } catch (e) {} } }
      else if (S.V < vr * 0.5) LP.rotSaid = 0; } } catch (e) { err(e); } return _fwR.apply(this, arguments); }; }
LP.ms = function(){ return { vert: MS.vert, grav: MS.grav && MS.grav.toArray(), drops: MS.drops.length, trails: MS.trails.length, R: MS.R, rip: MS.rip.length }; };
LP.choose = choose; LP.exit = exit; LP.open = function(){ if (btn) btn.onclick(); };

/* ================= air chaud : panaches qui réfractent l'image ================= */
var FR = new T.Frustum(), PM = new T.Matrix4(), SP = new T.Sphere();
var HZ = { scene: new T.Scene(), tex: null, w: 0, h: 0, list: [], key: '', u: { tex: { value: null }, res: { value: new T.Vector2(1, 1) }, t: { value: 0 } } };
var NOZ = {   /* tuyères ou échappements, repère de l'appareil (x latéral, y depuis le sol, z vers l'arrière), longueur et rayon du panache [ESTIMÉ] */
  a320: [[-5.75, 1.7, -1.5, 14, 0.8], [5.75, 1.7, -1.5, 14, 0.8]], b777: [[-9.6, 2.7, -11, 20, 1.4], [9.6, 2.7, -11, 20, 1.4]], a350: [[-9.3, 2.6, -10.5, 18, 1.3], [9.3, 2.6, -10.5, 18, 1.3]], a330: [[-9.2, 2.55, -10, 17, 1.25], [9.2, 2.55, -10, 17, 1.25]],
  lj60: [[-1.3, 2.4, 7.6, 8, 0.35], [1.3, 2.4, 7.6, 8, 0.35]], rafale: [[-0.45, 1.9, 7.9, 9, 0.45], [0.45, 1.9, 7.9, 9, 0.45]], c172: [[0.25, 0.7, -2.4, 2, 0.08]],
  h125: [[0, 2.5, 2.6, 3, 0.25]], s76: [[-0.5, 3.1, 1.6, 3, 0.2], [0.5, 3.1, 1.6, 3, 0.2]], r44: [[-0.3, 0.9, 0.8, 1.5, 0.07]] };
function hazeMat(){ return new T.ShaderMaterial({ uniforms: { tex: HZ.u.tex, res: HZ.u.res, t: HZ.u.t, k: { value: 0 } }, transparent: false, depthWrite: false, side: T.DoubleSide,
  vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);\n#include <logdepthbuf_vertex>\n}',
  fragmentShader: '#include <logdepthbuf_pars_fragment>\nuniform sampler2D tex; uniform vec2 res; uniform float t; uniform float k; varying vec2 vU; varying vec3 vP;' +
    'float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }' +
    'void main(){\n#include <logdepthbuf_fragment>\n vec2 uv=gl_FragCoord.xy/res; float along=vU.y; float edge=sin(vU.x*3.14159); float a=k*edge*smoothstep(0.,0.08,along)*(1.-along*0.85);' +
    'vec2 q=vec2(vU.x*6.,along*9.-t*7.); vec2 off=vec2(n(q)-.5, n(q+vec2(5.2,1.3)+t*.5)-.5)*a*0.026; gl_FragColor=texture2D(tex,uv+off); }' }); }
function plume(L, R){ var g = new T.CylinderGeometry(R * 2.8, R * 0.9, L, 16, 6, true); g.rotateX(Math.PI / 2); g.translate(0, 0, L / 2); var m = new T.Mesh(g, hazeMat()); m.userData.haze = 1; m.frustumCulled = false; return m; }
function rebuild(k){ HZ.list.forEach(function(p){ HZ.scene.remove(p.m); p.m.geometry.dispose(); }); HZ.list = []; (NOZ[k] || []).forEach(function(n, i){ var m = plume(n[3], n[4]); HZ.scene.add(m); HZ.list.push({ m: m, n: n, i: i }); });
  /* mirage au ras du sol (bitume chaud au soleil) : anneau autour de l'observateur */
  var rg = new T.CylinderGeometry(900, 900, 3, 48, 1, true); var mm = hazeMat(); var ring = new T.Mesh(rg, mm); ring.userData.haze = 1; ring.frustumCulled = false; HZ.scene.add(ring); HZ.ring = ring; HZ.key = k; }
function engOn(i){ try { if (typeof S === 'undefined') return 0; var on = S.eng ? (S.eng[i] != null ? S.eng[i] : S.eng[0]) : true; if (!on) return 0; var th = S.thr || 0; return 0.45 + Math.min(1, th) * 0.9; } catch (e) { return 0; } }
function hazeFrame(){ if (typeof ACK === 'undefined' || typeof MODEL === 'undefined' || !MODEL) return false; if (HZ.key !== ACK) rebuild(ACK);
  var any = false, q = MODEL.getWorldQuaternion(new T.Quaternion()), p0 = MODEL.getWorldPosition(new T.Vector3()), yOff = (A && A.yOff) || 0;
  HZ.list.forEach(function(p){ var n = p.n, k = engOn(p.i), v = new T.Vector3(n[0], n[1] - yOff, n[2]).applyQuaternion(q).add(p0); p.m.position.copy(v); p.m.quaternion.copy(q); p.m.material.uniforms.k.value = k; p.m.visible = k > 0 && view !== 'ck';
    if (p.m.visible && v.distanceTo(camera.position) < 600) { FR.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); if (FR.intersectsSphere(SP.set(v.clone().add(new T.Vector3(0, 0, n[3] / 2).applyQuaternion(q)), n[3] * 0.6))) any = true; } });   /* copie de l'image seulement si un panache est dans le champ */
  var sun = 0; try { sun = SKY.u.sun.value.y; } catch (e) {}
  var mir = sun > 0.45 && rain() < 0.05 && typeof S !== 'undefined' && S.onGround && view !== 'ck';
  if (HZ.ring) { HZ.ring.visible = mir; if (mir) { HZ.ring.position.set(camera.position.x, -yOff + 1.2, camera.position.z); HZ.ring.material.uniforms.k.value = 0.35 * Math.min(1, (sun - 0.45) * 3); any = true; } }
  return any; }
function ensureTex(){ var w = renderer.domElement.width, h = renderer.domElement.height; if (HZ.tex && HZ.w === w && HZ.h === h) return; if (HZ.tex) HZ.tex.dispose();
  HZ.tex = new T.DataTexture(new Uint8Array(w * h * 3), w, h, T.RGBFormat); HZ.tex.minFilter = HZ.tex.magFilter = T.LinearFilter; HZ.tex.generateMipmaps = false; HZ.w = w; HZ.h = h; HZ.u.tex.value = HZ.tex; HZ.u.res.value.set(w, h); }
var _rr = renderer.render.bind(renderer), busy = false, last = performance.now();
window.__PS_RR__ = _rr;   /* rendu brut, sans loupe ni mirage (vue extérieure des fenêtres de l'aérogare) */
var HID = [];
renderer.render = function(sc, cam){ if (LP.legOff && sc === scene) { try { if (GD && GD.markers) GD.markers.visible = false; } catch (e) {} }   /* légendes OFF : pastilles masquées quelle que soit la vue */
  var lo = LP.on && LP.hit && cam === camera && sc === scene; if (lo) { try { frame(); } catch (e) { err(e); }   /* la loupe a le dernier mot sur la caméra (après les corrections de collision, de tête, etc.) */
    scene.traverse(function(o){ if ((o.isSprite || (o.userData && o.userData.gn)) && o.visible) { o.visible = false; HID.push(o); } }); }   /* étiquettes et pastilles masquées sous la loupe */
  _rr(sc, cam); if (HID.length) { HID.forEach(function(o){ o.visible = true; }); HID = []; } if (busy || sc !== scene) return; busy = true; try { var nw = performance.now(), dt = Math.min(0.1, (nw - last) / 1000); last = nw; HZ.u.t.value += dt; tickMS(dt);
    if (hazeFrame()) { ensureTex(); renderer.copyFramebufferToTexture(new T.Vector2(0, 0), HZ.tex); var ac = renderer.autoClear; renderer.autoClear = false; _rr(HZ.scene, cam); renderer.autoClear = ac; LP.haze = (LP.haze || 0) + 1; } } catch (e) { err(e); } busy = false; };
})();`;
