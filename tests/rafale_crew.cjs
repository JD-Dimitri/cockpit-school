/* Régression du contrôleur d'équipage : exécute les fonctions du script injecté avec des doubles minimaux. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../frontend/src/legacy-ext/hublots.ts'), 'utf8');
const slice = (a,b) => src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const ctx = { ACK:'rafale', A:{kind:'fw',eye:[0,1.02,-3.55]}, S:{onGround:true,ph:0,th:0}, crashed:false,
  window:{__PS_PERSON__:()=>({visible:true})}, scene:{add(){},remove(){}}, T:{Group:class {}}, performance:{now:()=>1}, Math, Number, Date };
vm.createContext(ctx);
vm.runInContext(slice('  var CREW =','  /* ---------- zoom') + slice('  var SIT =','  function crewArt(){'),ctx);
vm.runInContext('prepCrew()',ctx);
assert.ok(ctx.window.__PS_POSTE_CREW__.fo,'Rafale tandem simulé');
const pos=ctx.window.__PS_POSTE_CREW__.pos; assert.equal(pos.fo[0],pos.cap[0]); assert.ok(Math.abs(pos.fo[2]-pos.cap[2]-1.5)<1e-8,'copilote derrière');
const h={obj:{rotation:{x:0,z:0}},mixer:{timeScale:1,update(){}},clips:[],play(n){this.clips.push(n)}};ctx.h=h;
const tick=()=>vm.runInContext('crewMotion(h, 30000)',ctx);
tick();assert.equal(h.__crewMode,'ground');assert.equal(h.clips.at(-1),'Sitting_Idle_Loop');
ctx.S.onGround=false;ctx.S.ph=.4;ctx.S.th=.2;tick();assert.equal(h.__crewMode,'flight');assert.equal(h.clips.at(-1),'Sitting_Idle_Loop');assert.equal(h.obj.rotation.z,-.048);
ctx.S.ph=8;ctx.S.th=-8;tick();assert.equal(h.obj.rotation.z,-.09);assert.equal(h.obj.rotation.x,.06);
ctx.crashed=true;tick();assert.equal(h.__crewMode,'crash');assert.equal(h.mixer.timeScale,0);assert.equal(h.obj.rotation.x,-.18);
const n=h.clips.length;for(let i=0;i<20;i++)tick();assert.equal(h.clips.length,n,'aucune animation périodique après crash');
ctx.crashed=false;ctx.S.onGround=true;tick();assert.equal(h.__crewMode,'ground');assert.equal(h.mixer.timeScale,1);assert.equal(h.obj.rotation.x,0);
ctx.ACK='a320';ctx.A.eye=[-.5,1.3,-4];vm.runInContext('prepCrew()',ctx);assert.ok(ctx.window.__PS_POSTE_CREW__.fo,'copilote civil conservé');
tick();assert.equal(h.__crewMode,'ground');ctx.crashed=true;tick();assert.equal(h.mixer.timeScale,0);ctx.crashed=false;tick();assert.equal(h.mixer.timeScale,1);
assert.match(src,/g\.position\.copy\(MODEL\.position\)/,'ancrage du pilote au modèle');
assert.match(src,/CREW\.g\.visible = \(near \|\| \(v === 'ck' && ACK !== 'rafale'\)\)/,'groupe masqué en caméra subjective Rafale');
console.log('PASS — Rafale tandem, phases sol/vol, inclinaison bornée, crash, relance, équipage civil et garde cockpit.');
