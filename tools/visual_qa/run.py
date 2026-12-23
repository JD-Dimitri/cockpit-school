"""J3DS Visual QA — captures automatiques, galerie et comparaison AVANT/APRÈS (COCKPIT SCHOOL).

Directive : docs/pro/GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL.md. Inventaire : tools/visual_qa/themes.json.

Usage :
  python3 tools/visual_qa/run.py --all                       # contrôle intégral
  python3 tools/visual_qa/run.py --themes cours-maths,cockpit-a330
  python3 tools/visual_qa/run.py --all --mobile              # ajoute 390×844 pour les pages du site
  python3 tools/visual_qa/run.py --all --ref visual_qa_out/2026-12-23_0930   # compare à une série précédente
  python3 tools/visual_qa/run.py --gallery visual_qa_out/<série>             # régénère seulement la galerie

Prérequis : frontend construit (node build.mjs) et servi sur http://localhost:8766 ; three.js r128 local
(frontend/node_modules/three/build/three.min.js). Les captures vont dans visual_qa_out/<date_heure>/ (non versionné).
Une capture qui échoue est notée « échec » dans la galerie : jamais masquée.
"""
import argparse, datetime, html, json, os, pathlib, sys, time

ROOT = pathlib.Path(__file__).resolve().parents[2]
THREE = ROOT / 'frontend/node_modules/three/build/three.min.js'
BASE = os.environ.get('VQA_BASE', 'http://localhost:8766/')
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
DEMO = "window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('cs-pro-seen','1')}catch(e){}"
# heure fixe et bulles de narration masquées : rendu reproductible d'une série à l'autre
STABLE = ("(()=>{ try{ const d=new Date(simMs); d.setUTCHours(11,0,0,0); simMs=d.getTime(); }catch(e){} try{ATC.voice=false}catch(e){}"
          " const st=document.createElement('style'); st.textContent='#ps-zoom,#ps-nar,#abub,#atcsub,#rtprop,#ps-wake,#ps-cprap{visibility:hidden!important}';"
          " document.head.appendChild(st); })()")


def ctx(p, W, H, gl):
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] if gl else [])
    c = b.new_context(viewport={'width': W, 'height': H})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=str(THREE), content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script(PREP_EXIT); c.add_init_script(DEMO)
    return b, c


def run_site(p, th, out, W, H, tag):
    res = []
    b, c = ctx(p, W, H, False); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    try:
        pg.goto(BASE + th['route']); pg.wait_for_timeout(1800)
        h = pg.evaluate('document.documentElement.scrollHeight')
        for i, f in enumerate(th['shots']):
            n = f"{th['id']}_{tag}_{i + 1}.png"
            pg.evaluate(f'window.scrollTo(0,{int(h * f)})'); pg.wait_for_timeout(500)
            pg.screenshot(path=str(out / n)); res.append({'f': n, 'ok': True})
    except Exception as e:
        res.append({'f': None, 'ok': False, 'err': str(e)[:200]})
    b.close()
    return res, errs


def run_sim(p, th, out, W, H):
    res = []
    b, c = ctx(p, W, H, True); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    try:
        pg.goto(BASE + '#/simulateur/' + th['route']); fr = None
        for _ in range(120):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("typeof MI!=='undefined' && !!MI && typeof GD!=='undefined' && GD.steps && GD.steps.length>0"): break
            except Exception: pass
        fr.evaluate(STABLE); pg.wait_for_timeout(2500)
        for i, s in enumerate(th['shots']):
            n = f"{th['id']}_pc_{i + 1}.png"
            try:
                if 'step' in s: fr.evaluate(f"goStep({s['step']})")
                if s.get('js'): fr.evaluate(f"(()=>{{ try{{ {s['js']} }}catch(e){{}} }})()")
                if 'view' in s:
                    if s['view'] != 'ck': fr.evaluate("document.querySelectorAll('#guide,#ckl').forEach(e=>e.style.visibility='hidden')")
                    js = f"setView('{s['view']}'); LK.pitch=LK.tp={s.get('pitch', 0)}; LK.yaw=LK.ty={s.get('yaw', 0)};"
                    if 'zoom' in s: js += f"LK.zoom=LK.tz={s['zoom']};"
                    fr.evaluate(js)
                if 'row' in s:
                    fr.evaluate(f"(()=>{{ const C=CABIN.cam(); if(!C) return; const r=C.rows[Math.floor(C.rows.length*{s['row']})]; CABIN.setPos(typeof r==='number'?r:r.z); }})()")
                pg.wait_for_timeout(s.get('w', 7000))
                pg.screenshot(path=str(out / n), timeout=180000); res.append({'f': n, 'ok': True})
            except Exception as e:
                res.append({'f': None, 'ok': False, 'err': str(e)[:200]})
    except Exception as e:
        res.append({'f': None, 'ok': False, 'err': str(e)[:200]})
    b.close()
    return res, errs


