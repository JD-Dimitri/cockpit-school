/**
 * GO_3D_SUP — LOT S3 « Aéroport et balisage » + S1.3 halos (->go_ss_aut, 07/12/2026).
 *
 * Existant dans le moteur (conservé) : feux de bord de piste blancs (ambre aux extrémités), 15 feux d'approche par extrémité,
 * feux de bord de taxiway bleus, barres d'arrêt rouges, allumés la nuit.
 * Ajouts, d'après l'OACI Annexe 14 (couleurs et espacements usuels, positions [CALCULÉ] depuis les pistes réelles du moteur) :
 *  S3.1 seuil vert et fin de piste rouge, feux d'axe tous les 15 m (blancs, puis alternés rouge/blanc à 900 m de l'extrémité,
 *       rouges sur les 300 derniers mètres), zone de toucher (barrettes blanches sur 900 m), rampe d'approche à barrettes
 *       sur 900 m avec barre transversale à 300 m et éclats séquentiels (« lapin ») ;
 *  S3.2 PAPI : 4 feux à gauche, à 300 m du seuil ; chaque feu est blanc ou rouge selon l'angle sous lequel on le voit
 *       (transitions 3°30′, 3°10′, 2°50′, 2°30′) : 2 blancs + 2 rouges = sur le plan de 3° ; visible de jour comme de nuit ;
 *  S3.3 axe de taxiway vert (feux tous les 30 m) ;
 *  S3.4 sol mouillé : sous la pluie, halo plus large et plus lumineux des feux (reflets) ;
 *  S1.3 halos doux autour de tous les feux au sol la nuit (couche additive, sans post-traitement lourd).
 */
