/**
 * GO_3D_SUP — LOT S2 « Pluie, orage, météo visible » (->go_ss_aut, 07/12/2026).
 *
 * Existant conservé : pluie, neige, grêle en particules dans la scène, foudre en 3D, tonnerre retardé (meteo-vis.ts) ;
 * radar météo sur le ND (moteur, wxDraw) ; son des essuie-glaces (moteur).
 * Ajouts :
 *  S2.1 Pluie SUR le pare-brise en vue cockpit : gouttes qui s'accumulent, glissent au sol, filent en traînées vers le haut et
 *       les côtés en vol (vent relatif) ; le tableau de bord les cache (elles sont sur la vitre, devant les yeux).
 *  S2.2 Essuie-glaces visibles et animés selon leur interrupteur (lent / rapide) : ils balayent et effacent les gouttes.
 *  S2.3 Éclair : le poste et la cabine s'illuminent un instant (le poste n'est pas éclairé par les lumières de la scène).
 *  S2.4 Cumulonimbus visibles de loin : grande tour nuageuse avec enclume (image dessinée, toujours face à la caméra), sombre
 *       sous l'orage, lueurs internes la nuit — à la place des « boules » retirées autrefois du décor.
 *  S2.6 Gouttes sur les hublots de la cabine sous la pluie.
 */
