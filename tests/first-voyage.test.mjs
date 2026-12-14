import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {newGame,upgradeGame,wordsFor,familiarMoves,gridFor,bestMove} from '../gameplay.js';
import {levelDefinition} from '../campaign.js';
import {firstVoyageProgress,startVoyageHammer,carryVoyagePower,isFirstVoyage} from '../first-voyage.js';
import {completeQuest,activateNavigation} from '../journey.js';
import {playProofAction} from '../campaign-proof.js';
import {createBackup,readBackup} from '../save-backup.js';
import {wordRevealLabel} from '../word-feedback.js';

test('five opening quests repeat word-making and offer all three familiar targets through an in-line swap',()=>{
  for(const layout of ['classic','compact'])for(const mode of ['gentle','family','challenge'])for(let level=1;level<=5;level++){
    const game=newGame(level,mode,layout),def=levelDefinition(level),columns=gridFor(game).columns;
    assert.ok(isFirstVoyage(game));assert.deepEqual(game.objectives.map(g=>g.kind),['words']);assert.equal(game.board.includes('#'),false);assert.equal(game.ice.some(Boolean),false);assert.equal(game.runes.some(Boolean),false);assert.equal(wordsFor(game).length,0);
    for(const word of mode==='gentle'?def.gentleWords:def.words)assert.ok(familiarMoves(game).some(move=>Math.floor(move.a/columns)===Math.floor(move.b/columns)&&move.matches.some(m=>m.word===word)),`${layout}/${mode}/${level}/${word}`);
  }
});
test('first hammer fills after the first direct word, is usable before victory, and cannot be gifted twice',()=>{
  for(const layout of ['classic','compact'])for(const mode of ['gentle','family','challenge']){
    const profile={unlocked:1,completed:{}};let g=newGame(1,mode,layout);assert.ok(startVoyageHammer(profile,g));assert.equal(g.charge,4);
    for(let n=0;n<1;n++){const move=bestMove(g);g=playProofAction(g,[0,move.a,move.b]).game;}
    assert.equal(g.charge,5);assert.equal(g.status,'playing',`${layout}/${mode}: allow a hammer before victory`);
    const moves=g.moves;g=playProofAction(g,[1,0]).game;assert.equal(g.moves,moves);assert.equal(g.charge,0);
    const retry=newGame(1,mode,layout);assert.equal(startVoyageHammer(profile,retry),false);assert.equal(retry.charge,0);
  }
});
test('consecutive campaign quests retain charge and earned Smash without duplicating on a repeated handover',()=>{
  const previous=newGame(5);previous.status='won';previous.charge=4;previous.smashes=2;
  const next=newGame(6);assert.ok(carryVoyagePower(previous,next));assert.equal(next.charge,4);assert.equal(next.smashes,2);carryVoyagePower(previous,next);assert.equal(next.smashes,2);
  for(const changed of [{status:'playing'},{daily:{date:'2026-12-14'}},{mode:'gentle'}])assert.equal(carryVoyagePower({...previous,...changed},newGame(6)),false);
  assert.equal(carryVoyagePower(previous,newGame(5)),false);assert.equal(carryVoyagePower(previous,newGame(7)),false);
});
test('each first-time win builds exactly one persistent ship part; retries and replay do not farm parts',()=>{
  const p={unlocked:1,completed:{}};assert.equal(firstVoyageProgress(p).stage,0);
  for(let level=1;level<=5;level++){
    completeQuest(p,level,2000);const progress=firstVoyageProgress(p);assert.equal(progress.stage,level);
    completeQuest(p,level,3000);assert.deepEqual(firstVoyageProgress(p),progress);activateNavigation(p);
    assert.equal(firstVoyageProgress(JSON.parse(JSON.stringify(p))).stage,level);
  }
  assert.equal(firstVoyageProgress(p).next,null);assert.equal(firstVoyageProgress({unlocked:75,completed:{}}).stage,5);
});
test('active old quests retain their goals and new starter rewards survive backup and restore',()=>{
  const old=newGame(10);old.level=4;old.campaignVersion=5;old.objectives=[{kind:'relics',goal:1}];old.score=100;old.stats.movesUsed=1;
  assert.deepEqual(upgradeGame(old).objectives,old.objectives);assert.equal(isFirstVoyage(old),false);
  const p={unlocked:1,completed:{},run:newGame(1)};startVoyageHammer(p,p.run);
  const restored=readBackup(createBackup({mode:'family',profiles:{family:p}})).data.profiles.family;
  assert.equal(restored.firstHammerStarted,true);assert.equal(restored.run.charge,4);assert.equal(startVoyageHammer(restored,restored.run),false);
});
test('starter ship art and code are shipped and available offline',async()=>{
  const sw=await readFile(new URL('../sw.js',import.meta.url),'utf8'),workflow=await readFile(new URL('../.github/workflows/pages.yml',import.meta.url),'utf8');
  for(const file of ['first-voyage.js','first-voyage.css',...Array.from({length:6},(_,i)=>`assets/first-voyage-${i}.svg`)]){assert.ok(sw.includes(`'./${file}'`));assert.ok((await readFile(new URL('../'+file,import.meta.url),'utf8')).length>0);}
  assert.match(workflow,/cp first-voyage.js first-voyage.css/);
});
test('a hammer cascade is distinguished from a word deliberately made by the player',()=>{
  assert.equal(wordRevealLabel(1),'YOUR WORD');assert.equal(wordRevealLabel(1,1),'CROSSING WORD');
  assert.equal(wordRevealLabel(1,0,true),'SMASH CASCADE');assert.equal(wordRevealLabel(2,0,true),'CASCADE ×2');
});
