"""Lisibilité de tous les textes du site : contraste mesuré, page par page, en sombre (thèmes 1, 2 et 3) et en clair (demande de l'auteur, 27/12/2026 08:35).
Règle : au moins 4,5 pour 1 entre chaque texte et son fond (WCAG AA), titres en dégradé compris. Une surface claire en mode sombre, ou sombre en mode clair, est aussi signalée (boutons, onglets actifs et programmes exceptés).
Usage : python3 tools/visual_qa/contraste.py [http://localhost:8766/] [--modes sombre,sombre2,clair] [--pages 200] [--sortie fichier.json]
Les pages sont trouvées en suivant les liens, deux exemples par famille d'adresses. Le fond est lu sur une image de la page où les textes sont cachés : dégradés, liserés et transparences sont donc réels, pas supposés.
Les dessins SVG, les photos et la 3D ne sont pas mesurés."""
import argparse, collections, io, json, re, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
A = argparse.ArgumentParser(); A.add_argument('url', nargs='?', default='http://localhost:8766/'); A.add_argument('--modes', default='sombre,sombre2,sombre3,clair'); A.add_argument('--pages', type=int, default=220); A.add_argument('--sortie'); A.add_argument('--seules', default=''); A = A.parse_args()
PREF = {'sombre': "localStorage.setItem('cs-ui','sombre');localStorage.setItem('cs-design','1')", 'sombre2': "localStorage.setItem('cs-ui','sombre');localStorage.setItem('cs-design','2')", 'sombre3': "localStorage.setItem('cs-ui','sombre');localStorage.setItem('cs-design','3')", 'clair': "localStorage.setItem('cs-ui','clair');localStorage.setItem('cs-design','1')", 'clair2': "localStorage.setItem('cs-ui','clair');localStorage.setItem('cs-design','2')"}
DEPART = ['', 'cours', 'demo', 'contact', 'connexion', 'inscription', 'profil', 'parcours', 'missions', 'aeroports', 'trafic', 'accueil', 'appareils', 'admin', 'admin/documentation', 'cours/pdf', 'cours/notes', 'cours/glossaire', 'cours/annexes', 'cours/entrainement', 'cours/preparation', 'cours/labo', 'cours/notions', 'cours/medical', 'cours/anatomie', 'cours/extreme', 'cours/geologie', 'cours/physique', 'cours/maths', 'cours/documents', 'cours/calculs', 'cours/histoire', 'cours/histoire/fiche', 'cours/ateliers/a320/moteurs', 'cours/volume/preparatoire', 'cours/officier', 'cours/p5-maths/m5-ev', 'cours/p5-info/m5-bdd'] + ['cours/aeronef/s76/' + m for m in ('vues', 'equipements', 'inverse', 'cabine', 'coupes', 'structures', 'ordre')]
MESURE = r"""()=>{ const P=s=>{const m=(s||'').match(/rgba?\(([^)]+)\)/);if(!m)return null;const a=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return [a[0],a[1],a[2],a[3]===undefined?1:a[3]]};
 const sur=(h,b)=>[0,1,2].map(i=>h[i]*h[3]+b[i]*(1-h[3])).concat(1), L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])}, K=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const stops=s=>(s.match(/rgba?\([^)]+\)/g)||[]).map(P);
 const racine=()=>{const h=getComputedStyle(document.documentElement),b=getComputedStyle(document.body);let c=P(b.backgroundColor);if(!c||c[3]<.5)c=P(h.backgroundColor);if(!c||c[3]<.5){const t=stops(b.backgroundImage+h.backgroundImage).filter(q=>q[3]>.9);c=t[0]||(document.documentElement.dataset.ui==='clair'?[255,255,255,1]:[11,13,16,1])}return c};
 /* fonds possibles sous un élément : couleurs pleines et bornes des dégradés, transparences composées */
 const fonds=e=>{const pile=[];for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const s=getComputedStyle(x),clip=(s.webkitBackgroundClip||s.backgroundClip)==='text',im=s.backgroundImage;if(!clip&&im!=='none'){if(/url\(/.test(im)&&!/data:image\/svg/.test(im))return null;const t=stops(im);if(t.length)pile.push(t)}const c=P(s.backgroundColor);if(!clip&&c&&c[3]>0){pile.push([c]);if(c[3]>.98&&(im==='none'||clip))break}}
  let F=[racine()];for(const couche of pile.reverse()){const N=[];for(const b of F)for(const c of couche)N.push(sur(c,b));F=N.slice(0,24)}return F};
 const R=[],vus=new Map(),W=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=W.nextNode()){const t=n.textContent.trim();if(t.length<1||!/[\p{L}\p{N}]/u.test(t))continue;const e=n.parentElement;if(!e||e.closest('svg,script,style,noscript,option,.sch,canvas,.textLayer'))continue;const s=getComputedStyle(e);if(s.visibility!=='visible'||+s.opacity<.05)continue;const g=document.createRange();g.selectNodeContents(n);const r=g.getBoundingClientRect();if(r.width<2||r.height<2)continue;if(e.closest('[aria-hidden=true]')&&t.length<3)continue;
  let op=1;for(let x=e;x;x=x.parentElement)op*=+getComputedStyle(x).opacity;const F=fonds(e);if(!F)continue;let T;const ff=s.webkitTextFillColor&&P(s.webkitTextFillColor);let c=ff||P(s.color);if(!c)continue;if(c[3]<.1){let x=e;while(x&&(getComputedStyle(x).webkitBackgroundClip||'')!=='text')x=x.parentElement;T=x?stops(getComputedStyle(x).backgroundImage):[];if(!T.length)continue}else T=[c];
  const T2=T.map(q=>[q[0],q[1],q[2],q[3]*op]);let k=99;for(const f of F)for(const p of T2)k=Math.min(k,K(sur(p,f),f));
  const sel=(e.closest(':disabled,[aria-disabled=true]')?'(inactif) ':'')+e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'')+' < '+(()=>{let x=e.parentElement;while(x&&!x.className)x=x.parentElement;return x?x.tagName.toLowerCase()+'.'+String(x.className.baseVal??x.className).trim().split(/\s+/).slice(0,2).join('.'):''})();
  const CL=document.documentElement.dataset.ui==='clair',clair=F.some(f=>CL?L(f)<.12:L(f)>.45)&&r.width*r.height>400&&!e.closest('button,.btn,.pc-b,.pv-sim,.ae-suite,[aria-current],[aria-pressed=true],pre');if(k<4.7||clair){const cle=sel+(k<4.5)+clair;if((vus.get(cle)||0)>=3)continue;vus.set(cle,(vus.get(cle)||0)+1);const q=(getComputedStyle(e).display==='inline'?[...g.getClientRects()].sort((a,b)=>b.width-a.width)[0]:r)||r;R.push([+k.toFixed(2),sel,t.slice(0,40),clair,T2,F[0].slice(0,3).map(Math.round).join(),[q.left,q.top+scrollY,q.right,q.bottom+scrollY]])}}
 return {R,liens:[...document.querySelectorAll('a[href^="#/"]')].map(a=>a.getAttribute('href').slice(2))} }"""
