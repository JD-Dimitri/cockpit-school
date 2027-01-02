/** Conversations d'ambiance (demande de l'auteur, 17/12/2026 10:11) : « de vraies voix de femmes et d'hommes selon chaque personnage ;
 *  quand on se déplace dans l'avion, des conversations adaptées au parcours (Paris → La Réunion : « ça fait longtemps que tu n'es pas
 *  allé à la Réunion » ; New York : « c'est la première fois que je vais à New York ») ; de même sur la passerelle, entre pilotes ;
 *  un environnement de conversation comme dans la réalité, pour tous les parcours. »
 *
 *  - Qui parle : dans la cabine, les deux passagers assis les plus proches de l'élève ; sur la passerelle, deux voyageurs qui marchent
 *    l'un derrière l'autre (ou deux membres d'équipage) ; au poste, le commandant et le copilote de la fiche équipage ; dans l'aérogare,
 *    des voyageurs ; en Cessna, l'instructeur et l'élève ; en hélicoptère, le pilote et ses passagers ; en Rafale, le pilote et le
 *    contrôle du porte-avions ou de Landivisiau.
 *  - Voix : synthèse vocale du navigateur ; voix féminine ou masculine selon le prénom (même règle que la fiche équipage), timbre et
 *    débit propres à chaque personne (tirés de son nom), voix d'enfant plus aiguë ; volume selon la distance (on entend surtout ses
 *    voisins). S'efface devant l'instructeur (narration) et la radio.
 *  - Ce qu'ils disent : tiré du parcours (ville de départ et d'arrivée, durée du vol, météo d'arrivée du METAR, heure) ; La Réunion,
 *    Maurice, New York, Paris, Toussus, Landivisiau, porte-avions, et des répliques générales sinon. Sous-titres déplaçables.
 *  - Bouton « 💬 Conversations » pour couper ou remettre. [SIMULÉ] : dialogues écrits pour l'exercice. */
