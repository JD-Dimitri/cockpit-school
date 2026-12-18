#!/usr/bin/env python3
"""Génère frontend/src/legacy-ext/photos.ts : photos réelles des fiches d'inspection (Wikimedia Commons, licences libres).
Entrée : sélection JSON (légende, auteur, licence, page, URL de vignette) et, si disponibles, les vignettes téléchargées
(data: URI → fonctionne hors ligne) ; sinon la vignette est chargée depuis upload.wikimedia.org (en ligne)."""
import json, sys, os, base64
sel, dl, out = sys.argv[1], sys.argv[2], sys.argv[3]
s = json.load(open(sel)); n_emb = 0
for k, l in s.items():
    for i, p in enumerate(l):
        f = os.path.join(dl, f'{k}_{i}.jpg')
        if os.path.exists(f):
            p['src'] = 'data:image/jpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode(); n_emb += 1
js = json.dumps(s, ensure_ascii=False).replace('`', '\\u0060').replace('${', '$\\u007b')
open(out, 'w').write('/** Photos réelles des fiches d\'inspection (Wikimedia Commons, licences libres, auteur et licence cités). Généré par tools/photos.py. */\n'
  'export const PHOTOS_EXT = String.raw`window.__PS_PHOTOS__ = ' + js + ';`;\n')
print('photos', sum(len(l) for l in s.values()), 'dont intégrées', n_emb)
