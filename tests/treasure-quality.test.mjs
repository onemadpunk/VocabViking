import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,treasureGuide,treasureImpact,bestMove,analyzeSwap,swapGame,applyClear,wordsFor,collapse} from '../gameplay.js';
import {letterClumps,variedLetter,createsNewClumps} from '../letter-quality.js';
import {seededRandom} from '../campaign.js';

test('all 1200 campaign openings avoid identical triples and square patches',()=>{
  for(const layout of ['classic','compact'])for(const mode of ['gentle','family','challenge'])for(let level=1;level<=200;level++)assert.deepEqual(letterClumps(newGame(level,mode,layout).board),[],`${layout} ${mode} ${level}`);
});
test('contextual filling keeps ordinary doubles but prevents triples and square patches',()=>{
  const board=Array(36).fill(null);board[0]='B';board[1]='O';board[2]='O';board[3]='K';
  assert.deepEqual(letterClumps(board),[]);
  for(let i=4;i<36;i++)board[i]=variedLetter(board,i,()=>0);
  assert.deepEqual(letterClumps(board),[]);assert.ok(new Set(board).size>5);
  for(let seed=0;seed<100;seed++){
    const g=newGame(10,'family',seed%2?'compact':'classic'),cleared=g.board.map((_,i)=>i).filter(i=>i%3===0),result=collapse(g.board,cleared,seededRandom(seed));
    const fresh=new Set(result.drops.filter(d=>d.isNew).map(d=>d.to));
    assert.ok(letterClumps(result.board).every(group=>group.every(i=>!fresh.has(i))));
    for(const drop of result.drops.filter(d=>!d.isNew))assert.equal(result.board[drop.to],g.board[drop.from]);
  }
});
function screenshot(){const g=newGame(10,'family','classic');g.board=['ROGBVTT','BDATYUF','RVAUAAA','AAQOGAO','LEPRDVM','EM#GPLN','YELAADJ','SAESNTE'].join('').split('');g.score=1040;g.moves=15;g.charge=3;g.stats.movesUsed=3;return g;}
test('the reported chest board has a visible two-cell route and a hint that really lowers it',()=>{
  const g=screenshot(),original=structuredClone(g);
  assert.deepEqual(treasureGuide(g),[{index:37,column:2,rowsLeft:2,route:[44,51],landing:51}]);
  const move=bestMove(g);assert.ok(move.treasure.rowsDropped>0);assert.deepEqual(treasureImpact(g,move),move.treasure);
  const result=applyClear(swapGame(g,move.a,move.b),move.matches,1,seededRandom(4),{deliberate:true,anchors:[move.b,move.a]});
  assert.equal(treasureGuide(result.game)[0].rowsLeft,1);assert.deepEqual(g,original);
});
test('SEAS clears below the reported chest and the next treasure hint can deliver it',()=>{
  let g=screenshot();const move=analyzeSwap(g.board,50,51,{},4);assert.ok(move.matches.some(m=>m.word==='SEAS'));
  g=swapGame(g,50,51);const first=applyClear(g,move.matches,1,seededRandom(1),{deliberate:true,anchors:[51,50]});g=first.game;
  assert.equal(treasureGuide(g)[0].rowsLeft,1);
  for(let chain=2;chain<9&&wordsFor(g).length;chain++)g=applyClear(g,wordsFor(g),chain,seededRandom(chain)).game;
  const next=bestMove(g);assert.equal(next.treasure.landed,1);
  g=applyClear(swapGame(g,next.a,next.b),next.matches,1,seededRandom(12),{deliberate:true,anchors:[next.b,next.a]}).game;assert.equal(g.progress.relics,1);assert.deepEqual(treasureGuide(g),[]);
});
test('compact treasure routes use six columns and detect new clumps without rejecting existing ones',()=>{
  const g=newGame(10,'family','compact');assert.deepEqual(treasureGuide(g)[0].route,[26,32]);
  const board=Array(36).fill(null);board[0]=board[1]=board[2]='A';assert.equal(createsNewClumps(board,[...board]),false);
  const changed=[...board];changed[6]=changed[7]='A';assert.equal(createsNewClumps(board,changed),true);
});
