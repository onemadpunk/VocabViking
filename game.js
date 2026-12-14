import {regionRuleFor,REGION_RULES} from './region-rules.js';
import {startGameUpdates} from './app-updates.js';
import {createEngineClient} from './engine-client.js';
import {swipeTarget,swapDirection} from './swap-input.js';
import {scoutOptions,prospectiveWord} from './move-guidance.js';
import {questPresentation} from './quest-presentation.js';
import {isFirstVoyage,firstVoyageProgress,startVoyageHammer,carryVoyagePower,VOYAGE_PARTS} from './first-voyage.js';
import {stoneTier,STONE_TIERS} from './stone-values.js';
import {createBackup,readBackup,backupSummary,restoreBackup,undoRestore,BACKUP_LIMIT} from './save-backup.js';
import { WORDS,RIDDLES,FAMILIAR_WORDS } from './words.js';
import { MODES,letterValue,adjacent,swap,findWords,findMove,makeBoard,collapse,scoreMatches,feedback,newGame,validSave,upgradeGame,swapGame,bestMove,goalComplete,objectiveSummary,objectiveLabel,objectiveValue,objectivePercent } from './gameplay.js';
import { prepareJourney, completeQuest, activateNavigation, runeBalance, chapterFor, shipProgress, SHIP_UPGRADES, OUTFITS, availableOutfits, equippedOutfit, equipOutfit, questsCompleted, outfitProgress } from './journey.js';
import {LEVEL_COUNT,levelDefinition} from './campaign.js';
import {minimumWordLength,wordsFor,analyzeSwap,boardCounts,powerThresholds,needsVikingVibes,gridFor,treasureGuide,familiarMoves} from './gameplay.js';
import {wordWave,raidSummary,revealTiming,revealGroups,matchLocation,hintDescription,directWordFirst,wordRevealLabel} from './word-feedback.js';
import {runStats,starGoals,earnedStars,recordStars,comboEffect,lossAdvice,victorySummary,nextReward,finaleFor,lessonFor,powerDescription} from './achievements.js';
import {dayKey,newExpedition,completeExpedition,expeditionProgress,expeditionShare} from './expedition.js';
import {SAILS,SHIELDS,styleUnlocked,equippedShipStyle,equipShipStyle,shipImage} from './ship-style.js';
import {wordMeaning,wordEntry,loadWordbook} from './wordbook.js';
import {finaleArt} from './finale-art.js';
import {setCharacterArt,characterMarkup} from './character-art.js';
const escapeText=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const practice=new URLSearchParams(location.search).get('trial')==='1';
const voyageTrial=practice&&new URLSearchParams(location.search).get('voyage')==='1';
const $=s=>document.querySelector(s), KEY=voyageTrial?'vocabviking-first-voyage-v1':practice?'vocabviking-practice-v1':'vocabviking-saga-v2', pause=ms=>new Promise(r=>setTimeout(r,ms));
const engine=createEngineClient();setTimeout(()=>engine.prepare(),0);
let stored={mode:'family',sound:true,profiles:{}}, storageOK=true;
try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&typeof v==='object')stored={...stored,...v};}catch{storageOK=false;}
if(!MODES[stored.mode])stored.mode='family';if(!stored.profiles||typeof stored.profiles!=='object')stored.profiles={};
if(stored.flowVersion!==1){stored.cascadeSpeed='quick';stored.flowVersion=1;}
if(!['quick','read'].includes(stored.cascadeSpeed))stored.cascadeSpeed='quick';
function preferredLayout(){return ['compact','classic'].includes(stored.boardSize)?stored.boardSize:matchMedia('(max-width:670px), (pointer:coarse) and (max-width:1024px)').matches?'compact':'classic';}
function newRun(level,mode=stored.mode){return newGame(level,mode,preferredLayout());}
function profile(){const mode=stored.mode;let p=stored.profiles[mode];if(!p||!Number.isInteger(p.unlocked)||p.unlocked<1)p=stored.profiles[mode]={unlocked:1,completed:{},bonuses:{},reward:0};p.completed??={};p.bonuses??={};p.reward??=0;prepareJourney(p);return p;}
let game=validSave(profile().run)?upgradeGame(profile().run,preferredLayout()):newRun(1,stored.mode),selected=null,hinted=[],busy=false,smashArmed=false,pointerStart=null,focusIndex=0,audio,installPrompt,mapFirst=1,calloutTimer;
let viewedChapter=null,particleTimer,scoreFrame=0,scoreTarget=null;
let arrivalPlayLevel=null;
let lastRaid=[],recapLevel=null,planning=stored.scout!==false,finaleKey='',boardCountKey='';
let moveCheckpoint=null;
let previewNeighbour=null,dragPreview=null;
const trailLocations=[[42,84],[70,77],[61,62],[31,54],[39,37],[70,28],[49,9]];
function save(){const p=profile(),savedGame=busy&&moveCheckpoint?moveCheckpoint:game;if(savedGame.daily){p.expeditions??={};p.expeditions.run=savedGame;}else p.run=savedGame;try{localStorage.setItem(KEY,JSON.stringify(stored));storageOK=true;}catch{storageOK=false;}$('#save-status').textContent=storageOK?practice?'◆ Practice saved separately · main adventure safe':'◆ Adventure saved on this device':'◆ Progress lasts for this visit · storage unavailable';}
function recoverMove(){
  if(moveCheckpoint)game=moveCheckpoint;moveCheckpoint=null;busy=false;selected=null;hinted=[];smashArmed=false;previewNeighbour=null;dragPreview=null;
  $('#board').classList.remove('reading-word');$('.board-frame').classList.remove('impact','viking-vibes');$('#smash-overlay').classList.remove('active');
  resetRecap();renderBoard();updateHud();save();showMovePreview('TRY THAT MOVE AGAIN','Your board and move were kept');
}
function restoreCampaign(){if(game.daily){save();game=validSave(profile().run)?upgradeGame(profile().run,preferredLayout()):newRun(profile().unlocked,stored.mode);resetRecap();}}
function message(text,type=''){$('#game-message').textContent=text;$('#game-message').className=`game-message ${type}`;if(type!=='success')$('#word-strip').hidden=true;}
function tone(kind='tap',chain=1){
  if(!stored.sound)return;
  try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();if(kind==='crack'||kind==='smash'){const frames=Math.floor(audio.sampleRate*.16),buffer=audio.createBuffer(1,frames,audio.sampleRate),samples=buffer.getChannelData(0);for(let i=0;i<frames;i++)samples[i]=(Math.random()*2-1)*(1-i/frames);const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=kind==='smash'?650:1800;gain.gain.setValueAtTime(kind==='smash'?.2:.055,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16);source.connect(filter);filter.connect(gain);gain.connect(audio.destination);source.start();if(kind==='crack')return;}const notes=kind==='fury'?[196,294,392,587]:kind==='smash'?[100,160,220,330]:kind==='match'?[440,554,659]:kind==='win'?[523,659,784,1047]:kind==='bad'?[200,170]:[480];notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+i*.065;o.type=kind==='smash'?'triangle':'sine';o.frequency.value=f*(kind==='match'?1+Math.min(4,chain-1)*.12:1);g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(.08,at+.015);g.gain.exponentialRampToValueAtTime(.001,at+.2);o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+.21);});}catch{}
}
function dialog(id){document.querySelectorAll('dialog[open]').forEach(d=>d.close());$(id).showModal();$(id).scrollTop=0;}
function settingsUI(){document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===stored.mode);b.setAttribute('aria-pressed',String(b.dataset.mode===stored.mode));});$('#sound-button').setAttribute('aria-pressed',String(!!stored.sound));$('#sound-button').setAttribute('aria-label',stored.sound?'Turn sound off':'Turn sound on');document.querySelectorAll('[data-power-guide]').forEach(el=>el.textContent=powerDescription(game));document.body.dataset.cascadeSpeed=stored.cascadeSpeed||'quick';$('#cascade-speed').value=stored.cascadeSpeed||'quick';$('#menu-sound b').textContent=stored.sound?'SOUND ON':'SOUND OFF';$('#menu-sound').setAttribute('aria-pressed',String(!!stored.sound));applyAppearance();}
function paintScore(value){
  if(scoreTarget===value)return;scoreTarget=value;cancelAnimationFrame(scoreFrame);
  const el=$('#score'),from=Number(el.textContent.replace(/,/g,''))||0;
  if(!busy||value<=from||matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=value.toLocaleString();return;}
  const started=performance.now();el.classList.remove('score-kick');void el.offsetWidth;el.classList.add('score-kick');
  function frame(now){const t=Math.max(0,Math.min(1,(now-started)/320));el.textContent=Math.round(from+(value-from)*(1-(1-t)**3)).toLocaleString();if(t<1)scoreFrame=requestAnimationFrame(frame);}
  scoreFrame=requestAnimationFrame(frame);
}
function updateHud(){
  document.body.dataset.firstVoyage=String(isFirstVoyage(game));
  document.body.dataset.boardLayout=gridFor(game).id;$('#board').style.setProperty('--board-columns',gridFor(game).columns);
  const selectedSize=preferredLayout()==='compact'?'6×6':'7×8';
  $('#board-size').value=stored.boardSize||'auto';$('#board-size-note').textContent=`Current board: ${gridFor(game).columns}×${gridFor(game).rows}. Selected size: ${selectedSize}.`;
  $('#restart-layout-button').textContent=`${game.daily?'RESTART TODAY':'RESTART QUEST'} · ${selectedSize}`;$('#restart-layout-button').disabled=busy;
  const rule=regionRuleFor(game.level);$('#region-rule-button').hidden=!game.region;$('#region-rule-button').textContent=`${rule.icon} ${rule.short}`;

  const countKey=JSON.stringify([game.board,game.specials,game.mode]);
  if(countKey!==boardCountKey){
    const counts=boardCounts(game);boardCountKey=countKey;
    $('#board-word-count').textContent=counts.words;$('#word-swap-count').textContent=counts.totalSwaps;$('#power-combo-swap-count').textContent=counts.powerComboSwaps;$('#familiar-swap-count').textContent=counts.familiarSwaps;
    $('#multi-word-swap-count').textContent=counts.multiWordSwaps;$('#power-pair-detail-count').textContent=counts.powerComboSwaps;
    $('#board-counts').setAttribute('aria-label',`${counts.totalSwaps} playable swaps, including ${counts.familiarSwaps} familiar-word swaps, ${counts.multiWordSwaps} multi-word swaps and ${counts.powerComboSwaps} charged-rune pairs, ${counts.words} words currently formed. Tap for explanation.`);
  }
  $('#treasure-coach').disabled=busy;
  $('#word-strip').querySelectorAll('button').forEach(button=>button.disabled=busy);$('#board-counts').disabled=busy;$('#board-counts').setAttribute('aria-busy',String(busy));
  $('#board').setAttribute('aria-label',`Rune stones. Swap neighbouring letters to make words of ${minimumWordLength(game)} or more letters across or down.`);
  paintScore(game.score);$('#target').textContent=game.target.toLocaleString();$('#moves').textContent=game.moves;
  const quest=questPresentation(game);$('#quest-headline').textContent=quest.headline;$('#quest-instruction').textContent=quest.instruction;
  $('#objective-list').hidden=!quest.mixed;$('#score-summary').disabled=busy;$('#score-summary').setAttribute('aria-label',`Score ${game.score.toLocaleString()}. View optional mastery stars.`);
  $('#goal-label').textContent='OPTIONAL STARS ↗';
  $('#objective-list').innerHTML=game.objectives.map(goal=>`<div class="quest-goal ${objectiveValue(game,goal)>=goal.goal?'done':''}"><span>${{score:'★',ice:'❄',runes:'ᚱ',relics:'◆',long:'ABC',words:'ABC',forge:'ᛟ',powers:'✹',combos:'↔',regional:regionRuleFor(game.level).icon}[goal.kind]}</span><div><b>${objectiveLabel(goal,game)}</b><small>${Math.min(goal.goal,objectiveValue(game,goal))} / ${goal.goal}</small></div>${objectiveValue(game,goal)>=goal.goal?'<strong>✓</strong>':''}</div>`).join('');
  $('#target').parentElement.hidden=!game.objectives.some(goal=>goal.kind==='score');
  $('#quest-title').textContent=game.daily?game.daily.title:levelDefinition(game.level).title;
  $('#level-title').textContent=game.daily?'DAILY EXPEDITION':`LEVEL ${game.level}`;$('#level-number').textContent=game.daily?'ᛟ':game.level;
  $('#level-world').textContent=`${minimumWordLength(game)}+ LETTER WORDS · ${game.daily?game.daily.date:chapterFor(game.level).name.toUpperCase()}`;
  const progress=objectivePercent(game);$('#score-progress').style.width=progress+'%';$('#quest-progress').setAttribute('aria-valuenow',String(Math.round(progress)));
  document.querySelectorAll('.mastery-stars>span').forEach((star,i)=>star.classList.toggle('lit',earnedStars(game)>i));
  $('#mastery-button').textContent=`★ ${earnedStars(game)} / 3 · GOALS`;
  $('#forge-button').textContent=game.forgeDirection==='column'?'FORGE ↕':'FORGE ↔';
  $('#forge-button').disabled=busy;$('#plan-button').disabled=busy;
  $('#tools-button').disabled=busy;$('#power-guide').textContent=powerDescription(game);
  document.querySelectorAll('[data-power-guide]').forEach(el=>el.textContent=powerDescription(game));
  $('#forge-button').setAttribute('aria-label',`Change the direction of ${powerThresholds(game).line}-letter line runes`);
  $('#plan-button').setAttribute('aria-pressed',String(planning));
  updateFinale();
  $('#hint-count').textContent=`${game.hints} left`;$('#shuffle-count').textContent=`${game.shuffles} left`;
  $('#hint-button').disabled=busy||game.hints<=0||game.status!=='playing';$('#shuffle-button').disabled=busy||game.shuffles<=0||game.status!=='playing';
  $('#combo-recap-button').disabled=busy;
  const canSmash=game.charge>=5||game.smashes>0;
  $('#smash-charge').innerHTML=Array.from({length:5},(_,i)=>`<i class="${canSmash||i<game.charge?'lit':''}"></i>`).join('');
  document.querySelectorAll('[data-power-line]').forEach(el=>el.textContent=powerThresholds(game).line);
  document.querySelectorAll('[data-power-blast]').forEach(el=>el.textContent=powerThresholds(game).blast);
  $('#smash-button').disabled=busy||!canSmash||game.status!=='playing';$('#smash-button').classList.toggle('ready',canSmash);$('#smash-button').classList.toggle('armed',smashArmed);
  $('#smash-label').textContent=smashArmed?'PICK A STONE!':canSmash?'READY!':`${game.charge} / 5 words`;
  $('#fury-progress').style.width=$('#mobile-fury-progress').style.width=Math.min(100,game.charge*20)+'%';
  $('#fury-label').textContent=canSmash?'Skadi is ready. Unleash her!':`${game.charge} / 5 words from your swaps`;
  $('#mobile-fury-label').textContent=canSmash?'READY!':`${game.charge} / 5`;
  renderVoyageFocus(canSmash);
  $('#cascade-best').textContent=`×${Math.max(1,game.bestCascade)}`;
  $('#found-words').innerHTML=game.found.length?game.found.slice(-15).reverse().map(w=>`<button data-word="${w}">${w}</button>`).join(''):'<span>Your legend starts here.</span>';
  settingsUI();
}
function renderVoyageFocus(canSmash){
  const panel=$('#voyage-focus');panel.hidden=!isFirstVoyage(game);if(panel.hidden)return;
  // Freeze the candidates while stones move; replace them only on a settled board.
  if(!busy){
    const available=new Set(familiarMoves(game).flatMap(move=>move.matches.map(match=>match.word)).filter(word=>FAMILIAR_WORDS.has(word)));
    const def=levelDefinition(game.level),preferred=game.mode==='gentle'?def.gentleWords:def.words;
    const candidates=[...new Set([...preferred.filter(w=>available.has(w)),...available])].slice(0,3);
    $('#voyage-words').textContent=candidates.length?candidates.join(' · '):'Fresh words on their way';
  }
  $('#voyage-hammer').textContent=canSmash?'HAMMER READY · Smash → pick a stone':`${5-game.charge} word${5-game.charge===1?'':'s'} to your hammer · charge carries over`;
  $('#voyage-part').textContent=`QUEST ${game.level}/5 · EARN ${firstVoyageProgress({unlocked:game.level}).next.toUpperCase()}`;
}
function updateWordStrip(){
  const entries=lastRaid.flatMap(wave=>wave.words.map(word=>({...word,chain:wave.chain})));
  $('#word-strip').hidden=!entries.length;
  $('#word-strip').innerHTML=entries.map(word=>`<button data-word="${word.word}" ${busy?'disabled':''}>${word.word}<small>${pointsText(word.points)}</small></button>`).join('');
}
function showMovePreview(title,detail,benefit=''){$('#move-preview').hidden=false;$('#preview-word').textContent=title;$('#preview-detail').textContent=detail;$('#preview-benefit').textContent=benefit;$('#preview-benefit').hidden=!benefit;}
function hideMovePreview(){$('#move-preview').hidden=true;}
function showHint(move){
  if(!move)return;
  hinted=[move.a,move.b];const preview=hintDescription(move,game.board);
  const chest=treasureGuide(game)[0],drop=move.treasure,combo=comboEffect(game,move.a,move.b);
  const effect=scoutOptions(game,move.a).find(o=>o.index===move.b)?.effect||'';if(combo)preview.title=combo.label;
  let benefit=effect||preview.location;
  if(chest)benefit=drop?.landed?'This swap delivers the chest!':drop?.rowsDropped?`This swap drops the chest ${drop.rowsDropped} row${drop.rowsDropped===1?'':'s'}`:effect||(game.charge>=5||game.smashes>0?'Smash is ready · clear the gold column':`Make words to charge Smash · ${5-game.charge} more needed`);
  showMovePreview(preview.title,preview.detail,benefit);paintSelection();message(`${preview.title}. ${preview.detail}.`,'success');
}
function renderBoard(drops=[]){
  const positions=new Map(drops.map(d=>[d.to,d]));
  $('#board').innerHTML=game.board.map((letter,i)=>{const d=positions.get(i),special=game.specials[i],ice=game.ice[i],rune=game.runes[i],relic=letter==='#',regionMark=game.region?.marks[i],regionRule=regionRuleFor(game.level);
    const label=`${relic?'Treasure chest — drop to bottom, tap for help':letter+', '+letterValue(letter)+' point'+(letterValue(letter)===1?'':'s')}, row ${Math.floor(i/gridFor(game).columns)+1}, column ${i%gridFor(game).columns+1}${ice?`, ${ice} ice layer${ice===1?'':'s'}`:''}${rune?', buried rune':''}${special?`, ${special} power rune`:''}${regionMark?`, ${regionRule.name} mark`:''}`;
    return `<button class="stone ${stoneTier(letter)?.colour||'amber'}${d&&d.distance?' falling':''}${relic?' relic-stone':''}${special?' charged-stone':''}${regionMark?' regional-stone':''}" style="--drop:${d?.distance||0};--delay:${d?.isNew?(i%gridFor(game).columns)*(stored.cascadeSpeed==='read'?10:3):0}ms" data-cell="${i}" aria-label="${label}" aria-pressed="false" tabindex="${i===focusIndex?'0':'-1'}"><span class="stone-skin"></span>${relic?'<svg class="treasure-art" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 29q0-18 24-18t24 18v24H8Z" fill="#a56424" stroke="#ffda7b" stroke-width="4"/><path d="M9 31h46M20 15v37m24-37v37" stroke="#f5c45b" stroke-width="5"/><path d="M27 28h10v14H27Z" fill="#ffe298" stroke="#744723" stroke-width="2"/></svg><span class="treasure-drop" aria-hidden="true">↓</span>':`<span class="letter">${letter}</span><small class="letter-value" aria-hidden="true">${letterValue(letter)}</small>`}${regionMark?`<span class="region-mark" data-kind="${game.region.kind}" aria-hidden="true">${regionRule.icon}</span>`:''}${rune?'<span class="buried-rune" aria-hidden="true">ᚱ</span>':''}${ice?`<span class="ice-coating" aria-hidden="true"><b>❄${ice===2?'²':''}</b></span>`:''}${special?`<span class="special-marker" aria-hidden="true">${{row:'↔',column:'↕',blast:'✹'}[special]}</span>`:''}</button>`;}).join('');
  renderTreasureGuide();paintSelection();
}
function renderTreasureGuide(){
  const chests=treasureGuide(game),coach=$('#treasure-coach');coach.hidden=!chests.length;
  if(!chests.length){$('#treasure-docks').replaceChildren();return;}
  for(const chest of chests)for(const index of chest.route){const tile=document.querySelector(`[data-cell="${index}"]`);tile?.classList.add('treasure-route');if(tile){tile.setAttribute('aria-label',tile.getAttribute('aria-label')+', clear below the treasure');if(index===chest.landing)tile.classList.add('treasure-landing');}}
  $('#treasure-docks').innerHTML=chests.map(chest=>`<span style="left:${(chest.column+.5)/gridFor(game).columns*100}%" aria-hidden="true">⚓</span>`).join('');
  const nearest=[...chests].sort((a,b)=>a.rowsLeft-b.rowsLeft)[0];
  coach.innerHTML=`<b>CHEST: ${nearest.rowsLeft} ROW${nearest.rowsLeft===1?'':'S'} TO THE BOTTOM ↓</b><small>Clear letters in the gold column · tap chest for help</small>`;
}
function showTreasureHelp(){
  const chest=treasureGuide(game)[0];if(!chest)return;
  const letters=chest.route.map(i=>game.board[i]).join(', ');
  $('#treasure-current-state').textContent=`Your chest is in column ${chest.column+1}. It has ${chest.rowsLeft} row${chest.rowsLeft===1?'':'s'} to go. The gold column underneath contains ${letters}. Make a word through any one of those letters; the chest falls into the space.`;
  $('#treasure-demonstrate').hidden=game.level!==4||!!game.daily;dialog('#treasure-dialog');
}
$('#treasure-coach').addEventListener('click',showTreasureHelp);
$('#treasure-demonstrate').addEventListener('click',()=>{if(busy)return;$('#treasure-dialog').close();const move=bestMove(game);if(move){selected=null;showHint(move);}else message('Use Shuffle to bring fresh letters.');});
function paintSelection(){
  const options=planning&&selected!==null&&!busy?scoutOptions(game,selected):[];
  document.querySelectorAll('[data-cell]').forEach((tile,i)=>{const option=options.find(o=>o.index===i);tile.classList.toggle('selected',selected===i);tile.classList.toggle('swap-neighbour',selected!==null&&adjacent(selected,i,game)&&game.board[i]!=='#'&&!busy);tile.classList.toggle('hinted',hinted.includes(i));tile.dataset.hintArrow=hinted.includes(i)?swapDirection(i,hinted.find(other=>other!==i),game)?.arrow||'':'';tile.classList.toggle('smash-target',smashArmed);tile.classList.toggle('word-option',!!option&&!option.power);tile.classList.toggle('forge-option',!!option?.power);tile.dataset.forge=option?.power?option.label:'';tile.dataset.scoutBaseLabel??=tile.getAttribute('aria-label');const explanation=option?`${option.instruction}${option.words.length?' to make '+option.words.join(' and '):' to combine power runes'}`:'';tile.setAttribute('aria-label',tile.dataset.scoutBaseLabel+(explanation?'; '+explanation:''));if(explanation)tile.title=explanation;else tile.removeAttribute('title');tile.setAttribute('aria-pressed',String(selected===i));tile.disabled=busy||game.status!=='playing';});
  // Scout uses the permanent feedback area, so switching it on never resizes the board.
  $('#plan-note').hidden=true;
  let pair=dragPreview;
  if(!pair&&selected===null&&hinted.length===2)pair={a:hinted[0],b:hinted[1]};
  if(!pair&&selected!==null&&options.length&&previewNeighbour!==-1){const preferred=options.find(o=>o.index===previewNeighbour)||options.find(o=>hinted.includes(o.index))||options.find(o=>o.advancesQuest)||options[0];previewNeighbour=preferred.index;pair={a:selected,b:preferred.index};}
  const preview=!busy&&game.status==='playing'&&pair?prospectiveWord(game,pair.a,pair.b):null;
  drawWordPreview(preview);
  const choices=$('#swap-choices');choices.hidden=busy||options.length<2;
  choices.innerHTML=choices.hidden?'':options.map(option=>`<button data-preview-neighbour="${option.index}" aria-pressed="${preview?.b===option.index}">${escapeText(option.combo?'POWER':option.words.join(' + '))} ${option.arrow}</button>`).join('');
  if(preview)showMovePreview(`AFTER SWAP · ${preview.title}`,`Swap ${game.board[preview.a]} ${swapDirection(preview.a,preview.b,game).arrow} ${game.board[preview.b]} · tap the neighbour or swipe to play`,preview.benefit);
}
function drawWordPreview(preview){
  const layer=$('#word-paths');layer.replaceChildren();
  document.querySelectorAll('#board [data-cell]').forEach(tile=>{tile.classList.remove('preview-swap','preview-power-target');delete tile.dataset.previewArrow;});
  if(!preview)return;
  const origin=layer.getBoundingClientRect();
  for(const path of preview.paths){
    const first=document.querySelector(`[data-cell="${path.indices[0]}"]`).getBoundingClientRect(),last=document.querySelector(`[data-cell="${path.indices.at(-1)}"]`).getBoundingClientRect(),outline=document.createElement('i');
    outline.className='word-path';outline.dataset.direction=path.direction;outline.style.cssText=`left:${first.left-origin.left-3}px;top:${first.top-origin.top-3}px;width:${last.right-first.left+6}px;height:${last.bottom-first.top+6}px`;layer.append(outline);
  }
  // Keep the real letters visible until an exchange is committed. Drawing the
  // future letters here makes an unsolved board look like a completed word.
  for(const [index,other] of [[preview.a,preview.b],[preview.b,preview.a]]){const tile=document.querySelector(`[data-cell="${index}"]`),direction=swapDirection(index,other,game);tile.classList.add('preview-swap');tile.dataset.previewArrow=direction.arrow;tile.setAttribute('aria-label',tile.getAttribute('aria-label')+`; proposed swap with ${game.board[other]} ${direction.word}`);}
  for(const index of preview.powerCells)document.querySelector(`[data-cell="${index}"]`)?.classList.add('preview-power-target');
}
$('#swap-choices').addEventListener('click',event=>{const choice=event.target.closest('[data-preview-neighbour]');if(!choice||busy||selected===null)return;previewNeighbour=Number(choice.dataset.previewNeighbour);paintSelection();});
$('#board').addEventListener('focusin',event=>{const tile=event.target.closest('[data-cell]');if(!tile||busy||selected===null)return;const next=Number(tile.dataset.cell);if(adjacent(selected,next,game)&&analyzeSwap(game.board,selected,next,game.specials,minimumWordLength(game))){previewNeighbour=next;paintSelection();}});
window.addEventListener('resize',()=>{if(!busy)paintSelection();});

