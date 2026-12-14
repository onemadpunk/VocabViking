import test from 'node:test';
import assert from 'node:assert/strict';
import {FAMILIAR_WORDS} from '../words.js';
import {GUIDE_WORDS} from '../familiar-words.js';
import {newGame,familiarMoves,bestMove,boardCounts,questMoves,canMakeQuestProgress,needsVikingVibes,smashSetup,ensureFamiliarBoard,applyClear,objectiveValue,analyzeSwap,moveAdvancesQuest,swapGame} from '../gameplay.js';
import {lessonFor,lossAdvice} from '../achievements.js';
import {scoutOptions} from '../move-guidance.js';
import {seededRandom} from '../campaign.js';
import {playProofAction} from '../campaign-proof.js';

test('SAFE is familiar to generation, recovery, hints, Scout and the counter',()=>{
  assert.equal(GUIDE_WORDS,FAMILIAR_WORDS);
  const game=newGame(1,'family','compact');game.board.fill('Q');game.specials={};Object.assign(game.board,{0:'S',1:'A',2:'F',3:'X',9:'E'});
  assert.ok(familiarMoves(game).some(m=>m.matches.some(w=>w.word==='SAFE')));
  assert.equal(bestMove(game).matches[0].word,'SAFE');assert.ok(scoutOptions(game,3).some(m=>m.words.includes('SAFE')));
  assert.equal(boardCounts(game).familiarSwaps,familiarMoves(game).length);assert.equal(needsVikingVibes(game),false);
  assert.equal(ensureFamiliarBoard(game,seededRandom(4)),game);
});

test('ready or chargeable Smash cannot hide a rune-triggering goal with no charged stones',()=>{
  const game=newGame(1,'family','compact');game.board.fill('Q');game.specials={};Object.assign(game.board,{0:'W',1:'O',2:'R',3:'X',9:'D',12:'H',13:'E',14:'M',15:'E',19:'O'});
  game.objectives=[{kind:'powers',goal:1}];game.charge=5;game.moves=20;
  assert.ok(familiarMoves(game).length>=2);assert.equal(questMoves(game).length,0);assert.equal(canMakeQuestProgress(game),false);assert.equal(needsVikingVibes(game),true);
  assert.match(lessonFor(game),/forge, then fire/);
  const fixed=ensureFamiliarBoard(game,seededRandom(14));assert.ok(questMoves(fixed).length>0);assert.equal(fixed.charge,5);assert.equal(fixed.moves,20);
  game.charge=3;assert.equal(smashSetup(game),null);
  game.charge=5;game.specials={35:'row'};assert.equal(canMakeQuestProgress(game),true);assert.equal(needsVikingVibes(game),false);assert.match(lessonFor(game),/charged letter/);
  const hit=applyClear(game,[],1,seededRandom(3),{forced:[30,31,32,33,34,35],createSpecials:false,skipRefill:true});assert.equal(objectiveValue(hit.game,game.objectives[0]),1);
});

test('help follows remaining objectives instead of cycling unrelated lessons',()=>{
  const volcano=newGame(22,'family','compact');assert.match(lessonFor(volcano),/5\+ letters/);assert.doesNotMatch(lessonFor(volcano),/ice/i);assert.match(lossAdvice(volcano),/5\+ letters/);
  const mixed=newGame(14,'family','compact');assert.match(lessonFor(mixed),/ice/);mixed.progress.ice=mixed.objectives.find(g=>g.kind==='ice').goal;
  assert.match(lessonFor(mixed),/marked letters/);mixed.progress.runes=mixed.objectives.find(g=>g.kind==='runes').goal;assert.match(lessonFor(mixed),/crystals/);
  mixed.progress.regional=mixed.objectives.find(g=>g.kind==='regional').goal;assert.match(lessonFor(mixed),/Extra stars are optional/);
});

test('a charged pair is real quest progress even when its swap makes no word',()=>{
  const game=newGame(1,'family','compact');game.board.fill('Q');Object.assign(game.board,{0:'W',1:'O',2:'R',3:'X',9:'D'});game.specials={34:'row',35:'column'};game.objectives=[{kind:'combos',goal:1}];
  assert.equal(familiarMoves(game).some(move=>move.matches.some(w=>w.word.length>=5)),false);
  const pair=questMoves(game).find(move=>move.combo);assert.ok(pair);assert.deepEqual(pair.matches,[]);assert.equal(needsVikingVibes(game),false);
  const result=playProofAction(game,[0,pair.a,pair.b]);assert.equal(result.game.status,'won');assert.equal(result.game.stats.powerCombos,1);assert.equal(result.vibes,0);
});

test('quest guidance tracks a charged stone moving into or out of the completed word',()=>{
  const game=newGame(1,'family','compact');game.board.fill('Q');Object.assign(game.board,{0:'H',1:'E',2:'M',3:'E',7:'O'});game.objectives=[{kind:'powers',goal:1}];
  for(const [index,expected] of [[7,true],[1,false]]){
    game.specials={[index]:'row'};const move=analyzeSwap(game.board,1,7,game.specials,4);assert.equal(move.matches[0].word,'HOME');assert.equal(moveAdvancesQuest(game,move),expected);
    const result=applyClear(swapGame(game,1,7),move.matches,1,seededRandom(8),{deliberate:true,skipRefill:true});assert.equal(result.game.specialsTriggered,Number(expected));
  }
});
