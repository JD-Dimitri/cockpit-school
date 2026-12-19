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
var PLACE = { LFPG: 'paris', LFPO: 'paris', FMEE: 'reunion', FIMP: 'maurice', KJFK: 'newyork', KLGA: 'newyork', KEWR: 'newyork', KJRB: 'newyork', JFKH: 'newyork', LFPN: 'toussus', LFRJ: 'landi', PA91: 'pa', LFRB: 'brest' };
var CITY = { paris: 'Paris', reunion: 'La Réunion', maurice: 'l\'île Maurice', newyork: 'New York', toussus: 'Toussus', landi: 'Landivisiau', pa: 'le porte-avions', brest: 'Brest' };
function info(){ var c = ctx(), dp = PLACE[c.dep] || '', ds = PLACE[c.dest] || '', km = 0, met = null;
  try { var a = APTS[c.dep], b = APTS[c.dest]; km = gcKm(a.lat, a.lon, b.lat, b.lon); } catch (e) {}
  try { var r = WXS.met[c.dest] && WXS.met[c.dest].raw || ''; var t = /\s(M?\d{2})\/(M?\d{2})\s/.exec(r); met = { raw: r, t: t ? +t[1].replace('M', '-') : null, pluie: /RA|SH|TS/.test(r), vent: /(\d{3})(\d{2,3})(G\d+)?KT/.exec(r) }; } catch (e) {}
  var h = km / 850 + 0.4, dur = h < 1.2 ? Math.round(h * 60) + ' minutes' : (Math.floor(h) + ' heures' + (Math.round((h % 1) * 60) >= 10 ? ' ' + Math.round((h % 1) * 60) : ''));
  return { c: c, dep: dp, dest: ds, depN: CITY[dp] || (APTS[c.dep] && APTS[c.dep].n) || c.dep, destN: CITY[ds] || (APTS[c.dest] && APTS[c.dest].n) || c.dest, km: km, dur: dur, met: met, ac: (typeof ACK !== 'undefined' ? ACK : '') }; }
function meteoPhrase(I){ var m = I.met; if (!m || m.t == null) return 'je n\'ai pas regardé la météo'; return 'il fait ' + m.t + ' degrés' + (m.pluie ? ' et il pleut' : '') + (m.vent && +m.vent[2] > 15 ? ', avec du vent' : ''); }