export const CONV_EXT = String.raw`(function(){
if (window.__PS_CONV__) return;
var CV = window.__PS_CONV__ = { on: true, last: null, n: 0, err: '', busy: false };
try { var sv = localStorage.getItem('ps-conv'); if (sv === '0') CV.on = false; } catch (e) {}
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function hash(t){ var h = 7; t = String(t || ''); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 100003; return h / 100003; }
function pickA(a, s){ return a[Math.floor((s == null ? Math.random() : s) * a.length) % a.length]; }
function ctx(){ try { return DOCS.ctx() || {}; } catch (e) { return {}; } }
function first(n){ var p = String(n || '').trim().split(/\s+/); return p.length > 1 ? p[1] : p[0]; }
function sexOf(n){ try { var s = window.__PS_SEXE__ ? __PS_SEXE__(n) : ''; if (/^c/.test(s)) return 'c'; if (/f$/.test(s)) return 'f'; } catch (e) {} return /^(Léa|Emma|Chloé|Inès|Jade|Louise|Alice|Lina|Rose|Anna|Ana|Mei|Fatou|Aïcha|Claire|Sofia|Marie|Camille|Sarah|Julie|Laura|Nina|Zoé|Linh)/i.test(first(n)) ? 'f' : 'm'; }

/* ---------- lieux du parcours ---------- */
var PLACE = { LFPG: 'paris', LFPO: 'paris', FMEE: 'reunion', FIMP: 'maurice', KJFK: 'newyork', KLGA: 'newyork', KEWR: 'newyork', KJRB: 'newyork', JFKH: 'newyork', LFPN: 'toussus', LFRJ: 'landi', PA91: 'pa', LFRB: 'brest', KAUS: 'austin', KPBI: 'palmbeach', MYEH: 'bahamas', KTEB: 'newyork', LFPB: 'paris', LFMN: 'nice' };
var CITY = { paris: 'Paris', reunion: 'La Réunion', maurice: 'l\'île Maurice', newyork: 'New York', toussus: 'Toussus', landi: 'Landivisiau', pa: 'le porte-avions', brest: 'Brest', austin: 'Austin', palmbeach: 'Palm Beach', bahamas: 'Eleuthera, aux Bahamas', nice: 'Nice' };
function info(){ var c = ctx(), dp = PLACE[c.dep] || '', ds = PLACE[c.dest] || '', km = 0, met = null;
  try { var a = APTS[c.dep], b = APTS[c.dest]; km = gcKm(a.lat, a.lon, b.lat, b.lon); } catch (e) {}
  try { var r = WXS.met[c.dest] && WXS.met[c.dest].raw || ''; var t = /\s(M?\d{2})\/(M?\d{2})\s/.exec(r); met = { raw: r, t: t ? +t[1].replace('M', '-') : null, pluie: /RA|SH|TS/.test(r), vent: /(\d{3})(\d{2,3})(G\d+)?KT/.exec(r) }; } catch (e) {}
  var h = km / 850 + 0.4, dur = h < 1.2 ? Math.round(h * 60) + ' minutes' : (Math.floor(h) + ' heures' + (Math.round((h % 1) * 60) >= 10 ? ' ' + Math.round((h % 1) * 60) : ''));
  return { c: c, dep: dp, dest: ds, depN: CITY[dp] || (APTS[c.dep] && APTS[c.dep].n) || c.dep, destN: CITY[ds] || (APTS[c.dest] && APTS[c.dest].n) || c.dest, km: km, dur: dur, met: met, ac: (typeof ACK !== 'undefined' ? ACK : '') }; }
function meteoPhrase(I){ var m = I.met; if (!m || m.t == null) return 'je n\'ai pas regardé la météo'; return 'il fait ' + m.t + ' degrés' + (m.pluie ? ' et il pleut' : '') + (m.vent && +m.vent[2] > 15 ? ', avec du vent' : ''); }

/* ---------- corpus génératif (17/12 10:14 : « les conversations ne doivent pas être répétitives ; sources : forums de voyage ») ----------
   Thèmes relevés dans les forums de voyageurs (Routard, Voyageforum : forums Réunion, New York, Paris), réécrits en répliques
   originales : partir tôt avant que les nuages montent sur les sommets, Mafate en plusieurs jours de gîte en gîte, la route de Cilaos et
   ses virages, la vie plus chère qu'en métropole ; à New York l'ESTA, l'attente à l'immigration, l'AirTrain puis le métro, le taxi au
   forfait, les pourboires ; à Paris le RER B depuis Roissy, les réservations des monuments… Chaque conversation est assemblée au hasard
   (thème × amorce × réponse × relance × détails personnels : années d'absence, parent, quartier) et une réplique déjà entendue n'est pas
   redite tant qu'il en reste d'autres (mémoire des 400 dernières). */
var REL = ['inconnus', 'couple', 'amis', 'famille', 'collègues'];
var WHO = ['ma grand-mère', 'mon frère', 'ma sœur', 'mes parents', 'mon cousin', 'ma tante', 'des amis d\'enfance', 'ma fille'];
var TOWN = { reunion: ['Saint-Pierre', 'Saint-Paul', 'Saint-Leu', 'Le Tampon', 'Saint-Gilles', 'Saint-Joseph', 'Sainte-Marie', 'Hell-Bourg'], newyork: ['Brooklyn', 'Queens', 'Harlem', 'Manhattan', 'le Bronx', 'Long Island'], paris: ['Montmartre', 'Belleville', 'le Marais', 'Montreuil', 'Saint-Denis', 'Vincennes'], austin: ['South Congress', 'Zilker Park', 'Round Rock'], palmbeach: ['West Palm Beach', 'Jupiter', 'Boca Raton'], bahamas: ['Harbour Island', 'Spanish Wells', 'Governor\'s Harbour'], nice: ['Villefranche', 'Cimiez', 'Antibes', 'Menton'], maurice: ['Grand Baie', 'Flic en Flac', 'Le Morne', 'Mahébourg'] };
var TOPIC = {
 reunion: [
  { q: ['Ça fait longtemps que tu n\'es pas rentré à la Réunion ?', 'Tu rentres souvent à la Réunion ?', 'Combien de temps que tu n\'as pas vu l\'île ?'], a: ['{years} ans ! {who} m\'attend à {town}.', 'Pas depuis {years} ans. Cette fois, je reste un mois chez {who}.', '{years} ans, c\'est beaucoup trop. {who} m\'a promis un cari dès l\'arrivée.'], f: ['Profite bien. Rien ne vaut le pays.', 'Tu me diras si {town} a changé.'] },
  { q: ['C\'est la première fois que je vais à la Réunion.', 'On ne connaît pas l\'île du tout, on y va pour trois semaines.'], a: ['Alors un conseil : levez-vous tôt. Vers dix heures, les nuages montent et cachent tout.', 'Le piton de la Fournaise d\'abord, mais regardez la météo la veille.', 'Faites au moins une rando dans Mafate, on y va à pied, il n\'y a pas de route.'], f: ['On partira avant le lever du soleil, promis.', 'On a réservé des gîtes, de gîte en gîte.'] },
  { q: ['Tu as prévu de faire Mafate ?', 'Vous allez marcher dans les cirques ?'], a: ['Trois jours : départ du col des Bœufs, nuits à La Nouvelle puis à Marla.', 'Juste une journée, aller-retour depuis le col des Bœufs. Il paraît que ça grimpe dur.', 'Oui, avec un sac léger. Les gîtes font le repas du soir.'], f: ['Prends de bonnes chaussures, les sentiers sont raides.', 'Et réserve les gîtes à l\'avance, ils sont vite pleins.'] },
  { q: ['On monte au piton des Neiges ?', 'Tu as déjà vu le lever du soleil au piton des Neiges ?'], a: ['On dort au refuge, puis on part à trois heures du matin pour être au sommet à l\'aube.', 'Une fois. Il faisait froid là-haut, mais quelle vue sur toute l\'île !'], f: ['Prends une polaire, en haut on gèle.', 'Le retour vers Cilaos est long, garde des forces.'] },
  { q: ['La route de Cilaos, c\'est vraiment si terrible ?', 'Combien de temps pour aller à Cilaos ?'], a: ['Des centaines de virages ! Il ne faut pas se fier aux kilomètres sur la carte.', 'Compte large : les distances sont courtes, mais les routes sont lentes.'], f: ['Je prendrai un cachet contre le mal des transports.', 'Tant pis, on ira doucement.'] },
  { q: ['Tout est plus cher là-bas, non ?', 'Tu as vu les prix de la location de voiture ?'], a: ['Un peu plus qu\'en métropole, oui. Les marchés forains, c\'est moins cher.', 'Il faut réserver tôt, surtout pendant les vacances.'], f: ['On fera les courses au marché de Saint-Paul.', 'J\'ai déjà réservé la voiture, ouf.'] },
  { q: ['Tu vas courir le Grand Raid ?', 'Il paraît que l\'île est pleine pendant le Grand Raid.'], a: ['Non, mais je vais encourager {who} à l\'arrivée.', 'Tout est complet cette semaine-là : voitures, gîtes, vols.'], f: ['La Diagonale des fous, c\'est pour les costauds.', 'Moi je préfère la plage.'] },
  { q: ['Qu\'est-ce que tu manges en premier en arrivant ?', 'Tu as faim de quoi, là-bas ?'], a: ['Des samoussas et un bouchon, direct !', 'Un cari poulet chez {who}, avec du rougail.', 'Un bonbon piment au marché de {town}.'], f: ['Arrête, j\'ai faim maintenant !', 'Et un rhum arrangé pour finir.'] },
  { q: ['On va se baigner au lagon ?', 'La plage, c\'est où le mieux ?'], a: ['Au lagon de Saint-Gilles ou de l\'Hermitage, on y nage tranquille.', 'Seulement dans les lagons et aux endroits surveillés, c\'est la règle là-bas.'], f: ['Je prends le masque et le tuba.', 'Les poissons sont incroyables dans le lagon.'] } ],
 maurice: [
  { q: ['Vous continuez sur Maurice ?', 'Tu fais l\'escale à la Réunion avant Maurice ?'], a: ['Oui, trente minutes de vol depuis Saint-Denis.', 'On combine les deux îles : la montagne à la Réunion, la plage à Maurice.'], f: ['Le catamaran au large du Morne, il ne faut pas le rater.', 'Et les dauphins le matin, sur la côte ouest.'] } ],
 newyork: [
  { q: ['C\'est la première fois que je vais à New York !', 'Je n\'ai jamais mis les pieds aux États-Unis.'], a: ['Tu verras, Times Square la nuit, c\'est incroyable.', 'Tu as bien fait ton ESTA, au moins ?', 'Commence par les classiques : le pont de Brooklyn, Central Park, l\'Empire State.'], f: ['Oui, l\'ESTA est validé depuis un mois.', 'J\'ai déjà la liste de tout ce que je veux voir !'] },
  { q: ['Ça fait longtemps que tu as été à New York ?', 'Tu y retournes souvent ?'], a: ['{years} ans. {who} habite à {town} maintenant.', 'Pas depuis {years} ans, la ville a dû changer.'], f: ['Tu me montreras les bons coins de {town} ?', 'Ils vont te faire visiter comme un vrai New-Yorkais.'] },
  { ap: 'KJFK', q: ['Comment on va à Manhattan depuis Kennedy ?', 'Tu prends le taxi ou le métro en arrivant ?'], a: ['AirTrain jusqu\'au métro, puis la ligne E ou la ligne A. C\'est le moins cher.', 'Le taxi jaune est au forfait jusqu\'à Manhattan, pourboire compris on reste raisonnable.', 'Il y a une file avec un agent qui attribue les taxis, c\'est très organisé.'], f: ['Avec les valises, je crois que je prendrai le taxi.', 'Va pour le métro, je veux vivre comme les gens d\'ici.'] },
  { ap: 'KJFK', q: ['L\'immigration, ça prend combien de temps ?', 'Il paraît qu\'il y a la queue au contrôle des passeports.'], a: ['Compte une heure environ à Kennedy, parfois moins.', 'Ça dépend des arrivées. Avec un gros porteur juste avant, c\'est plus long.'], f: ['Je préparerai l\'adresse de l\'hôtel, ils la demandent.', 'Pas grave, on est en vacances.'] },
  { q: ['Le pourboire, on laisse combien là-bas ?', 'Tu as compris le système des pourboires ?'], a: ['Au restaurant, entre quinze et vingt pour cent. C\'est le salaire des serveurs.', 'Pour le taxi aussi. On peut le payer par carte avec la course.'], f: ['Il faudra le compter dans le budget.', 'Ça change de chez nous !'] },
  { q: ['Tu vas au Met ?', 'Vous avez prévu des musées ?'], a: ['Oui, mais pas le dimanche, il y a trop de monde.', 'Le Met et le MoMA. Et la bibliothèque, avec Bryant Park juste derrière.'], f: ['Le parc est superbe en hiver avec la patinoire.', 'On verra selon le temps.'] },
  { q: ['Il fait froid à New York en ce moment ?', 'Tu as pris de quoi te couvrir ?'], a: ['Il paraît qu\'à New York {meteo}.', 'En hiver, le vent glacé dans les avenues, ça surprend !'], f: ['Bonnet, gants, écharpe : je suis prêt.', 'On achètera un bonnet sur place.'] },
  { q: ['Tu sors de Manhattan pendant ton séjour ?', 'Brooklyn, ça vaut le coup ?'], a: ['Oui ! Dès qu\'on quitte Manhattan, on n\'entend presque plus parler français.', 'Traverse le pont de Brooklyn à pied, au coucher du soleil.'], f: ['Je ferai le pont dans les deux sens.', 'On ira manger une pizza à {town}.'] } ],
 paris: [
  { q: ['Tu rentres à Paris pour le travail ou pour les fêtes ?', 'Tu restes longtemps à Paris ?'], a: ['Pour les fêtes. {who} habite à {town}.', 'Deux semaines, je retrouve {who}.'], f: ['Profite des illuminations.', 'Il va falloir sortir les manteaux.'] },
  { q: ['C\'est la première fois que je vais à Paris.', 'Je ne connais pas du tout Paris.'], a: ['Réserve la tour Eiffel et le Louvre à l\'avance, sinon c\'est des heures de queue.', 'Promène-toi à Montmartre tôt le matin, avant les touristes.', 'La Sainte-Chapelle, c\'est magnifique, mais il y a toujours une file.'], f: ['Je réserve ce soir en arrivant à l\'hôtel.', 'J\'ai hâte de voir la Seine.'] },
  { ap: 'LFPG', q: ['Comment on rejoint Paris depuis Roissy ?', 'Le RER B, c\'est fiable ?'], a: ['RER B jusqu\'à Gare du Nord ou Châtelet, environ trois quarts d\'heure.', 'En général oui, mais il y a parfois des travaux. Vérifie avant.', 'À plusieurs avec des valises, le taxi au forfait peut valoir le coup.'], f: ['On prendra le RER, c\'est plus simple.', 'Taxi, alors : on est quatre.'] },
  { q: ['Ça fait longtemps que tu n\'es pas rentré en France ?', 'Ta famille t\'attend à Paris ?'], a: ['{years} ans. {who} m\'a promis une blanquette.', 'Oui, {who} vient me chercher à l\'aéroport.'], f: ['Et du bon pain, enfin !', 'Les retrouvailles vont être fortes.'] },
  { q: ['Il fait quel temps à Paris ?', 'Tu as regardé la météo à l\'arrivée ?'], a: ['Il paraît qu\'à Paris {meteo}.', 'Gris, sans doute. C\'est Paris en hiver.'], f: ['On prendra le parapluie.', 'Peu importe, j\'adore Paris sous la pluie.'] },
  { q: ['Tu as prévu d\'aller à Versailles ?', 'Une journée hors de Paris, tu conseilles quoi ?'], a: ['Versailles, en arrivant à l\'ouverture. Les jardins valent le détour.', 'Giverny si tu aimes Monet, Versailles sinon.'], f: ['Je réserve le château avant de partir.', 'Bonne idée, on ira en train.'] },
  { q: ['Dans le métro, il faut faire attention à quoi ?', 'Paris, c\'est sûr pour les touristes ?'], a: ['Garde ton sac devant toi aux heures de pointe et près des monuments.', 'Comme dans toutes les grandes villes : téléphone dans la poche, pas sur la table.'], f: ['Merci du conseil.', 'Je ferai attention.'] },
  { q: ['On fait une croisière sur la Seine ?', 'Le soir, qu\'est-ce qu\'on fait à Paris ?'], a: ['Le bateau de nuit, avec la tour Eiffel qui scintille à chaque heure.', 'Un dîner dans un bistrot, puis une balade sur les quais.'], f: ['Romantique !', 'On garde ça pour le dernier soir.'] },
  { q: ['Qu\'est-ce que tu manges en premier à Paris ?', 'Tu as une adresse pour bien manger ?'], a: ['Un croissant chaud et un café en terrasse.', 'Un petit bistrot à {town}, le plat du jour est toujours bon.'], f: ['Je note !', 'Avec un fromage, évidemment.'] },
  { q: ['Tu vas voir les marchés de Noël ?', 'Paris en décembre, c\'est comment ?'], a: ['Les vitrines des grands magasins boulevard Haussmann, c\'est magique.', 'Froid, mais les illuminations valent le coup.'], f: ['Je prendrai des photos.', 'J\'ai hâte.'] } ],
 palmbeach: [
  { q: ['Tu connais Palm Beach ?', 'C\'est ta première fois en Floride ?'], a: ['J\'y suis venu il y a {years} ans. {who} habite à {town}.', 'Oui ! On m\'a dit de commencer par la plage, tôt le matin.'], f: ['Prends un chapeau, le soleil tape fort.', 'Tu me raconteras.'] },
  { q: ['Il fait chaud là-bas ?', 'Tu as regardé la météo de Palm Beach ?'], a: ['Il paraît qu\'à Palm Beach {meteo}.', 'Chaud et humide, avec des averses l\'après-midi en été.'], f: ['Je laisse le manteau dans l\'avion.', 'Chemise légère, alors.'] },
  { q: ['Tu as prévu d\'aller voir les Everglades ?', 'On fait quoi en dehors de la plage ?'], a: ['Les Everglades en bateau, avec un guide, pour voir les alligators.', 'Une balade à vélo le long du lac, c\'est plat et ombragé.'], f: ['Je resterai bien au milieu du bateau !', 'Bonne idée pour le matin.'] } ],
 bahamas: [
  { q: ['Tu es déjà allé à Eleuthera ?', 'C\'est comment, les Bahamas ?'], a: ['Une île très longue et très étroite : l\'océan d\'un côté, une eau turquoise de l\'autre.', 'Oui, il y a {years} ans. On prend le bateau-taxi pour Harbour Island.'], f: ['Je veux voir la plage de sable rose.', 'J\'ai hâte d\'y être.'] },
  { q: ['Tu as ton passeport ?', 'Il y a des formalités à l\'arrivée ?'], a: ['Oui : passeport et déclaration de douane. On quitte les États-Unis.', 'Le passeport est dans mon sac, je l\'ai vérifié deux fois.'], f: ['Parfait, je garde le mien à la main.', 'Bien.'] },
  { q: ['Quel temps fait-il à Eleuthera ?', 'Il y a du vent là-bas ?'], a: ['Il paraît qu\'à l\'arrivée {meteo}.', 'Presque toujours un peu, ce sont les alizés.'], f: ['Ça rafraîchira.', 'Tant mieux.'] } ],
 nice: [
  { q: ['Tu vas à Nice pour le travail ?', 'Tu restes longtemps sur la Côte ?'], a: ['Deux jours de travail, puis je rejoins {who} à {town}.', 'Une semaine. {who} m\'attend à {town}.'], f: ['Profite de la mer.', 'Prends le temps de voir le Vieux-Nice.'] },
  { q: ['L\'arrivée à Nice, il paraît que c\'est beau ?', 'On voit la mer en arrivant ?'], a: ['Oui, la piste est au bord de l\'eau. On voit la baie des Anges.', 'Superbe : la mer d\'un côté, les Alpes derrière.'], f: ['Je me mets du bon côté !', 'Je sors l\'appareil photo.'] },
  { q: ['Qu\'est-ce que tu manges en premier à Nice ?', 'Tu connais une bonne adresse ?'], a: ['Une socca bien chaude au marché du cours Saleya.', 'Un pan-bagnat face à la mer, tout simplement.'], f: ['Tu me donnes faim.', 'Je note.'] },
  { q: ['Quel temps à Nice ?', 'Tu as regardé la météo de la Côte ?'], a: ['Il paraît qu\'à Nice {meteo}.', 'Plus doux qu\'à Paris, en général.'], f: ['Parfait.', 'On verra bien.'] } ],
 austin: [
  { q: ['Tu connais Austin ?', 'Tu reviens souvent au Texas ?'], a: ['{years} ans que je n\'y étais pas venu. {who} habite à {town}.', 'C\'est la ville de la musique, il y a des concerts partout.'], f: ['On ira en écouter un.', 'Et manger un barbecue.'] } ],
 vol: [
  { ph: 'A', q: ['Vous voulez le hublot ? Moi je préfère le couloir.', 'On échange de place, si vous voulez être près du hublot ?'], a: ['Volontiers, merci ! J\'aime regarder le décollage.', 'Gardez-le, je me lève souvent pendant les longs vols.'], f: ['Avec plaisir.', 'Comme vous voulez.'] },
  { ph: 'AV', q: ['Combien de temps de vol jusqu\'à {dest} ?', 'On arrive à quelle heure ?'], a: ['Environ {dur}, d\'après le commandant.', 'Un peu plus de {dur}, si les vents sont avec nous.'], f: ['Je vais essayer de dormir un peu.', 'Un film, un repas, et on y sera.'] },
  { ph: 'ASRMV', q: ['Vous avez peur en avion ?', 'Je déteste les turbulences.'], a: ['Un peu au décollage. Après, ça va.', 'Les turbulences, c\'est comme une route avec des bosses. L\'avion est fait pour ça.'], f: ['Je garde ma ceinture attachée, au cas où.', 'Merci, ça me rassure.'] },
  { ph: 'A', q: ['Il reste de la place dans le coffre au-dessus ?', 'Vous pouvez m\'aider pour ma valise ?'], a: ['Oui, en poussant un peu mon sac, ça rentre.', 'Bien sûr, donnez, je la soulève.'], f: ['Merci beaucoup !', 'C\'est gentil.'] },
  { ph: 'ASR', q: ['Vous connaissez le menu ?', 'J\'ai faim, on mange quand ?'], a: ['Après le décollage, une fois en croisière.', 'Poulet ou pâtes, comme d\'habitude !'], f: ['Je prendrai les pâtes.', 'Et un café, surtout.'] },
  { ph: 'ASRV', q: ['Vous dormez dans l\'avion, vous ?', 'Comment vous faites pour le décalage horaire ?'], a: ['Je me cale tout de suite sur l\'heure d\'arrivée.', 'Bouchons d\'oreilles, masque, et beaucoup d\'eau.'], f: ['Je vais essayer.', 'Bonne idée, l\'eau.'] },
  { ph: 'V', q: ['Vous avez vu un bon film ?', 'Il y a quoi comme films à bord ?'], a: ['Il y a des nouveautés, et des documentaires sur les voyages.', 'Je regarde plutôt la carte du vol, j\'aime voir où on passe.'], f: ['Moi aussi, la carte me fascine.', 'Je vais regarder ça.'] },
  { ph: 'AVD', q: ['Vous avez une correspondance ?', 'Vous continuez après {dest} ?'], a: ['Non, c\'est ma destination finale.', 'Oui, une heure de correspondance, j\'espère qu\'on sera à l\'heure.'], f: ['Le commandant a dit qu\'on partait à l\'heure.', 'Bonne chance !'] },
  { ph: 'AS', q: ['Le bébé derrière va pleurer tout le vol, vous croyez ?', 'Vous voyagez souvent avec des enfants ?'], a: ['Au décollage, ça bouche les oreilles. Après, ils dorment.', 'Mes enfants, c\'est le biberon au décollage et à l\'atterrissage.'], f: ['Pauvres parents, c\'est pas facile.', 'Bon conseil.'] },
  { ph: 'ASR', q: ['Vous regardez par le hublot au décollage ?', 'On voit quoi pendant le vol ?'], a: ['Toujours ! La ville vue d\'en haut, c\'est magnifique.', 'Par beau temps, les montagnes et la côte.'], f: ['On échangera à la descente.', 'Je mettrai l\'appareil photo prêt.'] } ] };
/* Dialogues complets (d) : question et réponse écrites ensemble, donc toujours accordées. 20/12/2026 (auteur : « des parties se répètent ») : les
   pilotes n'avaient que 6 sujets, et un échange sur quatre venait d'une ancienne liste tirée sans mémoire (« … ? — Six mois »). */
var PILOT = [
  { ph: 'A', d: ['Tu as le dernier METAR de {dest} ?', '{metar}. Donc {meteo} à l\'arrivée.', 'On en reparle avant la descente.'] },
  { ph: 'A', d: ['Le carburant est conforme au plan de vol ?', 'Conforme, réserves comprises, pour {dur} de vol.', 'Je le note sur le plan de vol.'] },
  { ph: 'A', d: ['Tu as déjà posé à {dest} cette année ?', 'Une fois, au printemps. Je relirai quand même la carte de l\'aéroport.', 'On fera un briefing roulage détaillé.'] },
  { ph: 'A', d: ['Qui est aux commandes sur ce vol ?', 'Toi à l\'aller, moi au retour.', 'Entendu. Tu fais la radio, alors.'] },
  { ph: 'A', d: ['Tu as vu les NOTAM du départ ?', 'Oui, je les ai surlignés. On les relit ensemble avant le roulage.', 'Parfait.'] },
  { ph: 'A', d: ['Le chargement est terminé ?', 'Les bagages sont en soute. On attend le devis de masse définitif.', 'Je ne valide rien avant de l\'avoir lu.'] },
  { ph: 'AS', d: ['Si on perd un moteur avant V1 ?', 'On s\'arrête. Tu annonces, je freine, inverseurs.', 'Et après V1, on décolle. D\'accord.'] },
  { ph: 'A', d: ['Le terrain de dégagement, tu as regardé sa météo ?', 'Oui, au-dessus de nos minima. Je l\'ai gardé dans le plan de vol.', 'Bien. On a un plan B.'] },
  { ph: 'A', d: ['Les freins sont froids ?', 'Les températures sont basses et égales des deux côtés.', 'Alors on n\'attend pas.'] },
  { ph: 'AS', d: ['On vérifie le code transpondeur ?', 'Affiché, et relu avec l\'autorisation.', 'Deux paires d\'yeux, c\'est mieux qu\'une.'] },
  { ph: 'AS', d: ['L\'altimètre est bien calé ?', 'Même QNH des deux côtés, et l\'écart avec l\'altitude du terrain est correct.', 'Contrôlé.'] },
  { ph: 'A', d: ['Tu es reposé, ce soir ?', 'Oui. Et toi ? On se le dit si la fatigue arrive.', 'Promis. C\'est aussi ça, la sécurité.'] },
  { ph: 'A', d: ['On a un élément en tolérance technique ?', 'J\'ai lu le compte rendu matériel : rien d\'ouvert pour ce vol.', 'Signé. L\'avion est à nous.'] },
  { ph: 'A', d: ['Tu as comparé les trois vitesses de décollage ?', 'Calculées chacun de notre côté, on trouve la même chose.', 'C\'est le but de la double vérification.'] },
  { ph: 'AS', d: ['Les volets pour le décollage ?', 'Comme sur la fiche. Je les vérifie à la sortie et avant l\'alignement.', 'Deux fois, toujours.'] },
  { ph: 'A', d: ['Le groupe auxiliaire est stable ?', 'Oui, il fournit le courant et l\'air. On peut libérer le groupe de parc.', 'Je préviens le sol.'] },
  { ph: 'A', d: ['Quelqu\'un a ouvert le hublot du poste ?', 'Moi, pour parler au mécanicien. Il est refermé et verrouillé.', 'Merci, je préfère demander.'] },
  { ph: 'A', d: ['On garde quel sujet interdit sous dix mille pieds ?', 'Tous ceux qui n\'ont rien à voir avec le vol.', 'Poste stérile, donc. Parfait.'] },
  { ph: 'A', d: ['Tu préfères quelle piste pour le départ ?', 'Celle que donnera le contrôle. J\'ai préparé les deux cas.', 'Bonne habitude.'] },
  { ph: 'A', d: ['Les passagers sont tous là ?', 'Le chef de cabine fait le dernier comptage.', 'On ferme dès qu\'il confirme.'] },
  { ph: 'A', d: ['Combien de temps pour le dégivrage, s\'il en faut ?', 'Ça dépend du produit et des précipitations. On regardera la table.', 'Et on ne décolle pas hors délai.'] },
  { ph: 'AS', d: ['Tu as la trajectoire en cas de panne ?', 'Oui, elle est dans le système et sur la carte papier.', 'Montre-moi le premier virage.'] },
  { ph: 'AS', d: ['On a un oiseau signalé près de la piste ?', 'Rien sur l\'ATIS. Je garde l\'œil dehors au roulage.', 'Moi aussi.'] },
  { ph: 'A', d: ['Comment tu vois la croisière ?', 'On monte par étapes : l\'avion s\'allège, il vole mieux plus haut.', 'Et on surveille le vent à chaque niveau.'] },
  { ph: 'A', d: ['Café ou thé pour la route ?', 'Café. Et pas le même plateau-repas que toi.', 'Évidemment : jamais le même repas pour les deux pilotes.'] },
  { ph: 'AS', d: ['On relit la check-list ensemble ?', 'Tu lis, je réponds en regardant chaque commande.', 'Pas de mémoire, on regarde.'] } ];
var PILOT_VERS = {
  reunion: [{ ph: 'A', d: ['Belle traversée : la Méditerranée, l\'Afrique, puis l\'océan Indien.', 'Et beaucoup de centres de contrôle différents à contacter.', 'Je prépare les fréquences.'] }],
  newyork: [{ ph: 'A', d: ['Sur l\'Atlantique Nord, tu as les routes du jour ?', 'Oui, et notre autorisation océanique est à demander avant l\'entrée.', 'On vérifiera chaque point ensemble.'] }],
  paris: [{ ph: 'A', d: ['L\'arrivée sur Paris, c\'est souvent chargé ?', 'Oui. J\'ai prévu du carburant pour une attente.', 'Bonne idée.'] }] };
var BRIDGE = [
  { d: ['Tu as ta carte d\'embarquement ?', 'Oui, sur mon téléphone. Rangée {row}.', 'Moi je suis un peu plus loin.'] },
  { d: ['Regarde, on voit l\'avion par la vitre !', 'On part vraiment pour {dest} !', 'Une photo avant d\'entrer ?'] },
  { d: ['Pourvu qu\'il reste de la place pour ma valise.', 'On est dans les premiers, ça devrait aller.', 'Sinon elle ira en soute.'] },
  { d: ['Tu as pensé à éteindre le chauffage ?', 'Oui, et j\'ai fermé l\'eau.', 'Alors on part tranquilles.'] },
  { d: ['Pourquoi la passerelle bouge un peu ?', 'Elle est sur roues, elle suit la hauteur de l\'avion.', 'Je n\'avais jamais remarqué.'] },
  { d: ['On embarque par l\'avant, pourquoi ?', 'La passerelle se pose sur la porte avant gauche, c\'est l\'usage.', 'D\'où la file d\'un seul côté.'] },
  { d: ['J\'ai gardé ma bouteille d\'eau vide.', 'Bien vu, tu la rempliras à bord.', 'C\'est long, {dur}.'] },
  { d: ['Les enfants sont excités comme tout.', 'Laisse-les près du hublot, ils dormiront après.', 'On peut rêver.'] } ];
var EQUIPAGE = [
  { d: ['Bonjour ! Bienvenue à bord.', 'Les premiers passagers arrivent, on se met en place à la porte.'] },
  { ph: 'A', d: ['Le commandant fait le briefing dans cinq minutes.', 'D\'accord, je préviens l\'arrière.'] },
  { d: ['Tu as vérifié les extincteurs de ton secteur ?', 'Pression bonne, plombs en place.', 'Pareil à l\'avant.'] },
  { d: ['Combien de passagers à assister aujourd\'hui ?', 'Deux, je les installe en premier.', 'Je garde les bagages près d\'eux.'] },
  { ph: 'A', d: ['On arme les toboggans quand ?', 'Portes fermées, sur l\'ordre du chef de cabine, avec contrôle croisé.', 'Je contrôle la tienne, tu contrôles la mienne.'] },
  { d: ['La démonstration de sécurité, tu prends quelle rangée ?', 'Les ailes : je montre les issues de secours.', 'Moi l\'avant.'] } ];
var AEROCLUB = [
  { ph: 'R', d: ['On fait les essais moteur ici ?', 'Oui, face au vent : mille sept cents tours, puis les deux magnétos.', 'Chute de régime normale des deux côtés.'] },
  { ph: 'R', d: ['Tu regardes quoi avant de t\'aligner ?', 'La finale à gauche, la finale à droite, puis la piste.', 'Et tu l\'annonces à la radio.'] },
  { ph: 'TP', d: ['Alors, ton atterrissage ?', 'Un peu long, mais dans l\'axe.', 'On refera la finale la prochaine fois, vitesse tenue.'] },
  { ph: 'A', mi: 'c172-nav', d: ['Ce matin, on fait la navigation vers Rambouillet, puis Dourdan.', 'Je garde le cap au compas, et je vérifie l\'heure à chaque point ?', 'Exactement. Et n\'oublie pas la réchauffe carburateur en descente.'] },
  { ph: 'AMV', d: ['Attention à la TMA de Paris au-dessus de nous.', 'Je reste sous le plancher indiqué sur la carte.', 'Très bien. Tu me montres où c\'est écrit ?'] },
  { ph: 'AV', d: ['Que fais-tu si le moteur s\'arrête en l\'air ?', 'Vitesse de meilleur plané, je choisis un champ, puis je cherche la panne.', 'Dans cet ordre. Toujours piloter d\'abord.'] },
  { ph: 'A', d: ['Pourquoi on purge le carburant ?', 'Pour voir s\'il y a de l\'eau au fond.', 'Et pour vérifier sa couleur.'] },
  { ph: 'AVD', d: ['Ta vitesse d\'approche ?', 'Celle du manuel de vol, corrigée du vent.', 'Et si tu es trop haut, tu fais quoi ?', 'Je remets les gaz si ce n\'est pas stable.'] },
  { ph: 'AMVD', d: ['Le regard, il est où en tour de piste ?', 'Dehors, surtout. Un coup d\'œil aux instruments.', 'C\'est le voir et éviter.'] },
  { ph: 'AS', d: ['Les commandes sont libres ?', 'Manche à gauche, aileron gauche levé. Dans le bon sens.', 'Parfait, beaucoup ne regardent pas le sens.'] } ];
var HELICO = [
  { ph: 'AS', d: ['Bienvenue à bord. Ceintures attachées, casques sur les oreilles.', 'C\'est la première fois que je monte dans un hélicoptère !', 'Vous verrez, on ne sent presque pas le décollage.'] },
  { ph: 'ASMV', d: ['À quoi sert le petit rotor derrière ?', 'Sans lui, la cabine tournerait dans l\'autre sens que les pales.', 'C\'est l\'anticouple, alors.'] },
  { ph: 'ASMV', d: ['On peut ouvrir la porte en vol ?', 'Non, elle reste verrouillée. Et gardez vos affaires à l\'intérieur.', 'Compris.'] },
  { ph: 'AV', d: ['Et si le moteur s\'arrête ?', 'L\'air fait tourner le rotor pendant la descente : c\'est l\'autorotation.', 'C\'est rassurant.'] },
  { ph: 'AP', d: ['Pourquoi on s\'approche toujours par l\'avant ?', 'Pour rester dans ma vue, et loin du rotor arrière.', 'Je m\'en souviendrai au débarquement.'] } ];
var RAFALE = [
  { ph: 'A', d: ['{ctl}, Rafale au parking, essai radio.', 'Rafale, cinq sur cinq.', 'Cinq sur cinq également, Rafale.'] },
  { ph: 'A', d: ['{ctl}, Rafale, demande la météo du départ.', 'Rafale, vent faible, visibilité supérieure à dix kilomètres.', 'Reçu, merci.'] },
  { ph: 'V', d: ['{ctl}, Rafale en transit vers {dest}.', 'Rafale, reçu. Rappelez à dix nautiques.', 'Rappelle à dix nautiques, Rafale.'] },
  { ph: 'MV', d: ['{ctl}, Rafale, carburant conforme au prévu.', 'Rafale, reçu. Poursuivez.', 'Je poursuis, Rafale.'] },
  { ph: 'D', d: ['{ctl}, Rafale, en vue de {dest}.', 'Rafale, reçu. Rappelez train sorti.', 'Rappelle train sorti, Rafale.'] },
  { ph: 'TP', d: ['{ctl}, Rafale au sol, mission terminée.', 'Rafale, reçu. Bon retour.', 'Merci, bonne journée.'] } ];
/* 25/12/2026 : dialogues propres à chaque moment du vol (auteur : « toutes les conversations doivent être adaptées à chaque situation ») */
var PILOT_VOL = [
  { ph: 'V', d: ['Le carburant suit le plan ?', 'Oui, à peu de chose près. Je le note au passage du point.', 'On recontrôle au suivant.'] },
  { ph: 'V', d: ['Tu as les terrains de déroutement pour cette partie de la route ?', 'Oui, je les ai sous les yeux, avec leur météo.', 'Bien. On les change au fur et à mesure.'] },
  { ph: 'V', d: ['Le vent est celui de la carte ?', 'Un peu plus fort que prévu. L\'heure d\'arrivée ne bouge presque pas.', 'Parfait, on garde le niveau.'] },
  { ph: 'V', d: ['Tu veux ton plateau maintenant ?', 'Vas-y d\'abord, je garde les instruments.', 'Merci. Tu as les commandes et la radio.'] },
  { ph: 'V', d: ['Tu veux ton plateau maintenant ou après ?', 'Maintenant, je veux bien.', 'Vas-y, j\'ai les commandes et la radio.'] },
  { ph: 'V', d: ['Un peu de turbulence devant ?', 'Le radar ne montre rien. J\'allume les ceintures si ça commence.', 'D\'accord, préviens la cabine.'] },
  { ph: 'V', d: ['On prépare l\'arrivée à {dest} ?', 'Je sors les cartes et je prends la dernière météo.', 'On fera le briefing avant la descente.'] },
  { ph: 'V', d: ['Belle vue aujourd\'hui.', 'On ne s\'en lasse pas.', 'Et on garde un œil sur les instruments.'] },
  { ph: 'P', d: ['Bon vol. Tu as noté l\'heure d\'arrivée ?', 'Oui, heure bloc et carburant restant sur le compte rendu.', 'Merci, je signe.'] },
  { ph: 'P', d: ['Rien à signaler pour la maintenance ?', 'Rien. Je l\'écris quand même sur le compte rendu matériel.', 'Très bien.'] },
  { ph: 'P', d: ['On fait un petit retour sur l\'approche ?', 'Stabilisée à mille pieds, vitesse tenue. On garde la même méthode.', 'D\'accord avec toi.'] },
  { ph: 'P', d: ['Les passagers sont descendus ?', 'Le chef de cabine nous le confirme dès que la cabine est vide.', 'On attend, alors.'] } ];
var ARRIVEE = [
  { ph: 'TP', q: ['On est arrivés à {dest} !', 'Ça y est, {dest} !'], a: ['Le vol est passé vite, finalement.', 'Atterrissage tout en douceur.'], f: ['Je rallume mon téléphone.', 'Je préviens la famille.'] },
  { ph: 'TP', q: ['On peut déjà se lever ?', 'Pourquoi tout le monde reste assis ?'], a: ['Pas encore : on attend que la consigne des ceintures s\'éteigne.', 'Tant que l\'avion roule, on reste attaché.'], f: ['D\'accord, j\'attends.', 'C\'est plus prudent.'] },
  { ph: 'TP', q: ['Il fait quel temps dehors ?', 'Tu as vu le temps à {dest} ?'], a: ['D\'après la météo, {meteo}.', 'Regarde par le hublot !'], f: ['On va vite voir.', 'Je sors ma veste.'] },
  { ph: 'P', q: ['Vous pouvez m\'attraper ma valise, s\'il vous plaît ?', 'N\'oubliez rien dans le coffre !'], a: ['Bien sûr, laquelle est-ce ?', 'Merci, j\'ai vérifié deux fois.'], f: ['La bleue, merci beaucoup.', 'Bonne fin de journée !'] },
  { ph: 'TP', q: ['On récupère les bagages où ?', 'Vous avez des bagages en soute ?'], a: ['On suit les panneaux dans l\'aérogare.', 'Non, juste ma valise de cabine.'], f: ['Bon séjour, alors.', 'Bonne journée à vous.'] } ];
var DESCENTE = [
  { ph: 'D', q: ['On descend, mes oreilles se bouchent.', 'Tu sens qu\'on descend ?'], a: ['Avale, ou bâille un bon coup.', 'Oui. On sera au sol dans une demi-heure à peu près.'], f: ['Ça va mieux.', 'Merci.'] },
  { ph: 'D', q: ['Il faut relever la tablette ?', 'Ils demandent quoi pour l\'atterrissage ?'], a: ['Tablette rangée, dossier droit, ceinture attachée.', 'Le sac sous le siège, et le store ouvert.'], f: ['C\'est fait.', 'Voilà.'] },
  { ph: 'D', q: ['Regarde, on voit le sol !', 'On voit déjà {dest} ?'], a: ['Presque. Encore quelques nuages.', 'Oui, là, sous l\'aile.'], f: ['Je prends une photo.', 'C\'est beau, vu d\'ici.'] } ];
var SORTIE = [
  { d: ['Merci pour ce vol !', 'La sortie est tout droit, suivez les panneaux.', 'Bonne journée.'] },
  { d: ['Tu as tout ? Téléphone, passeport ?', 'Oui, et la valise.', 'Alors on y va.'] },
  { d: ['Ça fait du bien de marcher.', 'Après {dur}, je te crois !', 'On est à {dest}, enfin.'] },
  { d: ['On nous attend à la sortie ?', 'Oui, je viens d\'avoir un message.', 'Parfait.'] } ];
/* missions particulières : à chacune ses personnes et ses paroles */
var EVASAN = [
  { ph: 'AS', d: ['Le matériel médical est arrimé ?', 'Oui : oxygène, brancard et moniteur vérifiés.', 'Alors on part.'] },
  { ph: 'MV', d: ['Comment va le patient ?', 'Stable. Garde un vol le plus régulier possible.', 'Compris, je limite l\'inclinaison.'] },
  { ph: 'VD', d: ['L\'hôpital est prévenu ?', 'Oui, l\'équipe nous attend à l\'hélistation.', 'Poser dans quelques minutes.'] },
  { ph: 'TP', d: ['Rotor arrêté, tu peux sortir le brancard.', 'Merci. On passe par l\'avant.', 'Bien reçu.'] } ];
var FEU = [
  { ph: 'AS', d: ['Le réservoir d\'eau est vérifié ?', 'Oui, trappe essayée, vide.', 'On remplit sur le plan d\'eau.'] },
  { ph: 'MV', d: ['La fumée est à quel cap ?', 'Droit devant. Vent dans le dos au retour.', 'On arrive face au vent pour le largage.'] },
  { ph: 'V', d: ['Personne sous l\'axe de largage ?', 'Zone dégagée, confirmé par le sol.', 'Largage au prochain passage.'] },
  { ph: 'DTP', d: ['Il reste combien de carburant ?', 'Assez pour rentrer, avec la réserve.', 'On se pose, alors.'] } ];
var PHOTO = [
  { ph: 'AS', d: ['On commence par Versailles ?', 'Oui, puis Rambouillet. La lumière sera bonne.', 'Je garde les zones interdites à distance.'] },
  { ph: 'MV', d: ['Tu peux ralentir un peu ?', 'Je garde une marge au-dessus du décrochage. Prêt ?', 'Prêt, je déclenche.'] },
  { ph: 'V', d: ['L\'aile me gêne.', 'Je m\'incline doucement à gauche.', 'Parfait, tiens comme ça.'] },
  { ph: 'DTP', d: ['Tu as toutes tes images ?', 'Oui, les deux sites.', 'On rentre à Toussus.'] } ];
function fill(s, I, sd){ var d = I.dest, T = TOWN[d] || TOWN.paris; return String(s).replace(/\{years\}/g, String(2 + Math.floor(sd() * 12))).replace(/\{who\}/g, function(){ var w = WHO[Math.floor(sd() * WHO.length)]; return w; }).replace(/\{town\}/g, T[Math.floor(sd() * T.length)])
  .replace(/\{dest\}/g, I.destN).replace(/\{ctl\}/g, I.ctl || 'Contrôle').replace(/\{dur\}/g, I.dur).replace(/\{meteo\}/g, meteoPhrase(I)).replace(/\{row\}/g, String(3 + Math.floor(sd() * 30))).replace(/\{metar\}/g, I.met && I.met.raw ? I.met.raw.replace(/^METAR\s+/, '').split(' ').slice(2, 6).join(' ') : 'pas de METAR')
  .replace(/^(.)/, function(c){ return c.toUpperCase(); }).replace(/([.!?]\s+)([a-zàâçéèêëîïôûùüÿœ])/g, function(m, p, c){ return p + c.toUpperCase(); }); }
var USED = []; try { USED = JSON.parse(localStorage.getItem('ps-conv-used') || '[]'); } catch (e) {}
function used(t){ return USED.indexOf(t) >= 0; } function mark(t){ USED.push(t); if (USED.length > 400) USED = USED.slice(-400); try { localStorage.setItem('ps-conv-used', JSON.stringify(USED)); } catch (e) {} }
/* Aucun sujet deux fois dans le même vol. D'un vol à l'autre : le plus anciennement entendu d'abord. Tout a été dit ? Silence, plutôt qu'une redite. */
CV.vol = {}; setInterval(function(){ var m = document.getElementById('menu'); if (m && !m.hidden) CV.vol = {}; }, 1500);
function age(k){ return USED.lastIndexOf(k); }
function plusAncien(arr, key){ var c = arr.map(function(x){ return { x: x, a: age(key + '|' + (x.k != null ? x.k : x)) }; }), m = Math.min.apply(null, c.map(function(o){ return o.a; })); c = m < 0 ? c.filter(function(o){ return o.a < 0; }) : c.filter(function(o){ return o.a === m; }); return c[Math.floor(Math.random() * c.length)].x; }
function choisir(pool, key){ var c = pool.map(function(t, i){ return { k: (t.d ? t.d[0] : t.q[0]), t: t }; }).filter(function(o){ return !CV.vol[key + '|' + o.k]; }); if (!c.length) return null; var o = plusAncien(c, 's|' + key); CV.vol[key + '|' + o.k] = 1; mark('s|' + key + '|' + o.k); CV.topic = key + '#' + o.k; return o.t; }
function varier(arr, key){ var x = plusAncien(arr, key); mark(key + '|' + x); return x; }
function dialogue(tp, key, I){ var r = Math.random; if (!tp) return null; if (tp.d) return tp.d.map(function(t, i){ return [i % 2, fill(t, I, r)]; });
  var k = key + tp.q[0], L = [[0, fill(varier(tp.q, 'q|' + k), I, r)], [1, fill(varier(tp.a, 'a|' + k), I, r)]]; if (tp.f && r() < 0.8) L.push([0, fill(varier(tp.f, 'f|' + k), I, r)]); return L; }
/* un sujet convient au moment du vol (ph), à l'aéroport d'arrivée (ap) et à la mission (mi) */
function bon(t, I){ if (t.ph && I.ph && t.ph.indexOf(I.ph) < 0) return false; if (t.ap && I.c && I.c.dest && t.ap !== I.c.dest) return false; if (t.mi && I.mi && t.mi !== I.mi) return false; return true; }
function talk(kind, I){ var REA = window.__PS_REA__, rq = REA && REA.parle && REA.parle(kind, I); if (rq) return rq;   /* d'abord ce qui se passe maintenant (reactions.ts) */
  var ok = function(t){ return bon(t, I); }; if (kind === 'pax' && I.ph && 'DTP'.indexOf(I.ph) >= 0) return dialogue(choisir((I.ph === 'D' ? DESCENTE : ARRIVEE).filter(ok), 'pax'), 'pax', I);
  var P = { pil: PILOT.concat(PILOT_VERS[I.dest] || []).concat(I.ph ? PILOT_VOL : []).filter(ok), sortie: SORTIE, evasan: EVASAN.filter(ok), feu: FEU.filter(ok), photo: PHOTO.filter(ok), bridge: BRIDGE, crew: EQUIPAGE, ga: AEROCLUB.filter(ok), heli: HELICO.filter(ok), raf: RAFALE.filter(ok) }[kind]; if (P) return dialogue(choisir(P, kind), kind, I);
  var vol = TOPIC.vol.filter(ok), dz = (TOPIC[I.dest] || []).filter(ok), lieu = dz.length && Math.random() < 0.7;   /* 7 fois sur 10 : la destination */
  return dialogue(choisir(lieu ? dz : vol, 'pax') || choisir(lieu ? vol : dz, 'pax'), 'pax', I); }
/* ---------- voix propres à chaque personnage ---------- */
var MALE = /thomas|paul|henri|claude|nicolas|mathieu|guillaume|antoine|daniel|male|homme|fr-fr-x-(frd|vlf|frb)/i, FEM = /amelie|amélie|audrey|aurelie|julie|marie|hortense|denise|celine|léa|virginie|female|femme|fr-fr-x-(fra|frc)/i;
function voices(){ try { return speechSynthesis.getVoices().filter(function(v){ return /^fr/i.test(v.lang); }); } catch (e) { return []; } }
function voiceFor(sp){ var v = voices(), s = hash(sp.n), m = v.filter(function(x){ return MALE.test(x.name + ' ' + x.voiceURI); }), f = v.filter(function(x){ return FEM.test(x.name + ' ' + x.voiceURI) && !MALE.test(x.name); });
  var pool = sp.sex === 'm' ? (m.length ? m : v) : (f.length ? f : v); var vo = pool.length ? pool[Math.floor(s * pool.length) % pool.length] : null;
  var gendered = sp.sex === 'm' ? m.length > 0 : f.length > 0;
  var pitch = sp.sex === 'c' ? 1.55 + s * 0.2 : sp.sex === 'f' ? (gendered ? 1.0 : 1.3) + (s - 0.5) * 0.22 : (gendered ? 0.95 : 0.72) + (s - 0.5) * 0.2;
  return { v: vo, pitch: Math.max(0.1, Math.min(2, pitch)), rate: 0.9 + (hash(sp.n + 'r') - 0.5) * 0.18 }; }

/* ---------- sous-titres (bulle déplaçable) ---------- */
var css = document.createElement('style');
css.textContent = '#ps-conv{position:fixed;z-index:70;left:50%;top:64px;transform:translateX(-50%);max-width:min(520px,92vw);background:#0f1b2bd9;color:#e8eef2;border:1px solid #35506f;border-radius:12px;padding:6px 10px 8px;font:13px/1.4 Inter,sans-serif;display:none;touch-action:none}'
  + '#ps-conv .h{display:flex;gap:8px;align-items:center;font-size:11px;color:#9fb3c4;cursor:move;margin-bottom:2px}#ps-conv .h b{flex:1;font-weight:600}#ps-conv .h button{background:none;border:0;color:#9fb3c4;cursor:pointer;font-size:13px}#ps-conv .w{font-weight:700}#ps-conv .w.f{color:#f9a8d4}#ps-conv .w.m{color:#93c5fd}#ps-conv .w.c{color:#fde68a}';
document.head.appendChild(css);
var box = document.createElement('div'); box.id = 'ps-conv'; box.innerHTML = '<div class="h"><b></b><button type="button" title="Couper les conversations">✕</button></div><div class="t"></div>'; document.body.appendChild(box);
box.querySelector('button').onclick = function(){ setOn(false); };
(function(){ var h = box.querySelector('.h'), d = null; h.addEventListener('pointerdown', function(e){ if (e.target.closest('button')) return; var r = box.getBoundingClientRect(); d = { x: e.clientX - r.left, y: e.clientY - r.top }; box.style.transform = 'none'; h.setPointerCapture(e.pointerId); });
  h.addEventListener('pointermove', function(e){ if (!d) return; box.style.left = Math.max(0, e.clientX - d.x) + 'px'; box.style.top = Math.max(0, e.clientY - d.y) + 'px'; }); h.addEventListener('pointerup', function(){ d = null; }); })();
function show(where, sp, txt){ box.style.display = 'block'; box.querySelector('.h b').textContent = '💬 ' + where; box.querySelector('.t').innerHTML = '<span class="w ' + sp.sex + '">' + esc(sp.lab) + ' :</span> ' + esc(txt); }
function hide(){ box.style.display = 'none'; }

/* ---------- qui parle, où ---------- */
function scene(){ var v = typeof view !== 'undefined' ? view : '', I = info(), crewF = {}; I.ph = window.__PS_COH__ ? __PS_COH__.phase() : (S.onGround ? 'A' : 'V'); try { I.mi = Object.keys(MISSIONS).filter(function(k){ return MISSIONS[k] === MI; })[0] || ''; } catch (e) {} I.ctl = I.dest === 'pa' || I.dep === 'pa' && 'ASRM'.indexOf(I.ph) >= 0 ? 'Charles-de-Gaulle contrôle' : 'Landivisiau';
  try { crewF = (window.__PS_CREW__ && __PS_CREW__()) || {}; } catch (e) {}
  var cdb = { role: 'cap', n: crewF.cdb || 'Commandant', sex: sexOf(crewF.cdb || ''), lab: 'Commandant ' + (crewF.cdb || ''), vol: 1 }, opl = { role: 'fo', n: crewF.opl || 'Copilote', sex: sexOf(crewF.opl || ''), lab: 'Copilote ' + (crewF.opl || ''), vol: 1 };
  if (window.__PS_INT__ && __PS_INT__.on) return { where: 'Aérogare · voyageurs', pair: [{ n: 'Voyageuse A', sex: 'f', lab: 'Une voyageuse', vol: 0.7 }, { n: 'Voyageur B', sex: 'm', lab: 'Un voyageur', vol: 0.7 }], lines: talk('TP'.indexOf(I.ph) >= 0 ? 'sortie' : Math.random() < 0.5 ? 'bridge' : 'pax', I) };
  if (I.ac === 'rafale') return v === 'ck' || v === 'ext' ? { where: 'Radio · Rafale', pair: [{ role: 'cap', n: cdb.n, sex: cdb.sex, lab: 'Pilote', vol: 0.9 }, { n: 'Contrôle', sex: 'm', lab: 'Contrôle', vol: 0.8 }], lines: talk('raf', I) } : null;
  if (v === 'cab') { var CB = window.__PS_CAB2__, BD = window.__PS_BOARDING__; if (!CB || !CB.list || !CB.seats) return null; var g = CB.seats.g, cp = g.worldToLocal(camera.position.clone());
    var L = CB.list.filter(function(p){ var ar = CB.art && CB.art[p.id]; return !(BD && BD.hidden && BD.hidden(p.id)) && !(ar && (ar.obj.userData.sleep || ar.brace)); /* une personne endormie n'est pas engagée dans une conversation */ }).map(function(p){ return { p: p, d: Math.hypot(p.s.x - cp.x, p.s.z - cp.z) }; }).sort(function(a, b){ return a.d - b.d; });
    var a = L[0], b = L.filter(function(x){ return x !== a && a && Math.abs(x.p.s.z - a.p.s.z) < 1.2; })[0] || L[1]; if (!a || !b || a.d > 12) return null;
    var vol = Math.max(0.15, Math.min(1, 1.15 - a.d / 10));
    return { where: 'Cabine · rang ' + (String(a.p.id).replace(/\D+$/, '') || '?'), pair: [a.p, b.p].map(function(p){ var s = sexOf(p.n); return { id: p.id, n: p.n, sex: s, lab: first(p.n) + ' (' + p.id + ')', vol: vol }; }), lines: talk('pax', I) }; }
  var BR = window.__PS_BRIDGE__, W = BR && BR.B && BR.B.walkers || [], vis = W.filter(function(w){ return w.g && w.g.visible; });
  if ((v === 'emb' || v === 'ext' || v === 'walk' || v === 'sol') && vis.length >= 2) { var i = Math.floor(Math.random() * (vis.length - 1)), w1 = vis[i], w2 = vis[i + 1], cr = w1.crew && w2.crew;
    return { where: cr ? 'Passerelle · équipage' : 'Passerelle', pair: [w1, w2].map(function(w){ var n = w.p.n || ''; return { w: w, n: n, sex: w.crew ? (w.p.f ? 'f' : 'm') : sexOf(n), lab: w.crew ? (w.p.s || 'Équipage') : first(n), vol: 0.85 }; }), lines: talk(w1.out ? 'sortie' : cr ? 'crew' : 'bridge', I) }; }
  if (v === 'ck') { var SP = { 'sp-evasan': ['Hélicoptère sanitaire', 'Infirmière', 'evasan', 'f'], 'sp-feu': ['Hélicoptère bombardier d\'eau', 'Chef de bord', 'feu', 'm'], 'sp-photo': ['Prise de vues aériennes', 'Photographe', 'photo', 'f'] }[I.mi]; if ('RD'.indexOf(I.ph) >= 0 && I.ac !== 'c172' && !SP && A.kind === 'fw') return null;   /* roulage, décollage, approche : poste stérile, seules les annonces de vol se font entendre */
    if (SP) return { where: SP[0], pair: [{ role: 'cap', n: cdb.n, sex: cdb.sex, lab: 'Pilote', vol: 0.9 }, { n: SP[1], sex: SP[3], lab: SP[1], vol: 0.85 }], lines: talk(SP[2], I) };
    if (I.ac === 'c172') return { where: 'Cessna 172 · instruction', pair: [{ role: 'cap', n: cdb.n, sex: cdb.sex, lab: 'Instructeur', vol: 0.9 }, { role: 'fo', n: opl.n, sex: opl.sex, lab: 'Élève', vol: 0.9 }], lines: talk('ga', I) };
    if (A && A.kind === 'rw') return { where: 'Hélicoptère', pair: [{ role: 'cap', n: cdb.n, sex: cdb.sex, lab: 'Pilote', vol: 0.9 }, { n: 'Passagère Emma', sex: 'f', lab: 'Passagère', vol: 0.8 }], lines: talk('heli', I) };
    if ('ASVP'.indexOf(I.ph) >= 0) return { where: 'Poste de pilotage', pair: [cdb, opl], lines: talk('pil', I) }; }
  return null; }

/* ---------- déroulement : une conversation, puis un silence de 12 à 30 s ---------- */
function audible(){ try { return !(window.SND && SND.muted); } catch (e) { return true; } }
function busy(){ return (typeof paused !== 'undefined' && paused) || (window.__PS_EQ_BUSY__ && __PS_EQ_BUSY__()) || !!window.__PS_NAR_BUSY__ || !!window.__PS_RADIO_BUSY__ || (window.speechSynthesis && speechSynthesis.speaking && !CV.busy); }
/* 19/12/2026 : chaque dialogue est un événement (CV.cur) avec identifiant, participants, réplique et état de parole, lu par dialogue.ts ; CV.stop l'annule proprement */
var TOK = 0; function ev(k){ try { (CV.events = CV.events || []).push({ k: k, id: CV.cur && CV.cur.id, t: Math.round(performance.now()) }); if (CV.events.length > 40) CV.events.shift(); } catch (e) {} }
CV.stop = function(why){ if (!CV.cur && !CV.busy) return; TOK++; clearTimeout(CV.guard); ev('annule:' + (why || '')); if (CV.utt) { try { speechSynthesis.cancel(); } catch (e) {} CV.utt = null; } CV.cur = null; CV.busy = false; hide(); };
function say(sp, txt, where, done, qui){ var montrer = function(){ if (tk !== TOK) return; show(where, sp, txt); if (qui) qui(); }; var fin = false, tk = TOK; function end(){ if (fin || tk !== TOK) return; fin = true; CV.utt = null; if (CV.cur) CV.cur.sp = -1; CV.wait = setTimeout(function(){ if (tk === TOK) done(); }, 450 + Math.random() * 500); }
  var min = Math.max(2200, txt.length * 75 + 800), SO = window.__PS_SON__, guard = 0;   /* 20/12 : on passe à la suite quand la voix a fini, pas avant */
  try { if (!window.speechSynthesis || !audible()) { montrer(); if (SO && SO.veille) SO.veille({}, min, end); else CV.guard = setTimeout(end, min); return; } var u = new SpeechSynthesisUtterance(txt), V = voiceFor(sp); u.lang = 'fr-FR'; if (V.v) u.voice = V.v; u.pitch = V.pitch; u.rate = V.rate; u.volume = Math.max(0, Math.min(1, sp.vol == null ? 1 : sp.vol));
    u.onend = function(){ clearTimeout(guard); end(); }; u.onerror = function(){ clearTimeout(guard); if (tk !== TOK) return; CV.guard = setTimeout(end, Math.max(1200, txt.length * 50)); }; CV.utt = u; u.__cat = 'paxv'; u.__ici = 1; if (sp.role) u.__cat = 'pil'; if (SO && SO.quand) SO.quand(u, montrer); else montrer(); speechSynthesis.speak(u); if (u.__parle === undefined) montrer(); if (SO && SO.veille) SO.veille(u, min, end); else guard = CV.guard = setTimeout(end, min); } catch (e) { CV.guard = setTimeout(end, min); } }
function run(sc){ if (CV.cur) CV.stop('remplacée'); var tk = ++TOK; CV.busy = true; CV.n++; CV.cur = { id: 'conv-' + CV.n, pair: sc.pair, where: sc.where, sp: -1, text: '', turn: '' }; ev('début'); CV.last = { where: sc.where, who: sc.pair.map(function(p){ return p.lab + ' [' + p.sex + ']'; }), lines: sc.lines.map(function(l){ return l[1]; }) }; var i = 0;
  var waitT = 0; CV.coupe = 0; CV.finir = function(){ if (CV.cur) CV.coupe = tk; }; /* changement d'étape ou de phase : la réplique en cours se termine, la suite n'est plus dite */ (function nx(){ if (tk !== TOK) return; if (!CV.on || CV.coupe === tk || i >= sc.lines.length) { ev('fin'); CV.cur = null; CV.busy = false; hide(); return; } var pz = typeof paused !== 'undefined' && paused; if (pz || (window.__PS_NAR_BUSY__ || window.__PS_RADIO_BUSY__ || (window.__PS_EQ_BUSY__ && __PS_EQ_BUSY__())) && waitT < 45) { if (!pz) waitT++; setTimeout(nx, pz ? 400 : 1000); return; }   /* l'instructeur parle : on attend qu'il ait fini */
    var l = sc.lines[i++]; var qui = sc.pair[l[0]] ? l[0] : 0, id = CV.cur.id + '/' + i, fait = 0; /* celui qui parle, son texte et son tour changent ensemble, quand la voix commence */ say(sc.pair[l[0]] || sc.pair[0], l[1], sc.where, nx, function(){ if (fait || !CV.cur) return; fait = 1; CV.cur.sp = qui; CV.cur.text = l[1]; CV.cur.turn = id; ev('parole:' + qui); }); })(); }
CV.jouer = function(sc){ if (typeof paused !== 'undefined' && paused) return false; run(sc); return true; };   /* scène demandée par un autre module (visites.ts) */
var nextT = performance.now() + 6000;
setInterval(function(){ try { if (!CV.on || CV.busy || performance.now() < nextT || busy() || (typeof crashed !== 'undefined' && crashed)) return; if (typeof MI === 'undefined' || !MI || (document.getElementById('menu') && !document.getElementById('menu').hidden)) return;
  var sc = scene(); nextT = performance.now() + 20000 + Math.random() * 25000; if (sc && sc.lines) run(sc); } catch (e) { CV.err = String(e && e.message || e); } }, 1000);
CV.scene = scene; CV.talk = talk; CV.TOPIC = TOPIC; CV.run = run; CV.info = info; CV.corpus = { pil: PILOT, bridge: BRIDGE, crew: EQUIPAGE, ga: AEROCLUB, heli: HELICO, raf: RAFALE, vol: PILOT_VOL, arrivee: ARRIVEE, descente: DESCENTE, sortie: SORTIE, evasan: EVASAN, feu: FEU, photo: PHOTO }; CV.PLACE = PLACE; CV.voiceFor = voiceFor;
function setOn(on){ CV.on = on; try { localStorage.setItem('ps-conv', on ? '1' : '0'); } catch (e) {} if (!on) { if (CV.stop) CV.stop('coupée'); hide(); } var b = $('b-conv'); if (b) { b.textContent = on ? '💬 Conversations' : '🔇 Conversations'; b.classList.toggle('on', on); } }
CV.set = setOn;
setInterval(function(){ if ($('b-conv')) return; var ref = $('b-carnet') || $('b-docs'); if (!ref) return; var b = document.createElement('button'); b.type = 'button'; b.id = 'b-conv'; b.title = 'Conversations d\'ambiance (voix de femmes et d\'hommes) : couper / remettre'; b.onclick = function(){ setOn(!CV.on); }; ref.parentNode.insertBefore(b, ref.nextSibling); setOn(CV.on); }, 1000);
})();`;
