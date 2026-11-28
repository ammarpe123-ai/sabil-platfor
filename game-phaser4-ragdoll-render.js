(()=>{"use strict";
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const PALETTE=Object.freeze({outline:0x111526,armor:0x303653,armorLight:0x596887,edge:0xb8a8df,cloth:0x4b2d7b,clothLight:0x9d67ed,steel:0x9fe6e2,glow:0x8af5ff,leather:0x27243d});
function segmentEnds(part){const half=Math.max(2,part.height*.43),dx=Math.sin(part.angle)*half,dy=Math.cos(part.angle)*half;return{x1:part.x-dx,y1:part.y-dy,x2:part.x+dx,y2:part.y+dy};}
function handAnchor(part){const e=segmentEnds(part);return{x:e.x2,y:e.y2,angle:part.angle};}
function strokeCapsule(g,part,width,color,outline=PALETTE.outline,alpha=1){const e=segmentEnds(part),w=Math.max(4,width);g.lineStyle(w+5,outline,.98*alpha);g.lineBetween(e.x1,e.y1,e.x2,e.y2);g.lineStyle(w,color,alpha);g.lineBetween(e.x1,e.y1,e.x2,e.y2);g.fillStyle(color,alpha);g.fillCircle(e.x1,e.y1,w*.5);g.fillCircle(e.x2,e.y2,w*.5);g.fillStyle(outline,.96*alpha);g.fillCircle(e.x1,e.y1,w*.5+2);g.fillCircle(e.x2,e.y2,w*.5+2);g.fillStyle(color,alpha);g.fillCircle(e.x1,e.y1,w*.5-1);g.fillCircle(e.x2,e.y2,w*.5-1);g.lineStyle(Math.max(1.4,w*.12),0xe2d9ff,.62*alpha);g.lineBetween(e.x1-1,e.y1-1,e.x2-1,e.y2-1);return e;}
function stripe(g,part,offset,halfWidth,color,lineWidth=2){const a=part.angle,axisX=Math.cos(a),axisY=-Math.sin(a),downX=Math.sin(a),downY=Math.cos(a),cx=part.x+downX*offset,cy=part.y+downY*offset;g.lineStyle(lineWidth,color,.92);g.lineBetween(cx-axisX*halfWidth,cy-axisY*halfWidth,cx+axisX*halfWidth,cy+axisY*halfWidth);}
function drawCape(g,torso,pelvis,face,velocityX,time){const trail=clamp(-velocityX*.035,-18,18),flutter=Math.sin(time*8)*3,shoulder={x:torso.x-face*10,y:torso.y-8},mid={x:(torso.x+pelvis.x)/2-face*20+trail*.55,y:(torso.y+pelvis.y)/2+flutter},end={x:pelvis.x-face*25+trail,y:pelvis.y+24+flutter*1.7};g.lineStyle(18,PALETTE.outline,.96);g.lineBetween(shoulder.x,shoulder.y,mid.x,mid.y);g.lineBetween(mid.x,mid.y,end.x,end.y);g.lineStyle(13,PALETTE.cloth,.98);g.lineBetween(shoulder.x,shoulder.y,mid.x,mid.y);g.lineBetween(mid.x,mid.y,end.x,end.y);g.lineStyle(3,PALETTE.clothLight,.88);g.lineBetween(shoulder.x,shoulder.y+2,mid.x,mid.y+2);g.lineBetween(mid.x,mid.y+2,end.x,end.y+2);}
function drawHead(g,head,face){g.fillStyle(PALETTE.outline,.98);g.fillCircle(head.x,head.y,head.width*.68);g.fillStyle(PALETTE.armor,.98);g.fillCircle(head.x,head.y,head.width*.56);g.lineStyle(2,PALETTE.edge,.95);g.strokeCircle(head.x,head.y,head.width*.56);g.fillStyle(0x171b30,1);g.fillCircle(head.x+face*2,head.y+1,head.width*.34);g.lineStyle(3,PALETTE.glow,.98);g.lineBetween(head.x+face*1,head.y-1,head.x+face*head.width*.43,head.y-1);g.lineStyle(2,PALETTE.edge,.8);g.lineBetween(head.x-face*head.width*.32,head.y-head.width*.38,head.x+face*head.width*.27,head.y-head.width*.48);}
function drawJoint(g,x,y,r,color=PALETTE.armorLight){g.fillStyle(PALETTE.outline,.98);g.fillCircle(x,y,r+3);g.fillStyle(color,1);g.fillCircle(x,y,r);g.lineStyle(1.5,PALETTE.edge,.8);g.strokeCircle(x,y,r);}
function createSkin(scene,rig,weapon){
 if(!scene||!scene.add||typeof scene.add.graphics!=="function"||!rig||typeof rig.readRenderPose!=="function")throw new Error("A Phaser scene and active Sabil ragdoll rig are required");
 const graphics=scene.add.graphics();graphics.setDepth?.(2);weapon?.setDepth?.(3);
 let destroyed=false;
 const api={
  graphics,weapon,
  update({face=1,velocityX=0,time=0,alpha=1}={}){
   if(destroyed)return;const pose=rig.readRenderPose(face,.82),p=pose.parts,f=pose.face,g=graphics,a=clamp(alpha,0,1);g.clear();g.setAlpha?.(a);
   drawCape(g,p.torso,p.pelvis,f,velocityX,time);
   const ends={};
   for(const name of ["thighLeft","thighRight","shinLeft","shinRight"])ends[name]=strokeCapsule(g,p[name],p[name].width*1.5,PALETTE.leather);
   for(const name of ["upperArmLeft","upperArmRight","forearmLeft","forearmRight"])ends[name]=strokeCapsule(g,p[name],p[name].width*1.55,PALETTE.armorLight);
   ends.pelvis=strokeCapsule(g,p.pelvis,p.pelvis.width*1.45,PALETTE.armor);
   ends.torso=strokeCapsule(g,p.torso,p.torso.width*1.55,PALETTE.armor);
   stripe(g,p.torso,-5,9,PALETTE.edge,2.4);stripe(g,p.torso,3,10,PALETTE.steel,3);stripe(g,p.pelvis,0,10,PALETTE.clothLight,3);
   drawHead(g,p.head,f);
   for(const name of ["upperArmLeft","upperArmRight"])drawJoint(g,ends[name].x1,ends[name].y1,5,PALETTE.edge);
   for(const name of ["forearmLeft","forearmRight"])drawJoint(g,ends[name].x1,ends[name].y1,4.5,PALETTE.steel);
   for(const name of ["thighLeft","thighRight"])drawJoint(g,ends[name].x1,ends[name].y1,5,PALETTE.armorLight);
   for(const name of ["shinLeft","shinRight"])drawJoint(g,ends[name].x1,ends[name].y1,4,PALETTE.edge);
   drawJoint(g,ends.pelvis.x1,ends.pelvis.y1,5,PALETTE.edge);
   const forearm=f>0?p.forearmRight:p.forearmLeft,hand=handAnchor(forearm);
   if(weapon){weapon.setVisible?.(true);weapon.setAlpha?.(a);weapon.setPosition(hand.x+f*2,hand.y+3);weapon.setAngle(hand.angle*180/Math.PI); }
  },
  destroy(){if(destroyed)return;destroyed=true;graphics.destroy?.();}
 };
 scene.events?.once?.("shutdown",()=>api.destroy());
 return api;
}
const api=Object.freeze({PALETTE,segmentEnds,handAnchor,createSkin});
const root=typeof window!=="undefined"?window:globalThis;root.SabilRagdollRender=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();