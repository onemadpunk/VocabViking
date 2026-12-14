// Exploratory deterministic policies, not recorded winning routes or human data.
import {writeFile} from 'node:fs/promises';
import {newGame,findMoves,minimumWordLength,gridFor,boardCounts,bestMove,objectivePercent} from '../gameplay.js';
import {GUIDE_WORDS} from '../familiar-words.js';
import {letterClumps} from '../letter-quality.js';
import {playProofAction} from '../campaign-proof.js';
import {seededRandom} from '../campaign.js';
const spread=process.argv.includes('--spread'),levels=spread?[1,4,7,14,22,35,49,70,98,126,154,182,200]:Array.from({length:10},(_,i)=>i+1);
const output=process.argv.find(arg=>arg.startsWith('--output='))?.slice(9)||(spread?'player-choices-v30-spread':'player-choices-v30-early');
if(!/^[a-zA-Z0-9_-]+$/.test(output))throw Error('Output must be an audit basename');
const report={description:`Independent choices without reading the recorded route. Two policies on ${spread?'13 early, middle and final quests':'the first ten levels'}, three modes, both board sizes. Local simulation, not a human playtest.`,runs:[],errors:[]};
for(const layout of ['compact','classic'])for(const mode of ['gentle','family','challenge'])for(const policy of ['familiar-choice','visible-goal']){
  const row={layout,mode,policy,wins:0,losses:0,swaps:0,refreshes:0,recoveryReasons:{formed:0,noFamiliar:0,noObjectiveMove:0},recoverySamples:[],clumpedBoards:0,settledBoards:0,minFamiliar:Infinity,maxWaves:0,levels:[]};
  for(const level of levels){
    let g=newGame(level,mode,layout),vibes=0,actions=0;const seed=g.campaignRandom.seed,rng=seededRandom(level*319+mode.length*73+layout.length*11);
    try{
      while(g.status==='playing'&&actions++<80){
        const counts=boardCounts(g);row.settledBoards++;row.minFamiliar=Math.min(row.minFamiliar,counts.familiarSwaps);if(letterClumps(g.board).length)row.clumpedBoards++;
        const moves=findMoves(g.board,Infinity,g.specials,minimumWordLength(g)).filter(m=>m.combo||m.matches.some(w=>GUIDE_WORDS.has(w.word)));
        if(!moves.length)throw Error('No familiar or charged-combo move');
        let action;
        if(g.charge>=5||g.smashes>0){
          // Pick the chest column if present; otherwise a central cross.
          const {columns,rows}=gridFor(g),chest=g.board.indexOf('#');action=[1,chest>=0?Math.min(g.board.length-1,chest+columns):Math.floor(rows/2)*columns+Math.floor(columns/2)];
        }else{
          const move=policy==='visible-goal'?bestMove(g):moves[Math.floor(rng()*moves.length)];action=[0,move.a,move.b];
        }
        const result=playProofAction(g,action,{inspectRecovery:true});g=result.game;vibes+=result.vibes;row.maxWaves=Math.max(row.maxWaves,result.waves);
        if(result.recovery){const sample=result.recovery,familiar=findMoves(sample.board,Infinity,{},minimumWordLength(sample)).filter(m=>m.matches.some(w=>GUIDE_WORDS.has(w.word))).length;row.recoveryReasons[sample.formed?'formed':!familiar?'noFamiliar':'noObjectiveMove']++;if(row.recoverySamples.length<10)row.recoverySamples.push({...sample,familiar});}
      }
      row[g.status==='won'?'wins':'losses']++;row.swaps+=g.stats.movesUsed;row.refreshes+=vibes;row.levels.push({level,seed,status:g.status,movesUsed:g.stats.movesUsed,movesLeft:g.moves,progress:Math.round(objectivePercent(g)),refreshes:vibes});
    }catch(error){report.errors.push({layout,mode,policy,level,error:error.message});}
  }
  report.runs.push(row);console.log(`${layout} ${mode} ${policy}: ${row.wins}/${levels.length} wins, ${row.refreshes} refreshes in ${row.swaps} swaps`);
}
await writeFile(new URL(`../audits/${output}.json`,import.meta.url),JSON.stringify(report,null,2)+'\n');
if(report.errors.length){console.error(report.errors);process.exitCode=1;}
