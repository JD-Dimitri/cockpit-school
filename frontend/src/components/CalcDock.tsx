// Calculatrice, Convertisseur et Aviation en fenêtres séparées (demande de l'auteur, 19/12/2026, sur ordinateur).
// - « Séparer » : le bloc quitte la fenêtre commune ; on le pose où l'on veut (barre de titre) et on règle sa taille (coin) ;
// - « Rendre visible » : le bloc reste affiché dans TOUS les espaces du site (cours, simulateur, plein écran, profil…) et
//   revient à la même place à la visite suivante. Sans cela, il se ferme quand on change d'espace ;
// - « Regrouper » : il revient dans la fenêtre commune.
// Les fenêtres vivent à la racine du site (App), pas dans une page : le calcul en cours n'est pas perdu en changeant d'espace.
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from 'react';
import CalcConvertWidget from '../modules/calc-convert';

export type Tool = 'calculator' | 'converter' | 'aviation';
type Variant = 'cours' | 'simulateur';
interface Pane { pinned: boolean; x: number; y: number; w: number; h: number; z: number; variant: Variant }
type Panes = Partial<Record<Tool, Pane>>;
export const TOOLS: Tool[] = ['calculator', 'converter', 'aviation'];
export const NAMES: Record<Tool, string> = { calculator: 'Calculatrice', converter: 'Convertisseur', aviation: 'Aviation' };
const KEY = 'ps-blocs-calcul', MIN_W = 300, MIN_H = 300, PC = '(min-width: 701px)';

function load(): Panes {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}'), out: Panes = {};
    for (const t of TOOLS) { const p = raw[t]; if (p && [p.x, p.y, p.w, p.h].every(Number.isFinite)) out[t] = { pinned: true, x: p.x, y: p.y, w: p.w, h: p.h, z: 1, variant: p.variant === 'cours' ? 'cours' : 'simulateur' }; }
    return out;
  } catch { return {}; }
}
let panes: Panes = load(), top = 1;
const subs = new Set<() => void>();
function set(next: Panes) {
  panes = next;
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(panes).filter(([, p]) => p!.pinned)))); } catch { /* stockage indisponible : places gardées pour la visite en cours */ }
  subs.forEach((f) => f());
}
const patch = (t: Tool, p: Partial<Pane>) => { if (panes[t]) set({ ...panes, [t]: { ...panes[t]!, ...p } }); };
const drop = (t: Tool) => { const n = { ...panes }; delete n[t]; set(n); };
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const usePanes = () => useSyncExternalStore(sub, () => panes);
export function usePC(): boolean {
  return useSyncExternalStore((f) => { const m = matchMedia(PC); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, () => matchMedia(PC).matches);
}
/** Toujours rattrapable : la barre de titre ne peut pas sortir de l'écran. */
const clamp = (p: { x: number; y: number; w: number; h: number }) => {
  const w = Math.min(Math.max(p.w, MIN_W), innerWidth - 8), h = Math.min(Math.max(p.h, MIN_H), innerHeight - 8);
  return { w, h, x: Math.min(Math.max(p.x, 4), innerWidth - w - 4), y: Math.min(Math.max(p.y, 4), innerHeight - h - 4) };
};
export function separate(t: Tool, variant: Variant, pinned: boolean) {
  if (panes[t]) return patch(t, { pinned: panes[t]!.pinned || pinned, z: ++top });
  const i = TOOLS.indexOf(t), w = 360;
  set({ ...panes, [t]: { pinned, variant, z: ++top, ...clamp({ x: 12 + i * (w + 12), y: 64, w, h: Math.min(600, innerHeight - 80) }) } });
}
export const raise = (t: Tool) => { const p = panes[t]; if (p) patch(t, { ...clamp(p), z: ++top }); };

/** Déplacement par la barre de titre. La capture du pointeur suit la souris même au-dessus du cadre du simulateur. */
export function Bar({ box, onMove, children }: { box: RefObject<HTMLDivElement | null>; onMove: (x: number, y: number) => void; children: ReactNode }) {
  const d = useRef<{ x: number; y: number } | null>(null);
  const place = (x: number, y: number) => { const r = box.current!.getBoundingClientRect(), c = clamp({ x, y, w: r.width, h: r.height }); onMove(c.x, c.y); };
  return (
    <div className="calc-bar" onPointerDown={(e) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest('button') || !matchMedia(PC).matches) return;
      const r = box.current!.getBoundingClientRect(); d.current = { x: e.clientX - r.left, y: e.clientY - r.top }; e.currentTarget.setPointerCapture(e.pointerId); e.preventDefault();
    }} onPointerMove={(e) => { if (d.current) place(e.clientX - d.current.x, e.clientY - d.current.y); }}
      onPointerUp={() => { d.current = null; }} onPointerCancel={() => { d.current = null; }}>{children}</div>
  );
}

