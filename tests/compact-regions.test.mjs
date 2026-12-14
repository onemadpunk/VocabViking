import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {newGame,validSave,upgradeGame,gridFor,adjacent,collapse,familiarMoves,bestMove,wordsFor,applyClear,smartRefill,scoreMatches,swapGame} from '../gameplay.js';
import {seededRandom} from '../campaign.js';
import {regionRuleFor} from '../region-rules.js';
import {chapterFor,SHIP_UPGRADES,shipProgress} from '../journey.js';
import {comboEffect,powerDescription} from '../achievements.js';
import {FAMILIAR_WORDS} from '../words.js';
import {newExpedition,runRandom} from '../expedition.js';

test('all 600 compact campaign configurations have quiet familiar openings, valid terrain and achievable word lengths',()=>{
  for(const mode of ['gentle','family','challenge'])for(let level=1;level<=200;level++){
    const game=newGame(level,mode,'compact');assert.equal(game.board.length,36);assert.ok(validSave(game),`${mode} ${level}`);
    assert.equal(wordsFor(game).length,0);assert.equal(familiarMoves(game,3).length,3);
    for(const goal of game.objectives){
      if(goal.kind==='ice')assert.equal(goal.goal,game.ice.reduce((a,b)=>a+b,0));
      if(goal.kind==='runes')assert.equal(goal.goal,game.runes.filter(Boolean).length);
      if(goal.kind==='long')assert.ok(goal.minLength<=6);
    }
    const hint=bestMove(game);assert.ok(hint.combo||hint.matches.some(m=>FAMILIAR_WORDS.has(m.word)));
    assert.equal(regionRuleFor(level).id,chapterFor(level).theme);
  }
});
test('compact adjacency, power combinations and gravity use six columns with no wrapping',()=>{
  const game=newGame(20,'family','compact');assert.equal(adjacent(5,6,game),false);assert.equal(adjacent(5,11,game),true);assert.equal(adjacent(35,36,game),false);
  const [a,b]=Object.keys(game.specials).map(Number),combo=comboEffect(game,a,b);assert.ok(combo);assert.ok(combo.forced.every(i=>i>=0&&i<36));
  const board=Array.from({length:36},(_,i)=>String(i)),fall=collapse(board,[30],()=>.2);
  assert.equal(fall.board.length,36);assert.equal(fall.board[30],'24');assert.equal(fall.board[24],'18');assert.equal(fall.drops.length,36);
  assert.ok(!powerDescription(game).includes('7+'));assert.ok(powerDescription(game).includes('Five words'));
});
test('a played legacy quest keeps its board size and progress; malformed compact saves are rejected',()=>{
  const old=newGame(8);old.campaignVersion=3;old.score=330;old.moves=11;delete old.region;old.objectives=old.objectives.filter(g=>g.kind!=='regional');
  const loaded=upgradeGame(structuredClone(old));assert.equal(loaded.board.length,56);assert.equal(loaded.score,330);assert.equal(loaded.moves,11);assert.deepEqual(loaded.objectives,old.objectives);assert.equal(loaded.region,undefined);
  const untouched=newGame(8);untouched.campaignVersion=3;untouched.hints=2;const migrated=upgradeGame(untouched,'compact');assert.equal(migrated.board.length,36);assert.equal(migrated.hints,2);
  const compact=newGame(8,'family','compact');assert.equal(upgradeGame(compact).board.length,36);
  assert.equal(validSave({...compact,board:compact.board.slice(1)}),false);assert.equal(validSave({...compact,ice:Array(56).fill(0)}),false);
});
function sample(level,marks,word='WORD'){
  const g=newGame(level,'family','compact');g.board=Array(36).fill('Q');[...word].forEach((l,i)=>g.board[i]=l);g.ice.fill(0);g.runes.fill(false);g.specials={};
  g.region.marks.fill(false);marks.forEach(i=>g.region.marks[i]=true);g.region.total=marks.length;g.progress.regional=0;g.objectives=[{kind:'regional',goal:marks.length}];
  return {g,match:{word,indices:[...word].map((_,i)=>i),direction:'across'}};
}
test('crystal echoes double the matched word and collect the marked crystal',()=>{
  const {g,match}=sample(8,[0]),result=applyClear(g,[match],1,seededRandom(1));
  assert.equal(result.points,scoreMatches([match])*2);assert.equal(result.game.progress.regional,1);assert.ok(result.effects.some(s=>s.includes('CRYSTAL ECHO')));assert.equal(g.region.marks[0],true);
});
test('packed snow needs two separate strikes before its seal is uncovered',()=>{
  const {g,match}=sample(15,[0]);g.ice[0]=2;
  const first=applyClear(g,[match],1,seededRandom(1));assert.equal(first.game.ice[0],1);assert.equal(first.game.progress.regional,0);
  const next=applyClear(first.game,[],1,seededRandom(2),{forced:[0]});assert.equal(next.game.ice[0],0);assert.equal(next.game.progress.regional,1);
});
test('only deliberate long words cool lava vents and cause the surrounding burst',()=>{
  const {g,match}=sample(22,[14],'STONE');
  assert.equal(applyClear(g,[match],2,seededRandom(1)).game.progress.regional,0);
  const result=applyClear(g,[match],1,seededRandom(1),{deliberate:true});assert.equal(result.game.progress.regional,1);assert.ok(result.removed.includes(14));assert.ok(result.effects.some(s=>s.includes('VENT COOLED')));
});
test('aurora runes awaken their partner; steam clears its column and lets treasure land',()=>{
  const sky=sample(29,[0,35]),linked=applyClear(sky.g,[sky.match],1,seededRandom(1));assert.equal(linked.game.progress.regional,2);assert.ok(linked.removed.includes(35));
  const steam=sample(36,[1]);steam.g.board[25]='#';const burst=applyClear(steam.g,[steam.match],1,seededRandom(3));
  for(const i of [1,7,13,19,31])assert.ok(burst.removed.includes(i));assert.equal(burst.game.progress.regional,1);assert.equal(burst.collected,1);assert.ok(burst.effects.some(s=>s.includes('STEAM BURST')));
});
test('compact smart refills change only newly falling tiles',()=>{
  const game=newGame(1,'family','compact');game.board.fill('Q');const before=[...game.board],next=smartRefill(game,Array.from({length:12},(_,to)=>({to,isNew:true})),seededRandom(4));
  assert.ok(familiarMoves(next,2).length>=2);assert.deepEqual(next.board.slice(12),before.slice(12));assert.deepEqual(game.board,before);
});
test('compact expeditions keep deterministic openings and refills across reloads in every mode',()=>{
  for(const mode of ['gentle','family','challenge'])for(const day of ['2026-12-12','2026-12-13','2026-12-14']){
    const original=newExpedition(day,mode,'compact'),reloaded=structuredClone(original);
    assert.ok(validSave(original));assert.equal(original.board.length,36);assert.equal(wordsFor(original).length,0);assert.equal(familiarMoves(original,3).length,3);
    const move=bestMove(original),left=swapGame(original,move.a,move.b),right=swapGame(reloaded,move.a,move.b),a=applyClear(left,move.matches,1,runRandom(left),{deliberate:true}),b=applyClear(right,move.matches,1,runRandom(right),{deliberate:true});
    assert.deepEqual(a,b);
  }
});
test('ten ship improvements have distinct artwork and all styles are cached offline',async()=>{
  assert.equal(SHIP_UPGRADES.length,11);const cache=await readFile(new URL('../sw.js',import.meta.url),'utf8');let previous='';
  for(let stage=0;stage<=10;stage++){
    const art=await readFile(new URL(`../assets/longship-${stage}.svg`,import.meta.url),'utf8');assert.notEqual(art,previous);previous=art;
    for(const sail of ['heritage','crimson','starlight'])for(const shield of ['oak','coral','aurora'])assert.ok(cache.includes(`'./assets/longship-${stage}-${sail}-${shield}.svg'`));
    assert.equal(shipProgress({unlocked:stage*7+1}).stage,stage);
  }
});