/* ---------- dialogues : [n° du personnage (0 ou 1), réplique] ---------- */
function D(I){ var d = I.dest, A = [];
  var pax = {
    reunion: [[[0, 'Ça fait longtemps que tu n\'es pas allé à la Réunion ?'], [1, 'Trois ans ! Ma grand-mère m\'attend à Saint-Pierre, elle a déjà préparé le cari.'], [0, 'Tu as de la chance. Moi je fais le Piton des Neiges avec des amis.'], [1, 'Pense à partir avant le lever du soleil, après les nuages montent.']],
      [[0, 'Onze heures de vol, je ne sais pas comment je vais tenir.'], [1, 'Un film, un repas, une nuit, et on se réveille au-dessus de l\'océan Indien.']],
      [[0, 'C\'est la première fois que je vais à la Réunion.'], [1, 'Tu vas adorer. Le volcan, les cirques, et la mer à vingt-cinq degrés.'], [0, 'On m\'a dit de goûter les samoussas dès l\'arrivée.']],
      [[0, 'Il paraît qu\'à Saint-Denis ' + meteoPhrase(I) + '.'], [1, 'Là-bas c\'est l\'été en ce moment, on a bien fait de prendre des tongs.']]],
    maurice: [[[0, 'Tu vas à Maurice pour les vacances ?'], [1, 'Pour un mariage, sur la plage du Morne. On fait l\'escale par la Réunion.']]],
    newyork: [[[0, 'C\'est la première fois que je vais à New York !'], [1, 'Tu verras, Times Square la nuit, c\'est incroyable.'], [0, 'Je veux monter en haut de l\'Empire State Building.'], [1, 'Et traverse le pont de Brooklyn à pied, au coucher du soleil.']],
      [[0, 'Ça fait longtemps que tu as été à New York ?'], [1, 'Dix ans. Mon frère y travaille, à Manhattan. Il vient nous chercher à l\'aéroport.']],
      [[0, 'Huit heures de vol, et on arrive presque à l\'heure où on part.'], [1, 'C\'est le décalage horaire : six heures de moins là-bas.']],
      [[0, 'Il paraît qu\'à New York ' + meteoPhrase(I) + '.'], [1, 'J\'ai pris mon manteau, en décembre ça pique à Central Park.']]],
    paris: [[[0, 'Tu rentres à Paris pour le travail ou pour les fêtes ?'], [1, 'Pour les fêtes. Je veux voir les illuminations des Champs-Élysées.']],
      [[0, 'C\'est la première fois que je vais à Paris.'], [1, 'Commence par la tour Eiffel, et après, perds-toi dans le Marais.'], [0, 'Et les croissants, il paraît qu\'ils sont meilleurs là-bas.']],
      [[0, 'Il paraît qu\'à Paris ' + meteoPhrase(I) + '.'], [1, 'Comme d\'habitude. On prendra le RER en arrivant.']],
      [[0, 'Ça fait longtemps que tu n\'es pas rentré en France ?'], [1, 'Deux ans. Ma mère m\'a promis une blanquette.']]] };
  var gen = [[[0, 'Excusez-moi, c\'est bien le ' + (I.c.flt || 'vol') + ' pour ' + I.destN + ' ?'], [1, 'Oui, c\'est le bon. On décolle dans une vingtaine de minutes.']],
    [[0, 'Vous voulez le hublot ? Moi je préfère le couloir.'], [1, 'Volontiers, merci ! J\'aime bien regarder le décollage.']],
    [[0, 'Combien de temps de vol jusqu\'à ' + I.destN + ' ?'], [1, 'Environ ' + I.dur + ', d\'après le commandant.']]];
  var bridge = [[[0, 'Tu as ta carte d\'embarquement ?'], [1, 'Oui, sur mon téléphone. Rangée ' + Math.floor(5 + Math.random() * 20) + '.']],
    [[0, 'Regarde, on voit l\'avion par la vitre de la passerelle.'], [1, 'Il est énorme ! On part vraiment pour ' + I.destN + '.']],
    [[0, 'J\'espère qu\'il restera de la place pour ma valise dans les coffres.'], [1, 'On est dans les premiers, ça devrait aller.']]];
  var crew = [[[0, 'Bonjour ! Bienvenue à bord.'], [1, 'Les premiers passagers arrivent, on se met en place à la porte.']], [[0, 'Le commandant fait le briefing dans cinq minutes.'], [1, 'D\'accord, je préviens l\'arrière.']]];
  var pil = [[[0, 'Météo à ' + I.destN + ' : ' + (I.met && I.met.raw ? I.met.raw.replace(/^METAR\s+/, '').split(' ').slice(2, 6).join(' ') : 'pas de METAR') + '.'], [1, 'Bien reçu. Donc ' + meteoPhrase(I) + ' à l\'arrivée.']],
    [[0, 'Tu prends ce vol-ci aux commandes, je fais la radio.'], [1, 'Avec plaisir. Je relis le départ pendant que tu demandes la mise en route.']],
    [[0, 'Le carburant est conforme au plan de vol ?'], [1, 'Oui, réserves comprises. ' + I.dur + ' de vol prévu jusqu\'à ' + I.destN + '.']],
    [[0, 'Ça fait longtemps que tu n\'as pas posé à ' + I.destN + ' ?'], [1, 'Six mois. Attention au vent de travers en finale, il est souvent fort là-bas.']]];
  if (d === 'reunion') pil.push([[0, 'Grande traversée ce soir : la Méditerranée, l\'Afrique, puis l\'océan Indien.'], [1, 'On aura le Kilimandjaro sur la gauche au lever du jour, si c\'est dégagé.']]);
  if (d === 'newyork') pil.push([[0, 'On passera par les routes de l\'Atlantique Nord, je regarde les tracks du jour.'], [1, 'Et à l\'arrivée, Kennedy est souvent chargé en fin d\'après-midi.']]);
  if (d === 'paris' && I.dep === 'newyork') pil.push([[0, 'Le jet-stream nous pousse ce soir : on gagne presque une heure.'], [1, 'Parfait. Arrivée à Roissy au petit matin.']]);
  var ga = [[[0, 'Ce matin on fait la navigation vers Rambouillet, puis Dourdan.'], [1, 'Je garde le cap au compas, et je vérifie l\'heure à chaque point ?'], [0, 'Exactement. Et n\'oublie pas la réchauffe carburateur en descente.']],
    [[0, 'Attention à la TMA de Paris au-dessus de nous.'], [1, 'Je reste à deux mille cinq cents pieds, sous le plancher.']]];
  var heli = [[[0, 'Regardez à gauche : la statue de la Liberté !'], [1, 'Magnifique ! On peut faire une photo ?'], [0, 'Je fais un virage doux, vous l\'aurez en plein dans le hublot.']],
    [[0, 'Bienvenue à bord. Ceintures attachées, casques sur les oreilles.'], [1, 'C\'est la première fois que je monte dans un hélicoptère !']]];
  var raf = [[[0, 'Charles-de-Gaulle, Rafale Marine en vue, demande un appontage.'], [1, 'Rafale, pont prêt, vent dans l\'axe vingt nœuds, rappelez à l\'initiale.']],
    [[0, 'Landivisiau, Rafale en transit vers le terrain.'], [1, 'Rafale, piste deux cinq, rappelez en finale.']]];
  return { pax: (pax[d] || []).concat(gen), bridge: bridge, crew: crew, pil: pil, ga: ga, heli: heli, raf: raf }; }

