/**
 * Simulateur : le moteur d'origine (V10.42.1) tourne tel quel dans un cadre isolé.
 * Rien n'est perdu pendant la migration ; chaque module porté en TypeScript le remplacera ensuite.
 * Version autonome : le moteur est intégré au fichier (window.__PT_LEGACY__) et chargé par srcdoc.
 *
 * #/simulateur/<action> lance directement une action des cours (mêmes actions que l'Académie d'origine,
 * fonction act() de acad.js) : auto, guide, exam, brief, sys:<appareil>[:<scène>], doc:<document>.
 * #/simulateur/ac:<appareil> ouvre directement l'écran de départ du simulateur (appareil, mission, heure, Démarrer),
 * avec cet appareil déjà choisi (bouton « Simulateur » de la fiche de l'appareil), sans autre étape :
 * l'écran s'ouvre sur la liste des appareils, carte de l'appareil choisie au centre et entourée (un toucher lance son parcours).
 * #/simulateur/go:<appareil>:<parcours>:<mode> lance un parcours validé sur la page Parcours, par les boutons du menu
 * d'origine (même suite qu'aujourd'hui : dossier de vol, puis parcours dans le mode choisi).
 */
import { REPERES } from '../cours/plan/plan';
import { useEffect, useMemo, useRef, useState } from 'react';
import { apiAvailable } from '../auth';
import { installRadioExt } from '../legacy-ext/radio';
import { installMeteoExt } from '../legacy-ext/meteo';
import { installTourExt } from '../legacy-ext/tourAvion';
import { installEquipageExt } from '../legacy-ext/equipage';
import { ficheScript, startEarly } from '../legacy-ext/fiche';
import { PONT_EXT, type Pont } from '../legacy-ext/pont';
import { NARRATION_EXT } from '../legacy-ext/narration';
import { PLEINECRAN_EXT } from '../legacy-ext/pleinecran';
import { VUESOL_EXT } from '../legacy-ext/vuesol';
import { MCP777_EXT } from '../legacy-ext/mcp777';
import { EXT_EXT } from '../legacy-ext/exterieur';
import { AUTOPILOTES_EXT } from '../legacy-ext/autopilotes';
import { A350_EXT } from '../legacy-ext/a350poste';
import { POSTERAFALE_EXT } from '../legacy-ext/posterafale';
import { RAFALE3D_EXT } from '../legacy-ext/rafale3d';
import { RAFALE_EXT } from '../legacy-ext/rafale';
import { RAFALE_AT_EXT } from '../legacy-ext/rafaleatelier';
import { SYSTEMES_EXT } from '../legacy-ext/systemes';
import { PREP_EXT } from '../legacy-ext/preparation';
import { ATELIERVOL_EXT } from '../legacy-ext/ateliervol';
import { CARTES_EXT } from '../legacy-ext/cartes';
import { EMB_EXT } from '../legacy-ext/embarquement';
import { WAIT_EXT } from '../legacy-ext/attente';
import { CHECKLIST_EXT, CHECKLIST_PATCH } from '../legacy-ext/checklist';
import { CONTEXTE_EXT, CONTEXTE_PATCH } from '../legacy-ext/contexte';
import { BRIDGE_EXT } from '../legacy-ext/passerelle';
import { ACCES_EXT } from '../legacy-ext/acces';
import { PAS_EXT } from '../legacy-ext/pas';
import { BATIMENTS_EXT } from '../legacy-ext/batiments';
import { PHOTO3D_EXT } from '../legacy-ext/photo3d';
import { RECAP_EXT } from '../legacy-ext/recap';
import { SORTIE_EXT } from '../legacy-ext/sortie';
import { CHRONO_EXT } from '../legacy-ext/chrono';
import { URGENCES_EXT } from '../legacy-ext/urgences';
import { AIGUILLE_EXT } from '../legacy-ext/aiguille';
import { CENTRESESPACE_EXT } from '../legacy-ext/centresespace';
import { PLAFONDS3D_EXT } from '../legacy-ext/plafonds3d';
import { LIVREES_EXT } from '../legacy-ext/livrees';
import { MOI_EXT } from '../legacy-ext/moncorps';
import { NUITCABINE_EXT } from '../legacy-ext/cabinenuit';
import { FOND_EXT, fondPatch } from '../legacy-ext/arriereplan';
import { DEFAUTS_EXT, defautsPatch } from '../legacy-ext/definitions';
import { VISITE_EXT } from '../legacy-ext/visites';
import { ECOLEVX_EXT, ecoleVxPatch } from '../legacy-ext/vexin';
import { REGLESVOL_EXT } from '../legacy-ext/regles';
import { REGLES777_EXT, regles777Patch } from '../legacy-ext/retrait777';
import { avioPatch } from '../legacy-ext/avionique3d';
import F1W from '../../assets/films/film1.webm'; import F1M from '../../assets/films/film1.mp4';
import F2W from '../../assets/films/film2.webm'; import F2M from '../../assets/films/film2.mp4';
import F3W from '../../assets/films/film3.webm'; import F3M from '../../assets/films/film3.mp4';
import F4W from '../../assets/films/film4.webm'; import F4M from '../../assets/films/film4.mp4';
import { INTERACTIONS_EXT } from '../legacy-ext/interactions';
import { VIE_EXT } from '../legacy-ext/vie';
import { VISAGES_EXT } from '../legacy-ext/visages';
import { HAUTCIEL_EXT } from '../legacy-ext/hautciel';
import { SURVOL_EXT, PAYS_DATA } from '../legacy-ext/survol';
import { TRAJECTOIRES_EXT, trajPatch } from '../legacy-ext/trajectoires';
import { POSTEVIVANT_EXT } from '../legacy-ext/postevivant';
import { POSTE777_EXT } from '../legacy-ext/poste777';
import { POSTE320_EXT } from '../legacy-ext/poste320';
import { POSTE350_EXT } from '../legacy-ext/poste350';
import { POSTE330_EXT } from '../legacy-ext/poste330';
import { ACCUEIL_EXT } from '../legacy-ext/accueil';
import { OMBRES_EXT } from '../legacy-ext/ombres';
import { THERMIQUE_EXT } from '../legacy-ext/thermique';
import { PLACE_EXT } from '../legacy-ext/place';
import { INTROV_EXT } from '../legacy-ext/introduction';
import SALLE_IMG from '../../assets/salle_preparation.jpg';
(window as unknown as Record<string, unknown>).__PS_SALLE_IMG__ = SALLE_IMG;
import { CONTACT_EXT } from '../legacy-ext/contact';
import { AMENAGEMENTS_EXT } from '../legacy-ext/amenagements';
import { REACTIONS_EXT, annoncesPatch } from '../legacy-ext/reactions';
import { ECRANS777_EXT } from '../legacy-ext/ecrans777';
import { COMMANDES777_EXT } from '../legacy-ext/commandes777';
import { COMMANDESAIRBUS_EXT } from '../legacy-ext/commandesairbus';
import { COHERENCE_EXT, regardPatch } from '../legacy-ext/coherence';
import { STAB_EXT } from '../legacy-ext/stabilite';
import { AMB_EXT } from '../legacy-ext/ambiance';
import { GEO_EXT } from '../legacy-ext/geometrie3d';
import { APPEAR_EXT } from '../legacy-ext/apparence';
import { DIALOGUE_EXT } from '../legacy-ext/dialogue';
import { CORPS_EXT } from '../legacy-ext/corps';
import { HUMAN_EXT, HUMAN_DATA_OBJ } from '../legacy-ext/humains';
import { EXPORTS_EXT } from '../legacy-ext/exports';
import { SUP3D_EXT } from '../legacy-ext/sup3d';
import { MARCHE_EXT } from '../legacy-ext/marche';
import { TENUE_EXT } from '../legacy-ext/tenue';
import { SOL_EXT, solPatch } from '../legacy-ext/sol';
import { SOUSTITRES_EXT } from '../legacy-ext/soustitres';
import { FENETRES_EXT } from '../legacy-ext/fenetres';
import { ENQUETE_EXT } from '../legacy-ext/enquete';
import { MASQUES_EXT } from '../legacy-ext/masques';
import { ENGINS_EXT } from '../legacy-ext/engins';
import { BORD_EXT } from '../legacy-ext/bord';
import { BORDMEUBLES_EXT } from '../legacy-ext/bordmeubles';
import { BORDRENDU_EXT } from '../legacy-ext/bordrendu';
import { PORTEAVIONS3D_EXT } from '../legacy-ext/porteavions3d';
import { PORTEAVIONS_EXT } from '../legacy-ext/porteavions';
import { SECURITE_EXT } from '../legacy-ext/securite';
import { ETUDES_EXT } from '../legacy-ext/etudes';
import { LEARJET_EXT } from '../legacy-ext/learjet';
import { SALLE3D_EXT } from '../legacy-ext/salle3d';
import { PHYSIQUE_EXT } from '../legacy-ext/physique';
import { EXTERIEUR3D_EXT } from '../legacy-ext/exterieur3d';
import { AEROPORT3D_EXT } from '../legacy-ext/aeroport3d';
import { POSTE3DRENDU_EXT } from '../legacy-ext/poste3drendu';
import { CABINELUM_EXT } from '../legacy-ext/cabinelum';
import { METEO3D_EXT } from '../legacy-ext/meteo3d';
import { CIEL3D_EXT } from '../legacy-ext/ciel3d';
import { ATMOS_EXT } from '../legacy-ext/atmos';
import { RELIEF_EXT, SOL_AVANT, SOL_APRES } from '../legacy-ext/relief';
import { CHAMP_EXT } from '../legacy-ext/champ';
import { PROFIL_EXT } from '../legacy-ext/profil';
import { AERONEFS_EXT } from '../legacy-ext/aeronefs';
import { AVATAR_EXT } from '../legacy-ext/avatar';
import { SON_EXT } from '../legacy-ext/son';
import { SCENARIOS } from '../cours/pro/scenarios';
import { t } from '../cours/pro/outils';
import { ALERTES3D_EXT } from '../legacy-ext/alertes3d';
import { MOBILE_EXT } from '../legacy-ext/mobile';
import { BULLES_EXT } from '../legacy-ext/bulles';
import { RENDU2D_EXT } from '../legacy-ext/rendu2d';
import { ETAPES_EXT } from '../legacy-ext/etapes';
import { MCDU_EXT } from '../legacy-ext/mcdu';
import { EQUIPEMENTS_EXT } from '../legacy-ext/equipements';
import { PLAFONNIER_EXT } from '../legacy-ext/plafonnier';
import { INSTRUMENTS_EXT } from '../legacy-ext/instruments';
import { COMPTEUR_EXT } from '../legacy-ext/compteur';
import { THEME_EXT } from '../legacy-ext/theme';
import { INCIDENTS_EXT } from '../legacy-ext/incidents';
import { MENUCOURS_EXT } from '../legacy-ext/menucours';
import { COMPRIS_EXT } from '../legacy-ext/compris';
import { POSTERELIEF_EXT, POSTE_DATA_OBJ } from '../legacy-ext/posterelief';
import { PLANCHE2D_EXT } from '../legacy-ext/planche2d';
import { MICRO_EXT } from '../legacy-ext/micro';
import { DOCSMIS_EXT } from '../legacy-ext/docsmis';
import { ECOLE_EXT } from '../legacy-ext/ecole';
import { INTERIEURS_EXT } from '../legacy-ext/interieurs';
import { CABEMBARQ_EXT } from '../legacy-ext/cabembarq';
import { CONV_EXT } from '../legacy-ext/conversations';
import { TRANSITION_EXT } from '../legacy-ext/transition';
import { VITRAGES_EXT } from '../legacy-ext/vitrages';
import { AXEPISTE_EXT } from '../legacy-ext/axepiste';
import { ROULAGE_EXT } from '../legacy-ext/roulage';
import { VIEABORD_EXT } from '../legacy-ext/vieabord';
import { HANGARS_EXT } from '../legacy-ext/hangars';
import { THEMES_EXT } from '../legacy-ext/themes';
import { sansAncienMenu } from '../legacy-ext/sansancien';
import { DIRECT } from '../legacy-ext/direct';
import { revenir } from '../components/BackButton';
import { SOURCES3D_EXT } from '../legacy-ext/sources3d';
import { QUITTER_EXT } from '../legacy-ext/quitter';
import { RETOUR_EXT } from '../legacy-ext/retouretape';
import { SECOURS_EXT, SECOURS_DATA_OBJ } from '../legacy-ext/secours';
import { DECISION_EXT } from '../legacy-ext/decision';
import { MENUBAR_EXT } from '../legacy-ext/menubar';
import { SCANNER_EXT } from '../legacy-ext/scanner';
import { RADIO_EXT } from '../legacy-ext/radiographie';
import { POSTEAT_EXT } from '../legacy-ext/posteatelier';
import { DUREE_EXT } from '../legacy-ext/dureereelle';
import { HELICOS_EXT } from '../legacy-ext/helicos';
import { DESTABILISE_EXT } from '../legacy-ext/destabilise';
import { CONFORMITE_EXT } from '../legacy-ext/conformite';
import { PILOTES_EXT } from '../legacy-ext/pilotes';
import { QUI_EXT } from '../legacy-ext/qui';
import { SAUT_EXT } from '../legacy-ext/saut';
import { PREPGUIDE_EXT } from '../legacy-ext/prepguide';
import FICHES from '../cours/documentaire/fiches.json';
import { expliquer } from '../cours/documentaire/lignes';
import { ESCALE_EXT } from '../legacy-ext/escale';
import { TOURC_EXT } from '../legacy-ext/tourcontrole';
import { scenes as scenesVol, type Vol, type Ligne } from '../cours/comm/scenes';
import { jouer, stop as taire } from '../cours/comm/voix';
import { TETE_EXT } from '../legacy-ext/tete';
import { PHOTOS_EXT } from '../legacy-ext/photos';
import { INSPECT_EXT } from '../legacy-ext/inspection';
import { COLL_EXT } from '../legacy-ext/collisions';
import { OSMR_EXT, osmCore, osmPatch, type OsmData } from '../legacy-ext/aeroportreel';
import OSM_DATA from '../../assets/osm/aeroports.json';
// R3DI : modèles des personnages gardés dans la page (le moteur les lit par window.parent, pas de copie dans le srcdoc)
(window as unknown as { __PS_HUMAN_DATA__: unknown }).__PS_HUMAN_DATA__ = HUMAN_DATA_OBJ;
(window as unknown as { __PS_POSTE_DATA__: unknown }).__PS_POSTE_DATA__ = POSTE_DATA_OBJ;
(window as unknown as { __PS_PAYS_DATA__: unknown }).__PS_PAYS_DATA__ = PAYS_DATA;   // pays, mers et villes (Natural Earth)
(window as unknown as { __PS_SECOURS_DATA__: unknown }).__PS_SECOURS_DATA__ = SECOURS_DATA_OBJ;   // véhicules de secours (Blender)   // modèles GLB des postes (Blender, tools/blender)
import { patchNiveau } from '../legacy-ext/niveau';
import { installTempsExt } from '../legacy-ext/temps';
import { installSiegesExt } from '../legacy-ext/sieges';
import { installCabineExt } from '../legacy-ext/cabine';
import { installFormulesExt } from '../legacy-ext/formules-ext';
import { installTr } from '../tr';
import { installOeilExt } from '../legacy-ext/oeil';
import { installCoursExt } from '../legacy-ext/cours-ext';
import { installMeteoVisExt } from '../legacy-ext/meteo-vis';
import { installHublotsExt } from '../legacy-ext/hublots';
import { installCarteExt } from '../legacy-ext/carte';
import { AIRCRAFT_CREDITS, AIRCRAFT_IMAGES } from '../aircraftImages';
import { CalcPanel } from '../components/CalcPanel';

