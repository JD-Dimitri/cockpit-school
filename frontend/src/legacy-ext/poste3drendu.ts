/**
 * GO_3D_SUP — LOT S5 « Cockpit détaillé » (->go_ss_aut, 07/12/2026). Priorité de l'auteur : « Le cockpit en 2D et 3D DOIT
 * ÊTRE SUPÉRIEUR EN RENDU VISUEL ».
 *
 * S5.7 Poste 3D : avant, toutes les surfaces étaient en aplats sans ombre (matières « basiques »), d'où l'aspect de boîtes grises.
 *      Maintenant : ombrage par face (lumière venant des vitres et du plafond), assombrissement vers le bas (occlusion
 *      ambiante simple), grain de matière sur la planche, les consoles et les sièges, arêtes fines qui dessinent les volumes.
 *      Le réglage de nuit du moteur (couleurs multipliées) reste valable : on n'ajoute que des couleurs par sommet et une texture.
 * S5.3 Manettes de poussée qui suivent la poussée réelle ; levier de volets (cran réel) et levier d'aérofreins ajoutés au
 *      pédestal et animés.
 * Les écrans, les zones cliquables et le panneau plafond ne changent pas.
 */
export const POSTE3DRENDU_EXT = String.raw`(function(){
  if (window.__PS_P3R__ || typeof THREE === 'undefined' || !window.P3D || !P3D.P || typeof placeCamera !== 'function') return;
  var T = THREE, R = window.__PS_P3R__ = { sig: '', meshes: 0, edges: 0, levers: [], flap: null, sb: null, err: '' };
  var grain = (function(){ var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 2600; i++) { var v = 225 + Math.floor(Math.random() * 30); g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(Math.random() * 128, Math.random() * 128, 1 + Math.random() * 2, 1); }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
  var Ld = new T.Vector3(0.25, 0.85, -0.45).normalize(), n = new T.Vector3(), v = new T.Vector3();
  function shade(mesh, ymin, ymax, inv){
    var g = mesh.geometry; if (!g || !g.attributes.position || !g.attributes.normal) return false;
    if (g.attributes.color && g.userData.__p3r) return true;
    var p = g.attributes.position, nr = g.attributes.normal, col = new Float32Array(p.count * 3), m3 = new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
    var mw = new T.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
    for (var i = 0; i < p.count; i++) { n.fromBufferAttribute(nr, i).applyMatrix3(m3).normalize(); v.fromBufferAttribute(p, i).applyMatrix4(mw);
      var lam = Math.max(0, n.dot(Ld)), up = n.y > 0 ? n.y * 0.08 : n.y * 0.12, ao = 0.72 + 0.28 * Math.min(1, Math.max(0, (v.y - ymin) / Math.max(0.1, ymax - ymin)));
      var k = Math.min(1.12, (0.6 + 0.42 * lam + up) * ao); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.userData.__p3r = true; return true;
  }
  function enhance(){
    var P = P3D.P; P.updateMatrixWorld(true); var inv = new T.Matrix4().copy(P.matrixWorld).invert(), bb = new T.Box3();
    var list = [], byMat = new Map();
    P.traverse(function(o){ if (!o.isMesh || o.userData.__p3r || !o.material || Array.isArray(o.material)) return; var m = o.material;
      if (!m.isMeshBasicMaterial || m.visible === false || m.transparent || (m.userData && m.userData.emis)) return;
      list.push(o); if (!byMat.has(m)) byMat.set(m, []); byMat.get(m).push(o); });
    if (!list.length) return;
    list.forEach(function(o){ bb.expandByObject(o); }); var b2 = bb.clone().applyMatrix4(inv), ymin = b2.min.y, ymax = b2.max.y;
    byMat.forEach(function(meshes, m){
      var ok = meshes.every(function(o){ return shade(o, ymin, ymax, inv); }); if (!ok) return;
      // la même matière peut servir à des maillages hors du poste : on la duplique pour ceux-ci
      m.vertexColors = true; if (!m.map) m.map = grain; m.needsUpdate = true;
      meshes.forEach(function(o){ o.userData.__p3r = true; R.meshes++;
        var gp = o.geometry.parameters; if (o.geometry.type === 'BoxGeometry' && gp && Math.max(gp.width, gp.height, gp.depth) > 0.08) {
          var e = new T.LineSegments(new T.EdgesGeometry(o.geometry, 30), new T.LineBasicMaterial({ color: 0x0b0d10, transparent: true, opacity: 0.35 })); e.userData.__p3r = true; o.add(e); R.edges++; } }); });
  }
  /* ---------- manettes et leviers du pédestal ---------- */
  function levers(){
    R.levers = []; var P = P3D.P, lev = [], hdl = [];
    P.traverse(function(o){ if (!o.isMesh || o.geometry.type !== 'BoxGeometry') return; var g = o.geometry.parameters;
      if (Math.abs(g.width - 0.022) < 1e-4 && Math.abs(g.height - 0.11) < 1e-4 && Math.abs(g.depth - 0.03) < 1e-4) lev.push(o);
      if (Math.abs(g.width - 0.06) < 1e-4 && Math.abs(g.height - 0.03) < 1e-4 && Math.abs(g.depth - 0.045) < 1e-4) hdl.push(o); });
    lev.forEach(function(l){ var h = hdl.filter(function(q){ return Math.abs(q.position.x - l.position.x) < 0.01 && q.parent === l.parent; })[0];
      R.levers.push({ l: l, h: h, p0: l.position.clone(), r0: l.rotation.x }); });
    if (R.levers.length >= 2) {                 // levier de volets (à droite) et levier d'aérofreins (à gauche), au même niveau que les manettes
      var a = R.levers[0], b = R.levers[1], cx = (a.p0.x + b.p0.x) / 2, y = a.p0.y, z = a.p0.z, par = a.l.parent;
      function mk(x, col, knob){ var gp = new T.Group(); gp.position.set(x, y - 0.03, z); var st = new T.Mesh(new T.BoxGeometry(0.012, 0.09, 0.012), new T.MeshBasicMaterial({ color: 0x8c939b }));
        st.position.y = 0.045; gp.add(st); var kb = new T.Mesh(knob, new T.MeshBasicMaterial({ color: col })); kb.position.y = 0.095; gp.add(kb); par.add(gp); return gp; }
      R.flap = mk(cx + 0.16, 0xd9dde2, new T.BoxGeometry(0.05, 0.025, 0.03));
      R.sb = mk(cx - 0.16, 0x1f2328, new T.BoxGeometry(0.035, 0.02, 0.05));
      var gate = new T.Mesh(new T.PlaneGeometry(0.03, 0.2), new T.MeshBasicMaterial({ color: 0x15181b })); gate.rotation.x = -Math.PI / 2; gate.position.set(cx + 0.16, y - 0.029, z); par.add(gate);
    }
  }
  function animate(){
    var thr = typeof S.thr === 'number' ? S.thr : 0;
    R.levers.forEach(function(L, i){ var th = (S.rev ? 0.75 : L.r0 + (0.35 - thr) * 0.95); L.l.rotation.x = th;
      if (L.h) { L.h.position.set(L.p0.x, L.p0.y + 0.058 * Math.cos(th), L.p0.z + 0.015 + 0.058 * Math.sin(th) - 0.058 * Math.sin(L.r0)); } });
    var n = 1; try { n = Math.max(1, A.flaps.length - 1); } catch (e) {}
    if (R.flap) { var f = (S.flap || 0) / n; R.flap.position.z = R.levers[0].p0.z - 0.08 + f * 0.16; R.flap.rotation.x = -0.35 + f * 0.7; }
    if (R.sb) { var sp = S.spoil ? 1 : 0; R.sb.rotation.x = -0.35 + sp * 0.7; R.sb.position.y = R.levers[0].p0.y - 0.03 + sp * 0.015; }
    R.state = { thr: +thr.toFixed(2), lever: R.levers[0] ? +R.levers[0].l.rotation.x.toFixed(3) : null, flap: R.flap ? +R.flap.position.z.toFixed(3) : null, sb: R.sb ? +R.sb.rotation.x.toFixed(2) : null };
  }

  /* ---------- équipements 3D réalistes (07/12/2026 20:30) : mini-manches Airbus ou manches à cornes, vitre des écrans ---------- */
  function lam(c){ return new T.MeshLambertMaterial({ color: c }); }
  function sidestick(){ var g = new T.Group(), blk = lam(0x1a1c1f), gry = lam(0x3b4046);
    var boot = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 0.04, 16), blk); g.add(boot);
    var grip = new T.Group(); grip.position.y = 0.02; g.add(grip); g.userData.grip = grip;
    var stem = new T.Mesh(new T.CylinderGeometry(0.016, 0.019, 0.07, 12), gry); stem.position.y = 0.035; grip.add(stem);
    var hand = new T.Mesh(new T.CylinderGeometry(0.022, 0.026, 0.085, 14), blk); hand.position.set(0, 0.105, 0.006); hand.rotation.x = -0.18; grip.add(hand);
    var top = new T.Mesh(new T.SphereGeometry(0.023, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), blk); top.position.set(0, 0.148, -0.002); grip.add(top);
    var red = new T.Mesh(new T.CylinderGeometry(0.007, 0.007, 0.006, 10), new T.MeshBasicMaterial({ color: 0xd11a1a })); red.position.set(0.008, 0.162, -0.006); grip.add(red);
    var trig = new T.Mesh(new T.BoxGeometry(0.012, 0.025, 0.01), gry); trig.position.set(0, 0.12, -0.03); grip.add(trig);
    var plate = new T.Mesh(new T.BoxGeometry(0.11, 0.008, 0.13), lam(0x2a2e33)); plate.position.y = -0.02; g.add(plate);
    return g; }
  function yoke(){ var g = new T.Group(), blk = lam(0x1c1e21), gry = lam(0x4a4f55);
    var col = new T.Mesh(new T.CylinderGeometry(0.03, 0.035, 0.55, 12), gry); col.position.y = -0.28; g.add(col);
    var wheel = new T.Group(); g.add(wheel); g.userData.wheel = wheel;
    var hub = new T.Mesh(new T.BoxGeometry(0.12, 0.06, 0.05), blk); wheel.add(hub);
    [-1, 1].forEach(function(sd){ var arm = new T.Mesh(new T.BoxGeometry(0.12, 0.025, 0.03), blk); arm.position.set(sd * 0.11, 0.0, 0); wheel.add(arm);
      var horn = new T.Mesh(new T.CylinderGeometry(0.018, 0.02, 0.13, 10), blk); horn.position.set(sd * 0.17, 0.045, 0); horn.rotation.z = sd * 0.15; wheel.add(horn);
      var ptt = new T.Mesh(new T.BoxGeometry(0.012, 0.012, 0.012), new T.MeshBasicMaterial({ color: 0xc9b037 })); ptt.position.set(sd * 0.17, 0.115, -0.012); wheel.add(ptt); });
    var chrono = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.012, 16), new T.MeshBasicMaterial({ color: 0x0c0e10 })); chrono.rotation.x = Math.PI / 2; chrono.position.set(0, 0.0, -0.028); wheel.add(chrono);
    return g; }
  var glassTex = (function(){ var c = document.createElement('canvas'); c.width = 128; c.height = 128; var q = c.getContext('2d'), lg = q.createLinearGradient(0, 0, 128, 128);
    lg.addColorStop(0, 'rgba(255,255,255,.5)'); lg.addColorStop(0.42, 'rgba(255,255,255,.12)'); lg.addColorStop(0.43, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = lg; q.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  R.eq = { sticks: [], yokes: [], glass: [] };
  function equip(){
    R.eq.sticks.concat(R.eq.yokes).forEach(function(o){ if (o.parent) o.parent.remove(o); }); R.eq.sticks = []; R.eq.yokes = []; R.eq.glass = [];
    var g = P3D.P.children[0]; if (!g || typeof A === 'undefined' || A.kind !== 'fw') return; var cx = -A.eye[0], k = typeof ACK !== 'undefined' ? ACK : '';
    if (k === 'a320' || k === 'a350' || k === 'a330' || (typeof AL === 'function' && AL() && k !== 'b777')) [-1, 1].forEach(function(sd){ var st = sidestick(); st.position.set(cx + sd * 0.92, -0.54, -0.33); g.add(st); R.eq.sticks.push(st); });
    else [0, 2 * cx].forEach(function(x){ var y = yoke(); y.position.set(x, -0.5, -0.6); g.add(y); R.eq.yokes.push(y); });
    glassUp();
  }
  function glassUp(){
    try { (P3D.screens() || []).forEach(function(Sc){ if (!Sc.m) return; if (Sc.m.userData.p3rGlass) { if (R.eq.glass.indexOf(Sc.m.userData.p3rGlass) < 0) R.eq.glass.push(Sc.m.userData.p3rGlass); return; } var w = Sc.m.geometry.parameters.width || 0.2, h = Sc.m.geometry.parameters.height || 0.2;
      var gl = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: glassTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.12 }));
      gl.position.z = 0.002; gl.renderOrder = 3; Sc.m.add(gl); Sc.m.userData.p3rGlass = gl; R.eq.glass.push(gl); }); } catch (e) {}
  }
  function equipAnim(){ if (!R.eq.glass.length || (R.tk = (R.tk || 0) + 1) % 60 === 0) glassUp(); var rl = (typeof IN !== 'undefined' && IN.roll) || 0, pt = (typeof IN !== 'undefined' && IN.pitch) || 0;
    if (typeof AP !== 'undefined' && AP.on && typeof S !== 'undefined') { rl = Math.max(-1, Math.min(1, (S.ph || 0) * 0.6)); }
    R.eq.sticks.forEach(function(st){ var gp = st.userData.grip; gp.rotation.z = -rl * 0.28; gp.rotation.x = pt * 0.28; });
    R.eq.yokes.forEach(function(y){ y.userData.wheel.rotation.z = -rl * 0.9; y.position.z = -0.6 + pt * 0.06; });
    var night = (typeof SKY !== 'undefined' && SKY.u && SKY.u.night) ? SKY.u.night.value : 0; R.eq.glass.forEach(function(gl){ gl.material.opacity = 0.12 * (1 - night * 0.85); }); }

  /* ---------- manettes 3D tactiles (07/12/2026 21:45 : « les manettes, écrans et boutons doivent être absolument tactiles, mobiles et
     réactifs ») : on saisit au doigt ou à la souris la manette de poussée (glisser vers l'avant = plus de poussée), le levier de volets
     (glisser de cran en cran) ; un toucher sur le levier d'aérofreins le sort ou le rentre. Le regard ne bouge pas pendant la saisie. */
  var ray = new T.Raycaster(), nd2 = new T.Vector2(), DR = null; R.drags = 0;
  function grabbables(){ var L = []; R.levers.forEach(function(q){ L.push([q.l, 'thr']); if (q.h) L.push([q.h, 'thr']); });
    if (R.flap) R.flap.traverse(function(o){ if (o.isMesh) L.push([o, 'flap']); }); if (R.sb) R.sb.traverse(function(o){ if (o.isMesh) L.push([o, 'sb']); }); return L; }
  function hitLever(x, y){ if (!P3D.active || !P3D.active()) return null; var G = grabbables(); if (!G.length) return null;
    nd2.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); camera.updateMatrixWorld(); ray.setFromCamera(nd2, camera);
    var hits = ray.intersectObjects(G.map(function(g){ return g[0]; }), false); if (!hits.length) {
      // tolérance tactile : on cherche la manette la plus proche du doigt à l'écran (≤ 44 px)
      var best = null, bd = 44, v = new T.Vector3(); G.forEach(function(g){ g[0].getWorldPosition(v); v.project(camera); var sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight, d = Math.hypot(sx - x, sy - y); if (v.z < 1 && d < bd) { bd = d; best = g; } });
      return best ? best[1] : null; }
    var o = hits[0].object; for (var i = 0; i < G.length; i++) if (G[i][0] === o) return G[i][1]; return null; }
  function haptic(){ try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} }
  function flapTo(i){ try { var n = A.flaps.length - 1; i = Math.max(0, Math.min(n, i)); if (i === S.flap) return; if (typeof pedSet === 'function') pedSet('flapL', A.flaps[i].n); else S.flap = i; if (S.flap !== i) S.flap = i; try { pedSync(); } catch (e) {} haptic(); } catch (e) {} }
  var cv = renderer.domElement;
  function onScene(t){ return t && (t === cv || t.tagName === 'CANVAS' || t.id === 'stage' || t.id === 'ps-wx'); }   // la vue 3D (des calques transparents peuvent la recouvrir)
  addEventListener('pointerdown', function(e){ if (!onScene(e.target)) return; var k = hitLever(e.clientX, e.clientY); if (!k) return; e.stopImmediatePropagation(); e.preventDefault();
    R.lastK = k; DR = { k: k, id: e.pointerId, y: e.clientY, thr: S.thr || 0, flap: S.flap || 0, moved: false }; haptic(); R.drags++; }, true);
  addEventListener('pointermove', function(e){ if (!DR || e.pointerId !== DR.id) return; e.stopImmediatePropagation(); var dy = DR.y - e.clientY; if (Math.abs(dy) > 4) DR.moved = true;
    if (DR.k === 'thr') { S.thr = Math.max(0, Math.min(1, DR.thr + dy / 160)); if (typeof AP !== 'undefined' && AP.ath && Math.abs(dy) > 8) { /* reprise manuelle : l'automanette reste armée mais la poussée suit la main */ } }
    else if (DR.k === 'flap') flapTo(DR.flap + Math.round(-dy / 45)); }, true);
  function up(e){ if (!DR || e.pointerId !== DR.id) return; e.stopImmediatePropagation(); if (DR.k === 'sb' && !DR.moved) { S.spoil = !S.spoil; try { pedSync(); } catch (er) {} haptic(); } DR = null; }
  addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  R.hitLever = hitLever; R.flapTo = flapTo;
  var _pc = placeCamera;
  placeCamera = function(){
    _pc.apply(this, arguments);
    try {
      if (!P3D.P.visible) return;
      var sig = P3D.P.children.length + ':' + (typeof ACK !== 'undefined' ? ACK : '');
      if (sig !== R.sig) { R.sig = sig; enhance(); levers(); equip(); var nm = 0, ne = 0; P3D.P.traverse(function(o){ if (o.userData && o.userData.__p3r) { if (o.isLineSegments) ne++; else if (o.isMesh) nm++; } }); R.meshes = nm; R.edges = ne; }   // totaux réels (le poste peut être reconstruit)
      animate(); equipAnim();
    } catch (e) { if (!R.err) R.err = String(e && e.message || e); }
  };
})();`;
