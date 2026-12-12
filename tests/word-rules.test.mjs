import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,minimumWordLength,wordsFor,findMove,findMoves,bestMove,applyClear,upgradeGame,familiarMoves,CELLS} from '../gameplay.js';

test('Little Explorers accepts 3+ letters and other modes require 4+',()=>{
  for(const mode of ['gentle','family','challenge']){
    const game=newGame(1,mode);game.board=Array(CELLS).fill('Q');
    [...'CAT'].forEach((letter,i)=>game.board[i]=letter);[...'STAR'].forEach((letter,i)=>game.board[7+i]=letter);
    assert.equal(minimumWordLength(game),mode==='gentle'?3:4);
    assert.deepEqual(wordsFor(game).map(match=>match.word),mode==='gentle'?['CAT','STAR']:['STAR']);
  }
});

test('three-letter-only swaps are excluded from standard hints and move detection',()=>{
  const board=Array(CELLS).fill('Q');board[0]='C';board[1]='A';board[2]='X';board[9]='T';
  assert.ok(findMove(board,3));assert.equal(findMove(board,4),null);
  const game=newGame(1);game.board=board;assert.equal(bestMove(game),null);
  game.mode='gentle';assert.ok(bestMove(game));
});

test('three-letter words cannot score, charge powers or clear objectives in either standard wave',()=>{
  for(const mode of ['gentle','family','challenge'])for(const chain of [1,2]){
    const game=newGame(2,mode);game.ice.fill(0);game.runes.fill(false);game.ice[1]=1;game.runes[1]=true;game.objectives=[{kind:'ice',goal:1}];
    const result=applyClear(game,[{word:'CAT',indices:[0,1,2],direction:'across'}],chain,()=>.2,{deliberate:chain===1});
    if(mode==='gentle'){assert.ok(result.points>0);assert.equal(result.game.charge,chain===1?1:0);assert.equal(result.game.progress.ice,1);assert.equal(result.game.progress.runes,1);}
    else{assert.equal(result.points,0);assert.equal(result.game.charge,0);assert.equal(result.game.progress.ice,0);assert.equal(result.game.progress.runes,0);assert.equal(result.game.found.length,0);assert.deepEqual(result.removed,[]);}
  }
});

test('a legacy board with only short swaps is repaired without spending moves or progress',()=>{
  const game=newGame(4);game.board=Array(CELLS).fill('Q');game.board[0]='C';game.board[1]='A';game.board[2]='X';game.board[9]='T';game.board[30]='#';game.score=430;game.moves=9;game.progress.relics=1;game.objectives=[{kind:'relics',goal:2}];game.ice[12]=2;
  const updated=upgradeGame(game);
  assert.equal(updated.score,430);assert.equal(updated.moves,9);assert.deepEqual(updated.progress,game.progress);assert.deepEqual(updated.ice,game.ice);
  assert.equal(updated.board.filter(letter=>letter==='#').length,1);assert.equal(wordsFor(updated).length,0);assert.ok(findMoves(updated.board,3,updated.specials,4).length>=3);
  game.mode='gentle';const gentle=upgradeGame(game);assert.equal(gentle.score,430);assert.equal(gentle.moves,9);assert.deepEqual(gentle.progress,game.progress);
  // CAT elsewhere is insufficient: this treasure quest also needs a way to lower its chest.
  assert.ok(findMoves(gentle.board,1,gentle.specials,3).length);
});
