// Vue éclatée en 3D : l'appareil entier → une partie → une structure → une pièce. Six vues fixes et rotation libre, à chaque niveau.
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { modele, type Modele, type Part } from './modele3d';
import { MAT, NAT, matiere, type Struct } from './structuresDonnees';
import type { Ac } from './donnees';

export type Vue = 'piece' | 'nature' | 'matiere';
const VUES6: [string, string, number, number][] = [['gauche', 'Gauche', 0, 0], ['droite', 'Droite', Math.PI, 0], ['dessus', 'Dessus', 0, Math.PI / 2 - 0.001], ['dessous', 'Dessous', 0, -Math.PI / 2 + 0.001], ['avant', 'Avant', -Math.PI / 2, 0], ['arriere', 'Arrière', Math.PI / 2, 0]];
const LIBRE: [number, number] = [-0.6, 0.38];
const PAL = ['#3c7fb8', '#c0662a', '#2f8f6a', '#9a55a8', '#c04a52', '#7d9236', '#5570b5', '#c29a35', '#2f9aa3', '#a8705a'];
/** Aspect réel approché, pour l'appareil monté. */
const VRAI: Record<string, string> = { al: '#d5dde4', ac: '#8d98a3', ti: '#a9a59b', ni: '#77706a', cu: '#c17f4a', cf: '#cbd3da', gf: '#e6e2d6', co: '#d8c48a', ve: '#4f7fa6', pl: '#6d9cc0', ca: '#2b2f33', mo: '#e2c37c', te: '#39597f', el: '#d64a3a', fl: '#c98a2b', xx: '#6b7680' };
export type Niv = { t: 'avion' } | { t: 'zone'; z: string } | { t: 'struct'; i: string };
const caches = new Map<string, Modele>();
export const leModele = (a: Ac, ids: string[]) => { let m = caches.get(a.id); if (!m) { m = modele(a.id, a.sil, ids); caches.clear(); caches.set(a.id, m); } return m; };
export const webgl = (() => { let v: boolean | undefined; return () => { if (v === undefined) try { const c = document.createElement('canvas'); v = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { v = false; } return v; }; })();

type Etiq = { k: string; t: string; n: string; x: number; y: number; X: number; Y: number; sel: boolean };
export function Eclate3D({ a, L, v, garde, k, p, niv, setNiv, choisir }: { a: Ac; L: Struct[]; v: Vue; garde: (s: Struct, j: number) => boolean; k: number; p: number; niv: Niv; setNiv: (n: Niv) => void; choisir: (k: number, p: number) => void }) {
  const M = useMemo(() => leModele(a, L.map((s) => s.id)), [a, L]), box = useRef<HTMLDivElement>(null), S = useRef<ReturnType<typeof scene> | null>(null), [vue, setVue] = useState('libre'), [e, setE] = useState(0), [et, setEt] = useState<Etiq[]>([]), [grand, setGrand] = useState(false);
  const idx = useMemo(() => new Map(L.map((s, i) => [s.id, i])), [L]);
  const montre = useMemo(() => M.parts.map((q) => (niv.t === 'avion' ? e > 0.02 ? !q.i.includes('/lot') || q.ext : q.ext : niv.t === 'zone' ? q.r === niv.z : q.i === niv.i)), [M, niv, e > 0.02]);
  /* une partie qui ne compte que quelques structures (moteur, train, dérive) : on numérote directement leurs pièces */
  const peu = niv.t === 'zone' && new Set(M.parts.filter((q) => q.r === niv.z).map((q) => q.s)).size <= 3;
  const exemplaires = niv.t === 'struct' ? [...new Set(M.parts.filter((q) => q.s === niv.i.split('/')[1] && !q.i.includes('/lot')).map((q) => q.i))] : [];
  const zoneDe = niv.t === 'zone' ? niv.z : niv.t === 'struct' ? niv.i.split('/')[0] : '';
  const refs = useRef({ L, idx, k, p, niv, choisir, setNiv }); refs.current = { L, idx, k, p, niv, choisir, setNiv };
  /* scène : une par appareil */
  useEffect(() => { const s = scene(box.current!, M, (q) => { const r = refs.current, i = r.idx.get(q.s) ?? 0; if (r.niv.t === 'avion') { r.setNiv({ t: 'zone', z: q.r }); } else if (r.niv.t === 'zone') { r.choisir(i, q.p); r.setNiv({ t: 'struct', i: q.i }); } else r.choisir(i, q.p); }, setEt, () => setVue('libre')); S.current = s; (window as unknown as Record<string, unknown>).__ST3D__ = s; return () => { s.fin(); S.current = null; }; }, [M]);
  /* couleurs, pièces montrées, écart, étiquettes */
  useEffect(() => { const s = S.current; if (!s) return;
    const coul = (q: Part) => { const st = L[idx.get(q.s)!], m = matiere(a.id, q.s, q.p, st.p[q.p].m); return v === 'matiere' ? MAT[m].c : v === 'nature' ? NAT[st.p[q.p].k].c : q.col ? q.col : niv.t === 'avion' && e < 0.02 ? VRAI[m] : niv.t === 'struct' ? PAL[q.p % PAL.length] : PAL[(idx.get(q.s)! + (q.p % 2) * 3) % PAL.length]; };
    s.peindre(M.parts.map((q, i) => ({ vu: montre[i], c: coul(q), eteint: !garde(L[idx.get(q.s)!], q.p), sel: niv.t === 'struct' && idx.get(q.s) === k && q.p === p }))); }, [M, montre, v, garde, k, p, niv, e < 0.02, L, idx, a.id]);
  useEffect(() => { S.current?.niveau(niv.t, niv.t === 'zone' ? (peu ? Object.fromEntries(L.flatMap((s, i) => s.p.map((q, h) => [s.id + ' ' + h, [`${i + 1}.${h + 1}`, `${s.n} : ${q.n}`]]))) : Object.fromEntries(L.map((s, i) => [s.id, [String(i + 1), s.n]]))) : niv.t === 'struct' ? Object.fromEntries((L[idx.get(niv.i.split('/')[1])!]?.p || []).map((q, i) => [String(i), [String(i + 1), q.n]])) : Object.fromEntries(M.zones.map((z, i) => [z.id, [String(i + 1), z.n]])), montre); setE(niv.t === 'avion' ? 0 : 1); if (niv.t === 'avion') S.current?.ecart(0, true); else { S.current?.ecart(0, true); S.current?.ecart(1, false); } }, [M, niv]);
  const curseur = (x: number) => { setE(x); S.current?.ecart(x, true, montre); };
  const poser = (n: string) => { setVue(n); const q = VUES6.find((x) => x[0] === n); S.current?.camera(q ? q[2] : LIBRE[0], q ? q[3] : LIBRE[1]); };
  const nz = M.zones.find((z) => z.id === zoneDe), st = niv.t === 'struct' ? L[idx.get(niv.i.split('/')[1])!] : undefined, part = niv.t === 'struct' ? M.parts.filter((q) => q.i === niv.i && q.p === p) : [], j = niv.t === 'struct' ? exemplaires.indexOf(niv.i) : 0;
  const ouvrirEt = (q: Etiq) => { if (niv.t === 'avion') setNiv({ t: 'zone', z: q.k }); else if (niv.t === 'zone') { const [sk, pk] = q.k.split(' '), c = M.parts.filter((x) => x.r === niv.z && x.s === sk && (!pk || x.p === +pk)), b = c.find((x) => !x.i.includes('/lot')) || c[0]; choisir(idx.get(sk)!, +(pk || 0)); setNiv({ t: 'struct', i: b.i }); } else choisir(k, +q.k); };
  return <section className={'e3' + (grand ? ' grand' : '')} aria-label={`Modèle éclaté en 3D : ${a.n}`}>
    <nav className="e3-fil" aria-label="Où tu es"><button type="button" aria-current={niv.t === 'avion'} onClick={() => setNiv({ t: 'avion' })}>Appareil entier</button>{nz && <>› <button type="button" aria-current={niv.t === 'zone'} onClick={() => setNiv({ t: 'zone', z: nz.id })}>{nz.n}</button></>}{st && <>› <b>{st.n}</b></>}</nav>
    <div className="ae-f e3-v" role="group" aria-label="Vue">{VUES6.map(([id, n]) => <button key={id} type="button" aria-pressed={vue === id} onClick={() => poser(id)}>{n}</button>)}<button type="button" aria-pressed={vue === 'libre'} onClick={() => poser('libre')}>En biais</button><button type="button" onClick={() => { setGrand(!grand); setTimeout(() => S.current?.taille(), 60); }}>{grand ? 'Réduire' : 'Plein écran'}</button></div>
    <div className="e3-c" ref={box} tabIndex={0} role="application" aria-label="Modèle 3D : glisse pour tourner, pince ou molette pour zoomer, touche une pièce pour l'ouvrir" onKeyDown={(ev) => { const q = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[ev.key]; if (q) { ev.preventDefault(); S.current?.tourne(q[0], q[1]); } }}>
      <svg className="e3-t" aria-hidden="true">{et.map((q) => <path key={q.k} d={`M${q.x} ${q.y} L${q.X} ${q.Y}`} />)}</svg>
      {et.map((q) => <button key={q.k} type="button" className={'e3-n' + (q.sel || (niv.t === 'struct' && +q.k === p) ? ' sel' : '')} style={{ left: q.X, top: q.Y }} title={q.n} aria-label={q.n} onClick={() => ouvrirEt(q)}>{q.t}</button>)}
    </div>
    <label className="cx-cur">{e < 0.03 ? 'Monté' : e > 0.97 ? 'Éclaté' : `Écarté à ${Math.round(e * 100)} %`}<input type="range" min="0" max="100" value={Math.round(e * 100)} onChange={(ev) => curseur(+ev.target.value / 100)} /></label>
    <p className="ae-aide" role="status">{niv.t === 'avion' ? 'Touche une partie de l\'appareil : elle se sépare. Glisse pour tourner, pince pour zoomer.' : niv.t === 'zone' ? `${nz?.n} : touche une structure pour voir ses pièces.` : <><b>{part[0]?.n || st?.p[p]?.n}</b>{part.length > 1 && [...new Set(part.map((q) => q.n).filter(Boolean))].length > 1 && ` : ${[...new Set(part.map((q) => q.n).filter(Boolean))].join(', ')}`}</>}</p>
    {exemplaires.length > 1 && <p className="ae-pager"><button type="button" onClick={() => setNiv({ t: 'struct', i: exemplaires[(j - 1 + exemplaires.length) % exemplaires.length] })}>← Autre</button><span>exemplaire {j + 1} / {exemplaires.length}</span><button type="button" onClick={() => setNiv({ t: 'struct', i: exemplaires[(j + 1) % exemplaires.length] })}>Autre →</button></p>}
    <div className="ae-puces e3-l">{et.slice().sort((x, y) => { const [a1, a2 = 0] = x.t.split('.').map(Number), [b1, b2 = 0] = y.t.split('.').map(Number); return a1 - b1 || a2 - b2; }).map((q) => <button key={q.k} type="button" aria-pressed={niv.t === 'struct' && +q.k === p} onClick={() => ouvrirEt(q)}>{q.t}. {q.n}</button>)}</div>
  </section>;
}

/* ---------- scène ---------- */
type Peint = { vu: boolean; c: string; eteint: boolean; sel: boolean };
function scene(el: HTMLElement, M: Modele, touche: (q: Part) => void, dire: (e: Etiq[]) => void, libre: () => void) {
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.01, 2000); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); el.prepend(R.domElement);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x6f8090, 0.66)); const lum = new THREE.DirectionalLight(0xffffff, 0.46); sc.add(lum); const l2 = new THREE.DirectionalLight(0xffffff, 0.12); sc.add(l2);
  const RR = new Map(M.zones.map((z) => [z.id, new THREE.Vector3(...z.R)])), G = new THREE.Group(); sc.add(G);
  const O = M.parts.map((q, i) => { const m = q.pts ? new THREE.Points(q.g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false })) : new THREE.Mesh(q.g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide })); m.userData.i = i; G.add(m); return m; });
  let yaw = LIBRE[0], pit = LIBRE[1], yv = yaw, pv = pit, zoom = 1, pan = new THREE.Vector2(), t = 0, but = 0, niveau: Niv['t'] = 'avion', noms: Record<string, string[]> = {}, vus = M.parts.map((q) => q.ext), cible = new THREE.Vector3(), dist = 10, sauteC = true, raf = 0, W = 1, H = 1, mort = false;
  const centre = new THREE.Vector3(), demi: THREE.Vector3[] = [], dep = M.parts.map(() => new THREE.Vector3());
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const place = (x: number) => { M.parts.forEach((q, i) => { const d = dep[i].set(0, 0, 0); if (niveau === 'avion') d.addScaledVector(RR.get(q.r)!, x).addScaledVector(new THREE.Vector3(...q.A), x * 0.8).addScaledVector(new THREE.Vector3(...q.B), x * 0.35); else if (niveau === 'zone') d.addScaledVector(new THREE.Vector3(...q.A), x).addScaledVector(new THREE.Vector3(...q.B), x); else d.addScaledVector(new THREE.Vector3(...q.B), x); O[i].position.copy(d); }); };
  /* cadre : enveloppe de ce qui est montré, à l'écart voulu */
  const cadrer = (x: number) => { place(x); const b = new THREE.Box3(), pts: THREE.Vector3[] = []; M.parts.forEach((q, i) => { if (!vus[i]) return; const g = q.g.boundingBox!; for (let c = 0; c < 8; c++) { const w = new THREE.Vector3(c & 1 ? g.max.x : g.min.x, c & 2 ? g.max.y : g.min.y, c & 4 ? g.max.z : g.min.z).add(dep[i]); pts.push(w); b.expandByPoint(w); } }); if (b.isEmpty()) return; b.getCenter(centre); demi.length = 0; demi.push(...pts.map((w) => w.sub(centre))); place(t); };
  const axes = (y: number, p: number) => { const f = new THREE.Vector3(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)), r = new THREE.Vector3(Math.cos(y), 0, -Math.sin(y)); return { f, r, u: new THREE.Vector3().crossVectors(f, r) }; };
  const voulu = () => { const { f, r, u } = axes(yv, pv), th = Math.tan((cam.fov / 2) * Math.PI / 180), tw = th * cam.aspect; let d = 0.02; for (const w of demi) { const z = w.dot(f); d = Math.max(d, z + Math.abs(w.dot(u)) / (th * 0.84), z + Math.abs(w.dot(r)) / (tw * 0.88)); } return d; };
  const dessine = () => { raf = 0; if (mort) return; let bouge = false; const vite = calm ? 1 : 0.18, va = (a: number, b: number) => { if (Math.abs(a - b) < 0.002) return b; bouge = true; return a + (b - a) * vite; };
    if (t !== but) { t = va(t, but); place(t); } yaw = va(yaw, yv); pit = va(pit, pv); const d = voulu(); if (sauteC) { dist = d; cible.copy(centre); sauteC = false; } else { if (Math.abs(dist - d) > d * 0.004) { dist += (d - dist) * (calm ? 1 : 0.22); bouge = true; } else dist = d; if (cible.distanceTo(centre) > d * 0.002) { cible.lerp(centre, calm ? 1 : 0.22); bouge = true; } else cible.copy(centre); }
    const { f, r, u } = axes(yaw, pit), D = dist / zoom, c = cible.clone().addScaledVector(r, -pan.x * D).addScaledVector(u, -pan.y * D); cam.position.copy(c).addScaledVector(f, D); cam.up.copy(u); cam.lookAt(c); cam.near = D / 200; cam.far = D * 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); lum.position.copy(f).addScaledVector(u, 0.9).addScaledVector(r, -0.6); l2.position.copy(u).negate().addScaledVector(r, 0.8); R.render(sc, cam);
    if (bouge) demande(); etiqueter(!bouge); };
  const demande = () => { if (!raf && !mort) raf = requestAnimationFrame(dessine); };
  const etiqueter = (net: boolean) => { if (!net) { if (etVide) return; etVide = true; dire([]); return; } etVide = false; const P = new Map<string, { c: THREE.Vector3; n: number }>(); M.parts.forEach((q, i) => { if (!vus[i] || !O[i].visible) return; const cle = niveau === 'avion' ? q.r : niveau === 'zone' ? (noms[q.s] ? q.s : q.s + ' ' + q.p) : String(q.p); if (!noms[cle]) return; const w = q.c.clone().add(dep[i]); const lot = q.i.includes('/lot'), o = P.get(cle); if (niveau === 'avion') { if (o) { o.c.add(w); o.n++; } else P.set(cle, { c: w, n: 1 }); } else if (!o || (o.n === 0 && !lot)) P.set(cle, { c: w, n: lot ? 0 : 1 }); });
    const E: Etiq[] = []; P.forEach((o, cle) => { const w = o.c.clone(); if (niveau === 'avion') w.multiplyScalar(1 / o.n); w.project(cam); const x = (w.x + 1) / 2 * W, y = (1 - w.y) / 2 * H; if (w.z > 1 || x < -5 || y < -5 || x > W + 5 || y > H + 5) return; const dx = x - W / 2, dy = y - H / 2, n = Math.hypot(dx, dy) || 1; E.push({ k: cle, t: noms[cle][0], n: noms[cle][1], x, y, X: x + dx / n * 34, Y: y + (dy / n || -1) * 34, sel: false }); });
    const e = W < 500 ? 25 : 31; for (let it = 0; it < 90; it++) { let ok = true; for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { let dx = E[j].X - E[i].X, dy = E[j].Y - E[i].Y, d = Math.hypot(dx, dy); if (d < e) { ok = false; if (d < 0.1) { dx = Math.cos(i + j); dy = Math.sin(i + j); d = 1; } const q = (e - d) / 2 + 0.5; E[i].X -= dx / d * q; E[i].Y -= dy / d * q; E[j].X += dx / d * q; E[j].Y += dy / d * q; } } for (const q of E) { q.X = Math.max(14, Math.min(W - 14, q.X)); q.Y = Math.max(14, Math.min(H - 14, q.Y)); } if (ok) break; } dire(E); };
  let etVide = true;
  const taille = () => { W = el.clientWidth; H = el.clientHeight; if (!W || !H) return; R.setSize(W, H); cam.aspect = W / H; sauteC = true; demande(); }; const ro = new ResizeObserver(taille); ro.observe(el); taille();
  /* doigts et souris */
  const D = new Map<number, [number, number]>(); let parcouru = 0, ecartD = 0; const rc = new THREE.Raycaster();
  const viser = (x: number, y: number): Part | undefined => { const b = R.domElement.getBoundingClientRect(); rc.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2), cam); const h = rc.intersectObjects(O.filter((o, i) => vus[i] && !M.parts[i].pts && !o.userData.eteint), false)[0]; return h && M.parts[h.object.userData.i]; };
  /* pièce fine ratée de peu : on cherche autour du doigt, de plus en plus loin */
  const viserLarge = (x: number, y: number) => { let q = viser(x, y); for (const r of [5, 10, 16]) for (let k = 0; k < 8 && !q; k++) q = viser(x + r * Math.cos(k * Math.PI / 4), y + r * Math.sin(k * Math.PI / 4)); return q; };
  const cv = R.domElement; cv.style.touchAction = 'none'; cv.addEventListener('pointerdown', (ev) => { cv.setPointerCapture(ev.pointerId); D.set(ev.pointerId, [ev.clientX, ev.clientY]); if (D.size === 1) parcouru = 0; ecartD = 0; });
  cv.addEventListener('pointermove', (ev) => { const o = D.get(ev.pointerId); if (!o) { cv.style.cursor = viser(ev.clientX, ev.clientY) ? 'pointer' : 'grab'; return; } const dx = ev.clientX - o[0], dy = ev.clientY - o[1]; parcouru += Math.abs(dx) + Math.abs(dy); D.set(ev.pointerId, [ev.clientX, ev.clientY]); if (parcouru < 6) return;
    if (D.size === 1) { if (ev.shiftKey) { pan.x += dx / H * 0.42; pan.y -= dy / H * 0.42; } else { yv -= dx * 0.008; pv = Math.max(-1.569, Math.min(1.569, pv + dy * 0.008)); yaw = yv; pit = pv; libre(); } } else { const [p, q] = [...D.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (ecartD) zoom = Math.max(0.5, Math.min(14, zoom * d / ecartD)); ecartD = d; pan.x += dx / H * 0.21; pan.y -= dy / H * 0.21; } demande(); });
  const leve = (ev: PointerEvent) => { const seul = D.size === 1; if (!D.delete(ev.pointerId)) return; ecartD = 0; if (seul && parcouru < 6 && ev.type === 'pointerup') { const q = viserLarge(ev.clientX, ev.clientY); if (q) touche(q); } }; cv.addEventListener('pointerup', leve); cv.addEventListener('pointercancel', leve);
  cv.addEventListener('wheel', (ev) => { if (!ev.ctrlKey && !document.fullscreenElement && zoom <= 1 && ev.deltaY > 0) return; ev.preventDefault(); zoom = Math.max(1, Math.min(14, zoom * Math.exp(-ev.deltaY * 0.0015))); demande(); }, { passive: false });
  return {
    peindre(L: Peint[]) { L.forEach((q, i) => { const o = O[i], m = o.material as THREE.MeshLambertMaterial; o.visible = q.vu; o.userData.eteint = q.eteint; m.color.set(q.eteint ? '#dfe6ec' : q.c); if (m.emissive) m.emissive.set(q.sel ? '#7a0d0d' : '#000000'); m.transparent = q.eteint; m.opacity = q.eteint ? 0.16 : 1; m.depthWrite = !q.eteint; if (q.sel) m.color.lerp(new THREE.Color('#ff2b2b'), 0.45); }); demande(); },
    niveau(n: Niv['t'], N: Record<string, string[]>, V: boolean[]) { niveau = n; noms = N; vus = V; zoom = 1; pan.set(0, 0); cadrer(n === 'avion' ? 0 : 1); },
    ecart(x: number, net: boolean, V?: boolean[]) { but = x; if (V) vus = V; if (net) { t = x; place(x); cadrer(x); if (V) sauteC = false; } else cadrer(x); demande(); },
    camera(y: number, p: number) { yv = y; pv = p; while (yv - yaw > Math.PI) yaw += 2 * Math.PI; while (yaw - yv > Math.PI) yaw -= 2 * Math.PI; zoom = 1; pan.set(0, 0); demande(); }, tourne(y: number, p: number) { yv += y; pv = Math.max(-1.569, Math.min(1.569, pv + p)); libre(); demande(); }, taille,
    etat: () => ({ niveau, t, but, yaw: yv, pit: pv, pieces: O.filter((o) => o.visible).length, total: O.length, perdus: M.perdus, pret: !raf, tri: R.info.render.triangles }), M, allumees: () => new Set(M.parts.filter((_, i) => !O[i].userData.eteint).map((q) => q.s + ' ' + q.p)).size,
    ou(i: number): [number, number] { const w = M.parts[i].c.clone().add(dep[i]).project(cam), b = cv.getBoundingClientRect(); return [b.left + (w.x + 1) / 2 * b.width, b.top + (1 - w.y) / 2 * b.height]; }, viser: (x: number, y: number) => { const q = viser(x, y); return q && { r: q.r, s: q.s, p: q.p, i: q.i }; },
    fin() { mort = true; cancelAnimationFrame(raf); ro.disconnect(); O.forEach((o) => (o.material as THREE.Material).dispose()); M.parts.forEach((q) => q.g.dispose()); R.dispose(); R.forceContextLoss(); cv.remove(); },
  };
}
