import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS,LEVEL_COUNT,seededRandom} from '../campaign.js';
import {CAMPAIGN_BOARDS,EXPLORER_BOARDS} from '../campaign-boards.js';
import {newGame,validSave,upgradeGame,findWords,findMoves,applyClear,swapGame,goalComplete,refreshBoard,COLS,CELLS,specialArea} from '../gameplay.js';
import {minimumWordLength,wordsFor} from '../gameplay.js';
import {completeQuest,activateNavigation} from '../journey.js';
test('all 200 fixed campaign openings are distinct, quiet and offer three choices',()=>{
  assert.equal(LEVEL_COUNT,200);assert.equal(LEVELS.length,200);assert.equal(CAMPAIGN_BOARDS.length,200);assert.equal(new Set(CAMPAIGN_BOARDS).size,200);
  for(const mode of ['gentle','family','challenge'])for(const def of LEVELS){const g=newGame(def.id,mode),min=minimumWordLength(g);assert.equal(g.board.length,CELLS);assert.equal(wordsFor(g).length,0,`quiet ${mode} ${def.id}`);assert.ok(findMoves(g.board,3,{},min).length>=3,`choices ${mode} ${def.id}`);}
  assert.equal(EXPLORER_BOARDS.length,200);assert.equal(new Set(EXPLORER_BOARDS).size,200);
  assert.ok(new Set(LEVELS.map(l=>l.kind)).size>=10);assert.ok(LEVELS.some(l=>l.recovery));assert.ok(LEVELS.some(l=>l.finale));
});
test('all 600 level/difficulty combinations have valid goals and matching terrain',()=>{
  for(const mode of ['gentle','family','challenge'])for(let level=1;level<=200;level++){
    const g=newGame(level,mode);assert.ok(validSave(g),`${mode} ${level}`);assert.ok(g.moves>=8);assert.equal(goalComplete(g),false);
    for(const goal of g.objectives){if(goal.kind==='ice')assert.equal(g.ice.reduce((a,b)=>a+b,0),goal.goal);if(goal.kind==='runes')assert.equal(g.runes.filter(Boolean).length,goal.goal);if(goal.kind==='relics')assert.equal(g.board.filter(l=>l==='#').length,goal.goal);}
  }
});
test('Explorers can forge four-letter line runes that move with their stone',()=>{
  const g=newGame(1,'gentle');g.board=Array(CELLS).fill('Q');[...'STAR'].forEach((l,i)=>g.board[i]=l);
  const result=applyClear(g,[{word:'STAR',indices:[0,1,2,3],direction:'across'}],1,()=>.1,{deliberate:true});
  assert.equal(result.created[0].type,'row');const index=Number(Object.keys(result.game.specials)[0]);assert.equal(result.game.board[index],'R');assert.equal(result.game.specials[index],'row');assert.equal(result.removed.length,3);
  const moved=swapGame(result.game,index,index+COLS);assert.equal(moved.specials[index+COLS],'row');assert.equal(moved.specials[index],undefined);
});
test('standard six-letter words forge blasts, seven-letter words charge the warrior',()=>{
  const g=newGame(1);g.board=Array(CELLS).fill('Q');[...'SILVER'].forEach((l,i)=>g.board[i]=l);
  const blast=applyClear(g,[{word:'SILVER',indices:[0,1,2,3,4,5],direction:'across'}],1,()=>.1,{deliberate:true});assert.equal(blast.created[0].type,'blast');
  g.board=Array(CELLS).fill('Q');[...'THUNDER'].forEach((l,i)=>g.board[i]=l);const fury=applyClear(g,[{word:'THUNDER',indices:[0,1,2,3,4,5,6],direction:'across'}],1,()=>.1,{deliberate:true});assert.equal(fury.game.charge,5);
});
test('special combinations chain through other charged stones and do not spend objective progress',()=>{
  const g=newGame(2);g.board=Array(CELLS).fill('A');g.specials={8:'row',9:'blast',15:'column'};
  const result=applyClear(g,[],1,()=>.1,{forced:[8,9],bonus:200});assert.ok(result.triggered.length>=3);assert.ok(result.removed.length>12);assert.ok(result.game.progress.ice>0);assert.equal(new Set(result.triggered).size,result.triggered.length);
});
test('ice layers crack once per resolution, with words on or beside the ice',()=>{
  const g=newGame(2,'gentle');g.ice.fill(0);g.ice[1]=2;g.objectives=[{kind:'ice',goal:2}];g.board=Array(CELLS).fill('Q');
  const first=applyClear(g,[{word:'CAT',indices:[7,8,9],direction:'across'}]);assert.equal(first.game.ice[1],1);assert.equal(first.game.progress.ice,1);assert.equal(goalComplete(first.game),false);
  const second=applyClear(first.game,[{word:'CAT',indices:[0,1,2],direction:'across'}]);assert.equal(second.game.ice[1],0);assert.equal(goalComplete(second.game),true);
});
test('buried runes are collected by matched letters and blasts, with mixed goals requiring both parts',()=>{
  const g=newGame(8,'gentle');g.ice.fill(0);g.runes.fill(false);g.runes[1]=true;g.ice[40]=1;g.objectives=[{kind:'runes',goal:1},{kind:'ice',goal:1}];
  const first=applyClear(g,[{word:'CAT',indices:[0,1,2],direction:'across'}]);assert.equal(first.game.progress.runes,1);assert.equal(goalComplete(first.game),false);
  const second=applyClear(first.game,[],1,()=>.1,{forced:[40]});assert.equal(goalComplete(second.game),true);
});
test('treasure falls inside its column, survives blasts and is collected at the bottom',()=>{
  const g=newGame(4);g.board=Array(CELLS).fill('Q');g.board[6*COLS+2]='#';g.objectives=[{kind:'relics',goal:1}];
  const result=applyClear(g,[],1,()=>.1,{forced:[6*COLS+2,7*COLS+2],createSpecials:false});assert.equal(result.collected,1);assert.equal(result.game.progress.relics,1);assert.equal(result.game.board.includes('#'),false);assert.equal(goalComplete(result.game),true);
});
test('refreshes preserve treasure, terrain and objective progress',()=>{
  const g=newGame(4);g.progress.relics=0;g.ice[3]=2;g.runes[6]=true;g.specials[10]='blast';const refreshed=refreshBoard(g,seededRandom(91));
  assert.deepEqual(refreshed.ice,g.ice);assert.deepEqual(refreshed.runes,g.runes);assert.deepEqual(refreshed.specials,g.specials);assert.equal(refreshed.board.filter(l=>l==='#').length,g.board.filter(l=>l==='#').length);assert.ok(findMoves(refreshed.board,3).length>=3);
});
test('long-word goals count only words meeting the stated length',()=>{
  const g=newGame(5);g.objectives=[{kind:'long',goal:2,minLength:4}];
  const first=applyClear(g,[{word:'CAT',indices:[0,1,2],direction:'across'},{word:'STAR',indices:[7,8,9,10],direction:'across'}],1,()=>.1,{deliberate:true});assert.equal(first.game.progress.long,1);assert.equal(goalComplete(first.game),false);
  const second=applyClear(first.game,[{word:'STONE',indices:[14,15,16,17,18],direction:'across'}],1,()=>.1,{deliberate:true});assert.equal(goalComplete(second.game),true);
});
test('legacy score-based saves upgrade without resetting the board, moves or score',()=>{
  const g=newGame(1);const {objectives,progress,ice,runes,specials,specialsTriggered,campaignVersion,...old}=g;old.version=2;old.score=340;old.moves=16;
  assert.ok(validSave(old));const upgraded=upgradeGame(old);assert.ok(validSave(upgraded));assert.equal(upgraded.score,340);assert.equal(upgraded.moves,16);assert.deepEqual(upgraded.board,old.board);assert.equal(upgraded.objectives[0].kind,'score');
});
test('level 200 finishes the saga without an unreachable level 201',()=>{
  const p={unlocked:200,completed:{}};const result=completeQuest(p,200,9000);assert.equal(result.finished,true);assert.equal(result.earned,false);assert.equal(p.campaignComplete,true);assert.equal(activateNavigation(p),null);assert.equal(p.unlocked,200);
});
