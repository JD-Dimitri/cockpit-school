"""Directives 03, 04 (§ 1) et 05 du 20/12/2026 : bloc d'étapes, fenêtres, neige sans bord visible, ligne jaune du TAS, neuf résolutions.
Usage : python3 tests/e2e_interface.py [bloc] [neige] [tas] [tailles]"""
import os, sys, pathlib, math
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
sys.argv, ARGS = sys.argv[:1] + ['rien'], sys.argv[1:]
import importlib.util
from playwright.sync_api import sync_playwright
src = (pathlib.Path(__file__).resolve().parent / 'e2e_visite3d.py').read_text().split('with sync_playwright() as p:')[0]
exec(src)          # mêmes outils : check(), ouvrir()
TAILLES = [tuple(map(int, a.split('x'))) for a in ARGS if a[0].isdigit()]
def veut(k): return not ARGS or k in ARGS
def poste(p, ac, mi, w, h):
    b, pg, fr, er = ouvrir(p, ac, mi, False, w, h); pg.wait_for_timeout(1500)
    fr.evaluate("(()=>{ for(const id of ['br-skip','br-go']){const q=document.getElementById(id); if(q&&q.offsetParent&&!q.hidden){q.click();break;}} const r=document.getElementById('rtprop'); if(r) r.remove(); ATC.voice=false; const k=GD.steps.findIndex(s=>/cold|Monter à bord/i.test(s.t)); goStep(k); AUTO.on=true; setView('ck'); })()"); pg.wait_for_timeout(3500)
    for _ in range(30):
        if fr.evaluate("!!document.querySelector('#abub .jstrip')"): break
        pg.wait_for_timeout(1000)
    return b, pg, fr, er
BLOC = """(()=>{ const a=document.getElementById('abub'); if(!a||a.hidden) return null; const r=a.getBoundingClientRect(), t=a.querySelector('.at b'), c=a.querySelector('.clk'), s=[...a.querySelectorAll('.jstrip button')], l=parseFloat(getComputedStyle(t).lineHeight)||20;
 return {r:[r.left,r.top,r.right,r.bottom].map(Math.round), W:innerWidth, H:innerHeight, lignes:Math.round(t.getBoundingClientRect().height/l), clkSous:c.getBoundingClientRect().top>=t.getBoundingClientRect().bottom-2, n:s.length, N:GD.steps.length+1, visibles:s.filter(q=>{const z=q.getBoundingClientRect();return z.left>=r.left-1&&z.right<=r.right+1}).length, defile:getComputedStyle(a.querySelector('.jstrip')).overflowX, large:document.documentElement.scrollWidth<=innerWidth+1}; })()"""
