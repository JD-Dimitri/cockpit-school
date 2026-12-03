/**
 * CAB2 (demandes de l'auteur du 26/11/2026 13:05 et 13:06) :
 *  1. Passagers dans la vue « Cabine » selon la liste nominative du manifeste (NOM Prénom · siège) : homme, femme ou enfant.
 *     Règle, dans l'ordre : titre ou catégorie écrit dans la ligne (MR, M., MRS, MS, MME, MLLE → adulte ; MSTR, MISS, CHD, INF,
 *     « enfant », « bébé » → enfant), puis prénom usuel (liste ci-dessous), sinon silhouette neutre (on ne devine pas).
 *     Silhouettes simples générées par le simulateur, sans visage ni personne réelle ; couleurs de vêtements variées.
 *  2. Toute la longueur de l'appareil est parcourable : de la cloison du poste jusqu'à l'office arrière. Boutons « ‹ Avant » et
 *     « Arrière › » (un clic = un rang, appui maintenu = déplacement continu), « ⟲ » pour se retourner, repère de position
 *     (office avant, rang 12, issue d'aile…). Toucher le haut ou le bas de la vue avance ou recule aussi d'un rang.
 */
export const CABINE_EXT = String.raw`(function(){
if (window.__PS_CAB2__ || !window.CABIN || typeof THREE === 'undefined') return;
var CB = window.__PS_CAB2__ = { people: null, sig: '' };
var F = 'Ana Emma Chloé Léa Manon Camille? Sarah Inès Jade Louise Lina Zoé Alice Lola Mila Rose Nina Yasmine Aïcha Sofia Olga Fatou Priya Mei Julie Claire Marie Anne Sophie Isabelle Linh? Sacha? Laura Lucie Juliette Clara Eva Anaïs Pauline Nathalie Sandrine Céline Aurélie Émilie Elodie Valérie Christine Catherine Martine Françoise Monique Nicole Sylvie Patricia Fatima Khadija Amina Mariam Salma Leila Nour Hanna Maria Elena Carmen Lucia Giulia Anna Olivia Mia Charlotte Amelia Grace Chen Yuki Aiko Ines Lea Chloe Zoe Aicha Emilie Elodie'.split(' ');
var M = 'Paul Jan Lucas Hugo Louis Nathan Jules Gabriel Arthur Adam Raphaël Mathis Noah Ethan Tom Théo Malik Karim Kenji Marco Pedro Mamadou Ravi David Pierre Jean Michel Nicolas Thomas Marc Léo Liam Sami Yanis Rayan Mohamed Ahmed Ali Omar Youssef Ibrahim Moussa Antoine Julien Maxime Alexandre Baptiste Romain Guillaume Kevin Florian Vincent Laurent Philippe Patrick Alain Bernard Daniel François Jacques Christophe Stéphane Frédéric Olivier Sébastien Eric Luis Carlos Diego Juan José Luca Matteo Giovanni John James William Oliver Jack Harry George Wei Hiroshi Raphael Theo Leo Andre Francois'.split(' ');
var G = {}; F.forEach(function(n){ if (n) G[n.replace('?', '').toLowerCase()] = /\?$/.test(n) ? 'n' : 'f'; }); M.forEach(function(n){ if (n) G[n.toLowerCase()] = 'm'; });
['camille','sacha','linh','dominique','claude','alex','charlie','andrea','eden','sasha','noa'].forEach(function(n){ G[n] = 'n'; });
function kind(name){
  var t = ' ' + String(name || '').replace(/[().,]/g, ' ') + ' ', u = t.toUpperCase();
  if (/\s(CHD|INF|MSTR|ENFANT|BÉBÉ|BEBE|BB)\s/.test(u)) return /\s(MISS|FILLE)\s/.test(u) ? 'cf' : (/\sMSTR\s|\sGARÇON\s/.test(u) ? 'cm' : 'cn');
  if (/\sMISS\s/.test(u)) return 'cf';
  if (/\s(MR|M|MONSIEUR)\s/.test(u)) return 'm';
  if (/\s(MRS|MS|MME|MLLE|MADAME)\s/.test(u)) return 'f';
  var words = String(name || '').trim().split(/\s+/).filter(function(w){ return w && w !== w.toUpperCase(); });   // le NOM est en capitales, le prénom non
  for (var i = 0; i < words.length; i++){ var g = G[words[i].toLowerCase()]; if (g) return g; }
  return 'n';
}
CB.kind = kind;
function paxList(){ var k = ACK, txt = '';
  try { txt = window.PAXOF ? PAXOF(k) : ''; } catch (e) {}
  return String(txt || '').split('\n').map(function(l){ return l.trim(); }).filter(Boolean).map(function(l){ var p = l.split(/\s*[·|;]\s*/); return { n:p[0], s:(p[1] || '').toUpperCase().replace(/\s/g, '') }; }); }

/* ---------- silhouettes (instances) ---------- */
var SH = [0.82, 0.82, 1.0, 0.55, 0.92, 0.92];
function mats(){ return SH.map(function(f){ return new THREE.MeshBasicMaterial({ color:new THREE.Color(f, f, f) }); }); }
var CLOTH = [0x2f5d8a, 0x8a2f3d, 0x3d7a4a, 0x6b4f9a, 0x444b55, 0xb5843a, 0x1f2a36, 0x9a5b2f, 0x2b7a78, 0x7a2b5c, 0xc9ccd1, 0x5b6b2f];
var SKIN = [0xf1c9a5, 0xe0ac84, 0xc68863, 0x8d5a3b, 0x5c3a24, 0xf5d7bd];
var HAIR = [0x1c1714, 0x3a2a1e, 0x6b4a2b, 0xb08a52, 0x8e8e8e, 0x2a1d14];
/* Silhouettes réalistes (03/12/2026, « apparences réalistes des passagers et de l'équipage ») : formes arrondies (buste,
   épaules, cou, tête ovale, yeux, cheveux en calotte ou longs, deux bras, deux jambes, mains, chaussures), éclairées par la
   lumière de la scène ; teintes de peau, de cheveux et de vêtements variées. Équipage : uniforme bleu marine, foulard rouge.
   PERSON(list, g) : list = [{x, y (assise), z, k ('m','f','cm','cf','cn','n'), pose ('assis'|'debout'), dir (+1 regarde vers
   l'arrière), cl (vêtement), crew}], instanciation groupée (une seule passe de dessin par partie du corps). */
function PERSON(list, g){
  var N = list.length, G = new THREE.Group();
  if (!N) return G;
  var MAT = function(){ return new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x262626 }); };
  var geo = {
    cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12), cylT: new THREE.CylinderGeometry(0.5, 0.42, 1, 14),
    sph: new THREE.SphereGeometry(0.5, 16, 12), cap: new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), box: new THREE.BoxGeometry(1, 1, 1)
  };
  var parts = {}, cnt = { torso:1, shoulder:1, neck:1, head:1, eye:2, hair:1, hairL:1, scarf:1, thigh:2, shin:2, shoe:2, uarm:2, farm:2, hand:2 };
  var G2 = { torso:'cylT', shoulder:'sph', neck:'cyl', head:'sph', eye:'sph', hair:'cap', hairL:'sph', scarf:'box', thigh:'cyl', shin:'cyl', shoe:'box', uarm:'cyl', farm:'cyl', hand:'sph' };
  Object.keys(cnt).forEach(function(k){ var m = new THREE.InstancedMesh(geo[G2[k]], MAT(), N * cnt[k]); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * cnt[k] * 3), 3); m.frustumCulled = false; parts[k] = m; G.add(m); });
  var mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sv = new THREE.Vector3(), c = new THREE.Color(), idx = {};
  Object.keys(cnt).forEach(function(k){ idx[k] = 0; });
  function put(k, x, y, z, sx, sy, sz, col, rx, ry, rz){ e.set(rx || 0, ry || 0, rz || 0); q.setFromEuler(e); v.set(x, y, z); sv.set(sx, sy, sz); mx.compose(v, q, sv); var i = idx[k]++; parts[k].setMatrixAt(i, mx); c.setHex(col); parts[k].setColorAt(i, c); }
  function hide(k){ put(k, 0, -999, 0, 0.0001, 0.0001, 0.0001, 0); }
  var seed = 9871, rnd = function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  list.forEach(function(p){
    var child = (p.k || 'm').charAt(0) === 'c', fem = p.k === 'f' || p.k === 'cf', sc = child ? 0.7 : (fem ? 0.95 : 1), d = p.dir || -1;   // d = −1 : regarde vers l'avant (−z)
    var sk = p.skin || SKIN[Math.floor(rnd() * SKIN.length)], hr = p.hairc || HAIR[Math.floor(rnd() * HAIR.length)], cl = p.cl || CLOTH[Math.floor(rnd() * CLOTH.length)];
    var pant = p.crew ? 0x1b2a49 : [0x2b3440, 0x23262b, 0x3b4a5e, 0x54483a][Math.floor(rnd() * 4)], shoe = 0x15171a, sh = (fem ? 0.36 : 0.42) * sc, x = p.x, z = p.z;
    var stand = p.pose === 'debout', yh = stand ? p.y + 0.86 * sc : p.y;    // y = hauteur de l'assise (ou du sol pour « debout »)
    // buste, épaules, cou, tête
    put('torso', x, yh + 0.3 * sc, z, sh, 0.56 * sc, 0.24 * sc, cl);
    put('shoulder', x, yh + 0.55 * sc, z, sh * 1.05, 0.12 * sc, 0.24 * sc, cl);
    put('neck', x, yh + 0.65 * sc, z, 0.09 * sc, 0.1 * sc, 0.09 * sc, sk);
    var hy = yh + 0.79 * sc;
    put('head', x, hy, z, 0.18 * sc, 0.235 * sc, 0.2 * sc, sk);
    put('eye', x - 0.04 * sc, hy + 0.02 * sc, z + d * 0.093 * sc, 0.028 * sc, 0.018 * sc, 0.012 * sc, 0x1a1410);
    put('eye', x + 0.04 * sc, hy + 0.02 * sc, z + d * 0.093 * sc, 0.028 * sc, 0.018 * sc, 0.012 * sc, 0x1a1410);
    if (p.k === 'n' || p.k === 'cn') put('hair', x, hy + 0.035 * sc, z - d * 0.01, 0.205 * sc, 0.2 * sc, 0.215 * sc, 0x8a8f96);          // bonnet gris (silhouette neutre)
    else put('hair', x, hy + 0.025 * sc, z - d * 0.012, 0.195 * sc, 0.21 * sc, 0.212 * sc, hr, d < 0 ? 0.18 : -0.18);
    if (fem) put('hairL', x, hy - 0.1 * sc, z - d * 0.07 * sc, 0.2 * sc, 0.34 * sc, 0.1 * sc, hr); else hide('hairL');
    if (p.crew) put('scarf', x, yh + 0.6 * sc, z + d * 0.11 * sc, 0.1 * sc, 0.07 * sc, 0.03, 0xb3122e); else hide('scarf');
    // bras : le long du buste, avant-bras vers l'avant (accoudoirs) ou le long du corps (debout)
    [-1, 1].forEach(function(s){
      var ax = x + s * (sh / 2 + 0.035 * sc);
      put('uarm', ax, yh + 0.38 * sc, z, 0.075 * sc, 0.3 * sc, 0.075 * sc, cl);
      if (stand) { put('farm', ax, yh + 0.1 * sc, z, 0.065 * sc, 0.27 * sc, 0.065 * sc, cl); put('hand', ax, yh - 0.06 * sc, z, 0.07 * sc, 0.09 * sc, 0.06 * sc, sk); }
      else { put('farm', ax, yh + 0.22 * sc, z + d * 0.14 * sc, 0.065 * sc, 0.28 * sc, 0.065 * sc, cl, Math.PI / 2); put('hand', ax, yh + 0.22 * sc, z + d * 0.3 * sc, 0.07 * sc, 0.05 * sc, 0.09 * sc, sk); }
      var lx = x + s * sh * 0.24;
      if (stand) { put('thigh', lx, yh - 0.2 * sc, z, 0.13 * sc, 0.44 * sc, 0.13 * sc, pant); put('shin', lx, yh - 0.62 * sc, z, 0.1 * sc, 0.44 * sc, 0.1 * sc, pant);
        put('shoe', lx, p.y + 0.04, z + d * 0.05, 0.1 * sc, 0.07, 0.25 * sc, shoe); }
      else { put('thigh', lx, yh + 0.02 * sc, z + d * 0.2 * sc, 0.135 * sc, 0.42 * sc, 0.135 * sc, fem && !p.crew && rnd() < 0.3 ? cl : pant, Math.PI / 2);
        put('shin', lx, yh - 0.2 * sc, z + d * 0.4 * sc, 0.105 * sc, 0.42 * sc, 0.105 * sc, pant);
        put('shoe', lx, yh - 0.42 * sc, z + d * 0.46 * sc, 0.1 * sc, 0.07, 0.24 * sc, shoe); }
    });
  });
  Object.keys(parts).forEach(function(k){ var m = parts[k]; m.count = idx[k]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
  if (g) g.add(G);
  return G;
}
window.__PS_PERSON__ = PERSON;
function people(k, seats, floor, g){
  if (CB.people && CB.people.parent) CB.people.parent.remove(CB.people);
  var L = paxList(), by = {}; seats.forEach(function(s){ if (s.id) by[s.id] = s; });
  var list = L.filter(function(p){ return p.s && by[p.s]; }).map(function(p){ return { s:by[p.s], k:kind(p.n), n:p.n }; });
  CB.count = list.length; CB.stats = { m:0, f:0, c:0, n:0 };
  var pl = list.map(function(p){ var child = p.k.charAt(0) === 'c'; CB.stats[child ? 'c' : p.k === 'n' ? 'n' : p.k]++;
    return { x: p.s.x, y: floor + 0.5, z: p.s.z + 0.1, k: p.k, pose: 'assis', dir: -1 }; });
  // équipage de cabine : debout dans les offices avant et arrière, tourné vers la cabine
  try { var C = CABIN.cam && CABIN.cam(); if (C && C.w) { var off = C.w / 4;
    pl.push({ x: -off, y: floor, z: C.zmin + 0.25, k: 'f', pose: 'debout', dir: 1, crew: true, cl: 0x1b2a49, hairc: 0x2a1d14 });
    if (!(C.zmax - C.zmin < 4)) pl.push({ x: off, y: floor, z: C.zmax + 0.2, k: 'm', pose: 'debout', dir: -1, crew: true, cl: 0x1b2a49, hairc: 0x1c1714 }); } } catch (e) {}
  var P = PERSON(pl, g); P.name = 'passagers'; CB.people = P;
}
window.__CAB_ONBUILD__ = function(k, seats, floor, g){ try { people(k, seats, floor, g); CB.seats = { k:k, seats:seats, floor:floor, g:g }; CB.sig = k + '|' + (window.PAXOF ? PAXOF(k) : ''); } catch (e) { console.warn('passagers', e); } };
// le manifeste a changé (liste nominative, sièges) : on replace les passagers
setInterval(function(){ try { if (typeof view === 'undefined' || view !== 'cab' || !CB.seats || CB.seats.k !== ACK) return;
  var sig = ACK + '|' + (window.PAXOF ? PAXOF(ACK) : ''); if (sig !== CB.sig){ CB.sig = sig; people(CB.seats.k, CB.seats.seats, CB.seats.floor, CB.seats.g); } } catch (e) {} }, 2000);

/* ---------- 2. parcours de toute la longueur ---------- */
var css = document.createElement('style');
css.textContent = '#cabnav[hidden]{display:none!important}#cabnav .h2{display:flex;gap:6px}#cabnav .h2 button{width:auto;min-width:46px;padding:0 10px;font:700 14px "Barlow Condensed",sans-serif;letter-spacing:.04em}' +
  '#cabnav .where{max-width:150px;text-align:center;color:#e8eef2!important;font-size:12px!important}#cabnav .pax{max-width:150px;text-align:center}';
document.head.appendChild(css);
var anim = null;
function cam(){ try { return CABIN.cam(); } catch (e) { return null; } }
function rowsOf(C){ return (C && C.rows || []).map(function(r){ return r.z; }); }
function stepTo(dir){   // dir = +1 vers l'avant (cockpit), −1 vers l'arrière
  var C = cam(); if (!C || !CABIN.setPos) return; var p = CABIN.pos(); if (p == null) p = C.z;
  var stops = [C.zmin].concat(rowsOf(C).map(function(z){ return z - 0.05; }), [C.zmax]).sort(function(a, b){ return a - b; });
  var tgt = null;
  if (dir > 0){ for (var i = stops.length - 1; i >= 0; i--) if (stops[i] < p - 0.05){ tgt = stops[i]; break; } }
  else { for (var j = 0; j < stops.length; j++) if (stops[j] > p + 0.05){ tgt = stops[j]; break; } }
  if (tgt == null) return; var a = p, t0 = performance.now();
  if (anim) cancelAnimationFrame(anim);
  (function f(){ var k = Math.min(1, (performance.now() - t0) / 260); CABIN.setPos(a + (tgt - a) * (1 - Math.pow(1 - k, 3))); if (k < 1) anim = requestAnimationFrame(f); })();
}
CB.stepTo = stepTo;
function where(){ var C = cam(); if (!C) return ''; var p = CABIN.pos(); if (p == null) return '';
  var rows = C.rows || []; if (!rows.length) return 'cabine';
  if (p < rows[0].z - 0.5) return 'office avant';
  if (p > rows[rows.length - 1].z + 0.6) return 'office arrière';
  var best = rows[0]; rows.forEach(function(r){ if (Math.abs(r.z - p) < Math.abs(best.z - p)) best = r; });
  var cl = { J:'affaires', W:'premium', Y:'économique', C:'cabine', P:'cabine' }[best.cls] || '';
  return 'rang ' + best.r + (cl ? ' · ' + cl : ''); }
function extend(){ var C = cam(); if (!C || C.__ext || !C.back) return; C.__ext = 1;
  var rows = C.rows || []; if (rows.length){ C.zmin = Math.min(C.zmin, rows[0].z - 1.6); C.zmax = Math.max(C.zmax, rows[rows.length - 1].z + 1.6); } }
function ui(){
  var n = document.getElementById('cabnav'); if (!n || n.hidden){ return; }
  extend();
  if (!n.querySelector('.h2')){
    var h = document.createElement('div'); h.className = 'h2';
    h.innerHTML = '<button type="button" data-s="1" title="Avancer d\'un rang vers le poste de pilotage">‹ Avant</button><button type="button" data-s="-1" title="Reculer d\'un rang vers l\'arrière">Arrière ›</button><button type="button" data-turn title="Se retourner">⟲</button>';
    n.appendChild(h);
    h.querySelectorAll('[data-s]').forEach(function(b){ var d = +b.dataset.s, hold = null;
      b.addEventListener('click', function(){ stepTo(d); });
      b.addEventListener('pointerdown', function(){ hold = setTimeout(function(){ /* vers l'avant = z décroissant */ window.CAB_MV = -d; }, 380); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(t){ b.addEventListener(t, function(){ clearTimeout(hold); window.CAB_MV = 0; }); }); });
    h.querySelector('[data-turn]').onclick = function(){ var C = cam(); if (C){ C.back = !C.back; } };
    var w = document.createElement('span'); w.className = 'where'; n.appendChild(w);
    var px = document.createElement('span'); px.className = 'pax'; n.appendChild(px);
  }
  n.querySelector('.where').textContent = '📍 ' + where();
  var s = CB.stats; n.querySelector('.pax').textContent = CB.count ? CB.count + ' passagers : ' + s.m + ' H · ' + s.f + ' F · ' + s.c + ' enf.' + (s.n ? ' · ' + s.n + ' ?' : '') : 'manifeste : aucun passager nommé';
}
setInterval(ui, 400);
// toucher le haut / le bas de la vue : un rang vers l'avant / l'arrière (sans gêner le regard à la souris : simple toucher, sans glisser)
var down = null;
addEventListener('pointerdown', function(e){ if (typeof view === 'undefined' || view !== 'cab' || e.target.tagName !== 'CANVAS') { down = null; return; } down = { x:e.clientX, y:e.clientY, t:performance.now() }; }, true);
addEventListener('pointerup', function(e){ if (!down || view !== 'cab') return; var d = down; down = null;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || performance.now() - d.t > 350) return;
  var C = cam(); if (!C) return; var top = e.clientY < innerHeight * 0.33, bot = e.clientY > innerHeight * 0.62; if (!top && !bot) return;
  var fwd = top ? !C.back : C.back; stepTo(fwd ? 1 : -1); }, true);
try { if (typeof view !== 'undefined' && view === 'cab') CABIN.build(ACK); } catch (e) {}
})();`;

export function installCabineExt(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!d || !w || !w.CABIN || !w.THREE) return false;
  if (w.__PS_CAB2__) return true;
  const s = d.createElement('script');
  s.textContent = CABINE_EXT;
  d.body.appendChild(s);
  return !!w.__PS_CAB2__;
}
