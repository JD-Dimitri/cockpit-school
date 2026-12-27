/**
 * GO_3D_SUP — LOT S4 « Avion vu de l'extérieur » (->go_ss_aut, 07/12/2026).
 *
 * S4.1 Feux : de jour aussi (en vrai, les feux de navigation, l'anticollision et les strobes s'allument de jour ; avant,
 *      ils n'apparaissaient que la nuit), plus petits de jour ; faisceau des phares d'atterrissage la nuit ; hublots éclairés
 *      (cabine allumée) vus de dehors la nuit ; feux des avions du trafic (TCAS) allumés selon le même principe.
 * S4.2 Gouvernes animées : volets (Fowler : reculent et s'abaissent selon le cran réel), becs de bord d'attaque, spoilers /
 *      aérofreins (sortis au toucher, ou par la manette), ailerons qui braquent avec le manche.
 *      Les panneaux sont construits sur le bord de fuite et le bord d'attaque réels de l'aile du modèle (lus dans sa géométrie).
 * S4.3 Train qui rentre et sort en ~8 s (au lieu d'apparaître ou disparaître d'un coup) ; fumée des pneus au toucher.
 * S4.4 Caméras « cinéma » en vue extérieure : côté, face, trois-quarts arrière, plongée, et vue de l'aile par le hublot.
 * Rien n'est retiré du moteur : tout se pose par-dessus, et s'il manque une pièce (aile introuvable…), l'élément est ignoré.
 */
