/**
 * GO_3D_SUP — LOTS S7 « Alertes » et S8 « Sol et préparation » (->go_ss_aut, 07/12/2026).
 *
 * S7.1 / S9.5 Relief sur le ND (EGPWS) quand « TERR ON ND » est enfoncé : points colorés selon l'écart entre le relief et
 *      l'altitude de l'avion, comme sur les vrais écrans (densités de points) :
 *        rouge plein  : relief > avion + 2 000 ft      jaune dense : + 1 000 à + 2 000 ft    jaune clair : − 500 à + 1 000 ft
 *        vert dense   : − 1 000 à − 500 ft             vert clair  : − 2 000 à − 1 000 ft    rien en dessous.
 *      Relief lu par la fonction d'altitude du moteur (elevAt), recalculé une fois par seconde.
 * S7.4 Débriefing de crash : vue sobre de l'épave (fumée, avion couché, caméra lointaine) et coupure de presse FICTIVE
 *      (journal inventé, « exercice simulé », aucune victime montrée ni chiffrée), avec les causes notées par le moteur.
 * S8.1 Tracteur de repoussage devant le train avant pendant le repoussage (valises de l'équipage : embarquement.ts).
 * S8.2 Tablette EFB fixée à la fenêtre latérale du poste, avec la carte d'approche de la destination (schéma [SIMULÉ]).
 */
