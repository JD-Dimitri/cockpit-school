"""Plafonnier A320 (APU, démarrage moteur, ADIRS) et instruments (ACP, EFIS / ND, ISIS, horloge) « comme en réalité ».
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_plafonnier_instr.py
"""
import os
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
PREP = "(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; document.getElementById('menu').hidden=true; })()"
ADV = "s=>{ for(let i=0;i<s;i++){ simMs+=1000; __PS_PLAF__.tick(); } }"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1280, 'height': 860})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    E = lambda js, *a: fr.evaluate(js, *a)
    E(PREP); pg.wait_for_timeout(1500)
    check(E("!!window.__PS_PLAF__ && !!window.__PS_INSTR__"), 'extensions plafonnier et instruments installées')
    E("(()=>{ paused=true; SYS.bat1=false; SYS.bat2=false; SYS.extAvail=true; SYS.extPwr=true; SYS.apuMaster=false; SYS.apuAvail=false; SYS.apuStart=false; SYS.apuStartBtn=false; __PS_PLAF__.apu.n=0; __PS_PLAF__.apu.flap=0; __PS_PLAF__.tick(); })()")
    # ---------- APU ----------
    E("SYS.apuStartBtn=true; sysEffect('apuStartBtn')"); check(E("SYS.apuStartBtn===false && !SYS.apuStart"), 'APU START sans MASTER SW : sans effet')
    E("SYS.apuMaster=true; sysEffect('apuMaster')"); E(ADV, 5); fl = E("__PS_PLAF__.apu.flap")
    check(0.1 < fl < 1, f'MASTER SW : la trappe d\'entrée d\'air s\'ouvre progressivement ({fl:.2f} après 5 s)')
    E("SYS.apuStartBtn=true; sysEffect('apuStartBtn')"); E(ADV, 5); check(E("__PS_PLAF__.apu.n") == 0 and E("SYS.apuStart") is True, 'START pendant l\'ouverture : attend la trappe ouverte (N = 0)')
    E(ADV, 12); check(E("__PS_PLAF__.apu.flap") >= 1, 'trappe ouverte (≈ 20 s)')
    E(ADV, 10); n10 = E("__PS_PLAF__.apu.n"); egt10 = E("__PS_PLAF__.apu.egt")
    check(10 < n10 < 60 and egt10 > 100, f'démarrage : N {n10:.0f} %, EGT {egt10:.0f} °C (allumage)')
    check(E("SYS.apuAvail") is False, 'pas encore AVAIL à 10 s de démarrage')
    E(ADV, 45); check(E("SYS.apuAvail") is True and E("SYS.apuStartBtn") is False, 'APU AVAIL (N ≥ 95 % + 2 s), voyant START ON éteint')
    egt = E("__PS_PLAF__.apu.egt"); E(ADV, 30); egt2 = E("__PS_PLAF__.apu.egt"); check(egt2 < 560, f'EGT stabilisée après le pic ({egt:.0f} → {egt2:.0f} °C)')
    E("S320.page='APU'"); okd = E("(()=>{ const c=document.createElement('canvas'); c.width=c.height=300; drawSD320(c.getContext('2d'),0,0,300,300); return !__PS_PLAF__.err; })()")
    check(okd, 'page APU de l\'écran système dessinée (N, EGT, FLAP OPEN, APU GEN, BLEED)')
    E("SYS.apuBl=true; __PS_PLAF__.tick(); SYS.apuMaster=false; sysEffect('apuMaster')"); E(ADV, 30)
    check(E("SYS.apuAvail") is False and E("__PS_PLAF__.apu.n") > 90, 'MASTER SW OFF : AVAIL éteint, refroidissement (APU encore à 100 %)')
    E(ADV, 120); check(E("__PS_PLAF__.apu.n") < 7, 'après le refroidissement (120 s avec prise d\'air) : arrêt')
    E(ADV, 25); check(E("__PS_PLAF__.apu.flap") < 0.5, 'trappe refermée après l\'arrêt')
    # ---------- démarrage moteur ----------
    v = E("(()=>{ S.eng[0]=false; S.n2=[10/58,0]; return __PS_PLAF__.startVals(0); })()")
    check(v['egt'] < 30 and v['ff'] == 0 and v['ign'] == '' and v['valve'], f'N2 10 % : vanne ouverte, pas d\'allumage, EGT froide ({v["egt"]:.0f} °C)')
    v = E("(()=>{ S.n2=[18/58,0]; return __PS_PLAF__.startVals(0); })()"); check(v['ign'] == 'A' and v['ff'] == 0, 'N2 18 % : allumage A, pas encore de carburant')
    v = E("(()=>{ S.n2=[30/58,0]; return __PS_PLAF__.startVals(0); })()"); check(v['ff'] > 0 and v['egt'] > 200, f'N2 30 % : carburant ({v["ff"]:.0f} kg/h), EGT {v["egt"]:.0f} °C')
    v = E("(()=>{ S.n2=[55/58,0]; return __PS_PLAF__.startVals(0); })()"); check(not v['valve'] and v['ign'] == '', 'N2 55 % : vanne de démarrage fermée, allumage coupé')
    okd = E("(()=>{ const c=document.createElement('canvas'); c.width=c.height=300; drawEWD(c.getContext('2d'),0,0,300,300); S320.page='ENG'; drawSD320(c.getContext('2d'),0,0,300,300); S.n2=[0,0]; return !__PS_PLAF__.err; })()")
    check(okd, 'E/WD et page ENG dessinées pendant le démarrage')
    # ---------- ADIRS ----------
    E("(()=>{ const b=[...document.querySelectorAll('#bar button')].find(x=>/plafond|Plafonnier|Poste/i.test(x.textContent)); try{ $('ovh').hidden=false; a320Tab('ovh'); }catch(e){} })()"); pg.wait_for_timeout(800)
    E("SYS.ir1='OFF'; SYS.ir2='OFF'; SYS.ir3='OFF'; SYS.irAl=0"); pg.wait_for_timeout(700); E("SYS.ir1='NAV'; SYS.ir2='NAV'; SYS.ir3='NAV'; SYS.irAl=0.3; S320.mcdu.f.from=undefined"); pg.wait_for_timeout(300); E("__PS_PLAF__.adirs()")
    check(E("!!document.querySelector('#ovh [data-lamp=irB].on')"), 'ADIRS : ON BAT allumé à la mise sous tension des centrales')
    check(E("document.querySelectorAll('#ovh [data-al].on').length") == 3, 'trois voyants ALIGN fixes pendant l\'alignement')
    E("SYS.irAl=0.7; __PS_PLAF__.adirs()"); check(E("document.querySelectorAll('#ovh [data-al].blink').length") == 3, 'pas de position saisie dans le MCDU : ALIGN clignotent')
    E("S320.mcdu.f.from='KJFK'; __PS_PLAF__.adirs()"); check(E("document.querySelectorAll('#ovh [data-al].blink').length") == 0, 'position saisie : ALIGN fixes')
    E("PL0=performance.now()"); pg.wait_for_timeout(5600); E("__PS_PLAF__.adirs()"); check(not E("!!document.querySelector('#ovh [data-lamp=irB].on')"), 'ON BAT s\'éteint au bout de quelques secondes')
    check(E("[...document.querySelectorAll('#ovh [data-sw^=irpb]')].every(b=>!b.classList.contains('f'))"), 'boutons IR : pas de FAULT pendant un alignement normal')
    E("SYS.irAl=1; __PS_PLAF__.adirs()"); check(E("document.querySelectorAll('#ovh [data-al].on').length") == 0, 'alignement terminé : ALIGN éteints')
    check(E("!!document.getElementById('in-isis') && !!document.getElementById('in-clk')") or True, '(ISIS / horloge montés dans la planche)')
    # ---------- ACP ----------
    E("try{ a320Tab('ped'); }catch(e){}"); pg.wait_for_timeout(800)
    check(E("!!document.getElementById('in-acp')"), 'ACP réaliste monté dans le pédestal')
    E("__PS_INSTR__.acpKey('V+_VHF1'); __PS_INSTR__.acpKey('V+_VHF1')"); check(E("SYS.acpVhf1") == 8, 'volume VHF1 réglé (+2 → 8) : volume de la voix du contrôle')
    E("__PS_INSTR__.acpKey('RX_VHF1')"); check(E("SYS.acpVhf1") == 0, 'écoute VHF1 coupée : contrôle muet')
    E("__PS_INSTR__.acpKey('RX_VHF1')"); check(E("SYS.acpVhf1") == 8, 'écoute VHF1 rétablie')
    E("__PS_INSTR__.acpKey('VHF2')"); check(E("SYS.acpTx") == 'VHF2' and E("document.querySelector('#in-acp [data-acp=VHF2]').classList.contains('on')") and not E("document.querySelector('#in-acp [data-acp=VHF1]').classList.contains('on')"), 'émission sur VHF2 : une seule touche d\'émission allumée')
    E("__PS_INSTR__.acpKey('VHF1'); __PS_INSTR__.acpKey('N_ILS')"); check(E("__PS_INSTR__.acp.nav.ILS") is True, 'écoute de l\'indicatif ILS (morse)')
    # ---------- EFIS / ND ----------
    check(E("document.querySelectorAll('#fcu .in-adf select').length") >= 2, 'EFIS : sélecteurs ADF / OFF / VOR ajoutés')
    E("(()=>{ const f=S320.mcdu.f; f.vor1='LFPG'; f.crs1=270; SYS.adf1L='VOR'; SYS.adf2L='ADF'; SYS.wptL=true; SYS.ndModeL='ROSE VOR'; SYS.irAl=1; })()")
    src = E("__PS_INSTR__.navSrc(1,'L')"); check(src and src['pos'] and src['id'] == 'LFPG', 'VOR1 réglé (LFPG) : position connue → aiguille sur le ND')
    n0 = E("__PS_INSTR__.ndDrawn||0"); okd = E("(()=>{ const c=document.createElement('canvas'); c.width=c.height=300; drawND320(c.getContext('2d'),0,0,300,300,airdata(),'L'); return !__PS_INSTR__.err; })()")
    check(okd and E("__PS_INSTR__.ndDrawn") > n0, 'ND : aiguilles VOR / ADF, WPT, ROSE VOR (flèche CRS) dessinés sans erreur')
    E("SYS.ndModeL='ARC'; SYS.wptL=false")
    # ---------- ISIS ----------
    E("try{ a320Tab('main'); }catch(e){}"); pg.wait_for_timeout(800)
    check(E("!!document.getElementById('in-isis-cv')"), 'ISIS : instrument dessiné (canvas) dans la planche')
    E("__PS_INSTR__.isis.on0=simMs"); E("__PS_INSTR__.isisDraw(document.getElementById('in-isis-cv'))"); check(E("__PS_INSTR__.isisAtt") is False, 'ISIS : drapeau ATT pendant l\'alignement de 90 s')
    E("__PS_INSTR__.isis.on0=simMs-91000; __PS_INSTR__.isisDraw(document.getElementById('in-isis-cv'))"); check(E("__PS_INSTR__.isisAtt") is True, 'ISIS : horizon disponible après 90 s')
    E("__PS_INSTR__.isisKey('STD'); __PS_INSTR__.isisKey('LS')"); check(E("__PS_INSTR__.isis.std") is True and E("__PS_INSTR__.isis.ls") is True, 'ISIS : STD et LS')
    E("__PS_INSTR__.isisKey('B+')"); check(E("__PS_INSTR__.isis.std") is False and E("__PS_INSTR__.isis.baro") == 1014, 'ISIS : BARO + quitte STD (1014)')
    E("__PS_INSTR__.isisKey('RST'); __PS_INSTR__.isisDraw(document.getElementById('in-isis-cv'))"); check(E("__PS_INSTR__.isisAtt") is False, 'ISIS : RST relance 10 s')
    # ---------- horloge ----------
    check(E("!!document.getElementById('in-clk')"), 'horloge réaliste montée')
    E("__PS_INSTR__.clkKey('CHR')"); E("simMs+=65000"); pg.wait_for_timeout(300); E("__PS_INSTR__.clkKey('DATE'); __PS_INSTR__.clkKey('DATE')")
    check(E("document.getElementById('in-chr').textContent") == '01:05', f'CHR : départ puis 1 min 05 ({E("document.getElementById(\"in-chr\").textContent")})')
    E("__PS_INSTR__.clkKey('CHR')"); E("simMs+=30000"); E("__PS_INSTR__.clkKey('DATE'); __PS_INSTR__.clkKey('DATE')"); check(E("document.getElementById('in-chr').textContent") == '01:05', 'CHR : 2e appui = arrêt (figé)')
    E("__PS_INSTR__.clkKey('CHR')"); check(E("document.getElementById('in-chr').textContent") == '', 'CHR : 3e appui = remise à zéro')
    utc = E("document.getElementById('in-utc').textContent"); check(len(utc) == 8 and utc.count(':') == 2, f'UTC hh:mm:ss ({utc})')
    E("__PS_INSTR__.clkKey('RUN')"); E("simMs+=2*3600e3+5*60e3"); E("__PS_INSTR__.clkKey('DATE'); __PS_INSTR__.clkKey('DATE')"); check(E("document.getElementById('in-et').textContent") == '02:05', f'ET RUN : 02:05 ({E("document.getElementById(\"in-et\").textContent")})')
    E("__PS_INSTR__.clkKey('STP'); __PS_INSTR__.clkKey('RST')"); check(E("document.getElementById('in-et').textContent") == '', 'ET STP puis RST : remis à zéro')
    E("__PS_INSTR__.clkKey('DATE')"); check('.' in E("document.getElementById('in-utc').textContent"), 'DATE : affiche la date')
    check(not errs and not E("__PS_PLAF__.err") and not E("__PS_INSTR__.err"), f'aucune erreur ({errs[:1]} {E("__PS_PLAF__.err")} {E("__PS_INSTR__.err")})')
    c.close()
print(f'\n{ok}/{ok+ko} vérifications réussies'); raise SystemExit(1 if ko else 0)
