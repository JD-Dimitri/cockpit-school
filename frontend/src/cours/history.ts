// HISTORY (22/12/2026) : les 86 accidents de la bibliothèque FAA « Transport Airplane Lessons Learned »
// (index consulté le 22/12/2026), classés par année. Données : data/history/faa_lessons_learned.json.
// Faits, leçons et mesures : reformulés en français d'après chaque page FAA [FACTUEL] ; thème : classement
// pédagogique COCKPIT SCHOOL [CALCULÉ]. Aucun nom de victime.
import DATA from '../../../data/history/faa_lessons_learned.json';

export type Evt = {
  id: string; date: string; exploitant: string; vol?: string; lieu: string; aeronef: string; immatriculation: string;
  bilan: string; facteurs: string[]; lecons?: string[]; mesures_adoptees: string[]; recommandations?: string[];
  note?: string; cat: string; theme: Theme; source: { url: string; consulte: string };
};
export type Theme = 'structure' | 'feu' | 'meteo' | 'cfit' | 'collision' | 'humain' | 'moteur' | 'survie';

export const EVTS: Evt[] = (DATA as any).evenements;
export const THEMES: Record<Theme, { n: string; c: string }> = {
  structure: { n: 'Structure et fatigue', c: '#8fa3b8' },
  feu: { n: 'Feu, fumée et matières dangereuses', c: '#e8322a' },
  meteo: { n: 'Météo et givrage', c: '#3fb6e8' },
  cfit: { n: 'Impact sans perte de contrôle (CFIT)', c: '#b07a3c' },
  collision: { n: 'Collisions et pistes', c: '#f0b429' },
  humain: { n: 'Facteurs humains, CRM et automatismes', c: '#9b7be0' },
  moteur: { n: 'Moteurs, hélices et oiseaux', c: '#46c28e' },
  survie: { n: 'Survie et évacuation', c: '#f07ab0' },
};

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const dateFr = (d: string) => { const [a, m, j] = d.split('-'); return `${+j} ${MOIS[+m - 1]} ${a}`; };
export const nomVol = (e: Evt) => (e.vol ? `${e.exploitant} ${e.vol}` : e.exploitant);

/** Synthèse d'un accident, composée à partir des champs vérifiés (aucun fait ajouté). */
export function synthese(e: Evt): string {
  const f = e.facteurs.join(' ; ').replace(/\s+$/, '');
  return `Le ${dateFr(e.date)}, ${e.aeronef} (${e.immatriculation}) de ${nomVol(e)}, ${e.lieu}. ${f.charAt(0).toUpperCase() + f.slice(1)}${/[.!?]$/.test(f) ? '' : '.'} Bilan : ${e.bilan}.`;
}

