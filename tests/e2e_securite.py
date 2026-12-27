"""Sécurité de l'affichage (audit CodeQL, PR 5, 27/12/2026) : contenus légitimes conservés, injections neutralisées, pont typé.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_securite.py [contenus|attaques|pont|moteur]"""
import json, os, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; U = os.environ.get('FRONT_URL', 'http://localhost:8766/'); Q = sys.argv[1:] or ['contenus', 'attaques', 'pont', 'moteur']; ok = ko = 0
def t(c, n, d=''):
    global ok, ko; ok += bool(c); ko += not c; print('OK    ' if c else 'ÉCHEC', n, '' if c else str(d)[:700], flush=True)
JS = subprocess.run(['node', '-e', "require('esbuild').build({stdin:{contents:\"import * as s from './src/securite';import * as l from './src/liens';window.SEC={...s,...l}\",resolveDir:'.',loader:'ts'},bundle:true,write:false,format:'iife'}).then(r=>process.stdout.write(r.outputFiles[0].text))"], cwd=R / 'frontend', capture_output=True, text=True, check=True).stdout
D = R / 'data'; lire = lambda f: json.loads((D / f).read_text(encoding='utf-8'))
CMP = """([L,svg])=>{const perdu={};let n=0;const S='http://www.w3.org/2000/svg';
 const inv=h=>{const d=new DOMParser().parseFromString(svg?`<svg xmlns="${S}">${h}</svg>`:h,'text/html'),m={};d.body.querySelectorAll('*').forEach(e=>{const k=e.localName;m[k]=(m[k]||0)+1;for(const a of e.attributes){const q=k+'@'+a.name;m[q]=(m[q]||0)+1}});m['#']=d.body.textContent.replace(/\\s+/g,' ').trim();return m};
 for(const h of L){const a=inv(h),b=inv(svg?SEC.svgPropre(h).__html:SEC.propre(h));n++;for(const k in a)if(a[k]!==b[k]&&!(k==='#'&&a[k]===b[k]))(perdu[k]=perdu[k]||[]).push(k==='#'?[a[k].length,b[k]?b[k].length:0]:(a[k]-(b[k]||0)))}
 return [n,Object.fromEntries(Object.entries(perdu).map(([k,v])=>[k,typeof v[0]==='number'?v.reduce((x,y)=>x+y,0):v.slice(0,3)]))]}"""
ATT = ['<script>window.__PWN=1</script>', '<script >window.__PWN=1</script >', '<scr<script>ipt>window.__PWN=1</scr</script>ipt>', '<img src=x onerror="window.__PWN=1">', '<svg onload="window.__PWN=1"><circle r="5"/></svg>', '<svg><script>window.__PWN=1</script></svg>',
  '<a href="javascript:window.__PWN=1">x</a>', '<a href="JaVa\tScRiPt:window.__PWN=1">x</a>', '<a href=" javascript:window.__PWN=1">x</a>', '<a href="data:text/html,<script>parent.__PWN=1</script>">x</a>', '<svg><a xlink:href="javascript:window.__PWN=1"><text>x</text></a></svg>', '<iframe srcdoc="<script>parent.__PWN=1</script>"></iframe>',
  '<math><mtext><table><mglyph><style><!--</style><img title="--&gt;&lt;img src=1 onerror=window.__PWN=1&gt;">', '<details open ontoggle="window.__PWN=1"><summary>x</summary></details>', '<form action="javascript:window.__PWN=1"><button formaction="javascript:window.__PWN=1">x</button></form>', '<base href="https://exemple.invalid/">', '<meta http-equiv="refresh" content="0;url=javascript:window.__PWN=1">', '<object data="javascript:window.__PWN=1"></object>', '<svg><animate onbegin="window.__PWN=1" attributeName="x" dur="1s"/></svg>', '<svg><set attributeName="href" to="javascript:window.__PWN=1"/></svg>']
