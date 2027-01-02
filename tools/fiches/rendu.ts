// Prépare trois passes (normales, profondeur, couleur) de trois vues sans perspective. Utilisé par tools/fiches/plans.py.
import * as THREE from 'three';
import { VOLS } from '../../frontend/src/cours/vols/vols';
import { avion } from '../../frontend/src/cours/vols/avions3d';
import { ANCIENS, ancien } from './anciens';
const W = window as unknown as Record<string, unknown>;
W.IDS = [...Object.keys(ANCIENS), ...new Set(VOLS.map((v) => v.avion))];
W.CHARGER = (id: string) => { const T = THREE; W.THREE = T; if (ANCIENS[id]) { const a = ancien(id), B = new T.Box3().setFromObject(a.g), t = B.getSize(new T.Vector3()), S = new T.Group(); /* proportions calées sur les cotes publiées */ a.g.scale.set(a.l / t.x, a.h / t.y, a.e / t.z); S.add(a.g); W.SUJET = S; W.ECART = [a.l / t.x, a.e / t.z, a.h / t.y]; return [a.l, a.e, a.h]; } const v = VOLS.find((x) => x.avion === id)!, a = avion(v); a.gens.forEach((p) => { p.g.visible = false; }); a.poste.visible = false; W.SUJET = a.g; return null; };