export const METEO3D_EXT = String.raw`(function(){
  if (window.__PS_WX3D__ || typeof THREE === 'undefined' || typeof placeCamera !== 'function') return;
  function WXH(){ try { if (typeof wxHere === 'function') return wxHere() || {}; if (typeof SND !== 'undefined' && SND.wxHere) return SND.wxHere() || {}; } catch (e) {} return {}; }
  var T = THREE, W = window.__PS_WX3D__ = { drops: 0, wiper: 0, ang: 0, flash: 0, cb: 0, err: '', rain: 0 };
  /* ---------- S2.1 / S2.2 : vitre du poste ---------- */
  /* 20/12/2026 (directive « neige délimitée verticalement ») : la vitre était une PLAQUE PLANE de ± 46° : dès que le regard tournait, son bord vertical coupait
     net les flocons et les gouttes. Elle enveloppe maintenant le poste (cylindre de ± 100°) et ses bords s'effacent progressivement. */
  var CW = 1112, CH = 320, CM = 512, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; var g = cv.getContext('2d');
  var tex = new T.CanvasTexture(cv), glass = new T.Mesh(new T.CylinderGeometry(0.92, 0.92, 1.2, 48, 1, true, Math.PI - 1.745, 3.49), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.BackSide })); tex.wrapS = T.RepeatWrapping; tex.repeat.x = -1; W.vitre = glass;   /* vue de l'intérieur : texture retournée */
  glass.renderOrder = 30; var GG = new T.Group(); GG.add(glass); GG.visible = false; scene.add(GG);
  var GK = 5;   /* 4,6 m devant l'œil (avant le 19/12 : 0,92 m, donc devant les montants et la planche : des gouttes y étaient peintes) */
  var D = []; W.vider = function(){ D.length = 0; }; var last = performance.now(), wPhase = 0, prevA = [0, 0];
  function aEssuie(){ return SYS.wiper !== undefined || SYS.wiperL !== undefined; }   /* pas de commande d'essuie-glace sur cet appareil → pas de bras dessiné */
  function wiperRate(){ if (!aEssuie()) return 0; var s = SYS.wiper || SYS.wiperL || 'OFF'; if (/FAST|HI/.test(s)) return 1 / 0.9; if (/SLOW|LO/.test(s)) return 1 / 1.6; return 0; }
  var SNOW = 0;
  /* 21/12/2026 (auteur : « les essuie-glaces doivent être fonctionnels, mobiles, sur tous les avions ») : bras extérieurs des modèles 3D qui en ont
     dans la réalité (A320, A350, 777, Learjet 60) animés par leur commande (WIPER OFF/SLOW/FAST, ou WIPER L/R OFF/LO/HI) : un aller-retour en 1,6 s
     (lent) ou 0,9 s (rapide) [ESTIMÉ], arrêt en position de repos en bas de la vitre. En mode automatique, le simulateur les met en marche sous la
     pluie et les arrête au sec. Le Cessna 172, le R44 et le Rafale n'ont pas d'essuie-glace (pas de bras dessiné). */
  var EP = { L: 0, R: 0, on: { L: 0, R: 0 } };
  function cmd(side){ var k = side === 'L' ? (SYS.wiperL !== undefined ? 'wiperL' : 'wiper') : (SYS.wiperR !== undefined ? 'wiperR' : 'wiper'), v = SYS[k] || 'OFF';
    return { k: k, rate: /FAST|HI/.test(v) ? 1 / 0.9 : /SLOW|LO/.test(v) ? 1 / 1.6 : 0 }; }
  function essuie(dt, rain){ var L = window.__PS_ESSUIE__; if (!L || !L.length) return;
    try { if (typeof AUTO !== 'undefined' && AUTO.on && aEssuie()) { var want = rain > 0.15 ? (rain > 0.6 ? 'FAST' : 'SLOW') : 'OFF'; ['wiper', 'wiperL', 'wiperR'].forEach(function(k){ if (SYS[k] === undefined) return; var v = k === 'wiper' ? want : want === 'FAST' ? 'HI' : want === 'SLOW' ? 'LO' : 'OFF'; if (SYS[k] !== v) SYS[k] = v; }); } } catch (e) {}
    var pw = true; try { if (typeof hasPower === 'function') pw = !!hasPower(); } catch (e) {}
    ['L', 'R'].forEach(function(sd){ var c = cmd(sd), r = pw ? c.rate : 0;
      if (r > 0) EP[sd] += dt * r; else if (EP[sd] % 1 > 0.001) EP[sd] = Math.min(Math.ceil(EP[sd]), EP[sd] + dt / 1.6); else EP[sd] = Math.round(EP[sd]); });   /* à l'arrêt : finit son balayage et se range */
    L = window.__PS_ESSUIE__ = L.filter(function(o){ for (var p = o; p; p = p.parent) if (p === scene) return true; return false; });   /* bras des modèles remplacés : retirés de la liste */
    L.forEach(function(o){ var u = o.userData.essuie; if (!u) return; var ph = EP[u.side] % 1, sw = 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI); o.rotation.z = u.sd * (1.3 - 1.45 * sw); });
    W.essuie = { L: +(EP.L % 1).toFixed(2), R: +(EP.R % 1).toFixed(2), bras: L.length }; }
  function draw(dt, rain, V){
    g.clearRect(0, 0, CW, CH);
    /* 16/12 19:35 : gouttes SOUS LA PLUIE seulement (aucune sans pluie), et en mouvement physique en vol [SIMULÉ] :
       - nombre d'impacts ∝ intensité × (vitesse de chute ≈ 6 m/s + vitesse de l'avion) : à 140 kt le pare-brise reçoit ≈ 13 fois plus de gouttes qu'à l'arrêt ;
       - sur la vitre, l'écoulement d'air pousse chaque goutte vers le haut et vers l'extérieur à ≈ 3,5 % de la vitesse air (≈ 2,5 m/s à 140 kt :
         elle traverse le pare-brise en moins d'une demi-seconde) ; les grosses gouttes, moins retenues par la tension superficielle, vont plus vite ;
       - au-delà, traînées rectilignes (filets d'eau) dont la longueur suit la vitesse ; à l'arrêt, les gouttes restent et coulent lentement. */
    var Vms = Math.max(0, (V || 0) * 0.5144), pxm = 222;
    var add = rain > 0.02 ? Math.min(900, rain * 15 * (6 + Vms)) * dt * CW / CM * CH / 200 : 0; W.vg = 0; while (add > 0) { if (Math.random() < add) D.push({ x: Math.random() * CW, y: Math.random() * CH, r: SNOW ? 0.5 + Math.random() * 1.1 : 1 + Math.random() * 2.6, t: 0, sn: !!SNOW }); add -= 1; }
    if (D.length > 2400) D.splice(0, D.length - 2400);
    if (SNOW && D.length > 760) D.splice(0, D.length - 760);   /* flocons posés : ils fondent au contact de la vitre chauffée, pas d'accumulation qui masque la vue */
    if (rain < 0.02 && D.length) D.length = 0;   /* 16/12 16:40 « supprimer les gouttes sur la vitre » : temps sec → vitre sèche aussitôt */   // temps sec : les gouttes sèchent ou ruissellent peu à peu
    var air = V > 15, vg = air ? Math.min(7, 0.035 * Vms) : 0; W.vg = vg;   /* vitesse de la goutte sur la vitre, m/s */
    /* essuie-glaces : deux bras pivotant en bas de chaque moitié, balayage ±70° */
    var rate = wiperRate(); W.wiper = rate; wPhase += dt * rate * Math.PI; var a = rate ? Math.sin(wPhase) * 1.22 : -1.22; W.ang = a;
    var piv = [[CW / 2 - CM * 0.24, CH + 8], [CW / 2 + CM * 0.24, CH + 8]], L = 210;
    D = D.filter(function(d){ d.t += dt;
      if (air && !d.sn) { var k = (0.7 + d.r * 0.12) * vg * pxm, ox = Math.max(-1.6, Math.min(1.6, (d.x - CW / 2) / (CM / 2))); d.vx = ox * 0.45 * k; d.vy = -k; d.x += d.vx * dt; d.y += d.vy * dt; }
      else if (!d.sn) { d.vx = 0; d.vy = 0; d.y += (d.r > 2.6 ? 20 : 2) * dt; }
      if (d.y < -10 || d.y > CH + 10 || d.x < -10 || d.x > CW + 10) return false;
      if (rate) for (var k = 0; k < 2; k++) { var dx = d.x - piv[k][0], dy = piv[k][1] - d.y, dist = Math.hypot(dx, dy); if (dist > L) continue;
        var ang = Math.atan2(dx, dy), a0 = Math.min(prevA[k], a), a1 = Math.max(prevA[k], a); if (ang >= a0 - 0.05 && ang <= a1 + 0.05) return false; }
      return true; });
    prevA = [a, a];
    D.forEach(function(d){ if (d.sn) { g.fillStyle = 'rgba(250,252,255,.85)'; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); return; }   /* flocon posé : petit point blanc qui ne coule pas */
      g.strokeStyle = 'rgba(210,225,240,.55)'; g.fillStyle = 'rgba(220,232,245,.42)';
      if (air && (d.vy || d.vx)) { var ln = Math.min(CH * 0.35, Math.hypot(d.vx, d.vy) * 0.045 + d.r * 2), nv = Math.hypot(d.vx, d.vy) || 1; g.lineWidth = Math.max(0.8, d.r * 0.7); g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.vx / nv * ln, d.y - d.vy / nv * ln); g.stroke(); }   /* traînée : filet d'eau derrière la goutte */
      else { g.beginPath(); g.ellipse(d.x, d.y, d.r, d.r * 1.25, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(d.x - d.r * 0.3, d.y - d.r * 0.5, 1, 1); } });
    if (aEssuie() && (rate || rain > 0)) for (var k2 = 0; k2 < 2; k2++) { var px = piv[k2][0], py = piv[k2][1]; g.strokeStyle = '#0d0f12'; g.lineWidth = 5; g.beginPath(); g.moveTo(px, py);
      g.lineTo(px + Math.sin(a) * L, py - Math.cos(a) * L); g.stroke(); g.strokeStyle = '#353330'; g.lineWidth = 2; g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; [[0, 0, 130, 0], [CW, 0, CW - 130, 0], [0, 0, 0, 70]].forEach(function(q){ var gr = g.createLinearGradient(q[0], q[1], q[2], q[3]); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH); }); g.globalCompositeOperation = 'source-over';
    W.drops = D.length; tex.needsUpdate = true;
  }
  /* ---------- S2.3 : éclair dans le poste et la cabine ---------- */
  var fl = document.createElement('div'); fl.id = 'ps-flash'; fl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;background:#dfe7ff;opacity:0;transition:opacity .35s ease-out';
  document.body.appendChild(fl);
  function flash(){ if (typeof view === 'undefined' || (view !== 'ck' && view !== 'cab')) return; W.flash++; fl.style.transition = 'none'; fl.style.opacity = '0.55';
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ fl.style.transition = 'opacity .45s ease-out'; fl.style.opacity = '0'; }); }); }
  function hookStrike(){ var X = window.__PS_WXV__; if (!X || X.__ps3) return; X.__ps3 = true; var o = X.strike; X.strike = function(){ var r = o && o.apply(this, arguments); try { flash(); } catch (e) {} return r; }; }
  W.flashNow = flash;
  /* ---------- S2.4 : cumulonimbus en image ---------- */
  var cbTex = (function(){ var c = document.createElement('canvas'); c.width = 512; c.height = 512; var q = c.getContext('2d'), rnd = 11; var R = function(){ rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
    function puff(x, y, r, sh){ var gr = q.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,' + (0.95 * sh) + ')'); gr.addColorStop(0.7, 'rgba(205,210,220,' + (0.9 * sh) + ')'); gr.addColorStop(1, 'rgba(160,168,180,0)');
      q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }
    /* 27/12/2026 (auteur : « nuage noir en forme de I ») : large base, tour bourgeonnante, enclume étalée et effilée, au lieu d'une colonne étroite sous une barre */
    for (var i = 0; i < 190; i++) { var t = i / 190, y = 470 - t * 330, w = 205 - 95 * Math.sin(Math.min(1, t * 1.25) * 1.57) + 40 * Math.max(0, t - 0.7) * 3; puff(256 + (R() - 0.5) * 2 * w * (0.55 + 0.45 * R()), y + (R() - 0.5) * 26, 30 + (1 - t) * 14 + R() * 20, 0.95); }
    for (var j = 0; j < 90; j++) { var u = (R() + R() + R()) / 1.5 - 1, x = 256 + u * 225; puff(x, 132 + (R() - 0.5) * 46 * (1 - Math.abs(u) * 0.7), (30 + R() * 14) * (1 - Math.abs(u) * 0.55), 0.8); }
    for (var k = 0; k < 60; k++) puff(256 + (R() - 0.5) * 430, 466 + R() * 24, 24 + R() * 18, 0.75);
    var gb = q.createLinearGradient(0, 300, 0, 512); gb.addColorStop(0, 'rgba(40,46,56,0)'); gb.addColorStop(1, 'rgba(58,66,80,.42)'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = gb; q.fillRect(0, 0, 512, 512);
    /* base fondue : plus de coupe droite sous le nuage */ q.globalCompositeOperation = 'destination-out'; var gf = q.createLinearGradient(0, 440, 0, 508); gf.addColorStop(0, 'rgba(0,0,0,0)'); gf.addColorStop(1, 'rgba(0,0,0,1)'); q.fillStyle = gf; q.fillRect(0, 440, 512, 72); q.globalCompositeOperation = 'source-over';
    return new T.CanvasTexture(c); })();
  if (typeof cbModel === 'function') {
    cbModel = function(c){ var gp = new T.Group(), R = c.r * 1000, Tp = c.top * FT, mat = new T.MeshLambertMaterial({ color: 0xffffff });
      var sp = new T.Sprite(new T.SpriteMaterial({ map: cbTex, transparent: true, depthWrite: false, fog: true })); sp.scale.set(R * 2.8, Tp * 1.15, 1); sp.position.y = Tp * 0.55; gp.add(sp);
      gp.userData.mat = mat; gp.userData.sp = sp; scene.add(gp); W.cb++; GCB.push([gp, c]); return gp; };
  }
  /* 27/12/2026 : cause du « nuage noir » de l'auteur : une cellule retirée de la liste laissait son nuage dans le ciel, figé dans la couleur de la nuit où il était né. Tout nuage sans cellule est retiré. */
  var GCB = W.GCB = W.GCB || [];
  function cbTick(night){ try { for (var ig = GCB.length - 1; ig >= 0; ig--) if ((WXR.cells || []).indexOf(GCB[ig][1]) < 0) { var og = GCB[ig][0]; if (og.parent) og.parent.remove(og); if (og.userData.sp) og.userData.sp.material.dispose(); GCB.splice(ig, 1); } (WXR.cells || []).forEach(function(c){ if (!c.m || !c.m.userData.sp) return; var m = c.m.userData.mat, s = c.m.userData.sp.material;
      s.color.copy(m.color); { var jr = 1 - Math.min(1, Math.max(0, SKY && SKY.u && SKY.u.night ? SKY.u.night.value : +night || 0)); if (jr > 0.2 && s.color.r < 0.75) s.color.lerp(new T.Color(0.86, 0.88, 0.92), 0.85 * jr); } if (m.emissive && m.emissive.r > 0.1) s.color.setRGB(0.95, 0.95, 1.0); s.opacity = 0.96; }); } catch (e) {} }
  /* ---------- S2.6 : gouttes sur les hublots ---------- */
  var rainyWin = (function(){ var c = document.createElement('canvas'); c.width = 64; c.height = 96; var q = c.getContext('2d');
    q.save(); q.beginPath(); q.ellipse(32, 48, 27, 41, 0, 0, 7); q.clip(); q.fillStyle = 'rgba(190,210,230,.12)'; q.fillRect(0, 0, 64, 96);
    for (var i = 0; i < 40; i++) { var x = Math.random() * 64, y = Math.random() * 96, r = 0.8 + Math.random() * 1.8; q.fillStyle = 'rgba(225,235,245,.6)'; q.beginPath(); q.ellipse(x, y, r, r * 1.3, 0, 0, 7); q.fill();
      if (Math.random() < 0.3) { q.strokeStyle = 'rgba(225,235,245,.35)'; q.lineWidth = 1; q.beginPath(); q.moveTo(x, y); q.lineTo(x - 6, y - 14); q.stroke(); } }
    q.restore(); q.lineWidth = 6; q.strokeStyle = 'rgba(214,219,224,.95)'; q.beginPath(); q.ellipse(32, 48, 28, 42, 0, 0, 7); q.stroke(); return new T.CanvasTexture(c); })();
  var winRainy = null;
  function cabinWindows(rain){ try { var H = window.__PS_HUB__; if (!H || !H.CAB || !H.CAB.overs.length) return; var want = rain > 0.15;
      if (winRainy === want && H.CAB.overs[0].material.__ps3 === want) return; winRainy = want;
      H.CAB.overs.forEach(function(o){ var m = o.material; if (!m.__psDry) m.__psDry = m.map; m.map = want ? rainyWin : m.__psDry; m.__ps3 = want; m.needsUpdate = true; }); W.cabRain = want; } catch (e) {} }

  var _pc = placeCamera;
  placeCamera = function(){
    _pc.apply(this, arguments);
    try {
      hookStrike();
      var now = performance.now(), dt = Math.min(0.2, (now - last) / 1000); last = now;
      var wx = WXH(), rain = Math.min(1.5, (wx.rain || 0) + (wx.ts ? 0.4 : 0) + (wx.hail ? 0.3 : 0)); W.rain = rain; W.snow = SNOW = (wx.snow || 0) > 0.05 && (wx.temp == null || wx.temp <= 1) ? wx.snow : 0;   /* neige : flocons fins collés à la vitre (13/12) */
      if (SNOW) rain = Math.max(rain, SNOW * 0.5);
      var ck = typeof view !== 'undefined' && view === 'ck';
      GG.visible = ck && (rain > 0.02 || wiperRate() > 0 || D.length > 0);
      if (GG.visible) { var e = A.eye; GG.position.set(e[0], e[1], e[2]).applyQuaternion(qAtt); GG.quaternion.copy(qAtt); glass.position.set(0, 0.285 * GK, 0); glass.scale.set(GK, GK, GK);   /* même angle de vue, mais au-delà de tout le poste : montants, planche et mains cachent les gouttes par la profondeur */
        draw(dt, rain, S.V || 0); }
      else if (D.length && !ck) D.length = Math.max(0, D.length - 5);
      W.drops = D.length;   /* compteur toujours à jour (il restait figé quand la vitre était sèche) */
      var night = (typeof SKY !== 'undefined' && SKY.u && SKY.u.night) ? SKY.u.night.value : 0;
      cbTick(night); cabinWindows(rain);
      essuie(dt, rain);
    } catch (e) { if (!W.err) W.err = String(e && e.message || e); }
  };
})();`;
