/** GO_3D_SUP § 45 à 58 (demande de l'auteur, 17/12/2026 10:40 et 12:11 « Go 12a..12c hublots et cockpit ») — vitrages.
 *
 *  Existant conservé (hublots.ts) : les hublots et la verrière du poste sont de vraies ouvertures (découpe au pochoir), on voit
 *  le paysage de l'intérieur et les passagers / l'équipage de l'extérieur. Ce module ajoute :
 *
 *  1. STORES DE HUBLOT (§ 54), un état unique par hublot, partagé par l'intérieur et l'extérieur :
 *     - dans la cabine : le store descend du haut du hublot (0 = ouvert, 1 = fermé), en plastique clair qui laisse filtrer le jour ;
 *     - de dehors : le même hublot montre le store fermé (ou à moitié) derrière la vitre, et non plus l'intérieur ;
 *     - règle des PNC : stores relevés au roulage, au décollage, en montée et en approche sous 10 000 ft [RÉFÉRENCÉ : consigne de
 *       sécurité courante des compagnies européennes : voir dehors et garder les yeux adaptés à la lumière en cas d'évacuation] ;
 *     - en croisière, seuls les passagers assis près d'un hublot le manœuvrent, chacun à son moment ; plus de stores baissés la
 *       nuit (sommeil) et côté soleil [SIMULÉ].
 *  2. MÉTÉO SUR LES HUBLOTS (§ 53) : gouttes qui coulent vers le bas à l'arrêt et filent vers l'arrière en vol, selon l'intensité
 *     de pluie de meteo3d.ts ; givre fin au bord inférieur du hublot intérieur en croisière par grand froid (phénomène réel des
 *     hublots à trou de respiration [RÉFÉRENCÉ]).
 *  3. VITRAGES DU POSTE (§ 50 à 52) : vraies vitres posées entre les montants du poste de chaque famille (pare-brise, fenêtres
 *     latérales coulissantes et fixes des avions de ligne ; pare-brise d'une pièce et fenêtres de porte du Cessna 172 ; bulle,
 *     toit vitré et vitres de pied des hélicoptères). Verre légèrement teinté, joint sombre au bord, reflet de jour en biais, et la
 *     nuit reflets discrets des écrans et voyants allumés ; les vitres latérales, vues plus en biais, reflètent davantage
 *     (effet de Fresnel simplifié). Formes simplifiées [ESTIMÉ] sur les montants existants du poste.
 *  État et tests : window.__PS_VITRES__ (shades, panes, rain, frost, sync()). */
