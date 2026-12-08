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
 * puis copiée dans un canevas 2D, environ 6 images/s, seulement quand la salle est ouverte.
 */
export const SALLE3D_EXT = String.raw`(function(){
  if (window.__PS_SALLE__ || typeof THREE === 'undefined' || typeof renderer === 'undefined') return;
  var SL = window.__PS_SALLE__ = { frames: 0, cam: 0, err: '', pilot: null, built: false };
  var W = 720, H = 300, sc = null, cam = null, rt = null, cv = null, cx = null, img = null, buf = null, h = null, lastT = 0;
  function ctx(){ try { return (window.DOCS && DOCS.ctx && DOCS.ctx()) || {}; } catch (e) { return {}; } }
  function tex(w, hh, draw){ var c = document.createElement('canvas'); c.width = w; c.height = hh; var q = c.getContext('2d'); draw(q, w, hh); var t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
  function std(col, map, emis){ var m = new THREE.MeshStandardMaterial({ color: col, map: map || null, roughness: 0.75, metalness: 0.05 }); if (emis) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = map; m.emissiveIntensity = 0.9; } return m; }
  function box(g, w, hh, d, mat, x, y, z){ var m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); m.position.set(x, y, z); g.add(m); return m; }
  function paper(g, w, d, map, x, z, ry){ var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std(0xffffff, map)); m.rotation.set(-Math.PI / 2, 0, ry || 0); m.position.set(x, 0.762, z); g.add(m); return m; }
  function doc(title, lines, accent){ return tex(256, 362, function(q, w, hh){ q.fillStyle = '#f7f5ef'; q.fillRect(0, 0, w, hh); q.fillStyle = accent || '#1e3a5f'; q.fillRect(0, 0, w, 34);
    q.fillStyle = '#fff'; q.font = 'bold 15px sans-serif'; q.fillText(title, 10, 23); q.fillStyle = '#333'; q.font = '11px monospace';
    lines.forEach(function(l, i){ q.fillText(String(l).slice(0, 34), 10, 54 + i * 15); });
    q.strokeStyle = '#bbb'; for (var i = 0; i < 6; i++) { q.beginPath(); q.moveTo(10, 250 + i * 16); q.lineTo(w - 10, 250 + i * 16); q.stroke(); } }); }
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
    var wall = std(0xd9d6cf); box(g, 8, 2.8, 0.1, wall, 0, 1.4, -1.6); box(g, 0.1, 2.8, 8, wall, -3.2, 1.4, 0); box(g, 0.1, 2.8, 8, wall, 3.2, 1.4, 0);
    // baie vitrée sur l'aire de stationnement (à droite du mur du fond)
    var apron = tex(512, 192, function(q, w, hh){ var gr = q.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#7fa8d8'); gr.addColorStop(0.55, '#c9d9ea'); gr.addColorStop(0.56, '#5a5e63'); gr.addColorStop(1, '#3d4146'); q.fillStyle = gr; q.fillRect(0, 0, w, hh);
      q.fillStyle = '#f0f0f0'; q.beginPath(); q.ellipse(300, 112, 120, 12, 0, 0, 7); q.fill(); q.fillRect(250, 70, 14, 40); q.beginPath(); q.moveTo(230, 112); q.lineTo(370, 112); q.lineTo(300, 96); q.fill();
      q.strokeStyle = '#e8c100'; q.lineWidth = 3; q.beginPath(); q.moveTo(0, 160); q.lineTo(w, 140); q.stroke(); q.fillStyle = '#ff8a00'; q.fillRect(120, 128, 30, 14); });
    var win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), new THREE.MeshBasicMaterial({ map: apron })); win.position.set(1.55, 1.55, -1.54); g.add(win);
    box(g, 2.5, 0.06, 0.08, std(0x5b6168), 1.55, 1.03, -1.52); box(g, 2.5, 0.06, 0.08, std(0x5b6168), 1.55, 2.07, -1.52);
    // écran météo et horloge UTC au mur
    var wx = tex(512, 288, function(q, w, hh){ q.fillStyle = '#06121f'; q.fillRect(0, 0, w, hh); q.fillStyle = '#38bdf8'; q.font = 'bold 22px monospace'; q.fillText('MÉTÉO · ' + dep + ' → ' + dst, 16, 34);
      q.fillStyle = '#9ef0b5'; q.font = '17px monospace'; ['METAR ' + dep + ' 27012KT 9999 FEW030 08/03 Q1018', 'TAF   ' + dep + ' 27010KT 9999 SCT035', 'METAR ' + dst + ' 09008KT CAVOK 14/06 Q1020', 'SIGMET : NIL   NOTAM : 4 en vigueur', '[SIMULÉ]'].forEach(function(l, i){ q.fillText(l, 16, 78 + i * 34); }); });
    var scr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.73), std(0x000000, wx, true)); scr.position.set(-0.85, 1.6, -1.54); g.add(scr); box(g, 1.38, 0.8, 0.04, std(0x202326), -0.85, 1.6, -1.57);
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
    var efb = tex(256, 180, function(q, w, hh){ q.fillStyle = '#0b0f14'; q.fillRect(0, 0, w, hh); q.fillStyle = '#e9eef3'; q.fillRect(8, 8, w - 16, hh - 16); q.strokeStyle = '#555'; for (var i = 0; i < 5; i++) { q.strokeRect(14 + i * 46, 14, 42, 22); } q.strokeStyle = '#000'; q.beginPath(); q.arc(128, 110, 46, 0, 7); q.stroke(); q.beginPath(); q.moveTo(128, 60); q.lineTo(128, 160); q.stroke(); q.fillStyle = '#000'; q.font = '10px sans-serif'; q.fillText('ILS RWY', 110, 52); });
    var tb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.012, 0.18), [std(0x111111), std(0x111111), std(0x111111, efb, true), std(0x111111), std(0x111111), std(0x111111)]); tb.position.set(0.05, 0.768, 0.33); tb.rotation.y = -0.15; g.add(tb);
    box(g, 0.08, 0.015, 0.15, std(0x2a2a2a), 0.3, 0.768, 0.3);
    var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 16), std(0xf2f2f2)); cup.position.set(0.62, 0.805, 0.15); g.add(cup);
    var cap = new THREE.Group(); var cm = std(0x101820); var crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.07, 20), cm); crown.position.y = 0.035; cap.add(crown);
    var visor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.01, 20, 1, false, 0, Math.PI), std(0x050505)); visor.position.set(0, 0.005, 0.03); cap.add(visor);
    var band = new THREE.Mesh(new THREE.CylinderGeometry(0.103, 0.103, 0.015, 20), std(0xc9a227)); band.position.y = 0.02; cap.add(band);
    cap.position.set(-0.68, 0.76, 0.2); g.add(cap);
    // le commandant de bord, assis face au dossier
    var HU = window.__PS_HUMAN__;
    if (HU && HU.ready()) { var cn = String((window.__PS_CREW__ && (__PS_CREW__() || {}).cdb) || '').trim(), f = !!(cn && window.__PS_SEXE__ && /f$/.test(__PS_SEXE__(cn)));
      h = HU.make({ sex: f ? 'f' : 'm', crew: true, pilot: true, seed: 0.37, rank: 4 });
      if (h) { h.play('Sitting_Idle_Loop', 0); var pg = new THREE.Group(); pg.add(h.obj); pg.position.set(0, 0, 0.72 - 0.02); pg.rotation.y = Math.PI; g.add(pg); SL.pilot = { name: cn, sex: f ? 'f' : 'm' }; } }
    else if (HU) HU.load();
    cam = new THREE.PerspectiveCamera(45, W / H, 0.05, 30);
    rt = new THREE.WebGLRenderTarget(W, H); SL.built = true;
  }
  var VIEWS = [ [1.9, 1.75, 2.4, 0, 0.85, 0], [-1.6, 1.45, 1.7, 0.05, 0.85, 0.1], [0.9, 1.25, -0.9, -0.05, 0.9, 0.55] ];
  function frame(){
    var R = document.getElementById('ps-prep'); if (!R || R.style.display === 'none') return;
    var room = R.querySelector('.room'); if (!room) return;
    if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.id = 'ps-salle3d'; cv.title = 'Bureau de préparation des vols (scène simulée)';
      cv.style.cssText = 'display:block;width:100%;max-width:720px;aspect-ratio:' + W + '/' + H + ';border-radius:10px;margin:0 0 8px;border:1px solid #2b4459;cursor:pointer;background:#0b1622';
      cv.onclick = function(){ SL.cam = (SL.cam + 1) % VIEWS.length; lastT = 0; }; cx = cv.getContext('2d'); img = cx.createImageData(W, H); buf = new Uint8Array(W * H * 4); }
    if (cv.parentNode !== room) room.insertBefore(cv, room.firstChild);
    var now = performance.now(); if (now - lastT < 160) return; lastT = now;
    // commandant changé dans la fiche équipage (ou son sexe) → la scène est refaite : pilote = femme → personnage = femme, sinon homme
    var cdbNow = ''; if (now - (SL.crewT || 0) > 2000) { SL.crewT = now; try { cdbNow = String((window.__PS_CREW__ && (__PS_CREW__() || {}).cdb) || '').trim(); } catch (e) {} }
    var crewChanged = cdbNow && SL.pilot && cdbNow !== SL.pilot.name;
    if (!SL.built || crewChanged || (!h && window.__PS_HUMAN__ && __PS_HUMAN__.ready())) { if (rt) rt.dispose(); if (h && window.__PS_HUMAN__) { try { __PS_HUMAN__.drop(h); } catch (e) {} } h = null; SL.built = false; build(); }
    var v = VIEWS[SL.cam]; cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]);
    var prev = renderer.getRenderTarget(), oldBg = null;
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf); renderer.setRenderTarget(prev);
    for (var y = 0; y < H; y++) { var src = (H - 1 - y) * W * 4; img.data.set(buf.subarray(src, src + W * 4), y * W * 4); }
    cx.putImageData(img, 0, 0); cx.fillStyle = '#0009'; cx.fillRect(0, H - 22, W, 22); cx.fillStyle = '#cfe6ff'; cx.font = '12px sans-serif';
    cx.fillText('Bureau de préparation — ' + (SL.pilot ? 'cdt ' + SL.pilot.name + ' au travail sur le dossier de vol' : 'dossier de vol') + ' · scène simulée · toucher pour changer de vue', 8, H - 7);
    SL.frames++;
  }
  setInterval(function(){ try { frame(); } catch (e) { SL.err = String(e); } }, 80);
})();`;
