/**
 * GO_3D_SUP — LOT S1 (suite) « Lumière et ambiance de nuit » (->go_ss_aut, 07/12/2026).
 *
 * S1.5 Villes éclairées vues d'en haut : autour de chaque aéroport (rayon 30 km), des milliers de points lumineux placés là où
 *      la carte des lumières nocturnes de la Terre (image « Terre la nuit » déjà utilisée par le moteur) est brillante :
 *      les villes et les routes apparaissent, la mer et la campagne restent noires. Orangé (sodium) et blanc (LED), allumés la nuit.
 * S1.4 Nuages : les dix genres de l'OMM, chacun à sa hauteur (19/12/2026 ; d'abord un seul champ de cumulus) ;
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
  /* 19/12/2026 (GO_PRO_METEO) : le ciel dessine les couches réelles de atmos.ts. Chaque genre a sa forme, sa base et son sommet :
     cumuliformes (Cu, TCU, lenticulaires) en images dressées ; stratiformes (St, Sc, Ac, As, Ns, Ci, Cc, Cs) en nappes horizontales superposées,
     que l'on traverse. Les nappes sont fixées à l'atmosphère (latitude, longitude), jamais à la caméra. */
  var LT = {}, STRAT = { st: [9000, 0.95], sc: [7500, 0.95], ac: [8000, 0.9], as: [22000, 0.85], ns: [20000, 1], ci: [34000, 0.75], cc: [13000, 0.7], cs: [40000, 0.6], fog: [8000, 0.9] };
  function ltex(k){ if (LT[k]) return LT[k]; var N = window.__PS_NUA__; if (!N) return null; var im = new Image(), t = new T.Texture(im); im.onload = function(){ t.needsUpdate = true; }; im.src = N[k]; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; LT[k] = t; return t; }
  var nm = /Android|iPhone|iPad|Mobile/.test(navigator.userAgent) ? 0.5 : 1;   // moins d'éléments sur téléphone
  /* nappe : disque de 45 km courbé comme la Terre, bord fondu, texture calée sur la latitude et la longitude */
  function nappe(lat, lon, hM, k, op, dec){ var R0 = k === 'fog' ? 16000 : /ci|cs|cc/.test(k) ? 90000 : 48000, seg = 40, rings = 12, p = [], uv = [], cl = [], ix = [], B = enuBasis(lat, lon), O = ecef(lat, lon, hM), sc = STRAT[k][0], cu0 = lon * 111320 * Math.cos(lat * Math.PI / 180) / sc, cv0 = lat * 110570 / sc, fu = cu0 - Math.floor(cu0), fv = cv0 - Math.floor(cv0);
    for (var i = 0; i <= rings; i++) for (var j = 0; j <= seg; j++) { var r = R0 * Math.pow(i / rings, 1.5), a = j / seg * 6.28318, e = r * Math.sin(a), n = r * Math.cos(a), u = -r * r / 12742000; p.push(B.E[0] * e + B.N[0] * n + B.U[0] * u, B.E[1] * e + B.N[1] * n + B.U[1] * u, B.E[2] * e + B.N[2] * n + B.U[2] * u); uv.push(fu + e / sc + dec, fv + n / sc + dec * 0.6); var f = 1 - Math.pow(i / rings, 4); cl.push(1, 1, 1, f); }
    for (i = 0; i < rings; i++) for (j = 0; j < seg; j++) { var q = i * (seg + 1) + j; ix.push(q, q + seg + 1, q + 1, q + 1, q + seg + 1, q + seg + 2); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 4)); g.setIndex(ix);
    var m = new T.Mesh(g, new T.MeshBasicMaterial({ map: ltex(k === 'fog' ? 'st' : k), transparent: true, depthWrite: false, side: T.DoubleSide, opacity: op, vertexColors: true, fog: true })); m.userData.h = hM; m.userData.tint = 1; m.position.set(O[0], O[1], O[2]); return m; }
  function buildClouds(){
    if (CU.g) { world.remove(CU.g); CU.g.traverse(function(o){ if (o.geometry && o.isMesh) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    var AT = window.__PS_ATM__, L = AT ? AT.layers(S.lat, S.lon) : [], dens = cover(), g = new T.Group(), elev = 0; CU.dens = dens; CU.n = 0; CU.sheets = 0; CU.gen = {}; try { elev = elevAt(S.lat, S.lon); } catch (e) {}
    CU.sig = sigOf(L); var O = ecef(S.lat, S.lon, elev); g.position.set(O[0], O[1], O[2]);
    var rnd = 3, R = function(){ rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; }, degLat = 1 / 111320, degLon = 1 / (111320 * Math.cos(S.lat * Math.PI / 180));
    L.forEach(function(l){ var k = l.g, b = l.base * FT, t = l.top * FT; if (k === 'cb') return;   /* cumulonimbus : meteo3d.ts, à la position des cellules */
      CU.gen[k] = (CU.gen[k] || 0) + 1;
      if (k === 'cu' || k === 'tcu' || k === 'lent') { var n = Math.round((k === 'cu' ? { FEW: 45, SCT: 85, BKN: 150, OVC: 190 }[l.cov] || 60 : k === 'tcu' ? 16 : 7) * nm);
        for (var i = 0; i < n; i++) { var r = (k === 'cu' ? 1800 : 9000) + Math.sqrt(R()) * (k === 'cu' ? 24000 : 34000), th = R() * 6.283, la = S.lat + r * Math.cos(th) * degLat, lo = S.lon + r * Math.sin(th) * degLon, H = (t - b) * (k === 'cu' ? 0.45 + R() * 0.55 : k === 'tcu' ? 0.6 + R() * 0.4 : 1), q = ecef(la, lo, b + H * 0.42 + (k === 'cu' ? (R() - 0.5) * 60 : 0));
          var s = new T.Sprite(new T.SpriteMaterial({ map: ltex(k) || cuTex, transparent: true, depthWrite: false, fog: true, opacity: k === 'lent' ? 0.85 : 0.97 })), w = k === 'cu' ? H * (1.5 + R() * 0.9) : k === 'tcu' ? H * 0.85 : 5200; s.scale.set((R() < 0.5 && k !== 'lent' ? -1 : 1) * w, H * 1.35, 1); s.position.set(q[0] - O[0], q[1] - O[1], q[2] - O[2]); s.userData.h = b; g.add(s); CU.n++; } return; }
      var nb = Math.max(2, Math.min(k === 'ns' ? 6 : 5, Math.round((l.top - l.base) / 900))); if (nm < 1) nb = Math.min(nb, 3);
      for (var j = 0; j < nb; j++) { var m = nappe(S.lat, S.lon, b + (t - b) * j / (nb - 1), k, STRAT[k][1] * ({ FEW: 0.6, SCT: 0.8, BKN: 0.95, OVC: 1, VV: 1 }[l.cov] || 1), j * 0.21); m.position.set(m.position.x - O[0], m.position.y - O[1], m.position.z - O[2]); m.userData.tint = 0.72 + 0.28 * j / (nb - 1); m.userData.k = k; g.add(m); CU.sheets++; CU.n++; } });
    world.add(g); CU.g = g; CU.at = [S.lat, S.lon]; C3.clouds = CU.n; C3.sheets = CU.sheets; C3.gen = CU.gen;
  }
  function sigOf(L){ return L.map(function(l){ return l.g + l.cov + Math.round(l.base / 100) + '/' + Math.round(l.top / 100); }).join('|'); }
  function cloudColor(night){
    var moon = !!(window.__PS_SUP3D__ && __PS_SUP3D__.moon && __PS_SUP3D__.moon.visible), sunUp = 1 - night, dusk = night > 0.15 && night < 0.6;
    var col = new T.Color(1, 1, 1);
    if (night >= 0.6) { col.setRGB(moon ? 0.34 : 0.07, moon ? 0.37 : 0.08, moon ? 0.47 : 0.1); C3.mode = moon ? 'clair de lune' : 'nuit sans lune'; }
    else if (dusk) { col.setRGB(1, 0.72, 0.62).lerp(new T.Color(0.3, 0.32, 0.4), (night - 0.15) / 0.45); C3.mode = 'crépuscule'; }
    else { col.setRGB(1, 1, 1).multiplyScalar(0.85 + 0.15 * sunUp); C3.mode = 'jour'; }
    var wt = wet(); if (wt < 1) { col.multiplyScalar(wt); C3.wet = wt; } else C3.wet = 1;   /* nuages de neige ou de pluie : gris, pas de cumulus blancs éclatants */
    if (CU.g) CU.g.children.forEach(function(s){ s.material.color.copy(col); if (s.userData.tint) s.material.color.multiplyScalar(s.userData.tint); });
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
      var AT = window.__PS_ATM__, sg = tk % 20 === 1 && AT ? sigOf(AT.layers(S.lat, S.lon)) : CU.sig; if (moved || sg !== CU.sig) buildClouds();
      var night = (typeof SKY !== 'undefined' && SKY.u && SKY.u.night) ? SKY.u.night.value : 0; cloudColor(night);
    } catch (e) { if (!C3.err) C3.err = String(e && e.message || e); }
  };
  C3.rebuild = function(){ CU.at = null; };
})();`;