function mapUI(){
  const p=profile(),nav=prepareJourney(p),currentChapter=chapterFor(p.unlocked);
  const chapter=chapterFor(((viewedChapter??currentChapter.number)-1)*7+1);mapFirst=chapter.first;
  $('#trail-nodes').innerHTML=trailLocations.map(([x,y],i)=>{const level=mapFirst+i;if(level>LEVEL_COUNT)return '';const done=!!p.completed[level],current=level===p.unlocked,pending=nav.pending?.to===level,stars=Math.max(0,Math.min(3,p.stars?.[level]||0));return `<button class="trail-node ${done?'complete':current?'current':pending?'awaiting-rune':'locked'}" data-level="${level}" style="left:calc(var(--trail-left,0%) + ${x}% * var(--trail-scale,1));top:${y}%" ${level>p.unlocked&&!pending?'disabled':''} aria-label="${pending?'Activate rune for':done?'Replay':current?'Play':'Locked'} level ${level}${done?`, ${stars?`${stars} stars`:'cleared'}`:''}"><span>${level}</span>${pending?'<small>ᚱ RUNE</small>':done?`<small>${stars?'★'.repeat(stars)+'☆'.repeat(3-stars):'CLEARED'}</small>`:current?'<small>PLAY</small>':''}</button>`;}).join('');
  $('#next-quest').textContent=nav.pending?`Rune ready · sail to level ${nav.pending.to}`:p.campaignComplete?'200 QUESTS · SAGA COMPLETE':`Level ${p.unlocked} · ${levelDefinition(p.unlocked).title}`;
  $('#play-button').innerHTML=nav.pending?'SAIL & PLAY <span>ᚱ</span>':'PLAY <span>▶</span>';
  $('#campaign-count').textContent=`${Math.min(LEVEL_COUNT,questsCompleted(p))} / ${LEVEL_COUNT} QUESTS CONQUERED`;
  $('#chapter-picker').value=String(chapter.number);
  $('#map-chapter').textContent=`Chapter ${chapter.number} · ${chapter.name}`;
  $('#previous-region').disabled=chapter.number<=1;$('#next-region').disabled=chapter.number>=Math.ceil(LEVEL_COUNT/7);
  document.querySelectorAll('.trail-path path').forEach(path=>path.setAttribute('d',chapter.first+6>LEVEL_COUNT?'M295 458C540 525 600 352 427 335S140 360 217 292':'M295 458C540 525 600 352 380 370S105 302 255 245 572 208 488 120 365 86 342 38'));
  paintRegion(chapter);renderLongship();positionShip(p.unlocked);
  const bonus=Math.floor((p.unlocked-1)/3);$('#bonus-stop').classList.toggle('unlocked',bonus>=1);
  $('#mobile-bonus-stop').disabled=bonus<1;$('#mobile-bonus-stop').setAttribute('aria-label',bonus<1?'Rune riddle · unlock after level 3':'Play bonus rune riddle');$('#mobile-bonus-status').textContent=bonus<1?'AFTER LEVEL 3':p.bonuses[bonus]?.solved?'SOLVED':'BONUS READY';
  $('#bonus-label').textContent=bonus<1?'Unlock after level 3':p.bonuses[bonus]?.solved?'Ancient word discovered':'Bonus · +1 Viking Smash';
  renderRewardPreview();settingsUI();
}
function showWelcome(){
  if(busy)return;restoreCampaign();selected=null;hinted=[];smashArmed=false;
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  $('#map-screen').hidden=true;$('#play-screen').hidden=true;$('#welcome-screen').hidden=false;
  const p=profile(),nav=prepareJourney(p),completed=questsCompleted(p);
  const resume=game.status==='playing'&&(game.score>0||runStats(game).movesUsed>0);
  const nextLevel=resume?game.level:p.unlocked;$('#welcome-play').dataset.level=String(nextLevel);
  $('#welcome-play').innerHTML=nav.pending?'SAIL & PLAY <span>ᚱ</span>':p.campaignComplete?'PLAY AGAIN <span>▶</span>':completed||resume?'CONTINUE <span>▶</span>':'LET’S PLAY <span>▶</span>';
  $('#welcome-progress').textContent=nav.pending?`Your rune is ready. Sail to level ${nav.pending.to}!`:p.campaignComplete?'200 quests conquered. Your legend lives on.':completed||resume?`${completed} / 200 quests conquered · ${resume?'Resume':'Next up:'} level ${nextLevel}`:'Your first adventure starts here. 200 quests await.';
  $('#welcome-mode').innerHTML=`${MODES[stored.mode].name.toUpperCase()} · ${minimumWordLength(game)}+ LETTERS <span>⌄</span>`;
  paintRegion(chapterFor(p.unlocked));settingsUI();save();window.scrollTo({top:0});
}
function showMap(){if(busy)return;$('#welcome-screen').hidden=true;restoreCampaign();selected=null;hinted=[];smashArmed=false;viewedChapter=null;$('#play-screen').hidden=true;$('#map-screen').hidden=false;document.querySelectorAll('dialog[open]').forEach(d=>d.close());mapUI();save();window.scrollTo({top:0});}
function playLevel(level=profile().unlocked){
  if(busy||level>profile().unlocked||level>LEVEL_COUNT)return;
  $('#welcome-screen').hidden=true;restoreCampaign();
  const resume=game.level===level&&game.mode===stored.mode&&game.status==='playing';
  if(!resume){const previous=game;game=newRun(level,stored.mode);carryVoyagePower(previous,game);}
  startVoyageHammer(profile(),game);
  if(!resume||recapLevel!==`${game.mode}:${level}:${game.moves}`)resetRecap();
  if(profile().reward){game.smashes+=profile().reward;profile().reward=0;}
  paintRegion(chapterFor(level));
  clearTimeout(calloutTimer);$('#combo-callout').classList.remove('show');
  $('#map-screen').hidden=true;$('#play-screen').hidden=false;selected=null;hinted=[];smashArmed=false;focusIndex=0;updateHud();renderBoard();save();
  hideMovePreview();

  if(isFirstVoyage(game))message('Find one of the words above. Swap two touching letters · across or down.');
  else if(level===1&&game.found.length===0)message(`Make ${minimumWordLength(game)}+ letters across or down; colours do not need to match.`);
  else message(game.campaignVersion===0?'Your saved quest is preserved. New campaign goals begin with your next quest.':objectiveSummary(game));
  if(!isFirstVoyage(game)&&level>1&&level<=20&&game.found.length===0)message(lessonFor(game));
  if(game.objectives.some(goal=>goal.kind==='combos')&&level<=20&&!game.stats?.movesUsed&&!game.stats?.powerCombos){const hint=bestMove(game);if(hint?.combo)showHint(hint);}
  if(game.region&&!stored.regionLessons?.[game.region.kind])showRegionRule(true);
  else if(game.board.includes('#')&&!stored.treasureExplained){stored.treasureExplained=true;save();const hint=bestMove(game);if(hint)showHint(hint);else showMovePreview('DROP THE CHEST','Clear letters below the gold column','Tap the chest whenever you need help');}
  window.scrollTo({top:0});
}
function callout(title,subtitle=''){
  const el=$('#combo-callout');clearTimeout(calloutTimer);el.classList.remove('word-callout');el.innerHTML=`<strong>${title}</strong><span>${subtitle}</span>`;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');calloutTimer=setTimeout(()=>el.classList.remove('show'),850);
}
const pointsText=points=>`+${points.toLocaleString()}`;
function resetRecap(){hideMovePreview();lastRaid=[];recapLevel=null;$('#combo-recap-button').hidden=true;$('#result-combo-recap').hidden=true;$('#word-strip').hidden=true;$('#word-strip').replaceChildren();}
function recapMarkup(){
  return lastRaid.map(wave=>`<section class="recap-wave"><h3><span>${wave.label|| (wave.chain>1?`CASCADE ${wave.chain} · ×${wave.multiplier}`:'FIRST MATCH')}</span><span>${pointsText(wave.points)}</span></h3><div class="recap-word-list">${wave.words.map(entry=>`<span><button data-word="${entry.word}">${entry.word} ⓘ</button><small>${pointsText(entry.points)}</small>${wordMeaning(entry.word)?`<em>${escapeText(wordMeaning(entry.word))}</em>`:''}</span>`).join('')}</div>${wave.effects?.length?`<p>${wave.effects.join(' · ')}</p>`:''}${wave.bonus?`<p>Power / region / treasure bonus: ${pointsText(wave.bonus)}</p>`:''}</section>`).join('');
}
function updateRecap(){
  const summary=raidSummary(lastRaid),count=summary.words.length;
  recapLevel=`${game.mode}:${game.level}:${game.moves}`;
  $('#combo-recap-button').hidden=!lastRaid.length;
  $('#combo-recap-count').textContent=count?`${count} WORD${count===1?'':'S'}`:'POWER';
  $('#combo-recap-button').setAttribute('aria-label',`Review last ${count?'word combo':'power strike'}: ${summary.points.toLocaleString()} points`);
  $('#recap-total').textContent=`${pointsText(summary.points)} POINTS`;
  $('#recap-description').textContent=`${count?`${count} word${count===1?'':'s'}`:'Power clear'} · ${lastRaid.length} wave${lastRaid.length===1?'':'s'} · best multiplier ×${summary.multiplier}`;
  $('#recap-waves').innerHTML=recapMarkup();
  $('#result-combo-recap').hidden=!lastRaid.length;
  $('#result-combo-recap').open=false;
  $('#result-combo-summary').textContent=`${count?`LAST COMBO · ${count} WORD${count===1?'':'S'}`:'POWER STRIKE'} · ${pointsText(summary.points)}`;
  $('#result-combo-waves').innerHTML=recapMarkup();
}
$('#combo-recap-button').addEventListener('click',async()=>{if(busy||!lastRaid.length)return;try{await loadWordbook();}catch{}if(!busy&&lastRaid.length){updateRecap();dialog('#combo-recap-dialog');}});
function particles(indices){
  clearTimeout(particleTimer);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const fx=$('#board-fx'),board=$('#board').getBoundingClientRect(),frame=$('.board-frame').getBoundingClientRect();
  fx.innerHTML=indices.flatMap(index=>Array.from({length:5},()=>`<i class="shard" style="--x:${board.left-frame.left+(index%gridFor(game).columns+.5)*board.width/gridFor(game).columns}px;--y:${board.top-frame.top+(Math.floor(index/gridFor(game).columns)+.5)*board.height/gridFor(game).rows}px;--dx:${(Math.random()-.5)*160}px;--dy:${(Math.random()-.7)*170}px;--rotate:${Math.random()*700}deg;--shade:${['#eab859','#90edff','#af83fa','#f47e66'][Math.floor(Math.random()*4)]}"></i>`)).join('');
  particleTimer=setTimeout(()=>fx.replaceChildren(),stored.cascadeSpeed==='read'?850:700);
}
function chargeSpark(indices){
  if(!indices.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const board=$('#board').getBoundingClientRect(),frame=$('.board-frame').getBoundingClientRect(),target=$('#smash-button').getBoundingClientRect(),columns=gridFor(game).columns;
  const x=board.left-frame.left+indices.reduce((sum,i)=>sum+(i%columns+.5)*board.width/columns,0)/indices.length;
  const y=board.top-frame.top+indices.reduce((sum,i)=>sum+(Math.floor(i/columns)+.5)*board.height/gridFor(game).rows,0)/indices.length;
  const rune=document.createElement('span');rune.className='charge-spark';rune.textContent='ᚱ';rune.style.cssText=`left:${x}px;top:${y}px;--charge-x:${target.left-frame.left+target.width/2-x}px;--charge-y:${target.top-frame.top+target.height/2-y}px`;
  $('#board-fx').append(rune);
}
async function clearMatches(matches,chain,options={}){
  const chestBefore=treasureGuide(game);
  const chargeBefore=game.charge,wasReady=game.charge>=5,timing=revealTiming(stored.cascadeSpeed,options.automatic?2:chain),reveals=revealGroups(matches,stored.cascadeSpeed),revealStarted=performance.now();
  // Let the player read their word while the worker prepares the falling tiles.
  // Computation overlaps the existing reading beat instead of adding a pause.
  const firstGroup=reveals[0]||[],firstIndices=new Set(firstGroup.length?firstGroup.flatMap(m=>m.indices):options.forced||[]);
  $('#board').classList.add('reading-word');
  document.querySelectorAll('[data-cell]').forEach(tile=>tile.classList.toggle('word-glow',firstIndices.has(Number(tile.dataset.cell))));
  showMovePreview(firstGroup.map(m=>m.word).join(' + ')||options.label||'RUNE COMBO',wordRevealLabel(chain,0,options.automatic));
  const result=await engine.run('clear',game,{matches,chain,options}),points=result.points;
  game=result.game;updateHud();
  const wave=wordWave(matches,chain,points,options.label||(options.forced?.length?'RUNE COMBO!':''));
  wave.effects=result.effects||[];lastRaid.push(wave);tone(game.charge>=5&&!wasReady?'fury':'match',chain);
  updateWordStrip();
  clearTimeout(calloutTimer);$('#combo-callout').classList.remove('show');
  $('#warrior-quote').innerHTML=chain>1?'That’s a<br>chain reaction!':result.created.length?'A power rune!<br>Use it wisely.':'Make it<br>THUNDER!';
  message(`${matches.map(m=>m.word).join(' + ')||'Rune combo'} · +${points} points${result.created.length?' · POWER RUNE FORGED!':''}${result.collected?' · TREASURE LANDED!':''}`,'success');
  save();
  // Flow shows simultaneous words together, keeping the player's word first.
  // Reader remains a deliberate option for reading every crossing word in turn.
  for(const [index,group] of reveals.entries()){
    const match=group[0],indices=new Set(group.flatMap(m=>m.indices));
    $('#board').classList.add('reading-word');
    document.querySelectorAll('[data-cell]').forEach(tile=>tile.classList.toggle('word-glow',indices.has(Number(tile.dataset.cell))));
    showMovePreview(group.map(m=>m.word).join(' + '),`${wordRevealLabel(chain,index,options.automatic)} · ${pointsText(group.length>1?wave.points:wave.words[index].points)}`,result.created.length?'POWER RUNE FORGED!':game.charge>=5&&!wasReady?'SMASH READY!':stored.cascadeSpeed==='read'?matchLocation(match,gridFor(game).columns):'');
    await pause(index===0?Math.max(0,timing.word-(performance.now()-revealStarted)):timing.word);
  }
  if(!matches.length){result.removed.forEach(i=>document.querySelector(`[data-cell="${i}"]`)?.classList.add('word-glow'));showMovePreview(options.label||'RUNE COMBO',`${pointsText(points)} · power runes clear these stones`);await pause(Math.max(0,timing.word-(performance.now()-revealStarted)));}
  $('#board').classList.remove('reading-word');
  document.querySelectorAll('.word-glow').forEach(tile=>tile.classList.remove('word-glow'));
  result.removed.forEach(i=>document.querySelector(`[data-cell="${i}"]`)?.classList.add('word-glow'));
  callout(result.created.length?'RUNE FORGED!':game.charge>=5&&!wasReady?'SMASH READY!':options.automatic?'SMASH CASCADE':chain>1?`CASCADE ×${wave.multiplier}`:matches.length>1?`${matches.length} WORD STRIKE!`:'NICE WORD!',pointsText(points));
  result.removed.forEach(i=>document.querySelector(`[data-cell="${i}"]`)?.classList.add('shattering'));particles(result.removed);if(game.charge>chargeBefore)chargeSpark(matches[0]?.indices||result.removed);tone('crack');await pause(timing.break);
  renderBoard(result.drops);await pause(timing.fall);
  const chestAfter=treasureGuide(game),fell=chestBefore.some(chest=>{const after=chestAfter.find(c=>c.column===chest.column);return !after||after.rowsLeft<chest.rowsLeft;});
  if(result.collected){showMovePreview('TREASURE LANDED!',`${result.collected} chest collected · +150 each`);tone('win');await pause(stored.cascadeSpeed==='read'?650:260);}
  else if(fell){const nearest=Math.min(...chestAfter.map(c=>c.rowsLeft));showMovePreview('THE CHEST DROPPED!',`${nearest} row${nearest===1?'':'s'} to the bottom ↓`);if(stored.cascadeSpeed==='read')await pause(350);}
}
async function settle(matches,firstOptions={},openingWaves=[]){
  lastRaid=[...openingWaves];$('#combo-recap-button').hidden=true;
  let chain=1,options=firstOptions;
  while((matches.length||options.forced?.length)&&chain<=8){await clearMatches(matches,chain,options);options={};chain++;matches=wordsFor(game);}
  if(needsVikingVibes(game)){
    clearTimeout(calloutTimer);$('#combo-callout').classList.remove('show');
    showMovePreview('VIKING VIBES!','The earth shakes · fresh letters incoming · FREE');
    $('.board-frame').classList.add('viking-vibes');tone('smash');await pause(stored.cascadeSpeed==='read'?350:180);
    game=await engine.run('refresh',game);$('.board-frame').classList.remove('viking-vibes');
    renderBoard(Array.from({length:gridFor(game).cells},(_,to)=>({to,distance:gridFor(game).rows,isNew:true})));updateHud();save();
    showMovePreview('FRESH RUNES!','Useful words restored · FREE');await pause(stored.cascadeSpeed==='read'?700:260);
  }
  if(lastRaid.length){
    updateRecap();const summary=raidSummary(lastRaid);
    hideMovePreview();
    message(`${summary.words.map(entry=>entry.word).join(' + ')||'VIKING SMASH'} · ${pointsText(summary.points)}${summary.multiplier>1?` · ×${summary.multiplier} combo!`:''}`,'success');
  }
  if(goalComplete(game)&&finaleFor(game))await finishFinale();
  busy=false;moveCheckpoint=null;updateHud();paintSelection();save();checkResult();
}
async function attemptSwap(a,b){
  if(busy||game.status!=='playing'||!adjacent(a,b,game))return;
  if(game.board[a]==='#'||game.board[b]==='#'){selected=null;paintSelection();showTreasureHelp();return;}
  const move=analyzeSwap(game.board,a,b,game.specials,minimumWordLength(game));
  if(!move){selected=a;previewNeighbour=-1;hinted=[];paintSelection();tone('bad');showMovePreview('NO WORD YET',`${game.board[a]} ↔ ${game.board[b]} · no ${minimumWordLength(game)}+ letter word`,'No move used · choose another neighbour');message('No move used. Try another neighbouring letter.');return;}
  const combo=comboEffect(game,a,b),next=swapGame(game,a,b),matches=directWordFirst(move.matches,a,b);
  moveCheckpoint=structuredClone(game);busy=true;selected=null;hinted=[];smashArmed=false;showMovePreview(`${game.board[a]} ↔ ${game.board[b]}`,`${matches.map(m=>m.word).join(' + ')||'POWER COMBO'} · watch these letters exchange`);updateHud();paintSelection();
  const first=document.querySelector(`[data-cell="${a}"]`),second=document.querySelector(`[data-cell="${b}"]`);
  const firstBox=first.getBoundingClientRect(),secondBox=second.getBoundingClientRect();
  first.style.transform=`translate(${secondBox.left-firstBox.left}px,${secondBox.top-firstBox.top}px)`;second.style.transform=`translate(${firstBox.left-secondBox.left}px,${firstBox.top-secondBox.top}px)`;first.classList.add('swapping');second.classList.add('swapping');tone();await pause(180);
  game=next;game.moves--;game.stats={...runStats(game),movesUsed:runStats(game).movesUsed+1,powerCombos:runStats(game).powerCombos+Number(!!combo)};renderBoard();save();await settle(matches,{...combo,anchors:[b,a],deliberate:true});
}
function choose(index){
  if(busy||game.status!=='playing')return;
  if(smashArmed){performSmash(index).catch(recoverMove);return;}
  if(game.board[index]==='#'){selected=null;paintSelection();showTreasureHelp();return;}
  clearTimeout(calloutTimer);$('#combo-callout').classList.remove('show');
  if(selected===index){selected=null;hideMovePreview();paintSelection();return;}
  if(selected!==null&&adjacent(selected,index,game)){attemptSwap(selected,index).catch(recoverMove);return;}
  selected=index;previewNeighbour=null;if(!hinted.includes(index)){hinted=[];const power=game.specials[index];showMovePreview(power?`${game.board[index]} · ${power==='blast'?'BLAST':'LINE'} RUNE`:`${game.board[index]} SELECTED`,power?`Use this letter in a word · clears ${power==='blast'?'the surrounding stones':power==='column'?'its whole column':'its whole row'}`:'Tap a touching letter to swap with it',power?'Or swap it with another charged rune':'Above, below, left or right · or swipe in that direction');}tone();paintSelection();message(hinted.length?'Now choose the other glowing stone to make the word shown above.':'Now choose a neighbour above, below, left or right.');
}
async function performSmash(index){
  if(busy||game.status!=='playing'||(game.charge<5&&game.smashes<1))return;
  moveCheckpoint=structuredClone(game);busy=true;smashArmed=false;selected=null;hinted=[];hideMovePreview();
  if(game.smashes>0)game.smashes--;else game.charge=0;
  const row=Math.floor(index/gridFor(game).columns),col=index%gridFor(game).columns,forced=Array.from({length:gridFor(game).cells},(_,i)=>i).filter(i=>Math.floor(i/gridFor(game).columns)===row||i%gridFor(game).columns===col);
  const resultPending=engine.run('clear',game,{matches:[],chain:1,options:{forced,bonus:400,createSpecials:false}});
  const impact=document.querySelector(`[data-cell="${index}"]`).getBoundingClientRect(),overlay=$('#smash-overlay');overlay.style.setProperty('--strike-x',`${impact.left+impact.width/2}px`);overlay.style.setProperty('--strike-y',`${impact.top+impact.height/2}px`);
  updateHud();paintSelection();$('#smash-overlay').classList.add('active');tone('smash');const [result]=await Promise.all([resultPending,pause(matchMedia('(prefers-reduced-motion: reduce)').matches?100:480)]);
  $('.board-frame').classList.add('impact');result.removed.forEach(i=>document.querySelector(`[data-cell="${i}"]`).classList.add('word-glow'));await pause(100);
  result.removed.forEach(i=>document.querySelector(`[data-cell="${i}"]`).classList.add('shattering'));particles(result.removed);smashImpact(index);game=result.game;callout('VIKING SMASH!',`+${result.points} · ROW + COLUMN`);save();await pause(240);
  renderBoard(result.drops);await pause(320);$('#smash-overlay').classList.remove('active');$('.board-frame').classList.remove('impact');message('Skadi smashed a row AND column! Ice cracks and treasure falls. No move used.','success');await settle(wordsFor(game),{automatic:true},[wordWave([],1,result.points,'VIKING SMASH')]);
}
function smashImpact(index){
  const board=$('#board').getBoundingClientRect(),frame=$('.board-frame').getBoundingClientRect(),{columns,rows}=gridFor(game),w=board.width/columns,h=board.height/rows,x=board.left-frame.left,y=board.top-frame.top,row=Math.floor(index/columns),col=index%columns;
  const group=document.createElement('div');group.className='smash-impact';group.innerHTML=`<i class="smash-lane" style="left:${x}px;top:${y+row*h}px;width:${board.width}px;height:${h}px"></i><i class="smash-lane vertical" style="left:${x+col*w}px;top:${y}px;width:${w}px;height:${board.height}px"></i><i class="strike-core" style="left:${x+(col+.5)*w}px;top:${y+(row+.5)*h}px"></i>`;$('#board-fx').append(group);setTimeout(()=>group.remove(),550);
}
function celebrate(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;$('#confetti').innerHTML=Array.from({length:65},()=>`<i style="--left:${Math.random()*100}%;--delay:${Math.random()*.5}s;--colour:${['#ffe156','#26e6e5','#f77d33','#cf5dfa'][Math.floor(Math.random()*4)]}"></i>`).join('');setTimeout(()=>$('#confetti').replaceChildren(),3500);}
function checkResult(){
  if(!goalComplete(game)&&game.moves>0)return;
  const won=goalComplete(game),daily=!!game.daily;let reward={earned:false};game.status=won?'won':'lost';
  if(won){
    reward=daily?completeExpedition(profile(),game):completeQuest(profile(),game.level,game.score);
    if(!daily)recordStars(profile(),game);tone('win');celebrate();
  }
  save();paintSelection();updateHud();const stars=earnedStars(game);
  $('#result-dialog').dataset.won=String(won);$('#result-details').open=false;$('#result-stars').innerHTML=Array.from({length:3},(_,i)=>`<span class="${i<stars?'earned':''}" style="--star-delay:${i*100}ms">${i<stars?'★':'☆'}</span>`).join('');
  $('#result-eyebrow').textContent=won?'ANOTHER STEP IN YOUR SAGA':'A FRESH BOARD. ANOTHER SHOT.';
  $('#result-title').textContent=won?(daily?'EXPEDITION COMPLETE!':game.level===LEVEL_COUNT?'SAGA CONQUERED!':'VICTORY!'):'RAID AGAIN?';
  $('#result-message').textContent=won?(daily?`${reward.earned?'Another expedition added to your collection.':'Your best result is saved.'} ${reward.reward?`${reward.reward} unlocked!`:'Your daily rewards keep building across visits.'}`:`${victorySummary(game)} ${reward.finished?'All 200 quests conquered!':reward.earned?'Your next adventure is ready.':'Best stars and score saved.'}`):lossAdvice(game);
  $('#result-score').textContent=game.score.toLocaleString();$('#result-rune').hidden=daily||!reward.earned;
  $('#result-mastery').innerHTML=masteryMarkup();
  const pending=!daily&&won?prepareJourney(profile()).pending:null;$('#next-button').textContent=pending?`NEXT LEVEL ${pending.to} →`:'THE RUNE TRAIL';$('#next-button').classList.toggle('primary-button',won);$('#next-button').classList.toggle('secondary-button',!won);$('#retry-button').classList.toggle('primary-button',!won);$('#retry-button').classList.toggle('secondary-button',won);$('#result-next-preview').textContent=pending?`UP NEXT · ${levelDefinition(pending.to).title}`:'';renderWinReward(won&&!daily,!!reward.earned);
  $('#retry-button').hidden=won&&stars===3&&!daily;$('#retry-button').textContent=won?'REPLAY':'TRY AGAIN';
  $('#daily-result').hidden=!daily||!won;if(daily&&won)$('#daily-share-text').value=expeditionShare(game);
  const outfit=reward.outfits?.[0];$('#outfit-earned').hidden=!outfit;
  if(outfit){$('#result-reward-preview').hidden=true;$('#outfit-earned').dataset.outfit=outfit.id;$('#outfit-earned').innerHTML=`${characterMarkup(outfit.id,`${outfit.name} unlocked`)}<div><small>NEW OUTFIT UNLOCKED</small><b>${outfit.name}</b><span>Earned. Yours to wear.</span></div><button>EQUIP</button>`;}
  dialog('#result-dialog');
  $(won?'#next-button':'#retry-button').focus({preventScroll:true});
}
function renderWinReward(show,firstWin=false){
  const voyage=$('#voyage-reward'),progress=firstVoyageProgress(profile());
  voyage.hidden=!show||!isFirstVoyage(game);
  if(!voyage.hidden){
    const earned=firstWin&&prepareJourney(profile()).pending?.from===game.level;
    $('#voyage-ship-before').src=`./assets/first-voyage-${earned?game.level-1:progress.stage}.svg`;
    $('#voyage-ship-after').src=progress.image;
    $('#voyage-reward-title').textContent=earned?`${progress.part.toUpperCase()} ADDED!`:'YOUR FIRST VOYAGE';
    $('#voyage-reward-next').textContent=progress.next?`Next: ${progress.next} · win quest ${progress.stage+1}`:'LONGSHIP READY · the frozen harbour awaits';
    $('#voyage-reward-parts').innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<progress.stage?'earned':''}" aria-hidden="true">${i<progress.stage?'✓':i+1}</i>`).join('');
    $('#voyage-reward-parts').setAttribute('aria-label',`${progress.stage} of 5 longship parts built`);
    $('#voyage-power-kept').textContent=game.charge>=5||game.smashes>0?'HAMMER READY · yours to use next quest':`${game.charge}/5 hammer charge saved for the next quest`;
  }
  const el=$('#result-reward-preview');el.hidden=!show||!!profile().campaignComplete;if(el.hidden)return;
  if(!voyage.hidden){el.hidden=true;return;}
  const reward=nextReward(profile()),ship=shipProgress(profile());
  const upgradeReady=!reward.outfit&&prepareJourney(profile()).pending?.from%7===0;
  const current=reward.outfit?reward.current:upgradeReady?7:7-ship.questsRemaining,target=reward.outfit?reward.target:7;
  const art=reward.outfit?characterMarkup(reward.outfit.id,reward.name):`<img src="${reward.image}" alt="${reward.name}">`;
  el.innerHTML=`${art}<div><small>YOUR NEXT REWARD</small><b>${reward.name}</b><span>${upgradeReady?'Ship upgrade ready · set sail!':reward.caption}</span><div class="reward-track"><i style="width:${Math.min(100,current/Math.max(1,target)*100)}%"></i></div></div><strong>↗</strong>`;
}
function masteryMarkup(){
  const goals=starGoals(game),stats=runStats(game),won=goalComplete(game);
  return `<ol class="mastery-list"><li class="${won?'done':''}"><b>★</b><span>${game.daily?'Complete the expedition':'Complete the quest · unlock the next stop'}</span></li><li class="${won&&game.score>=goals.score?'done':''}"><b>★★</b><span>Also score ${goals.score.toLocaleString()} points <small>${game.score.toLocaleString()} / ${goals.score.toLocaleString()}</small></span></li><li class="${earnedStars(game)===3?'done':''}"><b>★★★</b><span>Also: ${goals.label}<small>${Math.min(goals.goal,stats[goals.kind])} / ${goals.goal} · your swaps count, automatic cascades don’t</small></span></li></ol>`;
}
function showMastery(){
  if(busy)return;$('#mastery-goals').innerHTML=masteryMarkup();
  $('#lesson-tip').textContent=game.daily?'Optional expedition challenge: make two words of four or more letters with your swaps.':lessonFor(game);
  dialog('#mastery-dialog');
}
function updateFinale(){
  const boss=finaleFor(game),card=$('#finale-card');card.hidden=!boss;if(!boss){finaleKey='';return;}
  const key=`${game.level}:${boss.kind}`;
  if(finaleKey!==key){card.className=`finale-card ${boss.kind}`;$('#finale-art').innerHTML=finaleArt(boss.kind);finaleKey=key;}
  if(!goalComplete(game))card.classList.remove('defeated');
  $('#finale-name').textContent=boss.name;$('#finale-story').textContent=card.classList.contains('defeated')?boss.finish:boss.intro;
  const percent=objectivePercent(game);card.style.setProperty('--boss-progress',percent+'%');
  $('#finale-seals').innerHTML=Array.from({length:5},(_,i)=>`<span class="${percent>=(i+1)*20?'lit':''}">ᚱ</span>`).join('');
  card.classList.toggle('awakening',percent>=60);
}
async function finishFinale(){
  const boss=finaleFor(game);$('#finale-card').classList.add('defeated');$('#finale-story').textContent=boss.finish;
  $('#smash-overlay').classList.add('active','final-strike');$('#smash-overlay>div').innerHTML='SKADI’S<br><strong>FINAL STRIKE!</strong>';tone('smash');
  await pause(matchMedia('(prefers-reduced-motion: reduce)').matches?100:1500);
  $('#smash-overlay').classList.remove('active','final-strike');$('#smash-overlay>div').innerHTML='VIKING<br><strong>SMASH!</strong>';
}
function renderRewardPreview(){
  const reward=nextReward(profile()),art=$('#next-reward-image');if(reward.outfit)setCharacterArt(art,reward.outfit.id,'Next cosmetic reward');else{art.setAttribute('viewBox','0 0 100 100');art.setAttribute('aria-label','Next longship reward');art.innerHTML=`<image href="${reward.image}" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>`;}$('#next-reward-name').textContent=reward.name;$('#next-reward-caption').textContent=reward.caption;
  const done=profile().expeditions?.days?.[dayKey()];$('#daily-launch-status').textContent=done?'BEST SCORE SAVED · REPLAY':'A FRESH PUZZLE EVERY DAY';
}
function showExpedition(){
  if(busy)return;const p=profile(),day=dayKey(),progress=expeditionProgress(p),record=p.expeditions?.days?.[day],run=p.expeditions?.run;
  $('#daily-date').textContent=day+' · changes at midnight UTC';
  $('#daily-best').textContent=record?`Your best: ${record.score.toLocaleString()} points · ${record.stars} stars${record.challenge?' · bonus challenge complete':''}`:'A shared board for this date. Compare results on the same difficulty.';
  $('#daily-collection').textContent=`${progress.completed} expedition${progress.completed===1?'':'s'} completed · ${progress.next?`${progress.remaining} more for ${progress.next.name}`:'all expedition ship styles unlocked!'}`;
  $('#daily-reward-art').src=progress.completed<5?'./assets/longship-2-starlight-oak.svg':'./assets/longship-4-starlight-aurora.svg';
  $('#start-expedition').textContent=validSave(run)&&run.daily?.date===day&&run.status==='playing'?'CONTINUE EXPEDITION':record?'REPLAY TODAY’S EXPEDITION':'START TODAY’S EXPEDITION';
  dialog('#expedition-dialog');
}
function startExpedition(date=dayKey(),fresh=false){
  if(busy)return;$('#welcome-screen').hidden=true;save();const run=profile().expeditions?.run;
  game=!fresh&&validSave(run)&&run.daily?.date===date&&run.mode===stored.mode&&run.status==='playing'?upgradeGame(run,preferredLayout()):newExpedition(date,stored.mode,preferredLayout());
  resetRecap();selected=null;hinted=[];smashArmed=false;focusIndex=0;document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  $('#map-screen').hidden=true;$('#play-screen').hidden=false;paintRegion(chapterFor(1));clearTimeout(calloutTimer);$('#combo-callout').classList.remove('show');updateHud();renderBoard();save();message('Today’s voyage: '+objectiveSummary(game)+'. Optional: make two 4+ letter words with your swaps.');window.scrollTo({top:0});
}
function retryQuest(){
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());resetRecap();
  if(game.daily){startExpedition(game.daily.date,true);return;}
  game=newRun(game.level,stored.mode);playLevel(game.level);
}
let wordReturn=null;
let wordRequest=0;
async function showWord(word){
  const text=word.trim().toUpperCase();if(!/^[A-Z]{3,16}$/.test(text))return;
  const request=++wordRequest;
  if(WORDS.has(text)&&!wordMeaning(text)){
    $('#word-name').textContent=text;$('#word-meaning').textContent='Opening your offline wordbook…';$('#word-source').textContent='';$('#word-values').textContent='';
    try{await loadWordbook();}catch{if(request===wordRequest)$('#word-meaning').textContent='The wordbook could not be loaded. Try again once the game has finished downloading.';return;}
    if(request!==wordRequest)return;
  }
  $('#word-name').textContent=text;$('#word-meaning').textContent=WORDS.has(text)?wordMeaning(text)||'This word counts in VocabViking. Its definition is not available in the offline wordbook yet.':'This entry is not accepted by the game’s family word list.';$('#word-source').textContent=WORDS.has(text)?wordEntry(text).source:'';
  $('#word-values').textContent=WORDS.has(text)?text.length>gridFor(game).rows?`Wordbook entry · this board fits up to ${gridFor(game).rows} letters.`:text.length<minimumWordLength(game)?`${text.length} letters · playable in Little Explorers. Your current mode needs ${minimumWordLength(game)}+ letters.`:`${text.length} letters · ${scoreMatches([{word:text}])} base points before cascade bonuses`:'';
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-word]');if(!button||busy)return;wordReturn=document.querySelector('dialog[open]')?.id||null;showWord(button.dataset.word);$('#word-search').value=button.dataset.word;dialog('#word-dialog');});
$('#word-form').addEventListener('submit',event=>{event.preventDefault();showWord($('#word-search').value);});
$('#word-back').addEventListener('click',()=>{wordRequest++;if(wordReturn)dialog('#'+wordReturn);else $('#word-dialog').close();});
$('#wordbook-button').addEventListener('click',()=>{if(busy)return;wordReturn=null;$('#word-name').textContent='YOUR WORD EXPLORER';$('#word-meaning').textContent='Explore everyday words and thousands of offline definitions.';$('#word-source').textContent='';$('#word-values').textContent='';dialog('#word-dialog');});
$('#mastery-button').addEventListener('click',showMastery);
$('#plan-button').addEventListener('click',()=>{if(busy)return;planning=!planning;stored.scout=planning;save();$('#tools-dialog').close();updateHud();showMovePreview(planning?'SCOUT ON':'SCOUT OFF',planning?'Pick a stone · preview a familiar word':'Find your next word your way','Your choice is saved · no hint or move used');paintSelection();});
$('#forge-button').addEventListener('click',()=>{if(busy)return;game.forgeDirection=game.forgeDirection==='column'?'row':'column';updateHud();paintSelection();save();message(`Your next ${powerThresholds(game).line}-letter word forges a ${game.forgeDirection} rune. ${powerThresholds(game).blast} letters forge a blast.`);});
$('#result-reward-preview').addEventListener('click',()=>{const reward=nextReward(profile());if(reward.outfit)showWardrobe(reward.outfit.id);else showLongship();});
$('#next-reward-button').addEventListener('click',()=>{const reward=nextReward(profile());if(reward.outfit)showWardrobe(reward.outfit.id);else showLongship();});
$('#daily-launch').addEventListener('click',showExpedition);$('#start-expedition').addEventListener('click',()=>startExpedition());
$('#copy-expedition').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#daily-share-text').value);$('#share-status').textContent='Result copied. Share it with your family.';}catch{$('#share-status').textContent='Select and copy the result above.';}});
function paintRegion(region){
  const theme=['fjord','crystal','snow','volcano','aurora','lagoon'].includes(region.theme)?region.theme:'fjord';
  $('.world-backdrop').style.backgroundImage=`url('./assets/${theme==='fjord'?'world.webp':`regions/${theme}-v25.webp`}')`;$('.world-backdrop').style.filter='none';
  document.documentElement.style.setProperty('--region-colour',region.colour);
  document.body.dataset.region=region.theme;
  $('#region-atmosphere').textContent=region.atmosphere;
  const symbol={snow:'❄',lagoon:'○',volcano:'✦',crystal:'✧',aurora:'✧',fjord:'✦'}[region.theme]||'✦';
  if($('.embers').dataset.theme!==region.theme){$('.embers').innerHTML=Array.from({length:7},()=>`<i>${symbol}</i>`).join('');$('.embers').dataset.theme=region.theme;}
}
function positionShip(level){
  const location=trailLocations[level-mapFirst],ship=$('#trail-vessel');
  ship.hidden=!location;if(!location)return;
  ship.style.left=`calc(var(--trail-left,0%) + ${location[0]}% * var(--trail-scale,1))`;ship.style.top=(location[1]-7)+'%';
}
function renderLongship(){
  const p=profile(),ship=shipProgress(p),nav=prepareJourney(p);
  document.querySelectorAll('[data-longship]').forEach(image=>image.src=shipImage(p,ship.stage));
  $('#ship-runes').innerHTML=Array.from({length:7},(_,i)=>`<i class="${i<((p.unlocked-1)%7+(nav.pending?1:0))?'earned':''}">ᚱ</i>`).join('');
  $('#ship-part').textContent=ship.part;$('#navigation-runes').textContent=runeBalance(p);
  const completedInChapter=(p.unlocked-1)%7+(nav.pending?1:0);
  $('#ship-chapter-progress').style.width=`${p.campaignComplete?100:completedInChapter/7*100}%`;
  $('#ship-next-upgrade').textContent=p.campaignComplete?'Saga complete · 200 quests conquered':completedInChapter===7?'Chapter complete · set sail to restore your ship':ship.next?`${7-completedInChapter} quests to ${ship.next.name}`:`${7-completedInChapter} quests to the next region`;
  const voyage=firstVoyageProgress(p);if(voyage.next){$('#ship-part').textContent=`Longship · ${voyage.stage}/5 parts built`;$('#ship-next-upgrade').textContent=`Win quest ${voyage.stage+1} · add ${voyage.next}`;$('#ship-chapter-progress').style.width=voyage.stage/5*100+'%';}
}
function showRune(){
  if(busy)return;const nav=prepareJourney(profile());if(!nav.pending)return;
  const destination=chapterFor(nav.pending.to);
  $('#rune-destination').textContent=`Level ${nav.pending.to} · ${destination.name}`;
  $('#rune-description').textContent=nav.pending.from%7===0?'Your final rune completes this chapter. Upgrade your longship and sail into a new region.':'Activate this navigation rune to reveal the next stop and take your longship there.';
  $('#activate-rune-button').disabled=false;dialog('#rune-dialog');
}
async function sailToNextStop({autoPlay=false}={}){
  if(busy)return;const route=activateNavigation(profile());if(!route)return;
  busy=true;$('#activate-rune-button').disabled=true;$('#rune-dialog').close();
  // Commit the rune and destination together before animation, so reloads cannot spend twice.
  save();viewedChapter=chapterFor(route.from).number;
  positionShip(route.from);const vessel=$('#trail-vessel');vessel.hidden=false;
  $('#voyage-caption').textContent=route.newChapter?`${route.ship.part} · ${route.region.name} awaits!`:`Navigation rune activated · sailing to level ${route.to}`;
  $('#voyage-caption').hidden=false;$('#map-screen').setAttribute('aria-busy','true');$('#map-screen').classList.add('sailing');tone('win');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  await pause(reduced?30:stored.cascadeSpeed==='quick'?100:240);
  vessel.classList.add('underway');
  if(route.newChapter){vessel.style.left='105%';vessel.style.top='-5%';}else positionShip(route.to);
  await pause(reduced?30:route.newChapter?900:stored.cascadeSpeed==='quick'?280:600);
  vessel.classList.remove('underway');$('#map-screen').classList.remove('sailing');$('#map-screen').removeAttribute('aria-busy');$('#voyage-caption').hidden=true;
  busy=false;viewedChapter=null;mapUI();save();
  if(route.newChapter){
    arrivalPlayLevel=autoPlay?route.to:null;$('#chapter-continue').textContent=autoPlay?`PLAY LEVEL ${route.to}`:'EXPLORE THE REGION';
    $('#chapter-discovery').textContent=`CHAPTER ${route.region.number} UNLOCKED`;
    $('#new-region-name').textContent=route.region.name;
    $('#ship-upgrade-name').textContent=route.ship.name;
    $('#ship-upgrade-description').textContent=route.ship.detail;
    $('#chapter-ship').src=shipImage(profile(),route.ship.stage);const previousStage=shipProgress({unlocked:route.from}).stage;$('#chapter-ship-before').src=shipImage(profile(),previousStage);$('#chapter-ship-before').hidden=previousStage===route.ship.stage;$('.chapter-ship-change>span').hidden=previousStage===route.ship.stage;$('.chapter-ship-change').classList.toggle('no-ship-change',previousStage===route.ship.stage);$('#chapter-region-rule').textContent=`${regionRuleFor(route.to).name}: ${regionRuleFor(route.to).description}`;
    const outfit=route.outfits?.[0];$('#chapter-outfit-reward').hidden=!outfit;
    if(outfit){$('#chapter-outfit-reward').dataset.outfit=outfit.id;$('#chapter-outfit-reward').innerHTML=`${characterMarkup(outfit.id,`${outfit.name} outfit`)}<span><small>REGIONAL OUTFIT UNLOCKED</small><b>${outfit.name}</b><strong>TRY IT ON</strong></span>`;}
    stored.regionLessons??={};stored.regionLessons[regionRuleFor(route.to).id]=true;save();
    celebrate();dialog('#chapter-dialog');
  }else if(autoPlay)playLevel(route.to);else $('#play-button').focus();
}
async function sailAndPlay(){if(busy)return;showMap();await sailToNextStop({autoPlay:true});}
function showLongship(){
  if(busy)return;const ship=shipProgress(profile());
  $('#ship-dialog-art').src=shipImage(profile(),ship.stage);
  $('#ship-description').textContent=ship.detail;
  $('.shipyard-comparison').classList.toggle('fully-restored',!ship.next);$('#ship-next-art').closest('figure').hidden=!ship.next;$('.shipyard-comparison>span').hidden=!ship.next;
  $('#ship-current-name').textContent=ship.part;$('#ship-next-art').src=shipImage(profile(),Math.min(SHIP_UPGRADES.length-1,ship.stage+1));$('#ship-next-name').textContent=ship.next?.name||'Fully equipped';
  const completed=(profile().unlocked-1)%7+(prepareJourney(profile()).pending?1:0);$('#shipyard-progress').textContent=ship.next?`${completed} / 7 chapter runes · ${7-completed} quests until ${ship.next.name}`:`${completed} / 7 chapter runes · fully equipped · sail for Voyager ranks`;
  $('#ship-milestones').innerHTML=SHIP_UPGRADES.slice(1).map((upgrade,i)=>`<li class="${ship.stage>i?'restored':''}"><span>${ship.stage>i?'✓':'ᚱ'}</span><div><b>${upgrade.name}</b><small>Complete chapter ${i+1} · level ${(i+1)*7}</small></div></li>`).join('');
  const voyage=firstVoyageProgress(profile());
  if(voyage.next){
    $('#ship-description').textContent='Build your first longship one victory at a time. Each part stays yours.';
    $('#ship-current-name').textContent=`${voyage.stage}/5 parts built`;$('#ship-next-art').src=`./assets/first-voyage-${voyage.stage+1}.svg`;$('#ship-next-name').textContent=voyage.next;
    $('#shipyard-progress').textContent=`Win quest ${voyage.stage+1} to add ${voyage.next}`;
    $('#ship-milestones').innerHTML=VOYAGE_PARTS.map((part,i)=>`<li class="${i<voyage.stage?'restored':''}"><span>${i<voyage.stage?'✓':i+1}</span><div><b>${part}</b><small>Win quest ${i+1}</small></div></li>`).join('');
  }
  renderShipStyles();dialog('#ship-dialog');
}
function renderShipStyles(){
  const p=profile(),look=equippedShipStyle(p);
  $('#ship-style-options').innerHTML=[['sail',SAILS],['shields',SHIELDS]].map(([part,options])=>`<fieldset><legend>${part==='sail'?'SAIL COLOURS':'SHIELD COLOURS'}</legend>${options.map(option=>{const unlocked=styleUnlocked(p,option);return `<button data-ship-part="${part}" data-ship-style="${option.id}" ${unlocked?'':'disabled'} aria-pressed="${look[part]===option.id}"><b>${option.name}</b><small>${unlocked?look[part]===option.id?'EQUIPPED':'EQUIP':option.days?`Complete ${option.days} daily expeditions`:`Restore ship through chapter ${option.stage}`}</small></button>`;}).join('')}</fieldset>`).join('');
}
$('#ship-style-options').addEventListener('click',event=>{const button=event.target.closest('[data-ship-style]');if(button&&equipShipStyle(profile(),button.dataset.shipPart,button.dataset.shipStyle)){save();renderLongship();$('#ship-dialog-art').src=shipImage(profile());renderShipStyles();}});
function applyAppearance(){
  const outfit=equippedOutfit(profile());
  document.querySelectorAll('[data-warrior]').forEach(image=>setCharacterArt(image,outfit.id));
  $('#equipped-outfit-label').textContent=outfit.name;
}
let previewOutfit='raider',outfitFilter='all';
function renderWardrobe(){
  const p=profile(),completed=questsCompleted(p),equipped=equippedOutfit(p),choices=OUTFITS.filter(o=>outfitFilter==='all'||(outfitFilter==='region')===!!o.arrivalLevel);
  if(!choices.some(o=>o.id===previewOutfit))previewOutfit=choices[0].id;
  const outfit=choices.find(o=>o.id===previewOutfit),progress=outfitProgress(p,outfit);
  const unlocked=availableOutfits(p).some(o=>o.id===outfit.id);
  setCharacterArt($('#outfit-preview-art'),outfit.id,`Skadi wearing ${outfit.name}`);$('#outfit-preview-name').textContent=outfit.name;
  $('#outfit-preview-name').style.color=outfit.colour;
  $('#outfit-choices').innerHTML=choices.map(o=>{const state=outfitProgress(p,o);return `<button data-outfit="${o.id}" class="${o.id===outfit.id?'selected':''}" aria-pressed="${o.id===outfit.id}" style="--outfit-colour:${o.colour}"><span>${o.id==='winter'?'❄':o.id==='lagoon'?'≈':o.id==='ashrunner'?'♨':'ᛉ'}</span><div><strong>${o.name}</strong><small>${o.id===equipped.id?'EQUIPPED':state.unlocked?'UNLOCKED':state.requirement.toUpperCase()}</small></div>${state.unlocked?'<b>✓</b>':'<b>⌑</b>'}</button>`;}).join('');
  $('#outfit-description').textContent=outfit.detail;$('#equip-outfit-button').disabled=!unlocked||outfit.id===equipped.id;$('#equip-outfit-button').textContent=outfit.id===equipped.id?'EQUIPPED':unlocked?'EQUIP OUTFIT':'KEEP ADVENTURING';
  $('#outfit-unlock-status').textContent=unlocked?'Unlocked in this adventure. Equip it whenever you like.':progress.regional?`${progress.requirement} to unlock this look.`:`${progress.remaining} more quest wins to unlock this outfit.`;
  const next=choices.find(o=>!outfitProgress(p,o).unlocked),nextProgress=next?outfitProgress(p,next):null;
  $('#wardrobe-progress-label').textContent=next?nextProgress.regional?`Level ${p.unlocked} / ${nextProgress.target} · next regional look: ${next.name}`:`${completed} / ${next.quests} quests · next reward: ${next.name}`:'All these outfits unlocked. Your saga continues!';$('#wardrobe-progress-bar').style.width=(next?nextProgress.current/nextProgress.target*100:100)+'%';
  document.querySelectorAll('[data-outfit-filter]').forEach(button=>{button.classList.toggle('active',button.dataset.outfitFilter===outfitFilter);button.setAttribute('aria-pressed',String(button.dataset.outfitFilter===outfitFilter));});
}
function showWardrobe(id=equippedOutfit(profile()).id){if(busy)return;previewOutfit=id;outfitFilter=OUTFITS.find(o=>o.id===id)?.arrivalLevel?'region':'all';renderWardrobe();dialog('#wardrobe-dialog');}
$('#wardrobe-button').addEventListener('click',()=>showWardrobe());$('#play-wardrobe-button').addEventListener('click',()=>showWardrobe());$('#settings-wardrobe-button').addEventListener('click',()=>showWardrobe());
$('#outfit-choices').addEventListener('click',e=>{const button=e.target.closest('[data-outfit]');if(button){previewOutfit=button.dataset.outfit;renderWardrobe();}});
$('#equip-outfit-button').addEventListener('click',()=>{if(equipOutfit(profile(),previewOutfit)){save();applyAppearance();renderWardrobe();tone('match');}});
$('#outfit-earned').addEventListener('click',event=>{const button=event.target.closest('button');if(button&&equipOutfit(profile(),$('#outfit-earned').dataset.outfit)){save();applyAppearance();button.textContent='EQUIPPED ✓';button.disabled=true;}});
$('#chapter-outfit-reward').addEventListener('click',()=>showWardrobe($('#chapter-outfit-reward').dataset.outfit));
$('#wardrobe-filters').addEventListener('click',e=>{const button=e.target.closest('[data-outfit-filter]');if(button){outfitFilter=button.dataset.outfitFilter;renderWardrobe();}});
$('#activate-rune-button').addEventListener('click',()=>sailToNextStop({autoPlay:true}));
$('#chapter-continue').addEventListener('click',()=>{$('#chapter-dialog').close();const level=arrivalPlayLevel;arrivalPlayLevel=null;if(level)playLevel(level);});
$('#tools-button').addEventListener('click',()=>{if(!busy){$('#power-guide').textContent=powerDescription(game);dialog('#tools-dialog');}});
$('#board-size').addEventListener('change',()=>{stored.boardSize=['compact','classic'].includes($('#board-size').value)?$('#board-size').value:'auto';updateHud();save();});
$('#restart-layout-button').addEventListener('click',()=>{if(!busy)retryQuest();});
function showRegionRule(first=false){const rule=regionRuleFor(game.level);$('#region-rule-title').textContent=rule.name;$('#region-rule-icon').textContent=rule.icon;$('#region-rule-description').textContent=rule.description+(rule.id==='volcano'?` Your target is ${game.region?.longLength||5}+ letters.`:'');if(first){stored.regionLessons??={};stored.regionLessons[rule.id]=true;save();}dialog('#region-rule-dialog');}
$('#region-rule-button').addEventListener('click',()=>showRegionRule());
$('#cascade-speed').addEventListener('change',()=>{stored.cascadeSpeed=$('#cascade-speed').value==='read'?'read':'quick';settingsUI();save();});
$('#ship-button').addEventListener('click',showLongship);
$('#chapter-picker').innerHTML=Array.from({length:Math.ceil(LEVEL_COUNT/7)},(_,i)=>`<option value="${i+1}">Chapter ${i+1} · ${i*7+1}–${Math.min(LEVEL_COUNT,(i+1)*7)}</option>`).join('');
$('#chapter-picker').addEventListener('change',()=>{if(busy)return;viewedChapter=Number($('#chapter-picker').value);mapUI();});
$('#previous-region').addEventListener('click',()=>{if(busy)return;viewedChapter=chapterFor(mapFirst).number-1;mapUI();});
$('#next-region').addEventListener('click',()=>{if(busy)return;viewedChapter=chapterFor(mapFirst).number+1;mapUI();});
$('#board').addEventListener('pointerdown',e=>{const tile=e.target.closest('[data-cell]');if(tile&&e.isPrimary!==false&&(!e.button||e.pointerType!=='mouse')&&!busy){e.preventDefault();pointerStart={index:Number(tile.dataset.cell),x:e.clientX,y:e.clientY,id:e.pointerId,threshold:Math.max(10,Math.min(18,tile.getBoundingClientRect().width*.25))};tile.setPointerCapture?.(e.pointerId);}});
window.addEventListener('pointermove',event=>{
  if(!pointerStart||busy||smashArmed||event.pointerId!==pointerStart.id)return;
  const next=swipeTarget(pointerStart.index,event.clientX-pointerStart.x,event.clientY-pointerStart.y,game,pointerStart.threshold);
  const pair=next!==null&&next!==pointerStart.index?{a:pointerStart.index,b:next}:null;
  if(pair?.b===dragPreview?.b&&pair?.a===dragPreview?.a)return;dragPreview=pair;paintSelection();
});window.addEventListener('pointerup',e=>{if(!pointerStart||e.pointerId!==pointerStart.id)return;const start=pointerStart;pointerStart=null;dragPreview=null;const end=swipeTarget(start.index,e.clientX-start.x,e.clientY-start.y,game,start.threshold);if(end===start.index)choose(start.index);else if(end!==null&&!smashArmed)attemptSwap(start.index,end).catch(recoverMove);else if(end===null){previewNeighbour=-1;paintSelection();showMovePreview('SWIPE STRAIGHT TO SWAP','Use left, right, up or down','No move used · you can also tap two touching letters');}});
window.addEventListener('pointercancel',()=>{pointerStart=null;dragPreview=null;paintSelection();});window.addEventListener('blur',()=>{pointerStart=null;dragPreview=null;paintSelection();});
$('#board').addEventListener('click',e=>{if(e.detail===0&&e.target.closest('[data-cell]'))choose(Number(e.target.closest('[data-cell]').dataset.cell));});
$('#board').addEventListener('keydown',e=>{const tile=e.target.closest('[data-cell]');if(!tile)return;const index=Number(tile.dataset.cell);let next=index;
  if(e.key==='ArrowLeft')next=index%gridFor(game).columns?index-1:index;else if(e.key==='ArrowRight')next=index%gridFor(game).columns<gridFor(game).columns-1?index+1:index;else if(e.key==='ArrowUp')next=Math.max(0,index-gridFor(game).columns);else if(e.key==='ArrowDown')next=Math.min(gridFor(game).cells-1,index+gridFor(game).columns);else if(e.key===' '||e.key==='Enter'){e.preventDefault();choose(index);return;}else return;
  e.preventDefault();focusIndex=next;document.querySelectorAll('[data-cell]').forEach((t,i)=>t.tabIndex=i===next?0:-1);document.querySelector(`[data-cell="${next}"]`).focus();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){selected=null;hinted=[];smashArmed=false;hideMovePreview();paintSelection();updateHud();}});
