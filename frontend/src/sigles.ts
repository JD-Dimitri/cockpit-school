/** TOUS LES SIGLES, SUR TOUTES LES PAGES (auteur, 28/12/2026 14:43) : soulignés en tirets, cliquables, avec leur définition et un lien vers le glossaire.
 *  Le texte de la page n'est jamais modifié : le soulignement est un surlignage du navigateur (CSS Custom Highlight), et le clic retrouve le mot sous le doigt. Les pages (React) et les
 *  panneaux du simulateur, réécrits plusieurs fois par seconde, gardent donc leur fonctionnement. Fonction autonome : utilisée telle quelle sur le site et injectée dans le simulateur.
 *  Dans un bouton ou un lien, le clic garde son action : la définition s'ouvre par un appui long, ou par le clic droit. */
export const UNITES = ['ft', 'kt', 'hPa', 'psi', 'kN', 'kW', 'eVTOL', 'ODbL', 'inHg', 'Hz', 'MHz', 'kHz'];
/** Un sigle : au moins deux capitales (FAA, ADS-B, TA/RA), une capitale et un chiffre (V1, N2), ou une unité abrégée. */
export const estSigle = (k: string) => UNITES.includes(k) || (/^[A-Za-z0-9/&. -]{2,12}$/.test(k) && !/[a-z]{3}/.test(k) && ((k.match(/[A-Z]/g) || []).length >= 2 || /^[A-Z]\d$/.test(k)));

