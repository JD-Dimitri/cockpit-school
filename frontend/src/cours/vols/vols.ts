/** Vols historiques à observer (demande de l'auteur, 27/12/2026 10:15). La liste est vide tant qu'aucun vol n'est terminé : rien n'est annoncé avant d'exister. */
export type Vol = { id: string; avion: string; titre: string };
export const VOLS: Vol[] = [];
