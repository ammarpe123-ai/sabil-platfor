"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("hero vector sprite atlas has nine animation poses and is preloaded", () => {
  const game = read("game.js");
  const svg = read("assets/hero-warrior.svg");
  assert.ok(game.includes('heroSprite.src="./assets/hero-warrior.svg"'));
  assert.ok(game.includes("ctx.drawImage(heroSprite,frame*128,0,128,256"));
  assert.ok(game.includes("p.guarding||p.parryWindow>0"));
  assert.match(svg, /viewBox="0 0 1152 256"/);
  assert.equal((svg.split('<g transform="translate(').length - 1), 8);
  assert.ok(svg.includes('id="frame0"'));
  assert.ok(svg.includes('translate(640 0)'));
});

test("six distinct enemy and boss silhouettes are present and wired to renderer", () => {
  const game = read("game.js");
  const svg = read("assets/enemy-atlas.svg");
  assert.ok(game.includes('enemyAtlas.src="./assets/enemy-atlas.svg"'));
  assert.ok(game.includes("frame*cell,0,cell,cell"));
  assert.ok(game.includes("const pose=(e.windup>0||e.hitFlash>0)?2"));
  assert.ok(game.includes("moving&&Math.sin(e.phase*5.2)>0"));
  assert.ok(svg.includes("skewX(-8)"));
  assert.match(svg, /viewBox="0 0 2880 160"/);
  assert.equal((svg.split('<g transform="translate(').length - 1), 36);
  for (const style of ["warden", "stormcaller", "colossus", "archer", "mage"]) {
    assert.ok(game.includes(style), "missing enemy style mapping: " + style);
  }
  assert.ok(game.includes("if(wind){"));
  assert.ok(game.includes("hpRatio"));
});

test("enemy rendering has phase-aware boss sigils and role-specific attack telegraphs", () => {
  const game = read("game.js");
  assert.ok(game.includes("const phase=boss?C.bossPhase(e.hp,e.maxHp):0"));
  assert.ok(game.includes("Phase energy rises as the boss loses health."));
  assert.ok(game.includes('e.type==="archer"&&!boss'));
  assert.ok(game.includes('e.type==="mage"&&!boss'));
  assert.ok(game.includes("Math.cos(e.aim)<0"));
});


test("enemy atlas contains three distinct animation poses for all six enemy classes", () => {
  const svg = read("assets/enemy-atlas.svg");
  const game = read("game.js");
  assert.match(svg, /width="2880" height="160" viewBox="0 0 2880 160"/);
  assert.equal((svg.match(/<g transform="translate\(/g) || []).length, 36);
  assert.ok(game.includes("const character=boss?"));
  assert.ok(game.includes("const pose=(e.windup>0||e.hitFlash>0)?2"));
  assert.ok(game.includes("const frame=character*3+pose"));
});