/* ---------- corpus génératif (17/12 10:14 : « les conversations ne doivent pas être répétitives ; sources : forums de voyage ») ----------
   Thèmes relevés dans les forums de voyageurs (Routard, Voyageforum : forums Réunion, New York, Paris), réécrits en répliques
   originales : partir tôt avant que les nuages montent sur les sommets, Mafate en plusieurs jours de gîte en gîte, la route de Cilaos et
   ses virages, la vie plus chère qu'en métropole ; à New York l'ESTA, l'attente à l'immigration, l'AirTrain puis le métro, le taxi au
   forfait, les pourboires ; à Paris le RER B depuis Roissy, les réservations des monuments… Chaque conversation est assemblée au hasard
   (thème × amorce × réponse × relance × détails personnels : années d'absence, parent, quartier) et une réplique déjà entendue n'est pas
   redite tant qu'il en reste d'autres (mémoire des 400 dernières). */
var REL = ['inconnus', 'couple', 'amis', 'famille', 'collègues'];
var WHO = ['ma grand-mère', 'mon frère', 'ma sœur', 'mes parents', 'mon cousin', 'ma tante', 'des amis d\'enfance', 'ma fille'];
var TOWN = { reunion: ['Saint-Pierre', 'Saint-Paul', 'Saint-Leu', 'Le Tampon', 'Saint-Gilles', 'Saint-Joseph', 'Sainte-Marie', 'Hell-Bourg'], newyork: ['Brooklyn', 'Queens', 'Harlem', 'Manhattan', 'le Bronx', 'Long Island'], paris: ['Montmartre', 'Belleville', 'le Marais', 'Montreuil', 'Saint-Denis', 'Vincennes'], maurice: ['Grand Baie', 'Flic en Flac', 'Le Morne', 'Mahébourg'] };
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
  { q: ['Comment on va à Manhattan depuis Kennedy ?', 'Tu prends le taxi ou le métro en arrivant ?'], a: ['AirTrain jusqu\'au métro, puis la ligne E ou la ligne A. C\'est le moins cher.', 'Le taxi jaune est au forfait jusqu\'à Manhattan, pourboire compris on reste raisonnable.', 'Il y a une file avec un agent qui attribue les taxis, c\'est très organisé.'], f: ['Avec les valises, je crois que je prendrai le taxi.', 'Va pour le métro, je veux vivre comme les gens d\'ici.'] },
  { q: ['L\'immigration, ça prend combien de temps ?', 'Il paraît qu\'il y a la queue au contrôle des passeports.'], a: ['Compte une heure environ à Kennedy, parfois moins.', 'Ça dépend des arrivées. Avec un gros porteur juste avant, c\'est plus long.'], f: ['Je préparerai l\'adresse de l\'hôtel, ils la demandent.', 'Pas grave, on est en vacances.'] },
  { q: ['Le pourboire, on laisse combien là-bas ?', 'Tu as compris le système des pourboires ?'], a: ['Au restaurant, entre quinze et vingt pour cent. C\'est le salaire des serveurs.', 'Pour le taxi aussi. On peut le payer par carte avec la course.'], f: ['Il faudra le compter dans le budget.', 'Ça change de chez nous !'] },
  { q: ['Tu vas au Met ?', 'Vous avez prévu des musées ?'], a: ['Oui, mais pas le dimanche, il y a trop de monde.', 'Le Met et le MoMA. Et la bibliothèque, avec Bryant Park juste derrière.'], f: ['Le parc est superbe en hiver avec la patinoire.', 'On verra selon le temps.'] },
  { q: ['Il fait froid à New York en ce moment ?', 'Tu as pris de quoi te couvrir ?'], a: ['Il paraît qu\'à New York {meteo}.', 'En hiver, le vent glacé dans les avenues, ça surprend !'], f: ['Bonnet, gants, écharpe : je suis prêt.', 'On achètera un bonnet sur place.'] },
  { q: ['Tu sors de Manhattan pendant ton séjour ?', 'Brooklyn, ça vaut le coup ?'], a: ['Oui ! Dès qu\'on quitte Manhattan, on n\'entend presque plus parler français.', 'Traverse le pont de Brooklyn à pied, au coucher du soleil.'], f: ['Je ferai le pont dans les deux sens.', 'On ira manger une pizza à {town}.'] } ],
 paris: [
  { q: ['Tu rentres à Paris pour le travail ou pour les fêtes ?', 'Tu restes longtemps à Paris ?'], a: ['Pour les fêtes. {who} habite à {town}.', 'Deux semaines, je retrouve {who}.'], f: ['Profite des illuminations.', 'Il va falloir sortir les manteaux.'] },
  { q: ['C\'est la première fois que je vais à Paris.', 'Je ne connais pas du tout Paris.'], a: ['Réserve la tour Eiffel et le Louvre à l\'avance, sinon c\'est des heures de queue.', 'Promène-toi à Montmartre tôt le matin, avant les touristes.', 'La Sainte-Chapelle, c\'est magnifique, mais il y a toujours une file.'], f: ['Je réserve ce soir en arrivant à l\'hôtel.', 'J\'ai hâte de voir la Seine.'] },
  { q: ['Comment on rejoint Paris depuis Roissy ?', 'Le RER B, c\'est fiable ?'], a: ['RER B jusqu\'à Gare du Nord ou Châtelet, environ trois quarts d\'heure.', 'En général oui, mais il y a parfois des travaux. Vérifie avant.', 'À plusieurs avec des valises, le taxi au forfait peut valoir le coup.'], f: ['On prendra le RER, c\'est plus simple.', 'Taxi, alors : on est quatre.'] },
  { q: ['Ça fait longtemps que tu n\'es pas rentré en France ?', 'Ta famille t\'attend à Paris ?'], a: ['{years} ans. {who} m\'a promis une blanquette.', 'Oui, {who} vient me chercher à l\'aéroport.'], f: ['Et du bon pain, enfin !', 'Les retrouvailles vont être fortes.'] },
  { q: ['Il fait quel temps à Paris ?', 'Tu as regardé la météo à l\'arrivée ?'], a: ['Il paraît qu\'à Paris {meteo}.', 'Gris, sans doute. C\'est Paris en hiver.'], f: ['On prendra le parapluie.', 'Peu importe, j\'adore Paris sous la pluie.'] },
  { q: ['Tu as prévu d\'aller à Versailles ?', 'Une journée hors de Paris, tu conseilles quoi ?'], a: ['Versailles, en arrivant à l\'ouverture. Les jardins valent le détour.', 'Giverny si tu aimes Monet, Versailles sinon.'], f: ['Je réserve le château avant de partir.', 'Bonne idée, on ira en train.'] },
  { q: ['Dans le métro, il faut faire attention à quoi ?', 'Paris, c\'est sûr pour les touristes ?'], a: ['Garde ton sac devant toi aux heures de pointe et près des monuments.', 'Comme dans toutes les grandes villes : téléphone dans la poche, pas sur la table.'], f: ['Merci du conseil.', 'Je ferai attention.'] },
  { q: ['On fait une croisière sur la Seine ?', 'Le soir, qu\'est-ce qu\'on fait à Paris ?'], a: ['Le bateau de nuit, avec la tour Eiffel qui scintille à chaque heure.', 'Un dîner dans un bistrot, puis une balade sur les quais.'], f: ['Romantique !', 'On garde ça pour le dernier soir.'] },
  { q: ['Qu\'est-ce que tu manges en premier à Paris ?', 'Tu as une adresse pour bien manger ?'], a: ['Un croissant chaud et un café en terrasse.', 'Un petit bistrot à {town}, le plat du jour est toujours bon.'], f: ['Je note !', 'Avec un fromage, évidemment.'] },
  { q: ['Tu vas voir les marchés de Noël ?', 'Paris en décembre, c\'est comment ?'], a: ['Les vitrines des grands magasins boulevard Haussmann, c\'est magique.', 'Froid, mais les illuminations valent le coup.'], f: ['Je prendrai des photos.', 'J\'ai hâte.'] } ],
 vol: [
  { q: ['Vous voulez le hublot ? Moi je préfère le couloir.', 'On échange de place, si vous voulez être près du hublot ?'], a: ['Volontiers, merci ! J\'aime regarder le décollage.', 'Gardez-le, je me lève souvent pendant les longs vols.'], f: ['Avec plaisir.', 'Comme vous voulez.'] },
  { q: ['Combien de temps de vol jusqu\'à {dest} ?', 'On arrive à quelle heure ?'], a: ['Environ {dur}, d\'après le commandant.', 'Un peu plus de {dur}, si les vents sont avec nous.'], f: ['Je vais essayer de dormir un peu.', 'Un film, un repas, et on y sera.'] },
  { q: ['Vous avez peur en avion ?', 'Je déteste les turbulences.'], a: ['Un peu au décollage. Après, ça va.', 'Les turbulences, c\'est comme une route avec des bosses. L\'avion est fait pour ça.'], f: ['Je garde ma ceinture attachée, au cas où.', 'Merci, ça me rassure.'] },
  { q: ['Il reste de la place dans le coffre au-dessus ?', 'Vous pouvez m\'aider pour ma valise ?'], a: ['Oui, en poussant un peu mon sac, ça rentre.', 'Bien sûr, donnez, je la soulève.'], f: ['Merci beaucoup !', 'C\'est gentil.'] },
  { q: ['Vous connaissez le menu ?', 'J\'ai faim, on mange quand ?'], a: ['Après le décollage, une fois en croisière.', 'Poulet ou pâtes, comme d\'habitude !'], f: ['Je prendrai les pâtes.', 'Et un café, surtout.'] },
  { q: ['Vous dormez dans l\'avion, vous ?', 'Comment vous faites pour le décalage horaire ?'], a: ['Je me cale tout de suite sur l\'heure d\'arrivée.', 'Bouchons d\'oreilles, masque, et beaucoup d\'eau.'], f: ['Je vais essayer.', 'Bonne idée, l\'eau.'] },
  { q: ['Vous avez vu un bon film ?', 'Il y a quoi comme films à bord ?'], a: ['Il y a des nouveautés, et des documentaires sur les voyages.', 'Je regarde plutôt la carte du vol, j\'aime voir où on passe.'], f: ['Moi aussi, la carte me fascine.', 'Je vais regarder ça.'] },
  { q: ['Vous avez une correspondance ?', 'Vous continuez après {dest} ?'], a: ['Non, c\'est ma destination finale.', 'Oui, une heure de correspondance, j\'espère qu\'on sera à l\'heure.'], f: ['Le commandant a dit qu\'on partait à l\'heure.', 'Bonne chance !'] },
  { q: ['Le bébé derrière va pleurer tout le vol, vous croyez ?', 'Vous voyagez souvent avec des enfants ?'], a: ['Au décollage, ça bouche les oreilles. Après, ils dorment.', 'Mes enfants, c\'est le biberon au décollage et à l\'atterrissage.'], f: ['Pauvres parents, c\'est pas facile.', 'Bon conseil.'] },
  { q: ['Vous regardez par le hublot au décollage ?', 'On voit quoi pendant le vol ?'], a: ['Toujours ! La ville vue d\'en haut, c\'est magnifique.', 'Par beau temps, les montagnes et la côte.'], f: ['On échangera à la descente.', 'Je mettrai l\'appareil photo prêt.'] } ] };
