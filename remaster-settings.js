(()=>{"use strict";
const PROFILES=Object.freeze({
 low:Object.freeze({name:"low",label:"اقتصادی",weather:14,haze:1,stars:10,torches:4,impactParticles:4,resolution:.8,antialias:false}),
 balanced:Object.freeze({name:"balanced",label:"متعادل",weather:28,haze:2,stars:22,torches:7,impactParticles:6,resolution:1,antialias:true}),
 ultra:Object.freeze({name:"ultra",label:"حداکثر",weather:46,haze:3,stars:34,torches:10,impactParticles:9,resolution:1.35,antialias:true})
});
function resolveRenderScale(profileScale=1,devicePixelRatio=1){const scale=Number(profileScale)||1,dpr=Number(devicePixelRatio)||1;return Math.min(1.75,Math.max(.65,scale*Math.min(1.5,Math.max(1,dpr))));}
function fitSpriteWidth(frameWidth,frameHeight,targetHeight){frameWidth=Math.max(1,Number(frameWidth)||1);frameHeight=Math.max(1,Number(frameHeight)||1);targetHeight=Math.max(1,Number(targetHeight)||1);return targetHeight*frameWidth/frameHeight;}
function spreadAcrossWorld(count,width,padding=180){count=Math.max(0,Math.floor(Number(count)||0));width=Math.max(0,Number(width)||0);padding=Math.min(Math.max(0,Number(padding)||0),width/2);if(count===0)return[];if(count===1)return[width/2];return Array.from({length:count},(_,i)=>padding+(width-padding*2)*i/(count-1));}
function resolveQuality(requested="auto",device={}){let name=requested;if(name==="auto"){const memory=Number(device.memory)||0,cores=Number(device.cores)||0;name=(memory>0&&memory<=4)||(cores>0&&cores<=4)?"low":(memory>=8&&cores>=8)?"ultra":"balanced";}if(!PROFILES[name])name="balanced";return PROFILES[name];}
const api=Object.freeze({PROFILES,resolveQuality,resolveRenderScale,fitSpriteWidth,spreadAcrossWorld});
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window!=="undefined"){window.SabilRemasterSettings=api;let saved="auto";try{saved=localStorage.getItem("sabil-render-quality")||"auto";}catch{}const requested=new URLSearchParams(location.search).get("quality")||saved;const profile=resolveQuality(requested,{memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,dpr:devicePixelRatio});window.SABIL_RENDER_PROFILE=profile;window.SABIL_RENDER_QUALITY=requested;const picker=document.getElementById("qualitySelect");if(picker){picker.value=PROFILES[requested]?requested:"auto";picker.addEventListener("change",()=>{try{localStorage.setItem("sabil-render-quality",picker.value);}catch{}const url=new URL(location.href);url.searchParams.set("quality",picker.value);location.href=url.href;});}}
})();