"""Textes des cours PRO : les tableaux *.psv (clé | fr | en | de | it | es | ja | ar) sont la seule source.
Écrit frontend/src/cours/pro/textes.json (clé → français) et complète les dictionnaires frontend/src/tr/<langue>.json
(une traduction déjà relue n'est jamais remplacée).   Usage : python3 tools/cours_pro/textes.py"""
import json, pathlib, sys
ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parent.parent / 'frontend/src'
LG = ['en', 'de', 'it', 'es', 'ja', 'ar']
T, D = {}, {l: json.loads((SRC / f'tr/{l}.json').read_text(encoding='utf-8')) for l in LG}
n = 0
for f in sorted(ICI.glob('*.psv')):
    for i, ligne in enumerate(f.read_text(encoding='utf-8').splitlines(), 1):
        if not ligne.strip(): continue
        c = ligne.split('|')
        if len(c) != 8 or not all(x.strip() for x in c): sys.exit(f'{f.name}:{i} : 8 colonnes remplies attendues')
        if c[0] in T: sys.exit(f'{f.name}:{i} : clé en double {c[0]}')
        T[c[0]] = c[1]
        for l, v in zip(LG, c[2:]):
            if c[1] not in D[l]: D[l][c[1]] = v; n += 1
(SRC / 'cours/pro/textes.json').write_text(json.dumps(T, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
for l in LG: (SRC / f'tr/{l}.json').write_text(json.dumps(dict(sorted(D[l].items())), ensure_ascii=False, indent=0), encoding='utf-8')
print(len(T), 'textes,', n, 'traductions ajoutées,', len(D['en']), 'entrées par langue')
