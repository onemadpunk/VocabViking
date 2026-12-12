import {newGame,makeBoard,validSave,goalComplete,minimumWordLength,gridFor} from './gameplay.js';
import {seededRandom} from './campaign.js';
import {earnedStars,runStats} from './achievements.js';

export function dayKey(date=new Date()){return date.toISOString().slice(0,10);}
export function validDay(day){return typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day;}
export function daySeed(day){if(!validDay(day))throw new Error('Invalid expedition date');return [...day].reduce((seed,char)=>(Math.imul(seed,31)+char.charCodeAt(0))>>>0,52631);}
export function newExpedition(day=dayKey(),mode='family',layout='classic'){
  const seed=daySeed(day),slot=seed%3,game=newGame(5,mode,layout),random=seededRandom(seed);
  game.board=makeBoard(5,random,{minWordLength:minimumWordLength(game),mode,layout});game.ice.fill(0);game.runes.fill(false);game.specials={};
  const cells=gridFor(game).id==='compact'?[7,9,10,19,21,22,25,27]:[8,10,12,22,24,26,36,38];
  if(slot===0){game.objectives=[{kind:'score',goal:mode==='gentle'?700:1000}];game.target=game.objectives[0].goal;}
  if(slot===1){cells.forEach(i=>game.ice[i]=1);game.objectives=[{kind:'ice',goal:cells.length}];game.target=900;}
  if(slot===2){cells.slice(0,5).forEach(i=>game.runes[i]=true);game.objectives=[{kind:'runes',goal:5}];game.target=900;}
  game.moves=mode==='gentle'?22:mode==='challenge'?12:16;
  game.daily={date:day,rngState:(seed^0xDA17)>>>0,title:['THE SUNKEN HOARD','FROSTFIRE COVE','THE LOST RUNESTONES'][slot]};
  return game;
}
export function runRandom(game){
  game.campaignRandom??={seed:(game.level*7919^game.score^game.moves)>>>0,rngState:(game.level*7919^game.score^game.moves)>>>0};
  const state=game.daily||game.campaignRandom;
  return ()=>{state.rngState=(Math.imul(1664525,state.rngState)+1013904223)>>>0;return state.rngState/4294967296;};
}
export function expeditionProgress(profile){
  const days=profile.expeditions?.days||{};
  const completed=Object.entries(days).filter(([day,record])=>validDay(day)&&record&&Number.isFinite(record.score)&&record.score>0).length;
  const next=completed<5?{target:5,name:'Starlight sail'}:completed<12?{target:12,name:'Aurora shields'}:null;
  return {completed,next,remaining:next?next.target-completed:0};
}
export function completeExpedition(profile,game){
  if(!game.daily||!validSave(game)||!goalComplete(game))return {earned:false};
  profile.expeditions??={};profile.expeditions.days??={};
  const before=expeditionProgress(profile).completed,day=game.daily.date,previous=profile.expeditions.days[day];
  const record={score:Math.max(previous?.score||0,game.score),stars:Math.max(previous?.stars||0,earnedStars(game)),challenge:!!previous?.challenge||runStats(game).directLong>=2};
  profile.expeditions.days[day]=record;
  const after=expeditionProgress(profile).completed;
  return {earned:!previous,record,reward:before<5&&after>=5?'Starlight sail':before<12&&after>=12?'Aurora shields':null};
}
export function expeditionShare(game){return `VocabViking · ${game.daily.date} · ${game.mode}\n${game.score.toLocaleString('en-GB')} points · ${earnedStars(game)} stars · ${runStats(game).movesUsed} swaps\n${runStats(game).directLong>=2?'✓':'○'} Optional: two 4+ letter words with your swaps\nSame date + difficulty + board size = same opening and refill sequence.`;}
