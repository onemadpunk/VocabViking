// The opening voyage repeats one action before teaching obstacles.
export const VOYAGE_LENGTH=5;
export const VOYAGE_PARTS=['Oak hull','Mast','Sail','Shieldwall','Voyage banner'];
export function isFirstVoyage(game){return !game.daily&&game.campaignVersion>=6&&game.level>=1&&game.level<=VOYAGE_LENGTH;}
export function firstVoyageProgress(profile){
  const stage=Math.min(VOYAGE_LENGTH,Math.max(0,profile.unlocked-1,...VOYAGE_PARTS.map((_,i)=>profile.completed?.[i+1]>0?i+1:0)));
  return {stage,total:VOYAGE_LENGTH,part:VOYAGE_PARTS[stage-1]||null,next:VOYAGE_PARTS[stage]||null,image:`./assets/first-voyage-${stage}.svg`};
}
export function startVoyageHammer(profile,game){
  if(!isFirstVoyage(game)||game.level!==1||profile.unlocked!==1||profile.completed?.[1]||profile.firstHammerStarted||game.stats?.movesUsed)return false;
  game.charge=Math.max(4,game.charge);profile.firstHammerStarted=true;return true;
}
// Transfer once, when entering the consecutive quest. Resuming uses its own save.
// Replays, retries, daily expeditions and difficulty changes cannot duplicate it.
export function carryVoyagePower(previous,next){
  if(!previous||previous.daily||next.daily||previous.status!=='won'||previous.mode!==next.mode||next.level!==previous.level+1)return false;
  next.charge=Math.max(next.charge,previous.charge);next.smashes=Math.max(next.smashes,previous.smashes);return true;
}
