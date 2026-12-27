/**
 * Lecteur PDF intégré : vrai PDF (texte sélectionnable, signets, liens internes), affiché page par page avec pdf.js (Apache-2.0).
 * Les PDF sont produits depuis le même contenu que les cours par tools/cours_pro/pdf.py ; en ligne, l'API les réserve aux comptes connectés.
 */
import { useEffect, useRef, useState } from 'react';
import { apiAvailable } from '../auth';
import { plat, t } from '../cours/pro/outils';
import { CHAP } from './CoursPro';

interface Vol { id: string; title: string; pages: number; ko: number; version: string }
declare global { interface Window { __PT_PDF__?: { index: Vol[]; files: Record<string, string>; lib: string; worker: string } } }
const octets = (b: string) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
const js = (s: string) => URL.createObjectURL(new Blob([s], { type: 'text/javascript' }));
let libP: Promise<any> | null = null;
function lib(): Promise<any> {
  libP ??= (async () => { const E = window.__PT_PDF__, b = new URL('.', document.baseURI).href, u = E ? js(E.lib) : b + 'vendor/pdfjs/pdf.min.js', m = await import(u); m.GlobalWorkerOptions.workerSrc = E ? js(E.worker) : b + 'vendor/pdfjs/pdf.worker.min.js'; return m; })();
  return libP;
}
const adresse = async (f: string) => ((await apiAvailable()) ? 'api/pdf/volume/' : 'data/pdf/') + f;

function Page({ doc, n, z, go, cle }: { doc: any; n: number; z: number; go: (dest: any) => void; cle: string }) {
  const box = useRef<HTMLDivElement>(null), [vu, setVu] = useState(false);
  useEffect(() => { const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) setVu(true); }, { rootMargin: '900px 0px' }); o.observe(box.current!); return () => o.disconnect(); }, []);
  useEffect(() => {
    if (!vu) return; let fini = false, tache: any = null; const el = box.current!;
    (async () => {
      const [pdfjs, p] = await Promise.all([lib(), doc.getPage(n)]); if (fini) return;
      const v = p.getViewport({ scale: z }), d = Math.min(2, devicePixelRatio || 1), c = document.createElement('canvas');
      c.width = v.width * d; c.height = v.height * d; c.style.width = v.width + 'px'; c.style.height = v.height + 'px';
      tache = p.render({ canvasContext: c.getContext('2d'), viewport: v, transform: d === 1 ? undefined : [d, 0, 0, d, 0, 0] });
      try { await tache.promise; } catch { return; } if (fini) return;
      const tl = document.createElement('div'); tl.className = 'textLayer notr'; tl.style.setProperty('--scale-factor', String(z));
      await new pdfjs.TextLayer({ textContentSource: p.streamTextContent(), container: tl, viewport: v }).render(); if (fini) return;
      const al = document.createElement('div'); al.className = 'pdf-a';
      for (const a of await p.getAnnotations()) { if (a.subtype !== 'Link') continue; const [x0, y0, x1, y1] = v.convertToViewportRectangle(a.rect), k = document.createElement('a');
        k.style.cssText = `left:${Math.min(x0, x1)}px;top:${Math.min(y0, y1)}px;width:${Math.abs(x1 - x0)}px;height:${Math.abs(y1 - y0)}px`;
        if (a.url) { k.href = a.url; k.target = '_blank'; k.rel = 'noopener noreferrer'; } else { k.href = '#'; k.onclick = (e) => { e.preventDefault(); go(a.dest); }; } k.setAttribute('aria-label', a.url || 'Lien interne'); al.appendChild(k); }
      if (cle) {   // un mot est souvent réparti sur plusieurs fragments : on cherche dans le texte recollé
        const S: [HTMLElement, number, number][] = []; let T = '';
        tl.querySelectorAll<HTMLElement>('span,br').forEach((e) => { if (e.tagName === 'BR') { T += ' '; return; } if (e.children.length) return; const x = plat(e.textContent || ''); S.push([e, T.length, T.length + x.length]); T += x; });
        for (let i = T.indexOf(cle); i >= 0; i = T.indexOf(cle, i + 1)) S.forEach(([e, a, b]) => { if (b > i && a < i + cle.length) e.classList.add('hit'); });
      }
      if (!fini) el.replaceChildren(c, tl, al);
    })().catch((e) => console.warn('page PDF', n, e));
    return () => { fini = true; tache?.cancel(); };
  }, [vu, doc, n, z, cle]);
  return <div className="pdf-p" ref={box} data-page={n} id={'pdf-p' + n} style={{ width: 595 * z, minHeight: 842 * z }} />;
}

