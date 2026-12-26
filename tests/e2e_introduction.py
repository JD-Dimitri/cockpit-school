"""Introduction de chaque parcours (auteur, 26/12/2026 18:54) : introduction, documents, tablette et voix, vue aérienne, salle, puis seulement le vol."""
import os, sys
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(R + '/frontend/node_modules/three/build/three.min.js').read()
URL = os.environ.get('URL', 'http://localhost:8766'); CAP = os.environ.get('CAPTURES'); ok = n = 0
if CAP: os.makedirs(CAP, exist_ok=True)
def v(c, t, d=''):
    global ok, n
    n += 1; ok += bool(c); print('OK   ' if c else 'ÉCHEC', t, '' if c else d, flush=True)
# voix simulée : chaque réplique est notée et « lue » en 400 ms (aucune voix de synthèse sur la machine de test)
INIT = """window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('ps-intro-vol','1')}catch(e){}
window.__dit=[];(function(){var S={speaking:false,pending:false,paused:false,getVoices:()=>[],cancel(){clearTimeout(S.t);S.speaking=false},pause(){},resume(){},addEventListener(){},speak(u){window.__dit.push(u.text);S.speaking=true;S.t=setTimeout(()=>{S.speaking=false;u.onend&&u.onend({})},400)}};Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true})})();"""
ETAT = "()=>({on:__PS_INTROV__.on,p:__PS_INTROV__.p,i:__PS_INTROV__.i,err:__PS_INTROV__.err,paused,lat:S.lat,lon:S.lon,alt:S.alt,V:S.V,sim:simMs,busy:!!window.__PS_NAR_BUSY__,h:__PS_INTROV__.h,scn:SCN.cur&&SCN.cur.id,gd:GD.i})"
def bouge(a, b): return abs(a['lat'] - b['lat']) + abs(a['lon'] - b['lon']) > 1e-7 or abs(a['alt'] - b['alt']) > .5
def deborde(f): return f.evaluate("()=>{const b=document.getElementById('ps-introv');return [...b.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.height<44}).map(e=>e.textContent)}")
def parcours(b, nom, go, tel, scn=None):
    E = []; c = b.new_context(viewport={'width': 390, 'height': 844} if tel else {'width': 1280, 'height': 760}, has_touch=tel); c.add_init_script(INIT)
    c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript'))
    g = c.new_page(); g.set_default_timeout(150000); g.on('pageerror', lambda e: E.append(str(e)[:200])); g.goto(URL + '/#/simulateur/' + go)
    def cap(k):
        if CAP: g.screenshot(path=f'{CAP}/{nom}_{k}.png')
    for _ in range(90):
        g.wait_for_timeout(1000); f = [x for x in g.frames if x != g.main_frame]
        try:
            if f and f[0].evaluate("()=>!!window.__PS_INTROV__&&(__PS_INTROV__.on||!!__PS_INTROV__.err)"): break
        except Exception: pass
    f = f[0]; clic = lambda a: f.evaluate("a=>document.querySelector('#ps-introv [data-a='+a+']').click()", a)
    if scn: f.evaluate("id=>scnStart(id)", scn)
    g.wait_for_timeout(5000); a = f.evaluate(ETAT); g.wait_for_timeout(4000); z = f.evaluate(ETAT); cap('1_introduction')
    v(a['on'] and a['p'] == 0, nom + ' : la page d\'introduction s\'ouvre en premier', str(a))
    v(f.evaluate("()=>{const i=document.querySelector('#ps-introv img');return i&&i.naturalWidth>300}"), nom + ' : la salle de préparation est montrée en illustration')
    v(z['paused'] and not bouge(a, z) and a['sim'] == z['sim'], nom + ' : le vol est figé pendant l\'introduction', str([a, z]))
    v(not f.evaluate("()=>__dit.length") and not z['busy'], nom + ' : aucune voix du vol pendant l\'introduction', str(f.evaluate("()=>__dit")))
    if scn: v(z['scn'] == scn, nom + ' : le bon scénario attend', str(z))
    x = f.evaluate("()=>{const r=[...document.elementsFromPoint(innerWidth/2,innerHeight/2)];return r[0].closest('#ps-introv')!=null}"); v(x, nom + ' : rien ne recouvre l\'introduction'); d = deborde(f)
    clic('suite'); g.wait_for_timeout(1500); cap('2_documents'); q = f.evaluate("()=>document.querySelectorAll('#ps-introv .dl li').length"); v(q >= 6, nom + f' : page des documents ({q})'); d += deborde(f)
    clic('suite'); g.wait_for_timeout(700); L = f.evaluate("()=>__PS_INTROV__.L.length"); cap('3_tablette'); d += deborde(f)
    v(L >= 4 and f.evaluate("()=>{const e=document.querySelector('#ps-introv .ta .d');return e.textContent.length>40||!!e.querySelector('svg')}"), nom + f' : tablette avec document, texte et {L} étapes')
    # la machine de test est lente : on vérifie l'enchaînement automatique sur trois étapes, puis on avance au bouton
    for _ in range(60):
        g.wait_for_timeout(1000); s = f.evaluate(ETAT)
        if s['i'] >= 2: break
    v(s['i'] >= 2 and s['p'] == 2, nom + ' : la voix enchaîne seule les étapes', str(s))
    while f.evaluate(ETAT)['p'] == 2: clic('next'); g.wait_for_timeout(250)
    s = f.evaluate(ETAT)
    v(s['p'] == 3, nom + ' : la vue aérienne vient après la dernière étape', str(s))
    g.wait_for_timeout(1500); h0 = f.evaluate(ETAT)['h']; cap('4_aerien_haut')
    inv = f.evaluate("()=>[...document.body.children].filter(e=>e.id!=='stage'&&e.id!=='ps-introv'&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().height>0).map(e=>e.id||e.tagName)"); v(not inv, nom + ' : seule la vue de l\'aéroport reste à l\'écran', str(inv)); d += deborde(f)
    g.wait_for_timeout(7000); m = f.evaluate(ETAT)
    if m['p'] == 3: cap('5_aerien_bas')
    v(h0 and m['h'] < h0 * .9, nom + ' : la caméra part d\'en haut et descend', str([h0, m['h']]))
    for _ in range(60):
        g.wait_for_timeout(1000); s = f.evaluate(ETAT)
        if s['p'] == 4: break
    g.wait_for_timeout(1500); cap('6_salle'); s = f.evaluate(ETAT); v(s['p'] == 4 and s['on'] and f.evaluate("()=>document.getElementById('ps-prep').getBoundingClientRect().height>200"), nom + ' : arrivée dans la salle de préparation, vol non lancé', str(s)); d += deborde(f)
    v(not bouge(a, s) and abs(a['V'] - s['V']) < .01, nom + ' : l\'appareil a retrouvé sa place exacte', str([a, s])); v(not d, nom + ' : boutons entiers à l\'écran et assez grands', str(d))
    clic('lancer'); g.wait_for_timeout(6000); t = f.evaluate(ETAT); cap('7_lance'); v(not t['on'] and not t['paused'] and t['sim'] > s['sim'], nom + ' : la simulation démarre au bouton', str(t))
    if scn: v(bouge(s, t), nom + ' : l\'appareil vole après le départ', str([s, t]))
    v(not f.evaluate("()=>__dit.some(t=>/Je suis votre instructeur/.test(t)&&__dit.indexOf(t)!==__dit.lastIndexOf(t))"), nom + ' : la présentation n\'est pas répétée pendant le vol')
    v(not s['err'] and not t['err'] and not E, nom + ' : aucune erreur', str([s['err'], E[:3]]))
    # « Passer » mène à la salle, jamais directement au vol
    f.evaluate("()=>startMission()"); g.wait_for_timeout(800); clic('passer'); g.wait_for_timeout(800); s = f.evaluate(ETAT); v(s['p'] == 4 and s['on'], nom + ' : « Passer » mène à la salle, pas au vol', str(s)); c.close()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); q = sys.argv[1:]
    if not q or 'complet' in q: parcours(b, 'A320 complet, PC', 'go:a320:full-fw:guide', False)
    if not q or 'urgence' in q: parcours(b, 'Urgence 1549, téléphone', 'go:a320:full-fw:guide', True, 'US1549')
    if not q or 'libre' in q: parcours(b, 'C172 local, téléphone', 'go:c172:c172-local:guide', True)
    b.close()
print(f'{ok}/{n} vérifications'); sys.exit(ok != n)
