import {writeFile} from 'node:fs/promises';
import {LEVELS,seededRandom} from '../campaign.js';
import {makeBoard,findMoves,findWords,familiarMoves,COLS,gridFor} from '../gameplay.js';
const banks={},compact={};
for(const layout of ['classic','compact']){
const {columns:COLS,rows:ROWS}=gridFor(layout);
for(const mode of ['gentle','family','challenge']){
  const min=mode==='gentle'?3:4;
  const boards=[];
  for(const def of LEVELS){
    const relics=def.kind==='relics'?Array.from({length:def.objective.goal},(_,i)=>(def.chapter<3?ROWS-3:2)*COLS+[2,COLS-2,0][i]):[];
    let board;
    // Explorers learn short words and powers. The other modes start with 4+ words.
    for(let attempt=0;attempt<200;attempt++){
      board=makeBoard(def.id,seededRandom((def.seed+attempt*157)^(mode==='challenge'?0xC411:0)),{relics,minWordLength:min,mode,layout});
      const moves=findMoves(board,Infinity,{},min);
      if(min===4||def.id>10||moves.some(move=>move.matches.some(m=>m.word.length>=4))&&moves.some(move=>move.matches.some(m=>m.word.length===3)))break;
      if(attempt===199)throw new Error(`No teaching choices at ${def.id}`);
    }
    if(findWords(board,min).length||findMoves(board,3,{},min).length<3||familiarMoves({board,specials:{},mode},3).length<3)throw new Error(`Invalid ${min}+ opening at level ${def.id}`);
    boards.push(board.join(''));
    if(def.id%50===0)console.log(`Prepared ${def.id} / 200 openings for ${min}+ letters`);
  }
  (layout==='compact'?compact:banks)[mode]=boards;
}
}
await writeFile(new URL('../compact-boards.js',import.meta.url),`// Generated quiet 6 by 6 openings.\nexport const COMPACT_BOARDS=${JSON.stringify(compact,null,2)};\n`);
await writeFile(new URL('../campaign-boards.js',import.meta.url),`// Generated quiet openings, three mode-specific banks of 200 playable boards.\nexport const CAMPAIGN_BOARDS = ${JSON.stringify(banks.family,null,2)};\nexport const EXPLORER_BOARDS = ${JSON.stringify(banks.gentle,null,2)};\nexport const CHALLENGE_BOARDS = ${JSON.stringify(banks.challenge,null,2)};\n`);
await writeFile(new URL('../campaign-levels.json',import.meta.url),JSON.stringify(LEVELS,null,2)+'\n');
console.log('Saved 1200 fixed openings and the 200-level catalogue.');