var PILOT = [
  { q: ['Météo à {dest} : {metar}.', 'Tu as le dernier METAR de {dest} ?'], a: ['Bien reçu. Donc {meteo} à l\'arrivée.', 'Rien de méchant. On garde le dégagement prévu.'], f: ['On en reparle avant la descente.', 'Je mets à jour le briefing d\'arrivée.'] },
  { q: ['Carburant conforme au plan de vol ?', 'On a combien de carburant au bloc ?'], a: ['Oui, réserves comprises, pour {dur} de vol.', 'Conforme. On a même un peu de marge pour l\'attente à l\'arrivée.'], f: ['Parfait, je signe le devis.', 'Je le note sur le plan de vol.'] },
  { q: ['Ça fait longtemps que tu n\'as pas posé à {dest} ?', 'Tu connais bien {dest} ?'], a: ['{years} mois. Attention au vent de travers en finale, il est souvent fort.', 'Pas mal, oui. La circulation au sol est un peu compliquée, je te guide.'], f: ['Merci, je relirai la carte de l\'aéroport.', 'On fera un briefing roulage détaillé.'] },
  { q: ['Tu prends les commandes à l\'aller ?', 'Qui est pilote aux commandes sur ce vol ?'], a: ['Avec plaisir. Tu fais la radio ?', 'Toi à l\'aller, moi au retour, comme d\'habitude.'], f: ['Ça marche.', 'Entendu.'] },
  { q: ['Les NOTAM, rien de particulier ?', 'Tu as vu les NOTAM du départ ?'], a: ['Un taxiway fermé pour travaux, on roulera par l\'autre.', 'Rien qui nous gêne. Juste une grue près de la piste.'], f: ['Je l\'ajoute au briefing.', 'Parfait.'] },
  { q: ['Combien de passagers ce soir ?', 'Le chargement est terminé ?'], a: ['Presque complet. Le chef de cabine fait le comptage.', 'Les bagages sont en soute, on attend le devis final.'], f: ['On sera à l\'heure, alors.', 'Je prépare la mise en route.'] } ];
