import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {once} from 'node:events';
import {createEngineClient} from '../engine-client.js';
import {runEngineTask} from '../engine-task.js';
import {newGame,bestMove,swapGame,applyClear,refreshBoard} from '../gameplay.js';
import {newExpedition,runRandom} from '../expedition.js';
import {proofStart,playProofAction} from '../campaign-proof.js';
import {CAMPAIGN_ROUTES} from '../campaign-routes.js';
import {comboEffect} from '../achievements.js';

function clearTask(game){const move=bestMove(game);return {kind:'clear',game:swapGame(game,move.a,move.b),matches:move.matches,chain:1,options:{...comboEffect(game,move.a,move.b),deliberate:true,anchors:[move.b,move.a]}};}
function expected(task){const game=structuredClone(task.game);return task.kind==='clear'?applyClear(game,task.matches,task.chain,runRandom(game),task.options):refreshBoard(game,runRandom(game));}
class FakeWorker extends EventTarget{
  sent=[];terminated=false;
  postMessage(data){this.sent.push(data);}
  terminate(){this.terminated=true;}
  answer(id,result){this.dispatchEvent(new MessageEvent('message',{data:{id,result}}));}
}

test('background tasks preserve exact campaign, daily and legacy RNG outcomes without touching inputs',()=>{
  for(const layout of ['classic','compact'])for(const mode of ['gentle','family','challenge']){
    for(const game of [...[1,4,6,8,15,22,29,36].map(level=>newGame(level,mode,layout)),newExpedition('2026-12-13',mode,layout)]){
      const task=clearTask(game),before=structuredClone(task);assert.deepEqual(runEngineTask(task),expected(task));assert.deepEqual(task,before);
      const cascade={...task,chain:2,options:{}};assert.deepEqual(runEngineTask(cascade),expected(cascade));
    }
  }
  const legacy=newGame(4);delete legacy.campaignRandom;
  const task={kind:'refresh',game:legacy},before=structuredClone(task);assert.deepEqual(runEngineTask(task),expected(task));assert.deepEqual(task,before);
});

test('worker results match requests by id and snapshot callers before they can change',async()=>{
  const worker=new FakeWorker(),client=createEngineClient({createWorker:()=>worker}),game=newGame(1),before=structuredClone(game);
  const a=client.run('refresh',game),b=client.run('refresh',game);game.board.fill('Z');
  assert.deepEqual(worker.sent[0].task.game,before);
  worker.answer(worker.sent[1].id,'second');worker.answer(worker.sent[0].id,'first');assert.deepEqual(await Promise.all([a,b]),['first','second']);
  worker.answer(worker.sent[0].id,'stale');assert.equal(client.mode,'background');
});

test('unavailable workers yield once and run the same safe local task',async()=>{
  let yielded=0;const client=createEngineClient({createWorker:()=>{throw Error('Unavailable');},nextTurn:async()=>{yielded++;}}),task=clearTask(newGame(1));
  assert.deepEqual(await client.run(task.kind,task.game,task),expected(task));assert.equal(yielded,1);assert.equal(client.mode,'local');
});

test('worker failure retries every pending snapshot exactly once and ignores late replies',async()=>{
  const worker=new FakeWorker(),client=createEngineClient({createWorker:()=>worker,nextTurn:async()=>{}}),task=clearTask(newGame(4));
  const a=client.run(task.kind,task.game,task),b=client.run(task.kind,task.game,task);
  worker.dispatchEvent(new Event('error',{cancelable:true}));worker.answer(worker.sent[0].id,{game:'late'});
  assert.deepEqual(await a,expected(task));assert.deepEqual(await b,expected(task));assert.equal(worker.terminated,true);assert.equal(client.mode,'local');
});

test('a stalled worker times out safely; computation errors reject instead of hanging',async()=>{
  const worker=new FakeWorker(),client=createEngineClient({createWorker:()=>worker,timeoutMs:10,nextTurn:async()=>{}}),task=clearTask(newGame(1));
  assert.deepEqual(await client.run(task.kind,task.game,task),expected(task));assert.equal(worker.terminated,true);
  await assert.rejects(client.run('unknown',task.game),/Unknown puzzle task/);
});

test('the real module worker returns a slow late-game clear while the main event loop keeps ticking',async()=>{
  let game=proofStart(200,'family','classic');for(const action of CAMPAIGN_ROUTES['classic/family/200'].actions.slice(0,3))game=playProofAction(game,action).game;
  if(game.smashes>0)game.smashes--;else game.charge=0;
  const index=54,columns=7,forced=game.board.flatMap((_,i)=>Math.floor(i/columns)===Math.floor(index/columns)||i%columns===index%columns?[i]:[]);
  const task={kind:'clear',game,matches:[],chain:1,options:{forced,bonus:400,createSpecials:false}},worker=new Worker(new URL('./engine-worker-node.mjs',import.meta.url));
  let ticks=0;const timer=setInterval(()=>ticks++,5);
  try{const reply=once(worker,'message');worker.postMessage({id:31,task});const [answer]=await reply;assert.equal(answer.id,31);assert.deepEqual(answer.result,expected(task));assert.ok(ticks>0);}
  finally{clearInterval(timer);await worker.terminate();}
});
