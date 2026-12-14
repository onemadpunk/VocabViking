import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,questMoves,treasureImpact,needsVikingVibes,ensureFamiliarBoard,familiarMoves,canMakeQuestProgress,bestMove,goalComplete,validSave,applyClear,swapGame} from '../gameplay.js';
import {seededRandom} from '../campaign.js';
import {runRandom} from '../expedition.js';
import {proofStart,playProofAction,stateFingerprint,verifyRoute} from '../campaign-proof.js';

test('every version of the first treasure quest offers a familiar swap that actually lowers the chest',()=>{
  for(const layout of ['classic','compact'])for(const mode of ['gentle','family','challenge']){
    const g=newGame(10,mode,layout);assert.ok(questMoves(g).some(m=>treasureImpact(g,m).rowsDropped>0),`${layout}/${mode}`);
  }
});
function stranded(){const g=newGame(10);g.board.fill('Q');Object.assign(g.board,{0:'W',1:'O',2:'R',3:'X',10:'D',37:'#'});g.specials={};g.score=430;g.moves=9;return g;}
test('a word elsewhere cannot disguise a stranded chest; free recovery preserves earned progress',()=>{
  const g=stranded(),before=structuredClone(g);assert.ok(familiarMoves(g).length>0);assert.equal(questMoves(g).length,0);assert.equal(needsVikingVibes(g),true);
  const repaired=ensureFamiliarBoard(g,seededRandom(8));assert.ok(questMoves(repaired).some(m=>treasureImpact(repaired,m).rowsDropped>0));
  assert.deepEqual({...repaired,board:[]},{...before,board:[]});assert.deepEqual(g,before);assert.equal(repaired.board[37],'#');
});
test('an earned smash is already a way forward and avoids an unnecessary earthquake',()=>{
  const g=stranded();g.charge=5;assert.equal(canMakeQuestProgress(g),true);assert.equal(needsVikingVibes(g),false);
});
test('recovery targets the required long word rather than another irrelevant short word',()=>{
  const g=stranded();g.board[37]='Q';g.objectives=[{kind:'long',goal:1,minLength:6}];
  assert.equal(questMoves(g).length,0);const repaired=ensureFamiliarBoard(g,seededRandom(12)),move=bestMove(repaired);
  assert.ok(move.matches.some(m=>m.word.length>=6));const result=applyClear(swapGame(repaired,move.a,move.b),move.matches,1,seededRandom(3),{deliberate:true,anchors:[move.b,move.a]});assert.equal(result.game.progress.long,1);
});
test('campaign refills remain identical after serialization and malformed random states are rejected',()=>{
  const a=newGame(10),b=JSON.parse(JSON.stringify(a)),ma=bestMove(a),mb=bestMove(b);
  const x=applyClear(swapGame(a,ma.a,ma.b),ma.matches,1,runRandom(a),{deliberate:true,anchors:[ma.b,ma.a]}).game;
  const y=applyClear(swapGame(b,mb.a,mb.b),mb.matches,1,runRandom(b),{deliberate:true,anchors:[mb.b,mb.a]}).game;assert.deepEqual(JSON.parse(JSON.stringify(x)),y);
  const loaded=JSON.parse(JSON.stringify(x));assert.equal(runRandom(x)(),runRandom(loaded)());loaded.campaignRandom.rngState=-1;assert.equal(validSave(loaded),false);
});
test('route replay proves a real win, requires earned powers and rejects altered routes',()=>{
  let g=proofStart(1,'family','compact'),route={seed:g.campaignRandom.seed,start:stateFingerprint(g),actions:[]};
  assert.throws(()=>playProofAction(g,[1,0]),/not earned/);assert.throws(()=>playProofAction(g,[0,0,35]),/Illegal swap/);
  for(let step=0;step<6&&!goalComplete(g);step++){const m=bestMove(g),action=[0,m.a,m.b];route.actions.push(action);g=playProofAction(g,action).game;}
  route.finish=stateFingerprint(g);assert.ok(goalComplete(g));assert.equal(verifyRoute(1,'family','compact',route).game.status,'won');
  assert.throws(()=>verifyRoute(1,'family','compact',{...route,seed:route.seed+1}),/changed/);assert.throws(()=>verifyRoute(1,'family','compact',{...route,actions:[[0,0,35]]}),/Illegal swap/);
});
