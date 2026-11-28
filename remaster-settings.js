(()=>{"use strict";
const PROFILES=Object.freeze({
 low:Object.freeze({name:"low",label:"اقتصادی",weather:14,haze:1,stars:10,torches:4,impactParticles:4,resolution:.8,antialias:false}),
 balanced:Object.freeze({name:"balanced",label:"متعادل",weather:28,haze:2,stars:22,torches:7,impactParticles:6,resolution:1,antialias:true}),
 ultra:Object.freeze({name:"ultra",label:"حداکثر",weather:46,haze:3,stars:34,torches:10,impactParticles:9,resolution:1.35,antialias:true})
});
const PALETTES=Object.freeze({
 "moonlit-ruins":Object.freeze({weather:0xc9d9ff,accent:0x9af9ed,phases:[
  {sky:0x8995c7,ruins:0x7787b5,foreground:0x77718e,floor:0x8b7b9b,overlay:0x101a3c,overlayAlpha:.12},
  {sky:0x59648d,ruins:0x65718e,foreground:0x4a506e,floor:0x777083,overlay:0x27304f,overlayAlpha:.075},
  {sky:0x8c7392,ruins:0x9a7c92,foreground:0x8d6575,floor:0x9b7a82,overlay:0xffe8b0,overlayAlpha:.025},
  {sky:0x45496f,ruins:0x41475e,foreground:0x392d4b,floor:0x59465d,overlay:0x572a55,overlayAlpha:.13}
 ]}),
 "emerald-forest":Object.freeze({weather:0xa8d58c,accent:0xc5f59b,phases:[
  {sky:0x9bc7a2,ruins:0x83ad91,foreground:0x648d73,floor:0x849b78,overlay:0x142b28,overlayAlpha:.105},
  {sky:0x658e72,ruins:0x567d67,foreground:0x385b4d,floor:0x647b61,overlay:0x203b2c,overlayAlpha:.065},
  {sky:0x9d9870,ruins:0xa2a078,foreground:0x7d8060,floor:0xa59a70,overlay:0xffd69a,overlayAlpha:.025},
  {sky:0x3e5b55,ruins:0x354c49,foreground:0x263c38,floor:0x46584b,overlay:0x102c2b,overlayAlpha:.14}
 ]}),
 "frostbound-peaks":Object.freeze({weather:0xe8f7ff,accent:0xbcecff,phases:[
  {sky:0xa9d9ed,ruins:0x9bc6db,foreground:0x789caf,floor:0x9bb7c8,overlay:0x1b344c,overlayAlpha:.09},
  {sky:0x7f9db5,ruins:0x718ea8,foreground:0x526d88,floor:0x8097aa,overlay:0x233d59,overlayAlpha:.07},
  {sky:0xd1ddeb,ruins:0xbacbda,foreground:0x8da4b8,floor:0xb8c6d1,overlay:0xfff1dc,overlayAlpha:.02},
  {sky:0x586b91,ruins:0x4d607f,foreground:0x354765,floor:0x667b94,overlay:0x172b4c,overlayAlpha:.13}
 ]}),
 "ember-wastes":Object.freeze({weather:0xff9868,accent:0xffbd83,phases:[
  {sky:0xd68d72,ruins:0xc17b67,foreground:0x9c5b55,floor:0xb47c68,overlay:0x3b1b2b,overlayAlpha:.1},
  {sky:0xa75e55,ruins:0x914d4a,foreground:0x713b42,floor:0x955c50,overlay:0x421f2d,overlayAlpha:.07},
  {sky:0xdca06d,ruins:0xc98b62,foreground:0x9d624c,floor:0xc08a63,overlay:0xffd09a,overlayAlpha:.025},
  {sky:0x713b4c,ruins:0x603344,foreground:0x43263b,floor:0x704450,overlay:0x35152b,overlayAlpha:.14}
 ]})
});
const PALETTE_CACHE=Object.create(null);function resolveVisualPalette(biome="moonlit-ruins",phase=0){const key=Object.prototype.hasOwnProperty.call(PALETTES,biome)?biome:"moonlit-ruins",index=Math.max(0,Math.min(3,Math.floor(Number(phase)||0))),cacheKey=key+":"+index;if(PALETTE_CACHE[cacheKey])return PALETTE_CACHE[cacheKey];const base=PALETTES[key];return PALETTE_CACHE[cacheKey]=Object.freeze({biome:key,phase:index,weather:base.weather,accent:base.accent,...base.phases[index]});}
function resolveRenderScale(profileScale=1,devicePixelRatio=1){const scale=Number(profileScale)||1,dpr=Number(devicePixelRatio)||1;return Math.min(1.75,Math.max(.65,scale*Math.min(1.5,Math.max(1,dpr))));}
function fitSpriteWidth(frameWidth,frameHeight,targetHeight){frameWidth=Math.max(1,Number(frameWidth)||1);frameHeight=Math.max(1,Number(frameHeight)||1);targetHeight=Math.max(1,Number(targetHeight)||1);return targetHeight*frameWidth/frameHeight;}
function resolveParallaxProfile(worldWidth=8800){worldWidth=Math.max(960,Number(worldWidth)||8800);return Object.freeze({sky:.08,ruins:.22,distantMist:.34,midMist:.48,foreground:.62,nearMist:.82,mistCount:Math.max(6,Math.min(12,Math.ceil(worldWidth/1100))),worldWidth});}
function resolveCameraProfile(width=960,height=540){width=Math.max(1,Number(width)||960);height=Math.max(1,Number(height)||540);return Object.freeze({deadzoneWidth:Math.round(Math.max(220,Math.min(width*.42,width*.32))),deadzoneHeight:Math.round(Math.max(120,Math.min(height*.42,height*.3))),followRate:8});}
function resolveCameraLerp(deltaSeconds,followRate=8){const dt=Math.max(0,Math.min(.1,Number(deltaSeconds)||0)),rate=Math.max(.1,Math.min(30,Number(followRate)||8));return 1-Math.exp(-rate*dt);}
function spreadAcrossWorld(count,width,padding=180){count=Math.max(0,Math.floor(Number(count)||0));width=Math.max(0,Number(width)||0);padding=Math.min(Math.max(0,Number(padding)||0),width/2);if(count===0)return[];if(count===1)return[width/2];return Array.from({length:count},(_,i)=>padding+(width-padding*2)*i/(count-1));}
function resolveQuality(requested="auto",device={}){let name=requested;if(name==="auto"){const memory=Number(device.memory)||0,cores=Number(device.cores)||0;name=(memory>0&&memory<=4)||(cores>0&&cores<=4)?"low":(memory>=8&&cores>=8)?"ultra":"balanced";}if(!PROFILES[name])name="balanced";return PROFILES[name];}
const api=Object.freeze({PROFILES,PALETTES,resolveVisualPalette,resolveParallaxProfile,resolveQuality,resolveRenderScale,fitSpriteWidth,resolveCameraProfile,resolveCameraLerp,spreadAcrossWorld});
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window!=="undefined"){window.SabilRemasterSettings=api;let saved="auto";try{saved=localStorage.getItem("sabil-render-quality")||"auto";}catch{}const requested=new URLSearchParams(location.search).get("quality")||saved;const profile=resolveQuality(requested,{memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,dpr:devicePixelRatio});window.SABIL_RENDER_PROFILE=profile;window.SABIL_RENDER_QUALITY=requested;const picker=document.getElementById("qualitySelect");if(picker){picker.value=PROFILES[requested]?requested:"auto";picker.addEventListener("change",()=>{try{localStorage.setItem("sabil-render-quality",picker.value);}catch{}const url=new URL(location.href);url.searchParams.set("quality",picker.value);location.href=url.href;});}}
})();