(()=>{"use strict";
const Core=typeof window!=="undefined"?window.SabilGameCore:typeof require==="function"?require("./game-core.js"):null;if(!Core)throw new Error("SabilGameCore must load before Phaser systems");
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const approach=(v,t,a)=>v<t?Math.min(v+a,t):Math.max(v-a,t);
const PROFILES=[
 {damage:12,reach:92,height:76,cooldown:.24,active:.13,kind:"horizontal"},
 {damage:14,reach:104,height:88,cooldown:.26,active:.14,kind:"rising"},
 {damage:16,reach:112,height:82,cooldown:.3,active:.15,kind:"cross"},
 {damage:24,reach:128,height:102,cooldown:.48,active:.19,kind:"overhead"},
 {damage:17,reach:116,height:90,cooldown:.3,active:.15,kind:"reverse"},
 {damage:30,reach:146,height:96,cooldown:.56,active:.2,kind:"thrust"}
];
const SPECIAL=Object.freeze({
 heavy:{damage:34,reach:154,height:112,cooldown:.62,active:.22,kind:"heavy"},
 charged:{damage:46,reach:178,height:128,cooldown:.82,active:.25,kind:"charged"},
 air:{damage:21,reach:118,height:106,cooldown:.34,active:.17,kind:"air"},
 airFinisher:{damage:29,reach:142,height:116,cooldown:.48,active:.2,kind:"air-finisher"},
 counter:{damage:38,reach:164,height:116,cooldown:.55,active:.2,kind:"counter"},
 comboFinisher:{damage:52,reach:176,height:132,cooldown:.68,active:.23,kind:"combo-finisher"},
 airCounter:{damage:42,reach:164,height:128,cooldown:.58,active:.21,kind:"air-counter"}
});
function resolveEnemyIdentity({type="melee",bossStyle="",armor=0,phase=1}={}){const boss=type==="boss",storm=boss&&bossStyle==="stormcaller",colossus=boss&&bossStyle==="colossus";if(storm)return{kind:"stormcaller",primary:0x9b83e8,secondary:0xe0d4ff,glow:0x9d8aff,warning:0xf2c5ff,hp:0x9d83ec,scaleX:1.5,scaleY:1.48,armorPips:Math.max(0,armor|0),phase:Math.max(1,phase|0)};if(colossus)return{kind:"colossus",primary:0xc58a54,secondary:0xf1d09a,glow:0xffad70,warning:0xffc17b,hp:0xd39a5c,scaleX:1.5,scaleY:1.48,armorPips:Math.max(0,armor|0),phase:Math.max(1,phase|0)};if(boss)return{kind:"warden",primary:0xb78bcb,secondary:0xf0d4ff,glow:0xc18cff,warning:0xffc17b,hp:0xc18cff,scaleX:1.5,scaleY:1.48,armorPips:Math.max(0,armor|0),phase:Math.max(1,phase|0)};if(type==="archer")return{kind:"archer",primary:0x6fa88b,secondary:0xd7e9ae,glow:0xa8d58c,warning:0xe8f2a4,hp:0x83c79b,scaleX:1,scaleY:1,armorPips:0,phase:1};if(type==="mage")return{kind:"mage",primary:0x9875d8,secondary:0xe0c8ff,glow:0xb18cff,warning:0xe0c8ff,hp:0xb18cff,scaleX:1,scaleY:1,armorPips:0,phase:1};return{kind:"vanguard",primary:0xb45d75,secondary:0xf3b5a2,glow:0xff7c91,warning:0xffb0a4,hp:0xc56b83,scaleX:1,scaleY:1,armorPips:0,phase:1};}
function resolveEnemyVisual(options={},out={}){const type=options.type||"melee",bossStyle=options.bossStyle||"",state=options.state||"idle",moveAmount=options.moveAmount||0,phase=options.phase||0,time=options.time||0,face=options.face===undefined?1:options.face,windup=options.windup||0,recovery=options.recovery||0,stun=options.stun||0,flash=options.flash||0,knockback=options.knockback||0;const t=Number.isFinite(time)?time:0,p=Number.isFinite(phase)?phase:0,side=face<0?-1:1,motion=clamp(Number(moveAmount)||0,0,1),charging=windup>0||state==="windup",recovering=recovery>0||state==="recovery",hurt=stun>0||state==="stagger",moving=state==="approach"&&motion>.12,boss=type==="boss",storm=boss&&bossStyle==="stormcaller",colossus=boss&&bossStyle==="colossus",mage=type==="mage",archer=type==="archer",wave=Math.sin(t*(storm?2.6:mage?3.1:boss?2.1:4.2)+p),stride=Math.sin(t*(boss?5.2:8.4)+p);let frame=charging?2:moving&&stride>0?1:0,scaleX=1,scaleY=1,angle=0,offsetY=0,tint=null,alpha=1;if(moving){scaleX+=Math.abs(stride)*.028;scaleY-=Math.abs(stride)*.035;offsetY-=Math.abs(stride)*(boss?1.5:2.5);angle=side*stride*(boss?1.8:3.2);}else{scaleX+=wave*.004;scaleY+=.009+wave*.008;}if(mage||storm)offsetY+=wave*(storm?5.2:3.6);if(colossus){scaleX+=.012;scaleY-=.012;offsetY+=Math.max(0,wave)*1.3;}if(archer&&!moving)offsetY+=1.2;if(charging){angle=-side*(colossus?4:mage||storm?6:9);scaleX*=colossus?1.035:1.055;scaleY*=colossus?.965:.94;offsetY+=colossus?1:-1;}if(recovering){angle=side*(boss?7:10);scaleX*=.97;scaleY*=1.025;offsetY+=2.5;}if(hurt){frame=0;angle=-Math.sign(knockback||side)*(boss?13:16);scaleX*=.91;scaleY*=1.055;offsetY+=3;}if(flash>0){tint=0xffaeb8;alpha=.88;}out.frame=frame;out.scaleX=clamp(scaleX,.88,1.12);out.scaleY=clamp(scaleY,.88,1.12);out.angle=clamp(angle,-18,18);out.offsetY=clamp(offsetY,-9,9);out.tint=tint;out.alpha=alpha;return out;}
function resolveHeroPose({attacking=false,guarding=false,airborne=false,moving=false,runCycle=0,dodging=false,hurt=false,landing=false}={}){if(hurt)return 7;if(dodging)return 6;if(attacking)return 3;if(guarding)return 4;if(airborne)return 5;if(landing)return 8;if(moving)return Math.floor((Number(runCycle)||0)*.62)%2?2:1;return 0;}
function resolveHeroTransition({velocityX=0,previousVelocityX=velocityX,faceChanged=false,turnTimer=0,stopTimer=0,grounded=true,landImpact=0}={}){const turn=clamp((Number(turnTimer)||0)/.18,0,1),stop=clamp((Number(stopTimer)||0)/.16,0,1),impact=grounded?clamp((Number(landImpact)||0)/.85,0,1):0,braking=grounded&&Math.abs(previousVelocityX)>Math.max(28,Math.abs(velocityX)+70)?clamp((Math.abs(previousVelocityX)-Math.abs(velocityX))/260,0,1):0;return{turnLean:(faceChanged?1:turn)*Math.sign(previousVelocityX||1)*-7,brakeLean:-Math.sign(previousVelocityX||1)*braking*5,stopSquash:stop*.055,stopLift:stop*3.5,landingSettle:impact*.045};}function resolveHeroTransform({width=48,height=96,time=0,speed=0,airborne=false,verticalSpeed=0,dodging=false,hurt=false,landing=false,face=1,landImpact=0,transition={}}={}){const moving=Math.abs(speed)>28,impact=clamp(Number(landImpact)||0,0,.85),pulse=moving?1+Math.sin(time*8)*.012:1+Math.sin(time*2.4)*.009,squash=1-impact*.035,duck=dodging?.82:landing?1-impact*.11:1,flinch=hurt?1.035:1,stopSquash=clamp(transition.stopSquash||0,0,.08),settle=clamp(transition.landingSettle||0,0,.06);return{scaleX:width/128*pulse*squash*duck*flinch*(1+stopSquash*.45),scaleY:height/256*pulse*(1+impact*.07)*(dodging?1.12:landing?1+impact*.16:1)*(hurt?.97:1)*(1-stopSquash-settle),angle:dodging?-face*22:hurt?-face*8:airborne?(verticalSpeed<0?-9:8):landing?face*2+(transition.brakeLean||0):((transition.turnLean||0)+(transition.brakeLean||0))+(moving?Math.sin(time*8)*2.4:Math.sin(time*2.2)*.7),y:dodging?-8:hurt?-2:airborne?(verticalSpeed<0?-2:1):landing?2-impact*8+(transition.stopLift||0):-impact*3+(transition.stopLift||0)};}
function resolveHeroClothPose({velocityX=0,verticalSpeed=0,time=0,face=1,dodging=false,attacking=false,hurt=false}={}){const localVelocity=clamp((Number(velocityX)||0)*(face||1),-520,520),speed=Math.abs(localVelocity),flutter=Math.sin((Number(time)||0)*8.5)*(2+Math.min(1,speed/300)*5),trail=clamp(-localVelocity*.055,-28,28);return{trail,flutter,lift:clamp(-(Number(verticalSpeed)||0)*.018,-8,8)+(dodging?10:0)+(hurt?-3:0),opacity:attacking?.78:1};}
function resolveWeaponPose({comboIndex=0,heavy=false,airborne=false,guarding=false,dodging=false}={}){const angles=[[-95,60],[45,-110],[-155,70],[-15,-20],[135,-65],[-175,5]],i=((Math.floor(Number(comboIndex)||0)%angles.length)+angles.length)%angles.length,base=angles[i];return{x:16+(i%3)*1.5+(airborne?2:0),y:-61+(airborne?6:0)+(guarding?4:0),from:base[0]-(heavy?12:0),to:base[1]+(heavy?18:0),restAngle:guarding?-28:dodging?-12:0};}
function createMotionState(x=190,y=438){return{x,y,vx:0,vy:0,face:1,onGround:true,coyote:.12,jumpBuffer:0,dashTimer:0,dashCooldown:0,invuln:0,jumpHeld:false,landImpact:0,runCycle:0};}
function landMotion(s,y,impactSpeed=0){s.y=y;s.vy=0;s.onGround=true;s.coyote=Core.classicMovement.coyoteTime;s.landImpact=Math.max(s.landImpact||0,clamp(Math.max(0,impactSpeed)/1120,0,.85));return s;}
function stepMotion(s,input,dt,world={minX:45,maxX:2920,groundY:438}){
 const P=Core.classicMovement;dt=clamp(dt,0,.033);const axis=clamp(input.axis||0,-1,1);
 s.dashCooldown=Math.max(0,s.dashCooldown-dt);s.invuln=Math.max(0,s.invuln-dt);s.landImpact=Math.max(0,(s.landImpact||0)-dt*2.8);
 if(input.jumpPressed)s.jumpBuffer=P.jumpBuffer;else s.jumpBuffer=Math.max(0,s.jumpBuffer-dt);
 if(s.onGround)s.coyote=P.coyoteTime;else s.coyote=Math.max(0,s.coyote-dt);
 if(axis&&s.dashTimer<=0)s.face=axis;
 if(input.dashPressed&&s.dashCooldown<=0&&s.dashTimer<=0){s.face=axis||s.face;s.dashTimer=P.dashDuration;s.dashCooldown=P.dashCooldown;s.invuln=Math.max(s.invuln,P.dashInvulnerability);s.vx=s.face*P.dashSpeed;}
 if(s.dashTimer>0){s.dashTimer=Math.max(0,s.dashTimer-dt);s.vx=s.face*P.dashSpeed;}
 else{
  const grounded=s.onGround,max=grounded?P.groundSpeed:P.airSpeed,accel=P.groundAcceleration*(grounded?1:P.airAccelerationScale),brake=grounded?P.groundBraking:P.airBraking;
  if(axis)s.vx=approach(s.vx,axis*max,accel*dt);
  else s.vx=approach(s.vx,0,brake*dt);
  if(input.guarding)s.vx=approach(s.vx,0,P.groundBraking*dt);
  if(s.jumpBuffer>0&&s.coyote>0){s.vy=P.jumpVelocity;s.onGround=false;s.coyote=0;s.jumpBuffer=0;s.landImpact=0;}
 }
 if(s.jumpHeld&&!input.jumpHeld&&s.vy<P.jumpReleaseThreshold)s.vy*=P.jumpReleaseScale;
 s.jumpHeld=!!input.jumpHeld;
 const wasGrounded=s.onGround;s.x=clamp(s.x+s.vx*dt,world.minX,world.maxX);
 s.vy=Math.min(P.maxFallSpeed,s.vy+P.gravity*dt);s.y+=s.vy*dt;s.onGround=false;
 if(s.y>=world.groundY){const impact=s.vy;if(!wasGrounded&&impact>300)s.landImpact=Math.max(s.landImpact,Math.min(.85,impact/1120));s.y=world.groundY;s.vy=0;s.onGround=true;s.coyote=P.coyoteTime;}
 if(s.onGround&&Math.abs(s.vx)<8)s.vx=0;s.runCycle=(s.runCycle||0)+Math.abs(s.vx)*dt/46;return s;
}
function createCombatState(){return{comboIndex:0,comboWindow:0,cooldown:0,active:0,profile:null,hitTargets:[],heavyCooldown:0,airChain:-1,elapsed:0,cancelDelay:0,cancelWindow:false,sequence:[],sequenceTimer:0,discoveredCombos:0};}
function startAttack(s,options=false){
 const o=typeof options==="boolean"?{heavy:options}:options||{};if(s.cooldown>0&&!s.cancelWindow)return null;
 let p;
 if(!o.counter&&!o.charged&&!o.air){if(s.sequenceTimer<=0)s.sequence=[];s.sequence.push(o.heavy?"H":"L");s.sequence=s.sequence.slice(-3);s.sequenceTimer=1.25;}
 const secretCombo=!o.counter&&!o.charged&&!o.air&&s.sequence.join("")==="LHL";
 if(secretCombo){p=SPECIAL.comboFinisher;s.discoveredCombos=(s.discoveredCombos||0)+1;s.sequence=[];s.sequenceTimer=0;}
 else if(o.counter)p=o.air?SPECIAL.airCounter:SPECIAL.counter;
 else if(o.charged)p=SPECIAL.charged;
 else if(o.air){s.airChain=(s.airChain+1)%2;p=s.airChain?SPECIAL.airFinisher:SPECIAL.air;}
 else if(o.heavy)p=SPECIAL.heavy;
 else{s.comboIndex=s.comboWindow>0?(s.comboIndex+1)%6:0;p=PROFILES[s.comboIndex];}
 s.profile={...p};s.cooldown=p.cooldown;s.comboWindow=1.02;s.active=p.active;s.hitTargets=[];s.elapsed=0;s.cancelDelay=p.active+.065;s.cancelWindow=false;return s.profile;
}
function stepCombat(s,dt){s.cooldown=Math.max(0,s.cooldown-dt);s.comboWindow=Math.max(0,s.comboWindow-dt);s.sequenceTimer=Math.max(0,(s.sequenceTimer||0)-dt);if(s.sequenceTimer<=0)s.sequence=[];s.active=Math.max(0,s.active-dt);s.elapsed+=dt;s.cancelWindow=s.cooldown>0&&s.elapsed>=s.cancelDelay;if(s.active===0)s.profile=null;}
function attackBox(hero,profile){if(!profile)return null;const bodyHeight=hero.bodyHeight||96;const y=hero.y-(bodyHeight-8)+(bodyHeight-profile.height)/2;return{x:hero.face>0?hero.x+16:hero.x-profile.reach-16,y,w:profile.reach,h:profile.height};}
function intersects(a,b){return !!a&&!!b&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function chargeReady(seconds){return seconds>=.42;}
function guardOutcome(guarding,parryWindow,guardMeter,kind="melee"){if(!guarding||guardMeter<=0)return"hit";if(parryWindow>0)return"parry";return"block";}
function resolveGuardKnockback(direction,strength=45){if(!Number.isFinite(direction)||!Number.isFinite(strength))return 0;return Math.sign(direction)*Math.max(0,strength);}
function projectileHitsHero(projectile,hero,groundY=438,radius=23){if(projectile.kind==="shockwave"){if(hero.y<groundY-25)return false;return Math.abs(projectile.x-hero.x)<radius+22;}return Math.hypot(projectile.x-hero.x,projectile.y-(hero.y-48))<radius;}
function phaseAt(seconds,cycle=180){const t=((seconds%cycle)+cycle)%cycle,part=t/cycle;return{phase:Math.floor(part*4),progress:(part*4)%1,night:part<.25||part>=.75};}
const api=Object.freeze({clamp,approach,resolveEnemyIdentity,resolveEnemyVisual,resolveHeroPose,resolveHeroTransition,resolveHeroTransform,resolveHeroClothPose,resolveWeaponPose,createMotionState,landMotion,stepMotion,createCombatState,startAttack,stepCombat,attackBox,intersects,phaseAt,attackProfiles:PROFILES,specialProfiles:SPECIAL,chargeReady,guardOutcome,resolveGuardKnockback,projectileHitsHero});
const root=typeof window!=="undefined"?window:globalThis;root.SabilPhaserSystems=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();