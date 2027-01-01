// Réglementation et compléments (Récupéré le 01/01/2027 depuis la version autonome du 31/12/2026.)
import { useEffect, useState } from 'react';
import { type Notion, COMPLEMENTS, REGLEMENTATION, REVUE, serviceMax } from '../cours/reglement';

const duree = (t: number) => `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}`;
const ETATS: Record<string, string> = { oui: 'Respecté', corrige: 'Corrigé le 29/12/2026', reste: 'Pas encore fait' };

function FicheNotion({ n: t }: { n: Notion }) {
  let [e, a] = useState(false);
  return (
    <article className="rg-n">
      <h3>{t.t}</h3>
      {t.x.map((r) => (
        <p key={r}>{r}</p>
      ))}
      {t.tab && (
        <div className="rg-t">
          <table>
            <thead>
              <tr>
                {t.tab[0].map((r) => (
                  <th key={r}>{r}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.tab[1].map((r) => (
                <tr key={r[0]}>
                  {r.map((n, i) =>
                    i ? (
                      <td key={i}>{n}</td>
                    ) : (
                      <th key={i} scope="row">
                        {n}
                      </th>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="rg-q">
        <p>{t.q}</p>
        {e ? (
          <p className="rg-r" role="status">
            {t.r}
          </p>
        ) : (
          <button type="button" onClick={() => a(true)}>
            Voir la réponse
          </button>
        )}
      </div>
      {t.src && (
        <p className="note">
          {'Source : '}
          {t.src.map(([r, n], i) => (
            <span key={n}>
              {i ? ' ; ' : ''}
              <a href={n} target="_blank" rel="noopener">
                {r}
              </a>
            </span>
          ))}
          .
        </p>
      )}
    </article>
  );
}

function Calcul() {
  let [t, e] = useState('08:00'),
    [a, r] = useState(2),
    n = serviceMax(t, a);
  return (
    <section className="rg-s">
      <h3>Calcule la limite</h3>
      <p>Équipage à deux pilotes, habitué à l'heure locale, sans prolongation.</p>
      <div>
        <label>
          {'Début du service '}
          <input type="time" value={t} onChange={(i) => i.target.value && e(i.target.value)} />
        </label>
        <label>
          {"Nombre d'étapes "}
          <input type="number" min={1} max={8} value={a} onChange={(i) => r(Math.max(1, Math.min(8, +i.target.value || 1)))} />
        </label>
      </div>
      <p className="rg-g" role="status">
        <b>{duree(n)}</b>
        {' de service de vol au maximum'}
      </p>
      <p className="note">Tableau de ORO.FTL.205. Le manuel de la compagnie peut être plus strict.</p>
    </section>
  );
}

export function Reglement({ id: t, comp: e }: { id?: string; comp?: boolean }) {
  useEffect(() => {
    document.querySelector('.rg-c [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, []);
  let a = e ? COMPLEMENTS : REGLEMENTATION,
    r = e ? '#/cours/complements/' : '#/cours/reglementation/',
    n = Math.max(
      0,
      a.findIndex((s) => s.id === t),
    ),
    i = a[n],
    o = a[n + 1];
  return (
    <section className="page rg">
      <p className="crumb">
        <a href="#/cours">Cours</a>
        {' › '}
        {e ? 'Compléments PPL et ATPL' : 'Réglementation'}
      </p>
      <h1>{e ? 'Compléments PPL et ATPL' : 'Réglementation'}</h1>
      <p className="lead">
        {e ? 'Les sujets du programme officiel des pilotes qui manquaient encore dans le cours.' : "Les règles d'un vol, de l'aéroclub à la ligne, avec les textes officiels."}
      </p>
      <nav className="rg-c" aria-label="Chapitres">
        {a.map((s) => (
          <a key={s.id} href={r + s.id} aria-current={s === i ? 'page' : undefined}>
            {s.n}
          </a>
        ))}
      </nav>
      <h2>{i.n}</h2>
      <p>{i.d}</p>
      {i.l.map((s) => (
        <FicheNotion key={s.t} n={s} />
      ))}
      {i.plus === 'service' && <Calcul />}
      {i.plus === 'revue' && (
        <>
          <p>Voici ce que le simulateur fait vraiment, vol par vol. Ce qui manque est écrit aussi.</p>
          <ul className="rg-v">
            {REVUE.map(([s, l, u, c]) => (
              <li key={s + l} className={u}>
                <small>{s}</small>
                <b>{l}</b>
                <em>{ETATS[u]}</em>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p>
        {o ? (
          <a className="btn" href={r + o.id}>
            {'Suite : '}
            {o.n}
          </a>
        ) : (
          <a className="btn" href={e ? '#/cours' : '#/cours/complements'}>
            {e ? 'Retour au cours' : 'Suite : compléments PPL et ATPL'}
          </a>
        )}
      </p>
      <p className="note">
        Textes relevés le 29 décembre 2026. Les règles changent : avant un vrai vol, seul le texte officiel en vigueur compte, avec ton instructeur. Ce cours n'a pas encore été relu par un
        instructeur.
      </p>
    </section>
  );
}