/** Retouches d'affichage du moteur (version autonome : posées dès le chargement, sans attendre). */
/** Courts films des écrans de cabine : deux formats par film. Adresse complète, car le moteur est dans une page intégrée. */
const FILMS = [[F1W, F1M], [F2W, F2M], [F3W, F3M], [F4W, F4M]].map((f) => f.map((a) => (a.startsWith('data:') ? a : new URL(a, document.baseURI).href)));
const UI_CSS = '#intro .skip{display:none!important}#rtprop{bottom:calc(var(--barh,56px) + 18px)!important}' +
  // 03/12/2026 « la boîte Infos de vol doit être fermable » : la ✕ posait hidden, mais #hud{display:grid} l'emportait
  /* bloc d'étapes (directive 03) : titre sur toute la largeur, chronomètre sur sa propre ligne, toutes les étapes visibles */
  '#abub .ah{flex-wrap:wrap;row-gap:4px}#abub .at{flex:1 1 calc(100% - 150px)}#abub .clk{order:5;flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;text-align:left;font-size:17px}#abub .clk small{display:inline;margin:0;font-size:11.5px}#abub .jstrip{flex-wrap:wrap;overflow:visible}#abub.min .jstrip{display:none}#abub.cmp .jstrip{flex-wrap:nowrap;overflow-x:auto}#hud[hidden],#abub[hidden],#fcu[hidden]{display:none!important}';
const UI_STYLE = '<style id="ps-ui">' + UI_CSS + '</style>';

/** Indicatif radio propre à chaque appareil (F37) : le moteur d'origine donnait « SIMU 01 » au 777, à l'A350 et au C172.
 *  Indicatifs fictifs [SIMULÉ], posés au chargement du moteur sans modifier le fichier d'origine. */
const CSN_OLD = "{a320:'320',lj60:'60',s76:'76',h125:'125',r44:'44'}[ACK]||'01'";
const CSN_NEW = "{a320:'320',b777:'777',a350:'350',a330:'330',rafale:'91',c172:'172',lj60:'60',s76:'76',h125:'125',r44:'44'}[ACK]||'01'";
/** F21 : trois fonctions du moteur audio (privées à son script) rendues accessibles à l'extension météo : état météo sonore
 *  à la position de l'avion, éclair, tonnerre. Ajout au chargement, fichier d'origine inchangé. */
const SND_OLD = 'SND.panel=sndPanel;';
const SND_NEW = 'SND.panel=sndPanel; SND.wxHere=wxHere; SND.lightning=lightning; SND.thunder=thunder;';
/* Météo à l'avion cohérente (13/12/2026, capture de l'auteur : grosses gouttes sur le pare-brise par −2 °C sous la neige) :
   la turbulence n'ajoute plus de « pluie » quand il neige par température négative ou nulle, et les cellules de précipitations
   stratiformes (pluie, neige continues) ne comptent plus comme orages (pas d'éclairs ni de tonnerre sous une simple averse de neige). */
const WXH_OLD1 = 'if(WXR.turb>0.05){ o.rain=Math.max(o.rain,cl(WXR.turb*1.3,0,1.6));';
/* 13/12 18:08 (capture : gouttes sur le pare-brise sous un ciel bleu) : la turbulence ne crée plus du tout de pluie ; la pluie vient du METAR et des cellules */
const WXH_NEW1 = 'if(false&&WXR.turb>0.05){ o.rain=Math.max(o.rain,cl(WXR.turb*1.3,0,1.6));';
const WXH_OLD2 = 'for(const c of WXR.cells||[]) if(c.d!=null&&c.d<90){';
const WXH_NEW2 = 'for(const c of WXR.cells||[]) if(c.d!=null&&c.d<90&&!c.strat){';
/** TA1 : plus de bip de recul de véhicule (« signal sonore ») pendant la visite à pied. TA2 : documents du dossier de vol
 *  accessibles à la tablette (DOCS.D). Ajouts au chargement, fichier d'origine inchangé. */
