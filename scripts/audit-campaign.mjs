import {writeFile,mkdir} from 'node:fs/promises';
import {newGame,bestMove,findWords,applyClear,swapGame,refreshBoard,goalComplete,objectiveSummary,COLS,CELLS,gridFor} from '../gameplay.js';
import {seededRandom,LEVEL_COUNT} from '../campaign.js';
import {wordsFor,needsVikingVibes,familiarMoves} from '../gameplay.js';
import {comboEffect,runStats} from '../achievements.js';
const results=[];
let refillAudit;
function hammerTarget(g){
  const {columns:COLS,cells:CELLS}=gridFor(g);
  let best=0,high=-1;
  for(let target=0;target<CELLS;target++){
    const row=Math.floor(target/COLS),col=target%COLS;let score=0;
    for(let i=0;i<CELLS;i++)if(Math.floor(i/COLS)===row||i%COLS===col){score+=(g.ice[i]?3:0)+(g.runes[i]?8:0)+(g.specials[i]?2:0);if(g.board[i]==='#'&&i%COLS===col)score+=30;}
    if(score>high){high=score;best=target;}
  }
  return best;
}
function settle(g,matches,random,options={}){
  let chain=1;while((matches.length||options.forced?.length)&&chain<=8){const started=performance.now(),result=applyClear(g,matches,chain,random,options);refillAudit.maxResolutionMs=Math.max(refillAudit.maxResolutionMs,performance.now()-started);refillAudit.waves++;if(result.smartRefilled)refillAudit.smartRefills++;g=result.game;options={};matches=wordsFor(g);chain++;}
  if(needsVikingVibes(g)){g=refreshBoard(g,random);refillAudit.vibes++;}
  if(!goalComplete(g)&&g.moves>0&&familiarMoves(g,1).length===0)throw new Error('Settled board lacks a familiar choice');
  return g;
}
for(const layout of ['classic','compact'])for(const mode of ['gentle','family','challenge']){
  let won=0;
  for(let level=1;level<=LEVEL_COUNT;level++){
    const random=seededRandom(level*7123+mode.length*123),start=newGame(level,mode,layout);let g=start,steps=0,refreshes=0,error=null,stale=0,lastLong=0;
    const {columns:COLS,cells:CELLS}=gridFor(start);
    refillAudit={waves:0,smartRefills:0,vibes:0,maxResolutionMs:0};
    try{
      while(!goalComplete(g)&&g.moves>0&&steps++<60){
        if(g.objectives.some(o=>o.kind==='long')){stale=g.progress.long===lastLong?stale+1:0;lastLong=g.progress.long;if(stale>=3&&g.shuffles>0){g=refreshBoard({...g,shuffles:g.shuffles-1},random);stale=0;}}
        if(g.charge>=5){g={...g,charge:0};const index=hammerTarget(g),forced=Array.from({length:CELLS},(_,i)=>i).filter(i=>Math.floor(i/COLS)===Math.floor(index/COLS)||i%COLS===index%COLS);g=applyClear(g,[],1,random,{forced,bonus:400,createSpecials:false}).game;g=settle(g,wordsFor(g),random);continue;}
        const move=bestMove(g);
        if(!move){g=refreshBoard(g,random);refreshes++;continue;}
        const combo=comboEffect(g,move.a,move.b);g=swapGame(g,move.a,move.b);g.moves--;g.stats={...runStats(g),movesUsed:runStats(g).movesUsed+1,powerCombos:runStats(g).powerCombos+Number(!!combo)};g=settle(g,move.matches,random,{...combo,anchors:[move.b,move.a],deliberate:true});
      }
    }catch(e){error=e.message;}
    const complete=!error&&goalComplete(g);if(complete)won++;
    results.push({layout,mode,level,won:complete,movesUsed:start.moves-g.moves,movesRemaining:g.moves,refreshes,...refillAudit,score:g.score,objectives:objectiveSummary(g),error});
    if(level%50===0)console.log(`${layout} ${mode}: ${level}/200 sampled, ${won} wins`);
  }
}
const summary=Object.fromEntries(['classic','compact'].map(layout=>[layout,Object.fromEntries(['gentle','family','challenge'].map(mode=>{const rows=results.filter(r=>r.layout===layout&&r.mode===mode);return [mode,{won:rows.filter(r=>r.won).length,total:rows.length,errors:rows.filter(r=>r.error).length}];}))]));
await mkdir(new URL('../audits/',import.meta.url),{recursive:true});
await writeFile(new URL('../audits/campaign-simulation.json',import.meta.url),JSON.stringify({note:'One deterministic heuristic playthrough per level and difficulty. This is a regression/balance sample, not proof of human solvability or difficulty.',summary,results},null,2)+'\n');
console.log(JSON.stringify(summary));
if(results.some(r=>r.error))process.exitCode=1;
