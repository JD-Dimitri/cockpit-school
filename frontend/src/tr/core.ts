/**
 * TRADTOT — traducteur de l'interface entière (02/12/2026, « la totalité du projet doit être traduite »).
 *
 * Principe : le français reste la langue source. Un dictionnaire français → langue choisie est appliqué à tout ce qui
 * s'affiche (textes, info-bulles, libellés d'accessibilité, champs « placeholder »), dans le site ET dans le moteur du
 * simulateur (iframe). Un texte absent du dictionnaire reste en français : aucune casse possible.
 * Les nombres variables sont gérés par gabarit : « Vitesse sol 120 kt » est cherché tel quel, puis sous la forme
 * « Vitesse sol # kt » (chaque # reçoit le nombre d'origine, dans l'ordre).
 * Un observateur suit les changements (étapes, panneaux, HUD) ; revenir au français restaure les textes d'origine.
 *
 * Cette fonction est autonome (aucune référence extérieure) : elle est aussi injectée telle quelle dans le moteur.
 */
export function makeTranslator(win: any) {
  if (win.__TR__) return win.__TR__;
  const doc: Document = win.document;
  const ORIG = new WeakMap<Node, string>();          // texte français d'origine de chaque nœud
  const ORIGA = new WeakMap<Element, Record<string, string>>();
  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt', 'data-tip'];
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE|NOSCRIPT|svg|SVG|INPUT|SELECT|OPTION)$/;
  const NUM = /[−-]?\d+(?:[  .,]\d+)*/g;
  let dict: Record<string, string> | null = null, tpl: Record<string, string> = {}, lang = 'fr';
  const miss = new Set<string>();
  let collect = false;
  const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

  function tr(src: string): string | null {
    if (!dict) return null;
    const k = norm(src);
    if (!k || k.length < 2 || !/[A-Za-zÀ-ÿ]/.test(k)) return null;
    let out = dict[k];
    if (out == null) {
      const nums = k.match(NUM);
      if (nums) {
        const t = tpl[k.replace(NUM, '#')];
        if (t != null) { let i = 0; out = t.replace(/#/g, () => (nums[i++] ?? '#')); }
      }
    }
    if (out == null) { if (collect) miss.add(k); return null; }
    // conserve les espaces de bord (mise en page inline)
    const lead = src.match(/^\s*/)![0], trail = src.match(/\s*$/)![0];
    return lead + out + trail;
  }
  function skip(el: Element | null): boolean {
    for (let e = el; e; e = e.parentElement) {
      if (SKIP.test(e.tagName) || e.getAttribute('translate') === 'no' || (e as HTMLElement).isContentEditable || e.classList?.contains('notr')) return true;
      if (e.tagName === 'BODY') break;
    }
    return false;
  }
  function doText(n: Text) {
    const p = n.parentElement;
    if (!p || skip(p)) return;
    const cur = n.nodeValue || '';
    let o = ORIG.get(n);
    // le moteur a réécrit le texte depuis : on repart du nouveau texte français
    if (o != null && cur !== o && cur !== (n as any).__trv) o = undefined;
    if (o == null) { o = cur; ORIG.set(n, o); }
    const t = lang === 'fr' ? null : tr(o);
    const v = t ?? o;
    if (cur !== v) { (n as any).__trv = v; n.nodeValue = v; }
  }
  function doAttrs(el: Element) {
    if (skip(el) && !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
    let o = ORIGA.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a) || '';
      if (!o) { o = {}; ORIGA.set(el, o); }
      if (o[a] == null || (cur !== o[a] && cur !== (el as any)['__tra_' + a])) o[a] = cur;
      const t = lang === 'fr' ? null : tr(o[a]);
      const v = t ?? o[a];
      if (cur !== v) { (el as any)['__tra_' + a] = v; el.setAttribute(a, v); }
    }
  }
  function walk(root: Node) {
    if (root.nodeType === 3) { doText(root as Text); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) doAttrs(root as Element);
    const w = doc.createTreeWalker(root, 5 /* éléments + textes */);
    let n: Node | null;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n as Text); else doAttrs(n as Element); }
  }
  let busy = false;
  const mo = new win.MutationObserver((ms: MutationRecord[]) => {
    if (busy || (lang === 'fr' && !collect)) return;
    busy = true;
    try {
      for (const m of ms) {
        if (m.type === 'characterData') doText(m.target as Text);
        else if (m.type === 'attributes') doAttrs(m.target as Element);
        else m.addedNodes.forEach((x) => walk(x));
      }
    } finally { busy = false; }
  });
  mo.observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  const titleO = doc.title;
  const api = {
    set(l: string, d: Record<string, string> | null) {
      lang = l; dict = d; tpl = {};
      if (d) for (const k in d) if (k.includes('#')) tpl[k] = d[k];
      busy = true;
      try { walk(doc.body || doc.documentElement); } finally { busy = false; }
      doc.documentElement.lang = l;
      if (doc.title) doc.title = (l !== 'fr' && tr(titleO)) || titleO;
    },
    get lang() { return lang; },
    collect(on: boolean) { collect = on; if (on) { const l0 = lang, d0 = dict; dict = d0 || {}; walk(doc.body); dict = d0; lang = l0; } },
    missing: () => Array.from(miss),
    tr,
  };
  win.__TR__ = api;
  return api;
}
