"""Vols historiques à observer (auteur, 27/12/2026 10:15 et 10:38) : liste, chaque vol se déroule seul du début à la fin, équipage à bord, aucune procédure demandée,
liens avec le cours d'histoire, l'encyclopédie et le simulateur. python3 tests/e2e_vols.py [adresse] [dossier de captures]"""
import base64, os, sys
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8766/'; CAP = sys.argv[2] if len(sys.argv) > 2 else ''; N = [0, 0]
IDS = ['wright-1903', 'bleriot-1909', 'lindbergh-1927', 'mermoz-1930', 'spitfire-1936', 'dc3-1936', 'concorde-af', 'concorde-ba', 'u2-science']
def ok(c, t, d=''): N[bool(c)] += 1; print('OK   ' if c else 'ÉCHEC', t, '' if c else d, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); er = []
    cx = b.new_context(viewport={'width': 390, 'height': 844}); cx.add_init_script("window.__PT_DEMO__=true;localStorage.setItem('sim-intro','1')"); T3 = open(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/frontend/node_modules/three/build/three.min.js').read(); cx.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript')); g = cx.new_page(); g.set_default_timeout(90000); g.on('pageerror', lambda e: er.append(str(e)[:200]))
    g.goto(U + '#/cours/vols'); g.wait_for_selector('.vh-l a'); ok(g.locator('.vh-l a').count() == 9, 'neuf vols dans la liste')
    if CAP: os.makedirs(CAP, exist_ok=True); g.screenshot(path=f'{CAP}/liste.png')
    for i in ([] if 'liens' in sys.argv else IDS):
        g.goto(U + '#/cours/vols/' + i); g.wait_for_function("window.__VOL__&&document.querySelector('.vh-3d canvas')&&window.__VOL__.infos().pret"); n = g.locator('.vh-prog i').count(); x = g.evaluate('__VOL__.infos()')
        ok(x['programmes'] == 0 and x['gens'] >= 1, f'{i} : image calculée, équipage à bord', x)
        ok(g.locator('.vh h1').count() == 1 and g.locator('.vh ul a[target=_blank]').count() >= 2, f'{i} : au moins deux sources')
        ok(g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 1, f'{i} : pas de défilement horizontal')
        if CAP: g.wait_for_timeout(900); g.screenshot(path=f'{CAP}/{i}.png')
        g.uncheck('.vh-opt input') if g.locator('.vh-opt input').count() else None
        g.click('.vh-go'); g.wait_for_timeout(700); vu = []
        # le vol avance seul : toutes les étapes passent, sans autre geste que « Commencer »
        for _ in range(n * 80):
            a = g.evaluate("(()=>{__VOL__.avancer(1);const x=__VOL__.infos();return [x.i,x.etat.alt,x.etat.v,x.etat.p]})()"); vu.append(a); g.wait_for_timeout(60 if a[0] == n - 1 else 15)
            if g.inner_text('.vh-cmd .p') == 'Revoir le vol': break
        ok(sorted({a[0] for a in vu}) == list(range(n)) and g.inner_text('.vh-cmd .p') == 'Revoir le vol', f'{i} : {n} étapes jusqu\'à l\'arrivée, sans aucun geste', [sorted({a[0] for a in vu}), g.inner_text('.vh-cmd .p')])
        ok(all(a[1] >= -0.01 and a[2] >= -0.01 for a in vu) and max(a[1] for a in vu) > 1 and vu[-1][1] < 0.1 and vu[-1][2] < 1, f'{i} : il décolle, il vole, il se pose et s\'arrête', vu[-1])
        g.select_option('.vh-opt select', 'place'); g.wait_for_timeout(500); d = g.evaluate("(()=>{const c=document.querySelector('.vh-3d canvas'),k=document.createElement('canvas');k.width=k.height=24;const x=k.getContext('2d');x.drawImage(c,0,0,24,24);const a=x.getImageData(0,0,24,24).data;return new Set([...Array(576)].map((_,i)=>(a[i*4]>>4)+','+(a[i*4+1]>>4)+','+(a[i*4+2]>>4))).size})()"); ok(d > 8, f'{i} : vue du pilote dessinée', d)
    g.goto(U + '#/cours/histoire'); g.wait_for_selector('.vh-entree'); ok(g.locator('.vh-entree a').count() == 9, "le cours d'histoire mène aux neuf vols")
    g.goto(U + '#/cours/aeronefs/aerospatiale-et-bac-concorde'); g.wait_for_selector('.reg-f'); ok(g.locator('.reg-f a[href^="#/cours/vols/concorde"]').count() == 2, "la fiche de l'encyclopédie mène aux deux vols de Concorde")
    g.goto(U + '#/simulateur'); g.wait_for_timeout(4000); f = next((q for q in g.frames if q != g.main_frame), g.main_frame); f.wait_for_selector('#ps-histo-t', state='attached'); t = f.evaluate("[document.getElementById('ps-aero-t').textContent,document.getElementById('ps-histo-t').textContent,document.querySelectorAll('#ps-aero .hv').length]"); ok(t == ['Parcours modernes', 'Parcours historiques', 9], 'simulateur : deux blocs, modernes et historiques', t)
    if CAP: f.evaluate("document.getElementById('ps-histo-t').scrollIntoView()"); g.wait_for_timeout(500); g.screenshot(path=f'{CAP}/simulateur_blocs.png')
    f.evaluate("document.querySelector('#ps-aero .hv').click()"); g.wait_for_timeout(1500); ok('#/cours/vols/wright-1903' in g.url, 'toucher un vol historique ouvre sa page', g.url)
    ok(not er, 'aucune erreur', er[:3]); b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
