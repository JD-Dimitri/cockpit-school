/** COURS DÉVELOPPEUR (espace Développeur) : vrais blocs de code reliés par des flèches rouges pointillées, avec un point X à toucher.
 * Contenu : backend/content/developpeur/cours.json, extrait du code par tools/scanner/cours.py (jamais recopié à la main). */
import { useEffect, useState } from 'react';
import { auth, useUser } from '../auth';
import { TrajetCode, type Trajet } from './TrajetCode';

export interface Bloc { titre: string; fichier: string; langage: string; de: number; a: number; fonction: string; role: string; partiel: boolean; code: string }
export interface Lien { de: string; vers: string; statut: 'observé' | 'schéma'; preuve: string | null; donnees: string; mecanisme: string; explication: string }
export interface CoursD { blocs: Record<string, Bloc>; chaines: { id: string; titre: string; intro: string; liens: Lien[] }[]; familles: { id: string; titre: string }[]; trajets: Trajet[] }

function Code({ id, b, preuve, sens }: { id: string; b: Bloc; preuve: string | null; sens: string }) {
  const parts = preuve ? b.code.split(preuve) : [b.code];
  return (
    <article className="cd-b" data-bloc={id}>
      <p className="cd-s">{sens}</p>
      <h3>{b.titre}</h3>
      <p className="cd-f"><code translate="no">{b.fichier}</code> · {b.de === b.a ? <>ligne {b.de}</> : <>lignes {b.de} à {b.a}</>} · {b.langage} · <code translate="no">{b.fonction}</code></p>
      <pre translate="no"><code>{b.partiel && '… '}{parts.map((t, i) => <span key={i}>{i > 0 && <mark>{preuve}</mark>}{t}</span>)}{b.partiel && ' …'}</code></pre>
      <p>{b.role}</p>
    </article>
  );
}

export function CoursDev({ cible }: { cible?: string }) {
  const user = useUser();
  const [d, setD] = useState<CoursD | null>(window.__PT_DEV_COURS__ ?? null);
  const [err, setErr] = useState('');
  const [sel, setSel] = useState<Record<string, number>>({});
  useEffect(() => {
    if (d || !user || user.demo) return;
    auth.devCours().then((r) => (r.ok ? setD(r.data) : setErr(r.message)));
  }, [user]);
  if (err) return <p role="alert">{err}</p>;
  if (!d) return <p>Chargement…</p>;
  return (
    <>
    <TrajetCode blocs={d.blocs} trajets={d.trajets} familles={d.familles} cible={cible} />
    <h2>Les blocs qui se parlent</h2>
    <div className="cd">
      <p className="lead">Un programme, ce sont des blocs qui se parlent. Ici, chaque bloc est copié du vrai code du simulateur. Touche un <b className="cd-xl">X</b> pour voir ce qui passe d'un bloc à l'autre.</p>
      <ul className="cd-lg">
        <li><b>Lien observé</b> : le même nom, surligné, figure dans les deux blocs.</li>
        <li><b>Schéma</b> : les deux blocs travaillent ensemble, mais sans s'appeler directement dans ces extraits.</li>
      </ul>
      {d.chaines.map((c) => {
        const n = sel[c.id] ?? 0, l = c.liens[n];
        return (
          <section key={c.id} data-chaine={c.id}>
            <h2>{c.titre}</h2>
            <p>{c.intro}</p>
            <ol className="cd-n">
              {c.liens.map((k, i) => (
                <li key={i}><button type="button" aria-pressed={i === n} onClick={() => setSel({ ...sel, [c.id]: i })}>
                  <span>{d.blocs[k.de].titre}</span><i className="cd-ar" aria-hidden="true"><b>X</b></i><span>{d.blocs[k.vers].titre}</span>
                </button></li>
              ))}
            </ol>
            <div className="cd-v">
              <Code id={l.de} b={d.blocs[l.de]} preuve={l.preuve} sens="Bloc A" />
              <div className="cd-fl" role="img" aria-label="Flèche du bloc A vers le bloc B"><b>X</b></div>
              <Code id={l.vers} b={d.blocs[l.vers]} preuve={l.preuve} sens="Bloc B" />
            </div>
            <div className="cd-e" aria-live="polite">
              <p className="cd-st" data-statut={l.statut}>{l.statut === 'observé' ? 'Lien observé' : 'Schéma'}</p>
              <dl><dt>Ce qui passe</dt><dd>{l.donnees}</dd><dt>Comment</dt><dd>{l.mecanisme}</dd><dt>En clair</dt><dd>{l.explication}</dd></dl>
            </div>
          </section>
        );
      })}
    </div>
    </>
  );
}
