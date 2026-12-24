/**
 * PROGRESSION ET NOTES (19/12/2026). Enregistrées d'abord sur l'appareil (jamais perdues hors ligne), puis sur le compte
 * quand un utilisateur est connecté et que l'API répond : /api/v1/progress et /api/v1/notes (backend/src/Controller/LearningController.php).
 * L'état affiché est toujours l'état réel : « appareil », « compte », « en cours » ou « erreur ».
 * Les données locales sont rangées par compte : deux élèves sur le même ordinateur ne voient pas les notes l'un de l'autre.
 */
import { useEffect, useState } from 'react';
import { apiAvailable, auth } from '../../auth';

export interface Note { id: string; course: string; chapter: string; concept?: string | null; anchor?: string | null; text: string; createdAt: string; updatedAt: string; version: number; dirty?: boolean; deleted?: boolean }
/** Statut d'une notion : choisi par l'élève, sauf « demontree », posé seulement par des exercices réussis sans aide. */
export const STATUTS = ['non', 'etudiee', 'revoir', 'encours', 'comprise', 'demontree'] as const;
export type Statut = (typeof STATUTS)[number];
export interface Erreur { q: string; r: string; ok: string; at: string }
/** Clé : identifiant de chapitre (« m04 »), de notion (« n:rosee ») ou d'exercice (« x:travers »). */
export interface Prog { chapter: string; read?: boolean; fav?: boolean; tries?: number; best?: number; total?: number; status?: Statut; errors?: Erreur[]; at: string; dirty?: boolean }
export type Sync = 'local' | 'compte' | 'encours' | 'erreur';
interface Etat { notes: Record<string, Note>; prog: Record<string, Prog>; last?: string; seen?: boolean }

