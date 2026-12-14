import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeSwap,boardCounts,newGame,CELLS,findMoves} from '../gameplay.js';

const blank=()=>Array(CELLS).fill('Q');
test('swap validation respects mode length and leaves the board and powers untouched',()=>{
  const game=newGame(1);game.board=blank();Object.assign(game.board,{0:'C',1:'A',2:'X',9:'T'});
  const before=structuredClone(game);
  assert.equal(analyzeSwap(game.board,2,9,game.specials,4),null);
  assert.equal(analyzeSwap(game.board,2,9,game.specials,3).matches[0].word,'CAT');
  assert.deepEqual(game,before);
});
test('self swaps, row wraps, treasure, equal letters and unrelated existing words cannot authorize a swap',()=>{
  const board=blank();[...'STAR'].forEach((l,i)=>board[i]=l);board[20]='A';board[21]='B';board[28]='#';
  for(const [a,b] of [[0,0],[6,7],[-1,0],[55,56],[21,28],[35,36],[20,27]])assert.equal(analyzeSwap(board,a,b,{},4),null);
});
test('paired power runes authorize a wordless swap including equal letters; one power does not',()=>{
  const game=newGame(1);game.board=blank();game.specials={16:'row',17:'blast'};
  assert.equal(analyzeSwap(game.board,16,17,game.specials,4).combo,true);
  assert.equal(analyzeSwap(game.board,16,23,game.specials,4),null);
  assert.deepEqual(boardCounts(game),{words:0,totalSwaps:1,wordSwaps:0,multiWordSwaps:0,powerComboSwaps:1,familiarSwaps:0});
});
test('counters count unique pairs, multi-word swaps once, and words on the current board',()=>{
  const game=newGame(1);game.board=blank();
  // One vertical swap completes STAR and EXAM on separate rows.
  Object.assign(game.board,{0:'S',1:'X',2:'A',3:'R',7:'E',8:'T',9:'A',10:'M'});
  const move=analyzeSwap(game.board,1,8,{},4);
  assert.deepEqual(move.matches.map(m=>m.word).sort(),['EXAM','STAR']);
  assert.deepEqual(findMoves(game.board,Infinity,{},4).map(m=>[m.a,m.b]),[[1,8],[7,8]]);
  assert.deepEqual(boardCounts(game),{words:0,totalSwaps:2,wordSwaps:2,multiWordSwaps:1,powerComboSwaps:0,familiarSwaps:2});
  game.specials={1:'row',8:'blast'};
  assert.deepEqual(boardCounts(game),{words:0,totalSwaps:2,wordSwaps:2,multiWordSwaps:1,powerComboSwaps:1,familiarSwaps:2});
  [game.board[1],game.board[8]]=[game.board[8],game.board[1]];
  assert.equal(boardCounts(game).words,2);
});
