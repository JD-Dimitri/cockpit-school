/** SOUS-TITRES HORS DE L'INTERFACE (demande de l'auteur, 20/12/2026 11:34 : « les blocs de textes explicatifs ne doivent pas être au-dessus de
 * l'interface »). Deux défauts sur sa capture : la même phrase était affichée deux fois (bloc de l'instructeur et sous-titres des voix), et les
 * deux blocs cachaient les boutons et les champs.
 *  1. Une phrase, un seul bloc : les sous-titres se taisent quand un autre bloc affiche déjà le texte (son.ts).
 *  2. Place libre : le bloc se pose là où il n'y a aucun panneau ni bouton (sondage de l'écran), de préférence en bas au centre.
 *  3. Page pleine (salle de préparation, documents) : la page se raccourcit et laisse une bande en bas ; rien n'est recouvert.
 *  4. Aucune place (petit téléphone) : bloc réduit, à l'endroit le moins gênant. */
export const SOUSTITRES_EXT = String.raw`(function(){
if (window.__PS_SOUS__) return; var D = document, Z = window.__PS_SOUS__ = { ids: ['ps-nar', 'ps-st', 'ps-conv', 'atcsub'], aussi: ['ps-marche-vue', 'ps-wxb'], err: '', bande: 0 }, page = null, av = null;
D.head.appendChild(Object.assign(D.createElement('style'), { textContent: '.ps-place{box-sizing:border-box!important;max-width:calc(100vw - 12px)!important;right:auto!important;bottom:auto!important;transform:none!important}.ps-mini{font-size:12.5px!important;padding:4px 8px!important}.ps-mini small,.ps-mini i{display:none!important}' }));
function vu(e){ if (!e || e.hidden) return false; var c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 4 && r.height > 4; }
function plein(e){ var r = e.getBoundingClientRect(); return r.width > innerWidth * 0.94 && r.height > innerHeight * 0.75; }
function page0(e){ var r = e.getBoundingClientRect(); return r.width > innerWidth * 0.94 && r.top < 3 && r.height > innerHeight * 0.5 && e.id !== 'ovh'; }
/* occupé : un élément de l'interface est dessiné là (hors scène 3D, fonds pleine page et sous-titres eux-mêmes) */
var MEM = null;   /* sondage mémorisé par case de 16 px pendant un même placement */
function occupe(x, y, soi){ if (!MEM) return occupe0(x, y, soi); var k = Math.round(x / 16) * 4096 + Math.round(y / 16); if (MEM[k] === undefined) MEM[k] = occupe0(x, y, soi); return MEM[k]; }
function occupe0(x, y, soi){ var L = D.elementsFromPoint(x, y); for (var i = 0; i < L.length; i++) { var e = L[i]; if (e === D.body || e === D.documentElement) return 0; if (soi.some(function(s){ return s.contains(e); })) continue; if (e.tagName === 'CANVAS' && plein(e)) return 0; if (plein(e)) continue; return 1; } return 0; }
/* textes sans pointeur (non vus par le sondage) */
function muets(soi){ return ['#hud', '#ps-eta', '#msg', '#ps-ta', '#ps-eq', '#bar', '#abub', '#ovh', '#ped', '#fcu', '#ck', '#ps-nar', '#ps-st', '#ps-conv', '#atcsub'].map(function(q){ return D.querySelector(q); }).filter(function(e){ return vu(e) && soi.indexOf(e) < 0 && !plein(e); }).map(function(e){ return e.getBoundingClientRect(); }); }
function gene(x, y, w, h, soi, R){ var n = 0, nx = Math.max(3, Math.ceil(w / 60)), ny = Math.max(2, Math.ceil(h / 24)); for (var i = 0; i <= nx; i++) for (var j = 0; j <= ny; j++) { var px = x + 1 + (w - 2) * i / nx, py = y + 1 + (h - 2) * j / ny; if (occupe(px, py, soi) || R.some(function(r){ return px > r.left && px < r.right && py > r.top && py < r.bottom; })) n++; } return n / ((nx + 1) * (ny + 1)); }
Z.gene = function(e){ var r = e.getBoundingClientRect(), s = tous(); return gene(r.left, r.top, r.width, r.height, [e].concat(s.indexOf(e) < 0 ? [] : []), muets([e])); };
function tous(){ return Z.ids.map(function(i){ return D.getElementById(i); }).filter(Boolean); }
/* page pleine : la plus haute, sondée dans la moitié haute (le bas est libéré pour la bande) */
function pagePleine(){ var L = D.elementsFromPoint(innerWidth / 2, innerHeight * 0.3); for (var i = 0; i < L.length; i++) { var e = L[i]; if (e === D.body || e === D.documentElement) continue; if (e.tagName === 'CANVAS') { if (plein(e)) return null; continue; } var p = e; while (p && p !== D.body) { if (getComputedStyle(p).position === 'fixed') { if (page0(p) && tous().indexOf(p) < 0 && getComputedStyle(p).pointerEvents !== 'none') return p; break; } p = p.parentElement; } } return null; }
function reserver(p, h){ if (page && page !== p) { page.style.bottom = av; page = null; } if (p) { if (page !== p) { page = p; av = p.style.bottom; } p.style.bottom = h + 'px'; } Z.bande = p ? h : 0; }
function poser(e, x, y, w){ e.classList.add('ps-place'); var q = { left: Math.round(x) + 'px', top: Math.round(y) + 'px', width: w ? Math.round(w) + 'px' : '' }; for (var k in q) if (e.style[k] !== q[k]) e.style[k] = q[k]; }
function libre(e, larg, pref, soi){ MEM = {}; try { return libre0(e, larg, pref, soi); } finally { MEM = null; } }
function libre0(e, larg, pref, soi){ var R = muets(soi), best = null, H = innerHeight; for (var li = 0; li < larg.length; li++) { var w = Math.min(larg[li] || e.offsetWidth, innerWidth - 12); if (larg[li]) e.style.width = w + 'px'; var h = e.offsetHeight; for (var y = H - h - 6; y >= 6; y -= 22) for (var k = 0; k <= 8; k++) { var x = 6 + (innerWidth - w - 12) * k / 8, c = pref(x, y, w, h); if (best && best.g === 0 && c >= best.c) continue; var g = gene(x, y, w, h, soi, R); if (!best || g < best.g || (g === best.g && c < best.c)) best = { x: x, y: y, w: larg[li] ? w : 0, g: g, c: c }; }
    if (best && best.g === 0) return best; } return best; }
function bas(x, y, w, h){ return Math.abs(x + w / 2 - innerWidth / 2) * 0.8 + (innerHeight - y - h); }
function placer(){ try { var L = tous().filter(vu), p = L.length ? pagePleine() : null;
    if (p) { var tot = 8; L.forEach(function(e){ e.classList.remove('ps-mini'); e.style.width = Math.min(760, innerWidth - 16) + 'px'; tot += e.offsetHeight + 8; }); tot = Math.min(tot, innerHeight * 0.4); reserver(p, tot); var y = innerHeight - tot + 4; L.forEach(function(e){ var w = e.offsetWidth; poser(e, (innerWidth - w) / 2, y, w); y += e.offsetHeight + 8; e.__k = 'page'; }); }
    else { reserver(null, 0); L.forEach(function(e, i){ var soi = L.slice(i), k = innerWidth + 'x' + innerHeight + '|' + (e.textContent || '').length; if (e.__k === k && e.classList.contains('ps-place') && gene(e.getBoundingClientRect().left, e.getBoundingClientRect().top, e.offsetWidth, e.offsetHeight, soi, muets(soi)) === 0) return; e.__k = k; e.classList.remove('ps-mini'); var b = libre(e, [680, 480, 340], bas, soi); if (b && b.g > 0) { e.classList.add('ps-mini'); b = libre(e, [480, 340, 260], bas, soi); } if (b) { e.style.width = b.w + 'px'; poser(e, b.x, b.y, b.w); e.__g = b.g; } }); }
    /* boutons flottants : jamais posés sur un panneau ouvert */
    Z.aussi.forEach(function(id){ var e = D.getElementById(id); if (!vu(e) || p) return; var r = e.getBoundingClientRect(), soi = [e].concat(L); if (gene(r.left, r.top, r.width, r.height, soi, muets(soi)) === 0) return; var b = libre(e, [0], function(x, y, w){ return (innerWidth - x - w) + y; }, soi); if (b && b.g < 0.02) { e.style.removeProperty('top'); poser(e, b.x, b.y, 0); } });
  } catch (er) { Z.err = String(er && er.stack || er); } }
/* le texte change : replacé avant d'être peint */
function suivre(){ Z.ids.forEach(function(i){ var e = D.getElementById(i); if (!e || e.__obs) return; e.__obs = 1; new MutationObserver(placer).observe(e, { childList: true, subtree: true, characterData: true }); }); } setInterval(suivre, 500); suivre();
Z.placer = placer; setInterval(placer, 400); addEventListener('resize', placer);
/* le texte est-il déjà affiché par un autre bloc ? */
function net(t){ return String(t || '').toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, ' ').trim(); }
Z.deja = function(t){ var n = net(t).slice(0, 60); return ['ps-nar', 'ps-conv', 'ps-eq', 'atcsub'].some(function(i){ var e = D.getElementById(i); return vu(e) && net(e.textContent).indexOf(n) >= 0; }); };
})();`;
