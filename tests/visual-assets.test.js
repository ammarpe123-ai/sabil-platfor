"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("illustrated panorama layers are wired into the game renderer", () => {
  const game = read("game.js");
  for (const asset of ["sky-panorama.svg", "temple-panorama.svg", "ruins-foreground.svg"]) {
    assert.ok(game.includes(asset), "missing renderer reference: " + asset);
    const svg = read(path.join("assets", asset));
    assert.ok(svg.startsWith("<svg"), "invalid SVG opening tag: " + asset);
    assert.match(svg, /viewBox="0 0 3520 540"/);
    assert.ok(svg.trimEnd().endsWith("</svg>"), "invalid SVG closing tag: " + asset);
  }
  assert.ok(game.includes("function drawArtLayers("));
  assert.ok(game.includes("sceneOpacity"));
});

test("service worker pre-caches all illustrated panorama assets", () => {
  const sw = read("sw.js");
  for (const asset of ["sky-panorama.svg", "temple-panorama.svg", "ruins-foreground.svg"]) {
    assert.ok(sw.includes("./assets/" + asset), "offline shell missing " + asset);
  }
});

test("biome weather particles are included in the live render pass",()=>{const game=read("game.js");assert.ok(game.includes("function weatherPass(t)"));assert.match(game,/atmosphere\(t\);weatherPass\(t\);ground\(\)/);});

test("weather pass includes layered biome haze and additional particles",()=>{const game=read("game.js");assert.match(game,/for\(let i=0;i<46;i\+\+\)/);assert.match(game,/const haze=ctx\.createLinearGradient/);assert.match(game,/G-190/)});
