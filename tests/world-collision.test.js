const test=require("node:test"),assert=require("node:assert/strict"),World=require("../game-phaser4-world.js");
test("enemy melee hurtbox reaches the head region of the taller articulated hero",()=>{const hero={x:100,y:438},enemy={x:50,y:308,w:64,h:36,face:1};assert.equal(World.enemyMeleeHitsHero(enemy,hero,100),true);});
test("enemy melee hurtbox remains bounded to the hero width",()=>{const hero={x:100,y:438},enemy={x:220,y:308,w:64,h:36,face:1};assert.equal(World.enemyMeleeHitsHero(enemy,hero,100),false);});
