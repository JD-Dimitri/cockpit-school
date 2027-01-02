/** ANCIEN MENU RETIRÉ (auteur, 27/12/2026 19:36 : « au lieu d'enlever l'ancienne page simulateur, je la remplace par une page voilée »).
 *  L'ancienne page du moteur (cartes d'appareils, missions, bandeau « Académie », bouton « Atelier des systèmes », QCM, scénarios en tête) n'est plus
 *  fabriquée du tout : son code est retiré du document avant son ouverture. Le fichier d'origine (legacy/) n'est pas modifié.
 *  Il reste un seul menu : la liste des aéronefs (aeronefs.ts). Les vols partent par __PS_LANCE__, sans passer par d'anciens boutons.
 *  Chaque retrait doit trouver son texte : ANCIEN_MANQUE liste ceux qui ne le trouvent plus (contrôlé par tests/e2e_direct.py). */
const R: [string, string | RegExp, string][] = [
  ['page', /<h2>Appareil<\/h2>\s*<div class="cards" id="c-ac"><\/div>\s*<h2>Mission<\/h2>\s*<div class="cards" id="c-mi"><\/div>/, '<i id="c-ac" hidden></i><i id="c-mi" hidden></i>'],
  ['bouton Démarrer', '<button type="button" id="go">Démarrer ▸</button>', '<button type="button" id="go" hidden></button>'],
  ['texte', 'Choisissez un appareil et une mission. Modèles de vol simplifiés et cockpits reconstitués d\'après la documentation publique : tout ce qui est calculé est <b>[SIMULÉ]</b>.', ''],
  ['cartes des appareils', /^ {2}\$\('c-ac'\)\.innerHTML=Object\.entries\(AC\)\.map\(.*$/m, ''],
  ['cartes des missions', /^ {2}\$\('c-mi'\)\.innerHTML=ms\.map\(.*$/m, ''],
  ['réglage guidé', "d.className='card'; d.style.cssText='", "d.className='ps-mode-l'; d.style.cssText='display:none;"],
  ['réglage automatique', "d2.className='card';", "d2.className='ps-mode-l';"],
  ['carte QCM', /const d3=document\.createElement\('button'\);.*?d2\.after\(d3\);/, ''],
  ['bandeau Académie', "function inject(){ document.querySelectorAll('#c-mi [data-mi^=\"sc-\"]", "function inject(){ return; document.querySelectorAll('#c-mi [data-mi^=\"sc-\"]"],
  ['bouton Atelier', "function inject(){ const box=document.querySelector('#menu .box'); if(!box||box.querySelector('#samenu')) return;", 'function inject(){ return; const box=null;'],
  ['bouton Introduction', "const m=document.getElementById('menu'); if(m&&!m.hidden&&!document.getElementById('m-intro'))", 'const m=null; if(m)'],
  ['ancien texte', /^ {2}const sub=box\.querySelector\('\.sub'\); if\(sub\) sub\.innerHTML='Choisissez <b>un appareil<\/b>.*$/m, ''],
  ['clic des appareils', "  ac.querySelectorAll('[data-ac]').forEach(b=>{ b.classList.toggle('on',false); b.onclick=()=>go(b.dataset.ac,0); });", ''],
  ['liste des missions', /^ {2}let ms=box\.querySelector\('\.m2-mis'\);[\s\S]*?ms\.querySelectorAll\('\[data-mi\]'\)\.forEach\(b=>b\.onclick=\(\)=>goMi\(b\.dataset\.mi,b\.dataset\.k\)\);$/m, ''],
  ['titre des étapes', /<h2>Ligne directrice — aller directement à une étape<\/h2><p class="m2-note">.*?<\/p>/, ''],
  // lancement : mêmes fonctions que les anciens boutons, mêmes règles (parcours complet de l'appareil, ou mission permise à cet appareil)
  ['lancement', 'function go(k,step){ CHOSEN=true;', `window.__PS_LANCE__=(k,key)=>{ if(FULL(k)===key){ go(k,0); return true; } const m=MISSIONS[key]; if(!m||m.retire||m.link||m.soon||(/^full|^parcours/.test(key)&&!/^full-(777|lj60)/.test(key))||Object.keys(AC).some(x=>FULL(x)===key)) return false;
  const ks=m.acs?m.acs:MI_AC[key]?[MI_AC[key]]:m.ac?[m.ac]:m.fw?Object.keys(AC).filter(x=>AC[x].kind==='fw'&&!AC[x].sep):m.rw?Object.keys(AC).filter(x=>AC[x].kind!=='fw'):[]; if(!ks.includes(k)) return false; goMi(key,k); return true; };
function go(k,step){ CHOSEN=true;`],
];
export const sansAncienMenu = (html: string): string => {
  const manque: string[] = [];
  for (const [nom, de, vers] of R) { const h = html.replace(de, () => vers); if (h === html) manque.push(nom); html = h; }
  if (manque.length) console.warn('ancien menu : morceaux introuvables', manque);
  return html.replace('<body>', () => '<body data-ancien="' + manque.join(', ') + '">');
};
