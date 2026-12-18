"""I18N-TOTAL : changement de langue en plein parcours, sans réinitialisation ; textes du simulateur traduits ; retour au
français ; langue mémorisée après rechargement ; couverture mesurée des textes visibles du parcours (par langue).
Servir frontend/dist sur le port 8766 (FRONT_URL), puis : python3 tests/e2e_i18n.py
"""
import os, json
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
COVER = r"""(()=>{ const seen=new Set(), fr=new Set(); const w=document.createTreeWalker(document.body,4); let n;
  const SK=/^(SCRIPT|STYLE|CODE|PRE|NOSCRIPT)$/;
  while((n=w.nextNode())){ const p=n.parentElement; if(!p||SK.test(p.tagName)||p.closest('.notr,[translate=no]')) continue;
    const r=p.getBoundingClientRect(); if(!r.width||!r.height) continue; const cs=getComputedStyle(p); if(cs.visibility==='hidden'||cs.display==='none') continue;
    const t=(n.nodeValue||'').replace(/\s+/g,' ').trim(); if(!/[a-zà-ÿ]{3}/.test(t)) continue; seen.add(t);
    if(/[éèêàçùâîôû]|\b(le|la|les|des|du|une|et|pour|avec|vous|sur|dans|est)\b/i.test(t)) fr.add(t); }
  return {total:seen.size, french:fr.size, all:Array.from(seen), sample:Array.from(fr).slice(0,8)}; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1280, 'height': 800})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');if(!localStorage.getItem('cs-lang'))localStorage.setItem('cs-lang','fr')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(16000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); window.__MARK__=42; })()")
    E("(()=>{ const L=stepsFor(); goStep(5); })()"); pg.wait_for_timeout(1500)
    st0 = json.loads(E("JSON.stringify({i:GD.i, lat:S.lat, lon:S.lon})"))
    c0 = E(COVER); print('    français :', c0['total'], 'textes visibles')
    # changement de langue par le drapeau (comme l'élève)
    pg.click('.lang-toggle .lang-cur'); pg.click('.lang-list button[lang=en]'); pg.wait_for_timeout(2500)
    st1 = json.loads(E("JSON.stringify({i:GD.i, lat:S.lat, lon:S.lon, mark:window.__MARK__})"))
    check(st1['mark'] == 42 and st1['i'] == st0['i'] and abs(st1['lat'] - st0['lat']) < 1e-6, f"anglais choisi en plein parcours : même vol, même étape ({st1['i']}), pas de rechargement")
    c1 = E(COVER); changed = [t for t in c0['all'] if t not in c1['all']]
    check(len(changed) >= 5, f'textes du simulateur passés en anglais : {len(changed)} sur {len(c0["all"])} ({changed[:4]})')
    print('    anglais : français restant', c1['french'], '/', c1['total'], c1['sample'])
    check(c1['french'] < c0['total'] * 0.5, f"anglais : moins de la moitié des textes visibles restent en français ({c1['french']} / {c1['total']})")
    for l in ['de', 'it', 'es', 'ja', 'ar']:
        pg.click('.lang-toggle .lang-cur'); pg.click(f'.lang-list button[lang={l}]'); pg.wait_for_timeout(1500)
        cv = E(COVER); print(f'    {l} : français restant', cv['french'], '/', cv['total'])
        check(E("document.documentElement.lang") == l and E("GD.i") == st0['i'], f'{l} : langue appliquée au moteur, étape conservée')
    pg.click('.lang-toggle .lang-cur'); pg.click('.lang-list button[lang=fr]'); pg.wait_for_timeout(1500)
    cf = E(COVER); en_only = [t for t in c1['all'] if t not in c0['all']]; stuck = [t for t in en_only if t in cf['all']]
    check(en_only and not stuck, f"retour au français : aucun texte anglais ne reste affiché ({len(en_only)} textes anglais vus, restés : {stuck[:4]})")
    # mémorisation
    pg.click('.lang-toggle .lang-cur'); pg.click('.lang-list button[lang=es]'); pg.wait_for_timeout(800)
    pg.reload(); pg.wait_for_timeout(16000); fr = [f for f in pg.frames if f != pg.main_frame][0]
    check(pg.evaluate("localStorage.getItem('cs-lang')") == 'es' and fr.evaluate("document.documentElement.lang") == 'es', 'langue mémorisée après rechargement (espagnol)')
    check(not errs, f'aucune erreur de page ({errs[:2]})')
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
