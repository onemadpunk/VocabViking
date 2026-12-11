import {scoreMatches} from './swap-engine.js';

// Keep each occurrence: the same word can score again in a later cascade.
export function wordWave(matches,chain,points,label=''){
  const words=matches.map(match=>({word:match.word,points:scoreMatches([match],chain)}));
  const wordPoints=words.reduce((sum,entry)=>sum+entry.points,0);
  return {chain,multiplier:Math.min(5,chain),words,points,bonus:points-wordPoints,label};
}

export function raidSummary(waves){
  return {
    words:waves.flatMap(wave=>wave.words),
    points:waves.reduce((sum,wave)=>sum+wave.points,0),
    multiplier:Math.max(1,...waves.map(wave=>wave.multiplier)),
  };
}
