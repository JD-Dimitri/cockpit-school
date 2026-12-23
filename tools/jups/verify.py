"""JUPS 1.0.0 — vérifications automatiques des exigences contrôlables par script (projet pilote COCKPIT SCHOOL).

Usage : python3 tools/jups/verify.py        (code de sortie 1 si une vérification bloquante échoue)

Ce script ne remplace ni les tests ni la relecture humaine : il contrôle les points mécaniques
(fichiers de gouvernance, secrets, attribution, branche, inventaire visuel).
"""
import json, os, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
res = []  # (réf, bloquant, ok, détail)


def git(*a):
    return subprocess.run(['git', '-C', str(ROOT), *a], capture_output=True, text=True).stdout.strip()


def chk(ref, block, ok, detail=''):
    res.append((ref, block, bool(ok), detail))


# gouvernance et passation (JUPS-001, 006, 083)
for f in ('AGENTS.md', 'CLAUDE.md', 'BILAN_BASCULE_HORS_LIMITE.md', 'j3ds.config.yml', 'standards/jups/JUPS.md', 'standards/jups/DEFINITION_OF_DONE.md'):
    chk('JUPS-006', True, (ROOT / f).exists(), f)

# branche autorisée (JUPS-061)
cfg = (ROOT / 'j3ds.config.yml').read_text() if (ROOT / 'j3ds.config.yml').exists() else ''
m = re.search(r'authorized_branches:\s*\[([^\]]*)\]', cfg)
allowed = [b.strip() for b in m.group(1).split(',')] if m else []
br = git('rev-parse', '--abbrev-ref', 'HEAD')
if br == 'HEAD': br = os.environ.get('GITHUB_HEAD_REF') or os.environ.get('GITHUB_REF_NAME', 'HEAD')   # CI : HEAD détachée
chk('JUPS-061', True, br in allowed, f'branche {br}, autorisées {allowed}')

# secrets dans les fichiers suivis (JUPS-051)
PAT = re.compile(r'(AKIA[0-9A-Z]{16}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40,}|sk-[A-Za-z0-9]{32,}|xox[baprs]-[A-Za-z0-9-]{10,})')
hits = []
for f in git('ls-files').splitlines():
    p = ROOT / f
    if p.suffix in ('.png', '.webp', '.jpg', '.glb', '.bin', '.woff2', '.pdf', '.mp3', '.ogg') or not p.is_file() or p.stat().st_size > 5_000_000: continue
    try: t = p.read_text(errors='ignore')
    except Exception: continue
    if PAT.search(t): hits.append(f)
chk('JUPS-051', True, not hits, ', '.join(hits[:5]) or 'aucun motif de secret')
# Symfony : le fichier .env (valeurs par défaut) est versionné par convention ; .env.local et .env.prod* ne doivent jamais l'être,
# et les clés sensibles du .env versionné doivent rester vides ou porter une valeur d'exemple.
envs = [f for f in git('ls-files').splitlines() if re.search(r'(^|/)\.env\.(local|prod)', f)]
chk('JUPS-051', True, not envs, ', '.join(envs) or 'aucun .env.local / .env.prod suivi')
bad = []
for f in [f for f in git('ls-files').splitlines() if re.search(r'(^|/)\.env$', f)]:
    for l in (ROOT / f).read_text().splitlines():
        m2 = re.match(r'([A-Z0-9_]*(SECRET|PASSWORD|JETON|TOKEN|CLE|KEY)[A-Z0-9_]*)=(.*)$', l)
        if m2 and m2.group(3).strip('"\' ') and not re.match(r'(a-remplacer|change|exemple|example|null)', m2.group(3).strip('"\' '), re.I): bad.append(f'{f}:{m2.group(1)}')
chk('JUPS-051', True, not bad, ', '.join(bad) or 'clés sensibles des .env versionnés : vides ou valeurs d\'exemple')

# attribution à un assistant dans les messages de commit récents (JUPS-068)
log = git('log', '-200', '--format=%an %ae%n%B')
chk('JUPS-068', True, not re.search(r'Co-Authored-By:.*(Claude|anthropic)|Generated with \[?Claude', log, re.I), '200 derniers commits')

# inventaire du contrôle visuel (JUPS-019, 020)
inv = ROOT / 'tools/visual_qa/themes.json'
if inv.exists():
    th = json.load(open(inv))['themes']
    chk('JUPS-019', True, all(len(t['shots']) >= 3 for t in th), f'{len(th)} thèmes, 3 captures minimum chacun')
    chk('JUPS-020', False, len(th) >= 30, f'{len(th)} thèmes inventoriés (inventaire initial, à compléter)')
else:
    chk('JUPS-019', True, False, 'tools/visual_qa/themes.json absent')

# CI présente (JUPS-069)
chk('JUPS-069', True, any((ROOT / '.github/workflows').glob('*.yml')), '.github/workflows')

ok = True
for ref, block, good, d in res:
    print(('OK   ' if good else ('ÉCHEC' if block else 'ALERTE')) + f' {ref} {d}')
    ok &= good or not block
print(f"\n{sum(1 for r in res if r[2])}/{len(res)} vérifications satisfaites")
sys.exit(0 if ok else 1)
