/** OUVERTURE DIRECTE (auteur, 27/12/2026 19:27 : « la page du simulateur ancien réapparaît […] tout bouton cliqué doit mener vers sa page sans passer par l'ancien menu »).
 *  Le moteur d'origine affiche toujours son menu en premier. L'ancienne page est retirée (sansancien.ts) ; pendant le chargement, on montre le décor de la page « Démarrer », avec « Chargement… » :
 *   - tant que la liste actuelle des aéronefs (aeronefs.ts) n'est pas en place : l'ancien menu n'est jamais visible ;
 *   - quand on a demandé une page précise (atelier, QCM, Académie, introduction, test, document) ou un vol : jusqu'à ce que cette page ou ce vol s'affiche.
 *  Une page d'étude fermée prévient le site (« ps-etude-fermee »), qui ramène à la page d'où l'on venait. */
const JS = String.raw`(function(){var D=document,H=D.documentElement,X=window.__PS_DIRECT__={k:null,vu:0,t:0},ETU=['acad','sysat','qcm','intro','docv'],zero=0;
function vis(i){var e=D.getElementById(i);return !!e&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0;}
function etude(k){return /^(intro|niveau|acad|qcm|sys|doc)/.test(k||'');}
function dire(sim){try{parent.postMessage({type:'ps-etude-fermee',sim:sim},'*');}catch(e){}}
X.demander=function(k){ETU.forEach(function(i){var e=D.getElementById(i);if(e&&!e.hidden&&(X.k||k))e.hidden=true;});X.k=k||null;X.vu=0;zero=0;X.t=Date.now();voir();};
function voir(){var m=D.getElementById('menu'),neuf=!!m&&m.classList.contains('ps-parac'),ici=!m||!m.hidden,v=D.getElementById('ps-voile');
 if(X.k){var vol=(m&&m.hidden)||vis('brief'),lent=Date.now()-X.t>60000;
  if(etude(X.k)){var o=ETU.some(vis);if(o){X.vu=1;zero=0;}else if(X.vu&&++zero>1){if(vol){X.k=null;}else{X.k=null;X.fini=1;dire(false);}}else if(!X.vu&&lent)X.k=null;}
  else if(X.k.indexOf('ac:')===0?neuf&&!!window.__PS_AERO__:vol||lent)X.k=null;}
 var on=!!X.k||!!X.fini||(ici&&!neuf&&Date.now()-X.t0<60000);
 if(v)v.hidden=!on;H.classList.toggle('ps-voile',on);}
X.t0=Date.now();X.demander(__K__);
/* « aller au simulateur » depuis l'introduction ou le test : la liste des aéronefs, à son adresse */
D.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-sim]');if(b&&X.k&&etude(X.k)){X.k=null;dire(true);}},true);
var n=0;(function f(){voir();if(++n<200)setTimeout(f,60);else setInterval(voir,150);})();})()`;
/** À poser juste après <body>. « action » a déjà passé le contrôle de forme du simulateur ; elle est écrite comme une chaîne JSON sans « < ». */
export const DIRECT = (action?: string): string => '<style>#ps-voile{position:fixed;inset:0;z-index:55;background:radial-gradient(ellipse at 50% 30%,#0f2848,#040b18 70%);color:#e6f1fa;display:flex;align-items:center;justify-content:center;padding:20px;font:16px/1.5 Inter,system-ui,sans-serif}#ps-voile .w{width:min(720px,100%)}#ps-voile p.t{font:800 clamp(34px,9vw,64px)/1.05 Inter,system-ui,sans-serif;margin:0 0 18px}#ps-voile p.t b{color:#f0463a}#ps-voile p.c{margin:0;font-weight:700;letter-spacing:.08em}#ps-voile[hidden]{display:none}html.ps-clair{background:#eef2f5}html.ps-clair #ps-voile{background:radial-gradient(ellipse at 50% 30%,#ffffff,#e3e9ee 75%);color:#13202b}html.ps-clair #ps-voile p.t b{color:#b3211a}html.ps-voile #menu{visibility:hidden!important}html.ps-voile #ps-flash,html.ps-voile #bar,html.ps-voile #hud{visibility:hidden!important}</style>'
  + '<script>try{if(localStorage.getItem("cs-ui")==="clair")document.documentElement.classList.add("ps-clair")}catch(e){}</script><div id="ps-voile" role="status"><div class="w"><p class="t">SIMULATEUR <b>COCKPIT SCHOOL</b></p><p class="c">CHARGEMENT…</p></div></div><script>' + JS.replace('__K__', () => (action ? JSON.stringify(action).replace(/</g, '\\u003c') : 'null')) + '</script>';