/** MET2 : densité de l'air réelle (température et QNH du METAR), voir legacy-ext/meteo.ts (__PS_RHOK__). */
const RHO_OLD = 'const isaRho=h=>isaP(Math.max(-500,h))/(287.05*isaT(Math.max(-500,h)));';
const RHO_NEW = 'const isaRho=h=>isaP(Math.max(-500,h))/(287.05*isaT(Math.max(-500,h)))*(window.__PS_RHOK__?window.__PS_RHOK__(h):1);';
const BEEP_OLD = 'if(onApt&&walk&&t>ST.beepT){ ST.beepT=t+25+R()*40; beeper(); }';
const DOCS_OLD = 'window.DOCS={ctx:()=>ctx(),';
const DOCS_NEW = 'window.DOCS={D,ctx:()=>ctx(),';
// Déroulé (02/12/2026, « la partie "Bonjour commandant, la cabine est prête…" se répète ») : l'annonce du chef de cabine
// n'est dite qu'une fois par vol (même appareil, même mission, 30 min) ; une annonce de phase (roulage, montée, croisière,
// descente, approche, arrivée) n'est pas répétée si la même phase revient dans les 3 minutes (sauts d'étapes, retours en arrière).
const ONCE_OLD = "function stepHooks(t){ if(typeof GD==='undefined'";
const ONCE_NEW = "window.__PS_ONCE__=function(k,ms){ try{ const id=(typeof ACK!=='undefined'?ACK:'')+'|'+((typeof MI!=='undefined'&&MI)?(MI.t||MI.n||MI.dest||''):'')+'|'+k, M=window.__PS_ONCEM__||(window.__PS_ONCEM__={}), now=Date.now(); if(M[id]&&now-M[id]<ms) return false; M[id]=now; return true; }catch(e){ return true; } };\nfunction stepHooks(t){ if(typeof GD==='undefined'";
const HELLO_OLD = "if(AL()) setTimeout(()=>say('pnc','Bonjour commandant.";
const HELLO_NEW = "if(AL()&&window.__PS_ONCE__('pnc-bonjour',1800000)) setTimeout(()=>say('pnc','Bonjour commandant.";
const PA_OLD = 'function paEvent(ph,prev){ ';
const PA_NEW = "function paEvent(ph,prev){ if(window.__PS_ONCE__&&!window.__PS_ONCE__('pa-'+ph,180000)) return; ";
/** Le moteur d'origine charge three.js depuis un CDN (empreinte vérifiée) ; dans le site, c'est la copie locale, identique. */
const THREE_CDN = /<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"[^>]*><\/script>/;
const prepare = (html: string, start = false, action?: string) =>
  defautsPatch(fondPatch(avioPatch(regles777Patch(ecoleVxPatch(osmPatch(trajPatch(annoncesPatch(regardPatch(solPatch(patchNiveau(sansAncienMenu(html)))))))))))).replace(THREE_CDN, '<script src="vendor/three/three.min.js"></script>').replace('</head>', () => osmCore((window as unknown as { __PT_OSM__?: OsmData }).__PT_OSM__ || OSM_DATA) + '</head>').replace(ONCE_OLD, ONCE_NEW).replace(HELLO_OLD, HELLO_NEW).replace(PA_OLD, PA_NEW).replace('</head>', UI_STYLE + '</head>').replace(CSN_OLD, CSN_NEW).replace(SND_OLD, SND_NEW).replace(WXH_OLD1, WXH_NEW1).replace(WXH_OLD2, WXH_NEW2).replace(BEEP_OLD, '').replace(DOCS_OLD, DOCS_NEW).replace(RHO_OLD, RHO_NEW)
    // Nom du projet (décision de l'auteur du 20/11 18:46) et bouton Introduction au-dessus d'« Académie » (19:03), dès le chargement
    .replace('<h1>SIMULATEUR <b>PLANE TRAJECTORIES</b></h1>', '<h1>SIMULATEUR <b>COCKPIT SCHOOL</b></h1>')
    /* bouton « Démarrer » des scénarios (cartes sc-…) : repli par le NOM startMission, pour passer par toutes ses extensions (météo, Rafale…) */
    .replace('return _go&&_go.apply(this,arguments); }; }', 'return startMission(); }; }')
    /* saut vers une étape sans mouvement propre (vérification en croisière, par exemple) : l'appareil est mis là où l'étape précédente le laisse, au lieu de rester au parking (28/12/2026, tous les vols) */
    .replace("let where=null; try{ where=place(k); }catch(e)", "let where=null; try{ where=place(k); if(!where){ let j=k; while(--j>=0&&!GD.steps[j].fly); if(j>GD.i) where=place(j); } }catch(e)")
    .replace('<h1>✈ PLANE TRAJECTORIES · Introduction</h1>', '<h1>✈ COCKPIT SCHOOL · Introduction</h1>')
    .replace('b.onclick=home; box.prepend(b); } }', "b.onclick=home; const ac=box.querySelector('.acad-b'); if(ac) ac.before(b); else box.prepend(b); } }")
    // Bas du poste (demande de l'auteur du 20/11 20:53 : « vide sous les pieds ») : planche, pylône, plancher et parois basses
    // sous la casquette, pour les 8 appareils ; visibles quand les écrans 2D sont masqués. Formes simplifiées, cotes [ESTIMÉ].
    .replace("  try{ detail(g,k,cx); }catch(e){ console.warn('poste détaillé',e); }", "  try{ detail(g,k,cx); }catch(e){ console.warn('poste détaillé',e); } try{ window.__PS_LOWER__&&__PS_LOWER__(g,k,cx,box,M); }catch(e){ console.warn('bas du poste',e); }")
    // Fin du parcours (demande de l'auteur du 20/11 23:21) : après les dernières procédures, tous les écrans se referment
    .replace("GD.on=false; renderGuide(); flash('Parcours terminé','am'); return;", "GD.on=false; renderGuide(); flash('Parcours terminé','am'); try{ window.__PS_ENDALL__&&__PS_ENDALL__(); }catch(e){} return;")
    .replace(/<\/body>(?![\s\S]*<\/body>)/, () => '<script>' + PONT_EXT + '</script>' + ficheScript(AIRCRAFT_IMAGES, start, AIRCRAFT_CREDITS) + '<script>' + NARRATION_EXT + '</script><script>' + COHERENCE_EXT + '</script><script>' + REACTIONS_EXT + '</script><script>' + PLEINECRAN_EXT + '</script><script>' + VUESOL_EXT + '</script><script>' + MCP777_EXT + '</script><script>' + EXT_EXT + '</script><script>' + AUTOPILOTES_EXT + '</script><script>' + QUI_EXT + '</script><script>' + SAUT_EXT + '</script><script>' + ESCALE_EXT + '</script><script>' + TOURC_EXT + '</script><script>' + A350_EXT + '</script><script>' + RAFALE3D_EXT + '</script><script>' + POSTERAFALE_EXT + '</script><script>' + RAFALE_EXT + '</script><script>' + SYSTEMES_EXT + '</script><script>' + PREP_EXT + '</script><script>' + PREPGUIDE_EXT + '</script><script>' + ATELIERVOL_EXT + '</script><script>' + RAFALE_AT_EXT + '</script><script>' + CARTES_EXT + '</script><script>' + EMB_EXT + '</script><script>' + WAIT_EXT + '</script><script>' + CHECKLIST_EXT + '</script><script>' + CONTEXTE_EXT + '</script><script>' + ACCES_EXT + '</script><script>' + PAS_EXT + '</script><script>' + BRIDGE_EXT + '</script><script>' + STAB_EXT + '</script><script>' + AMB_EXT + '</script><script>' + CONTACT_EXT + '</script><script>' + GEO_EXT + '</script><script>' + AMENAGEMENTS_EXT + '</script><script>' + APPEAR_EXT + '</script><script>' + CORPS_EXT + '</script><script>' + VIE_EXT + '</script><script>' + DIALOGUE_EXT + '</script><script>' + TENUE_EXT + '</script><script>' + HUMAN_EXT + '</script><script>' + VISAGES_EXT + '</script><script>' + AVATAR_EXT + '</script><script>' + EXPORTS_EXT + '</script><script>' + SUP3D_EXT + '</script><script>' + MARCHE_EXT + '</script><script>' + SALLE3D_EXT + '</script><script>' + PHYSIQUE_EXT + '</script><script>' + EXTERIEUR3D_EXT + '</script><script>' + AEROPORT3D_EXT + '</script><script>' + POSTE3DRENDU_EXT + '</script><script>' + CABINELUM_EXT + '</script><script>' + METEO3D_EXT + '</script><script>' + ATMOS_EXT + '</script><script>' + CIEL3D_EXT + '</script><script>' + ALERTES3D_EXT + '</script><script>' + MOBILE_EXT + '</script><script>' + BULLES_EXT + '</script><script>' + RENDU2D_EXT + '</script><script>' + ETAPES_EXT + '</script><script>' + MCDU_EXT + '</script><script>' + EQUIPEMENTS_EXT + '</script><script>' + PLAFONNIER_EXT + '</script><script>' + INSTRUMENTS_EXT + '</script><script>' + COMPTEUR_EXT + '</script><script>' + SCANNER_EXT + '</script><script>' + RADIO_EXT + '</script><script>' + POSTEVIVANT_EXT + '</script><script>' + POSTE777_EXT + '</script><script>' + POSTE320_EXT + '</script><script>' + POSTE350_EXT + '</script><script>' + POSTE330_EXT + '</script><script>' + PLAFONDS3D_EXT + '</script><script>' + ACCUEIL_EXT + '</script><script>' + OMBRES_EXT + '</script><script>' + THERMIQUE_EXT + '</script><script>' + PLACE_EXT + '</script><script>' + INTROV_EXT + '</script><script>' + AIGUILLE_EXT + '</script><script>' + URGENCES_EXT + '</script><script>' + CHRONO_EXT + '</script><script>' + TRAJECTOIRES_EXT + '</script><script>' + SORTIE_EXT + '</script><script>' + RECAP_EXT + '</script><script>' + POSTEAT_EXT + '</script><script>' + DUREE_EXT + '</script><script>' + TETE_EXT + '</script><script>' + PHOTOS_EXT + '</script><script>' + INSPECT_EXT + '</script><script>' + COLL_EXT + '</script><script>' + OSMR_EXT + '</script><script>' + THEME_EXT + '</script><script>' + MICRO_EXT + '</script><script>' + DOCSMIS_EXT + '</script><script>' + ECOLE_EXT + '</script><script>' + INTERIEURS_EXT + '</script><script>' + CABEMBARQ_EXT + '</script><script>' + CONV_EXT + '</script><script>' + TRANSITION_EXT + '</script><script>' + VITRAGES_EXT + '</script><script>' + AXEPISTE_EXT + '</script><script>' + ROULAGE_EXT + '</script><script>' + VIEABORD_EXT + '</script><script>' + INTERACTIONS_EXT + '</script><script>' + VISITE_EXT + '</script><script>' + ECOLEVX_EXT + '</script><script>' + REGLESVOL_EXT + '</script><script>' + REGLES777_EXT + '</script><script>' + HANGARS_EXT + '</script><script>' + THEMES_EXT + '</script><script>' + SOURCES3D_EXT + '</script><script>' + QUITTER_EXT + '</script><script>' + RETOUR_EXT + '</script><script>' + SECOURS_EXT + '</script><script>' + DECISION_EXT + '</script><script>' + MENUBAR_EXT + '</script><script>' + FENETRES_EXT + '</script><script>' + SOUSTITRES_EXT + '</script><script>' + SON_EXT + '</script><script>' + RELIEF_EXT + '</script><script>' + PHOTO3D_EXT + '</script><script>' + BATIMENTS_EXT + '</script><script>' + SOL_EXT + '</script><script>' + CHAMP_EXT + '</script><script>' + PROFIL_EXT + '</script><script>' + ENQUETE_EXT + '</script><script>' + MASQUES_EXT + '</script><script>' + ENGINS_EXT + '</script><script>' + BORD_EXT + '</script><script>' + BORDMEUBLES_EXT + '</script><script>' + BORDRENDU_EXT + '</script><script>' + PORTEAVIONS3D_EXT + '</script><script>' + PORTEAVIONS_EXT + '</script><script>' + SECURITE_EXT + '</script><script>' + ETUDES_EXT + '</script><script>' + LEARJET_EXT + '</script><script>' + INCIDENTS_EXT + '</script><script>' + MENUCOURS_EXT + '</script><script>' + AERONEFS_EXT + '</script><script>' + COMPRIS_EXT + '</script><script>' + POSTERELIEF_EXT + '</script><script>' + ECRANS777_EXT + '</script><script>' + PLANCHE2D_EXT + '</script><script>' + HELICOS_EXT + '</script><script>' + DESTABILISE_EXT + '</script><script>' + PILOTES_EXT + '</script><script>' + CONFORMITE_EXT + '</script><script>' + COMMANDES777_EXT + '</script><script>' + COMMANDESAIRBUS_EXT + '</script><script>' + SURVOL_EXT + '</script><script>' + CENTRESESPACE_EXT + '</script><script>' + HAUTCIEL_EXT + '</script><script>' + LIVREES_EXT + '</script><script>window.__PS_VIDEOS__=' + JSON.stringify(FILMS) + ';' + MOI_EXT + '</script><script>' + NUITCABINE_EXT + '</script><script>' + FOND_EXT + '</script><script>' + DEFAUTS_EXT + '</script></body>')
    .replace(/<body( [^>]*)?>/, (b) => b + DIRECT(action) + (start ? startEarly() : ''))
    // « Calculs du vol » renommé « Formulaires de calculs du vol » (demande de l'auteur du 24/11/2026 17:53)
    .replaceAll('Calculs du vol', 'Formulaires de calculs du vol')
    // petits appareils (06/12/2026) : pompes carburant nécessaires au démarrage (Learjet : STBY PUMP ; H125 : FUEL PUMP ; S-76 : BOOST)
    .replace("canStart=st&&!cut&&S.n2[i]>=0.1; keep=!cut; }", "canStart=st&&!cut&&S.n2[i]>=0.1&&!!SYS['stbyP'+(i?'R':'L')]; keep=!cut; }")
    .replace("else if(ACK==='h125'){ canStart=pw&&SYS.start1&&SYS.fuelSO==='OPEN';", "else if(ACK==='h125'){ canStart=pw&&SYS.start1&&SYS.fuelSO==='OPEN'&&!!SYS.fuelPump;")
    .replace("canStart=pw&&SYS['start'+(i+1)]&&SYS['ecl'+(i+1)]!=='OFF'&&SYS['fsv'+(i+1)]==='OPEN';", "canStart=pw&&SYS['start'+(i+1)]&&SYS['ecl'+(i+1)]!=='OFF'&&SYS['fsv'+(i+1)]==='OPEN'&&!!SYS['boost'+(i+1)];")
    // A350 : deux circuits hydrauliques (VERT, JAUNE), pas de BLEU, sur les deux pages HYD de l'écran système
    .replace("[['GREEN',E.G,0.2],['BLUE',E.B,0.5],['YELLOW',E.Y,0.8]].forEach(", "(ACK==='a350'?[['GREEN',E.G,0.3],['YELLOW',E.Y,0.7]]:[['GREEN',E.G,0.2],['BLUE',E.B,0.5],['YELLOW',E.Y,0.8]]).forEach(")
    .replace("['YELLOW',s.yP,260,'ENG 2',s.es[1]===2&&s.hEP2]].forEach(", "['YELLOW',s.yP,260,'ENG 2',s.es[1]===2&&s.hEP2]].filter(r=>ACK!=='a350'||r[0]!=='BLUE').forEach(")
    // pilotes automatiques (06/12/2026) : axe arrière du localizer (REV / BC), demi-inclinaison (1/2 BANK), amortisseur de lacet (YD)
    .replace("if(IL2&&IL2.d<40000) tgt=", "if(IL2&&AP.bc&&IL2.d<40000){ const R0=rwStart(MI.dest,MI.destRw), lb=wrapPi((brg(st.lat,st.lon,R0.lat,R0.lon)-wrap360(IL2.crs+180))*D2R)*R2D; tgt=wrap360(IL2.crs+180+clamp(lb*3.5,-35,35)); } else if(IL2&&IL2.d<40000) tgt=")
    // peinture du fuselage calculée point par point : voir legacy-ext/livrees.ts
    .replace("g.setAttribute('color',new T.Float32BufferAttribute(cols,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }\n/* surface portante", "g.setAttribute('color',new T.Float32BufferAttribute(cols,3)); g.setIndex(idx); g.computeVertexNormals(); if(colorFn&&cols.some((c,i)=>Math.abs(c-cols[i%3])>0.02)){ const z0=st[0].z, z1=st[st.length-1].z, lv=[]; st.forEach(s=>{ for(let j=0;j<=seg;j++) lv.push((s.z-z0)/(z1-z0),j/seg); }); g.setAttribute('lv',new T.Float32BufferAttribute(lv,2)); g.userData.livree={st,f:colorFn,z0,z1}; } return g; }\n/* surface portante")
    // Rafale : les limites d'assiette (30°), de pente et de cadence en place sont celles d'un avion de ligne ; un avion de combat se cabre bien plus et bien plus vite [ESTIMÉ]
    .replace('gamT=AP.gamHold; }\n    const CLreq', "gamT=AP.gamHold; if(ACK==='rafale'&&Math.abs(pin)>0.04) gamT=AP.gamHold=clamp(st.gam+pin*0.14,-1.2,1.3); }\n    const CLreq")
    .replace('thT=clamp(thT,-15*D2R,30*D2R);', "thT=ACK==='rafale'?clamp(thT,-70*D2R,80*D2R):clamp(thT,-15*D2R,30*D2R);")
    .replace("const thR=(lawNow(a)==='fbw'?3:4)*D2R;", "const thR=(ACK==='rafale'?10:lawNow(a)==='fbw'?3:4)*D2R;")
    .replace("phT=clamp(e*1.6,nearG?-3:-25,nearG?3:25)*D2R", "BLIM=(typeof SYS!=='undefined'&&SYS.halfBank?12.5:25), phT=clamp(e*1.6,nearG?-3:-BLIM,nearG?3:BLIM)*D2R")
    .replace("if(IL&&IL.d<40000&&(AP.gsCap||IL.gs>-0.25)){", "if(IL&&!AP.bc&&IL.d<40000&&(AP.gsCap||IL.gs>-0.25)){")
    .replace("else { st.ph+=rin*22*D2R*dt; st.ph=clamp(st.ph,-85*D2R,85*D2R); }", "else { st.ph+=rin*22*D2R*dt; st.ph=clamp(st.ph,-85*D2R,85*D2R); }\n    try{ if(window.__PS_DUTCH__) window.__PS_DUTCH__(st,dt,a); }catch(e){}")
    // DUREE-VOL (05/12/2026) : deux durées seulement, toujours réelles : temps réel (1 h = 1 h) ou accéléré (1 h = 10 min)
    .replace('<option value="real">Durées réelles (×1)</option><optgroup label="Temps accéléré (durées réelles)"><option value="2">×2</option><option value="5">×5</option><option value="10">×10</option><option value="20">×20</option><option value="30">×30</option><option value="50">×50</option></optgroup><option value="fast" selected>Étapes courtes (sans durée réelle)</option>', '<option value="real" selected>Temps réel (1 h = 1 h)</option><option value="6">Accéléré : 1 h = 10 min</option>')
    .replace("const std=['2','5','10','20','30','50']", "const std=['6']")
    .replace("if(!window.DUR_ON){ sel.value='fast'; return; }", "if(!window.DUR_ON){ sel.value='real'; return; }")
    .replace("s2.value='fast'; window.DUR_ON=false; window.TREAL=false;", "s2.value='6'; window.DUR_ON=true; window.TREAL=true; window.RSEL=6; try{ setRate(6); }catch(e){}")
    .replace("if(v==='real') flash('Durées réelles : chaque étape dure son temps réel (dossier de vol ≈ 30 min, devis ≈ 20 min…). Accélérez avec ×2 à ×50.','am'); else if(v!=='fast') flash('Temps accéléré ×'+v+' : durées réelles divisées par '+v,'am'); else flash('Étapes courtes : pas de durée réelle minimale','am');", "if(v==='real') flash('Temps réel : le vol dure sa vraie durée (Paris → La Réunion ≈ 11 h).','am'); else flash('Accéléré : 1 h de vol = 10 min réelles (Paris → La Réunion ≈ 1 h 50).','am');")
    // météo choisie (module Incidents et exercices, 05/12/2026) : appliquée là où est l'avion, pas seulement près des aéroports
    .replace("if(near&&near[0]<70&&agl<9000){ const m=near[1];", "const SEL=window.__PS_WXSEL__?window.__PS_WXSEL__(agl):null; if(SEL||(near&&near[0]<70&&agl<9000)){ const m=SEL||near[1];")
    .replace("for(const c of WXR.cells||[]) if(c.d!=null&&c.d<90){", "for(const c of WXR.cells||[]) if(c.d!=null&&c.d<90&&!c.strat){")
    // zones météo choisies sur la carte de position en vol et sur la TEMSI
    .replace("\n  // aéroports et pistes\n", "\n  try{ if(window.__PS_MAPWX__) window.__PS_MAPWX__(g,P,kpp,w,h); }catch(e){}\n  // aéroports et pistes\n")
    .replace("const svgW=(p,inner,title)=>`<svg viewBox=\"0 0 ${p.W} ${p.H}\" role=\"img\" aria-label=\"${title}\"><rect width=\"${p.W}\" height=\"${p.H}\" fill=\"#f6fbff\"/>${inner}", "const svgW=(p,inner,title)=>`<svg viewBox=\"0 0 ${p.W} ${p.H}\" role=\"img\" aria-label=\"${title}\"><rect width=\"${p.W}\" height=\"${p.H}\" fill=\"#f6fbff\"/>${(title==='TEMSI'||title==='WINTEM'||title==='Carte de route')&&window.__PS_DOCBG__?window.__PS_DOCBG__(p):''}<g data-prj=\"${[p.x0,p.x1,p.y0,p.y1,p.W,p.H].join(',')}\"></g>${inner}${(title==='TEMSI'||title==='Carte de route')&&window.__PS_DOCWX__?window.__PS_DOCWX__(p,XY):''}")
    // cartes des documents recadrées sur le trajet de la mission (06/12/2026) : Paris ↔ La Réunion n'était pas dans le cadre Atlantique
    .replace("function proj(c){ return c.fw?{x0:-80,x1:6,y0:36,y1:60,W:820,H:440}:{x0:-74.08,x1:-73.74,y0:40.55,y1:40.73,W:820,H:440}; }", "function proj(c){ const NA={x0:-80,x1:6,y0:36,y1:60,W:820,H:440}; if(!c.fw) return {x0:-74.08,x1:-73.74,y0:40.55,y1:40.73,W:820,H:440}; try{ const r=route(c)||[], P=r.map(q=>typeof q[0]==='string'?[q[1],q[2]]:[q[0],q[1]]).filter(q=>isFinite(q[0])&&isFinite(q[1])); if(P.length<2) return NA; let a=Math.min(...P.map(q=>q[0])), b=Math.max(...P.map(q=>q[0])), x=Math.min(...P.map(q=>q[1])), y=Math.max(...P.map(q=>q[1])); if(a>=37&&b<=59&&x>=-79&&y<=5) return NA; const pd=Math.max(2,(b-a)*0.12,(y-x)*0.08); a-=pd*1.3; b+=pd*1.9; x-=pd; y+=pd; const cl=Math.cos((a+b)/2*Math.PI/180), w=(y-x)*cl, h=b-a, k=820/440; if(w/h<k){ const nw=h*k/cl, m=(x+y)/2; x=m-nw/2; y=m+nw/2; } else { const nh=w/k, m=(a+b)/2; a=m-nh/2; b=m+nh/2; } return {x0:x,x1:y,y0:a,y1:b,W:820,H:440}; }catch(e){ return NA; } }")
    // Montée à bord de l'équipage et embarquement des passagers (demande du 06/12/2026 18:12, legacy-ext/embarquement.ts)
    .replace("GD.seen.add(i));}]]},\n {ph:'Cockpit',t:'Monter à bord : poste « cold & dark »'", "GD.seen.add(i));}]]},\n ...(window.__PS_EMB__?[__PS_EMB__.crewStep()]:[]),\n {ph:'Cockpit',t:'Monter à bord : poste « cold & dark »'")
    .replace("return [...C,...P,{ph:'Fin',t:'Mission terminée'", "return [...C,...(window.__PS_EMB__?__PS_EMB__.insPax(P):P),{ph:'Fin',t:'Mission terminée'")
    .replace("return [...Cf,...P,{ph:'Fin',t:'Vol terminé'", "return [...Cf,...(window.__PS_EMB__?__PS_EMB__.insPax(P):P),{ph:'Fin',t:'Vol terminé'")
    .replace("useCrew('a320');\n/* ---------- outils de parcours ---------- */", "useCrew('a320'); window.__PS_CREW__=(k)=>useCrew(k||(typeof ACK!=='undefined'?ACK:'a320')); window.__PS_CREWOF__=(k)=>{ k=KEYOF(k||(typeof ACK!=='undefined'?ACK:'a320')); let sv={}; try{ sv=JSON.parse(localStorage.getItem('sa-crew-'+k)||(k==='a320'?localStorage.getItem('sa-crew'):null)||'{}'); }catch(e){} return sanitize(Object.assign(defFor(k),sv),k); };\n/* ---------- outils de parcours ---------- */")
    // Sous-étapes « Attendre » : avancement ou condition manquante (06/12/2026 18:34, legacy-ext/attente.ts)
    .replace("`<button type=\"button\" class=\"it miss\" data-i=\"${m.i}\" data-j=\"${m.j}\">✗ ${l}<span class=\"go\">", "`<button type=\"button\" class=\"it miss\" data-i=\"${m.i}\" data-j=\"${m.j}\">✗ ${l}${(!m.it[3]&&!m.it[2]&&window.__PS_WAIT__)?__PS_WAIT__.hint(m):''}<span class=\"go\">")
    .replace("if(rate!==R&&!window.FF&&S.onGround", "if(rate!==R&&!window.FF&&!window.__PS_ACCEL__&&S.onGround")
    // Bouton « étape suivante » : passe toujours à l'étape suivante (06/12/2026 20:54)
    .replace("  if(d&&d.left>0&&manual&&GD.on&&i===GD.i+1){ ask(d,i); return; }", "  /* 06/12/2026 20:54 : « le bouton étape suivante DOIT passer à l'étape suivante » — plus de blocage par la durée réelle ; la boîte (×n / J'attends) n'est plus imposée */\n  if(false&&d&&d.left>0&&manual&&GD.on&&i===GD.i+1){ ask(d,i); return; }")
    // Boîte « Durée réelle de l'étape » : ×n accélère vraiment, « J'attends » annule (06/12/2026 20:53)
    .replace("  w.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{ const n=+b.dataset.r; window.RSEL=n; const sel=document.getElementById('b-rate'); if(sel){ sel.value=String(n); } setRate(n); w.remove(); flash('Temps accéléré ×'+n,'am'); WAIT=i; });\n  w.querySelector('[data-k]').onclick=()=>{ w.remove(); WAIT=i; }; }", "  /* 06/12/2026 20:53 : un appui sur ×n accélère le temps pour cette étape (la boîte reste ouverte, bouton choisi en surbrillance, décompte en direct) ;\n     « J'attends » annule l'accélération (retour au rythme choisi) et ferme la boîte ; on passe à l'étape suivante dès que la durée est écoulée.\n     Avant : ×n changeait RSEL, que le gestionnaire du temps réel (temps.ts) ramenait aussitôt à ×1 : la boîte ne réagissait pas. */\n  const H3=w.querySelector('h3'), P=w.querySelector('p');\n  const back=()=>{ if(window.__PS_ACCEL__&&window.__PS_ACCEL__.dur){ window.__PS_ACCEL__=null; try{ setRate(window.DUR_ON?(window.RSEL||1):1); }catch(e){} } };\n  const live=()=>{ if(!document.body.contains(w)) return clearInterval(tk); const x=info(); if(!x||GD.i!==i-1){ w.remove(); return clearInterval(tk); } const A3=window.__PS_ACCEL__, r=A3&&A3.dur?rate:(window.RSEL||1); H3.textContent=x.totT+' — encore '+x.leftT; P.innerHTML=x.what+' En vol réel, l\\'étape suivante ne commence pas avant. '+(A3&&A3.dur?'<b style=\"color:#ffd166\">Temps accéléré ×'+Math.round(rate)+'</b> : ≈ '+T(x.left/Math.max(1,rate))+' réelles. « J\\'attends » annule l\\'accélération.':'Patientez (≈ '+T(x.left/Math.max(1,r))+' à l\\'accélération actuelle) ou accélérez le temps :'); w.querySelectorAll('[data-r]').forEach(b=>{ b.style.borderColor=(A3&&A3.dur&&+b.dataset.r===A3.r)?'#ffd166':'#2b3d50'; b.style.background=(A3&&A3.dur&&+b.dataset.r===A3.r)?'#5a4a12':'#132232'; }); };\n  const tk=setInterval(live,500);\n  w.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{ const n=+b.dataset.r; window.__PS_ACCEL__={dur:1,step:GD.i,r:n}; setRate(n); WAIT=i; flash('Temps accéléré ×'+n+' jusqu\\'à la fin de l\\'étape','am'); live(); });\n  w.querySelector('[data-k]').onclick=()=>{ back(); w.remove(); clearInterval(tk); WAIT=i; }; }")
    .replace("function LAY(small){ const k=small==null?CKEY:KEYOF(small);", "window.__PS_LAY__=(s)=>LAY(s); function LAY(small){ const k=small==null?CKEY:KEYOF(small);")
    // DOCS : titre et existence d'un document (ressources des tâches de la salle de préparation, 07/12/2026)
    .replace("list:()=>Object.keys(D),forStep};", "list:()=>Object.keys(D),title:(k)=>D[k]&&D[k].t,has:(k)=>!!D[k],forStep};")
    // Noms des passagers sur tous les documents (07/12/2026 07:48) : feuille d'équipage nettoyée (par appareil) dans le dossier, liste complétée jusqu'au nombre de passagers, répartition nominative sur le devis de masse
    .replace("Object.assign(LS,keep); } }catch(e){ L={}; }\n let crew={}; try{ crew=JSON.parse(localStorage.getItem('sa-crew')||'{}'); }catch(e){}", "Object.assign(LS,keep); } }catch(e){ L={}; }\n let crew={}; try{ crew=(window.__PS_CREWOF__&&window.__PS_CREWOF__(k))||JSON.parse(localStorage.getItem('sa-crew')||'{}'); }catch(e){}")
    .replace("const keep=L.slice(0,lay.all.length); fillPax(lay,keep,keep.length); c.paxl=", "const keep=L.slice(0,lay.all.length); fillPax(lay,keep,Math.max(keep.length,c.pax)); c.paxl=")
    .replace("SIGNATURE : ______`}; }};\nD.fuel={", "SIGNATURE : ______`+(window.__PS_PAXDOC__?__PS_PAXDOC__(c):'')}; }};\nD.fuel={")
    // Cartes et météo du dossier propres au vol choisi (demande du 06/12/2026 15:45, legacy-ext/cartes.ts)
    .replace("D.route={t:'Carte de route (trajet et points de report)',cat:'Plan de vol',svg:1,gen(c){ const p=proj(c), r=route(c);", "const __H=()=>({XY,grid,rline,svgW,apN,metar,proj,route}); D.route={t:'Carte de route (trajet et points de report)',cat:'Plan de vol',svg:1,gen(c){ const p=proj(c), r=route(c); try{ const o=window.__PS_CARTES__&&__PS_CARTES__.route(c,p,r,__H()); if(o) return o; }catch(e){}")
    .replace("D.temsi={t:'Carte TEMSI (temps significatif)',cat:'Météo',svg:1,gen(c){ const p=proj(c);", "D.temsi={t:'Carte TEMSI (temps significatif)',cat:'Météo',svg:1,gen(c){ const p=proj(c); try{ const o=window.__PS_CARTES__&&__PS_CARTES__.temsi(c,p,route(c),__H()); if(o) return o; }catch(e){}")
    .replace("D.wintem={t:'Carte des vents et températures (WINTEM FL340)',cat:'Météo',svg:1,gen(c){ const p=proj(c);", "D.wintem={t:'Carte des vents et températures (WINTEM FL340)',cat:'Météo',svg:1,gen(c){ const p=proj(c); try{ const o=window.__PS_CARTES__&&__PS_CARTES__.wintem(c,p,route(c),__H()); if(o) return o; }catch(e){}")
    .replace("D.metar={t:'Météo : METAR et TAF (départ, destination, dégagement)',cat:'Météo',gen(c){", "D.metar={t:'Météo : METAR et TAF (départ, destination, dégagement, trajet)',cat:'Météo',gen(c){ try{ const o=window.__PS_CARTES__&&__PS_CARTES__.metar(c,__H()); if(o) return o; }catch(e){}")
    .replace("D.sid={t:'Carte de départ (SID) KJFK piste 31L',cat:'Information aéronautique',svg:1,fw:1,gen(c){", "D.sid={t:'Carte de départ (SID)',cat:'Information aéronautique',svg:1,fw:1,gen(c){ try{ const o=window.__PS_CARTES__&&__PS_CARTES__.sid(c,__H()); if(o) return o; }catch(e){}")
    .replace("D.app={t:'Carte d\\'approche ILS (arrivée)',cat:'Information aéronautique',svg:1,fw:1,gen(c){", "D.app={t:'Carte d\\'approche ILS (arrivée)',cat:'Information aéronautique',svg:1,fw:1,gen(c){ try{ const o=window.__PS_CARTES__&&__PS_CARTES__.app(c,__H()); if(o) return o; }catch(e){}")
    .replace("type:{a350:'A359',a320:'A320',lj60:'LJ60',s76:'S76',h125:'AS50',r44:'R44'}[k]", "type:{a350:'A359',a330:'A339',a320:'A320',b777:'B77W',c172:'C172',rafale:'RFAL',lj60:'LJ60',s76:'S76',h125:'AS50',r44:'R44'}[k]")
    // Voix de synthèse externe éventuelle (TTSX) : même débit posé que les autres voix (24/11/2026)
    .replace("rate:rateV||1.05,voice:'glassy'", "rate:rateV||0.92,voice:'glassy'")
    // Check-list (demandes de l'auteur du 24/11/2026 20:53 et 20:56) : « Faire » et « Y aller → » ne ferment plus le panneau ;
    // il se met à jour et montre la sous-étape manquante suivante.
    .replace("window.CRASHFX={clear,get on(){ return !!FX; }};", "window.CRASHFX={clear,get on(){ return !!FX; },get fx(){ return FX; }};")   // épave et feux : secours.ts
    // retour à une étape sans relancer la mission (retouretape.ts) : les cases des étapes à refaire se décochent
    .replace("window.CKL={mark:(i,j)=>{", "window.CKL={raz:(n)=>{ [...DONE].forEach(x=>{ if(+String(x).split('|')[1]>=n) DONE.delete(x); }); },mark:(i,j)=>{")
    // atelier des systèmes : la réplique suivante attend la fin réelle de la voix
    .replace("if(DLG.cur&&now<DLG.until) return;", "if(DLG.cur&&(now<DLG.until||(DLG.u&&DLG.u.__parle&&now<DLG.until+30000))) return;").replace("DLG.until=now+Math.max(2500,l[1].length*80)+800; speechSynthesis.speak(u);", "DLG.until=now+Math.max(2500,l[1].length*80)+800; DLG.u=u; speechSynthesis.speak(u);")
    .replace("function gotoItem(m){ close(); const [l,c,a,sel]=m.it;", "function gotoItem(m){ const [l,c,a,sel]=m.it; try{ if(m.i>=0&&m.i!==GD.i&&typeof goStep==='function'){ goStep(m.i); setTimeout(()=>{ try{ CKL.open(); }catch(e){} },150); } }catch(e){} ")
    // « Y aller → » / « Faire » sur une sous-étape d'une autre étape : le guide passe d'abord à cette étape (demande du 26/11/2026 10:21)
    // Règle de l'auteur (24/11/2026 20:56) : le panneau Checklist reste TOUJOURS ouvert, sauf clic sur ✕ (ou « Fermer »)
    .replace("if(e.target===p) return close();", "if(e.target===p) return;")
    // TPS1 (demandes de l'auteur du 26/11/2026 10:12) : la check-list ne « saute » plus (PC et téléphone) : hauteur fixe, position de
    // lecture conservée à chaque mise à jour, déplacement seulement quand l'étape change ; « Faire » fait l'action et, si l'étape en
    // cours est alors complète, lance aussitôt l'étape suivante.
    .replace("p.innerHTML=`<div class=\"w ${bad?'bad':''}\">", "const _bd0=p.querySelector('.bd'), _y=_bd0?_bd0.scrollTop:0, _keep=!p.hidden&&p.dataset.mode==='guide'&&p._si===GD.i; const _h=`<div class=\"w ${bad?'bad':''}\">")
    .replace("p.dataset.mode='guide'; p.hidden=false; setTimeout(()=>{ const c=p.querySelector('.st.cur'); c&&c.scrollIntoView({block:'center'}); },30); }", "if(_keep&&p._h===_h) return; p._h=_h; p.innerHTML=_h; p.dataset.mode='guide'; p.hidden=false; const _bd=p.querySelector('.bd'); if(_keep){ if(_bd) _bd.scrollTop=_y; } else { p._si=GD.i; /* 20/12 : tout de suite, et non après 30 ms : sur une machine lente, la minuterie remontait la page que l'élève lisait déjà */ (()=>{ const c=p.querySelector('.st.cur'); if(c&&_bd) _bd.scrollTop=Math.max(0,c.getBoundingClientRect().top-_bd.getBoundingClientRect().top+_bd.scrollTop-_bd.clientHeight*0.2); })(); } }")
    .replace("rec(); flash('Fait : '+l,'am'); refresh(); }", "rec(); flash('Fait : '+l,'am'); try{ if(m.i===GD.i&&GD.i<GD.steps.length-1&&(GD.steps[GD.i].items||[]).every((it,j)=>DONE.has(key(GD.i,j))||chk(it))) goStep(GD.i+1); }catch(e){} refresh(); setTimeout(()=>{ try{ CKL.open(); }catch(e){} },120); }")
    // Check-list stable (03/12/2026 14:49) : plus de reconstruction toutes les 600 ms si rien n'a changé (l'œil 👁 et la traduction restent en place),
    // une seule zone de défilement à hauteur fixe (téléphone et PC).
    .replace(" p.innerHTML=`<div class=\"w\"><div class=\"hd\"><div><b>☑ CHECKLIST · ${A.name||ACK}", " const _rh=`<div class=\"w\"><div class=\"hd\"><div><b>☑ CHECKLIST · ${A.name||ACK}")
    .replace("<div class=\"bd\">${body}</div><div class=\"ft\"><button type=\"button\" data-x>Fermer</button></div></div>`;", "<div class=\"bd\">${body}</div><div class=\"ft\"><button type=\"button\" data-x>Fermer</button></div></div>`; if(p.hidden||p.dataset.mode!=='ref'||p._h!==_rh){ p._h=_rh; p.innerHTML=_rh; }")
    .replace('</head>', '<style>#ckl{overscroll-behavior:contain}#ckl .w{display:flex;flex-direction:column;max-height:calc(100dvh - 20px)}#ckl .bd{flex:1 1 auto;min-height:0;max-height:none;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}#ckl .hd,#ckl .ft{flex:none}</style></head>')
    // TPS1 : le rythme choisi (×1 à ×64) n'est plus écrasé par l'accélération automatique (legacy-ext/temps.ts)
    .replace("if(rate!==want&&!window.RT_LOCK){ rate=want; rateUI(); }", "if(rate!==want&&!window.RT_LOCK&&!window.DUR_ON){ rate=want; rateUI(); }")
    .replace("if(rate!==want&&AUTO.on&&!window.RT_LOCK){ rate=want; rateUI(); }", "if(rate!==want&&AUTO.on&&!window.RT_LOCK&&!window.DUR_ON){ rate=want; rateUI(); }")
    // CAB2 (26/11/2026 13:05) : sièges repérés (12A…) pour placer les passagers du manifeste, crochet de construction,
    // position dans l'allée modifiable (legacy-ext/cabine.ts) ; liste nominative lisible sans modifier la feuille ouverte
    .replace("else lay.xs.forEach(s=>{ if(s.l) seats.push({x:s.x,z,sw,cls}); });", "else lay.xs.forEach(s=>{ if(s.l) seats.push({x:s.x,z,sw,cls,id:r.r+s.l}); });")
    .replace("back:!d.small, rows:rowsZ, n:seats.length, w:W, len, aisles:aisAll, exits:exits.slice(), floor, z0, zEnd};   /* aisles, exits, floor : pour la démonstration de sécurité (securite.ts) */\n  built=k; }", "back:!d.small, rows:rowsZ, n:seats.length, w:W, len, aisles:aisAll, exits:exits.slice(), floor, z0, zEnd};\n  built=k; try{ window.__CAB_ONBUILD__&&__CAB_ONBUILD__(k,seats,floor,g,d); }catch(e){} }")
    .replace("window.CABIN={G,build,cam:()=>CAM,pos:()=>pos};", "window.CABIN={G,build,cam:()=>CAM,pos:()=>pos,setPos:v=>{ pos=v; }};")
    .replace("let CREW=Object.assign({},DEF);", "let CREW=Object.assign({},DEF); window.PAXOF=k=>{ try{ k=KEYOF(k); let saved={}; try{ saved=JSON.parse(localStorage.getItem('sa-crew-'+k)||(k==='a320'?localStorage.getItem('sa-crew'):null)||'{}'); }catch(e){} return sanitize(Object.assign(defFor(k),saved),k).paxl||''; }catch(e){ return ''; } };")
    // TPS1 : sons de l'atelier et des dialogues reliés au mélangeur (Général, Poste / cabine)
    .replace('☀ jour / ☾ nuit réels · ${hh}:${mm} UTC · soleil ${', '${hh}:${mm} UTC · hauteur du soleil ${')   // l'icône du soleil laissait croire à du beau temps sous l'orage
    .replace(SOL_AVANT[0], SOL_APRES[0]).replace(SOL_AVANT[1], SOL_APRES[1]).replace(SOL_AVANT[2], SOL_APRES[2])
    .replace("A.m=x.createGain(); A.m.gain.value=0; A.m.connect(x.destination);", "A.m=x.createGain(); A.m.gain.value=0; A.m.connect((window.__PS_AUBUS__&&__PS_AUBUS__(x))||x.destination);")
    .replace("if(b.dataset.nx!=null){ close(); try{ goStep(GD.i+1); }catch(er){} return; }", "if(b.dataset.nx!=null){ try{ goStep(GD.i+1); }catch(er){} setTimeout(()=>{ try{ CKL.open(); }catch(er){} },80); return; }")
    .replace("window.ANO={get:()=>GD.ano,", "window.ANO={fiche:wpOf,get:()=>GD.ano,").replace("const whyW=n=>{", "const whyW=window.__PS_WHYW__=n=>{")   // panneau de contrôle de la visite (20/12)
    .replace("if(m) gotoItem(m); else close(); return; }", "if(m) gotoItem(m); return; }")
    .replace("const f=PEND; PEND=null; close(); if(f){", "const f=PEND; PEND=null; setTimeout(()=>{ try{ CKL.open(); }catch(er){} },120); if(f){")
    // Calculateur visible aussi dans la barre réduite du téléphone (sinon rangé sous « ⋯ Plus »), 24/11/2026
    .replace("const KEEP=['b-back','b-menu','b-pause','b-auto','b-jump','b-more','b-scr'];", "const KEEP=['b-back','b-menu','b-pause','b-calcx','b-auto','b-jump','b-more','b-scr'];")
    // Calculateur (24/11/2026) : bouton dans la barre du simulateur, juste après « Pause »
    .replace('<button type="button" id="b-pause">Pause</button>', '<button type="button" id="b-pause">Pause</button> <button type="button" id="b-calcx" title="Calculatrice, convertisseurs et formules de pilotage" onclick="window.__PS_CALC__&&__PS_CALC__()">🧮 Calculatrice</button>')
    .replace(/^[\s\S]*$/, (h) => [...CHECKLIST_PATCH, ...CONTEXTE_PATCH].reduce((x, [a, b]) => x.replace(a, () => b), h));

