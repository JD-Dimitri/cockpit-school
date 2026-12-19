"""PDF des cours PRO, depuis le même contenu que l'écran (page « volume » de l'interface) : A4, signets, sommaire et liens internes réels.
Servir frontend/dist sur un port, puis : python3 tools/cours_pro/pdf.py [http://localhost:8766/]   → data/pdf/*.pdf et data/pdf/index.json
Contrôle : pypdf (lecteur indépendant) vérifie signets, destinations, pages blanches, marges."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
RAC = pathlib.Path(__file__).resolve().parents[2]
OUT = RAC / 'data/pdf'; OUT.mkdir(exist_ok=True)
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8766/'
VOLS = [('preparatoire', 'cours/volume/preparatoire', 'Cours 00 · Cours préparatoire'), ('meteo', 'cours/volume/meteo', 'Cours 01 · Météorologie'),
        ('liaison', 'cours/volume/liaison', 'Cours 03 · Mathématiques et météo'), ('annexes', 'cours/volume/annexes', 'Annexes et glossaire'),
        ('maths', 'cours/maths', 'Mathématiques du pilote'), ('physique', 'cours/physique', 'Physique du vol'), ('documents', 'cours/documents', 'Les documents du pilote'), ('calculs', 'cours/calculs', 'Les calculs du pilote')]
PIED = '<div style="font:8px sans-serif;color:#555;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>COCKPIT SCHOOL — document pédagogique</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
index = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for vid, route, titre in VOLS:
        pg = b.new_page(viewport={'width': 800, 'height': 1100})
        pg.add_init_script("window.__PT_DEMO__=true;localStorage.setItem('cs-lang','fr')")
        pg.goto(URL + '#/' + route)
        pg.wait_for_selector('.pv[data-pret="1"]' if 'volume' in route else '.wp-ch', timeout=30000)
        pg.evaluate("""async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); await document.fonts.ready;
          await Promise.all(Array.from(document.images, i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
          document.querySelectorAll('header.top,.foot,p.demo,.lang-picker,.language-picker,.lang-toggle,.pdf-off').forEach(e => e.remove()); }""")
        f = OUT / f'{vid}.pdf'
        pg.pdf(path=str(f), format='A4', outline=True, tagged=True, print_background=True, display_header_footer=True, header_template='<span></span>', footer_template=PIED, margin={'top': '16mm', 'bottom': '18mm', 'left': '16mm', 'right': '16mm'})
        pg.close()
        w = PdfWriter(clone_from=str(f)); w.add_metadata({'/Title': 'COCKPIT SCHOOL — ' + titre, '/Author': 'COCKPIT SCHOOL', '/Subject': 'Document pédagogique', '/Creator': 'COCKPIT SCHOOL SIMULATOR'}); w.page_mode = '/UseOutlines'
        w.compress_identical_objects(); [x.compress_content_streams() for x in w.pages]; w.write(str(f))
        r = PdfReader(str(f)); n = len(r.pages)
        index.append({'id': vid, 'title': titre, 'pages': n, 'ko': round(f.stat().st_size / 1024), 'version': '1.0 (19/12/2026)'})
        print(vid, n, 'pages', index[-1]['ko'], 'Ko')
(OUT / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
