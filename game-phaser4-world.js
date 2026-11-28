(()=>{"use strict";const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const approach=(v,t,a)=>v<t?Math.min(v+a,t):Math.max(v-a,t);const BIOMES=["moonlit-ruins","emerald-forest","frostbound-peaks","ember-wastes"];
function createWorld(seed=7341){let r=seed>>>0;const rand=()=>{r=(r*1664525+1013904223)>>>0;return r/4294967296};const width=8800,groundY=438,platforms=[],spikes=[],crystals=[],enemies=[];const sections=[{start:0,end:2200,biome:BIOMES[0]},{start:2200,end:4400,biome:BIOMES[1]},{start:4400,end:6600,biome:BIOMES[2]},{start:6600,end:8800,biome:BIOMES[3]}];const layouts=[[[430,355,190],[760,315,150],[1110,365,210],[1480,330,190],[1850,360,210]],[[2400,350,170],[2730,300,190],[3100,360,220],[3490,320,180],[3900,350,190]],[[4600,350,190],[4950,290,170],[5290,345,210],[5680,285,180],[6100,345,190]],[[6800,350,180],[7150,300,180],[7500,350,210],[7880,290,190],[8270,345,180]]];layouts.forEach(list=>list.forEach(([x,y,w])=>platforms.push({x,y,w,h:18})));for(let section=0;section<4;section++){const start=section*2200;for(let i=0;i<5;i++){const x=start+500+i*340+(rand()*60-30);crystals.push({id:"c"+section+"-"+i,x,y:groundY-95-(i%2)*34,taken:false,phase:rand()*6.28});}for(let i=0;i<3;i++){const x=start+850+i*570;spikes.push({x,w:72+Math.floor(rand()*45)});}const types=["melee","archer","mage"];for(let i=0;i<4;i++){const type=types[(i+section)%3],x=start+650+i*420;enemies.push({id:"e"+section+"-"+i,x,baseX:x,minX:x-115,maxX:x+135,y:groundY-66,w:50,h:66,hp:type==="mage"?3:2,maxHp:type==="mage"?3:2,type,alive:true,cooldown:.7+rand(),windup:0,stun:0,flash:0,phase:rand()*6.28,stagger:0,knockback:0,armor:0,armorMax:0});}if(section===1||section===3){const x=start+1780;enemies.push({id:"boss"+section,x,baseX:x,minX:x-150,maxX:x+160,y:groundY-138,w:94,h:138,hp:12,maxHp:12,type:"boss",alive:true,cooldown:1.2,windup:0,stun:0,flash:0,phase:0,bossStyle:section===1?"stormcaller":"colossus",stagger:0,knockback:0,armor:2,armorMax:2});}}return{width,groundY,sections,platforms,spikes,crystals,enemies};}
function landOnPlatform(w,prevY,nextY,x,width,vy){if(vy<0)return null;for(const p of w.platforms)if(x+width>p.x&&x<p.x+p.w&&prevY<=p.y+3&&nextY>=p.y&&prevY<=p.y)return p;return null;}
function collectCrystals(w,x,y){const found=[];for(const c of w.crystals)if(!c.taken&&Math.hypot(x-c.x,y-c.y)<39){c.taken=true;found.push(c);}return found;}
function hitHazard(w,x,y,width,height){return w.spikes.some(s=>x+width-5>s.x&&x+5<s.x+s.w&&y+height>w.groundY-16&&y+height-17<w.groundY);}
function biomeAt(w,x){const section=w.sections.find(s=>x>=s.start&&x<s.end);return section?section.biome:w.sections[w.sections.length-1].biome;}
function bossPhase(e){return e.hp>e.maxHp*2/3?1:e.hp>e.maxHp/3?2:3;}
function bossAttackProfile(style,phase){const p=clamp(Math.floor(phase)||1,1,3),profiles={warden:[{windup:.56,cooldown:1.75,attack:"melee",reach:132,lunge:20,damage:1},{windup:.46,cooldown:1.45,attack:"melee",reach:150,lunge:34,damage:1},{windup:.34,cooldown:1.12,attack:"melee",reach:178,lunge:52,damage:2}],stormcaller:[{windup:.78,cooldown:2.1,attack:"orb",shots:1,spread:0,speedScale:1},{windup:.62,cooldown:1.7,attack:"orb",shots:3,spread:.18,speedScale:1.06},{windup:.48,cooldown:1.35,attack:"orb",shots:5,spread:.32,speedScale:1.12}],colossus:[{windup:.82,cooldown:2.2,attack:"shockwave",waves:1,speedScale:.95},{windup:.68,cooldown:1.8,attack:"shockwave",waves:2,speedScale:1.08},{windup:.52,cooldown:1.42,attack:"shockwave",waves:3,speedScale:1.2}]};return(profiles[style]||profiles.warden)[p-1];}
function enemyProfile(type){return({melee:{range:78,cooldown:1.15,windup:.42,speed:170},archer:{range:390,cooldown:2.05,windup:.62,speed:370},mage:{range:440,cooldown:2.65,windup:.82,speed:235}}[type]||{range:140,cooldown:1.8,windup:.62,speed:210});}
function updateEnemies(w,dt,hero){const attacks=[];dt=clamp(dt,0,.05);for(const e of w.enemies){if(!e.alive)continue;e.flash=Math.max(0,e.flash-dt);e.recovery=Math.max(0,(e.recovery||0)-dt);
 if(e.knockback){e.x=clamp(e.x+e.knockback*dt,e.minX,e.maxX);e.knockback*=Math.max(0,1-6.5*dt);if(Math.abs(e.knockback)<5)e.knockback=0;}
 if(e.stun>0){e.stun=Math.max(0,e.stun-dt);e.stagger=Math.max(0,(e.stagger||0)-dt*2);e.moveAmount=0;e.state="stagger";continue;}
 const startX=e.x,dx=hero.x-(e.x+e.w/2),dy=(hero.y-hero.h/2)-(e.y+e.h/2),dist=Math.hypot(dx,dy),dir=Math.sign(dx)||1;
 e.aim=Math.atan2(dy,dx);e.phase+=dt*(e.type==="boss"?1.8:2.7);e.cooldown-=dt;
 const boss=e.type==="boss",phase=boss?bossPhase(e):1,pattern=boss?bossAttackProfile(e.bossStyle,phase):enemyProfile(e.type);
 if(boss)e.currentPhase=phase;
 if(e.windup>0){e.windup-=dt;e.state="windup";e.vx=approach(e.vx,0,900*dt);if(e.windup<=0){
  if(boss&&pattern.attack==="orb"){for(let shot=0;shot<pattern.shots;shot++){const offset=(shot-(pattern.shots-1)/2)*pattern.spread;attacks.push({enemy:e,kind:"orb",damage:1,direction:dir,offset,speedScale:pattern.speedScale});}}
  else if(boss&&pattern.attack==="shockwave"){for(let wave=0;wave<pattern.waves;wave++)attacks.push({enemy:e,kind:"shockwave",damage:1,direction:dir,spawnShift:dir*wave*30,speedScale:pattern.speedScale});}
  else if(boss){e.vx=dir*pattern.lunge*4;const impactDistance=Math.max(0,Math.abs(dx)-pattern.lunge);if(impactDistance<pattern.reach&&Math.abs(dy)<125)attacks.push({enemy:e,kind:"melee",damage:pattern.damage,direction:dir});}
  else if(e.type==="melee"){e.vx=dir*230;if(Math.abs(dx)<112&&Math.abs(dy)<105)attacks.push({enemy:e,kind:"melee",damage:1,direction:dir});}
  else attacks.push({enemy:e,kind:e.type==="archer"?"arrow":"orb",damage:1,direction:dir});
  e.cooldown=pattern.cooldown;e.recovery=boss?.32:.24;e.state="recovery";
 }}
 else if(e.recovery>0){e.state="recovery";e.vx=approach(e.vx,0,620*dt);}
 else if(e.cooldown<=0&&dist<(boss?590:pattern.range)){e.windup=pattern.windup;e.state="windup";e.vx=0;}
 else{
  let desired=0;
  if(!boss&&e.type==="melee"&&dist>65&&dist<390)desired=dir*pattern.speed;
  else if(!boss&&e.type==="archer")desired=dist<205?-dir*125:dist>330?dir*92:0;
  else if(!boss&&e.type==="mage")desired=dist<265?-dir*88:dist>365?dir*72:0;
  else if(boss&&dist>125)desired=dir*Math.min(95,Math.abs(dx)*(.34+phase*.06));
  e.vx=approach(e.vx,desired,720*dt);e.state=Math.abs(e.vx)>8?"approach":"idle";
 }
 e.x=clamp(e.x+(e.vx||0)*dt,e.minX,e.maxX);e.moveAmount=Math.min(1,Math.abs(e.x-startX)/Math.max(.001,dt*140));e.face=dir;
 }return attacks;}
function damageEnemy(e,damage,impact={}){if(!e||!e.alive)return false;const kind=impact.kind||"light",heavy=["heavy","charged","air-finisher","counter","air-counter"].includes(kind),boss=e.type==="boss";let dealt=damage;if(boss&&e.armor>0){if(heavy)e.armor=Math.max(0,e.armor-(kind==="charged"?2:1));else dealt=0;}e.hp=Math.max(0,e.hp-dealt);e.flash=.22;e.stagger=(e.stagger||0)+(heavy?2:1);const force=impact.face?impact.face*(impact.force||(heavy?300:155)):0;e.knockback=clamp((e.knockback||0)+force,-300,300);const stun=boss?(e.armor===0?(heavy?.52:.22):.06):(heavy?.4:.22);e.stun=Math.max(e.stun||0,stun);if(e.hp===0)e.alive=false;return true;}
function resetEnemies(w){for(const e of w.enemies){e.x=e.baseX;e.alive=true;e.hp=e.maxHp;e.cooldown=1;e.windup=0;e.stun=0;e.flash=0;e.stagger=0;e.knockback=0;e.armor=e.armorMax||0;e.aim=0;e.moveAmount=0;e.currentPhase=1;}return w.enemies;}
const api=Object.freeze({createWorld,landOnPlatform,collectCrystals,hitHazard,biomeAt,updateEnemies,damageEnemy,resetEnemies,bossPhase,bossAttackProfile,enemyProfile,clamp});const root=typeof window!=="undefined"?window:globalThis;root.SabilPhaserWorld=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;})();