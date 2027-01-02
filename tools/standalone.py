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
import re, base64, gzip, json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / 'frontend/dist'
EXO = ROOT / 'backend/content/exercices'
SEUL = ROOT / 'frontend/dist-seul'      # même code en un seul fichier (le site, lui, est découpé en morceaux)
CDN_TAG = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" integrity="sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==" crossorigin="anonymous"></script>'
TROIS, ORBITE = '<script src="../vendor/three/three.min.js"></script>', '<script src="../vendor/three/OrbitControls.js"></script>'      # études

if len(sys.argv) < 2 or sys.argv[1].startswith('-'):
    print(__doc__); sys.exit(0 if '--help' in sys.argv else 2)      # sans nom de sortie : l'aide, jamais un fichier nommé « --help »

def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

def js_string(s: str) -> str:
    # Chaîne JS sûre dans une balise <script> : « </ » et « <!-- » ne doivent pas apparaître tels quels.
    return json.dumps(s, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--')

def main():
    out = pathlib.Path(sys.argv[1])
    three = pathlib.Path(arg('--three', str(ROOT.parent / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')))
    html = (DIST / 'index.html').read_text(encoding='utf-8')
    css = (SEUL / 'app.css').read_text(encoding='utf-8')
    app = (SEUL / 'app.js').read_text(encoding='utf-8')
    app = app.split('\n//# sourceMappingURL=')[0]
    # vidéos d'entrée du hero (française, anglaise, arabe) : intégrées au fichier (pas de serveur pour les servir)
    for f, mime in (('entree.mp4', 'video/mp4'), ('entree-fin.jpg', 'image/jpeg'), ('entree-en.mp4', 'video/mp4'), ('entree-en-fin.jpg', 'image/jpeg'), ('entree-ar.mp4', 'video/mp4'), ('entree-ar-fin.jpg', 'image/jpeg')):
        app = app.replace('"media/' + f + '"', '"data:' + mime + ';base64,' + base64.b64encode((DIST / 'media' / f).read_bytes()).decode() + '"')
    data = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in sorted((ROOT / 'data').glob('*.json')) if not p.stem.startswith(('accidents-', 'parcours-doc'))}
    # accidents (180 000 événements) : compressés, décompressés dans le navigateur à l'ouverture d'une année
    gz = {p.stem: base64.b64encode(gzip.compress(json.dumps(json.loads(p.read_text(encoding='utf-8')), ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0)).decode() for p in sorted([*(ROOT / 'data').glob('accidents-*.json'), *(ROOT / 'data').glob('parcours-doc*.json')])}
    legacy = (ROOT / 'legacy/plane-trajectories.html').read_text(encoding='utf-8')
    if CDN_TAG not in legacy:
        sys.exit('Balise three.js du CDN introuvable dans legacy/ : version autonome non construite.')
    legacy = legacy.replace(CDN_TAG, '<script>' + three.read_text(encoding='utf-8').replace('</script', '<\\/script') + '</script>')

    # études publiées à part (frontend/etudes) : intégrées au fichier ; ouvertes par frontend/src/legacy-ext/etudes.ts (pas de serveur)
    # three.js r128 et OrbitControls 0.128.0 (servis par le site) intégrés au fichier : l'étude s'ouvre aussi hors ligne
    orbit = three.parent.parent / 'examples/js/controls/OrbitControls.js'
    def etude(f):
        t = f.read_text(encoding='utf-8').replace(TROIS, '<script>' + three.read_text(encoding='utf-8').replace('</script', '<\\/script') + '</script>')
        if orbit.exists():
            t = t.replace(ORBITE, '<script>' + orbit.read_text(encoding='utf-8').replace('</script', '<\\/script') + '</script>')
        # polices Google retirées (hors ligne, la feuille distante bloquait l'écriture de la page) : polices de repli du document
        t = re.sub(r'<link rel="(?:preconnect|stylesheet)" href="https://fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?', '', t)
        return base64.b64encode(t.encode('utf-8')).decode()
    # études : originaux (frontend/etudes) et versions construites (dist/etudes, ex. LEARJET_ETUDE_PRO.html)
    etudes = {'etudes/' + f.name: etude(f) for f in sorted(list((ROOT / 'frontend/etudes').glob('*.html')) + list((ROOT / 'frontend/dist/etudes').glob('LEARJET_*.html')))}
    profil = arg('--profil').rsplit(':', 1) if arg('--profil') else None
    vols = json.loads((ROOT / 'data/pdf/index.json').read_text(encoding='utf-8'))   # tous les cours (27/12/2026)
    pdf = {'index': vols, 'files': {v['id']: base64.b64encode((ROOT / f"data/pdf/{v['id']}.pdf").read_bytes()).decode() for v in vols},
           'lib': (DIST / 'vendor/pdfjs/pdf.min.js').read_text(encoding='utf-8'), 'worker': (DIST / 'vendor/pdfjs/pdf.worker.min.js').read_text(encoding='utf-8')}
    html = html.replace('<link rel="stylesheet" href="app.css">', '<style>\n' + css + '\n</style>')
    boot = ('<script>window.__PT_DATA__=' + js_string(json.dumps(data, ensure_ascii=False)) + ';'
            'window.__PT_DATA__=JSON.parse(window.__PT_DATA__);'
            'window.__PT_GZ__=' + json.dumps(gz) + ';'
            'window.__PT_LEGACY__=' + js_string(legacy) + ';'
            # pas de serveur, donc pas de connexion possible : version de démonstration (bandeau), pour les essais de l'auteur
            # lecteur PDF hors ligne : tous les volumes des cours et pdf.js
            'window.__PT_PDF__=JSON.parse(' + js_string(json.dumps(pdf, ensure_ascii=False)) + ');'
            # --profil "Nom:m" ou "Nom:f" : profil pilote proposé au premier lancement de ce fichier (choix explicite de l'auteur, jamais déduit)
            + ("try{if(!localStorage.getItem('ps-pref-profil'))localStorage.setItem('ps-pref-profil'," + js_string(json.dumps({'nom': profil[0], 'avatar': profil[1], 'role': 'cdb', 'niveau': 'debut'}, ensure_ascii=False)) + ')}catch(e){};' if profil else '') +
            # avatar de l'élève : repérage du visage hors ligne (rien n'est envoyé)
            'window.__PT_VISAGE__=JSON.parse(' + js_string(json.dumps({'lib': re.sub(r'\n//# sourceMappingURL=.*', '', (DIST / 'vendor/visage/face-api.js').read_text(encoding='utf-8')), **{f: {'bin': base64.b64encode((DIST / f'vendor/visage/{f}.bin').read_bytes()).decode(), 'man': json.loads((DIST / f'vendor/visage/{f}.json').read_text(encoding='utf-8'))} for f in ('tiny_face_detector_model', 'face_landmark_68_model')}}, ensure_ascii=False)) + ');'
            'window.__PT_ETUDES__=' + js_string(json.dumps(etudes)) + ';window.__PT_ETUDES__=JSON.parse(window.__PT_ETUDES__);'
            'window.__PT_DEMO__=true;'
            # exercices à correction protégée : ici sans serveur, le contenu est joint au fichier d'essai (en ligne, il ne quitte pas le serveur)
            'window.__PT_EXO__=JSON.parse(' + js_string(json.dumps({'regles': json.loads((EXO / 'regles.json').read_text(encoding='utf-8')), 'exos': {k: v for f in sorted(EXO.glob('*.json')) if f.stem != 'regles' for k, v in json.loads(f.read_text(encoding='utf-8')).items()}}, ensure_ascii=False)) + ');'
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