CACHE = "(()=>{for(const e of document.querySelectorAll('*'))if((getComputedStyle(e).webkitBackgroundClip||'')==='text')e.style.setProperty('background-image','none','important');const s=document.createElement('style');s.textContent='*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important;transition:none!important;animation:none!important}';document.head.append(s)})()"
lum = lambda c: float(np.dot(np.where((v := np.asarray(c, float) / 255) <= .03928, v / 12.92, ((v + .055) / 1.055) ** 2.4), [.2126, .7152, .0722]))
rap = lambda a, b: (max(lum(a), lum(b)) + .05) / (min(lum(a), lum(b)) + .05)
def reel(g, R, CLAIR=False):
    """Fond réellement affiché derrière chaque texte suspect (médiane et extrêmes de la zone)."""
    if not R: return []
    g.evaluate(CACHE); g.wait_for_timeout(120); im = np.asarray(Image.open(io.BytesIO(g.screenshot(full_page=True, animations='disabled'))).convert('RGB')); out = []
    for k, s, t, cl, T, fo, (x0, y0, x1, y1) in R:
        z = im[max(0, int(y0)):int(y1) + 1, max(0, int(x0)):int(x1) + 1]
        if z.size < 30: continue   # hors de l'image (défilement interne)
        z = z.reshape(-1, 3); z = z[np.argsort(z.sum(1))]; F = [z[int(len(z) * q)] for q in (.1, .5, .9)]
        k = min(rap([T_[i] * T_[3] + f[i] * (1 - T_[3]) for i in range(3)], f) for f in F for T_ in T); cl = cl and (lum(F[1]) < .12 if CLAIR else lum(F[1]) > .45)
        if k < 4.5 or cl: out.append([round(k, 2), s, t, bool(cl), ','.join(str(round(v)) for v in T[0][:3]), ','.join(map(str, F[1]))])
    return out
