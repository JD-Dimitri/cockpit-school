"""Range les plans dans frontend/assets/plans et écrit frontend/src/cours/fiches/plans.ts. python3 tools/fiches/relier.py DOSSIER"""
import json, pathlib, shutil, sys
R = pathlib.Path(__file__).resolve().parents[2]; D = pathlib.Path(sys.argv[1]); A = R / 'frontend/assets/plans'; A.mkdir(parents=True, exist_ok=True); J = json.loads((D / 'plans.json').read_text()); I = []; T = []
for id in sorted(J):
    n = id.replace('-', '_'); V = []
    for v in ('profil', 'face', 'dessus'):
        shutil.copy(D / f'{id}_{v}.webp', A); I.append(f"import {n}_{v} from '../../../assets/plans/{id}_{v}.webp';"); x = J[id]['v'][v]; V.append(f"{v}: {{ src: {n}_{v}, w: {round(x[2], 2)}, h: {round(x[3], 2)} }}")
    T.append(f"  '{id}': {{ v: {{ {', '.join(V)} }} }},")
(R / 'frontend/src/cours/fiches/plans.ts').write_text("// Écrit par tools/fiches/relier.py : plans à l'encre (tools/fiches/plans.py) ; w et h : largeur et hauteur du cadre, en mètres. Ne pas modifier à la main.\n" + '\n'.join(I) + "\nexport type Vue3 = { src: string; w: number; h: number };\nexport type Plan = { v: { profil: Vue3; face: Vue3; dessus: Vue3 } };\nexport const PLANS: Record<string, Plan> = {\n" + '\n'.join(T) + '\n};\n'); print(len(T), 'appareils')
