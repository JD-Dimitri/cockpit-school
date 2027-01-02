// Visualisateur : l'appareil de profil et vu de dessus ; la pièce commandée s'allume et bouge, un trait animé la relie au poste (câble, fil ou tuyau).
import type { Ac } from './donnees';
const PROFIL: Record<string, string> = {
  ligne: 'M18 160 Q30 122 96 104 Q130 95 200 95 L820 95 Q900 96 985 118 L990 126 Q930 168 820 196 Q800 204 740 204 L150 204 Q60 204 30 180 Z',
  lear: 'M18 172 Q60 140 130 118 Q180 98 250 98 L700 104 Q860 112 985 134 Q900 176 760 196 L160 200 Q60 198 18 172 Z',
  cessna: 'M48 140 Q70 122 170 122 L230 92 Q300 82 420 86 L470 104 L960 134 L975 156 L560 204 L180 212 Q60 208 48 140 Z',
  helico: 'M30 178 Q50 126 150 104 Q220 88 330 92 L560 96 Q610 104 650 122 L950 86 L962 104 L660 158 Q600 206 480 212 L140 214 Q50 210 30 178 Z',
  chasse: 'M10 168 Q90 150 170 140 Q230 104 300 118 L560 128 L930 140 L945 200 L420 204 L200 196 Q80 184 10 168 Z',
};
const QUEUE: Record<string, string> = { ligne: 'M812 97 L905 14 L962 14 L952 112 Z', lear: 'M790 110 L880 22 L948 22 L950 130 Z', cessna: 'M850 126 L915 44 L960 40 L966 140 Z', helico: 'M905 92 L950 34 L975 34 L962 100 Z', chasse: 'M740 132 L880 36 L930 38 L900 138 Z' };
const HAUT: Record<string, string[]> = {
  ligne: ['M15 210 Q40 178 120 178 L820 178 Q930 188 990 210 Q930 232 820 242 L120 242 Q40 242 15 210 Z', 'M360 178 L560 18 L600 18 L600 60 L560 178 Z', 'M360 242 L560 402 L600 402 L600 360 L560 242 Z', 'M890 190 L950 132 L975 134 L965 198 Z', 'M890 230 L950 288 L975 286 L965 222 Z'],
  lear: ['M15 210 Q60 184 150 184 L760 186 Q900 194 985 210 Q900 226 760 234 L150 236 Q60 236 15 210 Z', 'M470 186 L600 26 L636 26 L640 186 Z', 'M470 234 L600 394 L636 394 L640 234 Z', 'M890 200 L950 130 L976 132 L970 206 Z', 'M890 220 L950 290 L976 288 L970 214 Z'],
  cessna: ['M40 210 Q60 178 160 176 L470 178 L960 202 L960 218 L470 242 L160 244 Q60 242 40 210 Z', 'M300 178 L310 16 L390 16 L430 178 Z', 'M300 242 L310 404 L390 404 L430 242 Z', 'M890 203 L905 120 L960 124 L965 204 Z', 'M890 217 L905 300 L960 296 L965 216 Z'],
  helico: ['M25 210 Q50 150 180 146 L480 154 Q600 180 640 200 L965 204 L965 216 L640 220 Q600 240 480 266 L180 274 Q50 270 25 210 Z', 'M900 203 L910 168 L935 168 L935 203 Z', 'M900 217 L910 252 L935 252 L935 217 Z'],
  chasse: ['M8 210 Q140 186 260 176 L940 176 L950 244 L260 244 Q140 234 8 210 Z', 'M420 180 L840 50 L900 60 L900 180 Z', 'M420 240 L840 370 L900 360 L900 240 Z', 'M300 178 L360 120 L390 124 L370 178 Z', 'M300 242 L360 300 L390 296 L370 242 Z'],
};
const Pale = ({ x, y, r, on }: { x: number; y: number; r: number; on: boolean }) => (
  <g transform={`translate(${x} ${y})`}><circle r={r} className="av-moy" /><g className={on ? 'av-tourne' : ''}>{[0, 45, 90, 135].map((a) => <rect key={a} x={-r} y={-1.6} width={2 * r} height={3.2} rx={1.6} transform={`rotate(${a})`} className="av-pale" />)}</g></g>);

