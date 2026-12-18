"""Trie les textes récoltés : gabarits numériques (« # »), exclusions (sigles du poste, valeurs, identifiants), longueurs.
Entrée : out/missing_en.json ; sortie : out/todo.json [{k, n, len, cat}] trié par priorité (court et fréquent d'abord)."""
import json, re, os, sys
D = os.path.dirname(__file__)
src = json.load(open(os.path.join(D, 'out', 'missing_en.json')))
NUM = re.compile(r'[−-]?\d+(?:[  .,]\d+)*')
have = json.load(open(os.path.join(D, '..', '..', 'frontend', 'src', 'tr', 'en.json')))
out = {}
for s, n in src.items():
    if not re.search(r'[a-zà-ÿ]{2}', s): continue            # sigles, inscriptions du poste, valeurs
    if re.fullmatch(r'[\w.\-/:]+', s) and not re.search(r'[à-ÿ]', s) and ('-' in s or '_' in s): continue   # identifiants
    k = NUM.sub('#', s) if NUM.search(s) else s
    if k in have or s in have: continue
    letters = re.sub(r'[^A-Za-zÀ-ÿ]', '', NUM.sub('', s))
    if len(letters) < 2: continue
    e = out.setdefault(k, {'k': k, 'n': 0, 'len': len(k)})
    e['n'] += n
for e in out.values():
    L = e['len']; e['cat'] = 'court' if L <= 40 else 'moyen' if L <= 140 else 'long'
items = sorted(out.values(), key=lambda e: ({'court': 0, 'moyen': 1, 'long': 2}[e['cat']], -e['n'], e['k']))
json.dump(items, open(os.path.join(D, 'out', 'todo.json'), 'w'), ensure_ascii=False, indent=0)
from collections import Counter
c = Counter(e['cat'] for e in items); ch = Counter()
for e in items: ch[e['cat']] += e['len']
print(len(items), dict(c), 'caractères', dict(ch))
