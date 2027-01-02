(()=>{ const C=__PS_CAB2__, S2=C.seats, fl=S2.floor, out=[]; const v=new THREE.Vector3();
 const ids=Object.keys(C.art).slice(0,6);
 ids.forEach(id=>{ const h=C.art[id], p=C.list.find(q=>q.id===id), s=p.s, w=s.sw*0.92, dep=0.5;
  const boxes={cush:[s.x-w/2,s.x+w/2,fl+0.39,fl+0.51,s.z-dep/2,s.z+dep/2], back:[s.x-w/2,s.x+w/2,fl+0.51,fl+1.23,s.z+dep/2-0.02,s.z+dep/2+0.10],
   armL:[s.x-w/2-0.045,s.x-w/2+0.005,fl+0.635,fl+0.685,s.z-0.21,s.z+0.21], armR:[s.x+w/2-0.005,s.x+w/2+0.045,fl+0.635,fl+0.685,s.z-0.21,s.z+0.21], floor:[-99,99,fl-0.5,fl,-999,999], front:[s.x-w/2,s.x+w/2,fl+0.51,fl+1.23,s.z-0.79+dep/2-0.02,s.z-0.79+dep/2+0.10]};
   /* 27/12/2026 : les dossiers s'inclinent (demande de l'auteur : passagers adossés). On mesure donc contre le vrai dossier, tourné autour de sa charnière,
     et non plus contre une boîte verticale. Mousse du dossier : même tolérance que l'assise (4 cm), au-delà c'est une traversée. */
  const DS=s.lot&&s.inc!=null&&window.__PS_SIEGES__; let zf=0; if(DS){ delete boxes.back; const G=s.lot.d.geometry.attributes.position, L=[]; for(let i=0;i<G.count;i++) if(Math.abs(G.getX(i))<0.12&&G.getY(i)>0.12&&G.getY(i)<0.55) L.push(G.getZ(i)); zf=Math.min(...L); }
  const cnt={}, dep2={}; Object.keys(boxes).concat('back').forEach(k=>{cnt[k]=0;dep2[k]=0});
  let ymin=9, zmin=9; h.obj.updateMatrixWorld(true);
  const M4=new THREE.Matrix4(), tv=new THREE.Vector3(), acc=new THREE.Vector3(), b0=new THREE.Vector3();
  const dqf=A=>A.normalized?(A.array instanceof Int16Array?1/32767:A.array instanceof Uint16Array?1/65535:A.array instanceof Int8Array?1/127:1/255):1;
  h.obj.traverse(o=>{ if(!o.isSkinnedMesh||!o.visible) return; const P=o.geometry.attributes.position, SI=o.geometry.attributes.skinIndex, SW=o.geometry.attributes.skinWeight, dq=dqf(P), dw=dqf(SW), bs=o.skeleton.bones, bi=o.skeleton.boneInverses;
   for(let i=0;i<P.count;i+=3){ b0.fromBufferAttribute(P,i).multiplyScalar(dq).applyMatrix4(o.bindMatrix); acc.set(0,0,0); let ws=0;
    for(let k=0;k<4;k++){ const w=[SW.getX(i),SW.getY(i),SW.getZ(i),SW.getW(i)][k]*dw; if(!w) continue; ws+=w; const j=[SI.getX(i),SI.getY(i),SI.getZ(i),SI.getW(i)][k]; M4.multiplyMatrices(bs[j].matrixWorld,bi[j]); tv.copy(b0).applyMatrix4(M4).multiplyScalar(w); acc.add(tv); }
    if(ws<=0) continue; v.copy(acc).divideScalar(ws); S2.g.worldToLocal(v);
    ymin=Math.min(ymin,v.y-fl); zmin=Math.min(zmin,v.z-s.z);
    if(DS){ const y=v.y-(fl+__PS_SIEGES__.HY-0.02-(__PS_SIEGES__.drop||0)), z=v.z-(s.z+__PS_SIEGES__.HZ), c=Math.cos(s.inc), q=Math.sin(s.inc), yl=y*c+z*q, zl=z*c-y*q, d=zl-zf; if(Math.abs(v.x-s.x)<0.16&&yl>0.05&&yl<0.62&&d>0&&d<0.3){ dep2.back=Math.max(dep2.back,+d.toFixed(3)); if(d>0.04) cnt.back++; } }
    for(const k in boxes){ const B=boxes[k]; if(v.x>B[0]&&v.x<B[1]&&v.y>B[2]&&v.y<B[3]&&v.z>B[4]&&v.z<B[5]){ cnt[k]++; const d=Math.min(v.x-B[0],B[1]-v.x,v.y-B[2],B[3]-v.y,v.z-B[4],B[5]-v.z); dep2[k]=Math.max(dep2[k],+d.toFixed(3)); } } } });
  const bp=n=>{ const b=h.obj.getObjectByName(n); if(!b) return null; b.getWorldPosition(v); S2.g.worldToLocal(v); return [+(v.x-s.x).toFixed(2),+(v.y-fl).toFixed(2),+(v.z-s.z).toFixed(2)]; };
  out.push({skin: (()=>{let c=null; h.obj.traverse(o=>{ if(o.isSkinnedMesh&&o.material&&o.material.userData.cols) c=o.material.userData.cols[2].getHexString(); }); return c;})(), mt:(()=>{let c=null; h.obj.traverse(o=>{ if(o.isSkinnedMesh&&o.material&&o.material.userData.cols) c=[o.material.type,o.material.metalness,o.material.roughness,o.material.color.getHexString(),!!o.material.map,o.material.emissive&&o.material.emissive.getHexString(), !!o.material.envMap]; }); return c;})(), id, cnt, dep2, ymin:+ymin.toFixed(2), zmin:+zmin.toFixed(2), pel:bp('pelvis'), knee:bp('calf_l'), foot:bp('foot_l'), hand:bp('hand_l'), handR:bp('hand_r'), elb:bp('lowerarm_l')}); });
 return out; })()
