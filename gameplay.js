import { WORDS,FAMILIAR_WORDS } from './words.js';
import {COLS,ROWS,CELLS,MODES,adjacent,swap,findWords,collapse,scoreMatches,letterValue,randomLetter,feedback} from './swap-engine.js';
import {levelDefinition,layoutCells,seededRandom,CAMPAIGN_VERSION} from './campaign.js';
import {CAMPAIGN_BOARDS,EXPLORER_BOARDS,CHALLENGE_BOARDS} from './campaign-boards.js';
export {COLS,ROWS,CELLS,MODES,adjacent,swap,findWords,collapse,scoreMatches,letterValue,randomLetter,feedback};
const COMMON=[...FAMILIAR_WORDS];
export const FAMILIAR_CHOICES=2;
export function familiarMoves(game,limit=Infinity){return findMoves(game.board,Infinity,game.specials,minimumWordLength(game)).filter(move=>move.matches.some(match=>FAMILIAR_WORDS.has(match.word))).slice(0,limit);}
export function needsVikingVibes(game){return !goalComplete(game)&&game.moves>0&&(wordsFor(game).length>0||familiarMoves(game,1).length===0);}
export function ensureFamiliarBoard(game,rng=Math.random){return game.status==='playing'&&needsVikingVibes(game)?refreshBoard(game,rng):game;}
export const minimumWordLength=gameOrMode=>(typeof gameOrMode==='string'?gameOrMode:gameOrMode.mode)==='gentle'?3:4;
export const wordsFor=game=>findWords(game.board,minimumWordLength(game));
export function powerThresholds(gameOrMode){const mode=typeof gameOrMode==='string'?gameOrMode:gameOrMode.mode;return mode==='gentle'?{line:4,blast:5,fury:6}:{line:5,blast:6,fury:7};}
export function powerForWord(gameOrMode,length){const p=powerThresholds(gameOrMode);return length>=p.fury?'fury':length>=p.blast?'blast':length>=p.line?'line':null;}
function weakSpots(word,min=3){
  const parts=[];for(let start=0;start<=word.length-min;start++)for(let end=start+min;end<=word.length;end++)if(WORDS.has(word.slice(start,end)))parts.push([start,end]);
  return [...word].map((_,i)=>i).filter(i=>parts.every(([start,end])=>i>=start&&i<end));
}
export function analyzeSwap(board,a,b,specials={},min=3){
  if(!adjacent(a,b)||board[a]==='#'||board[b]==='#')return null;
  const combo=!!(specials[a]&&specials[b]);
  if(board[a]===board[b]&&!combo)return null;
  const matches=findWords(swap(board,a,b),min).filter(m=>m.indices.includes(a)||m.indices.includes(b));
  return matches.length||combo?{a,b,matches,combo}:null;
}
export function findMoves(board,limit=Infinity,specials={},min=3){
  const moves=[];
  for(let a=0;a<CELLS;a++)for(const b of [a+1,a+COLS]){
    const move=analyzeSwap(board,a,b,specials,min);
    if(move){moves.push(move);if(moves.length>=limit)return moves;}
  }
  return moves;
}
export function boardCounts(game){
  const moves=findMoves(game.board,Infinity,game.specials,minimumWordLength(game));
  return {words:wordsFor(game).length,wordSwaps:moves.filter(m=>m.matches.length).length,comboSwaps:moves.filter(m=>m.combo||m.matches.length>1).length,familiarSwaps:moves.filter(m=>m.matches.some(match=>FAMILIAR_WORDS.has(match.word))).length};
}
export function findMove(board,min=3,specials={}){return findMoves(board,1,specials,min)[0]||null;}
export function makeBoard(level=1,rng=Math.random,options={}){
  const def=levelDefinition(level),min=options.minWordLength||3,tokens=new Set(options.relics||[]),fallback=seededRandom(def.seed^0xCA7);
  for(let attempt=0;attempt<180;attempt++){
    const random=attempt<100?rng:fallback,board=Array.from({length:CELLS},()=>randomLetter(random)),locked=new Set(tokens),patterns=[];
    tokens.forEach(i=>board[i]='#');
    const pool=COMMON.filter(w=>w.length>=min&&w.length<=def.maxWordLength&&weakSpots(w,min).length);
    const vertical=def.orientation?def.orientation==='down':(level+attempt)%2===0;
    for(let band=0;band<3;band++){
      let planted=false;
      for(let tries=0;tries<30&&!planted;tries++){
        const teachingPool=def.kind==='long'&&band<2?pool.filter(w=>w.length>=def.objective.minLength):pool;
        const planned=(options.mode==='gentle'?def.gentleWords:def.words)?.[band];
        const word=planned&&FAMILIAR_WORDS.has(planned)&&weakSpots(planned,min).length?planned:teachingPool[Math.floor(random()*teachingPool.length)],spots=weakSpots(word,min),spot=spots[Math.floor(random()*spots.length)];
        const start=Math.floor(random()*((vertical?ROWS:COLS)-word.length+1));
        const line=attempt<10?band*3:Math.floor(random()*(vertical?COLS:ROWS)),indices=[...word].map((_,i)=>vertical?(start+i)*COLS+line:line*COLS+start+i);
        const a=indices[spot],b=vertical?a+(line===COLS-1?-1:1):a+(line===ROWS-1?-COLS:COLS);
        if(indices.some(i=>tokens.has(i))||tokens.has(b)||locked.has(b)||indices.some(i=>locked.has(i)))continue;
        indices.forEach((i,j)=>{board[i]=word[j];locked.add(i);});
        board[b]=word[spot];locked.add(b);let wrong=randomLetter(random);if(wrong===board[b])wrong=board[b]==='X'?'Z':'X';board[a]=wrong;
        patterns.push({a,b,word});planted=true;
      }
    }
    if(patterns.length<3)continue;
    // Repair accidental words without disturbing any of the three intended swaps.
    for(let repair=0;repair<24;repair++){
      const matches=findWords(board,min);if(!matches.length)break;
      let changed=false;for(const match of matches){const cells=match.indices.filter(i=>!locked.has(i));if(cells.length){board[cells[Math.floor(random()*cells.length)]]=randomLetter(random);changed=true;}}
      if(!changed)break;
    }
    if(findWords(board,min).length)continue;
    if(patterns.every(p=>findWords(swap(board,p.a,p.b),min).some(m=>m.word===p.word)))return board;
  }
  throw new Error(`Could not construct a quiet, playable board for level ${level}`);
}
export function newGame(level=1,mode='family'){
  if(!MODES[mode])mode='family';const def=levelDefinition(level),objective=def.objective;
  const ice=Array(CELLS).fill(0),runes=Array(CELLS).fill(false),relics=[];
  const count=objective.ice??(def.kind==='ice'?objective.goal:0),runeCount=objective.runes??(def.kind==='runes'?objective.goal:0);
  const cells=layoutCells(def,count+runeCount);cells.slice(0,count).forEach((i,j)=>ice[i]=(mode==='challenge'||def.chapter>7&&mode!=='gentle'&&j%4===0)?2:1);cells.slice(count).forEach(i=>runes[i]=true);
  if(mode==='challenge')cells.slice(count).forEach(i=>ice[i]=1);
  if(def.kind==='relics')for(let i=0;i<objective.goal;i++)relics.push((def.chapter<3?5:2)*COLS+[2,5,0][i]);
  const goals=def.kind==='mixed'?[{kind:'ice',goal:ice.reduce((a,b)=>a+b,0)},{kind:'runes',goal:runeCount}]:
    def.kind==='ice'?[{kind:'ice',goal:ice.reduce((a,b)=>a+b,0)}]:
    [{...objective,minLength:def.kind==='long'?(mode==='gentle'?4:mode==='challenge'&&def.id>20?6:objective.minLength):objective.minLength}];
  if(def.deliberateGoal)goals.push({kind:'words',goal:def.deliberateGoal+(mode==='challenge'?1:0)});
  if(def.kind==='score')goals[0].goal=Math.round(goals[0].goal*(mode==='gentle'?.85:mode==='challenge'?1.6:1));
  if(mode==='challenge'&&['words','forge','powers','long'].includes(def.kind))goals[0].goal+=1;
  const target=def.kind==='score'?goals[0].goal:900+Math.floor((def.id-1)/7)*45;
  const bank=mode==='gentle'?EXPLORER_BOARDS:mode==='challenge'?CHALLENGE_BOARDS:CAMPAIGN_BOARDS;
  const board=bank[def.id-1]?.split('')||makeBoard(def.id,seededRandom(def.seed),{relics,minWordLength:minimumWordLength(mode)});
  return {version:3,campaignVersion:CAMPAIGN_VERSION,level:def.id,mode,board,score:0,target,moves:def.moves+(mode==='gentle'?6:mode==='challenge'?-3:0),charge:0,hints:mode==='gentle'?5:3,shuffles:2,smashes:0,found:[],bestCascade:0,status:'playing',objectives:goals,progress:{ice:0,runes:0,relics:0,long:0},ice,runes,specials:{...def.specials},specialsTriggered:0,forgeDirection:'row',stats:{directLong:0,directFive:0,deliberateWords:0,powerCombos:0,forged:0,movesUsed:0}};
}
export function upgradeGame(game){
  if(game.version===2)game={...game,version:3,campaignVersion:0,objectives:[{kind:'score',goal:game.target}],progress:{ice:0,runes:0,relics:0,long:0},ice:Array(CELLS).fill(0),runes:Array(CELLS).fill(false),specials:{},specialsTriggered:0};
  if(!game.daily&&game.status==='playing'&&game.campaignVersion>0&&game.campaignVersion<CAMPAIGN_VERSION&&game.score===0&&!game.stats?.movesUsed&&game.found.length===0&&!Object.values(game.progress).some(Boolean)){
    const fresh=newGame(game.level,game.mode);
    return {...fresh,hints:Math.min(game.hints,fresh.hints),shuffles:Math.min(game.shuffles,fresh.shuffles),smashes:game.smashes,charge:game.charge,forgeDirection:game.forgeDirection||fresh.forgeDirection};
  }
  if(game.status==='playing'&&needsVikingVibes(game))return refreshBoard(game,seededRandom((game.daily?.rngState??levelDefinition(game.level).seed)^game.score^game.moves));
  return game;
}
export function objectiveValue(game,goal){return goal.kind==='score'?game.score:goal.kind==='words'?game.stats?.deliberateWords||0:goal.kind==='forge'?game.stats?.forged||0:goal.kind==='powers'?game.specialsTriggered||0:goal.kind==='combos'?game.stats?.powerCombos||0:game.progress?.[goal.kind]||0;}
export function goalComplete(game){return game.objectives.every(goal=>objectiveValue(game,goal)>=goal.goal);}
export function objectiveLabel(goal){return {score:`Score ${goal.goal.toLocaleString()} points`,ice:`Crack ${goal.goal} ice layers`,runes:`Unearth ${goal.goal} runes`,relics:`Land ${goal.goal} treasure${goal.goal===1?'':' chests'}`,long:`Make ${goal.goal} ${goal.minLength}+-letter words · your swaps`,words:`Make ${goal.goal} words with your swaps`,forge:`Forge ${goal.goal} power rune${goal.goal===1?'':'s'}`,powers:`Trigger ${goal.goal} power rune${goal.goal===1?'':'s'}`,combos:`Combine ${goal.goal} pair${goal.goal===1?'':'s'} of power runes`}[goal.kind];}
export function objectiveSummary(game){return game.objectives.map(goal=>`${objectiveLabel(goal)} · ${Math.min(goal.goal,objectiveValue(game,goal))}/${goal.goal}`).join(' + ');}
export function objectivePercent(game){return game.objectives.reduce((sum,goal)=>sum+Math.min(1,objectiveValue(game,goal)/goal.goal),0)/game.objectives.length*100;}
export function swapGame(game,a,b){
  const next={...game,board:swap(game.board,a,b),specials:{...game.specials}};
  const x=next.specials[a],y=next.specials[b];delete next.specials[a];delete next.specials[b];if(x)next.specials[b]=x;if(y)next.specials[a]=y;return next;
}
function neighbours(i){return [i-1,i+1,i-COLS,i+COLS].filter(j=>adjacent(i,j));}
export function specialArea(index,type){
  const row=Math.floor(index/COLS),col=index%COLS;
  return Array.from({length:CELLS},(_,i)=>i).filter(i=>type==='row'?Math.floor(i/COLS)===row:type==='column'?i%COLS===col:Math.abs(Math.floor(i/COLS)-row)<=1&&Math.abs(i%COLS-col)<=1);
}
function carrySpecials(specials,drops){const next={};for(const drop of drops)if(!drop.isNew&&specials[drop.from])next[drop.to]=specials[drop.from];return next;}
export function applyClear(game,matches=[],chain=1,rng=Math.random,options={}){
  matches=matches.filter(match=>match.word.length>=minimumWordLength(game));
  const next={...game,board:[...game.board],progress:{...game.progress},ice:[...game.ice],runes:[...game.runes],specials:{...game.specials},found:[...game.found],stats:{directLong:0,directFive:0,deliberateWords:0,powerCombos:0,forged:0,movesUsed:0,...game.stats}};
  if(chain===1&&options.deliberate){next.stats.deliberateWords+=matches.length;next.stats.directLong+=matches.filter(m=>m.word.length>=4).length;next.stats.directFive+=matches.filter(m=>m.word.length>=5).length;}
  const cleared=new Set([...matches.flatMap(m=>m.indices),...(options.forced||[])]),triggered=[];
  const queue=[...cleared];for(let cursor=0;cursor<queue.length;cursor++){
    const i=queue[cursor],type=game.specials[i];if(!type||triggered.includes(i))continue;triggered.push(i);
    for(const target of specialArea(i,type))if(!cleared.has(target)){cleared.add(target);queue.push(target);}
  }
  const hitIce=new Set([...cleared].flatMap(i=>[i,...neighbours(i)]));
  for(const i of hitIce)if(next.ice[i]>0){next.ice[i]--;next.progress.ice++;}
  for(const i of cleared)if(next.runes[i]&&next.ice[i]===0){next.runes[i]=false;next.progress.runes++;}
  next.found.push(...matches.map(m=>m.word));next.bestCascade=Math.max(next.bestCascade,matches.length?chain:0);
  const deliberate=chain===1&&options.deliberate;
  next.charge=Math.min(5,next.charge+(deliberate?matches.length:0));if(deliberate&&matches.some(m=>powerForWord(game,m.word.length)==='fury'))next.charge=5;
  const longGoal=next.objectives.find(g=>g.kind==='long');if(longGoal&&deliberate)next.progress.long+=matches.filter(m=>m.word.length>=longGoal.minLength).length;
  for(const i of cleared)delete next.specials[i];
  const created=[];
  if(options.createSpecials!==false&&deliberate)for(const match of matches){
    const power=powerForWord(game,match.word.length);if(!power||power==='fury')continue;
    const preferred=(options.anchors||[]).filter(i=>match.indices.includes(i));
    const anchor=[...preferred,...[...match.indices].reverse()].find(i=>!game.specials[i]&&!created.some(c=>c.index===i));if(anchor===undefined)continue;
    const type=power==='blast'?'blast':game.forgeDirection||(match.direction==='down'?'column':'row');
    next.specials[anchor]=type;cleared.delete(anchor);created.push({index:anchor,type});
  }
  // Relics survive explosions and are collected only by landing at the bottom.
  for(const i of cleared)if(game.board[i]==='#')cleared.delete(i);
  const removed=[...cleared],fall=collapse(next.board,removed,rng);next.board=fall.board;next.specials=carrySpecials(next.specials,fall.drops);
  let drops=fall.drops,collected=0;
  const landed=Array.from({length:COLS},(_,col)=>(ROWS-1)*COLS+col).filter(i=>next.board[i]==='#');
  if(landed.length){
    collected=landed.length;const second=collapse(next.board,landed,rng);next.board=second.board;next.specials=carrySpecials(next.specials,second.drops);
    const previous=new Map(drops.map(d=>[d.to,d]));drops=second.drops.map(d=>{const prior=d.isNew?null:previous.get(d.from);const from=prior?.from??d.from;return {...d,from,isNew:d.isNew||!!prior?.isNew,distance:(d.to-from)/COLS};});
    next.progress.relics+=collected;
  }
  next.specialsTriggered+=triggered.length;
  const points=scoreMatches(matches,chain)+(options.bonus||0)+triggered.length*80+collected*150;
  next.stats.forged+=created.length;
  next.score+=points;
  const supplied=smartRefill(next,drops,rng,{finishCascade:chain>=8});
  return {game:supplied,smartRefilled:supplied!==next,removed,triggered,created,points,drops,collected};
}
// Only new falling tiles may change. Surviving letters, powers, terrain and treasure stay put.
// Existing automatic matches are left intact so genuine cascades still play out.
export function smartRefill(game,drops,rng=Math.random,{finishCascade=false}={}){
  if(game.moves<=0||goalComplete(game))return game;
  const editable=new Set(drops.filter(d=>d.isNew&&game.board[d.to]!=='#'&&!game.specials[d.to]).map(d=>d.to));
  if(!editable.size)return game;
  let best=game;
  if(wordsFor(game).length){
    if(!finishCascade)return game;
    // At the cascade safety limit, choose quiet incoming letters before they appear.
    // This usually avoids a whole-board earthquake just to end a long Explorer chain.
    const board=[...game.board],min=minimumWordLength(game);
    for(let attempt=0;attempt<60;attempt++){
      const matches=findWords(board,min);if(!matches.length)break;
      for(const match of matches){const cells=match.indices.filter(i=>editable.has(i));if(!cells.length)return game;const cell=cells[Math.floor(rng()*cells.length)];board[cell]=randomLetter(rng);}
    }
    if(findWords(board,min).length)return game;
    best={...game,board};
  }
  let count=familiarMoves(best,FAMILIAR_CHOICES).length;
  if(count>=FAMILIAR_CHOICES)return best;
  const near=new Set([...editable].flatMap(i=>[i,...neighbours(i)])),min=minimumWordLength(game);
  const pool=COMMON.filter(w=>w.length>=min),offset=Math.floor(rng()*pool.length);
  let examined=0;
  for(let pass=0;pass<FAMILIAR_CHOICES&&count<FAMILIAR_CHOICES;pass++){
    const locked=new Set(familiarMoves(best,FAMILIAR_CHOICES).flatMap(move=>[move.a,move.b,...move.matches.filter(m=>FAMILIAR_WORDS.has(m.word)).flatMap(m=>m.indices)]));
    let improved=false;
    search:for(let wi=0;wi<pool.length;wi++){
      const word=pool[(wi+offset)%pool.length];
      for(const vertical of [false,true])for(let line=0;line<(vertical?COLS:ROWS);line++)for(let start=0;start<=(vertical?ROWS:COLS)-word.length;start++){
        const cells=[...word].map((_,i)=>vertical?(start+i)*COLS+line:line*COLS+start+i);
        if(!cells.some(i=>near.has(i))||cells.some(i=>best.board[i]==='#'))continue;
        if(cells.filter((i,k)=>(!editable.has(i)||locked.has(i))&&best.board[i]!==word[k]).length>2)continue;
        for(let spot=0;spot<cells.length;spot++)for(const b of neighbours(cells[spot])){
          if(++examined>60000)return best;
          const a=cells[spot],other=cells.indexOf(b);if(best.board[b]==='#')continue;
          const desired=new Map(cells.map((i,k)=>[i,word[k]]));
          if(other>=0){if(word[spot]===word[other])continue;desired.set(a,word[other]);desired.set(b,word[spot]);}
          else{if(best.board[a]===word[spot])continue;desired.delete(a);desired.set(b,word[spot]);}
          if([...desired].some(([i,l])=>(!editable.has(i)||locked.has(i))&&best.board[i]!==l))continue;
          const board=[...best.board];let changed=false;
          for(const [i,l] of desired)if(board[i]!==l){board[i]=l;changed=true;}
          if(!changed||findWords(board,min).length)continue;
          const move=analyzeSwap(board,a,b,best.specials,min);
          if(!move?.matches.some(m=>m.word===word))continue;
          const candidate={...best,board},choices=familiarMoves(candidate,FAMILIAR_CHOICES).length;
          if(choices<=count)continue;
          best=candidate;count=choices;improved=true;break search;
        }
      }
    }
    if(!improved)break;
  }
  return best;
}
export function refreshBoard(game,rng=Math.random){
  const relics=game.board.map((l,i)=>l==='#'?i:-1).filter(i=>i>=0);
  return {...game,board:makeBoard(game.level,rng,{relics,minWordLength:minimumWordLength(game),mode:game.mode})};
}
export function bestMove(game){
  const all=findMoves(game.board,Infinity,game.specials,minimumWordLength(game)),familiar=all.filter(move=>move.matches.some(match=>FAMILIAR_WORDS.has(match.word)));
  // Hints teach a recognisable word even when an obscure word would earn more.
  const candidates=familiar.length?familiar:all;let best=null,bestScore=-Infinity;
  for(const move of candidates){
    const switched=swapGame(game,move.a,move.b),cells=new Set(move.matches.flatMap(m=>m.indices));let value=scoreMatches(move.matches)/50+(move.combo?35:0);
    value+=move.matches.filter(m=>COMMON.includes(m.word)).length*3;
    if(game.level<=3){const def=levelDefinition(game.level),teaching=game.mode==='gentle'?def.gentleWords:def.words;for(const match of move.matches){const index=teaching?.indexOf(match.word)??-1;if(index>=0)value+=30-index*5;}}
    for(const i of cells){if(game.runes[i])value+=12;for(const j of [i,...neighbours(i)])if(game.ice[j])value+=3;}
    if(game.objectives.some(g=>g.kind==='relics'))for(let i=0;i<CELLS;i++)if(switched.board[i]==='#')value+=[...cells].filter(j=>j%COLS===i%COLS&&j>i).length*10;
    const longGoal=game.objectives.find(g=>g.kind==='long');if(longGoal)value+=move.matches.filter(m=>m.word.length>=longGoal.minLength).length*25;
    if(game.objectives.some(g=>g.kind==='forge'))value+=move.matches.filter(m=>['line','blast'].includes(powerForWord(game,m.word.length))).length*40;
    if(game.objectives.some(g=>g.kind==='powers'))value+=[...cells].filter(i=>game.specials[i]).length*45;
    if(game.objectives.some(g=>g.kind==='combos')&&move.combo)value+=100;
    if(value>bestScore){bestScore=value;best={...move,matches:[...move.matches].sort((a,b)=>Number(FAMILIAR_WORDS.has(b.word))-Number(FAMILIAR_WORDS.has(a.word)))};}
  }
  return best;
}
export function validSave(g){
  const base=g&&[2,3].includes(g.version)&&!!MODES[g.mode]&&Number.isInteger(g.level)&&g.level>0&&g.level<10000&&Array.isArray(g.board)&&g.board.length===CELLS&&g.board.every(l=>typeof l==='string'&&/^[A-Z#]$/.test(l))&&['score','target','moves','charge','hints','shuffles','smashes','bestCascade'].every(k=>Number.isFinite(g[k])&&g[k]>=0)&&Array.isArray(g.found)&&g.found.every(w=>typeof w==='string'&&/^[A-Z]+$/.test(w))&&['playing','won','lost'].includes(g.status);
  if(!base||g.version===2)return !!base;
  if(g.daily&&(!/^\d{4}-\d{2}-\d{2}$/.test(g.daily.date)||!Number.isFinite(Date.parse(g.daily.date))||new Date(g.daily.date).toISOString().slice(0,10)!==g.daily.date||!Number.isInteger(g.daily.rngState)||g.daily.rngState<0||g.daily.rngState>4294967295||typeof g.daily.title!=='string'||!/^[A-Z ]{1,40}$/.test(g.daily.title)))return false;
  if(g.forgeDirection&&!['row','column'].includes(g.forgeDirection))return false;
  if(g.stats&&!['directLong','directFive','deliberateWords','powerCombos','forged','movesUsed'].every(k=>Number.isSafeInteger(g.stats[k])&&g.stats[k]>=0))return false;
  return Array.isArray(g.objectives)&&g.objectives.length>0&&g.objectives.every(o=>['score','ice','runes','relics','long','words','forge','powers','combos'].includes(o.kind)&&Number.isFinite(o.goal)&&o.goal>0&&(o.kind!=='long'||Number.isInteger(o.minLength)&&o.minLength>=3))&&g.progress&&['ice','runes','relics','long'].every(k=>Number.isFinite(g.progress[k])&&g.progress[k]>=0)&&Array.isArray(g.ice)&&g.ice.length===CELLS&&g.ice.every(n=>Number.isInteger(n)&&n>=0&&n<=2)&&Array.isArray(g.runes)&&g.runes.length===CELLS&&g.runes.every(n=>typeof n==='boolean')&&g.specials&&Object.entries(g.specials).every(([i,type])=>/^\d+$/.test(i)&&Number(i)<CELLS&&['row','column','blast'].includes(type))&&Number.isFinite(g.specialsTriggered)&&g.specialsTriggered>=0;
}
