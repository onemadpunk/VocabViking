import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareJourney, completeQuest, activateNavigation, runeBalance, chapterFor, shipProgress, availableOutfits, equippedOutfit, equipOutfit, OUTFITS, outfitProgress } from '../journey.js';
const fresh=()=>({unlocked:1,completed:{}});
test('a win earns one rune and the next stop stays locked until activation',()=>{
  const p=fresh();assert.equal(completeQuest(p,1,1800).earned,true);assert.equal(p.unlocked,1);assert.equal(runeBalance(p),1);assert.deepEqual(p.navigation.pending,{from:1,to:2});
  const trip=activateNavigation(p);assert.equal(trip.to,2);assert.equal(p.unlocked,2);assert.equal(runeBalance(p),0);assert.equal(p.navigation.pending,null);
});
test('replays and repeated activation cannot farm runes or skip stops',()=>{
  const p=fresh();completeQuest(p,1,1700);assert.equal(completeQuest(p,1,1900).earned,false);assert.equal(runeBalance(p),1);activateNavigation(p);assert.equal(activateNavigation(p),null);assert.equal(completeQuest(p,1,2100).earned,false);assert.equal(completeQuest(p,3,2200).earned,false);assert.equal(p.unlocked,2);assert.equal(runeBalance(p),0);assert.equal(p.completed[1],2100);
});
test('a pending rune survives a save and reload without duplicate rewards',()=>{
  const p=fresh();completeQuest(p,1,1600);const reloaded=JSON.parse(JSON.stringify(p));prepareJourney(reloaded);assert.equal(runeBalance(reloaded),1);assert.equal(completeQuest(reloaded,1,1600).earned,false);assert.equal(activateNavigation(reloaded).to,2);assert.equal(activateNavigation(reloaded),null);
});
test('seven quests restore the first ship part and unlock the next region',()=>{
  const p=fresh();for(let level=1;level<=7;level++){completeQuest(p,level,2000);const trip=activateNavigation(p);assert.equal(trip.newChapter,level===7);}
  assert.equal(p.unlocked,8);assert.equal(shipProgress(p).stage,1);assert.equal(shipProgress(p).part,'Hull reinforced');assert.equal(chapterFor(8).name,'Crystalwild Caverns');assert.equal(runeBalance(p),0);
});
test('legacy progress migrates without relocking completed routes',()=>{
  const p={unlocked:9,completed:{1:1400,7:2000,8:2500}};prepareJourney(p);assert.equal(p.unlocked,9);assert.equal(runeBalance(p),0);assert.equal(shipProgress(p).stage,1);completeQuest(p,9,3000);assert.equal(runeBalance(p),1);assert.equal(activateNavigation(p).to,10);
});
test('restoration milestones continue and every new region has a next stop',()=>{
  const p=fresh();for(let level=1;level<=42;level++){completeQuest(p,level,10000);assert.ok(activateNavigation(p));}
  assert.equal(shipProgress(p).stage,6);assert.equal(shipProgress(p).chapters,6);assert.equal(chapterFor(p.unlocked).number,7);assert.equal(runeBalance(p),0);
});
test('invalid navigation data cannot unlock a distant node',()=>{
  const p=fresh();p.navigation={version:1,earned:1,used:0,pending:{from:1,to:50}};prepareJourney(p);assert.equal(activateNavigation(p),null);assert.equal(p.unlocked,1);
});
test('outfit rewards unlock at three and ten unique quest wins, without spending travel runes',()=>{
  const p=fresh();assert.deepEqual(availableOutfits(p).map(o=>o.id),['raider']);assert.equal(equipOutfit(p,'stormguard'),false);
  for(let level=1;level<=10;level++){
    const reward=completeQuest(p,level,2000);
    if(level===3)assert.deepEqual(reward.outfits.map(o=>o.id),['stormguard']);
    if(level===10)assert.deepEqual(reward.outfits.map(o=>o.id),['ember']);
    const balance=runeBalance(p);if(level===3){assert.equal(equipOutfit(p,'stormguard'),true);assert.equal(runeBalance(p),balance);}
    activateNavigation(p);
  }
  assert.equal(equipOutfit(p,'ember'),true);assert.equal(equippedOutfit(p).id,'ember');assert.equal(runeBalance(p),0);
});
test('costume selection survives reload; replays and locked IDs never grant outfits',()=>{
  const p=fresh();completeQuest(p,1,1500);activateNavigation(p);completeQuest(p,1,2000);assert.equal(equipOutfit(p,'stormguard'),false);assert.equal(equipOutfit(p,'missing'),false);p.outfit='ember';assert.equal(equippedOutfit(p).id,'raider');
  completeQuest(p,2,2000);activateNavigation(p);completeQuest(p,3,2000);equipOutfit(p,'stormguard');const loaded=JSON.parse(JSON.stringify(p));assert.equal(equippedOutfit(loaded).id,'stormguard');
});
test('regional outfits unlock on arrival, after their navigation rune is activated',()=>{
  const p=fresh(),arrivals=new Map([[15,'winter'],[22,'ashrunner'],[36,'lagoon']]);
  for(let level=1;level<=35;level++){
    const expected=arrivals.get(level+1);
    completeQuest(p,level,2000);
    if(expected)assert.equal(equipOutfit(p,expected),false,`not before sailing to level ${level+1}`);
    const route=activateNavigation(p);
    assert.deepEqual(route.outfits.map(o=>o.id),expected?[expected]:[]);
    if(expected){assert.equal(equipOutfit(p,expected),true);assert.equal(runeBalance(p),0);}
  }
  assert.equal(chapterFor(36).name,'Blue Lagoon');assert.equal(equippedOutfit(p).id,'lagoon');
});
test('regional outfit access survives revisits and save reloads',()=>{
  const p={unlocked:22,completed:{},outfit:'winter'};prepareJourney(p);
  assert.equal(equippedOutfit(p).id,'winter');assert.equal(equipOutfit(p,'ashrunner'),true);
  const loaded=JSON.parse(JSON.stringify(p));assert.equal(equippedOutfit(loaded).id,'ashrunner');
  const lagoon=OUTFITS.find(o=>o.id==='lagoon'),progress=outfitProgress(loaded,lagoon);
  assert.equal(progress.unlocked,false);assert.equal(progress.target,36);assert.match(progress.requirement,/Blue Lagoon/);
  assert.equal(equipOutfit(loaded,'lagoon'),false);
});
test('adding Blue Lagoon preserves existing region positions and earlier outfit rewards',()=>{
  assert.equal(chapterFor(15).name,'Stormbreak Ridge');assert.equal(chapterFor(22).name,'Emberhold Ruins');assert.equal(chapterFor(29).name,'The Northern Lights');
  const p={unlocked:15,completed:{},outfit:'stormguard'};prepareJourney(p);assert.equal(equippedOutfit(p).id,'stormguard');assert.ok(availableOutfits(p).some(o=>o.id==='winter'));
});