$('#hint-button').addEventListener('click',()=>{if(busy||!game.hints)return;const move=bestMove(game);if(!move){message('Try Whirlwind for fresh stones.');return;}game.hints--;selected=null;updateHud();showHint(move);save();});
async function performShuffle(){
  if(busy||!game.shuffles)return;moveCheckpoint=structuredClone(game);busy=true;game.shuffles--;selected=null;hinted=[];hideMovePreview();updateHud();paintSelection();
  showMovePreview('WHIRLWIND!','Fresh letters incoming · no move used');game=await engine.run('refresh',game);updateHud();
  renderBoard(Array.from({length:gridFor(game).cells},(_,to)=>({to,distance:gridFor(game).rows,isNew:true})));tone('match');await pause(550);
  busy=false;moveCheckpoint=null;paintSelection();updateHud();save();message('WHIRLWIND! Fresh stones. No move lost.','success');
}
$('#shuffle-button').addEventListener('click',()=>performShuffle().catch(recoverMove));
$('#smash-button').addEventListener('click',()=>{if(busy)return;smashArmed=!smashArmed;selected=null;hinted=[];hideMovePreview();paintSelection();updateHud();message(smashArmed?'VIKING FURY! Pick a stone — Skadi will smash its row and column.':'Smash cancelled. Keep raiding.');});
$('#play-button').addEventListener('click',()=>{if(prepareJourney(profile()).pending)sailAndPlay();else playLevel();});$('#trail-nodes').addEventListener('click',e=>{const node=e.target.closest('[data-level]');if(!node||node.disabled)return;const level=Number(node.dataset.level);if(level>profile().unlocked)showRune();else playLevel(level);});
$('#welcome-play').addEventListener('click',()=>{if(prepareJourney(profile()).pending)sailAndPlay();else playLevel(Number($('#welcome-play').dataset.level));});
$('#welcome-how').addEventListener('click',()=>dialog('#help-dialog'));
$('#welcome-trail').addEventListener('click',showMap);$('#welcome-mode').addEventListener('click',()=>dialog('#settings-dialog'));
$('#home-button').addEventListener('click',showWelcome);$('#trail-button').addEventListener('click',showMap);$('#next-button').addEventListener('click',()=>{const won=game.status==='won'&&!game.daily;if(won&&prepareJourney(profile()).pending)sailAndPlay();else showMap();});$('#retry-button').addEventListener('click',retryQuest);
$('#board-counts').addEventListener('click',()=>{if(!busy)dialog('#board-counts-dialog');});
$('#help-button').addEventListener('click',()=>{if(!busy)dialog('#help-dialog');});$('#settings-button').addEventListener('click',()=>{if(!busy)dialog('#settings-dialog');});document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
$('#menu-sound').addEventListener('click',()=>$('#sound-button').click());
$('#sound-button').addEventListener('click',()=>{stored.sound=!stored.sound;settingsUI();save();tone('match');});
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{const fromWelcome=!$('#welcome-screen').hidden;if(b.dataset.mode!==stored.mode){save();resetRecap();stored.mode=b.dataset.mode;game=validSave(profile().run)?upgradeGame(profile().run,preferredLayout()):newRun(profile().unlocked,stored.mode);}$('#settings-dialog').close();if(fromWelcome)showWelcome();else showMap();}));
$('#restart-button').addEventListener('click',retryQuest);
let bonusID=0;
function bonusState(){return profile().bonuses[bonusID]??=( {guesses:[],solved:false} );}
function renderRiddle(){const state=bonusState(),[secret,clue]=RIDDLES[(bonusID-1)%RIDDLES.length];$('#riddle-clue').textContent=clue;const symbols={correct:'✓',present:'↔',absent:'×'};$('#guess-grid').innerHTML=Array.from({length:6},(_,row)=>{const guess=state.guesses[row],clues=guess?feedback(guess,secret):[];return Array.from({length:5},(_,col)=>`<span class="guess-tile ${clues[col]||''}" aria-label="${guess?`${guess[col]}, ${clues[col]}`:'Empty'}">${guess?`${guess[col]}<small>${symbols[clues[col]]}</small>`:''}</span>`).join('');}).join('');$('#guess-form').hidden=state.solved||state.guesses.length>=6;$('#guess-status').textContent=state.solved?'RUNE UNLOCKED! +1 Viking Smash for your next quest.':state.guesses.length>=6?`The word was ${secret}. Another riddle unlocks after three more quests.`:'Six guesses. Discover the ancient word for +1 Viking Smash.';}
$('#mobile-bonus-stop').addEventListener('click',()=>$('#bonus-stop').click());
$('#bonus-stop').addEventListener('click',()=>{bonusID=Math.floor((profile().unlocked-1)/3);if(bonusID<1){bonusID=0;$('#bonus-label').textContent='Conquer 3 quests to unlock this stop!';return;}renderRiddle();dialog('#riddle-dialog');});
$('#guess-form').addEventListener('submit',e=>{e.preventDefault();const state=bonusState(),guess=$('#guess-input').value.trim().toUpperCase();if(state.solved||state.guesses.length>=6)return;if(!/^[A-Z]{5}$/.test(guess)||!WORDS.has(guess)){$('#guess-status').textContent='Try a five-letter word from our wordbook.';return;}if(state.guesses.includes(guess)){$('#guess-status').textContent='You’ve already tried that word.';return;}state.guesses.push(guess);$('#guess-input').value='';if(guess===RIDDLES[(bonusID-1)%RIDDLES.length][0]){state.solved=true;profile().reward++;tone('win');celebrate();}save();renderRiddle();mapUI();});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#install-button').hidden=false;});$('#install-button').addEventListener('click',async()=>{if(installPrompt){await installPrompt.prompt();const choice=await installPrompt.userChoice;if(choice.outcome==='accepted')$('#install-button').hidden=true;installPrompt=null;}});
function saveForReload(){
  save();if(!storageOK)return false;
  try{sessionStorage.setItem('vocabviking-reload-view',JSON.stringify({screen:!$('#welcome-screen').hidden?'welcome':!$('#map-screen').hidden||game.status!=='playing'?'map':'play',daily:game.daily?.date}));}catch{}
  return true;
}
const updates=startGameUpdates({serviceWorker:navigator.serviceWorker,windowTarget:window,documentTarget:document,
  canReload:()=>!busy&&selected===null&&!pointerStart&&!document.querySelector('dialog[open]'),beforeReload:saveForReload,reload:()=>location.reload(),
  onStatus:text=>$('#update-status').textContent=text});
