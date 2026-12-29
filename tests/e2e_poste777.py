"""Poste du Boeing 777 en vraie 3D : construction, neuf vues, commandes reliées au simulateur, écrans vivants, autres appareils intacts.
Servir frontend/dist sur 8766 (ou FRONT_URL), puis : python3 tests/e2e_poste777.py"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); T3 = pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js'; n = [0, 0]
def ok(c, m, d=''): n[0 if c else 1] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
FERME = "()=>{try{document.querySelector('#ps-prep [data-close]').click()}catch(e){} P3D.on=true;P3D.sync();}"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); E = []
    def ouvre(ac, mi, rep):
        c = b.new_context(viewport={'width': 640, 'height': 420}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        if T3.exists(): c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3.read_text(encoding='utf-8'), content_type='text/javascript'))
        g = c.new_page(); g.set_default_timeout(120000); g.on('pageerror', lambda e: E.append(str(e)[:200])); g.goto(f'{URL}#/simulateur/go:{ac}:{mi}:guide:@{rep}'); g.wait_for_timeout(15000); f = [x for x in g.frames if x != g.main_frame][0]; f.evaluate(FERME); return g, f
    g, f = ouvre('b777', 'full-fw', 'croisiere'); f.wait_for_function('()=>window.__PS_B777__&&__PS_B777__.g'); g.wait_for_timeout(3000)
    r = f.evaluate("()=>({err:__PS_B777__.err,n:__PS_B777__.ctl.length,f:__PS_B777__.ctl.filter(c=>c.niv==='f').length,sans:__PS_B777__.ctl.filter(c=>c.niv==='f'&&!c.f).length,mas:__PS_B777__.masques,scr:P3D.screens().length,vues:__PS_B777__.vues.length})"); print(r)
    ok(not r['err'], 'construction sans erreur', r['err']); ok(r['n'] >= 200 and r['f'] >= 80 and not r['sans'], f"{r['n']} commandes en volume, dont {r['f']} reliées au simulateur", r); ok(r['scr'] == 6 and r['mas'] > 5, 'écrans d\'origine gardés, anciens dessins masqués', r)
    # chaque commande « active » change un état du simulateur ; celles de commandes777.ts (« lie ») sont contrôlées une par une, sur leur résultat, par e2e_commandes777.py
    r = f.evaluate("""()=>{const MM=window.__PS_MCP__,etat=()=>JSON.stringify([SYS,S.flap,S.spoil,S.pbrake,S.thr,S.eng,S.gear,S.rev,AP,MM.vert,MM.lat,MM.thr,MM.disc,MM.lnavArm]);SYS.atArmL=SYS.atArmR=true;AP.alt=Math.round(S.alt/FT/1000)*1000+4000;const mort=[],panneaux=/ouvre|Rétroéclairage|MASTER WARNING|clavier|touches de ligne/;__PS_B777__.ctl.filter(c=>c.niv==='f'&&!c.lie&&!panneaux.test(c.n)).forEach(c=>{AP.lat='';MM.vert=null;MM.lat='';AP.althold=false;AP.ath=false;SYS.atArmL=true;const a=etat();try{c.f()}catch(e){mort.push(c.n+' : '+e);return}if(etat()===a)mort.push(c.n);else{try{c.f()}catch(e){}}});return mort}"""); ok(not r, 'chaque commande active agit vraiment', r)
    r = f.evaluate("()=>{SYS.beacon=false;const c=__PS_B777__.ctl.find(c=>c.n==='BEACON');c.f();return [SYS.beacon,S.flap]}"); ok(r[0] is True, 'levier BEACON → feu anticollision')
    r = f.evaluate("()=>{const c=__PS_B777__.ctl.find(c=>/volets :/.test(c.n)),a=S.flap;c.f();const b=S.flap;pedSet('flapL',A.flaps[a].n);return [a,b,S.flap]}"); ok(r[1] != r[0] and r[2] == r[0], 'levier de volets → volets', r)
    # les vues : œil à plus de 10 cm des sièges et des parois
    r = f.evaluate("()=>__PS_B777__.vues.map(v=>{const [x,y,z]=v[1];return [v[0],Math.abs(x-.55)<1.3&&y<.3&&y>-.6&&z<1.15&&z>-.7&&!(Math.abs(Math.abs(x-.55)-.55)<.27&&z>.12&&z<.5&&Math.abs(x)>.02&&Math.abs(x-1.1)>.02)]})"); ok(len(r) == 9 and all(x[1] for x in r), 'neuf vues, dans le poste, hors des sièges', r)
    r = f.evaluate("async()=>{const o=[];for(let i=0;i<9;i++){__PS_B777__.voir(i);await new Promise(r=>setTimeout(r,900));o.push(camera.position.toArray().map(v=>+v.toFixed(2)).join())}__PS_B777__.voir(0);return new Set(o).size}"); ok(r >= 8, 'la caméra change bien de place', r)
    # écrans : contenu qui vit
    r = f.evaluate("async()=>{const s=P3D.screens()[0].T.c,h=()=>{const d=s.getContext('2d').getImageData(0,0,s.width,s.height).data;let a=0,b=0;for(let i=0;i<d.length;i+=16){a+=d[i]+d[i+1]+d[i+2];b=(b*31+d[i])|0}return [a,b]};const a=h();S.th+=.08;await new Promise(r=>setTimeout(r,3500));const c=h();return [a[0]>1e5,a[1]!==c[1]]}"); ok(r == [True, True], 'PFD allumé et vivant', r); 
    # planche 2D : la même scène aplatie, les mêmes commandes
    n3 = f.evaluate("()=>__PS_B777__.ctl.length"); f.evaluate("()=>document.getElementById('b-p3d').click()"); f.wait_for_function("()=>__PS_B777__.plat&&__PS_B777__.aplats>2"); g.wait_for_timeout(1500)
    r = f.evaluate("()=>[P3D.on,__PS_B777__.ctl.length,getComputedStyle(document.getElementById('ckc')).opacity,CK.h>50]"); ok(r[0] is False and r[1] == n3 and r[2] == '0' and r[3], 'planche 2D : mêmes commandes que le poste 3D', (n3, r))
    r = f.evaluate('''()=>{const Q=__PS_B777__,o=[];for(const [k,noms] of [['planche',['LNAV','Levier de train']],['mcp',['VNAV','HDG HOLD']],['console',['Frein de parc','Levier de volets']],['plafond',['BEACON','BATTERY']]]){Q.onglet(k);Q.viser(innerWidth/2,innerHeight/2);const vu=new Set();for(let x=2;x<innerWidth;x+=5)for(let y=30;y<innerHeight;y+=4){const v=Q.viser(x,y);if(v&&v.h)vu.add(v.h.p.label)}noms.forEach(n=>{if(![...vu].some(l=>l.startsWith(n)))o.push(k+' : '+n+' introuvable parmi '+vu.size)})}Q.onglet('planche');return o}'''); ok(not r, 'planche 2D : les commandes se touchent dans les quatre onglets', r)
    ok(not f.evaluate("__PS_B777__.err"), 'aucune erreur du module', f.evaluate("__PS_B777__.err")); g.context.close()
    g, f = ouvre('a320', 'full-fw', 'poste'); f.wait_for_function("()=>__PS_POSTES7__.a320&&__PS_POSTES7__.a320.actif", timeout=60000); g.wait_for_timeout(1500); r = f.evaluate("()=>[!!__PS_B777__.g,getComputedStyle(document.getElementById('vues777')).display,P3D.screens().length,!!(__PS_POSTES7__.a320&&__PS_POSTES7__.a320.actif),!!__PS_B777__.actif,camera.near]")
    # depuis le 27/12/2026, l'A320 a son propre poste en 3D : c'est lui, et non celui du 777, qui rapproche le plan de coupe (0,03 m, ou la valeur déjà posée par un autre module si elle est sous 0,05 m : règle de kitposte.ts) dès qu'il est construit
    ok(r[0] is False and r[1] == 'none' and r[2] >= 6 and r[4] is False and (.025 <= r[5] <= .05 if r[3] else r[5] > .2), 'A320 : rien du poste 777, son propre plan de coupe', r); g.context.close()
    ok(not E, 'aucune erreur JavaScript', E[:4]); b.close()
print(f'{n[0]}/{sum(n)} vérifications'); sys.exit(1 if n[1] else 0)
