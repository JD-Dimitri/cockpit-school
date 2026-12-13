/**
 * GO_3D_SUP — LOT S1 (suite) « Lumière et ambiance de nuit » (->go_ss_aut, 07/12/2026).
 *
 * S1.5 Villes éclairées vues d'en haut : autour de chaque aéroport (rayon 30 km), des milliers de points lumineux placés là où
 *      la carte des lumières nocturnes de la Terre (image « Terre la nuit » déjà utilisée par le moteur) est brillante :
 *      les villes et les routes apparaissent, la mer et la campagne restent noires. Orangé (sodium) et blanc (LED), allumés la nuit.
 * S1.4 Nuages : un champ de cumulus (selon la nébulosité de la météo du moment) autour de l'avion, à la base des nuages ;
 *      blancs le jour, rosés au crépuscule, gris-bleu éclairés par la lune la nuit (noirs sans lune) ; les cumulonimbus
 *      (meteo3d.ts) reçoivent le même clair de lune.
 */
export const CIEL3D_EXT = String.raw`(function(){
  if (window.__PS_CIEL3D__ || typeof THREE === 'undefined' || typeof world === 'undefined' || typeof ecef !== 'function' || typeof placeCamera !== 'function') return;
  var T = THREE, C3 = window.__PS_CIEL3D__ = { cities: 0, pts: 0, clouds: 0, mode: '', err: '' };
  /* ---------- S1.5 : villes ---------- */
  var NI = null;
  function nightData(){ if (NI) return NI; try { var im = texNight && texNight.image; if (!im || !im.width) return null;
      var c = document.createElement('canvas'); c.width = Math.min(2048, im.width); c.height = Math.round(c.width * im.height / im.width); var g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
      NI = { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; return NI; } catch (e) { C3.err = 'nuit : ' + (e && e.message || e); return null; } }
  function lum(lat, lon){ var N = NI, x = Math.floor((lon + 180) / 360 * N.w) % N.w, y = Math.floor((90 - lat) / 180 * N.h); if (y < 0 || y >= N.h) return 0; var i = (y * N.w + (x < 0 ? x + N.w : x)) * 4; return (N.d[i] + N.d[i + 1] + N.d[i + 2]) / 765; }
  var done = {};
  function cityLights(code){
    var a = APTS[code]; if (!a || done[code] || a.heli) return; if (!nightData()) return; done[code] = true;
    var O = ecef(a.lat, a.lon, a.elev + 4), p = [], c = [], rnd = 7 + code.length; var R = function(){ rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
    var degLat = 1 / 111320, degLon = 1 / (111320 * Math.cos(a.lat * Math.PI / 180));
    for (var i = 0; i < 26000 && p.length < 9000 * 3; i++) {
      var r = 2500 + Math.pow(R(), 0.7) * 30000, th = R() * 6.283, dN = r * Math.cos(th), dE = r * Math.sin(th), la = a.lat + dN * degLat, lo = a.lon + dE * degLon;
      var b = lum(la, lo); if (R() > Math.min(1, b * 2.2)) continue;
      var q = ecef(la, lo, a.elev + 4); p.push(q[0] - O[0], q[1] - O[1], q[2] - O[2]);
      if (R() < 0.7) c.push(1, 0.72 + R() * 0.12, 0.35); else c.push(0.95, 0.95, 1); }
    if (!p.length) return;
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    var m = new T.Points(g, new T.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending }));
    m.renderOrder = -2; m.position.set(O[0], O[1], O[2]); m.visible = false; world.add(m); RWL.push(m); C3.cities++; C3.pts += p.length / 3;   // dessinés avant les nuages, qui les voilent
  }
  /* ---------- S1.4 : cumulus ---------- */
  var cuTex = (function(){ var c = document.createElement('canvas'); c.width = 256; c.height = 128; var q = c.getContext('2d'), rnd = 5; var R = function(){ rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
    for (var i = 0; i < 38; i++) { var x = 40 + R() * 176, y = 70 - R() * 40 + Math.abs(x - 128) * 0.15, r = 16 + R() * 24, gr = q.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.75, 'rgba(225,229,236,.85)'); gr.addColorStop(1, 'rgba(200,206,215,0)'); q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }
    var gb = q.createLinearGradient(0, 60, 0, 128); gb.addColorStop(0, 'rgba(120,128,140,0)'); gb.addColorStop(1, 'rgba(120,128,140,.5)'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = gb; q.fillRect(0, 0, 256, 128);
    return new T.CanvasTexture(c); })();
  var CU = { g: null, at: null, n: 0 };
  function cover(){ try { var wx = typeof wxHere === 'function' ? wxHere() : (typeof SND !== 'undefined' && SND.wxHere ? SND.wxHere() : {}); var k = (window.__PS_MET__ || {}).k;
      if ((wx.snow || 0) > 0.05 || wx.rain > 0.15 || wx.ts) return 1;   /* 13/12 : précipitations à l'avion → ciel couvert, même si la météo choisie est « soleil » ailleurs */
      if (k === 'sec') return 0; if (k === 'nuageux' || k === 'pluie' || k === 'orage' || k === 'neige') return 1; if (wx.cloud || wx.rain > 0.2) return 0.8; return 0.25; } catch (e) { return 0.25; } }
  function wet(){ try { var wx = typeof wxHere === 'function' ? wxHere() : (typeof SND !== 'undefined' && SND.wxHere ? SND.wxHere() : {}); return (wx.snow || 0) > 0.05 ? 0.6 : wx.ts ? 0.45 : (wx.rain || 0) > 0.15 ? 0.6 : 1; } catch (e) { return 1; } }
  function buildClouds(){
    if (CU.g) { world.remove(CU.g); CU.g.traverse(function(o){ if (o.material) o.material.dispose(); }); }
    var dens = cover(); CU.dens = dens; var g = new T.Group(), base = 1500 + (window.__PS_MET__ && __PS_MET__.base ? __PS_MET__.base : 0); CU.n = 0;
    var elev = 0; try { elev = elevAt(S.lat, S.lon); } catch (e) {}
    var n = Math.round(dens * 140), rnd = 3; var R = function(){ rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
    var degLat = 1 / 111320, degLon = 1 / (111320 * Math.cos(S.lat * Math.PI / 180)), O = ecef(S.lat, S.lon, elev + base); g.position.set(O[0], O[1], O[2]);
    var U = enuBasis(S.lat, S.lon).U, up = new T.Vector3(U[0], U[1], U[2]);
    for (var i = 0; i < n; i++) { var r = 1500 + R() * 22000, th = R() * 6.283, la = S.lat + r * Math.cos(th) * degLat, lo = S.lon + r * Math.sin(th) * degLon, h = elev + base + (R() - 0.5) * 300;
      var q = ecef(la, lo, h), s = new T.Sprite(new T.SpriteMaterial({ map: cuTex, transparent: true, depthWrite: false, fog: true, opacity: 0.92 }));
      var w = 700 + R() * 1400; s.scale.set(w, w * 0.5, 1); s.position.set(q[0] - O[0], q[1] - O[1], q[2] - O[2]); g.add(s); CU.n++; }
    world.add(g); CU.g = g; CU.at = [S.lat, S.lon]; C3.clouds = CU.n;
  }
  function cloudColor(night){
    var moon = !!(window.__PS_SUP3D__ && __PS_SUP3D__.moon && __PS_SUP3D__.moon.visible), sunUp = 1 - night, dusk = night > 0.15 && night < 0.6;
    var col = new T.Color(1, 1, 1);
    if (night >= 0.6) { col.setRGB(moon ? 0.34 : 0.07, moon ? 0.37 : 0.08, moon ? 0.47 : 0.1); C3.mode = moon ? 'clair de lune' : 'nuit sans lune'; }
    else if (dusk) { col.setRGB(1, 0.72, 0.62).lerp(new T.Color(0.3, 0.32, 0.4), (night - 0.15) / 0.45); C3.mode = 'crépuscule'; }
    else { col.setRGB(1, 1, 1).multiplyScalar(0.85 + 0.15 * sunUp); C3.mode = 'jour'; }
    var wt = wet(); if (wt < 1) { col.multiplyScalar(wt); C3.wet = wt; } else C3.wet = 1;   /* nuages de neige ou de pluie : gris, pas de cumulus blancs éclatants */
    if (CU.g) CU.g.children.forEach(function(s){ s.material.color.copy(col); });
    try { (WXR.cells || []).forEach(function(c){ if (c.m && c.m.userData.sp && night > 0.6 && moon) c.m.userData.sp.material.color.lerp(new T.Color(0.4, 0.43, 0.55), 0.6); }); } catch (e) {}
    C3.color = col.getHexString();
  }
  var tk = 0;
  var _pc = placeCamera;
  placeCamera = function(){
    _pc.apply(this, arguments);
    try {
      if (++tk % 30 === 1) { Object.keys(APTS).forEach(function(k){ if (APTS[k].rw && APTS[k].rw.length) cityLights(k); }); }
      var moved = !CU.at || Math.abs(S.lat - CU.at[0]) > 0.12 || Math.abs(S.lon - CU.at[1]) > 0.16, d = cover();
      if (moved || (CU.dens !== undefined && Math.abs(d - CU.dens) > 0.2)) buildClouds();
      var night = (typeof SKY !== 'undefined' && SKY.u && SKY.u.night) ? SKY.u.night.value : 0; cloudColor(night);
    } catch (e) { if (!C3.err) C3.err = String(e && e.message || e); }
  };
  C3.rebuild = function(){ CU.at = null; };
})();`;