export function parAnnee(list: Evt[]) {
  const m = new Map<string, Evt[]>();
  for (const e of list) { const a = e.date.slice(0, 4); m.set(a, [...(m.get(a) || []), e]); }
  return [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
}

/** Silhouette vue de dessus d'après le type d'avion (illustration, pas une photographie). */
export type Forme = 'concorde' | 'hydravion' | 'helice' | 'quadri' | 'tri' | 'gros' | 'arriere' | 'jet';
export function forme(av: string): Forme {
  if (/Concorde/.test(av)) return 'concorde';
  if (/Mallard/.test(av)) return 'hydravion';
  if (/Electra|Viscount|Convair|EMB-120|ATR|Fokker 50|F27|DHC-8|Constellation|DC-7|Cessna|Piper|Metroliner/.test(av)) return 'helice';
  if (/747|A380|707|DC-8|720|Comet/.test(av)) return 'quadri';
  if (/DC-10|L-1011|MD-11/.test(av)) return 'tri';
  if (/777|A300|A330|767/.test(av)) return 'gros';
  if (/727|Tu-154|BAC|DC-9|MD-8|CL-600|Fokker 100|F28/.test(av)) return 'arriere';
  return 'jet';
}

/** Fiche de synthèse globale : ce que chaque famille d'accidents a appris à l'aviation (rédaction COCKPIT SCHOOL d'après les fiches). */
export const FICHE: Record<Theme, { lecon: string; mesures: string; pilote: string }> = {
  structure: {
    lecon: 'Du Comet (1953-1954) à Aloha 243 (1988), Japan Airlines 123 (1985) et China Airlines 611 (2002) : une structure se fatigue, et une réparation mal faite devient le point faible. Une seule pièce critique ne doit pas pouvoir tout faire perdre (Alaska 261, American 191, El Al 1862).',
    mesures: 'Essais de fatigue représentatifs, principe de tolérance aux dommages, programmes pour avions vieillissants, inspections imposées par consignes de navigabilité (AD) après chaque cas.',
    pilote: 'Signaler toute anomalie récurrente (fuite, bruit, vibration) : c\'est parfois le symptôme d\'un dommage caché.',
  },
  feu: {
    lecon: 'Un feu en vol laisse très peu de temps : Saudia 163, Air Canada 797, South African 295, ValuJet 592, Swissair 111, UPS 6. Les soutes, le câblage, les isolants, les réservoirs (Pan Am 214, TWA 800) et les batteries au lithium sont les zones à risque.',
    mesures: 'Suppression des soutes de classe D, détection en une minute, détecteurs de fumée dans les toilettes, isolants moins inflammables (25.856), réduction de l\'inflammabilité des réservoirs, règles sur les matières dangereuses.',
    pilote: 'Fumée ou feu : se préparer à atterrir au plus vite, sans attendre une certitude.',
  },
  meteo: {
    lecon: 'Microrafales (Eastern 66, Delta 191), grêle (Southern 242, TACA 110), orages, givrage des ailes (Air Florida 90, Air Ontario 1363, SAS 751) ou en vol (Comair 3272, American Eagle 4184, Colgan 3407), et même glace dans le carburant (British Airways 38).',
    mesures: 'Détecteurs de cisaillement de vent et entraînement (121.358, 121.424), règles de dégivrage au sol, nouvelles enveloppes de givrage pour la certification, détecteurs de givre.',
    pilote: 'Éviter ce qu\'on ne peut pas gérer ; ne pas décider sur la réussite de l\'avion précédent ; activer l\'antigivrage tôt.',
  },
  cfit: {
    lecon: 'Un avion en état de vol heurte le relief sans que l\'équipage le sache : TWA 514 (1974), American 965 (1995), Korean 801 (1997). Communication ambiguë, briefing incomplet et perte de conscience de la situation en sont la cause.',
    mesures: 'Avertisseur de proximité du sol (GPWS), puis système d\'avertissement et d\'alarme d\'impact (TAWS) rendu obligatoire ; cartes et procédures d\'approche plus claires.',
    pilote: 'Altitude minimale toujours connue ; alarme de relief = remise des gaz immédiate, sans discussion.',
  },
  collision: {
    lecon: 'Grand Canyon (1956), New York (1960), San Diego (1978), Cerritos (1986), Tenerife (1977), Los Angeles (1991), Überlingen (2002), Lexington (2006) : « voir et éviter » ne suffit pas, et une clairance mal comprise peut tuer.',
    mesures: 'Contrôle radar et espaces contrôlés, transpondeur, TCAS puis règle « suivre l\'avis de résolution », phraséologie normalisée, marquages et clairances de traversée de piste.',
    pilote: 'Avis TCAS : le suivre, même contre l\'ordre du contrôle. Doute sur une clairance : demander.',
  },
  humain: {
    lecon: 'Eastern 401 (1972), United 173 (1978), Northwest 255 (1987), Avianca 052 (1990), Air Inter 148 (1992), China Airlines 140 (1994), Helios 522 (2005) : focalisation, check-list oubliée, mode d\'automatisme mal compris, communication insuffisante.',
    mesures: 'Gestion des ressources de l\'équipage (CRM) obligatoire, alarmes plus claires, formation aux automatismes, cockpit stérile, procédures de chargement vérifiées.',
    pilote: 'Un pilote pilote toujours ; annoncer ce que l\'on voit ; toujours savoir dans quel mode est l\'automatisme.',
  },
  moteur: {
    lecon: 'Oiseaux (Eastern 375, US Airways 1549), disques et soufflantes (United 232, Delta 1288, Qantas 32), hélices (Lake Central 527, ASA 2311, ASA 529), inverseurs déployés en vol (Lauda 004, TAM 402), mauvais moteur arrêté (British Midland 92).',
    mesures: 'Normes d\'ingestion d\'oiseaux (33.76, 33.77), contrôle renforcé des pièces tournantes (33.70), nouvelles exigences sur les inverseurs et les hélices, alerte de bas niveau carburant.',
    pilote: 'Identifier le moteur en panne avant toute action ; vérifier les paramètres avant d\'arrêter un moteur.',
  },
  survie: {
    lecon: 'United 227 (1965), Continental 603 (1978), British Airtours 28M (1985) : beaucoup de victimes meurent après l\'impact, par le feu et la fumée, si l\'évacuation est trop lente.',
    mesures: 'Personnel de cabine aux issues, toboggans résistants à la chaleur, matériaux de cabine moins inflammables, éclairage au plancher, sièges plus résistants.',
    pilote: 'Évacuer vite et franchement dès que le feu menace ; arrêter les moteurs côté issues.',
  },
};
