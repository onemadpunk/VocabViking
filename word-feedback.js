import {scoreMatches} from './swap-engine.js';
import {swapDirection} from './swap-input.js';

// Flow reveals a whole wave together; the word strip keeps every word readable afterwards.
export function revealTiming(speed='quick',chain=1){
  return {word:speed==='quick'?(chain===1?650:260):(chain===1?1600:900),break:speed==='quick'?140:180,fall:speed==='quick'?260:380};
}
export function directWordFirst(matches,a,b){return [...matches].sort((x,y)=>Number(y.indices.includes(a)&&y.indices.includes(b))-Number(x.indices.includes(a)&&x.indices.includes(b))||y.word.length-x.word.length);}
export function revealGroups(matches,speed='quick'){
  return speed==='read'?matches.map(match=>[match]):matches.length?[matches]:[];
}
export function wordRevealLabel(chain,index=0,automatic=false){
  return chain===1?(automatic?'SMASH CASCADE':index===0?'YOUR WORD':'CROSSING WORD'):`CASCADE ×${Math.min(5,chain)}`;
}
export function matchLocation(match,columns=7){
  const first=match.indices[0];
  return match.direction==='down'?`Down column ${first%columns+1} ↓`:`Across row ${Math.floor(first/columns)+1} →`;
}
export function hintDescription(move,board){
  const columns=board.length===36?6:7;
  const direction=swapDirection(move.a,move.b,board);
  return {title:move.combo?'POWER COMBO':`MAKE ${move.matches.map(m=>m.word).join(' + ')}`,
    detail:`Swap ${board[move.a]} with ${board[move.b]} ${direction?.word||'next to it'} ${direction?.arrow||''}`.trim(),
    location:move.matches.map(m=>matchLocation(m,columns)).join(' · ')};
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
