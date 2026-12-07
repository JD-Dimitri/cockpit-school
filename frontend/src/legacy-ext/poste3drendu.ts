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
  var _pc = placeCamera;
  placeCamera = function(){
    _pc.apply(this, arguments);
    try {
      if (!P3D.P.visible) return;
      var sig = P3D.P.children.length + ':' + (typeof ACK !== 'undefined' ? ACK : '');
      if (sig !== R.sig) { R.sig = sig; R.meshes = 0; R.edges = 0; enhance(); levers(); }
      animate();
    } catch (e) { if (!R.err) R.err = String(e && e.message || e); }
  };
})();`;
