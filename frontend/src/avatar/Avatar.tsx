/** MON AVATAR (auteur, 26/12/2026 20:59 et 21:00) : à partir d'une photo ou d'une description, le personnage de l'élève dans tout le vol (commandant ou copilote selon son choix). */
import { useRef, useState } from 'react';
import { Apercu } from './Apercu';
import { analyser, type Analyse } from './visage';
import { BARBES, CHEVEUX, CORPS, COUPES, FORMES, LIB_FORME, LUNETTES, NOMS_TEINTS, TEINTS, YEUX, defaut, ecrireVisage, lireVisage, type Apparence, type Visage } from './modele';

function Pastilles(p: { nom: string; titre: string; l: [string, string][]; v: string; f: (v: string) => void }) { return <fieldset className="ava-p"><legend>{p.titre}</legend>{p.l.map(([k, n]) => <label key={k} className={p.v === k ? 'on' : ''}><input type="radio" name={p.nom} value={k} checked={p.v === k} onChange={() => p.f(k)} /><i style={{ background: k }} aria-hidden="true" /><span>{n}</span></label>)}</fieldset>; }
function Liste(p: { titre: string; id: string; l: [string, string][]; v: string; f: (v: string) => void }) { return <p><label htmlFor={p.id}><b>{p.titre}</b></label><br /><select id={p.id} value={p.v} onChange={(e) => p.f(e.target.value)}>{p.l.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></p>; }

export function Avatar(p: { sexe: 'm' | 'f' | ''; role: 'cdb' | 'opl'; a?: Apparence; maj: (a: Apparence | undefined) => void }) {
  const [vis, setVis] = useState<Visage | null>(lireVisage), [an, setAn] = useState<Analyse | null>(null), [msg, setMsg] = useState(''), [occ, setOcc] = useState(false), fic = useRef<Blob | null>(null);
  if (!p.sexe) return <section className="ava"><h2>Mon avatar</h2><p>Choisis d'abord homme ou femme ci-dessus : c'est le personnage de départ.</p></section>;
  const sexe = p.sexe, a = p.a ?? defaut(sexe), set = (o: Partial<Apparence>) => p.maj({ ...a, ...o }), forme = (k: string, v: number) => set({ forme: { ...a.forme, [k]: v } });
  const photo = async (f: Blob) => { fic.current = f; setOcc(true); setMsg('Analyse de la photo sur ton appareil…'); setAn(null); try { const r = await analyser(f, sexe); if ('erreur' in r) { setMsg(r.erreur); return; } setAn(r); p.maj({ ...a, ...r.apparence, forme: { ...r.apparence.forme } }); setMsg('Visage trouvé. Vérifie les propositions, puis corrige ce qui ne va pas.'); } catch { setMsg('L\'analyse automatique ne fonctionne pas sur cet appareil. Décris ton apparence ci-dessous.'); } finally { setOcc(false); } };
  const poser = () => { if (!an) return; const v = { img: an.img[sexe], teint: an.teint, sexe }; if (ecrireVisage(v)) { setVis(v); setMsg('Ton visage est posé sur le personnage. Il reste sur cet appareil.'); } else setMsg('Cet appareil refuse d\'enregistrer le visage. L\'avatar décrit reste utilisé.'); };
  const oter = () => { ecrireVisage(null); setVis(null); setMsg('Ton visage est effacé de cet appareil. L\'avatar décrit reste utilisé.'); };
  return <section className="ava" aria-labelledby="ava-t"><h2 id="ava-t">Mon avatar</h2>
    <p>Ce personnage te représente dans la salle de préparation, l'aérogare, la visite extérieure et le poste de pilotage, à ta place de {p.role === 'opl' ? 'copilote' : 'commandant de bord'}.</p>
    <div className="ava-g"><Apercu sexe={sexe} a={a} role={p.role} vis={vis?.sexe === sexe ? vis : null} />
      <div className="ava-f">
        <h3>À partir d'une photo</h3>
        <p><label htmlFor="ava-ph">Une photo de toi, de face, bien éclairée, sans lunettes</label><br /><input id="ava-ph" type="file" accept="image/*" disabled={occ} onChange={(e) => { const f = e.target.files?.[0]; if (f) void photo(f); e.target.value = ''; }} /></p>
        <p className="wp-sub">Une petite IA gratuite repère ton visage dans ton navigateur. La photo n'est envoyée nulle part et n'est pas gardée. Elle ne sert ni à te reconnaître, ni à deviner ton âge ou ton origine. Utilise seulement une photo de toi.</p>
        {msg && <p role="status" className="ava-m">{msg}</p>}
        {an && <div className="ava-a"><img src={an.cadre} alt="Ton visage et les 68 points repérés" width={160} height={160} /><ul>{an.notes.map((n) => <li key={n}>{n}</li>)}<li>Teint et proportions du visage : remplis automatiquement.</li></ul></div>}
        {an && <p><button type="button" className="pc-b" onClick={poser}>Poser mon vrai visage sur le personnage</button></p>}
        {vis && vis.sexe !== sexe && <p>Ton visage a été préparé pour l'autre personnage. Choisis de nouveau ta photo pour le poser sur celui-ci.</p>}
        {vis && <p><button type="button" onClick={oter}>Retirer mon visage et l'effacer de cet appareil</button></p>}
      </div></div>
    <h3>Ou je me décris</h3>
    <div className="ava-c">
      <Pastilles nom="av-teint" titre="Teint" l={TEINTS.map((t, i) => [t, NOMS_TEINTS[i]])} v={a.teint} f={(v) => set({ teint: v })} />
      <p><label htmlFor="av-tc"><b>Teint exact</b></label><br /><input id="av-tc" type="color" value={a.teint} onChange={(e) => set({ teint: e.target.value })} /></p>
      <Liste titre="Coupe de cheveux" id="av-coupe" l={COUPES} v={a.coupe} f={(v) => set({ coupe: v })} />
      <Pastilles nom="av-chev" titre="Couleur des cheveux et des sourcils" l={CHEVEUX} v={a.cheveux} f={(v) => set({ cheveux: v })} />
      <Liste titre="Barbe" id="av-barbe" l={BARBES} v={a.barbe} f={(v) => set({ barbe: v })} />
      <Pastilles nom="av-yeux" titre="Yeux" l={YEUX} v={a.yeux} f={(v) => set({ yeux: v })} />
      <Liste titre="Lunettes" id="av-lun" l={LUNETTES} v={a.lunettes} f={(v) => set({ lunettes: v })} />
      <Liste titre="Corpulence" id="av-corps" l={CORPS} v={a.corps} f={(v) => set({ corps: v })} />
      <p><label htmlFor="av-taille"><b>Taille : {a.taille} cm</b></label><br /><input id="av-taille" type="range" min={150} max={200} value={a.taille} onChange={(e) => set({ taille: +e.target.value })} /></p>
    </div>
    <details><summary>Régler les traits du visage</summary><div className="ava-c">{FORMES.map((k) => <p key={k}><label htmlFor={'av-' + k}><b>{LIB_FORME[k][0]}</b></label><br /><span className="ava-r"><small>{LIB_FORME[k][1]}</small><input id={'av-' + k} type="range" min={-1} max={1} step={0.05} value={a.forme[k] ?? 0} onChange={(e) => forme(k, +e.target.value)} /><small>{LIB_FORME[k][2]}</small></span></p>)}</div></details>
    <p><button type="button" onClick={() => { p.maj(undefined); setAn(null); setMsg('Avatar standard rétabli.'); }}>Revenir à l'avatar standard</button></p>
    <p className="wp-sub">Le personnage te ressemble, mais ce n'est pas une copie exacte : le modèle 3D est simplifié. L'avatar décrit est enregistré avec ton profil ; ton vrai visage reste sur cet appareil.</p></section>;
}
