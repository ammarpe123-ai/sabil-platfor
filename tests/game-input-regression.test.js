const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const game=fs.readFileSync(path.join(__dirname,"..","game.js"),"utf8");
test("mobile left and right buttons pass their own physical direction to the game state",()=>{assert.match(game,/const k=C\.touchMovementKey\(b\.dataset\.control\)/);assert.match(game,/keys\[k\]=true/);assert.match(game,/keys\[k\]=false/)});
test("sword collision resolver is called during the live update loop",()=>{assert.match(game,/function resolveAttackHits\(\)/);assert.match(game,/\}\}\);resolveAttackHits\(\);spikes\.forEach/)});
test("each sword swing resets its one-hit-per-enemy guard",()=>{assert.match(game,/attackHitTargets\.clear\(\)}/);assert.match(game,/attackHitTargets\.has\(index\)/);assert.match(game,/attackHitTargets\.add\(index\)/)});
test("mobile input states are released when the page loses focus or is hidden",()=>{assert.match(game,/const releaseAllInputs=\(\)=>/);assert.match(game,/window\.addEventListener\("blur",releaseAllInputs\)/);assert.match(game,/document\.addEventListener\("visibilitychange"/)});
