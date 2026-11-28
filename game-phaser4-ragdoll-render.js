(()=>{"use strict";
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const PALETTE=Object.freeze({outline:0x111526,armor:0x303653,armorLight:0x596887,edge:0xb8a8df,cloth:0x4b2d7b,clothLight:0x9d67ed,steel:0x9fe6e2,glow:0x8af5ff});
const FRAMES=Object.freeze({head:0,torso:1,pelvis:2,upperArmLeft:3,upperArmRight:3,forearmLeft:4,forearmRight:4,thighLeft:5,thighRight:5,shinLeft:6,shinRight:6});
const DRAW_ORDER=Object.freeze(["thighLeft","thighRight","shinLeft","shinRight","pelvis","torso","upperArmLeft","upperArmRight","forearmLeft","forearmRight","head"]);
const SIZE=Object.freeze({head:[1.85,1.42],torso:[1.95,1.55],pelvis:[1.9,1.55],upperArmLeft:[1.85,1.42],upperArmRight:[1.85,1.42],forearmLeft:[1.95,1.5],forearmRight:[1.95,1.5],thighLeft:[1.85,1.48],thighRight:[1.85,1.48],shinLeft:[2,1.5],shinRight:[2,1.5]});
function segmentEnds(part){const half=Math.max(2,part.height*.43),dx=Math.sin(part.angle)*half,dy=Math.cos(part.angle)*half;return{x1:part.x-dx,y1:part.y-dy,x2:part.x+dx,y2:part.y+dy};}
function handAnchor(part){const e=segmentEnds(part);return{x:e.x2,y:e.y2,angle:part.angle};}
function drawCape(g,torso,pelvis,face,velocityX,time){const trail=clamp(-velocityX*.035,-18,18),flutter=Math.sin(time*8)*3,shoulder={x:torso.x-face*10,y:torso.y-8},mid={x:(torso.x+pelvis.x)/2-face*20+trail*.55,y:(torso.y+pelvis.y)/2+flutter},end={x:pelvis.x-face*25+trail,y:pelvis.y+24+flutter*1.7};g.lineStyle(18,PALETTE.outline,.96);g.lineBetween(shoulder.x,shoulder.y,mid.x,mid.y);g.lineBetween(mid.x,mid.y,end.x,end.y);g.lineStyle(13,PALETTE.cloth,.98);g.lineBetween(shoulder.x,shoulder.y,mid.x,mid.y);g.lineBetween(mid.x,mid.y,end.x,end.y);g.lineStyle(3,PALETTE.clothLight,.88);g.lineBetween(shoulder.x,shoulder.y+2,mid.x,mid.y+2);g.lineBetween(mid.x,mid.y+2,end.x,end.y+2);}
function drawJoint(g,x,y,r,color=PALETTE.armorLight){g.fillStyle(PALETTE.outline,.98);g.fillCircle(x,y,r+2);g.fillStyle(color,1);g.fillCircle(x,y,r);g.lineStyle(1.3,PALETTE.edge,.8);g.strokeCircle(x,y,r);}
function createSkin(scene,rig,weapon){
 if(!scene||!scene.add||typeof scene.add.graphics!=="function"||typeof scene.add.image!=="function"||!rig||typeof rig.readRenderPose!=="function")throw new Error("A Phaser scene, ragdoll rig and hero part atlas are required");
 const graphics=scene.add.graphics();graphics.setDepth?.(1);weapon?.setDepth?.(3);
 const sprites={};for(const name of DRAW_ORDER){sprites[name]=scene.add.image(0,0,"hero-ragdoll-atlas",FRAMES[name]).setOrigin(.5,.5).setDepth(2);}
 let destroyed=false;
 const api={
  graphics,sprites,weapon,
  update({face=1,velocityX=0,time=0,alpha=1}={}){
   if(destroyed)return;const pose=rig.readRenderPose(face,.82),p=pose.parts,f=pose.face,g=graphics,a=clamp(alpha,0,1);g.clear();g.setAlpha?.(a);drawCape(g,p.torso,p.pelvis,f,velocityX,time);
   for(const name of DRAW_ORDER){const part=p[name],sprite=sprites[name],size=SIZE[name];sprite.setVisible(true).setPosition(part.x,part.y).setAngle(part.angle*180/Math.PI).setDisplaySize(part.width*size[0],part.height*size[1]).setFlipX(f<0).setAlpha(a);}
   for(const name of ["upperArmLeft","upperArmRight","thighLeft","thighRight"]) {const e=segmentEnds(p[name]);drawJoint(g,e.x1,e.y1,3.8,PALETTE.edge);}
   for(const name of ["forearmLeft","forearmRight","shinLeft","shinRight"]) {const e=segmentEnds(p[name]);drawJoint(g,e.x1,e.y1,3.1,PALETTE.steel);}
   const forearm=f>0?p.forearmRight:p.forearmLeft,hand=handAnchor(forearm);
   if(weapon){weapon.setVisible?.(true);weapon.setAlpha?.(a);weapon.setPosition(hand.x+f*2,hand.y+3);weapon.setAngle(hand.angle*180/Math.PI);}
  },
  destroy(){if(destroyed)return;destroyed=true;graphics.destroy?.();for(const sprite of Object.values(sprites))sprite.destroy?.();}
 };
 scene.events?.once?.("shutdown",()=>api.destroy());
 return api;
}
const api=Object.freeze({PALETTE,FRAMES,DRAW_ORDER,SIZE,segmentEnds,handAnchor,createSkin});
const root=typeof window!=="undefined"?window:globalThis;root.SabilRagdollRender=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();