export function LecteurPdf({ vol, code }: { vol?: string; code?: string }) {
  const [L, setL] = useState<Vol[] | null>(null), [err, setErr] = useState(''), [doc, setDoc] = useState<any>(null), [T, setT] = useState<any[]>([]), [z, setZ] = useState(() => Math.min(1.35, Math.max(0.55, (innerWidth - 24 - (innerWidth > 1000 ? 320 : 0)) / 595))), [pg, setPg] = useState(1), [q, setQ] = useState(''), [hits, setHits] = useState<number[] | null>(null);
  const [nuit, setNuit] = useState(() => { try { const v = localStorage.getItem('cs-pdf-nuit'); if (v) return v === '1'; } catch { /* lecture privée */ } return document.documentElement.dataset.ui !== 'clair'; });
  const papier = () => { setNuit(!nuit); try { localStorage.setItem('cs-pdf-nuit', nuit ? '0' : '1'); } catch { /* lecture privée */ } };
  const zone = useRef<HTMLDivElement>(null), brut = useRef<Blob | null>(null), V = L?.find((x) => x.id === vol);
  useEffect(() => { document.title = 'PDF — Cockpit School'; if (window.__PT_PDF__) { setL(window.__PT_PDF__.index); return; } adresse('index.json').then((u) => fetch(u, { credentials: 'same-origin' })).then((r) => { if (!r.ok) throw new Error('PDF indisponibles (' + r.status + ')'); return r.json(); }).then(setL, (e) => setErr(e.message)); }, []);
  const aller = (n: number) => { document.getElementById('pdf-p' + n)?.scrollIntoView({ block: 'start' }); setPg(n); };
  const go = async (dest: any) => { const d = typeof dest === 'string' ? await doc.getDestination(dest) : dest; if (d) aller((await doc.getPageIndex(d[0])) + 1); };
  useEffect(() => {
    if (!V) return; let fini = false, D: any = null; setDoc(null); setErr(''); setHits(null);
    (async () => {
      const E = window.__PT_PDF__; const data = E ? octets(E.files[V.id]) : new Uint8Array(await (await fetch(await adresse(V.id + '.pdf'), { credentials: 'same-origin' })).arrayBuffer());
      brut.current = new Blob([data.slice()], { type: 'application/pdf' });
      D = await (await lib()).getDocument({ data, isEvalSupported: false }).promise; if (fini) return; { const o = (await D.getOutline()) ?? []; setT(o.length === 1 && o[0].items?.length ? o[0].items : o); } setDoc(D);
    })().catch((e) => !fini && setErr(String(e?.message || e)));
    return () => { fini = true; void D?.destroy(); };
  }, [V?.id]);
  useEffect(() => { if (!doc || !code) return; const x = T.flatMap((a) => [a, ...(a.items ?? [])]).find((a) => a.title.startsWith(code + ' ')); if (x) setTimeout(() => void go(x.dest), 60); }, [doc, code]);
  useEffect(() => { const f = () => { const P = Array.from(document.querySelectorAll<HTMLElement>('.pdf-p')), i = P.findIndex((e) => e.getBoundingClientRect().bottom > 160); if (i >= 0) setPg(i + 1); }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  const chercher = async (e: React.FormEvent) => { e.preventDefault(); const m = plat(q.trim()); if (!doc || m.length < 2) { setHits(null); return; } const R: number[] = []; for (let i = 1; i <= doc.numPages; i++) { const c = await (await doc.getPage(i)).getTextContent(); if (plat(c.items.map((x: any) => x.str + (x.hasEOL ? ' ' : '')).join('')).replace(/\s+/g, ' ').includes(m)) R.push(i); } setHits(R); if (R[0]) aller(R[0]); };
  const prendre = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(brut.current!); a.download = `COCKPIT-SCHOOL-${V!.id}.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const ici = T.flatMap((a) => [a, ...(a.items ?? [])]).filter((a) => /^[PML]\d\d /.test(a.title));
  const arbre = (A: any[], k = 0): React.ReactNode => <ol>{A.map((a, i) => <li key={i}><button type="button" onClick={() => void go(a.dest)}>{a.title}</button>{a.items?.length && k < 1 ? <details><summary aria-label={t('u.ouvrir')} />{arbre(a.items, k + 1)}</details> : null}</li>)}</ol>;
  if (err) return <p className="page err">{err}</p>;
  if (!L) return <p className="page">Chargement…</p>;
  if (!V) return <section className="page pc-home"><p className="crumb"><a href="#/cours">← <span>{t('u.cours')}</span></a></p><h1>{t('u.pdf')}</h1><ul className="pc-ks">{L.map((x) => <li className="pc-k" key={x.id}><a href={'#/cours/pdf/' + x.id}><b>{x.title}</b><span className="notr">PDF · {x.pages} p. · {x.ko} Ko</span></a></li>)}</ul></section>;
  return (
    <div className={nuit ? 'pdf nuit' : 'pdf'}>
      <div className="pdf-b"><a href="#/cours/pdf">← <span>{t('u.pdf')}</span></a><b className="pdf-t">{V.title}</b>
        <span className="notr"><input type="number" aria-label={t('u.page')} min={1} max={doc?.numPages || 1} value={pg} onChange={(e) => aller(Math.max(1, Math.min(doc?.numPages || 1, +e.target.value || 1)))} /> / {doc?.numPages ?? V.pages}</span>
        <button type="button" aria-label={t('u.reduire')} onClick={() => setZ(Math.max(0.5, z / 1.2))}>−</button><button type="button" aria-label={t('u.agrandir')} onClick={() => setZ(Math.min(3, z * 1.2))}>+</button>
        <form onSubmit={chercher}><input type="search" value={q} placeholder={t('u.chercher')} aria-label={t('u.chercher')} onChange={(e) => setQ(e.target.value)} /></form>{hits && <span className="pdf-h notr" role="status">{hits.length ? hits.slice(0, 12).map((h) => <button type="button" key={h} onClick={() => aller(h)}>p. {h}</button>) : '0'}</span>}
        <button type="button" onClick={papier}>{nuit ? 'Papier blanc' : 'Papier sombre'}</button><button type="button" disabled={!doc} onClick={prendre}>{t('u.telecharger')}</button></div>
      <div className="pdf-c">
        <nav className="pdf-s notr" aria-label={t('u.sommaire')}><details open={innerWidth > 1000}><summary>{t('u.sommaire')}</summary>{arbre(T)}{ici.length > 0 && <p>{ici.map((a) => { const k = Object.values(CHAP).find((x) => x.ch.code === a.title.slice(0, 3)); return k ? <a key={a.title} className="pc-tag" href={`#/cours/${k.c.id}/${k.ch.id}`}>{k.ch.code} ↗</a> : null; })}</p>}</details></nav>
        <div className="pdf-d" ref={zone}>{doc ? Array.from({ length: doc.numPages }, (_, i) => <Page key={V.id + i} doc={doc} n={i + 1} z={z} go={go} cle={hits ? plat(q.trim()) : ''} />) : <p>Chargement…</p>}</div>
      </div>
    </div>
  );
}
