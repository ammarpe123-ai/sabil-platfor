(()=>{"use strict";
const SOUND_MAP=Object.freeze({
 swing:Object.freeze([{type:"noise",duration:.09,filter:"highpass",frequency:1100,gain:.045},{type:"tone",from:280,to:145,duration:.11,wave:"triangle",gain:.045}]),
 heavy:Object.freeze([{type:"noise",duration:.18,filter:"lowpass",frequency:620,gain:.085},{type:"tone",from:125,to:48,duration:.2,wave:"sawtooth",gain:.075}]),
 enemyHit:Object.freeze([{type:"noise",duration:.12,filter:"lowpass",frequency:1300,gain:.075},{type:"tone",from:115,to:62,duration:.13,wave:"triangle",gain:.07}]),
 hurt:Object.freeze([{type:"noise",duration:.14,filter:"bandpass",frequency:760,gain:.07},{type:"tone",from:180,to:72,duration:.18,wave:"sawtooth",gain:.065}]),
 parry:Object.freeze([{type:"tone",from:720,to:1120,duration:.13,wave:"triangle",gain:.055},{type:"tone",from:1280,to:1780,duration:.17,wave:"sine",gain:.045,delay:.045}]),
 block:Object.freeze([{type:"tone",from:230,to:130,duration:.09,wave:"square",gain:.035},{type:"noise",duration:.055,filter:"lowpass",frequency:480,gain:.035}]),
 counter:Object.freeze([{type:"tone",from:430,to:980,duration:.18,wave:"triangle",gain:.06},{type:"noise",duration:.1,filter:"highpass",frequency:1500,gain:.04}]),
 dash:Object.freeze([{type:"noise",duration:.16,filter:"highpass",frequency:1450,gain:.055},{type:"tone",from:340,to:190,duration:.13,wave:"sine",gain:.025}]),
 crystal:Object.freeze([{type:"tone",from:880,to:1320,duration:.14,wave:"sine",gain:.045},{type:"tone",from:1320,to:1760,duration:.18,wave:"sine",gain:.04,delay:.09}]),
 trap:Object.freeze([{type:"tone",from:155,to:58,duration:.22,wave:"sawtooth",gain:.07},{type:"noise",duration:.12,filter:"lowpass",frequency:420,gain:.05}]),
 break:Object.freeze([{type:"noise",duration:.2,filter:"lowpass",frequency:820,gain:.07},{type:"tone",from:210,to:70,duration:.16,wave:"square",gain:.035}]),
 boss:Object.freeze([{type:"tone",from:240,to:90,duration:.36,wave:"sawtooth",gain:.07},{type:"tone",from:520,to:180,duration:.3,wave:"triangle",gain:.045,delay:.08}]),
 checkpoint:Object.freeze([{type:"tone",from:523,to:784,duration:.16,wave:"sine",gain:.04},{type:"tone",from:784,to:1046,duration:.2,wave:"sine",gain:.04,delay:.13}]),
 victory:Object.freeze([{type:"tone",from:523,to:523,duration:.2,wave:"sine",gain:.045},{type:"tone",from:659,to:659,duration:.2,wave:"sine",gain:.045,delay:.14},{type:"tone",from:784,to:784,duration:.22,wave:"sine",gain:.05,delay:.28},{type:"tone",from:1046,to:1046,duration:.38,wave:"sine",gain:.055,delay:.44}]),
 defeat:Object.freeze([{type:"tone",from:392,to:294,duration:.24,wave:"triangle",gain:.045},{type:"tone",from:294,to:196,duration:.3,wave:"triangle",gain:.05,delay:.2}])
});
let context=null,master=null,noiseBuffer=null,muted=false;
function ensureContext(){if(context)return true;const root=typeof window!=="undefined"?window:globalThis,C=root.AudioContext||root.webkitAudioContext;if(!C)return false;try{context=new C();master=context.createGain();master.gain.value=muted?0:.18;master.connect(context.destination);noiseBuffer=context.createBuffer(1,Math.floor(context.sampleRate*.4),context.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.7;return true;}catch(_){context=null;master=null;noiseBuffer=null;return false;}}
function unlock(){if(!ensureContext())return false;if(context.state==="suspended")context.resume().catch(()=>{});return true;}
function tone(event,when){const start=when+(event.delay||0),osc=context.createOscillator(),gain=context.createGain(),duration=event.duration;osc.type=event.wave||"sine";osc.frequency.setValueAtTime(Math.max(1,event.from),start);osc.frequency.exponentialRampToValueAtTime(Math.max(1,event.to),start+duration);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,event.gain),start+.008);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(start+duration+.015);}
function noise(event,when){const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),start=when+(event.delay||0);source.buffer=noiseBuffer;filter.type=event.filter||"lowpass";filter.frequency.setValueAtTime(event.frequency||900,start);filter.Q.value=.7;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,event.gain),start+.006);gain.gain.exponentialRampToValueAtTime(.0001,start+event.duration);source.connect(filter);filter.connect(gain);gain.connect(master);source.start(start);source.stop(start+event.duration+.01);}
function play(name){if(muted||!context||context.state!=="running")return false;const events=SOUND_MAP[name];if(!events)return false;const now=context.currentTime;for(const event of events){if(event.type==="tone")tone(event,now);else if(event.type==="noise")noise(event,now);}return true;}
function setMuted(value){muted=!!value;if(master&&context){const t=context.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(muted?0:.18,t,.025);}return muted;}
function getState(){return{available:!!context,unlocked:!!context&&context.state==="running",muted,names:Object.keys(SOUND_MAP)};}
function destroy(){if(context){const old=context;context=null;master=null;noiseBuffer=null;const closing=old.close?.();closing?.catch?.(()=>{});}}
const api=Object.freeze({SOUND_MAP,unlock,play,setMuted,getState,destroy});
const root=typeof window!=="undefined"?window:globalThis;root.SabilAudio=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();