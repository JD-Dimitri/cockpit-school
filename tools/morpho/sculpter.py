"""GO_3D_SUP, morphologies du 19/12/2026 : sculpte les cibles morphologiques Appearance_* dans les corps ubc_m.glb et ubc_f.glb.

Usage : python3 tools/morpho/sculpter.py [dossier des originaux] [dossier de sortie]   (numpy requis)
Originaux : git show 238cce3:frontend/assets/r3di/ubc_m.glb > src/ubc_m.glb (de même pour ubc_f.glb), dossier src non versionné.
Entrée  : corps Quaternius « Universal Base Characters » (CC0), sans cible. Sortie : mêmes maillages (même topologie, même ordre de
sommets, mêmes poids), avec cinq cibles de POSITION par corps et, dans extras, le déplacement des articulations d'épaule.

Le maillage d'origine est un corps de super-héros dont les vêtements sont peints sur la musculature. Déplacements, en mètres, en pose de repos :
 - membres : chaque anneau autour de l'os est ramené vers un rayon naturel (tables BRAS, JAMBES) et vers une section régulière ;
 - buste : largeur et profondeur ramenées à des proportions ordinaires, hauteur par hauteur ; taille masculine élargie ;
 - relief musculaire : lissage de Taubin des zones habillées ;
 - visage : mâchoire et joues affinées sous la ligne des yeux ; yeux, nez, bouche et crâne inchangés ;
 - vêtement : le tissu tombe depuis le point le plus large au lieu de suivre la peau (buste, manches, jambes de pantalon).
Les rayons cibles sont des choix artistiques [ESTIMÉ] faits d'après la planche de référence de l'auteur, pas des mesures anthropométriques.
L'amplitude de chaque cible est réglée pour que les poids du contrat de l'auteur (CHARACTER_PROFILES) donnent la silhouette voulue."""
import sys, os, numpy as np
from glbio import G
here = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, 'src'); OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, '../../frontend/assets/r3di')
NOMS = ['Appearance_FaceRefined', 'Appearance_BodySlim', 'Appearance_ShoulderNatural', 'Appearance_MuscleNatural', 'Appearance_GarmentFit']
REF = {'f': [0.65, 0.68, 0.62, 0.80, 0.68], 'm': [0.12, 0.15, 0.42, 0.67, 0.15]}      # poids moyens du contrat
PART = {'f': 0.5, 'm': 0.85}                                                            # part du volume retiré portée par MuscleNatural
BRAS = {'m': [(0, .050), (.25, .044), (.5, .041), (.85, .037), (1, .036), (1.25, .038), (1.6, .033), (1.9, .028), (2, .027)], 'f': [(0, .048), (.25, .042), (.5, .039), (.85, .034), (1, .032), (1.25, .034), (1.6, .029), (1.9, .023), (2, .022)]}
JAMBES = {'m': [(0, .098), (.2, .088), (.5, .076), (.85, .060), (1, .057), (1.3, .056), (1.65, .044), (1.95, .037), (2, .037)], 'f': [(0, .098), (.2, .086), (.5, .072), (.85, .055), (1, .052), (1.3, .050), (1.65, .039), (1.95, .032), (2, .032)]}
# hauteur : (largeur, profondeur) visées du buste
BUSTE = {'m': [(.86, .335, .205), (.95, .335, .225), (1.04, .325, .225), (1.11, .320, .215), (1.18, .315, .212), (1.25, .325, .228), (1.32, .345, .238), (1.39, .36, .236), (1.46, .34, .20), (1.53, .22, .15)],
         'f': [(.86, .345, .215), (.95, .340, .225), (1.04, .305, .205), (1.11, .258, .172), (1.18, .232, .165), (1.25, .250, .192), (1.32, .270, .218), (1.39, .275, .20), (1.45, .24, .14), (1.52, .105, .125)]}