export const AEROPORT3D_EXT = String.raw`(function(){
  if (window.__PS_APT3D__ || typeof THREE === 'undefined' || typeof buildAirport !== 'function' || typeof ecef !== 'function') return;
  var T = THREE, AP = window.__PS_APT3D__ = { rw: 0, papi: [], halos: [], seq: [], tx: 0, err: '', wet: false };
  function pts(list, size, extra){ var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(list.c, 3));
    var m = new T.PointsMaterial(Object.assign({ size: size, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }, extra || {}));
    return new T.Points(g, m); }
  var haloTex = (function(){ var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  function halo(points){ var h = new T.Points(points.geometry, new T.PointsMaterial({ size: 12, map: haloTex, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false, blending: T.AdditiveBlending }));
    h.position.copy(points.position); h.visible = false; AP.halos.push(h); return h; }
  function addLit(group, L, size, noHalo){ if (!L.p.length) return null; var p = pts(L, size); p.position.copy(group); p.visible = false; world.add(p); RWL.push(p); if (!noHalo) { var h = halo(p); world.add(h); RWL.push(h); } return p; }

  function runway(a, r){
    var ra = r[0], rb = r[1], la1 = r[2], lo1 = r[3], la2 = r[4], lo2 = r[5], wft = isFinite(r[6]) ? r[6] : 150, h = a.elev + 0.3;
    var A = ecef(la1, lo1, h), B = ecef(la2, lo2, h), C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], up = enuBasis((la1 + la2) / 2, (lo1 + lo2) / 2).U;
    var f = new T.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), Lr = f.length(); f.normalize();
    var U = new T.Vector3(up[0], up[1], up[2]), rt = new T.Vector3().crossVectors(f.clone().negate(), U).normalize(), w = wft * FT;
    var origin = new T.Vector3(C[0], C[1], C[2]);
    /* point à « s » mètres le long de l'axe depuis A, décalé de « d » mètres à droite, « z » mètres au-dessus */
    function P(s, d, z){ return [A[0] - C[0] + f.x * s + rt.x * d + U.x * z, A[1] - C[1] + f.y * s + rt.y * d + U.y * z, A[2] - C[2] + f.z * s + rt.z * d + U.z * z]; }
    var lit = { p: [], c: [] }, add = function(q, c){ lit.p.push(q[0], q[1], q[2]); lit.c.push(c[0], c[1], c[2]); };
    var GRN = [0.2, 1, 0.35], RED = [1, 0.12, 0.08], WHT = [1, 0.97, 0.9];
    /* seuils verts / fins rouges, aux deux extrémités */
    for (var k = -6; k <= 6; k++) { var d = k / 6 * (w / 2); add(P(-3, d, 0.6), GRN); add(P(Lr + 3, d, 0.6), GRN); add(P(1.5, d, 0.6), RED); add(P(Lr - 1.5, d, 0.6), RED); }
    /* axe : tous les 15 m */
    for (var s = 15; s < Lr - 10; s += 15) { var e = Math.min(s, Lr - s), c2 = e < 300 ? RED : (e < 900 ? ((Math.round(s / 15) % 2) ? RED : WHT) : WHT); add(P(s, 0, 0.45), c2); }
    /* zone de toucher : 900 m après chaque seuil, barrettes de 3 feux de part et d'autre de l'axe, tous les 30 m */
    if (w > 35) for (var t2 = 60; t2 <= Math.min(900, Lr / 2 - 60); t2 += 30) [t2, Lr - t2].forEach(function(sv){ [-1, 1].forEach(function(sd){ for (var j = 0; j < 3; j++) add(P(sv, sd * (9 + j * 1.5), 0.45), WHT); }); });
    addLit(origin, lit, 3);
    /* rampe d'approche (900 m) : barrettes de 5 feux tous les 30 m, barre transversale à 300 m, éclats séquentiels */
    var app = { p: [], c: [] }, seq = { p: [], c: [] };
    [[0, -1], [Lr, 1]].forEach(function(E){ var s0 = E[0], sg = E[1];
      for (var dd = 30; dd <= 900; dd += 30) { for (var j = -2; j <= 2; j++) { var q = P(s0 + sg * dd, j * 1.1, 1.5 + dd * 0.004); app.p.push(q[0], q[1], q[2]); app.c.push(1, 0.95, 0.82); }
        if (dd >= 330) { var q2 = P(s0 + sg * dd, 0, 2 + dd * 0.004); seq.p.push(q2[0], q2[1], q2[2]); seq.c.push(0, 0, 0); } }
      for (var j2 = -10; j2 <= 10; j2++) if (Math.abs(j2) > 2) { var q3 = P(s0 + sg * 300, j2 * 1.5, 2.6); app.p.push(q3[0], q3[1], q3[2]); app.c.push(1, 0.95, 0.82); } });
    addLit(origin, app, 3);
    var sq = pts(seq, 6); sq.position.copy(origin); sq.visible = false; world.add(sq); RWL.push(sq); AP.seq.push({ p: sq, n: seq.p.length / 3 });
    /* PAPI : à gauche du sens d'atterrissage, 300 m après chaque seuil */
    [[0, 1], [Lr, -1]].forEach(function(E){ var s0 = E[0], sg = E[1], pp = { p: [], c: [] };
      for (var i = 0; i < 4; i++) { var q = P(s0 + sg * 300, -sg * (w / 2 + 15 + i * 9), 1.0); pp.p.push(q[0], q[1], q[2]); pp.c.push(1, 1, 1); }
      var pm = pts(pp, 5); pm.position.copy(origin); world.add(pm);
      AP.papi.push({ p: pm, origin: origin.clone(), up: U.clone(), base: new T.Vector3(pp.p[0], pp.p[1], pp.p[2]), rw: sg > 0 ? ra : rb, angles: [3.5, 3 + 10 / 60, 2 + 50 / 60, 2.5] }); });
    AP.rw++;
  }
  var orig = buildAirport;
  buildAirport = function(code){
    var had = RWL.length, r = orig.apply(this, arguments);
    try { var a = APTS[code]; if (a && a.rw && !a.__ps3) { a.__ps3 = true; a.rw.forEach(function(rw){ runway(a, rw); }); } } catch (e) { AP.err = String(e && e.message || e); }
    return r;
  };
  /* axe de taxiway vert */
  function taxi(code){ var G = GN[code], ap = APTS[code]; if (!G || !ap || ap.__ps3tx) return; ap.__ps3tx = true;
    var hh = ap.elev, O = ecef(ap.lat, ap.lon, hh), L = { p: [], c: [] };
    G.a.forEach(function(ar){ if (ar[3]) return; var n1 = G.n[ar[0]], n2 = G.n[ar[1]], p1 = ecef(n1[0], n1[1], hh + 0.5), p2 = ecef(n2[0], n2[1], hh + 0.5);
      var len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]), k = Math.max(1, Math.round(len / 30));
      for (var j = 0; j < k; j++) { var t = j / k; L.p.push(p1[0] + (p2[0] - p1[0]) * t - O[0], p1[1] + (p2[1] - p1[1]) * t - O[1], p1[2] + (p2[2] - p1[2]) * t - O[2]); L.c.push(0.15, 0.95, 0.3); } });
    addLit(new T.Vector3(O[0], O[1], O[2]), L, 1.6, true); AP.tx++; }   // feux d'axe de taxiway : petits, sans halo (directionnels, peu visibles depuis l'approche)
  if (typeof buildTaxiways === 'function') { var ot = buildTaxiways;
    buildTaxiways = function(code){ var r = ot.apply(this, arguments); try { if (TX.built[code]) taxi(code); } catch (e) { AP.err = String(e && e.message || e); } return r; }; }

  /* chaque image : PAPI selon l'angle de vue, éclats séquentiels, halos mouillés */
  var cw = new T.Vector3(), tmp = new T.Vector3(), wl = new T.Matrix4();
  var _pc = placeCamera;
  placeCamera = function(){
    _pc.apply(this, arguments);
    try {
      var night = (typeof SKY !== 'undefined' && SKY.u && SKY.u.night) ? SKY.u.night.value : 0, now = performance.now();
      world.updateMatrixWorld(true); wl.copy(world.matrixWorld).invert(); cw.copy(camera.position).applyMatrix4(wl);
      AP.papi.forEach(function(P){ var lp = tmp.copy(P.base).add(P.origin), d = cw.clone().sub(lp), dist = d.length(); var col = P.p.geometry.attributes.color;
        P.p.visible = dist < 15000; if (!P.p.visible) return;
        var ang = Math.asin(Math.max(-1, Math.min(1, d.dot(P.up) / Math.max(1, dist)))) * 180 / Math.PI; P.ang = ang;
        P.white = 0; for (var i = 0; i < 4; i++) { var wht = ang > P.angles[i]; if (wht) P.white++; col.setXYZ(i, 1, wht ? 1 : 0.1, wht ? 1 : 0.06); } col.needsUpdate = true;
        P.p.material.size = night > 0.4 ? 5 : 4; });
      var ph = (now / 1000 * 2) % 1;
      AP.seq.forEach(function(S2){ var col = S2.p.geometry.attributes.color, n = S2.n / 2, on = Math.floor(ph * n);
        for (var i = 0; i < S2.n; i++) { var k = i % n, b = (n - 1 - k) === on ? 1 : 0; col.setXYZ(i, b, b, b); } col.needsUpdate = true; });
      var wet = false; try { var wx = typeof wxHere === 'function' ? wxHere() : (typeof SND !== 'undefined' && SND.wxHere ? SND.wxHere() : null); wet = !!(wx && (wx.rain > 0.15 || wx.ts)); } catch (e) {}
      AP.wet = wet; AP.halos.forEach(function(h){ h.material.size = wet ? 22 : 12; h.material.opacity = wet ? 0.5 : 0.32; });
    } catch (e) { if (!AP.err) AP.err = String(e && e.message || e); }
  };
  /* aéroports et voies déjà construits au démarrage du moteur (avant cette extension) */
  try { Object.keys(APTS).forEach(function(k){ var a = APTS[k]; if (a && a.rw && a.rw.length && !a.heli && !a.__ps3) { a.__ps3 = true; a.rw.forEach(function(rw){ try { runway(a, rw); } catch (e) { AP.err = String(e && e.message || e); } }); } }); } catch (e) { AP.err = String(e && e.message || e); }
  try { Object.keys(TX.built || {}).forEach(function(k){ if (TX.built[k]) taxi(k); }); } catch (e) { AP.err = String(e && e.message || e); }
})();`;