// intro, niveau, acad, qcm, sys : ouverts depuis COURS (22/12/2026)
const ACTION = /^(scn:[a-z]+(:[a-z0-9-]+)?|auto|guide|exam|brief|intro|niveau|acad|qcm|sys|sys:[a-z0-9]+(:[a-z0-9]+)?|doc:[a-z0-9-]+|go:[a-z0-9]+:[a-z0-9-]+:(guide|auto|free)(:@[a-z]+)?|ac:[a-z0-9]+)$/;

/** Le pont typé posé dans le moteur (legacy-ext/pont.ts), ou null tant que le document n'est pas prêt. */
const pont = (w: { __PS_PONT__?: Pont } | null | undefined): Pont | null => w?.__PS_PONT__ ?? null;

/** Scénario météo d'un cours : « scn:<scénario>:<chapitre> ». Ouvre un vol pédagogique neuf (aucun vol en cours n'est modifié : quitter le
 *  simulateur l'a déjà fermé), attend qu'il soit prêt, applique toujours les mêmes choix météo, puis affiche la consigne et le retour au cours. */
function lancerScenario(w: any, k: string): boolean {
  const [, id, ch] = k.split(':'), sc = SCENARIOS[id]; if (!sc) return true;
  const croisiere = /genres|frontchaud|orage|tempete|givrage|relief/.test(id);
  if (!w.__PS_SCN__) { if (!runAction(w, croisiere ? 'go:a320:jfk-cdg:guide' : 'go:c172:c172-local:guide')) return false; w.__PS_SCN__ = id; }
  const P = pont(w); if (!P?.meteoPrete()) return false;
  P.meteo(sc.set, croisiere ? (id === 'genres' ? 9000 : id === 'frontchaud' ? 8000 : 5000) : 0);
  const d: Document = w.document; d.getElementById('ps-scn')?.remove();
  const b = d.createElement('div'); b.id = 'ps-scn'; b.setAttribute('role', 'note');
  b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:max(8px,env(safe-area-inset-top));z-index:4800;max-width:min(560px,calc(100vw - 20px));background:#101c28f2;color:#eef4f8;border:2px solid #38bdf8;border-radius:12px;padding:10px 14px;font:15px/1.45 Inter,system-ui,sans-serif';
  const p = (tag: string, x: string) => { const e = d.createElement(tag); e.textContent = x; b.appendChild(e); return e; };
  p('b', sc.t); p('p', sc.obs).style.margin = '4px 0 8px';
  const bt = (x: string, f: () => void) => { const e = p('button', x) as HTMLButtonElement; e.type = 'button'; e.onclick = f; e.style.cssText = 'font:600 14px Inter,sans-serif;background:#1c3346;color:#fff;border:1px solid #38bdf8;border-radius:8px;padding:8px 12px;margin-inline-end:8px;min-height:40px;cursor:pointer'; };
  bt(t('u.retourcours'), () => { const c = ch && /^[plm][a-z0-9-]+$/.test(ch) ? ch : sc.ch; location.hash = `#/cours/${c[0] === 'm' ? 'meteo' : c[0] === 'l' ? 'liaison' : 'preparatoire'}/${c}`; });
  bt('EXPLORER EN 3D', () => { const q = P.position(); w.__PS_ATM__.explore(q[0], q[1]); }); bt(t('u.fermer'), () => b.remove());
  d.body.appendChild(b); return true;
}

