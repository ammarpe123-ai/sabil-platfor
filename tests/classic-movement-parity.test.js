"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const Core=require("../game-core.js");
const Systems=require("../game-phaser4-systems.js");

test("Phaser movement consumes the exact classic movement profile",()=>{
  assert.deepEqual(Core.classicMovement,{
    gravity:1650,maxFallSpeed:950,groundSpeed:300,airSpeed:300,groundAcceleration:2500,
    airAccelerationScale:.72,groundBraking:3200,airBraking:820,jumpVelocity:-670,
    jumpBuffer:.14,coyoteTime:.12,jumpReleaseThreshold:-260,jumpReleaseScale:.48,
    dashSpeed:690,dashDuration:.19,dashCooldown:1.05,dashInvulnerability:.24
  });
});

test("ground acceleration and braking match classic movement constants",()=>{
  const s=Systems.createMotionState(100,438);
  Systems.stepMotion(s,{axis:1,jumpHeld:false},.01);
  assert.equal(s.vx,25);
  for(let i=0;i<20;i++) Systems.stepMotion(s,{axis:0,jumpHeld:false},1/60);
  assert.equal(s.vx,0);
});

test("air acceleration uses the classic 72 percent control factor",()=>{
  const s=Systems.createMotionState(100,300);s.onGround=false;s.y=300;
  Systems.stepMotion(s,{axis:1,jumpHeld:false},.01);
  assert.equal(s.vx,18);
});

test("classic jump uses -670 velocity and release cuts upward speed by 52 percent",()=>{
  const s=Systems.createMotionState();
  Systems.stepMotion(s,{axis:0,jumpPressed:true,jumpHeld:true},1/60);
  assert.ok(s.vy<-640&&s.vy>-670);
  s.vy=-400;s.jumpHeld=true;
  Systems.stepMotion(s,{axis:0,jumpHeld:false},1/120);
  assert.ok(s.vy>-400);
  assert.ok(s.vy< -160);
});

test("classic dash preserves gravity while using classic speed, duration, cooldown and invulnerability",()=>{
  const s=Systems.createMotionState();s.onGround=false;s.y=300;
  Systems.stepMotion(s,{axis:1,dashPressed:true,jumpHeld:false},1/60);
  assert.equal(s.vx,690);
  assert.ok(s.dashTimer>0&&s.dashTimer<.19);
  assert.ok(s.dashCooldown>=1.05);
  assert.ok(s.invuln>0);
  assert.ok(s.vy>0);
});

test("classic movement does not add an extra mid-air jump",()=>{
  const s=Systems.createMotionState();
  Systems.stepMotion(s,{axis:0,jumpPressed:true,jumpHeld:true},1/60);
  const initial=s.vy;
  Systems.stepMotion(s,{axis:0,jumpPressed:true,jumpHeld:true},1/60);
  assert.ok(s.vy>initial);
  assert.equal("airJumps" in s,false);
});

test("remaster wires guard slowdown into the shared classic movement simulation",()=>{
  const fs=require("node:fs"),path=require("node:path");
  const source=fs.readFileSync(path.join(__dirname,"..","game-phaser4.js"),"utf8");
  assert.match(source,/jumpHeld:jump,jumpPressed,dashPressed:dashAccepted,guarding:guardDown/);
  assert.match(source,/guarding:guardDown/);
});