var BRIDGE = [
  { q: ['Tu as ta carte d\'embarquement ?', 'C\'est quelle rangée, déjà ?'], a: ['Oui, sur mon téléphone. Rangée {row}.', 'Rangée {row}, côté hublot.'], f: ['Super, on est presque à côté.', 'Moi je suis un peu plus loin.'] },
  { q: ['Regarde, on voit l\'avion par la vitre !', 'Il est énorme, cet avion.'], a: ['On part vraiment pour {dest} !', 'J\'ai hâte d\'être assis.'], f: ['Une photo avant d\'entrer ?', 'Allez, on avance.'] },
  { q: ['Pourvu qu\'il reste de la place pour ma valise.', 'On a bien fait d\'arriver tôt.'], a: ['On est dans les premiers, ça devrait aller.', 'Sinon l\'équipage la mettra en soute.'], f: ['Croisons les doigts.', 'Tant mieux.'] } ];
function fill(s, I, sd){ var d = I.dest, T = TOWN[d] || TOWN.paris; return String(s).replace(/\{years\}/g, String(2 + Math.floor(sd() * 12))).replace(/\{who\}/g, function(){ var w = WHO[Math.floor(sd() * WHO.length)]; return w; }).replace(/\{town\}/g, T[Math.floor(sd() * T.length)])
  .replace(/\{dest\}/g, I.destN).replace(/\{dur\}/g, I.dur).replace(/\{meteo\}/g, meteoPhrase(I)).replace(/\{row\}/g, String(3 + Math.floor(sd() * 30))).replace(/\{metar\}/g, I.met && I.met.raw ? I.met.raw.replace(/^METAR\s+/, '').split(' ').slice(2, 6).join(' ') : 'pas de METAR')
  .replace(/^(.)/, function(c){ return c.toUpperCase(); }).replace(/([.!?]\s+)([a-zàâçéèêëîïôûùüÿœ])/g, function(m, p, c){ return p + c.toUpperCase(); }); }
