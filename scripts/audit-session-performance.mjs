// Engine timings on this computer, not Android frame-rate or human play evidence.
import {performance} from 'node:perf_hooks';
import {writeFile} from 'node:fs/promises';
import {proofStart,playProofAction,stateFingerprint} from '../campaign-proof.js';
import {boardCounts,bestMove} from '../gameplay.js';
import {CAMPAIGN_ROUTES} from '../campaign-routes.js';

const levels=[1,4,7,22,35,49,70,98,126,154,182,200];
const baseline=process.argv.includes('--baseline');
const timings={opening:[],counts:[],hint:[],action:[]},slowActions=[],errors=[],heap=[];
let quests=0,actions=0;
function timed(kind,fn){const start=performance.now(),result=fn();timings[kind].push(performance.now()-start);return result;}
function summary(values){const sorted=[...values].sort((a,b)=>a-b),at=p=>Number(sorted[Math.min(sorted.length-1,Math.ceil(sorted.length*p)-1)]?.toFixed(2)||0);return {samples:sorted.length,medianMs:at(.5),p95Ms:at(.95),maxMs:at(1)};}
const started=performance.now();
// Repeat in a single process: later samples include a longer-lived engine heap.
for(let round=1;round<=2;round++){
  for(const layout of ['compact','classic'])for(const mode of ['gentle','family','challenge']){
    for(const level of levels){
      const id=`${layout}/${mode}/${level}`,route=CAMPAIGN_ROUTES[id];
      try{
        let game=timed('opening',()=>proofStart(level,mode,layout,route.seed));
        if(stateFingerprint(game)!==route.start)throw Error('Opening changed');
        for(const action of route.actions){
          timed('counts',()=>boardCounts(game));timed('hint',()=>bestMove(game));
          const result=timed('action',()=>playProofAction(game,action));game=result.game;actions++;
          const ms=timings.action.at(-1);if(ms>=50)slowActions.push({round,id,action,ms:Number(ms.toFixed(2)),waves:result.waves,vibes:result.vibes});
        }
        if(game.status!=='won'||stateFingerprint(game)!==route.finish)throw Error('Outcome changed');
        quests++;
      }catch(error){errors.push({round,id,error:error.message});}
    }
    if(global.gc)global.gc();
    heap.push({round,layout,mode,quests,heapUsedMiB:Number((process.memoryUsage().heapUsed/1048576).toFixed(2))});
    console.log(`Round ${round} ${layout}/${mode}: ${quests} quests, ${actions} actions`);
  }
}
const report={description:'Two passes through 72 representative recorded winning routes, including early, middle and final quests. Actual engine with counters and hints before every action. Timings are local Node CPU work, exclude animation waits and DOM rendering, and do not establish Android performance or human difficulty.',node:process.version,platform:process.platform,levels,quests,actions,elapsedMs:Math.round(performance.now()-started),timings:Object.fromEntries(Object.entries(timings).map(([key,values])=>[key,summary(values)])),gcAvailable:!!global.gc,heap,slowActions:slowActions.sort((a,b)=>b.ms-a.ms),errors};
const output=process.argv.find(arg=>arg.startsWith('--output='))?.slice(9);
if(output&&!/^[a-zA-Z0-9_-]+$/.test(output))throw Error('Output must be an audit basename');
const name=output?`${output}.json`:baseline?'session-performance-v25-baseline.json':'session-performance.json';
await writeFile(new URL(`../audits/${name}`,import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({quests,actions,timings:report.timings,errors}));
if(errors.length)process.exitCode=1;
