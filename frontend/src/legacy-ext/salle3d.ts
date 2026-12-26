/**
 * SALLE-PREPA-3D (demande de l'auteur, 07/12/2026 14:04) : « salle de préparation (pilote assis au bureau avec ses documents,
 * représenté conformément à la réalité du terrain) ».
 *
 * Illustration 3D en tête de la salle de préparation : bureau des équipages (crew room / bureau de piste) tel qu'on le trouve
 * en escale — table de préparation, le commandant de bord assis devant son dossier de vol (OFP, NOTAM, carte, dossier météo),
 * tablette EFB avec la carte d'approche, calculatrice, casquette, café ; au mur l'écran météo (METAR/TAF du départ) et l'horloge
 * UTC ; par la baie vitrée, l'aire de stationnement. Le pilote est le même personnage articulé que pendant le tour avion
 * (sexe d'après le prénom du commandant), animation « assis » avec de légers mouvements.
 * [SIMULÉ] : décor générique, aucune compagnie ni aéroport réels représentés ; les textes des documents sont tirés du vol simulé.
 * Rendu : pas de second contexte WebGL (limite des téléphones) — la scène est rendue par le moteur 3D dans une cible hors écran,
 * puis copiée dans un canevas 2D, seulement quand la salle est ouverte.
 *
 * 17/12/2026 08:41 (demande de l'auteur) : « la fenêtre doit être adaptée au climat et au moment de la journée (jour, nuit, soleil…),
 * vue sur l'extérieur ; celui qui est dans la pièce doit pouvoir avancer avec les flèches avant, arrière, droite, gauche vers la table,
 * l'entrée, en ouvrant la porte, et à la fenêtre pour voir dehors ce qui se passe sur la piste ; même chose pour tout le bâtiment,
 * toutes les pièces, tous les parcours. »
 *  - Fenêtres « vivantes » : la vraie scène de l'aéroport du parcours (ciel, heure, météo, brouillard, avions, piste) est rendue depuis
 *    le bâtiment, devant l'avion au poste de stationnement (ou en bord de piste), et affichée dans la baie de la salle et la façade
 *    vitrée du hall ; pluie sur les vitres quand il pleut ; écran météo = vrais METAR du simulateur.
 *  - Bâtiment parcourable : salle de préparation → porte (s'ouvre) → couloir → hall d'embarquement (porte 12, sièges, écran des
 *    départs, façade vitrée sur les pistes). Le commandant se lève et marche (animations du personnage) ; flèches ▲ ▼ ◀ ▶ à l'écran,
 *    flèches du clavier ou Z Q S D / W A S D ; glisser pour regarder ; vue « derrière le personnage » ou « à ses yeux ».
 *    Murs, table, chaises, sièges, comptoir, porte fermée = vrais obstacles (consigne du 16/12).
 *  - Accessible dans tous les parcours : bouton « 🏢 Aérogare » (plein écran), en plus de la salle de préparation des parcours complets.
 */