with sync_playwright() as p:
    if veut('tailles'):
        for w, h in TAILLES or ((320, 568), (390, 844), (430, 932), (768, 1024), (1024, 768), (1366, 768), (1920, 1080), (2560, 1440), (3840, 2160), (844, 390)):
            b, pg, fr, er = poste(p, 'b777', 'full-777-af', w, h); q = fr.evaluate(BLOC); r = q and q['r']
            check(f'777 {w}×{h} : bloc d\'étapes entier dans l\'écran, titre lisible, chronomètre sur sa ligne', q and r[0] >= -1 and r[2] <= w + 1 and r[1] >= -1 and r[3] <= h + 1 and q['lignes'] <= 3 and q['clkSous'], q)
            check(f'777 {w}×{h} : les {q and q["N"]} boutons d\'étapes accessibles, pas de débordement horizontal', q and q['n'] == q['N'] and (q['visibles'] == q['n'] or q['defile'] == 'auto') and q['large'], q)
            b.close()
    if veut('bloc'):
        b, pg, fr, er = poste(p, 'b777', 'full-777-af', 1366, 768)
        fr.evaluate("toggleOVH()"); pg.wait_for_timeout(1500)
        z = fr.evaluate("(()=>{const o=document.getElementById('ovh').getBoundingClientRect(),a=document.getElementById('abub').getBoundingClientRect();return [o.left,o.right,a.left,a.right,innerWidth]})()"); check('Poste complet : le bloc d\'étapes a sa zone, il ne cache aucune commande', z[1] <= z[2] + 1 and z[0] >= 0 and z[3] <= z[4], z)
        fr.evaluate("toggleOVH()"); pg.wait_for_timeout(800)
        t0 = fr.evaluate("[GD.i, document.querySelector('#abub .clk').textContent]"); r = fr.evaluate(BLOC)['r']
        pg.mouse.move(r[0] + 200, r[1] + 6); pg.mouse.down(); pg.mouse.move(r[0] - 300, r[1] + 60, steps=8); pg.mouse.up(); pg.wait_for_timeout(900)
        r2 = fr.evaluate(BLOC)['r']; check('Bloc déplacé à la souris', abs(r2[0] - (r[0] - 500)) < 30, [r, r2])
        sv = fr.evaluate("JSON.parse(localStorage.getItem('ps-fenetres')||'{}').m"); check('Place mémorisée', bool(sv and sv.get('abub') and abs(sv['abub']['x'] - r2[0]) < 4), sv)
        fr.evaluate("document.querySelector('#abub .pclose').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(900); check('Bloc fermé', fr.evaluate("document.getElementById('abub').hidden||!document.getElementById('abub').getBoundingClientRect().height"))
        fr.evaluate("document.querySelector('[data-reopen=abub]').click()"); pg.wait_for_timeout(1200); t1 = fr.evaluate("[GD.i, document.querySelector('#abub .clk').textContent]"); s = lambda t: sum(int(x) * 60 ** k for k, x in enumerate(reversed(t.split('durée')[0].replace('⏱', '').strip().split(':'))))
        check('Rouvert : même étape, chronomètre non remis à zéro', t1[0] == t0[0] and s(t1[1]) >= s(t0[1]), [t0, t1])
        fr.evaluate("__PS_FEN__.raz()"); pg.wait_for_timeout(1200); r3 = fr.evaluate(BLOC)['r']; check('« Réinitialiser » : place d\'origine', abs(r3[0] - r[0]) < 6, [r, r3])
        fr.evaluate("__PS_FEN__.cotes()"); pg.wait_for_timeout(900); r4 = fr.evaluate(BLOC)['r']; check('« Ranger sur les côtés » : bloc contre le bord droit', r4[2] <= 1366 and r4[0] > 900, r4); check('Aucune erreur', not er and not fr.evaluate("__PS_FEN__.err"), er[:2]); b.close()
    if veut('neige'):
        b, pg, fr, er = poste(p, 'a350', 'full-350', 1366, 768)
        fr.evaluate("(()=>{const o=SND.wxHere;SND.wxHere=()=>Object.assign(o(),{snow:.8,rain:0,temp:-3});wxHere=SND.wxHere})()"); pg.wait_for_timeout(7000)
        # répartition des dépôts sur la vitre : toutes les tranches de ± 80° garnies, bords effacés
        D = fr.evaluate("(()=>{const m=__PS_WX3D__.vitre,c=m.material.map.image,g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data,n=10,o=Array(n).fill(0);for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2)if(d[(y*c.width+x)*4+3]>40)o[Math.floor(x/c.width*n)]++;let bord=0;for(let y=0;y<c.height;y++)bord=Math.max(bord,d[(y*c.width)*4+3],d[(y*c.width+c.width-1)*4+3]);return {o,bord,angle:m.geometry.parameters.thetaLength*57.3}})()")
        check('Neige sur la vitre : enveloppe ≥ 180°, dépôts partout, bord invisible', D['angle'] >= 180 and D['bord'] < 10 and min(D['o'][1:-1]) > 0.25 * sum(D['o'][1:-1]) / 8, D)
        F = fr.evaluate("(()=>{const P=__PS_WXV__.snow.geometry.attributes.position,c=camera.position,R=[0,0,0,0,0,0],A=Array(8).fill(0);let n=0;for(let i=0;i<P.count;i++){const y=P.getY(i);if(y<-9e4)continue;const x=P.getX(i)-c.x,z=P.getZ(i)-c.z,d=Math.hypot(x,z);n++;R[Math.min(5,Math.floor(d/17))]++;A[Math.floor((Math.atan2(x,z)+Math.PI)/6.2832*7.999)]++;}return {n,R,A}})()"); dens = [F['R'][k] / (math.pi * 17 ** 2 * (2 * k + 1)) for k in range(5)]
        check('Neige dans l\'air : densité décroissante avec la distance, aucune direction vide', F['n'] > 250 and all(dens[k] > dens[k + 1] for k in range(1, 4)) and min(F['A']) > 0.4 * F['n'] / 8, [F, [round(x, 4) for x in dens]]); pg.screenshot(path='/tmp/neige.png', timeout=120000); b.close()
    if veut('tas'):
        for ac, mi in (('a320', 'full-fw'), ('a350', 'full-350'), ('b777', 'full-777-af'), ('lj60', 'full-fw')):
            b, pg, fr, er = poste(p, ac, mi, 1366, 768)
            R = fr.evaluate("""(()=>{ const c=document.createElement('canvas'); c.width=c.height=300; const g=c.getContext('2d'), hp=hasPower, ir=irOK, o={}; const I=__PS_INSTR__; const W=window; hasPower=()=>true; irOK=()=>true; const br=SYS.ndBrtL, dm=SYS.ndModeL; SYS.ndBrtL=100; SYS.ndModeL='ARC';
              const av=Object.assign({},S), dess=(V,gs,hdg,trk)=>{ S.V=V*KT; const ad=Object.assign(airdata(),{gs,hdg,trk,alt:12000}); g.clearRect(0,0,300,300); drawND(g,0,0,300,300,ad,'airbus'); const d=g.getImageData(0,0,300,300).data; let n=0; for(let i=0;i<d.length;i+=4) if(d[i]>220&&d[i+1]>190&&d[i+2]<120) n++; return {t:I.tas, n}; };
              __PS_FEN__.tas=true; I.tasOff=false; o.arret=dess(0,0,90,90); o.vent=dess(240,200,90,97); o.vite=dess(450,470,90,90); I.tasOff=true; o.coupe=dess(240,200,90,97); I.tasOff=false; dess(240,200,90,97); window.__IMG=c.toDataURL(); SYS.ndBrtL=br; SYS.ndModeL=dm; S.V=av.V; hasPower=hp; irOK=ir; return o; })()""")
            ok = R['arret']['t'] is None and R['vent']['t'] and abs(R['vent']['t']['nm'] - 240 * R['vent']['t']['min'] / 60) < 0.3 and abs(R['vent']['t']['cap'] - 90) < 1e-6 and R['vent']['t']['route'] == 97 and R['vite']['t']['tas'] > R['vent']['t']['tas'] and R['vent']['n'] > R['coupe']['n'] + 60
            __import__('pathlib').Path(f'/tmp/nd_{ac}.png').write_bytes(__import__('base64').b64decode(fr.evaluate('window.__IMG').split(',')[1]))
            check(f'{ac} : ligne jaune = TAS dans l\'axe du cap, longueur juste, absente à l\'arrêt, désactivable', ok, R); check(f'{ac} : aucune erreur', not er, er[:2]); b.close()
print(f'{sum(res)}/{len(res)}'); sys.exit(0 if all(res) else 1)
