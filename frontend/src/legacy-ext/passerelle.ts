/** Passerelle d'embarquement et personnages en 3D (demande de l'auteur du 06/12/2026 20:56 : « On doit voir les passagers en 3D
 *  et les membres d'équipage. On doit voir aussi le pont qui mène de l'aéroport à l'entrée de l'avion. »)
 *
 *  - Avions de ligne (A320, B777, A350) au poste de stationnement : aérogare (façade vitrée), rotonde, tunnel télescopique en deux
 *    sections avec bandeaux vitrés, cabine de passerelle avec soufflet contre la porte avant gauche (L1), portique de roulement
 *    (jambes, bogie, roues). Repère de l'avion : axe du fuselage en y = 0, sol en y = −A.yOff, avant vers −z, gauche vers −x.
 *  - La passerelle s'avance vers la porte au début de la montée à bord (≈ 6 s, bruit de moteur hydraulique) et se retire après
 *    l'embarquement (étape suivante), comme en réalité avant la mise en route ; elle n'est jamais affichée en roulage ou en vol.
 *  - Personnages : chaque membre d'équipage puis chaque passager de l'écran « Embarquement » marche de l'aérogare à la porte
 *    (silhouettes 3D de cabine.ts : uniformes, pilotes en chemise blanche), arrive à la porte au moment où son nom apparaît,
 *    puis entre dans l'avion. 14 marcheurs au plus à l'écran à la fois (les autres sont comptés mais non dessinés), pour garder
 *    un rendu fluide sur téléphone. Animation : avance, orientation dans le sens de la marche, balancement et rebond du pas
 *    (les jambes ne sont pas articulées : silhouettes sans squelette, voir le chantier R3DI).
 *  Visible dans les vues extérieures (vue extérieure, marche autour de l'avion). */