const FONCTIONS_TOUR = { __PS_FICHES__: FICHES, __PS_LIGNE__: expliquer, __PS_SCENES__: (v: Vol) => scenesVol(v), __PS_JOUER__: (l: Ligne[], f: (i: number) => void) => { void jouer(l, { en: true, vite: 0.95, bruit: true }, f); }, __PS_STOP__: taire };
/** Depuis un cours : « …:@repère » mène à l'étape qui porte ce sens dans ce parcours (saut direct du moteur : gestes précédents faits, appareil placé). */
function allerEtape(w: any, ac: string, k: string) {
  const P = pont(w); let n = 0;
  const it = setInterval(() => { if (++n > 240) { clearInterval(it); return; }
    try { const i = (P ?? pont(w))?.chercherEtape(ac, k) ?? -2;
      if (i === -2) return; clearInterval(it); w.__PS_REPERE__ = { k, i }; if (i < 0) return;
      pont(w)!.allerEtape(i, k === 'securite');
    } catch { /* moteur encore en chargement */ } }, 500);
}
/** Reprend act() de l'Académie d'origine avec les fonctions publiques du moteur. */
function runAction(w: any, k: string): boolean {
  if (k.startsWith('scn:')) return lancerScenario(w, k);
  if (k.startsWith('ac:')) {
    const P = pont(w), ac = k.slice(3); return !!P?.connait(ac) && P.ouvrirAppareil(ac);
  }
  if (k.startsWith('go:')) {
    const P = pont(w); if (!P || !w.BR?.launchMode || typeof w.renderMenu !== 'function') return false;
    const [, ac, mi, mode] = k.split(':');
    return P.lancer(ac, mi, mode);   // appareil, mission et mode vérifiés par le pont
  }
  if (k.startsWith('doc:')) {
    if (!w.DOCS?.open) return false;
    w.DOCS.open(k.slice(4));
    return true;
  }
  // Introduction au projet et test de niveau, ouverts depuis COURS / ENTRÉE (22/12/2026)
  if (k === 'intro' || k === 'niveau') {
    if (!w.INTRO?.open) return false;
    if (k === 'intro') w.INTRO.open(); else w.INTRO.test();
    return true;
  }
  if (k.startsWith('sys')) {
    if (!w.SYSAT?.open) return false;
    const q = k.split(':');
    w.SYSAT.open(q[1], q[2]);
    return true;
  }
  const P = pont(w); if (!P || !w.BR?.launchMode) return false;
  return P.action(k);
}

