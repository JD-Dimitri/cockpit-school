"""Couleur réelle du sol (image du globe). Terres : « Blue Marble » de la NASA (Visible Earth, domaine public), copie 4096 × 2048 du paquet npm three-globe
(example/img/earth-blue-marble.jpg, paquet sous licence MIT). Mers, lacs et traits de côte : image d'origine du projet (Natural Earth, domaine public), inchangés.
Usage : python3 tools/relief/sol.py earth-blue-marble.jpg image-origine.png   → frontend/assets/relief/sol-4096.webp"""
import pathlib, sys
import numpy as np
from PIL import Image, ImageFilter
bm = np.array(Image.open(sys.argv[1]).convert('RGB').resize((4096, 2048)), float); o = np.array(Image.open(sys.argv[2]).convert('RGB'), float)
eau = o[..., 0] + o[..., 1] < o[..., 2] * 1.7 * 1.02
mer = (bm[..., 2] > bm[..., 0] * 1.35) & (bm.sum(2) < 150)          # l'image NASA y voit de la mer : on propage la couleur de terre voisine
w = (~mer).astype(float); c = bm * w[..., None]
for r in (2, 4, 8, 16, 32):
    f = lambda a: np.array(Image.fromarray(a.astype('f')).filter(ImageFilter.BoxBlur(r)) if False else Image.fromarray(np.clip(a, 0, 255).astype('uint8')).filter(ImageFilter.BoxBlur(r)), float)
    cw = f(w * 255) / 255; cc = np.stack([f(c[..., k]) for k in range(3)], -1); m = (w == 0) & (cw > 0.04); c[m] = (cc[m] / cw[m][:, None]); w[m] = 1
t = 255 * (np.clip(c, 0, 255) / 255) ** 0.72                          # l'image d'origine est sombre : le moteur l'éclaire ensuite lui-même
t = np.clip(t * 0.92 + 6, 0, 255); t[eau] = o[eau]
out = pathlib.Path(__file__).resolve().parents[2] / 'frontend/assets/relief/sol-4096.webp'; Image.fromarray(t.astype('uint8')).save(out, quality=80, method=6); print(out.stat().st_size // 1024, 'Ko')
Image.fromarray(t.astype('uint8')).resize((1400, 700)).save('/tmp/q/sol.jpg')
