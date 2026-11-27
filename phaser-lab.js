(()=>{
"use strict";
const status=document.getElementById("engine-status");
const intro=document.getElementById("intro");
document.getElementById("dismiss-intro").addEventListener("click",()=>intro.classList.add("hide"));
if(!window.Phaser){status.textContent="موتور Phaser بارگذاری نشد؛ اتصال CDN را بررسی کن.";return;}
const W=960,H=540,GROUND=438;
class CombatLab extends Phaser.Scene{
 constructor(){super("CombatLab");this.controls={left:false,right:false,jump:false,attack:false,heavy:false};this.combo=0;this.attackLock=0;this.jumpReady=true;this.player={x:180,y:GROUND,vy:0,face:1,speed:0};}
 create(){
  this.cameras.main.setBackgroundColor("#090b19");this.physics.world.setBounds(0,0,2600,H);
  this.drawWorld();this.createHero();this.createDummy();
  this.cameras.main.setBounds(0,0,2600,H);this.cameras.main.startFollow(this.heroRoot,true,.08,.08);
  this.keys=this.input.keyboard.addKeys({left:"LEFT",right:"RIGHT",jump:"SPACE",attack:"J",heavy:"K"});
  this.input.keyboard.on("keydown-ESC",()=>intro.classList.remove("hide"));
  this.scale.on("resize",()=>this.cameras.main.setViewport(0,0,this.scale.width,this.scale.height));
  this.events.once("destroy",()=>this.tweens.killAll());
  status.textContent="Phaser 3.90 · صحنهٔ WebGL فعال";
 }
 drawWorld(){
  const bg=this.add.graphics();bg.fillGradientStyle(0x11152c,0x11152c,0x080b18,0x080b18,1);bg.fillRect(0,0,2600,H);
  for(let i=0;i<45;i++){const x=(i*173)%2550,y=35+(i*71)%220;bg.fillStyle(0x9ebcff,.18+(i%4)*.08);bg.fillCircle(x,y,1+(i%3)*.45);}
  const far=this.add.graphics();for(let i=0;i<14;i++){const x=i*210-30;far.fillStyle(0x202542,.72);far.fillTriangle(x,GROUND-20,x+65,150+(i%3)*35,x+145,GROUND-20);far.fillStyle(0x0b1020,.75);far.fillRect(x+25,GROUND-100,95,100);}
  far.setScrollFactor(.45);
  const ruins=this.add.graphics();for(let i=0;i<18;i++){let x=i*155;ruins.fillStyle(0x32304d,.85);ruins.fillRect(x,GROUND-112-(i%4)*14,26,112+(i%4)*14);ruins.fillRect(x-12,GROUND-120-(i%4)*14,50,12);ruins.fillStyle(0x9b83d5,.2);ruins.fillRect(x+5,GROUND-100-(i%4)*14,3,90);}
  ruins.setScrollFactor(.72);
  const floor=this.add.graphics();floor.fillStyle(0x171a2d,1);floor.fillRect(0,GROUND,2600,H-GROUND);floor.fillStyle(0x8c77bf,.7);floor.fillRect(0,GROUND,2600,3);for(let x=0;x<2600;x+=72){floor.lineStyle(1,0x777397,.18);floor.lineBetween(x,GROUND+5,x+25,GROUND+85);floor.lineBetween(x+25,GROUND+85,x+70,GROUND+110);}
  for(let i=0;i<35;i++){floor.fillStyle(0x9e7bd8,.18);floor.fillCircle(i*74+18,GROUND+18+(i%3)*12,2);}
  this.add.rectangle(1300,GROUND+4,2600,8,0x8b7bd0,.14);
 }
 capsule(parent,x,y,w,h,color){const g=this.add.graphics();g.fillStyle(color,1);g.fillRoundedRect(x,y,w,h,Math.min(w,h)/2);parent.add(g);return g;}
 createHero(){
  this.shadow=this.add.ellipse(0,GROUND+2,66,15,0x02030b,.65);
  this.heroRoot=this.add.container(this.player.x,this.player.y);this.add.existing(this.heroRoot);
  this.cape=this.add.graphics();this.cape.fillStyle(0x211c3e,1);this.cape.fillPoints([new Phaser.Geom.Point(-7,-78),new Phaser.Geom.Point(-22,-65),new Phaser.Geom.Point(-30,-8),new Phaser.Geom.Point(7,-24),new Phaser.Geom.Point(8,-77)],true);this.heroRoot.add(this.cape);
  this.legs=[];
  for(const x of [-9,8]){const pivot=this.add.container(x,-25);this.capsule(pivot,-5,0,11,26,x<0?0x252941:0x30314c);this.capsule(pivot,-4,20,9,23,0x171c31);const boot=this.add.graphics();boot.fillStyle(0x101421,1);boot.fillRoundedRect(-7,39,18,8,3);pivot.add(boot);this.heroRoot.add(pivot);this.legs.push(pivot);}
  const torso=this.add.graphics();torso.fillStyle(0x252640,1);torso.fillRoundedRect(-15,-78,30,52,8);torso.fillStyle(0x8064b6,1);torso.fillRoundedRect(-3,-75,6,42,2);torso.fillStyle(0x11182a,1);torso.fillRoundedRect(-12,-42,24,10,3);this.heroRoot.add(torso);
  const head=this.add.graphics();head.fillStyle(0xd7c4b6,1);head.fillCircle(0,-91,12);head.fillStyle(0x17192e,1);head.fillRoundedRect(-13,-103,27,11,5);head.fillStyle(0x8be5e1,1);head.fillRect(2,-94,7,2);this.heroRoot.add(head);
  this.arm=this.add.container(-12,-70);this.capsule(this.arm,-5,0,11,22,0x6e5b91);this.forearm=this.add.container(0,18);this.capsule(this.forearm,-4,0,9,21,0xd5c2b3);this.sword=this.add.container(0,18);
  const blade=this.add.graphics();blade.fillStyle(0xa4f3ed,1);blade.fillPoints([new Phaser.Geom.Point(-2,0),new Phaser.Geom.Point(3,0),new Phaser.Geom.Point(2,-55),new Phaser.Geom.Point(0,-66),new Phaser.Geom.Point(-2,-55)],true);blade.lineStyle(2,0xffffff,.85);blade.lineBetween(0,-57,0,-4);this.sword.add(blade);const guard=this.add.graphics();guard.fillStyle(0xc2a6ff,1);guard.fillRoundedRect(-10,-3,20,5,2);this.sword.add(guard);
  this.forearm.add(this.sword);this.arm.add(this.forearm);this.heroRoot.add(this.arm);
  const off=this.add.graphics();off.fillStyle(0x8c6de2,.12);off.fillCircle(0,-48,48);off.setBlendMode(Phaser.BlendModes.ADD);this.heroRoot.sendToBack(off);
  this.slash=this.add.graphics();this.slash.setBlendMode(Phaser.BlendModes.ADD);this.slash.setAlpha(0);
 }
 createDummy(){
  this.dummy=this.add.container(560,GROUND);const body=this.add.graphics();body.fillStyle(0x251d3e,1);body.fillRoundedRect(-18,-76,36,67,10);body.fillStyle(0x8a5bc3,1);body.fillCircle(0,-91,15);body.fillStyle(0x80e8e4,1);body.fillRect(4,-94,7,3);body.fillStyle(0x4d3c70,1);body.fillRect(-24,-13,48,8);this.dummy.add(body);
  this.add.circle(560,GROUND-48,48,0x9d66e8,.06).setBlendMode(Phaser.BlendModes.ADD);
  this.add.text(560,GROUND-132,"تمرین هدف",{fontFamily:"Tahoma",fontSize:"13px",color:"#c8b4ff"}).setOrigin(.5);
 }
 attack(heavy=false){
  if(this.attackLock>0)return;this.attackLock=heavy?.48:.34;const n=this.combo++%4;const arm=this.arm,fore=this.forearm,sword=this.sword;
  [arm,fore,sword].forEach(o=>{this.tweens.killTweensOf(o);o.setAngle(0);});
  const patterns=[
   {a:-118,f:-42,s:18,ea:74,ef:38,es:-30,arc:-.25},
   {a:82,f:36,s:-8,ea:-155,ef:-45,es:30,arc:1.2},
   {a:-168,f:-28,s:10,ea:62,ef:55,es:-22,arc:-1.5},
   {a:-15,f:-12,s:0,ea:-24,ef:-5,es:0,arc:0}
  ];
  const p=heavy?patterns[2]:patterns[n];arm.setAngle(p.a);fore.setAngle(p.f);sword.setAngle(p.s);
  this.tweens.add({targets:arm,angle:p.ea,duration:heavy?170:115,ease:"Cubic.Out"});
  this.tweens.add({targets:fore,angle:p.ef,duration:heavy?190:135,ease:"Cubic.Out"});
  this.tweens.add({targets:sword,angle:p.es,duration:heavy?210:150,ease:"Cubic.Out"});
  this.tweens.add({targets:this.heroRoot,scaleX:heavy?1.12:1.04,scaleY:heavy?.92:.98,duration:90,yoyo:true,ease:"Quad.Out"});
  if(n===3&&!heavy){this.heroRoot.x+=this.player.face*12;}
  this.slash.clear();this.slash.lineStyle(heavy?10:6,heavy?0xb78cff:0x8ff8ef,.95);this.slash.beginPath();this.slash.arc(this.heroRoot.x+this.player.face*24,this.heroRoot.y-62,heavy?70:55,p.arc,p.arc+2.05,false);this.slash.strokePath();this.slash.setAlpha(1);
  this.tweens.add({targets:this.slash,alpha:0,scaleX:1.35,scaleY:1.35,duration:260,ease:"Cubic.Out"});
  this.cameras.main.shake(heavy?110:65,heavy?.004:.002);
  if(Math.abs(this.dummy.x-this.player.x)<115){this.tweens.add({targets:this.dummy,x:this.dummy.x+this.player.face*(heavy?46:24),duration:130,yoyo:true});}
 }
 update(_,delta){
  const dt=Math.min(delta,34)/1000,p=this.player;this.attackLock=Math.max(0,this.attackLock-dt);
  const left=this.keys.left.isDown||this.controls.left,right=this.keys.right.isDown||this.controls.right;
  const move=(left?-1:0)+(right?1:0);if(move){p.face=move<0?-1:1;p.speed=Phaser.Math.Linear(p.speed,move*220,.2);}else p.speed=Phaser.Math.Linear(p.speed,0,.18);
  p.x=Phaser.Math.Clamp(p.x+p.speed*dt,40,2500);
  const jump=this.keys.jump.isDown||this.controls.jump;if(jump&&this.jumpReady&&p.y>=GROUND-.5){p.vy=-510;this.jumpReady=false;}if(!jump)this.jumpReady=true;
  p.vy+=1450*dt;p.y=Math.min(GROUND,p.y+p.vy*dt);if(p.y>=GROUND)p.vy=0;
  const attackPressed=Phaser.Input.Keyboard.JustDown(this.keys.attack)||this.consume("attack");const heavyPressed=Phaser.Input.Keyboard.JustDown(this.keys.heavy)||this.consume("heavy");
  if(attackPressed)this.attack(false);if(heavyPressed)this.attack(true);
  this.heroRoot.setPosition(p.x,p.y);this.heroRoot.setScale(p.face,1);this.shadow.setPosition(p.x,p.y+2);this.shadow.setScale(1,Math.max(.45,1-Math.abs(p.y-GROUND)/230));
  if(Math.abs(p.speed)>18&&this.attackLock<=0){const t=this.time.now/1000;this.legs[0].setAngle(Math.sin(t*13)*22);this.legs[1].setAngle(-Math.sin(t*13)*22);}else if(this.attackLock<=0){this.legs.forEach(l=>l.setAngle(0));}
  this.slash.setPosition(0,0);
  if(p.x>2300)p.x=100;
 }
 consume(k){if(this.controls[k]){this.controls[k]=false;return true;}return false;}
}
const game=new Phaser.Game({type:Phaser.WEBGL,parent:"phaser-stage",width:W,height:H,backgroundColor:"#090b19",antialias:true,roundPixels:false,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{powerPreference:"high-performance",batchSize:2048},fps:{target:60,forceSetTimeOut:false},scene:[CombatLab]});
window.__SABIL_PHASER_LAB__=game;
document.querySelectorAll("[data-control]").forEach(btn=>{const key=btn.dataset.control;const press=e=>{e.preventDefault();const scene=game.scene.getScene("CombatLab");if(scene)scene.controls[key]=true;};const release=e=>{e.preventDefault();const scene=game.scene.getScene("CombatLab");if(scene)scene.controls[key]=false;};btn.addEventListener("pointerdown",press);["pointerup","pointercancel","pointerleave"].forEach(ev=>btn.addEventListener(ev,release));});
window.addEventListener("error",e=>{if(e.message)status.textContent="خطای نمونه: "+e.message;});
})();