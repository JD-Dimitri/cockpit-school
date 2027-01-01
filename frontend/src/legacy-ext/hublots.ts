/**
 * HUBLOTS, PARE-BRISE ET INTÉRIEUR VISIBLES (demande de l'auteur du 03/12/2026 13:36 : « augmenter l'apparence des hublots,
 * moteurs et cockpit ; on doit voir à travers : zoom sur cockpit / hublot ; apparences réalistes des passagers et de
 * l'équipage ; à l'intérieur de l'avion, marcher en vol et voir le paysage extérieur de façon réaliste à travers hublots et
 * cockpit »).
 *
 * Technique : « découpe au pochoir » (stencil) dans la carte graphique. Chaque hublot et la verrière du poste sont dessinés en
 * premier, invisibles, et marquent l'écran ; les parois (cabine) ou le fuselage (vue extérieure) ne sont pas dessinés sur ces
 * marques. On voit donc réellement à travers :
 *  - de l'intérieur (vue Cabine, en marchant dans l'allée, au sol comme en vol) : le paysage, le ciel, les nuages, la piste ;
 *  - de l'extérieur : les passagers assis derrière les hublots et l'équipage dans le poste (pilote, copilote).
 * Une vitre légèrement teintée avec son cadre se pose par-dessus (reflet discret). La nuit, la cabine éclairée se voit de dehors.
 * Vue extérieure : boutons « 🔍 Poste », « 🔍 Hublot », « 🔍 Moteur », « ↺ Vue » pour s'approcher ; on tourne toujours autour
 * avec le doigt ou la souris. Vue cockpit : le copilote est assis à côté.
 */
