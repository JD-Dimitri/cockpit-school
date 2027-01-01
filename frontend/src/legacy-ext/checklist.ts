/** CHECKLIST : FAIT POUR MOI, OU JE LE FAIS (auteur, 01/01/2027 17:59 : « la checklist doit rester ouverte ; on clique une étape à faire, l'étape doit être faite automatiquement
 *  ou au choix : faire moi-même ; la boîte reste ouverte et ne se referme pas, sauf avec X »). Tous les vols et tous les appareils, avec ou sans parcours guidé.
 *  AVANT : toucher « Y aller → » surlignait seulement la commande, cachée derrière la fenêtre ; rien n'était fait.
 *  MAINTENANT : toucher la ligne (« Faire ») fait l'action, la ligne passe au vert et la fenêtre ne bouge pas. « Moi-même » montre la commande : la fenêtre se réduit à un bandeau
 *  placé du côté opposé, toujours ouverte ; dès que la commande est bien réglée, la ligne se coche et la fenêtre reprend sa taille. Seule la croix ✕ ferme. */
export const CHECKLIST_EXT = String.raw`(function(){
if (window.__PS_CKL2__ || !window.CKL || typeof GD === 'undefined') return;
var D = document, Q = window.__PS_CKL2__ = { dock: null, faits: window.__PS_CKD__ = window.__PS_CKD__ || new Set(), err: '' };
var css = D.createElement('style'); css.textContent =
  '#ckl .lig{display:flex;gap:6px;align-items:stretch;margin:5px 0}#ckl .lig .it.miss{flex:1 1 auto;min-width:0;margin:0;min-height:44px}#ckl .lig .it .go{background:#1f8a4c}#ckl .lig .moi{flex:none;min-height:44px;padding:4px 10px;border-radius:7px;border:1px solid #8fa4b8;background:#262421;color:#fff;font:700 12px "Barlow Condensed",sans-serif;letter-spacing:.05em;text-transform:uppercase;cursor:pointer}'
  + 'body.th-clair #ckl .lig .moi{background:#fff;color:#13202b;border-color:#5b6b78}#ckl .ft:empty{display:none}#ckl .ps-grand{display:none}'
  + '#ckl.ps-dock{background:none;pointer-events:none;align-items:flex-start;overflow:visible}#ckl.ps-dock.bas{align-items:flex-end}#ckl.ps-dock .w{pointer-events:auto;margin:0;width:min(460px,100%);box-shadow:0 8px 30px #000c}#ckl.ps-dock .bd{height:auto!important;max-height:min(24dvh,190px)!important}#ckl.ps-dock .hd{padding:4px 10px}#ckl.ps-dock .hd b{font-size:16px}#ckl.ps-dock .hd small,#ckl.ps-dock .ft,#ckl.ps-dock .st:not(.ps-ici),#ckl.ps-dock .ps-eye{display:none}#ckl.ps-dock .ps-ici .lig:not(.ps-moi),#ckl.ps-dock .ps-ici .it.done:not(.ps-moi){display:none}#ckl.ps-dock .ps-moi .moi{display:none}'
  + '#ckl.ps-dock .ps-grand{display:inline-block;margin-left:auto;min-height:40px;padding:4px 12px;border-radius:8px;border:1px solid #8fa4b8;background:#262421;color:#fff;font:700 13px "Barlow Condensed",sans-serif;letter-spacing:.05em;text-transform:uppercase;cursor:pointer}';
css.textContent += 'body.th-clair #ckl:not(.ps-dock){background:#dfe6ecd9}body.th-clair #ckl .w{background:#fff;color:#13202b}body.th-clair #ckl .hd,body.th-clair #ckl .ft{border-color:#cdd5dd}body.th-clair #ckl .hd small{color:#4d5d6b}body.th-clair #ckl .hd [data-x]{color:#13202b!important}body.th-clair #ckl .st{background:#f2f5f8}body.th-clair #ckl .st.ok,body.th-clair #ckl .it.done{color:#17663a}body.th-clair #ckl .it.miss{background:#fff0ee;color:#8e1a14;border-color:#c8261f}body.th-clair #ckl .lig .it .go{background:#17663a;color:#fff}body.th-clair #ckl .st.ps-go>b::after{color:#4d5d6b}body.th-clair #ckl .ps-grand{background:#fff;color:#13202b}';   /* page claire : liste claire (18:02) */
D.head.appendChild(css);
function boite(){ return D.getElementById('ckl'); }
function ref(){ var p = boite(); return !!p && p.dataset.mode === 'ref'; }
function item(r, i, j){ var s = (r ? CKL.ref() : GD.steps)[i]; return s && s.items && s.items[j] ? { i: r ? -1 : i, n: i, j: j, st: s, it: s.items[j], r: r } : null; }
function ok(m){ try { return !!m.it[1](); } catch (e) { return false; } }
function cle(m){ return ACK + '|' + m.n + '|' + m.j; }
function dit(t, c){ try { flash(t, c || 'am'); } catch (e) {} }
function voir(){ try { CKL.maj(); } catch (e) { Q.err = String(e); } }
Q.faire = function(m){ if (!m || !m.it[2]) return;
  /* en vol libre, une étape de parking ou de piste déplacerait l'avion : elle attend d'être au sol */
  if (m.r && !S.onGround && /S\.lat\s*=/.test(String(m.it[2]))) return dit('Cette étape se fait au sol : pose l\'avion d\'abord');
  reduire(null); if (m.r) Q.faits.add(cle(m)); CKL.faire(m); voir();
  setTimeout(function(){ try { if (!m.r && !CKL.done(m.n, m.j)) dit('En cours : ' + m.it[0]); } catch (e) {} voir(); }, 900); };
Q.moi = function(m){ if (!m || !m.it[3]) return; CKL.moi(m); reduire(m); dit('À toi : ' + m.it[0]); };
/* ---------- bandeau ---------- */
function reduire(m){ var p = boite(); Q.dock = m; if (!p) return; p.classList.toggle('ps-dock', !!m); p.classList.remove('bas'); if (!m) { p.querySelectorAll('.ps-ici,.ps-moi').forEach(function(e){ e.classList.remove('ps-ici', 'ps-moi'); }); return; } deco(); setTimeout(place, 500); }
function place(){ var p = boite(), h = D.querySelector('.hl'); if (!p || !Q.dock) return; var r = h && h.getBoundingClientRect(); p.classList.toggle('bas', !!(r && r.height && (r.top + r.bottom) / 2 < innerHeight / 2)); }
function deco(){ var p = boite(), m = Q.dock; if (!p || !m) return; var hd = p.querySelector('.hd'); if (hd && !hd.querySelector('.ps-grand')) { var b = D.createElement('button'); b.type = 'button'; b.className = 'ps-grand'; b.textContent = 'Toute la liste'; hd.insertBefore(b, hd.lastElementChild); }
  var k = (m.r ? 'r' : 'g') + ',' + m.n + ',' + m.j, x = p.querySelector('[data-moi="' + k + '"]'), l = x && x.closest('.lig'); if (l && !l.classList.contains('ps-moi')) { p.querySelectorAll('.ps-ici,.ps-moi').forEach(function(e){ e.classList.remove('ps-ici', 'ps-moi'); }); l.classList.add('ps-moi'); l.closest('.st').classList.add('ps-ici'); } }
var tour = 0; setInterval(function(){ var p = boite(), m = Q.dock; if (!m) return; if (!p || p.hidden) { reduire(null); return; } deco();
  if (ok(m) && !m.fini) { m.fini = 1; if (m.r) Q.faits.add(cle(m)); dit('✓ Fait : ' + m.it[0], 'g'); setTimeout(function(){ if (Q.dock === m) reduire(null); voir(); }, 700); return; }
  if (++tour % 12 === 0 && !m.fini) { try { highlight(m.it[3], true); } catch (e) {} } }, 400);
/* une ligne touchée = faite ; passe avant les écouteurs d'origine (les lignes « Attendre » gardent leur règle, attente.ts) */
D.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('#ckl button'); if (!b) return; var m;
  if (b.classList.contains('ps-grand')) { reduire(null); voir(); }
  else if (b.dataset.moi) { var k = b.dataset.moi.split(','); Q.moi(item(k[0] === 'r', +k[1], +k[2])); }
  else if (b.classList.contains('miss')) { m = b.dataset.ri != null ? item(true, +b.dataset.ri, +b.dataset.rj) : b.dataset.i != null ? item(false, +b.dataset.i, +b.dataset.j) : null; if (!m || !m.it[2]) return; Q.faire(m); }
  else if (b.dataset.first != null) { m = CKL.premiere(); if (!m || !m.it[2]) return; Q.faire(item(false, m.i, m.j)); }
  else return; e.preventDefault(); e.stopPropagation(); }, true);
})();`;