def lisse(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def courbe(T, x): T = np.array(T); return np.interp(x, T[:, 0], T[:, 1])
def anneaux(t, val, n=60, lo=0., hi=2., w=.07):
    """moyenne glissante de val selon t"""
    c = np.linspace(lo, hi, n); K = np.exp(-((t[:, None] - c[None]) / w) ** 2); return c, (K.T @ val) / np.maximum(K.sum(0)[:, None] if val.ndim > 1 else K.sum(0), 1e-9)
for s in 'mf':
    g = G(f'{SRC}/ubc_{s}.glb'); j = g.j; mi = next(i for i, m in enumerate(j['meshes']) if 'uper' in (j['nodes'][[k for k, n in enumerate(j['nodes']) if n.get('mesh') == i][0]]['name'])); nd = next(n for n in j['nodes'] if n.get('mesh') == mi); sk = j['skins'][nd['skin']]; nm = [j['nodes'][i]['name'] for i in sk['joints']]; pr = j['meshes'][mi]['primitives'][0]
    IB = g.acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); Pq = g.acc(pr['attributes']['POSITION']); W = g.acc(pr['attributes']['WEIGHTS_0']); W /= W.sum(1, keepdims=True); JI = g.acc(pr['attributes']['JOINTS_0'], False); I = g.acc(pr['indices'], False).reshape(-1, 3)
    WM = {}
    def rec(i, M):
        n = j['nodes'][i]; L = np.eye(4)
        if 'rotation' in n: x, y, z, w = n['rotation']; L[:3, :3] = [[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]
        if 'scale' in n: L[:3, :3] *= np.array(n['scale'])
        if 'translation' in n: L[:3, 3] = n['translation']
        WM[i] = M @ L; [rec(c, WM[i]) for c in n.get('children', [])]
    [rec(r, np.eye(4)) for r in j['scenes'][0]['nodes']]
    S = WM[sk['joints'][0]] @ IB[0]; Si = np.linalg.inv(S); X0 = (np.c_[Pq, np.ones(len(Pq))] @ S.T)[:, :3]; J = {n: WM[i][:3, 3] for n, i in zip(nm, sk['joints'])}
    # sommets soudés par position : les coutures de texture ne s'ouvrent pas
    _, rep, can = np.unique(np.round(X0, 5), axis=0, return_index=True, return_inverse=True); can = can.ravel(); X = X0[rep]; N = len(X); wt = np.zeros((len(Pq), len(nm))); np.add.at(wt, (np.arange(len(Pq))[:, None], JI), W); wt = wt[rep]; F = can[I]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    E = np.unique(np.sort(np.r_[F[:, :2], F[:, 1:], F[:, [2, 0]]], 1), axis=0); deg = np.bincount(E.ravel(), minlength=N)[:, None].astype(float)
    def lap(A): R = np.zeros_like(A); np.add.at(R, E[:, 0], A[E[:, 1]]); np.add.at(R, E[:, 1], A[E[:, 0]]); return R / np.maximum(deg, 1) - A
    def flou(A, n): 
        for _ in range(n): A = A + .5 * lap(A)
        return A
    w_ = lambda *p: wt[:, [i for i, n in enumerate(nm) if any(n.startswith(q) for q in p)]].sum(1)
    tete = w_('Head'); main = w_('hand', 'thumb', 'index', 'middle', 'ring', 'pinky'); pied = w_('foot', 'ball'); wb = w_('upperarm', 'lowerarm'); wj = w_('thigh', 'calf'); wt_ = w_('pelvis', 'spine', 'neck', 'clavicle')
    D = np.zeros_like(X); membres = []
    def membre(noms, T, poids, coupe):
        """repère d'un membre à deux os : t de 0 à 2, centre d'anneau, rayon moyen"""
        a, b, c = (J[n] for n in noms); d1 = b - a; d2 = c - b; l1 = np.linalg.norm(d1); l2 = np.linalg.norm(d2); cote = (X[:, 0] > 0) == (a[0] > 0); t1 = (X - a) @ d1 / l1**2; t2 = (X - b) @ d2 / l2**2; t = np.where(t1 < 1, t1, 1 + np.clip(t2, 0, None)); m = cote & (poids > .02)
        ax = np.where((t < 1)[:, None], a + t1[:, None] * d1, b + t2[:, None] * d2); u = np.where((t < 1)[:, None], d1 / l1, d2 / l2); k = cote & (poids > .6)
        tc, ctr = anneaux(t[k], (X - ax)[k]); C = np.stack([np.interp(t, tc, ctr[:, q]) for q in range(3)], 1); rho = X - ax - C; rho -= (rho * u).sum(1, keepdims=True) * u; r = np.linalg.norm(rho, axis=1); tc, rm = anneaux(t[k], r[k]); return t, rho, r, np.interp(t, tc, rm), m, u, l1, l2
    for sd in 'lr':
        for noms, T, p in ((['upperarm_', 'lowerarm_', 'hand_'], BRAS[s], wb), (['thigh_', 'calf_', 'foot_'], JAMBES[s], wj)):
            t, rho, r, rm, m, u, l1, l2 = membre([n + sd for n in noms], T, p, 0); cible = courbe(T, np.clip(t, 0, 2)); voulu = cible + .30 * (r - rm) * np.minimum(1, cible / np.maximum(rm, 1e-4)); voulu = np.maximum(voulu, cible * .75)
            f = p * (lisse(-.12, .22, t) if p is wb else lisse(-.05, .25, t)); d = rho * (voulu / np.maximum(r, 1e-4) - 1)[:, None] * f[:, None]; D += np.where(m[:, None], d, 0)
    y = X[:, 1]; k = (wt_ > .6) & (wb < .2); cz = np.interp(y, *(lambda c, v: (c, v))(*anneaux(y[k], X[k, 2], 40, .8, 1.6, .05))); T = np.array(BUSTE[s]); L0 = []; P0 = []
    for h in T[:, 0]: q = (wt_ + wj > .6) & (wb < .2) & (abs(y - h) < .022) & (abs(X[:, 0]) < .24); L0.append(np.ptp(X[q, 0])); P0.append(np.ptp(X[q, 2]))
    kx = np.interp(y, T[:, 0], T[:, 1] / np.array(L0)); kz = np.interp(y, T[:, 0], T[:, 2] / np.array(P0)); print(s, 'buste kx', np.round(T[:, 1] / L0, 2), 'kz', np.round(T[:, 2] / P0, 2)); kx = np.clip(kx, .72, 1.15); kz = np.clip(kz, .75, 1.12); haut = 1 - lisse(1.50, 1.58, y)
    bus = (wt_ * haut)[:, None] * np.c_[X[:, 0] * (kx - 1), 0 * y, (X[:, 2] - cz) * (kz - 1)]; D += bus
    # cou : légèrement affiné
    nk = w_('neck') * lisse(1.46, 1.52, y) * (1 - lisse(1.585, 1.62, y)); D += nk[:, None] * np.c_[X[:, 0], 0 * y, X[:, 2] - cz] * (-.10 if s == 'f' else -.06)
    habille = np.clip(1 - 1.6 * (tete + main + pied), 0, 1) * (1 - lisse(1.50, 1.55, y) * (wb < .5)); D = flou(D, 6) * (1 - np.clip(1.5 * (tete + main + pied), 0, 1))[:, None] + D * 0
    # relief : lissage de Taubin du corps déjà reproportionné, dans les zones habillées
    Y = X + D
    for i in range(60): Y = Y + (.5 if i % 2 == 0 else -.52) * lap(Y) * habille[:, None]
    R = (Y - X - D) * habille[:, None]
    # épaules : articulation rapprochée, trapèzes et deltoïdes abaissés (muscle du super-héros)
    dx = {'m': .030, 'f': .006}[s]; dyj = {'m': -.012, 'f': -.004}[s]; sg = np.sign(X[:, 0]); bras = w_('upperarm', 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky'); cla = w_('clavicle') * lisse(.03, .19, abs(X[:, 0])); tr = np.exp(-((abs(X[:, 0]) - .115) / .05) ** 2) * lisse(1.44, 1.51, y) * (1 - tete) * (y < 1.60) * {'m': .016, 'f': .006}[s]
    Ep = np.c_[-sg * dx * (bras + cla * .8), dyj * (bras + cla * .8) - tr, 0 * y]; Ep = flou(Ep, 5) * (1 - np.clip(1.3 * main, 0, 1))[:, None] + np.c_[-sg * dx, 0 * y + dyj, 0 * y] * np.clip(1.3 * main, 0, 1)[:, None]
    # visage : sous les yeux, joues et mâchoire ; rien sur l'axe (nez, bouche, menton)
    yt = J['Head'][1]; ph = lisse(yt - .035, yt + .015, y) * (1 - lisse(yt + .06, yt + .105, y)); V = np.zeros_like(X); am = {'f': .13, 'm': .10}[s]; lat = lisse(.018, .05, abs(X[:, 0])); V[:, 0] = -X[:, 0] * am * ph * lat * tete; men = np.exp(-((y - (yt - .005)) / .02) ** 2) * tete * (X[:, 2] > .05); V[:, 1] += {'f': .002, 'm': 0}[s] * men; V = flou(V, 3)
    # vêtement : chute du tissu
    Z = X + D + R; Gm = np.zeros_like(X)
    def chute(ang, h, r, masque, pente, plafond, secteurs=36, pas=.012):
        """de haut en bas (h décroissant) : le rayon du tissu ne diminue pas plus vite que « pente »"""
        hs = np.arange(h[masque].max(), h[masque].min() - pas, -pas); a = ((ang + np.pi) / (2 * np.pi) * secteurs).astype(int) % secteurs; b = np.clip(((hs[0] - h) / pas).astype(int), 0, len(hs) - 1); g_ = np.full((secteurs, len(hs)), np.nan); 
        for i in np.where(masque)[0]: v = g_[a[i], b[i]]; g_[a[i], b[i]] = r[i] if np.isnan(v) else max(v, r[i])
        for q in range(secteurs):
            ok = ~np.isnan(g_[q]); g_[q] = np.interp(np.arange(len(hs)), np.where(ok)[0], g_[q][ok]) if ok.any() else 0
        c = g_.copy()
        for i in range(1, len(hs)): c[:, i] = np.maximum(c[:, i], c[:, i - 1] - pente * pas)
        for _ in range(3): c = (np.roll(c, 1, 0) + 2 * c + np.roll(c, -1, 0)) / 4
        e = np.maximum(c - g_, 0); return np.minimum(e[a, b], plafond) * masque
    m = (wt_ > .5) & (wb < .3) & (y < 1.40) & (y > .93) & (tete < .1); rx = Z[:, 0]; rz = Z[:, 2] - cz; r = np.hypot(rx, rz); e = chute(np.arctan2(rz, rx), y, r, m, {'f': .42, 'm': .12}[s], .030); Gm += np.c_[rx, 0 * y, rz] / np.maximum(r, 1e-4)[:, None] * e[:, None]
    for sd in 'lr':
        a, b, c = J['thigh_' + sd], J['calf_' + sd], J['foot_' + sd]; cote = (X[:, 0] > 0) == (a[0] > 0); ay = np.interp(y, [c[1], b[1], a[1]], [c[0], b[0], a[0]]); az = np.interp(y, [c[1], b[1], a[1]], [c[2], b[2], a[2]]); q = cote & (wj > .5) & (y < a[1] - .10) & (y > c[1] - .03); cx = np.average(Z[q, 0] - ay[q]); czj = np.average(Z[q, 2] - az[q]); rx = Z[:, 0] - ay - cx * 0; rz = Z[:, 2] - az - czj; r = np.hypot(rx, rz); e = chute(np.arctan2(rz, rx), y, r, q, {'f': .075, 'm': .050}[s], .034, 28); Gm += np.where(q[:, None], np.c_[rx, 0 * y, rz] / np.maximum(r, 1e-4)[:, None] * e[:, None], 0)
        t, rho, r0, rm, mm, u, l1, l2 = membre(['upperarm_' + sd, 'lowerarm_' + sd, 'hand_' + sd], None, wb, 0); h = -t; zr = rho + (D + R); zr -= (zr * u).sum(1, keepdims=True) * u; rr = np.linalg.norm(zr, axis=1); ang = np.arctan2(zr[:, 2], zr[:, 1]); qq = mm & (wb > .5) & (t > .25) & (t < 1.95); e = chute(ang, h, rr, qq, {'f': .008, 'm': .007}[s] * (l1 + l2) / 2 / .25, .016, 20, .05) * (1 - lisse(1.72, 1.95, t)); Gm += zr / np.maximum(rr, 1e-4)[:, None] * e[:, None]
    Gm = flou(Gm, 4)
    wF, wS, wE, wM, wG = REF[s]; p = PART[s]; M = {NOMS[0]: V / wF, NOMS[1]: D * (1 - p) / wS, NOMS[2]: Ep / wE, NOMS[3]: (D * p + R) / wM, NOMS[4]: Gm / wG}
    pr['targets'] = []; lin = Si[:3, :3]; amp = {}
    for n in NOMS:
        dq = M[n][can] @ lin.T; amp[n] = round(float(np.linalg.norm(M[n], axis=1).max()), 4); assert abs(dq).max() < 1, n; pr['targets'].append({'POSITION': g.add(np.round(dq * 32767).astype(np.int16), True, True)})
    me = j['meshes'][mi]; me['weights'] = [0] * 5; me['extras'] = {'targetNames': NOMS, 'articulations': {NOMS[2]: {'upperarm': [round(-dx / wE, 5), round(dyj / wE, 5), 0]}}, 'amplitude_m': amp, 'source': 'Quaternius Universal Base Characters (CC0), cibles sculptées par tools/morpho/sculpter.py'}
    g.save(f'{OUT}/ubc_{s}.glb'); print(s, nd['name'], N, 'sommets soudés, amplitudes (m)', amp)
