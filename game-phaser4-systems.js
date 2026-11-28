(()=>{"use strict";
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
 airCounter:{damage:42,reach:164,height:128,cooldown:.58,active:.21,kind:"air-counter"}
});
function createMotionState(x=190,y=438){return{x,y,vx:0,vy:0,face:1,onGround:true,coyote:.12,jumpBuffer:0,dashTimer:0,dashCooldown:0,invuln:0,jumpHeld:false,airJumps:0,landImpact:0,runCycle:0};}
function stepMotion(s,input,dt,world={minX:45,maxX:2920,groundY:438}){
 dt=clamp(dt,0,.033);s.dashCooldown=Math.max(0,s.dashCooldown-dt);s.invuln=Math.max(0,s.invuln-dt);s.landImpact=Math.max(0,(s.landImpact||0)-dt*2.8);
 if(input.jumpPressed)s.jumpBuffer=.14;else s.jumpBuffer=Math.max(0,s.jumpBuffer-dt);
 if(s.onGround)s.coyote=.12;else s.coyote=Math.max(0,s.coyote-dt);
 if(input.axis)s.face=input.axis;
 if(input.dashPressed&&s.dashCooldown<=0&&s.dashTimer<=0){const dir=input.axis||s.face;s.face=dir||s.face;s.dashTimer=.2;s.dashCooldown=.82;s.invuln=Math.max(s.invuln,.2);s.vx=s.face*545;s.vy*=.18;}
 if(s.dashTimer>0){s.dashTimer=Math.max(0,s.dashTimer-dt);s.vx=s.face*545;}
 else{
  const wasGrounded=s.onGround;
  const accel=wasGrounded?2200:1050,brake=wasGrounded?2850:520,max=wasGrounded?265:245;
  if(input.axis)s.vx=approach(s.vx,input.axis*max,accel*dt);
  else s.vx=approach(s.vx,0,brake*dt);
  if(s.jumpBuffer>0&&s.coyote>0){s.vy=-565;s.onGround=false;s.coyote=0;s.jumpBuffer=0;s.jumpHeld=true;s.landImpact=0;}
  else if(input.jumpPressed&&!s.onGround&&s.airJumps>0){s.vy=-525;s.airJumps--;s.jumpBuffer=0;}
  if(!input.jumpHeld&&s.vy< -245)s.vy=Math.max(s.vy,-245);
  const gravity=s.vy<0?(input.jumpHeld?1320:2050):1780;
  s.vy=Math.min(1120,s.vy+gravity*dt);
 }
 const prevY=s.y;s.x=clamp(s.x+s.vx*dt,world.minX,world.maxX);s.y+=s.vy*dt;s.onGround=false;
 if(s.y>=world.groundY){if(!s.onGround&&s.vy>300)s.landImpact=Math.min(1,s.vy/1120);s.y=world.groundY;s.vy=0;s.onGround=true;s.airJumps=1;}
 if(s.onGround&&Math.abs(s.vx)<8)s.vx=0;
 s.runCycle=(s.runCycle||0)+Math.abs(s.vx)*dt/46;
 return s;
}
function createCombatState(){return{comboIndex:0,comboWindow:0,cooldown:0,active:0,profile:null,hitTargets:[],heavyCooldown:0,airChain:-1,elapsed:0,cancelDelay:0,cancelWindow:false};}
function startAttack(s,options=false){
 const o=typeof options==="boolean"?{heavy:options}:options||{};if(s.cooldown>0&&!s.cancelWindow)return null;
 let p;
 if(o.counter)p=o.air?SPECIAL.airCounter:SPECIAL.counter;
 else if(o.charged)p=SPECIAL.charged;
 else if(o.air){s.airChain=(s.airChain+1)%2;p=s.airChain?SPECIAL.airFinisher:SPECIAL.air;}
 else if(o.heavy)p=SPECIAL.heavy;
 else{s.comboIndex=s.comboWindow>0?(s.comboIndex+1)%6:0;p=PROFILES[s.comboIndex];}
 s.profile={...p};s.cooldown=p.cooldown;s.comboWindow=1.02;s.active=p.active;s.hitTargets=[];s.elapsed=0;s.cancelDelay=p.active+.065;s.cancelWindow=false;return s.profile;
}
function stepCombat(s,dt){s.cooldown=Math.max(0,s.cooldown-dt);s.comboWindow=Math.max(0,s.comboWindow-dt);s.active=Math.max(0,s.active-dt);s.elapsed+=dt;s.cancelWindow=s.cooldown>0&&s.elapsed>=s.cancelDelay;if(s.active===0)s.profile=null;}
function attackBox(hero,profile){if(!profile)return null;const bodyHeight=hero.bodyHeight||96;const y=hero.y-(bodyHeight-8)+(bodyHeight-profile.height)/2;return{x:hero.face>0?hero.x+16:hero.x-profile.reach-16,y,w:profile.reach,h:profile.height};}
function intersects(a,b){return !!a&&!!b&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function chargeReady(seconds){return seconds>=.42;}
function guardOutcome(guarding,parryWindow,guardMeter,kind="melee"){if(!guarding||guardMeter<=0)return"hit";if(parryWindow>0)return"parry";return"block";}
function projectileHitsHero(projectile,hero,groundY=438,radius=23){if(projectile.kind==="shockwave"&&hero.y<groundY-25)return false;return Math.hypot(projectile.x-hero.x,projectile.y-(hero.y-28))<radius;}
function phaseAt(seconds,cycle=180){const t=((seconds%cycle)+cycle)%cycle,part=t/cycle;return{phase:Math.floor(part*4),progress:(part*4)%1,night:part<.25||part>=.75};}
const api=Object.freeze({clamp,approach,createMotionState,stepMotion,createCombatState,startAttack,stepCombat,attackBox,intersects,phaseAt,attackProfiles:PROFILES,specialProfiles:SPECIAL,chargeReady,guardOutcome,projectileHitsHero});
const root=typeof window!=="undefined"?window:globalThis;root.SabilPhaserSystems=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();