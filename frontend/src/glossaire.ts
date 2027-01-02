/**
 * GLOSSAIRE CLIQUABLE des cours (03/12/2026, « tous les termes définis : terme souligné, cliquable, petite boîte avec la
 * définition »). Fonction autonome (aucune référence extérieure) : utilisée telle quelle sur le site et injectée dans
 * l'Académie du simulateur. Les bulles sont déplaçables (règle de l'auteur : « toutes les bulles doivent être déplaçables »).
 */
import SIGLES from '../../data/glossary.json';
import AEROPORTS from '../../data/airports.json';
import { GLOSS_PLUS, type Gloss } from './cours-plus';
import { SIGLES_PLUS } from './sigles-plus';
import { NOTIONS, PAR_ID } from './cours/pro/notions';
import { t } from './cours/pro/outils';

/** Mots trop courants pour être soulignés dans tous les cours existants : reconnus seulement dans les cours PRO. */
export const COURANTS = new Set(['vent', 'vents', 'pression', 'pressions', 'température', 'températures', 'front', 'fronts', 'cap', 'stable', 'instable', 'stabilité', 'saturé', 'saturée', 'turbulence', 'turbulences', 'densité', 'plafond', 'dégagement', 'sillage', 'rotor', 'cyclone', 'brume', 'humidité', 'foudre', 'rafale', 'rafales', 'aéronef', 'aéronefs', 'huitièmes']);
const DE: Record<string, string> = {};
for (const n of NOTIONS) for (const m of n.terms) { DE[m] = n.id; DE[m[0].toUpperCase() + m.slice(1)] = n.id; }
/** Notion canonique d'un terme reconnu (undefined : terme du glossaire général). */
export const NOTION_DE = (k: string): string | undefined => DE[k];

