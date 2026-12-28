import { useEffect, useRef, useState } from 'react';
/** Sigles de la page (28/12/2026) : soulignement et boîte de définition sur toutes les pages (sigles.ts), et la liste de ceux qui sont à l'écran, utilisable au clavier. */
type Api = { liste: () => string[] }; let api: Api | null = null, data: Record<string, [string, string, string[]?]> = {};
export function SiglesActifs() {
  useEffect(() => {
    let fini = false;
    const t = setTimeout(() => void Promise.all([import('../glossaire'), import('../sigles')]).then(([G, S]) => {
      if (fini || api) return; const w = window as unknown as { __GLOSS_EXTRA__?: unknown }; data = G.glossData(true); w.__GLOSS_EXTRA__ ??= G.notionExtra; const g = G.makeGlossary(window, data);
      api = S.sigles(window, Object.keys(data).filter(S.estSigle), { voir: (k: string, r: DOMRect) => g.show(k, r, null), hors: '.notr-sigle' });
    }).catch(() => undefined), 300);
    return () => { fini = true; clearTimeout(t); };
  }, []);
  return null;
}
export function SiglesDeLaPage() {
  const [L, setL] = useState<string[] | null>(null), ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (L) ref.current?.showModal(); }, [L]);
  return <><button type="button" onClick={() => setL(api?.liste() ?? [])}>Sigles de cette page</button>
    {L && <dialog ref={ref} className="sgl-l" onClose={() => setL(null)} aria-labelledby="sgl-t"><h2 id="sgl-t">Sigles de cette page</h2>{L.length ? <dl>{L.map((k) => <div key={k}><dt><a href={'#/cours/glossaire/' + encodeURIComponent(k)} onClick={() => ref.current?.close()}>{data[k][0]}</a></dt><dd>{data[k][1]}</dd></div>)}</dl> : <p>Aucun sigle sur cette page.</p>}<button type="button" className="btn" onClick={() => ref.current?.close()}>Fermer</button></dialog>}</>;
}