export const EXTERIEUR3D_EXT = String.raw`(function(){
  if (window.__PS_EXT3D__ || typeof THREE === 'undefined' || typeof placeCamera !== 'function' || typeof S === 'undefined') return;
  var T = THREE, X = window.__PS_EXT3D__ = { model: null, panels: [], wings: 0, gearP: 1, smoke: [], err: '', cam: -1, beam: null };
  var D2 = Math.PI / 180;

  /* ---------- aile : bords d'attaque et de fuite lus dans la géométrie ---------- */
  function wingsOf(M){
    var inv = new T.Matrix4().copy(M.matrixWorld).invert(), list = [], all = new T.Box3();
    M.traverse(function(o){ if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.isInstancedMesh) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      var bb = o.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); all.union(bb);
      list.push({ o: o, bb: bb }); });
    // le modèle contient aussi l'aérogare et la passerelle : on se règle sur la longueur réelle de l'appareil
    var len = (A.ext && A.ext.len) || 30;
    var W = list.filter(function(w){ var bx = w.bb.max.x - w.bb.min.x, by = w.bb.max.y - w.bb.min.y, zc = (w.bb.min.z + w.bb.max.z) / 2;
      return !w.o.userData.__ext3d && bx > len * 0.22 && bx < len * 1.4 && by < bx * 0.4 && Math.abs(zc) < len * 0.4 && w.bb.max.z - w.bb.min.z < len * 0.6
        && (w.bb.min.x > -0.6 || w.bb.max.x < 0.6) && Math.max(Math.abs(w.bb.min.x), Math.abs(w.bb.max.x)) < len * 1.3; });
    W.sort(function(a, b){ return (b.bb.max.x - b.bb.min.x) - (a.bb.max.x - a.bb.min.x); });
    var L = W.filter(function(w){ return w.bb.max.x <= 0.6; })[0], R = W.filter(function(w){ return w.bb.min.x >= -0.6; })[0];
    return [L, R].filter(Boolean).map(function(w){ return profile(w, inv); }).filter(Boolean);
  }
  function profile(w, inv){
    var o = w.o, p = o.geometry.attributes.position, m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), v = new T.Vector3();
    var side = (w.bb.min.x + w.bb.max.x) > 0 ? 1 : -1, x0 = side > 0 ? w.bb.min.x : w.bb.max.x, x1 = side > 0 ? w.bb.max.x : w.bb.min.x, N = 24, B = [];
    for (var i = 0; i < N; i++) B.push({ le: 1e9, te: -1e9, yt: -1e9, yte: 0, yle: 0, n: 0 });
    var step = Math.max(1, Math.floor(p.count / 6000));
    for (var k = 0; k < p.count; k += step) { v.fromBufferAttribute(p, k).applyMatrix4(m);
      var f = (v.x - x0) / (x1 - x0); if (f < 0 || f > 1) continue; var b = B[Math.min(N - 1, Math.floor(f * N))]; b.n++;
      if (v.z < b.le) { b.le = v.z; b.yle = v.y; } if (v.z > b.te) { b.te = v.z; b.yte = v.y; } if (v.y > b.yt) b.yt = v.y; }
    // aile peu détaillée (quelques sommets à l'emplanture et au saumon) : les cases vides sont interpolées entre les cases pleines
    var full = []; B.forEach(function(b, j){ if (b.n) full.push(j); }); if (full.length < 2) return null;
    for (var j = 0; j < N; j++) if (!B[j].n) { var lo = null, hi = null; full.forEach(function(q){ if (q < j) lo = q; if (q > j && hi === null) hi = q; });
      if (lo === null) lo = hi; if (hi === null) hi = lo; var A0 = B[lo], A1 = B[hi], t = hi === lo ? 0 : (j - lo) / (hi - lo);
      B[j] = { n: 0, le: A0.le + (A1.le - A0.le) * t, te: A0.te + (A1.te - A0.te) * t, yt: A0.yt + (A1.yt - A0.yt) * t, yte: A0.yte + (A1.yte - A0.yte) * t, yle: A0.yle + (A1.yle - A0.yle) * t }; }
    return { side: side, x0: x0, x1: x1, B: B, mat: o.material, at: function(f){ var b = B[Math.min(N - 1, Math.max(0, Math.floor(f * N)))]; return { x: x0 + (x1 - x0) * f, le: b.le, te: b.te, yt: b.yt, yte: b.yte, yle: b.yle, c: b.te - b.le }; } };
  }
  /* panneau articulé : charnière le long de [a,b] (à la profondeur de corde « ch »), panneau vers l'arrière (dir +1) ou l'avant (−1) */
  function panel(M, wg, f0, f1, kind, chord, dir, yKey){
    var a = wg.at(f0), b = wg.at(f1), edgeA = dir > 0 ? a.te : a.le, edgeB = dir > 0 ? b.te : b.le;
    var ca = a.c * chord, cb = b.c * chord, yA = a[yKey], yB = b[yKey];
    var hA = new T.Vector3(a.x, yA, edgeA - dir * ca), hB = new T.Vector3(b.x, yB, edgeB - dir * cb);
    var piv = new T.Object3D(); piv.position.copy(hA).add(hB).multiplyScalar(0.5);
    var ax = hB.clone().sub(hA), Lh = ax.length(); ax.normalize(); if (ax.x < 0) ax.negate();   // repère direct : x vers la droite, y en haut, z vers l'arrière, sur les deux ailes
    var zAft = new T.Vector3(0, 0, 1), yUp = new T.Vector3().crossVectors(zAft, ax).normalize(); if (yUp.y < 0) yUp.negate(); var zz = new T.Vector3().crossVectors(ax, yUp).normalize();
    piv.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ax, yUp, zz));
    var c = (ca + cb) / 2, mat = (wg.mat && wg.mat.clone) ? wg.mat.clone() : new T.MeshLambertMaterial({ color: 0xe9ecef }); mat.side = T.DoubleSide;
    if (kind === 'spoiler') mat.color && mat.color.multiplyScalar(0.92);
    var geo = new T.BoxGeometry(Lh * 0.98, Math.max(0.03, c * 0.06), c); geo.translate(0, 0, dir * c / 2);
    var mesh = new T.Mesh(geo, mat); mesh.userData.__ext3d = true; piv.add(mesh);
    var gap = new T.Mesh(new T.BoxGeometry(Lh * 0.96, 0.02, c * 0.12), new T.MeshBasicMaterial({ color: 0x1b1f24 })); gap.position.set(0, -0.02, dir * c * 0.06); gap.userData.__ext3d = true; piv.add(gap);
    piv.visible = false; piv.userData = { q0: piv.quaternion.clone(), kind: kind, side: wg.side, dir: dir, c: c, base: piv.position.clone(), zz: zz.clone() }; M.add(piv); return piv;
  }
  function build(M){
    X.panels.forEach(function(p){ if (p.parent) p.parent.remove(p); }); X.panels = []; X.wings = 0;
    try { M.updateMatrixWorld(true); var W = M.userData.raf3d ? [] : wingsOf(M);   /* 27/12/2026 : le Rafale n'a ni volets ni aérofreins d'avion de ligne ; ses élevons sont dans rafale3d.ts */ X.wings = W.length;
      W.forEach(function(wg){
        [[0.10, 0.40], [0.40, 0.72]].forEach(function(s){ X.panels.push(panel(M, wg, s[0], s[1], 'flap', 0.26, 1, 'yte')); });
        [[0.74, 0.95]].forEach(function(s){ X.panels.push(panel(M, wg, s[0], s[1], 'aileron', 0.24, 1, 'yte')); });
        [[0.16, 0.36], [0.36, 0.56], [0.56, 0.72]].forEach(function(s){ X.panels.push(panel(M, wg, s[0], s[1], 'spoiler', 0.16, 1, 'yt')); });
        [[0.16, 0.55], [0.55, 0.95]].forEach(function(s){ X.panels.push(panel(M, wg, s[0], s[1], 'slat', 0.13, -1, 'yle')); });
      });
      /* les spoilers se posent sur l'extrados, juste devant les volets */
      X.panels.forEach(function(p){ if (p.userData.kind !== 'spoiler') return; var u = p.userData; p.position.copy(u.base).addScaledVector(u.zz, -u.c * 1.4); p.position.y += 0.05; u.base = p.position.clone(); });
    } catch (e) { X.err = String(e && e.message || e); }
  }
  function flapFrac(){ try { var n = A.flaps.length - 1; if (n <= 0) return 0; var nm = parseFloat(A.flaps[S.flap].n); var mx = parseFloat(A.flaps[n].n);
      if (isFinite(nm) && isFinite(mx) && mx >= 10) return Math.min(1, nm / mx); return S.flap / n; } catch (e) { return 0; } }
  var cur = {}, lastPh = 0, lastT = performance.now(), wasGround = true;
  function ease(k, want, rate, dt){ var c0 = cur[k] == null ? want : cur[k]; c0 += Math.max(-rate * dt, Math.min(rate * dt, want - c0)); cur[k] = c0; return c0; }
  function surfaces(dt){
    var ff = ease('flap', flapFrac(), 0.12, dt), fdeg = ff * 35, slat = ease('slat', S.flap > 0 ? 1 : 0, 0.25, dt);
    var spWant = 0; if (S.spoil) spWant = S.onGround ? 1 : 0.5; var sp = ease('sp', spWant, 1.6, dt);
    var bankRate = typeof S.ph === 'number' ? (S.ph - lastPh) / Math.max(dt, 0.001) : 0; lastPh = S.ph || 0;
    var rin = (typeof IN !== 'undefined' && IN.roll) || 0, ail = ease('ail', Math.max(-1, Math.min(1, rin + bankRate * 2)), 3, dt);
    X.panels.forEach(function(p){ var u = p.userData, th = 0, back = 0;
      if (u.kind === 'flap') { th = fdeg * D2; back = ff * 0.45 * u.c; }
      else if (u.kind === 'slat') { th = -slat * 20 * D2; back = -slat * 0.25 * u.c; }   // bec : vers l'avant et vers le bas
      else if (u.kind === 'spoiler') th = -sp * 45 * D2;
      else if (u.kind === 'aileron') th = ail * u.side * -16 * D2;
      p.quaternion.copy(u.q0); p.position.copy(u.base).addScaledVector(u.zz, back * u.dir);
      p.visible = Math.abs(th) > 0.6 * D2 || Math.abs(back) > 0.02;
      p.rotateX(u.kind === 'slat' ? -th : th); });
    X.state = { flap: +fdeg.toFixed(1), slat: +slat.toFixed(2), spoiler: +sp.toFixed(2), aileron: +ail.toFixed(2), visible: X.panels.filter(function(p){ return p.visible; }).length };
  }
  /* ---------- train ---------- */
  /* Nez de l'A320 : arrondi comme sur l'avion réel ; le modèle finissait en cône pointu (27/12/2026). Seul le radôme est repris, devant les vitres. */
  function nezRond(g){ if (typeof ACK === 'undefined' || ACK !== 'a320') return; g.traverse(function(o){ var P = o.isMesh && o.geometry && !o.geometry.parameters && o.geometry.attributes.position; if (!P || P.count < 300 || o.geometry.userData.nez) return; o.geometry.computeBoundingBox(); var b = o.geometry.boundingBox; if (Math.abs(b.min.z + 18.78) > 0.05 || b.max.z < 15) return; o.geometry.userData.nez = 1;
    for (var i = 0; i < P.count; i++) { var z = P.getZ(i); if (z > -17.45) continue; if (z > -18.6 && z < -18.5) { z = -18.68; P.setZ(i, z); } var u = Math.max(0, (z + 18.78) / 3.9), x = P.getX(i), y = P.getY(i), cy = z < -18.7 ? -0.35 : z < -18.4 ? -0.33 : z < -18 ? -0.26 : -0.18, r0 = Math.hypot(x, y - cy); if (r0 < 1e-4) continue; var r1 = Math.max(0.08, 1.975 * Math.pow(1 - Math.pow(1 - u, 2.1), 0.62)), k = Math.min(1, Math.max(0, (-17.45 - z) / 0.6)); P.setX(i, x * (1 + (r1 / r0 - 1) * k)); P.setY(i, cy + (y - cy) * (1 + (r1 / r0 - 1) * k)); }
    P.needsUpdate = true; o.geometry.computeVertexNormals(); }); }
  /* Portes de l'A320 : c'étaient des planches plates dressées contre un fuselage rond ; elles suivent maintenant la peau, relevée point par point (27/12/2026) */
  function portesRondes(g){ var L = []; g.traverse(function(o){ var p = o.isMesh && o.geometry && o.geometry.type === 'BoxGeometry' && o.geometry.parameters; if (p && p.width === 0.04 && p.height === 1.85) L.push(o); }); if (!L.length) return; g.updateMatrixWorld(true);
    var rc = new T.Raycaster(), a = new T.Vector3(), b = new T.Vector3(); rc.camera = camera; L.forEach(function(o){ o.visible = false; }); var peau = []; g.traverse(function(o){ if (o.isMesh && !o.isInstancedMesh && o.geometry && !o.geometry.parameters && L.indexOf(o) < 0) peau.push(o); });
    L.forEach(function(o){ var s = o.position.x < 0 ? -1 : 1, NY = 14, NZ = 4, P = [], I = [], x = s * 1.97; for (var i = 0; i <= NY; i++) for (var j = 0; j <= NZ; j++) { var y = o.position.y - 0.925 + 1.85 * i / NY, z = o.position.z - 0.41 + 0.82 * j / NZ; a.set(s * 6, y, z); b.set(0, y, z); g.localToWorld(a); g.localToWorld(b); rc.set(a, b.sub(a).normalize()); rc.far = 7; var h = rc.intersectObjects(peau, false)[0]; if (h) { var q = g.worldToLocal(h.point.clone()); if (Math.abs(q.x) > 0.8 && Math.abs(q.x) < 2.2) x = q.x; } P.push(x + s * 0.012, y, z); }
      for (i = 0; i < NY; i++) for (j = 0; j < NZ; j++) { var k = i * (NZ + 1) + j; if (s > 0) I.push(k, k + NZ + 1, k + 1, k + 1, k + NZ + 1, k + NZ + 2); else I.push(k, k + 1, k + NZ + 1, k + 1, k + NZ + 2, k + NZ + 1); } var G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); o.geometry.dispose(); o.geometry = G; o.position.set(0, 0, 0); o.visible = true; o.material = o.material.clone(); o.material.side = T.DoubleSide; o.material.color.set(0xe9ecef);
      var B = [], add = function(i, j){ var k = (i * (NZ + 1) + j) * 3; B.push(new T.Vector3(P[k] + s * 0.006, P[k + 1], P[k + 2])); }; for (i = 0; i <= NY; i++) add(i, 0); for (j = 1; j <= NZ; j++) add(NY, j); for (i = NY - 1; i >= 0; i--) add(i, NZ); for (j = NZ - 1; j >= 0; j--) add(0, j); o.add(new T.Line(new T.BufferGeometry().setFromPoints(B), new T.LineBasicMaterial({ color: 0x4a5560 }))); }); }
  function gear(dt){ var u = MODEL.userData; if (!u.gear) return; var want = (S.onGround || S.gear !== false) ? 1 : 0;
    /* 27/12/2026 (auteur : « la roue ne doit pas sortir en vol ») : arrivée directe en vol (étape choisie, croisière) = train déjà rentré, sans voir le repli ; au-dessus de 10 000 ft, un train resté sorti après un saut est rentré */
    var zt = S.alt || 0, saute = X.gearM !== MODEL || Math.abs(zt - (X.gearZ == null ? zt : X.gearZ)) > 60 + dt * 150; X.gearM = MODEL; X.gearZ = zt;
    if (saute && !S.onGround && zt > 3050 && A.gearRetract !== false && ACK !== 'c172' && A.kind === 'fw' && S.gear !== false) { S.gear = false; want = 0; try { pedSync(); } catch (e) {} }
    if (saute && !S.onGround) X.gearP = want; if (saute && !S.onGround && zt > 3050 && SYS.landL === 'ON') SYS.landL = 'OFF';
    X.gearP += Math.max(-dt / 8, Math.min(dt / 8, want - X.gearP)); if (S.onGround) X.gearP = 1;
    /* 27/12/2026 : le train montait d'un bloc et s'écrasait ; les roues dépassaient au-dessus des ailes. Chaque jambe pivote maintenant autour de son attache :
       les jambes principales vers le fuselage, la jambe avant vers l'avant [SIMPLIFIÉ : sens réel sur les avions de ligne ; les trappes ne sont pas dessinées]. */
    var g = u.gear; if (!g.userData.jambes) { var J = {}, bx = new T.Box3(), c = new T.Vector3(); g.updateMatrixWorld(true); var iv = new T.Matrix4().copy(g.matrixWorld).invert();
      g.children.slice().forEach(function(o){ bx.setFromObject(o); if (bx.isEmpty()) return; bx.applyMatrix4(iv); bx.getCenter(c); var k = Math.abs(c.x) < 0.7 ? 'n' : c.x < 0 ? 'g' : 'd', j = J[k] || (J[k] = { L: [], y: -99, x: 0, z: 0, n: 0 }); j.L.push(o); j.y = Math.max(j.y, bx.max.y); j.x += c.x; j.z += c.z; j.n++; });
      g.userData.jambes = Object.keys(J).map(function(k){ var j = J[k], p = new T.Group(); p.position.set(j.x / j.n, j.y, j.z / j.n); g.add(p); p.updateMatrixWorld(true); j.L.forEach(function(o){ p.attach(o); }); return { p: p, k: k }; }); }
    g.visible = X.gearP > 0.02; g.userData.jambes.forEach(function(j){ var a = (1 - X.gearP) * 1.5; if (j.k === 'n') j.p.rotation.x = a; else j.p.rotation.z = j.k === 'g' ? a : -a; }); }
  /* ---------- fumée des pneus au toucher ---------- */
  var smokeTex = (function(){ var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(235,235,235,.85)'); gr.addColorStop(1, 'rgba(235,235,235,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  function touchdown(){ var u = MODEL.userData, pts = [];
    try { if (u.gear) { MODEL.updateMatrixWorld(true); var inv = new T.Matrix4().copy(MODEL.matrixWorld).invert();
        u.gear.traverse(function(o){ if (o.isMesh && o.geometry && o.geometry.type === 'CylinderGeometry') { var v = new T.Vector3(); o.getWorldPosition(v); v.applyMatrix4(inv); if (Math.abs(v.x) > 0.8) pts.push(v); } }); } } catch (e) {}
    if (!pts.length) pts = [new T.Vector3(-3, -A.yOff + 0.3, 1), new T.Vector3(3, -A.yOff + 0.3, 1)];
    pts.slice(0, 8).forEach(function(p){ for (var i = 0; i < 4; i++) { var s = new T.Sprite(new T.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0.8 }));
      s.position.copy(p).add(new T.Vector3((Math.random() - 0.5) * 0.6, 0.2, Math.random() * 0.5)); s.scale.setScalar(1); s.userData = { t: 0, life: 1.8 + Math.random() * 1.2, g: 1.5 + Math.random() }; MODEL.add(s); X.smoke.push(s); } });
  }
  function smoke(dt){ X.smoke = X.smoke.filter(function(s){ var u = s.userData; u.t += dt;
      if (u.t > u.life) { if (s.parent) s.parent.remove(s); s.material.dispose(); return false; }
      s.position.z += (S.V || 0) * dt * 0.9; s.position.y += 0.6 * dt; s.scale.setScalar(1 + u.t * u.g * 2); s.material.opacity = 0.8 * (1 - u.t / u.life); return true; }); }
  /* ---------- feux ---------- */
  function lights(){
    var L = MODEL.userData.L; if (!L) return; var night = (typeof SKY !== 'undefined' && SKY.u && SKY.u.night) ? SKY.u.night.value : 0, nt = night > 0.3;
    var t = (performance.now() / 1000) % 1.2, air = !S.onGround;
    var nav = SYS.navLt === true || (typeof SYS.navLt === 'string' && SYS.navLt !== 'OFF'), strobe = SYS.strobe === 'ON' || (SYS.strobe === 'AUTO' && air) || SYS.strobe === true || (A.kind === 'rw' && SYS.beacon);
    var land = (SYS.landL === 'ON' || SYS.nose === 'T.O') && (!MODEL.userData.gear || X.gearP > 0.9);   /* le phare de roue avant s'éteint train rentré */
    if (!nt) {                                        // de jour : allumés aussi, plus petits (le soleil les écrase)
      [['port', nav], ['stbd', nav], ['tail', nav]].forEach(function(q){ if (L[q[0]]) L[q[0]].visible = q[1]; });
      if (L.bcn) L.bcn.visible = !!SYS.beacon && t < 0.15; if (L.bcn2) L.bcn2.visible = !!SYS.beacon && t < 0.15;
      if (L.strL) L.strL.visible = L.strR.visible = strobe && (t < 0.05 || (t > 0.15 && t < 0.2));
      if (L.land) L.land.visible = land;
    }
    Object.keys(L).forEach(function(k){ var o = L[k]; if (o.userData.s0 == null) o.userData.s0 = o.scale.x; var k2 = nt ? 1 : (/str/.test(k) ? 0.75 : 0.4); o.scale.setScalar(o.userData.s0 * k2); });
    /* faisceau des phares la nuit */
    if (L.land) { if (!X.beam || X.beam.parent !== MODEL) { var cg = new T.ConeGeometry(9, 70, 24, 1, true); cg.translate(0, -35, 0); cg.rotateX(-Math.PI / 2 + 0.06);
        X.beam = new T.Mesh(cg, new T.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0.08, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); MODEL.add(X.beam); }
      X.beam.position.copy(L.land.position); X.beam.visible = land && nt; }
    /* hublots éclairés la nuit (cabine allumée) vus de dehors */
    try { var H = window.__PS_HUB__ && __PS_HUB__.EX(); if (H && H.cards) { var k3 = Math.min(1, night * 1.6); H.cards.forEach(function(cm){ var c = cm.material.color; c.setRGB(0.6 + 0.4 * k3, 0.63 + 0.3 * k3, 0.66 + 0.12 * k3); }); } } catch (e) {}
    /* trafic TCAS : feux allumés comme l'avion */
    try { (TCAS.pool || []).forEach(function(m){ if (!m.visible || !m.userData.L) return; var Lt = m.userData.L;
        if (Lt.port) Lt.port.visible = Lt.stbd.visible = true; if (Lt.tail) Lt.tail.visible = true; if (Lt.bcn) Lt.bcn.visible = t < 0.15; if (Lt.strL) Lt.strL.visible = Lt.strR.visible = t < 0.05 || (t > 0.15 && t < 0.2); }); } catch (e) {}
  }
  /* ---------- caméras cinéma ---------- */
  var CAMS = [['Vue libre', null], ['Côté', [Math.PI / 2, 0.02, 0.85]], ['Face', [Math.PI, 0.06, 0.9]], ['Trois-quarts arrière', [0.5, 0.22, 0.8]], ['Plongée', [0.9, 0.95, 1.1]], ['L\'aile par le hublot', 'win']];
  var btn = document.createElement('button'); btn.id = 'ps-cine'; btn.type = 'button'; btn.textContent = '🎬 Caméra';
  var css = document.createElement('style'); css.textContent = '#ps-cine{position:fixed;z-index:56;left:10px;top:calc(140px + env(safe-area-inset-top,0px));height:40px;padding:0 12px;border-radius:12px;border:2px solid #38bdf8;background:#1e1c19e6;color:#e0f2fe;font:700 14px Barlow Condensed,Inter,sans-serif;letter-spacing:.04em;cursor:pointer;display:none}';
  document.head.appendChild(css); document.body.appendChild(btn);
  function setCam(i){ X.cam = i; var c = CAMS[i]; btn.textContent = '🎬 ' + c[0];
    if (c[1] === 'win') { try { setView('cab'); var sd = A.eye[0] < 0 ? -1 : 1; LK.yaw = LK.ty = -sd * 1.35; LK.pitch = LK.tp = -0.18; } catch (e) {} return; }
    if (c[1]) { try { if (view !== 'ext') setView('ext'); LK.yaw = LK.ty = c[1][0]; LK.pitch = LK.tp = c[1][1]; LK.zoom = LK.tz = c[1][2]; } catch (e) {} } }
  btn.addEventListener('click', function(){ setCam((X.cam + 1 + CAMS.length) % CAMS.length); });
  X.setCam = setCam; X.CAMS = CAMS;

  var _pc = placeCamera;
  placeCamera = function(){
    _pc.apply(this, arguments);
    try {
      var now = performance.now(), dt = Math.min(0.5, (now - lastT) / 1000); lastT = now;
      btn.style.display = (view === 'ext' || (view === 'cab' && X.cam === 5)) && document.getElementById('menu').hidden ? 'block' : 'none';
      if (typeof MODEL === 'undefined' || !MODEL) return;
      if (X.model !== MODEL) { X.model = MODEL; X.gearP = 1; X.smoke = []; X.beam = null; build(MODEL); try { nezRond(MODEL); portesRondes(MODEL); } catch (e) { X.err = 'portes ' + e; } }
      if (!S.onGround) wasGround = false; else if (!wasGround) { wasGround = true; if ((S.V || 0) > 35) touchdown(); }
      surfaces(dt); gear(dt); smoke(dt); lights();
    } catch (e) { if (!X.err) X.err = String(e && e.message || e); }
  };
  X.build = function(){ X.model = null; };
  X.touchdown = function(){ touchdown(); };
})();`;
