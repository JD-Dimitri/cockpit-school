// Les métiers de l'aviation (Récupéré le 01/01/2027 depuis la version autonome du 31/12/2026.)
import { useEffect, useState } from 'react';
import { type Metier, CABINE_PAS, GOUTS, LIEUX, METIERS, VOLER } from '../cours/metiers';

const Lien = ({ h: t, n: e }: { h: string; n: string }) => (
  <a href={t} target="_blank" rel="noopener">
    {e}
  </a>
);

function Fiche({ m: t }: { m: Metier }) {
  return (
    <article className="me-f" id={'me-' + t.id}>
      <p className="me-lieu">{LIEUX[t.lieu]}</p>
      <h2>{t.n}</h2>
      <p className="me-reve">{t.reve}</p>
      <p>{t.fait}</p>
      <div className="me-2">
        <section>
          <h3>Une journée</h3>
          <ul>
            {t.jour.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Y arriver</h3>
          <ul>
            {t.acces.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </section>
      </div>
      <dl>
        <div>
          <dt>Durée</dt>
          <dd>{t.duree}</dd>
        </div>
        {t.paie && (
          <div>
            <dt>Au début</dt>
            <dd>{t.paie}</dd>
          </div>
        )}
        <div>
          <dt>Et ensuite</dt>
          <dd>{t.suite}</dd>
        </div>
      </dl>
      <p>
        <a className="btn" href={t.ici[1]}>
          {t.ici[0]}
        </a>
      </p>
      <p className="note">
        {'Sources : '}
        {t.src.map(([e, a], r) => (
          <span key={a}>
            {r ? ' ; ' : ''}
            <Lien h={a} n={e} />
          </span>
        ))}
        .
      </p>
    </article>
  );
}

export function Metiers({ id: t }: { id?: string }) {
  let [e, a] = useState(''),
    r = METIERS.find((i) => i.id === t),
    n = e ? METIERS.filter((i) => i.gout.includes(e)) : METIERS;
  return (
    useEffect(() => {
      r && document.getElementById('me-' + r.id)?.scrollIntoView({ block: 'start' });
    }, [r]),
    (
      <section className="page me">
        <p className="crumb">
          <a href="#/cours">Cours</a>
          {" › Les métiers de l'aviation"}
        </p>
        <h1>Toucher le ciel autrement</h1>
        <p className="me-sous">Les métiers de l'aviation, si tu n'es pas pilote</p>
        <div className="me-diam">
          <p>Tu regardes un diamant derrière une vitrine. Tu le veux, et tu ne peux pas l'avoir.</p>
          <p>Mais quelqu'un taille ce diamant. Quelqu'un le garde, quelqu'un le présente. Eux le tiennent dans leurs mains tous les jours.</p>
          <p>Avec les avions, c'est pareil. Pour un seul vol, il faut deux pilotes et des dizaines d'autres personnes. Une place t'attend peut-être parmi elles.</p>
        </div>
        <h2>Qu'est-ce qui te plaît ?</h2>
        <div className="me-g" role="group" aria-label="Choisir ce qui te plaît">
          {GOUTS.map(([i, o]) => (
            <button key={i} type="button" aria-pressed={e === i} onClick={() => a(e === i ? '' : i)}>
              {o}
            </button>
          ))}
        </div>
        <p className="note" aria-live="polite">
          {e ? `${n.length} métiers sur ${METIERS.length}. Touche encore pour tout revoir.` : `${METIERS.length} métiers, tous au contact des avions.`}
        </p>
        <nav className="me-som" aria-label="Métiers">
          {n.map((i) => (
            <a key={i.id} href={'#/cours/metiers/' + i.id}>
              <small>{LIEUX[i.lieu]}</small>
              {i.n}
            </a>
          ))}
        </nav>
        {n.map((i) => (
          <div key={i.id}>
            <Fiche m={i} />
            {i.id === 'cabine' && (
              <section className="me-ch">
                <h2>Devenir hôtesse de l'air ou steward, pas à pas</h2>
                <ol>
                  {CABINE_PAS.map(([o, s]) => (
                    <li key={o}>
                      <b>{o}</b>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <p>Ce métier a aussi ses côtés durs : réveils à 3 heures, nuits loin de chez soi, fêtes en vol, fatigue du décalage horaire. Mieux vaut le savoir avant.</p>
              </section>
            )}
          </div>
        ))}
        <section className="me-v">
          <h2>Et voler quand même</h2>
          <p>Un métier au sol n'empêche pas de prendre les commandes le dimanche.</p>
          {VOLER.map(([i, o, s]) => (
            <div key={i}>
              <h3>{i}</h3>
              <p>
                {o} {s && <Lien h={s} n="Page officielle" />}
              </p>
            </div>
          ))}
        </section>
        <p className="note">Conditions, durées et salaires relevés le 29 décembre 2026, pour la France. Ils changent : la page officielle fait foi.</p>
      </section>
    )
  );
}
