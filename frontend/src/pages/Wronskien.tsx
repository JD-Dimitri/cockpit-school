// Chapitre pilote : le wronskien (01/01/2027). Modèle de la structure en six parties : cours, applications au pilote, exemples résolus, exercices, correction protégée, rapport.
import { useEffect, useState, type ReactNode } from 'react';
import { Det, M, P } from '../components/Formule';
import { aller, ETOILES, ExerciceProtege } from '../components/ExerciceProtege';
import { LaboWronskien } from '../components/LaboWronskien';
import { DIFFICULTES, effacer, rapport, type Vue } from '../cours/chapitres/exercices';
import { ECLAIRCISSEMENTS, EXEMPLES, EXOS, NOTIONS, SOURCES } from '../cours/chapitres/wronskien';

const SOMMAIRE: [string, string][] = [['w-cours', '1. Cours'], ['w-pilote', '2. Applications au pilote'], ['w-labo', 'Laboratoire'], ['w-exemples', '3. Exemples résolus'], ['w-exos', '4 et 5. Exercices et corrections'], ['w-rapport', '6. Mon rapport'], ['w-blocages', 'Éclaircissements'], ['w-sources', 'Sources']];
const BILAN: Record<Vue['bilan'], string> = { autonome: 'Réussi sans aide', 'apres-indice': 'Réussi après un indice', 'apres-correction': 'Réussi après la correction', interrompu: 'Commencé', 'non-maitrise': 'Correction lue, à refaire', 'non-commence': 'À faire' };
const H2 = ({ id, children }: { id: string; children: ReactNode }) => <h2 id={id} tabIndex={-1}>{children}</h2>;
const H3 = ({ id, children }: { id: string; children: ReactNode }) => <h3 id={id} tabIndex={-1}>{children}</h3>;
const F = ({ children }: { children: ReactNode }) => <p className="wr-f">{children}</p>;

function Rapport() {
  const [L, setL] = useState<Vue[] | null>(null), [ko, setKo] = useState(false), ids = EXOS.map((e) => e.id);
  useEffect(() => { let la = true; const f = () => void rapport(ids).then((l) => la && (setL(l), setKo(false))).catch(() => la && setKo(true)); f(); addEventListener('cs-exercice', f); return () => { la = false; removeEventListener('cs-exercice', f); }; }, []);
  if (ko) return <p>Votre rapport s'affichera quand le serveur répondra.</p>;
  if (!L) return <p>Chargement…</p>;
  if (!L.length) return <p>Votre rapport est vide. Il se remplit dès votre première réponse.</p>;
  const reussis = L.filter((v) => v.reussi).length, revoir = [...new Set(L.filter((v) => !v.reussi).flatMap((v) => v.notions ?? []))];
  const freq = DIFFICULTES.map(([k, n]) => [n, L.filter((v) => v.difficultes.includes(k)).length] as const).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
  return (<>
    <p><b>{reussis} exercice{reussis > 1 ? 's' : ''} réussi{reussis > 1 ? 's' : ''} sur {EXOS.length}</b>{freq.length > 0 && <>. Vos difficultés viennent surtout de : {freq.slice(0, 3).map((x) => x[0].toLowerCase()).join(', ')}</>}.</p>
    {revoir.length > 0 && <p className="wr-rev"><b>Notions à revoir :</b> {revoir.filter((n) => NOTIONS[n]).map((n) => <button key={n} type="button" className="wr-lien" onClick={() => aller(NOTIONS[n][1])}>{NOTIONS[n][0]}</button>)}</p>}
    <ul className="wr-rap">{EXOS.map((e) => L.find((v) => v.id === e.id)).filter((v): v is Vue => !!v).map((v) => { const e = EXOS.find((x) => x.id === v.id)!; return (
      <li key={v.id}><p><button type="button" className="wr-lien" onClick={() => aller(v.id)}>{e.t}</button> <b>{BILAN[v.bilan]}</b></p>
        {v.tentatives.length > 0 && <p>Vos réponses : {v.tentatives.map((r, i) => <span key={i} className="wr-rep">{e.type === 'choix' ? (r.r as number[]).map((n) => n + 1).join(', ') || 'aucune' : e.type === 'nombre' ? (r.r as number).toLocaleString('fr-FR', { maximumFractionDigits: 4 }) : 'démonstration enregistrée'}{r.ok === null ? '' : r.ok ? ' ✓' : ' ✗'}</span>)}</p>}
        {v.blocage && <p>Ce qui vous bloquait : « {v.blocage} »</p>}
        <button type="button" className="wr-lien noprint" onClick={() => { if (confirm('Effacer définitivement votre travail sur cet exercice ?')) void effacer(v.id); }}>Effacer</button></li>); })}</ul>
    <button type="button" className="wr-b fort noprint" onClick={() => window.print()}>Enregistrer mon rapport individuel</button>
  </>);
}

