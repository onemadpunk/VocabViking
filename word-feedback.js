import {scoreMatches} from './swap-engine.js';

// Reading time is independent of animation: reduced motion must not rush words.
export function revealTiming(speed='read',chain=1){
  return {word:speed==='quick'?(chain===1?1200:900):(chain===1?2200:1800),break:180,fall:speed==='quick'?300:550};
}
export function matchLocation(match,columns=7){
  const first=match.indices[0];
  return match.direction==='down'?`Down column ${first%columns+1} ↓`:`Across row ${Math.floor(first/columns)+1} →`;
}
export function hintDescription(move,board){
  const columns=board.length===36?6:7;
  const letters=`${board[move.a]} ↔ ${board[move.b]}`;
  return {title:move.combo?'POWER COMBO':`MAKE ${move.matches.map(m=>m.word).join(' + ')}`,detail:move.combo?`Swap ${letters} · combine the glowing power runes`:`Swap ${letters} · ${move.matches.map(m=>matchLocation(m,columns)).join(' · ')}`};
}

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
