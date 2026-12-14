import test from 'node:test';
import assert from 'node:assert/strict';
import {wordWave,raidSummary,revealTiming,revealGroups,matchLocation,hintDescription,directWordFirst} from '../word-feedback.js';
import {scoreMatches} from '../swap-engine.js';
import {newGame,bestMove,swapGame,analyzeSwap} from '../gameplay.js';

test('flow gives the deliberate word a readable beat and keeps cascades short; Reader is optional',()=>{
  assert.equal(revealTiming().word,650);
  assert.ok(revealTiming('read',2).word>=900);
  assert.ok(revealTiming('quick').word>=600);
  assert.ok(revealTiming('quick',2).word<350);
  assert.ok(revealTiming('quick').word+revealTiming('quick').break+revealTiming('quick').fall<1100);
  assert.ok(revealTiming('read').word>revealTiming('quick').word);
});

test('the word using both swapped letters is read before crossing words without dropping other matches',()=>{
  const matches=[{word:'HOME',indices:[0,1,2,3],direction:'across'},{word:'RIVERS',indices:[1,7,13,19,25,31],direction:'down'}];
  const ordered=directWordFirst(matches,7,13);
  assert.deepEqual(ordered.map(m=>m.word),['RIVERS','HOME']);assert.equal(matches[0].word,'HOME');
  assert.equal(wordWave(ordered,1,scoreMatches(ordered)).words.length,2);
});

test('a crossing-word wave keeps one Flow pause without losing any word; Reader can inspect them individually',()=>{
  const words=['RIVERS','RIVER','RIVE','RISE'].map(word=>({word,indices:[]}));
  assert.equal(revealGroups(words).length,1);assert.deepEqual(revealGroups(words)[0],words);
  assert.equal(revealGroups(words,'read').length,4);assert.deepEqual(revealGroups(words,'read').flat(),words);
  assert.deepEqual(revealGroups([]),[]);assert.equal(words.length,4);
});
test('hint preview names the actual post-swap words and their board locations in every mode',()=>{
  for(const mode of ['gentle','family','challenge']){
    const game=newGame(1,mode),move=bestMove(game),next=swapGame(game,move.a,move.b),preview=hintDescription(move,game.board);
    for(const match of move.matches){
      assert.equal(match.indices.map(i=>next.board[i]).join(''),match.word);
      assert.ok(preview.title.includes(match.word));assert.ok(preview.location.includes(matchLocation(match)));
    }
    assert.ok(preview.detail.includes(`Swap ${game.board[move.a]} with ${game.board[move.b]}`));
  }
  assert.equal(matchLocation({indices:[17,24,31,38],direction:'down'}),'Down column 4 ↓');
  assert.equal(matchLocation({indices:[8,9,10,11],direction:'across'}),'Across row 2 →');
  assert.equal(hintDescription({a:0,b:1,combo:true,matches:[]},['A','B']).title,'POWER COMBO');
});

test('a vertical treasure swap is described as below even when LAND reads across the board',()=>{
  const game=newGame(10,'family','compact');game.board='LBOAOYOSJETMYGOLIPEA#ADTKLANWORVTLDT'.split('');const move=analyzeSwap(game.board,22,28,game.specials,4);
  assert.equal(hintDescription(move,game.board).title,'MAKE LAND');
  assert.equal(hintDescription(move,game.board).detail,'Swap D with W below ↓');
  assert.equal(hintDescription(move,game.board).location,'Across row 5 →');
});

test('every word in a simultaneous match gets its own correct cascade score',()=>{
  const matches=['CAT','FROG','VIKING','SEA'].map(word=>({word}));
  const wave=wordWave(matches,3,scoreMatches(matches,3)+310);
  assert.deepEqual(wave.words.map(entry=>entry.word),['CAT','FROG','VIKING','SEA']);
  for(const entry of wave.words)assert.equal(entry.points,scoreMatches([{word:entry.word}],3));
  assert.equal(wave.multiplier,3);
  assert.equal(wave.bonus,310);
  assert.equal(wave.words.reduce((sum,entry)=>sum+entry.points,0)+wave.bonus,wave.points);
});

test('recap includes repeated words across cascades and caps the score multiplier at five',()=>{
  const waves=[1,2,7].map(chain=>wordWave([{word:'CAT'}],chain,scoreMatches([{word:'CAT'}],chain)));
  const recap=raidSummary(waves);
  assert.deepEqual(recap.words.map(entry=>entry.word),['CAT','CAT','CAT']);
  assert.equal(recap.multiplier,5);
  assert.equal(recap.points,scoreMatches([{word:'CAT'}])*8);
  assert.equal(waves[2].bonus,0);
});

test('a smash or power-only wave records bonus points without inventing words',()=>{
  const wave=wordWave([],1,400,'VIKING SMASH');
  assert.equal(wave.bonus,400);
  assert.deepEqual(wave.words,[]);
  assert.equal(wave.label,'VIKING SMASH');
  assert.deepEqual(raidSummary([wave]),{words:[],points:400,multiplier:1});
});
