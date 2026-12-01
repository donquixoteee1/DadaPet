'use strict';
(()=>{
 const group=new THREE.Group();K.scene.add(group);group.visible=false;
 const white=new THREE.MeshBasicMaterial({color:'#fffdf8'}),rim=new THREE.MeshBasicMaterial({color:'#b9b9bd'});
 const box=(w,h,z,mat,x,y,depth)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,z),mat);m.position.set(x,y,depth);group.add(m);return m;};
 box(.94,.045,.36,rim,0,0,0);box(.92,.025,.34,new THREE.MeshBasicMaterial({color:'#d6d7db'}),0,.025,0);
 const rows=['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];const caps=[],map={};
 rows.forEach((row,r)=>[...row].forEach((c,i)=>{const x=(i-(row.length-1)/2)*.083,z=(r-1.5)*.075;const cap=box(.071,.025,.061,white.clone(),x,.052,z);const code=/\d/.test(c)?'Digit'+c:'Key'+c;caps.push(cap);map[code]=cap;}));
 map.Space=box(.40,.025,.047,white.clone(),0,.052,.15);caps.push(map.Space);
 let shown=0,last=-100;const strikes=[{at:-100,target:K.V(-.2,.58,.63)},{at:-100,target:K.V(.2,.58,.63)}];
 K.typingBoard={group,strikes,get blend(){return shown;},press(code,t,side){last=t;const cap=map[code]||caps[side?7:3];side=cap.position.x<0?0:1;cap.userData.at=t;strikes[side]={at:t,target:K.V(cap.position.x,.59,cap.position.z+.64)};},update(t,dt,active){const target=active&&t-last<1.4?1:0;shown+=(target-shown)*(1-Math.exp(-dt*(target?12:5)));group.visible=shown>.01;group.scale.setScalar(.8*Math.max(.001,shown));group.position.set(0,.8*.50-.08*(1-shown),.8*.64);for(const cap of caps){const age=t-(cap.userData.at??-100),p=age<.22?Math.sin(Math.PI*Math.max(0,age)/.22):0;cap.position.y=.052-p*.018;cap.material.color.set(p>.15?'#d5e5ec':'#fffdf8');}}};
})();
