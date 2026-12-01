'use strict';
(()=>{
 const s=new DadaState(),d=K.dada,opts={sleepAfter:60,sound:false};let cursor={x:innerWidth/2,y:innerHeight/2},last=performance.now()/1000,pose=0,hit=null;s.lastInput=last;s.ticks=0;
 const post=m=>window.webkit?.messageHandlers?.cat?.postMessage(m);
 const ray=new THREE.Raycaster();
 function hitTest(x,y){K.scene.updateMatrixWorld(true);ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),K.camera);if(ray.intersectObjects(d.petMeshes,true).length)return 'pet';if(ray.intersectObjects(d.dragMeshes,true).length)return 'body';return 'none';}
 let groundY=0,running=false,crouching=false,turn=0,crouch=0,runBlend=0,runPhase=0,jumpAt=-100,clickTimer=null,clickCount=0,crouchUntil=-100,pressed=false,hovered=-1,hoverPoint={x:-999,y:-999},bodyTouch=0;const armTouch=[0,0],legTouch=[0,0];const bounds=new THREE.Box3();
 const spine=new K.Spring(0,2.1,.8),chest=new K.Spring(0,2.6,.85),compression=new K.Spring(0,3.5,.8),headLag=new K.Spring(0,1.7,.8);
 let previousYaw=0,previousPitch=0,turnEnergy=0,autoPetal=-1,autoStart=-100,autoDuration=1,autoPeak=2,nextAuto=0;const centerPulse=new K.Spring(1,2.3,.8);
 let driftTarget=0,nextDrift=0;const drift=new K.Spring(0,.45,1);
 const now=()=>performance.now()/1000;
 window.cat={state:s,togglePose(){running=!running;crouching=false;jumpAt=-100;s.input(now());},click(){clearTimeout(clickTimer);clickCount++;if(clickCount>=3){clickCount=0;clickTimer=null;this.action('crouch');return;}clickTimer=setTimeout(()=>{const count=clickCount;clickCount=0;clickTimer=null;if(count===2)this.togglePose();else this.action('jump');},280);},action(name){clearTimeout(clickTimer);clickTimer=null;s.input(now());if(name==='crouch'){running=false;jumpAt=-100;crouching=true;crouchUntil=now()+1.8;}else if(name==='run'){this.togglePose();}else if(name==='jump'){running=false;crouching=false;jumpAt=now();}},pointerDown(){pressed=true;},pointerUp(){pressed=false;this.click();},pointerCancel(){pressed=false;clearTimeout(clickTimer);clickTimer=null;clickCount=0;},key(code,down){if(down){const t=now();s.key(t);K.typingBoard.press(code,t,s.side);}},mouseMove(dx,dy){if(Math.abs(dx)+Math.abs(dy)>.5)s.input(now());},mouseButton(down){if(down)s.input(now());},cursor(x,y){cursor={x,y};},pet(down){s.pet(down,now());},options(o){Object.assign(opts,o);s.sleepAfter=Number(opts.sleepAfter);K.sound.enabled=!!opts.sound;K.renderer.domElement.style.opacity=K.clamp(Number(opts.opacity)||1,.3,1);},memory(){},saveMemory(){},friend(){},friendEvent(){},hitTest,sleepNow(){s.lastInput=now()-s.sleepAfter-1;},annoyNow(){s.slamUntil=now()+1.4;},curiousNow(){s.input(now());},test(n){if(n==='sleep'||n==='board')this.sleepNow();if(n==='annoy')this.annoyNow();},reset(){s.input(now());s.petting=false;s.slamUntil=0;running=false;crouching=false;jumpAt=-100;this.pointerCancel();}};

 function frame(){if(s.exited)return;const t=now(),dt=Math.min(.05,t-last);last=t;const mode=s.tick(t);s.ticks++;
 if(running)s.input(t);const rest=mode==='sleep'&&!running;const blend=1-Math.exp(-dt*4);pose=0;runBlend+=((running?1:0)-runBlend)*(1-Math.exp(-dt*4));runPhase+=dt*11.5*runBlend;
 if(crouching&&t>crouchUntil)crouching=false;
 turn+=(0-turn)*(1-Math.exp(-dt*4));crouch+=((crouching?1:0)-crouch)*blend;
 K.typingBoard.update(t,dt,!rest&&!running&&!crouching&&t-jumpAt>1);
 if(t>nextDrift){driftTarget=(Math.random()-.5)*.34;nextDrift=t+2.5+Math.random()*3;}const idleYaw=drift.step(rest||pressed?0:driftTarget,dt);
 const roll=0,bend=0;const stride=Math.sin(runPhase),bounce=.055*(1-Math.cos(runPhase*2))*runBlend;
 const age=t-jumpAt;let jump=0,squash=0;
 if(age>=0&&age<.16)squash=Math.sin(age/.16*Math.PI/2)*.12;
 else if(age<.68&&age>=.16){const f=(age-.16)/.52;jump=1.28*f*(1-f);squash=-.045*Math.sin(f*Math.PI);}
 else if(age>=.68&&age<.94)squash=.09*Math.sin((age-.68)/.26*Math.PI);
 squash=compression.step(squash,dt);
 const sway=spine.step(.075*Math.sin(t*1.45)*(1-pose)*(1-crouch)-.12*bend+bodyTouch*.055,dt);
 const hunch=chest.step(.14*bend+.12*crouch+.06*bodyTouch,dt);
 const lag=headLag.step(sway,dt);
 d.soften(d.body,sway,hunch,'body');
 d.rig.position.set(.88*roll,groundY,.10*roll);d.rig.rotation.set(-.13*crouch+.15*runBlend,turn,.025*stride*runBlend+Math.sin(t*1.45)*.009);
 d.rig.scale.set(.8*(1+squash*.35),.8*(1-squash-.13*bend),.8);
 d.head.position.x=lag;d.head.position.z=.24+hunch;
 d.head.position.y=1.32-.30*crouch-.035*runBlend*Math.sin(runPhase*2-.5);
 // Pointer is supplied in window-relative pixels, including positions outside the window.
 const headScreen=d.head.getWorldPosition(K.V()).project(K.camera);
 const dx=(cursor.x-(headScreen.x+1)*innerWidth/2)/Math.max(120,innerWidth*.65);
 const dy=(cursor.y-(1-headScreen.y)*innerHeight/2)/Math.max(120,innerHeight*.65);
 d.head.rotation.y+=(K.clamp(dx*.6+idleYaw,-.52,.52)*(1-crouch)*(rest?0:1)-d.head.rotation.y)*(1-Math.exp(-dt*6));
 d.head.rotation.x+=((rest?.22:K.clamp(dy*.45,-.30,.32)*(1-crouch)+.22*crouch)-d.head.rotation.x)*(1-Math.exp(-dt*6));
 d.head.rotation.z=-lag*.35+Math.sin(t*1.8-.4)*.014+(mode==='pet'?Math.sin(t*4)*.035:0);
 const angularSpeed=Math.hypot(d.head.rotation.y-previousYaw,d.head.rotation.x-previousPitch)/Math.max(dt,.001);previousYaw=d.head.rotation.y;previousPitch=d.head.rotation.x;
 turnEnergy+=(Math.min(1,angularSpeed*.6)-turnEnergy)*(1-Math.exp(-dt*5));
 if(angularSpeed>.15&&!pressed&&!rest&&t>nextAuto&&Math.random()<1-Math.exp(-dt*1.1)){autoPetal=Math.floor(Math.random()*5);autoStart=t;autoDuration=.9+Math.random()*.6;autoPeak=1.7+Math.random()*.9;nextAuto=t+autoDuration+.8+Math.random()*1.4;}
 const autoProgress=K.clamp((t-autoStart)/autoDuration,0,1);const autoCurl=autoPeak*Math.pow(Math.sin(autoProgress*Math.PI),2);
 s.autoPetal=autoCurl>.01?autoPetal:-1;
 const coreTarget=1.025-.17*(.5+.5*Math.sin(t*1.9))-.045*turnEnergy-(mode==='pet'?.025:0);
 const coreScale=centerPulse.step(coreTarget,dt);d.center.scale.set(coreScale,coreScale,1+.35*(1-coreScale));d.center.position.z=-.065*(1-coreScale);
 d.body.position.y=-.25*crouch;d.body.scale.y=.88*(1+Math.sin(t*2)*.009-bodyTouch*.04);
 K.scene.updateMatrixWorld(true);ray.setFromCamera(new THREE.Vector2(cursor.x/innerWidth*2-1,1-cursor.y/innerHeight*2),K.camera);
 const touches=ray.intersectObjects(d.petals.map(p=>p.userData.shell),false);if(Math.hypot(cursor.x-hoverPoint.x,cursor.y-hoverPoint.y)>3){hovered=touches.length?d.petals.findIndex(p=>p.userData.shell===touches[0].object):-1;hoverPoint={...cursor};}
 d.petals.forEach((p,i)=>{const target=mode==='sleep'?2.3:i===hovered&&!pressed?4.2:mode==='pet'?2.1:pose>.5?.8:.06+Math.sin(t*1.8+i)*.04+(i===autoPetal?autoCurl:0);p.userData.velocity=p.userData.velocity||0;const h=dt/4;for(let k=0;k<4;k++){p.userData.velocity+=((target-p.userData.curl)*85-p.userData.velocity*15)*h;p.userData.curl=K.clamp(p.userData.curl+p.userData.velocity*h,-.05,4.4);}d.curlPetal(p,p.userData.curl);});
 const hits=ray.intersectObjects(d.dragMeshes,true);const touched=hits.length?hits[0].object:null;
 const approach=(v,target)=>v+(target-v)*(1-Math.exp(-dt*8));
 bodyTouch=approach(bodyTouch,!pressed&&touched===d.body?1:0);
 d.arms.forEach((a,i)=>{armTouch[i]=approach(armTouch[i],!pressed&&(touched===a.paw||touched===a.upper||a.fingers.includes(touched))?1:0);const reach=armTouch[i];const swing=Math.sin(runPhase+(i?Math.PI:0))*runBlend;const support=Math.sin(pose*Math.PI);const desired=K.V(a.s*(.38+.09*reach+.08*support)+lag*.55,.48+.17*reach-.07*support-.20*crouch+.12*runBlend+.09*swing,.035+.12*reach+.12*crouch+hunch*.4-.25*swing);const board=K.typingBoard,strike=board.strikes[i],tap=Math.exp(-Math.max(0,t-strike.at)*15);desired.lerp(K.V(strike.target.x,strike.target.y+.065*(1-tap),strike.target.z),board.blend);if(!a.follow)a.follow=new K.Spring(a.paw.position,2.5,.8);a.follow.hz=2.5+runBlend*2+K.typingBoard.blend*6;a.paw.position.copy(a.follow.step(desired,dt));const shoulder=K.V(a.s*.22+sway*.8,.89-.25*crouch,hunch*.8),end=a.paw.position.clone();a.upper.position.copy(shoulder).add(end).multiplyScalar(.5);a.upper.scale.set(.09,shoulder.distanceTo(end)/2+.025,.10);a.upper.quaternion.setFromUnitVectors(K.V(0,1,0),end.sub(shoulder).normalize());d.soften(a.upper,a.s*(.14+.13*support),.12+.20*reach,'arm');});
 d.legs.forEach((leg,i)=>{legTouch[i]=approach(legTouch[i],!pressed&&(touched===leg||leg.userData.toes.some(toe=>toe===touched||toe.children.includes(touched)))?1:0);d.soften(leg,sway*.16,.10*crouch+.04*bend,'leg');leg.scale.y=1-.5*crouch;const swing=Math.sin(runPhase+(i?Math.PI:0))*runBlend;leg.rotation.x=-.23*legTouch[i]+.5*crouch+.72*swing;leg.position.y=.52*(1-Math.cos(.72*swing));leg.position.z=-.52*Math.sin(.72*swing);leg.rotation.z=(i?1:-1)*(.06*bend+.10*crouch);});
 // Test the actual deformed underside in rig space. Keep it ahead of shoulders;
 // ordinary depth testing remains enabled (no overlay/depth-order workaround).
 d.rig.updateMatrixWorld(true);let underside=Infinity;const clearancePoint=K.V(),rigInverse=d.rig.matrixWorld.clone().invert(),relative=new THREE.Matrix4();
 for(const petal of d.petals){for(const mesh of [petal.userData.rear,petal.userData.edge]){const vertices=mesh.geometry.attributes.position;relative.multiplyMatrices(rigInverse,mesh.matrixWorld);for(let i=0;i<vertices.count;i++){clearancePoint.fromBufferAttribute(vertices,i).applyMatrix4(relative);if(clearancePoint.y<1.10&&clearancePoint.y>.40&&Math.abs(clearancePoint.x)<.56)underside=Math.min(underside,clearancePoint.z);}}}
 if(underside<.27+hunch)d.head.position.z+=.27+hunch-underside;
 // Ground every pose after articulation; the jump is the sole deliberate airborne state.
 d.rig.updateMatrixWorld(true);bounds.setFromObject(d.rig);d.rig.position.y-=bounds.min.y;groundY=d.rig.position.y;d.rig.position.y+=.8*(jump+bounce);
 s.action=age>=0&&age<.94?'jump':crouch>.08?'crouch':running?'run':rest?'sleep':'stand';s.hover=hovered;
 K.sound.purr((mode==='pet'&&t-s.petStart>.6)||(hovered>=0&&!pressed&&mode!=='sleep')?.5:0,t*.45);
 const h=hitTest(cursor.x,cursor.y);if(h!==hit){hit=h;post({hit:h});}K.renderer.render(K.scene,K.camera);requestAnimationFrame(frame);}
 if(K.dev){
 let press=null;
 addEventListener('keydown',e=>window.cat.key(e.code,true));addEventListener('keyup',e=>window.cat.key(e.code,false));
 addEventListener('pointermove',e=>{window.cat.cursor(e.clientX,e.clientY);window.cat.mouseMove(e.movementX,e.movementY);if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>4){press.drag=true;window.cat.pointerCancel();}});
 addEventListener('pointerdown',e=>{if(hitTest(e.clientX,e.clientY)==='none')return;if(e.button===2){window.cat.pointerCancel();s.exited=true;K.sound.enabled=false;K.sound.purr(0,0);K.renderer.domElement.remove();return;}if(e.button===0){press={x:e.clientX,y:e.clientY,drag:false};window.cat.pointerDown();}});
 addEventListener('pointerup',()=>{if(press&&!press.drag)window.cat.click();pressed=false;press=null;});
 addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',()=>{press=null;window.cat.reset();});
 }
 requestAnimationFrame(frame);
})();