P = '"><img src=x onerror="top.__PWN=(top.__PWN||0)+1;window.__PWN=1">'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def page(w=1000, h=800, init=''):
        c = b.new_context(viewport={'width': w, 'height': h}, locale='fr-FR'); c.add_init_script('window.__PT_DEMO__=true;' + init); g = c.new_page(); g.set_default_timeout(60000); return c, g
    if 'contenus' in Q or 'attaques' in Q:
        c, g = page(); g.goto(U + 'vendor/three/LICENSE.txt'); g.goto('about:blank'); g.set_content('<div id=z></div>'); g.add_script_tag(content=JS)
    if 'contenus' in Q:
        mods = [m for f in ('academy-0', 'academy', 'academy-2', 'academy-3', 'academy-4', 'academy-5') for q in lire(f + '.json') for m in q['mods']]
        for n, L, svg in (('cartes et fiches des documents', [h for v in lire('parcours-doc-cartes.json').values() for h in v], False), ('modules de l\'académie', [m['h'] for m in mods], False), ('explications des exercices', [q['why'] for m in mods for q in (m.get('quiz') or []) if q.get('why')], False),
                          ('documentation du projet', [(R / 'backend/content/developpeur/realisation.html').read_text(encoding='utf-8')], False), ('dessins des ateliers (SVG)', [json.loads(f.read_text(encoding='utf-8'))['svg'] for f in sorted(D.glob('atelier-*.json'))], True)):
            r = g.evaluate(CMP, [L, svg]); reste = {k: v for k, v in r[1].items() if k not in ('img@onerror', 'a@rel')}; t(not reste, f'{n} : {r[0]} contenus, rien de perdu', reste)
    if 'attaques' in Q:
        r = g.evaluate("async L=>{const o=[];for(const h of L){for(const f of ['propre','svgPropre']){window.__PWN=0;const s=f==='propre'?SEC.propre(h):SEC.svgPropre(h).__html;const z=document.getElementById('z');if(f==='propre')z.innerHTML=s;else z.innerHTML='<svg>'+s+'</svg>';z.querySelectorAll('a,button').forEach(e=>{try{e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}catch(x){}});await new Promise(q=>setTimeout(q,60));const mal=[...z.querySelectorAll('*')].some(e=>/^(script|iframe|object|embed|base|meta|form)$/i.test(e.localName)||[...e.attributes].some(a=>/^on/i.test(a.name)||/^\\s*(javascript|data:text)/i.test(a.value)));if(window.__PWN||mal)o.push([f,h,s])}}return o}", ATT)
        t(not r, f'{len(ATT)} injections, en HTML et en SVG : aucune ne s\'exécute, aucune trace', r)
        r = g.evaluate("()=>{const N=['javascript:alert(1)',' javascript:alert(1)','java\\nscript:alert(1)','JAVASCRIPT:alert(1)','\\u0001javascript:alert(1)','data:text/html,x','vbscript:x','blob:x','file:///etc/passwd','//exemple.invalid/x','\\\\\\\\exemple.invalid','ftp://x','',null,{}],O=['#/cours/p1/avion','#haut','https://www.faa.gov/x?a=1&b=2','mailto:a@b.fr','media/entree.mp4'];return [N.filter(SEC.lienPermis),O.filter(x=>!SEC.lienPermis(x)),SEC.pageSure('javascript:alert(1)'),SEC.pageSure('#/cours/\"onclick=x'),SEC.pageSure('#/cours/meteo/m01')]}")
        t(r == [[], [], '#/', '#/', '#/cours/meteo/m01'], 'liens : protocoles refusés, pages du site acceptées', r); c.close()
        # stockage falsifié : l'appareil, le parcours et les liens gardés ne passent que s'ils sont connus
        c, g = page(init="try{localStorage.setItem('cs-plan-choix',JSON.stringify({ac:'constructor',mi:'\"><img src=x onerror=__PWN=1>'}));localStorage.setItem('cs-marques',JSON.stringify({x:{v:0,t:'<img src=x onerror=__PWN=1>',g:'G',h:'javascript:window.__PWN=1',date:'2026-12-27'}}))}catch(e){}"); er = []; g.on('pageerror', lambda e: er.append(str(e)[:150]))
        g.goto(U + '#/cours/plan'); g.wait_for_selector('.pv-choix select'); r = g.evaluate("()=>[document.querySelector('.pv-choix select').value,[...document.querySelectorAll('.pv a')].map(a=>a.getAttribute('href')).filter(h=>!/^#\\//.test(h)),window.__PWN]"); t(r == ['a320', [], None] and not er, 'plan de vol : choix falsifié ignoré, tous les liens mènent à une page du site', [r, er])
        g.goto(U + '#/cours/notions'); g.wait_for_selector('.notions'); r = g.evaluate("()=>[[...document.querySelectorAll('.notions a')].map(a=>a.getAttribute('href')).filter(h=>!/^#\\//.test(h)),window.__PWN]"); t(r == [[], None] and not er, 'notions à revoir : lien falsifié remplacé', [r, er]); c.close()
    def moteur(g, h):
        g.goto(U + h)
        for _ in range(150):
            g.wait_for_timeout(700); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f.evaluate("()=>!!window.__PS_PONT__&&!!(window.BR&&BR.launchMode)"): return f
            except Exception: pass
        raise SystemExit('moteur non prêt')
    if 'pont' in Q:
        c, g = page(); ext = []; g.on('request', lambda r: ext.append(r.url) if r.resource_type == 'script' and not r.url.startswith((U, 'blob:', 'data:')) else None); f = moteur(g, '#/simulateur'); r = f.evaluate("""()=>{const B=__PS_PONT__,refus=x=>{try{x();return false}catch(e){return true}},M="a320'];alert(1);//";window.__PWN=0;return {fige:Object.isFrozen(B),
          connait:Object.keys(AC).filter(k=>!B.connait(k)),inconnu:['constructor','__proto__','toString',M,'',null,{},'A320'].filter(k=>B.connait(k)),lancer:[refus(()=>B.lancer('a320',M,'guide')),refus(()=>B.lancer(M,'full-fw','guide')),refus(()=>B.lancer('a320','full-fw','x')),refus(()=>B.lancer('a320','constructor','guide'))],
          action:[refus(()=>B.action('x')),refus(()=>B.action('constructor'))],etape:refus(()=>B.allerEtape('1);alert(1)',false)),cherche:B.chercherEtape('a320','demarrage')}}""")
        t(r == {'fige': True, 'connait': [], 'inconnu': [], 'lancer': [True] * 4, 'action': [True] * 2, 'etape': True, 'cherche': -2}, 'pont : appareils connus acceptés, toute autre valeur refusée', r)
        t(not ext, 'simulateur : aucun script chargé depuis un autre serveur', ext); c.close()
    if 'moteur' in Q:
        # code glissé dans tout ce que l'élève peut écrire ou garder : profil, équipage, passagers, notes, notions, carnet, METAR collé, réponse radio
        X = 'ZQX"><img src=x onerror=window.__PWN=1><b id=pwn>'; Y = "ZQX</textarea><img src=x onerror=window.__PWN=1>"
        eq = dict(vol=X, imm=X, cdb=X, opl=X, meca=X, cc=X, pnc2=X, pnc3=X, pnc4=X, pax=3, paxl=f'{Y} · 1A\n{X} · 1B')
        met = [f'METAR {k} 010000Z 24010KT 9999 FEW030 10/05 Q1013 {X}' for k in ('LFPG', 'KJFK')]
        cle = {'cs-compris': {f'{m}@a320': {'n': X, 'etapes': {str(i): {'v': 0, 't': X, 'ph': X, 'date': X} for i in range(3)}} for m in ('full-fw', 'jfk-yqx')}, 'ps-pref-profil': {'nom': X, 'avatar': 'm', 'role': 'cdb', 'niveau': 'debut', 'photo': 'data:image/png;base64,' + X}, 'sa-crew': eq, 'sa-crew-a320': eq, 'sim-metar': met,
               'pt-exam-notes': X, 'pt-acad': {'notes': X, 'n': X}, 'ps-suite-a320': {'t': 1, 'suite': [X], 'base': [X], 'nom': X, 'normal': False}, 'ps-carnet': [{'d': '2026-12-27T10:00:00Z', 'mi': X, 'n': X, 'ac': X, 'h': 1, 'note': 12, 'why': [X]}]}
        c, g = page(init='try{const D=' + json.dumps(cle) + ';for(const k in D)localStorage.setItem(k,JSON.stringify(D[k]))}catch(e){}'); er = []; g.on('pageerror', lambda e: er.append(str(e)[:160]))
        if os.environ.get('LEGACY'): c.route('**/legacy/plane-trajectories.html', lambda r: r.fulfill(path=os.environ['LEGACY'], content_type='text/html'))      # contre-épreuve sur un ancien moteur
        f = moteur(g, '#/simulateur/go:a320:full-fw:guide'); g.wait_for_timeout(9000)
        r = f.evaluate("""async X=>{const w=t=>new Promise(r=>setTimeout(r,t)),vu={},err={},mal=()=>!!window.__PWN||!!document.querySelector('#pwn,img[src="x"]');renderer.render=()=>{};
          const e=async(n,h)=>{try{await h()}catch(x){err[n]=String(x).slice(0,60)}await w(350);const T=[...document.querySelectorAll('body *')].filter(q=>q.children.length===0&&/ZQX/.test(q.textContent)&&!/^(SCRIPT|STYLE)$/.test(q.tagName)&&q.offsetParent!==null).length+[...document.querySelectorAll('input,textarea')].filter(q=>/ZQX/.test(q.value)&&q.offsetParent!==null).length;vu[n]=mal()?'EXÉCUTÉ':T;window.__PWN=0;document.querySelectorAll('#pwn,img[src="x"]').forEach(q=>q.remove())};
          await e('départ',()=>{});for(const k of DOCS.list())await e('document '+k,()=>DOCS.open(k));document.getElementById('docv')&&(document.getElementById('docv').hidden=true);
          await e('radio',()=>{atcOpen(true);atcReadback(X);atcLog('PIL',null,X,X);atcRender(true)});await e('compréhension',()=>{const b=document.querySelector('#guide [data-cpr]');b.click()});await e('compréhension, étape',()=>0);
          await e('salle de préparation',()=>__PS_PREP_OPEN__());await e('académie',()=>ACAD.open());await e('introduction',()=>__PS_INTROV__&&__PS_INTROV__.ouvrir&&__PS_INTROV__.ouvrir());
          await e('feuille équipage',async()=>{SYSAT.open('a320');await w(600);SYSAT.tourStart('vol','auto')});await e('plan des sièges',()=>document.querySelector('#sacrew [data-seat]').click());await e('équipage validé',()=>{const s=document.getElementById('seatmap');if(s)s.remove();document.querySelector('#sacrew [data-ok]').click()});
          for(const t of ['carnet','récapitulatif','après le vol','passagers'])await e(t,()=>{const b=[...document.querySelectorAll('button')].filter(q=>q.textContent.toLowerCase().includes(t));if(!b.length)throw 'absent';b[0].click()});return [vu,err]}""", X)
        mal = [k for k, v in r[0].items() if v == 'EXÉCUTÉ']; vu = [k for k, v in r[0].items() if v and v != 'EXÉCUTÉ']; t(not mal, f'moteur : code écrit par l\'élève jamais exécuté ({len(r[0])} écrans)', mal)
        t(len(vu) >= 6 and any('équipage' in k for k in vu), f'contre-épreuve : le texte piégé est bien affiché, en clair, sur {len(vu)} écrans', [vu, r[1]]); print('  affiché :', ', '.join(vu)[:400]); print('  non ouverts :', r[1]); print('  erreurs de page :', er[:3]); c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
