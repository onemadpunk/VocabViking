import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,smartRefill,wordsFor,canMakeQuestProgress} from '../gameplay.js';
import {stoneTier} from '../stone-values.js';
import {createsNewClumps} from '../letter-quality.js';
import {createBackup,readBackup,restoreBackup,undoRestore,BACKUP_LIMIT} from '../save-backup.js';
import {loadWordbook,wordMeaning,wordEntry} from '../wordbook.js';
import {GUIDE_WORDS} from '../familiar-words.js';
import {DEFINITIONS} from '../word-definitions.js';

function adventure(){return {mode:'family',sound:false,scout:true,profiles:{family:{unlocked:4,completed:{1:800,2:900,3:600},stars:{1:2,2:1},bonuses:{1:{guesses:['STONE'],solved:false}},reward:1,outfit:'stormguard',shipStyle:{sail:'heritage',shields:'oak'},navigation:{version:1,earned:3,used:3,pending:null},run:newGame(4,'family','compact'),expeditions:{days:{'2026-12-13':{score:1400,stars:2,challenge:true}}}}}};}
function storage(){const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};}
test('letter points determine the same colour everywhere, with no reliance on colour for rules',()=>{
  for(const letters of ['AEILNORSTU','DG','BCMP','FHVWY','K','JX','QZ'])assert.equal(new Set([...letters].map(l=>stoneTier(l).colour)).size,1);
  assert.equal(stoneTier('A').colour,'sapphire');assert.equal(stoneTier('B').colour,'emerald');assert.equal(stoneTier('F').colour,'amethyst');assert.equal(stoneTier('J').colour,'amber');assert.equal(stoneTier('Q').colour,'ruby');assert.equal(stoneTier('#'),null);
});
test('adventure backup round trips quest, daily rewards, navigation, cosmetics and preferences',()=>{
  const data=adventure();data.profiles.gentle={unlocked:1,completed:{},run:newGame(1,'gentle')};
  assert.deepEqual(readBackup(createBackup(data)).data,JSON.parse(JSON.stringify(data)));
});
test('invalid files are rejected before changing an adventure',()=>{
  const data=adventure(),s=storage(),key='save';s.setItem(key,JSON.stringify(data));
  for(const mutate of [d=>d.mode='constructor',d=>d.regionLessons='bad',d=>d.boardSize='giant',d=>d.profiles.family.shipStyle='bad',d=>d.profiles.family.run.score=1.5,d=>d.profiles.family.run.objectives[0].goal=.5,d=>d.profiles.family.run.board[0]='<',d=>d.profiles.family.run.specials={'-1':'blast'},d=>d.profiles.family.run.mode='gentle',d=>d.profiles.family.unlocked=201,d=>d.profiles.family.navigation.used=100,d=>d.profiles.family.stars[1]=4]){
    const copy=structuredClone(data);mutate(copy);const file=JSON.stringify({format:'VocabViking adventure',version:1,savedAt:new Date().toISOString(),data:copy});
    assert.throws(()=>restoreBackup(s,key,file));assert.equal(s.getItem(key),JSON.stringify(data));
  }
  for(const text of ['bad',JSON.stringify(data),'x'.repeat(BACKUP_LIMIT+1),'{"format":"VocabViking adventure","version":1,"savedAt":"2026-12-13","data":{"__proto__":{}}}'])assert.throws(()=>readBackup(text));
});
test('restore keeps a recovery copy, undo restores it exactly, and quota errors preserve current data',()=>{
  const s=storage(),key='save',before=JSON.stringify(adventure());s.setItem(key,before);
  const other=adventure();other.profiles.family.unlocked=5;other.profiles.family.run=newGame(5,'family');
  restoreBackup(s,key,createBackup(other));assert.equal(JSON.parse(s.getItem(key)).profiles.family.unlocked,5);undoRestore(s,key);assert.equal(s.getItem(key),before);
  const failing={...s,setItem:(k,v)=>{if(k===key)throw Error('quota');s.setItem(k,v);}};assert.throws(()=>restoreBackup(failing,key,createBackup(other)));assert.equal(s.getItem(key),before);
});
test('all familiar guidance words have offline meanings; imported senses are labelled and filtered',async()=>{
  await loadWordbook();for(const word of GUIDE_WORDS)assert.ok(wordMeaning(word),word);
  for(const w of ['RIVERS','SAFE','LEGS','GEED','CHILDREN','WENT'])assert.ok(wordEntry(w).meaning,w);
  assert.ok(Object.keys(DEFINITIONS).length>30000);assert.match(wordEntry('BICYCLE').source,/WordNet/);
  assert.ok(!wordMeaning('QZXQZX'));assert.match(wordMeaning('MICE'),/mouse/);
  assert.match(wordMeaning('HOPPED'),/hop:/i);assert.doesNotMatch(wordMeaning('HOPPED'),/hope:/i);assert.ok(wordMeaning('NEWS'));assert.equal(wordMeaning('PLANTES'),'');
  for(const meaning of Object.values(DEFINITIONS))assert.doesNotMatch(meaning,/\b(penis|vagina|intercourse|pornography|masturbation|obscene|vulgar|derogatory)\b/i);
});
test('quest refill repair never changes survivors, powers or terrain and legacy refills stay deterministic',()=>{
  const game=newGame(5,'family','compact');game.board.fill('Q');game.board.splice(0,6,...'FROQST');game.board[8]='A';game.specials={30:'row'};
  const before=structuredClone(game),drops=Array.from({length:18},(_,to)=>({to,isNew:true}));
  const fixed=smartRefill(game,drops,()=>.31);
  assert.deepEqual(game,before);assert.deepEqual(fixed.board.slice(18),before.board.slice(18));assert.deepEqual(fixed.specials,before.specials);assert.deepEqual(fixed.ice,before.ice);assert.equal(wordsFor(fixed).length,0);assert.ok(canMakeQuestProgress(fixed));
  const legacy={...game};delete legacy.refillVersion;
  assert.deepEqual(smartRefill(legacy,drops,()=>.31),smartRefill(legacy,drops,()=>.31));assert.equal(createsNewClumps(before.board,fixed.board),false);
});
