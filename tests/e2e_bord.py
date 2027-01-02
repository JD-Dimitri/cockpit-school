"""Intérieur du porte-avions, à pied (auteur, 02/01/2027 : « on doit pouvoir circuler partout dans les étages »).
Servir frontend/dist sur le port 8766 (ou FRONT_URL), puis : python3 tests/e2e_bord.py
Contrôle : chaque local est atteint en marchant réellement depuis la porte de l'îlot (échelles et portes comprises), sans jamais traverser une cloison ni un meuble ; aller et retour
jusqu'au pont d'envol ; commandes au clavier ; locaux construits puis rendus ; sortie propre ; ordinateur et téléphone."""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); n = ok = 0
def v(t, c, d=''):
    global n, ok
    n += 1; ok += bool(c); print('OK   ' if c else 'ÉCHEC', t, d, flush=True)
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36'
MARCHE = """async cible=>{const N=__PS_BORD__,mal=[],trav=[];let m=0,niv=new Set();const L=cible||N.S.filter(s=>!/^(coursive|vestibule|puits)$/.test(s.t));
 for(const s of L){const o=N.p;N.guider(s);let k=0,ax=N.p.x,az=N.p.z;while(N.but&&k++<60000){N.avancer(0.04);const p=N.p;niv.add(p.l);m+=Math.hypot(p.x-ax,p.z-az);ax=p.x;az=p.z;if(!p.lad&&!N.marchable(p.l,p.x,p.z,0.18)){let bord=N.LAD.some(E=>(E.a===p.l||E.b===p.l)&&p.x>E.x0-.1&&p.x<E.x1+.1&&p.z>Math.min(E.zl,E.zh)-.5&&p.z<Math.max(E.zl,E.zh)+.5);if(!bord&&trav.length<5)trav.push([p.l,+p.x.toFixed(2),+p.z.toFixed(2),s.n])}}
  const a=s.l===8?N.p.l===8:N.trouver(N.p.l,N.p.x,N.p.z)===s;if(!a)mal.push(s.n);await new Promise(r=>setTimeout(r))}
 return {n:L.length,mal,trav,m:Math.round(m),niv:[...niv].sort()}}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for nom, o in (('PC', {'viewport': {'width': 1000, 'height': 620}}), ('téléphone', {'viewport': {'width': 390, 'height': 800}, 'user_agent': UA})):
        c = b.new_context(**o); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(400000); E = []; g.on('pageerror', lambda e: E.append(str(e)[:200]))
        g.goto(URL + '#/simulateur/go:rafale:rafale-pa-pa:free'); f = None
        for _ in range(400):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&!!__PS_RAFALE__.PA.mesh&&!!__PS_PA3D__.g&&__PS_HUMAN__.ready()"): break
            except Exception: pass
        av = f.evaluate("()=>view"); v(nom + " : entrée par la porte de l'îlot", f.evaluate("()=>__PS_BORD__.entrer()&&__PS_BORD__.p.l===4"))
        r = f.evaluate("()=>__PS_BORD__.verifier()"); v(nom + ' : tous les espaces reliés', r['atteints'] == r['locaux'] and not r['mal'], f"{r['atteints']}/{r['locaux']}, {r['portes']} portes, {r['echelles']} échelles {r['mal'][:4]}")
        if nom == 'PC':
            m = f.evaluate(MARCHE, None); v('PC : chaque local atteint en marchant', not m['mal'], f"{m['n'] - len(m['mal'])}/{m['n']}, {m['m']} m parcourus, étages {m['niv']} {m['mal'][:4]}"); v('PC : jamais à travers une cloison ou un meuble', not m['trav'], str(m['trav']))
            m = f.evaluate("async()=>{const N=__PS_BORD__,s={l:8,x0:23.7,z0:-4,n:'Pont',centre:[23.7,-4],D:[]};N.guider(s);let k=0;while(N.but&&k++<60000)N.avancer(0.04);const a=N.p.l;N.guider(N.local('hangar'));k=0;while(N.but&&k++<60000)N.avancer(0.04);return [a,N.p.l]}"); v("PC : jusqu'au pont d'envol, puis retour au hangar", m == [8, 2], str(m))
        f.evaluate("()=>{const N=__PS_BORD__;N.aller(N.local('coursive'));N.p={l:0,x:-6.8,z:0,yaw:0,pitch:0,lad:null,t:0}}"); z0 = f.evaluate("()=>__PS_BORD__.p.z"); g.mouse.click(300, 420); g.keyboard.down('ArrowUp'); g.wait_for_timeout(3000); g.keyboard.up('ArrowUp'); v(nom + ' : la flèche fait marcher', f.evaluate("()=>__PS_BORD__.p.z") > z0 + 1)
        f.evaluate("()=>{const N=__PS_BORD__;N.aller(N.local('Cafétéria'))}"); g.wait_for_timeout(9000); q = f.evaluate("()=>{const N=__PS_BORD__;return {faits:N.FAITS.length,dessines:N.dessines,gens:N.gens.length,t:Math.round(N.visibles().reduce((a,s)=>a+(s.tri||0),0)),titre:document.querySelector('#ps-bord b').textContent}}")
        v(nom + ' : local dessiné, équipage présent, nom affiché', q['dessines'] >= 1 and q['gens'] >= 1 and q['titre'] == 'Cafétéria', str(q)); v(nom + ' : seuls les locaux visibles sont dessinés', q['dessines'] < 8 and q['t'] < 400000, f"{q['dessines']} local(aux), {q['t']} triangles")
        f.evaluate("()=>__PS_BORD__.sortir()"); g.wait_for_timeout(1500); v(nom + ' : sortie, la vue du vol revient', f.evaluate("a=>!__PS_BORD__.on&&view===a&&!document.body.classList.contains('ps-bord-on')&&camera.near>0", av))
        v(nom + ' : aucune erreur', not E and not f.evaluate("()=>__PS_BORD__.err||__PS_ENG__.err||__PS_PA3D__.err"), str(E[:2]) + f.evaluate("()=>__PS_BORD__.err")); c.close()
    b.close()
print(f'{ok}/{n} vérifications'); sys.exit(ok != n)
