"""Bloc COURS dans un navigateur : première visite, blocs, notions, schémas, 7 langues, voix, notes, progression, exercices, PDF, mobile.
Servir frontend/dist sur le port 8766 (ou FRONT_URL), puis : python3 tests/e2e_cours_pro.py"""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = pathlib.Path(__file__).parent / 'out'; OUT.mkdir(exist_ok=True)
N = [0, 0]
def ok(c, m, d=''):
    N[c and True or False] += 1; print(('OK   ' if c else 'ÉCHEC'), m, '' if c else d)
def va(pg, h, t=500): pg.evaluate('h=>{location.hash=h}', h); pg.wait_for_timeout(t)
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1440, 'height': 900}); pg = cx.new_page(); E = []
    pg.on('pageerror', lambda e: E.append(str(e)[:200]))
    cx.add_init_script("window.__PT_DEMO__=true; window.__dit=[]; window.SpeechSynthesisUtterance=function(t){ this.text=t; }; if(window.speechSynthesis){ speechSynthesis.getVoices=()=>['fr-FR','en-GB','ja-JP','ar-SA'].map(l=>({lang:l,name:l})); speechSynthesis.speak=u=>{ __dit.push([u.lang,u.text]); setTimeout(()=>u.onend&&u.onend(),5); }; }")
    pg.goto(URL + '#/cours'); pg.wait_for_timeout(900)
    ok(pg.url.endswith('#/cours') and pg.locator('.pc-home').count() == 1, 'première visite : COURS ouvre son accueil (ordre validé le 27/12/2026)', pg.url)
    va(pg, '#/cours/preparatoire/p-aeronef', 900)   # une première lecture, pour vérifier ensuite sa reprise
    va(pg, '#/cours', 1200); ok(pg.locator('.pc-home .pc-k').count() >= 9, 'ensuite : accueil du bloc COURS'); ok('P01' in pg.inner_text('.pc-home .pc-b'), 'reprise de la lecture proposée')
    ok(pg.locator('.pc-phn b').all_inner_texts() == ['Au parking', 'Au roulage', 'Au décollage', 'En montée', 'En croisière', 'À portée de main'], 'phases du parking à la croisière'); ok([x.split('\n')[-1].strip() for x in pg.locator('.pc-rub>h2 .pc-num').all_inner_texts()] == [str(i) for i in range(1, 20)], 'dix-neuf parties numérotées'); ok(pg.locator('[data-partie]').count() == 24, 'les 24 parties des cours 0 à III, du vol de A à Z et de la préparation supérieure', pg.locator('[data-partie]').count()); ok(pg.locator('[data-partie]').evaluate_all("L=>L.map(x=>x.dataset.partie).filter(x=>/^p\\d$/.test(x)&&x!=='p0').join()") == 'p3,p4,p1,p2,p5,p6,p7,p9,p8', 'Cours I : brevet et reconversion en tête')
    pg.screenshot(path=str(OUT / 'cours_accueil.png'))
    va(pg, '#/cours/meteo/m03', 900); g = pg.locator('.gl', has_text='point de rosée').first; ok(g.count() == 1, 'notion soulignée dans le texte')
    g.scroll_into_view_if_needed(); y = pg.evaluate('scrollY'); g.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    ok(pg.locator('.glb').is_visible() and 'Température à laquelle' in pg.inner_text('.glb'), 'clavier : la boîte s\'ouvre avec la définition'); bt = pg.locator('.gla button').all_inner_texts()
    ok(all(x in [t.lower() for t in bt] for x in ('approfondir', 'voir dans le glossaire', 'ajouter une note', 'écouter', 'copier la définition')), 'boîte : approfondir, glossaire, note, écouter, copier', bt)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150); ok(pg.locator('.glb').count() == 0 and pg.evaluate("document.activeElement.classList.contains('gl')") and abs(pg.evaluate('scrollY') - y) < 3, 'Échap : fermée, focus et position de lecture rendus')
    g.click(); pg.get_by_role('button', name='Ajouter une note').first.click(); pg.wait_for_timeout(300); ta = pg.locator('.nt textarea').first; ta.fill('Td = l\'air ne peut plus garder son eau <script>x</script>'); pg.wait_for_timeout(300)
    ok('Enregistré sur cet appareil' in pg.inner_text('.nt-s'), 'état réel d\'enregistrement affiché', pg.inner_text('.nt-s')); pg.reload(); pg.wait_for_timeout(900); va(pg, '#/cours/notes', 500)
    ok(pg.locator('.nt textarea').count() == 1 and '<script>' in pg.locator('.nt textarea').first.input_value(), 'note retrouvée après rechargement, texte intact'); pg.fill('.pc-f input', 'garder son eau'); pg.wait_for_timeout(200); ok(pg.locator('.nt').count() == 1, 'recherche dans les notes'); pg.fill('.pc-f input', 'zzz'); pg.wait_for_timeout(200); ok(pg.locator('.nt').count() == 0, 'recherche sans résultat'); pg.fill('.pc-f input', '')
    pg.wait_for_timeout(200); pg.locator('.nt-b button').first.click(); ok('Supprimer cette note' in pg.inner_text('.nt-b'), 'suppression : confirmation demandée'); pg.get_by_role('button', name='Annuler').click(); ok(pg.locator('.nt').count() == 1, 'annuler garde la note')
    pg.locator('.nt-b button').first.click(); pg.locator('.nt-b .danger').click(); pg.wait_for_timeout(200); ok(pg.locator('.nt').count() == 0, 'suppression confirmée')
    va(pg, '#/cours/meteo/m01', 700); n = pg.locator('.pc-q fieldset').count()
    for i in range(n): pg.locator('.pc-q fieldset').nth(i).locator('input').nth(1).check()
    ok(pg.locator('.pc-q .why').count() == n and pg.locator('.pc-q .score').count() == 1, 'questions corrigées et note'); pg.locator('.pc-fin .pc-b').click(); pg.locator('.pc-o .pc-mini').first.click(); va(pg, '#/cours/meteo', 400)
    ok(pg.locator('.pc-ch .lu').count() == 1 and '★' in pg.inner_text('.pc-ch'), 'progression et favori enregistrés'); va(pg, '#/cours/preparation', 500); ok('ni aptitude, ni autorisation de vol, ni licence' in pg.inner_text('.pc-prep') and pg.locator('.pr-n').count() == 8, 'tableau de bord : limites affichées, huit niveaux'); pg.screenshot(path=str(OUT / 'cours_preparation.png'), full_page=True)
    va(pg, '#/cours/entrainement/hauteur', 400); import re
    for _ in range(3):
        a, z = [int(re.sub(r'\D', '', x)) for x in re.findall(r'(?:QNH : |Terrain à )([\d\u202f\u00a0 ]+)', pg.inner_text('.ex-q'))]; ok(pg.locator('.ac-r').count() == 0, 'exercice : aucune correction avant la réponse'); pg.fill('.ex-i', str(a - z)); pg.keyboard.press('Enter'); pg.wait_for_timeout(120); ok('Bonne réponse' in pg.inner_text('.ac-r'), 'réponse juste reconnue'); pg.get_by_role('button', name='Nouvel exercice').click()
    va(pg, '#/cours/preparatoire/p-altitude', 500); ok(pg.locator('.st-d').count() == 2, 'trois réussites : notions « application démontrée » (AGL, AMSL)'); ok(pg.locator('.st-c button', has_text='démontrée').count() == 0, '« démontrée » ne se choisit pas à la main')
    va(pg, '#/cours/liaison/l-travers', 500); ok('10,0 kt' in pg.inner_text('.ac-r') and '17,3 kt' in pg.inner_text('.ac-r'), 'activité : 090°, 120°/20 kt → 10 kt et 17,3 kt'); pg.locator('.ac-c input').nth(1).fill('270'); pg.wait_for_timeout(100); ok('arrière' in pg.inner_text('.ac-r'), 'activité : vent arrière reconnu')
    va(pg, '#/cours/glossaire', 500); ok(pg.locator('.pc-gl dt').count() > 150, 'glossaire général'); pg.fill('.pc-f input', 'rosee'); pg.wait_for_timeout(200); ok('Point de rosée' in pg.inner_text('.pc-gl'), 'recherche sans accent'); pg.fill('.pc-f input', ''); pg.select_option('.pc-sel', 'm05'); pg.wait_for_timeout(200); ok(4 <= pg.locator('.pc-gl dt').count() <= 12, 'filtre par chapitre')
    va(pg, '#/cours/maths', 900); ok(pg.locator('.wp-ch').count() > 5, 'ancien cours de mathématiques intact'); va(pg, '#/cours/p1/meteo', 1500); ok(pg.locator('.quiz fieldset').count() > 0 and pg.locator('.gl').count() > 0, 'ancien module météo intact, notions cliquables')
    # lecteur PDF
    va(pg, '#/cours/pdf', 900); nv = len(json.loads((pathlib.Path(__file__).resolve().parents[1] / 'data/pdf/index.json').read_text())); ok(pg.locator('.pc-k').count() == nv, f'lecteur PDF : les {nv} volumes', pg.locator('.pc-k').count()); va(pg, '#/cours/pdf/meteo/M10', 4500); ok(pg.locator('.pdf-p canvas').count() >= 1, 'PDF affiché'); n = int(pg.input_value('.pdf-b input[type=number]')); ok(n > 15, 'ouverture directe au chapitre M10', n)
    pg.locator('.pdf-s button', has_text='M02').first.click(); pg.wait_for_timeout(1500); m = int(pg.input_value('.pdf-b input[type=number]')); ok(3 <= m <= 9, 'sommaire cliquable : page de M02', m); pg.fill('.pdf-b input[type=search]', 'lenticulaire'); pg.keyboard.press('Enter'); pg.wait_for_timeout(3500); ok(pg.locator('.pdf-h button').count() >= 2, 'recherche dans le PDF'); ok(pg.locator('.textLayer span').count() > 20, 'texte sélectionnable'); ok(pg.locator('.pdf-a a').count() > 0, 'liens internes actifs'); pg.screenshot(path=str(OUT / 'cours_pdf.png'))
    with pg.expect_download() as d: pg.get_by_role('button', name='Télécharger').click()
    ok(open(d.value.path(), 'rb').read(5) == b'%PDF-', 'téléchargement : vrai fichier PDF')
    # langues : schéma, boîte, boutons, voix
    va(pg, '#/cours/meteo/m03', 400)
    for l, mot, titre in (('en', 'Warm, moist air rises', 'How a cloud forms'), ('de', 'Warme, feuchte Luft', 'Wie eine Wolke'), ('it', "L'aria calda", 'Come nasce'), ('es', 'El aire cálido', 'Cómo nace'), ('ja', '暖かく湿った', '雲のでき方'), ('ar', 'الهواء الدافئ', 'كيف تتكوّن')):
        pg.evaluate("l=>localStorage.setItem('cs-lang',l)", l); pg.reload(); pg.wait_for_timeout(1100); f = pg.locator('.sch').first; x = f.inner_text(); ok(mot in x and titre in x, f'{l} : légendes du schéma traduites', x[:120]); sch = pg.evaluate("document.querySelector('.sch').scrollWidth<=document.querySelector('.sch').clientWidth+1"); ok(sch, f'{l} : légendes dans l\'image')
        pg.evaluate("document.querySelector('.gl[data-g=\"point de rosée\"]').click()"); pg.wait_for_timeout(250); q = pg.inner_text('.glb'); ok('Température à laquelle' not in q and 'Approfondir' not in q, f'{l} : boîte de notion traduite', q[:140]); pg.keyboard.press('Escape'); f.screenshot(path=str(OUT / f'schema_{l}.png'))
        if l in ('en', 'ja', 'ar'):
            pg.evaluate("__dit.length=0"); f.locator('button').first.click(); pg.wait_for_timeout(300); d = pg.evaluate('__dit'); ok(len(d) == 5 and all(v.startswith(l) for v, _ in d), f'{l} : commentaire audio dans la langue', d[:2])
    pg.evaluate("localStorage.setItem('cs-lang','fr')")
    for w in (390, 820):
        q = cx.new_page(); q.set_viewport_size({'width': w, 'height': 844}); q.on('pageerror', lambda e: E.append(str(e)[:200]))
        for h in ('meteo/m04', 'liaison/l-travers', 'glossaire', 'preparation', 'pdf/liaison', 'notes'):
            q.goto(URL + '#/cours/' + h); q.wait_for_timeout(1500 if 'pdf' in h else 700); s = q.evaluate('document.documentElement.scrollWidth-innerWidth'); ok(s <= 1, f'{w} px, {h} : pas de défilement horizontal', s)
            if h == 'meteo/m04': q.locator('.sch').first.scroll_into_view_if_needed(); q.screenshot(path=str(OUT / f'cours_{w}.png'))
        q.close()
    ok(not E, 'aucune erreur JavaScript', E); b.close()
print(f'{N[1]}/{sum(N)} vérifications'); sys.exit(1 if N[0] else 0)
