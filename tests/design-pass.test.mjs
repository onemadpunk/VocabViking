import test from 'node:test';
import assert from 'node:assert/strict';
import {WORDS} from '../words.js';
import {newGame,applyClear,powerThresholds,powerForWord,objectiveValue,upgradeGame,wordsFor,bestMove,CELLS} from '../gameplay.js';
import {OPENING_LEVELS} from '../opening-levels.js';
import {CHALLENGE_BOARDS,CAMPAIGN_BOARDS} from '../campaign-boards.js';

test('common words and conventional British/American forms are accepted without guessing endings',()=>{
  for(const word of ['TRAVEL','TRAVELS','TRAVELLED','TRAVELED','PLAYERS','SMASHED','BRAVELY','COLOUR','COLOR','NEIGHBOUR','NEIGHBOR','FAMILIES','CARRIED','MICE','CHILDREN','SWIMMING'])assert.ok(WORDS.has(word),word);
  for(const word of ['QZXQZX','CHILDS','MOUSESX','FUCK','SHIT','PORN','RAPING','SOT','SOTS','SOTTED','SOTTISH'])assert.equal(WORDS.has(word),false,word);
});
test('the first hint teaches a familiar authored word instead of maximising rare-letter points',()=>{
  assert.ok(bestMove(newGame(1,'gentle')).matches.some(m=>m.word==='CAT'));
  for(const mode of ['family','challenge'])assert.ok(bestMove(newGame(1,mode)).matches.some(m=>m.word==='BOAT'));
});
test('normal standard words score without gifting a power; deliberate longer words earn mode-specific powers',()=>{
  for(const mode of ['gentle','family','challenge']){
    const g=newGame(1,mode),thresholds=powerThresholds(g);
    for(const [word,power] of [['STAR',mode==='gentle'?'line':null],['STONE',mode==='gentle'?'blast':'line'],['SILVER',mode==='gentle'?'fury':'blast'],['THUNDER','fury']]){
      assert.equal(powerForWord(g,word.length),power);
      const match={word,indices:[...word].map((_,i)=>i),direction:'across'};
      const result=applyClear(g,[match],1,()=>.3,{deliberate:true});
      assert.ok(result.points>0);
      assert.equal(result.created.length,power==='line'||power==='blast'?1:0);
      if(power==='fury')assert.equal(result.game.charge,5);
      const cascade=applyClear(g,[match],2,()=>.3,{deliberate:true});
      assert.equal(cascade.created.length,0);assert.equal(cascade.game.charge,0);assert.equal(cascade.game.stats.forged,0);
    }
    assert.equal(thresholds.line,mode==='gentle'?4:5);
  }
});
test('long-word objectives require the player’s swap, while cascades retain their points',()=>{
  const g=newGame(13),match={word:'SILVER',indices:[0,1,2,3,4,5],direction:'across'};
  assert.equal(applyClear(g,[match],2,()=>.2).game.progress.long,0);
  assert.equal(applyClear(g,[match],1,()=>.2,{deliberate:true}).game.progress.long,1);
});
test('the authored opening has twenty distinct lessons and Challenge has distinct boards and layered ice',()=>{
  assert.equal(OPENING_LEVELS.length,20);assert.equal(new Set(OPENING_LEVELS.map(l=>l.title)).size,20);
  assert.equal(CHALLENGE_BOARDS.length,200);assert.notDeepEqual(CHALLENGE_BOARDS,CAMPAIGN_BOARDS);
  const family=newGame(2,'family'),challenge=newGame(2,'challenge');
  assert.ok(challenge.objectives[0].goal>family.objectives[0].goal);assert.ok(challenge.moves<family.moves);
  const words=newGame(1);words.stats.deliberateWords=2;assert.equal(objectiveValue(words,words.objectives[0]),2);
});
test('dictionary updates repair newly formed legacy matches without spending progress, moves or powers',()=>{
  const saved=newGame(2);saved.board=Array(CELLS).fill('Q');[...'TRAVEL'].forEach((l,i)=>saved.board[i]=l);saved.score=250;saved.moves=8;saved.progress.ice=2;saved.specials={30:'blast'};saved.charge=3;
  const loaded=upgradeGame(saved);assert.equal(wordsFor(loaded).length,0);assert.equal(loaded.score,250);assert.equal(loaded.moves,8);assert.equal(loaded.progress.ice,2);assert.equal(loaded.charge,3);assert.deepEqual(loaded.specials,saved.specials);
});
test('untouched campaign quests adopt the new lessons without refunding used boosters; played quests retain goals',()=>{
  const old=newGame(3);old.campaignVersion=2;old.objectives=[{kind:'score',goal:650}];old.hints=2;old.shuffles=1;old.smashes=1;old.forgeDirection='column';
  const updated=upgradeGame(old);assert.equal(updated.objectives[0].kind,'words');assert.equal(updated.hints,2);assert.equal(updated.shuffles,1);assert.equal(updated.smashes,1);assert.equal(updated.forgeDirection,'column');
  old.score=200;old.stats.movesUsed=1;old.moves=9;
  const played=upgradeGame(old);assert.deepEqual(played.objectives,old.objectives);assert.equal(played.moves,9);assert.equal(played.score,200);
});
