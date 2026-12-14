import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,upgradeGame,smartRefill,needsVikingVibes,questMoves,smashSetup,wordsFor,validSave,refreshBoard} from '../gameplay.js';
import {seededRandom} from '../campaign.js';
import {prospectiveWord} from '../move-guidance.js';
import {questPresentation} from '../quest-presentation.js';
import {createsNewClumps} from '../letter-quality.js';

test('RVIERS previews all six post-swap letters without changing the actual board or quest',()=>{
  const game=newGame(1,'family','compact');game.board.fill('Q');game.board.splice(0,6,...'RVIERS');game.specials={};const before=structuredClone(game);
  const preview=prospectiveWord(game,1,2);assert.deepEqual(preview.words,['RIVERS']);assert.deepEqual(preview.paths[0].indices,[0,1,2,3,4,5]);assert.deepEqual(preview.replacements,[{index:1,from:'V',to:'I'},{index:2,from:'I',to:'V'}]);assert.deepEqual(game,before);
  assert.equal(prospectiveWord(game,0,7),null);
});

test('prospective crossing words, power pairs and treasure show their actual direct effect',()=>{
  const game=newGame(1,'family','compact');game.board.fill('Q');game.board.splice(0,6,...'RVIERS');Object.assign(game.board,{7:'R',13:'O',19:'N'});game.specials={};
  assert.deepEqual(prospectiveWord(game,1,2).words,['RIVERS','IRON']);
  game.board.fill('Q');game.specials={1:'row',2:'column'};const power=prospectiveWord(game,1,2);assert.ok(power.powerCells.length>6);assert.equal(power.title,'CROSS OF THUNDER');assert.deepEqual(power.replacements,[]);
  const chest=newGame(10,'family','compact'),move=questMoves(chest)[0];assert.match(prospectiveWord(chest,move.a,move.b).benefit,/Drops|Delivers/);
});

test('quest presentation prioritises remaining work and describes the real word-length rule',()=>{
  const chest=newGame(10);assert.match(questPresentation(chest).headline,/1 CHEST LEFT/);assert.match(questPresentation(chest).instruction,/below/);
  const long=newGame(13,'family','compact');assert.match(questPresentation(long).instruction,/6\+ letters/);long.progress.long=long.objectives[0].goal;long.progress.regional=long.objectives.find(g=>g.kind==='regional').goal;assert.equal(questPresentation(long).headline,'QUEST COMPLETE!');
  const mixed=newGame(14);assert.equal(questPresentation(mixed).mixed,true);
  const volcano=questPresentation(newGame(22));assert.equal(volcano.headline,'3 VENTS LEFT');assert.match(volcano.instruction,/5\+ letters/);
});

test('a healthy setup can charge a useful Smash; insufficient turns and long-word goals still recover',()=>{
  const game=newGame(10,'family','compact');game.board.fill('Q');game.specials={};Object.assign(game.board,{0:'W',1:'O',2:'R',3:'X',9:'D',12:'H',13:'E',14:'M',15:'E',19:'O',24:'#'});game.charge=3;game.moves=15;
  assert.ok(smashSetup(game));assert.equal(needsVikingVibes(game),false);
  game.moves=2;assert.equal(smashSetup(game),null);assert.equal(needsVikingVibes(game),true);
  game.moves=15;game.objectives=[{kind:'long',goal:1,minLength:6}];assert.equal(smashSetup(game),null);assert.equal(needsVikingVibes(game),true);
});

test('new refills change only incoming uncharged letters and migration retains saved progress',()=>{
  const game=newGame(5,'family','compact');game.board.fill('Q');game.board.splice(0,6,...'FROQST');game.specials={30:'row'};game.ice[30]=2;const before=structuredClone(game),drops=Array.from({length:18},(_,to)=>({to,isNew:true}));
  const result=smartRefill(game,drops,()=>.31);assert.deepEqual(game,before);assert.deepEqual(result.board.slice(18),before.board.slice(18));for(const key of ['specials','ice','runes','progress','score','moves'])assert.deepEqual(result[key],before[key]);assert.equal(createsNewClumps(before.board,result.board),false);assert.equal(wordsFor(result).length,0);assert.ok(validSave(result));
  const old=newGame(10);old.refillVersion=2;old.score=430;old.moves=12;old.stats.movesUsed=2;const migrated=upgradeGame(old);assert.equal(migrated.refillVersion,4);assert.deepEqual(migrated.board,old.board);assert.equal(migrated.score,430);assert.equal(migrated.moves,12);assert.deepEqual(migrated.campaignRandom,old.campaignRandom);
  old.refillVersion=3;assert.deepEqual(upgradeGame(old),migrated);
});

test('recovery can reach the last crystal at the edge of a compact finale',()=>{
  const game=newGame(14,'family','compact');game.progress.ice=9;game.progress.runes=3;game.progress.regional=2;game.ice.fill(0);game.runes.fill(false);game.region.marks.fill(false);game.region.marks[24]=true;game.charge=0;game.specials={};
  const restored=refreshBoard(game,seededRandom(3051585682));
  assert.ok(questMoves(restored).some(move=>move.matches.some(match=>match.indices.includes(24))));
  assert.deepEqual(restored.region,game.region);assert.deepEqual(restored.progress,game.progress);assert.equal(wordsFor(restored).length,0);
});