export const BRIDGE_EXT = String.raw`(function(){
if (window.__PS_BRIDGE__) return;
var B = { g: null, ac: null, dock: 0, want: 0, walkers: [], pool: [], tun: null, cab: null, geo: null, hum: null };
var R0 = { a320: 1.98, a350: 2.99, a330: 2.975, b777: 3.1 }, DZ = { a320: 2.6, a350: 4.6, a330: 4.4, b777: 4.8 };
function ok(){ try { return typeof THREE !== 'undefined' && typeof MODEL !== 'undefined' && MODEL && typeof A !== 'undefined' && R0[ACK]; } catch (e) { return false; } }
function geom(){ var R = R0[ACK], yf = -0.3 * R, zd = A.eye[2] + DZ[ACK], g = -A.yOff; var xr = -R - 15, zr = zd - 11, yr = yf - 0.35;
  return { R: R, yf: yf, zd: zd, g: g, xr: xr, zr: zr, yr: yr, zt: zr - 12 }; }
function mat(c, o){ var m = new THREE.MeshLambertMaterial({ color: c }); if (o) { for (var k in o) m[k] = o[k]; } return m; }
function box(w, h, d, m){ return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); }
/* façade de l'aérogare : verre et meneaux (texture dessinée) */
function facadeTex(){ var c = document.createElement('canvas'); c.width = 512; c.height = 128; var x = c.getContext('2d'); var gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#5d7f99'); gr.addColorStop(1, '#2c4256'); x.fillStyle = gr; x.fillRect(0, 0, 512, 128);
  x.fillStyle = '#c9d2da'; for (var i = 0; i <= 512; i += 32) x.fillRect(i, 0, 3, 128); x.fillRect(0, 60, 512, 4); x.fillRect(0, 0, 512, 6); x.fillRect(0, 122, 512, 6);
  x.fillStyle = 'rgba(255,240,200,.35)'; for (var j = 0; j < 14; j++) x.fillRect(Math.random() * 500, 66 + Math.random() * 40, 10, 14); var t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(5, 1); return t; }
/* 13/12/2026 18:08 (« tout le bâtiment et la passerelle se déplacent devant l'avion ! ») : aérogare, passerelle et personnages ne sont
   plus attachés au modèle de l'avion mais à un repère fixe au sol (position et cap de l'avion au moment où ils sont posés) ;
   si l'avion bouge (repoussage, roulage), ils restent en place. */
var ANC = null;
function anc(){ if (!ANC) { ANC = new THREE.Group(); ANC.name = 'ps-ancrage-sol'; } if (ANC.parent !== scene) scene.add(ANC); return ANC; }
function anchorHere(){ var a = anc(); a.userData.lat = S.lat; a.userData.lon = S.lon; a.userData.alt = S.alt; a.userData.pont = pontSous(); a.quaternion.copy(MODEL.quaternion); a.scale.copy(MODEL.scale); syncAnc(); }
/* 01/01/2027 19:52 (auteur : « le pilote descend et est projeté vers l'arrière… disparaît en mer ») : le porte-avions avance (15 kt) et emporte l'avion, mais ce repère restait
   fixé à un point de la mer : le pont filait sous les pieds des pilotes. Posé sur le pont, le repère garde sa place sur le navire. */
function pontSous(){ var R = window.__PS_RAFALE__; try { return R && R.PA && typeof MI !== 'undefined' && MI && MI.pa && S.onGround && R.onDeck(S.lat, S.lon) ? R.loc(S.lat, S.lon) : null; } catch (e) { return null; } }
function syncAnc(){ if (!ANC || ANC.userData.lat == null) return; var n = ANC.userData.pont; if (n && window.__PS_RAFALE__) { var ll = __PS_RAFALE__.fromLoc(n.x, n.z); ANC.userData.lat = ll[0]; ANC.userData.lon = ll[1]; } var p = llRel(ANC.userData.lat, ANC.userData.lon); ANC.position.set(p[0], A.yOff + (ANC.userData.alt - S.alt), -p[1]); ANC.updateMatrixWorld(true); }
/* façade réelle la plus proche de la rotonde, en repère avion [x, z] (60 m au plus) */
function realWall(G){ try { var O = window.__PS_OSMR__; if (!O || !O.at(S.lat, S.lon)) return null; ANC.updateMatrixWorld(true); var v = ANC.localToWorld(new THREE.Vector3(G.xr, 0, G.zr)), ll = offsetLL(S.lat, S.lon, -v.z, v.x), w = O.wall(ll[0], ll[1], 60); if (!w) return null;
  var q = ANC.worldToLocal(new THREE.Vector3(v.x + w.e, v.y, v.z - w.n)); return [q.x, q.z]; } catch (e) { return null; } }
function build(){ if (B.g) { try { B.g.parent && B.g.parent.remove(B.g); } catch (e) {} } anchorHere(); var G = B.geo = geom(), grp = new THREE.Group(); grp.name = 'ps-passerelle';
  var grey = mat(0xb9c0c7), dark = mat(0x5c646c), glass = mat(0x22384c, { emissive: new THREE.Color(0x0c1620) }), rub = mat(0x1b1d20), conc = mat(0x9aa0a6), yel = mat(0xe8b422);
  /* aérogare */
  var term = new THREE.Group(); var W = 60, H = 10, Dp = 16;
  var fac = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: facadeTex(), emissive: new THREE.Color(0x0a1218) })); fac.position.set(G.xr - 6, G.g + H / 2, G.zt); term.add(fac);
  var body = box(W, H, Dp, conc); body.position.set(G.xr - 6, G.g + H / 2, G.zt - Dp / 2 - 0.05); term.add(body);
  var roof = box(W + 2, 0.8, Dp + 3, mat(0x6f767d)); roof.position.set(G.xr - 6, G.g + H + 0.4, G.zt - Dp / 2 + 1); term.add(roof);
  /* 16/12/2026 : aéroport réel (OpenStreetMap) — la liaison part de la façade réelle la plus proche de la rotonde ; aérogare générique seulement sans données */
  B.wall = realWall(G); if (!B.wall) grp.add(term);
  /* liaison fixe aérogare → rotonde, et rotonde sur son pilier */
  var lk; if (B.wall) { var wx = B.wall[0] - G.xr, wz = B.wall[1] - G.zr, wl = Math.hypot(wx, wz); lk = box(2.6, 2.6, wl, grey); lk.position.set(G.xr + wx / 2, G.yr + 1.3, G.zr + wz / 2); lk.rotation.y = Math.atan2(wx, wz); grp.add(lk); }
  else { lk = box(2.6, 2.6, G.zr - G.zt - 2, grey); lk.position.set(G.xr, G.yr + 1.3, (G.zr + G.zt) / 2 - 1); grp.add(lk); }
  var rot = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 3, 20), grey); rot.position.set(G.xr, G.yr + 1.5, G.zr); grp.add(rot); B.rot = [rot, lk];
  var pil = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, G.yr - G.g, 12), dark); pil.position.set(G.xr, (G.yr + G.g) / 2, G.zr); grp.add(pil); B.pil = pil;
  /* tunnel télescopique (deux sections), mis à jour par place() selon l'avancée */
  /* chaque section : plancher, toit, bas de paroi opaques et grandes vitres latérales (on voit les personnes marcher) */
  var vit = new THREE.MeshLambertMaterial({ color: 0x9fc3dd, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
  B.tun = [0, 1].map(function(){ var t = new THREE.Group(); [[0, -0.46, 0, 1, 0.08, 1, grey], [0, 0.45, 0, 1.04, 0.1, 1.02, grey], [-0.5, -0.3, 0, 0.02, 0.32, 1, grey], [0.5, -0.3, 0, 0.02, 0.32, 1, grey], [-0.5, 0.15, 0, 0.012, 0.6, 1, vit], [0.5, 0.15, 0, 0.012, 0.6, 1, vit]].forEach(function(q){ var m = box(q[3], q[4], q[5], q[6]); m.position.set(q[0], q[1], q[2]); if (q[1] === -0.46) m.userData.sol = 1; t.add(m); }); grp.add(t); return t; }); B.tun[1].children[0].position.y = -PLA / 2.5 - 0.04;
  /* cabine de passerelle + soufflet + portique */
  var cab = B.cab = new THREE.Group(); var cb = box(2.2, 2.7, 2.6, grey); cb.position.set(-1.1, 1.3, 0); cab.add(cb); var cs = box(2.7, 0.06, 2.5, dark); cs.position.set(-0.85, 0.0, 0); cs.userData.sol = 1; cab.add(cs);   /* plancher : reste plein quand la passerelle est montrée en transparence (on ne marche pas dans le vide) */
  var cw = box(2.22, 0.9, 2.62, glass); cw.position.set(-1.1, 1.75, 0); cab.add(cw);
  var bel = box(0.5, 2.5, 2.4, rub); bel.position.set(0.15, 1.25, 0); cab.add(bel);
  var bum = box(0.12, 0.25, 2.2, yel); bum.position.set(0.42, 0.05, 0); cab.add(bum);
  grp.add(cab);
  B.leg = new THREE.Group(); var l1 = box(0.35, 1, 0.35, dark), l2 = box(0.35, 1, 0.35, dark); l1.name = 'l1'; l2.name = 'l2'; B.leg.add(l1); B.leg.add(l2);
  var bog = box(1.2, 0.5, 3.0, dark); bog.name = 'bog'; B.leg.add(bog);
  [-1, 1].forEach(function(s){ var wh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 16), rub); wh.rotation.z = Math.PI / 2; wh.position.set(0, 0, s * 1.0); wh.name = 'w'; B.leg.add(wh); });
  grp.add(B.leg);
  /* marquage au sol : ligne de guidage jaune vers le poste */
  var line = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 40), mat(0xf2c200)); line.rotation.x = -Math.PI / 2; line.position.set(0, G.g + 0.03, -8); grp.add(line);
  door(grp, G);
  B.g = grp; B.ac = ACK; anc().add(grp); place(); }
/* porte avant gauche L1 (15/12/2026 18:18, demande de l'auteur : « bien que la passerelle soit collée à l'avion, il n'y a pas d'ouverture sur
   l'avion ») : encadrement, ouverture sombre éclairée de l'intérieur et vantail qui, comme sur les Airbus et les Boeing, sort vers l'extérieur
   puis glisse vers l'avant, parallèle au fuselage. La porte s'ouvre quand la passerelle est à poste et se referme quand elle se retire.
   Dimensions de la porte d'un avion de ligne (≈ 0,82 × 1,85 m) [ESTIMÉ]. */
function patch(R, y0, y1, w, m){ var n = 14, pos = [], idx = [], a0 = Math.asin(Math.max(-0.99, Math.min(0.99, y0 / R))), a1 = Math.asin(Math.max(-0.99, Math.min(0.99, y1 / R)));
  for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, x = -R * Math.cos(a), y = R * Math.sin(a); pos.push(x, y, -w / 2, x, y, w / 2); if (i < n) { var k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); var me = new THREE.Mesh(g, m); me.material.side = THREE.DoubleSide; return me; }
/* 24/12/2026 : pas de hublot en travers de la porte avant gauche (ils flottaient dans l'embrasure ouverte) */
function hublotsPorte(G){ if (!MODEL || MODEL.userData.porteL1) return; MODEL.userData.porteL1 = 1; MODEL.updateMatrixWorld(true); var M = new THREE.Matrix4(), p = new THREE.Vector3(); MODEL.traverse(function(o){ if (!o.isInstancedMesh) return; var n = 0; for (var i = 0; i < o.count; i++) { o.getMatrixAt(i, M); p.setFromMatrixPosition(M); MODEL.worldToLocal(o.localToWorld(p));
    if (p.x < -G.R * 0.7 && Math.abs(p.z - G.zd) < 0.66 && p.y > G.yf && p.y < G.yf + 2.1) { M.makeScale(0, 0, 0); o.setMatrixAt(i, M); n++; } } if (n) o.instanceMatrix.needsUpdate = true; }); }
function door(grp, G){ try { hublotsPorte(G); var R = G.R, y0 = G.yf - 0.02, y1 = G.yf + 1.85, d = new THREE.Group(); d.name = 'ps-porte-L1';
    var frame = patch(R + 0.006, y0 - 0.07, y1 + 0.07, 0.98, new THREE.MeshLambertMaterial({ color: 0x8c949c })); d.add(frame);
    var hole = patch(R + 0.012, y0, y1, 0.82, new THREE.MeshLambertMaterial({ color: 0x15120e, emissive: new THREE.Color(0x3a2a14) })); d.add(hole); var AO = window.__PS_ACCES__, ve = null; if (AO && AO.vestibule) { ve = AO.vestibule(-1, Math.sqrt(Math.max(0, R * R - y0 * y0)) - 0.05, R * 0.18, G.yf, Math.min(G.yf + 2.05, R * 0.93), -0.75, 3.4); ve.name = 'entree'; d.add(ve); ve.userData.m = AO.ouverture(hole, ve); }   /* 24/12/2026 : vraie ouverture, entrée de cabine éclairée derrière */
    var sill = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.82), new THREE.MeshLambertMaterial({ color: 0x6d747b })); sill.position.set(-Math.sqrt(Math.max(0, R * R - y0 * y0)) + 0.2, y0, 0); d.add(sill);
    var leaf = new THREE.Group(), lp = patch(R + 0.02, y0 + 0.02, y1 - 0.02, 0.8, new THREE.MeshLambertMaterial({ color: 0xf1f3f5 })); leaf.add(lp);
    var win = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), new THREE.MeshLambertMaterial({ color: 0x1c2a36 })), wy = G.yf + 1.25, wx = -Math.sqrt(Math.max(0, R * R - wy * wy)) - 0.03; win.position.set(wx, wy, 0); win.rotation.y = -Math.PI / 2; leaf.add(win);
    var hdl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.28), new THREE.MeshLambertMaterial({ color: 0x5a6168 })), hy = G.yf + 0.95; hdl.position.set(-Math.sqrt(Math.max(0, R * R - hy * hy)) - 0.04, hy, 0.12); leaf.add(hdl);
    d.add(leaf); d.position.z = G.zd; grp.add(d); B.door = { g: d, leaf: leaf, hole: hole, ve: ve, o: 0 }; doorSet(0); } catch (e) {} }
function doorSet(o){ var D = B.door; if (!D) return; D.o = o; var a = Math.min(1, o * 2), b = Math.max(0, o * 2 - 1);   /* sortie vers l'extérieur puis glissement vers l'avant */
  D.leaf.position.set(-0.42 * a, 0, -0.98 * b); D.hole.visible = o > 0.02; if (D.ve) D.ve.visible = D.ve.userData.m.visible = D.hole.visible; }
/* position du tunnel et de la cabine selon l'avancée (0 = rentrée, 1 = à la porte) */
/* 25/12/2026 11:51 (« les pieds ne doivent pas s'enfoncer dans les sols ») : le chemin des personnes était à 1,25 m sous l'axe du tunnel alors que le dessus du plancher
   dessiné est à 1,134 m (section fixe) et 1,05 m (section coulissante) : pieds 12 à 20 cm dans le plancher. PLA : dessus réel du plancher, le même pour les deux sections. */
var PLA = 0.42 * 2.7;
function place(){ var G = B.geo; if (!G) return; var d = B.dock, gap = (1 - d) * 4.5;
  var cx = -G.R - 0.45 - gap, cz = G.zd - gap * 0.4, cy = G.yf - 0.03; B.cab.position.set(cx, cy, cz);
  var ax = G.xr + 1.6, az = G.zr + 1.2, ay = G.yr + PLA + 0.03, bx = cx - 2.2, bz = cz, by = cy + PLA + 0.03;
  var dx = bx - ax, dz = bz - az, dy = by - ay, L = Math.sqrt(dx * dx + dz * dz), yaw = Math.atan2(dx, dz), pitch = Math.atan2(dy, L);
  var L1 = L * 0.55, L2 = L * 0.5;
  [[0, 0, L1, 2.7, 2.6], [1, L - L2, L, 2.5, 2.4]].forEach(function(q){ var m = B.tun[q[0]], s0 = q[1], s1 = q[2], mid = (s0 + s1) / 2, f = mid / L;
    m.scale.set(q[4], q[3], s1 - s0); m.position.set(ax + dx * f, ay + dy * f, az + dz * f); m.rotation.set(-pitch, yaw, 0, 'YXZ');
 });
  var f = 0.8, px = ax + dx * f, pz = az + dz * f, py = ay + dy * f - 1.3; B.leg.position.set(px, G.g, pz); B.leg.rotation.y = yaw;
  var hl = py - G.g - 0.6; B.leg.children.forEach(function(c){ if (c.name === 'l1' || c.name === 'l2') { c.scale.y = Math.max(0.2, hl); c.position.set(c.name === 'l1' ? -0.6 : 0.6, 0.6 + hl / 2, 0); } else if (c.name === 'bog') c.position.set(0, 0.55, 0); else c.position.y = 0.55; });
  B.path = [B.wall ? [B.wall[0], G.yr, B.wall[1]] : [G.xr, G.yr, G.zt + 0.3], [G.xr, G.yr, G.zr], [ax + dx * 0.02, ay - PLA, az + dz * 0.02], [bx, by - PLA, bz], [cx + 0.2, cy + 0.03, cz], [-G.R + 0.9, G.yf, G.zd], [-G.R + 1.6, G.yf, G.zd + 2.5]]; }
/* l'étape d'embarquement est-elle encore à venir ou en cours ? (passerelle retirée ensuite) */
function wanted(){ try { if (B.debUntil && performance.now() < B.debUntil && R0[ACK] && S.onGround && Math.abs(S.V) < 0.3) return 'dock';   /* débarquement à l'arrivée */
  if (B.replayUntil && performance.now() < B.replayUntil && R0[ACK] && S.onGround && Math.abs(S.V) < 0.3) return 'dock';
  try { if (window.__PS_EMB__ && __PS_EMB__.E.run && __PS_EMB__.E.run.k !== 'deb' && R0[ACK] && S.onGround && Math.abs(S.V) < 0.3) return 'dock'; } catch (e) {}   /* 13/12 17:30 : la passerelle reste tant que la montée à bord n'est pas finie, même si l'élève passe à l'étape suivante */   /* « 👁 Voir » : montée à bord rejouée (13/12) */
  if (!R0[ACK] || !GD || !GD.on || !GD.steps || !S.onGround || Math.abs(S.V) > 0.3) return false; var ip = GD.steps.findIndex(function(s){ return s.emb === 'pax'; }), ic = GD.steps.findIndex(function(s){ return s.emb === 'crew'; });
  if (ic < 0) return false; if (GD.i < ic) return 'parked'; if (ip < 0) return GD.i <= ic + 1 ? 'dock' : false; return GD.i <= ip ? 'dock' : false; } catch (e) { return false; } }

/* ---------- personnages ---------- */
/* R3DI : personnage articulé (humains.ts) s'il est chargé, sinon silhouette de cabine.ts */
function femme(n){ return /^(Léa|Emma|Chloé|Inès|Jade|Louise|Alice|Lina|Rose|Anna|Ana|Mei|Fatou|Aïcha|Claire|Sofia|Marie|Camille|Sarah|Julie|Laura|Nina|Zoé|Yasmine|Amina|Hana|Elena|Maria|Lucie|Manon)/i.test(String(n || '').split(/\s+/)[1] || ''); }
function human(p, crew){ var HU = window.__PS_HUMAN__; if (!HU) return null; if (!HU.ready()) { HU.load(); return null; }
  var pil = crew && /Commandant|Copilote/.test(p.s || ''), raf = pil && ACK === 'rafale', h = HU.make(raf ? { sex: p.f ? 'f' : 'm', seed: /Commandant/.test(p.s || '') ? 0.37 : 0.61, pn: 1, top: 0x4a5138, pants: 0x4a5138, shoes: 0x14120f, hairStyle: p.f ? 'buns' : 'buzzed', eleve: !!(window.__PS_PROFIL__ && __PS_PROFIL__.est(/Commandant/.test(p.s || '') ? 'cap' : 'fo')) } /* combinaison de vol, comme dans le poste (hublots.ts) */ : { sex: crew ? (p.f ? 'f' : 'm') : ((window.__PS_SEXE__ ? /f$/.test(__PS_SEXE__(p.n)) : femme(p.n)) ? 'f' : 'm'), crew: crew, pilot: pil, rank: crew && /Commandant/.test(p.s || '') ? 4 : 3, eleve: !!(pil && window.__PS_PROFIL__ && __PS_PROFIL__.est(/Commandant/.test(p.s || '') ? 'cap' : 'fo')), child: !crew && (/enfant|CHD/i.test(p.n) || (window.__PS_SEXE__ && /^c/.test(__PS_SEXE__(p.n)))), seed: pil ? (/Commandant/.test(p.s || '') ? 0.37 : 0.61) /* la même personne que dans le poste */ : (function(t){ var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 100003; return h / 100003; })(String(p.n) + '|' + (p.s || '')) });   /* variété : graine tirée du nom et du siège */
  if (!h) return null; if (raf) h.obj.userData.tenueFixe = 1; h.obj.userData.trajet = 1; h.play(crew ? 'Walk_Formal_Loop' : 'Walk_Loop', 0); var g = new THREE.Group(); g.add(h.obj); g.userData.h = h;
  if (p.bag) g.add(bagOf(p));
  return g; }
/* valise cabine à roulettes (08/12/2026, défaut vu en cap_ec : « bagages incomplets ») : coque, coins arrondis, fermeture éclair,
   poignée télescopique à deux tubes et barre de préhension à hauteur de main, poignée latérale, deux roues ; tirée en biais derrière la personne.
   L'équipage a la valise noire réglementaire, les passagers une couleur variée. Aussi pour les silhouettes de secours (avant le chargement). */
function bagOf(p){ var bg = new THREE.Group(), crewBag = /Commandant|Copilote|cabine|PNC/i.test(p.s || ''), cl = crewBag ? 0x15171c : [0x1d2b4f, 0x7a1f2b, 0x2b2b2b, 0x3d5a40, 0x8a6d3b, 0x4a4f57][(String(p.n).charCodeAt(0) + String(p.n).length) % 6];
  var bm = new THREE.MeshStandardMaterial({ color: cl, roughness: 0.45, metalness: 0.05 }), al = new THREE.MeshStandardMaterial({ color: 0xa9adb3, metalness: 0.8, roughness: 0.3 }), bk = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.7 });
  var body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.2), bm); body.position.y = 0.33; bg.add(body);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function(c){ var e = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 8), bm); e.position.set(c[0] * 0.17, 0.33, c[1] * 0.09); bg.add(e); });   /* arêtes arrondies */
  var zip = new THREE.Mesh(new THREE.BoxGeometry(0.372, 0.008, 0.205), bk); zip.position.y = 0.33; zip.rotation.z = Math.PI / 2; zip.scale.set(1.4, 1, 1); bg.add(zip);
  [-0.09, 0.09].forEach(function(x){ var t = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 8), al); t.position.set(x, 0.89, -0.09); bg.add(t); });   /* tubes télescopiques, tirés (poignée sortie) */
  var grip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.03), bk); grip.position.set(0, 1.195, -0.09); bg.add(grip);
  var side = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.1), bk); side.position.set(0.19, 0.45, 0); bg.add(side);
  [-0.13, 0.13].forEach(function(x){ var w = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12), bk); w.rotation.z = Math.PI / 2; w.position.set(x, 0.04, -0.08); bg.add(w); });
  if (crewBag) { var tag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.004), new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.5 })); tag.position.set(0.2, 0.5, 0.05); tag.rotation.y = Math.PI / 2; bg.add(tag); }
  bg.position.set(0.3, 0, -0.5); bg.rotation.x = -0.42; bg.userData.bag = 1; return bg; }
function person(p, crew){ var hg = human(p, crew); if (hg) return hg; if (!window.__PS_PERSON__) return null; var k = crew ? (p.f ? 'f' : 'm') : (/^(Léa|Emma|Chloé|Inès|Jade|Louise|Alice|Lina|Rose|Anna|Ana|Mei|Fatou|Aïcha|Claire|Sofia|Marie|Camille|Sarah|Julie|Laura|Nina|Zoé)/i.test(String(p.n).split(/\s+/)[1] || '') ? 'f' : 'm');
  if (!crew && /enfant|\(e\)|CHD/i.test(p.n)) k = 'c';
  var g = window.__PS_PERSON__([{ x: 0, y: 0, z: 0, k: k, pose: 'debout', dir: -1, crew: !!crew, pilot: crew && /Commandant|Copilote/.test(p.s || ''), cl: crew ? (/Commandant|Copilote/.test(p.s || '') ? 0xf4f6f8 : 0x1b2a49) : undefined }]);
  if (g && p.bag) { var bb = bagOf(p); bb.rotation.y = Math.PI; bb.position.set(-0.32, 0, 0.55); g.add(bb); }
  return g; }
function along(P, s){ var acc = 0; for (var i = 0; i < P.length - 1; i++) { var a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (acc + l >= s || i === P.length - 2) { var t = Math.min(1, Math.max(0, (s - acc) / (l || 1))); return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), end: i === P.length - 2 && t >= 1 }; } acc += l; } return { p: P[P.length - 1], yaw: 0, end: true }; }
function plen(P){ var L = 0; for (var i = 0; i < P.length - 1; i++) L += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1], P[i + 1][2] - P[i][2]); return L; }
var MAXW = (window.__PS_HUMAN__ && __PS_HUMAN__.LOWMEM) || (navigator.deviceMemory && navigator.deviceMemory <= 4) ? 8 : 14;   /* téléphone : moins de marcheurs dessinés */
/* appelé par l'écran d'embarquement : chaque personne arrive à la porte au moment où son nom apparaît */
/* File d'attente (physique, auteur 19/12/2026 : « un personnage ne traverse aucun objet ») : la position le long du chemin ne dépend plus
   seulement de l'heure d'arrivée ; chacun reste à QGAP m au moins derrière celui qui le précède (même sens), ne recule jamais, et
   s'arrête au seuil tant que la porte de la cabine est occupée (__PS_CABIN_IN__ répond « wait »). Arrêté, il joue l'attente, pas la marche. */
var QGAP = 0.8;
/* seuil occupé par quelqu'un de la cabine : la file s'arrête 60 cm avant, au lieu d'entrer dans cette personne */
function seuil(){ var P = B.path; if (!P || !B.geo) return null; if (B.sdP !== P) { B.sdP = P; B.sd = null; var L = plen(P); for (var s = 0; s < L; s += 0.05) if (along(P, s).p[0] > -B.geo.R + 0.6) { B.sd = s; break; } } if (B.sd == null) return null; var BD = window.__PS_BOARDING__, C = window.CABIN && CABIN.cam && CABIN.cam(), hw = ((C && C.w) || 3.6) / 2; return BD && BD.debout && BD.debout().some(function(o){ return o.i <= 1 && o.x < -hw + 1.0; }) ? B.sd - 0.6 : null; }
function queueS(w, sT, last){ if (!w.out) { var sl = seuil(); if (sl != null && (w.sq == null || w.sq <= sl + 0.02)) sT = Math.min(sT, sl); } if (w.capS != null) sT = Math.min(sT, w.capS); if (last != null) sT = Math.min(sT, last - QGAP); if (w.sq != null && sT < w.sq) sT = w.sq; var held = w.sq != null && sT - w.sq < 0.002 && sT > 0; w.sq = sT;
  var h = w.g && w.g.userData.h; if (h) { var want = held ? 'Idle_Loop' : (w.crew ? 'Walk_Formal_Loop' : 'Walk_Loop'); if (w.qa !== want) { h.play(want, 0.25); w.qa = want; } } return sT; }
function board(k, L, gap, walk){ if (!ok()) { groundBoard(k, L, gap, walk); return 0; } clearWalk(); if (!B.g || B.ac !== ACK) build(); B.want = 1; var t0 = performance.now(), V = 1.35;
  /* 08/12/2026 (cap_ec : « pilotes absents de la passerelle ») : les premiers marcheurs (commandant, copilote) partaient déjà au milieu ou
     au bout de la passerelle, donc invisibles. Chacun part maintenant du début de la passerelle, une fois celle-ci à la porte ; le délai
     est renvoyé à l'écran d'embarquement, qui décale d'autant l'apparition des noms et les bruits de pas. Passagers : la file d'attente
     est déjà dans la passerelle à l'ouverture de l'embarquement (pas de délai). */
  var Lp = B.path ? plen(B.path) : 0, D = k !== 'crew' ? 0 : Math.max(0, (Lp - 1.8) / V * 1000 - walk * 0.8 * 1000) + Math.max(0, 1 - (B.dock || 0)) * 6000;
  L.forEach(function(p, i){ var arr = D + (i * gap + walk * 0.8) * 1000; B.walkers.push({ p: p, crew: k === 'crew', arr: t0 + arr, g: null, ph: Math.random() * 6 }); }); B.delay = D; return D; }
function clearWalk(){ B.walkers.forEach(function(w){ if (w.g && B.g) B.g.remove(w.g); if (w.g && w.g.userData.h && window.__PS_HUMAN__) __PS_HUMAN__.drop(w.g.userData.h); }); B.walkers = []; }
function loin(d){ if (!ANC || ANC.userData.lat == null) return true; var p = llRel(ANC.userData.lat, ANC.userData.lon); return Math.hypot(p[0], p[1]) > d; }
function tick(){ requestAnimationFrame(tick); try { if (!ok()) return; var wn = wanted(); if (B.g && B.ac !== ACK) { B.g.parent && B.g.parent.remove(B.g); B.g = null; }
    /* 25/12/2026 (auteur : « plusieurs passagers restés debout sur la passerelle alors que l'avion est poussé puis roule ») : quand la passerelle n'était plus
       demandée, ce calcul s'arrêtait et les marcheurs restaient figés pour toujours. Elle ne se retire plus avec quelqu'un dessus. */
    if (!wn && B.walkers.length) clearWalk(); if (!wn && (Math.abs(S.V) > 0.3 || !S.onGround)) B.dock = 0;
    if (!wn) { if (B.g) { var nT = performance.now(), dT = Math.min(0.25, (nT - (B.lt || nT)) / 1000); B.lt = nT; B.dock = Math.max(0, B.dock - dT / 6); if (B.door && B.door.o > 0) doorSet(Math.max(0, B.door.o - dT / 3)); if (B.dock <= 0 && !B.walkers.length && loin(900)) { B.g.parent && B.g.parent.remove(B.g); B.g = null; } else place(); /* 25/12/2026 : rangée, elle reste contre l'aérogare pendant le poussage et le roulage (elle disparaissait d'un coup) */ } return; }
    if (B.g && B.dock <= 0 && loin(3)) { B.g.parent && B.g.parent.remove(B.g); B.g = null; }   /* autre poste de stationnement : nouvelle passerelle */
    if (!B.g) build(); if (B.g.parent !== anc()) anc().add(B.g);
    var tgt = wn === 'dock' || B.walkers.length ? 1 : 0.0, prev = B.dock, nowT = performance.now(), dtT = Math.min(0.25, ((nowT - (B.lt || nowT)) / 1000)); B.lt = nowT; B.dock += Math.sign(tgt - B.dock) * Math.min(Math.abs(tgt - B.dock), dtT / 6);   if (B.door) { var dt2 = B.dock > 0.97 ? 1 : 0; if (B.door.o !== dt2) doorSet(B.door.o + Math.sign(dt2 - B.door.o) * Math.min(Math.abs(dt2 - B.door.o), dtT / 3)); }   /* ≈ 6 s pour s'avancer jusqu'à la porte */ if (B.dock !== prev) { place(); hum(true); } else hum(false);
    var P = B.path, Lp = plen(P), now = performance.now(), V = 1.35, shown = 0;
    var lastQ = [null, null]; B.walkers = B.walkers.filter(function(w){ var tIn = w.out ? w.dep : w.arr - (Lp - 1.8) / V * 1000, s = (now - tIn) / 1000 * V, qd = w.out ? 1 : 0; s = queueS(w, s, lastQ[qd]); lastQ[qd] = s; if (s > Lp + 0.5) { if (w.g) { B.g.remove(w.g); if (w.g.userData.h && window.__PS_HUMAN__) __PS_HUMAN__.drop(w.g.userData.h); } return false; }
      if (s < 0 || shown >= MAXW) { if (w.g) { w.g.visible = false; } return true; }
      if (!w.g) { w.g = person(w.p, w.crew); if (!w.g) return true; B.g.add(w.g); }
      shown++; var a = along(P, w.out ? Math.max(0, Lp - s) : s); if (window.__PS_ACCES__) { __PS_ACCES__.devant(w.g); __PS_ACCES__.dedans(w.g, view !== 'cab' && view !== 'ck' && a.p[0] > -B.geo.R + 0.88 && s < Lp - 0.15); } var dehors = view !== 'cab' && view !== 'ck'; if (!w.out && w.g.userData.h && a.p[0] > -B.geo.R + 0.6 && (!dehors || s > Lp - 0.15) && window.__PS_CABIN_IN__) { if (dehors) { var ap = [w.g.position.clone(), w.g.rotation.y]; w.g.position.set(-B.geo.R + 0.6, B.geo.yf, B.geo.zd); w.g.rotation.y = Math.PI / 2; }   /* vu de dehors : la relève se fait quand la personne est hors de vue, dans le couloir */ var ci = __PS_CABIN_IN__(w, B.g); if (dehors && ci !== true) { w.g.position.copy(ap[0]); w.g.rotation.y = ap[1]; } if (ci === 'wait') w.capS = s; else if (ci) return false; }   /* 17/12 : entré dans l'avion → il continue dans la cabine (allée, valise, siège) */ if (w.out) a.yaw += Math.PI; var _o = 0, bob = Math.abs(Math.sin(now / 1000 * 5.2 + w.ph)) * 0.04; w.g.visible = dehors ? s <= Lp - 0.1 || w.out : !(a.p[0] > -B.geo.R + 1.2);   /* une fois entré dans l'avion, on ne le voit plus de l'extérieur */
      if (w.g.userData.h) { w.g.position.set(a.p[0], a.p[1], a.p[2]); w.g.rotation.set(0, a.yaw, 0); } else { w.g.position.set(a.p[0], a.p[1] + bob, a.p[2]); w.g.rotation.set(0, a.yaw + Math.PI, Math.sin(now / 1000 * 2.6 + w.ph) * 0.03); } return true; });
  } catch (e) {} }
/* moteur hydraulique de la passerelle (son) pendant qu'elle se déplace */
function hum(on){ try { var c = window.SND && SND.ctx, o = SND.n && SND.n.env; if (!c || !o) return; if (on && !B.hum) { var a = c.createOscillator(), n = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); a.type = 'sawtooth'; a.frequency.value = 118; f.type = 'lowpass'; f.frequency.value = 600; n.buffer = SND.n.buf.pink; n.loop = true; var ng = c.createGain(); ng.gain.value = 0.4; n.connect(ng); ng.connect(f); a.connect(f); f.connect(g); g.connect(o); g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.linearRampToValueAtTime(0.05, c.currentTime + 0.6); a.start(); n.start(); B.hum = { a: a, n: n, g: g }; }
    else if (!on && B.hum) { var h = B.hum; B.hum = null; h.g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.5); setTimeout(function(){ try { h.a.stop(); h.n.stop(); } catch (e) {} }, 700); } } catch (e) {} }
requestAnimationFrame(tick);
/* ---------- débarquement à l'arrivée (demande de l'auteur, 07/12/2026 20:29 : « à la fin de l'atterrissage on doit voir les passagers sortir ») ----------
   Avec passerelle : elle s'avance, les passagers sortent par la porte avant et marchent jusqu'à l'aérogare (chemin d'embarquement parcouru à l'envers).
   Sans passerelle (hélicoptères, avions légers, d'affaires) : ils descendent par la porte et s'éloignent à pied de l'appareil, en évitant le rotor. */
var GW = [];
function deplane(L, gap, eq){ gap = gap || 1.6; var t0 = performance.now(); B.deb = (B.deb || 0) + 1;
  if (ok()) { clearWalk(); if (!B.g || B.ac !== ACK) build(); B.want = 1; B.debUntil = t0 + 8000 + (L.length * gap + 40) * 1000;
    L.forEach(function(p, i){ B.walkers.push({ p: p, crew: !!eq, out: true, dep: t0 + 7000 + i * gap * 1000, g: null, ph: Math.random() * 6 }); }); return 'passerelle'; }
  groundClear(); anchorHere(); var spec0 = __PS_ACCES__.spec(-1); L.forEach(function(p, i){ GW.push({ p: spec0.bag ? p : Object.assign({}, p, { bag: false }), crew: !!eq, dep: t0 + 1500 + i * gap * 1000, g: null }); }); return 'sol'; }
/* montée à bord sans passerelle (avions légers, d'affaires, hélicoptères, Rafale ; 13/12) : chacun est à bord quand son nom apparaît.
   24/12/2026 18:57 (« le passager traverse l'avion sans monter les escaliers ») : chemin, marches et pose viennent de acces.ts. */
function groundBoard(k, L, gap, walk){ groundClear(); anchorHere(); var t0 = performance.now(), AC2 = window.__PS_ACCES__;
  L.forEach(function(p, i){ var w = { p: p, crew: k === 'crew', inb: true, g: null }, q = AC2.pour(w), arr = t0 + (i * gap + walk * 0.8) * 1000; w.dep = arr - q.Lp / 1.3 * 1000; if (!q.bag) w.p = Object.assign({}, p, { bag: false }); GW.push(w); }); }   /* petits appareils : bagages en soute, déjà chargés */
function groundClear(){ GW.forEach(function(w){ if (w.g && w.g.parent) w.g.parent.remove(w.g); if (w.g && w.g.userData.h && window.__PS_HUMAN__) __PS_HUMAN__.drop(w.g.userData.h); }); GW = []; }
function groundTick(){ var AC2 = window.__PS_ACCES__; if (typeof MODEL === 'undefined' || !MODEL || typeof A === 'undefined' || !AC2 || ok()) return; AC2.tick(GW.filter(function(w){ return !w.fini; })); if (!GW.length) return; var now = performance.now(), last = {};
  GW = GW.filter(function(w){ var q = AC2.pour(w), fin = function(){ if (w.g) { w.g.parent && w.g.parent.remove(w.g); if (w.g.userData.h && window.__PS_HUMAN__) __PS_HUMAN__.drop(w.g.userData.h); } return false; };
    var s = (now - w.dep) / 1000 * 1.3, qd = (w.inb ? 'e' : 's') + q.sd; if (w.capS != null) s = Math.min(s, w.capS); if (last[qd] != null) s = Math.min(s, last[qd] - (s > q.La - 2 || !w.inb ? q.gap : 1)); if (w.sq != null) s = Math.max(w.sq, Math.min(s, w.sq + 1.5 * Math.min(0.2, (now - w.sqT) / 1000))); w.sqT = now;   /* place libérée devant : on reprend la marche, sans bond */ var held = w.sq != null && s - w.sq < 0.002 && s > 0; w.sq = s; last[qd] = s;
    if (s < 0) { if (w.g) w.g.visible = false; return true; }
    if (!w.g) { w.g = person(w.p, w.crew); if (!w.g) return true; anc().add(w.g); }
    if (s >= q.Lp) { if (w.inb && !q.siege && w.g.userData.h && window.__PS_CABIN_IN__) { AC2.place(w, q.Lp, true); w.g.userData.h.acc = null; AC2.frame(w.g.userData.h); var ci = __PS_CABIN_IN__(w, anc()); if (ci === 'wait') { w.capS = s; return true; } if (ci) return false; }
      if (w.inb && q.siege && w.g) { w.fini = 1; var suivant = GW.some(function(o){ return o !== w && o.inb && !o.fini && (o.sq || 0) > q.La + q.N * q.pas - 0.3 && AC2.pour(o).sd === q.sd && AC2.pour(o).dz === q.dz; }); if (AC2.open > 0 && !suivant) { AC2.place(w, q.Lp, true); return true; } }   /* assis : reste visible jusqu'à la fermeture de la porte (ou de la verrière) */ return fin(); }
    w.g.visible = true; AC2.place(w, s, held); return true; }); }
(function gt(){ requestAnimationFrame(gt); try { groundTick(); } catch (e) { B.err = String(e && e.stack || e); } })();   /* à chaque image (avant : 20 fois par seconde, mouvement saccadé) */
/* « 👁 Voir » (demande de l'auteur du 13/12/2026 11:00 : « un bouton Voir pour voir les personnages entrer dans l'avion ») :
   replay() rejoue la montée à bord en 3D sans toucher à ce qui est validé ; la vue « emb » place la caméra à l'extérieur, au-dessus
   de la passerelle (ou devant l'appareil sans passerelle), tournée vers la porte avant gauche. */
function replay(k, L, gap, walk){ if (!ok()) { groundBoard(k, L, gap, walk); return 0; } B.replayUntil = performance.now() + 4e5; var D = board(k, L, gap, walk);
  B.replayUntil = performance.now() + D + (L.length * gap + walk + 12) * 1000; return D; }
function camLocal(){ var por = (typeof camera !== 'undefined' && camera.aspect < 1) ? 0.9 : 1;   /* téléphone en portrait : plus de recul pour voir toute la passerelle */
  if (ok() && B.g && B.geo) { var G = B.geo, c0 = [-G.R - 8 - 13 * por, G.yf + 4 + 4 * por, G.zd + 4 + 13 * por], t0 = [-G.R - 8, G.yf - 1, G.zd - 5];
    /* 15/12 18:18 : la caméra suit la personne qui avance dans la passerelle (on la voit marcher jusqu'à la porte), puis revient sur la porte */
    var wv = B.walkers.filter(function(w){ return w.g && w.g.visible; }).sort(function(a, b){ return b.g.position.x - a.g.position.x; }), wk = wv.filter(function(w){ return w.g.position.x < -G.R - 1.2; })[0] || wv[0],   /* la personne la plus avancée encore dans la passerelle (pas déjà dans l'embrasure) */ tt = wk ? [wk.g.position.x, wk.g.position.y + 0.9, wk.g.position.z] : [-G.R - 1, G.yf + 0.9, G.zd];
    var nw = performance.now(), k = B.ct ? 1 - Math.exp(-Math.min(0.5, (nw - (B.ctT || nw)) / 1000) * 4) : 1; B.ctT = nw; B.ct = B.ct || tt.slice(); for (var i = 0; i < 3; i++) B.ct[i] += (tt[i] - B.ct[i]) * k;
    var off = [-3.6 - 0.6 * por, 0.85, 1.1 + 0.3 * por];   /* 16/12 16:36 : caméra dans la passerelle, derrière la personne, à hauteur d'homme — on la voit marcher et franchir la porte */ return { c: [B.ct[0] + off[0], B.ct[1] + off[1], B.ct[2] + off[2]], t: B.ct.slice(), g: B.g }; }
  var qc = __PS_ACCES__.cam(GW, por); return { c: qc.c, t: qc.t, g: ANC && ANC.userData.lat != null ? ANC : MODEL }; }
if (typeof placeCamera === 'function') (function(){ var _pcE = placeCamera;
function xray(on){ try { if (!B.g || B.xr === on) return; B.xr = on; [].concat(B.tun || [], B.cab ? [B.cab] : [], B.rot || []).forEach(function(G){ G.traverse(function(o){ if (!o.isMesh || !o.material || o.userData.sol) return; var m = o.material;
    if (on) { if (!o.userData.xr) { o.userData.xr = { m: m }; o.material = m.clone(); } o.material.transparent = true; o.material.opacity = 0.28; o.material.depthWrite = false; }
    else if (o.userData.xr) { o.material.dispose(); o.material = o.userData.xr.m; o.userData.xr = null; } }); }); } catch (e) {} }   /* vue « Voir » : passerelle en transparence pour suivre les personnages */
/* 16/12 19:16 (« la poignée de la valise doit se trouver dans la main du personnage ») : à chaque image, la valise est tirée par la main :
   la poignée est placée dans la main (os de la main du côté de la valise), les roues au sol derrière, inclinaison qui en découle. */
/* 24/12/2026 : fait par acces.ts (sac), après la pose du corps, pour tous les personnages */
placeCamera = function(){ syncAnc(); try { if (GD && GD.markers) GD.markers.visible = view !== 'emb' && S.onGround;   /* pastilles de la visite extérieure : au sol seulement */ } catch (e) {} xray(view === 'emb' || (B.walkers.length > 0 && (view === 'ext' || view === 'sol' || view === 'ck' || view === 'walk')));   /* 16/12 16:36 : aussi depuis le poste (vitre latérale) et à pied */   /* 16/12 : passerelle vitrée pendant l'embarquement, on voit les personnes entrer */ if (view !== 'emb') return _pcE.apply(this, arguments);
  view = 'ext'; var r; try { r = _pcE.apply(this, arguments); } finally { view = 'emb'; }
  try { var q = camLocal(); q.g.updateMatrixWorld(true); var c = q.g.localToWorld(new THREE.Vector3(q.c[0], q.c[1], q.c[2])), t = q.g.localToWorld(new THREE.Vector3(q.t[0], q.t[1], q.t[2]));
    /* 13/12 17:30 : glisser = tourner autour de la passerelle, pincer / molette / 🔍 = s'approcher jusqu'aux vitres (regard LK du moteur) */
    var vx = c.x - t.x, vy = c.y - t.y, vz = c.z - t.z, r0 = Math.hypot(vx, vy, vz) || 1, rr = r0 * Math.max(0.22, Math.min(2.5, LK.zoom || 1));
    var el = Math.max(0.04, Math.min(1.35, Math.asin(vy / r0) - (LK.pitch || 0) * 0.6)), az = Math.atan2(vx, vz) - (LK.yaw || 0);
    camera.position.set(t.x + rr * Math.cos(el) * Math.sin(az), t.y + rr * Math.sin(el), t.z + rr * Math.cos(el) * Math.cos(az)); camera.up.set(0, 1, 0); camera.lookAt(t);
    var asp = camera.aspect || 1, f = Math.min(85, Math.max(50, 2 * Math.atan(Math.tan(22.5 * Math.PI / 180) / asp) * 180 / Math.PI));   /* au moins 45° de champ horizontal */
    if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
    SKY.mesh.position.copy(camera.position); SKY.stars.position.copy(camera.position); } catch (e) {}
  return r; }; })();
function zoom(z){ try { if (z === 'in') LK.tz = Math.max(0.22, LK.tz * 0.7); else if (z === 'out') LK.tz = Math.min(2.5, LK.tz * 1.4); else if (z === 'glass') { LK.tz = 0.3; LK.ty = 0.35; LK.tp = 0.25; } else if (z === 'reset') { LK.ty = LK.tp = 0; LK.tz = 1; } } catch (e) {} }
function vider(){ clearWalk(); groundClear(); B.replayUntil = B.debUntil = 0; }
window.__PS_BRIDGE__ = { vider: vider, B: B, board: board, build: build, wanted: wanted, deplane: deplane, replay: replay, camLocal: camLocal, zoom: zoom, anc: function(){ return ANC; }, ground: function(){ return GW; } };
})();`;