var USED = []; try { USED = JSON.parse(localStorage.getItem('ps-conv-used') || '[]'); } catch (e) {}
function used(t){ return USED.indexOf(t) >= 0; } function mark(t){ USED.push(t); if (USED.length > 400) USED = USED.slice(-400); try { localStorage.setItem('ps-conv-used', JSON.stringify(USED)); } catch (e) {} }
function freshPick(arr, key){ var c = arr.filter(function(x){ return !used(key + '|' + x); }); if (!c.length) { USED = USED.filter(function(u){ return u.indexOf(key + '|') !== 0; }); c = arr; } var x = c[Math.floor(Math.random() * c.length)]; mark(key + '|' + x); return x; }
function talk(kind, I){ var dz = (TOPIC[I.dest] || []).concat(I.dep && I.dep !== I.dest && TOPIC[I.dep] && Math.random() < 0.3 ? TOPIC[I.dep] : []), lieu = dz.length && Math.random() < 0.7;   /* 7 fois sur 10 : la destination */
  var pool = kind === 'pil' ? PILOT : kind === 'bridge' ? BRIDGE : lieu ? dz : TOPIC.vol;
  var tk = kind + '|' + I.dest + (kind === 'pax' ? (lieu ? '|l' : '|v') : ''), ti = freshPick(pool.map(function(_, i){ return i; }), 't|' + tk), tp = pool[ti], r = Math.random, L = [[0, fill(freshPick(tp.q, 'q|' + tk + ti), I, r)], [1, fill(freshPick(tp.a, 'a|' + tk + ti), I, r)]];
  if (tp.f && r() < 0.8) L.push([0, fill(freshPick(tp.f, 'f|' + tk + ti), I, r)]); CV.topic = tk + '#' + ti; return L; }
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
function scene(){ var v = typeof view !== 'undefined' ? view : '', I = info(), Dg = D(I), crewF = {};
  try { crewF = (window.__PS_CREW__ && __PS_CREW__()) || {}; } catch (e) {}
  var cdb = { role: 'cap', n: crewF.cdb || 'Commandant', sex: sexOf(crewF.cdb || ''), lab: 'Commandant ' + (crewF.cdb || ''), vol: 1 }, opl = { role: 'fo', n: crewF.opl || 'Copilote', sex: sexOf(crewF.opl || ''), lab: 'Copilote ' + (crewF.opl || ''), vol: 1 };
  if (window.__PS_INT__ && __PS_INT__.on) return { where: 'Aérogare · voyageurs', pair: [{ n: 'Voyageuse A', sex: 'f', lab: 'Une voyageuse', vol: 0.7 }, { n: 'Voyageur B', sex: 'm', lab: 'Un voyageur', vol: 0.7 }], lines: talk(Math.random() < 0.5 ? 'bridge' : 'pax', I) };
  if (I.ac === 'rafale') return v === 'ck' || v === 'ext' ? { where: 'Radio · Rafale', pair: [{ role: 'cap', n: cdb.n, sex: cdb.sex, lab: 'Pilote', vol: 0.9 }, { n: 'Contrôle', sex: 'm', lab: 'Contrôle', vol: 0.8 }], lines: pickA(Dg.raf) } : null;
  if (v === 'cab') { var CB = window.__PS_CAB2__, BD = window.__PS_BOARDING__; if (!CB || !CB.list || !CB.seats) return null; var g = CB.seats.g, cp = g.worldToLocal(camera.position.clone());
    var L = CB.list.filter(function(p){ var ar = CB.art && CB.art[p.id]; return !(BD && BD.hidden && BD.hidden(p.id)) && !(ar && (ar.obj.userData.sleep || ar.brace)); /* une personne endormie n'est pas engagée dans une conversation */ }).map(function(p){ return { p: p, d: Math.hypot(p.s.x - cp.x, p.s.z - cp.z) }; }).sort(function(a, b){ return a.d - b.d; });
    var a = L[0], b = L.filter(function(x){ return x !== a && a && Math.abs(x.p.s.z - a.p.s.z) < 1.2; })[0] || L[1]; if (!a || !b || a.d > 12) return null;
    var vol = Math.max(0.15, Math.min(1, 1.15 - a.d / 10));
    return { where: 'Cabine · rang ' + (String(a.p.id).replace(/\D+$/, '') || '?'), pair: [a.p, b.p].map(function(p){ var s = sexOf(p.n); return { id: p.id, n: p.n, sex: s, lab: first(p.n) + ' (' + p.id + ')', vol: vol }; }), lines: talk('pax', I) }; }
  var BR = window.__PS_BRIDGE__, W = BR && BR.B && BR.B.walkers || [], vis = W.filter(function(w){ return w.g && w.g.visible; });
  if ((v === 'emb' || v === 'ext' || v === 'walk' || v === 'sol') && vis.length >= 2) { var i = Math.floor(Math.random() * (vis.length - 1)), w1 = vis[i], w2 = vis[i + 1], cr = w1.crew && w2.crew;
    return { where: cr ? 'Passerelle · équipage' : 'Passerelle', pair: [w1, w2].map(function(w){ var n = w.p.n || ''; return { w: w, n: n, sex: w.crew ? (w.p.f ? 'f' : 'm') : sexOf(n), lab: w.crew ? (w.p.s || 'Équipage') : first(n), vol: 0.85 }; }), lines: cr ? pickA(Dg.crew) : talk('bridge', I) }; }
  if (v === 'ck') { if (I.ac === 'c172') return { where: 'Cessna 172 · instruction', pair: [{ role: 'cap', n: cdb.n, sex: cdb.sex, lab: 'Instructeur', vol: 0.9 }, { role: 'fo', n: opl.n, sex: opl.sex, lab: 'Élève', vol: 0.9 }], lines: pickA(Dg.ga) };
    if (A && A.kind === 'rw') return { where: 'Hélicoptère', pair: [{ role: 'cap', n: cdb.n, sex: cdb.sex, lab: 'Pilote', vol: 0.9 }, { n: 'Passagère Emma', sex: 'f', lab: 'Passagère', vol: 0.8 }], lines: pickA(Dg.heli) };
    if (S && S.onGround && S.V < 15) return { where: 'Poste de pilotage', pair: [cdb, opl], lines: Math.random() < 0.25 ? pickA(Dg.pil) : talk('pil', I) }; }
  return null; }

