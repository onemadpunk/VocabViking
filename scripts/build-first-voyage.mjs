import {readFile,writeFile} from 'node:fs/promises';
import {makeBoard,findMoves,wordsFor,minimumWordLength} from '../gameplay.js';
import {levelDefinition,seededRandom} from '../campaign.js';
import {CAMPAIGN_BOARDS,EXPLORER_BOARDS,CHALLENGE_BOARDS} from '../campaign-boards.js';
import {COMPACT_BOARDS} from '../compact-boards.js';
const root=new URL('../',import.meta.url),banks={classic:{gentle:[...EXPLORER_BOARDS],family:[...CAMPAIGN_BOARDS],challenge:[...CHALLENGE_BOARDS]},compact:structuredClone(COMPACT_BOARDS)};
// Leave the other 192 openings byte-for-byte intact.
for(const layout of ['classic','compact'])for(const mode of ['gentle','family','challenge'])for(const level of [1,2,3,4,5,6,10,20]){
  const def=levelDefinition(level),min=minimumWordLength(mode);let board;
  for(let attempt=0;attempt<200;attempt++){
    const columns=layout==='compact'?6:7,rows=layout==='compact'?6:8;
    const relics=def.kind==='relics'?[(rows-3)*columns+2]:[];
    const goalCells=relics.length?[relics[0]+columns,relics[0]+columns*2]:undefined;
    board=makeBoard(level,seededRandom((def.seed+attempt*157)^(mode==='challenge'?0xC411:0)),{mode,layout,minWordLength:min,relics,goalCells,requiredWordLength:min,exactLength:!!relics.length});
    const moves=findMoves(board,Infinity,{},min),targets=mode==='gentle'?def.gentleWords:def.words;
    if(wordsFor({board,mode}).length||!targets.every(word=>moves.some(m=>m.matches.some(w=>w.word===word))))continue;
    if(mode==='gentle'&&!moves.some(m=>m.matches.some(w=>w.word.length>=4)))continue;
    break;
  }
  const moves=findMoves(board,Infinity,{},min),targets=mode==='gentle'?def.gentleWords:def.words;
  if(!targets.every(word=>moves.some(m=>m.matches.some(w=>w.word===word))))throw Error(`Missing teaching words: ${layout}/${mode}/${level}`);
  banks[layout][mode][level-1]=board.join('');
}
await writeFile(new URL('campaign-boards.js',root),`// Generated quiet openings, three mode-specific banks of 200 playable boards.\nexport const CAMPAIGN_BOARDS = ${JSON.stringify(banks.classic.family,null,2)};\nexport const EXPLORER_BOARDS = ${JSON.stringify(banks.classic.gentle,null,2)};\nexport const CHALLENGE_BOARDS = ${JSON.stringify(banks.classic.challenge,null,2)};\n`);
await writeFile(new URL('compact-boards.js',root),`// Generated quiet 6 by 6 openings.\nexport const COMPACT_BOARDS=${JSON.stringify(banks.compact,null,2)};\n`);
await writeFile(new URL('campaign-levels.json',root),JSON.stringify(Array.from({length:200},(_,i)=>levelDefinition(i+1)),null,2)+'\n');
// Build parts from the established longship art. Future parts remain faint outlines.
const lines=(await readFile(new URL('assets/longship-0.svg',root),'utf8')).trim().split(/\r?\n/);
if(lines.length!==12||!lines[7].includes('M28 169'))throw Error('Check the longship source before rebuilding parts');
const banner=lines[4].match(/<path d="m164 19[^>]+\/>/)[0],mast=lines[4].replace(banner,'');
const groups=[lines[3]+lines[7]+lines[9],mast,lines[5]+lines[6],lines[8],banner];
for(let stage=0;stage<=5;stage++){
  const svg=lines[0]+lines[1]+lines[2]+groups.map((g,i)=>`<g opacity="${i<stage?1:.1}">${g}</g>`).join('')+'</svg>\n';
  await writeFile(new URL(`assets/first-voyage-${stage}.svg`,root),svg);
}
console.log('Updated 48 teaching openings, five longship rewards and the level catalogue.');
