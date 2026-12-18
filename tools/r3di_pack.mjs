// R3DI : réduit les packs Quaternius « Universal Animation Library » 1 et 2 (CC0) pour le web : animations retenues, maillages quantifiés.
// Usage : cd un dossier avec @gltf-transform/core, extensions, functions installés ; QUATERNIUS=chemin node tools/r3di_pack.mjs ; copier les .glb dans frontend/assets/r3di/
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, resample, quantize, dedup } from '@gltf-transform/functions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
// Source : dépôt public CC0 github.com/tilakpatell/tilakverse-assets (dossier quaternius/), ou quaternius.com
const B = process.env.QUATERNIUS || './quaternius';
async function cut(src, keep, out, dropMesh) {
  const d = await io.read(src), r = d.getRoot();
  r.listAnimations().forEach(a => { if (!keep.includes(a.getName())) { a.listChannels().forEach(c => c.dispose()); a.listSamplers().forEach(s => { const i = s.getInput(), o = s.getOutput(); s.dispose(); }); a.dispose(); } });
  if (dropMesh) r.listNodes().forEach(n => { if (n.getMesh()) { n.getMesh().dispose(); n.setMesh(null); n.setSkin(null); } });
  await d.transform(prune({ propertyTypes: ['accessor','node','mesh','material','texture','bufferView','animation'] }), resample({ tolerance: 0.002 }), dedup(), prune({ propertyTypes: ['accessor','material','texture'] }), quantize({ quantizeNormal: 10, quantizePosition: 14, quantizeTexcoord: 12, quantizeWeight: 8 }));
  await io.write(out, d);
  console.log(out, r.listAnimations().map(a => a.getName()).join(','));
}
await cut(`${B}/universal-animation-library/Unreal-Godot/UAL1.glb`, ['Idle_Loop','Walk_Loop','Walk_Formal_Loop','Sitting_Enter','Sitting_Idle_Loop','Sitting_Talking_Loop','Sitting_Nodding_Loop','Sitting_Exit','Idle_Talking_Loop','Interact','PickUp_Table','Turn90_L','Turn90_R','Idle_LookAround_Loop'], 'humain_m.glb');
await cut(`${B}/universal-animation-library-2/Unreal-Godot/UAL2.glb`, ['Walk_Carry_Loop','Idle_TalkingPhone_Loop','Idle_FoldArms_Loop','Yes','Chest_Open'], 'anim_2.glb', true);
await cut(`${B}/universal-animation-library-2/Female Mannequin/Unreal-Godot/Mannequin_F.glb`, [], 'humain_f.glb');
