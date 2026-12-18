"""Audit permanent des traductions (I18N-TOTAL §8). Sans navigateur ; à lancer à chaque lot (et en CI).
Contrôles bloquants : langues incomplètes (clé présente dans une langue et pas dans une autre), valeurs vides,
nombre de « # » différent du texte source, JSON invalide. Contrôle informatif : couverture par rapport à la dernière
récolte réelle (tools/i18n/out/todo2.json), par taille et par fréquence d'affichage.
Sortie non nulle en cas d'erreur bloquante. Usage : python3 tools/i18n/audit.py"""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); TR = os.path.join(D, '..', '..', 'frontend', 'src', 'tr')
LANGS = ['en', 'de', 'it', 'es', 'ja', 'ar']
d = {l: json.load(open(os.path.join(TR, l + '.json'), encoding='utf8')) for l in LANGS}
err = []
keys = set().union(*[set(x) for x in d.values()])
for l in LANGS:
    miss = keys - set(d[l])
    if miss: err.append(f'{l} : {len(miss)} clés absentes (ex. {sorted(miss)[:3]})')
    for k, v in d[l].items():
        if not str(v).strip(): err.append(f'{l} : valeur vide pour {k!r}')
        elif str(v).count('#') != k.count('#'): err.append(f'{l} : « # » {k.count("#")} → {str(v).count("#")} pour {k!r}')
print('dictionnaires :', {l: len(d[l]) for l in LANGS})
todo = os.path.join(D, 'out', 'todo2.json')
if os.path.exists(todo):
    T = json.load(open(todo, encoding='utf8'))
    for l in LANGS:
        have = [e for e in T if e['k'] in d[l]]
        w = sum(e['n'] for e in T); wh = sum(e['n'] for e in have)
        c = sum(e['len'] for e in T); ch = sum(e['len'] for e in have)
        print(f"  {l} : {len(have)}/{len(T)} textes récoltés ({100*len(have)/len(T):.1f} %) · {100*wh/w:.1f} % des affichages · {100*ch/c:.1f} % des caractères")
for e in err[:30]: print('ERREUR', e)
print('erreurs bloquantes :', len(err))
sys.exit(1 if err else 0)
