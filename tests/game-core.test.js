const test=require("node:test"),assert=require("node:assert/strict"),c=require("../game-core.js");test("clamps world coordinates",()=>{assert.equal(c.clamp(-2,0,9),0);assert.equal(c.clamp(12,0,9),9)});test("rectangle collision",()=>{assert.equal(c.overlaps({x:0,y:0,w:10,h:10},{x:8,y:8,w:5,h:5}),true);assert.equal(c.overlaps({x:0,y:0,w:10,h:10},{x:10,y:0,w:5,h:5}),false)});test("approaches without overshooting",()=>{assert.equal(c.approach(0,10,3),3);assert.equal(c.approach(9,10,3),10)});test("crystal combo rewards",()=>{assert.equal(c.scoreForCrystal(1),10);assert.ok(c.scoreForCrystal(5)>10)});test("invulnerability blocks damage",()=>{assert.deepEqual(c.damage(3,true),{health:3,damaged:false});assert.deepEqual(c.damage(1,false),{health:0,damaged:true})});test("combat combo multiplier rewards consecutive hits",()=>{assert.equal(c.comboMultiplier(1),1);assert.equal(c.comboMultiplier(3),2);assert.equal(c.comboMultiplier(6),3);});
test("boss advances through three health phases",()=>{assert.equal(c.bossPhase(9,9),1);assert.equal(c.bossPhase(6,9),2);assert.equal(c.bossPhase(3,9),3);assert.equal(c.bossPhase(0,0),3)});

test("dash is available only after cooldown and outside an active dash",()=>{assert.equal(c.dashAvailable(0,false),true);assert.equal(c.dashAvailable(0.1,false),false);assert.equal(c.dashAvailable(0,true),false);});

test("fourth strike in the attack chain deals heavy damage",()=>{assert.equal(c.attackDamage(1),1);assert.equal(c.attackDamage(2),1);assert.equal(c.attackDamage(3),1);assert.equal(c.attackDamage(4),2);});


test("movement controls map left and right buttons to screen direction",()=>{assert.equal(c.movementAxis(true,false),-1);assert.equal(c.movementAxis(false,true),1);assert.equal(c.movementAxis(false,false),0);assert.equal(c.movementAxis(true,true),0)});
test("four-hit sword chain has distinct reach and a heavy fourth finisher",()=>{assert.deepEqual(c.attackProfile(1),{damage:1,reach:78,vertical:8});assert.deepEqual(c.attackProfile(2),{damage:1,reach:98,vertical:7});assert.deepEqual(c.attackProfile(3),{damage:1,reach:88,vertical:2});assert.deepEqual(c.attackProfile(4),{damage:2,reach:124,vertical:3})});

test("touch buttons map their physical screen side to the matching world direction",()=>{assert.equal(c.touchMovementKey("left"),"left");assert.equal(c.touchMovementKey("right"),"right");assert.equal(c.touchMovementKey("jump"),"jump");});
test("fourth sword strike is the strongest attack profile",()=>{assert.equal(c.attackProfile(4).damage,2);assert.ok(c.attackProfile(4).reach>c.attackProfile(1).reach);});

test("attack box reaches targets in front on both facing directions",()=>{const player={x:100,y:100,w:34,h:58};const right=c.attackBox(player,1,80);const left=c.attackBox(player,-1,80);assert.equal(c.overlaps(right,{x:160,y:110,w:30,h:40}),true);assert.equal(c.overlaps(right,{x:20,y:110,w:30,h:40}),false);assert.equal(c.overlaps(left,{x:40,y:110,w:30,h:40}),true);assert.equal(c.overlaps(left,{x:180,y:110,w:30,h:40}),false)});
test("attack box does not hit targets outside vertical reach",()=>{const player={x:100,y:100,w:34,h:58};const box=c.attackBox(player,1,80);assert.equal(c.overlaps(box,{x:160,y:20,w:30,h:30}),false)});

test("attack damage is applied once and health never drops below zero",()=>{assert.equal(c.applyAttackDamage(2,1),1);assert.equal(c.applyAttackDamage(1,1),0);assert.equal(c.applyAttackDamage(1,3),0);assert.equal(c.applyAttackDamage(0,3),0)});
test("attack boxes overlap a ground enemy at matching height in both directions",()=>{const p={x:100,y:380,w:34,h:58};const right=c.attackBox(p,1,116);const left=c.attackBox(p,-1,116);assert.equal(c.overlaps(right,{x:180,y:390,w:36,h:48}),true);assert.equal(c.overlaps(left,{x:18,y:390,w:36,h:48}),true)});

test("enemy combat profiles provide distinct melee, archer and mage behavior",()=>{assert.equal(c.enemyProfile("melee").range,78);assert.ok(c.enemyProfile("archer").range>c.enemyProfile("melee").range);assert.notEqual(c.enemyProfile("mage").speed,c.enemyProfile("archer").speed)});
test("biomes rotate predictably as endless distance increases",()=>{assert.equal(c.biomeForDistance(0),"moonlit-ruins");assert.equal(c.biomeForDistance(2200),"emerald-forest");assert.equal(c.biomeForDistance(4400),"frostbound-peaks");assert.equal(c.biomeForDistance(6600),"ember-wastes");assert.equal(c.biomeForDistance(8800),"moonlit-ruins")});

test("guard outcomes enforce timing, stamina and facing",()=>{assert.equal(c.guardOutcome(true,.1,80,1,1),"parry");assert.equal(c.guardOutcome(true,0,80,1,1),"block");assert.equal(c.guardOutcome(true,0,0,1,1),"hit");assert.equal(c.guardOutcome(true,0,80,1,-1),"hit");assert.equal(c.guardOutcome(false,.1,80,1,1),"hit")});
test("guard meter drains and recovers after delay",()=>{assert.equal(c.guardDrain(20,22),0);assert.equal(c.guardDrain(90,14),76);assert.equal(c.guardRecover(50,1,0),68);assert.equal(c.guardRecover(50,1,.2),50)});
test("charge timing and aerial bounce are deterministic",()=>{assert.equal(c.chargeReady(.41),false);assert.equal(c.chargeReady(.42),true);assert.equal(c.airBounce(100,245),-245);assert.equal(c.airBounce(-400,245),-400)});
test("charged, counter and aerial attack profiles are distinct",()=>{assert.equal(c.attackDamage(5),2);assert.equal(c.attackDamage(6),2);assert.deepEqual(c.attackProfile(5),{damage:2,reach:142,vertical:8});assert.deepEqual(c.attackProfile(6),{damage:2,reach:116,vertical:15});assert.deepEqual(c.attackProfile(7),{damage:1,reach:96,vertical:0})});

test("holding guard consumes stamina instead of regenerating it",()=>{assert.equal(c.guardDrain(100,5),95);assert.equal(c.guardRecover(100,1,0),100)});
