import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,analyzeSwap,swapGame,applyClear,minimumWordLength,findMoves,boardCounts} from '../gameplay.js';
import {WORDS,FAMILIAR_WORDS} from '../words.js';
import {GUIDE_WORDS} from '../familiar-words.js';
import {scoutOptions,scoutPreview} from '../move-guidance.js';

test('Scout suggests familiar words while the accepted dictionary still permits an uncommon GEED swap',()=>{
  const game=newGame(1,'family','compact');game.board='WEORDNTWBGCDHEMEHOQOCEKBSAFLDCJHINUY'.split('');const before=structuredClone(game);
  assert.ok(WORDS.has('GEED'));assert.ok(analyzeSwap(game.board,27,28,game.specials,4).matches.some(m=>m.word==='GEED'));
  assert.equal(scoutOptions(game,27).some(o=>o.index===28),false);
  const options=scoutOptions(game,13);
  assert.ok(options.some(o=>o.index===19&&o.words.includes('HOME')));
  assert.ok(options.some(o=>o.index===12&&o.words.includes('WHOA')));
  assert.deepEqual(game,before);
});

test('a single familiar option previews the exact word, letters and direction before committing',()=>{
  const game=newGame(1,'family','compact');game.board.fill('Q');game.specials={};Object.assign(game.board,{12:'H',13:'E',14:'M',15:'E',19:'O'});
  assert.deepEqual(scoutPreview(game,13),{title:'HOME',detail:'Swap E with O below',benefit:'Tap the glowing neighbour to make it'});
});

test('the familiar counter, Scout and refills share one reviewed everyday word set',()=>{
  assert.equal(GUIDE_WORDS,FAMILIAR_WORDS);
  for(const word of ['SAFE','CONE','LEGS','WHOA'])assert.ok(GUIDE_WORDS.has(word));
  assert.equal(GUIDE_WORDS.has('GEED'),false);assert.ok([...GUIDE_WORDS].every(w=>WORDS.has(w)));assert.ok([...FAMILIAR_WORDS].every(w=>GUIDE_WORDS.has(w)));
  const game=newGame(1,'family','compact'),expected=findMoves(game.board,Infinity,game.specials,4).filter(m=>m.matches.some(w=>GUIDE_WORDS.has(w.word))).length;
  assert.equal(boardCounts(game).familiarSwaps,expected);assert.ok(expected>=3);
});

test('Scout uses each mode’s word length and rejects treasure, row wrapping and invalid selections',()=>{
  const game=newGame(1,'gentle','compact');game.board.fill('Q');Object.assign(game.board,{0:'C',1:'A',2:'X',8:'T'});game.specials={};
  assert.ok(scoutOptions(game,2).some(o=>o.index===8&&o.words.includes('CAT')));
  game.mode='family';assert.equal(scoutOptions(game,2).length,0);
  for(const index of [-1,36,1.5,NaN])assert.deepEqual(scoutOptions(game,index),[]);
  game.board[2]='#';assert.deepEqual(scoutOptions(game,2),[]);assert.equal(scoutOptions(game,5).some(o=>o.index===6),false);
});

test('a wordless power combination remains visible, including equal-letter runes',()=>{
  const game=newGame(6,'family','compact');game.board.fill('Q');game.specials={1:'row',2:'column'};
  const options=scoutOptions(game,1);assert.equal(options.length,1);
  assert.equal(options[0].index,2);assert.equal(options[0].combo,true);assert.equal(options[0].power,true);
  assert.deepEqual(options[0].words,[]);assert.equal(scoutPreview(game,1).title,'CROSS OF THUNDER');assert.equal(scoutPreview(game,1).benefit,'Clears a row AND column');
});

test('a previewed power is really forged by the legal swap, with the selected direction',()=>{
  const game=newGame(17,'family','compact');game.board.fill('Q');game.board.splice(18,5,...'TSONE');game.forgeDirection='column';
  const option=scoutOptions(game,18).find(o=>o.index===19);assert.equal(option.powerKind,'line');assert.equal(option.label,'COLUMN');
  const move=analyzeSwap(game.board,18,19,game.specials,4),next=applyClear(swapGame(game,18,19),move.matches,1,()=>.5,{deliberate:true,anchors:[19,18],skipRefill:true});
  assert.ok(next.created.some(power=>power.type==='column'));
});

test('Scout marks an existing rune that will fire after moving with its letter',()=>{
  const game=newGame(1,'family','compact');game.board.fill('Q');Object.assign(game.board,{0:'W',1:'O',2:'R',3:'X',9:'D'});game.specials={9:'row'};
  const option=scoutOptions(game,3).find(o=>o.index===9);assert.equal(option.power,true);assert.equal(option.label,'FIRE');assert.deepEqual(option.triggers,['row']);
  assert.equal(scoutPreview(game,3).benefit,'Fires a row rune');
  const move=analyzeSwap(game.board,3,9,game.specials,4),result=applyClear(swapGame(game,3,9),move.matches,1,()=>.5,{deliberate:true,anchors:[9,3],skipRefill:true});
  assert.ok(result.triggered.includes(3));
});

test('early-level suggestions name actual post-swap words and touching targets in both layouts and every mode',()=>{
  for(const layout of ['classic','compact'])for(const mode of ['gentle','family','challenge'])for(let level=1;level<=10;level++){
    const game=newGame(level,mode,layout),before=JSON.stringify(game);
    for(let index=0;index<game.board.length;index+=5)for(const option of scoutOptions(game,index)){
      const move=analyzeSwap(game.board,index,option.index,game.specials,minimumWordLength(game));assert.ok(move);
      assert.ok(option.combo||option.words.length>0);assert.ok(option.words.every(w=>GUIDE_WORDS.has(w)));
      assert.deepEqual(new Set(option.allWords),new Set(move.matches.map(m=>m.word)));
      const board=swapGame(game,index,option.index).board;
      for(const match of move.matches)assert.equal(match.indices.map(i=>board[i]).join(''),match.word);
    }
    assert.equal(JSON.stringify(game),before);
  }
});
