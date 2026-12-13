import test from 'node:test';
import assert from 'node:assert/strict';
import {swipeTarget,swapDirection} from '../swap-input.js';
import {newGame,analyzeSwap,swap,applyClear,swapGame} from '../gameplay.js';
import {seededRandom} from '../campaign.js';

test('hint arrows follow the actual neighbouring swap in either layout, without row wrapping',()=>{
  for(const [layout,columns,cells] of [['compact',6,36],['classic',7,56]]){
    assert.deepEqual(swapDirection(1,1+columns,layout),{word:'below',arrow:'↓'});
    assert.deepEqual(swapDirection(1+columns,1,layout),{word:'above',arrow:'↑'});
    assert.deepEqual(swapDirection(1,2,layout),{word:'right',arrow:'→'});
    assert.deepEqual(swapDirection(2,1,layout),{word:'left',arrow:'←'});
    for(const [a,b] of [[columns-1,columns],[1,1],[1,2+columns],[-1,0],[cells-1,cells],[NaN,1]])assert.equal(swapDirection(a,b,layout),null);
  }
});

test('a short or overshooting horizontal swipe always chooses the nearest neighbour',()=>{
  for(const distance of [13,38,80,170])assert.equal(swipeTarget(1,distance,2,'compact'),2);
  for(const distance of [-13,-38,-80,-170])assert.equal(swipeTarget(2,distance,2,'compact'),1);
});
test('vertical swipes respect both board sizes, edges and diagonal ambiguity',()=>{
  for(const [layout,columns,last] of [['compact',6,35],['classic',7,55]]){
    assert.equal(swipeTarget(1,1,100,layout),1+columns);
    assert.equal(swipeTarget(1+columns,2,-100,layout),1);
    assert.equal(swipeTarget(0,-40,0,layout),null);assert.equal(swipeTarget(columns-1,40,0,layout),null);
    assert.equal(swipeTarget(1,0,-40,layout),null);assert.equal(swipeTarget(last,0,40,layout),null);
    assert.equal(swipeTarget(1,35,34,layout),null);
  }
});
test('tap jitter stays on the original letter and malformed coordinates cannot move a stone',()=>{
  assert.equal(swipeTarget(10,4,-3,'compact'),10);
  assert.equal(swipeTarget(10,11,0,'compact',14),10);
  for(const [index,x,y] of [[-1,20,0],[36,20,0],[1,NaN,0],[1,0,Infinity]])assert.equal(swipeTarget(index,x,y,'compact'),null);
});
test('RVIERS becomes RIVERS through the actual swipe target and only a committed move clears letters',()=>{
  for(const layout of ['compact','classic']){
    const g=newGame(1,'family',layout);g.board.splice(0,6,...'RVIERS');const before=structuredClone(g);
    const b=swipeTarget(1,100,0,g),move=analyzeSwap(g.board,1,b,{},4);assert.equal(b,2);
    assert.ok(move.matches.some(m=>m.word==='RIVERS'));assert.equal(swap(g.board,1,b).slice(0,6).join(''),'RIVERS');assert.deepEqual(g,before);
    const result=applyClear(swapGame(g,1,b),move.matches,1,seededRandom(1),{deliberate:true,anchors:[b,1]});assert.ok(result.game.found.includes('RIVERS'));assert.ok(result.points>0);assert.deepEqual(g,before);
  }
});
