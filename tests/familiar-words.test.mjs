import test from 'node:test';
import assert from 'node:assert/strict';
import {WORDS,FAMILIAR_WORDS} from '../words.js';
import {newGame,wordsFor,familiarMoves,smartRefill,needsVikingVibes,ensureFamiliarBoard,bestMove,applyClear,swapGame,minimumWordLength,boardCounts,CELLS} from '../gameplay.js';
import {seededRandom} from '../campaign.js';
import {newExpedition,runRandom} from '../expedition.js';

test('familiar vocabulary is a reviewed subset; uncommon words remain accepted and score',()=>{
  assert.ok(FAMILIAR_WORDS.size>700);
  for(const word of ['HOME','WATER','MOTHER','CHILDREN','BOOKS','PLAYED','BREAD'])assert.ok(FAMILIAR_WORDS.has(word),word);
  for(const word of FAMILIAR_WORDS)assert.ok(WORDS.has(word));
  assert.ok(WORDS.has('EXULT'));assert.equal(FAMILIAR_WORDS.has('EXULT'),false);
  const game=newGame(1);game.board=Array(CELLS).fill('Q');[...'EXULT'].forEach((l,i)=>game.board[i]=l);
  const result=applyClear(game,[{word:'EXULT',indices:[0,1,2,3,4],direction:'across'}],1,seededRandom(12),{deliberate:true});
  assert.ok(result.points>0);assert.ok(result.game.found.includes('EXULT'));assert.equal(result.game.stats.deliberateWords,1);
});

test('every one of the 600 campaign openings has three familiar swaps and a familiar hint',()=>{
  for(const mode of ['gentle','family','challenge'])for(let level=1;level<=200;level++){
    const game=newGame(level,mode),moves=familiarMoves(game,3),hint=bestMove(game);
    assert.equal(moves.length,3,`${mode} ${level}`);
    assert.ok(hint.combo&&game.objectives.some(g=>g.kind==='combos')||FAMILIAR_WORDS.has(hint.matches[0]?.word),`hint ${mode} ${level}`);
  }
});

test('smart refills restore choices by changing new tiles only, keeping survivors and powers',()=>{
  const game=newGame(4);game.board=Array(CELLS).fill('Q');game.specials={48:'blast'};game.board[37]='#';
  const drops=Array.from({length:14},(_,to)=>({to,isNew:true})),before=structuredClone(game);
  const supplied=smartRefill(game,drops,seededRandom(51));
  assert.ok(familiarMoves(supplied,2).length>=2);assert.equal(wordsFor(supplied).length,0);
  for(let i=14;i<CELLS;i++)assert.equal(supplied.board[i],before.board[i],`survivor ${i}`);
  assert.deepEqual({...supplied,board:[]},{...before,board:[]});assert.deepEqual(game,before);
});

test('normal refills retain sufficient familiar choices and leave real automatic words to cascade',()=>{
  const game=newGame(1);assert.equal(smartRefill(game,[],seededRandom(2)),game);
  const forming={...game,board:[...game.board]};[...'WORD'].forEach((l,i)=>forming.board[i]=l);
  assert.equal(smartRefill(forming,[{to:0,isNew:true}],seededRandom(3)),forming);
});

test('the cascade safety limit quiets incoming tiles without replacing survivors',()=>{
  const game=newGame(4);game.board=Array(CELLS).fill('Q');[...'WORD'].forEach((l,i)=>game.board[i]=l);
  const drops=Array.from({length:14},(_,to)=>({to,isNew:true})),before=structuredClone(game);
  const next=smartRefill(game,drops,seededRandom(8),{finishCascade:true});
  assert.equal(wordsFor(next).length,0);assert.ok(familiarMoves(next,2).length>=2);
  assert.deepEqual(next.board.slice(14),before.board.slice(14));assert.deepEqual(game,before);
});

test('the fallback is needed even with obscure or power-only legal swaps, and costs no progress',()=>{
  const game=newGame(4);game.board=Array(CELLS).fill('Q');Object.assign(game.board,{0:'E',1:'X',2:'U',3:'L',4:'Q',11:'T',37:'#'});game.specials={48:'row',49:'blast'};
  game.score=150;game.moves=9;game.charge=3;game.progress.ice=2;
  assert.equal(boardCounts(game).familiarSwaps,0);assert.equal(needsVikingVibes(game),true);
  const before=structuredClone(game),next=ensureFamiliarBoard(game,seededRandom(14));
  assert.ok(familiarMoves(next,3).length>=3);assert.equal(wordsFor(next).length,0);
  assert.equal(next.board[37],'#');assert.deepEqual({...next,board:[]},{...before,board:[]});assert.deepEqual(game,before);
  assert.equal(needsVikingVibes({...game,moves:0}),false);
});

test('daily familiar refills and fallback remain deterministic across reload',()=>{
  for(const mode of ['gentle','family','challenge']){
    let a=newExpedition('2026-12-12',mode),b=structuredClone(a);
    for(let turn=0;turn<5;turn++){
      for(const which of ['a','b']){
        let game=which==='a'?a:b;const move=bestMove(game);if(!move)continue;
        game=swapGame(game,move.a,move.b);game.moves--;
        let matches=move.matches,chain=1;
        while(matches.length&&chain<=8){game=applyClear(game,matches,chain,runRandom(game),chain===1?{deliberate:true}:{}).game;matches=wordsFor(game);chain++;}
        game=ensureFamiliarBoard(game,runRandom(game));if(which==='a')a=game;else b=game;
      }
      assert.deepEqual(a,b);if(a.objectives.every(goal=>goal.kind==='score'?a.score>=goal.goal:a.progress[goal.kind]>=goal.goal))break;assert.ok(familiarMoves(a,1).length>=1);
      b=structuredClone(b);
    }
  }
});
