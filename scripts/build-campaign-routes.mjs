import {writeFile} from 'node:fs/promises';
import {bestMove,gridFor,goalComplete} from '../gameplay.js';
import {proofStart,playProofAction,stateFingerprint,verifyRoute} from '../campaign-proof.js';
import {CAMPAIGN_ROUTES} from '../campaign-routes.js';
const routes={},failures=[],maxAttempts=Number(process.env.ROUTE_ATTEMPTS||80);
function hammerTarget(g){const {columns,cells}=gridFor(g);let best=0,high=-1;for(let target=0;target<cells;target++){let value=0;for(let i=0;i<cells;i++)if(Math.floor(i/columns)===Math.floor(target/columns)||i%columns===target%columns){value+=(g.ice[i]?3:0)+(g.runes[i]?8:0)+(g.region?.marks[i]?12:0)+(g.specials[i]?2:0);if(g.board[i]==='#'&&i%columns===target%columns)value+=100;}if(value>high){high=value;best=target;}}return best;}
async function build(layout,mode){for(let level=1;level<=200;level++){
  let route;
  if(process.argv.includes('--changed-only')){
    const old=CAMPAIGN_ROUTES[`${layout}/${mode}/${level}`];
    try{verifyRoute(level,mode,layout,old);route=old;}catch{}
  }
  for(let attempt=0;attempt<maxAttempts&&!route;attempt++){
    let g=proofStart(level,mode,layout);const seed=(g.campaignRandom.seed+Math.imul(attempt,104729))>>>0;g=proofStart(level,mode,layout,seed);
    const start=stateFingerprint(g),actions=[];let stale=0,lastLong=0,vibes=0;
    try{
      for(let step=0;step<100&&g.status==='playing';step++){
        let action;
        if(g.objectives.some(o=>o.kind==='long')){stale=g.progress.long===lastLong?stale+1:0;lastLong=g.progress.long;}
        if(stale>=3&&g.shuffles>0){action=[2];stale=0;}
        else if(g.charge>=5)action=[1,hammerTarget(g)];
        else{const move=bestMove(g);if(!move)break;action=[0,move.a,move.b];}
        const result=playProofAction(g,action);g=result.game;vibes+=result.vibes;actions.push(action);
      }
      if(goalComplete(g))route={seed,start,finish:stateFingerprint(g),actions,movesUsed:actions.filter(a=>a[0]===0).length,movesRemaining:g.moves,vibes};
    }catch(error){if(attempt===maxAttempts-1)console.log(`Error ${layout}/${mode}/${level}: ${error.message}`);}
  }
  if(!route){failures.push(`${layout}/${mode}/${level}`);console.log(`NO WINNING ROUTE ${failures.at(-1)}`);}else routes[`${layout}/${mode}/${level}`]=route;
  if(level%10===0)console.log(`${layout} ${mode}: ${level}/200, ${Object.keys(routes).length} verified candidates, ${failures.length} failures`);
}
}
const layout=process.argv[2],mode=process.argv[3];
if(!['classic','compact'].includes(layout)||!['gentle','family','challenge'].includes(mode))throw Error('Specify board size and mode');
await build(layout,mode);
await writeFile(new URL('../audits/routes-'+layout+'-'+mode+'.json',import.meta.url),JSON.stringify({routes,failures}));
if(failures.length)process.exitCode=1;