export const VITRAGES_EXT = String.raw`(function(){
if (window.__PS_VITRES__ || typeof THREE === 'undefined' || !window.CABIN) return;
var T = THREE, V = window.__PS_VITRES__ = { shades: [], ext: [], panes: 0, paneKind: '', rain: 0, frost: 0, rule: '', err: '', n: 0 };
function hash(t){ var h = 7; t = String(t || ''); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 100003; return h / 100003; }
function night(){ try { return SKY && SKY.u && SKY.u.night ? SKY.u.night.value : 0; } catch (e) { return 0; } }
function cv(w, h, f){ var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); return t; }

/* ---------- textures ---------- */
var shadeTex = cv(64, 96, function(g, w, h){ var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#efebe2'); gr.addColorStop(1, '#ddd7cb'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,.06)'; for (var y = 6; y < h; y += 7) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.fillStyle = '#b9b2a4'; g.fillRect(w / 2 - 9, h - 8, 18, 5); });   /* poignée en bas du store */
function rainTex(){ return cv(128, 128, function(g, w, h){ g.clearRect(0, 0, w, h); var r = 11;
  for (var i = 0; i < 70; i++) { r = (r * 9301 + 49297) % 233280; var x = r / 233280 * w; r = (r * 9301 + 49297) % 233280; var y = r / 233280 * h; r = (r * 9301 + 49297) % 233280; var s = 0.8 + r / 233280 * 2.2;
    var gr = g.createLinearGradient(x, y - s * 6, x, y); gr.addColorStop(0, 'rgba(220,235,245,0)'); gr.addColorStop(1, 'rgba(220,235,245,.55)'); g.fillStyle = gr; g.fillRect(x - s * 0.35, y - s * 6, s * 0.7, s * 6);
    g.fillStyle = 'rgba(235,245,255,.7)'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - s * 0.3, y - s * 0.3, s * 0.3, 0, 7); g.fill(); } }); }
var frostTex = cv(64, 96, function(g, w, h){ g.clearRect(0, 0, w, h); var r = 5; for (var i = 0; i < 260; i++) { r = (r * 9301 + 49297) % 233280; var x = r / 233280 * w; r = (r * 9301 + 49297) % 233280; var y = h - Math.pow(r / 233280, 2.2) * h * 0.45;
  g.strokeStyle = 'rgba(245,250,255,' + (0.25 + (y / h) * 0.5).toFixed(2) + ')'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2.5, y - 2.5); g.moveTo(x, y); g.lineTo(x - 2, y - 3); g.stroke(); } });
var RT = [rainTex(), rainTex()]; RT.forEach(function(t){ t.wrapS = t.wrapT = T.RepeatWrapping; t.center.set(0.5, 0.5); });

/* ---------- 1. stores : cabine ---------- */
var CS = { sig: '', list: [] }, SM = new T.MeshBasicMaterial({ map: shadeTex, side: T.DoubleSide, color: 0xffffff }), RM = [0, 1].map(function(i){ return new T.MeshBasicMaterial({ map: RT[i], transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }); }),
  FM = new T.MeshBasicMaterial({ map: frostTex, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide });
function prepCabin(){ var H = window.__PS_HUB__; if (!H || !H.CAB || !H.CAB.wins.length) return; var sig = H.CAB.sig + '|' + H.CAB.wins.length; if (sig === CS.sig) return; CS.sig = sig; CS.list = []; V.shades = [];
  H.CAB.wins.forEach(function(o){ if (o.isInstancedMesh || !o.geometry || !o.geometry.parameters) return; var p = o.geometry.parameters, side = o.position.x > 0 ? 1 : -1;
    var sh = new T.Mesh(new T.PlaneGeometry(p.width * 0.98, p.height), SM); sh.position.z = 0.012; sh.visible = false; sh.renderOrder = 25; o.add(sh);
    var rn = new T.Mesh(new T.PlaneGeometry(p.width, p.height), RM[side > 0 ? 1 : 0]); rn.position.z = -0.004; rn.renderOrder = 22; rn.visible = false; o.add(rn);
    var fr = new T.Mesh(new T.PlaneGeometry(p.width, p.height), FM); fr.position.z = 0.006; fr.renderOrder = 23; fr.visible = false; o.add(fr);
    CS.list.push({ o: o, sh: sh, rn: rn, fr: fr, side: side, z: o.position.z, h: p.height }); });
  [-1, 1].forEach(function(s){ var L = CS.list.filter(function(w){ return w.side === s; }).sort(function(a, b){ return a.z - b.z; }), z0 = L.length ? L[0].z : 0, z1 = L.length ? L[L.length - 1].z : 1;
    L.forEach(function(w, i){ w.i = i; w.u = (w.z - z0) / Math.max(0.01, z1 - z0); w.key = (s > 0 ? 'D' : 'G') + (i + 1); w.f = 0; w.tgt = 0; w.at = 0; V.shades.push({ key: w.key, side: s, u: w.u, f: 0, tgt: 0, who: '' }); }); });
  V.shades.sort(function(a, b){ return a.key < b.key ? -1 : 1; }); }
function shadeOf(key){ for (var i = 0; i < V.shades.length; i++) if (V.shades[i].key === key) return V.shades[i]; return null; }
/* qui est assis au hublot : siège le plus près de la paroi, même côté, même rangée */
function paxAt(w){ var L = (window.__PS_CAB2__ && __PS_CAB2__.list) || [], best = null, bd = 9;
  L.forEach(function(p){ if (!p.s || Math.sign(p.s.x) !== w.side) return; var d = Math.abs(p.s.z - w.z); if (d < 0.45 && (!best || Math.abs(p.s.x) > Math.abs(best.s.x) || d < bd)) { if (!best || Math.abs(p.s.x) >= Math.abs(best.s.x)) { best = p; bd = d; } } });
  if (best && window.__PS_BOARDING__ && __PS_BOARDING__.hidden(best.id)) return null; return best; }
/* règle : stores relevés au sol en mouvement, au décollage, en montée et en approche sous 10 000 ft ; sinon au choix des passagers */
function rule(){ try { if (typeof S === 'undefined' || !S) return 'libre'; var agl = typeof aglFt === 'function' ? aglFt() : (S.alt || 0) / 0.3048;
    if (S.onGround) return S.V > 3 ? 'ouverts' : 'libre'; if (agl < 10000) return 'ouverts'; return 'libre'; } catch (e) { return 'libre'; } }
function sunSide(){ try { var su = SKY.u.sun.value; if (su.y < 0.02) return 0; var r = new T.Vector3(1, 0, 0).applyQuaternion(qAtt), d = su.dot(r); return d > 0.3 ? 1 : d < -0.3 ? -1 : 0; } catch (e) { return 0; } }   /* soleil du côté droit (+1) ou gauche (−1) de l'avion */
var lastPol = 0;
function policy(now){ if (now - lastPol < 1500) return; lastPol = now; var r = rule(); V.rule = r; var n = night(), ss = sunSide(), slot = Math.floor(((typeof simMs !== 'undefined' ? simMs : now)) / 600000);
  CS.list.forEach(function(w){ var st = shadeOf(w.key); if (!st) return; var p = paxAt(w);
    if (r === 'ouverts') { w.tgt = 0; st.who = p ? p.n : 'PNC'; }
    else if (p) { var h = hash(p.n + '|' + w.key + '|' + slot), pc = 0.1 + 0.5 * n + (ss === w.side ? 0.35 : 0); w.tgt = h < pc ? (hash(p.n + w.key) < 0.25 ? 0.5 : 1) : 0;
      if (w.tgt !== w.last) { w.at = now + hash(p.n + slot) * 20000; w.last = w.tgt; } st.who = p.n; }
    st.tgt = w.tgt; }); }
function tickCabin(dt, now){ var on = typeof view !== 'undefined' && view === 'cab', wx = window.__PS_WX3D__ || {}, rain = Math.max(0, Math.min(1, +wx.rain || 0)), agl = 0, spd = 0, oat = 15, fly = false;
  try { agl = typeof aglFt === 'function' ? aglFt() : 0; spd = S.V || 0; fly = !S.onGround; oat = 15 - 1.98 * Math.min(36089, (S.alt || 0) / 0.3048) / 1000; } catch (e) {}
  var rk = agl < 15000 ? rain : 0, fk = fly && agl > 25000 && oat < -35 ? Math.min(0.55, (agl - 25000) / 12000) : 0; V.rain = rk; V.frost = fk;
  /* gouttes : vers le bas à l'arrêt, vers l'arrière en vol (l'air les chasse), plus vite avec la vitesse */
  var ang = Math.min(1, spd / 80) * (Math.PI / 2 - 0.15);
  RT.forEach(function(t, i){ var s = i ? 1 : -1; t.rotation = s * ang; var v = 0.05 + Math.min(1.5, spd / 60); t.offset.y = (t.offset.y + dt * v) % 1; });
  RM.forEach(function(m){ m.opacity = rk * 0.9; }); FM.opacity = fk;
  var day = 1 - night();
  var cl9 = window.__PS_CABLUM__, lu9 = cl9 && cl9.lu != null ? cl9.lu : 1; SM.color.setScalar((0.62 + 0.38 * Math.max(day, 0.35)) * (0.30 + 0.70 * lu9)); /* cabine éteinte : le store ne luit presque plus */   /* de jour le store filtre la lumière, la nuit il reste éclairé par la cabine */
  CS.list.forEach(function(w){ var st = shadeOf(w.key); if (now >= w.at) { var d = w.tgt - w.f; if (Math.abs(d) > 0.002) w.f += Math.sign(d) * Math.min(Math.abs(d), dt * 0.6); }
    if (st) st.f = w.f;
    if (w.f > 0.01) { w.sh.visible = true; w.sh.scale.y = w.f; w.sh.position.y = w.h / 2 * (1 - w.f); } else w.sh.visible = false;
    w.rn.visible = on && rk > 0.02 && w.f < 0.98; w.fr.visible = on && fk > 0.02 && w.f < 0.98; }); }

/* ---------- 1 bis. stores vus de dehors : même état, hublot par hublot ---------- */
var EXS = { model: null, meshes: [], map: [] };
function prepExt(){ var H = window.__PS_HUB__; if (!H || typeof MODEL === 'undefined' || !MODEL) return; var EX = H.EX(); if (!EX || !EX.slots || !EX.slots.length) return; if (EXS.model === MODEL && EXS.n === EX.slots.length) return;
  EXS.meshes.forEach(function(m){ if (m.parent) m.parent.remove(m); }); EXS = { model: MODEL, meshes: [], map: [], n: EX.slots.length };
  /* sens de l'avion : le poste est-il du côté des z faibles ? (vitres du poste extraites par hublots.ts) */
  var zc = null; try { if (EX.wins.length) { var bb = new T.Box3().setFromObject(EX.wins[0]); zc = (bb.min.z + bb.max.z) / 2; } } catch (e) {}
  [-1, 1].forEach(function(s){ var L = EX.slots.filter(function(sl){ return sl.side === s; }); if (!L.length) return; var z0 = Math.min.apply(null, L.map(function(a){ return a.z; })), z1 = Math.max.apply(null, L.map(function(a){ return a.z; }));
    var frontMin = zc == null ? true : Math.abs(zc - z0) < Math.abs(zc - z1), sz = L[0].sz, par = L[0].par;
    var geo = new T.PlaneGeometry(sz * 0.7, sz); geo.rotateY(s * Math.PI / 2);
    var im = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ map: shadeTex, side: T.DoubleSide }), L.length); im.frustumCulled = false; im.visible = false; im.__hub = true; im.count = L.length; par.add(im); EXS.meshes.push(im);
    L.forEach(function(sl, j){ var u = (sl.z - z0) / Math.max(0.01, z1 - z0); if (!frontMin) u = 1 - u; EXS.map.push({ im: im, j: j, sl: sl, u: u, side: s, f: -1 }); }); });
  V.ext = EXS.map.length; }
var _m = new T.Matrix4(), _s = new T.Matrix4();
function tickExt(){ var H = window.__PS_HUB__; if (!H || !EXS.meshes.length) return; var EX = H.EX(), near = !!(EX.cards && EX.cards.some(function(c){ return c.visible; })), day = 1 - night();
  EXS.meshes.forEach(function(m){ m.visible = near; m.material.color.setScalar(0.45 + 0.55 * Math.max(day, 0.5)); }); var dirty = {};
  EXS.map.forEach(function(e){ var best = null, bd = 9; V.shades.forEach(function(s){ if (s.side !== e.side) return; var d = Math.abs(s.u - e.u); if (d < bd) { bd = d; best = s; } }); var f = best ? best.f : 0;
    if (Math.abs(f - e.f) < 0.004) return; e.f = f; var sl = e.sl, k = Math.max(0.001, f);
    _m.makeTranslation(sl.x - e.side * 0.05, sl.y + sl.sz / 2 * (1 - k), sl.z); _s.makeScale(1, k, 1); _m.multiply(_s); e.im.setMatrixAt(e.j, _m); dirty[e.im.uuid] = e.im; });
  Object.keys(dirty).forEach(function(k){ dirty[k].instanceMatrix.needsUpdate = true; }); }

/* ---------- 3. vitres du poste ---------- */
function glassDay(){ return cv(256, 256, function(g, w, h){ g.fillStyle = 'rgba(150,185,210,.05)'; g.fillRect(0, 0, w, h);
  var gr = g.createLinearGradient(0, h, w, 0); gr.addColorStop(0.3, 'rgba(255,255,255,0)'); gr.addColorStop(0.42, 'rgba(255,255,255,.10)'); gr.addColorStop(0.47, 'rgba(255,255,255,.03)'); gr.addColorStop(0.55, 'rgba(255,255,255,.07)'); gr.addColorStop(0.66, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(15,18,22,.75)'; g.lineWidth = 9; g.strokeRect(0, 0, w, h); g.strokeStyle = 'rgba(40,46,52,.35)'; g.lineWidth = 4; g.strokeRect(9, 9, w - 18, h - 18); }); }
function glassNight(){ return cv(256, 256, function(g, w, h){ g.clearRect(0, 0, w, h); var r = 3;
  for (var i = 0; i < 26; i++) { r = (r * 9301 + 49297) % 233280; var x = r / 233280 * w; r = (r * 9301 + 49297) % 233280; var y = h * 0.6 + r / 233280 * h * 0.38; r = (r * 9301 + 49297) % 233280; var c = r / 233280 < 0.6 ? '255,190,90' : r / 233280 < 0.85 ? '120,230,140' : '120,190,255';
    var gr = g.createRadialGradient(x, y, 0, x, y, 10); gr.addColorStop(0, 'rgba(' + c + ',.22)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(x - 10, y - 10, 20, 20); }
  g.strokeStyle = 'rgba(5,6,8,.85)'; g.lineWidth = 9; g.strokeRect(0, 0, w, h); }); }
var GD = glassDay(), GN = glassNight();
function paneMat(tex, op){ return new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide }); }
function quad(par, P, front){ var geo = new T.BufferGeometry(), v = [], uv = [0, 0, 1, 0, 1, 1, 0, 1];
  P.forEach(function(p){ v.push(p[0], p[1], p[2]); }); geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals();
  var k = front ? 1 : 1.6, d = new T.Mesh(geo, paneMat(GD, Math.min(1, 0.9 * k))), n = new T.Mesh(geo, paneMat(GN, 0)); d.renderOrder = n.renderOrder = 30; d.userData.vit = n.userData.vit = front ? 'avant' : 'cote'; par.add(d); par.add(n); V.panes++; return [d, n]; }
var PANES = [];
function buildPanes(g, k){ PANES = []; V.panes = 0; var e = A.eye, cx = -e[0], P = [];
  var air = k === 'a320' || k === 'b777' || k === 'a350' || k === 'a330';
  if (air || k === 'lj60' || k === 's76') { var W = k === 'b777' ? 1.45 : k === 'a350' || k === 'a330' ? 1.4 : k === 'a320' ? 1.3 : k === 's76' ? 0.95 : 0.85, top = k === 'lj60' ? 0.28 : 0.34, gz = k === 'lj60' ? -0.78 : -0.95;
    [-1, 1].forEach(function(s){
      P.push([[[cx + s * (W - 0.12), -0.25, gz + 0.05], [cx, -0.25, gz - 0.12], [cx, top, gz + 0.18], [cx + s * (W - 0.02), top - 0.02, gz + 0.32]], true]);   /* pare-brise */
      P.push([[[cx + s * (W - 0.12), -0.25, gz + 0.05], [cx + s * W, -0.24, gz + 0.55], [cx + s * W, top - 0.04, gz + 0.75], [cx + s * (W - 0.02), top - 0.02, gz + 0.32]], false]);   /* fenêtre latérale coulissante */
      if (air) P.push([[[cx + s * W, -0.24, gz + 0.55], [cx + s * W, -0.22, Math.min(gz + 1.1, 0.5)], [cx + s * W, top - 0.06, Math.min(gz + 1.0, 0.5)], [cx + s * W, top - 0.04, gz + 0.75]], false]); });   /* fenêtre fixe arrière */
    V.paneKind = 'ligne'; }
  else if (k === 'c172') { var W2 = 0.56;
    P.push([[[cx - W2, -0.23, -0.78], [cx + W2, -0.23, -0.78], [cx + (W2 - 0.04), 0.31, -0.46], [cx - (W2 - 0.04), 0.31, -0.46]], true]);   /* pare-brise d'une pièce */
    [-1, 1].forEach(function(s){ P.push([[[cx + s * W2, -0.23, -0.78], [cx + s * (W2 + 0.02), -0.3, -0.1], [cx + s * (W2 + 0.02), 0.3, -0.05], [cx + s * (W2 - 0.04), 0.31, -0.46]], false]);   /* fenêtre de porte */
      P.push([[[cx + s * (W2 + 0.02), -0.3, -0.1], [cx + s * (W2 + 0.02), -0.2, 0.6], [cx + s * (W2 + 0.02), 0.28, 0.55], [cx + s * (W2 + 0.02), 0.3, -0.05]], false]); });   /* vitre arrière */
    V.paneKind = 'c172'; }
  else if (!A.ownCk) { var W3 = k === 'r44' ? 0.62 : 0.72;
    P.push([[[cx - W3, -0.35, -0.55], [cx + W3, -0.35, -0.55], [cx + (W3 - 0.1), 0.38, -0.6], [cx - (W3 - 0.1), 0.38, -0.6]], true]);   /* bulle avant */
    P.push([[[cx - (W3 - 0.1), 0.38, -0.6], [cx + (W3 - 0.1), 0.38, -0.6], [cx + (W3 - 0.08), 0.4, 0.0], [cx - (W3 - 0.08), 0.4, 0.0]], false]);   /* toit vitré */
    P.push([[[cx - W3 * 0.8, -0.75, -0.5], [cx + W3 * 0.8, -0.75, -0.5], [cx + W3, -0.35, -0.55], [cx - W3, -0.35, -0.55]], true]);   /* vitres de pied */
    [-1, 1].forEach(function(s){ P.push([[[cx + s * W3, -0.35, -0.55], [cx + s * W3, -0.3, 0.05], [cx + s * (W3 - 0.08), 0.4, 0.0], [cx + s * (W3 - 0.1), 0.38, -0.6]], false]); });
    V.paneKind = 'helico'; }
  P.forEach(function(q){ PANES.push(quad(g, q[0], q[1])); }); g.userData.vit = k; }
function tickPanes(){ try { if (!window.CK3D || !CK3D.G || !CK3D.G.visible) return; var g = CK3D.G.children[0]; if (!g) return; if (g.userData.vit !== ACK) buildPanes(g, ACK);
    var n = night(); PANES.forEach(function(p){ var side = p[0].userData.vit === 'cote', base = side ? 1 : 0.75; p[0].material.opacity = base * (1 - 0.8 * n); p[1].material.opacity = (side ? 0.9 : 0.6) * n; }); } catch (e) { V.err = String(e && e.message || e); } }

/* ---------- boucle ---------- */
var last = performance.now();
function tick(){ var now = performance.now(), dt = Math.min(0.6, (now - last) / 1000); last = now; V.n++;
  try { prepCabin(); prepExt(); policy(now); tickCabin(dt, now); tickExt(); tickPanes(); } catch (e) { V.err = String(e && e.stack || e); } }
var _pc = placeCamera; placeCamera = function(){ var r = _pc.apply(this, arguments); tick(); return r; };
setInterval(function(){ if (performance.now() - last > 400) tick(); }, 500);
V.sync = function(){ return EXS.map.map(function(e){ var best = null, bd = 9; V.shades.forEach(function(s){ if (s.side === e.side && Math.abs(s.u - e.u) < bd) { bd = Math.abs(s.u - e.u); best = s; } }); return [best && best.key, +(best ? best.f : 0).toFixed(2), +e.f.toFixed(2)]; }); };
V.set = function(key, f){ var w = CS.list.filter(function(x){ return x.key === key; })[0]; if (w) { w.tgt = f; w.at = 0; w.last = f; } };
V.lockOpen = function(){ lastPol = performance.now() + 1e9; };
/* Hélice du Cessna (auteur, 27/12/2026 09:17 : « pale d'hélice figée vue depuis la cabine ») : moteur en marche, l'œil voit un disque, pas deux pales */
(function(){ var disque = null; setInterval(function(){ try { var F = typeof MODEL !== 'undefined' && MODEL && MODEL.userData.fans; if (typeof ACK === 'undefined' || ACK !== 'c172' || !F || !F[0]) return; var o = F[0].o, T = THREE;
  if (!disque || disque.parent !== o) { var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 8, 64, 64, 63); g.addColorStop(0, 'rgba(30,32,36,.05)'); g.addColorStop(0.25, 'rgba(30,32,36,.20)'); g.addColorStop(0.88, 'rgba(30,32,36,.12)'); g.addColorStop(0.92, 'rgba(214,180,40,.30)'); g.addColorStop(0.985, 'rgba(214,180,40,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    disque = new T.Mesh(new T.CircleGeometry(0.97, 48), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, side: T.DoubleSide })); disque.name = 'ps-disque-helice'; disque.renderOrder = 6; o.add(disque); }
  var tourne = !!(S.eng && S.eng[0] && ((S.n2 && S.n2[0]) || 0) > 0.12); disque.visible = tourne; o.children.forEach(function(q){ if (q !== disque && q.geometry && q.geometry.type === 'BoxGeometry') q.visible = !tourne; }); } catch (e) {} }, 200); })();
})();`;
