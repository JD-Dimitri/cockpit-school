/**
 * MÉTÉO VISIBLE (demande de l'auteur du 03/12/2026 13:34 : « afficher un bouton afin de sélectionner les différentes
 * situations météorologiques ; apparence réaliste de la pluie, orage, foudre, éclair, vent, tempête, grêle, neige »).
 *
 * 1. Bouton « 🌦 Météo » toujours visible en vol : fiche de choix (réel, soleil, nuageux, pluie, brouillard, neige, grêle,
 *    vent fort, orage, tempête, ouragan, givrage). Le choix passe par l'extension météo existante (METAR [SIMULÉ], ATIS,
 *    vent, piste, sons, physique du vol inchangés).
 * 2. Rendu par particules sur toute la vue (remplace les rayures CSS d'origine) :
 *    - pluie : stries obliques qui tombent au sol (inclinées par le vent) ; en vol, elles jaillissent du point de fuite
 *      et s'allongent avec la vitesse ; gouttes sur le pare-brise en vue cockpit ;
 *    - neige : flocons de tailles variées qui ondulent et dérivent avec le vent ;
 *    - grêle : grêlons blancs rapides, rebonds au sol, impacts sur le pare-brise ;
 *    - éclairs dans les nuages (lueur diffuse qui scintille) et foudre (arc ramifié jusqu'au sol, halo, scintillement),
 *      tonnerre retardé selon la distance ;
 *    - vent fort et tempête : rafales visibles (traînées), poussières et feuilles au sol, ciel assombri.
 * Les intensités viennent de l'état météo du moteur (wxHere : pluie, neige, grêle, orage, vent, rafales).
 */