/* ---------- déroulement : une conversation, puis un silence de 12 à 30 s ---------- */
function audible(){ try { return !(window.SND && SND.muted); } catch (e) { return true; } }
function busy(){ return !!window.__PS_NAR_BUSY__ || !!window.__PS_RADIO_BUSY__ || (window.speechSynthesis && speechSynthesis.speaking && !CV.busy); }
/* 19/12/2026 : chaque dialogue est un événement (CV.cur) avec identifiant, participants, réplique et état de parole, lu par dialogue.ts ; CV.stop l'annule proprement */
var TOK = 0; function ev(k){ try { (CV.events = CV.events || []).push({ k: k, id: CV.cur && CV.cur.id, t: Math.round(performance.now()) }); if (CV.events.length > 40) CV.events.shift(); } catch (e) {} }
CV.stop = function(why){ if (!CV.cur && !CV.busy) return; TOK++; clearTimeout(CV.guard); ev('annule:' + (why || '')); if (CV.utt) { try { speechSynthesis.cancel(); } catch (e) {} CV.utt = null; } CV.cur = null; CV.busy = false; hide(); };
function say(sp, txt, where, done){ show(where, sp, txt); var fin = false, tk = TOK; function end(){ if (fin || tk !== TOK) return; fin = true; CV.utt = null; if (CV.cur) CV.cur.sp = -1; CV.wait = setTimeout(function(){ if (tk === TOK) done(); }, 450 + Math.random() * 500); }
  var guard = CV.guard = setTimeout(end, Math.max(2200, txt.length * 75 + 800));
  try { if (!window.speechSynthesis || !audible()) return; var u = new SpeechSynthesisUtterance(txt), V = voiceFor(sp); u.lang = 'fr-FR'; if (V.v) u.voice = V.v; u.pitch = V.pitch; u.rate = V.rate; u.volume = Math.max(0, Math.min(1, sp.vol == null ? 1 : sp.vol));
    u.onend = function(){ clearTimeout(guard); end(); }; u.onerror = function(){ clearTimeout(guard); if (tk !== TOK) return; CV.guard = setTimeout(end, Math.max(1200, txt.length * 50)); }; CV.utt = u; speechSynthesis.speak(u); } catch (e) {} }
