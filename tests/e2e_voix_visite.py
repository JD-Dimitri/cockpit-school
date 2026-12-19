"""Demandes du 19/12/2026 22:55 : dialogues sans redite, voix jamais coupées, contrôle visuel de 30 s avec pause et panneau, mode automatique sans intervention.
La voix du navigateur est remplacée par une voix d'essai muette de durée réaliste (85 ms par caractère, plus lente que les anciens minuteurs) qui note chaque début, fin et coupure."""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = pathlib.Path(__file__).parent / 'out'; OUT.mkdir(exist_ok=True); N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
VOIX = """(()=>{ if(!window.SpeechSynthesis) return; const P=SpeechSynthesis.prototype; let cur=null,q=[]; const J=window.__J=[]; const next=()=>{ if(cur||!q.length) return; const u=cur=q.shift(); J.push(['debut',u.text,performance.now()]); u.dispatchEvent(new Event('start')); u.__t=setTimeout(()=>{ cur=null; J.push(['fin',u.text,performance.now()]); u.dispatchEvent(new Event('end')); next(); }, 300+u.text.length*85); };
 P.speak=function(u){ q.push(u); next(); }; P.cancel=function(){ const u=cur; q=[]; cur=null; if(u){ clearTimeout(u.__t); J.push(['COUPE',u.text,performance.now()]); u.dispatchEvent(new Event('error')); } }; Object.defineProperty(P,'speaking',{configurable:true,get(){return !!cur}}); Object.defineProperty(P,'pending',{configurable:true,get(){return q.length>0}}); })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def vol(ac, mi, mode, W=480, H=300):
        c = b.new_context(viewport={'width': W, 'height': H}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');localStorage.setItem('pt-ano','toujours')}catch(e){}" + VOIX); pg = c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
        pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:{mode}'); f = None
        for _ in range(150):
            pg.wait_for_timeout(400); f = next((x for x in pg.frames if x != pg.main_frame), None)
            try:
                if f and f.evaluate("!!window.__PS_TA__&&!!window.__PS_CONV__&&!!window.__PS_SON__&&!!window.__PS_EQ_PLAY__&&!!MI&&GD.steps&&GD.steps.length>0"): break
            except Exception: pass
        pg.wait_for_timeout(1500); f.evaluate("(()=>{ for(const id of ['br-skip','br-go']){ const b=document.getElementById(id); if(b&&b.offsetParent&&!b.hidden){ b.click(); return; } } })()"); pg.wait_for_timeout(800); f.evaluate("(()=>{ const r=document.getElementById('rtprop'); if(r) r.remove(); })()"); return c, pg, f, er
    c, pg, f, er = vol('a320', 'full-fw', 'guide'); E = f.evaluate
    # ---- 1. pas de redite
    for k, n in (('pil', 26), ('bridge', 8), ('crew', 6), ('ga', 7), ('heli', 5), ('raf', 3)):
        r = E("([k,n])=>{ const C=__PS_CONV__, I=C.info(); C.vol={}; const T=[]; for(let i=0;i<n+4;i++){ const d=C.talk(k,I); T.push(d?d.map(l=>l[1]).join(' | '):null); } return T; }", [k, n]); d = [x for x in r if x]
        ok(len(d) >= n and len(set(d)) == len(d) and r[-1] is None, f'{k} : {len(d)} dialogues différents dans un vol, puis le silence (aucune redite)', (len(d), len(set(d)), r[-1]))
    r = E("()=>{ const C=__PS_CONV__, I=C.info(); C.vol={}; const T=[]; for(let i=0;i<40;i++){ const d=C.talk('pax',I); if(d) T.push(C.topic); } return T; }"); ok(len(r) >= 14 and len(set(r)) == len(r), f'passagers : {len(r)} sujets, aucun deux fois dans le vol', r)
    r = E("()=>{ const C=__PS_CONV__, I=C.info(); const a=[],b=[]; C.vol={}; for(let i=0;i<10;i++){ C.talk('pil',I); a.push(C.topic); } C.vol={}; for(let i=0;i<10;i++){ C.talk('pil',I); b.push(C.topic); } return [a,b]; }"); ok(not set(r[0]) & set(r[1]), 'vol suivant : les sujets récents ne reviennent pas en premier', r)
    ok(E("!JSON.stringify(__PS_CONV__.corpus).match(/years/)") and E("()=>{ const C=__PS_CONV__; return C.corpus.pil.every(t=>t.d&&t.d.length>=2); }"), '« … posé à … ? Six mois » retiré : question et réponse toujours accordées')
    # ---- 2. voix entières
    E("(()=>{ SND.unlock&&SND.unlock(); SND.on=true; SND.muted=false; window.__PS_NAR_STOP__&&__PS_NAR_STOP__(); __PS_CONV__.stop('test'); __J.length=0; paused=false; document.querySelector('#ps-prep [data-close]')?.click(); })()"); pg.wait_for_timeout(700)
    L = [[0, 'Cette première réplique est volontairement assez longue pour dépasser l\'ancien minuteur du sous-titre.'], [1, 'La deuxième ne doit commencer que lorsque la première est entièrement dite.'], [0, 'Et voici la troisième.']]
    E("__PS_CONV__.stop('test')"); E("L=>{ __PS_CONV__.stop('test'); __J.length=0; __PS_CONV__.run({where:'Essai',pair:[{n:'A',sex:'f',lab:'A',vol:1},{n:'B',sex:'m',lab:'B',vol:1}],lines:L}); }", L); 
    for _ in range(60):
        pg.wait_for_timeout(500)
        if E("__J.some(x=>x[0]==='debut'&&/^Cette première/.test(x[1]))"): break
    pg.wait_for_timeout(1500); sub = E("document.querySelector('#ps-conv .t').textContent"); E("__PS_EQ_PLAY__('roul')||0"); ok('première' in sub, 'le sous-titre reste celui de la voix', sub)
    for _ in range(70):
        pg.wait_for_timeout(700)
        if not E("__PS_CONV__.busy"): break
    J = E("__J"); E("__PS_CONV__.set(false)"); ok(not [x for x in J if x[0] == 'COUPE'], 'aucune voix coupée, même quand une annonce d\'équipage arrive', [x for x in J if x[0] == 'COUPE'][:3]); dits = [x[1] for x in J if x[0] == 'fin']; ok(all(t[1] in dits for t in L), 'les trois répliques dites en entier', dits)
    ch = [x for x in J if x[0] != 'COUPE']; ok(all(ch[i][0] != ch[i + 1][0] for i in range(len(ch) - 1)), 'jamais deux voix en même temps')
    long = ' '.join(f'Phrase numéro {i} de ce long texte de formation.' for i in range(1, 9)); E("t=>{ speechSynthesis.cancel(); __J.length=0; const u=new SpeechSynthesisUtterance(t); window.__F=0; u.onend=()=>{window.__F++}; u.__cat='peda'; speechSynthesis.speak(u); }", long); 
    for _ in range(90):
        pg.wait_for_timeout(1000)
        if E("__F"): break
    m = E("[__J.filter(x=>x[0]==='fin').map(x=>x[1]),__F]"); ok(len(m[0]) >= 3 and ' '.join(m[0]) == long and m[1] == 1 and max(map(len, m[0])) <= 170, f'long texte dit en {len(m[0])} morceaux, complet, une seule fin signalée', m)
    E("()=>{ __J.length=0; const u=new SpeechSynthesisUtterance('Cette phrase sera arrêtée par une annonce urgente de sécurité.'); speechSynthesis.speak(u); }"); pg.wait_for_timeout(600); E("speechSynthesis.cancel()"); pg.wait_for_timeout(300); ok(E("__J.some(x=>x[0]==='COUPE')&&!speechSynthesis.speaking"), 'arrêt immédiat toujours possible (son coupé, annonce urgente)')
    ok(not er, 'aucune erreur', er[:2]); c.close()
    # ---- 3. panneau de contrôle, mode guidé
    c, pg, f, er = vol('a320', 'full-fw', 'guide', 1280, 760); E = f.evaluate; E("(()=>{ window.__PS_NAR_STOP__&&__PS_NAR_STOP__(); document.querySelector('#ps-prep [data-close]')?.click(); const k=GD.steps.findIndex(s=>/Tour avion/.test(s.t)); goStep(k); setView('walk'); })()"); pg.wait_for_timeout(2500)
    vide = E("()=>{ const o=[]; Object.keys(WALKPTS).forEach(k=>{ const a=ACK; ACK=k; WALKPTS[k].forEach((p,i)=>{ const F=__PS_TA__.fiche(i); if(!F||!F.why||!F.check.length) o.push(k+' '+p[2]); }); ACK=a; }); return o; }"); ok(not vide, 'but et points à contrôler présents pour chaque point de tous les appareils', vide)
    E("(()=>{ GD.seen.add(0); walkBox(0); })()"); pg.wait_for_timeout(1200); t = E("document.getElementById('ps-ta').innerText"); ok(all(x in t.lower() for x in ('but', 'contrôler', 'pause')) and E("document.querySelectorAll('#ps-ta li').length") >= 2, 'panneau : but, points à contrôler, pause', t); pg.screenshot(path=str(OUT / 'visite_guide.png'))
    ok(E("__PS_TA__.ck[0].every(v=>!v)"), 'mode guidé : c\'est l\'élève qui coche'); E("document.querySelector('#ps-ta li input').click()"); pg.wait_for_timeout(400); ok(E("__PS_TA__.ck[0][0]") is True, 'une coche est enregistrée')
    g = lambda: int(E("document.querySelector('#ps-ta .ps-left').textContent").split(':')[1].split('s')[0])   # secondes affichées à l'élève
    E("document.querySelector('[data-ta=pause]').click()"); pg.wait_for_timeout(500); a = g(); pg.wait_for_timeout(4000); z = g(); ok(a == z and 0 < a < 30, f'pause : le compte à rebours s\'arrête ({a} s → {z} s)'); E("document.querySelector('[data-ta=pause]').click()"); pg.wait_for_timeout(6000); ok(g() < z - 1, 'reprise du compte à rebours', (z, g(), E('[__PS_TA__.pause,paused,__PS_TA__.fz,__PS_TA__.err]'))); ok(not er, 'aucune erreur', er[:2]); c.close()
    # ---- 4. mode automatique : visite complète, anomalie et bilan sans intervention
    c, pg, f, er = vol('c172', 'ga-fw' if False else 'full-fw', 'auto', 1280, 760) if False else vol('a320', 'full-fw', 'auto', 1280, 760); E = f.evaluate
    E("(()=>{ window.__PS_NAR_STOP__&&__PS_NAR_STOP__(); __PS_CONV__.set(false); document.querySelector('#ps-prep [data-close]')?.click(); __PS_TA__.hold=4; const k=GD.steps.findIndex(s=>/Tour avion/.test(s.t)); goStep(k); AUTO.on=true; AUTO.stage='act'; AUTO.paused=false; paused=false; setView('walk'); window.__K=k; window.__V=[]; window.__iv=setInterval(()=>{ const T=__PS_TA__; if(T.cur>=0&&__V[__V.length-1]!==T.cur) __V.push(T.cur); /* marche accélérée : l'essai ne mesure pas la marche */ for(let i=0;i<40;i++){ autoWalk(0.1); walkCheck(); } walkCheck&&walkCheck(); },300); })()")
    for i in range(160):
        pg.wait_for_timeout(1500)
        if i == 4: pg.screenshot(path=str(OUT / 'visite_auto.png'))
        if E("!!__PS_TA__.bilan"): break
    r = E("({v:__V,n:WALKPTS[ACK].length,b:__PS_TA__.bilan&&__PS_TA__.bilan.rows.map(r=>r.ck),ano:(window.ANO_LOG||[]).length,att:!!(GD.ano&&!GD.ano.done),err:__PS_TA__.err})"); ok(r['v'] == list(range(r['n'])) and r['b'] and all(x and x.split('/')[0] == x.split('/')[1] for x in r['b']), f"auto : {r['n']} points contrôlés et cochés seuls, bilan validé seul", r); ok(not r['att'], f"auto : anomalie tirée au sort décidée seule ({r['ano']})", r)
    for _ in range(30):
        pg.wait_for_timeout(1000)
        if E("GD.i>__K"): break
    ok(E("GD.i>__K") and E("!document.getElementById('ps-bilan')"), 'auto : passage seul à l\'étape suivante, aucune fenêtre à refermer', E("[GD.i,__K,GD.steps[GD.i].t]")); ok(not er, 'aucune erreur', er[:2]); b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