/** Glossaire complet : sigles du simulateur + termes, unités et nombres des cours (les seconds priment). */
export function glossData(pro = false): Gloss {
  const g: Gloss = { ...SIGLES_PLUS };
  for (const [k, v] of Object.entries(AEROPORTS as unknown as Record<string, { n: string }>)) g[k] = [k, `${v.n} : code de l'OACI, à quatre lettres, de cet aéroport.`];
  for (const [k, v] of Object.entries(SIGLES as unknown as Record<string, string[]>)) {
    if (typeof v?.[0] === 'string' && k.length >= 2) g[k] = [k, v[0]];
  }
  Object.assign(g, GLOSS_PLUS);
  // notions des cours météo (19/12/2026) : titre et définition seuls dans leur élément, donc traduits dans toutes les langues
  for (const [k, id] of Object.entries(DE)) if (pro || !COURANTS.has(k[0].toLowerCase() + k.slice(1))) g[k] = [t(`n.${id}.t`), t(`n.${id}.d`), g[k]?.[2]];
  return g;
}
/** Boutons ajoutés à la boîte sur le site : approfondir, chapitre, glossaire, écouter, copier, noter. */
export function notionExtra(box: HTMLElement, k: string, close: () => void) {
  const id = DE[k], n = id ? PAR_ID[id] : undefined, d = document, w = d.createElement('div'); w.className = 'gla';
  const b = (cle: string, f: () => void) => { const x = d.createElement('button'); x.type = 'button'; x.textContent = t(cle); x.onclick = () => f(); w.appendChild(x); return x; };
  const va = (h: string) => () => { close(); location.hash = h; };
  if (n?.ax) b('u.approfondir', va('#/cours/annexes/' + n.ax));
  if (n) b('u.voirchap', va(`#/cours/${n.ch[0] === 'm' ? 'meteo' : n.ch[0] === 'l' ? 'liaison' : 'preparatoire'}/${n.ch}`));
  b('u.voirgloss', va('#/cours/glossaire/' + encodeURIComponent(id || k)));
  if (id) b('u.ecouter', () => import('./cours/pro/outils').then((o) => o.say([t(`n.${id}.t`), t(`n.${id}.d`)])));
  const c = b('u.copier', () => { const x = box.querySelectorAll<HTMLElement>('.h b, .gd'); void navigator.clipboard?.writeText(Array.from(x, (e) => e.textContent).join(' : ')).then(() => { c.textContent = t('u.copie'); }, () => undefined); });
  if (d.querySelector('.nt-p')) b('u.ajnote', () => { close(); window.dispatchEvent(new CustomEvent('cs-note', { detail: { concept: id, text: '' } })); });
  box.appendChild(w);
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
.glb ol{margin:6px 0 0;padding-left:20px}.glb li{margin:2px 0}.gla{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.gla button{font:600 13px Inter,system-ui,sans-serif;color:#e0f2fe;background:#12293d;border:1px solid #38bdf8;border-radius:8px;padding:6px 10px;min-height:34px;cursor:pointer;text-transform:none;letter-spacing:0}.glb .w{margin-top:6px;color:#fbbf24;font-weight:700;font-size:13px}`;
  doc.head.appendChild(css);
  /** once : un terme déjà souligné dans cet ensemble ne l'est plus (une seule fois par chapitre). */
  function mark(root: Element, o?: { once?: Set<string>; skip?: Set<string> }) {
    const w = doc.createTreeWalker(root, 4, { acceptNode: (n: Node) => {
      const p = (n as Text).parentElement;
      if (!p || p.closest('.nogl,.gl,.glb,script,style,code,pre,input,textarea,button,a,h1,.notr,svg')) return 2;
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
        if (o?.skip && o.skip.has(k.charAt(0).toLowerCase() + k.slice(1))) continue;
        if (o?.once) { const u = data[k][0]; if (o.once.has(u)) continue; o.once.add(u); }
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
  let from: HTMLElement | null = null;
  function close(back?: boolean) { if (!box) return; box.remove(); box = null; if (back === true && from && from.isConnected) from.focus(); from = null; }
  function open(el: HTMLElement) { show(el.dataset.g!, el.getBoundingClientRect(), el); }
  function show(k: string, r: { left: number; top: number; bottom: number }, el: HTMLElement | null) {
    const e = data[k];
    if (!e) return;
    close(); from = el;
    box = doc.createElement('div');
    box.className = 'glb nogl';
    box.setAttribute('role', 'dialog');
    const h = doc.createElement('div'); h.className = 'h';
    const t = doc.createElement('b'); t.textContent = e[0];
    const x = doc.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Fermer'); x.onclick = () => close(true);
    h.append(t, x);
    const d = doc.createElement('div'); d.className = 'gd'; d.dir = 'auto'; d.textContent = e[1];
    box.append(h, d);
    if (e[2] && e[2].length) {
      const wq = doc.createElement('div'); wq.className = 'w'; wq.textContent = 'D\'où vient ce nombre ? Le calcul pas à pas :';
      const ol = doc.createElement('ol');
      for (const s of e[2]) { const li = doc.createElement('li'); li.textContent = s; ol.appendChild(li); }
      box.append(wq, ol);
    }
    if (win.__GLOSS_EXTRA__) win.__GLOSS_EXTRA__(box, k, close);
    doc.body.appendChild(box); box.setAttribute('aria-label', e[0]); x.focus({ preventScroll: true });
    const bw = box.offsetWidth, bh = box.offsetHeight, W = win.innerWidth, H = win.innerHeight;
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
    if (ev.key === 'Escape') close(true);
    const el = (ev.target as HTMLElement).closest?.('.gl') as HTMLElement | null;
    if (el && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); open(el); }
  });
  const api = { mark, close, show, data };
  win.__GLOSS__ = api;
  return api;
}

/** Catégories du glossaire : d'où vient chaque sigle. */
const HELI = new Set('NR NF NP FLI TOT MGB BTP RTM LTE VEMD TQ TRQ NG CHT TACH MAN HTA IGB TGB HIGE HOGE GOV AFCS RPM'.split(' '));
const AVION = new Set('AFM POH VMO MMO VNE VFE ZFWCG FOB EICAS E/WD EWD MFD HUD FMA FWC DMC DU ECP OIS LSK FD F/D YD A/THR A/T A/P AP AP1 AP/FD TO/GA SPD CLB CRZ RAT IDG GPU GCU TRU AC DC AC|BUS DC|BUS PTU EDP HYD ADIRU ADIRS ADR ATT SEC FAC FCC LGCIU ABS LAF F/CTL FBW HOTAS EEC ECU FMU EPR TIT T4 HPT LPT BPR AGB AIL AFT FWD ECS CPC OBOGS PSU FAP WXR PWS TFC TA/RA ANTI-ICE STS PWR PRESS OXY CAB XFR BRT L/G MLG NLG P/B XWB OSF ELG ETM ELD BP HP CL WSHLD F-PLN OPT ROL VS V/S FPA BRK CTL SYS IR APU BLEED BAT GEN EXT ENG MASTER START N1 N2 EGT ITT FF FADEC BEACON STROBE BELTS CDU FMS FCU MCP PFD ND SD THS FLX MCT V1 VR V2 VLS CUTOFF LDG THR EGPWS TAT ECL RCL CLR GW ZFW TOW LW MLW DOW MAC MACTOW LEMAC RMP ACP CATOBAR SPECTRA MEP SEP MPA ETOPS PSI ELAC MCDU ECAM ISIS TCAS EFIS'.split(' ').map((t) => t.replace(/\|/g, ' ')));
export const GENRES: [string, string][] = [['def', 'Définitions'], ['avion', 'Sigles des avions'], ['heli', 'Sigles des hélicoptères'], ['sigle', 'Sigles généraux'], ['param', 'Écrans et cadrans']];
export function genreDe(t: string): string { return HELI.has(t) ? 'heli' : AVION.has(t) ? 'avion' : /^[^a-zà-ÿ]{2,}$/.test(t) && /[A-Z]/.test(t) ? 'sigle' : 'def'; }