export function sigles(win: any, keys: string[], opt: { voir: (k: string, r: DOMRect) => void; hors?: string }) {
  if (win.__SIGLES__) return win.__SIGLES__;
  const doc: Document = win.document, HL = win.CSS && win.CSS.highlights && win.Highlight ? new win.Highlight() : null;
  /* mots français, anglais ou codes qui s'écrivent comme un sigle : ignorés dans une phrase tout en capitales */
  const AMB = new Set(['PAR', 'SEC', 'PAN', 'MAP', 'AM', 'AC', 'DC', 'CAB', 'RAM', 'PC', 'CO', 'IN', 'IR', 'AP', 'DA', 'SI', 'IF', 'TA', 'RA', 'ACE', 'CI', 'PM', 'PF', 'FI', 'GP', 'HP', 'BP', 'CL', 'GM', 'MIT', 'SAS', 'AGENT', 'START', 'AUTO', 'MASTER', 'EXT', 'IDLE', 'RICH', 'SEAT', 'BELTS', 'LOGO', 'PRESS', 'DISC', 'NORM', 'AIM', 'ISO', 'CAT', 'PACK', 'TERR', 'CAP', 'NAT', 'MET', 'SAT', 'SAR', 'AT', 'LS', 'NAV', 'BLEED', 'AVAIL', 'AFT', 'POWER', 'SEL', 'CONF', 'FF', 'EST', 'US', 'SE', 'DOC', 'ARC', 'MP', 'AD', 'CEP', 'LAW', 'HS', 'CONT', 'MAX', 'MIN', 'TEMP', 'INIT', 'ROL', 'OPT', 'SHELL', 'PERM', 'CS', 'IA', 'REG', 'ORO']);
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ \u00a0]');
  const L = keys.slice().sort((a, b) => b.length - a.length), TOUS = new Set(L);
  const RX = new RegExp('(?<![A-Za-z0-9\u00c0-\u00ff_#@$]|[A-Z0-9][-.])(' + L.map(esc).join('|') + '|(?:FL|FEW|SCT|BKN|OVC|PROB)(?=\\d{2,3}(?![A-Za-z0-9])))(?![A-Za-z\u00c0-\u00ff_]|(?<!FL|FEW|SCT|BKN|OVC|PROB)\\d|-[A-Z0-9])', 'g');
  const HORS = 'script,style,textarea,input,select,option,noscript,template,code,svg,canvas,.gl,.glb,.sgl-l,[contenteditable=true]' + (opt.hors ? ',' + opt.hors : '');
  const st = doc.createElement('style'); st.textContent = '::highlight(sigle){text-decoration:underline dashed #3aa0e0 1.5px}.sgl-i,.sgl-i *{cursor:help!important}'; doc.head.appendChild(st);
  if (HL) win.CSS.highlights.set('sigle', HL);
  const V = new Map<Text, { s: string; r: [Range, string][] }>();
  const oter = (n: Text) => { const o = V.get(n); if (o) { if (HL) o.r.forEach((x) => HL.delete(x[0])); V.delete(n); } };
  function capitales(s: string, i: number, j: number) { const c = s.slice(Math.max(0, i - 28), i) + ' ' + s.slice(j, j + 28); return !/[a-zà-ÿ]{2}/.test(c) && /[A-ZÀ-Þ]{3,}/.test(c); }
  function lire(n: Text) {
    const s = n.nodeValue || '', o = V.get(n); if (o && o.s === s) return; if (o) oter(n);
    if (s.length < 2 || !/[A-Z]{2}|[A-Z]\d|\d\s?(?:ft|kt|hPa|psi)|\b(?:ft|kt|hPa|psi|kHz|MHz)\b/.test(s)) return;
    const p = n.parentElement; if (!p || p.closest(HORS)) return;
    const R: [Range, string][] = []; let m: RegExpExecArray | null; RX.lastIndex = 0;
    while ((m = RX.exec(s))) {
      const k = m[1].replace(/\u00a0/g, ' '); if (!TOUS.has(k)) continue; if (AMB.has(k) && capitales(s, m.index, m.index + k.length)) continue;
      const r = doc.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[1].length); R.push([r, k]); if (HL) HL.add(r);
    }
    if (R.length) V.set(n, { s, r: R });
  }
  function parcourir(x: Node) { if (x.nodeType === 3) return lire(x as Text); if (x.nodeType !== 1 || (x as Element).matches(HORS)) return; const w = doc.createTreeWalker(x, 4); let n: Node | null; while ((n = w.nextNode())) lire(n as Text); }
  /* seules les parties changées sont relues, au calme */
  let att = new Set<Node>(), prevu = 0; const file = () => { prevu = 0; const L2 = att; att = new Set(); L2.forEach((x) => { if (x.isConnected) parcourir(x); }); V.forEach((_, n) => { if (!n.isConnected) oter(n); }); };
  new win.MutationObserver((M: MutationRecord[]) => { for (const m of M) { if (m.type === 'characterData') att.add(m.target); else m.addedNodes.forEach((x) => att.add(x)); } if (att.size && !prevu) prevu = win.setTimeout(file, 250); }).observe(doc.body, { childList: true, subtree: true, characterData: true });
  parcourir(doc.body);
  /** Sigle sous un point de l'écran. */
  function sous(x: number, y: number): [Range, string] | null {
    const d = doc as any; let n: Node | null = null, i = 0;
    if (d.caretPositionFromPoint) { const c = d.caretPositionFromPoint(x, y); if (c) { n = c.offsetNode; i = c.offset; } } else if (d.caretRangeFromPoint) { const c = d.caretRangeFromPoint(x, y); if (c) { n = c.startContainer; i = c.startOffset; } }
    const o = n && V.get(n as Text); if (!o) return null;
    for (const q of o.r) if (i >= q[0].startOffset && i <= q[0].endOffset) for (const b of Array.from(q[0].getClientRects()) as DOMRect[]) if (x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 3 && y <= b.bottom + 3) return q;
    return null;
  }
  /* un élément qui réagit déjà au clic garde son action (boutons, liens, commandes du poste dessinées avec un curseur « main ») */
  const action = (e: Event) => { const t = e.target as Element, a = t.closest?.('a,button,[role=button],[role=tab],[role=menuitem],[onclick],label,summary,select,input,.glb'); if (a || !t.closest) return a; if (doc.documentElement.classList.contains('sgl-i')) return null; try { return win.getComputedStyle(t).cursor === 'pointer' ? t : null; } catch { return null; } };
  const ouvrir = (q: [Range, string], e: Event) => { e.preventDefault(); e.stopPropagation(); opt.voir(q[1], q[0].getBoundingClientRect()); };
  let bas = [0, 0], muet = 0, tm = 0;
  doc.addEventListener('pointerdown', (e: PointerEvent) => { bas = [e.clientX, e.clientY]; win.clearTimeout(tm); if (e.pointerType !== 'mouse') { const a = action(e), q = a && !a.closest('.glb') ? sous(e.clientX, e.clientY) : null; if (q) tm = win.setTimeout(() => { muet = Date.now(); opt.voir(q[1], q[0].getBoundingClientRect()); }, 600); } }, true);
  doc.addEventListener('pointermove', (e: PointerEvent) => { if (Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 8) win.clearTimeout(tm); if (e.pointerType === 'mouse' && !e.buttons) { const q = !action(e) && sous(e.clientX, e.clientY); doc.documentElement.classList.toggle('sgl-i', !!q); } }, { capture: true, passive: true });
  ['pointerup', 'pointercancel'].forEach((k) => doc.addEventListener(k, () => win.clearTimeout(tm), true));
  doc.addEventListener('click', (e: MouseEvent) => { if (Date.now() - muet < 900) { muet = 0; e.preventDefault(); e.stopPropagation(); return; } if (e.button || action(e) || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 8) return; const q = sous(e.clientX, e.clientY); if (q) ouvrir(q, e); }, true);
  doc.addEventListener('contextmenu', (e: MouseEvent) => { const q = sous(e.clientX, e.clientY); if (q) ouvrir(q, e); }, true);
  /** Sigles visibles de la page, dans l'ordre alphabétique : sert à la liste, utilisable au clavier. */
  const liste = () => { const o = new Set<string>(); V.forEach((v, n) => { const p = n.parentElement; if (n.isConnected && p && p.getClientRects().length) v.r.forEach((x) => o.add(x[1])); }); return Array.from(o).sort((a, b) => a.localeCompare(b)); };
  return (win.__SIGLES__ = { liste, sous, file, n: () => V.size, dessin: !!HL });
}
