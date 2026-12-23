"""GO_PRA_TOTAL — inventaire réel du dépôt (phase 01/02). Aucun chiffre saisi à la main.

Usage : python3 tools/pra/inventory.py [--moteur]   → docs/pra/inventaire.json + résumé à l'écran
--moteur : lit aussi les appareils, missions et scénarios du moteur chargé dans Chromium (serveur local 8766 requis).
"""
import json, os, pathlib, re, subprocess, sys

R = pathlib.Path(__file__).resolve().parents[2]
F = R / 'frontend'; B = R / 'backend'
inv = {}


def files(base, pat):
    return sorted(p for p in base.glob(pat) if p.is_file() and 'node_modules' not in p.parts and 'vendor' not in p.parts)


def loc(ps):
    return sum(sum(1 for _ in open(p, errors='ignore')) for p in ps)


# --- pages et routes (site) ---
app = (F / 'src/App.tsx').read_text()
top = re.findall(r"\{ path: '([^']*)'", app)
hid = re.search(r'const HIDDEN[^{]*\{(.*?)\n\};', app, re.S)
hidden = sorted(set(re.findall(r"^\s*'?([\w\-]+)'?\s*:", hid.group(1), re.M))) if hid else []
cours = (F / 'src/pages/Courses.tsx').read_text()
sub = sorted(set(re.findall(r"(?:===|case)\s*'([a-z0-9\-]+)'", cours)))
inv['site'] = {'routes_menu': top, 'routes_hors_menu': hidden, 'n_routes': len(top) + len(hidden), 'sous_routes_cours_detectees': len(sub),
               'pages_tsx': len(files(F / 'src/pages', '*.tsx')), 'composants_tsx': len(files(F / 'src/components', '*.tsx')),
               'modules_ts': len(files(F / 'src', '**/*.ts'))}

# --- moteur du simulateur ---
ext = files(F / 'src/legacy-ext', '*.ts')
inv['moteur'] = {'fichier_principal_lignes': loc([R / 'legacy/plane-trajectories.html']), 'extensions': len(ext), 'extensions_lignes': loc(ext)}

# --- contenus pédagogiques ---
cp = files(F / 'src/cours', '**/*.ts')
inv['cours'] = {'fichiers': len(cp), 'lignes': loc(cp), 'academie_json': len(files(R / 'data', 'academy*.json')),
                'qcm_themes': len(json.load(open(R / 'data/qcm-themes.json'))) if (R / 'data/qcm-themes.json').exists() else None,
                'glossaire': len(json.load(open(R / 'data/glossary.json'))) if (R / 'data/glossary.json').exists() else None,
                'incidents_faa': len(json.load(open(R / 'data/history/faa_lessons_learned.json'))['evenements']) if (R / 'data/history/faa_lessons_learned.json').exists() else None}

# --- API (Symfony) ---
eps = []
for c in files(B / 'src/Controller', '*.php'):
    t = c.read_text(); pre = re.search(r"#\[Route\('([^']*)'\)\]\s*(?:final\s+)?class", t)
    for a in re.findall(r"#\[Route\(([^\n]*)\)\]\s*\n\s*public function", t):
        r_ = re.match(r"'([^']*)'", a); meth = re.search(r"methods:\s*\[([^\]]*)\]", a)
        eps.append({'ctrl': c.stem, 'route': (pre.group(1) if pre else '') + (r_.group(1) if r_ else ''), 'methods': re.sub(r"[' ]", '', meth.group(1)) if meth else '*'})
inv['api'] = {'controleurs': len(files(B / 'src/Controller', '*.php')), 'endpoints': len(eps), 'liste': eps,
              'entites': len(files(B / 'src/Entity', '*.php')), 'migrations': len(files(B / 'migrations', '*.php'))}

# --- langues ---
trs = files(F / 'src/tr', '*.json')
inv['i18n'] = {'langues': ['fr'] + [p.stem for p in trs], 'n_langues': 1 + len(trs),
               'cles_par_langue': {p.stem: len(json.load(open(p))) for p in trs}}
todo = R / 'tools/i18n/out/todo2.json'
if todo.exists():
    T = json.load(open(todo)); en = json.load(open(F / 'src/tr/en.json'))
    inv['i18n']['textes_recoltes'] = len(T); inv['i18n']['textes_traduits_en'] = sum(1 for e in T if e['k'] in en)

# --- tests ---
php_tests = files(B / 'tests', '**/*Test.php')
inv['tests'] = {'e2e_python': len(files(R / 'tests', '*.py')), 'scripts_mjs': len(files(R / 'tests', '*.mjs')),
                'phpunit_fichiers': len(php_tests), 'phpunit_methodes': sum(len(re.findall(r'public function test', p.read_text())) for p in php_tests)}

# --- ressources ---
ext_img = ('.png', '.webp', '.jpg', '.jpeg', '.svg', '.gif', '.avif'); ext_snd = ('.mp3', '.ogg', '.wav', '.m4a', '.opus'); ext_3d = ('.glb', '.gltf', '.obj', '.fbx', '.bin')
tracked = subprocess.run(['git', '-C', str(R), 'ls-files'], capture_output=True, text=True).stdout.splitlines()
def cnt(exts):
    s = [f for f in tracked if f.lower().endswith(exts)]
    return {'n': len(s), 'mo': round(sum((R / f).stat().st_size for f in s if (R / f).exists()) / 1e6, 1)}
inv['ressources'] = {'images': cnt(ext_img), 'sons': cnt(ext_snd), 'modeles_3d': cnt(ext_3d), 'pdf': cnt(('.pdf',)),
                     'licences_3d_doc': (R / 'docs/pro/LICENCES_MODELES_3D.md').exists()}

# --- documents de directives ---
inv['directives'] = sorted(str(p.relative_to(R)) for p in list((R / 'docs/pro').glob('GO_*.md')) + list((R / 'docs/pro/directives-20122026').glob('*')))

# --- moteur chargé (appareils, missions, scénarios) ---
if '--moteur' in sys.argv:
    from playwright.sync_api import sync_playwright
    three = F / 'node_modules/three/build/three.min.js'
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context()
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=str(three), content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); fr = None
        for _ in range(120):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("typeof GD!=='undefined'&&GD.steps&&GD.steps.length>0"): break
            except Exception: pass
        inv['moteur'].update(fr.evaluate("""(()=>{ const M=Object.entries(MISSIONS); return {
          appareils:Object.keys(AC), n_appareils:Object.keys(AC).length,
          missions:M.length, missions_actives:M.filter(([k,m])=>!m.soon&&!m.retire&&!m.link).length,
          parcours_complets:M.filter(([k,m])=>m.full).length, scenarios_cartes:M.filter(([k])=>/^sc-/.test(k)).length,
          scenarios_moteur:(typeof SCNS!=='undefined'?SCNS.length:null) }; })()"""))
        b.close()

out = R / 'docs/pra/inventaire.json'; out.parent.mkdir(parents=True, exist_ok=True)
json.dump(inv, open(out, 'w'), ensure_ascii=False, indent=1)
for k, v in inv.items():
    if isinstance(v, dict): print(k, {a: b for a, b in v.items() if a not in ('liste',)})
    else: print(k, len(v))
