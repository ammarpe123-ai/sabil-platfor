const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sw=fs.readFileSync(path.join(__dirname,"..","sw.js"),"utf8");

test("service worker matches versioned script and stylesheet URLs to precached shell entries",()=>{
 const matches=sw.match(/caches\\.match\\(event\\.request,\\{ignoreSearch:true\\}\\)/g)||[];
 assert.equal(matches.length,2);
});

test("service worker bumps the cache namespace when the shell strategy changes",()=>{
 assert.match(sw,/const CACHE_NAME="sabil-static-v64"/);
});

test("service worker shell includes every remaster runtime module and atlas",()=>{
 for(const file of ["remaster-settings.js","game-phaser4.js","game-phaser4-systems.js","game-phaser4-world.js","game-phaser4-ragdoll.js","game-phaser4-ragdoll-render.js","game-phaser4-audio.js","assets/hero-ragdoll-atlas.svg"]){
  assert.ok(sw.includes('"./'+file+'"'),"missing precache entry: "+file);
 }
});
