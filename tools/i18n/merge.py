"""Fusionne un lot traduit dans les dictionnaires frontend/src/tr/<langue>.json.
Lot : tools/i18n/lots/<lot>.json (liste des textes français, gabarits « # ») + un ou plusieurs <lot>_*.tsv :
« index<TAB>en<TAB>de<TAB>it<TAB>es<TAB>ja<TAB>ar ». Contrôles : nombre de « # » identique, aucune valeur vide.
Usage : python3 tools/i18n/merge.py lot1"""
import json, sys, glob, os, re
D = os.path.dirname(os.path.abspath(__file__)); TR = os.path.join(D, '..', '..', 'frontend', 'src', 'tr')
LANGS = ['en', 'de', 'it', 'es', 'ja', 'ar']
lot = sys.argv[1]; src = json.load(open(os.path.join(D, 'lots', lot + '.json')))
dicts = {l: json.load(open(os.path.join(TR, l + '.json'))) for l in LANGS}
n = bad = 0
for f in sorted(glob.glob(os.path.join(D, 'lots', lot + '_*.tsv'))):
    for ln, line in enumerate(open(f, encoding='utf8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.startswith('//'): continue
        parts = line.split('\t')
        if len(parts) != 7: print(f'{os.path.basename(f)}:{ln} : {len(parts)} colonnes'); bad += 1; continue
        i = int(parts[0]); fr = src[i]
        for l, v in zip(LANGS, parts[1:]):
            v = v.strip()
            if not v or v.count('#') != fr.count('#'): print(f'{os.path.basename(f)}:{ln} [{l}] « # » ou vide : {fr!r} → {v!r}'); bad += 1; continue
            dicts[l][fr] = v
        n += 1
for l in LANGS:
    json.dump(dict(sorted(dicts[l].items())), open(os.path.join(TR, l + '.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(f'{lot} : {n} textes fusionnés, {bad} rejets ; tailles :', {l: len(dicts[l]) for l in LANGS})
