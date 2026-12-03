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
  /* ---------- rendu en 3D (03/12/2026 : « tout le décor sous la même météo ; rien ne doit traverser le cockpit ») ----------
     Pluie, neige et grêle sont des particules DANS la scène, autour de la caméra : le cockpit, le fuselage, les parois de la
     cabine et le relief les cachent (on ne les voit qu'à travers le pare-brise et les hublots). Le ciel s'assombrit, le
     brouillard prend la teinte du mauvais temps et la lumière du soleil baisse sous les nuages. La foudre est un arc en 3D au
     loin, caché par le relief ; l'éclair illumine la scène. */
  var T = THREE, R3 = 70, NR = 1400, NS = 900;
  var rainG = new T.BufferGeometry(), rainP = new Float32Array(NR * 6); rainG.setAttribute('position', new T.BufferAttribute(rainP, 3));
  var rainM = new T.LineBasicMaterial({ color: 0xc4d2e2, transparent: true, opacity: 0.4, depthWrite: false, fog: true });
  var rain = new T.LineSegments(rainG, rainM); rain.frustumCulled = false; rain.renderOrder = 5;
  var dotTex = (function(){ var c = D.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); })();
  var snowG = new T.BufferGeometry(), snowP = new Float32Array(NS * 3); snowG.setAttribute('position', new T.BufferAttribute(snowP, 3));
  var snowM = new T.PointsMaterial({ color: 0xffffff, size: 0.09, map: dotTex, transparent: true, depthWrite: false, sizeAttenuation: true, fog: true });
  var snow = new T.Points(snowG, snowM); snow.frustumCulled = false; snow.renderOrder = 5;
  scene.add(rain); scene.add(snow);
  var drops = [], flakes = [];
  for (var i0 = 0; i0 < NR; i0++) drops.push([rnd(-R3, R3), rnd(-R3, R3), rnd(-R3, R3)]);
  for (var i1 = 0; i1 < NS; i1++) flakes.push([rnd(-R3, R3), rnd(-R3, R3), rnd(-R3, R3), rnd(0, 6.28)]);
  /* voile du ciel et teinte du brouillard */
  var veil = null; try { var rad = (SKY.mesh.geometry.boundingSphere || (SKY.mesh.geometry.computeBoundingSphere(), SKY.mesh.geometry.boundingSphere)).radius * 0.97;
    veil = new T.Mesh(new T.SphereGeometry(rad, 24, 16), new T.MeshBasicMaterial({ color: 0x59626c, transparent: true, opacity: 0, side: T.BackSide, depthWrite: false, depthTest: false, fog: false }));
    veil.renderOrder = -9; skyScene.add(veil); } catch (e) {}
  var bolt3 = null, glow = 0, nextStrike = 0, last = performance.now(), wx = null, wxT = 0, W = 0, H = 0, dpr = 1;
  function size(){ dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  addEventListener('resize', size); size();
  function rnd(a, b){ return a + Math.random() * (b - a); }
  function inFlight(){ try { return typeof MI !== 'undefined' && MI && D.getElementById('menu').hidden; } catch (e) { return false; } }
  function groundY(){ try { return elevAt(S.lat, S.lon) - S.alt; } catch (e) { return -2; } }
  function strike(storm){
    var cloudOnly = Math.random() < 0.45, dist = rnd(1.5, storm ? 5 : 9);   // km [SIMULÉ]
    glow = cloudOnly ? rnd(0.25, 0.45) : 0.6;
    if (!cloudOnly) {
      var a = rnd(0, 6.28), cx = camera.position.x + Math.sin(a) * dist * 1000, cz = camera.position.z + Math.cos(a) * dist * 1000, top = groundY() + 1800, bot = groundY();
      var pts = [], n = 22, x = cx, z = cz;
      for (var k = 0; k <= n; k++) { var y = top + (bot - top) * k / n; x += rnd(-60, 60); z += rnd(-60, 60); pts.push(new T.Vector3(x, y, z)); }
      var geo = new T.BufferGeometry().setFromPoints(pts);
      var m1 = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, fog: false, depthWrite: false });
      bolt3 = { o: new T.Line(geo, m1), t: 0, life: rnd(0.35, 0.6) }; scene.add(bolt3.o);
    }
    var delay = dist / 0.343;                                                 // le son parcourt ≈ 343 m/s
    setTimeout(function(){ try { if (SND.on) SND.thunder(Math.min(1, 2.2 / dist), 'wx'); } catch (e) {} }, Math.min(9000, delay * 1000));
    try { SND.lightning && SND.lightning(0.15); } catch (e) {}
  }
  /* ciel, brouillard et lumière : chaque image, après le moteur */
  var pcW = placeCamera;
  placeCamera = function(){
    pcW.apply(this, arguments);
    try {
      if (!wx) return;
      var k = (window.__PS_MET__ || {}).k, storm = k === 'tempete' || k === 'ouragan', bad = (wx.ts ? 0.45 : 0) + (storm ? 0.2 : 0) + Math.min(0.35, (wx.rain || 0) * 0.4) + ((wx.snow || 0) > 0.05 ? 0.3 : 0) + (k === 'nuageux' ? 0.25 : 0) + (k === 'brouillard' || k === 'givrage' ? 0.4 : 0);
      bad = Math.min(0.85, bad);
      if (veil) { veil.position.copy(camera.position); veil.material.opacity = bad; veil.material.color.setHex((wx.snow || 0) > 0.05 || k === 'brouillard' ? 0xb4bac0 : wx.ts ? 0x3c434c : 0x6a737c); }
      if (scene.fog && bad > 0) { var fc = new T.Color((wx.snow || 0) > 0.05 || k === 'brouillard' ? 0xbfc4c8 : wx.ts ? 0x4d555e : 0x7d868f); scene.fog.color.lerp(fc, Math.min(1, bad * 1.1));
        scene.fog.far = Math.min(scene.fog.far, 45000 * (1 - bad) + 3000); scene.fog.near = Math.min(scene.fog.near, scene.fog.far * 0.1); }
      var night = SKY && SKY.u && SKY.u.night ? SKY.u.night.value : 0, dim = 1 - bad * 0.7 + glow * 2.5;
      sunL.intensity = (0.15 + 0.85 * (1 - night)) * dim;
      scene.children.forEach(function(o){ if (o.isHemisphereLight) o.intensity = (0.25 + 0.7 * (1 - night)) * (1 - bad * 0.45 + glow * 2); });
      /* caméra extérieure : jamais sous le sol */
      if (view === 'ext' || view === 'walk') { var gy = groundY() + 1.2; if (camera.position.y < gy) { camera.position.y = gy; } }
    } catch (e) {}
  };
  function frame(now){
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (now - wxT > 500) { wxT = now; try { wx = SND.wxHere(); } catch (e) { wx = null; } }
    btn.style.display = typeof MI !== 'undefined' && MI ? '' : 'none';
    g.clearRect(0, 0, W, H);
    var on = !!wx && inFlight();
    var rainA = on ? (wx.rain || 0) : 0, snowA = on ? (wx.snow || 0) : 0, hail = on && !!wx.hail;
    rain.visible = rainA > 0.05; snow.visible = snowA > 0.05 || hail;
    if (!on) { glow = 0; return; }
    var k = (window.__PS_MET__ || {}).k, storm = k === 'tempete' || k === 'ouragan';
    /* vitesse relative des gouttes : chute + vent − vitesse de l'avion (repère de la scène) */
    var fwd = new T.Vector3(0, 0, -1).applyQuaternion(qAtt), V = S.V || 0, wdir = 0, wv = 0;
    try { var m = metNear(S.lat, S.lon)[0]; if (m) { wdir = (m[1].dir || 0) * Math.PI / 180; wv = (m[1].spd || 0) * 0.5144; } } catch (e) {}
    var wind = new T.Vector3(-Math.sin(wdir) * wv, 0, Math.cos(wdir) * wv);     // vent qui vient de « dir » (approché dans le repère local)
    var cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    if (rain.visible) {
      var nR = Math.min(NR, Math.round(300 + rainA * 700)), vr = new T.Vector3(wind.x - fwd.x * V, -9 - fwd.y * V, wind.z - fwd.z * V), sl = Math.max(0.03, Math.min(0.06, 1 / (vr.length() + 1)));
      for (var i = 0; i < NR; i++) { var d = drops[i], o = i * 6;
        if (i >= nR) { rainP[o] = rainP[o + 3] = 0; rainP[o + 1] = rainP[o + 4] = -1e5; rainP[o + 2] = rainP[o + 5] = 0; continue; }
        d[0] += vr.x * dt; d[1] += vr.y * dt; d[2] += vr.z * dt;
        for (var a2 = 0; a2 < 3; a2++) { if (d[a2] < -R3) d[a2] += 2 * R3; else if (d[a2] > R3) d[a2] -= 2 * R3; }
        var x = cx + d[0], y = cy + d[1], z = cz + d[2], L = Math.min(9, vr.length() * sl * (V > 30 ? 0.6 : 1) + 0.5);
        var ln = vr.length() || 1;
        rainP[o] = x; rainP[o + 1] = y; rainP[o + 2] = z; rainP[o + 3] = x - vr.x / ln * L; rainP[o + 4] = y - vr.y / ln * L; rainP[o + 5] = z - vr.z / ln * L; }
      rainG.attributes.position.needsUpdate = true; rainM.opacity = Math.min(0.6, 0.25 + rainA * 0.25);
    }
    if (snow.visible) {
      var fall = hail ? -16 : -1.3, nS = Math.min(NS, Math.round(hail ? 450 : 250 + snowA * 600)), vs = new T.Vector3(wind.x - fwd.x * V, fall - fwd.y * V, wind.z - fwd.z * V);
      for (var j = 0; j < NS; j++) { var f = flakes[j], q = j * 3;
        if (j >= nS) { snowP[q + 1] = -1e5; continue; }
        f[3] += dt * 1.7; f[0] += (vs.x + (hail ? 0 : Math.sin(f[3]) * 0.6)) * dt; f[1] += vs.y * dt; f[2] += (vs.z + (hail ? 0 : Math.cos(f[3] * 0.8) * 0.6)) * dt;
        for (var a3 = 0; a3 < 3; a3++) { if (f[a3] < -R3) f[a3] += 2 * R3; else if (f[a3] > R3) f[a3] -= 2 * R3; }
        snowP[q] = cx + f[0]; snowP[q + 1] = cy + f[1]; snowP[q + 2] = cz + f[2]; }
      snowG.attributes.position.needsUpdate = true; snowM.size = hail ? 0.06 : 0.1;
    }
    /* foudre et éclairs */
    if (wx.ts) { if (!nextStrike) nextStrike = now + rnd(2000, 6000); if (now > nextStrike) { strike(storm); nextStrike = now + (storm ? rnd(2500, 7000) : rnd(5000, 14000)); } } else nextStrike = 0;
    if (glow > 0.005) glow *= Math.pow(0.03, dt); else glow = 0;
    if (bolt3) { bolt3.t += dt; var vis = bolt3.t < 0.06 || (bolt3.t > 0.12 && bolt3.t < 0.2) || (bolt3.t > 0.28 && bolt3.t < 0.33); bolt3.o.material.opacity = vis ? 1 : 0.25;
      if (bolt3.t > bolt3.life) { scene.remove(bolt3.o); bolt3.o.geometry.dispose(); bolt3 = null; } }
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
