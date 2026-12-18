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
 *
 * Repli « traduction de l'appareil » (18/12/2026, « intégrer i18n dans tous les parcours, toutes les pages, tous les boutons ») :
 * un texte absent des dictionnaires relus est traduit par le traducteur intégré du navigateur (API Translator de Chrome
 * de bureau, modèle installé sur l'appareil, aucun envoi de texte à un serveur du site), puis gardé en mémoire locale
 * (clé « cs-mt-<langue> »). Les dictionnaires relus restent prioritaires. Sans cette API (Firefox, Safari, mobiles…),
 * le texte reste en français comme avant. Les inscriptions du poste de pilotage (majuscules, sigles) ne sont jamais traduites.
 * Le moteur (iframe) passe par le traducteur de la page qui le contient (même mémoire, même file d'attente).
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
  /* ---- repli : traduction de l'appareil ---- */
  const host: any = (() => { try { return win.parent && win.parent !== win && win.parent.__TR__ ? win.parent.__TR__ : null; } catch { return null; } })();
  const MT: any = { on: false, l: '', tr: null, cache: {} as Record<string, string>, q: new Set<string>(), busy: false, n: 0, err: '', clients: new Set<() => void>(), avail: '' };
  const COCKPIT = /^[^a-zà-ÿ]*$/;   // aucune minuscule : sigle, inscription de panneau, valeur → jamais traduit par la machine
  function mtOk(k: string) { return k.length >= 2 && /[a-zà-ÿ]{2}/.test(k) && !COCKPIT.test(k) && !/^[\w.-]+$/.test(k) && k.length <= 2000; }
  function mtLoad(l: string) { MT.cache = {}; try { MT.cache = JSON.parse(win.localStorage.getItem('cs-mt-' + l) || '{}') || {}; } catch { MT.cache = {}; } }
  let saveT = 0;
  function mtSave() { if (saveT) return; saveT = win.setTimeout(() => { saveT = 0; try { win.localStorage.setItem('cs-mt-' + MT.l, JSON.stringify(MT.cache)); } catch { /* mémoire pleine : on garde en session */ } }, 1500); }
  function mtGet(k: string): string | null { return MT.on && MT.l === lang ? MT.cache[k] ?? null : null; }
  function mtAsk(k: string) { if (!MT.on || MT.l !== lang || !mtOk(k) || MT.cache[k] != null) return; MT.q.add(k); pump(); }
  async function pump() {
    if (MT.busy || !MT.tr) return; MT.busy = true;
    try {
      while (MT.q.size && MT.tr && MT.l === lang) {
        const batch: string[] = (Array.from(MT.q) as string[]).slice(0, 25); batch.forEach((k) => MT.q.delete(k));
        for (const k of batch) { try { const out = await MT.tr.translate(k); if (out && MT.l === lang) { MT.cache[k] = String(out); MT.n++; } } catch (e: any) { MT.err = String(e && e.message || e); } }
        mtSave(); MT.clients.forEach((f: () => void) => { try { f(); } catch { /* cadre fermé */ } });
      }
    } finally { MT.busy = false; }
  }
  async function mtStart(l: string, gesture: boolean) {
    MT.l = l; MT.on = false; MT.tr = null; MT.q.clear(); if (l === 'fr') return;
    const TA = win.Translator; if (!TA || typeof TA.create !== 'function') { MT.avail = 'absent'; return; }
    mtLoad(l); MT.on = true;   // le cache sert même si le modèle n'est pas encore prêt
    try {
      const av = await TA.availability({ sourceLanguage: 'fr', targetLanguage: l }); MT.avail = av;
      if (av === 'unavailable' || (av !== 'available' && !gesture)) return;   // téléchargement du modèle : seulement après un toucher (règle du navigateur)
      const t = await TA.create({ sourceLanguage: 'fr', targetLanguage: l });
      if (MT.l === l) { MT.tr = t; pump(); }
    } catch (e: any) { MT.err = String(e && e.message || e); }
  }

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
    if (out == null) {
      const m = host ? host.mtGet(k) : mtGet(k);
      if (m != null) out = m;
      else { if (collect) miss.add(k); if (host) host.mtAsk(k); else mtAsk(k); return null; }
    }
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
    set(l: string, d: Record<string, string> | null, gesture?: boolean) {
      lang = l; dict = d; tpl = {};
      if (!host && MT.l !== l) mtStart(l, !!gesture);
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
    /** repli machine : état, cache et branchement des cadres (moteur) */
    mt: MT,
    mtGet, mtAsk,
    prepare(l: string) { if (!host) mtStart(l, true); },
    onMT(f: () => void) { MT.clients.add(f); return () => MT.clients.delete(f); },
  };
  /* voix : une annonce ou un dialogue dit en synthèse vocale passe par le même dictionnaire ; traduit, il est dit dans la
     langue choisie avec une voix de cette langue si l'appareil en a une (sinon le texte français est dit tel quel) */
  const SS = win.speechSynthesis;
  if (SS && !SS.__trWrapped && typeof SS.speak === 'function') {
    const speak0 = SS.speak.bind(SS); SS.__trWrapped = true;
    SS.speak = (u: any) => {
      try {
        if (lang !== 'fr' && u && typeof u.text === 'string') {
          const t = tr(u.text);
          if (t) {
            const vs = (SS.getVoices && SS.getVoices()) || [];
            const male = u.voice && /male|homme|thomas|paul|henri|daniel|nicolas/i.test(u.voice.name) && !/female/i.test(u.voice.name);
            const cand = vs.filter((v: any) => String(v.lang || '').toLowerCase().startsWith(lang));
            const v = cand.find((x: any) => male === /male|man|daniel|george|alex|fred|thomas|hans|diego|jorge|luca|ichiro|maged|tarik/i.test(x.name) && !/female/i.test(x.name)) || cand[0];
            if (v) { u.text = t.trim(); u.voice = v; u.lang = v.lang; }
          }
        }
      } catch { /* voix d'origine */ }
      return speak0(u);
    };
  }
  const rewalk = () => { if (lang === 'fr') return; busy = true; try { walk(doc.body || doc.documentElement); } finally { busy = false; } };
  let rwT = 0; const soon = () => { if (!rwT) rwT = win.setTimeout(() => { rwT = 0; rewalk(); }, 400); };
  (host || api).onMT(soon);
  win.__TR__ = api;
  return api;
}
