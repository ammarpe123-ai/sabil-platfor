"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const Core=require("../game-core.js");
const World=require("../game-phaser4-world.js");

test("Phaser boss phases are delegated to the canonical classic core",()=>{
  for(const maxHp of [1,3,120,180]) for(let hp=0;hp<=maxHp;hp+=Math.max(1,Math.floor(maxHp/17))){
    assert.equal(World.bossPhase({hp,maxHp}),Core.bossPhase(hp,maxHp));
  }
});

test("Phaser boss attack patterns match every classic core phase and boss style",()=>{
  for(const style of ["warden","stormcaller","colossus","unknown"]) for(const phase of [1,2,3]){
    assert.deepEqual(World.bossAttackProfile(style,phase),Core.bossAttackProfile(style,phase));
  }
});

test("Phaser enemy windup, range, cooldown and speed use canonical classic profiles",()=>{
  for(const type of ["melee","archer","mage","unknown"]){
    assert.deepEqual(World.enemyProfile(type),Core.enemyProfile(type));
  }
});

test("Phaser crystal scoring uses the same progression rule as the classic game",()=>{
  for(let count=0;count<=100;count++) assert.equal(World.scoreForCrystal(count),Core.scoreForCrystal(count));
});

test("Remaster loads the canonical core before world systems and consumes shared crystal scoring",()=>{
  const fs=require("node:fs");
  const html=fs.readFileSync(require("node:path").join(__dirname,"..","play-remaster.html"),"utf8");
  const phaser=fs.readFileSync(require("node:path").join(__dirname,"..","game-phaser4.js"),"utf8");
  assert.ok(html.indexOf('src="game-core.js')<html.indexOf('src="game-phaser4-world.js'));
  assert.match(phaser,/World\.scoreForCrystal\(this\.crystalCount\)/);
});
