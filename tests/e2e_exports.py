"""Exports PDF et CSV dans tous les documents (07/12/2026 08:29, legacy-ext/exports.ts) : visionneuse des documents (CSV en plus
de PDF / Word / TXT), feuille d'équipage, débriefing des scénarios, écran d'embarquement, salle de préparation ; fichiers réellement
téléchargés et lisibles (PDF commençant par %PDF, CSV à colonnes « ; »).

Usage : python3 tests/e2e_exports.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800}, accept_downloads=True)
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:a320:full-fw:guide')
    fr = None
    for _ in range(60):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!MI && !!window.DOCEXP && !!window.__PS_EXPORTS__"): break
        except Exception: pass
    def dl(js):
        try:
            with pg.expect_download(timeout=8000) as d:
                fr.evaluate(js)
            path = d.value.path(); return d.value.suggested_filename, open(path, 'rb').read()
        except Exception as e:
            return None, str(e).encode()
    fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; DOCS.open('manifest'); })()"); pg.wait_for_timeout(1500)
    check('visionneuse : boutons PDF et CSV', fr.evaluate("!!document.querySelector('#docv [data-pdf]') && !!document.querySelector('#docv [data-csvx]')"))
    n, data = dl("document.querySelector('#docv [data-csvx]').click()")
    t = data.decode('utf-8', 'ignore')
    check(f'manifeste en CSV téléchargé ({n})', bool(n) and n.endswith('.csv') and t.count(';') > 50 and 'DURAND' in t, t[:120])
    n, data = dl("document.querySelector('#docv [data-pdf]').click()")
    check(f'manifeste en PDF téléchargé ({n})', bool(n) and data[:4] == b'%PDF', data[:20])
    fr.evaluate("DOCS.open('loadsheet')"); pg.wait_for_timeout(1000)
    n, data = dl("document.querySelector('#docv [data-csvx]').click()")
    check('devis de masse en CSV', bool(n) and 'loadsheet' in n and b';' in data, n)
    fr.evaluate("DOCS.close()")
    fr.evaluate("__PS_EMB__.open('pax')"); pg.wait_for_timeout(1500)
    check('écran d\'embarquement : PDF et CSV', fr.evaluate("!!document.querySelector('#ps-emb .ps-exp [data-xp=pdf]') && !!document.querySelector('#ps-emb .ps-exp [data-xp=csv]')"))
    n, data = dl("document.querySelector('#ps-emb .ps-exp [data-xp=csv]').click()")
    check('embarquement en CSV (noms et sièges)', bool(n) and data.count(b'\r\n') > 100, (n, len(data)))
    fr.evaluate("document.querySelector('#ps-emb [data-a=x]').click()")
    fr.evaluate("__PS_PREP_OPEN__()"); pg.wait_for_timeout(1500)
    n, data = dl("document.querySelector('#ps-prep .ps-exp [data-xp=pdf]').click()")
    check('salle de préparation en PDF', bool(n) and data[:4] == b'%PDF', n)
    fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; })()")
    r = fr.evaluate("""(()=>{ try{ SCN.cur=SCNS[0]; SCN.log={events:[{T:0,t:'DÉBUT',d:'essai'},{T:55,t:'ACTION',d:'Décrochage : ON'}],trace:[],out:'essai'}; scnOpen(true,'debrief'); SCN.view='debrief'; scnUI(); }catch(e){ return 'ERR '+e; } return 'ok'; })()""")
    pg.wait_for_timeout(1200)
    has = fr.evaluate("(()=>{ const s=document.querySelector('[data-s=csv]'); return !!s && !!s.parentNode.querySelector('.ps-exp [data-xp=pdf]'); })()")
    check('débriefing des scénarios : PDF et CSV à côté de « Exporter les paramètres »', r == 'ok' and has, r)
    if has:
        n, data = dl("document.querySelector('[data-s=csv]').parentNode.querySelector('.ps-exp [data-xp=pdf]').click()")
        check('débriefing en PDF', bool(n) and data[:4] == b'%PDF', n)
    check('aucune erreur JavaScript', not errs, errs[:2])
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
