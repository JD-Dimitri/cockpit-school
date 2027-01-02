"""Engins de pont et équipements de l'îlot (auteur, 01/01/2027 22:25). Servir frontend/dist sur le port 8766 (ou FRONT_URL), puis : python3 tests/e2e_engins.py
Contrôle : modèles détaillés présents, posés sur le pont, casque ajusté à la tête (yeux dégagés, crâne couvert), moins de détail sur téléphone, rien de dessiné au loin."""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); n = ok = 0
def v(t, c, d=''):
    global n, ok
    n += 1; ok += bool(c); print('OK   ' if c else 'ÉCHEC', t, d)
TYPES = ['tracteur', 'incendie', 'chariot', 'barre', 'porte', 'porteOuverte', 'lance', 'aeration', 'coffret', 'descente', 'echelle']
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36'; tri = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for nom, o in (('PC', {'viewport': {'width': 1000, 'height': 620}}), ('téléphone', {'viewport': {'width': 390, 'height': 800}, 'user_agent': UA})):
        c = b.new_context(**o); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(300000); E = []; g.on('pageerror', lambda e: E.append(str(e)[:200]))
        g.goto(URL + '#/simulateur/go:rafale:rafale-pa-pa:free'); f = None
        for _ in range(400):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&!!__PS_RAFALE__.PA.mesh&&!!__PS_PA3D__.g&&__PS_HUMAN__.ready()&&__PS_PA3D__.equipe.some(m=>m.userData.h&&m.userData.h.casque)"): break
            except Exception: pass
        f.evaluate("()=>setView('ext')"); g.wait_for_timeout(5000)
        r = f.evaluate("""()=>{const M=__PS_RAFALE__.PA.mesh;M.updateMatrixWorld(true);const inv=M.matrixWorld.clone().invert(),sol={};__PS_ENG__.G.forEach(q=>{let y=1e9;q.g.traverse(m=>{if(!m.isMesh||/numeros/.test(m.name))return;m.geometry.computeBoundingBox();const k=m.isInstancedMesh?(()=>{const a=new THREE.Matrix4();m.getMatrixAt(0,a);return a.elements[13]})():m.position.y;y=Math.min(y,m.geometry.boundingBox.min.y+k)});const t=q.g.name.slice(8);sol[t]=Math.min(sol[t]===undefined?1e9:sol[t],y)});
          const H=__PS_PA3D__.equipe.filter(m=>m.userData.h&&m.userData.h.casque).map(m=>m.userData.h);const cas=H.map(h=>{const q=h.obj.userData.teteMesure,G=h.casque.children[0].geometry,P=G.attributes.position,C=G.attributes.color;G.computeBoundingBox();let f=9;for(let i=0;i<P.count;i++)if(P.getZ(i)>0.07&&P.getY(i)>q.oeil-0.02&&Math.abs(P.getX(i))<0.05)f=Math.min(f,P.getY(i));return [f-q.oeil,G.boundingBox.max.y-q.haut,G.boundingBox.max.x-q.a]});
          const id=H.map(h=>{const u=h.obj.userData,c=h.obj;let k='';c.traverse(o=>{const v=o.isSkinnedMesh&&o.material&&o.material.uVis;if(v&&!k)k=[v.uMar.value.toArray().join(),v.uIris.value.toArray().map(x=>x.toFixed(2)).join(),v.uCh.value.getHexString(),h.ras,h.sexe,(o.material.userData.cols||[])[2]&&o.material.userData.cols[2].getHexString()].join('|')});return k});
          const vis0=__PS_ENG__.G.some(q=>q.g.visible),loin=camera.clone();loin.position.set(5000,2000,5000);__PS_ENG__.tick(loin);const vis1=__PS_ENG__.G.some(q=>q.g.visible);__PS_ENG__.tick(camera);
          return {id,tri:__PS_ENG__.tri,sol,cas,vis0,vis1,deck:__PS_RAFALE__.PA.deck,err:[__PS_ENG__.err,__PS_PAX__.err,__PS_PA3D__.err]}}""")
        v(nom + ' : tous les modèles présents', all(t in r['tri'] for t in TYPES), str(r['tri'])); tri[nom] = sum(r['tri'].values())
        bad = {k: round(y - r['deck'], 2) for k, y in r['sol'].items() if k in ('tracteur', 'incendie', 'chariot', 'barre') and not -0.05 < y - r['deck'] < 0.12 and y > 10}
        v(nom + ' : roues au sol', not bad, str(bad)); v(nom + ' : casque au-dessus des yeux, crâne couvert', r['cas'] and all(a > 0.02 and h > 0 and l > 0 for a, h, l in r['cas']), f"{len(r['cas'])} casque(s)")
        v(nom + ' : chaque marin a son visage', len(set(r['id'])) >= 0.9 * len(r['id']) and '' not in r['id'], f"{len(set(r['id']))} différents sur {len(r['id'])}")
        v(nom + ' : dessinés de près, pas au loin', r['vis0'] and not r['vis1']); v(nom + ' : aucune erreur', not E and not any(r['err']), str(E[:2] + r['err'])); c.close()
    v('moins de triangles sur téléphone', tri['téléphone'] < tri['PC'], str(tri)); b.close()
print(f'{ok}/{n} vérifications'); sys.exit(ok != n)
