"""En-tête du 01/01/2027 : ordre du menu, logo, haut-parleur (rouge barré / vert), drapeaux à l'horizontale, L'Équipe. PC, tablette, téléphone ; sombre et clair.
Servir frontend/dist sur le port 8766 (ou FRONT_URL), puis : python3 tests/e2e_entete.py [dossier de captures]"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; n = [0, 0]
ORDRE = ['Entrée', "L'Équipe", 'Cours', 'Simulateur', 'Contact']
def ok(c, m, d=''): n[0 if c else 1] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
ROUGE = "()=>{const [r,g]=getComputedStyle(document.querySelector('.son-site')).color.match(/\\d+/g).map(Number);return r>g*1.5?'rouge':g>r*1.5?'vert':'?'}"
CHEV = """()=>{const v=[...document.querySelectorAll('header.top > *, header.top nav a, .top-outils > *, .lang-toggle .lang-cur')].filter(e=>e.offsetParent!==null||e.className==='lang-cur').map(e=>[e.className||e.textContent,e.getBoundingClientRect()]),o=[];
 for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){const a=v[i][1],b=v[j][1];if(!a.width||!b.width)continue;const ci=(x,y)=>x.left<=y.left+1&&x.right>=y.right-1;if(ci(a,b)||ci(b,a))continue;if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)o.push(v[i][0]+' / '+v[j][0])}return o}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h, tag in ((1440, 900, 'pc'), (1280, 800, 'portable'), (820, 1180, 'tablette'), (390, 844, 'tel'), (360, 740, 'petit')):
        for ui in ('sombre', 'clair'):
            tel = w < 761; c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=tel, has_touch=tel); c.add_init_script(f"window.__PT_DEMO__=true;try{{localStorage.getItem('cs-ui')||localStorage.setItem('cs-ui','{ui}')}}catch(e){{}}")
            c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css')); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); q = f'{tag} {ui}'
            cap = lambda k: OUT and (OUT.mkdir(parents=True, exist_ok=True), g.screenshot(path=str(OUT / f'entete_{tag}_{ui}_{k}.png')))
            g.goto(URL + '#/'); g.wait_for_selector('.intro-video video'); g.wait_for_timeout(700)
            nav = [a.strip() for a in g.locator('#nav-main > a').all_text_contents()]; ok(nav[:5] == ORDRE and len(nav) == 6, f'{q} : menu dans l\'ordre', nav)
            ok(g.locator('.brand svg.logo').is_visible(), f'{q} : logo visible'); ok(not g.evaluate(CHEV), f'{q} : rien ne se chevauche dans l\'en-tête', g.evaluate(CHEV)); ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{q} : rien ne dépasse à droite')
            if not tel: m = g.evaluate("()=>{const t=document.querySelector('.top-outils').getBoundingClientRect(),d=document.querySelector('.lang-cur').getBoundingClientRect(),y=[...document.querySelectorAll('#nav-main > a')].map(a=>Math.round(a.getBoundingClientRect().top));return [d.left-t.right,Math.abs((t.top+t.bottom)/2-(d.top+d.bottom)/2),new Set(y).size]}"); ok(0 <= m[0] < 40 and m[1] < 6 and m[2] == 1, f'{q} : outils à droite, alignés avec le drapeau, menu sur une ligne', m)
            s = g.locator('.son-site'); muet = lambda: g.evaluate("document.querySelector('.intro-video video').muted")
            ok(s.count() == 1 and s.is_visible() and s.inner_text() == '' and g.evaluate(ROUGE) == 'rouge' and muet(), f'{q} : haut-parleur unique, sans mot, rouge, aucun son', g.evaluate(ROUGE)); cap('1_depart')
            s.click(); g.wait_for_timeout(250); ok(g.evaluate(ROUGE) == 'vert' and not muet() and s.get_attribute('aria-pressed') == 'true', f'{q} : un clic, vert et son', (g.evaluate(ROUGE), muet())); cap('2_son')
            s.click(); ok(g.evaluate(ROUGE) == 'rouge' and muet(), f'{q} : deuxième clic, rouge et coupé'); s.click(); g.reload(); g.wait_for_selector('.intro-video video'); g.wait_for_timeout(400); ok(g.evaluate(ROUGE) == 'rouge' and muet(), f'{q} : rechargement, silence de nouveau')
            g.locator('.lang-cur').click(); r = g.evaluate("()=>[...document.querySelectorAll('.lang-list button')].map(e=>{const a=e.getBoundingClientRect();return [a.left,a.top,a.right,a.width,a.height]})")
            ok(len(r) >= 6 and max(x[1] for x in r) - min(x[1] for x in r) < 2 and min(x[0] for x in r) >= 0 and max(x[2] for x in r) <= w and all(abs(x[3] - x[4]) < 1 for x in r), f'{q} : {len(r)} drapeaux ronds sur une ligne, entiers', r); cap('3_drapeaux')
            g.locator('.lang-list button[lang=en]').click(); g.wait_for_timeout(300); ok(g.evaluate("localStorage.getItem('cs-lang')") == 'en' and not g.locator('.lang-list').count(), f'{q} : langue choisie, liste refermée'); g.evaluate("localStorage.setItem('cs-lang','fr')"); g.reload(); g.wait_for_timeout(400)
            if tel: g.locator('.nav-burger').click(); g.wait_for_timeout(300); cap('4_menu')
            g.locator('#nav-main > a', has_text="L'Équipe").click(); g.wait_for_selector('.eq h1'); ok('arrive bientôt' in g.inner_text('.eq') and g.locator('.brand svg.logo').is_visible(), f'{q} : page L\'Équipe ouverte, aucun membre inventé'); ok(not g.evaluate(CHEV), f'{q} : rien ne se chevauche avec le bouton Retour', g.evaluate(CHEV)); cap('5_equipe'); ok(not er, f'{q} : aucune erreur', er); c.close()
    b.close()
print(f'{n[0]}/{sum(n)} vérifications'); sys.exit(1 if n[1] else 0)
