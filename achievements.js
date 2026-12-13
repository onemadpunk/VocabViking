import {goalComplete,objectiveValue,adjacent,findMoves,swapGame,specialArea,minimumWordLength,powerForWord,powerThresholds,COLS,CELLS,gridFor} from './gameplay.js';
import {levelDefinition} from './campaign.js';
import {OUTFITS,outfitProgress,shipProgress,questsCompleted,chapterFor} from './journey.js';

export function runStats(game){
  return {directLong:0,directFive:0,deliberateWords:0,powerCombos:0,forged:0,movesUsed:0,...game.stats};
}
export function starGoals(game){
  const early=game.level<=10,kind=game.objectives.some(g=>g.kind==='combos')?'powerCombos':game.mode==='gentle'||game.level<=3?'directLong':
    ['directLong','directFive','powerCombos','deliberateWords'][(game.level-4)%4];
  const goal={directLong:early?1:2,directFive:1,powerCombos:1,deliberateWords:3}[kind];
  const label={directLong:`Make ${goal} four-letter-or-longer word${goal===1?'':'s'} with your swaps`,directFive:'Make a five-letter word with your swap',powerCombos:'Swap two charged runes together',deliberateWords:'Make 3 words with your swaps'}[kind];
  const score=game.level===1?400:game.level===3?500:Math.max(600,Math.round(game.target*1.5/50)*50);
  return {score,kind,goal,label};
}
export function earnedStars(game){
  if(!goalComplete(game))return 0;
  const target=starGoals(game),scored=game.score>=target.score;
  return 1+Number(scored)+Number(scored&&runStats(game)[target.kind]>=target.goal);
}
export function recordStars(profile,game){
  const stars=earnedStars(game);if(!stars)return 0;
  profile.stars??={};profile.stars[game.level]=Math.max(profile.stars[game.level]||0,stars);
  return profile.stars[game.level];
}
export function comboEffect(game,a,b){
  const {columns:COLS,cells:CELLS}=gridFor(game);
  if(!adjacent(a,b,game)||!game.specials[a]||!game.specials[b])return null;
  const x=game.specials[a],y=game.specials[b];let cells,label,bonus;
  if(x==='blast'&&y==='blast'){
    const row=Math.floor(b/COLS),col=b%COLS;
    cells=Array.from({length:CELLS},(_,i)=>i).filter(i=>Math.abs(Math.floor(i/COLS)-row)<=2&&Math.abs(i%COLS-col)<=2);
    label='TWIN BLAST · 5 × 5';bonus=500;
  }else if(x==='blast'||y==='blast'){
    const line=x==='blast'?y:x,row=Math.floor(b/COLS),col=b%COLS;
    cells=Array.from({length:CELLS},(_,i)=>i).filter(i=>line==='row'?Math.abs(Math.floor(i/COLS)-row)<=1:Math.abs(i%COLS-col)<=1);
    label=line==='row'?'THREE-ROW THUNDER':'THREE-COLUMN THUNDER';bonus=350;
  }else{
    cells=[...specialArea(b,'row',game),...specialArea(b,'column',game)];label='CROSS OF THUNDER';bonus=250;
  }
  return {forced:[...new Set([a,b,...cells])],bonus,label};
}
export function forgeOptions(game,index){
  return findMoves(game.board,Infinity,game.specials,minimumWordLength(game)).filter(move=>move.a===index||move.b===index).map(move=>{
    const neighbour=move.a===index?move.b:move.a,combo=comboEffect(game,index,neighbour);
    const longest=Math.max(0,...move.matches.map(m=>m.word.length));
    const power=powerForWord(game,longest);
    return {index:neighbour,label:combo?combo.label:power==='fury'?'FURY':power==='blast'?'BLAST':power==='line'?(game.forgeDirection==='column'?'COLUMN':'ROW'):'WORD',power:!!combo||!!power};
  });
}
export function lossAdvice(game){
  const remaining=game.objectives.filter(goal=>objectiveValue(game,goal)<goal.goal).map(goal=>({...goal,left:goal.goal-objectiveValue(game,goal)}));
  const goal=remaining.find(g=>g.kind==='relics')||remaining[0];if(!goal)return 'Quest complete!';
  return {relics:`${goal.left} treasure chest${goal.left===1?'':'s'} left. Clear words beneath the treasure to drop it; a blast cannot destroy a chest.`,ice:`${goal.left} ice layer${goal.left===1?'':'s'} left. Make words on or beside the ice; line runes can reach distant patches.`,runes:`${goal.left} buried rune${goal.left===1?'':'s'} left. Match the marked letter itself, or hit it with a power rune.`,long:`${goal.left} longer word${goal.left===1?'':'s'} left. Look for ${goal.minLength}-letter words; Rune Sight favours your quest goal.`,score:`${goal.left.toLocaleString()} points short. Longer words and combining charged runes can help on your next attempt.`,words:`${goal.left} words left to make with your swaps. Cascades score, but only your choices count toward this goal.`,forge:`${goal.left} power runes left to forge. Aim for ${powerThresholds(game).line}+ letters with your swaps.`,powers:`${goal.left} power runes left to trigger. Make a word through a charged stone or combine two charged neighbours.`,combos:`${goal.left} power combinations left. Bring two charged stones together and swap them.`,regional:`${goal.left} region marks left. Open the region button above the board for the rule.`}[goal.kind];
}
export function victorySummary(game){
  if(!goalComplete(game))return '';
  if(game.objectives.length>1)return `${game.objectives.length} goals conquered.`;
  const goal=game.objectives[0],value=objectiveValue(game,goal),s=value===1?'':'s';
  return {score:'Score target smashed.',ice:`${value} ice layer${s} cracked.`,runes:`${value} buried rune${s} found.`,
    relics:`${value} treasure chest${s} delivered.`,long:`${value} long word${s} made with your swaps.`,words:`${value} word${s} made with your swaps.`,
    forge:`${value} power rune${s} forged.`,powers:`${value} power rune${s} fired.`,combos:`${value} power combo${s} unleashed.`,regional:'Regional challenge conquered.'}[goal.kind]||'Quest conquered.';
}
export function lessonFor(game){return `${levelDefinition(game.level).guide||LESSONS[(game.level-1)%LESSONS.length]} ${game.mode==='challenge'?'Viking Legends adds tougher targets and layered ice.':''}`.trim();}
export function powerDescription(game){const p=powerThresholds(game);return `${p.line} letters: line rune · ${p.blast}: blast rune · ${gridFor(game).rows>=p.fury?`${p.fury}+: instant fury.`:'Five words from your swaps: fury.'} Your swaps forge powers; cascades earn points.`;}
export function nextReward(profile){
  if(profile.campaignComplete)return {name:'Saga complete',image:'./assets/longship-5.svg',caption:'200 quests conquered · replay for stars'};
  const options=OUTFITS.map(outfit=>({outfit,...outfitProgress(profile,outfit)})).filter(item=>!item.unlocked).sort((a,b)=>a.remaining-b.remaining);
  if(options.length){const item=options[0];return {...item,name:item.outfit.name,image:item.outfit.image,caption:item.regional?`Sail ${item.remaining} more stop${item.remaining===1?'':'s'}`:`${item.remaining} more quest win${item.remaining===1?'':'s'}`};}
  const ship=shipProgress(profile);return {name:ship.next?.name||'Your next voyage',image:`./assets/longship-${Math.min(10,ship.stage+1)}.svg`,caption:`${ship.questsRemaining} quests to the next chapter`};
}
const FINALES={
  fjord:{kind:'gate',name:'THE FROZEN HARBOUR',intro:'Break the ice seals. Skadi will open the harbour!',finish:'THE HARBOUR IS OPEN!'},
  crystal:{kind:'serpent',name:'THE CRYSTAL SERPENT',intro:'Light the ancient runes to guide the serpent home.',finish:'THE SERPENT RETURNS TO THE DEEP!'},
  snow:{kind:'gate',name:'THE FROSTBOUND PASS',intro:'Crack the frozen seals to open the mountain pass.',finish:'THE MOUNTAIN PASS IS CLEAR!'},
  volcano:{kind:'volcano',name:'THE EMBER GATE',intro:'Charge the cooling runes to cross the lava passage.',finish:'THE LAVA PASSAGE IS SAFE!'},
  aurora:{kind:'serpent',name:'GUARDIAN OF THE LIGHTS',intro:'Restore the sky runes and earn the guardian’s blessing.',finish:'THE NORTHERN SKY AWAKENS!'},
  lagoon:{kind:'volcano',name:'THE STEAMING STRAITS',intro:'Wake the water runes to clear a path through the steam.',finish:'THE STRAITS ARE CLEAR!'}
};
export function finaleFor(game){return !game.daily&&levelDefinition(game.level).finale?FINALES[chapterFor(game.level).theme]:null;}
export const LESSONS=[
  'Spell across or down. Stone colours show letter points; colours never need to match.',
  'Ice cracks when words hit on or beside it. Aim at an icy patch.',
  'Longer words forge powers. Open Tools for the word lengths in your mode.',
  'Clear below treasure to make it fall. Powers do not destroy chests.',
  'Long-word goals count your own swaps. Cascades still earn points.',
  'Save a charged stone until another is nearby, then swap them together.',
  'Complete the chapter goal to summon Skadi’s finishing strike.',
  'Buried runes need a direct hit on their marked letters. Powers count too.',
  'Choose the direction of a line rune in Tools before forging it.',
  'One star continues the adventure. Replay for extra stars when you want a challenge.'
];
