"""Plan de vol des cours : introduction, étapes propres à chaque appareil, tous les liens ouverts, et le bouton « Le faire en simulation » qui mène à la bonne étape.
python3 tests/e2e_plan_vol.py [site|appareil…] (FRONT_URL, CAPTURES, THREE_PATH)"""
import os, sys, re
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); ok = ko = 0
AC = ('a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'h125', 'r44', 's76', 'rafale'); Q = sys.argv[1:] or ('site',) + AC
def t(c, m):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    def ctx(w=1200):
        c = b.new_context(viewport={'width': w, 'height': 900}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); return c
    def choix(g, a, m=None): g.evaluate("([a,m])=>{ const L={a330:'full-330',a350:'full-350',b777:'full-777-af',lj60:'full-lj60-nce',c172:'full-c172',h125:'full-rw',r44:'full-rw',s76:'full-rw',rafale:'rafale-lfrj-lfrj',a320:'full-fw'}; localStorage.setItem('cs-plan-choix',JSON.stringify({ac:a,mi:m||L[a]})); dispatchEvent(new Event('cs-choix')); }", [a, m])
    if 'site' in Q:
        for w in (1200, 360):
            c = ctx(w); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(U + '/#/cours'); g.wait_for_selector('.pc-home'); t(True, f'{w} px : COURS s\'ouvre sur son accueil (ordre validé le 27/12/2026)'); g.evaluate("()=>{location.hash='#/cours/plan'}"); g.wait_for_selector('.pv-table')
            mal = []; NB = {'a320': 28, 'a330': 29, 'a350': 29, 'b777': 29, 'lj60': 20, 'c172': 24, 'h125': 16, 'r44': 17, 's76': 16, 'rafale': 7}
            for a in AC:   # le menu change, la table et le trajet changent (auteur, 28/12/2026 18:58)
                g.locator('.pv-choix select').first.select_option(a); g.wait_for_timeout(250); n = [g.locator('ol.pv-table[start] > li').count(), g.locator('.pv-traj circle').count(), g.locator('.pv-traj text').last.inner_html()]
                if n != [NB[a], NB[a], str(NB[a] - 1)] or f'le vol en {NB[a]} étapes' not in g.inner_text('.pv'): mal.append((a, n))
            t(not mal, f"{w} px : nombre d'étapes propre à chaque appareil, table et trajet {mal[:3]}"); mal = []
            if CAP: choix(g, 'c172'); g.wait_for_timeout(300); g.screenshot(path=f'{CAP}/plan_{w}.png', full_page=True)
            for a in AC:
                g.evaluate("location.hash='#/cours/plan'"); g.wait_for_selector('.pv-table'); choix(g, a); g.wait_for_timeout(200); ids = g.locator('.pv-traj a').evaluate_all("L=>L.map(a=>a.getAttribute('href'))")
                for h in ids + ['#/cours/plan/visite', '#/cours/plan/imprevu']:
                    g.evaluate('(h)=>{location.hash=h}', h)
                    if h in ids: g.wait_for_function("(h)=>{const x=document.querySelector('.pv-traj circle.ici');return x&&x.closest('a').getAttribute('href')===h}", arg=h)
                    else: g.wait_for_timeout(200)
                    if not g.locator('.pv .pv-sim').count() or g.evaluate('document.documentElement.scrollWidth>innerWidth+1'): mal.append(a + h)
            t(not mal, f'{w} px : toutes les étapes des 10 appareils, bouton de simulation présent, pas de débordement {mal[:3]}'); t(not er, f'{w} px : aucune erreur {er[:1]}'); c.close()
        c = ctx(); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(U + '/#/cours/plan'); g.wait_for_selector('.pv-ss'); g.wait_for_timeout(1500); L = g.locator('.pv-ss ol a').evaluate_all("L=>[...new Map(L.map(a=>[a.getAttribute('href'),a.textContent]))]"); t(all(x[1] and x[1] != '…' and '/' not in x[1][:12] for x in L), f'{len(L)} cours listés, tous avec leur vrai titre {[x for x in L if "/" in x[1][:12]][:3]}'); sans = []; vides = []
        for h, n in L:
            if h.startswith('#/simulateur'): continue
            g.evaluate('(h)=>{location.hash=h}', h); g.wait_for_timeout(130)
            for _ in range(30):
                if g.locator('h1').count() and not g.locator('p.page', has_text='Chargement').count(): break
                g.wait_for_timeout(100)
            if h.startswith('#/cours/') and not h.startswith('#/cours/documentaire') and not g.locator('.pv-band .pv-sim').count(): sans.append(h)
            if not g.locator('h1').count() or g.locator('text=Données indisponibles').count(): vides.append(h)
        t(not sans, f'chaque cours porte son bouton vers la simulation (sauf le parcours documentaire, qui ne renvoie jamais au simulateur : auteur, 26/12/2026) {sans[:5]}'); t(not vides, f'chaque adresse ouvre une page {vides[:5]}'); t(not er, f'aucune erreur {er[:1]}')
        g.evaluate("location.hash='#/cours/physique/virage'"); g.wait_for_timeout(700); t(abs(g.evaluate("document.getElementById('c-virage').getBoundingClientRect().top")) < 200, "un lien vers un chapitre s'ouvre sur ce chapitre"); c.close()
    P = {'b777': ['full-777-af-ret', 'full-777-uu', 'full-777-uu-ret'], 'lj60': ['full-lj60-ele', 'full-lj60-pbi', 'full-lj60-teb'], 'a320': ['full-fw-ret'], 'a330': ['full-330-ret'], 'a350': ['full-350-ret'], 'h125': ['full-rw-ret'], 'r44': ['full-rw-ret'], 's76': ['full-rw-ret']}
    for a in [x for x in Q if x in AC]:
        for m, ks in [(None, ['tour', 'demarrage', 'securite' if a in ('a320', 'a350') else 'decollage', 'croisiere', 'atterrissage'])] + [(x, ['croisiere']) for x in P.get(a, [])]:
            for k in ks:
                c = ctx(1000); g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(U + '/#/cours/plan'); g.wait_for_selector('.pv'); choix(g, a, m); g.wait_for_timeout(200)
                g.evaluate("(e)=>{location.hash='#/cours/plan/etape-'+e}", k); g.wait_for_selector('.pv-traj circle.ici')
                l = g.locator(f'.pv a.pv-sim[href*="%40{k}"]').first; dit = l.inner_text(); l.click(); f = None; r = None
                for _ in range(140):
                    g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
                    try:
                        if f and f.evaluate("()=>!!(window.__PS_REPERE__&&__PS_REPERE__.fait)"): break
                    except Exception: pass
                g.wait_for_timeout(2500)
                for _ in range(90 if k == 'securite' else 0):      # personnages chargés plus tard sur une machine lente
                    fr = next((x for x in g.frames if x != g.main_frame), None)
                    if fr and fr.evaluate("()=>!!window.__PS_SECU__ && __PS_SECU__.etat === 'en cours'"): break
                    g.wait_for_timeout(1000)
                try: r = f.evaluate("()=>({ac:ACK,i:GD.i,n:GD.steps.length-1,t:GD.steps[GD.i].t,sol:S.onGround,eng:!!(S.eng&&S.eng[0]),v:Math.round(S.V),alt:Math.round(S.alt),brief:!document.getElementById('brief')||document.getElementById('brief').hidden,vue:view,secu:window.__PS_SECU__&&__PS_SECU__.etat,titres:GD.steps.map(s=>s.ph+' | '+s.t),crash:typeof crashed!=='undefined'&&!!crashed})")
                except Exception as x: r = {'ac': str(x)[:80]}
                num = re.search(r'étape (\d+) sur (\d+)', dit); bon = r.get('ac') == a and num and int(num[1]) == r['i'] and int(num[2]) == r['n'] and (r['brief'] or r['i'] == 0) and not r['crash']
                if bon and k in ('croisiere', 'atterrissage'): bon = not r['sol'] and r['v'] > 15
                if bon and k in ('securite', 'decollage') and a != 'rafale': bon = r['sol'] and (r['eng'] or a in ('c172',))
                if bon and k == 'securite': bon = r['secu'] == 'en cours'
                t(bon and not er, f"{a} {m or ''} « {k} » : le cours annonce {num and num[0]}, la simulation ouvre {r.get('i')} {r.get('t', '')} (sol {r.get('sol')}, {r.get('v')} m/s, {r.get('alt')} m{', démonstration ' + str(r.get('secu')) if k == 'securite' else ''}) {er[:1]}")
                if CAP: g.screenshot(path=f'{CAP}/pvs_{a}_{k}.png')
                c.close()
    b.close()
print(f'\n{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
