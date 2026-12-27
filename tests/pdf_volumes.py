"""PDF des cours : signets, liens internes valides, texte, marges, pages vides (lecteur indépendant : pypdf)."""
import json, pathlib, sys
from pypdf import PdfReader
D = pathlib.Path(__file__).resolve().parents[1] / 'data/pdf'; ko = 0; compte = lambda o: sum(compte(x) if isinstance(x, list) else 1 for x in o)
for v in json.loads((D / 'index.json').read_text()):
    r = PdfReader(str(D / (v['id'] + '.pdf'))); dest = set(r.named_destinations); L = K = prive = 0; vides = []
    for i, p in enumerate(r.pages):
        prive += sum(0xE000 <= ord(c) < 0xF900 for c in p.extract_text() or '')
        if len((p.extract_text() or '').strip()) < 70: vides.append(i + 1)
        for a in p.get('/Annots') or []:
            a = a.get_object(); d = a.get('/Dest') or (a.get('/A') or {}).get('/D')
            if a.get('/Subtype') == '/Link' and d is not None:
                L += 1; K += isinstance(d, str) and d not in dest and '/' + d.lstrip('/') not in dest
    A4 = all(abs(float(p.mediabox.width) - 595) < 2 and abs(float(p.mediabox.height) - 842) < 2 for p in r.pages); s = compte(r.outline); ok = prive == 0 and L >= 10 and K == 0 and s >= 8 and A4 and not vides and len(r.pages) == v['pages']; ko += not ok
    print('OK   ' if ok else 'ÉCHEC', v['id'], len(r.pages), 'pages,', s, 'signets,', L, 'liens internes,', K, "cassés, pages vides", vides, prive, "caractères illisibles")
sys.exit(1 if ko else 0)
