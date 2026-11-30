'use strict';
(()=>{
 const root=new THREE.Group();K.scene.add(root);
 const grey=new THREE.MeshBasicMaterial({color:'#595a5c'}),ink=new THREE.MeshBasicMaterial({color:'#252527',side:THREE.BackSide}),red=new THREE.MeshBasicMaterial({color:'#ec101c',side:THREE.FrontSide}),white=new THREE.MeshBasicMaterial({color:'#fff7e7'}),black=new THREE.MeshBasicMaterial({color:'#080809'});
 function painted(material,strength){material.onBeforeCompile=shader=>{shader.vertexShader='varying vec3 paintPosition;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaintPosition=position;');shader.fragmentShader='varying vec3 paintPosition;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nfloat grain=fract(sin(dot(floor(paintPosition.xy*900.0),vec2(12.9898,78.233)))*43758.5453); diffuseColor.rgb *= 1.0-${strength.toFixed(3)}*(grain-.2);`);};material.customProgramCacheKey=()=>String(strength);}
 painted(red,.035);painted(grey,.012);
 function oval(parent,mat,x,y,z,sx,sy,sz,edge=true){const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);if(edge){const border=new THREE.Mesh(mesh.geometry,ink);border.scale.setScalar(1.025);mesh.add(border);}return mesh;}
 // All body parts share one rig, so lying is a whole-body pose instead of a head sinking into a torso.
 const rig=new THREE.Group();root.add(rig);
 // Continuous sculpted silhouettes, rather than separate spheres for ankles and feet.
 function sculpt(parent,points,depth=.15){const shape=new THREE.Shape();shape.moveTo(...points[0]);for(let i=1;i<points.length;i+=3)shape.bezierCurveTo(...points[i],...points[i+1],...points[i+2]);shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.018,bevelThickness:.015,bevelSegments:2,curveSegments:16});g.translate(0,0,-depth/2);const mesh=new THREE.Mesh(g,grey);parent.add(mesh);const border=new THREE.Mesh(g,ink);border.scale.set(1.025,1.015,1.06);mesh.add(border);return mesh;}
 const body=sculpt(rig,[[0,.48],[-.2,.43],[-.29,.48],[-.28,.66],[-.3,.85],[-.23,1.05],[0,1.07],[.23,1.05],[.3,.85],[.28,.66],[.29,.48],[.2,.43],[0,.48]]);
 body.scale.set(.8,.88,1);
 const legs=[-1,1].map(side=>{const leg=sculpt(rig,[[-.085,.52],[-.10,.38],[-.075,.20],[-.11,.09],[-.19,.07],[-.18,.015],[-.12,.01],[-.06,-.005],[.08,.005],[.09,.03],[.095,.20],[.065,.37],[.085,.52],[.04,.54],[-.04,.54],[-.085,.52]],.13);leg.position.x=side*.125;leg.scale.x=side===-1?.82:-.82;const toes=[-.14,-.055,.03].map((x,i)=>oval(leg,grey,x,.025,.12,.044,i===1?.045:.038,.05));leg.userData.toes=toes;return leg;});
 const arms=[-1,1].map(s=>{const upper=oval(rig,grey,s*.28,.72,.01,.09,.27,.10);const paw=oval(rig,grey,s*.38,.47,.035,.10,.115,.105);const fingers=[-1,0,1].map(spread=>{const finger=oval(paw,grey,spread*.8,spread===0?-.88:-.5,.30,.3,spread===0?.51:.45,.37);finger.rotation.z=spread*.7;return finger;});return {upper,paw,fingers,s};});
 const head=new THREE.Group();head.position.set(0,1.32,.24);rig.add(head);head.scale.setScalar(.75);
 const skull=oval(head,grey,0,0,-.05,.19,.19,.11);const petals=[];
 // Dense longitudinal strips let the entire skin bend. Inner surface, grey backing and teeth
 // use exactly the same mapping, including its local normal: no detached decals when curled.
 function bend(x,y,z,c){const start=.28,v=Math.max(0,y-start);if(Math.abs(c)<.001||v===0)return new THREE.Vector3(x,y,z);let by=start,bz=0;const steps=20,h=v/steps;for(let i=0;i<steps;i++){const q=(i+.5)*h;const angle=c*q*q/.64;by+=Math.cos(angle)*h;bz+=Math.sin(angle)*h;}const a=c*v*v/.64;return new THREE.Vector3(x*(1-.045*c*v),by-z*Math.sin(a),bz+z*Math.cos(a));}
 function width(t){return .016+.32*Math.pow(Math.sin(Math.PI*t),.72)*(1+.035*Math.sin(t*17)+.018*Math.cos(t*31));}
 function surface(inner){const pos=[],indices=[];for(let j=0;j<=40;j++){const t=j/40,y=.11+t*.91;for(let k=0;k<=12;k++){const x=(k/6-1)*width(t)*(inner?.86:1);pos.push(x,inner?.13+t*.85:y,inner?.034:0);}}for(let j=0;j<40;j++)for(let k=0;k<12;k++){const a=j*13+k;indices.push(a,a+1,a+13,a+1,a+14,a+13);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();return g;}
 for(let i=0;i<5;i++){
  const pivot=new THREE.Group();pivot.rotation.z=i*Math.PI*2/5+[0,.025,-.035,.02,-.025][i];head.add(pivot);const lobe=new THREE.Group();lobe.scale.set([.92,1.04,.99,1.04,1][i],[1.02,.97,1,1.03,.98][i],1);pivot.add(lobe);
  const backMat=grey.clone();backMat.side=THREE.DoubleSide;
  const shell=new THREE.Mesh(surface(false),backMat),inside=new THREE.Mesh(surface(true),red);lobe.add(shell,inside);
  const borderPoints=[];for(let j=0;j<=40;j++){const t=j/40;borderPoints.push(new THREE.Vector3(-width(t),.11+t*.91,.001));}for(let j=40;j>=0;j--){const t=j/40;borderPoints.push(new THREE.Vector3(width(t),.11+t*.91,.001));}
  // Closed shallow volume: rear skin plus rounded sidewall, all bent in the same rest space.
  const rearGeometry=surface(false);rearGeometry.translate(0,0,-.055);
  const rear=new THREE.Mesh(rearGeometry,new THREE.MeshBasicMaterial({color:'#515254',side:THREE.BackSide}));lobe.add(rear);
  const edgePos=[],edgeColor=[],edgeIndex=[],N=borderPoints.length;
  for(let row=0;row<=6;row++){const f=row/6,z=-.055+f*.055,bulge=Math.sin(f*Math.PI)*.009;for(const v of borderPoints){const direction=v.clone().sub(new THREE.Vector3(0,.56,0)).normalize();edgePos.push(v.x+direction.x*bulge,v.y+direction.y*bulge,z);const shade=.24+.10*Math.sin(f*Math.PI);edgeColor.push(shade,shade+.005,shade+.012);}}
  for(let row=0;row<6;row++)for(let j=0;j<N;j++){const a=row*N+j,b=row*N+(j+1)%N;edgeIndex.push(a,b,a+N,b,b+N,a+N);}
  const edgeGeometry=new THREE.BufferGeometry();edgeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(edgePos,3));edgeGeometry.setAttribute('color',new THREE.Float32BufferAttribute(edgeColor,3));edgeGeometry.setIndex(edgeIndex);
  const edge=new THREE.Mesh(edgeGeometry,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));lobe.add(edge);
  const border=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(borderPoints),new THREE.LineBasicMaterial({color:'#242426'}));lobe.add(border);
  // Deterministic irregular strokes, not a grid: baked local paint moves with the skin.
  let seed=1337+i*971;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const innerPoints=borderPoints.map(v=>new THREE.Vector3(v.x*.86,.13+(v.y-.11)/.91*.85,.037));
  const lip=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(innerPoints),new THREE.LineBasicMaterial({color:'#9d0e17'}));lobe.add(lip);
  const teeth=[];for(let n=0;n<115;n++){const t=.11+rand()*.78,y=.13+t*.85,x=(rand()*2-1)*width(t)*.68;const z=.046;const tooth=oval(lobe,white,x,y,z,.004+rand()*.003,.010+rand()*.011,.003,false);teeth.push({mesh:tooth,x,y,z,roll:-x*2+(rand()-.5)*.7});}
  const meshes=[shell,inside,rear,edge,border,lip];meshes.forEach(m=>m.userData.rest=m.geometry.attributes.position.array.slice());
  lobe.userData={shell,rear,edge,meshes,teeth,curl:0};petals.push(lobe);
 }
 const center=new THREE.Group();head.add(center);
 oval(head,new THREE.MeshBasicMaterial({color:'#861820'}),0,0,.05,.175,.175,.027,false);
 oval(center,black,0,0,.06,.14,.14,.035,false);for(let i=0;i<11;i++){const a=i*Math.PI*2/11;oval(center,white,Math.sin(a)*.15,Math.cos(a)*.15,.09,.018,.021,.012,false);}
 function curlPetal(p,c){for(const mesh of p.userData.meshes){const a=mesh.geometry.attributes.position,r=mesh.userData.rest;for(let i=0;i<a.count;i++){const v=bend(r[i*3],r[i*3+1],r[i*3+2],c);a.setXYZ(i,v.x,v.y,v.z);}a.needsUpdate=true;mesh.geometry.computeBoundingSphere();}for(const tooth of p.userData.teeth){tooth.mesh.position.copy(bend(tooth.x,tooth.y,tooth.z,c));tooth.mesh.rotation.set(c*Math.pow(Math.max(0,tooth.y-.28),2)/.64,0,tooth.roll);}}
 // Rest-space deformation keeps outlines attached and avoids accumulating vertex drift.
 const softMeshes=[body,...legs,...arms.map(a=>a.upper)];
 softMeshes.forEach(m=>m.userData.softRest=m.geometry.attributes.position.array.slice());
 function soften(mesh,shift,depth,kind){const a=mesh.geometry.attributes.position,r=mesh.userData.softRest;for(let i=0;i<a.count;i++){const x=r[i*3],y=r[i*3+1],z=r[i*3+2];const u=kind==='arm'?Math.max(0,1-y*y):K.clamp((y-(kind==='body'?.48:.04))/(kind==='body'?.59:.48),0,1);const weight=kind==='arm'?u:u*u*(3-2*u);a.setXYZ(i,x+shift*weight,y,z+depth*weight);}a.needsUpdate=true;mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();}
 K.dada={root,rig,body,legs,head,center,petals,arms,curlPetal,soften,petMeshes:[skull,...petals.flatMap(p=>[p.userData.shell,p.userData.rear,p.userData.edge])],dragMeshes:[body,...legs,...arms.flatMap(a=>[a.paw,a.upper])]};
})();
