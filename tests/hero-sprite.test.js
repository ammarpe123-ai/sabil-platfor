"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("hero vector sprite atlas has five animation poses and is preloaded", () => {
  const game = read("game.js");
  const svg = read("assets/hero-warrior.svg");
  assert.ok(game.includes('heroSprite.src="./assets/hero-warrior.svg"'));
  assert.ok(game.includes("ctx.drawImage(heroSprite,frame*128,0,128,256"));
  assert.ok(game.includes("p.guarding||p.parryWindow>0"));
  assert.match(svg, /viewBox="0 0 640 256"/);
  assert.equal((svg.match(/<g transform="translate\(/g) || []).length, 4);
  assert.ok(svg.includes('id="frame0"'));
});

test("six distinct enemy and boss silhouettes are present and wired to renderer", () => {
  const game = read("game.js");
  const svg = read("assets/enemy-atlas.svg");
  assert.ok(game.includes('enemyAtlas.src="./assets/enemy-atlas.svg"'));
  assert.ok(game.includes("frame*cell,0,cell,cell"));
  assert.match(svg, /viewBox="0 0 960 160"/);
  assert.equal((svg.match(/<g transform="translate\(/g") || []).length, 6);
  for (const style of ["warden", "stormcaller", "colossus", "archer", "mage"]) {
    assert.ok(game.includes(style), "missing enemy style mapping: " + style);
  }
  assert.ok(game.includes("if(wind){"));
  assert.ok(game.includes("hpRatio"));
});
