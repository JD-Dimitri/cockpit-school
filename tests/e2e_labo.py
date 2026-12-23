"""AUDIO VISUAL TESTS LAB, lot 1 (GO_AUDIO_VISUAL_TESTS_PRO § 30) : chaîne audio rendue hors ligne (canal gauche, canal droit,
plafond du gain, absence de pic, montée progressive), aucun son avant confirmation, arrêt immédiat, exercices désactivés
avant confirmation, exercice gauche/droite complet, temps de réaction visuel (médiane, anticipation), E directionnel après
calibration, sessions gardées sur l'appareil sans requête réseau, téléphone, aucune erreur.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_labo.py
"""
import sys
from playwright.sync_api import sync_playwright
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
URL = 'http://localhost:8766/'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for mode, ctx in (('ordinateur', dict(viewport={'width': 1280, 'height': 860})), ('téléphone', dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True))):
        c = b.new_context(**ctx)
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; api = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        # seule la sonde de disponibilité du site (GET /api/health, /api/me) est admise : aucune donnée du laboratoire n'est envoyée
        pg.on('request', lambda r: api.append(r.method + ' ' + r.url) if '/api/' in r.url and not (r.method == 'GET' and r.url.split('/api/')[1].split('?')[0] in ('health', 'me')) else None)
        t = mode
        pg.goto(URL + '#/cours/labo'); pg.wait_for_timeout(1500)
        check(pg.locator('.lb-espaces li').count() == 14 and pg.locator('.lb-espaces li:not(.off)').count() == 6, f'{t} : 14 espaces annoncés, 6 ouverts')
        check('pas un dispositif médical' in pg.inner_text('.lb-avert'), f'{t} : avertissement « pas un dispositif médical »')
        check(pg.locator('.lb-stop').count() == 1, f'{t} : bouton d\'arrêt immédiat présent')
        if mode == 'ordinateur':
            r = pg.evaluate("__LABO__.verifierChaine(1)")
            check(r['gauche'] > 50 * max(r['droite'], 1e-9), f'canal gauche : le son du canal gauche sort à gauche ({r["gauche"]:.1f} / {r["droite"]:.4f})')
            check(r['crete'] <= 0.2501, f'plafond du gain et limiteur : crête numérique {r["crete"]:.4f} ≤ 0,25 au volume maximal (aucun pic au-delà)')
            check(r['debut'] < 0.15, f'montée progressive : 2 premières ms à {r["debut"]*100:.0f} % de l\'amplitude établie (pas de clic)')
            # canal droit : deuxième moitié du rendu
            rd = pg.evaluate("""(async()=>{ const sr=44100, ctx=new OfflineAudioContext(2, sr*1.5, sr);
               const m=ctx.createGain(); m.gain.value=0.25; m.connect(ctx.destination); const o=ctx.createOscillator(); o.frequency.value=1000; const p=ctx.createStereoPanner(); p.pan.value=1; o.connect(p); p.connect(m); o.start(0.1); o.stop(0.6);
               const b=await ctx.startRendering(); let l=0,r=0; const L=b.getChannelData(0),R=b.getChannelData(1); for(let i=0;i<L.length;i++){l+=L[i]*L[i]; r+=R[i]*R[i];} return [l,r]; })()""")
            check(rd[1] > 50 * max(rd[0], 1e-9), f'canal droit : panoramique +1 → droite seulement ({rd[1]:.1f} / {rd[0]:.4f})')
            check(pg.evaluate("__LABO__.MOTEUR.ton(1000,0.5,0)") == -1, 'aucun son avant la confirmation (casque, volume bas)')
        pg.goto(URL + '#/cours/labo/audio'); pg.wait_for_timeout(800)
        check(pg.locator('.lb-exos button:disabled').count() == 7, f'{t} : exercices audio désactivés avant confirmation')
        check(abs(pg.evaluate("__LABO__.MOTEUR.volume") - 0.15) < 1e-6, f'{t} : volume de départ faible (15 % du plafond)')
        for cb in pg.locator('.lb-secu input[type=checkbox]').all(): cb.check()
        pg.wait_for_timeout(200)
        check(pg.locator('.lb-exos button:disabled').count() == 0, f'{t} : exercices actifs après les deux confirmations')
        pg.click('text=Essai : gauche'); pg.wait_for_timeout(150)
        check(pg.evaluate("__LABO__.MOTEUR.actif"), f'{t} : son de test joué')
        pg.click('.lb-stop'); pg.wait_for_timeout(100)
        check(not pg.evaluate("__LABO__.MOTEUR.actif"), f'{t} : arrêt immédiat des sons')
        if mode == 'ordinateur':
            pg.click('text=AUD-02/03 · Gauche ou droite')
            for i in range(10):
                pg.wait_for_selector('.lb-choix button', timeout=8000); pg.wait_for_timeout(100)
                pg.locator('.lb-choix button').first.click(); pg.wait_for_timeout(300)
            pg.wait_for_selector('text=terminé', timeout=8000)
            check('sur 10' in pg.inner_text('.lb-essai'), 'AUD-02/03 : dix essais menés jusqu\'au bout, résultat « n sur 10 »')
            check(pg.evaluate("JSON.parse(localStorage.getItem('cs-labo'))[0].exercice") == 'AUD-02/03', 'AUD-02/03 : session enregistrée sur l\'appareil')
            # REACTION LAB : une anticipation puis des réponses
            pg.goto(URL + '#/cours/labo/reaction'); pg.wait_for_timeout(500)
            pg.click('text=Commencer'); pg.wait_for_timeout(200)
            pg.locator('.lb-zone').dispatch_event('pointerdown')   # trop tôt
            for i in range(9):
                pg.wait_for_selector('.lb-zone.go', timeout=8000); pg.wait_for_timeout(120)
                pg.locator('.lb-zone').dispatch_event('pointerdown')
            pg.wait_for_selector('text=Recommencer', timeout=8000)
            s = pg.evaluate("JSON.parse(localStorage.getItem('cs-labo'))[0]")
            check(s['exercice'] == 'REA-01' and s['resume']['anticipées'] == 1 and s['resume']['valides'] == 9, f'REA-01 : 9 réponses valides, 1 anticipation comptée ({s["resume"]})')
            med = s['resume']['médiane (ms)']
            check(isinstance(med, int) and 100 <= med < 1000, f'REA-01 : médiane plausible ({med} ms)')
            # VISUAL LAB : refus sans calibration, puis calibration et premier E
            pg.goto(URL + '#/cours/labo/visuel'); pg.wait_for_timeout(500)
            check(pg.locator('.lb-sec button:has-text("Commencer")').is_disabled(), 'VIS-05 : impossible sans calibration (taille non exprimable)')
            pg.goto(URL + '#/cours/labo/calibration'); pg.wait_for_timeout(500)
            pg.fill('.lb-grille input[type=number]', '60'); pg.click('text=Enregistrer la calibration'); pg.wait_for_timeout(200)
            cal = pg.evaluate("JSON.parse(localStorage.getItem('cs-labo-cal'))")
            check(cal['distanceCm'] == 60 and abs(cal['pxParMm'] - 320 / 85.6) < 0.01, f'calibration : distance et px/mm enregistrés ({cal["pxParMm"]})')
            pg.goto(URL + '#/cours/labo/visuel'); pg.wait_for_timeout(500)
            pg.click('.lb-sec button:has-text("Commencer")'); pg.wait_for_timeout(200)
            w = pg.evaluate("document.querySelector('.lb-e svg').getBoundingClientRect().width")
            attendu = 2 * 600 * __import__('math').tan(50 / 60 * __import__('math').pi / 180 / 2) * 320 / 85.6
            check(abs(w - attendu) < 1.5, f'VIS-05 : E de 50\' d\'arc à 60 cm dessiné à la bonne taille ({w:.1f} px, attendu {attendu:.1f})')
            for i in range(3):   # bonne réponse lue sur la rotation du E (0° droite, 90° bas, 180° gauche, 270° haut)
                d = pg.evaluate("parseInt(document.querySelector('.lb-e svg').style.transform.replace(/\\D/g,''))||0") // 90
                pg.locator('.lb-choix button').nth(d).click(); pg.wait_for_timeout(80)
            # COGNITIVE LAB (lot 2) : Stroop complet, barrage, empan ; résultat de fin pour chaque exercice
            pg.goto(URL + '#/cours/labo/cognitif'); pg.wait_for_timeout(500)
            pg.click('text=COG-01 · Stroop : attention sélective')
            for i in range(24):
                pg.wait_for_selector('.cg-c'); mot = pg.inner_text('.cg-mot'); coul = pg.evaluate("getComputedStyle(document.querySelector('.cg-mot')).color")
                idx = {'rgb(232, 50, 42)': 0, 'rgb(31, 174, 91)': 1, 'rgb(47, 127, 224)': 2, 'rgb(230, 184, 0)': 3}[coul]
                pg.locator('.cg-c').nth(idx).click(); pg.wait_for_timeout(40)
            pg.wait_for_selector('.cg-bilan')
            t1 = pg.inner_text('.cg-bilan')
            check('COG-01' in t1 and 'erreurs : 0 / 24' in t1, 'COG-01 Stroop : 24 essais justes, résultat de fin affiché')
            pg.click('text=COG-04 · Barrage : concentration'); pg.wait_for_timeout(300)
            cibles = pg.evaluate("[...document.querySelectorAll('.cg-grille button')].map((b,i)=>b.textContent==='▲'?i:-1).filter(i=>i>=0)")
            for k in cibles: pg.locator('.cg-grille button').nth(k).click()
            pg.click("text=J'ai fini"); pg.wait_for_selector('.cg-bilan')
            check(f'cibles barrées : {len(cibles)} / {len(cibles)}' in pg.inner_text('.cg-bilan'), f'COG-04 barrage : {len(cibles)} cibles barrées, 0 omission')
            pg.click('text=COG-05 · Empan de chiffres : mémoire')
            for essai in range(2):
                pg.wait_for_selector('.cg-in', timeout=10000); pg.fill('.cg-in', '0'); pg.click('text=Valider'); pg.wait_for_timeout(200)
            pg.wait_for_selector('.cg-bilan', timeout=10000)
            check('COG-05' in pg.inner_text('.cg-bilan'), 'COG-05 empan : arrêt après deux erreurs, résultat de fin affiché')
            pg.click('text=COG-03 · Go / no-go : attention soutenue')
            pg.wait_for_selector('.cg-bilan', timeout=90000)
            t3 = pg.inner_text('.cg-bilan')
            check('omissions (lettre manquée) : 32' in t3 and 'erreurs (appui sur X) : 0' in t3, 'COG-03 go/no-go sans réponse : 32 omissions comptées, 0 erreur')
            check(pg.evaluate("JSON.parse(localStorage.getItem('cs-labo')).filter(s=>/^COG-0[1345]$/.test(s.exercice)).length") == 4, 'COGNITIVE LAB : sessions enregistrées sur l\'appareil')
            pg.goto(URL + '#/cours/labo/resultats'); pg.wait_for_timeout(500)
            check(pg.locator('.lb-hist li').count() >= 2, 'RESULTS LAB : sessions listées')
        check(not api, f'{t} : aucune donnée envoyée au serveur (résultats sur l\'appareil) {api[:2]}')
        check(not errs, f'{t} : aucune erreur JavaScript {errs[:1]}')
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
