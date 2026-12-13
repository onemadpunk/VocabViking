import {newGame,analyzeSwap,swapGame,applyClear,wordsFor,needsVikingVibes,refreshBoard,goalComplete,gridFor,canMakeQuestProgress,objectiveValue} from './gameplay.js';
import {comboEffect,runStats} from './achievements.js';
import {runRandom} from './expedition.js';
import {directWordFirst} from './word-feedback.js';

export function proofStart(level,mode,layout,seed){const g=newGame(level,mode,layout);if(seed!==undefined)g.campaignRandom={seed,rngState:seed};return g;}
export function stateFingerprint(game){let h=2166136261;for(const c of JSON.stringify([game.board,game.objectives,game.progress,game.region,game.ice,game.runes,game.specials,game.score,game.moves,game.charge,game.shuffles,game.stats,game.campaignRandom]))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(16);}
export function playProofAction(source,action,{inspectRecovery=false}={}){
  let g=structuredClone(source);if(g.status!=='playing'||g.moves<=0||goalComplete(g))throw Error('Action after quest finished');
  const [kind,a,b]=action,{columns,cells}=gridFor(g);let matches=[],options={},waves=0,vibes=0;
  if(kind===0){
    const move=analyzeSwap(g.board,a,b,g.specials,g.mode==='gentle'?3:4);if(!move)throw Error(`Illegal swap ${a}/${b}`);
    const combo=comboEffect(g,a,b);g=swapGame(g,a,b);g.moves--;g.stats={...runStats(g),movesUsed:runStats(g).movesUsed+1,powerCombos:runStats(g).powerCombos+Number(!!combo)};
    matches=directWordFirst(move.matches,a,b);options={...combo,anchors:[b,a],deliberate:true};
  }else if(kind===1){
    if(!Number.isInteger(a)||a<0||a>=cells)throw Error('Invalid smash target');
    if(g.smashes>0)g.smashes--;else if(g.charge>=5)g.charge=0;else throw Error('Smash not earned');
    const forced=Array.from({length:cells},(_,i)=>i).filter(i=>Math.floor(i/columns)===Math.floor(a/columns)||i%columns===a%columns);
    g=applyClear(g,[],1,runRandom(g),{forced,bonus:400,createSpecials:false}).game;matches=wordsFor(g);waves++;
  }else if(kind===2){if(g.shuffles<=0)throw Error('Shuffle not available');g.shuffles--;g=refreshBoard(g,runRandom(g));}
  else throw Error('Unknown action');
  let chain=1;while((matches.length||options.forced?.length)&&chain<=8){g=applyClear(g,matches,chain,runRandom(g),options).game;options={};matches=wordsFor(g);chain++;waves++;}
  let recovery=null;
  if(needsVikingVibes(g)){if(inspectRecovery)recovery={board:[...g.board],mode:g.mode,level:g.level,layout:g.layout,charge:g.charge,moves:g.moves,goals:g.objectives.filter(goal=>goal.goal>objectiveValue(g,goal)).map(goal=>goal.kind),formed:wordsFor(g).length};g=refreshBoard(g,runRandom(g));vibes++;}
  if(goalComplete(g))g.status='won';else if(g.moves<=0)g.status='lost';
  if(g.status==='playing'&&!canMakeQuestProgress(g))throw Error('Settled board has no quest-progress move');
  return {game:g,waves,vibes,...(inspectRecovery?{recovery}:{})};
}
export function verifyRoute(level,mode,layout,route){
  if(!route||!Number.isSafeInteger(route.seed)||!Array.isArray(route.actions))throw Error('Missing route');
  let g=proofStart(level,mode,layout,route.seed),waves=0,vibes=0;
  if(stateFingerprint(g)!==route.start)throw Error('Opening or rules changed');
  for(const action of route.actions){const result=playProofAction(g,action);g=result.game;waves+=result.waves;vibes+=result.vibes;}
  if(!goalComplete(g)||g.status!=='won'||g.moves<0)throw Error('Route does not win');
  if(stateFingerprint(g)!==route.finish)throw Error('Refills or outcome changed');
  return {game:g,waves,vibes};
}