export function Wronskien() {
  useEffect(() => { document.title = 'Le wronskien · Cockpit School'; }, []);
  return (
    <article className="wr page">
      <header><p className="wp-kicker">Mathématiques · équations différentielles</p><h1>Le wronskien</h1>
        <p className="wr-chapo">Un avion prend une rafale, oscille, puis se calme. Pour écrire ce mouvement, il faut deux solutions vraiment différentes. Le wronskien est le calcul qui dit si elles le sont.</p></header>
      <nav className="wr-som" aria-label="Sommaire du chapitre">{SOMMAIRE.map(([h, n]) => <button key={h} type="button" onClick={() => aller(h)}>{n}</button>)}</nav>

      <H2 id="w-cours">1. Cours</H2>
      <H3 id="w-probleme">Le problème de départ</H3>
      <p>L'écart d'un avion autour de son équilibre suit souvent une équation qui relie l'écart <M c="y" />, sa vitesse <M c="y'" /> et son accélération <M c="y''" />. Une telle équation a une infinité de solutions. Bonne nouvelle : deux suffisent pour les fabriquer toutes, en les mélangeant.</p>
      <p>À une condition. Si la seconde n'est que la première multipliée par 5, elle n'apporte rien. Il faut donc un test.</p>

      <H3 id="w-histoire">D'où vient ce nom ?</H3>
      <p>De Józef Maria Hoëne-Wroński, philosophe et mathématicien polonais. Il naît à Wolsztyn un 23 août, en 1776 selon le <i>Dictionary of Scientific Biography</i>, en 1778 selon l'université de St Andrews. Il meurt près de Paris en août 1853. Né Hoëné, il prend le nom de Wroński vers 1810.</p>
      <p>Son but est immense : écrire n'importe quelle fonction comme une somme d'autres fonctions choisies. Pour calculer les coefficients de cette somme, il utilise des déterminants formés de fonctions et de leurs dérivées. On date en général leur apparition de 1812. Ses textes, mêlés de philosophie, sont mal reçus par les savants de son temps.</p>
      <p>Il n'a pas baptisé l'outil. C'est Thomas Muir qui parle le premier de « wronskiens », dans son traité sur les déterminants de 1882, près de trente ans après la mort de Wroński.</p>
      <p>Deux autres noms comptent. Le Norvégien Niels Henrik Abel (1802-1829) a donné le sien à l'identité que vous allez démontrer. L'Italien Giuseppe Peano avertit en 1889 que beaucoup se trompent sur le sens d'un wronskien nul. Le rédacteur de la revue ajoute alors une note qui le contredit, à tort. Peano doit s'expliquer une seconde fois.</p>

      <H3 id="w-prerequis">Ce qu'il faut savoir avant</H3>
      <dl className="wr-dl">
        <div><dt>Fonction</dt><dd>À chaque instant, elle donne une valeur. Exemple : l'assiette de l'avion au cours du temps.</dd></div>
        <div><dt>Dérivée, <M c="y'" /></dt><dd>La vitesse à laquelle cette valeur change. Si l'assiette est en degrés, sa dérivée est en degrés par seconde.</dd></div>
        <div><dt>Combinaison linéaire</dt><dd>Un mélange : <M c="a·y1 + b·y2" />, avec deux nombres fixes a et b.</dd></div>
        <div><dt>Fonctions indépendantes</dt><dd>Aucune n'est un multiple fixe de l'autre sur tout l'intervalle.</dd></div>
        <div><dt>Déterminant</dt><dd>Pour quatre nombres rangés en carré : produit de la diagonale qui descend, moins produit de l'autre. <span className="wr-in"><Det a={['a', 'b', 'c', 'd']} /> = ad − bc</span>. Il vaut zéro quand les deux colonnes sont proportionnelles.</dd></div>
      </dl>

      <H3 id="w-definition">La définition</H3>
      <p>On place les deux fonctions sur la première ligne, leurs dérivées sur la seconde, et on calcule le déterminant.</p>
      <F>W(<M c="y1" />, <M c="y2" />) = <Det a={['y1', 'y2', "y1'", "y2'"]} /> = <M c="y1·y2' − y2·y1'" /></F>
      <p>Le wronskien est donc un <b>déterminant</b>. Ce n'est pas une équation : on ne le résout pas, on le calcule. Le résultat dépend de <i>x</i>, c'est une nouvelle fonction.</p>
      <p>D'où vient l'idée ? Cherchons a et b pour qu'à l'instant de départ le mélange ait l'écart voulu <b>et</b> la vitesse voulue. Cela fait deux équations à deux inconnues. Elles ont une solution unique, quel que soit le départ, exactement quand ce déterminant n'est pas nul.</p>

      <H3 id="w-exemple">Un exemple complet</H3>
      <p>Prenons <M c="y1 = cos(x)" /> et <M c="y2 = sin(x)" />.</p>
      <F><M c="W = cos(x)·cos(x) − sin(x)·(−sin(x)) = cos²(x) + sin²(x) = 1" /></F>
      <p>W vaut 1 partout. Cosinus et sinus sont donc indépendants. Ce sont deux solutions de <M c="y'' + y = 0" />, l'équation d'une oscillation sans amortissement. Toute autre solution de cette équation s'écrit <M c="a·cos(x) + b·sin(x)" />.</p>

      <H3 id="w-abel">L'identité d'Abel</H3>
      <p>Soit l'équation <M c="y'' + p(x)·y' + q(x)·y = 0" />, et deux de ses solutions. On veut savoir comment W évolue.</p>
      <ol className="wr-dem">
        <li>On dérive <M c="W = y1·y2' − y2·y1'" />. Les termes <M c="y1'·y2'" /> apparaissent deux fois, avec des signes opposés : ils s'annulent. <span className="wr-in"><M c="W' = y1·y2'' − y2·y1''" /></span></li>
        <li>Chaque fonction vérifie l'équation : <span className="wr-in"><M c="y1'' = −p·y1' − q·y1" /></span> <span className="wr-in"><M c="y2'' = −p·y2' − q·y2" /></span></li>
        <li>On remplace. Les deux termes en q valent <M c="−q·y1·y2" /> et <M c="+q·y1·y2" /> : ils s'annulent aussi.</li>
        <li>Il reste <span className="wr-in"><M c="W' = −p·(y1·y2' − y2·y1') = −p(x)·W" /></span></li>
        <li>La solution de cette petite équation est <span className="wr-in"><M c="W(x) = W(x0) × e^(−P(x))" /></span> où P est la primitive de p qui s'annule en <M c="x0" />.</li>
      </ol>
      <p>Une exponentielle n'est jamais nulle. Donc, pour deux solutions de la même équation, W est soit <b>nul partout</b>, soit <b>nul nulle part</b>. Un seul calcul, à l'instant le plus commode, suffit.</p>
      <p><b>Hypothèses.</b> L'équation est linéaire et sans second membre. p et q sont continues. On travaille sur un intervalle, d'un seul tenant. Sans elles, la conclusion tombe.</p>

      <H3 id="w-nul">Un wronskien nul : que peut-on conclure ?</H3>
      <table className="wr-tab"><thead><tr><th scope="col">Ce que l'on observe</th><th scope="col">Deux fonctions dérivables quelconques</th><th scope="col">Deux solutions de la même équation linéaire</th></tr></thead>
        <tbody><tr><th scope="row">W non nul en un point</th><td>Indépendantes</td><td>Indépendantes, et W n'est nul nulle part</td></tr><tr><th scope="row">W nul en un point</th><td>On ne peut rien conclure</td><td>Liées, et W est nul partout</td></tr><tr><th scope="row">W nul partout</th><td>On ne peut rien conclure</td><td>Liées</td></tr></tbody></table>
      <p>L'exemple à retenir : <M c="t³" /> et <M c="|t|³" />. Leur wronskien est nul partout. Pourtant, à droite de zéro la seconde vaut 1 fois la première, et à gauche −1 fois. Aucun nombre fixe ne convient : elles sont indépendantes.</p>

      <H3 id="w-general">Et au-delà de deux fonctions ?</H3>
      <p>Pour trois fonctions, on ajoute une ligne de dérivées secondes et une colonne. Pour n fonctions, le tableau a n lignes et n colonnes. L'identité d'Abel reste vraie pour une équation d'ordre n : seul le coefficient placé juste après le plus haut ordre compte.</p>

      <H2 id="w-pilote">2. Applications au pilote</H2>
      <H3 id="w-modele">Après la rafale</H3>
      <p>Commandes fixes, une rafale écarte l'avion de son assiette. Un modèle simple de la suite :</p>
      <F><M c="y'' + 2ζωn·y' + ωn²·y = 0" /></F>
      <dl className="wr-dl">
        <div><dt><M c="ωn" />, pulsation propre</dt><dd>En radians par seconde. La force du rappel vers l'équilibre. Plus elle est grande, plus l'avion oscille vite.</dd></div>
        <div><dt>ζ, amortissement</dt><dd>Sans unité. Ce qui freine le mouvement. Entre 0 et 1, l'avion oscille et se calme. À partir de 1, il revient sans osciller.</dd></div>
        <div><dt>Perturbation</dt><dd>La rafale fixe le départ : un écart et une vitesse. Elle ne change ni ζ, ni <M c="ωn" />.</dd></div>
      </dl>
      <p>Ici <M c="p = 2ζωn" />. L'identité d'Abel donne tout de suite <M c="W(t) = W(0) × e^(−2ζωn·t)" />, sans résoudre l'équation.</p>
      <H3 id="w-cas">Quatre situations</H3>
      <ul className="wr-li">
        <li><b>L'oscillation courte.</b> Le nez monte et descend vite, en quelques secondes. Les règles de certification demandent qu'elle soit fortement amortie. Le bon geste : ne pas la poursuivre au manche, pour ne pas l'entretenir.</li>
        <li><b>La phugoïde.</b> Une lente montagne russe, où hauteur et vitesse s'échangent. Elle est peu amortie, mais si lente que le pilote la corrige sans y penser.</li>
        <li><b>Le roulis hollandais.</b> Lacet et roulis se répondent. Sur beaucoup d'avions de ligne, un amortisseur de lacet ajoute de l'amortissement. Dans le modèle, il augmente ζ.</li>
        <li><b>L'essai en vol.</b> L'équipage donne une impulsion, lâche, et enregistre. En comparant deux sommets, on retrouve ζ. C'est l'exercice 5.</li>
      </ul>
      <H3 id="w-limites">Ce que ce modèle ne dit pas</H3>
      <ul className="wr-li">
        <li>Un avion réel a plusieurs mouvements propres en même temps, liés entre eux. Ici, il n'y en a qu'un.</li>
        <li>Le modèle vaut pour de petits écarts. Près du décrochage, il ne vaut plus rien.</li>
        <li>ζ et <M c="ωn" /> changent avec la vitesse, l'altitude, la masse et le centrage.</li>
        <li><b>Un wronskien qui diminue ne prouve pas que l'avion est stable.</b> Avec <M c="y1 = e^t" /> et <M c="y2 = e^(−3t)" />, W diminue, et pourtant la première solution s'envole. Pour la stabilité, il faut regarder chaque solution.</li>
      </ul>

      <H2 id="w-labo">Laboratoire</H2>
      <p>Faites une hypothèse, changez un réglage, regardez, puis expliquez.</p>
      <LaboWronskien />

      <H2 id="w-exemples">3. Exemples résolus</H2>
      {EXEMPLES.map((e) => <section key={e.t} className="wr-ex"><h3>{ETOILES(e.niv)} {e.t}</h3><p><P c={e.q} /></p><details><summary>Voir la résolution</summary><ol>{e.s.map((l, i) => <li key={i}><P c={l} /></li>)}</ol><p><b>Ce que cela veut dire.</b> <P c={e.r} /></p></details></section>)}

      <H2 id="w-exos">4 et 5. Exercices et corrections</H2>
      <p>Cherchez d'abord seul, avec un papier. Une bonne réponse ouvre la correction. Sinon, elle s'ouvre après vingt minutes de recherche.</p>
      {EXOS.map((e) => <ExerciceProtege key={e.id} x={e} />)}

      <H2 id="w-rapport">6. Mon rapport</H2>
      <p>Ce rapport est à vous. Ni les autres élèves, ni l'administrateur ne le voient, et rien n'en est publié.</p>
      <Rapport />

      <H2 id="w-blocages">Difficultés fréquentes et éclaircissements</H2>
      {ECLAIRCISSEMENTS.map(([q, r]) => <section key={q} className="wr-ecl"><h3><P c={q} /></h3><p><P c={r} /></p></section>)}

      <H2 id="w-sources">Sources</H2>
      <ul className="wr-li">{SOURCES.map((s) => <li key={s.h}><a href={s.h} target="_blank" rel="noopener noreferrer">{s.n}</a>. {s.d}</li>)}</ul>
      <p className="wr-aide">Consultées le 1er janvier 2027. Ce chapitre attend encore la relecture d'un enseignant.</p>
    </article>
  );
}
