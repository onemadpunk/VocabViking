import {writeFile} from 'node:fs/promises';
import {LEVELS,seededRandom} from '../campaign.js';
import {makeBoard,findMoves,findWords,COLS} from '../gameplay.js';
const banks={};
for(const min of [3,4]){
  const boards=[];
  for(const def of LEVELS){
    const relics=def.kind==='relics'?Array.from({length:def.objective.goal},(_,i)=>(def.chapter<3?5:2)*COLS+[2,5,0][i]):[];
    let board;
    // Explorers learn short words and powers. The other modes start with 4+ words.
    for(let attempt=0;attempt<200;attempt++){
      board=makeBoard(def.id,seededRandom(def.seed+attempt*157),{relics,minWordLength:min});
      const moves=findMoves(board,Infinity,{},min);
      if(min===4||def.id>10||moves.some(move=>move.matches.some(m=>m.word.length>=4))&&moves.some(move=>move.matches.some(m=>m.word.length===3)))break;
      if(attempt===199)throw new Error(`No teaching choices at ${def.id}`);
    }
    if(findWords(board,min).length||findMoves(board,3,{},min).length<3)throw new Error(`Invalid ${min}+ opening at level ${def.id}`);
    boards.push(board.join(''));
    if(def.id%50===0)console.log(`Prepared ${def.id} / 200 openings for ${min}+ letters`);
  }
  banks[min]=boards;
}
await writeFile(new URL('../campaign-boards.js',import.meta.url),`// Generated openings: 200 boards per word-length rule, each with three legal swaps.\nexport const CAMPAIGN_BOARDS = ${JSON.stringify(banks[4],null,2)};\nexport const EXPLORER_BOARDS = ${JSON.stringify(banks[3],null,2)};\n`);
await writeFile(new URL('../campaign-levels.json',import.meta.url),JSON.stringify(LEVELS,null,2)+'\n');
console.log('Saved 400 fixed openings and the 200-level catalogue.');
