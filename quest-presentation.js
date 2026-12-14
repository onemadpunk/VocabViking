import {objectiveValue,goalComplete,smashSetup,questMoves,powerThresholds} from './gameplay.js';

export function questPresentation(game){
  const remaining=game.objectives.filter(goal=>objectiveValue(game,goal)<goal.goal),goal=remaining.find(goal=>goal.kind!=='score')||remaining[0];
  if(!goal)return {headline:'QUEST COMPLETE!',instruction:'Let the last stones land · your voyage is ready',mixed:game.objectives.length>1};
  const left=goal.goal-objectiveValue(game,goal),plural=left===1?'':'S';
  const region=game.region?.kind,regionNoun={crystal:'CRYSTAL',snow:'SNOW SEAL',volcano:'VENT',aurora:'SKY RUNE',lagoon:'STEAM VENT'}[region]||'REGION TARGET';
  const regionInstruction={crystal:'Make words through glowing crystals',snow:'Make words on or beside snow seals',volcano:`Make ${game.region?.longLength}+ letters with your own swaps`,aurora:'Make words through linked sky runes',lagoon:'Make words through steaming vents'}[region]||'Make words through the marked stones';
  const captions={score:[`${left.toLocaleString()} POINT${plural} LEFT`,'Score with words, cascades and powers'],ice:[`${left} ICE LAYER${plural} LEFT`,'Make words on or beside the ice'],runes:[`${left} RUNE${plural} LEFT`,'Make words through the marked letters'],relics:[`${left} CHEST${plural} LEFT`,'Clear letters below the chest · drop it to the bottom'],long:[`${left} LONG WORD${plural} LEFT`,`Make ${goal.minLength}+ letters with your own swaps`],words:[`${left} WORD${plural} LEFT`,'Make words with your swaps · cascades are extra'],forge:[`${left} POWER${plural} TO FORGE`,`Make ${powerThresholds(game).line}+ letters with your own swaps`],powers:[`${left} POWER${plural} TO FIRE`,Object.keys(game.specials).length?'Use a charged letter in a word or combine two':`Make ${powerThresholds(game).line}+ letters to forge, then fire the rune`],combos:[`${left} POWER COMBO${plural} LEFT`,'Swap two touching charged runes together'],regional:[`${left} ${regionNoun}${plural} LEFT`,regionInstruction]};
  let [headline,instruction]=captions[goal.kind]||['FINISH YOUR QUEST','Make words to complete the marked goal'];
  const setup=smashSetup(game);
  if(setup&&!questMoves(game).length)instruction=`Make ${setup.wordsLeft} more word${setup.wordsLeft===1?'':'s'} to charge Smash for this goal`;
  else if((game.charge>=5||game.smashes>0)&&goal.kind==='relics')instruction='Smash is ready · hit the gold column below the chest';
  return {headline,instruction,mixed:game.objectives.length>1,complete:goalComplete(game)};
}
