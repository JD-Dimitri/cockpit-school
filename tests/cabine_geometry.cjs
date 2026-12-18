/* Node geometry regression test (Three r128, real rig and animations, no WebGL).
 * Run after npm ci in frontend: node tests/cabine_geometry.cjs
 * Optional THREE_PATH / RIG_DIR / GLTF_PATH for equivalent local copies. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const THREE = require(process.env.THREE_PATH || path.join(root, 'frontend/node_modules/three'));
assert.equal(THREE.REVISION, '128');
global.THREE = THREE; global.window = global; global.self = global;
vm.runInThisContext(fs.readFileSync(process.env.GLTF_PATH || path.join(root, 'frontend/src/vendor/GLTFLoader.r128.txt'), 'utf8'));
const dir = process.env.RIG_DIR || path.join(root, 'frontend/assets/r3di');
// Textures are not used in numerical skeleton tests; keep the exact binary geometry and animation buffers.
function glb(f) {
  const b = fs.readFileSync(path.join(dir, f + '.glb')), n = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20+n));
  delete j.images; delete j.samplers; delete j.textures;
  for (const m of j.materials || []) { delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture; if (m.pbrMetallicRoughness) { delete m.pbrMetallicRoughness.baseColorTexture; delete m.pbrMetallicRoughness.metallicRoughnessTexture; } }
  let json = Buffer.from(JSON.stringify(j)); json = Buffer.concat([json, Buffer.alloc((4-json.length%4)%4, 32)]);
  const header = Buffer.alloc(20); header.write('glTF'); header.writeUInt32LE(2,4); header.writeUInt32LE(20+json.length+b.length-20-n,8); header.writeUInt32LE(json.length,12); header.writeUInt32LE(0x4e4f534a,16);
  const v = Buffer.concat([header,json,b.subarray(20+n)]); return v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength);
}
const load = f => new Promise((resolve,reject) => new THREE.GLTFLoader().parse(glb(f),'',resolve,reject));
const files = ['cabine', 'humains', 'hublots', 'carte'];
function source(f) { return fs.readFileSync(path.join(root, 'frontend/src/legacy-ext', f+'.ts'), 'utf8').split('String.raw`')[1].split('})();`;')[0]+'})();'; }
for (const f of files) new vm.Script(source(f));
const cab = source('cabine');
const context = { THREE, window:{}, CABIN:{}, document:{createElement:()=>({}),head:{appendChild(){}}}, setInterval(){}, addEventListener(){}, Number, Math, Set, console };
context.window = context; vm.createContext(context); vm.runInContext(cab, context);
const C = context.__PS_CAB2__;
vm.runInContext(source('carte'),context); const M=context.__PS_MAP2__;
assert.equal(M.terrainMeters(128,0,0),0); assert.equal(M.terrainMeters(137,219,68),2523.265625);
assert.equal(M.reliefVisible(9999,7),true); assert.equal(M.reliefVisible(10000,7),false); assert.equal(M.reliefVisible(5000,6),false);
assert.equal(C.activityFor(.2, 0, true, false), 'attache');
const states = new Set(Array.from({length:400}, (_,i)=>C.activityFor(i/400, 123456789, true, true)));
for (const state of ['couverture','repos','video','discussion','calme']) assert(states.has(state),state);
assert.equal(C.activityFor(.234,1234567,true,true),C.activityFor(.234,1234567,true,true));
// Navigation : aucun obstacle masqué, aucun déplacement hors limites et changement effectif de vue.
const g = new THREE.Group(), wall=new THREE.Mesh(new THREE.BoxGeometry(3,2,0.1),new THREE.MeshBasicMaterial()); g.add(wall);
const cam={rows:[{z:0},{z:1}],x:0,z:0.2,zmin:-0.3,zmax:1.5,back:true,w:3}; let pos=1,now=0; const frames=[];
Object.assign(context,{ACK:'a320',view:'cab',performance:{now:()=>now},requestAnimationFrame:f=>(frames.push(f),frames.length),cancelAnimationFrame(){},setView:v=>{context.view=v;}});
context.CABIN={cam:()=>cam,pos:()=>pos,setPos:v=>{assert(v>=cam.zmin-1e-8 && v<=cam.zmax+1e-8);pos=v;}};
C.seats={k:'a320',g,floor:0,dimensions:{small:false}};C.cockpitDoor();
for(let i=0;i<50&&frames.length;i++){now+=100;frames.shift()();}
assert.equal(context.view,'ck'); assert.equal(wall.visible,true); assert.equal(C.door().open,0); assert(Math.abs(pos-cam.zmin)<1e-8);
// Le service est interdit pendant la consigne ceinture et au sol.
Object.assign(context,{S:{onGround:false,alt:4000,lat:0,lon:0},elevAt:()=>0,FT:0.3048,SYS:{belts:'ON'}});
assert.equal(C.serviceAllowed(),false);context.SYS.belts='OFF';assert.equal(C.serviceAllowed(),true);context.S.onGround=true;assert.equal(C.serviceAllowed(),false);
(async()=>{
 const [a,b] = await Promise.all(['anim_1','anim_2'].map(load)); const clips = a.animations.concat(b.animations).filter(c=>/^Sitting_.*Loop$/.test(c.name)); assert.equal(clips.length,3);
 let count=0;
 for (const f of ['ubc_m','ubc_f']) for (const scale of [0.62,0.97,1.05]) {
  const {scene:obj}=await load(f); obj.scale.setScalar(scale); const mixer = new THREE.AnimationMixer(obj); const hip = obj.getObjectByName('pelvis'); assert(hip);
  for (const clip of clips) {
   mixer.stopAllAction(); mixer.clipAction(clip).play(); mixer.update(0);
   const seat={s:{x:1.2,z:-3}}; assert(C.seatAnchor({obj,mixer},seat,{floor:4}));
   for(let i=0;i<20;i++){ mixer.setTime(clip.duration*i/20); obj.updateMatrixWorld(true); const p=hip.getWorldPosition(new THREE.Vector3()); assert(p.distanceTo(new THREE.Vector3(1.2,4.6,-2.94))<0.08, `${f} ${clip.name}: ${p.toArray()}`); count++; }
  }
 }
 console.log(`${count} poses réelles : bassin aligné ; 5 activités distinctes ; scripts injectés valides.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
