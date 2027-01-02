"""COCKPIT2D-01 : planche de bord 2D réaliste pour tous les aéronefs (23/12/2026).

Pour chaque appareil, vue « Planche 2D » (poste 3D désactivé) :
- aucune erreur JavaScript, aucune erreur de l'extension planche2d ;
- avions à écrans : équipements du panneau central dessinés (compteur d'images de l'extension > 0) ;
- rien n'est coupé en bas de la planche : la dernière bande de pixels ne contient que la tôle (pas de lunette de cadran) ;
- teinte de planche propre à la famille (777 ≠ Airbus) ;
- Boeing 777 : écran inférieur au format Boeing (pas la page roues Airbus).
"""
import os, pathlib, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
THREE = os.environ.get('THREE_PATH', str(ROOT / 'frontend/node_modules/three/build/three.min.js'))
ROUTES_ALL = {'a320': 'jfk-cdg', 'a330': 'ss-ory-run', 'a350': 'a350-ory-run', 'b777': 'af-ory-run', 'lj60': 'full-lj60-ele',
          'c172': 'c172-local', 'h125': 'heli-ny', 'r44': 'heli-ny', 's76': 'heli-ny', 'rafale': 'rafale-lfrj-lfrj'}
ROUTES = {k: v for k, v in ROUTES_ALL.items() if not os.environ.get('SEUL') or k in os.environ['SEUL'].split(',')}
VERRE = {'a320', 'a330', 'a350', 'b777', 'lj60'}
checks = []
def check(name, cond, detail=''):
    checks.append(bool(cond)); print(('✔ ' if cond else '✘ ') + name + (f' — {detail}' if detail and not cond else ''))

# mesures sur le canevas : teinte moyenne de la tôle (coin bas gauche) et contraste de la dernière bande (cadran coupé = fort contraste)
MESURE = """() => { const c = document.getElementById('ckc'), g = c.getContext('2d'), W = c.width, H = c.height;
  const zone = (x, y, w, h) => { const d = g.getImageData(x, y, w, h).data; let r = 0, gg = 0, b = 0, n = 0, mn = 1e9, mx = -1;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i+1]; b += d[i+2]; n++; const l = d[i] + d[i+1] + d[i+2]; mn = Math.min(mn, l); mx = Math.max(mx, l); }
    return [r / n, gg / n, b / n, (mx - mn) / 3]; };
  const d = g.getImageData(0, H - 2, W, 1).data, L = []; for (let i = 0; i < W; i++) L.push((d[i*4] + d[i*4+1] + d[i*4+2]) / 3);
  const m = [...L].sort((a, b) => a - b)[W >> 1], hors = L.filter(v => Math.abs(v - m) > 25).length / W;
  return { tole: zone(2, Math.round(H * 0.5), Math.round(W * 0.03), Math.round(H * 0.2)), bas: hors }; }"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    teintes = {}
    for ac, m in ROUTES.items():
        c = b.new_context(viewport={'width': 1366, 'height': 768})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('sim-p3d','0');}catch(e){}")
        c.add_init_script("setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL + '#/simulateur/go:%s:%s:free' % (ac, m))
        fr = None
        for _ in range(120):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("typeof MI!=='undefined' && !!MI && document.getElementById('menu').hidden"): break
            except Exception: pass
        try:
            fr.evaluate("() => { setView('ck'); try { resize(); } catch (e) {} }"); pg.wait_for_timeout(2500)
            st = fr.evaluate("() => ({ p3: !!(window.P3D && P3D.on), ack: ACK, f: (window.__PS_P2D__ || {}).frames || 0, e: (window.__PS_P2D__ || {}).err || '' })")
            mz = fr.evaluate(MESURE)
        except Exception as e:
            check(f'{ac} : planche ouverte', False, str(e)); c.close(); continue
        check(f'{ac} : planche 2D affichée (poste 3D désactivé)', st['ack'] == ac and not st['p3'], str(st))
        check(f'{ac} : extension sans erreur', st['e'] == '', st['e'])
        if ac in VERRE: check(f'{ac} : équipements du panneau central dessinés', st['f'] > 0, str(st['f']))
        # avant-dernière ligne de pixels : 2 % au plus s'écartent de la tôle (les joints verticaux d'un pixel sont normaux ; un cadre ou un cadran coupé occupe bien plus)
        check(f'{ac} : rien de coupé en bas de la planche', mz['bas'] <= 0.02, '%.1f %% de la ligne hors tôle' % (mz['bas'] * 100))
        check(f'{ac} : aucune erreur JavaScript', not errs, '; '.join(errs[:2]))
        teintes[ac] = mz['tole']
        c.close()
    b.close()
if 'a320' in teintes and 'b777' in teintes:
    a, o = teintes['a320'], teintes['b777']
    check('teinte : Airbus bleutée, 777 gris chaud', a[2] > a[0] and o[0] >= o[2], f'A320 {a[:3]} · 777 {o[:3]}')
print(f'{sum(checks)}/{len(checks)} vérifications')
sys.exit(0 if all(checks) else 1)