export const SALLE3D_EXT = String.raw`(function(){
  if (window.__PS_SALLE__ || typeof THREE === 'undefined' || typeof renderer === 'undefined') return;
  var SL = window.__PS_SALLE__ = { frames: 0, cam: 0, err: '', pilot: null, built: false, walk: false, fp: false, door: 0, doorT: 0, p: { x: 0, z: 0.70, yaw: Math.PI, pitch: 0 }, win: 0, room: 'salle', full: false };
  var W = 720, H = 300, sc = null, cam = null, rt = null, cv = null, cx = null, img = null, buf = null, h = null, pg = null, lastT = 0, door = null, rainM = null, wxTex = null, wxDraw = null;
  var winRT = null, winCam = null, winT = 0, lastMv = 0;
  function ctx(){ try { return (window.DOCS && DOCS.ctx && DOCS.ctx()) || {}; } catch (e) { return {}; } }
  function tex(w, hh, draw){ var c = document.createElement('canvas'); c.width = w; c.height = hh; var q = c.getContext('2d'); draw(q, w, hh); var t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.__c = c; t.__q = q; return t; }
  function std(col, map, emis){ var m = new THREE.MeshStandardMaterial({ color: col, map: map || null, roughness: 0.75, metalness: 0.05 }); if (emis) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = map; m.emissiveIntensity = 0.9; } return m; }
  function box(g, w, hh, d, mat, x, y, z){ var m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); m.position.set(x, y, z); g.add(m); return m; }
  function paper(g, w, d, map, x, z, ry){ var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std(0xffffff, map)); m.rotation.set(-Math.PI / 2, 0, ry || 0); m.position.set(x, 0.762, z); g.add(m); return m; }
  function doc(title, lines, accent){ return tex(256, 362, function(q, w, hh){ q.fillStyle = '#f7f5ef'; q.fillRect(0, 0, w, hh); q.fillStyle = accent || '#1e3a5f'; q.fillRect(0, 0, w, 34);
    q.fillStyle = '#fff'; q.font = 'bold 15px sans-serif'; q.fillText(title, 10, 23); q.fillStyle = '#333'; q.font = '11px monospace';
    lines.forEach(function(l, i){ q.fillText(String(l).slice(0, 34), 10, 54 + i * 15); });
    q.strokeStyle = '#bbb'; for (var i = 0; i < 6; i++) { q.beginPath(); q.moveTo(10, 250 + i * 16); q.lineTo(w - 10, 250 + i * 16); q.stroke(); } }); }
  function label(g, txt, w, hh, x, y, z, ry, bg, fg){ var t = tex(512, Math.round(512 * hh / w), function(q, cw, ch){ q.fillStyle = bg || '#1d2b3a'; q.fillRect(0, 0, cw, ch); q.fillStyle = fg || '#fff'; q.font = 'bold ' + Math.round(ch * 0.5) + 'px sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, cw / 2, ch / 2); });
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), std(0x000000, t, true)); m.position.set(x, y, z); m.rotation.y = ry || 0; g.add(m); return m; }

  /* ---------- plan du bâtiment : zones où l'on peut marcher, obstacles (rectangles x0, x1, z0, z1) ---------- */
  var ZONES = [[-3.0, 3.0, -1.38, 3.0, 'salle'], [-10.3, -3.2, 1.72, 2.58, 'couloir'], [-21.8, -10.2, -5.8, 5.8, 'hall']];
  var DOORZ = [-3.45, -2.9, 1.72, 2.58];   /* passage de la porte (ouverte seulement) */
  var OBST = [[-0.92, 0.92, -0.47, 0.47], [-0.27, 0.27, 0.46, 0.98], [-0.92, -0.38, -1.02, -0.48]];
  var SPOTS = { table: { x: 0.95, z: 1.05, yaw: Math.PI * 1.25, n: 'Table de préparation' }, porte: { x: -2.35, z: 2.15, yaw: -Math.PI / 2, n: 'Porte de la salle' },
    fenetre: { x: 1.55, z: -0.5, yaw: Math.PI, fp: true, n: 'Fenêtre : vue sur l\'aire de stationnement et la piste' }, hall: { x: -16, z: -4.4, yaw: Math.PI, fp: true, n: 'Hall d\'embarquement : façade vitrée sur les pistes', open: true } };
  function inZone(x, z, r){ var ok = false; ZONES.forEach(function(a){ if (x > a[0] + r && x < a[1] - r && z > a[2] + r && z < a[3] - r) ok = true; });
    if (!ok && SL.door > 0.85 && x > DOORZ[0] && x < DOORZ[1] && z > DOORZ[2] + r && z < DOORZ[3] - r) ok = true;
    if (!ok) { /* jonction salle-porte, porte-couloir, couloir-hall */ if (SL.door > 0.85 && z > 1.72 + r && z < 2.58 - r && x > -10.3 && x < 3.0 - r) ok = true; if (z > 1.72 + r && z < 2.58 - r && x > -21.8 + r && x < -3.2) ok = true; }
    if (!ok) return false; for (var i = 0; i < OBST.length; i++) { var o = OBST[i]; if (x > o[0] - r && x < o[1] + r && z > o[2] - r && z < o[3] + r) return false; } return true; }
  function zoneOf(x){ return x > -3.2 ? 'salle' : x > -10.2 ? 'couloir' : 'hall'; }

  /* ---------- vue réelle de l'extérieur depuis le bâtiment (même scène, même ciel, même météo que le simulateur) ---------- */
  var ORIG = null;
  function recordOrigin(){ try { if (typeof S === 'undefined' || !S) return; ORIG = { lat: S.lat, lon: S.lon, psi: S.psi || 0, rw: onRunway(S) }; } catch (e) {} }
  function onRunway(s){ try { var best = null; for (var k in APTS) { var A0 = APTS[k]; if (!A0.rw) continue; if (Math.abs(A0.lat - s.lat) > 0.1 || Math.abs(A0.lon - s.lon) > 0.15) continue;
      A0.rw.forEach(function(r){ var cl = Math.cos(r[2] * Math.PI / 180) * 111320, ux = (r[5] - r[3]) * cl, uy = (r[4] - r[2]) * 110570, L = Math.hypot(ux, uy), px = (s.lon - r[3]) * cl, py = (s.lat - r[2]) * 110570, al = (px * ux + py * uy) / L, cr = (px * uy - py * ux) / L; if (Math.abs(cr) < 40 && al > -60 && al < L + 60) best = true; }); } return !!best; } catch (e) { return false; } }
  function wv(la, lo, el){ var p = ecef(la, lo, el); return new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(world.matrixWorld); }
    SL.dumpWin = function(){ if (!winRT) return ''; var w = 448, hh = 196, px = new Uint8Array(w * hh * 4); renderer.readRenderTargetPixels(winRT, 0, 0, w, hh, px); var c = document.createElement('canvas'); c.width = w; c.height = hh; var q = c.getContext('2d'), im = q.createImageData(w, hh);
    for (var y = 0; y < hh; y++) im.data.set(px.subarray((hh - 1 - y) * w * 4, (hh - y) * w * 4), y * w * 4); q.putImageData(im, 0, 0); return c.toDataURL('image/png'); };
  SL.renderWindow = function(){ renderWindow(); };
  function renderWindow(){ if (typeof scene === 'undefined' || typeof world === 'undefined' || typeof ecef !== 'function') return; if (!ORIG) recordOrigin(); if (!ORIG) return;
    if (!winRT) { winRT = new THREE.WebGLRenderTarget(448, 196); winCam = new THREE.PerspectiveCamera(55, 448 / 196, 0.5, 60000); }
    /* d'où regarde-t-on ? 1) façade de la vraie aérogare la plus proche de l'avion (données OpenStreetMap), 1 m devant la vitre,
       vers l'avion et l'aire de trafic ; 2) sinon, à 80 m derrière l'avion, vers le milieu de la piste la plus proche [SIMULÉ] */
    var o = ORIG, d2r = Math.PI / 180, P, look, eyeH, el = 0, wl = null, src = 'piste';
    try { wl = window.__PS_OSMR__ && __PS_OSMR__.wall(o.lat, o.lon, 160); } catch (e) {}
    if (wl && wl.d > 3) { var ux = wl.e / wl.d, uy = wl.n / wl.d; P = offsetLL(o.lat, o.lon, wl.n - uy * 1.0, wl.e - ux * 1.0); look = Math.atan2(-ux, -uy); eyeH = Math.max(4, Math.min(12, (wl.h || 12) - 2)); src = 'aérogare'; }
    else { var best = null; try { for (var k in APTS) { var A0 = APTS[k]; if (!A0.rw || Math.abs(A0.lat - o.lat) > 0.1 || Math.abs(A0.lon - o.lon) > 0.15) continue; A0.rw.forEach(function(r){ var ml = (r[2] + r[4]) / 2, mo = (r[3] + r[5]) / 2, dN = (ml - o.lat) * 110570, dE = (mo - o.lon) * Math.cos(o.lat * d2r) * 111320, dd = Math.hypot(dN, dE); if (!best || dd < best.d) best = { d: dd, n: dN, e: dE }; }); } } catch (e) {}
      if (best && best.d > 30) { look = Math.atan2(best.e, best.n); } else look = o.psi; P = offsetLL(o.lat, o.lon, -Math.cos(look) * 80, -Math.sin(look) * 80); eyeH = 10; }
    SL.winSrc = src; try { el = elevAt(P[0], P[1]); } catch (e) {}
    var T0 = offsetLL(P[0], P[1], Math.cos(look) * 600, Math.sin(look) * 600), cam0 = wv(P[0], P[1], el + eyeH), tgt = wv(T0[0], T0[1], el + eyeH - 600 * Math.tan(6 * d2r));
    var b = enuBasis(P[0], P[1]), up = new THREE.Vector3(b.U[0], b.U[1], b.U[2]).transformDirection(world.matrixWorld);
    winCam.position.copy(cam0); winCam.up.copy(up); winCam.lookAt(tgt); try { if (camera) { winCam.near = 0.5; winCam.far = Math.max(camera.far, 40000); } } catch (e) {} winCam.updateProjectionMatrix(); winCam.updateMatrixWorld(true);
    /* comme la boucle du moteur : ciel (soleil, étoiles, heure), puis la scène ; l'avion extérieur est montré même si l'élève est au poste */
    var rr = window.__PS_RR__ || renderer.render.bind(renderer), mv = (typeof MODEL !== 'undefined' && MODEL) ? MODEL.visible : null, ac = renderer.autoClear;
    var gm = null, gmv = false; try { gm = (typeof GD !== 'undefined' && GD.markers) || null; gmv = gm ? gm.visible : false; } catch (e) {}   /* pastilles du guide : pas dans la vue par la fenêtre */
    var prev = renderer.getRenderTarget(); renderer.setRenderTarget(winRT); renderer.autoClear = false; renderer.clear();
    try { if (typeof skyScene !== 'undefined') { rr(skyScene, winCam); renderer.clearDepth(); } if (mv !== null) MODEL.visible = true; if (gm) GD.markers.visible = false; rr(scene, winCam); } finally { if (mv !== null) MODEL.visible = mv; if (gm) GD.markers.visible = gmv; renderer.autoClear = ac; renderer.setRenderTarget(prev); }
    SL.win++; }

  function metarLines(c){ var L = []; try { [c.dep, c.dest].forEach(function(k){ var m = k && WXS.met[k]; L.push((m && m.raw ? String(m.raw).replace(/^METAR /, 'METAR ') : 'METAR ' + k + ' NIL')); }); } catch (e) {} return L; }
  function drawWx(){ if (!wxTex) return; var c = ctx(), q = wxTex.__q, w = wxTex.__c.width, hh = wxTex.__c.height, L = metarLines(c), now = new Date();
    q.fillStyle = '#161411'; q.fillRect(0, 0, w, hh); q.fillStyle = '#38bdf8'; q.font = 'bold 22px monospace'; q.fillText('MÉTÉO · ' + (c.dep || '') + ' → ' + (c.dest || ''), 16, 34);
    q.fillStyle = '#9ef0b5'; q.font = '14px monospace'; var y = 72; L.forEach(function(l){ var s = String(l); while (s.length) { q.fillText(s.slice(0, 52), 16, y); s = s.slice(52); y += 22; } y += 6; });
    q.fillStyle = '#cfe6ff'; q.fillText('Météo choisie : ' + ((window.__PS_WXMOD__ && __PS_WXMOD__.name && __PS_WXMOD__.name()) || (window.__PS_MET__ && __PS_MET__.k) || 'réelle / défaut') + '  [SIMULÉ]', 16, hh - 16); wxTex.needsUpdate = true; }

  function build(){
    var c = ctx(), dep = c.dep || 'LFPG', dst = c.dest || 'LFMN', flt = c.flt || 'VOL';
    sc = new THREE.Scene(); sc.background = new THREE.Color(0x1a222c);
    sc.add(new THREE.HemisphereLight(0xdfe9ff, 0x3a3328, 0.75));
    var dl = new THREE.DirectionalLight(0xfff1dc, 0.75); dl.position.set(-2, 3, 2); sc.add(dl);
    var lamp = new THREE.PointLight(0xffe2b0, 0.9, 4); lamp.position.set(0.2, 2.1, 0.1); sc.add(lamp);
    var g = new THREE.Group(); sc.add(g);
    // sol (moquette), murs, plafond
    var carpet = tex(256, 256, function(q, w, hh){ q.fillStyle = '#39424c'; q.fillRect(0, 0, w, hh); for (var i = 0; i < 2500; i++) { q.fillStyle = Math.random() < 0.5 ? '#ffffff0a' : '#0000001a'; q.fillRect(Math.random() * w, Math.random() * hh, 2, 2); } });
    carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping; carpet.repeat.set(5, 5);
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), std(0xffffff, carpet)); fl.rotation.x = -Math.PI / 2; g.add(fl);
    var wall = std(0xd9d6cf); box(g, 8, 2.8, 0.1, wall, 0, 1.4, -1.6); box(g, 0.1, 2.8, 8, wall, 3.2, 1.4, 0);
    /* mur gauche avec l'ouverture de la porte (z 1,7 → 2,6), mur d'entrée, plafond */
    box(g, 0.1, 2.8, 5.3, wall, -3.2, 1.4, -0.95); box(g, 0.1, 2.8, 1.4, wall, -3.2, 1.4, 3.3); box(g, 0.1, 0.7, 0.9, wall, -3.2, 2.45, 2.15); box(g, 6.5, 2.8, 0.1, wall, 0, 1.4, 3.25);
    box(g, 6.5, 0.05, 4.95, std(0xeeeeea), 0, 2.82, 0.82); [[-1.2, 0.2], [1.2, 0.2], [0, 2.2]].forEach(function(p){ box(g, 1.1, 0.02, 0.5, std(0x000000, tex(8, 8, function(q){ q.fillStyle = '#fffbe8'; q.fillRect(0, 0, 8, 8); }), true), p[0], 2.79, p[1]); });
    /* porte battante (gond côté mur d'entrée), poignée, panneau */
    door = new THREE.Group(); door.position.set(-3.2, 0, 2.6); var dp = box(door, 0.05, 2.05, 0.88, std(0x6b4f35), 0, 1.025, -0.45); box(door, 0.06, 0.04, 0.14, std(0xc0c4c8), 0.05, 1.0, -0.8); g.add(door);
    label(g, 'SALLE DE PRÉPARATION DES VOLS', 1.2, 0.16, -3.27, 2.25, 2.15, -Math.PI / 2, '#0f2a44');
    // baie vitrée sur l'aire de stationnement (à droite du mur du fond) : vue réelle de l'extérieur
    var apron = tex(512, 192, function(q, w, hh){ var gr = q.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#7fa8d8'); gr.addColorStop(0.55, '#c9d9ea'); gr.addColorStop(0.56, '#5a5e63'); gr.addColorStop(1, '#3d4146'); q.fillStyle = gr; q.fillRect(0, 0, w, hh); });
    var winMat = new THREE.MeshBasicMaterial({ map: apron }); SL.winMat = winMat;
    var win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), winMat); win.position.set(1.55, 1.55, -1.54); g.add(win);
    box(g, 2.5, 0.06, 0.08, std(0x5b6168), 1.55, 1.03, -1.52); box(g, 2.5, 0.06, 0.08, std(0x5b6168), 1.55, 2.07, -1.52); box(g, 0.05, 1.0, 0.06, std(0x5b6168), 1.55, 1.55, -1.52);
    /* pluie sur les vitres (quand il pleut dans le simulateur) */
    var rainTex = tex(256, 256, function(q, w, hh){ q.clearRect(0, 0, w, hh); for (var i = 0; i < 260; i++) { var x = Math.random() * w, y = Math.random() * hh, r = 1 + Math.random() * 2.5; q.fillStyle = 'rgba(220,235,255,' + (0.25 + Math.random() * 0.35) + ')'; q.beginPath(); q.ellipse(x, y, r * 0.8, r, 0, 0, 7); q.fill(); if (Math.random() < 0.25) { q.fillRect(x - 0.6, y, 1.2, 8 + Math.random() * 22); } } });
    rainTex.wrapS = rainTex.wrapT = THREE.RepeatWrapping; rainM = new THREE.MeshBasicMaterial({ map: rainTex, transparent: true, opacity: 0, depthWrite: false });
    var rw1 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), rainM); rw1.position.set(1.55, 1.55, -1.53); g.add(rw1);
    // écran météo et horloge UTC au mur
    wxTex = tex(512, 288, function(){}); drawWx();
    var scr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.73), std(0x000000, wxTex, true)); scr.position.set(-0.85, 1.6, -1.54); g.add(scr); box(g, 1.38, 0.8, 0.04, std(0x202326), -0.85, 1.6, -1.57);
    var clk = tex(128, 128, function(q){ q.fillStyle = '#fff'; q.beginPath(); q.arc(64, 64, 60, 0, 7); q.fill(); q.strokeStyle = '#222'; q.lineWidth = 5; q.stroke(); q.fillStyle = '#222'; q.font = 'bold 14px sans-serif'; q.fillText('UTC', 50, 98); q.lineWidth = 4; q.beginPath(); q.moveTo(64, 64); q.lineTo(64, 22); q.moveTo(64, 64); q.lineTo(94, 72); q.stroke(); });
    var ck = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshBasicMaterial({ map: clk })); ck.position.set(0.25, 2.2, -1.54); g.add(ck);
    // table de préparation et chaises
    var wood = std(0x8a6b4a); box(g, 1.8, 0.05, 0.9, wood, 0, 0.735, 0); [-0.82, 0.82].forEach(function(x){ [-0.38, 0.38].forEach(function(z){ box(g, 0.05, 0.71, 0.05, std(0x3a3d42), x, 0.355, z); }); });
    function chair(x, z, ry){ var c2 = new THREE.Group(); var fab = std(0x23324a); box(c2, 0.48, 0.07, 0.46, fab, 0, 0.46, 0); box(c2, 0.48, 0.55, 0.06, fab, 0, 0.78, 0.22); box(c2, 0.05, 0.43, 0.05, std(0x2b2e33), 0, 0.22, 0); c2.position.set(x, 0, z); c2.rotation.y = ry; g.add(c2); }
    chair(0, 0.72, 0); chair(-0.65, -0.75, Math.PI);
    // dossier de vol sur la table
    paper(g, 0.21, 0.297, doc('PLAN DE VOL OPÉRATIONNEL', [flt + '  ' + dep + '-' + dst, 'AVION ' + (c.reg || 'F-XXXX') + ' ' + (c.name || ''), 'TRIP FUEL ....... ' + (c.trip || '—'), 'RÉSERVES ........ OK', 'ROUTE ' + (c.route || 'DCT'), 'NIVEAU CROISIÈRE ' + (c.fl || 'FL350')]), -0.12, 0.18, 0.08);
    paper(g, 0.21, 0.297, doc('NOTAM', ['A1234/26 ' + dep + ' TWY B FERMÉ', 'A1240/26 ' + dst + ' ILS RWY 04 U/S ?', 'RENSEIGNEMENTS À VÉRIFIER', '[SIMULÉ]'], '#7a1f1f'), 0.17, 0.12, -0.12);
    paper(g, 0.3, 0.21, tex(300, 210, function(q, w, hh){ q.fillStyle = '#eef3e8'; q.fillRect(0, 0, w, hh); q.strokeStyle = '#7a9cc6'; for (var i = 0; i < 9; i++) { q.beginPath(); q.moveTo(0, i * 26); q.bezierCurveTo(80, i * 26 + 18, 200, i * 26 - 14, w, i * 26 + 6); q.stroke(); }
      q.strokeStyle = '#d0006f'; q.lineWidth = 3; q.beginPath(); q.moveTo(30, 170); q.lineTo(140, 90); q.lineTo(270, 40); q.stroke(); q.fillStyle = '#222'; q.font = 'bold 12px sans-serif'; q.fillText(dep, 14, 188); q.fillText(dst, 248, 32); }), -0.5, -0.05, -0.2);
    paper(g, 0.21, 0.297, doc('DOSSIER MÉTÉO', ['TEMSI EUROC', 'WINTEM FL050-FL450', 'METAR / TAF', 'SIGMET'], '#1f5a3a'), 0.48, -0.02, 0.25);
    // tablette EFB, calculatrice, casquette, café
    var efb = tex(256, 180, function(q, w, hh){ q.fillStyle = '#14120f'; q.fillRect(0, 0, w, hh); q.fillStyle = '#e9eef3'; q.fillRect(8, 8, w - 16, hh - 16); q.strokeStyle = '#555'; for (var i = 0; i < 5; i++) { q.strokeRect(14 + i * 46, 14, 42, 22); } q.strokeStyle = '#000'; q.beginPath(); q.arc(128, 110, 46, 0, 7); q.stroke(); q.beginPath(); q.moveTo(128, 60); q.lineTo(128, 160); q.stroke(); });
    var tb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.012, 0.18), [std(0x111111), std(0x111111), std(0x111111, efb, true), std(0x111111), std(0x111111), std(0x111111)]); tb.position.set(0.05, 0.768, 0.33); tb.rotation.y = -0.15; g.add(tb);
    box(g, 0.08, 0.015, 0.15, std(0x2a2a2a), 0.3, 0.768, 0.3);
    var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 16), std(0xf2f2f2)); cup.position.set(0.62, 0.805, 0.15); g.add(cup);
    var cap = new THREE.Group(); var cm = std(0x101820); var crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.07, 20), cm); crown.position.y = 0.035; cap.add(crown);
    var visor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.01, 20, 1, false, 0, Math.PI), std(0x050505)); visor.position.set(0, 0.005, 0.03); cap.add(visor);
    var band = new THREE.Mesh(new THREE.CylinderGeometry(0.103, 0.103, 0.015, 20), std(0xc9a227)); band.position.y = 0.02; cap.add(band);
    cap.position.set(-0.68, 0.76, 0.2); g.add(cap);

    /* ---------- couloir et hall d'embarquement ---------- */
    var tile = tex(256, 256, function(q, w, hh){ q.fillStyle = '#c9c5bc'; q.fillRect(0, 0, w, hh); q.strokeStyle = '#a9a59c'; q.lineWidth = 2; for (var i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 64, 0); q.lineTo(i * 64, hh); q.moveTo(0, i * 64); q.lineTo(w, i * 64); q.stroke(); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(6, 6); var tm = std(0xffffff, tile);
    var cf = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.4), tm); cf.rotation.x = -Math.PI / 2; cf.position.set(-6.7, 0.002, 2.15); g.add(cf);
    box(g, 7.0, 2.8, 0.1, wall, -6.7, 1.4, 1.45); box(g, 7.0, 2.8, 0.1, wall, -6.7, 1.4, 2.85); box(g, 7.0, 0.05, 1.5, std(0xeeeeea), -6.7, 2.82, 2.15);
    label(g, '← PORTES D\'EMBARQUEMENT · SALLE DE PRÉPARATION →', 2.6, 0.22, -6.7, 2.45, 1.51, 0, '#ffcc00', '#111');
    var poster = tex(256, 340, function(q, w, hh){ q.fillStyle = '#0f2a44'; q.fillRect(0, 0, w, hh); q.fillStyle = '#ffcc00'; q.font = 'bold 22px sans-serif'; q.fillText('SÉCURITÉ DES VOLS', 14, 40); q.fillStyle = '#fff'; q.font = '15px sans-serif';
      ['Préparez chaque vol', 'comme le premier.', '', 'Météo · NOTAM · carburant', 'masse et centrage · route', '', 'Doute = question.', '', '[SIMULÉ]'].forEach(function(l, i){ q.fillText(l, 14, 90 + i * 24); }); });
    var pst = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), std(0xffffff, poster)); pst.position.set(-5.2, 1.5, 2.79); pst.rotation.y = Math.PI; g.add(pst);
    var hf = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), tm); hf.rotation.x = -Math.PI / 2; hf.position.set(-16, 0.002, 0); g.add(hf);
    box(g, 0.1, 5, 12, wall, -22, 2.5, 0); box(g, 12, 5, 0.1, wall, -16, 2.5, 6); box(g, 0.1, 5, 7.45, wall, -10, 2.5, -2.27); box(g, 0.1, 5, 3.15, wall, -10, 2.5, 4.42); box(g, 0.1, 2.2, 1.4, wall, -10, 3.9, 2.15);
    box(g, 12, 0.05, 12, std(0xf2f2ee), -16, 5.02, 0);
    /* façade vitrée : même vue réelle que la fenêtre de la salle */
    var fac = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 4.2), winMat); fac.position.set(-16, 2.45, -5.95); g.add(fac);
    var rw2 = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 4.2), rainM); rw2.position.set(-16, 2.45, -5.94); g.add(rw2);
    for (var i = 0; i <= 6; i++) box(g, 0.08, 4.4, 0.12, std(0x4b5157), -21.9 + i * 1.97, 2.45, -5.9); box(g, 12, 0.12, 0.14, std(0x4b5157), -16, 0.34, -5.9); box(g, 12, 0.12, 0.14, std(0x4b5157), -16, 4.55, -5.9);
    /* sièges, comptoir de la porte, écran des départs */
    var seatM = std(0x2f4f7a), legM = std(0x30343a);
    for (var r = 0; r < 3; r++) { var z0 = -1.6 + r * 2.4; box(g, 7.0, 0.08, 0.5, seatM, -15.2, 0.45, z0); box(g, 7.0, 0.5, 0.08, seatM, -15.2, 0.72, z0 + 0.24); for (var k = 0; k < 4; k++) box(g, 0.06, 0.42, 0.4, legM, -18.4 + k * 2.1, 0.21, z0); OBST.push([-18.75, -11.65, z0 - 0.3, z0 + 0.32]); }
    box(g, 2.2, 1.05, 0.7, std(0x8c9298), -20.2, 0.525, -3.2); OBST.push([-21.35, -19.05, -3.6, -2.8]); label(g, 'PORTE 12', 1.2, 0.3, -20.2, 2.1, -2.82, 0, '#0b3a6e');
    var fids = tex(512, 288, function(q, w, hh){ q.fillStyle = '#05070a'; q.fillRect(0, 0, w, hh); q.fillStyle = '#ffcc00'; q.font = 'bold 24px monospace'; q.fillText('DÉPARTS / DEPARTURES', 14, 34); q.font = '18px monospace'; q.fillStyle = '#fff';
      [[flt, dst, 'P12', 'EMBARQUEMENT'], ['AF1234', 'LFML', 'P14', 'À L\'HEURE'], ['BA0305', 'EGLL', 'P09', 'RETARDÉ'], ['LH1029', 'EDDF', 'P15', 'À L\'HEURE']].forEach(function(r2, i){ q.fillStyle = i ? '#ddd' : '#9ef0b5'; q.fillText((r2[0] + '       ').slice(0, 8) + (r2[1] + '    ').slice(0, 6) + r2[2] + '  ' + r2[3], 14, 80 + i * 40); });
      q.fillStyle = '#666'; q.font = '12px monospace'; q.fillText('[SIMULÉ]', 14, hh - 10); });
    var fd = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), std(0x000000, fids, true)); fd.position.set(-12.5, 2.6, 5.94); fd.rotation.y = Math.PI; g.add(fd);
    label(g, 'ACCÈS PASSERELLE — PERSONNEL AUTORISÉ', 1.8, 0.2, -20.2, 2.9, -5.85, 0, '#7a1f1f');
    var hl = new THREE.PointLight(0xfff4e0, 0.8, 18); hl.position.set(-16, 4.5, 0); sc.add(hl); var cl2 = new THREE.PointLight(0xfff4e0, 0.5, 6); cl2.position.set(-6.7, 2.6, 2.15); sc.add(cl2);

    // le commandant de bord, assis face au dossier
    var HU = window.__PS_HUMAN__;
    if (HU && HU.ready()) { var cn = String((window.__PS_CREW__ && (__PS_CREW__() || {}).cdb) || '').trim(), f = !!(cn && window.__PS_SEXE__ && /f$/.test(__PS_SEXE__(cn))), EL = window.__PS_PROFIL__ && __PS_PROFIL__.eleve(); if (EL) { cn = EL.nom; f = EL.sex === 'f'; }   /* avatar de l'élève, à son poste */
      h = HU.make({ sex: f ? 'f' : 'm', crew: true, pilot: true, seed: 0.37, rank: EL ? EL.rank : 4, eleve: !!EL });
      if (h) { pg = new THREE.Group(); pg.add(h.obj); g.add(pg); SL.pilot = { name: cn, sex: f ? 'f' : 'm' }; SL.pv = window.__PS_PROFIL__ ? __PS_PROFIL__.v : 0; SL.poste = EL && EL.rank === 3 ? 'opl' : 'cdt'; placePilot(); } }
    else if (HU) HU.load();
    cam = new THREE.PerspectiveCamera(45, W / H, 0.05, 60);
    rt = new THREE.WebGLRenderTarget(W, H); SL.built = true;
  }
  function placePilot(){ if (!pg || !h) return; if (!SL.walk) { h.play('Sitting_Idle_Loop', 0); pg.rotation.y = Math.PI; pg.position.set(0, 0, 0.70);
      /* 19/12 14:02 : le bassin est posé SUR l'assise, devant le dossier (il était derrière : le corps traversait la chaise) */
      h.mixer.update(0); pg.updateMatrixWorld(true); var hp = null; h.obj.traverse(function(o){ if (!hp && o.isBone && /^(pelvis|hips)$/i.test(o.name)) hp = o; }); if (hp) { var v = hp.getWorldPosition(new THREE.Vector3()); pg.position.x += 0 - v.x; pg.position.y += 0.60 - v.y; pg.position.z += 0.745 - v.z; SL.hanche = [0, 0.60, 0.745]; } } else { pg.position.set(SL.p.x, 0, SL.p.z); pg.rotation.y = SL.p.yaw; } }

  /* ---------- déplacements ---------- */
  var KEY = { f: 0, b: 0, l: 0, r: 0 }, lastStep = performance.now();
  function standUp(){ if (SL.walk) return; SL.walk = true; SL.p = { x: 1.35, z: 1.0, yaw: Math.PI, pitch: 0 };   /* debout à côté de la table */ if (h) h.play('Idle_Loop', 0.3); placePilot(); }
  function step(){ var now = performance.now(), T = Math.min(1.0, (now - lastStep) / 1000); lastStep = now; while (T > 0) { var d = Math.min(0.05, T); T -= d; step1(d, now); } }
  function step1(dt, now){
    /* porte : ouverture / fermeture progressive */
    var tgt = SL.doorT, d0 = SL.door; SL.door += Math.sign(tgt - SL.door) * Math.min(Math.abs(tgt - SL.door), dt * 1.6); if (door) door.rotation.y = -SL.door * Math.PI / 2 * 0.95; if (SL.door !== d0) lastMv = now;
    var mv = KEY.f - KEY.b, tr = KEY.r - KEY.l; if (!mv && !tr) { if (SL.walk && h && SL.moving) { h.play('Idle_Loop', 0.25); SL.moving = false; } return; }
    standUp(); var p = SL.p; p.yaw -= tr * dt * 1.7; if (mv) { var sp = 1.35 * mv * (mv < 0 ? 0.55 : 1), nx = p.x + Math.sin(p.yaw) * sp * dt, nz = p.z + Math.cos(p.yaw) * sp * dt;
      var moved = true; if (inZone(nx, nz, 0.25)) { p.x = nx; p.z = nz; } else if (Math.abs(nx - p.x) > 0.004 && inZone(nx, p.z, 0.25)) p.x = nx; else if (Math.abs(nz - p.z) > 0.004 && inZone(p.x, nz, 0.25)) p.z = nz; else moved = false;
      if (!moved && door && SL.doorT === 0 && Math.abs(p.x + 2.75) < 0.6 && p.z > 1.6 && p.z < 2.7) { SL.doorT = 1; SL.msg = 'La porte s\'ouvre'; } }
    if (h && !SL.moving && mv) { h.play('Walk_Loop', 0.2); SL.moving = true; } if (h && SL.moving && !mv) { h.play('Idle_Loop', 0.2); SL.moving = false; } if (h && SL.moving && h.dir) h.dir(mv);
    SL.room = zoneOf(p.x); placePilot(); lastMv = now; }
  function goSpot(k){ var s = SPOTS[k]; if (!s) return; standUp(); if (s.open) { SL.doorT = 1; SL.door = 1; } SL.p.x = s.x; SL.p.z = s.z; SL.p.yaw = s.yaw; SL.p.pitch = s.fp ? -0.05 : 0; SL.fp = !!s.fp; SL.room = zoneOf(s.x); SL.msg = s.n; placePilot(); lastMv = performance.now(); ui(); }
  function camPose(){ var p = SL.p, fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    if (SL.fp) { cam.position.set(p.x + fx * 0.12, 1.64, p.z + fz * 0.12); cam.lookAt(p.x + fx * 3, 1.64 + Math.tan(p.pitch) * 3, p.z + fz * 3); if (pg) pg.visible = false; return; }
    if (pg) pg.visible = true; var d = 2.3; while (d > 0.5 && !inZone(p.x - fx * d, p.z - fz * d, 0.12)) d -= 0.1;
    cam.position.set(p.x - fx * d, 1.85, p.z - fz * d); cam.lookAt(p.x + fx * 1.6, 1.25 + Math.tan(p.pitch) * 2, p.z + fz * 1.6); }

  /* ---------- canevas, commandes à l'écran, plein écran ---------- */
  var VIEWS = [ [1.9, 1.75, 2.4, 0, 0.85, 0], [-1.6, 1.45, 1.7, 0.05, 0.85, 0.1], [0.9, 1.25, -0.9, -0.05, 0.9, 0.55] ];
  var css = document.createElement('style');
  css.textContent = '.ps-wk{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px}.ps-wk button{min-width:42px;height:40px;border-radius:10px;border:1px solid #38bdf8;background:#24221f;color:#e0f2fe;font:700 15px Inter,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}'
    + '.ps-wk .pad{display:grid;grid-template-columns:repeat(3,42px);grid-template-rows:repeat(2,40px);gap:4px}.ps-wk .pad [data-k=f]{grid-column:2}.ps-wk .pad [data-k=l]{grid-column:1;grid-row:2}.ps-wk .pad [data-k=b]{grid-column:2;grid-row:2}.ps-wk .pad [data-k=r]{grid-column:3;grid-row:2}'
    + '.ps-wk .sp{display:flex;flex-wrap:wrap;gap:6px}.ps-wk .sp button{min-width:0;padding:0 10px;font-size:13px}.ps-wk .on{background:#0f2a1c;border-color:#3ddc84}.ps-wk small{color:#9fb3c4;font-size:12px;flex-basis:100%}'
    + '#ps-bat{position:fixed;inset:0;z-index:950;background:#0d0c0b;display:none;flex-direction:column;align-items:center;justify-content:flex-start;padding:8px;overflow:auto}#ps-bat .hd{width:100%;max-width:1100px;display:flex;align-items:center;gap:8px;color:#e8eef2;font:700 17px Inter,sans-serif;margin-bottom:6px}#ps-bat .hd b{flex:1}#ps-bat .hd button{padding:8px 12px;border-radius:10px;border:1px solid #38bdf8;background:#24221f;color:#e0f2fe;font:700 14px Inter,sans-serif}'
    + '#ps-bat canvas{max-width:1100px}#ps-bat .ps-wk{max-width:1100px;width:100%}';
  document.head.appendChild(css);
  var bar = null, bat = null;
  function ui(){ if (!bar) return; var fpB = bar.querySelector('[data-a=fp]'), dB = bar.querySelector('[data-a=door]'); if (fpB) { fpB.classList.toggle('on', SL.fp); fpB.textContent = SL.fp ? '👁 À ses yeux' : '🧍 Derrière lui'; } if (dB) dB.textContent = SL.doorT ? '🚪 Fermer la porte' : '🚪 Ouvrir la porte';
    var m = bar.querySelector('small'); if (m) m.textContent = (SL.walk ? '📍 ' + ({ salle: 'Salle de préparation', couloir: 'Couloir', hall: 'Hall d\'embarquement' }[SL.room] || '') + (SL.msg ? ' — ' + SL.msg : '') : 'Le commandant est assis. Avancez (▲) pour qu\'il se lève, ou choisissez un lieu.') + ' · Flèches du clavier / Z Q S D · glisser pour regarder.'; }
  function makeBar(){ bar = document.createElement('div'); bar.className = 'ps-wk'; bar.id = 'ps-wk';
    bar.innerHTML = '<div class="pad"><button type="button" data-k="f" aria-label="Avancer">▲</button><button type="button" data-k="l" aria-label="Tourner à gauche">◀</button><button type="button" data-k="b" aria-label="Reculer">▼</button><button type="button" data-k="r" aria-label="Tourner à droite">▶</button></div>'
      + '<div class="sp"><button type="button" data-g="table">🪑 Table</button><button type="button" data-g="porte">🚪 Entrée</button><button type="button" data-g="fenetre">🪟 Fenêtre</button><button type="button" data-g="hall">🛫 Hall et pistes</button><button type="button" data-a="door">🚪 Ouvrir la porte</button><button type="button" data-a="fp">🧍 Derrière lui</button><button type="button" data-a="full">⛶ Plein écran</button></div><small></small>';
    bar.querySelectorAll('[data-k]').forEach(function(b){ var k = b.dataset.k; function on(e){ e.preventDefault(); KEY[k] = 1; SL.msg = ''; } function off(){ KEY[k] = 0; } b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); });
    bar.addEventListener('click', function(e){ var t = e.target.closest('button'); if (!t) return; if (t.dataset.g) goSpot(t.dataset.g);
      if (t.dataset.a === 'door') { standUp(); SL.doorT = SL.doorT ? 0 : 1; if (!SL.doorT && SL.p.x < -2.9 && SL.p.x > -3.5) SL.doorT = 1; SL.msg = SL.doorT ? 'Porte ouverte' : 'Porte fermée'; }
      if (t.dataset.a === 'fp') { standUp(); SL.fp = !SL.fp; } if (t.dataset.a === 'full') openBat(!SL.full); lastMv = performance.now(); ui(); });
    ui(); return bar; }
  function sizeTo(w, hh){ if (w === W && hh === H) return; W = w; H = hh; if (cv) { cv.width = W; cv.height = H; cv.style.aspectRatio = W + '/' + H; img = cx.createImageData(W, H); buf = new Uint8Array(W * H * 4); } if (rt) { rt.dispose(); rt = new THREE.WebGLRenderTarget(W, H); } if (cam) { cam.aspect = W / H; cam.updateProjectionMatrix(); } lastT = 0; }
  function openBat(on){ if (!bat) { bat = document.createElement('div'); bat.id = 'ps-bat'; bat.innerHTML = '<div class="hd"><b>🏢 Aérogare — salle de préparation, couloir, hall d\'embarquement</b><button type="button" data-x>✕ Fermer</button></div>'; document.body.appendChild(bat);
      bat.querySelector('[data-x]').onclick = function(){ openBat(false); }; }
    SL.full = on; bat.style.display = on ? 'flex' : 'none';
    if (on) { recordOrigin(); var w = Math.min(1100, innerWidth - 16), hh = Math.min(Math.round(w * 0.56), innerHeight - 230); sizeTo(Math.round(w / 8) * 8, Math.max(220, Math.round(hh / 4) * 4)); ensureCanvas(); bat.appendChild(cv); bat.appendChild(bar); }
    else { sizeTo(720, 300); var R = document.getElementById('ps-prep'), room = R && R.querySelector('.room'); if (room && cv) { room.insertBefore(bar, room.firstChild); room.insertBefore(cv, room.firstChild); } }
    var fb = bar && bar.querySelector('[data-a=full]'); if (fb) fb.textContent = on ? '⤡ Réduire' : '⛶ Plein écran'; lastT = 0; }
  function ensureCanvas(){ if (cv) return; cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.id = 'ps-salle3d'; cv.title = 'Bureau de préparation des vols (scène simulée) — toucher : changer de vue ; glisser : regarder';
    cv.style.cssText = 'display:block;width:100%;max-width:720px;aspect-ratio:' + W + '/' + H + ';border-radius:10px;margin:0 0 8px;border:1px solid #2b4459;cursor:pointer;background:#1a1815;touch-action:none';
    var dr = null; cv.addEventListener('pointerdown', function(e){ dr = { x: e.clientX, y: e.clientY, m: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    cv.addEventListener('pointermove', function(e){ if (!dr) return; var dx = e.clientX - dr.x, dy = e.clientY - dr.y; dr.m += Math.abs(dx) + Math.abs(dy); dr.x = e.clientX; dr.y = e.clientY; if (dr.m > 6 && SL.walk) { SL.p.yaw -= dx * 0.006; SL.p.pitch = Math.max(-0.7, Math.min(0.6, SL.p.pitch - dy * 0.004)); lastMv = performance.now(); } });
    cv.addEventListener('pointerup', function(){ SL.drag = !!(dr && dr.m > 6); dr = null; });
    cv.addEventListener('click', function(){ if (SL.drag) { SL.drag = false; return; } if (!SL.walk) { SL.cam = (SL.cam + 1) % VIEWS.length; lastT = 0; } });
    cx = cv.getContext('2d'); img = cx.createImageData(W, H); buf = new Uint8Array(W * H * 4); makeBar(); }
  addEventListener('keydown', function(e){ if (!visible()) return; var a = document.activeElement; if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) return; var k = { ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r', z: 'f', w: 'f', s: 'b', q: 'l', a: 'l', d: 'r' }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) { KEY[k] = 1; SL.msg = ''; e.preventDefault(); } });
  addEventListener('keyup', function(e){ var k = { ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r', z: 'f', w: 'f', s: 'b', q: 'l', a: 'l', d: 'r' }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) KEY[k] = 0; });
  function visible(){ if (SL.full) return true; var R = document.getElementById('ps-prep'); return !!(R && R.style.display !== 'none'); }

  function frame(){
    if (!visible()) return; ensureCanvas();
    if (!SL.full) { var R = document.getElementById('ps-prep'), room = R.querySelector('.room'); if (!room) return; if (cv.parentNode !== room) { room.insertBefore(bar, room.firstChild); room.insertBefore(cv, room.firstChild); } }
    step(); var now = performance.now(), moving = now - lastMv < 400; if (now - lastT < (moving ? 70 : 160)) return; lastT = now;
    // commandant changé dans la fiche équipage (ou son sexe) → la scène est refaite : pilote = femme → personnage = femme, sinon homme
    var cdbNow = ''; if (now - (SL.crewT || 0) > 2000) { SL.crewT = now; try { cdbNow = String((window.__PS_CREW__ && (__PS_CREW__() || {}).cdb) || '').trim(); } catch (e) {} var EL9 = window.__PS_PROFIL__ && __PS_PROFIL__.eleve(); if (EL9) cdbNow = EL9.nom; }
    var pv9 = window.__PS_PROFIL__ ? __PS_PROFIL__.v : 0, crewChanged = cdbNow && SL.pilot && (cdbNow !== SL.pilot.name || SL.pv !== pv9);
    if (!SL.built || crewChanged || (!h && window.__PS_HUMAN__ && __PS_HUMAN__.ready())) { if (rt) rt.dispose(); if (h && window.__PS_HUMAN__) { try { __PS_HUMAN__.drop(h); } catch (e) {} } h = null; pg = null; SL.built = false; OBST.length = 3; build(); }
    /* vue réelle de l'extérieur, environ 2 images/s ; pluie sur les vitres ; écran météo à jour */
    /* vue extérieure : coûteuse (toute la scène de l'aéroport) → 2 images/s en marchant, 1 image toutes les 1,5 s sinon, et seulement si l'image est à l'écran */
    var rc = cv.getBoundingClientRect(), onScr = rc.bottom > 0 && rc.top < innerHeight && rc.width > 0;
    if (onScr && now - winT > (moving ? 500 : 1500)) { winT = now; try { renderWindow(); if (winRT && SL.winMat && SL.winMat.map !== winRT.texture) { SL.winMat.map = winRT.texture; SL.winMat.needsUpdate = true; } } catch (e) { SL.err = 'fenêtre : ' + e; }
      var rn = 0; try { rn = +(window.__PS_WX3D__ && __PS_WX3D__.rain) || 0; } catch (e) {} if (rainM) rainM.opacity = Math.min(0.85, rn * 1.6); if (now - (SL.wxT || 0) > 8000) { SL.wxT = now; drawWx(); } }
    if (rainM && rainM.opacity > 0 && rainM.map) rainM.map.offset.y = (rainM.map.offset.y + 0.012) % 1;
    if (SL.walk) camPose(); else { if (pg) pg.visible = true; var v = VIEWS[SL.cam]; cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); }
    var prev = renderer.getRenderTarget();
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf); renderer.setRenderTarget(prev);
    for (var y = 0; y < H; y++) { var src = (H - 1 - y) * W * 4; img.data.set(buf.subarray(src, src + W * 4), y * W * 4); }
    cx.putImageData(img, 0, 0); cx.fillStyle = '#0009'; cx.fillRect(0, H - 22, W, 22); cx.fillStyle = '#cfe6ff'; cx.font = '12px sans-serif';
    cx.fillText(SL.walk ? ({ salle: 'Salle de préparation', couloir: 'Couloir', hall: 'Hall d\'embarquement' }[SL.room] || '') + ' — vue extérieure réelle (heure, météo, piste) · scène simulée' : 'Bureau de préparation — ' + (SL.pilot ? (SL.poste || 'cdt') + ' ' + SL.pilot.name + ' au travail sur le dossier de vol' : 'dossier de vol') + ' · scène simulée · toucher pour changer de vue', 8, H - 7);
    SL.frames++; if (SL.frames % 6 === 0) ui();
  }
  setInterval(function(){ try { frame(); } catch (e) { SL.err = String(e); SL.pile = String(e && e.stack).slice(0, 600); } }, 40);
  /* origine de la vue extérieure : position de l'avion au début de chaque parcours ; bouton « 🏢 Aérogare » dans tous les parcours */
  if (typeof startMission === 'function' && !startMission.__psb) { var _sm = startMission; startMission = function(){ var r = _sm.apply(this, arguments); ORIG = null; SL.walk = false; SL.fp = false; SL.door = 0; SL.doorT = 0; SL.built = false; setTimeout(recordOrigin, 600); return r; }; startMission.__psb = 1; }
  setInterval(function(){ try { if (document.getElementById('b-bat')) return; var ref = document.getElementById('b-docs'); if (!ref) return; var b = document.createElement('button'); b.type = 'button'; b.id = 'b-bat'; b.textContent = '🏢 Aérogare'; b.title = 'Entrer dans le bâtiment : salle de préparation, couloir, hall, fenêtres sur la piste'; b.onclick = function(){ openBat(!SL.full); }; ref.parentNode.insertBefore(b, ref.nextSibling); } catch (e) {} }, 1000);
  SL.goSpot = goSpot; SL.key = KEY; SL.open = openBat; SL.inZone = inZone;
})();`;