export function Simulator({ action }: { action?: string }) {
  // Parcours ou action lancés depuis la version Pro : l'introduction du moteur d'origine (déjà présentée par l'accueil et
  // la fiche du parcours) ne doit pas réapparaître par-dessus le vol. Même effet que son bouton « Passer ».
  // 27/12/2026 : même sans vol demandé, elle ne s'ouvre plus toute seule par-dessus la page « Démarrer » (elle est dans ENTRÉE et à #/simulateur/intro).
  try { localStorage.setItem('sim-intro', '1'); } catch { /* stockage indisponible : le pont masque l'introduction */ }
  // Version autonome : srcdoc (même origine que la page, y compris ouverte en file://, ce qui permet de lancer les actions).
  const embedded = window.__PT_LEGACY__;
  // En ligne : moteur servi par l'API, seulement aux comptes connectés (F41) ; sans serveur : fichier statique (développement).
  // Le moteur est chargé en texte puis affiché par srcdoc (même origine) : les retouches d'affichage sont posées
  // avant son démarrage, sans course au chargement.
  const [doc, setDoc] = useState<string | null>(embedded ?? null);
  // Écran de départ « Démarrer » seulement quand on ouvre le simulateur sans vol demandé (figé au premier affichage : pas de rechargement)
  const startScreen = useRef(!(action && ACTION.test(action)));
  const premiere = useRef(action && ACTION.test(action) ? action : undefined);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  // Calculateur : version demandée par le moteur (« simulateur » ou « cours » selon le mode), null = fermé
  const [calc, setCalc] = useState<null | 'cours' | 'simulateur'>(null);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.data?.type === 'ps-calc-open') setCalc(e.data.variant === 'cours' ? 'cours' : 'simulateur');
      // Bande du site masquée en vol (C12) : signal envoyé par le moteur lui-même (l'aperçu de fichier sur téléphone
      // n'autorise pas la page à lire le cadre du moteur ; 24/11/2026)
      // Plein écran sur PC (05/12/2026) : toute la page, pour garder la calculatrice et les fenêtres de la page
      if (e.source === frame.current?.contentWindow && e.data?.type === 'ps-fs') {
        const w = frame.current?.contentWindow;
        const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
        Promise.resolve(p).catch(() => { try { w?.postMessage({ type: 'ps-fs-own' }, '*'); } catch { /* moteur fermé */ } });
      }
      if (e.source === frame.current?.contentWindow && e.data?.type === 'ps-reset') { startScreen.current = true; premiere.current = undefined; loaded.current = false; document.documentElement.classList.remove('sim-vol'); if (location.hash !== '#/simulateur') location.hash = '#/simulateur'; setNeuf((x) => x + 1); }
      // page d'étude fermée : retour à la page d'où l'on vient, jamais à l'ancien menu (legacy-ext/direct.ts)
      if (e.source === frame.current?.contentWindow && e.data?.type === 'ps-etude-fermee') { if (e.data.sim) location.hash = '#/simulateur'; else revenir('#/cours'); }
      if (e.source === frame.current?.contentWindow && e.data?.type === 'ps-vol') document.documentElement.classList.toggle('sim-vol', !!e.data.vol);
    };
    window.addEventListener('message', on);
    const fs = () => { try { frame.current?.contentWindow?.postMessage({ type: 'ps-fs-state', on: !!document.fullscreenElement }, '*'); } catch { /* moteur fermé */ } };
    document.addEventListener('fullscreenchange', fs);
    return () => { window.removeEventListener('message', on); document.removeEventListener('fullscreenchange', fs); };
  }, []);
  const closeCalc = () => { setCalc(null); try { frame.current?.contentWindow?.postMessage({ type: 'ps-calc-closed' }, '*'); } catch { /* moteur fermé */ } };
  useEffect(() => {
    if (embedded) return;
    apiAvailable()
      .then((up) => fetch(up ? 'api/moteur' : 'legacy/plane-trajectories.html', { credentials: 'same-origin' }))
      .then((r) => { if (!r.ok) throw new Error(r.status === 401 ? 'connexion requise' : 'erreur ' + r.status); return r.text(); })
      .then(setDoc, (e: Error) => setLoadErr(e.message));
  }, []);
  const frame = useRef<HTMLIFrameElement>(null);
  const loaded = useRef(false);

  // préparé une seule fois : le moteur ne doit pas être rechargé quand on passe d'une page d'étude à une autre
  const [neuf, setNeuf] = useState(0);   // « Quitter et réinitialiser » : le moteur est rechargé, neuf, sur la page Démarrer
  const page = useMemo(() => (doc ? prepare(doc, startScreen.current, premiere.current) : ''), [doc, neuf]);
  /** Attend que le moteur soit prêt (≤ 30 s : téléphones lents, moteur de 4,8 Mo), puis lance l'action demandée. */
  // PARC1 / FICHE (demandes de l'auteur du 20/11 20:01 et 20:12) : choix de l'aéronef → fiche (caractéristiques, tous ses
  // parcours) → simulateur ; posé dans le document du moteur dès son chargement (legacy-ext/fiche.ts, voir prepare).
  const launch = (k: string) => {
    let tries = 0;
    const tick = () => {
      const w = frame.current?.contentWindow as any;
      let done = false;
      try {
        done = !!w && runAction(w, k); const m = k.match(/^go:([a-z0-9]+):.*:@([a-z]+)$/); if (done && m) allerEtape(w, m[1], m[2]);
      } catch (e) {
        console.warn('Action du cours non lancée', k, e);
        return;
      }
      if (!done && ++tries < 150) setTimeout(tick, 200);
    };
    tick();
  };

  useEffect(() => {
    if (!loaded.current) return;
    const k = action && ACTION.test(action) ? action : null;
    try { (frame.current?.contentWindow as any)?.__PS_DIRECT__?.demander(k); } catch { /* cadre non lisible */ }
    if (k) launch(k);
  }, [action]);

  // Demande de l'auteur (20/11 07:49) : une fois le vol lancé (menu du moteur fermé), la bande du site (logo, Parcours,
  // Simulateur, Cours, bandeau de démonstration) disparaît et laisse tout l'écran au simulateur ; elle revient avec le menu.
  useEffect(() => {
    const root = document.documentElement;
    const t = setInterval(() => {
      // lecture directe quand elle est permise ; sinon (aperçu de fichier sur téléphone) le message « ps-vol » du moteur décide
      try {
        const d = frame.current?.contentDocument, m = d?.getElementById('menu');
        if (m) root.classList.toggle('sim-vol', m.hidden === true);
      } catch { /* cadre non lisible : rien à faire ici */ }
    }, 400);
    return () => { clearInterval(t); root.classList.remove('sim-vol'); };
  }, []);

  return (
    <section className="sim">
      {calc && <CalcPanel variant={calc} onClose={closeCalc} />}
      {loadErr && <p className="page err">Simulateur indisponible : {loadErr}</p>}
      {doc && (
        <iframe
          key={neuf}
          ref={frame}
          title="Simulateur COCKPIT SCHOOL (moteur d'origine PLANE TRAJECTORIES)"
          srcDoc={page}
          allow="fullscreen; microphone; autoplay"
          allowFullScreen
          onLoad={() => {
            try { Object.assign(frame.current?.contentWindow as any, FONCTIONS_TOUR); } catch { /* moteur fermé */ }   // échanges et voix du panneau « Vol et tour de contrôle »
            loaded.current = true;
            // F37 : boutons radio (Répéter, Standby, Radio, Mayday / Pan-Pan) ajoutés dès que le moteur est prêt (≤ 30 s)
            let nx = 0;
            // F21 : choix de la météo et ses effets (piste, visibilité, précipitations, orage, foudre), voix du pilote
            // TA1 : tour avion (arrêts, flèches rouges, bilan) ; TA2 : tablette de documents et double contrôle de l'équipage
            // 03/12/2026 (« je ne vois pas l'œil ») : chaque extension est installée séparément (une erreur dans l'une ne bloque
            // plus les suivantes) et la vérification continue après 30 s (téléphone lent, document du moteur remplacé) : toutes
            // les 2 s, une extension absente est réinstallée (chaque installation est sans effet si elle est déjà en place).
            const EXTS = [installRadioExt, installMeteoExt, installTourExt, installEquipageExt, installTempsExt, installSiegesExt, installCabineExt, installCarteExt, installFormulesExt, installTr, installOeilExt, installCoursExt, installMeteoVisExt, installHublotsExt];
            const ext = () => {
              const f = frame.current;
              let all = true;
              for (const fn of EXTS) { try { if (!fn(f)) all = false; } catch (e) { all = false; console.warn('extension', fn.name, e); } }
              ++nx;
              if (!all || nx > 150) setTimeout(ext, nx < 150 ? 200 : 2000);
              else setTimeout(ext, 2000);
            };
            ext();
            // Introduction du moteur : bouton « Passer et aller au simulateur » du haut retiré (demande de l'auteur, 19/11 18:34) ;
            // « Plus tard : aller au simulateur » reste en bas. Style posé dès que le document du moteur est prêt (≤ 30 s).
            // Vérifié pendant 30 s : le document du moteur peut être remplacé au chargement (version autonome).
            let tries = 0;
            const ui = () => {
              try {
                const d = frame.current?.contentDocument;
                if (d?.head && d.URL !== 'about:blank' && !d.getElementById('ps-ui')) {
                  const st = d.createElement('style');
                  st.id = 'ps-ui';
                  st.textContent = UI_CSS;
                  d.head.appendChild(st);
                }
              } catch { return; /* cadre d'une autre origine : sans effet */ }
              if (++tries < 60) setTimeout(ui, 500);
            };
            ui();
            if (action && ACTION.test(action)) launch(action);
          }}
        />
      )}
    </section>
  );
}
