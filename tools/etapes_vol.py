"""Relève dans le simulateur les étapes de chaque vol complet proposé par la Documentation de vol, appareil par appareil et trajet par trajet.
Servir frontend/dist (FRONT_URL), puis : python3 tools/etapes_vol.py [sortie]. Écrit frontend/src/cours/plan/etapesVol.ts ; --verifier compare sans écrire."""
import json, os, pathlib, re, subprocess, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[1]; F = R / 'frontend/src/cours/plan/etapesVol.ts'; U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
T = (R / 'frontend/src/cours/plan/plan.ts').read_text(encoding='utf8'); T = T[T.index('export const PARCOURS'):]; T = T[:T.index('\n};')]
P = {a: re.findall(r"\['([^']+)', '", l) for a, l in re.findall(r"(\w+): \[(\[.*?\])\](?=,|$)", T, re.M)}
def main():
    O = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for a, M in P.items():
            O[a] = {}
            for m in M:
                c = b.new_context(viewport={'width': 400, 'height': 300}); c.add_init_script("window.__PT_DEMO__=true"); g = c.new_page(); g.set_default_timeout(120000); g.goto(f'{U}/#/simulateur/go:{a}:{m}:guide'); f = None
                for _ in range(300):
                    g.wait_for_timeout(400); f = next((x for x in g.frames if x != g.main_frame), None)
                    try:
                        if f and f.evaluate("m=>document.getElementById('menu').hidden&&GD.on&&GD.steps.length>3&&(typeof MI==='undefined'||!!MI)", m): break
                    except Exception: pass
                g.wait_for_timeout(2500); O[a][m] = f.evaluate("()=>GD.steps.map(s=>[s.ph||'',s.t||''])"); print(a, m, len(O[a][m]), flush=True); c.close()
        b.close()
    q = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"
    s = "/** Étapes de chaque vol complet, appareil par appareil et trajet par trajet : [phase, titre], relevées dans le simulateur par tools/etapes_vol.py. Ne pas modifier à la main. */\nexport const ETAPES_VOL: Record<string, Record<string, [string, string][]>> = {\n"
    for a, M in O.items(): s += f"  {a}: {{\n" + ''.join(f"    {q(m)}: [" + ', '.join(f"[{q(x)}, {q(y)}]" for x, y in L) + '],\n' for m, L in M.items()) + '  },\n'
    s += "};\n/** Vol principal de chaque appareil. */\nexport const ETAPES: Record<string, [string, string][]> = Object.fromEntries(Object.entries(ETAPES_VOL).map(([a, m]) => [a, Object.values(m)[0]]));\n"
    if '--verifier' in sys.argv: ok = F.read_text(encoding='utf8') == s; print('OK   étapes à jour' if ok else 'ÉCHEC étapes différentes du simulateur : relancer tools/etapes_vol.py'); sys.exit(0 if ok else 1)
    F.write_text(s, encoding='utf8')
if __name__ == '__main__': print(P); main()
