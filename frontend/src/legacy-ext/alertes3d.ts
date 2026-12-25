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
  function tugModel(){ var g = new T.Group(), Y = new T.MeshLambertMaterial({ color: 0xf2c200 }), D = new T.MeshLambertMaterial({ color: 0x23272c }), G2 = new T.MeshLambertMaterial({ color: 0x7fa3bf, transparent: true, opacity: 0.6 });
    var body = new T.Mesh(new T.BoxGeometry(2.4, 1.0, 5.2), Y); body.position.y = 0.95; g.add(body);
    var cab = new T.Mesh(new T.BoxGeometry(1.6, 0.9, 1.4), G2); cab.position.set(0, 1.9, 1.4); g.add(cab);
    var roof = new T.Mesh(new T.BoxGeometry(1.7, 0.08, 1.5), Y); roof.position.set(0, 2.38, 1.4); g.add(roof);
    [[-1.1, 1.7], [1.1, 1.7], [-1.1, -1.7], [1.1, -1.7]].forEach(function(p){ var w = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.4, 16), D); w.rotation.z = Math.PI / 2; w.position.set(p[0], 0.5, p[1]); g.add(w); });
    var bar = new T.Mesh(new T.BoxGeometry(0.16, 0.16, 3.2), D); bar.position.set(0, 0.55, -4.1); g.add(bar);
    var bcn = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), new T.MeshBasicMaterial({ color: 0xff9900 })); bcn.position.set(0, 2.5, 1.4); g.add(bcn); g.userData.bcn = bcn;
    return g; }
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
