/** Haute atmosphère (auteur, 28/12/2026 19:59 : « on doit voir la limite entre atmosphère et espace comme en réalité »). Vaut pour tous les appareils, selon leur altitude.
 *  Avant : le ciel était un simple dégradé entre deux couleurs. Maintenant, dès 5 km et pleinement vers 13 km, chaque direction du regard reçoit la lumière de l'air qu'elle traverse [CALCULÉ] :
 *   - épaisseur d'air verticale : Rayleigh, 0,045 (rouge), 0,105 (vert), 0,25 (bleu) au niveau de la mer, multipliée par la pression ;
 *   - au-dessus de l'horizontale : masse d'air de Kasten et Young (38 fois la verticale à l'horizontale) ;
 *   - en dessous, jusqu'à l'horizon abaissé : le rayon redescend dans l'air dense, son point le plus bas donne l'épaisseur (71 fois la densité à ce point).
 *  Résultat à 50 000 ft : une bande claire et mince posée sur l'horizon, qui passe au bleu puis au bleu presque noir en une dizaine de degrés. Le ciel n'est pas noir : il reste un dixième de l'air au-dessus.
 *  Limites : diffusion simple, exposition choisie à l'œil, aucune étoile de jour. */
export const HAUTCIEL_EXT = String.raw`(function(){ if (window.__PS_HCIEL__ || typeof SKY === 'undefined' || !SKY.mesh) return; var W = window.__PS_HCIEL__ = { ok: false }, m = SKY.mesh.material, f = m.fragmentShader, a = 'vec3 nc=mix(vec3(0.03,0.05,0.10)'; if (f.indexOf(a) < 0) return;
f = f.replace('varying vec3 vD;', 'varying vec3 vD;\n'
 + 'float masse(float s){ float d = degrees(asin(clamp(s, 0., 1.))); return 1. / (max(s, 0.) + 0.15 * pow(d + 3.885, -1.253)); }\n'
 + 'vec3 limbe(float y){ float h = alt / 1000., H = 7.6, M;\n'
 + '  if (y >= 0.) M = pr * masse(y); else { float bas = max(0., (6371. + h) * sqrt(max(0., 1. - y * y)) - 6371.); M = max(pr * 38., 71. * exp(-bas / H) - pr * masse(-y)); }\n'
 + '  vec3 L = 1. - exp(-vec3(0.045, 0.105, 0.25) * M * 1.6); return pow(L, vec3(0.70)) * vec3(0.76, 0.87, 0.97); }\n');
f = f.replace(a, 'float hc = 1. - smoothstep(0.18, 0.55, pr); if (hc > 0.) { vec3 lb = limbe(vD.y) + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.; dc = mix(dc, lb, hc); }\n      ' + a);
m.fragmentShader = f; m.needsUpdate = true; W.ok = true;
/* le voile au loin prend la teinte du bas du ciel : la mer se fond dans la bande claire au lieu de finir sur une marche */
var _pc = placeCamera; placeCamera = function(){ try { var x = (0.55 - SKY.u.pr.value) / 0.37, h = Math.max(0, Math.min(1, x)) * (1 - SKY.u.night.value) * 0.6, c = earthU.fogC.value; if (h > 0) { c.r += (0.72 - c.r) * h; c.g += (0.85 - c.g) * h; c.b += (0.95 - c.b) * h; } } catch (e) {} return _pc.apply(this, arguments); }; })();`;
