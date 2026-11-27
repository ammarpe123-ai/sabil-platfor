(function(root){
  "use strict";
  function assertPositiveInteger(value,name){
    if(!Number.isInteger(value)||value<1) throw new TypeError(name+" must be a positive integer");
  }
  function createSequence(length,size=9,random=Math.random){
    assertPositiveInteger(length,"length");
    assertPositiveInteger(size,"size");
    if(length>100||size>100) throw new RangeError("length and size must be 100 or less");
    if(typeof random!=="function") throw new TypeError("random must be a function");
    return Array.from({length},()=>Math.min(size-1,Math.floor(Math.max(0,random())*size)));
  }
  function matchesSequence(expected,actual){
    return Array.isArray(expected)&&Array.isArray(actual)&&expected.length===actual.length&&expected.every((value,index)=>value===actual[index]);
  }
  function isExpectedTile(sequence,step,tile){
    return Array.isArray(sequence)&&Number.isInteger(step)&&step>=0&&step<sequence.length&&sequence[step]===tile;
  }
  function scoreForRound(level,sequenceLength){
    assertPositiveInteger(level,"level");
    assertPositiveInteger(sequenceLength,"sequenceLength");
    return (level*10)+(sequenceLength*10);
  }
  const api=Object.freeze({createSequence,matchesSequence,isExpectedTile,scoreForRound});
  if(typeof module!=="undefined"&&module.exports) module.exports=api;
  else root.SabilGameEngine=api;
})(typeof globalThis!=="undefined"?globalThis:this);