def diff(a, b):
    """Écart moyen de pixels (0-100 %) et image AVANT | APRÈS | DIFFÉRENCE."""
    from PIL import Image, ImageChops
    A = Image.open(a).convert('RGB'); B = Image.open(b).convert('RGB')
    if A.size != B.size: B = B.resize(A.size)
    D = ImageChops.difference(A, B); st = D.convert('L')
    pct = sum(i * n for i, n in enumerate(st.histogram())) / (255 * A.size[0] * A.size[1]) * 100
    w = A.size[0] // 3; h = A.size[1] // 3
    sheet = Image.new('RGB', (w * 3, h)); [sheet.paste(im.resize((w, h)), (w * k, 0)) for k, im in enumerate((A, B, D.point(lambda v: min(255, v * 4))))]
    return round(pct, 2), sheet


def gallery(out):
    R = json.load(open(out / 'resultats.json'))
    rows = []
    for th in R['themes']:
        cells = []
        for s in th['captures']:
            if not s['ok']:
                cells.append(f"<figure class=ko><figcaption>ÉCHEC : {html.escape(s.get('err', ''))}</figcaption></figure>"); continue
            d = s.get('diff')
            cap = html.escape(s['f']) + (f" · écart {d} %" if d is not None else '')
            cmp = f" <a href='{html.escape(s['cmp'])}'>avant / après</a>" if s.get('cmp') else ''
            cells.append(f"<figure><a href='{html.escape(s['f'])}'><img loading=lazy src='{html.escape(s['f'])}'></a><figcaption>{cap}{cmp}</figcaption></figure>")
        n_ok = sum(1 for s in th['captures'] if s['ok'])
        err = f"<p class=err>Erreurs JavaScript : {html.escape('; '.join(th['errs'][:3]))}</p>" if th['errs'] else ''
        rows.append(f"<section><h2>{html.escape(th['nom'])} <small>({th['id']} · {n_ok}/{len(th['captures'])} captures)</small></h2>{err}<div class=g>{''.join(cells)}</div></section>")
    css = ("body{font:14px system-ui;background:#111;color:#eee;margin:20px}h1{font-size:20px}section{margin:0 0 26px}h2{font-size:16px;border-bottom:1px solid #333}"
           "small{color:#999;font-weight:400}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px}figure{margin:0}img{width:100%;border:1px solid #333}"
           "figcaption{font-size:12px;color:#aaa}a{color:#7cc4ff}.ko{border:1px solid #e44;padding:8px}.err{color:#f88}")
    tot = sum(len(t['captures']) for t in R['themes']); ok = sum(1 for t in R['themes'] for s in t['captures'] if s['ok'])
    (out / 'index.html').write_text(f"<!doctype html><meta charset=utf-8><title>Visual QA {R['serie']}</title><style>{css}</style>"
        f"<h1>COCKPIT SCHOOL — contrôle visuel · série {R['serie']} · commit {R['commit']}</h1><p>{len(R['themes'])} thèmes · {ok}/{tot} captures réussies"
        + (f" · référence {html.escape(R['ref'])}" if R.get('ref') else '') + "</p><p>Une comparaison de pixels ne valide pas le réalisme : relecture humaine nécessaire pour la 3D.</p>"
        + ''.join(rows), encoding='utf-8')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--all', action='store_true'); ap.add_argument('--themes', default='')
    ap.add_argument('--mobile', action='store_true'); ap.add_argument('--ref'); ap.add_argument('--out'); ap.add_argument('--gallery')
    a = ap.parse_args()
    if a.gallery: gallery(pathlib.Path(a.gallery)); print(pathlib.Path(a.gallery) / 'index.html'); return
    from playwright.sync_api import sync_playwright
    inv = json.load(open(ROOT / 'tools/visual_qa/themes.json'))['themes']
    want = set(t for t in a.themes.split(',') if t)
    sel = inv if a.all else [t for t in inv if t['id'] in want]
    if not sel: sys.exit('aucun thème : --all ou --themes id1,id2 (voir themes.json)')
    serie = datetime.datetime.now().strftime('%Y-%m-%d_%H%M')
    out = pathlib.Path(a.out) if a.out else ROOT / 'visual_qa_out' / serie; out.mkdir(parents=True, exist_ok=True)
    commit = os.popen(f'git -C {ROOT} rev-parse --short HEAD').read().strip()
    R = {'serie': serie, 'commit': commit, 'ref': a.ref, 'themes': []}
    with sync_playwright() as p:
        for th in sel:
            t0 = time.time()
            if th['type'] == 'site':
                caps, errs = run_site(p, th, out, 1440, 900, 'pc')
                if a.mobile:
                    c2, e2 = run_site(p, th, out, 390, 844, 'mobile'); caps += c2; errs += e2
            else:
                caps, errs = run_sim(p, th, out, 1440, 900)
            if a.ref:
                for s in caps:
                    if s['ok'] and (pathlib.Path(a.ref) / s['f']).exists():
                        s['diff'], sheet = diff(pathlib.Path(a.ref) / s['f'], out / s['f'])
                        s['cmp'] = 'cmp_' + s['f']; sheet.save(out / s['cmp'])
            R['themes'].append({'id': th['id'], 'nom': th['nom'], 'captures': caps, 'errs': errs})
            print(f"{th['id']}: {sum(1 for s in caps if s['ok'])}/{len(caps)} ({time.time() - t0:.0f} s)", flush=True)
            json.dump(R, open(out / 'resultats.json', 'w'), ensure_ascii=False, indent=1)
    gallery(out); print(out / 'index.html')
    if any(not s['ok'] for t in R['themes'] for s in t['captures']): sys.exit(1)


if __name__ == '__main__':
    main()
