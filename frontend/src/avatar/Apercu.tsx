/** Aperçu 3D de l'avatar : le même personnage que dans le simulateur (mêmes modèles, même code), sans ouvrir le simulateur. */
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { APPEAR_EXT } from '../legacy-ext/apparence';
import { HUMAN_EXT, HUMAN_DATA_OBJ } from '../legacy-ext/humains';
import { AVATAR_EXT } from '../legacy-ext/avatar';
import type { Apparence, Visage } from './modele';

/** Le code des personnages est celui du moteur : il est posé une fois dans la page (window.THREE est une copie, le module d'origine ne change pas). */
interface Humain { obj: THREE.Object3D; play: (n: string, f: number) => void; mixer: THREE.AnimationMixer }
interface Moteur { ready: () => boolean; onReady: (f: () => void) => void; make: (o: unknown) => Humain | null; drop: (h: Humain) => void }
function moteur(): Moteur { const w = window as any; if (!w.__PS_HUMAN__) { w.THREE = { ...THREE }; w.__PS_HUMAN_DATA__ ??= HUMAN_DATA_OBJ; for (const s of [APPEAR_EXT, HUMAN_EXT, AVATAR_EXT]) { const e = document.createElement('script'); e.textContent = s; document.body.appendChild(e); e.remove(); } } if (!w.__PS_HUMAN__) throw new Error('personnages 3D indisponibles'); return w.__PS_HUMAN__; }

interface Props { sexe: 'm' | 'f'; a: Apparence; role: 'cdb' | 'opl'; vis: Visage | null }
export function Apercu(p: Props) {
  const ref = useRef<HTMLDivElement>(null), der = useRef<Props & { vue: string }>({ ...p, vue: 'visage' }), S = useRef<{ poser: () => void } | null>(null), [vue, setVue] = useState<'visage' | 'corps'>('visage'), [pret, setPret] = useState(false), [err, setErr] = useState('');
  der.current = { ...p, vue };
  useEffect(() => {
    const el = ref.current!; let fini = false, h: Humain | null = null, cle = '', ang = 0.35, t0 = 0, raf = 0, tire: [number, number] | null = null, r: THREE.WebGLRenderer, HU: Moteur;
    try { HU = moteur(); r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { setErr('L\'aperçu 3D ne fonctionne pas sur cet appareil. Tes choix sont quand même enregistrés.'); return; }
    const C = r.domElement; C.tabIndex = 0; C.setAttribute('role', 'img'); C.setAttribute('aria-label', 'Personnage 3D : glisse, ou flèches gauche et droite, pour le tourner'); el.appendChild(C); r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    const sc = new THREE.Scene(), l = new THREE.DirectionalLight(0xffffff, 0.75), cam = new THREE.PerspectiveCamera(22, 1, 0.05, 20); sc.add(new THREE.HemisphereLight(0xffffff, 0x9aa4ad, 0.85)); l.position.set(1.4, 2.6, 3); sc.add(l);
    const cadre = () => { const w = el.clientWidth, k = el.clientHeight; if (!w || !k) return; r.setSize(w, k, false); cam.aspect = w / k; const s = h ? h.obj.scale.y : 1; if (der.current.vue === 'visage') { cam.position.set(0, 1.62 * s, 1.35 * s); cam.lookAt(0, 1.585 * s, 0); } else { cam.position.set(0, 1.05 * s, 5.4); cam.lookAt(0, 0.9 * s, 0); } cam.updateProjectionMatrix(); };
    const poser = () => { if (fini) return; if (!HU.ready()) { HU.onReady(poser); return; } const d = der.current, k = JSON.stringify([d.sexe, d.a, d.role, d.vis?.img.slice(-60)]); if (k !== cle) { cle = k; if (h) { sc.remove(h.obj); HU.drop(h); } h = HU.make({ sex: d.sexe, crew: true, pilot: true, rank: d.role === 'opl' ? 3 : 4, av: d.a, vis: d.vis }); if (h) { sc.add(h.obj); h.play('Idle_Loop', 0); h.mixer.update(0.3); setPret(true); } } cadre(); };
    const boucle = (t: number) => { raf = requestAnimationFrame(boucle); if (t - t0 < 45 || !h) return; t0 = t; h.obj.rotation.y = ang; r.render(sc, cam); el.dataset.im = String(+(el.dataset.im || 0) + 1); }; raf = requestAnimationFrame(boucle);
    const bas = (e: PointerEvent) => { tire = [e.clientX, ang]; C.setPointerCapture(e.pointerId); }, bouge = (e: PointerEvent) => { if (tire) ang = tire[1] + (e.clientX - tire[0]) / 90; }, haut = () => { tire = null; }, touche = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') ang -= 0.2; else if (e.key === 'ArrowRight') ang += 0.2; else return; e.preventDefault(); };
    C.addEventListener('pointerdown', bas); C.addEventListener('pointermove', bouge); C.addEventListener('pointerup', haut); C.addEventListener('pointercancel', haut); C.addEventListener('keydown', touche); (el as any).__angle = (a: number) => { ang = a; };
    const ro = new ResizeObserver(cadre); ro.observe(el); S.current = { poser }; poser();
    return () => { fini = true; S.current = null; cancelAnimationFrame(raf); ro.disconnect(); if (h) HU.drop(h); C.remove(); r.dispose(); r.forceContextLoss(); };
  }, []);
  useEffect(() => { const t = setTimeout(() => S.current?.poser(), 80); return () => clearTimeout(t); }, [p.sexe, p.a, p.role, p.vis, vue]);
  return <div className="ava-v"><div ref={ref} className="ava-3" />
    {err ? <p role="alert">{err}</p> : <p className="wp-sub">{pret ? 'Glisse le doigt sur le personnage pour le tourner.' : 'Chargement du personnage…'}</p>}
    <div className="ava-b" role="group" aria-label="Cadrage"><button type="button" aria-pressed={vue === 'visage'} onClick={() => setVue('visage')}>Visage</button><button type="button" aria-pressed={vue === 'corps'} onClick={() => setVue('corps')}>En pied</button></div></div>;
}