const EXT = String.raw`(function(){
  if (window.__PS_HUB__ || !window.CABIN || typeof THREE === 'undefined' || typeof placeCamera !== 'function' || !window.__PS_PERSON__) return;
  var T = THREE, REF = 1;
  function writer(src){ var m = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide });
    m.stencilWrite = true; m.stencilRef = REF; m.stencilFunc = T.AlwaysStencilFunc; m.stencilZPass = T.ReplaceStencilOp; m.stencilFail = T.KeepStencilOp; m.stencilZFail = T.KeepStencilOp; return m; }
  function tested(m, on){ if (m.__hubOn === on) return; m.__hubOn = on; m.stencilWrite = on; m.stencilRef = REF; m.stencilFunc = on ? T.NotEqualStencilFunc : T.AlwaysStencilFunc; m.stencilZPass = T.KeepStencilOp; m.stencilWriteMask = 0x00; m.needsUpdate = true; }
  /* 21/12/2026 : vu de dehors, le poste (CK3D, poste 3D détaillé) et l'équipage ne se dessinent qu'à travers les vitres découpées (pochoir égal) :
     le poste intérieur, un peu plus large que le nez extérieur, dépassait de la peau (plaques grises au-dessus du pare-brise). */
  function parVitres(m, on){ if (!m || m.__vitOn === on) return; m.__vitOn = on; m.stencilWrite = on; m.stencilRef = REF; m.stencilFunc = on ? T.EqualStencilFunc : T.AlwaysStencilFunc; m.stencilZPass = T.KeepStencilOp; m.stencilWriteMask = 0x00; m.needsUpdate = true; }
  function interieurParVitres(on){ [window.CK3D && CK3D.G, window.P3D && P3D.P, CREW && CREW.g].forEach(function(G){ if (G) G.traverse(function(o){ var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(function(m){ parVitres(m, on); }); }); }); }
  /* vitre : cadre clair, verre bleuté presque transparent, reflet en biais */
  function glassTex(round, out){ var c = document.createElement('canvas'); /* 29/12/2026 20:52 (auteur : « les tours des hublots ne sont pas nets ») : image de 64 × 96 points agrandie ; quatre fois plus fine, et le cadre vu de la cabine est une pièce en volume (geometrie3d.ts) */ c.width = 256; c.height = 384; var g = c.getContext('2d'); g.scale(4, 4);
    g.clearRect(0, 0, 64, 96);
    g.save(); g.beginPath(); if (round) g.ellipse(32, 48, 27, 41, 0, 0, 7); else g.rect(0, 0, 64, 96); g.clip();
    var gr = g.createLinearGradient(0, 0, 64, 96); gr.addColorStop(0, 'rgba(190,215,235,.16)'); gr.addColorStop(0.45, 'rgba(255,255,255,.04)'); gr.addColorStop(0.55, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(150,180,205,.10)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 96); g.restore();
    if (round && out) { g.lineWidth = 3; g.strokeStyle = 'rgba(70,78,86,.85)'; g.beginPath(); g.ellipse(32, 48, 30, 46, 0, 0, 7); g.stroke(); }   // joint de hublot vu de dehors : fin et sombre
    else if (round && false) { g.lineWidth = 6; g.strokeStyle = 'rgba(214,219,224,.95)'; g.beginPath(); g.ellipse(32, 48, 28, 42, 0, 0, 7); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(120,128,136,.8)'; g.beginPath(); g.ellipse(32, 48, 25, 39, 0, 0, 7); g.stroke(); }
    var t = new T.CanvasTexture(c); t.anisotropy = 8; return t; }
  var GT_RECT = glassTex(false), GT_IN = glassTex(true), GT_OUT = glassTex(true, true);
  // Masque de découpe ovale : le rectangle de la texture ne doit jamais ouvrir la paroi.
  var CUT_IN = (function(){ var c = document.createElement('canvas'); c.width = 512; c.height = 768; var g = c.getContext('2d'); g.scale(8, 8); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 48, 27, 41, 0, 0, Math.PI * 2); g.fill(); return new T.CanvasTexture(c); })();
  /* vue d'un rang de cabine derrière un hublot, vue de dehors : appui-tête, passager (cheveux et peau variés) ou siège vide */
  function seatTex(v){ var c = document.createElement('canvas'); c.width = 64; c.height = 96; var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 96); bg.addColorStop(0, '#d9dde2'); bg.addColorStop(1, '#b9c0c7'); g.fillStyle = bg; g.fillRect(0, 0, 64, 96);   // plafond et paroi opposée
    g.fillStyle = '#7f8a96'; g.fillRect(0, 18, 64, 10);                                                                            // coffres
    g.fillStyle = '#2f4f7a'; g.beginPath(); g.roundRect ? g.roundRect(14, 46, 36, 50, 8) : g.rect(14, 46, 36, 50); g.fill();     // dossier
    g.fillStyle = '#e8ecef'; g.fillRect(18, 48, 28, 8);                                                                            // têtière
    if (v > 0) { var skin = ['#f1c9a5', '#c68863', '#8d5a3b', '#e0ac84'][v % 4], hair = ['#1c1714', '#6b4a2b', '#b08a52', '#3a1e1c', '#8e8e8e'][v % 5];
      g.fillStyle = skin; g.beginPath(); g.ellipse(32, 56, 10, 12, 0, 0, 7); g.fill();
      g.fillStyle = hair; g.beginPath(); g.ellipse(32, 50, 11, 9, 0, Math.PI, 0); g.fill(); if (v % 2) { g.fillRect(21, 50, 5, 16); g.fillRect(38, 50, 5, 16); }
      g.fillStyle = ['#2f5d8a', '#8a2f3d', '#3d7a4a', '#444b55'][v % 4]; g.beginPath(); g.ellipse(32, 84, 17, 14, 0, Math.PI, 0); g.fill(); }
    return new T.CanvasTexture(c); }
  var SEATS = [0, 1, 2, 3, 4, 5].map(seatTex);
  function glassMat(tex, night){ return new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); }

  /* ---------- cabine (vue intérieure) ---------- */
  var CAB = { sig: '', wins: [], walls: [], overs: [] };
  function prepCabin(){
    var G = CABIN.G, sig = G.children.length ? G.children[0].uuid : '';
    if (sig === CAB.sig) return; CAB.sig = sig; CAB.wins = []; CAB.walls = []; CAB.overs = [];
    var add = [];
    G.traverse(function(o){ if (!o.isMesh || o.__hubGlass) return; var m = o.material;
      if (m && m.userData && m.userData.win) { CAB.wins.push(o); o.userData.winSource = true; o.material = writer(); o.material.side = T.FrontSide; o.material.alphaMap = CUT_IN; o.material.alphaTest = 0.5; o.renderOrder = -10;
        var ov = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, glassMat(GT_IN), o.count) : new T.Mesh(o.geometry, glassMat(o.userData.rect ? GT_RECT : GT_IN));   /* hublot à coins arrondis : pas de cadre ovale (19/12) */
        if (o.isInstancedMesh) { ov.instanceMatrix = o.instanceMatrix; ov.count = o.count; }
        ov.position.copy(o.position); ov.rotation.copy(o.rotation); ov.scale.copy(o.scale); ov.renderOrder = 20; ov.__hubGlass = true; ov.frustumCulled = false; add.push([o.parent, ov]); CAB.overs.push(ov); return; }
      var p = o.geometry && o.geometry.parameters;
      if (o.parent === G.children[0] && o.geometry && o.geometry.type === 'BoxGeometry' && p && p.width <= 0.06 && p.height > 1 && p.depth > 1.5 && Math.abs(Math.abs(o.position.x) - ((CABIN.cam() || {}).w || 0) / 2) < 0.08) { o.material = o.material.clone(); tested(o.material, true); CAB.walls.push(o); }
    });
    add.forEach(function(a){ a[0].add(a[1]); });
  }

  /* Vitres du poste vues de dehors : chaque vitre = quatre coins [azimut depuis l'avant (degrés), hauteur (m)] : bas avant, bas arrière, haut arrière, haut avant ; projetés sur la peau depuis l'axe de l'avion au point zc. [ESTIMÉ, d'après la vue de face et de profil du 777] */
  var VITRES = { b777: { zc: -32.7, v: [[[1.6, 1.5], [33, 1.44], [40, 2.28], [2.4, 2.4]], [[36, 1.43], [62, 1.4], [66, 2.16], [43, 2.26]], [[65, 1.42], [84, 1.56], [83, 2.02], [69, 2.13]]] },
    /* A320 : pare-brise plus droit, glace latérale coulissante, dernière vitre au coin arrière coupé */
    a320: { zc: -15.9, v: [[[1.8, 1.0], [35, 0.95], [41, 1.62], [2.6, 1.72]], [[38, 0.94], [66, 0.92], [69, 1.52], [44, 1.6]], [[69, 0.93], [93, 1.02], [88, 1.34], [72, 1.5]]] },
    /* A350 et A330neo : six vitres ; large bande noire autour (« masque »), g et h : débord en degrés et en mètres */
    a350: { zc: -29.2, g: 1.5, h: 0.12, v: [[[1.5, 1.46], [34, 1.4], [41, 2.2], [2.2, 2.34]], [[37, 1.39], [62, 1.38], [66, 2.1], [44, 2.19]], [[65, 1.4], [87, 1.62], [82, 1.98], [69, 2.08]]] },
    a330: { zc: -29.2, g: 1.5, h: 0.09, v: [[[1.5, 1.42], [33, 1.36], [38, 2.18], [2.2, 2.34]], [[36, 1.35], [60, 1.32], [64, 2.06], [41, 2.16]], [[63, 1.33], [88, 1.45], [84, 1.84], [67, 2.03]]] } };
  function vitres(geo, C){ var P = geo.attributes.position, seg = 0, z0 = P.getZ(0); while (seg < P.count && Math.abs(P.getZ(seg) - z0) < 1e-6) seg++; var N = Math.floor(P.count / seg), A = []; if (seg < 9 || N < 4) return null; for (var i = 0; i < N; i++) { var w = 0, hi = -1e9, lo = 1e9; for (var j = 0; j < seg; j++) { var k = i * seg + j; w = Math.max(w, Math.abs(P.getX(k))); hi = Math.max(hi, P.getY(k)); lo = Math.min(lo, P.getY(k)); } A.push([P.getZ(i * seg), w, (hi - lo) / 2, (hi + lo) / 2]); }
    var dans = function(x, y, z){ for (var i = 1; i < A.length; i++) if (z <= A[i][0]) { var a = A[i - 1], b = A[i], f = (z - a[0]) / ((b[0] - a[0]) || 1), w = a[1] + (b[1] - a[1]) * f, h = a[2] + (b[2] - a[2]) * f, yc = a[3] + (b[3] - a[3]) * f; return f >= 0 && Math.pow(x / w, 2) + Math.pow((y - yc) / h, 2) < 1; } return false; };
    var pt = function(az, y, e){ var s = Math.sin(az * D2R), c = -Math.cos(az * D2R), a = 0, b = 8; for (var i = 0; i < 26; i++) { var m = (a + b) / 2; if (dans(s * m, y, C.zc + c * m)) a = m; else b = m; } a += e; return [s * a, y, C.zc + c * a]; };
    var nappe = function(q, e, L){ var n = 10, G = [], f = function(u, v){ var bas = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], ht = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u]; return pt(bas[0] + (ht[0] - bas[0]) * v, bas[1] + (ht[1] - bas[1]) * v, e); }; for (var i = 0; i <= n; i++) for (var j = 0; j <= n; j++) G.push(f(i / n, j / n)); for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var a = i * (n + 1) + j, T4 = [G[a], G[a + n + 1], G[a + n + 2], G[a + 1]]; [1, -1].forEach(function(sg){ (sg > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]).forEach(function(k){ L.push(T4[k][0] * sg, T4[k][1], T4[k][2]); }); }); } };
    var verre = [], cadre = []; C.v.forEach(function(q){ nappe(q, 0.022, verre); var g = C.g || 0.9, h = C.h || 0.045; /* joint : bande sombre autour de chaque vitre */ var X = [[q[0][0] - g, q[0][1] - h], [q[1][0] + g, q[1][1] - h], [q[2][0] + g, q[2][1] + h], [q[3][0] - g, q[3][1] + h]]; [[X[0], X[1], q[1], q[0]], [q[3], q[2], X[2], X[3]], [X[0], q[0], q[3], X[3]], [q[1], X[1], X[2], q[2]]].forEach(function(b){ nappe(b, 0.015, cadre); }); }); return { verre: verre, cadre: cadre, pt: pt, demi: function(y, z){ var a = 0, b = 6; for (var i = 0; i < 24; i++) { var m = (a + b) / 2; if (dans(m, y, z)) a = m; else b = m; } return a; } }; }
  /* ---------- extérieur : hublots, verrière du poste, fuselage ---------- */
  var EX = { model: null, fus: [], wins: [], planes: [], glass: [], dark: [], cards: [], slots: [] };
  function prepModel(){
    if (typeof MODEL === 'undefined' || !MODEL || EX.model === MODEL) return;
    liveClear(); EX = { model: MODEL, fus: [], wins: [], planes: [], glass: [], dark: [], cards: [], slots: [], cols: [], nearCol: null };
    var adds = [];
    MODEL.traverse(function(o){
      if (!o.isMesh || o.__hub) return; var m = o.material;
      /* hublots instanciés (boîtes sombres) → plans tournés vers l'extérieur, qui découpent le fuselage */
      if (o.isInstancedMesh && m && m.color && m.color.getHex() === 0x16222e && o.geometry.type === 'BoxGeometry') {
        var gp = o.geometry.parameters, L = [], R = [], mx = new T.Matrix4(), v = new T.Vector3();
        for (var i = 0; i < o.count; i++) { o.getMatrixAt(i, mx); v.setFromMatrixPosition(mx); (v.x >= 0 ? R : L).push(v.clone()); }
        [[R, 1], [L, -1]].forEach(function(S){ if (!S[0].length) return;
          // hublot arrondi (ellipse, comme les vrais) au lieu d'un rectangle : découpe et vitre ont la même forme
          var pg = new T.CircleGeometry(0.5, 28); pg.scale(gp.depth * 1.0, gp.height * 1.0, 1); pg.rotateY(S[1] * Math.PI / 2);
          // face avant seulement : sinon les hublots du côté opposé, vus à travers le fuselage, perçaient aussi le côté proche
          var w = new T.InstancedMesh(pg, writer(), S[0].length), ov = new T.InstancedMesh(pg, glassMat(GT_OUT), S[0].length), m2 = new T.Matrix4();
          w.material.side = T.FrontSide; ov.material.side = T.FrontSide;
          S[0].forEach(function(p, j){ m2.makeTranslation(p.x + S[1] * (gp.width / 2 + 0.012), p.y, p.z); w.setMatrixAt(j, m2); ov.setMatrixAt(j, m2); });
          w.renderOrder = -10; ov.renderOrder = 20; w.__hub = ov.__hub = true; w.frustumCulled = ov.frustumCulled = false; w.visible = ov.visible = false;
          w.position.copy(o.position); ov.position.copy(o.position); adds.push([o.parent, w], [o.parent, ov]); EX.planes.push(w); EX.glass.push(ov);
          /* intérieur vu par le hublot : une carte par hublot, 0,3 m derrière la peau (6 variantes : siège vide ou passagers) */
          var bySeat = SEATS.map(function(){ return []; }), side = S[1], par = o.parent, op = o.position.clone();
          S[0].forEach(function(p, j){ bySeat[0].push(p); });
          bySeat.forEach(function(L2, vi){ if (!L2.length) return; var cg = new T.PlaneGeometry(gp.depth * 2.2, gp.height * 2.2); cg.rotateY(S[1] * Math.PI / 2);
            var cm = new T.InstancedMesh(cg, new T.MeshBasicMaterial({ map: SEATS[vi], side: T.DoubleSide, color: 0x9aa1a8 }), L2.length), m3 = new T.Matrix4();
            L2.forEach(function(p, j){ m3.makeTranslation(p.x - S[1] * 0.3, p.y - 0.05, p.z); cm.setMatrixAt(j, m3);
              EX.slots.push({ x: p.x + op.x, y: p.y + op.y, z: p.z + op.z, side: side, cm: cm, j: j, m: m3.clone(), par: par, sz: gp.height }); });
            cm.__hub = true; cm.visible = false; cm.frustumCulled = false; cm.position.copy(o.position); adds.push([o.parent, cm]); EX.cards.push(cm); }); });
        EX.dark.push(o); return;
      }
      /* fuselage (couleurs par sommet) : découpé aux hublots ; vitres du poste extraites → découpe + verre teinté */
      if (m && m.vertexColors && o.geometry && o.geometry.attributes.color) {
        o.material = m.clone(); EX.fus.push(o);
        var pos = o.geometry.attributes.position, col = o.geometry.attributes.color, idxA = o.geometry.index, tri = [];
        var isG = function(i){ var r = col.getX(i), g = col.getY(i), b = col.getZ(i); return r < 0.12 && g < 0.16 && b < 0.2 && b > r; };
        var n = idxA ? idxA.count : pos.count;
        for (var t = 0; t < n; t += 3) { var a = idxA ? idxA.getX(t) : t, b2 = idxA ? idxA.getX(t + 1) : t + 1, c2 = idxA ? idxA.getX(t + 2) : t + 2;
          if (isG(a) && isG(b2) && isG(c2)) [a, b2, c2].forEach(function(k){ tri.push(pos.getX(k), pos.getY(k), pos.getZ(k)); }); }
        /* sans ça, le dégradé des couleurs par sommet autour du pare-brise fait une large tache sombre sur le nez quand on voit à travers */
        try { var cN = col.clone(), sk = [0.93, 0.94, 0.95];
          for (var q = 0; q < col.count; q++) if (isG(q)) cN.setXYZ(q, sk[0], sk[1], sk[2]);
          EX.cols.push({ g: o.geometry, far: col, near: cN }); } catch (er) {}
        /* 26/12/2026 : vu de dehors, le 777 n'avait qu'une vitre de chaque côté et aucun pare-brise de face (vitres dessinées par couleur, trop grossières). Six vitres à bord net, posées sur la vraie peau. */
        var six = VITRES[ACK] && vitres(o.geometry, VITRES[ACK]); if (six) { tri = six.verre; try { var cF = EX.cols[EX.cols.length - 1]; cF.far = cF.near; o.geometry.setAttribute('color', cF.near); } catch (er) {}
          [[six.verre, new T.MeshLambertMaterial({ color: 0x16222e, side: T.DoubleSide }), EX.dark], [six.cadre, new T.MeshLambertMaterial({ color: VITRES[ACK].h ? 0x0d1013 : 0x3a4149, side: T.DoubleSide }), null]].forEach(function(q){ var gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(q[0], 3)); gg.computeVertexNormals(); var me = new T.Mesh(gg, q[1]); me.position.copy(o.position); me.rotation.copy(o.rotation); me.scale.copy(o.scale); me.__hub = true; me.name = q[2] ? 'ps-vitres' : 'ps-cadres-vitres'; adds.push([o.parent, me]); if (q[2]) q[2].push(me); });
          /* essuie-glaces : posés sur la peau, au pied de chaque glace avant, couchés vers l'extérieur (l'un d'eux flottait devant le nez, 27/12/2026) */ try { o.updateMatrix(); (window.__PS_ESSUIE__ || []).forEach(function(e){ var u = e.userData.essuie, dans2 = false; for (var q = e; q; q = q.parent) if (q === MODEL) dans2 = true; if (!u || !dans2 || u.pose) return; var sx = e.position.x < 0 ? -1 : 1, b = VITRES[ACK].v[0], P0 = function(az, y){ var q = six.pt(az, y, 0.05); return new T.Vector3(q[0] * sx, q[1], q[2]).applyMatrix4(o.matrix); }, a = P0(6, b[0][1] - 0.03), h = P0(6, b[0][1] + 0.5), l = P0(24, b[1][1] + 0.02), Yv = h.clone().sub(a).normalize(), Zv = l.clone().sub(a).cross(Yv).multiplyScalar(-sx).normalize(); if (Zv.z > 0) Zv.negate(); var Xv = Yv.clone().cross(Zv).normalize(), W2 = new T.Group(); Zv.crossVectors(Xv, Yv); W2.matrixAutoUpdate = true; W2.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(Xv, Yv, Zv)); W2.position.copy(a); u.pose = 1; u.sd = sx; adds.push([o.parent, W2]); adds.push([W2, e]); e.position.set(0, 0, 0); e.rotation.set(0, 0, sx * 1.3); }); } catch (er) { CAB.essErr = String(er); }
          /* sondes du nez : elles flottaient jusqu'à 40 cm de la peau */ (o.parent.children || []).forEach(function(c){ if (!c.isMesh || c === o || c.__hub || !c.geometry || c.position.z > VITRES[ACK].zc + 0.4 || Math.abs(c.position.x) < 2) return; c.geometry.computeBoundingSphere(); if (c.geometry.boundingSphere.radius > 0.4) return; var d = six.demi(c.position.y, c.position.z) + 0.07; if (d > 0.5 && Math.abs(c.position.x) > d) c.position.x = Math.sign(c.position.x) * d; }); }
        if (tri.length >= 9) { var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(tri, 3)); geo.computeVertexNormals();
          /* GRA-3D-03 (20/12/2026) : le pochoir du pare-brise était dessiné des deux côtés (writer() : DoubleSide) et avant le fuselage ; la vitre du côté opposé,
             cachée derrière le nez, perçait donc aussi la peau du côté vu : intérieur et vitrages opposés visibles à travers la structure. Comme pour les hublots,
             seules les faces tournées vers l'observateur découpent désormais (triangles repris du fuselage, même sens d'enroulement que sa peau extérieure). */
          var w2 = new T.Mesh(geo, writer()); w2.material.side = T.FrontSide; var gl = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x2c4a60, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide }));
          [w2, gl].forEach(function(x){ x.position.copy(o.position); x.rotation.copy(o.rotation); x.scale.copy(o.scale); x.__hub = true; x.visible = false; x.frustumCulled = false; if (!six) { x.name = 'ps-decoupe'; x.userData.src = o.geometry; } });
          w2.renderOrder = -10; gl.renderOrder = 20; adds.push([o.parent, w2], [o.parent, gl]); EX.wins.push(w2); EX.glass.push(gl); }
      }
    });
    adds.forEach(function(a){ a[0].add(a[1]); });
  }

  /* GO_3D_SUP : aménagement du poste dans le repère neutre A.eye (mètres estimés).
     Les instruments, les vitrages, la cabine voyageurs et les systèmes demeurent les modules de référence. */
  var FIT = {
    a320:{w:1.30,front:-1.12,back:1.25,roof:.38,floor:-1.18,seat:.48,trim:0x56636e,cloth:0x32465b,control:'sidestick'},
    a330:{w:1.40,front:-1.12,back:1.25,roof:.38,floor:-1.18,seat:.49,trim:0x5a6670,cloth:0x2e3d63,control:'sidestick'},
    a350:{w:1.40,front:-1.12,back:1.25,roof:.38,floor:-1.18,seat:.49,trim:0x5e6975,cloth:0x364353,control:'sidestick'},
    b777:{w:1.45,front:-1.12,back:1.25,roof:.38,floor:-1.18,seat:.49,trim:0x665d52,cloth:0x504840,control:'yoke'},
    lj60:{w:.85,front:-.95,back:.95,roof:.32,floor:-1.12,seat:.44,trim:0x958a77,cloth:0x514b43,control:'yoke'},
    c172:{w:.58,front:-.83,back:1.88,roof:.35,floor:-1.12,seat:.43,trim:0xa79d89,cloth:0x6d5943,control:'yoke',rear:2,rearZ:1.02},
    s76:{w:.95,front:-1.05,back:1.00,roof:.38,floor:-1.12,seat:.46,trim:0x59616a,cloth:0x394857,control:'cyclic'},
    h125:{w:.72,front:-.70,back:1.67,roof:.43,floor:-1.08,seat:.42,trim:0x777e81,cloth:0x364b59,control:'cyclic',rear:3,rearZ:1.00},
    r44:{w:.62,front:-.68,back:1.48,roof:.43,floor:-1.03,seat:.42,trim:0x9b8b75,cloth:0x544538,control:'cyclic',rear:2,rearZ:.93},
    rafale:{own:true,control:'hotas'}
  };
  var FITSTATE = { key:'', group:null, seats:[], host:null };
  window.__PS_POSTE_FIT__ = FITSTATE;
  function neutralOrigin(g, ext){
    g.quaternion.copy(qAtt); g.position.set(0,0,0);
    if (ext && MODEL) { g.quaternion.copy(MODEL.quaternion); g.position.copy(MODEL.position);
      if (ACK !== 'rafale') g.position.sub(new T.Vector3(0,A.yOff,0).applyQuaternion(MODEL.quaternion)); }
  }
  function fitDispose(g){ if (!g) return; var geos=new Set(), mats=new Set(); g.traverse(function(o){ if(o.isMesh){geos.add(o.geometry);mats.add(o.material);} }); geos.forEach(function(a){a.dispose();}); mats.forEach(function(a){a.dispose();}); if(g.parent)g.parent.remove(g); }
  function fitPoste(){
    var f=FIT[ACK], host=window.CK3D&&CK3D.G&&CK3D.G.children[0];
    if (!f || f.own || !host) { if(FITSTATE.group) FITSTATE.group.visible=false; if(f&&f.own){FITSTATE.key=ACK;FITSTATE.seats=[];} return; }
    if (FITSTATE.host===host && FITSTATE.key===ACK) { FITSTATE.group.visible=true; host.children.forEach(function(o){if(o.userData.psSeatReplaced)o.visible=false;}); return; }
    fitDispose(FITSTATE.group); FITSTATE.key=ACK; FITSTATE.host=host; FITSTATE.seats=[];
    var g=new T.Group(); g.name='ps-poste-fit-'+ACK; host.add(g); FITSTATE.group=g;
    var cx=-A.eye[0], w=f.w, len=f.back-f.front, mid=(f.back+f.front)/2;
    var mat=function(color,rough){return new T.MeshStandardMaterial({color:color,roughness:rough,metalness:.08,side:T.DoubleSide});};
    var upholstery=mat(f.cloth,.95), panel=mat(f.trim,.82), floor=mat(0x303337,.95), metal=mat(0x73787b,.4), dark=mat(0x22272b,.78), belt=mat(0x35312e,.92), headliner=mat(0xc0bdb2,.9);
    function box(n,x,y,z,a,b,c,m,rx){var o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.name=n;o.position.set(x,y,z);o.rotation.x=rx||0;g.add(o);return o;}
    function soft(n,x,y,z,a,b,c,m,rx){var r=Math.min(a,b,c)*.22, sh=new T.Shape();var X=a/2-r,Y=b/2-r;sh.moveTo(-X,-Y);sh.lineTo(X,-Y);sh.quadraticCurveTo(X+r,-Y,X+r,-Y+r);sh.lineTo(X+r,Y-r);sh.quadraticCurveTo(X+r,Y,X,Y);sh.lineTo(-X,Y);sh.quadraticCurveTo(-X-r,Y,-X-r,Y-r);sh.lineTo(-X-r,-Y+r);sh.quadraticCurveTo(-X-r,-Y,-X,-Y);
      var geo=new T.ExtrudeGeometry(sh,{depth:Math.max(.01,c-2*r),bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:r*.45,bevelThickness:r,curveSegments:5});geo.center();var o=new T.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.rotation.x=rx||0;g.add(o);return o;}
    /* Enlever uniquement les trois primitives du siège copilote d'origine, pas les instruments/vitres. */
    var eq=function(a,b){return Math.abs(a-b)<.002;};
    host.children.forEach(function(o){var p=o.geometry&&o.geometry.parameters;if(!p||o===g||!eq(o.position.x,2*cx))return;
      if((eq(p.width,.5)&&eq(p.height,.75)&&eq(p.depth,.12))||(eq(p.width,.36)&&eq(p.height,.22)&&eq(p.depth,.1))||(eq(p.width,.5)&&eq(p.height,.12)&&eq(p.depth,.5))){o.visible=false;o.userData.psSeatReplaced=true;}});
    box('floor',cx,f.floor-.025,mid,2*w,.05,len,floor);
    /* Garnitures sous les fenêtres : jamais de panneau opaque dans la partie vitrée. */
    [-1,1].forEach(function(s){var z0=f.front, z1=f.back, h=(-.34-f.floor);box('lower-sidewall',cx+s*(w-.018),f.floor+h/2,(z0+z1)/2,.035,h,z1-z0,panel);
      box('door-sill',cx+s*(w-.035),-.345,mid,.075,.045,len,dark);
      if(f.rear){box('door-handle',cx+s*(w-.052),-.45,.22,.025,.045,.15,metal);box('door-pocket',cx+s*(w-.055),-.70,.23,.06,.22,.36,dark);}});
    if(f.rear){
      box('headliner-rear',cx,f.roof+.01,(.42+f.back)/2,2*w-.08,.055,f.back-.42,headliner);
      box('rear-lower-bulkhead',cx,f.floor+(-.24-f.floor)/2,f.back,2*w,-.24-f.floor,.055,panel);
      [-1,1].forEach(function(s){box('rear-window-frame',cx+s*(w-.035),.025,f.back,.07,.55,.055,dark);box('rear-side-post',cx+s*(w-.035),.015,.71,.055,.65,.065,dark);});
      box('rear-upper-frame',cx,f.roof,f.back,2*w,.06,.06,dark);
      var glazing=new T.MeshStandardMaterial({color:0xb8ced8,transparent:true,opacity:.10,roughness:.2,metalness:0,depthWrite:false,side:T.DoubleSide});
      var tailGlass=box('rear-glazing',cx,.035,f.back-.015,2*w-.15,.51,.008,glazing);tailGlass.renderOrder=25;
      [-1,1].forEach(function(s){var sideGlass=box('rear-side-glazing',cx+s*(w-.018),.02,(.62+f.back)/2,.008,.52,f.back-.62,glazing);sideGlass.renderOrder=25;});
      if(ACK==='c172')box('baggage-shelf',cx,-.67,1.62,2*w-.11,.07,.43,panel);
    }
    function seat(id,x,y,z,width){var d=.44;FITSTATE.seats.push({id:id,x:x+A.eye[0],y:y+A.eye[1],z:z+A.eye[2],width:width});
      box(id+'-rails',x,f.floor+.06,z,.27,.12,.43,metal);soft(id+'-cushion',x,y-.065,z-.15,width,.13,d,upholstery);
      soft(id+'-back',x,y+.32,z+.19,width,.66,.12,upholstery,-.12);soft(id+'-headrest',x,y+.68,z+.24,width*.68,.18,.13,upholstery,-.12);
      [-1,1].forEach(function(s){box(id+'-belt-anchor',x+s*(width*.43),y+.09,z+.04,.05,.035,.15,belt);});
    }
    seat('pilot',0,-.86,.12,f.seat);seat('right-seat',2*cx,-.86,.12,f.seat);
    if(f.rear){var rw=Math.min(f.seat,(2*w-.14)/f.rear);for(var i=0;i<f.rear;i++)seat('rear-'+(i+1),cx+(i-(f.rear-1)/2)*rw,-.83,f.rearZ,rw-.025);}
    // Les seules commandes ajoutées ici sont celles manquantes du pilote C172 ; avionique/commandes existantes préservées.
    if(ACK==='c172'){box('pilot-yoke-column',0,-.48,-.57,.035,.035,.25,dark);box('pilot-yoke-crossbar',0,-.48,-.43,.25,.045,.04,dark);[-1,1].forEach(function(s){soft('pilot-yoke-grip',s*.115,-.43,-.43,.045,.13,.05,dark);});}
    host.userData.psFit=ACK;
  }

  /* ---------- équipage du poste : pilote et copilote ---------- */
  var CREW = { k: '', g: null, cap: null, fo: null, t: 0, sex: null }; window.__PS_POSTE_CREW__ = CREW;
  function prepCrew(){
    // pilote = femme → personnage = femme, sinon homme (07/12/2026 14:35) : d'après la fiche équipage, comme partout ailleurs
    var now = Date.now(); if (CREW.g && CREW.t && now - CREW.t < 2000 && CREW.k.indexOf(ACK + ':') === 0) return; CREW.t = now;   // fiche relue toutes les 2 s
    var cw = {}; try { cw = window.__PS_CREW__ ? (__PS_CREW__() || {}) : {}; } catch (e) {}
    var sx = function(n){ n = String(n || '').trim(); return n && window.__PS_SEXE__ && /f$/.test(__PS_SEXE__(n)) ? 'f' : 'm'; };
    var sCap = sx(cw.cdb), sFo = sx(cw.opl), key = ACK + ':' + sCap + sFo;
    if (CREW.k === key && CREW.g) return;
    if (CREW.g) { scene.remove(CREW.g); if (CREW.art && window.__PS_HUMAN__) ['cap','fo'].forEach(function(k){ if(CREW.art[k]) __PS_HUMAN__.drop(CREW.art[k]); }); }
    var e = A.eye, g = new T.Group(); g.visible = false; scene.add(g);
    var side = e[0] < 0 ? -1 : 1, seatY = e[1] - 0.86 - (ACK === 'rafale' ? A.yOff : 0), z = e[2] + 0.12;
    var rear = ACK === 'rafale' ? [0, seatY - 0.02, z + 1.5] : [-e[0], seatY, z];
    var mk = function(x, cl, k, hc, yy, zz){ return window.__PS_PERSON__([{ x: x, y: yy == null ? seatY : yy, z: zz == null ? z : zz, k: k, pose: 'assis', dir: -1, crew: true, pilot: true, cl: cl, hairc: hc }], g); };   // pilote : chemise blanche, cravate, épaulettes
    CREW.cap = mk(e[0], 0x1b2a49, sCap, sCap === 'f' ? 0x6b4a2b : 0x3a2a1e);                                       // commandant (siège de l'œil)
    CREW.fo = A.kind === 'rw' && /r44|h125/.test(ACK) ? null : mk(rear[0], 0x1b2a49, sFo, sFo === 'f' ? 0x6b4a2b : 0x2a2018, rear[1], rear[2]);   // variante Rafale biplace simulée : tandem, jamais côte à côte
    CREW.g = g; CREW.k = key; CREW.sex = { cdb: sCap, opl: sFo };
    CREW.sol = FIT[ACK] && /^(r44|h125|s76|c172)$/.test(ACK) ? e[1] + FIT[ACK].floor : null; CREW.pos = { cap: [e[0], seatY, z], fo: CREW.fo ? rear : null }; CREW.art = null;
  }

  /* ---------- zoom de la vue extérieure ---------- */
  var FOCUS = null, fx = new T.Vector3(), fcur = null;
  var bar = document.createElement('div'); bar.id = 'ps-zoom';
  bar.innerHTML = '<button type="button" data-z="ck">🔍 Poste</button><button type="button" data-z="win">🔍 Hublot</button><button type="button" data-z="eng">🔍 Moteur</button><button type="button" data-z="">↺ Vue</button>';
  var st = document.createElement('style');
  st.textContent = '#ps-zoom{position:fixed;z-index:55;left:50%;transform:translateX(-50%);bottom:calc(var(--barh,56px) + 70px);display:none;gap:6px;flex-wrap:wrap;justify-content:center}'
    + '#ps-zoom button{height:38px;padding:0 10px;border-radius:10px;border:1px solid #38bdf8;background:#1e1c19e6;color:#e0f2fe;font:700 14px Barlow Condensed,Inter,sans-serif;letter-spacing:.04em;cursor:pointer}#ps-zoom button.on{background:#38bdf8;color:#151310}';
  document.head.appendChild(st); document.body.appendChild(bar);
  /* OBS-16 (20/12/2026) : la barre était fixée en bas au centre et passait sur la carte météo et ses réglages. Elle cherche maintenant une place libre :
     bas centre, haut centre, colonne à gauche, colonne à droite ; à défaut, elle se replie en un seul bouton « 🔍 » qui la déplie au-dessus des panneaux. */
  st.textContent += '#ps-zoom.ps-z-top{bottom:auto;top:calc(var(--toph,48px) + 10px)}#ps-zoom.ps-z-l,#ps-zoom.ps-z-r{bottom:auto;top:50%;left:8px;transform:translateY(-50%);flex-direction:column}#ps-zoom.ps-z-r{left:auto;right:8px}#ps-zoom.ps-z-tl,#ps-zoom.ps-z-tr,#ps-zoom.ps-z-bl,#ps-zoom.ps-z-br{transform:none;left:8px;right:auto}#ps-zoom.ps-z-tl,#ps-zoom.ps-z-tr{bottom:auto;top:calc(var(--toph,48px) + 10px)}#ps-zoom.ps-z-tr,#ps-zoom.ps-z-br{left:auto;right:8px}#ps-zoom.ps-z-bl,#ps-zoom.ps-z-br{bottom:calc(var(--barh,56px) + 10px)}'
    + '#ps-zoom.ps-z-mini button:not(.ps-z-tog){display:none}#ps-zoom .ps-z-tog{display:none}#ps-zoom.ps-z-mini .ps-z-tog{display:inline-block}#ps-zoom.ps-z-mini.ps-z-ouv button{display:inline-block}#ps-zoom.ps-z-mini.ps-z-ouv{z-index:90}';
  var tog = document.createElement('button'); tog.type = 'button'; tog.className = 'ps-z-tog'; tog.textContent = '🔍'; tog.title = 'Vues rapprochées'; tog.setAttribute('aria-label', 'Vues rapprochées');
  tog.addEventListener('click', function(e){ e.stopPropagation(); bar.classList.toggle('ps-z-ouv'); }); bar.insertBefore(tog, bar.firstChild);
  function panneaux(){ var vw = innerWidth, vh = innerHeight, out = [];
    document.querySelectorAll('body *').forEach(function(e){ if (e === bar || bar.contains(e) || e.contains(bar)) return; var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'absolute') return;
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 || e.hidden) return; if (cs.position === 'absolute' && e.parentElement !== document.body) return;
      var r = e.getBoundingClientRect(); if (r.width < 110 || r.height < 60 || r.width * r.height > vw * vh * 0.85) return; if (cs.pointerEvents === 'none') return; out.push(r); }); return out; }
  function libre(rs){ var b = bar.getBoundingClientRect(); if (b.width < 2) return true; if (b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight) return false;
    return !rs.some(function(r){ return b.left < r.right - 2 && b.right > r.left + 2 && b.top < r.bottom - 2 && b.bottom > r.top + 2; }); }
  var POS = ['', 'ps-z-top', 'ps-z-l', 'ps-z-r', 'ps-z-tl', 'ps-z-tr', 'ps-z-bl', 'ps-z-br'];
  function poser(c){ POS.forEach(function(x){ if (x) bar.classList.remove(x); }); if (c) bar.classList.add(c); }
  function placer(){ try { if (getComputedStyle(bar).display === 'none' || bar.classList.contains('ps-z-ouv')) return; var rs = panneaux();
      for (var m = 0; m < 2; m++) { bar.classList.toggle('ps-z-mini', m === 1); for (var i = 0; i < POS.length; i++) { poser(POS[i]); if (libre(rs)) { ZB.pos = (m ? 'replié · ' : '') + (POS[i] || 'bas'); ZB.libre = true; return; } } }
      poser('ps-z-tr'); bar.classList.add('ps-z-mini'); ZB.pos = 'replié · aucune place libre'; ZB.libre = false; } catch (e) { ZB.err = String(e && e.message || e); } }
  var ZB = window.__PS_ZOOMBAR__ = { placer: placer, pos: 'bas', err: '' }; setInterval(placer, 700); addEventListener('resize', placer);
  bar.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; FOCUS = b.dataset.z || null; fcur = null; try { LK.ty = 0; LK.tp = 0; LK.tz = 1; } catch (er) {}
    bar.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', x === b && !!FOCUS); }); });
  /* point visé et direction de la caméra, dans le repère de l'avion (x à droite, y en haut, −z vers l'avant) */
  function focusPoint(){
    var e = A.eye, C = CABIN.cam && CABIN.cam(), side = e[0] < 0 ? -1 : 1;
    if (FOCUS === 'ck') return [new T.Vector3(0, e[1] - 0.15 - (ACK === 'rafale' ? A.yOff : 0), e[2] - 0.8), new T.Vector3(side * 0.7, 0.18, -1), 11];
    if (FOCUS === 'win') { var zc = C ? (C.zmin + C.zmax) / 2 : e[2] + 8; return [new T.Vector3(side * ((C && C.w) ? C.w / 2 : 1.9), e[1] - 0.9, zc), new T.Vector3(side, 0.1, -0.15), 7]; }
    if (FOCUS === 'eng') { try { var F = MODEL.userData.fans; if (F && F.length) { var p = new T.Vector3(); F[0].o.getWorldPosition(p); p.applyQuaternion(qAtt.clone().invert()); return [p, new T.Vector3(Math.sign(p.x || 1) * 0.6, 0.05, -1), 8]; } } catch (er) {} return [new T.Vector3(side * 5.7, e[1] - 3.5, e[2] + 14), new T.Vector3(side * 0.5, 0.05, -1), 6]; }
    return null;
  }


  /* ---------- VIVANTS (demande de l'auteur, 07/12/2026 14:40) : « comme à travers les vitres, les personnages bougent ; idem côté
     hublots ; vues intérieures et extérieures réalistes ». Les silhouettes fixes du poste sont remplacées par les personnages articulés
     (mêmes modèles que l'équipage et les passagers) qui bougent assis : parlent, hochent la tête, regardent. Derrière les hublots
     proches de la caméra, de vrais passagers articulés et assis remplacent la vignette peinte ; plus loin, la vignette reste
     (performances). Repli : si les personnages ne sont pas chargés, tout reste comme avant. */
  var SIT = ['Sitting_Idle_Loop', 'Sitting_Talking_Loop', 'Sitting_Nodding_Loop', 'Sitting_Idle_Loop'];
  function cycle(h, t0){ h.__next = (t0 || performance.now()) + 6000 + Math.random() * 9000; h.play(SIT[Math.floor(Math.random() * SIT.length)], 0.6); }
  /* Le Rafale utilise une variante visuelle biplace simulée. Les gestes de conversation d'un passager ne conviennent pas au pilotage.
     Le mouvement reste volontairement discret : posture assise et inclinaison limitée, pas de simulation médicale du choc. */
  /* il détache sa ceinture, se lève, se tourne et sort par l'arrière du poste */
  /* écart vers l'allée selon le recul : entre le siège et la console centrale, puis au milieu, sans traverser la console */ function cote2(r){ return 0.13 + 0.12 * Math.min(1, r / 0.25) + Math.max(0, r - 0.85) * 1.3; }
  function partir(h, t){ var o = h.obj; if (!h.parti) { h.parti = 1; h.targets = null; h.pil = null; h.prise = null; h.apres = null; h.geste = 0; h.p0 = o.position.clone(); h.mixer.timeScale = 1; h.play('Sitting_Exit', 0.3); } t /= 1000; var P = h.p0, sx = P.x < 0 ? 1 : -1;
    if (t < 1.3) { o.position.set(P.x + sx * 0.10 * t, P.y, P.z); return; } if (h.parti === 1) { h.parti = 2; h.play('Walk_Loop', 0.25); } var u = t - 1.3, z = Math.min(2.55, u * 0.62); o.rotation.y = Math.PI * Math.max(0, 1 - u / 0.7) * (sx > 0 ? 1 : -1); var xc = P.x + sx * Math.min(Math.abs(P.x), cote2(z)); o.position.set(xc, P.y, P.z + z); var PO = window.__PS_HELICO__ && __PS_HELICO__.porte; if (z >= 2.55 && (!PO || PO.o < 0.02)) o.visible = false; }
  /* 29/12/2026 22:19 : retour par la porte (il réapparaissait assis) : il entre, rejoint son siège, se tourne et s'assoit */
  function revenir(h, t){ var o = h.obj, P = h.p1, sx = P.x < 0 ? 1 : -1, D = 2.05; t /= 1000; if (h.rev === 1) { h.rev = 2; h.targets = null; h.pil = null; h.prise = null; h.geste = 0; h.mixer.timeScale = 1; h.play('Walk_Loop', 0); } var T1 = D / 0.62; o.visible = true; if (t < T1) { var r = D - t * 0.62, u = Math.max(0, r - 0.05); o.position.set(P.x + sx * Math.min(Math.abs(P.x), cote2(r)), P.y, P.z + r); o.rotation.set(0, Math.PI, 0); return false; }
    if (h.rev === 2) { h.rev = 3; h.play('Sitting_Enter', 0.25); } var k = Math.min(1, (t - T1) / 1.3); o.position.set(P.x + sx * 0.13 * (1 - k), P.y, P.z); o.rotation.set(0, Math.PI, 0); if (k < 1) return false; h.rev = 0; h.parti = 0; h.__crewMode = null; return true; }
  function crewMotion(h, now){
    var failed = typeof crashed !== 'undefined' && !!crashed;
    var mode = failed ? 'crash' : S.onGround ? 'ground' : 'flight';
    if (h.__crewMode !== mode) {
      var before = h.__crewMode;
      h.__crewMode = mode;
      h.mixer.timeScale = 1;
      h.obj.rotation.x = h.obj.rotation.z = 0;
      if (failed) {
        h.play('Sitting_Idle_Loop', 0); h.mixer.update(0);
        h.mixer.timeScale = 0; h.obj.rotation.x = -0.18;
      } else { h.play('Sitting_Idle_Loop', before === 'crash' ? 0 : 0.25); }
    }
    if (failed) return; // aucune boucle de gestes ordinaires pendant le débriefing
    if (mode === 'flight') {
      // Attitude de l'avion, dans son repère : déplacement borné, sans extrapolation de forces humaines.
      var roll = Number.isFinite(S.ph) ? S.ph : 0, pitch = Number.isFinite(S.th) ? S.th : 0;
      h.obj.rotation.z = Math.max(-0.09, Math.min(0.09, -roll * 0.12));
      h.obj.rotation.x = Math.max(-0.06, Math.min(0.06, -pitch * 0.12));
    }
  }
  function anchorCrew(h,P){
    h.obj.rotation.y=Math.PI; h.obj.position.set(P[0], P[1]-.45, P[2]-.42);
    h.mixer.update(0); h.obj.updateMatrixWorld(true);
    var pelvis=null;h.obj.traverse(function(o){if(!pelvis&&o.isBone&&/^(pelvis|hips)$/i.test(o.name))pelvis=o;});
    if(!pelvis)return; CREW.g.updateMatrixWorld(true);
    var at=CREW.g.worldToLocal(pelvis.getWorldPosition(new T.Vector3()));
    var shift=(ACK==='rafale'?new T.Vector3(0,P[2]<-3?.27:.33,P[2]<-3?-3.26:-1.76):new T.Vector3(P[0],P[1]+.10,P[2])).sub(at);   /* Rafale : au fond du siège éjectable (rafale3d.ts), et non devant */
    if(Number.isFinite(shift.length())&&shift.length()<1.2){h.obj.position.add(shift);h.obj.updateMatrixWorld(true);h.obj.userData.psSeatAnchor=true;}
  }
  function crewArt(){
    var HU = window.__PS_HUMAN__; if (!HU || !CREW.g || !CREW.pos) return;
    if (!HU.ready()) { if (CREW.g.visible) HU.load(); return; }
    var pv = window.__PS_PROFIL__ ? __PS_PROFIL__.v : 0; if (CREW.art && CREW.art.pv !== pv) { ['cap', 'fo'].forEach(function(r){ var h = CREW.art[r]; if (h) { if (h.obj.parent) h.obj.parent.remove(h.obj); HU.drop(h); } }); CREW.art = null; }
    /* 29/12/2026 : pilote de renfort assis à la place de celui qui se repose (autre personne, même siège) */ var so = CREW.sorti || {}, ren = ['cap', 'fo'].filter(function(r){ return so[r] && so[r].renfort && performance.now() - so[r].t > 9000 && !(so[r].retour && performance.now() - so[r].retour > 7500); }).join(), avant = CREW.art && (CREW.art.ren || '');
    ['cap', 'fo'].forEach(function(r){ var q = so[r]; if (q && q.retour && performance.now() - q.retour > (q.renfort ? 8500 : 0)) delete so[r]; }); if (CREW.art && (CREW.art.ren || '') !== ren) { ['cap', 'fo'].forEach(function(r){ var h = CREW.art[r]; if (h) { if (h.obj.parent) h.obj.parent.remove(h.obj); HU.drop(h); } }); CREW.art = null; }
    if (CREW.art && CREW.art.k === CREW.k) { var now = performance.now(); ['cap', 'fo'].forEach(function(r){ var h = CREW.art[r]; if (h && so[r] && so[r].retour && so[r].renfort && ren.indexOf(r) >= 0) partir(h, now - so[r].retour); else if (h && so[r] && !so[r].retour && !(ren.indexOf(r) >= 0)) partir(h, now - so[r].t); else if (h) { if (h.parti && !h.rev) { h.rev = 1; h.p1 = h.p0.clone(); h.revT = now; } if (h.rev) { if (!revenir(h, now - h.revT)) return; crewMotion(h, now); anchorCrew(h, CREW.pos[r]); } crewMotion(h, now); } }); return; }
    var art = { k: CREW.k, pv: pv, ren: ren };
    [['cap', CREW.sex.cdb, 0.37], ['fo', CREW.sex.opl, 0.61]].forEach(function(r){ var P = CREW.pos[r[0]]; if (!P) return;
      var RA = ACK === 'rafale', opt = { sex: r[1], crew: true, pilot: true, seed: ren.indexOf(r[0]) >= 0 ? 0.86 : r[2], rank: ren.indexOf(r[0]) >= 0 ? 3 : r[0] === 'cap' ? 4 : 3, eleve: !!(window.__PS_PROFIL__ && __PS_PROFIL__.est(r[0])) }; if (RA) Object.assign(opt, { crew: false, pilot: false, rank: 0, top: 0x4a5138, pants: 0x4a5138, shoes: 0x14120f, hairStyle: 'buzzed' });   /* combinaison de vol, pas la chemise de ligne */ var h = HU.make(opt); if (!h) return;
      CREW.g.add(h.obj); crewMotion(h, performance.now()); anchorCrew(h,P); art[r[0]] = h; if (avant != null && avant !== ren && (avant + ren).indexOf(r[0]) >= 0) { h.rev = 1; h.p1 = h.obj.position.clone(); h.revT = performance.now(); h.obj.visible = false; }   // assis dans le siège (et non derrière le dossier)
      try { RA ? chasse(h) : kit(h, r[0] === 'cap' ? 4 : 3); } catch (e) {} });
    if (art.cap || art.fo) { CREW.art = art; EX.parVit = null; if (EX.wins && EX.wins.length && view === 'ext') interieurParVitres(true); }   /* tout de suite : sinon les jambes se voyaient à travers le ventre des petits appareils pendant une demi-seconde */
  }

  /* casque-micro et galons (4 pour le commandant, 3 pour le copilote), accrochés aux os du personnage */
  var stripeTex = {};
  function stripes(n){ if (stripeTex[n]) return stripeTex[n]; var c = document.createElement('canvas'); c.width = 64; c.height = 32; var g = c.getContext('2d');
    g.fillStyle = '#1b1916'; g.fillRect(0, 0, 64, 32); g.fillStyle = '#d4af37'; for (var i = 0; i < n; i++) g.fillRect(6 + i * (52 / n), 3, 52 / n - 5, 26);
    return (stripeTex[n] = new T.CanvasTexture(c)); }
  function bone(h, name){ var b = null; h.obj.traverse(function(o){ if (!b && o.isBone && o.name === name) b = o; }); return b; }
  function attach(b, mesh, off){ if (!b) return; b.updateMatrixWorld(true); var s = new T.Vector3(); b.getWorldScale(s); var k = 1 / (s.x || 1);
    var g = new T.Group(); g.scale.setScalar(k); g.add(mesh); if (off) mesh.position.copy(off); b.add(g); }
  /* tenue de pilote de chasse : casque gris, visière relevable sombre, masque à oxygène et son tuyau, gilet et harnais. Formes génériques [ESTIMÉ]. */
  function chasse(h){ var R = h.obj.userData.teteRepos, hd = bone(h, 'Head'), g = new T.Group(); if (!R || !hd) return; function S(c, o){ return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, side: T.DoubleSide }, o || {})); } var cq = S(0x8b9296), nr = S(0x17191b, { roughness: 0.7 }), vi = S(0x1a1712, { metalness: 0.85, roughness: 0.08 });
    function add(geo, m, x, y, z, sx, sy, sz, rx){ var o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); o.rotation.x = rx || 0; g.add(o); return o; }
    add(new T.SphereGeometry(0.142, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.60), cq, 0, 0.085, -0.012, 0.95, 1.03, 1.10, -0.16); add(new T.SphereGeometry(0.146, 28, 12, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.30, Math.PI * 0.27), vi, 0, 0.080, 0.002, 0.96, 1.02, 1.12);
    [-1, 1].forEach(function(s){ add(new T.SphereGeometry(0.052, 18, 12), cq, s * 0.108, 0.035, -0.012, 0.55, 1.1, 1.05); }); add(new T.SphereGeometry(0.052, 20, 14), nr, 0, -0.022, 0.108, 0.92, 1.0, 0.92); add(new T.CylinderGeometry(0.019, 0.019, 0.03, 14), nr, 0, -0.045, 0.155, 1, 1, 1, 1.2);
    var tu = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, -0.055, 0.155], [0.02, -0.13, 0.165], [0.06, -0.22, 0.135], [0.09, -0.32, 0.12]].map(function(q){ return new T.Vector3(q[0], q[1], q[2]); })), 26, 0.0135, 10), nr); g.add(tu); g.position.copy(R.p); g.quaternion.copy(R.q); g.scale.setScalar(R.k); hd.add(g); (h.obj.userData.cheveux || []).forEach(function(o){ o.visible = false; });
    var sp = bone(h, 'spine_03'); if (sp && window.__PS_APPEAR__ && h.obj.userData.bust === undefined) { h.obj.userData.chasse = 1; } if (h.mat && h.mat.userData.uCoat) h.mat.userData.uCoat.value = 0.25; }
  function kit(h, n){
    var hd = bone(h, 'Head'); if (hd) { var M = new T.MeshLambertMaterial({ color: 0x1b1d22 }), hs = new T.Group();
      var band = new T.Mesh(new T.TorusGeometry(0.105, 0.009, 6, 18, Math.PI), M); band.position.y = 0.11; hs.add(band);
      [-1, 1].forEach(function(sd){ var cup = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.03, 14), M); cup.rotation.z = Math.PI / 2; cup.position.set(sd * 0.1, 0.1, 0); hs.add(cup); });
      var boom = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.13, 6), M); boom.rotation.x = Math.PI / 2; boom.rotation.z = 0.5; boom.position.set(-0.08, 0.05, 0.07); hs.add(boom);
      attach(hd, hs, new T.Vector3(0, 0, 0)); }
    if (!(h.obj.userData.uniform && h.obj.userData.uniform.pilot)) ['upperarm_l', 'upperarm_r'].forEach(function(nm){ var b = bone(h, nm); if (!b) return;
      var ep = new T.Mesh(new T.BoxGeometry(0.05, 0.012, 0.11), new T.MeshLambertMaterial({ map: stripes(n) })); attach(b, ep, new T.Vector3(0, 0.03, 0)); });
  }
  var LIVE = { on: [], pool: [], zero: new T.Matrix4().makeScale(0, 0, 0), bgTex: null, lastSel: 0 };
  /* 25/12/2026 11:32 (« de l'extérieur vers l'intérieur on doit voir les personnages bouger de manière cohérente ») : les personnes DEBOUT dans la cabine
     (embarquement, voisins qui se lèvent, toilettes, service) se voient aussi à travers les hublots, au même rang, avec le même geste et la même allure. */
  var DEB = { L: [], pts: null, t: 0 };
  function versDehors(z){ var P = DEB.pts; if (!P || P.length < 2) return null; if (z <= P[0][0]) return P[0][1] + (z - P[0][0]); for (var i = 1; i < P.length; i++) if (z <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (z - P[i - 1][0]) / Math.max(0.01, P[i][0] - P[i - 1][0]); return P[P.length - 1][1] + (z - P[P.length - 1][0]); }
  function deboutClear(){ DEB.L.forEach(function(a){ if (a.h.obj.parent) a.h.obj.parent.remove(a.h.obj); try { __PS_HUMAN__.drop(a.h); } catch (e) {} }); DEB.L = []; }
  function debout(slots, HU, now){ var BD = window.__PS_BOARDING__, VB = window.__PS_VIE__ || window.__PS_VB__, W = ((BD && BD.W) || []).concat((VB && VB.W) || []).filter(function(w){ return w.h && w.ph !== 'dedans' && !(w.h.obj && w.h.obj.visible === false); });
    if (now - DEB.t > 1500) { DEB.t = now; var m = new Map(), CB = window.__PS_CAB2__; if (CB && CB.seats) { var zs = {}; CB.seats.seats.forEach(function(q){ if (q.cls !== 'CREW') zs[q.z.toFixed(2)] = q.z; }); var A1 = Object.keys(zs).map(function(q){ return zs[q]; }).sort(function(a, b){ return a - b; }), S1 = slots.filter(function(q){ return q.side === slots[0].side; }).map(function(q){ return q.z; }).sort(function(a, b){ return a - b; }); DEB.pts = A1.length > 1 && S1.length > 1 ? [[A1[0], S1[0]], [A1[A1.length - 1], S1[S1.length - 1]]] : null; } }
    if (!W.length || !DEB.pts) { if (DEB.L.length) deboutClear(); return; } var par = slots[0].par, cz = par.worldToLocal(camera.position.clone()).z, K = HU.LOWMEM ? 3 : 6;
    var best = W.map(function(w){ return { w: w, z: versDehors(w.z) }; }).sort(function(a, b){ return Math.abs(a.z - cz) - Math.abs(b.z - cz); }).slice(0, K);
    DEB.L = DEB.L.filter(function(a){ if (best.some(function(b){ return b.w === a.w; })) return true; if (a.h.obj.parent) a.h.obj.parent.remove(a.h.obj); HU.drop(a.h); return false; });
    best.forEach(function(b){ var a = DEB.L.filter(function(q){ return q.w === b.w; })[0], u = b.w.h; if (!a) { var h = HU.make({ sex: u.sexe === 'f' ? 'f' : 'm', seed: u.seed != null ? u.seed : 0.5 }); if (!h) return; a = { w: b.w, h: h, c: '' }; h.obj.userData.dehors = 1; par.add(h.obj); DEB.L.push(a); }
      var c = u.clip || 'Idle_Loop'; if (a.c !== c) { a.h.play(c, 0.2); a.c = c; } a.h.cote = u.cote || null; a.h.obj.position.set(b.w.x * 0.92, slots[0].y - 1.05, b.z); a.h.obj.rotation.y = b.w.yaw || 0; }); }
  window.__PS_DEBOUT__ = DEB;
  function liveClear(){ deboutClear(); var HU = window.__PS_HUMAN__; LIVE.on.forEach(function(a){ release(a, HU); }); LIVE.on = []; }
  function release(a, HU){ try { a.s.cm.setMatrixAt(a.s.j, a.s.m); a.s.cm.instanceMatrix.needsUpdate = true; } catch (e) {}
    if (a.h) { if (a.h.obj.parent) a.h.obj.parent.remove(a.h.obj); if (HU) HU.drop(a.h); } if (a.bg && a.bg.parent) a.bg.parent.remove(a.bg); }
  // Associer chaque siège de hublot au manifeste réel, au plus une fois par côté.
  // Les maillages intérieur/extérieur restent distincts : la correspondance longitudinale est normalisée.
  function windowPassengers(slots){ var CB = window.__PS_CAB2__, map = new Map(); if (!CB) return map;
    if (!CB.seats || CB.seats.k !== ACK) { try { CABIN.build(ACK); } catch(e) {} }
    if (!CB.seats || CB.seats.k !== ACK || !CB.list) return map;
    var sig = ACK + '|' + (window.PAXOF ? PAXOF(ACK) : ''); if (sig !== CB.sig && CB.rebuild) { CB.rebuild(); CB.sig = sig; }
    [-1,1].forEach(function(side){ var W = slots.filter(function(s){return s.side === side;}).sort(function(a,b){return a.z-b.z;}); if (!W.length) return;
      var all = CB.seats.seats.filter(function(p){return p.id && Math.sign(p.x) === side;}); if (!all.length) return;
      var rows = new Map(); all.forEach(function(s){var z=Math.round(s.z*100); if (!rows.has(z)||Math.abs(rows.get(z).x)<Math.abs(s.x)) rows.set(z,s);});
      var R = Array.from(rows.values()).sort(function(a,b){return a.z-b.z;});
      var by = new Map(CB.list.map(function(p){return [p.id,p];})); var used = new Set();
      R.forEach(function(r,i){ var p = by.get(r.id); if (!p || (window.__PS_BOARDING__ && __PS_BOARDING__.hidden(p.id))) return;
        var u = R.length > 1 ? i / (R.length-1) : 0.5, j = Math.round(u*(W.length-1)); var slot = W[j]; if (!used.has(slot)) { used.add(slot); map.set(slot,p); } });
    }); return map; }
  function liveTick(want, d){
    var HU = window.__PS_HUMAN__, slots = EX.slots || [];
    if (!want || !HU || !slots.length || d > 60) { if (LIVE.on.length) liveClear(); return; }
    if (!HU.ready()) { HU.load(); return; }
    var now = performance.now();
    LIVE.on.forEach(function(a){ if (a.h && now > a.h.__next) cycle(a.h, now); }); debout(slots, HU, now);
    if (now - LIVE.lastSel < 700) return; LIVE.lastSel = now;
    var K = HU.LOWMEM ? 6 : 12, cp = new T.Vector3(), lp = new T.Vector3();
    var par0 = slots[0].par; par0.updateMatrixWorld(true); cp.copy(camera.position); par0.worldToLocal(cp);
    var assigned = windowPassengers(slots); var best = slots.filter(function(s){ return assigned.has(s); }).sort(function(a, b){ return lp.set(a.x, a.y, a.z).distanceToSquared(cp) - lp.set(b.x, b.y, b.z).distanceToSquared(cp); }).slice(0, K);
    var keep = []; LIVE.on.forEach(function(a){ if (best.indexOf(a.s) >= 0 && assigned.get(a.s).id === a.h.obj.userData.seat && assigned.get(a.s).n === a.h.obj.userData.nom) keep.push(a); else release(a, HU); }); LIVE.on = keep;
    if (!LIVE.bgTex) LIVE.bgTex = SEATS[0];
    best.forEach(function(s, i){ if (LIVE.on.some(function(a){ return a.s === s; })) return;
      var p = assigned.get(s), hash = 7, str = p.n + '|' + p.id; for (var k = 0; k < str.length; k++) hash = (hash * 31 + str.charCodeAt(k)) % 100003; var seed = hash / 100003;
      var h = HU.make({ sex: /f$/.test(p.k) ? 'f' : 'm', child: p.k.charAt(0) === 'c', seed: seed }); if (!h) return;
      h.play('Sitting_Idle_Loop', 0); var CB = window.__PS_CAB2__; if (!CB.seatAnchor(h, {s:{x:s.x-s.side*0.55,z:s.z}}, {floor:s.y-1.05})) { HU.drop(h); return; }
      h.obj.userData.seat = p.id; h.obj.userData.nom = p.n; s.par.add(h.obj); cycle(h, now - seed * 6000);
      var bg = new T.Mesh(new T.PlaneGeometry(s.sz * 4.5, s.sz * 3.5), new T.MeshBasicMaterial({ map: LIVE.bgTex, side: T.DoubleSide, color: 0x7d848b }));
      bg.rotation.y = s.side * Math.PI / 2; bg.position.set(s.x - s.side * (Math.abs(s.x) < 1.5 ? Math.abs(s.x) : 2.6), s.y - 0.1, s.z);   /* 27/12/2026 : petits fuselages, le fond s'arrête à l'axe (il ressortait de l'autre côté) */ s.par.add(bg);
      s.cm.setMatrixAt(s.j, LIVE.zero); s.cm.instanceMatrix.needsUpdate = true;
      LIVE.on.push({ s: s, h: h, bg: bg }); });
  }
  /* ---------- chaque image ---------- */
  var _pc = placeCamera;
  placeCamera = function(){ _pc.apply(this, arguments); hubTick(); };
  /* 25/12/2026 : vus de dehors, les pilotes n'étaient pas encore montés mais déjà assis au poste (en double avec ceux de la passerelle) */
  function aBord(){ try { if (!S.onGround || (S.eng && S.eng.some(Boolean))) return true;   /* en vol ou moteurs en marche : il y a forcément des pilotes */ if (!GD.on || !GD.steps) return true; var ic = -1; GD.steps.forEach(function(s, i){ if (s.emb === 'crew') ic = i; }); if (ic < 0 || GD.i > ic) return true; return !!(window.__PS_EMB__ && __PS_EMB__.E.done.crew && !__PS_EMB__.E.run); } catch (e) { return true; } }
  function hubTick(){
    try {
      if (typeof window.__PS_CAMHOOK__ === 'function') window.__PS_CAMHOOK__();   // captures et tests : caméra imposée (aucun effet sinon)
      var v = view, inFlight = typeof MI !== 'undefined' && MI;
      prepCabin(); prepModel(); prepCrew();
      var ext = v === 'ext', d = camera.position.length();
      bar.style.display = ext && inFlight && document.getElementById('menu').hidden ? 'flex' : 'none';
      /* zoom extérieur */
      if (ext && FOCUS) { var fp = focusPoint(); if (fp) { var tgt = fp[0].clone().applyQuaternion(qAtt); if (ACK === 'rafale' && MODEL) tgt.add(MODEL.position);
          var dir = fp[1].clone().normalize().applyAxisAngle(new T.Vector3(0, 1, 0), -LK.yaw); dir.y += LK.pitch * 0.8; dir.normalize();
          var want = dir.multiplyScalar(fp[2] * LK.zoom).applyQuaternion(qAtt).add(tgt);
          if (!fcur) fcur = camera.position.clone(); fcur.lerp(want, 0.12); camera.position.copy(fcur); fx.lerp(tgt, 0.2); camera.lookAt(fx); d = 0; } }
      else fx.set(0, A.yOff || 0, 0);
      /* intérieur visible de dehors quand on est près (≤ 90 m) */
      var near = ext && d < Math.max(90, ((A.ext && A.ext.len) || 30) * 3.2);   /* 21/12 : vitres du poste transparentes dans la vue extérieure par défaut (≈ 2,6 longueurs d'avion), gros porteurs compris */
      CAB.wins.forEach(function(o){ o.visible = v === 'cab'; });
      CAB.overs.forEach(function(o){ o.visible = v === 'cab'; });
      if (ACK === 'rafale' && window.CK3D) { CK3D.G.visible = false; fitPoste(); } // jamais de poste civil superposé au chasseur
      if ((near || v === 'ck') && ACK !== 'rafale' && window.CK3D) {
        if (near) { try { if (!CK3D.G.children.length || (FITSTATE.key && FITSTATE.key !== ACK)) CK3D.build(ACK); } catch (er) {} CK3D.G.visible = true; }
        if (CK3D.G.visible) { neutralOrigin(CK3D.G,near); fitPoste(); }
      } else if (v === 'cab') CAB.walls.forEach(function(w){ tested(w.material, true); });
      EX.planes.forEach(function(o){ o.visible = near; }); EX.wins.forEach(function(o){ o.visible = near; }); EX.glass.forEach(function(o){ o.visible = ext; });
      EX.dark.forEach(function(o){ o.visible = !near; }); EX.cards.forEach(function(o){ o.visible = near; });
      EX.fus.forEach(function(o){ tested(o.material, near); });
      try { var pv = near && v !== 'ck' && v !== 'cab' && v !== 'walk' && EX.wins.length > 0;   /* 27/12/2026 (auteur : « on doit voir les personnages pilotant l'aéronef ») : CAUSE RACINE. L'intérieur n'est dessiné qu'à travers les vitres déclarées ; sans vitre déclarée (verrière du Rafale, bulles transparentes), les pilotes étaient effacés à chaque image */ if (pv !== EX.parVit || (pv && (++EX.pvT || (EX.pvT = 1)) % 30 === 0)) { EX.parVit = pv; interieurParVitres(pv); } } catch (er) {}
      if (EX.nearCol !== near) { EX.nearCol = near; (EX.cols || []).forEach(function(c){ c.g.setAttribute('color', near ? c.near : c.far); }); }
      /* équipage du poste */
      if (CREW.g) { var dehors = ext || v === 'walk'; CREW.g.visible = ((dehors && aBord()) || (v === 'ck' && ACK !== 'rafale')) && !!inFlight && !(window.__PS_SORTIE__ && __PS_SORTIE__.equipage);
        /* GRA-3D-02 / OBS-01 (20/12/2026) : après un accident, les pilotes restaient assis en l'air. Cause : le groupe de l'équipage, enfant de la scène,
           recopiait l'orientation de l'avion AVANT que l'épave soit couchée (alertes3d.ts, MODEL.rotateZ à chaque image) ; l'épave basculait, pas eux.
           Désormais, dès l'accident, l'équipage devient enfant de l'appareil (mêmes cotes que neutralOrigin, exprimées dans le repère de l'avion) :
           il suit l'épave, sur son siège, sans flotter ni sortir de la structure. Au redémarrage du vol, il revient dans la scène. */
        var failed = typeof crashed !== 'undefined' && !!crashed;
        if (failed && MODEL) { if (CREW.g.parent !== MODEL) MODEL.add(CREW.g); var sc = MODEL.scale.x || 1; CREW.g.quaternion.identity(); CREW.g.scale.setScalar(1 / sc);
          CREW.g.position.set(0, ACK !== 'rafale' ? -A.yOff / sc : 0, 0); CREW.g.visible = dehors || v === 'ck'; }
        else { if (CREW.g.parent !== scene) { scene.add(CREW.g); CREW.g.scale.setScalar(1); } neutralOrigin(CREW.g,dehors); }
        OCC.etat = failed ? { phase: 'après accident', lieu: 'dans l\'appareil, sur leur siège', ceinture: 'attachée', medical: 'indéterminé', evacuation: 'en attente des secours' } : { phase: S.onGround ? 'au sol' : 'en vol', lieu: 'poste de pilotage', ceinture: 'attachée', medical: 'non évalué' };
        crewArt(); var ca = CREW.art;
        if (CREW.cap) CREW.cap.visible = !(ca && ca.cap) && v !== 'ck' && !failed; if (CREW.fo) CREW.fo.visible = !(ca && ca.fo) && !failed;
        if (ca) { if (ca.cap) ca.cap.obj.visible = v !== 'walk' || !S.onGround;   /* visite à pied : le commandant, c'est toi, dehors */   /* 26/12/2026 : plus de siège vide ; vu par ses yeux, seule la tête est repliée (place.ts) */ if (ca.fo) ca.fo.obj.visible = !(window.__PS_SORTIE__ && __PS_SORTIE__.fo); } }
      /* passagers vivants derrière les hublots les plus proches de la caméra */
      liveTick(near && !!inFlight, d);
    } catch (e) { if (!window.__PS_HUBERR__) { window.__PS_HUBERR__ = String(e); console.warn('hublots', e); } }
  }
  var OCC = window.__PS_OCC__ = { etat: null, note: 'État des occupants [SIMULÉ] : aucune déduction médicale à partir de l\'énergie de l\'impact ; « indéterminé » tant qu\'aucune donnée ne le permet.' };
  window.__PS_HUB__ = { CAB: CAB, EX: function(){ return EX; }, tick: hubTick, live: LIVE, crew: CREW, focus: function(z){ FOCUS = z; fcur = null; try { LK.ty = 0; LK.tp = 0; LK.tz = 1; } catch (er) {} } };
})();`;

export function installHublotsExt(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!d || !w || !w.CABIN || !w.THREE || !w.__PS_PERSON__) return false;
  if (w.__PS_HUB__) return true;
  const s = d.createElement('script');
  s.textContent = EXT;
  d.body.appendChild(s);
  return !!w.__PS_HUB__;
}
