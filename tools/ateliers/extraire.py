"""Ateliers en grand : relève l'avion vu de dessus de l'Atelier des systèmes et l'état de chaque pièce à chaque étape du vol complet.

Le modèle de l'atelier (legacy/plane-trajectories.html, SYSAT) reste la seule source : on joue son parcours « vol » dans un navigateur et on
note, après chaque étape, la couleur et l'animation de chaque pièce, puis l'explication donnée par l'atelier. Rien n'est écrit à la main ici.

Usage : node frontend/build.mjs ; python3 -m http.server 8766 --directory frontend/dist & ; python3 tools/ateliers/extraire.py [a320 c172 …]
Sortie : data/atelier-<appareil>.json (à relancer si le modèle de l'atelier change ; tests/ateliers_donnees.mjs compare les pièces).
"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[2]
URL = 'http://localhost:8766/#/simulateur/sys:'
JS = """async (a) => {
  const dors = (n) => new Promise((r) => setTimeout(r, n)), txt = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
  if (window.__PS_RT__) window.__PS_RT__.on = false;
  SYSAT.load(a); const M = SYSAT.MOD[a], T = SYSAT._t; T.DLG.voice = false; M.tours.vol._ok = true; SYSAT.tourStart('vol', 'auto'); M.tours.vol._ok = false;
  const N = T.TOUR.st.length, out = [], cmd = (id) => { for (const g of M.ctl) for (const c of g.c) if (c.id === id) return [c, g]; return [null, null]; }; let ph = '', garde = 0, avant = Date.now();
  while (T.TOUR && T.TI < N && garde < N) {
    const i = T.TI, st = T.TOUR.st[i]; if (st.ph) ph = st.ph; const t0 = Date.now();
    while (T.TOUR && T.TI === i && Date.now() - t0 < 20000) {
      const pret = st.c ? st.done && (!st.w || st.w(SYSAT.S)) : (!st.w || st.w(SYSAT.S)) && Date.now() - t0 > 120;
      if (pret && !out[i]) { T.adv(8); const S = SYSAT.S, D = M.ev(S), [c, g] = st.c ? cmd(st.c) : [null, null]; let e = null; try { e = st.c ? M.ex(st.c, S, D) : null; } catch (x) { e = null; }
        const o = { ph }; if (st.c) { const v = st.v, j = c && c.o ? c.o.findIndex((x) => String(Array.isArray(x) ? x[0] : x) === String(v)) : -1;
            o.t = c ? c.l : st.c === 'ground' ? (v ? "L'appareil se pose" : "L'appareil quitte le sol") : st.c; o.v = !c || c.t === 'mom' ? '' : j >= 0 ? (c.ol ? c.ol[j] : c.o[j][1]) : v === true ? 'ON' : v === false ? 'OFF' : String(v); if (g) o.ou = g.g + (g.w ? ', ' + g.w : ''); o.pt = (c && c.pt || []).filter((p) => M.names[p]); }
        else { o.t = st.t || 'Séquence'; o.pt = (st.pt || []).filter((p) => M.names[p]); }
        if (st.n) o.n = txt(st.n); if (e && e.ln) { o.h = txt(e.h); o.ln = e.ln.map((l) => [l[0], txt(l[1])]); } if (st.say) o.say = st.say.map((l) => l.map(txt));
        o.p = {}; for (const k in D.p) { const v = D.p[k]; if (v && M.names[k]) o.p[k] = Array.isArray(v) ? (v[1] ? v[0] + ' ' + v[1] : v[0]) : v; }
        const f = S.fl || {}; o.f = [f.env || '', Math.round(f.alt || 0), Math.round(f.ias || 0)]; out[i] = o; }
      if (out[i] || (st.c && !st.done) || Date.now() - t0 > 6000) T.ff(); T.adv(6); await dors(50);
    }
    if (T.TOUR && T.TI === i) return { err: 'bloqué à ' + i + ' ' + (st.t || st.c), n: out.length };
    garde++;
  }
  return { n: M.name, sub: M.sub, vb: M.vb, svg: M.svg, noms: M.names, coul: SYSAT.C, leg: Object.fromEntries((M.legend || []).map((k) => [k, SYSAT.LEGN[k]])), st: out, attendu: N };
}"""
def compacte(d):
    """p : seulement ce qui change par rapport à l'étape d'avant ('' = éteint)."""
    av = {}
    for s in d['st']:
        p = s['p']; s['p'] = {**{k: v for k, v in p.items() if av.get(k) != v}, **{k: '' for k in av if k not in p}}; av = p
        for k in ('n', 'ou', 'v', 'h', 'ln', 'say', 'pt'):
            if k in s and not s[k]: del s[k]
    return d
def main():
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); g = b.new_context(viewport={'width': 1300, 'height': 850}).new_page()
        g.add_init_script('window.__PT_DEMO__=true'); g.goto(URL + 'a320'); g.wait_for_timeout(14000); f = [x for x in g.frames if x != g.main_frame][0]
        for a in sys.argv[1:] or f.evaluate('()=>Object.keys(SYSAT.MOD)'):
            d = f.evaluate(JS, a)
            if d.get('err') or len(d['st']) != d['attendu'] or None in d['st']: sys.exit(f'{a} : {d.get("err")} {len(d.get("st", []))}/{d.get("attendu")}')
            n = d.pop('attendu'); s = json.dumps(compacte(d), ensure_ascii=False, separators=(',', ':')); (R / 'data' / f'atelier-{a}.json').write_text(s, encoding='utf-8'); print(a, n, 'étapes', len(s) // 1024, 'Ko', flush=True)
        b.close()
if __name__ == '__main__': main()