$('#check-updates-button').addEventListener('click',()=>updates.check());
$('#reload-game-button').addEventListener('click',()=>{if(busy)return;selected=null;pointerStart=null;$('#settings-dialog').close();updates.reloadGame();});
let pendingBackup=null,backupRequest=0;
const backupStatus=text=>$('#backup-status').textContent=text;
function previewBackup(text){
  pendingBackup=null;$('#backup-review').hidden=true;
  try{const file=readBackup(text);pendingBackup=text;$('#backup-date').textContent='Saved '+new Date(file.savedAt).toLocaleString();$('#backup-profiles').innerHTML=backupSummary(file.data).map(p=>`<li><b>${p.name}</b><span>Level ${p.level} · ${p.wins} quests won · ${p.stars} stars</span></li>`).join('');$('#backup-review').hidden=false;backupStatus('Backup checked. Review it before restoring.');$('#backup-review').scrollIntoView({block:'nearest'});}catch(error){backupStatus(error.message);}
}
$('#backup-button').addEventListener('click',()=>{
  if(busy)return;save();pendingBackup=null;backupRequest++;$('#backup-review').hidden=true;$('#backup-file').value='';$('#backup-text').value='';$('#backup-export-text').hidden=true;
  try{$('#undo-backup').hidden=localStorage.getItem(KEY+'-before-restore')===null;}catch{$('#undo-backup').hidden=true;}
  backupStatus('Backups stay with you. Nothing is uploaded.');dialog('#backup-dialog');
});
$('#export-backup').addEventListener('click',()=>{
  if(busy)return;save();
  try{const text=createBackup(stored),url=URL.createObjectURL(new Blob([text],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download=`VocabViking-${practice?'Practice-':''}${new Date().toISOString().slice(0,10)}.json`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);$('#exported-backup').value=text;$('#backup-export-text').hidden=false;backupStatus('Backup prepared. Keep the downloaded file somewhere safe; you can also copy its text below.');}catch(error){backupStatus(error.message);}
});
$('#backup-file').addEventListener('change',async event=>{
  const file=event.target.files?.[0];if(!file)return;const request=++backupRequest;pendingBackup=null;$('#backup-review').hidden=true;
  if(file.size>BACKUP_LIMIT){backupStatus('Choose a VocabViking backup smaller than 4 MB.');return;}
  try{const text=await file.text();if(request===backupRequest)previewBackup(text);}catch{if(request===backupRequest)backupStatus('This file could not be read. Try choosing it again.');}
});
$('#backup-text').addEventListener('input',()=>{backupRequest++;pendingBackup=null;$('#backup-review').hidden=true;});
$('#review-backup').addEventListener('click',()=>{backupRequest++;previewBackup($('#backup-text').value);});
$('#cancel-backup').addEventListener('click',()=>{backupRequest++;pendingBackup=null;$('#backup-review').hidden=true;backupStatus('Restore cancelled. Your adventure has not changed.');});
$('#apply-backup').addEventListener('click',()=>{if(busy||!pendingBackup)return;try{restoreBackup(localStorage,KEY,pendingBackup);pendingBackup=null;location.reload();}catch(error){backupStatus('Could not restore: '+error.message+' Your current adventure is still available.');}});
$('#undo-backup').addEventListener('click',()=>{if(busy)return;try{undoRestore(localStorage,KEY);location.reload();}catch(error){backupStatus('Could not undo: '+error.message);}});
$('#stone-value-key').innerHTML=STONE_TIERS.map(t=>`<span><i class="${t.colour}" aria-hidden="true"></i><b>${t.label}</b><small>${t.points}</small></span>`).join('');
$('#practice-note').hidden=!practice;$('#practice-return').hidden=!practice;$('#practice-launch').hidden=practice;
let reloadView;try{reloadView=JSON.parse(sessionStorage.getItem('vocabviking-reload-view'));sessionStorage.removeItem('vocabviking-reload-view');}catch{}
if(reloadView?.screen==='play'){if(/^\d{4}-\d{2}-\d{2}$/.test(reloadView.daily||''))startExpedition(reloadView.daily);else playLevel(game.level);}
else if(reloadView?.screen==='map')showMap();else showWelcome();

$('#score-summary').addEventListener('click',showMastery);
