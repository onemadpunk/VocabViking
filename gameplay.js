import {variedLetter,letterClumps,createsNewClumps} from './letter-quality.js';
import {gridFor} from './board-layout.js';
import {regionRuleFor,regionalGoalLabel} from './region-rules.js';
import {COMPACT_BOARDS} from './compact-boards.js';
import {CAMPAIGN_ROUTES} from './campaign-routes.js';
export {gridFor} from './board-layout.js';
import { WORDS,FAMILIAR_WORDS } from './words.js';
import {COLS,ROWS,CELLS,MODES,adjacent,swap,findWords,collapse,scoreMatches,letterValue,randomLetter,feedback} from './swap-engine.js';
import {levelDefinition,layoutCells,seededRandom,CAMPAIGN_VERSION} from './campaign.js';
import {CAMPAIGN_BOARDS,EXPLORER_BOARDS,CHALLENGE_BOARDS} from './campaign-boards.js';
export {COLS,ROWS,CELLS,MODES,adjacent,swap,findWords,collapse,scoreMatches,letterValue,randomLetter,feedback};
const COMMON=[...FAMILIAR_WORDS];
export const FAMILIAR_CHOICES=2;
export function familiarMoves(game,limit=Infinity){return findMoves(game.board,Infinity,game.specials,minimumWordLength(game)).filter(move=>move.matches.some(match=>FAMILIAR_WORDS.has(match.word))).slice(0,limit);}
export function needsVikingVibes(game){return !goalComplete(game)&&game.moves>0&&(wordsFor(game).length>0||familiarMoves(game,1).length===0||!canMakeQuestProgress(game));}
export function ensureFamiliarBoard(game,rng=Math.random){return game.status==='playing'&&needsVikingVibes(game)?refreshBoard(game,rng):game;}
export const minimumWordLength=gameOrMode=>(typeof gameOrMode==='string'?gameOrMode:gameOrMode.mode)==='gentle'?3:4;
export const wordsFor=game=>findWords(game.board,minimumWordLength(game));
export function powerThresholds(gameOrMode){const mode=typeof gameOrMode==='string'?gameOrMode:gameOrMode.mode;return mode==='gentle'?{line:4,blast:5,fury:6}:{line:5,blast:6,fury:7};}
export function powerForWord(gameOrMode,length){const p=powerThresholds(gameOrMode);return length>=p.fury?'fury':length>=p.blast?'blast':length>=p.line?'line':null;}
const weakSpotCache=new Map();
function weakSpots(word,min=3){
  const key=`${min}:${word}`,cached=weakSpotCache.get(key);if(cached)return cached;
  const parts=[];for(let start=0;start<=word.length-min;start++)for(let end=start+min;end<=word.length;end++)if(WORDS.has(word.slice(start,end)))parts.push([start,end]);
  const spots=[...word].map((_,i)=>i).filter(i=>parts.every(([start,end])=>i>=start&&i<end));
  weakSpotCache.set(key,spots);return spots;
}
export function analyzeSwap(board,a,b,specials={},min=3){
  if(!adjacent(a,b,board)||board[a]==='#'||board[b]==='#')return null;
  const combo=!!(specials[a]&&specials[b]);
  if(board[a]===board[b]&&!combo)return null;
  const matches=findWords(swap(board,a,b),min,[a,b]);
  return matches.length||combo?{a,b,matches,combo}:null;
}
export function findMoves(board,limit=Infinity,specials={},min=3){
  const {columns:COLS,cells:CELLS}=gridFor(board);
  const moves=[];
  for(let a=0;a<CELLS;a++)for(const b of [a+1,a+COLS]){
    const move=analyzeSwap(board,a,b,specials,min);
    if(move){moves.push(move);if(moves.length>=limit)return moves;}
  }
  return moves;
}
export function boardCounts(game){
  const moves=findMoves(game.board,Infinity,game.specials,minimumWordLength(game));
  return {words:wordsFor(game).length,totalSwaps:moves.length,wordSwaps:moves.filter(m=>m.matches.length).length,multiWordSwaps:moves.filter(m=>m.matches.length>1).length,powerComboSwaps:moves.filter(m=>m.combo).length,familiarSwaps:moves.filter(m=>m.matches.some(match=>FAMILIAR_WORDS.has(match.word))).length};
}
export function findMove(board,min=3,specials={}){return findMoves(board,1,specials,min)[0]||null;}
export function treasureGuide(game){
  const {columns,rows}=gridFor(game);
  return game.board.flatMap((letter,index)=>letter==='#'?[{index,column:index%columns,rowsLeft:rows-1-Math.floor(index/columns),route:Array.from({length:rows-1-Math.floor(index/columns)},(_,i)=>index+(i+1)*columns),landing:(rows-1)*columns+index%columns}]:[]);
}
export function treasureImpact(game,move){
  const before=treasureGuide(game);if(!before.length)return {rowsDropped:0,landed:0};
  const switched=swapGame(game,move.a,move.b),result=applyClear(switched,move.matches,1,()=>.5,{deliberate:true,anchors:[move.b,move.a],forced:move.combo?[move.a,move.b]:[],skipRefill:true});
  const after=treasureGuide(result.game),columns=gridFor(game).columns;
  return {rowsDropped:before.reduce((n,chest)=>{const next=after.find(c=>c.column===chest.column);return n+(next?Math.max(0,(next.index-chest.index)/columns):chest.rowsLeft);},0),landed:result.collected};
}
export function moveAdvancesQuest(game,move){
  const powerAt=index=>game.specials[index===move.a?move.b:index===move.b?move.a:index];
  const cells=new Set(move.matches.flatMap(m=>m.indices));if(move.combo){cells.add(move.a);cells.add(move.b);}
  const queue=[...cells];for(let at=0;at<queue.length;at++){const type=powerAt(queue[at]);if(type)for(const i of specialArea(queue[at],type,game))if(!cells.has(i)){cells.add(i);queue.push(i);}}
  const hit=new Set([...cells].flatMap(i=>[i,...neighbours(i,game)])),forges=move.matches.some(m=>['line','blast'].includes(powerForWord(game,m.word.length)));
  return game.objectives.some(goal=>{
    if(objectiveValue(game,goal)>=goal.goal)return false;
    if(goal.kind==='score')return !!(move.matches.length||move.combo);
    if(goal.kind==='words')return !!move.matches.length;
    if(goal.kind==='long')return move.matches.some(m=>m.word.length>=goal.minLength);
    if(goal.kind==='forge')return forges;
    if(goal.kind==='powers')return [...cells].some(i=>powerAt(i))||forges;
    if(goal.kind==='combos')return move.combo||forges;
    if(goal.kind==='ice')return [...hit].some(i=>game.ice[i]>0);
    if(goal.kind==='runes')return [...cells].some(i=>game.runes[i])||[...hit].some(i=>game.runes[i]&&game.ice[i]>0);
    if(goal.kind==='relics')return treasureGuide(game).some(c=>[...cells].some(i=>i%cGrid(game)===c.column&&i>c.index))&&treasureImpact(game,move).rowsDropped>0;
    if(goal.kind==='regional')return game.region.kind==='volcano'?move.matches.some(m=>m.word.length>=game.region.longLength):[...(game.region.kind==='snow'?hit:cells)].some(i=>game.region.marks[i]);
    return false;
  });
}
const cGrid=game=>gridFor(game).columns;
const questMoveCache=new WeakMap();
export function questMoves(game){
  const key=JSON.stringify([game.board,game.specials,game.objectives,game.progress,game.ice,game.runes,game.region,game.score,game.stats,game.mode]);
  const cached=questMoveCache.get(game);if(cached?.key===key)return cached.moves;
  const moves=findMoves(game.board,Infinity,game.specials,minimumWordLength(game)).filter(move=>(move.combo||move.matches.some(match=>FAMILIAR_WORDS.has(match.word)))&&moveAdvancesQuest(game,move));questMoveCache.set(game,{key,moves});return moves;
}
function smashHelpsQuest(game){return game.objectives.some(goal=>{
  if(objectiveValue(game,goal)>=goal.goal)return false;
  if(goal.kind==='score')return true;
  if(goal.kind==='powers')return Object.keys(game.specials).length>0;
  if(goal.kind==='ice')return game.ice.some(layers=>layers>0);
  if(goal.kind==='runes')return game.runes.some(Boolean);
  if(goal.kind==='relics')return game.board.includes('#');
  return goal.kind==='regional'&&game.region?.kind!=='volcano'&&game.region?.marks.some(Boolean);
});}
function directQuestProgress(game){return questMoves(game).length>0||((game.charge>=5||game.smashes>0)&&smashHelpsQuest(game));}
export function smashSetup(game){
  if(![3,4].includes(game.refillVersion)||game.charge>=5||!smashHelpsQuest(game))return null;
  const wordsLeft=5-game.charge;
  // Keep a generous reserve for using the power and finishing the remaining goal.
  if(game.moves<=wordsLeft+8)return null;
  const needed=game.charge?Math.min(2,wordsLeft):3,choices=familiarMoves(game,needed).length;
  return choices>=needed?{wordsLeft,choices}:null;
}
export function canMakeQuestProgress(game){return directQuestProgress(game)||!!smashSetup(game);}
export function questFocus(game){
  for(const goal of game.objectives.filter(g=>objectiveValue(game,g)<g.goal)){
    if(goal.kind==='relics'){const chest=[...treasureGuide(game)].sort((a,b)=>a.rowsLeft-b.rowsLeft)[0];if(chest)return {goalCells:chest.route,requiredWordLength:minimumWordLength(game),exactLength:true};}
    if(goal.kind==='regional')return game.region.kind==='volcano'?{requiredWordLength:game.region.longLength}:{goalCells:game.region.marks.flatMap((v,i)=>v?[i]:[])};
    if(goal.kind==='long')return {requiredWordLength:goal.minLength};
    if(goal.kind==='forge'||goal.kind==='combos')return {requiredWordLength:powerThresholds(game).line};
    if(goal.kind==='powers')return Object.keys(game.specials).length?{goalCells:Object.keys(game.specials).map(Number)}:{requiredWordLength:powerThresholds(game).line};
    if(goal.kind==='ice')return {goalCells:game.ice.flatMap((v,i)=>v?[i]:[])};
    if(goal.kind==='runes')return {goalCells:game.runes.flatMap((v,i)=>v?[i]:[])};
  }
  return {};
}
export function makeBoard(level=1,rng=Math.random,options={}){
  const grid=gridFor(options.layout),{columns:COLS,rows:ROWS,cells:CELLS}=grid;
  const def=levelDefinition(level),min=options.minWordLength||3,tokens=new Set(options.relics||[]),fallback=seededRandom(def.seed^0xCA7);
  // These depend on the quest, not the random attempt. Preserve their original
  // order so identical random inputs still select exactly the same letters.
  const pool=COMMON.filter(w=>w.length>=min&&w.length<=Math.min(def.maxWordLength,Math.max(COLS,ROWS))&&weakSpots(w,min).length);
  const teachingPools=Array.from({length:3},(_,band)=>{
    const required=band===0?options.requiredWordLength||min:min;
    return (def.kind==='long'&&band<2?pool.filter(w=>w.length>=def.objective.minLength):pool).filter(w=>w.length>=required&&(!options.exactLength||band!==0||w.length===required));
  });
  for(let attempt=0;attempt<180;attempt++){
    const random=attempt<100?rng:fallback,board=Array(CELLS).fill(null),locked=new Set(tokens),patterns=[];
    tokens.forEach(i=>board[i]='#');for(let i=0;i<CELLS;i++)if(board[i]===null)board[i]=variedLetter(board,i,random);
    const baseVertical=options.flexibleFocus&&options.goalCells?.length?false:def.orientation?def.orientation==='down':(level+attempt)%2===0;
    for(let band=0;band<3;band++){
      let planted=false;
      for(let tries=0;tries<30&&!planted;tries++){
        const required=band===0?options.requiredWordLength||min:min;
        const teachingPool=teachingPools[band];
        const target=band===0&&options.goalCells?.length?options.goalCells[Math.floor(random()*options.goalCells.length)]:undefined,vertical=target===undefined?baseVertical:false;
        const planned=(options.mode==='gentle'?def.gentleWords:def.words)?.[band];
        const word=planned&&planned.length>=required&&(!options.exactLength||band!==0||planned.length===required)&&planned.length<=Math.max(COLS,ROWS)&&FAMILIAR_WORDS.has(planned)&&weakSpots(planned,min).length?planned:teachingPool[Math.floor(random()*teachingPool.length)];if(!word)continue;
        const spots=weakSpots(word,min),spot=spots[Math.floor(random()*spots.length)];
        const start=target===undefined?Math.floor(random()*((vertical?ROWS:COLS)-word.length+1)):Math.max(0,Math.min(COLS-word.length,target%COLS-Math.floor(random()*word.length)));
        const line=target!==undefined?Math.floor(target/COLS):attempt<10?(grid.id==='classic'?band*3:band*2):Math.floor(random()*(vertical?COLS:ROWS)),indices=[...word].map((_,i)=>vertical?(start+i)*COLS+line:line*COLS+start+i);
        const pair=def.firstVoyage?Math.floor(random()*(word.length-1)):spot;
        const a=indices[pair],b=def.firstVoyage?indices[pair+1]:vertical?a+(line===COLS-1?-1:1):a+(line===ROWS-1?-COLS:COLS);
        if(def.firstVoyage&&word[pair]===word[pair+1])continue;
        if(indices.some(i=>tokens.has(i))||tokens.has(b)||locked.has(b)||indices.some(i=>locked.has(i)))continue;
        indices.forEach((i,j)=>{board[i]=word[j];locked.add(i);});
        if(def.firstVoyage){[board[a],board[b]]=[board[b],board[a]];}
        else{board[b]=word[spot];locked.add(b);let wrong=randomLetter(random);if(wrong===board[b])wrong=board[b]==='X'?'Z':'X';board[a]=wrong;}
        patterns.push({a,b,word});planted=true;
      }
    }
    if(patterns.length<3)continue;
    // Repair accidental words without disturbing any of the three intended swaps.
    for(let repair=0;repair<24;repair++){
      const matches=[...findWords(board,min),...letterClumps(board).map(indices=>({indices}))];if(!matches.length)break;
      let changed=false;for(const match of matches){const cells=match.indices.filter(i=>!locked.has(i));if(cells.length){const index=cells[Math.floor(random()*cells.length)];board[index]=variedLetter(board,index,random);changed=true;}}
      if(!changed)break;
    }
    if(findWords(board,min).length||letterClumps(board).length)continue;
    if(patterns.every(p=>findWords(swap(board,p.a,p.b),min).some(m=>m.word===p.word)))return board;
  }
  throw new Error(`Could not construct a quiet, playable board for level ${level}`);
}
export function newGame(level=1,mode='family',layout='classic'){
  const grid=gridFor(layout),{columns:COLS,rows:ROWS,cells:CELLS}=grid;
  if(!MODES[mode])mode='family';const def=levelDefinition(level),objective=def.objective;
  const ice=Array(CELLS).fill(0),runes=Array(CELLS).fill(false),relics=[];
  const scale=grid.id==='compact'?36/56:1,count=Math.round((objective.ice??(def.kind==='ice'?objective.goal:0))*scale),runeCount=Math.round((objective.runes??(def.kind==='runes'?objective.goal:0))*scale);
  const cells=layoutCells(def,count+runeCount,grid);cells.slice(0,count).forEach((i,j)=>ice[i]=(mode==='challenge'||def.chapter>7&&mode!=='gentle'&&j%4===0)?2:1);cells.slice(count).forEach(i=>runes[i]=true);
  if(mode==='challenge')cells.slice(count).forEach(i=>ice[i]=1);
  if(def.kind==='relics')for(let i=0;i<objective.goal;i++)relics.push((def.chapter<3?ROWS-3:2)*COLS+[2,COLS-2,0][i]);
  const goals=def.kind==='mixed'?[{kind:'ice',goal:ice.reduce((a,b)=>a+b,0)},{kind:'runes',goal:runeCount}]:
    def.kind==='ice'?[{kind:'ice',goal:ice.reduce((a,b)=>a+b,0)}]:
    [{...objective,minLength:def.kind==='long'?(mode==='gentle'?4:mode==='challenge'&&def.id>20?6:objective.minLength):objective.minLength}];
  if(def.kind==='runes')goals[0].goal=runeCount;
  if(def.deliberateGoal)goals.push({kind:'words',goal:def.deliberateGoal+(mode==='challenge'?1:0)});
  if(def.kind==='score')goals[0].goal=Math.round(goals[0].goal*(grid.id==='compact'?.8:1)*(mode==='gentle'?.85:mode==='challenge'?1.6:1));
  if(mode==='challenge'&&['words','forge','powers','long'].includes(def.kind))goals[0].goal+=1;
  const target=def.kind==='score'?goals[0].goal:900+Math.floor((def.id-1)/7)*45;
  const bank=grid.id==='compact'?COMPACT_BOARDS[mode]:mode==='gentle'?EXPLORER_BOARDS:mode==='challenge'?CHALLENGE_BOARDS:CAMPAIGN_BOARDS;
  const board=bank[def.id-1]?.split('')||makeBoard(def.id,seededRandom(def.seed),{relics,minWordLength:minimumWordLength(mode),mode,layout:grid.id});
  const specials=Object.fromEntries(Object.entries(def.specials||{}).map(([cell,type])=>[grid.id==='compact'?Math.round(Math.floor(Number(cell)/7)*5/7)*6+Math.min(5,Number(cell)%7):cell,type]));
  const game={layout:grid.id,refillVersion:4,version:3,campaignVersion:CAMPAIGN_VERSION,level:def.id,mode,board,score:0,target,moves:def.moves+(mode==='gentle'?6:mode==='challenge'?-3:0),charge:0,hints:mode==='gentle'?5:3,shuffles:2,smashes:0,found:[],bestCascade:0,status:'playing',objectives:goals,progress:{ice:0,runes:0,relics:0,long:0},ice,runes,specials,specialsTriggered:0,forgeDirection:'row',stats:{directLong:0,directFive:0,deliberateWords:0,powerCombos:0,forged:0,movesUsed:0}};
  const seed=CAMPAIGN_ROUTES[`${grid.id}/${mode}/${def.id}`]?.seed??((def.seed^mode.length*7123^(grid.id==='compact'?0xC06:0))>>>0);
  game.campaignRandom={seed,rngState:seed};
  const prepared=prepareRegion(game,def);return directQuestProgress(prepared)?prepared:refreshBoard(prepared,seededRandom(def.seed^0xFA17));
}
export function upgradeGame(game,preferredLayout){
  if(game.version===2)game={...game,version:3,campaignVersion:0,objectives:[{kind:'score',goal:game.target}],progress:{ice:0,runes:0,relics:0,long:0},ice:Array(CELLS).fill(0),runes:Array(CELLS).fill(false),specials:{},specialsTriggered:0};
  if(!game.daily&&game.status==='playing'&&game.campaignVersion>0&&game.campaignVersion<CAMPAIGN_VERSION&&game.score===0&&!game.stats?.movesUsed&&game.found.length===0&&!Object.values(game.progress).some(Boolean)){
    const fresh=newGame(game.level,game.mode,preferredLayout||gridFor(game));
    return {...fresh,hints:Math.min(game.hints,fresh.hints),shuffles:Math.min(game.shuffles,fresh.shuffles),smashes:game.smashes,charge:game.charge,forgeDirection:game.forgeDirection||fresh.forgeDirection};
  }
  if(game.status==='playing'&&game.refillVersion!==4)game={...game,refillVersion:4};
  if(game.status==='playing'&&needsVikingVibes(game))return refreshBoard(game,seededRandom((game.daily?.rngState??levelDefinition(game.level).seed)^game.score^game.moves));
  return game;
}
export function objectiveValue(game,goal){return goal.kind==='score'?game.score:goal.kind==='words'?game.stats?.deliberateWords||0:goal.kind==='forge'?game.stats?.forged||0:goal.kind==='powers'?game.specialsTriggered||0:goal.kind==='combos'?game.stats?.powerCombos||0:game.progress?.[goal.kind]||0;}
function prepareRegion(game,definition){
  if(definition.teachOnly)return game;
  const rule=regionRuleFor(game.level);if(rule.id==='fjord')return game;
  const {columns,cells}=gridFor(game),moves=familiarMoves(game),candidates=[...new Set(moves.flatMap(m=>m.matches.filter(w=>FAMILIAR_WORDS.has(w.word)).flatMap(w=>w.indices)))];
  const desired=layoutCells(definition,3,gridFor(game)),selected=[];
  for(const target of desired){const index=candidates.filter(i=>!selected.includes(i)&&game.board[i]!=='#').sort((a,b)=>(Math.abs(a%columns-target%columns)+Math.abs(Math.floor(a/columns)-Math.floor(target/columns)))-(Math.abs(b%columns-target%columns)+Math.abs(Math.floor(b/columns)-Math.floor(target/columns))))[0];if(index!==undefined)selected.push(index);}
  const marks=Array(cells).fill(false);selected.forEach(i=>marks[i]=true);
  game.region={kind:rule.id,marks,total:selected.length,longLength:game.mode==='gentle'?4:5};game.progress.regional=0;
  if(rule.id==='snow'){
    selected.forEach(i=>game.ice[i]=2);
    const iceGoal=game.objectives.find(g=>g.kind==='ice');if(iceGoal)iceGoal.goal=game.ice.reduce((a,b)=>a+b,0);
  }
  game.objectives.push({kind:'regional',goal:selected.length});return game;
}
export function goalComplete(game){return game.objectives.every(goal=>objectiveValue(game,goal)>=goal.goal);}
export function objectiveLabel(goal,game){if(goal.kind==='regional')return `${regionalGoalLabel(game||{})} · ${goal.goal}`;return {score:`Score ${goal.goal.toLocaleString()} points`,ice:`Crack ${goal.goal} ice layers`,runes:`Unearth ${goal.goal} runes`,relics:`Drop ${goal.goal} chest${goal.goal===1?'':'s'} to the bottom`,long:`Make ${goal.goal} ${goal.minLength}+-letter words · your swaps`,words:`Make ${goal.goal} words with your swaps`,forge:`Forge ${goal.goal} power rune${goal.goal===1?'':'s'}`,powers:`Trigger ${goal.goal} power rune${goal.goal===1?'':'s'}`,combos:`Combine ${goal.goal} pair${goal.goal===1?'':'s'} of power runes`}[goal.kind];}
export function objectiveSummary(game){return game.objectives.map(goal=>`${objectiveLabel(goal,game)} · ${Math.min(goal.goal,objectiveValue(game,goal))}/${goal.goal}`).join(' + ');}
export function objectivePercent(game){return game.objectives.reduce((sum,goal)=>sum+Math.min(1,objectiveValue(game,goal)/goal.goal),0)/game.objectives.length*100;}
export function swapGame(game,a,b){
  const next={...game,board:swap(game.board,a,b),specials:{...game.specials}};
  const x=next.specials[a],y=next.specials[b];delete next.specials[a];delete next.specials[b];if(x)next.specials[b]=x;if(y)next.specials[a]=y;return next;
}
function neighbours(i,shape){const {columns:COLS}=gridFor(shape);return [i-1,i+1,i-COLS,i+COLS].filter(j=>adjacent(i,j,shape));}
export function specialArea(index,type,shape){
  const {columns:COLS,cells:CELLS}=gridFor(shape);
  const row=Math.floor(index/COLS),col=index%COLS;
  return Array.from({length:CELLS},(_,i)=>i).filter(i=>type==='row'?Math.floor(i/COLS)===row:type==='column'?i%COLS===col:Math.abs(Math.floor(i/COLS)-row)<=1&&Math.abs(i%COLS-col)<=1);
}
function carrySpecials(specials,drops){const next={};for(const drop of drops)if(!drop.isNew&&specials[drop.from])next[drop.to]=specials[drop.from];return next;}
export function applyClear(game,matches=[],chain=1,rng=Math.random,options={}){
  const {columns:COLS,rows:ROWS}=gridFor(game);
  matches=matches.filter(match=>match.word.length>=minimumWordLength(game));
  const next={...game,board:[...game.board],progress:{...game.progress},ice:[...game.ice],runes:[...game.runes],specials:{...game.specials},found:[...game.found],stats:{directLong:0,directFive:0,deliberateWords:0,powerCombos:0,forged:0,movesUsed:0,...game.stats}};
  if(chain===1&&options.deliberate){next.stats.deliberateWords+=matches.length;next.stats.directLong+=matches.filter(m=>m.word.length>=4).length;next.stats.directFive+=matches.filter(m=>m.word.length>=5).length;}
  if(game.region)next.region={...game.region,marks:[...game.region.marks]};
  const cleared=new Set([...matches.flatMap(m=>m.indices),...(options.forced||[])]),triggered=[],region=next.region,regionalNotes=[];
  let regionalBonus=0;
  if(region){
    const marked=()=>region.marks.map((yes,i)=>yes?i:-1).filter(i=>i>=0);
    const consume=i=>{if(region.marks[i]){region.marks[i]=false;next.progress.regional=(next.progress.regional||0)+1;}};
    if(region.kind==='crystal')regionalBonus=matches.filter(m=>m.indices.some(i=>region.marks[i])).reduce((n,m)=>n+scoreMatches([m],chain),0);
    if(region.kind==='volcano'&&chain===1&&options.deliberate){for(const match of matches.filter(m=>m.word.length>=region.longLength)){const vent=marked()[0];if(vent===undefined)break;consume(vent);specialArea(vent,'blast',game).forEach(i=>cleared.add(i));regionalNotes.push('LAVA VENT COOLED · nearby stones cleared');}}
    if(region.kind==='aurora'){
      for(const hit of marked().filter(i=>matches.some(m=>m.indices.includes(i)))){const partner=marked().find(i=>i!==hit&&!cleared.has(i));if(partner!==undefined){cleared.add(partner);regionalNotes.push('AURORA LINK · partner rune awakened');}}
    }
    if(region.kind==='lagoon')for(const vent of marked().filter(i=>matches.some(m=>m.indices.includes(i)))){specialArea(vent,'column',game).forEach(i=>cleared.add(i));regionalNotes.push('STEAM BURST · column cleared');}
    if(regionalBonus)regionalNotes.push(`CRYSTAL ECHO · +${regionalBonus} extra points`);
  }
  const queue=[...cleared];for(let cursor=0;cursor<queue.length;cursor++){
    const i=queue[cursor],type=game.specials[i];if(!type||triggered.includes(i))continue;triggered.push(i);
    for(const target of specialArea(i,type,game))if(!cleared.has(target)){cleared.add(target);queue.push(target);}
  }
  const hitIce=new Set([...cleared].flatMap(i=>[i,...neighbours(i,game)]));
  for(const i of hitIce)if(next.ice[i]>0){next.ice[i]--;next.progress.ice++;}
  if(region&&region.kind!=='volcano')for(let i=0;i<region.marks.length;i++)if(region.marks[i]&&(region.kind==='snow'?next.ice[i]===0:cleared.has(i))){region.marks[i]=false;next.progress.regional=(next.progress.regional||0)+1;}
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
  const points=scoreMatches(matches,chain)+(options.bonus||0)+triggered.length*80+collected*150+regionalBonus;
  next.stats.forged+=created.length;
  next.score+=points;
  const supplied=options.skipRefill?next:smartRefill(next,drops,rng,{finishCascade:chain>=8});
  const effects=[...new Set(regionalNotes),...created.map(p=>`${p.type==='blast'?'BLAST':p.type==='row'?'ROW':'COLUMN'} RUNE FORGED`),...(next.progress.ice>game.progress.ice?[`${next.progress.ice-game.progress.ice} ICE CRACKED`]:[]),...(next.progress.runes>game.progress.runes?[`${next.progress.runes-game.progress.runes} RUNE${next.progress.runes-game.progress.runes===1?'':'S'} UNEARTHED`]:[]),...(collected?[`${collected} TREASURE LANDED`]:[]),...(next.charge>=5&&game.charge<5?['VIKING FURY READY']:[])];
  return {game:supplied,smartRefilled:supplied!==next,removed,triggered,created,points,drops,collected,effects};
}
// Only new falling tiles may change. Surviving letters, powers, terrain and treasure stay put.
// Existing automatic matches are left intact so genuine cascades still play out.
function legacySmartRefill(game,drops,rng=Math.random,{finishCascade=false}={}){
  const {columns:COLS,rows:ROWS}=gridFor(game);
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
      for(const match of matches){const cells=match.indices.filter(i=>editable.has(i));if(!cells.length)return game;const cell=cells[Math.floor(rng()*cells.length)];board[cell]=variedLetter(board,cell,rng);}
    }
    if(findWords(board,min).length)return game;
    best={...game,board};
  }
  let count=familiarMoves(best,FAMILIAR_CHOICES).length;
  let useful=directQuestProgress(best);if(count>=FAMILIAR_CHOICES&&useful)return best;
  const near=new Set([...editable].flatMap(i=>[i,...neighbours(i,game)])),min=minimumWordLength(game);
  const pool=COMMON.filter(w=>w.length>=min),offset=Math.floor(rng()*pool.length);
  let examined=0;const searchBudget=useful?20000:3000;
  for(let pass=0;pass<FAMILIAR_CHOICES+1&&(count<FAMILIAR_CHOICES||!useful);pass++){
    const locked=new Set(familiarMoves(best,FAMILIAR_CHOICES).flatMap(move=>[move.a,move.b,...move.matches.filter(m=>FAMILIAR_WORDS.has(m.word)).flatMap(m=>m.indices)]));
    let improved=false;
    search:for(let wi=0;wi<pool.length;wi++){
      const word=pool[(wi+offset)%pool.length];
      for(const vertical of [false,true])for(let line=0;line<(vertical?COLS:ROWS);line++)for(let start=0;start<=(vertical?ROWS:COLS)-word.length;start++){
        const cells=[...word].map((_,i)=>vertical?(start+i)*COLS+line:line*COLS+start+i);
        if(!cells.some(i=>near.has(i))||cells.some(i=>best.board[i]==='#'))continue;
        if(cells.filter((i,k)=>(!editable.has(i)||locked.has(i))&&best.board[i]!==word[k]).length>2)continue;
        for(let spot=0;spot<cells.length;spot++)for(const b of neighbours(cells[spot],game)){
          if(++examined>searchBudget)return best;
          const a=cells[spot],other=cells.indexOf(b);if(best.board[b]==='#')continue;
          const desired=new Map(cells.map((i,k)=>[i,word[k]]));
          if(other>=0){if(word[spot]===word[other])continue;desired.set(a,word[other]);desired.set(b,word[spot]);}
          else{if(best.board[a]===word[spot])continue;desired.delete(a);desired.set(b,word[spot]);}
          if([...desired].some(([i,l])=>(!editable.has(i)||locked.has(i))&&best.board[i]!==l))continue;
          const board=[...best.board];let changed=false;
          for(const [i,l] of desired)if(board[i]!==l){board[i]=l;changed=true;}
          if(!changed||createsNewClumps(best.board,board)||findWords(board,min).length)continue;
          const move=analyzeSwap(board,a,b,best.specials,min);
          if(!move?.matches.some(m=>m.word===word))continue;
          const candidate={...best,board},choices=familiarMoves(candidate,FAMILIAR_CHOICES).length;
          const advances=directQuestProgress(candidate);if(choices<=count&&(useful||!advances))continue;if(useful&&!advances)continue;
          best=candidate;count=choices;useful=advances;improved=true;break search;
        }
      }
    }
    if(!improved)break;
  }
  return best;
}
export function smartRefill(game,drops,rng=Math.random,options={}){
  const supplied=legacySmartRefill(game,drops,rng,options);
  if([3,4].includes(game.refillVersion))return planIncomingLetters(supplied,drops);
  // Raw legacy snapshots retain the older repair algorithm; loaded saves upgrade.
  if(game.refillVersion!==2||game.moves<=0||goalComplete(supplied)||wordsFor(supplied).length||canMakeQuestProgress(supplied))return supplied;
  return repairIncomingQuestMove(supplied,drops);
}
const refillWordIndex=new Map();
for(const word of COMMON){
  const bucket=refillWordIndex.get(word.length)||{words:[],positions:Array.from({length:word.length},()=>new Map())};
  bucket.words.push(word);[...word].forEach((letter,i)=>{const words=bucket.positions[i].get(letter)||[];words.push(word);bucket.positions[i].set(letter,words);});refillWordIndex.set(word.length,bucket);
}
function planIncomingLetters(game,drops){
  if(game.moves<=0||goalComplete(game)||wordsFor(game).length)return game;
  const editable=new Set(drops.filter(d=>d.isNew&&game.board[d.to]!=='#'&&!game.specials[d.to]).map(d=>d.to));if(!editable.size)return game;
  const {columns,rows}=gridFor(game),min=minimumWordLength(game),focus=questFocus(game),seen=new Set();
  const evaluate=candidate=>{const moves=familiarMoves(candidate),progress=moves.filter(move=>moveAdvancesQuest(candidate,move)).length;return {moves:moves.length,progress,score:(progress?1000:0)+Math.min(progress,3)*100+Math.min(moves.length,4)*60};};
  let best=game,quality=evaluate(game),examined=0,evaluated=0;
  if(quality.moves>=3&&quality.progress)return game;
  const lengths=[...refillWordIndex.keys()].filter(n=>n>=min&&n<=Math.max(columns,rows)).sort((a,b)=>Number(b>=(focus.requiredWordLength||min))-Number(a>=(focus.requiredWordLength||min))||a-b);
  const windows=[];
  for(const length of lengths)for(const vertical of [false,true])for(let line=0;line<(vertical?columns:rows);line++)for(let start=0;start<=(vertical?rows:columns)-length;start++){
    const cells=Array.from({length},(_,k)=>vertical?(start+k)*columns+line:line*columns+start+k);
    if(!cells.some(i=>editable.has(i)||neighbours(i,game).some(j=>editable.has(j)))||cells.some(i=>game.board[i]==='#'))continue;
    const goalTouch=focus.goalCells?.some(i=>cells.includes(i)||neighbours(i,game).some(j=>cells.includes(j)))||false;
    windows.push({cells,length,goalTouch});
  }
  windows.sort((a,b)=>Number(b.goalTouch)-Number(a.goalTouch));
  // Match immutable survivors against an indexed word pattern before trying
  // letters. This finds useful fits without exhausting a word-first search.
  for(let pass=0;pass<2;pass++){
    const before=quality.score;
    for(const {cells,length} of windows)for(const a of cells)for(const b of neighbours(a,game)){
      if(++examined>10000||evaluated>=100)return best;
      if(best.board[b]==='#')continue;
      const sources=cells.map(i=>i===a?b:i===b?a:i),constraints=sources.flatMap((i,k)=>!editable.has(i)?[{k,letter:best.board[i]}]:[]),bucket=refillWordIndex.get(length);
      if(!sources.some(i=>editable.has(i)))continue;
      let pool=bucket.words;for(const {k,letter} of constraints){const indexed=bucket.positions[k].get(letter)||[];if(indexed.length<pool.length)pool=indexed;}
      const fits=pool.filter(word=>constraints.every(({k,letter})=>word[k]===letter));
      const offset=((game.daily?.rngState??game.campaignRandom?.rngState??game.level)+a*17+b*31+pass)%Math.max(1,fits.length);
      for(let wi=0;wi<Math.min(fits.length,8);wi++){
        const word=fits[(wi+offset)%fits.length],board=[...best.board];sources.forEach((i,k)=>board[i]=word[k]);
        const key=board.join('');if(seen.has(key)||key===best.board.join(''))continue;seen.add(key);
        if(createsNewClumps(best.board,board)||findWords(board,min).length)continue;
        const move=analyzeSwap(board,a,b,best.specials,min);if(!move?.matches.some(m=>m.word===word))continue;
        evaluated++;const candidate={...best,board},next=evaluate(candidate);
        if(next.moves<Math.min(2,quality.moves)||next.score<=quality.score)continue;
        best=candidate;quality=next;if(quality.moves>=3&&quality.progress>=2)return best;
      }
    }
    if(quality.score===before)break;
  }
  return best;
}
function repairIncomingQuestMove(game,drops){
  const editable=new Set(drops.filter(d=>d.isNew&&game.board[d.to]!=='#'&&!game.specials[d.to]).map(d=>d.to));
  if(!editable.size)return game;
  const {columns,rows}=gridFor(game),min=minimumWordLength(game),focus=questFocus(game);
  // Use a separate deterministic search. It does not consume the run's random
  // sequence and cannot alter a survivor, terrain cell, chest or charged rune.
  const pool=COMMON.filter(w=>w.length>=(focus.requiredWordLength||min)&&w.length<=Math.max(columns,rows));
  const offset=((game.campaignRandom?.rngState??game.daily?.rngState??game.level)+game.found.length)%Math.max(1,pool.length);
  let examined=0;
  for(let wi=0;wi<pool.length;wi++){
    const word=pool[(wi+offset)%pool.length];
    for(const vertical of [false,true])for(let line=0;line<(vertical?columns:rows);line++)for(let start=0;start<=(vertical?rows:columns)-word.length;start++){
      const cells=[...word].map((_,k)=>vertical?(start+k)*columns+line:line*columns+start+k);
      if(!cells.some(i=>editable.has(i))||cells.some(i=>game.board[i]==='#'))continue;
      if(focus.goalCells?.length&&!cells.some(i=>focus.goalCells.includes(i)||neighbours(i,game).some(j=>focus.goalCells.includes(j))))continue;
      for(let spot=0;spot<cells.length;spot++)for(const b of neighbours(cells[spot],game)){
        if(++examined>18000)return game;
        const a=cells[spot],other=cells.indexOf(b);if(game.board[b]==='#')continue;
        const desired=new Map(cells.map((i,k)=>[i,word[k]]));
        if(other>=0){if(word[spot]===word[other])continue;desired.set(a,word[other]);desired.set(b,word[spot]);}
        else{if(game.board[a]===word[spot])continue;desired.delete(a);desired.set(b,word[spot]);}
        if([...desired].some(([i,l])=>!editable.has(i)&&game.board[i]!==l))continue;
        const board=[...game.board];for(const [i,l] of desired)board[i]=l;
        if(createsNewClumps(game.board,board)||findWords(board,min).length)continue;
        const candidate={...game,board};
        if(familiarMoves(candidate,2).length>=2&&canMakeQuestProgress(candidate))return candidate;
      }
    }
  }
  return game;
}
export function refreshBoard(game,rng=Math.random){
  const relics=game.board.map((l,i)=>l==='#'?i:-1).filter(i=>i>=0);
  for(let attempt=0;attempt<24;attempt++){
    let board;try{board=makeBoard(game.level,rng,{relics,minWordLength:minimumWordLength(game),mode:game.mode,layout:gridFor(game).id,flexibleFocus:[3,4].includes(game.refillVersion),...questFocus(game)});}catch{continue;}
    const next={...game,board};
    if(directQuestProgress(next))return next;
  }
  throw new Error(`Could not restore a quest-progress move at level ${game.level}`);
}
export function bestMove(game){
  const {columns:COLS,cells:CELLS}=gridFor(game);
  const all=findMoves(game.board,Infinity,game.specials,minimumWordLength(game)),familiar=all.filter(move=>move.matches.some(match=>FAMILIAR_WORDS.has(match.word)));
  // Hints teach a recognisable word even when an obscure word would earn more.
  let candidates=game.objectives.some(g=>g.kind==='combos'&&objectiveValue(game,g)<g.goal)?all.filter(m=>m.combo||m.matches.some(w=>FAMILIAR_WORDS.has(w.word))):familiar.length?familiar:all;
  const advancing=candidates.filter(move=>moveAdvancesQuest(game,move));if(advancing.length)candidates=advancing;
  if(game.board.includes('#')){
    candidates=candidates.map(move=>({...move,treasure:treasureImpact(game,move)}));
    const dropping=candidates.filter(move=>move.treasure.rowsDropped>0||move.treasure.landed>0);if(dropping.length)candidates=dropping;
  }
  let best=null,bestScore=-Infinity;
  for(const move of candidates){
    const switched=swapGame(game,move.a,move.b),cells=new Set(move.matches.flatMap(m=>m.indices));let value=scoreMatches(move.matches)/50+(move.combo?35:0);
    value+=move.matches.filter(m=>COMMON.includes(m.word)).length*3;
    if(move.treasure)value+=move.treasure.rowsDropped*60+move.treasure.landed*150;
    if(game.level<=3){const def=levelDefinition(game.level),teaching=game.mode==='gentle'?def.gentleWords:def.words;for(const match of move.matches){const index=teaching?.indexOf(match.word)??-1;if(index>=0)value+=300-index*100;}}
    for(const i of cells){if(game.runes[i])value+=12;for(const j of [i,...neighbours(i,game)])if(game.ice[j])value+=3;}
    if(game.objectives.some(g=>g.kind==='relics'))for(let i=0;i<CELLS;i++)if(switched.board[i]==='#')value+=[...cells].filter(j=>j%COLS===i%COLS&&j>i).length*10;
    if(game.region){value+=[...cells].filter(i=>game.region.marks[i]).length*40;if(game.region.kind==='volcano')value+=move.matches.filter(m=>m.word.length>=game.region.longLength).length*55;}
    const longGoal=game.objectives.find(g=>g.kind==='long');if(longGoal)value+=move.matches.filter(m=>m.word.length>=longGoal.minLength).length*25;
    if(game.objectives.some(g=>g.kind==='forge'))value+=move.matches.filter(m=>['line','blast'].includes(powerForWord(game,m.word.length))).length*40;
    if(game.objectives.some(g=>g.kind==='powers'))value+=[...cells].filter(i=>game.specials[i]).length*45;
    if(game.objectives.some(g=>g.kind==='combos')&&move.combo)value+=100;
    if(value>bestScore){bestScore=value;best={...move,matches:[...move.matches].sort((a,b)=>Number(FAMILIAR_WORDS.has(b.word))-Number(FAMILIAR_WORDS.has(a.word)))};}
  }
  return best;
}
export function validSave(g){
  const {cells:CELLS}=gridFor(g);
  const base=g&&[2,3].includes(g.version)&&!!MODES[g.mode]&&Number.isInteger(g.level)&&g.level>0&&g.level<10000&&Array.isArray(g.board)&&[36,56].includes(g.board.length)&&g.board.every(l=>typeof l==='string'&&/^[A-Z#]$/.test(l))&&['score','target','moves','charge','hints','shuffles','smashes','bestCascade'].every(k=>Number.isFinite(g[k])&&g[k]>=0)&&Array.isArray(g.found)&&g.found.every(w=>typeof w==='string'&&/^[A-Z]+$/.test(w))&&['playing','won','lost'].includes(g.status);
  if(!base||g.version===2)return !!base;
  if(g.refillVersion!==undefined&&![1,2,3,4].includes(g.refillVersion))return false;
  if(g.daily&&(!/^\d{4}-\d{2}-\d{2}$/.test(g.daily.date)||!Number.isFinite(Date.parse(g.daily.date))||new Date(g.daily.date).toISOString().slice(0,10)!==g.daily.date||!Number.isInteger(g.daily.rngState)||g.daily.rngState<0||g.daily.rngState>4294967295||typeof g.daily.title!=='string'||!/^[A-Z ]{1,40}$/.test(g.daily.title)))return false;
  if(g.campaignRandom&&!['seed','rngState'].every(k=>Number.isSafeInteger(g.campaignRandom[k])&&g.campaignRandom[k]>=0&&g.campaignRandom[k]<=4294967295))return false;
  if(g.region&&(!['crystal','snow','volcano','aurora','lagoon'].includes(g.region.kind)||!Array.isArray(g.region.marks)||g.region.marks.length!==CELLS||!g.region.marks.every(x=>typeof x==='boolean')||!Number.isSafeInteger(g.region.total)||g.region.total<1||g.region.total>CELLS||!Number.isSafeInteger(g.progress?.regional)||g.progress.regional<0||![4,5].includes(g.region.longLength)))return false;
  if(g.forgeDirection&&!['row','column'].includes(g.forgeDirection))return false;
  if(g.stats&&!['directLong','directFive','deliberateWords','powerCombos','forged','movesUsed'].every(k=>Number.isSafeInteger(g.stats[k])&&g.stats[k]>=0))return false;
  return Array.isArray(g.objectives)&&g.objectives.length>0&&g.objectives.every(o=>['score','ice','runes','relics','long','words','forge','powers','combos','regional'].includes(o.kind)&&Number.isFinite(o.goal)&&o.goal>0&&(o.kind!=='long'||Number.isInteger(o.minLength)&&o.minLength>=3))&&g.progress&&['ice','runes','relics','long'].every(k=>Number.isFinite(g.progress[k])&&g.progress[k]>=0)&&Array.isArray(g.ice)&&g.ice.length===CELLS&&g.ice.every(n=>Number.isInteger(n)&&n>=0&&n<=2)&&Array.isArray(g.runes)&&g.runes.length===CELLS&&g.runes.every(n=>typeof n==='boolean')&&g.specials&&Object.entries(g.specials).every(([i,type])=>/^\d+$/.test(i)&&Number(i)<CELLS&&['row','column','blast'].includes(type))&&Number.isFinite(g.specialsTriggered)&&g.specialsTriggered>=0;
}
