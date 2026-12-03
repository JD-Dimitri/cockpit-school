/**
 * GLOSSAIRE CLIQUABLE des cours (03/12/2026, « tous les termes définis : terme souligné, cliquable, petite boîte avec la
 * définition »). Fonction autonome (aucune référence extérieure) : utilisée telle quelle sur le site et injectée dans
 * l'Académie du simulateur. Les bulles sont déplaçables (règle de l'auteur : « toutes les bulles doivent être déplaçables »).
 */
import SIGLES from '../../data/glossary.json';
import { GLOSS_PLUS, type Gloss } from './cours-plus';

/** Glossaire complet : sigles du simulateur + termes, unités et nombres des cours (les seconds priment). */
export function glossData(): Gloss {
  const g: Gloss = {};
  for (const [k, v] of Object.entries(SIGLES as unknown as Record<string, string[]>)) {
    if (typeof v?.[0] === 'string' && k.length >= 2) g[k] = [k, v[0]];
  }
  return Object.assign(g, GLOSS_PLUS);
}

export function makeGlossary(win: any, data: Record<string, [string, string, string[]?]>) {
  if (win.__GLOSS__) return win.__GLOSS__;
  const doc: Document = win.document;
  const keys = Object.keys(data).sort((a, b) => b.length - a.length);
  const escRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[  ]');
  // un nombre (6 076, 318…) ne doit pas être pris au milieu d'un autre (2 318) ; une unité suit souvent un nombre (2 600 kg/h)
  const isNum = (k: string) => /^[\d×]/.test(k);
  const RX = new RegExp('(?<![A-Za-z0-9À-ÿ_])((?<!\\d[  ])(?:' + keys.filter(isNum).map(escRx).join('|') + ')|(?:' + keys.filter((k) => !isNum(k)).map(escRx).join('|') + '))(?![A-Za-z0-9À-ÿ_]|[,.]\\d)', 'g');
  const norm = (s: string) => s.replace(/[  ]/g, ' ');
  const css = doc.createElement('style');
  css.textContent = `.gl{text-decoration:underline dotted #38bdf8 2px;text-underline-offset:3px;cursor:help;border-radius:3px}.gl:hover{background:#38bdf822}
.glb{position:fixed;z-index:3000;width:min(340px,calc(100vw - 16px));background:#0d1a26;color:#e8eef2;border:2px solid #38bdf8;border-radius:12px;padding:8px 12px 10px;font:14px/1.45 Inter,system-ui,sans-serif;box-shadow:0 10px 30px #000a;user-select:text}
.glb .h{display:flex;align-items:center;gap:8px;cursor:move;touch-action:none;margin:-2px 0 4px;padding-bottom:4px;border-bottom:1px solid #1f3346}
.glb .h b{flex:1;color:#7dd3fc;font-size:15px}.glb .x{background:none;border:0;color:#cbd5e1;font-size:18px;cursor:pointer;padding:2px 6px}
.glb ol{margin:6px 0 0;padding-left:20px}.glb li{margin:2px 0}.glb .w{margin-top:6px;color:#fbbf24;font-weight:700;font-size:13px}`;
  doc.head.appendChild(css);
  function mark(root: Element) {
    const w = doc.createTreeWalker(root, 4, { acceptNode: (n: Node) => {
      const p = (n as Text).parentElement;
      if (!p || p.closest('.gl,.glb,script,style,code,pre,input,textarea,button,a,h1,.notr')) return 2;
      return /[A-Za-z0-9]/.test(n.nodeValue || '') ? 1 : 2;
    } } as any);
    const list: Text[] = [];
    while (w.nextNode()) list.push(w.currentNode as Text);
    for (const n of list) {
      const s = n.nodeValue || '';
      RX.lastIndex = 0;
      if (!RX.test(s)) continue;
      RX.lastIndex = 0;
      const f = doc.createDocumentFragment();
      let last = 0, m: RegExpExecArray | null;
      while ((m = RX.exec(s))) {
        const k = keys.find((x) => norm(x) === norm(m![1]));
        if (!k) continue;
        if (m.index > last) f.appendChild(doc.createTextNode(s.slice(last, m.index)));
        const sp = doc.createElement('span');
        sp.className = 'gl'; sp.dataset.g = k; sp.textContent = m[1];
        sp.setAttribute('role', 'button'); sp.tabIndex = 0;
        f.appendChild(sp);
        last = m.index + m[1].length;
      }
      if (last < s.length) f.appendChild(doc.createTextNode(s.slice(last)));
      n.replaceWith(f);
    }
  }
  let box: HTMLElement | null = null;
  function close() { box?.remove(); box = null; }
  function open(el: HTMLElement) {
    const k = el.dataset.g!, e = data[k];
    if (!e) return;
    close();
    box = doc.createElement('div');
    box.className = 'glb notr';
    box.setAttribute('role', 'dialog');
    const h = doc.createElement('div'); h.className = 'h';
    const t = doc.createElement('b'); t.textContent = e[0];
    const x = doc.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Fermer'); x.onclick = close;
    h.append(t, x);
    const d = doc.createElement('div'); d.textContent = e[1];
    box.append(h, d);
    if (e[2] && e[2].length) {
      const wq = doc.createElement('div'); wq.className = 'w'; wq.textContent = 'D\'où vient ce nombre ? Le calcul pas à pas :';
      const ol = doc.createElement('ol');
      for (const s of e[2]) { const li = doc.createElement('li'); li.textContent = s; ol.appendChild(li); }
      box.append(wq, ol);
    }
    doc.body.appendChild(box);
    const r = el.getBoundingClientRect(), bw = box.offsetWidth, bh = box.offsetHeight, W = win.innerWidth, H = win.innerHeight;
    let left = Math.min(Math.max(8, r.left), W - bw - 8), top = r.bottom + 6;
    if (top + bh > H - 8) top = Math.max(8, r.top - bh - 6);
    box.style.left = left + 'px'; box.style.top = top + 'px';
    // déplaçable par l'en-tête
    h.addEventListener('pointerdown', (ev: PointerEvent) => {
      if ((ev.target as HTMLElement).closest('.x')) return;
      const sx = ev.clientX - left, sy = ev.clientY - top;
      h.setPointerCapture(ev.pointerId);
      const mv = (e2: PointerEvent) => { left = e2.clientX - sx; top = e2.clientY - sy; box!.style.left = left + 'px'; box!.style.top = top + 'px'; };
      const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); };
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
    });
  }
  doc.addEventListener('click', (ev: MouseEvent) => {
    const el = (ev.target as HTMLElement).closest?.('.gl') as HTMLElement | null;
    if (el) { ev.preventDefault(); ev.stopPropagation(); open(el); return; }
    if (box && !(ev.target as HTMLElement).closest?.('.glb')) close();
  }, true);
  doc.addEventListener('keydown', (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') close();
    const el = (ev.target as HTMLElement).closest?.('.gl') as HTMLElement | null;
    if (el && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); open(el); }
  });
  const api = { mark, close };
  win.__GLOSS__ = api;
  return api;
}