fam = lambda r: re.sub(r'\d+', 'N', '/'.join(r.split('/')[:2]) + ('/*' if r.count('/') > 1 else ''))
tot = {}
with sync_playwright() as p:
    b = p.chromium.launch(); pages = None
    for mode in A.modes.split(','):
        c = b.new_context(viewport={'width': 412, 'height': 900}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('cs-pro-seen','1');localStorage.setItem('sim-intro','1');" + PREF[mode] + "}catch(e){}"); g = c.new_page(); erreurs = {}
        file = list(pages or (A.seules.split(',') if A.seules else DEPART)); suivre = pages is None and not A.seules; vus, nb = set(), collections.Counter(); D = {}
        while file and len(vus) < A.pages:
            r = file.pop(0)
            if r in vus or r.startswith(('simulateur', 'imprimer')): continue
            vus.add(r)
            try:
                g.goto('about:blank'); g.goto(A.url + '#/' + r); g.wait_for_timeout(700)
                try: g.wait_for_function("!/^(Chargement|…)/.test((document.querySelector('.page,.pc,.wp-page')||{innerText:'Chargement'}).innerText.trim())", timeout=6000)
                except Exception: pass
                g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); g.wait_for_timeout(250); m = g.evaluate(MESURE); m['R'] = reel(g, m['R'], mode.startswith('clair'))
            except Exception as e: D[r] = [[0, 'PAGE', str(e)[:120], False, '', '']]; continue
            for l in m['liens'] if suivre else []:
                l = l.split('?')[0]
                if l not in vus and l not in file and nb[fam(l)] < 2: nb[fam(l)] += 1; file.append(l)
            pb = [x for x in m['R'] if (x[0] < 4.5 and '(inactif)' not in x[1]) or x[3]]
            if pb: D[r] = pb
        if pages is None: pages = sorted(vus)
        tot[mode] = D; S = collections.defaultdict(lambda: [99, 0, '', '', '', False])
        for r, L in D.items():
            for k, s, t, cl, co, fo in L:
                q = S[s]; q[1] += 1; q[5] |= cl
                if k < q[0]: q[0], q[2], q[3], q[4] = k, f'{r} « {t} »', co, fo
        faibles = {s: q for s, q in S.items() if q[0] < 4.5}; clairs = {s: q for s, q in S.items() if q[5]}
        print(f'== {mode} : {len(vus)} pages, {len(faibles)} sortes de textes peu lisibles, {len(clairs)} sortes de textes sur un fond du mauvais mode', flush=True)
        for s, q in sorted(S.items(), key=lambda x: x[1][0])[:90]: print(f'  {q[0]:5} ×{q[1]:3} {"FOND " if q[5] else ""}{s}  [{q[3]} sur {q[4]}]  {q[2]}')
        c.close()
    b.close()
if A.sortie: json.dump(tot, open(A.sortie, 'w'), ensure_ascii=False, indent=1)
sys.exit(1 if any(tot.values()) else 0)