function PaneWindow({ tool, pane }: { tool: Tool; pane: Pane }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // taille réglée à la souris (coin en bas à droite) : gardée avec la place
    const el = box.current!, ro = new ResizeObserver(() => { const w = el.offsetWidth, h = el.offsetHeight, p = panes[tool]; if (p && w && (Math.abs(p.w - w) > 1 || Math.abs(p.h - h) > 1)) patch(tool, { w, h }); });
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  const name = NAMES[tool], style: CSSProperties = { left: pane.x, top: pane.y, width: pane.w, height: pane.h, zIndex: 4500 + pane.z };
  return (
    <div ref={box} className="calc-pane" role="dialog" aria-label={name} data-tool={tool} data-variant={pane.variant} style={style}
      onPointerDown={(e) => { stop(e); if (pane.z !== top) patch(tool, { z: ++top }); }} onWheel={stop} onContextMenu={stop}
      onKeyDown={(e) => { if (e.key === 'Escape' && !pane.pinned) { stop(e); drop(tool); } }}>
      <Bar box={box} onMove={(x, y) => patch(tool, { x, y })}>
        <b>{name}</b>
        <button type="button" aria-pressed={pane.pinned} title="Garder ce bloc affiché dans tous les espaces" onClick={() => patch(tool, { pinned: !pane.pinned })}>{pane.pinned ? 'Toujours visible' : 'Rendre visible'}</button>
        <button type="button" onClick={() => drop(tool)} title="Remettre ce bloc dans la fenêtre commune">Regrouper</button>
        <button type="button" className="x" aria-label={'Fermer : ' + name} onClick={() => drop(tool)}>✕</button>
      </Bar>
      <CalcConvertWidget variant={pane.variant} tabs={[tool]} initialTab={tool} />
    </div>
  );
}

/** Placé une seule fois, dans App. « space » : espace courant ; les blocs non rendus visibles se ferment quand il change. */
export function CalcDock({ space }: { space: string }) {
  const list = usePanes(), pc = usePC(), first = useRef(space);
  useEffect(() => {
    if (first.current === space) return;
    first.current = space;
    if (TOOLS.some((t) => panes[t] && !panes[t]!.pinned)) set(Object.fromEntries(Object.entries(panes).filter(([, p]) => p!.pinned)));
  }, [space]);
  useEffect(() => {
    const fit = () => { if (!matchMedia(PC).matches) return; let n = panes; for (const t of TOOLS) { const p = n[t]; if (p) { const c = clamp(p); if (c.x !== p.x || c.y !== p.y || c.w !== p.w || c.h !== p.h) n = { ...n, [t]: { ...p, ...c } }; } } if (n !== panes) set(n); };
    fit(); addEventListener('resize', fit); return () => removeEventListener('resize', fit);
  }, []);
  if (!pc) return null;   // téléphone : la fenêtre commune reste en plein écran
  return <div className="calc-dock">{TOOLS.map((t) => list[t] && <PaneWindow key={t} tool={t} pane={list[t]!} />)}</div>;
}