/** Remplacements dans le moteur : boutons de chaque ligne, plus de « Fermer » en double, même fenêtre rouverte dans les deux modes. */
const BTN = (r: string, i: string, j: string, it: string, sinon: string) => '${' + `${it}[2]?'Faire':${it}[3]?'Y aller →':'${sinon}'` + '}</span></button>${' + `${it}[2]&&${it}[3]?'<button type="button" class="moi" data-moi="${r},'+${i}+','+${j}+'">Moi-même</button>':''` + '}</div>';
export const CHECKLIST_PATCH: [string, string][] = [
  ['`<button type="button" class="it miss" data-i="', '`<div class="lig"><button type="button" class="it miss" data-i="'],
  ["${m.it[3]?'Y aller →':m.it[2]?'Faire':'Attendre'}</span></button>", BTN('g', 'm.i', 'm.j', 'm.it', 'Attendre')],
  ['`<button type="button" class="it miss" data-ri="', '`<div class="lig"><button type="button" class="it miss" data-ri="'],
  ["${x.it[3]?'Y aller →':x.it[2]?'Faire':'Vérifier'}</span></button>", BTN('r', 'i', 'x.j', 'x.it', 'Vérifier')],
  ['const ms=st.items.map((it,j)=>({it,j,done:chk(it)})), ok=', "const ms=st.items.map((it,j)=>({it,j,done:chk(it)||!!(window.__PS_CKD__&&__PS_CKD__.has(ACK+'|'+i+'|'+j))})), ok="],
  ["'':''}<button type=\"button\" data-x>Fermer</button></div></div>`;", "'':''}</div></div>`;"],
  ['<div class="ft"><button type="button" data-x>Fermer</button></div></div>`; if(', '<div class="ft"></div></div>`; if('],
  ['Passer quand même</button>\':\'\'}<button type="button" data-x>Fermer</button></div></div>`;', 'Passer quand même</button>\':\'\'}</div></div>`;'],
  ['touchez une ligne rouge pour aller à la commande', 'touche une ligne : elle est faite. « Moi-même » : tu la fais au poste'],
  ["cochée d'après l'état réel des commandes. Touchez une ligne rouge pour aller à la commande.", 'cochée en direct. Touche une ligne : elle est faite. « Moi-même » : tu la fais au poste.'],
  ['open:()=>render()', "open:()=>(GD.on&&GD.steps&&GD.steps.length?render():renderRef()),ref:()=>refSteps(),premiere:()=>missing(0,GD.i)[0],maj:()=>{ const p=document.getElementById('ckl'); if(!p||p.hidden) return; if(p.dataset.mode==='ref') refRefresh(); else render(); },faire:(m)=>gotoItem({i:m.i,j:m.j,st:m.st,it:[m.it[0],m.it[1],m.it[2],null]}),moi:(m)=>gotoItem(m)"],
  ['startMission=function(){ DONE.clear();', 'startMission=function(){ DONE.clear(); window.__PS_CKD__&&__PS_CKD__.clear();'],
];
