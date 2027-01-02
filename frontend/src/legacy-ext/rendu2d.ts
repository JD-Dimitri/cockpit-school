/**
 * RENDU RÉALISTE DES OUTILS ET ÉQUIPEMENTS DU COCKPIT (demande de l'auteur, 07/12/2026 20:30 : « les outils et équipements de tout
 * le cockpit en 2D et 3D doivent avoir un rendu visuel réaliste ») — partie 2D, tous les appareils.
 *
 * Planche 2D (canevas) :
 *  - écrans : cadre d'écran en relief (aluminium anodisé sombre, chanfrein éclairé en haut, ombre en bas), vis aux quatre coins,
 *    rangée de touches de cadre sous les grands écrans (comme les DU des avions de ligne), reflet de vitre ;
 *  - instruments ronds : lunette chromée / noire en relief, vis, reflet en croissant sur la glace ;
 *  - tôle de planche : grain de peinture, joints de panneaux et vis, légère ombre portée autour des instruments ;
 *    rien n'est peint par-dessus les écrans ni les cadrans (zones exclues) : la lisibilité est inchangée.
 * Les écrans du poste 3D sont copiés de cette planche : ils profitent aussi des cadres et reflets.
 */
export const RENDU2D_EXT = String.raw`(function(){
  if (window.__PS_R2D__ || typeof drawCockpit !== 'function' || typeof screen !== 'function' || typeof CK === 'undefined') return;
  var R2 = window.__PS_R2D__ = { rects: [], circ: [], frames: 0, on: true, err: '' };
  var grain = (function(){ var c = document.createElement('canvas'); c.width = c.height = 192; var q = c.getContext('2d'); q.fillStyle = '#808080'; q.fillRect(0, 0, 192, 192);
    for (var i = 0; i < 5200; i++) { var v = 110 + Math.floor(Math.random() * 40); q.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; q.fillRect(Math.random() * 192, Math.random() * 192, 1, 1); }
    for (var y = 0; y < 192; y += 3) { q.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.05) + ')'; q.fillRect(0, y, 192, 1); } return c; })();
  var pat = null;
  function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function screw(g, x, y, s){ var gr = g.createRadialGradient(x - s * 0.3, y - s * 0.3, 0, x, y, s); gr.addColorStop(0, '#c8ced4'); gr.addColorStop(0.6, '#6b737b'); gr.addColorStop(1, '#363431');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,22,25,.85)'; g.lineWidth = Math.max(0.8, s * 0.28); g.beginPath(); g.moveTo(x - s * 0.6, y - s * 0.2); g.lineTo(x + s * 0.6, y + s * 0.2); g.stroke(); }
  /* cadre d'écran */
  var _scr = screen;
  screen = function(g, x, y, w, h){
    if (R2.on && g === CK.g && w > 30 && h > 30) { try {
      var b = Math.max(5, Math.min(w, h) * 0.055), kr = w > 110 && y + h + b * 2.4 <= CK.h, X = x - b, Y = y - b, W = w + 2 * b, H = Math.min(h + 2 * b + (kr ? b * 1.3 : 0), CK.h - Y - 4); /* 23/12/2026 : pas de rangée de touches ni de cadre coupés en bas de la planche (écran inférieur de l'ECAM) */
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = b * 1.6; g.shadowOffsetY = b * 0.4;
      var gr = g.createLinearGradient(0, Y, 0, Y + H); gr.addColorStop(0, '#4a5057'); gr.addColorStop(0.08, '#3c3a37'); gr.addColorStop(0.92, '#2d2b28'); gr.addColorStop(1, '#141619');
      g.fillStyle = gr; rr(g, X, Y, W, H, b * 0.9); g.fill(); g.restore();
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; rr(g, X + 0.5, Y + 0.5, W - 1, H - 1, b * 0.9); g.stroke();
      var s = Math.max(1.6, b * 0.28); screw(g, X + b * 0.5, Y + b * 0.5, s); screw(g, X + W - b * 0.5, Y + b * 0.5, s); screw(g, X + b * 0.5, Y + H - b * 0.5, s); screw(g, X + W - b * 0.5, Y + H - b * 0.5, s);
      if (kr) { var n = 5, bw = w * 0.11, bh = b * 0.75, by = y + h + b * 0.55; for (var i = 0; i < n; i++) { var bx = x + w * 0.12 + i * (w * 0.76 - bw) / (n - 1);
        var gb = g.createLinearGradient(0, by, 0, by + bh); gb.addColorStop(0, '#5b6168'); gb.addColorStop(1, '#353330'); g.fillStyle = gb; rr(g, bx, by, bw, bh, bh * 0.25); g.fill();
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(bx + 2, by + 1, bw - 4, 1); } }
      R2.rects.push([x, y, w, h]);
    } catch (e) { R2.err = String(e && e.message || e); } }
    return _scr.apply(this, arguments);
  };
  /* lunette des instruments ronds */
  if (typeof bezel === 'function') { var _bz = bezel; bezel = function(g, cx, cy, r){ var res = _bz.apply(this, arguments);
      if (R2.on && g === CK.g && r > 8) { try { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = r * 0.18; g.shadowOffsetY = r * 0.05;
        var gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, '#d9dee3'); gr.addColorStop(0.35, '#7a828a'); gr.addColorStop(0.65, '#3b3936'); gr.addColorStop(1, '#9aa2a9');
        g.strokeStyle = gr; g.lineWidth = Math.max(2, r * 0.09); g.beginPath(); g.arc(cx, cy, r * 1.06, 0, 7); g.stroke(); g.restore();
        var s = Math.max(1.4, r * 0.06); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(q){ screw(g, cx + q[0] * r * 1.0, cy + q[1] * r * 1.0, s); });
        R2.circ.push([cx, cy, r * 1.12]); } catch (e) { R2.err = String(e && e.message || e); } }
      return res; }; }
  /* tôle, joints, reflets : après le dessin de la planche, hors écrans et cadrans */
  var _dc = drawCockpit;
  drawCockpit = function(){
    R2.rects = []; R2.circ = [];
    var r = _dc.apply(this, arguments);
    if (!R2.on) return r;
    try { var g = CK.g, W = CK.w, H = CK.h; if (!g || !W) return r; if (!pat) pat = g.createPattern(grain, 'repeat');
      g.save(); g.beginPath(); g.rect(0, 0, W, H);
      R2.rects.forEach(function(q){ var b = Math.max(5, Math.min(q[2], q[3]) * 0.055); g.rect(q[0] - b, q[1] - b, q[2] + 2 * b, q[3] + 2 * b + (q[2] > 110 ? b * 1.3 : 0)); });
      R2.circ.forEach(function(c){ g.moveTo(c[0] + c[2], c[1]); g.arc(c[0], c[1], c[2], 0, Math.PI * 2, true); });
      /* 24/12/2026 : écrans des planches propres (Rafale) exclus aussi — les joints de tôle les traversaient */
      try { var zr = typeof window.__PS_ZR__ === 'function' ? window.__PS_ZR__(W, H) : null; if (zr) zr.forEach(function(q){ g.rect(q[1] - 6, q[2] - 6, q[3] + 12, q[4] + 12); }); } catch (e) {}
      g.clip('evenodd');
      g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.5; g.fillStyle = pat; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2; [0.25, 0.5, 0.75].forEach(function(f){ g.beginPath(); g.moveTo(W * f, H * 0.06); g.lineTo(W * f, H); g.stroke(); });
      g.strokeStyle = 'rgba(255,255,255,.06)'; [0.25, 0.5, 0.75].forEach(function(f){ g.beginPath(); g.moveTo(W * f + 1.2, H * 0.06); g.lineTo(W * f + 1.2, H); g.stroke(); });
      [0.25, 0.5, 0.75].forEach(function(f){ [0.12, 0.94].forEach(function(v){ screw(g, W * f + 6, H * v, 2.2); screw(g, W * f - 6, H * v, 2.2); }); });
      var vg = g.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, 'rgba(0,0,0,.35)'); vg.addColorStop(0.15, 'rgba(0,0,0,0)'); vg.addColorStop(0.85, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      g.restore();
      /* reflet de vitre sur les écrans et les cadrans */
      var night = (typeof SKY !== 'undefined' && SKY.u && SKY.u.night) ? SKY.u.night.value : 0, k = 0.07 * (1 - night * 0.8);
      g.save(); g.globalCompositeOperation = 'lighter';
      R2.rects.forEach(function(q){ var lg = g.createLinearGradient(q[0], q[1], q[0] + q[2] * 0.7, q[1] + q[3]); lg.addColorStop(0, 'rgba(255,255,255,' + k + ')'); lg.addColorStop(0.45, 'rgba(255,255,255,' + (k * 0.3) + ')'); lg.addColorStop(0.46, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.fillRect(q[0], q[1], q[2], q[3]); });
      R2.circ.forEach(function(c){ var rg = g.createRadialGradient(c[0] - c[2] * 0.35, c[1] - c[2] * 0.45, c[2] * 0.05, c[0] - c[2] * 0.2, c[1] - c[2] * 0.3, c[2] * 0.75); rg.addColorStop(0, 'rgba(255,255,255,' + (k * 1.6) + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(c[0], c[1], c[2] * 0.85, 0, 7); g.fill(); });
      g.restore(); R2.frames++;
    } catch (e) { if (!R2.err) R2.err = String(e && e.message || e); }
    return r;
  };
})();`;