const vide = (): Etat => ({ notes: {}, prog: {} });
let qui = 'invite', E: Etat = vide(), sync: Sync = 'local', online = false, timer = 0, courant: Promise<void> | null = null;
const subs = new Set<() => void>();
const cle = () => 'cs-cours-pro:' + qui;
const lire = (): Etat => { try { return { ...vide(), ...(JSON.parse(localStorage.getItem(cle()) || '{}') as Etat) }; } catch { return vide(); } };
const dire = () => subs.forEach((f) => f());
const now = () => new Date().toISOString();
function uuid(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function garder() {
  try { localStorage.setItem(cle(), JSON.stringify(E)); sync = online ? 'encours' : 'local'; } catch { sync = 'erreur'; dire(); return; }
  dire();
  if (online) { clearTimeout(timer); timer = window.setTimeout(() => void pousser(), 700); }
}
async function api(path: string, method = 'GET', body?: unknown): Promise<{ s: number; d: any }> {
  const r = await fetch('api/v1/' + path, { method, credentials: 'same-origin', headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let d: any = null; try { d = await r.json(); } catch { /* 204 */ }
  return { s: r.status, d };
}
const recu = (n: any): Note => ({ id: n.id, course: n.course, chapter: n.chapter, concept: n.concept, anchor: n.anchor, text: n.text, createdAt: n.createdAt, updatedAt: n.updatedAt, version: n.version });

/** Envoie ce qui n'est pas encore sur le compte. Une note modifiée ailleurs entre-temps n'est jamais écrasée : les deux textes sont gardés. */
async function pousser(): Promise<void> {
  if (courant) { await courant; if (Object.values(E.notes).some((n) => n.dirty) || Object.values(E.prog).some((p) => p.dirty)) return pousser(); return; }
  courant = (async () => {
    try {
      for (const n of Object.values(E.notes).filter((x) => x.dirty)) {
        const envoye = n.text, r = n.deleted ? await api('notes/' + n.id, 'DELETE') : await api('notes/' + n.id, 'PUT', { course: n.course, chapter: n.chapter, concept: n.concept ?? null, anchor: n.anchor ?? null, text: n.text, version: n.version });
        if (n.deleted && (r.s === 204 || r.s === 404)) { delete E.notes[n.id]; continue; }
        if (r.s === 409 && r.d?.note) { const copie = uuid(); E.notes[copie] = { ...n, id: copie, version: 0, dirty: true }; E.notes[n.id] = recu(r.d.note); continue; }
        if (r.s !== 200 && r.s !== 201) throw new Error('note ' + r.s);
        const ici = E.notes[n.id];
        if (ici) { ici.version = r.d.version; if (ici.text === envoye) { ici.dirty = false; ici.updatedAt = r.d.updatedAt; } }
      }
      for (const p of Object.values(E.prog).filter((x) => x.dirty)) {
        const at = p.at, r = await api('progress/' + p.chapter, 'PUT', { read: !!p.read, favorite: !!p.fav, attempts: p.tries ?? 0, best: p.best ?? 0, total: p.total ?? 0, status: p.status ?? null, errors: p.errors ?? [], lastReadAt: p.at });
        if (r.s !== 200 && r.s !== 201) throw new Error('progression ' + r.s);
        if (p.at === at) p.dirty = false;
      }
      localStorage.setItem(cle(), JSON.stringify(E)); sync = 'compte';
    } catch { sync = 'erreur'; }
    dire();
  })();
  try { await courant; } finally { courant = null; }
}
/** Ouvre l'espace du compte connecté et réunit les données du compte et de l'appareil (la plus récente gagne, rien n'est effacé). */
export async function ouvrir() {
  let id = 'invite'; online = false;
  if (await apiAvailable()) { const m = await auth.me(); if (m.ok && m.data.email) { id = m.data.email; online = true; } }
  if (id !== qui) { qui = id; E = lire(); }
  dire();
  if (!online) { sync = 'local'; dire(); return; }
  sync = 'encours'; dire();
  try {
    const [n, p] = await Promise.all([api('notes'), api('progress')]);
    if (n.s !== 200 || p.s !== 200) throw new Error('lecture');
    for (const x of n.d.items) { const ici = E.notes[x.id]; if (!ici || !ici.dirty) E.notes[x.id] = recu(x); }
    const ids = new Set(n.d.items.map((x: any) => x.id));
    for (const k of Object.keys(E.notes)) if (!ids.has(k) && !E.notes[k].dirty) delete E.notes[k];   // supprimée depuis un autre appareil
    for (const x of p.d.items) { const ici = E.prog[x.chapter]; if (!ici || (!ici.dirty && x.lastReadAt >= ici.at)) E.prog[x.chapter] = { chapter: x.chapter, read: x.read, fav: x.favorite, tries: x.attempts, best: x.best, total: x.total, status: x.status ?? undefined, errors: x.errors ?? [], at: x.lastReadAt }; }
    const d = Object.values(E.prog).filter((x) => !x.chapter.includes(':')).sort((a, b) => b.at.localeCompare(a.at))[0]; if (d) { E.last = d.chapter; E.seen = true; }
    await pousser();
  } catch { sync = 'erreur'; dire(); }
}
E = lire();
void ouvrir();
addEventListener('online', () => void ouvrir());

export const etat = {
  get sync() { return sync; },
  get online() { return online; },
  notes: (f?: { chapter?: string; course?: string }) => Object.values(E.notes).filter((n) => !n.deleted && (!f?.chapter || n.chapter === f.chapter) && (!f?.course || n.course === f.course)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  prog: (ch: string): Prog | undefined => E.prog[ch],
  last: () => E.last,
  seen: () => !!E.seen,
  voir() { E.seen = true; garder(); },
  ajouter(n: { course: string; chapter: string; concept?: string; anchor?: string; text?: string }): string {
    const id = uuid(), d = now(); E.notes[id] = { id, course: n.course, chapter: n.chapter, concept: n.concept ?? null, anchor: n.anchor ?? null, text: n.text ?? '', createdAt: d, updatedAt: d, version: 0, dirty: !!n.text }; garder(); return id;
  },
  ecrire(id: string, text: string) { const n = E.notes[id]; if (!n || n.text === text) return; n.text = text.slice(0, 10000); n.updatedAt = now(); n.dirty = true; garder(); },
  supprimer(id: string) { const n = E.notes[id]; if (!n) return; if (!n.version) delete E.notes[id]; else { n.deleted = true; n.dirty = true; } garder(); },
  ouvrirChapitre(ch: string) { const p = E.prog[ch] ?? { chapter: ch, at: '' }; p.at = now(); p.dirty = true; E.prog[ch] = p; E.last = ch; E.seen = true; garder(); },
  marquer(ch: string, v: Partial<Prog>) { E.prog[ch] = { ...(E.prog[ch] ?? { chapter: ch }), ...v, chapter: ch, at: now(), dirty: true }; garder(); },
  essai(ch: string, ok: number, total: number, errors: Erreur[] = []) { const p = E.prog[ch]; etat.marquer(ch, { tries: (p?.tries ?? 0) + 1, best: Math.max(ok, p?.best ?? 0), total, errors: [...errors, ...(p?.errors ?? [])].slice(0, 20) }); },
  /** Exercice sans aide : `best` compte les réussites de suite ; à 3, les notions liées deviennent « application démontrée ». */
  exercice(id: string, ok: boolean, notions: string[], e?: Erreur) {
    const k = 'x:' + id, p = E.prog[k], suite = ok ? (p?.best ?? 0) + 1 : 0;
    etat.marquer(k, { tries: (p?.tries ?? 0) + 1, best: suite, total: (p?.total ?? 0) + (ok ? 1 : 0), errors: e ? [e, ...(p?.errors ?? [])].slice(0, 20) : p?.errors });
    for (const n of notions) { const c = E.prog['n:' + n]?.status; if (suite >= 3) etat.statut(n, 'demontree', true); else if (!ok && c !== 'revoir') etat.statut(n, 'revoir', true); }
  },
  statut(n: string, v: Statut, auto = false) { if (v === 'demontree' && !auto) return; etat.marquer('n:' + n, { status: v }); },
  statutDe: (n: string): Statut => E.prog['n:' + n]?.status ?? 'non',
  /** Remise à zéro (auteur, 24/12/2026 16:13) : lecture, chapitres lus, exercices et statuts effacés sur cet appareil ;
   *  « Reprendre ma lecture » disparaît. Les notes et favoris écrits par l'élève sont gardés (ce sont ses textes). */
  remiseAZero() {
    /* chaque entrée connue est remise à zéro et marquée à envoyer : le compte en ligne reçoit aussi la remise à zéro ; le favori reste */
    const d = now(); for (const k of Object.keys(E.prog)) { const f = !!E.prog[k].fav; E.prog[k] = { chapter: k, fav: f, read: false, tries: 0, best: 0, total: 0, errors: [], at: d, dirty: true }; }
    delete E.last; E.seen = true; garder();
  },
};
/** Redessine le composant à chaque changement de note ou de progression. */
export function useEtat() { const [, s] = useState(0); useEffect(() => { const f = () => s((x) => x + 1); subs.add(f); return () => void subs.delete(f); }, []); return etat; }
