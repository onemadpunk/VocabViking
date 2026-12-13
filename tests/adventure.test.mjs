import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {minimumWordLength,wordsFor,newGame,findMoves,findWords,swapGame,applyClear,validSave,upgradeGame,refreshBoard,CELLS,COLS} from '../gameplay.js';
import {earnedStars,starGoals,recordStars,runStats,comboEffect,forgeOptions,lossAdvice,victorySummary,nextReward,finaleFor} from '../achievements.js';
import {dayKey,daySeed,newExpedition,runRandom,completeExpedition,expeditionProgress,expeditionShare} from '../expedition.js';
import {SAILS,SHIELDS,equipShipStyle,shipImage,styleUnlocked} from '../ship-style.js';
import {completeQuest,activateNavigation,prepareJourney} from '../journey.js';
import {WORDS} from '../words.js';
import {wordMeaning,EXTRA_WORDS} from '../wordbook.js';

test('one-star wins progress, extra stars require score and deliberate skill',()=>{
  const game=newGame(1),target=starGoals(game);game.objectives=[{kind:'score',goal:100}];game.score=100;
  assert.equal(earnedStars(game),1);
  const profile={unlocked:1,completed:{}};completeQuest(profile,1,game.score);recordStars(profile,game);
  assert.equal(profile.stars[1],1);assert.equal(activateNavigation(profile).to,2);
  game.score=target.score;assert.equal(earnedStars(game),2);
  game.stats.directLong=target.goal;assert.equal(earnedStars(game),3);recordStars(profile,game);
  game.score=game.objectives[0].goal;game.stats.directLong=0;recordStars(profile,game);assert.equal(profile.stars[1],3);
  game.score=0;assert.equal(earnedStars(game),0);
});

test('victory celebrates the finished goal, including a wordless power win and every part of a mixed quest',()=>{
  const game=newGame(6,'family','compact');assert.equal(victorySummary(game),'');
  game.stats.powerCombos=1;assert.equal(victorySummary(game),'1 power combo unleashed.');assert.equal(game.found.length,0);
  game.objectives=[{kind:'relics',goal:1}];game.progress.relics=1;assert.equal(victorySummary(game),'1 treasure chest delivered.');
  game.objectives=[{kind:'ice',goal:1},{kind:'runes',goal:1}];game.progress.ice=1;assert.equal(victorySummary(game),'');
  game.progress.runes=1;assert.equal(victorySummary(game),'2 goals conquered.');
});

test('automatic cascades do not satisfy deliberate-word mastery',()=>{
  const game=newGame(1),match={word:'STAR',indices:[0,1,2,3],direction:'across'};
  const automatic=applyClear(game,[match],2,()=>.3,{deliberate:true}).game;
  assert.equal(runStats(automatic).directLong,0);
  const direct=applyClear(game,[match],1,()=>.3,{deliberate:true}).game;
  assert.equal(runStats(direct).directLong,1);assert.equal(runStats(direct).deliberateWords,1);
});

test('five-letter rune follows chosen direction and anchors on the chosen swapped letter',()=>{
  const game=newGame(1);game.board=Array(CELLS).fill('Q');[...'STONE'].forEach((l,i)=>game.board[i]=l);game.forgeDirection='column';
  const result=applyClear(game,[{word:'STONE',indices:[0,1,2,3,4],direction:'across'}],1,()=>.3,{anchors:[1],deliberate:true});
  assert.equal(result.created[0].index,1);assert.equal(result.created[0].type,'column');
  assert.equal(result.game.stats.forged,1);assert.equal(game.stats.forged,0);
});

test('power combinations have distinct geometry, valid cells and edge clipping',()=>{
  const game=newGame(6);game.specials={24:'row',25:'column'};
  const cross=comboEffect(game,24,25);assert.equal(cross.label,'CROSS OF THUNDER');assert.equal(cross.forced.length,14);
  game.specials={24:'row',25:'blast'};const triple=comboEffect(game,24,25);assert.equal(triple.label,'THREE-ROW THUNDER');assert.ok(triple.forced.length>=21);
  game.specials={0:'blast',1:'blast'};const blast=comboEffect(game,0,1);assert.equal(blast.label,'TWIN BLAST · 5 × 5');assert.equal(blast.forced.length,12);
  assert.ok(blast.forced.every(i=>i>=0&&i<CELLS));assert.equal(comboEffect(game,0,8),null);
});

test('all ten teaching openings offer both short words and forgeable powers',()=>{
  for(let level=1;level<=10;level++){
    const game=newGame(level,'gentle'),moves=findMoves(game.board);
    assert.ok(moves.some(move=>move.matches.some(m=>m.word.length===3)),`short choice ${level}`);
    const power=moves.find(move=>move.matches.some(m=>m.word.length>=4));assert.ok(power,`power choice ${level}`);
    assert.ok(forgeOptions(game,power.a).some(option=>option.index===power.b&&option.power));
  }
});

test('legacy saves retain their board and do not invent stars or mastery',()=>{
  const game=newGame(2);delete game.stats;delete game.forgeDirection;const before=[...game.board];game.score=40;game.moves=9;
  assert.ok(validSave(game));const loaded=upgradeGame(game);assert.deepEqual(loaded.board,before);assert.equal(loaded.moves,9);assert.equal(runStats(loaded).directLong,0);
  const profile={unlocked:2,completed:{1:500}};prepareJourney(profile);assert.equal(profile.stars,undefined);
});

