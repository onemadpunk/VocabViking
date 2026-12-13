import {GUIDE_WORDS} from './familiar-words.js';
import {adjacent,analyzeSwap,gridFor,minimumWordLength,powerForWord,swapGame} from './gameplay.js';
import {comboEffect} from './achievements.js';
import {directWordFirst} from './word-feedback.js';
import {swapDirection} from './swap-input.js';

// Scout is an optional teaching aid. The full dictionary still validates play;
// suggestions show familiar words and intentional combinations of charged runes.
export function scoutOptions(game,index){
  const {columns,cells}=gridFor(game);
  if(!Number.isInteger(index)||index<0||index>=cells||game.board[index]==='#')return [];
  const options=[];
  for(const next of [index-columns,index-1,index+1,index+columns]){
    if(!adjacent(index,next,game))continue;
    const move=analyzeSwap(game.board,index,next,game.specials,minimumWordLength(game));
    if(!move)continue;
    const matches=directWordFirst(move.matches,index,next),words=matches.filter(m=>GUIDE_WORDS.has(m.word)).map(m=>m.word);
    const combo=comboEffect(game,index,next);
    if(!words.length&&!combo)continue;
    const powerKind=powerForWord(game,Math.max(0,...matches.map(m=>m.word.length))),switched=swapGame(game,index,next);
    const triggers=[...new Set(matches.flatMap(m=>m.indices).filter(i=>switched.specials[i]))].map(i=>switched.specials[i]);
    const label=combo?combo.label:triggers.length?'FIRE':powerKind==='fury'?'FURY':powerKind==='blast'?'BLAST':powerKind==='line'?(game.forgeDirection==='column'?'COLUMN':'ROW'):'WORD';
    const effects=[];
    if(combo){
      const x=game.specials[index],y=game.specials[next];
      effects.push(x==='blast'&&y==='blast'?'Blasts a wide area':x==='blast'||y==='blast'?`Wide ${(x==='blast'?y:x)==='column'?'column':'row'} blast`:'Clears a row AND column');
    }
    else{
      if(triggers.length)effects.push(triggers.length===1?`Fires a ${triggers[0]} rune`:'Fires charged runes');
      if(powerKind)effects.push(powerKind==='fury'?'Fills your Smash meter':powerKind==='blast'?'Forges a blast rune':`Forges a ${game.forgeDirection==='column'?'column':'row'} rune`);
    }
    const {word:direction,arrow}=swapDirection(index,next,game);
    options.push({index:next,words,allWords:matches.map(m=>m.word),combo:!!combo,power:!!combo||!!powerKind||!!triggers.length,powerKind,triggers,label,effect:effects.join(' · '),direction,arrow,
      instruction:`Swap ${game.board[index]} with ${game.board[next]} ${direction}`});
  }
  return options;
}

export function scoutPreview(game,index){
  const options=scoutOptions(game,index);
  if(!options.length)return {title:'TRY ANOTHER STONE',detail:'No familiar-word swap from this letter',benefit:'Uncommon words still count if you spot one'};
  if(options.length===1){
    const option=options[0],others=option.allWords.filter(w=>!option.words.includes(w));
    return {title:option.combo?option.label:option.words.join(' + '),detail:option.instruction,
      benefit:[option.effect,others.length?`Also makes ${others.join(' + ')}`:''].filter(Boolean).join(' · ')||'Tap the glowing neighbour to make it'};
  }
  return {title:options.map(o=>`${o.combo?'COMBO':o.words.join(' + ')} ${o.arrow}`).join(' · '),detail:'Arrows show which neighbour to swap',benefit:'Teal: familiar words · gold: powers'};
}
