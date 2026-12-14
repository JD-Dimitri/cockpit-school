/**
 * PHYSIQUE DU MARCHEUR (07/12/2026, reprise adaptée du projet d'exemple fourni par l'auteur : seule la physique du
 * personnage qui marche est reprise — corps de rayon 30 cm, obstacles en boîtes, sortie de l'obstacle par le plus court
 * chemin ; rien d'autre de ce projet n'est repris ici).
 *
 * Avant : pendant le tour avion, le pilote traversait le train, les moteurs, les jambes de la passerelle et l'aérogare.
 * Maintenant : les pièces de l'avion et du poste de stationnement qui se trouvent à hauteur d'homme (entre 15 cm et 1,75 m
 * du sol) bloquent le marcheur ; tout ce qui est plus haut (fuselage d'un avion de ligne, ailes, tunnel de passerelle)
 * laisse passer dessous, comme en vrai. Le marcheur glisse le long de l'obstacle au lieu de s'arrêter net.
 * Les boîtes sont calculées dans le repère de l'avion (MODEL), donc justes quel que soit le cap au poste.
 * Aucun changement des commandes, des points de contrôle ni de la marche automatique.
 */
export const PHYSIQUE_EXT = String.raw`(function(){
  if (window.__PS_PHYS__ || typeof THREE === 'undefined' || typeof GD === 'undefined' || typeof walkStep !== 'function') return;
  var PH = window.__PS_PHYS__ = { on: true, boxes: [], key: '', hits: 0, err: '' };
  var R = 0.3, Y0 = 0.15, Y1 = 1.75;
  var inv = new THREE.Matrix4(), mm = new THREE.Matrix4(), bb = new THREE.Box3(), v = new THREE.Vector3(), lastBuild = 0;

  function build(){
    var out = [];
    try {
      if (typeof MODEL === 'undefined' || !MODEL) { PH.boxes = out; return; }
      MODEL.updateMatrixWorld(true); inv.copy(MODEL.matrixWorld).invert();
      var gy = MODEL.position.y;
      var ANC = window.__PS_BRIDGE__ && __PS_BRIDGE__.anc && __PS_BRIDGE__.anc();   /* 13/12 : aérogare et passerelle fixées au sol (passerelle.ts) */
      var each = function(o){
        if (!o.isMesh || !o.visible || !o.geometry || o.isSprite) return;
        var p = o.parent; while (p && p !== MODEL && p !== ANC) { if (!p.visible) return; p = p.parent; }
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        bb.copy(o.geometry.boundingBox).applyMatrix4(mm.multiplyMatrices(inv, o.matrixWorld));
        var y0 = bb.min.y + gy, y1 = bb.max.y + gy;
        if (y1 < Y0 || y0 > Y1) return;                                   // au sol (marquages) ou au-dessus de la tête
        if ((bb.max.x - bb.min.x) * (bb.max.z - bb.min.z) > 4000) return; // grands plans de sol
        out.push([bb.min.x - R, bb.max.x + R, bb.min.z - R, bb.max.z + R]);
      };
      MODEL.traverse(each); if (ANC && ANC.parent) { ANC.updateMatrixWorld(true); ANC.traverse(each); }
    } catch (e) { PH.err = String(e && e.message || e); }
    PH.boxes = out;
  }
  function inside(x, z){ for (var i = 0; i < PH.boxes.length; i++) { var b = PH.boxes[i]; if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) return true; } return false; }
  function resolve(){
    if (typeof MODEL === 'undefined' || !MODEL) return;
    v.set(GD.walk.x, MODEL.position.y, GD.walk.z); MODEL.worldToLocal(v);
    var moved = false;
    for (var pass = 0; pass < 6; pass++) {
      var any = false;
      for (var i = 0; i < PH.boxes.length; i++) {
        var b = PH.boxes[i];
        if (v.x <= b[0] || v.x >= b[1] || v.z <= b[2] || v.z >= b[3]) continue;
        var dl = v.x - b[0], dr = b[1] - v.x, dn = v.z - b[2], df = b[3] - v.z, m = Math.min(dl, dr, dn, df);
        if (m === dl) v.x = b[0]; else if (m === dr) v.x = b[1]; else if (m === dn) v.z = b[2]; else v.z = b[3];
        any = moved = true;
      }
      if (!any) break;
    }
    if (moved && inside(v.x, v.z)) {                                     // obstacles imbriqués : point libre le plus proche (spirale)
      var cx = v.x, cz = v.z, found = false;
      for (var r = 0.25; r <= 12 && !found; r += 0.25) for (var a = 0; a < 6.283 && !found; a += 0.3) {
        var x = cx + r * Math.cos(a), z = cz + r * Math.sin(a); if (!inside(x, z)) { v.x = x; v.z = z; found = true; } }
    }
    if (moved) { PH.hits++; MODEL.localToWorld(v); GD.walk.x = v.x; GD.walk.z = v.z; }
  }
  var orig = walkStep;
  walkStep = function(dt){
    orig.apply(this, arguments);
    if (!PH.on) return;
    try {
      var k = (typeof A !== 'undefined' && A ? A.k : '') + ':' + (typeof MODEL !== 'undefined' && MODEL ? MODEL.children.length : 0) + ':' + (window.__PS_BRIDGE__ && __PS_BRIDGE__.anc && __PS_BRIDGE__.anc() ? __PS_BRIDGE__.anc().children.length + ':' + Math.round(__PS_BRIDGE__.anc().position.x) : 0), now = performance.now();
      if (k !== PH.key || now - lastBuild > 5000) { PH.key = k; lastBuild = now; build(); }
      resolve();
    } catch (e) { PH.err = String(e && e.message || e); }
  };
  PH.build = build; PH.resolve = resolve;
})();`;