const EXT = String.raw`(function(){
  if (window.__PS_WXV__ || typeof SND === 'undefined' || !SND.wxHere || !window.__PS_METEO_APPLY__) return;
  var D = document, cv = D.createElement('canvas'), g = cv.getContext('2d');
  cv.id = 'ps-wx'; cv.setAttribute('aria-hidden', 'true');
  var css = D.createElement('style');
  css.textContent = '#ps-wx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}#ps-precip{display:none!important}'
    + '#ps-wxb{position:fixed;z-index:60;right:10px;top:calc(92px + env(safe-area-inset-top,0px));height:44px;padding:0 12px;border-radius:12px;border:2px solid #38bdf8;background:#0d1a26e6;color:#e0f2fe;font:700 15px Barlow Condensed,Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;box-shadow:0 4px 14px #0008}'
    + '#ps-wxp{position:fixed;z-index:3500;left:8px;right:8px;bottom:8px;max-width:620px;margin:auto;max-height:78vh;overflow:auto;background:#0d1a26;color:#e8eef2;border:2px solid #38bdf8;border-radius:16px;padding:12px 12px 14px;box-shadow:0 12px 40px #000c;font:14px/1.4 Inter,sans-serif}'
    + '#ps-wxp .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}#ps-wxp .hd b{flex:1;font:700 20px Barlow Condensed,sans-serif;letter-spacing:.05em;color:#7dd3fc;text-transform:uppercase}'
    + '#ps-wxp .x{background:none;border:0;color:#cbd5e1;font-size:22px;cursor:pointer}#ps-wxp .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}'
    + '#ps-wxp .c{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px;border-radius:12px;border:1px solid #23384c;background:#122233;color:#e8eef2;text-align:left;cursor:pointer;min-height:84px}'
    + '#ps-wxp .c .e{font-size:26px;line-height:1}#ps-wxp .c b{font-size:15px}#ps-wxp .c small{color:#94a3b8;font-size:12px}#ps-wxp .c.now{border-color:#3ddc84;box-shadow:0 0 0 2px #3ddc8455}'
    + '#ps-wxp .nt{margin-top:8px;color:#94a3b8;font-size:12px}';
  D.head.appendChild(css); D.body.appendChild(cv);
  var ICON = { reel: '🛰', sec: '☀️', nuageux: '☁️', pluie: '🌧', brouillard: '🌫', neige: '❄️', grele: '🧊', vent: '💨', orage: '⛈', tempete: '🌪', ouragan: '🌀', givrage: '🥶' };
  /* ---------- bouton et fiche de choix ---------- */
  var btn = D.createElement('button'); btn.type = 'button'; btn.id = 'ps-wxb'; btn.textContent = '🌦 Météo'; btn.title = 'Choisir la météo (pluie, orage, neige, grêle, vent, tempête…)';
  D.body.appendChild(btn);
  function closeP(){ var p = D.getElementById('ps-wxp'); if (p) p.remove(); }
  function openP(){
    closeP(); var P = window.__PS_METEO_PRESETS__ || [], cur = (window.__PS_MET__ || {}).k || 'reel';
    var p = D.createElement('div'); p.id = 'ps-wxp'; p.setAttribute('role', 'dialog');
    p.innerHTML = '<div class="hd"><b>🌦 Situation météo</b><button type="button" class="x" aria-label="Fermer">✕</button></div><div class="gr">'
      + P.map(function(x){ return '<button type="button" class="c' + (x[0] === cur ? ' now' : '') + '" data-wx="' + x[0] + '"><span class="e">' + (ICON[x[0]] || '🌡') + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('')
      + '</div><div class="nt">Scénarios [SIMULÉ] : METAR, ATIS, vent, état de la piste, sons et comportement de l\'avion suivent le choix. « Réel » revient aux METAR observés.</div>';
    D.body.appendChild(p);
  }
  btn.addEventListener('click', function(e){ e.stopPropagation(); D.getElementById('ps-wxp') ? closeP() : openP(); });
  D.addEventListener('click', function(e){
    var c = e.target.closest && e.target.closest('#ps-wxp [data-wx]'); if (c) { try { window.__PS_METEO_APPLY__(c.dataset.wx); } catch (er) {} closeP(); return; }
    if (e.target.closest && e.target.closest('#ps-wxp .x')) closeP();
  }, true);
  /* ---------- rendu ---------- */
  var W = 0, H = 0, dpr = 1, P = [], sig = '', drops = [], bolt = null, glow = 0, nextStrike = 0, last = performance.now(), wx = null, wxT = 0, leaves = [];
  function size(){ dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  addEventListener('resize', size); size();
  function rnd(a, b){ return a + Math.random() * (b - a); }
  function inFlight(){ try { return typeof MI !== 'undefined' && MI && D.getElementById('menu').hidden; } catch (e) { return false; } }
  function vw(){ try { return typeof view !== 'undefined' ? view : ''; } catch (e) { return ''; } }
  function spd(){ try { return S.onGround ? Math.max(0, S.V || 0) : (S.V || 0); } catch (e) { return 0; } }
  function make(kind, fly, fx, fy){
    if (fly) { var a = rnd(0, Math.PI * 2), r = rnd(4, 60); return { k: kind, x: fx + Math.cos(a) * r, y: fy + Math.sin(a) * r * 0.7, a: a, d: r, z: rnd(0.4, 1) }; }
    return { k: kind, x: rnd(-60, W + 60), y: rnd(-H * 0.2, H), z: rnd(0.35, 1), ph: rnd(0, 6.28) };
  }
  function boltPath(x0, y0, x1, y1, depth){
    var pts = [[x0, y0]], n = 18, dx = (x1 - x0), dy = (y1 - y0), br = [];
    for (var i = 1; i <= n; i++) { var t = i / n, j = (1 - t) * 38; pts.push([x0 + dx * t + rnd(-j, j), y0 + dy * t + rnd(-6, 6)]);
      if (depth > 0 && Math.random() < 0.18 && i < n - 3) { var p = pts[pts.length - 1]; br.push(boltPath(p[0], p[1], p[0] + rnd(-120, 120), p[1] + rnd(60, 160), depth - 1)); } }
    return { pts: pts, br: br };
  }
  function drawBolt(b, wdt, al){
    g.beginPath(); b.pts.forEach(function(p, i){ i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
    g.strokeStyle = 'rgba(190,210,255,' + (al * 0.55) + ')'; g.lineWidth = wdt * 5; g.shadowColor = '#9ec5ff'; g.shadowBlur = 28; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,' + al + ')'; g.lineWidth = wdt; g.shadowBlur = 8; g.stroke(); g.shadowBlur = 0;
    b.br.forEach(function(s){ drawBolt(s, wdt * 0.55, al * 0.8); });
  }
  function strike(storm){
    var cloudOnly = Math.random() < 0.45, dist = rnd(0.8, storm ? 6 : 10);   // km [SIMULÉ]
    glow = cloudOnly ? rnd(0.35, 0.6) : 0.85;
    if (!cloudOnly) { var x = rnd(W * 0.1, W * 0.9); bolt = { b: boltPath(x, -10, x + rnd(-W * 0.15, W * 0.15), H * rnd(0.5, 0.62), 2), t: 0, life: rnd(0.35, 0.6) }; }
    var delay = dist / 0.343;                                                 // le son parcourt ≈ 343 m/s
    setTimeout(function(){ try { if (SND.on) SND.thunder(Math.min(1, 2.2 / dist), 'wx'); } catch (e) {} }, Math.min(9000, delay * 1000));
    try { SND.lightning && SND.lightning(0.15); } catch (e) {}
  }
  function frame(now){
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (now - wxT > 500) { wxT = now; try { wx = SND.wxHere(); } catch (e) { wx = null; } }
    btn.style.display = inFlight() || (typeof MI !== 'undefined' && MI) ? '' : 'none';
    g.clearRect(0, 0, W, H);
    if (!wx || !inFlight() || vw() === 'cab') { P.length = 0; drops.length = 0; return; }
    var k = (window.__PS_MET__ || {}).k, v = spd(), fly = v > 25, wind = Math.max(wx.wind || 0, wx.gust || 0), storm = k === 'tempete' || k === 'ouragan';
    var rain = wx.rain || 0, snow = wx.snow || 0, hail = !!wx.hail;
    var sg = (rain > 0.05 ? 'r' : '') + (snow > 0.05 ? 's' : '') + (hail ? 'h' : '') + (fly ? 'F' : 'G'); if (sg !== sig) { sig = sg; P.length = 0; }
    /* ciel assombri */
    var dark = (wx.ts ? 0.3 : 0) + (storm ? 0.2 : 0) + Math.min(0.18, rain * 0.12) + (snow > 0.05 ? 0.08 : 0);
    if (dark > 0) { var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(8,12,20,' + dark + ')'); gr.addColorStop(1, 'rgba(8,12,20,' + dark * 0.4 + ')'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    /* population des particules */
    var area = W * H / (390 * 844), want = Math.round(area * ((rain > 0.05 ? 160 + rain * 260 : 0) + (snow > 0.05 ? 120 + snow * 200 : 0) + (hail ? 90 : 0)));
    if (fly) want = Math.round(want * 0.45);
    want = Math.min(want, 900);
    var fx = W * 0.5, fy = H * 0.42, slant = Math.max(-0.9, Math.min(0.9, wind / 45));
    while (P.length < want) P.push(make(hail && Math.random() < 0.45 ? 'h' : snow > rain ? 's' : 'r', fly, fx, fy));
    if (P.length > want) P.length = want;
    var speedK = Math.min(3.5, 0.6 + v / 60);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (fly && p.a == null) { P[i] = p = make(p.k, true, fx, fy); }
      if (fly) {
        var acc = (p.k === 's' ? 0.9 : 1.6) * speedK; p.d += p.d * acc * dt * 2.2 + 30 * dt; var ox = p.x, oy = p.y;
        p.x = fx + Math.cos(p.a) * p.d; p.y = fy + Math.sin(p.a) * p.d * 0.7;
        if (p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) { P[i] = make(p.k, true, fx, fy); continue; }
        var L = Math.min(1, p.d / (W * 0.5));
        if (p.k === 'r') { g.strokeStyle = 'rgba(205,220,240,' + (0.06 + 0.28 * L * p.z) + ')'; g.lineWidth = 0.5 + L * 1.1; g.beginPath(); g.moveTo(ox - (p.x - ox) * 1.2 * speedK, oy - (p.y - oy) * 1.2 * speedK); g.lineTo(p.x, p.y); g.stroke(); }
        else if (p.k === 's') { g.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.6 * L) + ')'; g.beginPath(); g.arc(p.x, p.y, 0.6 + L * 3 * p.z, 0, 6.28); g.fill(); }
        else { g.strokeStyle = 'rgba(240,248,255,' + (0.5 + 0.5 * L) + ')'; g.lineWidth = 1.5 + L * 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(ox, oy); g.lineTo(p.x, p.y); g.stroke(); }
      } else {
        if (p.k === 'r') { var vy = 900 * p.z, vx = vy * slant; p.x += vx * dt; p.y += vy * dt; var len = 16 + 22 * p.z;
          g.strokeStyle = 'rgba(210,222,240,' + (0.28 + 0.42 * p.z) + ')'; g.lineWidth = 0.8 + 1 * p.z; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - slant * len, p.y - len); g.stroke();
          if (p.y > H * (0.78 + 0.2 * p.z)) { if (Math.random() < 0.3) { g.strokeStyle = 'rgba(210,225,245,.35)'; g.beginPath(); g.arc(p.x, p.y, 2 + 3 * p.z, Math.PI, 0); g.stroke(); } p.x = rnd(-60, W + 60); p.y = rnd(-80, -10); } }
        else if (p.k === 's') { p.ph += dt * 1.5; p.x += (Math.sin(p.ph) * 22 + wind * 2.2 * p.z) * dt; p.y += (40 + 50 * p.z) * dt;
          g.fillStyle = 'rgba(255,255,255,' + (0.45 + 0.5 * p.z) + ')'; g.beginPath(); g.arc(p.x, p.y, 0.8 + 2.6 * p.z, 0, 6.28); g.fill();
          if (p.y > H + 5 || p.x > W + 60 || p.x < -60) { p.x = rnd(-60, W + 60); p.y = rnd(-40, -5); } }
        else { p.vy = (p.vy || 700 * p.z) + 1400 * dt; p.y += p.vy * dt; p.x += 120 * slant * dt;
          if (p.y > H * (0.82 + 0.16 * p.z) && p.vy > 0) { p.vy *= -0.32; if (Math.abs(p.vy) < 60) { p.x = rnd(0, W); p.y = rnd(-80, -10); p.vy = 0; } }
          g.fillStyle = 'rgba(245,250,255,.92)'; g.beginPath(); g.arc(p.x, p.y, 1.4 + 2.2 * p.z, 0, 6.28); g.fill(); }
      }
    }
    /* gouttes et impacts sur le pare-brise (vue cockpit) */
    if (vw() !== 'ext' && (rain > 0.05 || hail)) {
      if (drops.length < 70 && Math.random() < (rain + (hail ? 0.6 : 0)) * dt * 30) drops.push({ x: rnd(0, W), y: rnd(0, H * 0.6), r: hail ? rnd(2, 4) : rnd(1.5, 4.5), t: 0, h: hail && Math.random() < 0.5 });
      for (var j = drops.length - 1; j >= 0; j--) { var d = drops[j]; d.t += dt; if (fly) { d.x += (d.x - fx) * dt * 0.8 * speedK; d.y += (d.y - fy) * dt * 0.5 * speedK + 6 * dt; } else d.y += d.r * 4 * dt;
        var al = Math.max(0, 1 - d.t / (fly ? 1.6 : 5));
        if (al <= 0 || d.x < 0 || d.x > W || d.y > H) { drops.splice(j, 1); continue; }
        if (d.h) { g.strokeStyle = 'rgba(255,255,255,' + 0.6 * al + ')'; g.lineWidth = 1; g.beginPath(); g.arc(d.x, d.y, d.r * 2.5 * Math.min(1, d.t * 8), 0, 6.28); g.stroke(); }
        else { var rg = g.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.3, 0, d.x, d.y, d.r); rg.addColorStop(0, 'rgba(255,255,255,' + 0.55 * al + ')'); rg.addColorStop(0.6, 'rgba(180,200,225,' + 0.18 * al + ')'); rg.addColorStop(1, 'rgba(120,140,170,' + 0.35 * al + ')');
          g.fillStyle = rg; g.beginPath(); g.ellipse(d.x, d.y, d.r, d.r * 1.15, 0, 0, 6.28); g.fill(); } }
    } else drops.length = 0;
    /* vent fort, tempête : traînées de rafales ; poussières et feuilles au sol */
    if (wind > 18) {
      var n = Math.min(26, Math.round((wind - 15) / 2));
      g.strokeStyle = 'rgba(220,230,240,' + Math.min(0.16, 0.05 + wind / 600) + ')'; g.lineWidth = 1;
      for (var q = 0; q < n; q++) { var yy = (now * 0.03 * (q + 3) + q * 97) % H, xx = ((now * (0.4 + wind / 60)) + q * 233) % (W + 300) - 150; g.beginPath(); g.moveTo(xx, yy); g.bezierCurveTo(xx + 60, yy - 6, xx + 120, yy + 6, xx + 180, yy); g.stroke(); }
      if (!fly) { while (leaves.length < Math.min(40, wind)) leaves.push({ x: rnd(-W, 0), y: rnd(H * 0.65, H), r: rnd(1.5, 3.5), s: rnd(0.6, 1.4), ph: rnd(0, 6) });
        leaves.forEach(function(l){ l.ph += dt * 6; l.x += wind * 5 * l.s * dt; l.y += Math.sin(l.ph) * 30 * dt; if (l.x > W + 20) { l.x = rnd(-80, -10); l.y = rnd(H * 0.65, H); }
          g.fillStyle = 'rgba(150,120,80,.7)'; g.beginPath(); g.ellipse(l.x, l.y, l.r * 1.6, l.r * 0.7, l.ph, 0, 6.28); g.fill(); }); }
      else leaves.length = 0;
    } else leaves.length = 0;
    /* éclairs et foudre */
    if (wx.ts) {
      if (!nextStrike) nextStrike = now + rnd(2000, 6000);
      if (now > nextStrike) { strike(storm); nextStrike = now + (storm ? rnd(2500, 7000) : rnd(5000, 14000)); }
    } else nextStrike = 0;
    if (glow > 0.01) { var fl = glow * (0.7 + 0.3 * Math.sin(now / 23)); g.fillStyle = 'rgba(215,225,255,' + fl * 0.55 + ')'; g.fillRect(0, 0, W, H); glow *= Math.pow(0.02, dt); }
    if (bolt) { bolt.t += dt; var a2 = bolt.t < 0.06 || (bolt.t > 0.12 && bolt.t < 0.2) || bolt.t > 0.28 && bolt.t < 0.33 ? 1 : 0.35; drawBolt(bolt.b, 2.4, a2 * Math.max(0, 1 - bolt.t / bolt.life)); if (bolt.t > bolt.life) bolt = null; }
  }
  requestAnimationFrame(frame);
  window.__PS_WXV__ = { open: openP, close: closeP, strike: strike };
})();`;

export function installMeteoVisExt(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!d || !w || !w.SND || !w.__PS_METEO_APPLY__) return false;
  if (w.__PS_WXV__) return true;
  const s = d.createElement('script');
  s.textContent = EXT;
  d.body.appendChild(s);
  return !!w.__PS_WXV__;
}
