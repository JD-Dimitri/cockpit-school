"""Document des licences, écrit à partir du registre unique frontend/src/credits.json (le même que la page « Crédits et licences »).
Usage : python3 tools/credits.py [--verifier]"""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent; D = json.loads((R / 'frontend/src/credits.json').read_text(encoding='utf-8')); F = R / 'docs/pro/LICENCES_RESSOURCES.md'
V = {'ok': 'permis', 'cond': 'permis sous conditions', 'verif': 'à vérifier', 'non': 'non permis en l\'état'}
L = ['# Ressources externes : auteurs, licences, usage commercial', '', f"Écrit par `tools/credits.py` à partir de `frontend/src/credits.json` (relevé du {D['releve']}). Ne pas modifier à la main. Vérification technique, pas un avis juridique.", '', '| Ressource | Auteur | Licence | Usage commercial | Conditions |', '|---|---|---|---|---|']
L += [f"| {r['nom']} | {r['auteur']} | {r['licence']} | **{V[r['commercial']]}** | {r['condition']} |" for r in sorted(D['ressources'], key=lambda r: ['non', 'verif', 'cond', 'ok'].index(r['commercial']))]
L += ['', '## Photographies de Wikimedia Commons', '', '| Photo | Auteur | Licence | Contrôle |', '|---|---|---|---|'] + [f"| [{p['titre']}]({p['page']}) | {p['auteur']} | {p['licence']} | {p['controle']} |" for p in D['photos']]
T = '\n'.join(L) + '\n'
if '--verifier' in sys.argv: ok = F.exists() and F.read_text(encoding='utf-8') == T; print('document des licences à jour' if ok else 'document des licences périmé : python3 tools/credits.py'); sys.exit(0 if ok else 1)
F.write_text(T, encoding='utf-8'); print(F, len(D['ressources']), len(D['photos']))
