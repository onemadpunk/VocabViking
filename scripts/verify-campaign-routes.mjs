import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {writeFile} from 'node:fs/promises';
import {CAMPAIGN_ROUTES} from '../campaign-routes.js';
import {verifyRoute} from '../campaign-proof.js';
function verify(layout,mode){
  const errors=[],row={verified:0,total:200,swaps:0,vibes:0};
  for(let level=1;level<=200;level++){
    try{const r=verifyRoute(level,mode,layout,CAMPAIGN_ROUTES[`${layout}/${mode}/${level}`]);row.verified++;row.swaps+=r.game.stats.movesUsed;row.vibes+=r.vibes;}catch(error){errors.push({layout,mode,level,error:error.message});}
    if(level%25===0)parentPort?.postMessage({progress:`${layout} ${mode}: replayed ${level}/200`});
  }
  return {layout,mode,row,errors};
}
if(!isMainThread)parentPort.postMessage(verify(workerData.layout,workerData.mode));
else{
  const errors=[],summary={},jobs=['classic','compact'].flatMap(layout=>['gentle','family','challenge'].map(mode=>({layout,mode})));let verified=0;
  for(let start=0;start<jobs.length;start+=3)await Promise.all(jobs.slice(start,start+3).map(job=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:job});
    w.on('message',r=>{if(r.progress){console.log(r.progress);return;}summary[`${r.layout}/${r.mode}`]=r.row;verified+=r.row.verified;errors.push(...r.errors);console.log(`${r.layout} ${r.mode}: ${r.row.verified}/200 winning routes replayed`);});
    w.on('error',reject);w.on('exit',code=>code?reject(Error('Replay worker failed: '+code)):resolve());
  })));
  await writeFile(new URL('../audits/campaign-winning-routes.json',import.meta.url),JSON.stringify({verified,total:1200,summary,errors,note:'Existence of a legal winning route from each shipped campaign opening, using the actual persisted refill sequence and available/earned boosters. Other choices can still run out of moves. Android hardware and human difficulty are not established by this replay.'},null,2)+'\n');
  if(errors.length){console.error(errors.slice(0,10));process.exitCode=1;}else console.log('All 1200 campaign configurations have replay-verified winning routes.');
}
