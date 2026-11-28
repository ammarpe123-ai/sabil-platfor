(()=>{"use strict";
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const wrapAngle=a=>{while(a>Math.PI)a-=Math.PI*2;while(a< -Math.PI)a+=Math.PI*2;return a;};
const PARTS=Object.freeze({
 pelvis:{x:0,y:-55,w:22,h:16,density:.0020},
 torso:{x:0,y:-85,w:24,h:36,density:.0020},
 head:{x:0,y:-118,w:18,h:20,density:.0015},
 upperArmLeft:{x:-17,y:-84,w:10,h:24,density:.00125},
 forearmLeft:{x:-22,y:-63,w:9,h:22,density:.0012},
 upperArmRight:{x:17,y:-84,w:10,h:24,density:.00125},
 forearmRight:{x:22,y:-63,w:9,h:22,density:.0012},
 thighLeft:{x:-8,y:-37,w:12,h:27,density:.0016},
 shinLeft:{x:-8,y:-12,w:10,h:25,density:.00145},
 thighRight:{x:8,y:-37,w:12,h:27,density:.0016},
 shinRight:{x:8,y:-12,w:10,h:25,density:.00145}
});
const JOINTS=Object.freeze([
 {a:"torso",b:"pelvis",pa:{x:0,y:18},pb:{x:0,y:-8},stiffness:.82},
 {a:"torso",b:"head",pa:{x:0,y:-18},pb:{x:0,y:10},stiffness:.72},
 {a:"torso",b:"upperArmLeft",pa:{x:-12,y:-14},pb:{x:0,y:-11},stiffness:.72},
 {a:"upperArmLeft",b:"forearmLeft",pa:{x:0,y:12},pb:{x:0,y:-10},stiffness:.68},
 {a:"torso",b:"upperArmRight",pa:{x:12,y:-14},pb:{x:0,y:-11},stiffness:.72},
 {a:"upperArmRight",b:"forearmRight",pa:{x:0,y:12},pb:{x:0,y:-10},stiffness:.68},
 {a:"pelvis",b:"thighLeft",pa:{x:-7,y:8},pb:{x:0,y:-13},stiffness:.78},
 {a:"thighLeft",b:"shinLeft",pa:{x:0,y:13},pb:{x:0,y:-12},stiffness:.72},
 {a:"pelvis",b:"thighRight",pa:{x:7,y:8},pb:{x:0,y:-13},stiffness:.78},
 {a:"thighRight",b:"shinRight",pa:{x:0,y:13},pb:{x:0,y:-12},stiffness:.72}
]);
const MOTOR_LIMITS=Object.freeze({stiffness:.105,damping:.026,maxTorque:.095});
function resolveMotorTorque(currentAngle,targetAngle,angularVelocity=0,limits=MOTOR_LIMITS){if(!Number.isFinite(currentAngle)||!Number.isFinite(targetAngle)||!Number.isFinite(angularVelocity))return 0;const error=wrapAngle(targetAngle-currentAngle),value=error*limits.stiffness-angularVelocity*limits.damping;return clamp(value,-limits.maxTorque,limits.maxTorque);}
function resolveRagdollPose({velocityX=0,runCycle=0,face=1,grounded=true,verticalSpeed=0,attacking=false,heavy=false,attackPhase=0,guarding=false,dodging=false,hurt=false,landing=0,limp=false}={}){
 const facing=face<0?-1:1,localSpeed=clamp(((Number(velocityX)||0)*facing)/300,-1,1),moving=clamp(Math.abs(localSpeed),0,1),gait=Math.sin((Number(runCycle)||0)*Math.PI*2)*moving,front="Right",back="Left",phase=clamp(Number(attackPhase)||0,0,1),crouch=clamp(Number(landing)||0,0,1);
 // Pose angles are rig-local. readRenderPose mirrors them for the facing direction;
 // applying facing here as well would cancel that mirror and lean the hero the
 // same world-space way while moving both left and right.
 const p={pelvis:0,torso:-localSpeed*.07,head:localSpeed*.025,upperArmLeft:0,forearmLeft:0,upperArmRight:0,forearmRight:0,thighLeft:gait*.48,shinLeft:Math.max(0,-gait)*.68,thighRight:-gait*.48,shinRight:Math.max(0,gait)*.68};
 p[front==="Right"?"upperArmRight":"upperArmLeft"]=-(.08+Math.abs(gait)*.08);
 p[back==="Right"?"upperArmRight":"upperArmLeft"]=(.1+Math.abs(gait)*.08);
 if(!grounded){p.thighLeft+=.28;p.thighRight+=.28;p.shinLeft+=.52;p.shinRight+=.52;p.torso-=.06;}
 if(landing>0){p.torso+=.12*crouch;p.thighLeft+=.42*crouch;p.thighRight+=.42*crouch;p.shinLeft-=.32*crouch;p.shinRight-=.32*crouch;}
 if(guarding){p.torso+=.08;p[front==="Right"?"upperArmRight":"upperArmLeft"]=-.82;p[back==="Right"?"upperArmRight":"upperArmLeft"]=.55;p[front==="Right"?"forearmRight":"forearmLeft"]=-.55;p[back==="Right"?"forearmRight":"forearmLeft"]=.72;}
 if(attacking){p.torso-=(heavy?.2:.1);p[front==="Right"?"upperArmRight":"upperArmLeft"]=-(heavy?1.18:.82+phase*.28);p[front==="Right"?"forearmRight":"forearmLeft"]=-(heavy?1.35:1.02+phase*.32);p[back==="Right"?"upperArmRight":"upperArmLeft"]=.24;}
 if(dodging){p.torso=.34;p.pelvis=-.12;p.thighLeft+=.38;p.thighRight+=.38;p.shinLeft+=.42;p.shinRight+=.42;}
 if(hurt){p.torso=.34;p.head=-.18;p.upperArmLeft=-.82;p.upperArmRight=.82;p.forearmLeft=-.45;p.forearmRight=.45;p.thighLeft+=.16;p.thighRight+=.16;}
 return p;
}
function resolveRagdollImpact(damage=10,direction=1,kind="melee"){const scale=clamp((Number(damage)||0)/32,.2,2),dir=direction<0?-1:1,guarded=kind==="block"||kind==="parry";return{x:dir*scale*(guarded?.012:.035),y:-scale*(guarded?.006:.022),torque:-dir*scale*(guarded?.008:.026)};}
function createRig(scene,x,y,{worldWidth=8800,groundY=438,platforms=[]}={}){
 if(!scene||!scene.matter||!scene.matter.add||typeof scene.matter.add.rectangle!=="function"||typeof scene.matter.add.constraint!=="function"||typeof scene.matter.add.worldConstraint!=="function")throw new Error("Phaser Matter Physics is required for the Sabil active ragdoll");
 const matter=scene.matter,staticBodies=[],bodies={},joints=[],collisionGroup=-2;
 const staticOptions={isStatic:true,friction:.92,restitution:0,collisionFilter:{group:0}};
 staticBodies.push(matter.add.rectangle(worldWidth/2,groundY+28,worldWidth+120,56,{...staticOptions,label:"sabil-ragdoll-ground"}));
 staticBodies.push(matter.add.rectangle(-45,groundY-160,90,520,{...staticOptions,label:"sabil-ragdoll-left-bound"}));
 staticBodies.push(matter.add.rectangle(worldWidth+45,groundY-160,90,520,{...staticOptions,label:"sabil-ragdoll-right-bound"}));
 for(let i=0;i<platforms.length;i++){const p=platforms[i];staticBodies.push(matter.add.rectangle(p.x+p.w/2,p.y+9,p.w,18,{...staticOptions,label:"sabil-ragdoll-platform-"+i}));}
 const partOptions={friction:.72,frictionStatic:.85,frictionAir:.055,restitution:.015,slop:.04,collisionFilter:{group:collisionGroup}};
 for(const name of Object.keys(PARTS)){const p=PARTS[name];bodies[name]=matter.add.rectangle(x+p.x,y+p.y,p.w,p.h,{...partOptions,density:p.density,label:"sabil-ragdoll-"+name,chamfer:{radius:Math.min(4,p.w*.3)}});}
 for(let i=0;i<JOINTS.length;i++){const j=JOINTS[i];joints.push(matter.add.constraint(bodies[j.a],bodies[j.b],0,j.stiffness,{pointA:j.pa,pointB:j.pb,damping:.18,angularStiffness:.16}));}
 const anchor=matter.add.worldConstraint(bodies.pelvis,0,.32,{pointA:{x,y:y-55},pointB:{x:0,y:0},damping:.22,angularStiffness:.04});
 let limp=false,destroyed=false;
 const rig={
  bodies,joints,anchor,staticBodies,
  update(input={},dt=1/60){if(destroyed)return;if(input.limp){this.setLimp(true);return;}if(limp)this.setLimp(false);if(!(dt>0))return;const tx=Number.isFinite(input.x)?input.x:x,ty=Number.isFinite(input.y)?input.y:y;anchor.pointA.x=tx;anchor.pointA.y=ty-55;const targets=resolveRagdollPose(input);for(const name of Object.keys(bodies)){const body=bodies[name],target=targets[name]||0;body.torque+=resolveMotorTorque(body.angle,target,body.angularVelocity);}},
  applyImpact(part="torso",direction=1,damage=10,kind="melee"){if(destroyed)return;const body=bodies[part]||bodies.torso,impulse=resolveRagdollImpact(damage,direction,kind);body.force.x+=impulse.x;body.force.y+=impulse.y;body.torque+=impulse.torque;},
  setLimp(value=true){if(destroyed)return;limp=!!value;anchor.stiffness=limp?0:.32;anchor.damping=limp?0:.22;if(!limp){anchor.pointA.x=x;anchor.pointA.y=y-55;}},
  readPose(){const torso=bodies.torso,pelvis=bodies.pelvis;return{torsoLean:clamp(torso.angle,-.55,.55),pelvisX:pelvis.position.x,pelvisY:pelvis.position.y,limp};},
  readRenderPose(face=1,scale=1){const facing=face<0?-1:1,s=clamp(Number(scale)||1,.5,1.5),pelvis=bodies.pelvis,originX=pelvis.position.x,originY=pelvis.position.y,parts={};for(const name of Object.keys(PARTS)){const body=bodies[name],spec=PARTS[name];parts[name]={x:originX+(body.position.x-originX)*facing*s,y:originY+(body.position.y-originY)*s,angle:body.angle*facing,width:spec.w*s,height:spec.h*s};}return{face:facing,pelvisX:originX,pelvisY:originY,scale:s,parts};},
  reset(nextX=x,nextY=y){if(destroyed)return;limp=false;anchor.stiffness=.32;anchor.damping=.22;anchor.pointA.x=nextX;anchor.pointA.y=nextY-55;for(const name of Object.keys(PARTS)){const p=PARTS[name],body=bodies[name],px=nextX+p.x,py=nextY+p.y;body.position.x=px;body.position.y=py;body.positionPrev.x=px;body.positionPrev.y=py;body.angle=0;body.anglePrev=0;body.angularVelocity=0;body.speed=0;body.angularSpeed=0;body.force.x=0;body.force.y=0;body.torque=0;}},
  destroy(){if(destroyed)return;destroyed=true;for(const j of joints)matter.world.removeConstraint(j);matter.world.removeConstraint(anchor);for(const name of Object.keys(bodies))matter.world.remove(bodies[name]);for(const body of staticBodies)matter.world.remove(body);}
 };
 scene.events?.once?.("shutdown",()=>rig.destroy());
 return rig;
}
const api=Object.freeze({PARTS,JOINTS,MOTOR_LIMITS,resolveMotorTorque,resolveRagdollPose,resolveRagdollImpact,createRig});
const root=typeof window!=="undefined"?window:globalThis;root.SabilRagdoll=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();