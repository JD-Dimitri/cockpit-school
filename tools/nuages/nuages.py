"""Nuages calculés : compile nuages.c, convertit en WebP et dessine les dix genres « vus du sol ».
Usage : python3 tools/nuages/nuages.py   (écrit frontend/assets/nuages/)"""
import pathlib, re, subprocess, tempfile, sys
import cv2, numpy as np
ICI = pathlib.Path(__file__).resolve().parent
OUT = ICI.parent.parent / 'frontend/assets/nuages'
OUT.mkdir(parents=True, exist_ok=True)

def webp(nom, im, q): cv2.imwrite(str(OUT / f'{nom}.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, q])

def lire(tmp):
    R = {}
    for p in pathlib.Path(tmp).glob('*.rgba'):
        n, w, h = re.match(r'(\w+)_(\d+)x(\d+)', p.stem).groups()
        R[n] = cv2.cvtColor(np.fromfile(p, np.uint8).reshape(int(h), int(w), 4), cv2.COLOR_RGBA2BGRA)
    return R

W, H = 640, 400
def ciel(gris=0.0):
    """Ciel vu du sol : dégradé bleu, plus clair vers l'horizon, sol sombre en bas."""
    t = np.linspace(0, 1, H)[:, None, None].astype(np.float32)
    a, b = np.float32([196, 118, 48]), np.float32([242, 214, 178])
    g = np.float32([176, 170, 164])
    im = (a * (1 - t) + b * t) * (1 - gris) + g * gris
    return np.repeat(im, W, 1)

def pose(fond, rgba, k=1.0):
    a = rgba[..., 3:4].astype(np.float32) / 255 * k
    return fond * (1 - a) + rgba[..., :3].astype(np.float32) * a

def nappe(tex, ech, haut=1.0):
    """Une couche horizontale vue du sol, en perspective : plus on approche de l'horizon, plus les éléments se resserrent."""
    n = tex.shape[0]
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    v = (H * 0.9 - y) / H
    z = haut / np.maximum(v + 0.04, 0.02)
    mx = ((x / W - 0.5) * z * ech * n) % n
    my = (z * ech * n * 0.9) % n
    big = cv2.copyMakeBorder(tex, 0, 4, 0, 4, cv2.BORDER_WRAP)
    o = cv2.remap(big, mx, my, cv2.INTER_LINEAR)
    f = np.clip((v - 0.0) / 0.12, 0, 1)
    o[..., 3] = (o[..., 3] * f).astype(np.uint8)
    return o

def sol(im):
    y0 = int(H * 0.9)
    r = np.random.default_rng(3)
    x = np.arange(W)
    crete = y0 + (6 * np.sin(x / 70.0) + 3 * np.sin(x / 23.0 + 1)).astype(int)
    for i in x: im[crete[i]:, i] = (44, 74, 52)
    im[y0 - 12:] = np.clip(im[y0 - 12:] + r.normal(0, 4, im[y0 - 12:].shape), 0, 255)
    return im

def main():
    with tempfile.TemporaryDirectory() as t:
        exe = pathlib.Path(t) / 'nuages'
        subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', str(ICI / 'nuages.c'), '-o', str(exe), '-lm'], check=True)
        subprocess.run([str(exe), t], check=True)
        R = lire(t)
    for n in ('cu', 'tcu', 'cb', 'lent'): webp('v-' + n, cv2.resize(R[n], (576, 432), interpolation=cv2.INTER_AREA), 80)
    for n in ('st', 'sc', 'ac', 'as', 'ns', 'ci', 'cc', 'cs'): webp('t-' + n, R[n], 72)
    # vues du sol, une par genre
    P = {'ci': (0.16, 0), 'cc': (0.17, 0), 'cs': (0.2, .12), 'ac': (0.3, 0), 'as': (0.3, .55), 'ns': (0.3, .9), 'sc': (0.22, .12), 'st': (0.3, .75)}
    for n, (e, g) in P.items():
        im = ciel(g)
        if n in ('cs', 'as'):   # soleil à travers le voile : halo à 22° (cirrostratus), disque comme derrière un verre dépoli (altostratus)
            y, x = np.mgrid[0:H, 0:W].astype(np.float32); d = np.hypot(x - 330, y - 130)
            s = np.exp(-(d / (20 if n == 'cs' else 34)) ** 2) * (1 if n == 'cs' else .55)
            if n == 'cs': s = s + .28 * np.exp(-((d - 104) / 5) ** 2) + .25 * np.exp(-(d / 60) ** 2)
        im = pose(im, nappe(R[n], e))
        if n in ('cs', 'as'): im = im + (255 - im) * np.clip(s, 0, 1)[..., None]
        if n == 'ns':
            r = np.random.default_rng(5); p = np.zeros((H, W), np.uint8)
            for _ in range(900):
                a, b = int(r.integers(0, W)), int(r.integers(80, H)); cv2.line(p, (a, b), (a - 3, b + 16), 70, 1, cv2.LINE_AA)
            im = im * (1 - p[..., None] / 255 * .5) + 200 * (p[..., None] / 255 * .5)
        webp('g-' + n, sol(im).clip(0, 255).astype(np.uint8), 78)
    for n, box in {'cu': [(250, 60, 350), (20, 180, 210), (430, 210, 180)], 'tcu': [(130, 10, 400)], 'cb': [(50, -8, 520)], 'lent': [(60, 20, 480)]}.items():
        im = ciel(0)
        for x, y, w in box:
            c = cv2.resize(R[n], (w, int(w * .75)), interpolation=cv2.INTER_AREA); h = c.shape[0]
            y0, y1, x1 = max(0, y), min(H, y + h), min(W, x + w)
            im[y0:y1, x:x1] = pose(im[y0:y1, x:x1], c[y0 - y:y1 - y, :x1 - x])
        webp('g-' + n, sol(im).clip(0, 255).astype(np.uint8), 78)
    print(sum(p.stat().st_size for p in OUT.glob('*.webp')) // 1024, 'Ko')

if __name__ == '__main__': sys.exit(main())
