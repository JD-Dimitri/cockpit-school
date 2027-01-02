"""Grille mondiale d'altitude embarquée (niveaux 1 et 2 du monde géographique).
Source : ETOPO1 « ice surface » (NOAA, domaine public), ramenée à 10 minutes d'arc par Fatiando a Terra (CC BY 4.0, doi 10.5281/zenodo.5882203).
https://github.com/fatiando-data/earth-topography-10arcmin/releases/download/v1/earth-topography-10arcmin.nc
sha256 e45628a3f559ec600a4003587a2b575402d22986651ee48806930aa909af4cf6
Sortie : frontend/assets/relief/monde-10min.webp, 2160 × 1081, sans perte ; altitude (m) = (R × 256 + V) ; mer = 0.
Ligne 0 = 90° N, colonne 0 = 180° O.   Usage : python3 tools/relief/relief.py earth-topography-10arcmin.nc"""
import hashlib, pathlib, sys
import h5py, numpy as np
from PIL import Image
src = pathlib.Path(sys.argv[1]); assert hashlib.sha256(src.read_bytes()).hexdigest() == 'e45628a3f559ec600a4003587a2b575402d22986651ee48806930aa909af4cf6', 'fichier inattendu'
with h5py.File(src) as f:
    z, la, lo = np.array(f['topography'], float), np.array(f['latitude']), np.array(f['longitude'])
if la[0] < la[-1]: z = z[::-1]
assert abs(lo[0] + 180) < 1e-6 and z.shape == (1081, 2161)
h = np.clip(np.round(z[:, :2160]), 0, 9000).astype(np.uint16)
im = np.zeros((1081, 2160, 3), np.uint8); im[..., 0] = h >> 8; im[..., 1] = h & 255
out = pathlib.Path(__file__).resolve().parents[2] / 'frontend/assets/relief/monde-10min.webp'
Image.fromarray(im).save(out, lossless=True, quality=100, method=6, exact=True); b = np.array(Image.open(out).convert('RGB')).astype(int); assert (b[..., 0] * 256 + b[..., 1] == h).all()
print(out.stat().st_size // 1024, 'Ko ; max', h.max(), 'm')
for n, a, o in (('Mont Blanc', 45.83, 6.87), ('Réunion', -21.10, 55.48), ('Kilimandjaro', -3.07, 37.36), ('Sahara (Hoggar)', 23.29, 5.53), ('Addis-Abeba', 9.0, 38.8), ('Paris', 48.86, 2.35), ('Méditerranée', 40, 6), ('Rome', 41.9, 12.5)): print(f'  {n} : {h[round((90 - a) * 6), round((o + 180) * 6) % 2160]} m')
