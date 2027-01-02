// LIENS AUTORISÉS (audit CodeQL, PR 5, 27/12/2026). Module sans dépendance : utilisable par les données, les pages et les tests.
/** Vrai pour une page du site (« #/… »), une ancre, un fichier du site, une adresse https, http (sources anciennes) ou un e-mail.
 *  Faux pour javascript:, data:, vbscript:, blob:, file:, « //hôte » et tout protocole inconnu, même masqué par des espaces ou des caractères invisibles. */
export function lienPermis(u: unknown): u is string {
  if (typeof u !== 'string' || !u || u.length > 4000) return false;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\u00a0\u200b-\u200f\u2028-\u202f\ufeff]/.test(u) || /^\s|\\/.test(u)) return false;
  if (u[0] === '#') return true;
  if (u.startsWith('//')) return false;
  const p = /^([a-z][a-z0-9+.-]*):/i.exec(u);
  if (!p) return true;                                  // relatif : fichier du site
  return /^(https?|mailto)$/i.test(p[1]);
}
/** Adresse sûre, ou l'accueil. Pour une adresse qui vient du stockage, du serveur ou d'un paramètre. */
export const lienSur = (u: unknown, sinon = '#/'): string => (lienPermis(u) ? u : sinon);
/** Page du site seulement. */
export const pageSure = (u: unknown, sinon = '#/'): string => (typeof u === 'string' && /^#\/[^\s<>"'`\\]*$/.test(u) ? u : sinon);
/** La valeur de la liste égale à la valeur reçue (jamais la valeur reçue elle-même), ou la valeur par défaut. */
export const parmi = <T extends string>(liste: readonly T[], v: unknown, sinon: T): T => liste.find((x) => x === v) ?? sinon;