function run(sc){ if (CV.cur) CV.stop('remplacée'); var tk = ++TOK; CV.busy = true; CV.n++; CV.cur = { id: 'conv-' + CV.n, pair: sc.pair, where: sc.where, sp: -1, text: '', turn: '' }; ev('début'); CV.last = { where: sc.where, who: sc.pair.map(function(p){ return p.lab + ' [' + p.sex + ']'; }), lines: sc.lines.map(function(l){ return l[1]; }) }; var i = 0;
  var waitT = 0; (function nx(){ if (tk !== TOK) return; if (!CV.on || i >= sc.lines.length) { ev('fin'); CV.cur = null; CV.busy = false; hide(); return; } if (window.__PS_NAR_BUSY__ && waitT < 30) { waitT++; setTimeout(nx, 1000); return; }   /* l'instructeur parle : on attend qu'il ait fini */
    var l = sc.lines[i++]; CV.cur.sp = sc.pair[l[0]] ? l[0] : 0; CV.cur.text = l[1]; CV.cur.turn = CV.cur.id + '/' + i; ev('parole:' + CV.cur.sp); say(sc.pair[l[0]] || sc.pair[0], l[1], sc.where, nx); })(); }
var nextT = performance.now() + 6000;
setInterval(function(){ try { if (!CV.on || CV.busy || performance.now() < nextT || busy()) return; if (typeof MI === 'undefined' || !MI || (document.getElementById('menu') && !document.getElementById('menu').hidden)) return;
  var sc = scene(); nextT = performance.now() + 12000 + Math.random() * 18000; if (sc && sc.lines) run(sc); } catch (e) { CV.err = String(e && e.message || e); } }, 1000);
CV.scene = scene; CV.talk = talk; CV.TOPIC = TOPIC; CV.run = run; CV.info = info; CV.dialogs = function(){ return D(info()); }; CV.voiceFor = voiceFor;
function setOn(on){ CV.on = on; try { localStorage.setItem('ps-conv', on ? '1' : '0'); } catch (e) {} if (!on) { if (CV.stop) CV.stop('coupée'); hide(); } var b = $('b-conv'); if (b) { b.textContent = on ? '💬 Conversations' : '🔇 Conversations'; b.classList.toggle('on', on); } }
CV.set = setOn;
setInterval(function(){ if ($('b-conv')) return; var ref = $('b-carnet') || $('b-docs'); if (!ref) return; var b = document.createElement('button'); b.type = 'button'; b.id = 'b-conv'; b.title = 'Conversations d\'ambiance (voix de femmes et d\'hommes) : couper / remettre'; b.onclick = function(){ setOn(!CV.on); }; ref.parentNode.insertBefore(b, ref.nextSibling); setOn(CV.on); }, 1000);
})();`;
