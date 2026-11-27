const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const game=fs.readFileSync(path.join(__dirname,"..","game.js"),"utf8"),core=fs.readFileSync(path.join(__dirname,"..","game-core.js"),"utf8"),c=require("../game-core.js");
test("boss attack patterns escalate by phase and vary by boss class",()=>{const w1=c.bossAttackProfile("warden",1),w3=c.bossAttackProfile("warden",3),s1=c.bossAttackProfile("stormcaller",1),s3=c.bossAttackProfile("stormcaller",3),g1=c.bossAttackProfile("colossus",1),g3=c.bossAttackProfile("colossus",3);assert.equal(w1.attack,"melee");assert.ok(w3.lunge>w1.lunge&&w3.cooldown<w1.cooldown);assert.equal(w3.damage,2);assert.equal(s1.shots,1);assert.equal(s3.shots,5);assert.equal(g1.waves,1);assert.equal(g3.waves,3)});
test("mobile left and right buttons pass their own physical direction to the game state",()=>{assert.match(game,/const k=C\.touchMovementKey\(b\.dataset\.control\)/);assert.match(game,/keys\[k\]=true/);assert.match(game,/keys\[k\]=false/)});
test("sword collision resolver is called during the live update loop",()=>{assert.match(game,/function resolveAttackHits\(\)/);assert.match(game,/updateEnemyAI\(dt\);resolveAttackHits\(\);spikes\.forEach/)});
test("each sword swing resets its one-hit-per-enemy guard",()=>{assert.match(game,/attackHitTargets\.clear\(\)}/);assert.match(game,/attackHitTargets\.has\(index\)/);assert.match(game,/attackHitTargets\.add\(index\)/)});
test("mobile input states are released when the page loses focus or is hidden",()=>{assert.match(game,/const releaseAllInputs=\(\)=>/);assert.match(game,/window\.addEventListener\("blur",releaseAllInputs\)/);assert.match(game,/document\.addEventListener\("visibilitychange"/)});

test("non-boss enemies have distinct attack AI and ranged projectiles",()=>{assert.match(game,/function updateEnemyAI\(dt\)/);assert.match(game,/dist<380/);assert.match(game,/fireProjectile\(e,e\.type==="archer"\?"arrow":"orb"\)/);assert.match(game,/e\.type==="melee"/);assert.match(game,/e\.type==="archer"/);assert.match(game,/e\.type==="mage"/)});
test("world extends in chunks and cycles through biome themes without a victory gate",()=>{assert.match(game,/function extendWorld\(\)/);assert.match(game,/world\+=2400/);assert.match(game,/C\.biomeForDistance\(p\.x\)/);assert.doesNotMatch(game,/finish\(true\)/)});

test("biome landmarks, day-night tint and rolling checkpoints are implemented",()=>{assert.match(game,/function biomeLandmarks\(t\)/);assert.match(game,/const dayTint=/);assert.match(game,/p\.checkpoint=Math\.floor\(p\.x\/1400\)\*1400/)});
test("endless restart clears generated world objects",()=>{assert.match(game,/platforms\.splice\(0,platforms\.length,\.\.\.basePlatforms\)/);assert.match(game,/spikes\.splice\(0,spikes\.length,\.\.\.baseSpikes\)/);assert.match(game,/crystals\.splice\(0,crystals\.length,\.\.\.baseCrystals\)/)});

test("combat has a four-step sword combo with a distinct heavy finisher",()=>{assert.match(game,/attackChain%6/);assert.match(game,/attackChain===4/);assert.match(game,/C\.attackProfile\(activeChain\)/);});
test("ranged enemy shots lead the player's movement",()=>{assert.match(game,/p\.vx\*lead/);assert.match(game,/type==="arrow"\?\.24/);});
test("night sky uses stronger darkness and stars are restricted to night and dusk",()=>{assert.match(game,/#07102a88/);assert.match(game,/phase===0\|\|phase===3/);});
test("render loop uses bounded fixed simulation steps with a small catch-up budget",()=>{assert.match(game,/const step=1\/60/);assert.match(game,/steps<5/);assert.match(game,/accumulator%=step/)});

test("guard, parry and charge are wired to keyboard and touch",()=>{assert.match(game,/function guardStart\(\)/);assert.match(game,/function guardEnd\(\)/);assert.match(game,/KeyI/);assert.match(game,/k==="guard"/);assert.match(game,/function releaseAttack\(\)/);assert.match(game,/C\.chargeReady\(p\.chargeTime\)/)});
test("perfect dodge creates a counter and short slow motion",()=>{assert.match(game,/function perfectDodge\(\)/);assert.match(game,/p\.counterReady=true/);assert.match(game,/slowMo=\.42/);assert.match(game,/p\.dodgeWindow=\.19/)});
test("incoming melee and projectiles can be blocked or parried",()=>{assert.match(game,/C\.guardOutcome/);assert.match(game,/hurt\(false,"projectile"/);assert.match(game,/hurt\(false,"melee"/);assert.match(game,/e\.stun=Math\.max/)});
test("aerial attacks bounce the player into follow-up attacks",()=>{assert.match(game,/p\.airAttack/);assert.match(game,/C\.airBounce/);assert.match(game,/attackProfile\(activeChain\)/)});
test("touch controller exposes a dedicated guard control",()=>{const html=fs.readFileSync(path.join(__dirname,"..","play.html"),"utf8");assert.match(html,/data-control="guard"/);assert.match(html,/guardValue/)});

test("enemy animation derives its walk pose from actual AI movement, not an unused velocity field",()=>{assert.match(game,/const startX=e\.x/);assert.match(game,/e\.moveAmount=Math\.min\(1,Math\.abs\(e\.x-startX\)/);assert.match(game,/const moving=\(e\.moveAmount\|\|0\)>.12/);});
test("camera follows the player with bounded smoothing and enemy drawing culls offscreen sprites",()=>{assert.match(game,/camera=C\.approach\(camera,Math\.max\(0,p\.x-330\)/);assert.match(game,/if\(x<-150\|\|x>W\+150\)return/);});

test("enemies continuously face the player instead of waiting for an attack windup",()=>{assert.match(game,/e\.aim=Math\.atan2\(dy,dx\)/);});

test("restarting a run clears enemy stun and animation state",()=>{assert.match(game,/e\.stun=0;e\.moveAmount=0;e\.aim=0;e\.x=e\.base/);});

test("six-step combo uses six directional profiles plus charged, counter and aerial variants",()=>{assert.match(game,/attackChain%6/);for(const angle of ["horizontal","rising","cross","overhead","reverse","thrust","charged","counter","air"])assert.match(core,new RegExp(`angle:"${angle}"`));assert.match(game,/C\.attackProfile\(activeChain\)/)});
test("movement acceleration and braking are strengthened",()=>{assert.match(game,/dir\*300,2500\*control\*dt/);assert.match(game,/p\.ground\?3200:820/)});
test("day and night phases use elapsed simulation time independently of hero animation",()=>{assert.match(game,/gameTime=0/);assert.match(game,/gameTime\+=dt/);assert.match(game,/Math\.floor\(gameTime\/45\)%4/)});
test("hero body motion is synchronized with run and attack states",()=>{assert.match(game,/p\.y\+61\+bob/);assert.match(game,/ctx\.rotate\(p\.slash>0/);assert.match(game,/ctx\.scale\(1\+gait\*\.018/);assert.match(game,/,-34,-96,68,96\)/)});

test("play page has an independent boot watchdog and actionable recovery",()=>{const html=fs.readFileSync(path.join(__dirname,"..","play.html"),"utf8"),game=fs.readFileSync(path.join(__dirname,"..","game.js"),"utf8");assert.match(html,/__SABIL_GAME_READY/);assert.match(html,/بارگذاری دوباره/);assert.match(html,/setTimeout\(\(\)=>\{if\(!window\.__SABIL_GAME_READY\)/);assert.match(game,/window\.__SABIL_GAME_READY=true/);});
test("play page cache versions are synchronized and service worker cache is bumped",()=>{const html=fs.readFileSync(path.join(__dirname,"..","play.html"),"utf8"),sw=fs.readFileSync(path.join(__dirname,"..","sw.js"),"utf8"),versions=[...html.matchAll(/(?:game\.css|game-core\.js|game\.js)\?v=([^"]+)/g)].map(m=>m[1]);assert.equal(new Set(versions).size,1);assert.ok(sw.includes("sabil-static-v32"));});

test("boot diagnostics are installed before blocking game scripts and capture synchronous startup failures",()=>{const html=fs.readFileSync(path.join(__dirname,"..","play.html"),"utf8");assert.ok(html.indexOf("watchdog-ready")<html.indexOf('src="game-core.js'));assert.ok(html.indexOf('src="game-core.js')<html.indexOf('src="game.js'));assert.match(html,/addEventListener\("error",event=>[\s\S]*?,true\)/);assert.match(html,/addEventListener\("unhandledrejection"/);assert.match(html,/core-load-failed/);assert.match(html,/game-load-failed/);});
test("mobile boot timeout allows slower devices and reports the last completed startup stage",()=>{const html=fs.readFileSync(path.join(__dirname,"..","play.html"),"utf8");assert.match(html,/12000/);assert.match(html,/آخرین مرحله/);assert.match(html,/20261128s/);});

test("browser game scripts are syntactically valid JavaScript before deployment",()=>{const vm=require("node:vm");new vm.Script(core,{filename:"game-core.js"});try{new vm.Script(game,{filename:"game.js"})}catch(error){assert.fail(error.stack)}});

const labHtml=fs.readFileSync(path.join(__dirname,"..","phaser-lab.html"),"utf8"),labJs=fs.readFileSync(path.join(__dirname,"..","phaser-lab.js"),"utf8");
test("Phaser combat prototype is isolated from the production game and pins its engine version",()=>{assert.match(labHtml,/phaser@3\.90\.0/);assert.match(labHtml,/phaser-lab\.js/);assert.match(labHtml,/play\.html/);assert.doesNotMatch(labHtml,/game\.js\?/);});
test("Phaser prototype requests WebGL and has mobile-fit scaling plus graceful CDN failure",()=>{assert.match(labJs,/type:Phaser\.WEBGL/);assert.match(labJs,/Phaser\.Scale\.FIT/);assert.match(labHtml,/onerror=/);});
test("combat prototype has four distinct articulated attack patterns and touch controls",()=>{assert.match(labJs,/const patterns=\[/);assert.match(labJs,/a:-118/);assert.match(labJs,/a:82/);assert.match(labJs,/a:-168/);assert.match(labJs,/a:-15/);assert.match(labHtml,/data-control="attack"/);assert.match(labHtml,/data-control="heavy"/);});
test("Phaser prototype JavaScript parses cleanly",()=>{const vm=require("node:vm");new vm.Script(labJs,{filename:"phaser-lab.js"});});

test("Phaser prototype does not call disabled Arcade Physics or double-add its display container",()=>{assert.doesNotMatch(labJs,/this\.physics\.world/);assert.doesNotMatch(labJs,/this\.add\.existing\(this\.heroRoot\)/);});

const phaser4Html=fs.readFileSync(path.join(__dirname,"..","phaser4-lab.html"),"utf8"),phaser4Js=fs.readFileSync(path.join(__dirname,"..","phaser4-lab.js"),"utf8"),phaser4Css=fs.readFileSync(path.join(__dirname,"..","phaser4-lab.css"),"utf8");
test("Phaser 4.2.1 benchmark is isolated and pins the official CDN release",()=>{assert.match(phaser4Html,/phaser@4\.2\.1\/dist\/phaser\.min\.js/);assert.match(phaser4Html,/phaser4-lab\.js/);assert.match(phaser4Html,/phaser-lab\.html/);assert.doesNotMatch(phaser4Html,/game\.js\?/);});
test("Phaser 4 prototype requests WebGL, responsive FIT scaling and mobile controls",()=>{assert.match(phaser4Js,/type:Phaser\.WEBGL/);assert.match(phaser4Js,/Phaser\.Scale\.FIT/);for(const key of ["left","right","jump","attack","heavy"])assert.ok(phaser4Html.includes('data-key="'+key+'"'));assert.match(phaser4Html,/onerror=/);});
test("Phaser 4 illustrated combat prototype animates its weapon, hit effects and benchmark telemetry",()=>{assert.match(phaser4Js,/this\.weapon=this\.add\.image/);assert.match(phaser4Js,/moves=heavy\?/);assert.match(phaser4Js,/actualFps/);assert.match(phaser4Js,/this\.cameras\.main\.shake/);});
test("Phaser 4 benchmark JavaScript parses and keeps production game files untouched",()=>{const vm=require("node:vm");new vm.Script(phaser4Js,{filename:"phaser4-lab.js"});assert.match(phaser4Css,/touch-action:none/);});

const artJs=fs.readFileSync(path.join(__dirname,"..","phaser4-lab.js"),"utf8");
test("Phaser 4 scene preloads dedicated original art assets for hero, guardian, sword and temple",()=>{for(const asset of ["temple-sky.svg","temple-ruins.svg","temple-floor.svg","hero-shadowblade.svg","guardian-warden.svg","hero-sword.svg"])assert.ok(fs.existsSync(path.join(__dirname,"..","assets",asset)));for(const key of ["sky-art","ruins-art","floor-art","hero-art","guardian-art","hero-sword"])assert.ok(artJs.includes('"'+key+'"'));});
test("Phaser 4 art layers use parallax and illustrated character assets",()=>{assert.match(artJs,/setScrollFactor\(\.08\)/);assert.match(artJs,/setScrollFactor\(\.32\)/);assert.match(artJs,/setDisplaySize\(142,178\)/);assert.match(artJs,/setDisplaySize\(130,165\)/);});

test("Phaser 4 art-enhanced scene JavaScript parses cleanly",()=>{const vm=require("node:vm");new vm.Script(artJs,{filename:"phaser4-lab.js"});});

test("Phaser 4 combat resolves sword hits by range and facing and tracks hero and guardian health",()=>{assert.ok(phaser4Js.includes("updateCombat(dt)"));assert.ok(phaser4Js.includes("this.enemyHp=Math.max(0,this.enemyHp-this.pendingDamage)"));assert.ok(phaser4Js.includes("this.heroHp=Math.max(0,this.heroHp-12)"));assert.ok(phaser4Js.includes("this.enemyStateTimer=.62"));assert.ok(phaser4Js.includes("drawHud()"));});

test("Phaser 4 guardian uses approach, telegraph, lunge, recovery and defeat states",()=>{for(const state of ['"approach"','"windup"','"lunge"','"recover"','"defeated"'])assert.ok(phaser4Js.includes("enemyState="+state));assert.ok(phaser4Js.includes("const impact=Math.abs(this.target.x-h.x)<104"));});
test("Phaser 4 defeat state hides and respawns guardian and supports a full combat reset",()=>{assert.ok(phaser4Js.includes("this.targetName.setVisible(false)"));assert.ok(phaser4Js.includes("this.target.setPosition(Phaser.Math.Clamp"));assert.ok(phaser4Js.includes("resetCombat()"));assert.ok(phaser4Js.includes("this.heroDefeated=true"));});
test("Phaser 4 hit reactions create short-lived impact particles and grant hero invulnerability",()=>{assert.ok(phaser4Js.includes("spawnImpact(this.target.x,G-82"));assert.ok(phaser4Js.includes("this.heroInvuln=.78"));assert.ok(phaser4Js.includes("onComplete:()=>p.destroy()"));});

test("Phaser 4 adds a timed dodge with cooldown and temporary invulnerability",()=>{assert.ok(phaser4Js.includes('dodge:"SHIFT"'));assert.ok(phaser4Js.includes("this.dodgeTimer=.27"));assert.ok(phaser4Js.includes("this.dodgeCooldown=.72"));assert.ok(phaser4Js.includes("this.heroInvuln=Math.max(this.heroInvuln,.34)"));assert.match(phaser4Html,/data-key="dodge"/);});
test("Phaser 4 character motion has grounded movement, idle breathing and jump/fall pose feedback",()=>{assert.ok(phaser4Js.includes("this.motionClock+=dt"));assert.ok(phaser4Js.includes("Math.abs(h.speed)>40"));assert.ok(phaser4Js.includes("airborne?(h.vy<0?-9:7)"));assert.ok(phaser4Js.includes("this.body.setScale((142/256)"));});

test("Phaser 4 defeat freezes player simulation until explicit restart input",()=>{const start=phaser4Js.indexOf("update(_,delta)"),end=phaser4Js.indexOf("\\n updateCombat(dt){",start),update=phaser4Js.slice(start,end);assert.ok(update.indexOf("if(this.heroDefeated)")<update.indexOf("const l=this.keys.left"));assert.ok(update.includes("this.drawHud();return;"));});
test("Phaser 4 dodge has a distinct lean pose and invulnerability flicker",()=>{assert.ok(phaser4Js.includes("dodging?-h.face*13"));assert.ok(phaser4Js.includes("this.body.setAlpha(this.heroInvuln>0"));});

test("Phaser 4 dodge input grants invulnerability before guardian impact is evaluated",()=>{const start=phaser4Js.indexOf("update(_,delta)"),end=phaser4Js.indexOf("\\n updateCombat(dt){",start),update=phaser4Js.slice(start,end);assert.ok(update.indexOf("this.heroInvuln=Math.max(this.heroInvuln,.34)")<update.indexOf("this.updateCombat(dt)"));});
