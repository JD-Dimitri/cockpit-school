// Exercices à correction protégée : dialogue avec le serveur (/api/v1/exercices, backend/src/Controller/ExerciseController.php).
// Ni réponse, ni indice, ni correction n'est écrit dans le code du site : tests/wronskien.mjs le vérifie dans les fichiers publiés.
// Fichier autonome de l'auteur (sans serveur) : tools/standalone.py y joint le contenu, et « local » applique la même règle que ParcoursExercice.php.
import { apiAvailable } from '../../auth';

export type Phase = 'ferme' | 'essai' | 'attente' | 'choix' | 'suite' | 'stop' | 'ouverte';
export type Reponse = number | number[] | string;
export interface Vue {
  id: string; phase: Phase; reste: number; prolonge: boolean; ouvrable: boolean; indicePermis: boolean; indiceDans: number | null; reussi: boolean;
  bilan: 'autonome' | 'apres-indice' | 'apres-correction' | 'interrompu' | 'non-maitrise' | 'non-commence';
  tentatives: { r: Reponse; ok: boolean | null; t: number }[]; blocage: string; difficultes: string[]; indice?: string; correction?: string[]; notions?: string[];
}
export type Geste = { geste: 'commencer' | 'prolonger' | 'continuer' | 'correction' | 'indice' } | { geste: 'repondre'; reponse: Reponse } | { geste: 'blocage'; texte: string; difficultes: string[] };
interface Secret { type: 'nombre' | 'choix' | 'texte'; attendu?: number | number[]; tolerance?: number; indice: string; correction: string[]; notions: string[] }
interface Regles { essai: number; prolongation: number; suite: number; indice_apres: number; correction_apres_reussite: boolean; correction_apres_stop: boolean; sans_prolongation: string }
declare global { interface Window { __PT_EXO__?: { regles: Regles; exos: Record<string, Secret> } } }

interface Ligne { debut: number | null; fin: number | null; prolonge: boolean; suite: boolean; ouverte: boolean; reussi: boolean; indice: boolean; apres: boolean; T: Vue['tentatives']; blocage: string; D: string[] }
const CLE = 'cs-exercices-essai', NEUF: Ligne = { debut: null, fin: null, prolonge: false, suite: false, ouverte: false, reussi: false, indice: false, apres: false, T: [], blocage: '', D: [] };
let memoire: Record<string, Ligne> = {};
const lire = () => { try { memoire = JSON.parse(localStorage.getItem(CLE) || '{}') as Record<string, Ligne>; } catch { /* mémoire de la page seulement */ } return memoire; };
const ecrire = () => { try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch { /* idem */ } };

function local(id: string, g?: Geste): Vue {
  const { regles: R, exos } = window.__PT_EXO__!, x = exos[id], e: Ligne = { ...NEUF, ...lire()[id] }, t = Math.floor(Date.now() / 1000);
  const phase = (): Phase => e.ouverte || (e.reussi && R.correction_apres_reussite) ? 'ouverte' : e.debut === null || e.fin === null ? 'ferme' : t < e.fin ? (e.suite ? 'suite' : 'essai') : e.suite ? 'stop' : e.prolonge || R.sans_prolongation === 'choix' ? 'choix' : 'attente';
  const ouvrable = () => { const p = phase(); return p === 'choix' || p === 'ouverte' || (p === 'stop' && R.correction_apres_stop); }, permis = () => e.debut !== null && t >= e.debut + R.indice_apres;
  if (g) {
    const p = phase();
    if (g.geste === 'commencer' && p === 'ferme') { e.debut = t; e.fin = t + R.essai; }
    else if (g.geste === 'prolonger' && (p === 'essai' || p === 'attente' || p === 'choix') && !e.prolonge) { e.prolonge = true; e.fin = Math.max(t, e.fin!) + R.prolongation; }
    else if (g.geste === 'continuer' && p === 'choix') { e.suite = true; e.fin = t + R.suite; }
    else if (g.geste === 'correction' && ouvrable()) e.ouverte = true;
    else if (g.geste === 'indice' && permis()) e.indice = true;
    else if (g.geste === 'blocage') { e.blocage = g.texte; e.D = g.difficultes; }
    else if (g.geste === 'repondre') {
      const r = g.reponse, ok = x.type === 'nombre' ? typeof r === 'number' && Math.abs(r - (x.attendu as number)) <= x.tolerance! : x.type === 'choix' ? JSON.stringify([...(r as number[])].sort((a, b) => a - b)) === JSON.stringify(x.attendu) : null;
      if (ok && !e.reussi) { e.reussi = true; e.apres = e.ouverte; }
      e.T = [...e.T, { r, ok, t }].slice(-60);
    }
    memoire[id] = e; ecrire();
  }
  const p = phase();
  return {
    id, phase: p, reste: Math.max(0, (e.fin ?? 0) - t), prolonge: e.prolonge, ouvrable: ouvrable(), indicePermis: permis(), indiceDans: e.debut === null ? null : Math.max(0, e.debut + R.indice_apres - t), reussi: e.reussi,
    bilan: e.reussi ? (e.apres ? 'apres-correction' : e.indice ? 'apres-indice' : 'autonome') : e.ouverte ? 'non-maitrise' : e.debut !== null || e.T.length ? 'interrompu' : 'non-commence',
    tentatives: e.T, blocage: e.blocage, difficultes: e.D, ...(e.indice ? { indice: x.indice } : {}), ...(p === 'ouverte' ? { correction: x.correction } : {}), ...(p === 'stop' || p === 'ouverte' ? { notions: x.notions } : {}),
  };
}

async function appel<T>(chemin: string, method = 'GET', body?: unknown): Promise<T> {
  if (!(await apiAvailable())) throw new Error('hors-ligne');
  const r = await fetch('api/v1/exercices' + chemin, { method, credentials: 'same-origin', headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 204) return undefined as T;
  const d = await r.json().catch(() => null);
  if (r.status === 409 && d?.phase) return d as T;   // geste trop tôt : on affiche l'état réel du serveur
  if (!r.ok || !d) throw new Error(r.status === 401 ? 'compte' : 'serveur');
  return d as T;
}
export const voir = (id: string): Promise<Vue> => (window.__PT_EXO__ ? Promise.resolve(local(id)) : appel<Vue>('/' + id));
export const agir = (id: string, g: Geste): Promise<Vue> => (window.__PT_EXO__ ? Promise.resolve(local(id, g)) : appel<Vue>('/' + id, 'POST', g));
export async function effacer(id: string): Promise<void> { if (window.__PT_EXO__) { lire(); delete memoire[id]; ecrire(); } else await appel<void>('/' + id, 'DELETE'); dispatchEvent(new CustomEvent('cs-exercice')); }
export const rapport = (ids: string[]): Promise<Vue[]> => (window.__PT_EXO__ ? Promise.resolve(ids.map((i) => local(i)).filter((v) => v.bilan !== 'non-commence' || v.blocage)) : appel<{ items: Vue[] }>('').then((d) => d.items.filter((v) => ids.includes(v.id))));
export const DIFFICULTES: [string, string][] = [['histoire', "L'histoire"], ['concept', "L'idée elle-même"], ['calcul', 'Le calcul'], ['methode', 'Par où commencer'], ['logique', 'Le raisonnement'], ['physique', 'Le sens physique'], ['application', "L'application à l'avion"], ['figure', 'Le graphique'], ['prerequis', 'Une notion vue avant']];
