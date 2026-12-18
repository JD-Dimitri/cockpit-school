"""Montée à bord de l'équipage et embarquement des passagers (06/12/2026, legacy-ext/embarquement.ts).

Étape « Montée à bord de l'équipage » entre le tour avion et « Monter à bord : poste cold & dark » ; étape « Embarquement des
passagers » avant la mise en route ; un bruit de pas par personne ; écran déplaçable avec les noms du manifeste qui apparaissent.

Usage : python3 tests/e2e_embarquement.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
SHOT = os.environ.get('SHOT')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    for ac, W, H in (('a320', 1366, 768), ('b777', 390, 844), ('h125', 390, 844)):
        c = b.new_context(viewport={'width': W, 'height': H})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        mi = {'h125': 'full-rw', 'b777': 'full-777-af'}.get(ac, 'full-fw')
        pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:guide')
        fr = None
        for _ in range(60):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!MI && GD.steps && GD.steps.length>5 && !!window.__PS_EMB__"): break
            except Exception: pass
        print(f'— {ac} {W}×{H}')
        T = fr.evaluate("GD.steps.map(s=>s.t)")
        ic = next((i for i, t in enumerate(T) if t.startswith("Montée à bord de l'équipage")), -1)
        it = next((i for i, t in enumerate(T) if t.startswith('Tour avion')), -1)
        ip = next((i for i, t in enumerate(T) if t.startswith('Monter à bord')), -1)
        ie = next((i for i, t in enumerate(T) if t.startswith('Embarquement des passagers')), -1)
        ph = fr.evaluate(f'GD.steps[{ic}-1] && GD.steps[{ic}-1].ph')
        check('étape équipage juste après les étapes au sol (tour avion) et avant « Monter à bord »', ic > 0 and ip == ic + 1 and (ic == it + 1 or ph == 'Au sol, à pied'), (it, ic, ip, ph))
        npax = fr.evaluate("__PS_EMB__.pax().length"); ncrew = fr.evaluate("__PS_EMB__.crew().length")
        check(f'étape embarquement après « Monter à bord » ({npax} passagers au manifeste)', ie > ip if npax else ie < 0, (ie, npax))
        fr.evaluate("window.RSEL=6")   # temps accéléré ×6 (13/12 : rythme réel divisé par l'accélération)
        fr.evaluate(f"goStep({ic})"); pg.wait_for_timeout(1500)
        check('équipage : vue automatique sur la porte au début de l\'étape (13/12 17:30)', fr.evaluate("view==='emb' && !!document.querySelector('#ps-embv')"), fr.evaluate("view"))
        fr.evaluate("__PS_EMB__.open('crew')"); pg.wait_for_timeout(300)
        r = fr.evaluate("({open:!!document.querySelector('#ps-emb:not([hidden])'), li:document.querySelectorAll('#ps-emb li').length, run:!!__PS_EMB__.E.run, k:document.querySelector('#ps-emb')&&document.querySelector('#ps-emb').dataset.k})")
        check(f'équipage : écran ouvert au début de l\'étape, {ncrew} noms, montée lancée', r['open'] and r['li'] == ncrew and r['k'] == 'crew' and r['run'], r)
        check('équipage : un marcheur par membre (pas synthétisés)', fr.evaluate("(__PS_EMB__.E.steps||0)") >= 4 * ncrew, fr.evaluate("__PS_EMB__.E.steps"))
        dly = fr.evaluate("(__PS_EMB__.E.run && __PS_EMB__.E.run.delay) || 0")   # 08/12 : l'équipage part du début de la passerelle (temps de marche avant la porte)
        pg.wait_for_timeout(int((ncrew - 1) * 2500 + 7000 + dly * 1000))
        r = fr.evaluate("({inn:document.querySelectorAll('#ps-emb li.in').length, done:__PS_EMB__.E.done.crew, ct:document.querySelector('#ps-emb .ct').textContent})")
        check('équipage : tous les noms apparaissent, étape cochée', r['inn'] == ncrew and r['done'], r)
        if npax:
            names = fr.evaluate("(__PS_CREW__().paxl||'').split('\\n').filter(Boolean).map(l=>l.split(' · ')[0])")
            fr.evaluate(f"goStep({ie})"); pg.wait_for_timeout(2500)
            rt = ''
            for _ in range(8):
                rt = fr.evaluate("(document.querySelector('#ps-embv .rt')||{}).textContent||''")
                if 'temps ×6' in rt: break
                pg.wait_for_timeout(500)
            check('passagers : vue automatique sur la porte, temps restant affiché (rythme réel ÷ 6)', fr.evaluate("view==='emb'") and 'temps ×6' in rt, (rt, fr.evaluate("[view, !!__PS_EMB__.E.run && __PS_EMB__.E.run.k]")))
            fr.evaluate("GD.steps[GD.i].items[0][2]()"); pg.wait_for_timeout(400)
            check('« Fais-le pour moi » ne valide plus d\'un coup : l\'embarquement continue', fr.evaluate("!__PS_EMB__.E.done.pax && !!__PS_EMB__.E.run"))
            fr.evaluate("__PS_EMB__.open('pax')"); pg.wait_for_timeout(300)
            r = fr.evaluate("({k:document.querySelector('#ps-emb').dataset.k, li:[...document.querySelectorAll('#ps-emb li b')].map(x=>x.textContent), inn:document.querySelectorAll('#ps-emb li.in').length})")
            check('passagers : écran avec les noms du manifeste validé (puis les passagers sans nom jusqu\'au nombre du devis)', r['k'] == 'pax' and r['li'][:len(names)] == names and len(r['li']) == npax, (len(r['li']), len(names), npax))
            pg.wait_for_timeout(5000)
            n1 = fr.evaluate("document.querySelectorAll('#ps-emb li.in').length")
            check('passagers : les noms apparaissent au fur et à mesure', 0 < n1 < npax or (npax <= 6 and n1 > 0), n1)   # 4 passagers à ×6 : tous à bord en ≈ 7 s
            if SHOT: pg.screenshot(path=f'{SHOT}/emb_{ac}.png')
            fr.evaluate("document.querySelector('#ps-emb [data-a=end]').click()"); pg.wait_for_timeout(600)
            check('passagers : « Terminer » coche l\'étape', fr.evaluate("__PS_EMB__.E.done.pax && document.querySelectorAll('#ps-emb li.in').length") == npax)
            check('« Terminer » valide et enregistre le document', fr.evaluate("!!__PS_EMB__.rec().pax && __PS_EMB__.rec().pax.n") == npax and 'enregistré' in fr.evaluate("document.querySelector('#ps-emb .ct').textContent"))
            fr.evaluate("document.querySelector('#ps-emb [data-a=go]').click()"); pg.wait_for_timeout(500)
            check('« Lancer » ne relance pas un document déjà rempli', fr.evaluate("!__PS_EMB__.E.run && __PS_EMB__.E.done.pax"))
            sid = fr.evaluate("(()=>{ const b=document.querySelector('#ps-emb li .st'); if(!b) return ''; b.click(); return b.dataset.s; })()"); pg.wait_for_timeout(600)
            r = fr.evaluate(f"(()=>{{ const w=document.getElementById('ps-seatmap'); if(!w) return null; const g=w.querySelector('.seat[data-s=\"{sid}\"] rect'); return {{fill:g&&g.getAttribute('fill'), info:w.querySelector('.info').textContent, n:w.querySelectorAll('.seat').length}}; }})()")
            check(f'clic sur le siège {sid} : plan de cabine vu du dessus, place en rouge', bool(r) and r['fill'] == '#ff2d2d' and sid in r['info'] and r['n'] >= 4, r)
            if SHOT: pg.screenshot(path=f'{SHOT}/plan_{ac}.png')
            fr.evaluate("document.querySelector('#ps-seatmap [data-back]').click()")
            fr.evaluate("document.querySelector('#ps-emb [data-a=doc]').click()"); pg.wait_for_timeout(1500)
            r = fr.evaluate("(()=>{ const v=document.getElementById('docv'); if(!v||v.hidden) return null; const a=v.getBoundingClientRect(), x=a.left+a.width/2, y=a.top+a.height/2, top=document.elementFromPoint(x,y); return {cur:DOCS.cur(), onTop:!!(top&&top.closest('#docv')), rec:!!v.querySelector('.ps-embrec')}; })()")
            check('« Manifeste » ouvre le document enregistré, au premier plan, avec l\'embarquement validé', bool(r) and r['cur'] == 'manifest' and r['onTop'] and r['rec'], r)
            fr.evaluate("DOCS.close()")
        fr.evaluate("document.querySelector('#ps-emb [data-a=x]').click()")
        fr.evaluate(f"goStep({ic}); CKL.open && CKL.open()"); pg.wait_for_timeout(1200)
        fr.evaluate(f"(()=>{{ const b=document.querySelector('#ckl .ps-eye[data-eye=\"{ic}\"]'); if(b) b.dispatchEvent(new PointerEvent('pointerdown',{{bubbles:true}})); }})()"); pg.wait_for_timeout(500)
        check('l\'œil 👁 de l\'étape ouvre l\'écran', fr.evaluate("!!document.querySelector('#ps-emb:not([hidden])')"))
        pg.wait_for_timeout(500)
        rect = fr.evaluate("(()=>{ const e=document.getElementById('ps-emb').getBoundingClientRect(); return [e.left,e.top]; })()")
        hd = fr.evaluate("(()=>{ const e=document.querySelector('#ps-emb .hd').getBoundingClientRect(); return [e.left+20,e.top+10]; })()")
        fb = fr.frame_element().bounding_box()
        pg.mouse.move(fb['x'] + hd[0], fb['y'] + hd[1]); pg.mouse.down(); pg.mouse.move(fb['x'] + hd[0] - 40, fb['y'] + hd[1] + 60, steps=5); pg.mouse.up()
        r2 = fr.evaluate("(()=>{ const e=document.getElementById('ps-emb').getBoundingClientRect(); return [e.left,e.top]; })()")
        check('écran déplaçable', abs(r2[1] - rect[1] - 60) < 8, (rect, r2))
        check('aucune erreur JavaScript', not errs, errs[:2])
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