test('daily openings are shared, quiet, playable and valid across dates and difficulties',()=>{
  assert.equal(dayKey(new Date('2026-12-11T23:59:59Z')),'2026-12-11');assert.throws(()=>daySeed('2026-02-30'));
  for(let day=1;day<=31;day++)for(const mode of ['gentle','family','challenge']){
    const date=`2026-12-${String(day).padStart(2,'0')}`,a=newExpedition(date,mode),b=newExpedition(date,mode);
    assert.deepEqual(a,b);assert.ok(validSave(a));assert.equal(wordsFor(a).length,0);assert.ok(findMoves(a.board,3,{},minimumWordLength(a)).length>=3);
  }
  assert.notDeepEqual(newExpedition('2026-12-11').board,newExpedition('2026-12-12').board);
});

test('daily refill sequence survives reload, including fresh-board generation',()=>{
  const a=newExpedition('2026-12-11'),b=JSON.parse(JSON.stringify(a)),move=findMoves(a.board,1,{},minimumWordLength(a))[0];
  const first=applyClear(swapGame(a,move.a,move.b),move.matches,1,runRandom(a)).game;
  const second=applyClear(swapGame(b,move.a,move.b),move.matches,1,runRandom(b)).game;
  assert.deepEqual(first,second);
  const loaded=JSON.parse(JSON.stringify(first));assert.deepEqual(refreshBoard(first,runRandom(first)),refreshBoard(loaded,runRandom(loaded)));
  const bad=JSON.parse(JSON.stringify(loaded));bad.daily.rngState=-1;assert.equal(validSave(bad),false);
  bad.daily.rngState=1;bad.daily.date='2026-02-30';assert.equal(validSave(bad),false);
});

function winDaily(profile,date){const game=newExpedition(date);game.objectives=[{kind:'score',goal:100}];game.score=900;game.stats.directLong=2;game.status='won';completeExpedition(profile,game);return game;}
test('expeditions never spend or award campaign runes and replays count once',()=>{
  const profile={unlocked:3,completed:{1:300,2:700},run:newGame(3)};prepareJourney(profile);const before=JSON.stringify(profile);
  const game=winDaily(profile,'2026-12-11');winDaily(profile,'2026-12-11');assert.equal(expeditionProgress(profile).completed,1);
  const {expeditions,...campaign}=profile;assert.equal(JSON.stringify(campaign),before);assert.equal(expeditions.days['2026-12-11'].challenge,true);
  assert.match(expeditionShare(game),/2026-12-11/);assert.match(expeditionShare(game),/family/);
});

test('daily collection keeps progress over gaps and unlocks cosmetic ship parts',()=>{
  const profile={unlocked:1,completed:{}};
  for(const day of [1,3,8,15,20])winDaily(profile,`2026-11-${String(day).padStart(2,'0')}`);
  assert.equal(expeditionProgress(profile).completed,5);assert.ok(styleUnlocked(profile,SAILS.find(s=>s.id==='starlight')));
  assert.ok(equipShipStyle(profile,'sail','starlight'));assert.match(shipImage(profile),/0-starlight-oak/);
  assert.equal(equipShipStyle(profile,'shields','aurora'),false);assert.equal(equipShipStyle(profile,'sail','crimson'),false);
  for(let day=1;day<=7;day++)winDaily(profile,`2026-12-${String(day).padStart(2,'0')}`);
  assert.equal(expeditionProgress(profile).completed,12);assert.ok(equipShipStyle(profile,'shields','aurora'));
  assert.match(shipImage(JSON.parse(JSON.stringify(profile))),/starlight-aurora/);
});

test('all selectable ship combinations have actual stage assets cached offline',async()=>{
  const service=await readFile(new URL('../sw.js',import.meta.url),'utf8');
  for(let stage=0;stage<=5;stage++)for(const sail of SAILS)for(const shield of SHIELDS){
    const path=`./assets/longship-${stage}-${sail.id}-${shield.id}.svg`;
    assert.ok(service.includes(`'${path}'`));assert.match(await readFile(new URL('.'+path,import.meta.url),'utf8'),/<svg/);
  }
});

test('every finale has a theme and other campaign or expedition levels do not',()=>{
  for(let level=1;level<=200;level++)assert.equal(!!finaleFor(newGame(level)),level%7===0||level===200);
  assert.equal(finaleFor(newExpedition('2026-12-11')),null);
});

test('reward previews and loss advice point to actual remaining progress',()=>{
  const profile={unlocked:2,completed:{1:500}};assert.equal(nextReward(profile).name,'Stormguard');assert.equal(nextReward(profile).remaining,2);
  const game=newGame(4);assert.match(lossAdvice(game),/beneath/);game.objectives=[{kind:'ice',goal:5}];game.progress.ice=4;assert.match(lossAdvice(game),/^1 ice layer left/);
});

test('reviewed word forms are accepted and unfamiliar words have original definitions',()=>{
  for(const word of EXTRA_WORDS)assert.ok(WORDS.has(word));
  for(const word of ['PAWS','HOOVES','PYJAMAS','OTTERS','FJORDS','LAGOONS','WHISKERS'])assert.ok(WORDS.has(word));
  for(const word of ['IRE','YEN','LEA','EWE','PROW','ION','FEZ','QUAY','FJORD'])assert.ok(wordMeaning(word));
  assert.equal(WORDS.has('QZXQZX'),false);
});
