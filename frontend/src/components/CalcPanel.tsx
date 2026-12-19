// Fenêtre du calculateur (module calc-convert, intégré le 24/11/2026 à la demande de l'auteur).
// - version « simulateur » (formules et calculateurs) : simulateur en vol libre et en mode guidé ;
// - version « cours » (mini-cours, annexes, exemples, exercices) : simulateur en mode automatique et onglet COURS.
// Fenêtre à droite sur ordinateur, plein écran sur téléphone. Les clics et la molette ne passent pas au simulateur ;
// la frappe se fait dans la page (hors du cadre du moteur) : aucune commande de vol déclenchée.
// 19/12/2026 : déplaçable ; chaque onglet peut être séparé ou rendu visible partout (CalcDock.tsx).
import { useEffect, useRef, useState } from 'react';
import CalcConvertWidget from '../modules/calc-convert';
import { Bar, NAMES, TOOLS, raise, separate, usePC, usePanes, type Tool } from './CalcDock';

export function CalcPanel({ variant, onClose }: { variant: 'cours' | 'simulateur'; onClose: () => void }) {
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  const box = useRef<HTMLDivElement>(null);
  const panes = usePanes(), pc = usePC();
  const rest = pc ? TOOLS.filter((t) => !panes[t]) : TOOLS;
  const [want, setTab] = useState<Tool>('aviation');
  const tab = rest.includes(want) ? want : rest[0];
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  // Échap ferme la fenêtre où que soit le focus dans la page ; la fenêtre prend le focus à l'ouverture
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    box.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  // les trois blocs sont déjà séparés : on les remet au premier plan, rien d'autre à afficher (le vol reprend)
  useEffect(() => { if (!rest.length) { TOOLS.forEach(raise); close.current(); } }, [rest.length]);
  if (!rest.length) return null;
  return (
    <div ref={box} tabIndex={-1} className="sim-calc-window" role="dialog" aria-modal={!pc} aria-label="Calculatrice et formules" data-variant={variant}
      style={pc && pos ? { left: pos.x, top: pos.y, right: 'auto' } : undefined} onPointerDown={stop} onWheel={stop} onContextMenu={stop}>
      {pc && (
        <Bar box={box} onMove={(x, y) => setPos({ x, y })}>
          <b>{NAMES[tab]}</b>
          <button type="button" title="Garder ce bloc affiché dans tous les espaces" onClick={() => separate(tab, variant, true)}>Rendre visible</button>
          <button type="button" title="Poser ce bloc dans sa propre fenêtre" onClick={() => separate(tab, variant, false)}>Séparer</button>
        </Bar>
      )}
      <CalcConvertWidget variant={variant} tabs={rest} tab={tab} onTab={setTab} onClose={onClose} />
    </div>
  );
}