export const ALERTES3D_EXT = String.raw`(function(){
  if (window.__PS_AL3D__ || typeof THREE === 'undefined' || typeof placeCamera !== 'function') return;
  var T = THREE, AL3 = window.__PS_AL3D__ = { terr: { L: null, R: null }, terrDraws: 0, tug: null, efb: null, crash: 0, err: '' };

  /* ---------- S7.1 : relief sur le ND ---------- */
  function terrGrid(G, x, y, w, h, side){
    var key = side + ':' + G.rng + ':' + G.mode + ':' + Math.round(G.up) + ':' + S.lat.toFixed(3) + ':' + S.lon.toFixed(3) + ':' + Math.round(S.alt / 30), c = AL3.terr[side], now = performance.now();
    if (c && (c.key === key || now - c.t < 1000) && c.w === w) return c;
    var step = Math.max(6, Math.round(G.r / 24)), cells = [], altFt = S.alt / FT;
    for (var py = y + 4; py < y + h - 4; py += step) for (var px = x + 4; px < x + w - 4; px += step) {
      var dx = px - G.cx, dy = py - G.cy, rr = Math.hypot(dx, dy); if (rr > G.r) continue; if (!G.rose && !G.plan && dy > 0) continue;
      var nm = rr / G.k, brg = (G.up || 0) * Math.PI / 180 + Math.atan2(dx, -dy), m = nm * 1852;
      var ll = offsetLL(S.lat, S.lon, m * Math.cos(brg), m * Math.sin(brg)), e = elevAt(ll[0], ll[1]) / FT, d = e - altFt, k = 0;
      if (d > 2000) k = 5; else if (d > 1000) k = 4; else if (d > -500) k = 3; else if (d > -1000) k = 2; else if (d > -2000) k = 1;
      if (k) cells.push([px, py, k]); }
    c = AL3.terr[side] = { key: key, t: now, w: w, step: step, cells: cells }; return c;
  }
  function terrDraw(g, x, y, w, h, ad, side){
    if (!SYS['terr' + side] || typeof ndGeo !== 'function') return; var G = ndGeo(x, y, w, h, ad, side); if (G.plan) return;
    var c = terrGrid(G, x, y, w, h, side), s = c.step;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    c.cells.forEach(function(q){ var px = q[0], py = q[1], k = q[2];
      if (k === 5) { g.fillStyle = 'rgba(230,30,30,.85)'; g.fillRect(px - s / 2, py - s / 2, s, s); return; }
      var col = k >= 3 ? '#e8d21c' : '#2fc24a', dense = k === 4 || k === 2; g.fillStyle = col;
      g.fillRect(px - 1, py - 1, 2, 2); if (dense) { g.fillRect(px - s / 3 - 1, py - s / 3 - 1, 2, 2); g.fillRect(px + s / 3 - 1, py + s / 3 - 1, 2, 2); } });
    g.fillStyle = '#1fd4ff'; g.font = '700 ' + Math.round(h * 0.035) + 'px monospace'; g.textAlign = 'right'; g.fillText('TERR', x + w - 8, y + h - 10);
    g.restore(); AL3.terrDraws++;
  }
  if (typeof wxDraw === 'function') { var _wx = wxDraw; wxDraw = function(g, x, y, w, h, ad, side){ try { terrDraw(g, x, y, w, h, ad, side); } catch (e) { if (!AL3.err) AL3.err = String(e && e.message || e); } return _wx.apply(this, arguments); }; }
  AL3.terrDraw = terrDraw;

  /* ---------- S7.4 : débriefing de crash ---------- */
  var smokeTex = (function(){ var c = document.createElement('canvas'); c.width = c.height = 64; var q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(60,60,62,.8)'); gr.addColorStop(1, 'rgba(60,60,62,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  var WR = { on: false, smoke: [] };
  function press(why){
    var old = document.getElementById('ps-presse'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'ps-presse';
    d.style.cssText = 'position:fixed;right:18px;bottom:110px;z-index:71;width:min(380px,40vw);background:#f3efe4;color:#1b1b1b;border-radius:4px;box-shadow:0 10px 30px #0008;padding:14px 16px;font:14px Georgia,serif;transform:rotate(-1.2deg)';
    var day = new Date(typeof simMs !== 'undefined' ? simMs : Date.now()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    d.innerHTML = '<div style="font:900 22px Georgia,serif;letter-spacing:.02em;border-bottom:2px solid #1b1b1b;padding-bottom:4px">LE COURRIER DES AILES</div>'
      + '<div style="font:11px sans-serif;color:#555;margin:3px 0 8px">Journal fictif · édition d\'exercice · ' + day + '</div>'
      + '<div style="font:700 18px Georgia,serif;line-height:1.2">Exercice : sortie de piste d\'un appareil d\'une compagnie fictive</div>'
      + '<p style="margin:8px 0 6px;line-height:1.4">Lors d\'une séance d\'entraînement sur simulateur, l\'appareil a heurté le sol. Les enquêteurs examineront la trajectoire, la vitesse et la configuration.</p>'
      + '<p style="margin:0 0 8px;line-height:1.4;font-style:italic">Constat du simulateur : ' + String(why || 'contact anormal avec le sol').replace(/</g, '&lt;') + '</p>'
      + '<div style="font:11px sans-serif;color:#555;border-top:1px solid #bbb;padding-top:6px">Document pédagogique [SIMULÉ] — aucun événement réel, aucune personne réelle.</div>'
      + '<button type="button" style="margin-top:8px;font:700 13px sans-serif;padding:6px 10px;border-radius:6px;border:1px solid #333;background:#fff;cursor:pointer">Fermer</button>';
    d.querySelector('button').onclick = function(){ d.remove(); wreckOff(); }; document.body.appendChild(d);
  }
  function wreck(){ if (WR.on || typeof MODEL === 'undefined' || !MODEL) return; WR.on = true; AL3.crash++;
    
    for (var i = 0; i < 26; i++) { var s = new T.Sprite(new T.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false }));
      s.position.set((Math.random() - 0.5) * 6, -A.yOff + 1 + Math.random() * 3, (Math.random() - 0.5) * 12); s.scale.setScalar(4 + Math.random() * 4); s.userData = { v: 0.8 + Math.random(), t: Math.random() * 6 }; MODEL.add(s); WR.smoke.push(s); }
    try { setView('ext'); LK.yaw = LK.ty = 0.8; LK.pitch = LK.tp = 0.3; LK.zoom = LK.tz = 1.6; } catch (e) {} }
  function wreckOff(){ if (!WR.on) return; WR.on = false; WR.smoke.forEach(function(s){ if (s.parent) s.parent.remove(s); s.material.dispose(); }); WR.smoke = []; }
  if (typeof crash === 'function') { var _cr = crash; crash = function(vs, onRw){ var why = (typeof CRASH_WHY !== 'undefined' && CRASH_WHY) || ''; var r = _cr.apply(this, arguments);
      try { wreck(); press((why ? why + ' ' : '') + 'Vitesse verticale ' + Math.round(-vs / FT * 60) + ' ft/min' + (onRw ? '' : ', hors piste') + '.'); } catch (e) { AL3.err = String(e && e.message || e); } return r; }; }
  AL3.wreckOff = wreckOff;

  /* ---------- S8.1 : tracteur de repoussage ---------- */
  /* tracteur refait le 25/12/2026 (auteur : « le véhicule qui pousse l'Airbus est un bloc rectangulaire, pas ok ») : châssis profilé avec passages de roues, cabine vitrée,
     conducteur, feux, barre de remorquage à roulettes. Forme originale de tracteur à barre, cotes [ESTIMÉ]. Repère : l'avion est vers −z. */
  function tugModel(){ var g = new T.Group(), st = function(c, r, m, o){ return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m || 0 }, o || {})); }, Y = st(0xc48a0a, 0.45, 0.1), D = st(0x1d2125, 0.8), G1 = st(0x59616a, 0.5, 0.5), P = st(0x9aa3ab, 0.35, 0.7), V = st(0x20303c, 0.12, 0.3, { transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false }), R = st(0xc4251d, 0.4), i;
    function add(ge, m, x, y, z, rx, ry, rz){ var o = new T.Mesh(ge, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); g.add(o); return o; }
    function profil(P2, w, m, b, x){ var s = new T.Shape(); P2(s); var e = new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 18 }); e.translate(0, 0, -(w - 2 * b) / 2); e.rotateY(-Math.PI / 2); return add(e, m, x || 0, 0, 0); }   /* profil dessiné dans le plan (z, y), épaisseur en x */
    function tige(a, b, r, m){ var A1 = new T.Vector3().fromArray(a), B1 = new T.Vector3().fromArray(b), d = B1.clone().sub(A1), o = add(new T.CylinderGeometry(r, r, d.length(), 12), m); o.position.copy(A1).add(B1).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o; }
    /* châssis : avant plein (moteur), arrière plein (contrepoids) ; entre les deux, une cabine CREUSE (auteur, 26/12/2026 12:22 : « le conducteur est planté dans la carrosserie, tout est plein ») :
       plancher, bacs de roue, portières minces, siège, pédales. */
    var arc = function(s, z){ s.absarc(z, 0.58, 0.64, -0.19, Math.PI + 0.19, false); };
    profil(function(s){ s.moveTo(-3.12, 0.46); s.lineTo(-3.18, 0.92); s.quadraticCurveTo(-3.16, 1.20, -2.85, 1.26); s.lineTo(0.30, 1.28); s.lineTo(0.30, 0.46); s.lineTo(-1.32, 0.46); arc(s, -1.95); s.lineTo(-3.12, 0.46); }, 2.46, Y, 0.05);
    profil(function(s){ s.moveTo(2.62, 0.46); s.lineTo(2.62, 1.26); s.lineTo(2.80, 1.24); s.quadraticCurveTo(3.16, 1.16, 3.18, 0.90); s.lineTo(3.12, 0.46); }, 2.46, Y, 0.04);
    [-1, 1].forEach(function(s9){ /* portière et flanc : tôle de 5 cm, visible des deux côtés */ profil(function(s){ s.moveTo(0.28, 0.46); s.lineTo(0.28, 1.50); s.lineTo(2.44, 1.50); s.lineTo(2.62, 1.24); s.lineTo(2.62, 0.46); s.lineTo(2.58, 0.46); arc(s, 1.95); s.lineTo(0.28, 0.46); }, 0.05, Y, 0.012, s9 * 1.205);
      add(new T.BoxGeometry(0.018, 0.46, 0.92), G1, s9 * 1.172, 1.18, 0.86); add(new T.BoxGeometry(0.05, 0.05, 0.40), D, s9 * 1.145, 1.33, 0.86); /* garniture et accoudoir de portière */
      var bac = add(new T.CylinderGeometry(0.645, 0.645, 0.38, 28, 1, false, Math.PI / 2, Math.PI), D, s9 * 0.985, 0.60, 1.95, 0, 0, Math.PI / 2); bac.material = st(0x2b3036, 0.9, 0, { side: T.DoubleSide }); });
    add(new T.BoxGeometry(2.34, 0.05, 2.34), st(0x33393f, 0.95), 0, 0.885, 1.45); /* plancher */ for (i = 0; i < 9; i++) add(new T.BoxGeometry(1.45, 0.008, 0.03), D, 0, 0.914, 0.62 + i * 0.09);
    add(new T.BoxGeometry(2.36, 0.62, 0.05), G1, 0, 1.20, 0.33); /* cloison avant */ add(new T.BoxGeometry(2.36, 0.40, 0.05), G1, 0, 1.08, 2.60); /* cloison arrière */
    add(new T.BoxGeometry(1.6, 0.40, 5.9), D, 0, 0.63, 0); /* bas de caisse et pare-chocs caoutchouc */ [-1, 1].forEach(function(s){ add(new T.BoxGeometry(2.5, 0.26, 0.14), D, 0, 0.62, s * 3.22); for (i = 0; i < 5; i++) add(new T.BoxGeometry(0.22, 0.15, 0.012), i % 2 ? D : Y, -0.88 + i * 0.44, 0.86, s * 3.235, 0, 0, 0.0); add(new T.BoxGeometry(0.02, 0.09, 2.2), D, s * 1.245, 0.84, 0); });
    /* roues : pneu, jante, moyeu, écrous */ [[-1, 1.95], [1, 1.95], [-1, -1.95], [1, -1.95]].forEach(function(q){ var x = q[0] * 1.04, z = q[1]; var to = add(new T.TorusGeometry(0.43, 0.165, 12, 30), D, x, 0.58, z, 0, Math.PI / 2); to.scale.set(1, 1, 1.15); add(new T.CylinderGeometry(0.33, 0.33, 0.20, 24), P, x, 0.58, z, 0, 0, Math.PI / 2); add(new T.CylinderGeometry(0.12, 0.14, 0.27, 16), G1, x + q[0] * 0.02, 0.58, z, 0, 0, Math.PI / 2); for (i = 0; i < 8; i++) add(new T.CylinderGeometry(0.022, 0.022, 0.04, 6), D, x + q[0] * 0.11, 0.58 + 0.21 * Math.sin(i * 0.785), z + 0.21 * Math.cos(i * 0.785), 0, 0, Math.PI / 2); });
    /* capot moteur (côté avion) : ouïes, trappes, échappement */ profil(function(s){ s.moveTo(-2.75, 1.18); s.lineTo(-2.70, 1.33); s.quadraticCurveTo(-2.66, 1.42, -2.50, 1.43); s.lineTo(0.05, 1.47); s.lineTo(0.05, 1.18); }, 1.9, Y, 0.035); for (i = 0; i < 7; i++) add(new T.BoxGeometry(1.15, 0.012, 0.05), D, 0, 1.485, -2.05 + i * 0.13, 0.02); add(new T.BoxGeometry(1.95, 0.008, 0.02), D, 0, 1.48, -0.85, 0.02); [-1, 1].forEach(function(s){ add(new T.BoxGeometry(0.012, 0.16, 0.9), D, s * 0.952, 1.31, -1.4); }); tige([0.78, 1.42, -0.18], [0.78, 1.95, -0.18], 0.045, G1); tige([0.78, 1.95, -0.18], [0.78, 2.02, -0.30], 0.045, G1);
    /* cabine : caisse basse, montants, vitres inclinées, toit arrondi */ [0.30, 2.44].forEach(function(z9){ add(new T.BoxGeometry(2.42, 0.07, 0.07), Y, 0, 1.50, z9); }); var B0 = [[0.32, 1.52], [2.40, 1.52]], T0 = [[0.48, 2.34], [2.12, 2.34]]; [-1, 1].forEach(function(s){ [0, 1].forEach(function(k){ tige([s * 1.0, B0[k][1], B0[k][0]], [s * 0.90, T0[k][1], T0[k][0]], 0.04, D); }); tige([s * 1.0, 1.52, 1.25], [s * 0.90, 2.34, 1.25], 0.032, D); tige([s * 0.90, 2.34, 0.48], [s * 0.90, 2.34, 2.12], 0.035, D); tige([s * 1.02, 1.53, 0.32], [s * 1.02, 1.53, 2.40], 0.028, D);
      var v = new T.BufferGeometry(); v.setAttribute('position', new T.Float32BufferAttribute([s, 1.52, 0.32, s, 1.52, 2.40, s * 0.9, 2.34, 2.12, s, 1.52, 0.32, s * 0.9, 2.34, 2.12, s * 0.9, 2.34, 0.48], 3)); v.computeVertexNormals(); add(v, V); add(new T.BoxGeometry(0.03, 0.03, 0.16), P, s * 1.045, 1.44, 1.05); /* rétroviseur, marchepied */ tige([s * 1.0, 1.95, 2.28], [s * 1.28, 2.0, 2.34], 0.014, D); add(new T.BoxGeometry(0.14, 0.24, 0.05), D, s * 1.32, 1.98, 2.34); add(new T.BoxGeometry(0.14, 0.03, 0.5), G1, s * 1.27, 0.62, 0.55); });
    [0, 1].forEach(function(k){ var v = new T.BufferGeometry(), b = B0[k], t = T0[k]; v.setAttribute('position', new T.Float32BufferAttribute([-1, b[1], b[0], 1, b[1], b[0], 0.9, t[1], t[0], -1, b[1], b[0], 0.9, t[1], t[0], -0.9, t[1], t[0]], 3)); v.computeVertexNormals(); add(v, V); tige([-0.9, t[1], t[0]], [0.9, t[1], t[0]], 0.035, D); tige([-0.25, b[1] + 0.05, b[0] + (k ? 0.02 : -0.02)], [0.25, b[1] + 0.42, b[0] + (k ? -0.10 : 0.06)], 0.010, D); });
    profil(function(s){ s.moveTo(0.38, 2.34); s.quadraticCurveTo(0.42, 2.44, 0.62, 2.45); s.lineTo(1.98, 2.45); s.quadraticCurveTo(2.20, 2.44, 2.24, 2.34); }, 1.96, st(0xf1f2f0, 0.5), 0.03);
    /* poste du conducteur : il regarde l'avion */ /* deux sièges : socle, glissières, assise et dossier galbés, appuie-tête */ var SK = st(0x23272c, 0.92), SK2 = st(0x3a4148, 0.95); [-0.42, 0.42].forEach(function(x9){ add(new T.BoxGeometry(0.34, 0.24, 0.34), G1, x9, 1.03, 1.60); [-0.13, 0.13].forEach(function(dx){ add(new T.BoxGeometry(0.03, 0.03, 0.52), P, x9 + dx, 0.925, 1.58); });
      var as = profil(function(q){ q.moveTo(1.30, 1.16); q.quadraticCurveTo(1.27, 1.29, 1.36, 1.30); q.lineTo(1.72, 1.265); q.lineTo(1.80, 1.16); }, 0.46, SK, 0.03, x9), ds = profil(function(q){ q.moveTo(1.74, 1.22); q.quadraticCurveTo(1.80, 1.50, 1.86, 1.86); q.quadraticCurveTo(1.90, 1.92, 1.96, 1.87); q.lineTo(1.88, 1.20); }, 0.45, SK, 0.03, x9); [-0.235, 0.235].forEach(function(dx){ tige([x9 + dx, 1.30, 1.36], [x9 + dx, 1.27, 1.74], 0.028, SK2); tige([x9 + dx, 1.30, 1.79], [x9 + dx, 1.82, 1.90], 0.028, SK2); }); [-0.06, 0.06].forEach(function(dx){ tige([x9 + dx, 1.88, 1.92], [x9 + dx, 1.98, 1.94], 0.008, P); }); add(new T.BoxGeometry(0.26, 0.15, 0.08), SK2, x9, 2.02, 1.95, -0.1); });
    /* tableau de bord, cadrans, pédales, levier */ add(new T.BoxGeometry(2.20, 0.30, 0.20), SK, 0, 1.40, 0.45); add(new T.BoxGeometry(2.20, 0.03, 0.30), SK2, 0, 1.555, 0.48); [-0.60, -0.42, -0.24].forEach(function(x9, k9){ add(new T.CylinderGeometry(0.055, 0.055, 0.012, 22), P, x9, 1.44, 0.556, Math.PI / 2); add(new T.CylinderGeometry(0.047, 0.047, 0.014, 22), D, x9, 1.44, 0.558, Math.PI / 2); add(new T.BoxGeometry(0.005, 0.040, 0.004), new T.MeshBasicMaterial({ color: 0xff8a2a }), x9, 1.45, 0.568, 0, 0, 0.7 - k9 * 0.6); });
    [[-0.56, 0.09], [-0.42, 0.09], [-0.29, 0.06]].forEach(function(q9){ add(new T.BoxGeometry(q9[1], 0.12, 0.02), P, q9[0], 1.00, 0.66, -0.6); tige([q9[0], 1.05, 0.62], [q9[0], 1.22, 0.48], 0.010, G1); }); tige([0, 0.91, 1.25], [0.02, 1.32, 1.15], 0.014, P); add(new T.SphereGeometry(0.032, 14, 10), D, 0.02, 1.34, 1.145);
    var vol = new T.Group(); vol.position.set(-0.42, 1.70, 1.13); vol.rotation.order = 'YXZ'; vol.rotation.x = -0.55; g.add(vol); var vr = new T.Group(); vol.add(vr); vr.add(new T.Mesh(new T.TorusGeometry(0.17, 0.016, 10, 32), D)); [0.5, 2.64, 4.71].forEach(function(an){ var br = new T.Mesh(new T.BoxGeometry(0.15, 0.022, 0.012), G1); br.position.set(Math.cos(an) * 0.085, Math.sin(an) * 0.085, 0); br.rotation.z = an; vr.add(br); }); var mo = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.03, 16), D); mo.rotation.x = Math.PI / 2; vr.add(mo); g.userData.volant = vr; tige([-0.42, 1.36, 0.56], [-0.42, 1.69, 1.11], 0.024, D);
    /* 26/12/2026 : le conducteur fait de cylindres est remplacé par un personnage articulé (pilotes.ts) */
    /* feux, gyrophare, extincteur, numéro */ var ph = new T.MeshBasicMaterial({ color: 0xfff4d2 }), fr = new T.MeshBasicMaterial({ color: 0xd8231a }), cl = new T.MeshBasicMaterial({ color: 0xff9a1f }); [-1, 1].forEach(function(s){ [-1, 1].forEach(function(e){ add(new T.CylinderGeometry(0.085, 0.085, 0.04, 18), G1, s * 0.88, 1.02, e * 3.205, Math.PI / 2); add(new T.CylinderGeometry(0.066, 0.066, 0.05, 18), e < 0 ? ph : fr, s * 0.88, 1.02, e * 3.212, Math.PI / 2); add(new T.BoxGeometry(0.10, 0.06, 0.03), cl, s * 1.08, 1.02, e * 3.20); }); add(new T.CylinderGeometry(0.05, 0.05, 0.10, 14), G1, s * 0.62, 2.40, 0.40, 1.2); add(new T.CylinderGeometry(0.042, 0.042, 0.02, 14), ph, s * 0.62, 2.385, 0.345, 1.2); }); add(new T.CylinderGeometry(0.055, 0.055, 0.30, 12), R, -0.82, 1.62, 0.16);
    add(new T.CylinderGeometry(0.09, 0.10, 0.05, 16), D, 0.55, 2.50, 1.30); var bcn = add(new T.CylinderGeometry(0.07, 0.08, 0.13, 16), new T.MeshBasicMaterial({ color: 0xff9900, transparent: true, opacity: 0.92 }), 0.55, 2.59, 1.30); g.userData.bcn = bcn;
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; var q = cv.getContext('2d'); q.fillStyle = '#1d2125'; q.font = '800 66px Inter,Arial,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('T 14', 128, 50); var nt = new T.CanvasTexture(cv); [-1, 1].forEach(function(s){ add(new T.PlaneGeometry(0.72, 0.27), new T.MeshBasicMaterial({ map: nt, transparent: true }), s * 1.236, 1.06, -0.15, 0, s * Math.PI / 2); });
    /* attelage et barre de remorquage : tube, roulettes, tête qui prend l'essieu de la roue avant */ add(new T.BoxGeometry(0.42, 0.16, 0.30), G1, 0, 0.56, -3.36); tige([0, 0.66, -3.46], [0, 0.42, -3.46], 0.035, P); [-1, 1].forEach(function(s){ tige([s * 0.02, 0.55, -3.46], [s * 0.16, 0.52, -4.05], 0.035, R); tige([s * 0.16, 0.52, -4.05], [s * 0.05, 0.50, -4.45], 0.035, R); add(new T.TorusGeometry(0.13, 0.05, 8, 20), D, s * 0.24, 0.18, -4.75, 0, Math.PI / 2); tige([s * 0.20, 0.18, -4.75], [s * 0.05, 0.46, -4.68], 0.02, G1); add(new T.BoxGeometry(0.05, 0.14, 0.42), G1, s * 0.17, 0.46, -5.78); });
    tige([0, 0.50, -4.40], [0, 0.46, -5.62], 0.062, R); tige([-0.24, 0.18, -4.75], [0.24, 0.18, -4.75], 0.02, G1); add(new T.BoxGeometry(0.40, 0.13, 0.12), G1, 0, 0.46, -5.60); for (i = 0; i < 3; i++) add(new T.CylinderGeometry(0.064, 0.064, 0.05, 12), Y, 0, 0.485 - i * 0.008, -4.75 - i * 0.28, Math.PI / 2);
    g.traverse(function(o){ if (o.isMesh) o.castShadow = true; }); return g; }
  function tugTick(){
    var push = S.onGround && (S.V || 0) < -0.05 && typeof TX !== 'undefined' && TX.auto;
    if (!push) { if (AL3.tug) AL3.tug.visible = false; return; }
    if (!AL3.tug || AL3.tug.parent !== MODEL) { AL3.tug = tugModel(); MODEL.add(AL3.tug); }
    var len = (A.ext && A.ext.len) || 37; AL3.tug.visible = true; AL3.tug.position.set(0, -MODEL.position.y, -len * 0.36 - 5.9); AL3.tug.rotation.set(0, Math.PI, 0);   /* 25/12/2026 : la barre était devant le tracteur, dans le vide ; elle relie maintenant le tracteur à la roue avant, la cabine est au-delà du nez */
    AL3.tug.userData.bcn.visible = (performance.now() % 1000) < 500;
  }
  /* ---------- S8.2 : tablette EFB au poste ---------- */
  function efbTex(){ var c = document.createElement('canvas'); c.width = 300; c.height = 400; var q = c.getContext('2d');
    q.fillStyle = '#f7f7f2'; q.fillRect(0, 0, 300, 400); q.fillStyle = '#111'; q.font = '700 16px sans-serif';
    var dest = ''; try { dest = MI && MI.dest || ''; } catch (e) {}
    q.fillText('ILS ou LOC — ' + (dest || 'DEST'), 12, 26); q.font = '11px sans-serif'; q.fillText('Carte d\'approche [SIMULÉ] — ne pas utiliser en vol réel', 12, 44);
    q.strokeStyle = '#111'; q.lineWidth = 1; q.strokeRect(12, 56, 276, 230);
    q.strokeStyle = '#984c28'; q.lineWidth = 3; q.beginPath(); q.moveTo(150, 280); q.lineTo(150, 80); q.stroke();
    q.fillStyle = '#111'; q.fillRect(146, 240, 8, 40); q.beginPath(); q.arc(150, 120, 6, 0, 7); q.stroke();
    q.font = '10px sans-serif'; q.fillText('FAF 3000', 160, 124); q.fillText('MAPt', 160, 236);
    q.strokeStyle = '#111'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(20, 360); q.lineTo(120, 360); q.lineTo(280, 300); q.stroke(); q.fillText('3.0° GS', 200, 320);
    q.strokeRect(12, 292, 276, 96); return new T.CanvasTexture(c); }
  function efbTick(){
    var ok = window.P3D && P3D.P && P3D.P.visible && typeof A !== 'undefined' && A.kind === 'fw';
    if (!ok) { if (AL3.efb) AL3.efb.visible = false; return; }
    if (!AL3.efb || AL3.efb.parent !== P3D.P || AL3.efb.userData.k !== ACK) {
      if (AL3.efb && AL3.efb.parent) AL3.efb.parent.remove(AL3.efb);
      var g = new T.Group(), frame = new T.Mesh(new T.BoxGeometry(0.2, 0.27, 0.014), new T.MeshBasicMaterial({ color: 0x15171a }));
      var scr = new T.Mesh(new T.PlaneGeometry(0.18, 0.24), new T.MeshBasicMaterial({ map: efbTex() })); scr.position.z = 0.008; g.add(frame); g.add(scr);
      var e = A.eye, sd = e[0] < 0 ? -1 : 1; g.position.set(e[0] + sd * 0.48, e[1] - 0.22, e[2] - 0.35); if (ACK === 'c172') g.position.set(e[0] + sd * 0.215, e[1] - 0.50, e[2] - 0.60);   /* cabine étroite : la carte restait hors de la paroi */ g.rotation.y = -sd * 1.15; g.rotation.x = -0.2;
      g.userData.k = ACK; P3D.P.add(g); AL3.efb = g; }
    AL3.efb.visible = true;
  }
  var _pc = placeCamera;
  placeCamera = function(){
    _pc.apply(this, arguments);
    try {
      if (typeof MODEL !== 'undefined' && MODEL) tugTick();
      efbTick();
      if (WR.on && typeof crashed !== 'undefined' && !crashed) { wreckOff(); var pr = document.getElementById('ps-presse'); if (pr) pr.remove(); }   // vol relancé
      if (WR.on && typeof MODEL !== 'undefined' && MODEL) { MODEL.rotateZ(0.22); MODEL.rotateX(0.05); }   // épave couchée (le moteur repose l'attitude à chaque image)
      if (WR.on) WR.smoke.forEach(function(s){ var u = s.userData; u.t += 0.016; s.position.y += u.v * 0.016; s.material.opacity = Math.max(0, 1 - (u.t % 6) / 6); if (u.t % 6 < 0.02) s.position.y = -A.yOff + 1; s.scale.setScalar(4 + (u.t % 6) * 1.5); });
    } catch (e) { if (!AL3.err) AL3.err = String(e && e.message || e); }
  };
})();`;
