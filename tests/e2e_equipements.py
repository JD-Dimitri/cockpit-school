"""Équipements réalistes (A320) : FCU (géré / sélectionné, présélection, push / pull ALT et V/S, capture), FMA du PFD, RMP (canaux
8,33 kHz, transfert, SEL, secours NAV), panneau ATC / TCAS (clavier 0-7, retour du code au bout de 7 s, IDENT, urgences), ECP (ALL, RCL).
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_equipements.py
"""
import os
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
PREP = "(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; try{ goStep(15); }catch(e){} SYS.extAvail=true; SYS.extPwr=true; document.getElementById('menu').hidden=true; })()"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for mode, ctx in (('ordinateur', dict(viewport={'width': 1280, 'height': 800})), ('téléphone', dict(viewport={'width': 412, 'height': 860}, is_mobile=True, has_touch=True))):
        c = b.new_context(**ctx)
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
        fr = [f for f in pg.frames if f != pg.main_frame][0]
        fr.evaluate(PREP); pg.wait_for_timeout(2000)
        E = lambda js: fr.evaluate(js)
        check(E("!!window.__PS_EQP__"), f'{mode} : extension des équipements installée')
        if mode == 'ordinateur':
            # ---------- RMP ----------
            E("(()=>{ const b=[...document.querySelectorAll('#bar button')].find(x=>/P[ée]destal/i.test(x.textContent)); if(b) b.click(); try{ a320Tab('ped'); }catch(e){} })()"); pg.wait_for_timeout(1200)
            check(E("!!document.getElementById('eq-rmp') && !!document.getElementById('eq-atc')"), 'RMP et ATC/TCAS réalistes montés dans le pédestal')
            E("SYS.rmpAct=118.9; SYS.rmpStby=121.5; __PS_EQP__.rmpKey('VHF1')")
            E("__PS_EQP__.rmpKey('I+')"); check(abs(E("SYS.rmpStby") - 121.505) < 1e-6, f'bouton intérieur : canal 8,33 kHz suivant (121.505 : {E("SYS.rmpStby")})')
            E("__PS_EQP__.rmpKey('I+'); __PS_EQP__.rmpKey('I+'); __PS_EQP__.rmpKey('I+')"); check(abs(E("SYS.rmpStby") - 121.525) < 1e-6, f'après .515 vient .525 (canaux 8,33) : {E("SYS.rmpStby")}')
            E("__PS_EQP__.rmpKey('O+')"); check(abs(E("SYS.rmpStby") - 122.525) < 1e-6, 'bouton extérieur : +1 MHz')
            E("__PS_EQP__.rmpKey('XFR')"); check(abs(E("SYS.rmpAct") - 122.525) < 1e-6 and abs(E("SYS.rmpStby") - 118.9) < 1e-6, 'transfert : STBY passe en ACTIVE')
            check(E("document.getElementById('eq-ra').textContent") == '122.525', 'fenêtre ACTIVE affiche 122.525')
            E("__PS_EQP__.rmpKey('VHF2')"); check(E("document.getElementById('eq-rsel').classList.contains('on')"), 'VHF2 réglée par le RMP 1 : voyant SEL allumé')
            check(E("document.getElementById('eq-ra').textContent") == '121.500', 'VHF2 : fréquences propres à la radio (121.500)')
            E("__PS_EQP__.rmpKey('VHF3')"); check(E("document.getElementById('eq-ra').textContent") == 'DATA', 'VHF3 : DATA (liaison de données)')
            E("__PS_EQP__.rmpKey('VHF1')"); check(not E("document.getElementById('eq-rsel').classList.contains('on')"), 'retour VHF1 : SEL éteint')
            E("__PS_EQP__.rmpKey('VOR')"); check(E("__PS_EQP__.rmp.nav") is False, 'VOR refusé sans NAV (cache)')
            E("__PS_EQP__.rmpKey('NAV'); __PS_EQP__.rmpKey('ILS')")
            E("__PS_EQP__.rmpKey('I+')"); st = E("__PS_EQP__.rmp.nv.ILS[1]"); check(abs(st - 110.15) < 1e-6, f'ILS : 110.10 → 110.15 ({st})')
            E("__PS_EQP__.rmpKey('I+')"); st = E("__PS_EQP__.rmp.nv.ILS[1]"); check(abs(st - 110.3) < 1e-6, f'ILS : dixième pair sauté → 110.30 ({st})')
            E("__PS_EQP__.rmpKey('XFR')"); check(E("document.getElementById('eq-rs').textContent").startswith('C-'), 'après transfert en NAV : fenêtre CRS')
            E("__PS_EQP__.rmpKey('O+'); __PS_EQP__.rmpKey('I+')"); check(E("__PS_EQP__.rmp.nv.ILS[2]") == 11 and E("S320.mcdu.f.ils") == '110.30', 'CRS 011° et ILS 110.30 transmis au RAD NAV')
            E("__PS_EQP__.rmpKey('NAV')")
            # ---------- ATC / TCAS ----------
            E("SYS.xpdrCode=2000"); [E(f"__PS_EQP__.atcKey('{d}')") for d in '45']
            check(E("document.getElementById('eq-code').textContent") == '45--', 'saisie du code chiffre par chiffre (45--)')
            E("__PS_EQP__.atcKey('CLR')"); check(E("document.getElementById('eq-code').textContent") == '4---', 'CLR efface le dernier chiffre')
            [E(f"__PS_EQP__.atcKey('{d}')") for d in '521']; check(E("SYS.xpdrCode") == 4521, 'quatre chiffres : code 4521 actif')
            check(E("document.querySelectorAll('#eq-atc [data-atc=\"8\"]').length") == 0, 'pas de touche 8 ni 9 (codes octaux)')
            E("__PS_EQP__.atcKey('1'); __PS_EQP__.atcKey('2')"); E("__PS_EQP__.atc.entryT -= 7500"); pg.wait_for_timeout(500); E("__PS_EQP__.atcKey('noop')")
            t7=E("document.getElementById('eq-code').textContent"); check(t7 == '4521', 'saisie incomplète : au bout de 7 s l\'ancien code revient')
            E("__PS_EQP__.atcKey('AUTO'); __PS_EQP__.atcKey('IDENT')"); check(E("SYS.xpdr") == 'AUTO' and E("document.getElementById('eq-aid').classList.contains('on')"), 'AUTO puis IDENT : voyant IDENT allumé')
            E("__PS_EQP__.atcKey('T_TARA'); __PS_EQP__.atcKey('R_ALL')"); check(E("SYS.tcas") == 'TA/RA' and E("SYS.tcasRng") == 'ALL', 'TCAS TA/RA et ALL')
            check(E("!!document.querySelector('#eq-atc [data-sw=\"tcas\"]') && !!document.querySelector('#eq-atc [data-pd=\"xpdr\"]')"), 'repères du guide conservés (TCAS, XPDR)')
            [E(f"__PS_EQP__.atcKey('{d}')") for d in '7700']; check(E("SYS.xpdrCode") == 7700, 'code d\'urgence 7700 accepté et annoncé')
            # ---------- ECP ----------
            E("S320.page='auto'; ecpCmd('ALL')"); p1 = E("S320.page"); E("ecpCmd('ALL')"); p2 = E("S320.page")
            check(p1 == 'ENG' and p2 == 'BLEED', f'ECP ALL fait défiler les pages ({p1} → {p2})')
            # ---------- FCU + FMA en vol ----------
            E("(()=>{ paused=true; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+10000*FT; S.V=150; S.gam=0; SYS.baroL=Math.round(qnhAt(S.lat,S.lon)); SYS.baroStdL=false; AP.on=true; AP.ath=true; AP.lat='HDG'; AP.hdg=90; SYS.spdMan=true; AP.spd=250; AP.alt=Math.round((elevAt(S.lat,S.lon)/FT+10000)/100)*100; setView('ck'); fcuSync(); })()")
            pg.wait_for_timeout(600)
            alt0 = E("Math.round(altInd('L')/FT)")
            check(E("document.getElementById('f-spd').textContent") == '250', 'SPD sélectionnée : 250 affiché')
            E("fcu320('spdPush')"); pg.wait_for_timeout(300); check(E("document.getElementById('f-spd').textContent") == '---' and E("document.getElementById('eq-dspd').classList.contains('on')"), 'SPD poussée : gérée (tirets + point)')
            E("fcu320('spd+')"); check(E("document.getElementById('f-spd').textContent") != '---' and E("SYS.spdMan") is False, 'tourner en géré : présélection affichée, reste géré')
            E("fcu320('spdPull')"); check(E("SYS.spdMan") is True, 'tirer : vitesse sélectionnée = présélection')
            E("FPLN&&FPLN.pts.length>1; fcu320('nav')"); check(E("AP.lat") == 'NAV' and E("document.getElementById('f-hdg').textContent") == '---', 'HDG poussé : NAV, tirets')
            E("fcu320('hdg+'); fcu320('hdg+')"); check(E("AP.lat") == 'NAV' and E("document.getElementById('f-hdg').classList.contains('eq-pre')"), 'tourner en NAV : cap présélectionné clignotant, NAV conservé')
            pre = E("__PS_EQP__.fx.hdgPre"); E("fcu320('hdgPull')"); check(E("AP.lat") == 'HDG' and E("AP.hdg") == pre, f'tirer : HDG engagé sur la présélection ({pre}°)')
            E("fcu320('hdg+')"); check(E("AP.hdg") == (pre + 1) % 360, 'en HDG : 1° par cran')
            E("SYS.altStep=1000; fcu320('alt+'); fcu320('alt+')"); sel = E("__PS_EQP__.fx.altSel")
            check(E("document.getElementById('f-alt').textContent") == str(sel).zfill(5), f'ALT affichée sur 5 chiffres ({sel})')
            E("fcu320('altPull')"); pg.wait_for_timeout(400); check(E("__PS_EQP__.fx.vert") == 'OP CLB' and E("AP.alt") == sel, 'ALT tirée : OP CLB vers l\'altitude affichée')
            pg.wait_for_timeout(300); fma = E("__PS_EQP__.fma") or []
            check(len(fma) == 5 and 'OP CLB' in fma[1] and 'THR CLB' in fma[0], f'FMA : THR CLB | OP CLB ({fma[:3]})')
            check('HDG' in fma[2] and 'AP1' in fma[4], f'FMA : HDG et AP1 ({fma[2]}, {fma[4]})')
            E("fcu320('altPush')"); check(E("__PS_EQP__.fx.vert") == 'OP CLB', 'ALT poussée en HDG : CLB géré refusé (NAV requis)')
            E("fcu320('nav'); fcu320('altPush')"); check(E("__PS_EQP__.fx.vert") == 'CLB' and E("document.getElementById('eq-dalt').classList.contains('on')"), 'NAV + ALT poussée : CLB géré (point allumé)')
            E("fcu320('vsPush')"); pg.wait_for_timeout(300); check(E("__PS_EQP__.fx.vert") == 'V/S' and E("document.getElementById('f-vs').textContent") == '+00oo' and abs(E("AP.alt") - alt0) < 60, f'V/S poussé : mise en palier (+00oo, {E("AP.alt")} ≈ {alt0})')
            E("for(let i=0;i<10;i++) fcu320('vs-')"); check(E("__PS_EQP__.fx.vsT") < 0 and E("AP.alt") < alt0 - 1000, f'V/S négatif à l\'opposé de l\'altitude affichée : l\'avion s\'en éloigne ({E("__PS_EQP__.fx.vsT")} ft/min)')
            check('V/S' in (E("__PS_EQP__.fma") or ['', ''])[1], 'FMA : V/S affiché')
            E("S.alt += (__PS_EQP__.fx.altSel - Math.round(altInd('L')/FT) - 30)*FT; __PS_EQP__.fx.vsT=1000; __PS_EQP__.tick(); __PS_EQP__.tick()")
            check(E("__PS_EQP__.fx.vert") == 'ALT', 'arrivée à l\'altitude affichée : capture, ALT')
            E("fcu320('alt+')"); check(E("AP.alt") != E("__PS_EQP__.fx.altSel"), 'tourner ALT après capture : présélection seulement, l\'avion reste en palier')
            E("AP.alt = 5000"); E("__PS_EQP__.tick()"); check(E("__PS_EQP__.fx.vert") is None and E("__PS_EQP__.fx.altSel") == 5000, 'altitude donnée par le guide / le contrôle : rendue au pilote automatique')
            E("AP.appr=true; AP.gsCap=false; SYS.ap2=true; S320.mcdu.f.dh=200"); pg.wait_for_timeout(400); fma = E("__PS_EQP__.fma") or []
            check(len(fma) == 5 and 'CAT 3' in fma[3] and 'DH 200' in fma[3], f'FMA approche : CAT 3 DUAL, DH 200 ({fma[3] if len(fma)>3 else ""})')
            E("AP.appr=false; SYS.ap2=false")
        else:
            E("(()=>{ const b=[...document.querySelectorAll('#bar button')].find(x=>/P[ée]destal/i.test(x.textContent)); if(b) b.click(); try{ a320Tab('ped'); }catch(e){} })()"); pg.wait_for_timeout(1200)
            h = E("(()=>{ const L=[...document.querySelectorAll('#eq-atc .eq-k, #eq-rmp .eq-k')]; return L.length?Math.min(...L.map(b=>b.getBoundingClientRect().height)):0; })()")
            check(h >= 34, f'téléphone : touches RMP / ATC d\'au moins 34 px ({h:.0f})')
            box = E("(()=>{ const b=document.querySelector('#eq-atc [data-atc=\"3\"]'); b.scrollIntoView(); const r=b.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; })()")
            el = fr.frame_element().bounding_box(); E("SYS.xpdrCode=2000; __PS_EQP__.atc.entry=''")
            pg.touchscreen.tap(el['x'] + box[0], el['y'] + box[1]); pg.wait_for_timeout(300)
            check(E("__PS_EQP__.atc.entry") == '3', 'téléphone : un toucher sur la touche 3 saisit le chiffre')
        check(not errs and not E("__PS_EQP__.err"), f'{mode} : aucune erreur ({errs[:1]} {E("__PS_EQP__.err")})')
        c.close()
print(f'\n{ok}/{ok+ko} vérifications réussies'); raise SystemExit(1 if ko else 0)
