"""ZIP du projet découpé : le site prêt à servir (site/) et les sources du dernier commit (sources/).

Usage, après « node frontend/build.mjs » : python3 tools/paquet.py SORTIE.zip
Jamais dans le ZIP : .git, node_modules, vendor PHP, fichiers .env locaux, cartes de code (.map)."""
import io, pathlib, re, subprocess, sys, zipfile
ROOT = pathlib.Path(__file__).resolve().parent.parent; DIST = ROOT / 'frontend/dist'
if len(sys.argv) != 2 or sys.argv[1].startswith('-'): print(__doc__); sys.exit(2)
INTERDIT = re.compile(r'(^|/)(\.git|node_modules|prive|medical-personnel)(/|$)|\.env\.(local|.*\.local)$|\.(pem|key|sqlite|db)$')
DEJA = ('.webp', '.jpg', '.jpeg', '.png', '.mp4', '.glb', '.pdf', '.gz', '.zip')
commit = subprocess.check_output(['git', 'rev-parse', '--short', 'HEAD'], cwd=ROOT, text=True).strip()
LISEZ = f"""COCKPIT SCHOOL - site découpé (commit {commit})

site/     Le site construit. Il doit passer par un serveur : ouvert d'un double-clic, il reste blanc.
          Essai sur PC (Python installé) :  python -m http.server 8000 --directory site   puis http://localhost:8000
          app.js : démarrage   m/ : une page ou une langue par fichier   a/ : images et modèles 3D
          data/ : données et cours   legacy/ : moteur du simulateur
          Ce dossier est la version d'essai : la mise en ligne se construit avec « node frontend/build.mjs --prod »
          (cours et moteur servis par le serveur, aux comptes connectés).
sources/  Les fichiers du dépôt GitHub (interface, serveur Symfony, outils, tests, documents).

Pour ouvrir le simulateur sans serveur ni réseau : le fichier COCKPIT_SCHOOL_AUTONOME.html, livré à part.
"""
src = zipfile.ZipFile(io.BytesIO(subprocess.check_output(['git', 'archive', '--format=zip', '-0', 'HEAD'], cwd=ROOT)))
n = 0
with zipfile.ZipFile(sys.argv[1], 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    def met(nom, octets):
        global n
        if INTERDIT.search(nom): sys.exit('refusé : ' + nom)
        z.writestr(nom, octets, zipfile.ZIP_STORED if nom.endswith(DEJA) else zipfile.ZIP_DEFLATED); n += 1
    met('LISEZMOI.txt', LISEZ)
    for f in sorted(DIST.rglob('*')):
        if f.is_file() and f.suffix != '.map': met('site/' + f.relative_to(DIST).as_posix(), f.read_bytes())
    for i in src.infolist():
        if not i.is_dir(): met('sources/' + i.filename, src.read(i))
print(f'{sys.argv[1]} : {n} fichiers, {pathlib.Path(sys.argv[1]).stat().st_size / 1e6:.1f} Mo')