export function Visualisateur({ a, actives, on, choisir, vue = 'g', etiq = true }: { a: Ac; actives: string[]; on: boolean; choisir?: (p: string) => void; vue?: string; etiq?: boolean }) {
  const s = a.sil, act = new Set(actives), ON = (p: string) => act.has(p) && on, cl = (p: string) => 'av-p' + (act.has(p) ? ' sel' : '') + (ON(p) ? ' on' : ''), P = a.pieces;
  const VB: Record<string, string> = { g: '0 0 1000 740', av: '0 60 340 190', mi: '300 40 380 230', ar: '640 0 360 250', dr: '0 0 1000 300', ga: '0 0 1000 300', de: '0 300 1000 440', so: '0 300 1000 440' };
  const haut = vue === 'de' || vue === 'so' || vue === 'g', prof = !(vue === 'de' || vue === 'so');
  const nb = Object.entries(P).filter(([k]) => a.pans.some((p) => p.items.some((i) => i.pieces.includes(k))));
  const DOS = new Set(['train', 'outflow', 'ra', 'prise', 'roulette', 'freins', 'rat', 'volets', 'crosse', 'soute', 'flotteurs', 'mot1', 'mot2', 'phares', 'packs']);
  const clic = (k: string) => (choisir ? { onClick: () => choisir(k), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisir(k); } }, tabIndex: 0, role: 'button', 'aria-label': P[k].n } : {});
  const roue = (x: number, y: number, r: number) => <><circle cx={x} cy={y} r={r} className="av-roue" /><circle cx={x} cy={y} r={r * 0.45} className="av-moy" /></>;
  const jambes: [number, number][] = s === 'ligne' ? [[140, 204], [520, 204]] : s === 'lear' ? [[150, 200], [560, 198]] : s === 'chasse' ? [[260, 198], [620, 202]] : s === 'cessna' ? [[110, 206], [330, 208]] : [[150, 212], [420, 212]];
  const patins = s === 'helico' && a.id !== 's76', rentre = ON('train') && s !== 'cessna' && !patins;
  return (
    <svg className={'av-svg' + (vue === 'ga' ? ' mir' : '')} viewBox={VB[vue] || VB.g} role="img" aria-label={`${a.n} : ${actives.map((k) => P[k]?.n).filter(Boolean).join(', ') || 'vue générale'}`}>
      {prof && <g>
        {vue === 'g' && <text x="12" y="20" className="av-t">DE PROFIL</text>}
        {patins ? <g className={cl('train')}><path d="M110 250 L470 250 Q500 250 505 236 M190 212 L180 250 M420 210 L430 250" className="av-trait" /></g>
          : jambes.map(([x, y], i) => <g key={i} className={cl('train') + ' av-jambe' + (rentre ? ' rentre' : '')} style={{ transformOrigin: `${x}px ${y}px` }}><path d={`M${x} ${y} L${x} ${y + 44}`} className="av-trait" />{roue(x - (i && s === 'ligne' ? 11 : 0), y + 48, i ? 15 : 11)}{i > 0 && s === 'ligne' && roue(x + 17, y + 48, 15)}</g>)}
        <path d={QUEUE[s]} className="av-c" /><path d={PROFIL[s]} className="av-c" />
        <path d={s === 'cessna' ? 'M262 96 L240 128 L300 128 L300 92 Z M310 92 L310 128 L390 126 L380 90 Z' : s === 'helico' ? 'M60 166 Q80 124 160 112 L200 112 L200 168 Z M215 110 L320 110 L320 164 L215 164 Z' : s === 'chasse' ? 'M182 138 Q236 108 296 120 L318 132 Z' : 'M70 132 L110 112 L136 112 L128 134 Z'} className="av-v" />
        {(s === 'ligne' || s === 'lear') && Array.from({ length: s === 'ligne' ? 34 : 7 }, (_, i) => <rect key={i} x={s === 'ligne' ? 205 + i * 17 : 260 + i * 44} y={s === 'ligne' ? 128 : 126} width={s === 'ligne' ? 7 : 22} height={s === 'ligne' ? 11 : 16} rx={3} className="av-v" />)}
        <path d={s === 'ligne' ? 'M345 186 L610 172 L640 178 L560 204 L380 204 Z' : s === 'lear' ? 'M440 188 L640 176 L660 184 L600 198 L460 200 Z' : s === 'cessna' ? 'M270 78 L440 82 L440 90 L270 90 Z' : s === 'chasse' ? 'M420 186 L900 178 L910 190 L460 200 Z' : ''} className="av-a" />
        {s === 'ligne' && <g className={cl('mot1') + (act.has('mot2') ? ' sel' : '')}><path d="M335 212 Q340 200 365 200 L430 206 L452 224 L430 246 L365 252 Q338 250 335 240 Z" className="av-c" /><Pale x={345} y={226} r={24} on={ON('mot1') || ON('mot2')} /></g>}
        {s === 'lear' && <g className={cl('mot1')}><path d="M690 96 L800 100 L812 114 L800 130 L690 134 Z" className="av-c" /><Pale x={698} y={115} r={18} on={ON('mot1') || ON('mot2')} /></g>}
        {s === 'cessna' && <g className={cl('helice')}><g transform="translate(42 164)"><g className={ON('helice') ? 'av-helice' : ''}><rect x="-4" y="-62" width="8" height="124" rx="4" className="av-pale" /></g></g></g>}
        {s === 'helico' && <g><path d="M380 92 L380 44" className="av-trait" /><g className={cl('rotor')}><g style={{ transformOrigin: '380px 42px' }} className={ON('rotor') ? 'av-rot' : ''}><rect x="40" y="38" width="680" height="7" rx="3" className="av-pale" /></g></g><g className={cl('anticouple')}><Pale x={945} y={92} r={34} on={ON('anticouple')} /></g></g>}
        {P.derive && <path d={s === 'ligne' ? 'M936 14 L962 14 L952 112 L926 106 Z' : s === 'lear' ? 'M925 22 L948 22 L950 130 L928 124 Z' : s === 'cessna' ? 'M935 42 L960 40 L966 140 L940 138 Z' : s === 'chasse' ? 'M906 37 L930 38 L900 138 L880 137 Z' : 'M960 34 L975 34 L962 100 L952 98 Z'} className={cl('derive') + ' av-g'} />}
        {P.volets && s !== 'helico' && s !== 'chasse' && <path d={s === 'cessna' ? 'M420 83 L446 84 L446 90 L420 90 Z' : 'M590 178 L632 176 L640 182 L598 192 Z'} style={{ transformOrigin: s === 'cessna' ? '420px 86px' : '590px 182px' }} className={cl('volets') + ' av-g av-baisse'} />}
        {P.spoilers && s !== 'helico' && s !== 'chasse' && s !== 'cessna' && <path d="M520 176 L556 174 L556 178 L520 180 Z" style={{ transformOrigin: '520px 178px' }} className={cl('spoilers') + ' av-g av-leve'} />}
        {act.size > 0 && actives.map((k) => P[k] && <g key={k}><path d={`M96 140 C ${96 + (P[k].pos[0] - 96) * 0.4} ${168}, ${96 + (P[k].pos[0] - 96) * 0.7} ${P[k].vis ? P[k].pos[1] : 170}, ${P[k].pos[0]} ${P[k].pos[1]}`} className={'av-fil' + (on ? ' on' : '')} /><circle cx="96" cy="140" r="6" className="av-src" /></g>)}
        {nb.filter(([k]) => choisir || act.has(k)).map(([k, p]) => <g key={k} className={cl(k) + ' av-m ' + p.f + (choisir ? ' cl' : '') + (p.vis ? '' : ' cache')} {...clic(k)}><title>{p.n}</title><circle cx={p.pos[0]} cy={p.pos[1]} r={act.has(k) ? 13 : 6.5} className="av-pt" />{choisir && <circle cx={p.pos[0]} cy={p.pos[1]} r="17" fill="transparent" />}</g>)}
        {etiq && actives.slice(0, 5).map((k, i) => { const p = P[k]; if (!p) return null; const y = 276 + (i % 2) * 16, x = Math.max(70, Math.min(930, p.pos[0])); return <g key={k} className="av-et"><path d={`M${p.pos[0]} ${p.pos[1] + 12} L${x} ${y - 12}`} /><text x={x} y={y} textAnchor="middle">{p.n}</text></g>; })}
      </g>}
      {haut && <g transform="translate(0 310)">
        <text x="12" y="16" className="av-t">{vue === 'so' ? 'VU DE DESSOUS' : 'VU DE DESSUS'}</text>
        {HAUT[s].map((d, i) => <path key={i} d={d} className="av-c" />)}
        {s === 'helico' && <g style={{ transformOrigin: '380px 210px' }} className={ON('rotor') ? 'av-tourne lent' : ''}>{[20, 110, 200, 290].map((r) => <rect key={r} x="380" y="206" width="196" height="8" rx="4" transform={`rotate(${r} 380 210)`} className={'av-pale' + (act.has('rotor') ? ' sel' : '')} />)}</g>}
        {s === 'ligne' && ([['mot1', 125], ['mot2', 295]] as const).map(([k, y]) => <g key={k} className={cl(k)}><rect x="335" y={y - 20} width="105" height="40" rx="16" className="av-c" /></g>)}
        {s === 'lear' && ([['mot1', 160], ['mot2', 260]] as const).map(([k, y]) => <g key={k} className={cl(k)}><rect x="690" y={y - 14} width="115" height="28" rx="12" className="av-c" /></g>)}
        {s !== 'helico' && s !== 'chasse' && ['', 'd'].map((c) => { const m = c ? 'translate(0 420) scale(1 -1)' : undefined, X = s === 'cessna' ? 428 : s === 'lear' ? 636 : 562; return <g key={c} transform={m}>
          <rect x={X} y={s === 'cessna' ? 110 : 104} width="17" height="68" className={cl('volets') + ' av-g av-sort'} /><rect x={X + (s === 'ligne' ? 34 : -2)} y="30" width="13" height="58" className={cl('ailerons') + ' av-g ' + (c ? 'av-monte' : 'av-desc')} />
          {P.becs && <path d="M362 170 L545 24 L536 20 L350 168 Z" className={cl('becs') + ' av-g av-becs'} />}{P.spoilers && <rect x={X - 22} y="98" width="16" height="62" className={cl('spoilers') + ' av-g av-flash'} />}<rect x="962" y="140" width="13" height="50" className={cl('profondeur') + ' av-g av-flash'} /></g>; })}
        {nb.filter(([k, p]) => p.haut && (choisir || act.has(k)) && (vue !== 'so' || DOS.has(k))).map(([k, p]) => <g key={k} className={cl(k) + ' av-m ' + p.f + (choisir ? ' cl' : '')} {...(choisir ? { onClick: () => choisir(k) } : {})}><title>{p.n}</title>{p.haut!.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={act.has(k) ? 12 : 6} className="av-pt" style={k === 'nav' ? { fill: ['#ff3b30', '#30d158', '#fff'][i] } : undefined} />)}</g>)}
      </g>}
    </svg>);
}
