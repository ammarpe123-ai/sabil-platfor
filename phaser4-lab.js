(()=>{"use strict";
const status=document.getElementById("status4"),fpsEl=document.getElementById("fps4"),intro=document.getElementById("intro4");
document.getElementById("start4").addEventListener("click",()=>intro.classList.add("hide"));
if(!window.Phaser){status.textContent="Phaser 4 بارگذاری نشد؛ اتصال CDN را بررسی کن.";return;}
const W=960,H=540,G=438;
class Temple4 extends Phaser.Scene{
 constructor(){super("Temple4");this.inputState={left:false,right:false,jump:false,attack:false,heavy:false};this.hero={x:190,y:G,vy:0,face:1,speed:0};this.lock=0;this.combo=0;this.jumpLatch=false;this.frames=0;}
 create(){
  this.cameras.main.setBackgroundColor("#080914");this.buildWorld();this.buildHero();this.buildDummy();
  this.cameras.main.setBounds(0,0,3000,H);this.cameras.main.startFollow(this.root,true,.09,.09);
  this.keys=this.input.keyboard.addKeys({left:"LEFT",right:"RIGHT",jump:"SPACE",attack:"J",heavy:"K"});
  this.input.keyboard.on("keydown-ESC",()=>intro.classList.remove("hide"));
  this.events.on("update",()=>{this.frames++;if(this.frames%12===0)fpsEl.textContent="FPS: "+Math.round(this.game.loop.actualFps||0);});
  status.textContent="Phaser 4.2.1 · WebGL آماده";
 }
 buildWorld(){
  const bg=this.add.graphics();bg.fillGradientStyle(0x17172e,0x17172e,0x080b18,0x080b18,1);bg.fillRect(0,0,3000,H);
  for(let i=0;i<100;i++){const x=(i*131)%2980,y=24+(i*67)%245;bg.fillStyle(0xc9d5ff,.12+(i%4)*.07);bg.fillCircle(x,y,1+(i%3)*.5);}
  const far=this.add.graphics();for(let i=0;i<18;i++){const x=i*180-30;far.fillStyle(i%2?0x242342:0x1b203b,.92);far.fillTriangle(x, G-15,x+72,135+(i%4)*28,x+155,G-15);far.fillStyle(0x0b1020,.82);far.fillRect(x+34,G-115,90,115);far.fillStyle(0x8d78c8,.3);far.fillRect(x+75,G-85,5,85);}far.setScrollFactor(.35);
  const mid=this.add.graphics();for(let i=0;i<22;i++){const x=i*145;mid.fillStyle(0x38334f,.9);mid.fillRect(x,G-150-(i%3)*12,28,150+(i%3)*12);mid.fillRect(x-12,G-158-(i%3)*12,52,12);mid.fillStyle(0x9e8bda,.18);mid.fillRect(x+7,G-135-(i%3)*12,3,125);}mid.setScrollFactor(.7);
  const floor=this.add.graphics();floor.fillStyle(0x171a2d,1);floor.fillRect(0,G,3000,H-G);floor.fillStyle(0x9b82d5,.8);floor.fillRect(0,G,3000,3);
  for(let x=0;x<3000;x+=70){floor.lineStyle(1,0x9b96bd,.17);floor.lineBetween(x,G+5,x+24,G+50);floor.lineBetween(x+24,G+50,x+64,G+91);}
  this.add.rectangle(1250,G+4,2500,5,0x9d83e5,.18);
  for(let i=0;i<9;i++){const flame=this.add.ellipse(220+i*310,G-75,10,25,0xffb56e,.45).setBlendMode(Phaser.BlendModes.ADD);this.tweens.add({targets:flame,scaleY:1.45,alpha:.2,duration:420+(i%3)*110,yoyo:true,repeat:-1,ease:"Sine.InOut",delay:i*70});this.add.circle(220+i*310,G-72,48,0xffa65b,.035).setBlendMode(Phaser.BlendModes.ADD);}
  for(let i=0;i<10;i++){const mist=this.add.ellipse(i*320+80,G-115,190,24,0xbfc9ed,.055);this.tweens.add({targets:mist,x:mist.x+130,alpha:.025,duration:7000+i*350,yoyo:true,repeat:-1,ease:"Sine.InOut"});}
 }
 capsule(parent,x,y,w,h,color){const g=this.add.graphics();g.fillStyle(color,1);g.fillRoundedRect(x,y,w,h,Math.min(w,h)/2);parent.add(g);return g;}
 buildHero(){
  this.shadow=this.add.ellipse(0,G+2,70,15,0x02030b,.72);
  this.root=this.add.container(this.hero.x,this.hero.y);
  this.cape=this.add.graphics();this.cape.fillStyle(0x211a3c,1);this.cape.fillPoints([{x:-7,y:-82},{x:-23,y:-66},{x:-31,y:-7},{x:8,y:-22},{x:9,y:-81}],true);this.cape.lineStyle(1,0xa78ae0,.5);this.cape.strokePoints([{x:-7,y:-82},{x:-23,y:-66},{x:-31,y:-7},{x:8,y:-22},{x:9,y:-81}],true);this.root.add(this.cape);
  this.legs=[];for(const x of [-9,9]){const leg=this.add.container(x,-28);this.capsule(leg,-5,0,11,25,0x34304e);this.capsule(leg,-4,19,9,22,0x171c31);const boot=this.add.graphics();boot.fillStyle(0x0c1221,1);boot.fillRoundedRect(-8,38,19,8,3);boot.lineStyle(1,0x9b8ac7,.7);boot.strokeRoundedRect(-8,38,19,8,3);leg.add(boot);this.root.add(leg);this.legs.push(leg);}
  const torso=this.add.graphics();torso.fillStyle(0x302b4b,1);torso.fillRoundedRect(-16,-82,32,55,9);torso.lineStyle(2,0x8d76c1,.8);torso.strokeRoundedRect(-16,-82,32,55,9);torso.fillStyle(0x8c72c5,1);torso.fillRoundedRect(-3,-78,6,45,2);torso.fillStyle(0x15182b,1);torso.fillRoundedRect(-13,-43,26,10,3);this.root.add(torso);
  const head=this.add.container(0,-94);const face=this.add.graphics();face.fillStyle(0xd8c4b6,1);face.fillCircle(0,0,12);face.fillStyle(0x17192e,1);face.fillRoundedRect(-13,-12,27,11,5);face.fillStyle(0x8debe7,1);face.fillRoundedRect(3,-2,7,3,1);head.add(face);this.root.add(head);
  this.arm=this.add.container(-13,-72);this.capsule(this.arm,-5,0,11,24,0x7b649e);this.elbow=this.add.container(0,20);this.capsule(this.elbow,-4,0,9,21,0xd6c2b2);this.hand=this.add.container(0,18);this.capsule(this.hand,-4,0,9,10,0xb99d91);
  this.blade=this.add.container(1,8);const steel=this.add.graphics();steel.fillStyle(0xb8f7f0,1);steel.fillPoints([{x:-2,y:0},{x:3,y:0},{x:2,y:-58},{x:0,y:-70},{x:-2,y:-58}],true);steel.lineStyle(1,0xffffff,.9);steel.lineBetween(0,-62,0,-5);this.blade.add(steel);const guard=this.add.graphics();guard.fillStyle(0xc3a5ff,1);guard.fillRoundedRect(-11,-5,22,5,2);this.blade.add(guard);this.hand.add(this.blade);this.elbow.add(this.hand);this.arm.add(this.elbow);this.root.add(this.arm);
  this.aura=this.add.circle(0,-48,49,0x9874e8,.075).setBlendMode(Phaser.BlendModes.ADD);this.root.sendToBack(this.aura);
  this.slash=this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
 }
 buildDummy(){this.target=this.add.container(610,G);const b=this.add.graphics();b.fillStyle(0x27203e,1);b.fillRoundedRect(-20,-77,40,67,10);b.lineStyle(2,0x9b70d2,.8);b.strokeRoundedRect(-20,-77,40,67,10);b.fillStyle(0x8a5bc3,1);b.fillCircle(0,-94,15);b.fillStyle(0x8debe7,1);b.fillRect(4,-97,7,3);b.fillStyle(0x574276,1);b.fillRect(-25,-12,50,8);this.target.add(b);this.add.text(610,G-142,"نگهبان تمرینی",{fontFamily:"Tahoma",fontSize:"13px",color:"#d6c5ff"}).setOrigin(.5);}
 swing(heavy){
  if(this.lock>0)return;this.lock=heavy?.52:.34;const i=this.combo++%4;
  const moves=heavy?[[-166,-35,15,70,52,-24],[-120,-46,18,95,24,-32]]:[[-115,-38,15,72,36,-24],[82,32,-8,-150,-48,28],[-165,-26,10,62,54,-20],[-12,-10,0,-25,-5,0]];
  const m=moves[heavy?i%2:i];for(const o of [this.arm,this.elbow,this.blade])this.tweens.killTweensOf(o);
  this.arm.setAngle(m[0]);this.elbow.setAngle(m[1]);this.blade.setAngle(m[2]);
  this.tweens.add({targets:this.arm,angle:m[3],duration:heavy?190:125,ease:"Cubic.Out"});
  this.tweens.add({targets:this.elbow,angle:m[4],duration:heavy?205:145,ease:"Cubic.Out"});
  this.tweens.add({targets:this.blade,angle:m[5],duration:heavy?220:155,ease:"Cubic.Out"});
  this.tweens.add({targets:this.root,scaleX:heavy?1.14:1.045,scaleY:heavy?.91:.98,duration:100,yoyo:true,ease:"Quad.Out"});
  this.slash.clear();this.slash.lineStyle(heavy?12:7,heavy?0xb58cff:0x9af9ed,.95);this.slash.beginPath();this.slash.arc(this.root.x+this.hero.face*26,this.root.y-64,heavy?76:58,heavy?-.8:-.45,heavy?1.3:1.65,false);this.slash.strokePath();this.slash.setAlpha(1);this.tweens.add({targets:this.slash,alpha:0,scaleX:1.5,scaleY:1.5,duration:270,ease:"Cubic.Out"});
  this.cameras.main.shake(heavy?125:70,heavy?.0045:.0022);
  if(Math.abs(this.target.x-this.hero.x)<130){this.tweens.add({targets:this.target,x:this.target.x+this.hero.face*(heavy?52:27),duration:145,yoyo:true,ease:"Quad.Out"});this.tweens.add({targets:this.target,angle:this.hero.face*(heavy?9:4),duration:80,yoyo:true});}
 }
 update(_,delta){
  const dt=Math.min(delta,34)/1000,h=this.hero;this.lock=Math.max(0,this.lock-dt);
  const l=this.keys.left.isDown||this.inputState.left,r=this.keys.right.isDown||this.inputState.right,dir=(r?1:0)-(l?1:0);
  h.speed=Phaser.Math.Linear(h.speed,dir*235,dir?.22:.2);h.x=Phaser.Math.Clamp(h.x+h.speed*dt,45,2920);if(dir)h.face=dir;
  const jump=this.keys.jump.isDown||this.inputState.jump;if(jump&&!this.jumpLatch&&h.y>=G-.5){h.vy=-535;this.jumpLatch=true;}if(!jump)this.jumpLatch=false;
  h.vy+=1480*dt;h.y=Math.min(G,h.y+h.vy*dt);if(h.y>=G)h.vy=0;
  const hit=Phaser.Input.Keyboard.JustDown(this.keys.attack)||this.consume("attack"),heavy=Phaser.Input.Keyboard.JustDown(this.keys.heavy)||this.consume("heavy");if(hit)this.swing(false);if(heavy)this.swing(true);
  this.root.setPosition(h.x,h.y);this.root.setScale(h.face,1);this.shadow.setPosition(h.x,h.y+2);this.shadow.setScale(1,Math.max(.42,1-Math.abs(h.y-G)/250));
  if(Math.abs(h.speed)>20&&this.lock<=0){const phase=this.time.now*.014;this.legs[0].setAngle(Math.sin(phase)*25);this.legs[1].setAngle(-Math.sin(phase)*25);this.root.y+=Math.abs(Math.sin(phase*2))*.9;}else if(this.lock<=0)this.legs.forEach(x=>x.setAngle(0));
  this.slash.setPosition(0,0);if(h.x>2850)h.x=60;
 }
 consume(k){if(this.inputState[k]){this.inputState[k]=false;return true;}return false;}
}
const game=new Phaser.Game({type:Phaser.WEBGL,parent:"stage4",width:W,height:H,backgroundColor:"#080914",antialias:true,roundPixels:false,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{powerPreference:"high-performance"},fps:{target:60,forceSetTimeOut:false},scene:[Temple4]});
window.__SABIL_PHASER4_LAB__=game;
document.querySelectorAll("[data-key]").forEach(btn=>{const key=btn.dataset.key;const down=e=>{e.preventDefault();const s=game.scene.getScene("Temple4");if(s)s.inputState[key]=true;};const up=e=>{e.preventDefault();const s=game.scene.getScene("Temple4");if(s)s.inputState[key]=false;};btn.addEventListener("pointerdown",down);["pointerup","pointercancel","pointerleave"].forEach(ev=>btn.addEventListener(ev,up));});
window.addEventListener("error",e=>{if(e.message)status.textContent="خطای نمونه: "+e.message;});
})();