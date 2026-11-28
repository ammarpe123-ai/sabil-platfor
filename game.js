(()=>{"use strict";const $=id=>document.getElementById(id),canvas=$("gameCanvas"),ctx=canvas.getContext("2d",{alpha:false}),C=window.SabilGameCore,W=960,H=540,G=438,gravity=1650;let world=3520,segmentIndex=0;let vw=innerWidth,vh=innerHeight,dpr=1,scale=1,ox=0,oy=0,last=0,raf=0,state="title",camera=0,shake=0,toastTimer=0,jumpBuffer=0,coyote=0,combo=0,comboTimer=0,bossGateShown=false,dashCooldown=0,dashTime=0,dashTrail=[];const keys={left:false,right:false,jump:false,attack:false,dash:false,guard:false},particles=[],projectiles=[],attackHitTargets=new Set();let attackChain=0,attackChainTimer=0,accumulator=0,slowMo=1,gameTime=0;const p={x:70,y:G-58,w:34,h:58,vx:0,vy:0,ground:false,face:1,hp:3,inv:0,slash:0,cool:0,anim:0,checkpoint:70,crystals:0,score:0,dashReady:true,guarding:false,guardMeter:100,parryWindow:0,counterReady:false,attackHeld:false,chargeTime:0,charging:false,chargeStrike:false,counterStrike:false,airAttack:false,dodgeWindow:0,dodgeTriggered:false,guardBroken:0,airComboWindow:0,guardRegenDelay:0};const platforms=[{x:430,y:355,w:190,h:18},{x:760,y:315,w:150,h:18},{x:1110,y:365,w:210,h:18},{x:1480,y:330,w:190,h:18},{x:1850,y:360,w:210,h:18},{x:2260,y:310,w:170,h:18},{x:2630,y:350,w:200,h:18},{x:3010,y:320,w:180,h:18}],spikes=[{x:960,w:95},{x:1710,w:105},{x:2440,w:115},{x:2900,w:75}],crystals=[500,590,820,1180,1260,1540,1920,2320,2700,3100,3200].map((x,i)=>({x,y:[315,315,270,320,320,285,315,265,305,275,275][i],taken:false,phase:i})),enemies=[680,1370,2070,2780,3220].map((x,i)=>({x,base:x,min:x-120,max:x+150,y:G-48,hp:i===4?9:2,maxHp:i===4?9:2,boss:i===4,bossStyle:"warden",type:["melee","archer","mage","melee","boss"][i],alive:true,phase:i,attackCooldown:1.1+i*.18,windup:0,hitFlash:0})),torches=[260,720,1080,1600,2150,2500,3000,3380];const baseEnemies=enemies.map(e=>({...e}));const basePlatforms=platforms.slice(),baseSpikes=spikes.slice(),baseCrystals=crystals.slice();function resize(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=vw*dpr;canvas.height=vh*dpr;scale=Math.min(vw/W,vh/H);ox=(vw-W*scale)/2;oy=(vh-H*scale)/2;draw()}addEventListener("resize",resize);addEventListener("orientationchange",()=>setTimeout(resize,150));function toast(s){$("gameToast").textContent=s;$("gameToast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("gameToast").classList.remove("show"),1700)}function burst(x,y,n,color){for(let i=0;i<n;i++){let a=Math.random()*6.28,s=35+Math.random()*180;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-25,life:.4+Math.random()*.5,size:2+Math.random()*3,color})}}function reset(){gameTime=0;world=3520;segmentIndex=0;projectiles.length=0;C.restoreBaseEnemies(enemies,baseEnemies);platforms.splice(0,platforms.length,...basePlatforms);spikes.splice(0,spikes.length,...baseSpikes);crystals.splice(0,crystals.length,...baseCrystals);jumpBuffer=0;coyote=0;combo=0;comboTimer=0;attackChain=0;attackChainTimer=0;bossGateShown=false;dashCooldown=0;dashTime=0;dashTrail.length=0;slowMo=1;Object.assign(p,{x:70,y:G-58,vx:0,vy:0,ground:false,face:1,hp:3,inv:0,slash:0,cool:0,anim:0,checkpoint:70,crystals:0,score:0,dashReady:true,guarding:false,guardMeter:100,parryWindow:0,counterReady:false,attackHeld:false,chargeTime:0,charging:false,chargeStrike:false,counterStrike:false,airAttack:false,dodgeWindow:0,dodgeTriggered:false,guardBroken:0,airComboWindow:0,guardRegenDelay:0});crystals.forEach(c=>c.taken=false);enemies.forEach(e=>{e.alive=true;e.hp=e.maxHp;e.attackCooldown=1.4;e.windup=0;e.hitFlash=0;e.stun=0;e.moveAmount=0;e.aim=0;e.x=e.base});particles.length=0;attackHitTargets.clear();camera=0;shake=0}function begin(){reset();state="playing";$("gameOverlay").classList.add("hidden");last=performance.now();accumulator=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);try{if(innerWidth<innerHeight)screen.orientation?.lock?.("landscape").catch(()=>{})}catch{}}function pause(){if(state!=="playing")return;state="paused";$("overlayTitle").textContent="مکث";$("overlayText").textContent="نفس تازه کن؛ معبد منتظر ادامه ماجراجویی توست.";$("startBtn").textContent="ادامه بازی";$("gameOverlay").classList.remove("hidden")}function finish(win){state="dead";$("overlayTitle").textContent="این بار موفق نشدی";$("overlayText").textContent="دوباره وارد جهان بی‌پایان شو. کریستال‌ها: "+p.crystals+" · امتیاز: "+p.score;$("startBtn").textContent="شروع دوباره";$("gameOverlay").classList.remove("hidden")}$("startBtn").addEventListener("click",()=>{if(state==="paused"){state="playing";$("gameOverlay").classList.add("hidden");last=performance.now();accumulator=0;raf=requestAnimationFrame(loop)}else begin()});$("pauseBtn").addEventListener("click",pause);$("fullscreenBtn").addEventListener("click",async()=>{try{if(!document.fullscreenElement)await $("gameShell").requestFullscreen?.();else await document.exitFullscreen?.()}catch{toast("تمام‌صفحه در این مرورگر در دسترس نیست.")}});function jump(){jumpBuffer=.14}function dash(){if(state!=="playing"||!C.dashAvailable(dashCooldown,dashTime>0))return;const d=(keys.right?1:0)-(keys.left?1:0);if(d)p.face=d;dashTime=.19;dashCooldown=1.05;p.inv=Math.max(p.inv,.24);p.dodgeWindow=.19;p.dodgeTriggered=false;p.vx=p.face*690;p.vy*=.22;dashTrail.push({x:p.x,y:p.y,life:.24});burst(p.x+17,p.y+29,9,"#a8f4ef")}function performAttack(){if(p.cool>0||dashTime>0||state!=="playing")return;p.airAttack=!p.ground;p.counterStrike=p.counterReady;p.counterReady=false;attackChain=attackChainTimer>0?(attackChain%6)+1:1;attackChainTimer=1.08;p.slash=attackChain===4?.52:attackChain===6?.58:.38;p.cool=attackChain===4?.48:attackChain===6?.52:attackChain===3?.32:.23;attackHitTargets.clear()}function performChargeAttack(){if(p.cool>0||dashTime>0||state!=="playing")return;p.chargeStrike=true;p.counterStrike=p.counterReady;p.counterReady=false;p.airAttack=!p.ground;attackChain=4;attackChainTimer=1.08;p.slash=.58;p.cool=.56;attackHitTargets.clear();burst(p.x+17,p.y+28,16,"#ffd27a");toast("ضربهٔ شارژی!")}function attack(){if(p.cool>0||dashTime>0||state!=="playing")return;p.attackHeld=true;p.chargeTime=0;p.charging=false}function releaseAttack(){if(!p.attackHeld)return;p.attackHeld=false;if(C.chargeReady(p.chargeTime))performChargeAttack();else performAttack();p.chargeTime=0;p.charging=false}function guardStart(){if(state!=="playing"||p.guardBroken>0)return;p.guarding=true;p.parryWindow=.18}function guardEnd(){p.guarding=false;p.parryWindow=0}function perfectDodge(){if(p.dodgeTriggered||p.dodgeWindow<=0)return;p.dodgeTriggered=true;p.counterReady=true;slowMo=.42;combo++;comboTimer=1.3;enemies.forEach(e=>{if(e.alive&&Math.abs(e.x-p.x)<155){e.stun=Math.max(e.stun||0,.42);e.windup=0}});toast("جاخالی بی‌نقص · ضدحمله آماده است");burst(p.x+17,p.y+28,12,"#8ce8e2")}function resolveAttackHits(){if(p.slash<=0)return;const activeChain=p.chargeStrike?8:p.counterStrike?9:p.airAttack?7:attackChain,profile=C.attackProfile(activeChain),box=C.attackBox(p,p.face,profile.reach,profile.vertical);let hit=false;enemies.forEach(e=>{if(!e.alive||attackHitTargets.has(e))return;const ew=e.boss?84:36,eh=e.boss?104:48,ex=e.boss?e.x-24:e.x,ey=e.boss?G-104:e.y;if(C.overlaps(box,{x:ex,y:ey,w:ew,h:eh})){attackHitTargets.add(e);e.hp=C.applyAttackDamage(e.hp,activeChain);e.hitFlash=.28;e.stun=Math.max(e.stun||0,p.chargeStrike?.42:p.counterStrike?.3:0);e.x=C.clamp(e.x+p.face*(p.chargeStrike?38:attackChain===4?26:attackChain===3?17:10),e.min,e.max);if(p.airAttack){p.vy=C.airBounce(p.vy,245);p.airComboWindow=.55}hit=true;burst(ex+ew/2,ey+eh/2,e.boss?26:18,e.boss?"#ff9b9b":"#d4c5ff");if(e.hp<=0){e.alive=false;p.score+=e.boss?500:50*C.comboMultiplier(combo);burst(ex+ew/2,ey+eh/2,e.boss?55:24,"#8ce8e2");toast(e.boss?"نگهبان معبد شکست خورد!":"دشمن شکست خورد · +"+(50*C.comboMultiplier(combo)))}else if(e.boss)toast("نگهبان · فاز "+C.bossPhase(e.hp,e.maxHp)+" / ۳")}});if(hit){combo++;comboTimer=1.3;shake=p.chargeStrike?13:attackChain===4?10:attackChain===3?7:4;toast(p.counterStrike?"ضدحمله!":p.chargeStrike?"ضربه شارژی!":p.airAttack?"کمبوی هوایی!":attackChain===4?"ضربه نهایی!":attackChain===3?"برش صعودی!":"ضربه "+attackChain+" · کمبو "+combo)}}document.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","Space","KeyA","KeyD","KeyW","KeyJ","KeyK","KeyI"].includes(e.code))e.preventDefault();if(e.code==="ArrowLeft"||e.code==="KeyA")keys.left=true;if(e.code==="ArrowRight"||e.code==="KeyD")keys.right=true;if(["ArrowUp","KeyW","Space"].includes(e.code)){if(!keys.jump&&state==="playing")jump();keys.jump=true}if(["KeyJ","KeyK"].includes(e.code)){if(!keys.attack&&state==="playing")attack();keys.attack=true}if(e.code==="KeyI"&&!keys.guard){keys.guard=true;guardStart()}if((e.code==="ShiftLeft"||e.code==="ShiftRight"||e.code==="KeyL")&&state==="playing")dash();if(e.code==="Escape"&&state==="playing")pause()});document.addEventListener("keyup",e=>{if(e.code==="ArrowLeft"||e.code==="KeyA")keys.left=false;if(e.code==="ArrowRight"||e.code==="KeyD")keys.right=false;if(["ArrowUp","KeyW","Space"].includes(e.code)){keys.jump=false;if(p.vy< -260)p.vy*=.48;}if(["KeyJ","KeyK"].includes(e.code)){keys.attack=false;releaseAttack()}if(e.code==="KeyI"){keys.guard=false;guardEnd()}});const releaseTouchControls=[];document.querySelectorAll("[data-control]").forEach(b=>{const k=C.touchMovementKey(b.dataset.control);let held=false;const up=e=>{if(e)e.preventDefault();if(!held)return;held=false;b.classList.remove("pressed");keys[k]=false;if(k==="jump"&&p.vy< -260)p.vy*=.48;if(k==="attack")releaseAttack();if(k==="guard")guardEnd()},down=e=>{e.preventDefault();if(held||state!=="playing")return;held=true;b.classList.add("pressed");if(k==="jump"&&!keys.jump)jump();if(k==="attack"&&!keys.attack)attack();if(k==="guard")guardStart();if(k==="dash"&&!keys.dash)dash();keys[k]=true};releaseTouchControls.push(()=>up());b.addEventListener("pointerdown",e=>{try{b.setPointerCapture(e.pointerId)}catch{}down(e)});b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up)});const releaseAllInputs=()=>{Object.keys(keys).forEach(k=>keys[k]=false);p.attackHeld=false;p.chargeTime=0;p.charging=false;guardEnd();releaseTouchControls.forEach(release=>release())};window.addEventListener("blur",()=>{releaseAllInputs();pause();});document.addEventListener("visibilitychange",()=>{if(document.hidden){releaseAllInputs();pause();}});function hurt(fall=false,kind="contact",sourceDirection=0,damageAmount=1){if(p.inv>0){if(!fall&&dashTime>0)perfectDodge();return}if(!fall&&p.guarding){const outcome=C.guardOutcome(true,p.parryWindow,p.guardMeter,p.face,sourceDirection);if(outcome==="parry"){p.parryWindow=0;p.counterReady=true;p.guardMeter=Math.min(100,p.guardMeter+14);p.inv=.16;enemies.forEach(e=>{if(e.alive&&Math.abs(e.x-p.x)<165){e.stun=Math.max(e.stun||0,.82);e.windup=0}});toast("پارری کامل · دشمن آسیب‌پذیر شد");burst(p.x+17,p.y+25,18,"#b8f5ef");return}if(outcome==="block"){p.guardMeter=C.guardDrain(p.guardMeter,kind==="projectile"?14:22);p.guardRegenDelay=1.15;p.inv=.2;p.vx=-sourceDirection*45;shake=3;toast("دفاع موفق");if(p.guardMeter<=0){p.guarding=false;p.guardBroken=.75;toast("گارد شکسته شد!")}return}}p.hp=Math.max(0,p.hp-Math.max(1,Math.floor(damageAmount)));p.inv=1.3;shake=11;burst(p.x+17,p.y+25,17,"#ff879e");if(p.hp<=0){finish(false);return}if(fall){p.x=p.checkpoint;p.y=G-p.h;p.vy=0;camera=C.clamp(p.x-330,0,world-W)}else p.vx=-p.face*160;toast("آسیب دیدی · جان باقی‌مانده: "+p.hp)}function spawnEnemy(x,type,boss=false){const hp=boss?12:type==="mage"?3:type==="archer"?2:3;const e={x,base:x,min:x-150,max:x+170,y:G-(boss?104:48),hp,maxHp:hp,boss,bossStyle:boss?["warden","stormcaller","colossus"][segmentIndex%3]:"",type:bType(type,boss),alive:true,phase:Math.random()*6,attackCooldown:.8+Math.random()*.9,windup:0,hitFlash:0,aim:0};enemies.push(e);return e}function bType(type,boss){return boss?"boss":type}function extendWorld(){if(p.x<world-1500)return;const start=world;world+=2400;segmentIndex++;const types=["melee","archer","mage"];for(let i=0;i<4;i++){const type=types[(segmentIndex+i*2)%3];spawnEnemy(start+300+i*390,type,false)}if(segmentIndex%2===0)spawnEnemy(start+1900,"boss",true);else spawnEnemy(start+1900,types[segmentIndex%3],false);for(let i=0;i<6;i++){const x=start+180+i*350;crystals.push({x,y:G-100-(i%2)*28,taken:false,phase:i+segmentIndex*7})}if(segmentIndex%2===1){platforms.push({x:start+850,y:350,w:150,h:18},{x:start+1450,y:315,w:180,h:18});spikes.push({x:start+1170,w:85})}const biome=C.biomeForDistance(p.x);const names={"moonlit-ruins":"ویرانه‌های مهتابی","emerald-forest":"جنگل زمردی","frostbound-peaks":"قله‌های یخ‌زده","ember-wastes":"سرزمین خاکستر"};toast("ناحیه جدید · "+names[biome]);const cutoff=camera-1100;for(let i=enemies.length-1;i>=0;i--)if(!enemies[i].alive&&enemies[i].x<cutoff)enemies.splice(i,1);for(let i=platforms.length-1;i>=0;i--)if(platforms[i].x+platforms[i].w<cutoff)platforms.splice(i,1);for(let i=spikes.length-1;i>=0;i--)if(spikes[i].x+spikes[i].w<cutoff)spikes.splice(i,1);for(let i=crystals.length-1;i>=0;i--)if(crystals[i].x<cutoff)crystals.splice(i,1)}function fireProjectile(e,type,offset=0,spawnShift=0,speedScale=1){const sx=e.x+(e.boss?42:18)+spawnShift,sy=type==="shockwave"?G-17:e.y+(e.boss?48:22),lead=type==="arrow"?.24:type==="orb"?.12:0,tx=p.x+p.w/2+p.vx*lead,ty=p.y+p.h*.48+p.vy*lead,dx=tx-sx,dy=ty-sy,d=Math.max(1,Math.hypot(dx,dy)),speed=(e.boss?300:C.enemyProfile(e.type).speed)*speedScale,angle=Math.atan2(dy,dx)+offset;projectiles.push({x:sx,y:sy,vx:type==="shockwave"?Math.sign(dx||1)*speed:Math.cos(angle)*speed,vy:type==="shockwave"?0:Math.sin(angle)*speed,life:3,type,damage:1,phase:0})}function updateEnemyAI(dt){const playerBox={x:p.x+5,y:p.y+5,w:p.w-10,h:p.h-8};enemies.forEach(e=>{if(!e.alive)return;const startX=e.x;if(e.stun>0){e.moveAmount=0;e.stun=Math.max(0,e.stun-dt);e.hitFlash=Math.max(e.hitFlash||0,.04);return}const bossPhase=e.boss?C.bossPhase(e.hp,e.maxHp):1,bossPattern=e.boss?C.bossAttackProfile(e.bossStyle,bossPhase):null;e.phase+=dt*(e.boss?1.4+bossPhase*.35:2);e.hitFlash=Math.max(0,e.hitFlash-dt);e.attackCooldown-=dt;const dx=(p.x+p.w/2)-(e.x+(e.boss?42:18)),dy=(p.y+p.h/2)-(e.y+(e.boss?52:24)),dist=Math.hypot(dx,dy);e.aim=Math.atan2(dy,dx);if(e.windup>0){e.windup-=dt;if(e.windup<=0){if(e.boss&&bossPattern.attack==="orb"){for(let shot=0;shot<bossPattern.shots;shot++){const offset=(shot-(bossPattern.shots-1)/2)*bossPattern.spread;fireProjectile(e,"orb",offset,0,bossPattern.speedScale)}}else if(e.boss&&bossPattern.attack==="shockwave"){for(let wave=0;wave<bossPattern.waves;wave++)fireProjectile(e,"shockwave",0,Math.sign(dx||1)*wave*30,bossPattern.speedScale)}else if(e.boss){const impactDistance=Math.max(0,Math.abs(dx)-bossPattern.lunge);if(impactDistance<bossPattern.reach&&Math.abs(dy)<110)hurt(false,"melee",-Math.sign(dx),bossPattern.damage);e.x=C.clamp(e.x+Math.sign(dx)*bossPattern.lunge,e.min,e.max)}else if(e.type==="melee"){if(Math.abs(dx)<78&&Math.abs(dy)<95)hurt(false,"melee",-Math.sign(dx))}else fireProjectile(e,e.type==="archer"?"arrow":"orb");e.attackCooldown=e.boss?bossPattern.cooldown:C.enemyProfile(e.type).cooldown}}else if(e.attackCooldown<=0&&(e.boss?dist<560:dist<C.enemyProfile(e.type).range)){e.windup=e.boss?bossPattern.windup:C.enemyProfile(e.type).windup;e.aim=Math.atan2(dy,dx)}if(!e.boss&&e.type==="melee"){if(dist>48&&dist<380)e.x=C.clamp(e.x+Math.sign(dx)*Math.min(155,Math.abs(dx)*1.05)*dt,e.min,e.max);if(C.overlaps(playerBox,{x:e.x,y:e.y,w:36,h:48}))hurt(false,"contact",-Math.sign(dx))}else if(!e.boss&&e.type==="archer"){if(dist<205)e.x=C.clamp(e.x-Math.sign(dx)*125*dt,e.min,e.max);else if(dist>330)e.x=C.clamp(e.x+Math.sign(dx)*92*dt,e.min,e.max)}else if(!e.boss&&e.type==="mage"){if(dist<265)e.x=C.clamp(e.x-Math.sign(dx)*88*dt,e.min,e.max);else if(dist>365)e.x=C.clamp(e.x+Math.sign(dx)*72*dt,e.min,e.max)}else if(e.boss&&dist>100)e.x=C.clamp(e.x+Math.sign(dx)*Math.min(80,Math.abs(dx)*(.35+bossPhase*.08))*dt,e.min,e.max);e.moveAmount=Math.min(1,Math.abs(e.x-startX)/Math.max(.001,dt*110));});for(let i=projectiles.length-1;i>=0;i--){const q=projectiles[i];q.life-=dt;q.phase+=dt;if(q.type==="orb"){const dx=p.x+p.w/2-q.x,dy=p.y+p.h/2-q.y,d=Math.max(1,Math.hypot(dx,dy));q.vx+=dx/d*95*dt;q.vy+=dy/d*95*dt;const speed=Math.hypot(q.vx,q.vy);if(speed>275){q.vx=q.vx/speed*275;q.vy=q.vy/speed*275}}q.x+=q.vx*dt;q.y+=q.vy*dt;if(C.overlaps({x:q.x-(q.type==="shockwave"?22:9),y:q.y-(q.type==="shockwave"?7:9),w:q.type==="shockwave"?44:18,h:q.type==="shockwave"?14:18},playerBox)&&(q.type!=="shockwave"||p.y+p.h>=G-25)){hurt(false,"projectile",-Math.sign(q.vx));q.life=0}if(q.life<=0||q.x<camera-180||q.x>camera+W+250)projectiles.splice(i,1)}}function update(dt){gameTime+=dt;p.anim+=dt*9;attackChainTimer=Math.max(0,attackChainTimer-dt);if(attackChainTimer===0)attackChain=0;dashCooldown=Math.max(0,dashCooldown-dt);dashTime=Math.max(0,dashTime-dt);comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0)combo=0;p.inv=Math.max(0,p.inv-dt);p.slash=Math.max(0,p.slash-dt);p.cool=Math.max(0,p.cool-dt);p.parryWindow=Math.max(0,p.parryWindow-dt);p.dodgeWindow=Math.max(0,p.dodgeWindow-dt);p.guardBroken=Math.max(0,p.guardBroken-dt);p.airComboWindow=Math.max(0,p.airComboWindow-dt);p.guardRegenDelay=Math.max(0,(p.guardRegenDelay||0)-dt);if(!p.guarding)p.guardMeter=C.guardRecover(p.guardMeter,dt,p.guardRegenDelay);if(p.guarding){p.guardMeter=Math.max(0,p.guardMeter-5*dt);if(p.guardMeter<=0){p.guarding=false;p.guardBroken=.75;toast("گارد شکسته شد!")}}if(p.attackHeld){p.chargeTime+=dt;p.charging=C.chargeReady(p.chargeTime)}if(p.slash===0){p.chargeStrike=false;p.counterStrike=false;p.airAttack=false}if(p.ground)coyote=.12;else coyote=Math.max(0,coyote-dt);jumpBuffer=Math.max(0,jumpBuffer-dt);if(jumpBuffer>0&&coyote>0){p.vy=-670;p.ground=false;coyote=0;jumpBuffer=0;burst(p.x+17,p.y+p.h,8,"#a99cff")}let dir=C.movementAxis(keys.left,keys.right);if(dashTime<=0){const control= p.ground?1:.72;if(dir){p.face=dir;p.vx=C.approach(p.vx,dir*300,2500*control*dt)}else p.vx=C.approach(p.vx,0,(p.ground?3200:820)*dt);if(p.guarding)p.vx=C.approach(p.vx,0,3200*dt)}else{p.vx=p.face*690;dashTrail.push({x:p.x,y:p.y,life:.16});if(dashTrail.length>7)dashTrail.shift()}p.x=Math.max(0,p.x+p.vx*dt);let prev=p.y+p.h;p.vy=Math.min(950,p.vy+gravity*dt);p.y+=p.vy*dt;p.ground=false;if(p.y+p.h>=G){p.y=G-p.h;p.vy=0;p.ground=true}platforms.forEach(a=>{if(p.vy>=0&&prev<=a.y+8&&p.y+p.h>=a.y&&p.x+p.w>a.x&&p.x<a.x+a.w){p.y=a.y-p.h;p.vy=0;p.ground=true}});if(p.x>p.checkpoint+1400){p.checkpoint=Math.floor(p.x/1400)*1400;toast("نقطه بازگشت فعال شد")}updateEnemyAI(dt);resolveAttackHits();spikes.forEach(s=>{if(C.overlaps({x:p.x+6,y:p.y+p.h-17,w:p.w-12,h:16},{x:s.x,y:G-13,w:s.w,h:13})&&p.inv<=0)hurt()});crystals.forEach(c=>{if(!c.taken&&Math.hypot(p.x+17-c.x,p.y+29-c.y)<39){c.taken=true;p.crystals++;let score=C.scoreForCrystal(p.crystals);p.score+=score;burst(c.x,c.y,13,"#8ce8e2");toast("کریستال جمع شد · +"+score)}});dashTrail.forEach(a=>a.life-=dt);for(let i=dashTrail.length-1;i>=0;i--)if(dashTrail[i].life<=0)dashTrail.splice(i,1);particles.forEach(a=>{a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=380*dt;a.life-=dt});for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);camera=C.approach(camera,Math.max(0,p.x-330),Math.max(720,Math.abs(p.vx)*2.8)*dt);shake=Math.max(0,shake-dt*18);if(p.y>H+120)hurt(true);extendWorld();const guardHud=$("guardValue");if(guardHud)guardHud.textContent="◆ "+Math.ceil(p.guardMeter);const boss=enemies.find(e=>e.boss&&e.alive&&Math.abs(e.x-p.x)<1000),bossHud=$("bossHud");if(bossHud){bossHud.classList.toggle("visible",!!boss);if(boss){$("bossHealthFill").style.width=(boss.hp/boss.maxHp*100)+"%";$("bossPhase").textContent="فاز "+C.bossPhase(boss.hp,boss.maxHp)+" از ۳";bossHud.querySelector(".boss-meta b").textContent=boss.bossStyle==="stormcaller"?"سالار توفان":boss.bossStyle==="colossus"?"غول خاکستر":"نگهبان سایه"}}$("distanceBar").style.width=(p.x%2200)/2200*100+"%";const biomeNames={"moonlit-ruins":"ویرانه‌های مهتابی","emerald-forest":"جنگل زمردی","frostbound-peaks":"قله‌های یخ‌زده","ember-wastes":"سرزمین خاکستر"};const sub=document.querySelector(".hud-title small");if(sub)sub.textContent=biomeNames[C.biomeForDistance(p.x)]+" · مسیر "+(Math.floor(p.x/2200)+1);$("healthValue").textContent="♥ ".repeat(p.hp).trim()||"—";$("crystalValue").textContent="◇ "+new Intl.NumberFormat("fa-IR").format(p.crystals)}function bg(){const t=performance.now(),g=ctx.createLinearGradient(0,0,0,H);const biome=C.biomeForDistance(p.x),phase=Math.floor(gameTime/45)%4,sky=biome==="emerald-forest"?["#10241f","#345247","#59634b"]:biome==="frostbound-peaks"?["#0c1c35","#435a78","#8ba2b7"]:biome==="ember-wastes"?["#2a101b","#60313a","#8b5544"]:["#090f20","#25243e","#343047"];g.addColorStop(0,sky[0]);g.addColorStop(.42,sky[1]);g.addColorStop(.78,sky[2]);g.addColorStop(1,phase===2?"#d4a978":"#111827");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);const dayTint=["#07102a88","#ffad6b30","#ffe7a52c","#54243f55"][phase];ctx.fillStyle=dayTint;ctx.fillRect(0,0,W,H);const mx=690-camera*.075,my=124;let halo=ctx.createRadialGradient(mx,my,18,mx,my,235);halo.addColorStop(0,"#d7c8ff30");halo.addColorStop(.42,"#a99be52a");halo.addColorStop(1,"#9d8bd900");ctx.fillStyle=halo;ctx.fillRect(mx-240,my-240,480,480);ctx.save();ctx.shadowBlur=phase===2?42:30;ctx.shadowColor=phase===2?"#ffe6a0aa":"#e4d9ff88";ctx.fillStyle=phase===2?"#fff0b8":phase===1?"#ffc39b":phase===3?"#eaa0a3":"#e8e4ff";ctx.beginPath();ctx.arc(mx,my,phase===2?43:39,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;if(phase===0){ctx.fillStyle="#18203a";ctx.beginPath();ctx.arc(mx+18,my-13,37,0,Math.PI*2);ctx.fill()}ctx.restore();ctx.strokeStyle="#c8b8ee22";ctx.lineWidth=1;ctx.beginPath();ctx.arc(mx,my,55,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(mx,my,68,0,Math.PI*2);ctx.stroke();if(phase===0||phase===3){for(let i=0;i<54;i++){const x=((i*173-camera*.12)%(W+80)+W+80)%(W+80),y=24+(i*71)%245;ctx.globalAlpha=.3+((Math.sin(t*.0008+i)+1)*.22);ctx.fillStyle=i%4===0?"#a8f4ef":"#ffffff";ctx.fillRect(x,y,i%7===0?2.2:1.4,i%7===0?2.2:1.4)}}ctx.globalAlpha=1;mountains(.12,"#292941",285);mountains(.22,"#24243d",330);mountains(.36,"#1b2036",372);for(let i=0;i<11;i++){const x=i*430+180-camera*.55;if(x<-180||x>W+180)continue;const h=150+(i%3)*34;ctx.fillStyle="#11182a";ctx.fillRect(x-15,438-h,30,h);ctx.fillRect(x-26,430-h,52,13);ctx.fillRect(x-21,420-h,42,8);ctx.fillStyle="#766a91";ctx.fillRect(x-26,430-h,52,2);ctx.fillStyle="#a99bca22";ctx.fillRect(x-11,438-h+18,2,h-24);ctx.fillRect(x+8,438-h+18,2,h-24)}}function mountains(speed,color,base){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W+40;x+=40){let wx=x+camera*speed;ctx.lineTo(x,base+Math.sin(wx*.008)*35+Math.sin(wx*.021)*18)}ctx.lineTo(W,H);ctx.fill()}function atmosphere(t){for(let i=0;i<5;i++){const y=G-105+i*24+Math.sin(t*.00035+i*1.7)*7,shift=(t*.012*(i+1))%(W+260)-130;let mist=ctx.createLinearGradient(0,y-18,0,y+22);mist.addColorStop(0,"#a8b8d800");mist.addColorStop(.5,i%2?"#b8b2df12":"#9de2e51a");mist.addColorStop(1,"#a8b8d800");ctx.fillStyle=mist;ctx.beginPath();ctx.moveTo(-160,y);for(let x=-160;x<=W+160;x+=80)ctx.lineTo(x,y+Math.sin((x+shift)*.009+i)*9);ctx.lineTo(W+160,y+30);ctx.lineTo(-160,y+30);ctx.fill()}for(let i=0;i<22;i++){const x=((i*191-t*(.012+(i%4)*.006))%(W+40)+W+40)%(W+40)-20,y=115+(i*83)%285+Math.sin(t*.001+i)*8;ctx.globalAlpha=.22+((Math.sin(t*.0015+i*2)+1)*.16);ctx.fillStyle=i%4===0?"#a8f4ef":"#d6c6ff";ctx.beginPath();ctx.arc(x,y,1+(i%3)*.45,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1}function ruinDetails(t){for(let i=0;i<9;i++){const wx=250+i*420,x=wx-camera*.82;if(x<-90||x>W+90)continue;const glow=.42+Math.sin(t*.001+i*1.8)*.2;ctx.save();ctx.translate(x,0);ctx.fillStyle="#0d1425";ctx.fillRect(-24,262,48,176);ctx.fillRect(-34,255,68,12);ctx.fillRect(-28,246,56,8);ctx.fillStyle="#55506d";ctx.fillRect(-34,255,68,2);ctx.fillStyle="#a99bd0";ctx.globalAlpha=.26;ctx.fillRect(-17,276,2,130);ctx.fillRect(15,276,2,130);ctx.globalAlpha=1;ctx.strokeStyle=`rgba(180,157,231,${glow})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,315);ctx.lineTo(0,298);ctx.lineTo(10,315);ctx.lineTo(0,332);ctx.closePath();ctx.stroke();ctx.strokeStyle=`rgba(143,226,231,${glow*.55})`;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,315,20+Math.sin(t*.002+i)*2,0,Math.PI*2);ctx.stroke();ctx.fillStyle=`rgba(131,220,224,${glow*.16})`;ctx.beginPath();ctx.arc(0,315,27,0,Math.PI*2);ctx.fill();ctx.restore()}for(let i=0;i<4;i++){const x=1180+i*760-camera*.68;if(x<-120||x>W+120)continue;ctx.save();ctx.translate(x,0);ctx.fillStyle="#11172a";ctx.beginPath();ctx.moveTo(-70,438);ctx.lineTo(-56,310);ctx.lineTo(-35,285);ctx.lineTo(0,270);ctx.lineTo(35,285);ctx.lineTo(56,310);ctx.lineTo(70,438);ctx.closePath();ctx.fill();ctx.fillStyle="#090f1d";ctx.beginPath();ctx.moveTo(-37,438);ctx.lineTo(-28,317);ctx.quadraticCurveTo(0,276,28,317);ctx.lineTo(37,438);ctx.fill();ctx.strokeStyle="#8d7caf44";ctx.lineWidth=2;ctx.stroke();ctx.restore()}}function biomeLandmarks(t){const biome=C.biomeForDistance(p.x),start=Math.floor(p.x/2200)*2200;for(let i=0;i<9;i++){const wx=start+i*290+90,x=wx-camera*.62;if(x<-130||x>W+130)continue;ctx.save();if(biome==="emerald-forest"){const h=120+(i%4)*28;ctx.fillStyle="#101f20";ctx.fillRect(x-7,G-h,14,h);ctx.fillStyle=i%2?"#183b32":"#204638";for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(x,G-h-35+k*22);ctx.lineTo(x-43+k*4,G-h+35+k*17);ctx.lineTo(x+43-k*4,G-h+35+k*17);ctx.closePath();ctx.fill()}ctx.strokeStyle="#8ab98b66";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+15,G-h+12);ctx.quadraticCurveTo(x+42,G-h+45,x+26,G-h+76);ctx.stroke()}else if(biome==="frostbound-peaks"){const h=140+(i%4)*35;ctx.fillStyle="#263e59";ctx.beginPath();ctx.moveTo(x-55,G);ctx.lineTo(x-19,G-h*.72);ctx.lineTo(x-5,G-h);ctx.lineTo(x+17,G-h*.62);ctx.lineTo(x+53,G);ctx.closePath();ctx.fill();ctx.fillStyle="#b7d7e8";ctx.beginPath();ctx.moveTo(x-19,G-h*.72);ctx.lineTo(x-5,G-h);ctx.lineTo(x+6,G-h*.68);ctx.lineTo(x-5,G-h*.78);ctx.closePath();ctx.fill()}else if(biome==="ember-wastes"){const h=110+(i%4)*35;ctx.fillStyle="#271b25";ctx.beginPath();ctx.moveTo(x-32,G);ctx.lineTo(x-22,G-h);ctx.lineTo(x+9,G-h-14);ctx.lineTo(x+28,G-h*.5);ctx.lineTo(x+36,G);ctx.closePath();ctx.fill();ctx.strokeStyle="#ff986044";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-8,G-18);ctx.lineTo(x+1,G-49);ctx.lineTo(x-4,G-h*.5);ctx.stroke();ctx.fillStyle="#ff805022";ctx.beginPath();ctx.arc(x,G-h*.5,40+Math.sin(t*.002+i)*5,0,Math.PI*2);ctx.fill()}ctx.restore()}}function ground(){const biome=C.biomeForDistance(p.x),colors=biome==="emerald-forest"?["#536c4d","#263e32","#081711"]:biome==="frostbound-peaks"?["#8aa8bd","#3d526d","#101b2d"]:biome==="ember-wastes"?["#805044","#3a2830","#140d16"]:["#454056","#29283c","#080e19"];const g=ctx.createLinearGradient(0,G,0,H);g.addColorStop(0,colors[0]);g.addColorStop(.12,colors[1]);g.addColorStop(1,colors[2]);ctx.fillStyle=g;ctx.fillRect(0,G,W,H-G);ctx.fillStyle="#aaa0c5";ctx.fillRect(0,G,W,2);ctx.fillStyle="#b6a9dc22";ctx.fillRect(0,G+3,W,2);for(let i=0;i<42;i++){const x=((i*97-camera*.9)%(W+60)+W+60)%(W+60)-30,y=G+15+(i*29)%92;ctx.fillStyle=i%3?"#c0b5d00d":"#a8e8e80c";ctx.fillRect(x,y,12+(i%5)*5,1)}for(let i=0;i<12;i++){const x=i*91-(camera*.95%91);ctx.strokeStyle="#a99ac522";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,G+7);ctx.lineTo(x-9,G+17+(i%4)*5);ctx.lineTo(x+3,G+23+(i%4)*5);ctx.stroke()}platforms.forEach((a,i)=>{const x=a.x-camera;if(x<-200||x>W+200)return;const gr=ctx.createLinearGradient(x,a.y,x,a.y+25);gr.addColorStop(0,"#9a91ad");gr.addColorStop(.12,"#5a536d");gr.addColorStop(1,"#171b2c");ctx.fillStyle=gr;ctx.beginPath();ctx.roundRect(x,a.y,a.w,a.h,5);ctx.fill();ctx.fillStyle="#e1d5f588";ctx.fillRect(x+5,a.y+2,a.w-10,2);ctx.fillStyle="#15192a";ctx.fillRect(x+9,a.y+a.h-3,a.w-18,3);for(let k=0;k<Math.floor(a.w/42);k++){ctx.strokeStyle="#c4b5df25";ctx.beginPath();ctx.moveTo(x+18+k*42,a.y+7);ctx.lineTo(x+24+k*42,a.y+13);ctx.stroke()}});spikes.forEach(s=>{const x=s.x-camera;if(x<-150||x>W+150)return;ctx.fillStyle="#171a2b";ctx.strokeStyle="#9e8cae88";ctx.lineWidth=1;for(let k=0;k<s.w;k+=22){ctx.beginPath();ctx.moveTo(x+k,G);ctx.lineTo(x+k+11,G-23);ctx.lineTo(x+k+22,G);ctx.fill();ctx.stroke()}})}function torch(t){torches.forEach((wx,i)=>{const x=wx-camera;if(x<-60||x>W+60)return;const y=G-70,f=Math.sin(t*.012+i*3)*4,pulse=45+f*2;const gl=ctx.createRadialGradient(x,y-20,2,x,y-20,pulse);gl.addColorStop(0,"#ffd69b99");gl.addColorStop(.25,"#ffad5c44");gl.addColorStop(1,"#ff9b4500");ctx.fillStyle=gl;ctx.fillRect(x-pulse,y-pulse-20,pulse*2,pulse*2);ctx.fillStyle="#55465f";ctx.fillRect(x-4,y-15,8,26);ctx.fillStyle="#a98a72";ctx.fillRect(x-6,y-17,12,4);ctx.save();ctx.translate(x,y-21);ctx.shadowBlur=17;ctx.shadowColor="#ffb45c";ctx.fillStyle="#ffb45c";ctx.beginPath();ctx.moveTo(0,12);ctx.bezierCurveTo(-11,1,-2,-7,1,-15);ctx.bezierCurveTo(10,-5,11,3,0,12);ctx.fill();ctx.fillStyle="#fff0bd";ctx.beginPath();ctx.ellipse(0,3,2.5,6+f*.15,0,0,Math.PI*2);ctx.fill();ctx.restore()})}function drawCrystal(c,t){const x=c.x-camera,y=c.y+Math.sin(t*.003+c.phase)*5;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.002+c.phase)*.15);ctx.globalAlpha=.18;ctx.fillStyle="#8ce8e8";ctx.beginPath();ctx.arc(0,0,27,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.shadowBlur=25;ctx.shadowColor="#8ee8e8";const g=ctx.createLinearGradient(-10,-19,11,19);g.addColorStop(0,"#ffffff");g.addColorStop(.35,"#a7ffff");g.addColorStop(.7,"#83e3e7");g.addColorStop(1,"#6574c7");ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(11,-3);ctx.lineTo(5,13);ctx.lineTo(0,19);ctx.lineTo(-9,2);ctx.fill();ctx.strokeStyle="#eaffffcc";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(1,8);ctx.stroke();ctx.restore()}const enemyAtlas=new Image();
enemyAtlas.decoding="async";
enemyAtlas.src="./assets/enemy-atlas.svg";
function drawEnemy(e,t){
 if(!e.alive)return;
 const boss=!!e.boss,x=e.x-camera,style=boss?e.bossStyle:"";
 if(x<-150||x>W+150)return;
 const character=boss?(style==="stormcaller"?4:style==="colossus"?5:3):(e.type==="archer"?1:e.type==="mage"?2:0);
 const moving=(e.moveAmount||0)>.12;
 const pose=(e.windup>0||e.hitFlash>0)?2:(moving&&Math.sin(e.phase*5.2)>0?1:0);
 const frame=character*3+pose;
 const cell=160,h=boss?126:82,w=boss?104:62;
 const wind=e.windup>0,hurt=e.hitFlash>0;
 const hpRatio=e.maxHp>0?Math.max(0,Math.min(1,e.hp/e.maxHp)):0;
 const phase=boss?C.bossPhase(e.hp,e.maxHp):0;
 const palette=style==="stormcaller"?"#b99aff":style==="colossus"?"#ff986e":e.type==="mage"?"#b68cff":e.type==="archer"?"#b6e59b":"#a99be0";
 const bob=Math.sin(e.phase*(boss?2.3:3.1))*(boss?2.7:1.9);
 const stride=Math.sin(e.phase*5.2);
 const facing=e.aim!==undefined?Math.cos(e.aim)<0:-1;
 // Ground shadow and boss arena sigil.
 ctx.save();ctx.globalAlpha=.22;ctx.fillStyle="#02040c";ctx.beginPath();ctx.ellipse(x+(boss?42:18),G-2,boss?58:29,boss?9:5,0,0,Math.PI*2);ctx.fill();ctx.restore();
 if(boss){
  const pulse=.5+.5*Math.sin(t*.004+e.phase);
  ctx.save();ctx.translate(x+42,G-3);ctx.globalAlpha=.13+phase*.025;
  ctx.strokeStyle=palette;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,58+pulse*5,12+pulse*2,0,0,Math.PI*2);ctx.stroke();
  ctx.rotate(t*.00022*(style==="colossus"?-1:1));
  for(let i=0;i<8;i++){const ang=i*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(ang)*37,Math.sin(ang)*8);ctx.lineTo(Math.cos(ang)*51,Math.sin(ang)*10);ctx.stroke()}
  ctx.restore();
  // Phase energy rises as the boss loses health.
  if(phase>=2){
   ctx.save();ctx.globalAlpha=.12+.08*pulse;ctx.strokeStyle=palette;ctx.lineWidth=2;
   ctx.beginPath();ctx.ellipse(x+42,G-66,42+pulse*7,61+pulse*5,0,0,Math.PI*2);ctx.stroke();
   if(phase===3){ctx.globalAlpha=.18+pulse*.12;ctx.fillStyle=palette;ctx.beginPath();ctx.arc(x+42,G-68,24+pulse*8,0,Math.PI*2);ctx.fill()}
   ctx.restore();
  }
 }else if(e.type==="mage"){
  const pulse=.5+.5*Math.sin(t*.006+e.phase);
  ctx.save();ctx.globalAlpha=.18+pulse*.12;ctx.fillStyle=palette;ctx.shadowBlur=18;ctx.shadowColor=palette;
  ctx.beginPath();ctx.arc(x+18,G-45,17+pulse*5,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 ctx.save();
 ctx.translate(x+(boss?42:18),G+bob);
 if(e.aim!==undefined)ctx.scale(facing<0?-1:1,1);
 const lean=wind?(boss?-.075:-.12):hurt?.045:stride*.012;
 ctx.rotate(lean);
 if(enemyAtlas.complete&&enemyAtlas.naturalWidth){
  ctx.shadowBlur=wind?30:boss?22:14;ctx.shadowColor=wind?"#ff7189":palette;
  if(hurt)ctx.globalAlpha=.72+.28*Math.sin(t*.06);
  ctx.drawImage(enemyAtlas,frame*cell,0,cell,cell,-w/2,-h,w,h);
 }else{
  ctx.fillStyle="#39304f";ctx.beginPath();ctx.roundRect(-w*.32,-h*.8,w*.64,h*.8,12);ctx.fill();
 }
 ctx.globalAlpha=1;ctx.shadowBlur=0;
 // Distinct attack telegraphs: a blade sweep, an arrow lane, or a charged spell.
 if(wind){
  const pulse=.5+.5*Math.sin(t*.025);
  ctx.lineWidth=boss?3:2;ctx.strokeStyle=boss?"#ff7189":e.type==="mage"?"#c5a0ff":e.type==="archer"?"#c7e9a8":"#ffd08a";
  ctx.globalAlpha=.45+pulse*.48;
  if(e.type==="archer"&&!boss){
   ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(12,-h*.48);ctx.lineTo(112,-h*.48);ctx.stroke();ctx.setLineDash([]);
  }else if(e.type==="mage"&&!boss){
   ctx.beginPath();ctx.arc(0,-h*.48,17+pulse*5,0,Math.PI*2);ctx.stroke();
   for(let i=0;i<4;i++){const ang=t*.004+i*Math.PI/2;ctx.beginPath();ctx.arc(Math.cos(ang)*25,-h*.48+Math.sin(ang)*25,2.5,0,Math.PI*2);ctx.stroke()}
  }else{
   ctx.beginPath();ctx.ellipse(0,-h*.43,w*.66+pulse*5,h*.53+pulse*3,0,-Math.PI*.83,Math.PI*.83);ctx.stroke();
  }
  ctx.globalAlpha=1;
 }
 // Small footfall glints make the enemy feel grounded without adding particles.
 if(!boss&&Math.abs(stride)>.88){
  ctx.globalAlpha=.22;ctx.fillStyle=palette;ctx.beginPath();ctx.ellipse(-10+stride*7,-2,4,1.5,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 }
 ctx.restore();
 if(boss||hpRatio<1){
  const bw=boss?92:42,by=boss?G-143:e.y-14;
  ctx.save();ctx.globalAlpha=boss?1:.9;ctx.fillStyle="#080914dd";ctx.fillRect(x+(boss?-4:0),by,bw,5);
  const grad=ctx.createLinearGradient(x,by,x+bw,by);
  grad.addColorStop(0,hurt?"#fff0ee":boss?"#ff7189":"#d4a0ff");grad.addColorStop(1,boss?"#ffb16e":"#8ce8e2");
  ctx.fillStyle=grad;ctx.fillRect(x+(boss?-4:0),by,(bw-1)*hpRatio,3);
  if(boss){ctx.fillStyle="#f3d9ff";ctx.font="9px sans-serif";ctx.textAlign="center";
   const name=style==="stormcaller"?"فرمانروای توفان":style==="colossus"?"غول خاکستر":"نگهبان کهن";
   ctx.fillText(name+" · فاز "+phase,x+42,by-5);
  }
  ctx.restore();
 }
}const heroSprite=new Image();
heroSprite.decoding="async";
heroSprite.src="./assets/hero-warrior.svg";
function playerDraw(t){
 ctx.save();ctx.globalAlpha=.3;ctx.fillStyle="#030611";ctx.beginPath();ctx.ellipse(p.x-camera+17,G-2,20,5,0,0,Math.PI*2);ctx.fill();ctx.restore();
 for(const a of dashTrail){ctx.globalAlpha=Math.max(0,a.life/.24)*.2;ctx.fillStyle="#9af4f1";ctx.beginPath();ctx.ellipse(a.x-camera+17,a.y+29,15,25,0,0,Math.PI*2);ctx.fill()}
 ctx.globalAlpha=1;
 ctx.save();
 const moving=Math.abs(p.vx)>38&&p.ground;
 const bob=moving?Math.abs(Math.sin(p.anim*1.7))*1.5:Math.sin(p.anim*.65)*.7;
 ctx.translate(p.x-camera+17,p.y+61+bob);
 const gait=moving?Math.sin(p.anim*1.7):0;
 ctx.rotate(p.slash>0?(attackChain===2?-.075:attackChain===4?.11:attackChain===6?-.12:0):gait*.018);
 ctx.scale(1+gait*.018,1-Math.abs(gait)*.012);
 if(p.face<0)ctx.scale(-1,1);
 if(p.inv>0&&Math.floor(t/85)%2===0)ctx.globalAlpha=.42;
 ctx.shadowBlur=16;ctx.shadowColor="#8b78ff66";
 if(heroSprite.complete&&heroSprite.naturalWidth){
  let frame=0;
  if(p.slash>0)frame=3;
  else if(p.guarding||p.parryWindow>0)frame=4;
  else if(!p.ground)frame=p.vy<0?2:2;
  else if(moving)frame=(Math.floor(p.anim*1.8)%2)?1:0;
  ctx.drawImage(heroSprite,frame*128,0,128,256,-34,-96,68,96);
 }else{
  ctx.fillStyle="#24223a";ctx.beginPath();ctx.ellipse(0,-48,13,22,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#9de9ed";ctx.fillRect(4,-69,5,3);
 }
 if(p.slash>0){
  const activeChain=p.chargeStrike?8:p.counterStrike?9:p.airAttack?7:attackChain;
  const profile=C.attackProfile(activeChain);
  const duration=p.chargeStrike?.58:p.counterStrike?.44:p.airAttack?.4:attackChain===4?.52:attackChain===6?.58:.38;
  const progress=Math.max(0,Math.min(1,1-p.slash/duration)),reach=profile.reach;
  const paths={
   horizontal:[[5,-24],[reach*.58,-36],[reach,13]],
   rising:[[5,28],[reach*.48,-35],[reach,-39]],
   cross:[[5,-39],[reach*.52,-2],[reach,31]],
   overhead:[[reach*.25,-64],[reach*.86,-22],[reach*.52,38]],
   reverse:[[reach*.9,-34],[reach*.32,-8],[reach*.16,34]],
   thrust:[[5,-5],[reach*.52,-17],[reach,0]],
   air:[[5,-18],[reach*.45,-70],[reach,-26]],
   charged:[[0,32],[reach*.72,-82],[reach,12]],
   counter:[[reach*.82,32],[reach*.34,-52],[5,-18]]
  };
  const path=paths[profile.angle]||paths.horizontal;
  const sweep=progress<.28?progress/.28:1,fade=progress>.82?(1-progress)/.18:1;
  ctx.save();ctx.globalAlpha=Math.max(0,fade)*(.82+.18*Math.sin(progress*Math.PI));
  ctx.lineCap="round";ctx.lineJoin="round";
  ctx.strokeStyle=profile.angle==="charged"?"#ffd27a":profile.angle==="counter"?"#8ce8e2":profile.angle==="overhead"?"#fff0c2":profile.angle==="rising"||profile.angle==="reverse"?"#d6b5ff":profile.angle==="thrust"?"#b9faff":"#e8f8ff";
  ctx.lineWidth=profile.angle==="charged"?15:profile.angle==="counter"?11:profile.angle==="thrust"?8:profile.angle==="overhead"?12:9;
  ctx.shadowBlur=profile.angle==="charged"?42:profile.angle==="counter"?34:25;ctx.shadowColor=ctx.strokeStyle;
  ctx.beginPath();ctx.moveTo(path[0][0],path[0][1]);ctx.quadraticCurveTo(path[1][0]*sweep,path[1][1]*sweep,path[2][0]*sweep,path[2][1]*sweep);ctx.stroke();
  ctx.globalAlpha*=.72;ctx.strokeStyle="#ffffff";ctx.lineWidth=profile.angle==="charged"?5:3;ctx.shadowBlur=12;
  ctx.beginPath();ctx.moveTo(path[0][0]+3,path[0][1]-3);ctx.quadraticCurveTo(path[1][0]*sweep,path[1][1]*sweep-5,path[2][0]*sweep,path[2][1]*sweep-2);ctx.stroke();
  if(profile.damage>1){ctx.globalAlpha*=.8;ctx.strokeStyle=profile.angle==="charged"?"#ffe3a0":"#c9faff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(reach*.48,0,reach*.46,-.95,.72);ctx.stroke()}
  ctx.restore();
 }
 ctx.restore();
}
const cloudBank=document.createElement("canvas");
cloudBank.width=1920;cloudBank.height=260;
const cloudCtx=cloudBank.getContext("2d");
for(let i=0;i<24;i++){
 const x=26+i*82,y=34+(i%5)*39,rx=48+(i%4)*18,ry=13+(i%3)*7;
 const haze=cloudCtx.createRadialGradient(x,y,rx*.08,x,y,rx*1.35);
 haze.addColorStop(0,"#e4e1f3a8");haze.addColorStop(.42,"#b8c4e05c");haze.addColorStop(1,"#8795bb00");
 cloudCtx.fillStyle=haze;cloudCtx.beginPath();cloudCtx.ellipse(x,y,rx*1.35,ry*1.9,0,0,Math.PI*2);cloudCtx.fill();
 cloudCtx.fillStyle="#d9d9ed35";
 for(let l=0;l<4;l++){cloudCtx.beginPath();cloudCtx.ellipse(x-rx*.48+l*rx*.32,y-ry*.22-(l%2)*5,rx*.48,ry*(.8+(l%2)*.25),0,0,Math.PI*2);cloudCtx.fill()}
}
function cinematicDepth(t){
 const biome=C.biomeForDistance(p.x),phase=Math.floor(gameTime/45)%4;
 const skyTone=biome==="frostbound-peaks"?"#c9e9ff":biome==="ember-wastes"?"#ff9a70":biome==="emerald-forest"?"#b9e9b2":"#c9c2ff";
 ctx.save();
 // Cached volumetric cloud banks keep soft multi-layer silhouettes inexpensive to render.
 const cloudOffset=(t*.012+camera*.018)%1920;
 ctx.save();ctx.globalAlpha=biome==="frostbound-peaks"?.32:.23;
 ctx.drawImage(cloudBank,-cloudOffset,0);ctx.drawImage(cloudBank,1920-cloudOffset,0);
 ctx.globalAlpha=.12;ctx.drawImage(cloudBank,-cloudOffset*.42,36,1920,210,-((cloudOffset*.42)%1920),18,1920,210);
 ctx.restore();
 // Large distant temple silhouettes move slower than the playable world.
 for(let i=0;i<4;i++){
  const x=i*390+150-camera*.29;
  if(x<-180||x>W+180)continue;
  const h=145+(i%3)*32;
  ctx.fillStyle=biome==="emerald-forest"?"#0b211f99":biome==="frostbound-peaks"?"#142b4599":biome==="ember-wastes"?"#281821aa":"#11152aaa";
  ctx.beginPath();ctx.moveTo(x-82,G-30);ctx.lineTo(x-70,G-h);ctx.lineTo(x-42,G-h-24);ctx.lineTo(x-18,G-h+5);ctx.lineTo(x+18,G-h+5);ctx.lineTo(x+43,G-h-28);ctx.lineTo(x+71,G-h);ctx.lineTo(x+84,G-30);ctx.closePath();ctx.fill();
  ctx.fillStyle="#d5c7ff12";ctx.fillRect(x-73,G-h,146,3);
  ctx.strokeStyle="#d9c8ff22";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,G-h+35,25,Math.PI,Math.PI*2);ctx.stroke();
 }
 // Soft diagonal god rays, deliberately low contrast.
 const ray=ctx.createLinearGradient(110,30,390,390);ray.addColorStop(0,skyTone+"00");ray.addColorStop(.48,skyTone+"12");ray.addColorStop(1,skyTone+"00");
 ctx.fillStyle=ray;ctx.beginPath();ctx.moveTo(90,0);ctx.lineTo(190,0);ctx.lineTo(520,G);ctx.lineTo(390,G);ctx.closePath();ctx.fill();
 ctx.restore();
}
function groundDetailPass(t){
 const biome=C.biomeForDistance(p.x);
 const accent=biome==="emerald-forest"?"#8bd39a":biome==="frostbound-peaks"?"#c8efff":biome==="ember-wastes"?"#ff9a69":"#b7a4df";
 ctx.save();
 // Layered ground strata and fine stone seams.
 const strata=ctx.createLinearGradient(0,G,0,H);strata.addColorStop(0,accent+"30");strata.addColorStop(.16,"#080b16aa");strata.addColorStop(1,"#02040b00");
 ctx.fillStyle=strata;ctx.fillRect(0,G,W,H-G);
 for(let i=0;i<24;i++){
  const x=((i*71-camera*.93)%(W+80)+W+80)%(W+80)-40,y=G+13+(i*37)%82;
  ctx.strokeStyle=i%3===0?accent+"24":"#d8d0e018";ctx.lineWidth=i%5===0?2:1;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8+(i%4)*5,y+3);ctx.lineTo(x+13+(i%4)*6,y+9);ctx.stroke();
 }
 // Moss, ice glints or ember seams on the playable ledges.
 platforms.forEach((a,i)=>{const x=a.x-camera;if(x<-100||x>W+100)return;
  ctx.fillStyle=accent+"38";ctx.fillRect(x+8,a.y+1,Math.max(0,a.w-16),1.5);
  for(let k=0;k<Math.floor(a.w/54);k++){const px=x+18+k*54;
   ctx.strokeStyle=accent+"35";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px,a.y+4);ctx.lineTo(px-4,a.y+10);ctx.lineTo(px+3,a.y+14);ctx.stroke();
  }
 });
 ctx.restore();
}
function weatherPass(t){
 const biome=C.biomeForDistance(p.x),phase=Math.floor(gameTime/45)%4;
 ctx.save();
 for(let i=0;i<46;i++){
  const drift=(t*(biome==="frostbound-peaks"?.018:biome==="ember-wastes"?.026:.012)*(1+(i%4)) + i*83);
  const x=((i*137-drift)%(W+50)+W+50)%(W+50)-25;
  const y=(i*67+t*(biome==="frostbound-peaks"?.012:.006)*(i%3+1))%(G+35);
  const sway=Math.sin(t*.0014+i*1.7)*8;
  ctx.globalAlpha=.18+(Math.sin(t*.001+i)*.12);
  if(biome==="emerald-forest"){
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.002+i)*.7);ctx.fillStyle=i%2?"#a9d68a":"#d3b879";ctx.beginPath();ctx.ellipse(0,0,2.2,5,0,0,Math.PI*2);ctx.fill();ctx.restore();
  }else if(biome==="frostbound-peaks"){
   ctx.fillStyle="#e8f7ff";ctx.beginPath();ctx.arc(x+sway,y,1+(i%3)*.65,0,Math.PI*2);ctx.fill();
  }else if(biome==="ember-wastes"){
   ctx.fillStyle=i%3?"#ffb078":"#ff704e";ctx.shadowBlur=9;ctx.shadowColor="#ff704e";ctx.fillRect(x+sway,y,2,3);ctx.shadowBlur=0;
  }else{
   ctx.fillStyle=phase===0||phase===3?"#b7d8ff":"#e4d8c0";ctx.beginPath();ctx.arc(x+sway,y,.8+(i%2)*.6,0,Math.PI*2);ctx.fill();
  }
 }
 ctx.globalAlpha=1;
 const haze=ctx.createLinearGradient(0,G-190,0,G+18);
 haze.addColorStop(0,"#a9b8e000");
 haze.addColorStop(.52,biome==="frostbound-peaks"?"#c8eaff22":biome==="ember-wastes"?"#ff9b7420":"#a8b8e01d");
 haze.addColorStop(1,"#a9b8e000");
 ctx.fillStyle=haze;ctx.fillRect(0,G-190,W,208);
 for(let band=0;band<2;band++){
  const hx=((t*(.008+band*.006)-camera*(.018+band*.012))%(W+420)+W+420)%(W+420)-210;
  ctx.globalAlpha=.07-band*.018;ctx.fillStyle=biome==="frostbound-peaks"?"#d6f1ff":"#c7c5e8";
  ctx.shadowBlur=34;ctx.shadowColor=ctx.fillStyle;
  ctx.beginPath();ctx.ellipse(hx,G-118+band*42,210-band*35,24-band*4,-.04,0,Math.PI*2);ctx.fill();
 }
 ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.restore();
}
function playerRimlight(t){
 if(state!=="playing")return;
 ctx.save();const x=p.x-camera+17,y=p.y+29;
 const pulse=.72+Math.sin(t*.006)*.12;
 const aura=ctx.createRadialGradient(x,y,10,x,y,58);
 aura.addColorStop(0,p.charging?"#ffd27a22":p.guarding?"#8ce8e822":"#a994ff12");
 aura.addColorStop(1,"#a994ff00");ctx.fillStyle=aura;ctx.beginPath();ctx.ellipse(x,y,43,54,0,0,Math.PI*2);ctx.fill();
 // Fine metallic highlights on armor edges.
 ctx.globalAlpha=.45*pulse;ctx.strokeStyle="#e8e0ff";ctx.lineWidth=1.15;
 ctx.beginPath();ctx.moveTo(x-7,y-15);ctx.lineTo(x-9,y+8);ctx.lineTo(x-5,y+15);ctx.stroke();
 ctx.beginPath();ctx.moveTo(x+7,y-13);ctx.lineTo(x+9,y+4);ctx.stroke();
 ctx.globalAlpha=1;ctx.restore();
}

const artLayers=[
 {src:"./assets/sky-panorama.svg",speed:.025,image:null},
 {src:"./assets/temple-panorama.svg",speed:.12,image:null},
 {src:"./assets/ruins-foreground.svg",speed:.24,image:null}
];
function drawArtLayers(){
 ctx.save();
 const phase=Math.floor(gameTime/45)%4;
 const sceneOpacity=[.98,.72,.42,.82][phase];
 for(const layer of artLayers){
  if(!layer.image){const img=new Image();layer.image=img;img.onload=()=>draw();img.src=layer.src;continue;}
  const img=layer.image;
  if(!img.complete||!img.naturalWidth)continue;
  const sx=Math.max(0,Math.min(img.naturalWidth-W,camera*layer.speed));
  ctx.globalAlpha=sceneOpacity;
  ctx.drawImage(img,sx,0,W,H,0,0,W,H);
 }
 ctx.restore();
}
function draw(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#080a13";ctx.fillRect(0,0,vw,vh);ctx.translate(ox,oy);ctx.scale(scale,scale);let t=performance.now();ctx.save();if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);bg();drawArtLayers();cinematicDepth(t);atmosphere(t);weatherPass(t);ground();groundDetailPass(t);ruinDetails(t);biomeLandmarks(t);torch(t);crystals.forEach(c=>{if(!c.taken)drawCrystal(c,t)});enemies.forEach(e=>drawEnemy(e,t));projectiles.forEach(q=>{const x=q.x-camera;ctx.save();ctx.shadowBlur=18;ctx.shadowColor=q.type==="orb"?"#b18cff":"#d9eaa8";ctx.fillStyle=q.type==="orb"?"#c3a0ff":"#e8edc2";ctx.beginPath();if(q.type==="arrow"){ctx.translate(x,q.y);ctx.rotate(Math.atan2(q.vy,q.vx));ctx.fillRect(-12,-2,20,4);ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(17,-5);ctx.lineTo(17,5);ctx.fill()}else if(q.type==="shockwave"){ctx.fillStyle="#ff986b";ctx.beginPath();ctx.ellipse(x,q.y,24,7,0,0,Math.PI*2);ctx.fill()}else{ctx.arc(x,q.y,9+Math.sin(q.phase*12)*1.5,0,Math.PI*2);ctx.fill()}ctx.restore()});playerDraw(t);playerRimlight(t);particles.forEach(a=>{ctx.globalAlpha=Math.max(0,a.life/.9);ctx.fillStyle=a.color;ctx.beginPath();ctx.arc(a.x-camera,a.y,a.size,0,7);ctx.fill()});ctx.globalAlpha=1;ctx.restore()}function loop(now){if(state!=="playing")return;const frame=Math.min(.12,(now-last)/1000||0);last=now;slowMo=Math.min(1,slowMo+frame*2.2);accumulator=Math.min(accumulator+frame*slowMo,.12);const step=1/60;let steps=0;while(accumulator>=step&&steps<5&&state==="playing"){update(step);accumulator-=step;steps++}if(steps===5&&accumulator>=step)accumulator%=step;draw();if(state==="playing")raf=requestAnimationFrame(loop)}resize();draw();window.__SABIL_GAME_READY=true})();
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="playing")pause()});
