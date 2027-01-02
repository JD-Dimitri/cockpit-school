// Toutes les sources du projet (Récupéré le 01/01/2027 depuis la version autonome du 31/12/2026.)
import { useMemo, useState } from 'react';
import DONNEES from '../sources.json';

type Source = { u: string; t: string; k: string; o?: number | boolean; e: string[] };
const S: Source[] = DONNEES.s as unknown as Source[];
const THEMES = DONNEES.th as [string, string][];
const simple = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const hote = (t: string) => {
  try {
    return new URL(t).hostname.replace(/^www\./, '');
  } catch {
    return t;
  }
};

export function Sources({ id: t }: { id?: string }) {
  let [e, a] = useState(''),
    [r, n] = useState(THEMES.some((u) => u[0] === t) ? t : ''),
    [i, o] = useState(false),
    s = useMemo(() => {
      let u = simple(e).split(/\s+/).filter(Boolean);
      return S.filter((c) => (!r || c.k === r) && (!i || c.o) && u.every((p) => simple(c.t + ' ' + c.u + ' ' + c.e.join(' ')).includes(p)));
    }, [e, r, i]),
    l = () => {
      let u = (f: string) => '"' + f.replace(/"/g, '""') + '"',
        c = Object.fromEntries(THEMES),
        p = new Blob(
          [
            '\uFEFF' +
              ['Thème;Titre;Adresse;Officielle;Utilisée dans', ...S.map((f) => [c[f.k], f.t, f.u, f.o ? 'oui' : 'non', f.e.join(', ')].map(u).join(';'))].join(`\r
`),
          ],
          { type: 'text/csv' },
        ),
        d = document.createElement('a');
      ((d.href = URL.createObjectURL(p)), (d.download = 'COCKPIT_SCHOOL_sources.csv'), d.click(), setTimeout(() => URL.revokeObjectURL(d.href), 2e3));
    };
  return (
    <section className="page so">
      <p className="crumb">
        <a href="#/cours">Cours</a>
        {' › Sources'}
      </p>
      <h1>Sources</h1>
      <p className="lead">Tous les sites et documents en ligne utilisés pour créer COCKPIT SCHOOL, rangés par thème.</p>
      <p>
        {S.length}
        {' sources, dont '}
        {S.filter((u) => u.o).length}
        {' officielles : constructeurs, autorités, organismes publics. Liste à jour du '}
        {DONNEES.maj.split('-').reverse().join('/')}.
      </p>
      <div className="so-f">
        <label>
          Chercher une source
          <input type="search" value={e} onChange={(u) => a(u.target.value)} placeholder="Airbus, Réunion, METAR…" />
        </label>
        <label>
          Thème
          <select value={r} onChange={(u) => n(u.target.value)}>
            <option value="">Tous les thèmes</option>
            {THEMES.map(([u, c]) => (
              <option key={u} value={u}>
                {c}
                {' ('}
                {S.filter((p) => p.k === u).length})
              </option>
            ))}
          </select>
        </label>
        <label className="so-o">
          <input type="checkbox" checked={i} onChange={(u) => o(u.target.checked)} />
          {' Officielles seulement'}
        </label>
        <button type="button" onClick={l}>
          Télécharger la liste (CSV)
        </button>
      </div>
      <p role="status" className="note">
        {s.length ? `${s.length} source${s.length > 1 ? 's' : ''} affichée${s.length > 1 ? 's' : ''}` : 'Aucune source ne correspond. Essaie un autre mot ou un autre thème.'}
      </p>
      {THEMES.map(([u, c]) => {
        let p = s.filter((d) => d.k === u);
        return p.length ? (
          <details key={u} open={!!(r || e || i)} className="so-t">
            <summary>
              <h2>{c}</h2>
              <span>{p.length}</span>
            </summary>
            <ul>
              {p.map((d) => (
                <li key={d.u}>
                  <a href={d.u} target="_blank" rel="noopener noreferrer">
                    {d.t}
                  </a>
                  {d.o ? <b className="so-b">Officielle</b> : null}
                  <small>
                    {hote(d.u)}
                    {' · '}
                    {d.e.join(', ')}
                  </small>
                </li>
              ))}
            </ul>
          </details>
        ) : null;
      })}
      <p className="note">
        {
          'Les documents ne sont pas recopiés dans le projet : seuls les faits en sont tirés. Une page en ligne peut changer ou disparaître. Les auteurs et les licences des photos, des modèles et des logiciels sont sur la page '
        }
        <a href="#/credits">Crédits et licences</a>.
      </p>
    </section>
  );
}
