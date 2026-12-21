"""Version autonome de l'interface Pro : un seul fichier HTML, utilisable hors ligne.

Intègre dans frontend/dist/index.html :
- la feuille de style et le code (app.css, app.js, three.js compris) ;
- les données data/*.json (window.__PT_DATA__) ;
- le moteur d'origine legacy/plane-trajectories.html, avec three.js r128 intégré à la place du CDN (window.__PT_LEGACY__) ;
- le mode « démonstration hors ligne » (window.__PT_DEMO__) : sans serveur, aucune connexion n'est possible ;
  ce fichier sert aux essais de l'auteur et ne doit pas être publié sur le site (en ligne, tout passe par la connexion).

Usage : python3 tools/standalone.py SORTIE.html [--three CHEMIN_three.min.js]
À lancer après « node frontend/build.mjs ».
"""
import base64, json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / 'frontend/dist'
CDN_TAG = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'

ETUDES_JS = r"""<script>(function(){ var E = window.parent && window.parent.__PT_ETUDES__; if (!E) return; var U = {};
function url(h){ var m = /etudes\/[^?#]+/.exec(String(h || '')); h = m && m[0]; if (!h || !E[h]) return null;
  if (!U[h]) { var b = atob(E[h]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); U[h] = URL.createObjectURL(new Blob([a], { type: 'text/html' })); } return U[h]; }
var o = window.open; window.open = function(h){ var u = url(h); return u ? o.call(window, u, '_blank') : o.apply(window, arguments); };
document.addEventListener('click', function(e){ var l = e.target.closest && e.target.closest('a[href*="etudes/"]'); if (!l) return; var u = url(l.getAttribute('href')); if (u) { e.preventDefault(); o.call(window, u, '_blank'); } }, true); })();</script>"""

def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

def js_string(s: str) -> str:
    # Chaîne JS sûre dans une balise <script> : « </ » et « <!-- » ne doivent pas apparaître tels quels.
    return json.dumps(s, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--')

def main():
    out = pathlib.Path(sys.argv[1])
    three = pathlib.Path(arg('--three', str(ROOT.parent / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')))
    html = (DIST / 'index.html').read_text(encoding='utf-8')
    css = (DIST / 'app.css').read_text(encoding='utf-8')
    app = (DIST / 'app.js').read_text(encoding='utf-8')
    app = app.split('\n//# sourceMappingURL=')[0]
    data = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in sorted((ROOT / 'data').glob('*.json'))}
    legacy = (ROOT / 'legacy/plane-trajectories.html').read_text(encoding='utf-8')
    if CDN_TAG not in legacy:
        sys.exit('Balise three.js du CDN introuvable dans legacy/ : version autonome non construite.')
    legacy = legacy.replace(CDN_TAG, '<script>' + three.read_text(encoding='utf-8').replace('</script', '<\\/script') + '</script>')

    # études publiées à part (frontend/etudes) : intégrées au fichier ; un lien « etudes/… » s'ouvre depuis un Blob (pas de serveur)
    etudes = {'etudes/' + f.name: base64.b64encode(f.read_bytes()).decode() for f in sorted((ROOT / 'frontend/etudes').glob('*.html'))}
    i = legacy.rfind('</body>')
    legacy = legacy[:i] + ETUDES_JS + legacy[i:]
    profil = arg('--profil').rsplit(':', 1) if arg('--profil') else None
    vols = [v for v in json.loads((ROOT / 'data/pdf/index.json').read_text(encoding='utf-8')) if v['id'] in ('preparatoire', 'meteo', 'liaison', 'annexes')]
    pdf = {'index': vols, 'files': {v['id']: base64.b64encode((ROOT / f"data/pdf/{v['id']}.pdf").read_bytes()).decode() for v in vols},
           'lib': (DIST / 'vendor/pdfjs/pdf.min.js').read_text(encoding='utf-8'), 'worker': (DIST / 'vendor/pdfjs/pdf.worker.min.js').read_text(encoding='utf-8')}
    html = html.replace('<link rel="stylesheet" href="app.css">', '<style>\n' + css + '\n</style>')
    boot = ('<script>window.__PT_DATA__=' + js_string(json.dumps(data, ensure_ascii=False)) + ';'
            'window.__PT_DATA__=JSON.parse(window.__PT_DATA__);'
            'window.__PT_LEGACY__=' + js_string(legacy) + ';'
            # pas de serveur, donc pas de connexion possible : version de démonstration (bandeau), pour les essais de l'auteur
            # lecteur PDF hors ligne : quatre volumes des cours PRO et pdf.js (les autres volumes restent sur le site)
            'window.__PT_PDF__=JSON.parse(' + js_string(json.dumps(pdf, ensure_ascii=False)) + ');'
            # --profil "Nom:m" ou "Nom:f" : profil pilote proposé au premier lancement de ce fichier (choix explicite de l'auteur, jamais déduit)
            + ("try{if(!localStorage.getItem('ps-pref-profil'))localStorage.setItem('ps-pref-profil'," + js_string(json.dumps({'nom': profil[0], 'avatar': profil[1], 'role': 'cdb', 'niveau': 'debut'}, ensure_ascii=False)) + ')}catch(e){};' if profil else '') +
            'window.__PT_ETUDES__=' + js_string(json.dumps(etudes)) + ';window.__PT_ETUDES__=JSON.parse(window.__PT_ETUDES__);'
            'window.__PT_DEMO__=true;'
            # espace Développeur : documentation intégrée au fichier (en ligne : /api/developpeur/doc, compte connecté)
            'window.__PT_DEV_DOC__=' + js_string(json.dumps({'title': 'Comment ce projet a été réalisé ?',
                'html': (ROOT / 'backend/content/developpeur/realisation.html').read_text(encoding='utf-8')}, ensure_ascii=False)) + ';'
            'window.__PT_DEV_DOC__=JSON.parse(window.__PT_DEV_DOC__);window.__PT_DEV_COURS__=JSON.parse(' + js_string((ROOT / 'backend/content/developpeur/cours.json').read_text(encoding='utf-8')) + ');</script>\n')
    html = html.replace('<script type="module" src="app.js"></script>',
                        boot + '<script type="module">' + app.replace('</script', '<\\/script') + '</script>')
    out.write_text(html, encoding='utf-8')
    print(f'{out} : {out.stat().st_size / 1e6:.2f} Mo')

if __name__ == '__main__':
    main()
