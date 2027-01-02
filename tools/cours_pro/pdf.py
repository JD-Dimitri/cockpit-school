"""PDF des cours PRO, depuis le même contenu que l'écran (page « volume » de l'interface) : A4, signets, sommaire et liens internes réels.
Servir frontend/dist sur un port, puis : python3 tools/cours_pro/pdf.py [http://localhost:8766/]   → data/pdf/*.pdf et data/pdf/index.json
Contrôle : pypdf (lecteur indépendant) vérifie signets, destinations, pages blanches, marges."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
import pikepdf
from pypdf import PdfReader, PdfWriter
RAC = pathlib.Path(__file__).resolve().parents[2]
OUT = RAC / 'data/pdf'; OUT.mkdir(exist_ok=True)
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8766/'
VOLS = [('preparatoire', 'cours/volume/preparatoire', 'Cours 00 · Cours préparatoire'), ('meteo', 'cours/volume/meteo', 'Cours 01 · Météorologie'),
        ('liaison', 'cours/volume/liaison', 'Cours 03 · Mathématiques et météo'), ('annexes', 'cours/volume/annexes', 'Annexes et glossaire'),
        ('maths', 'cours/maths', 'Mathématiques du pilote'), ('physique', 'cours/physique', 'Physique du vol'), ('documents', 'cours/documents', 'Les documents du pilote'), ('calculs', 'cours/calculs', 'Les calculs du pilote'),
        # 27/12/2026 08:35 (auteur) : tous les autres cours dans le lecteur PDF
        ('anatomie', 'cours/anatomie', 'Le pilote et l\'anatomie humaine'), ('extreme', 'cours/extreme', 'Le corps humain en milieu extrême'), ('medical', 'cours/medical', 'Médecine aéronautique'), ('geologie', 'cours/geologie', 'Géologie pour l\'aéronautique'),
        ('documentaire', 'cours/volume/documentaire', 'Le parcours documentaire'), ('tour', 'cours/volume/tour', 'La tour de contrôle'), ('aeronef', 'cours/volume/aeronef', 'L\'aéronef : équipements et gestes'), ('histoire', 'cours/volume/histoire', 'Histoire de l\'aviation : les leçons'),
        ('officier-maths', 'cours/volume/officier-maths', 'Préparation officier · Mathématiques'), ('officier-physique', 'cours/volume/officier-physique', 'Préparation officier · Physique'), ('officier-chimie', 'cours/volume/officier-chimie', 'Préparation officier · Chimie'), ('officier-si', 'cours/volume/officier-si', 'Préparation officier · Ingénieur, informatique, synthèse'),
        ('academie-0', 'cours/volume/academie-0', 'Académie 0 · Préparation scientifique'), ('academie-1', 'cours/volume/academie-1', 'Académie I · Initiation'), ('academie-2', 'cours/volume/academie-2', 'Académie II · Confirmé'), ('academie-3', 'cours/volume/academie-3', 'Académie III · Sélection ENAC'), ('academie-4', 'cours/volume/academie-4', 'Académie IV · Le vol de A à Z')]
SEULS = sys.argv[2].split(',') if len(sys.argv) > 2 else None   # ne refaire que ces volumes ; les autres gardent leur fichier
PIED = '<div style="font:8px DejaVu Sans,sans-serif;font-feature-settings:&quot;calt&quot; 0;color:#555;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>COCKPIT SCHOOL — document pédagogique</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
index = []
with sync_playwright() as p:
    b = p.chromium.launch()
    avant = {v['id']: v for v in json.loads((OUT / 'index.json').read_text(encoding='utf-8'))} if (OUT / 'index.json').exists() else {}
    for vid, route, titre in VOLS:
        if SEULS and vid not in SEULS:
            if vid in avant: index.append(avant[vid])
            continue
        pg = b.new_page(viewport={'width': 800, 'height': 1100})
        pg.add_init_script("window.__PT_DEMO__=true;localStorage.setItem('cs-lang','fr');localStorage.setItem('cs-ui','clair');localStorage.setItem('cs-design','1')")
        pg.goto(URL + '#/' + route)
        pg.wait_for_selector('.pv[data-pret="1"]' if 'volume' in route else '.wp-ch', timeout=60000)
        pg.evaluate("""async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); await document.fonts.ready;
          await Promise.all(Array.from(document.images, i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
          // variantes contextuelles d'Inter coupées : sinon « 1. », « : » ou « → » deviennent des caractères privés, impossibles à chercher ou à copier
          document.head.insertAdjacentHTML('beforeend', '<style>*,*::before,*::after,*::marker{font-feature-settings:"calt" 0,"tnum" 0,"case" 0!important;font-variant:none!important}</style>');
          document.querySelectorAll('header.top,.foot,p.demo,.lang-picker,.language-picker,.lang-toggle,.pdf-off,.cpq,.cpq-p,.wp-at,.pv-band,.pv-sim').forEach(e => e.remove()); }""")
        f = OUT / f'{vid}.pdf'
        pg.pdf(path=str(f), format='A4', outline=True, tagged=True, print_background=True, display_header_footer=True, header_template='<span></span>', footer_template=PIED, margin={'top': '16mm', 'bottom': '18mm', 'left': '16mm', 'right': '16mm'})
        pg.close()
        w = PdfWriter(clone_from=str(f)); w.add_metadata({'/Title': 'COCKPIT SCHOOL — ' + titre, '/Author': 'COCKPIT SCHOOL', '/Subject': 'Document pédagogique', '/Creator': 'COCKPIT SCHOOL SIMULATOR'}); w.page_mode = '/UseOutlines'
        w.compress_identical_objects(); [x.compress_content_streams() for x in w.pages]; w.write(str(f))
        with pikepdf.open(str(f), allow_overwriting_input=True) as d: d.remove_unreferenced_resources(); d.save(str(f), object_stream_mode=pikepdf.ObjectStreamMode.generate, recompress_flate=True)   # moitié moins lourd, même contenu
        r = PdfReader(str(f)); n = len(r.pages)
        index.append({'id': vid, 'title': titre, 'pages': n, 'ko': round(f.stat().st_size / 1024), 'version': '1.1 (27/12/2026)'})
        print(vid, n, 'pages', index[-1]['ko'], 'Ko')
(OUT / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
