import {variedLetter} from './letter-quality.js';
import {gridFor} from './board-layout.js';
import { WORDS } from './words.js';
export const COLS=7, ROWS=8, CELLS=COLS*ROWS;
export const MODES={gentle:{name:'Little explorers',moves:24,target:900},family:{name:'Rune raiders',moves:18,target:1400},challenge:{name:'Viking legends',moves:14,target:2100}};
const BAG='AAAAAAAAAAEEEEEEEEEEEEIIIIIIIOOOOOOOUUUURRRRRRSSSSSSTTTTTTTLLLLLNNNNNDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';
const VALUES={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10};
export const letterValue=letter=>VALUES[letter]||0;
export const randomLetter=(rng=Math.random)=>BAG[Math.floor(rng()*BAG.length)];
export function adjacent(a,b,shape){const {columns:COLS,rows:ROWS,cells:CELLS}=gridFor(shape);return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<CELLS&&b<CELLS&&Math.abs(Math.floor(a/COLS)-Math.floor(b/COLS))+Math.abs(a%COLS-b%COLS)===1;}
export function swap(board,a,b){const copy=[...board];[copy[a],copy[b]]=[copy[b],copy[a]];return copy;}
// Refills and move counters revisit many unchanged lines. Cache only dictionary
// spans, never boards or games, and cap retention during long sessions.
const lineWordCache=new Map(),LINE_CACHE_LIMIT=2048;
function lineWords(text,offsets,min){
  const length=offsets.length-1,cacheable=offsets.every((offset,i)=>offset===i),key=cacheable?`${min}:${text}`:null;
  const cached=key&&lineWordCache.get(key);if(cached)return cached;
  const spans=[];
  for(let start=0;start<=length-min;start++)for(let end=Math.min(length,start+8);end>=start+min;end--){
    const word=text.slice(offsets[start],offsets[end]);if(WORDS.has(word))spans.push({word,start,end});
  }
  if(key){if(lineWordCache.size>=LINE_CACHE_LIMIT)lineWordCache.delete(lineWordCache.keys().next().value);lineWordCache.set(key,spans);}
  return spans;
}
// Passing touched cells limits a swap check to its affected lines. Full-board
// cascade scans retain the same ordering and longest-word ownership rule.
export function findWords(board,min=3,through=null){
  const {columns:COLS,rows:ROWS}=gridFor(board);
  const matches=[];
  for(const direction of ['across','down']){
    const lines=direction==='across'?ROWS:COLS,length=direction==='across'?COLS:ROWS;
    const affected=through&&new Set(through.map(i=>direction==='across'?Math.floor(i/COLS):i%COLS));
    for(let line=0;line<lines;line++){
      if(affected&&!affected.has(line))continue;
      const cells=Array.from({length},(_,i)=>direction==='across'?line*COLS+i:i*COLS+line);
      // Build the line once. Most candidate substrings are not words, so avoid
      // allocating an indices array and joining its letters for every attempt.
      // Offsets also retain the old join behaviour for empty/non-letter cells.
      let text='';const offsets=[0];for(const i of cells){text+=String(board[i]??'');offsets.push(text.length);}
      for(const {word,start,end} of lineWords(text,offsets,min))matches.push({word,indices:cells.slice(start,end),direction});
    }
  }
  return matches.filter(match=>(!through||through.some(i=>match.indices.includes(i)))&&!matches.some(other=>other!==match&&other.direction===match.direction&&other.indices.length>match.indices.length&&match.indices.every(i=>other.indices.includes(i))));
}
export function findMove(board,min=3){
  const {columns:COLS,cells:CELLS}=gridFor(board);
  for(let a=0;a<CELLS;a++)for(const b of [a+1,a+COLS])if(adjacent(a,b,board)&&board[a]!==board[b]){
    const matches=findWords(swap(board,a,b),min,[a,b]);
    if(matches.length)return {a,b,matches};
  }
  return null;
}
export function collapse(board,removed,rng=Math.random){
  const {columns:COLS,rows:ROWS}=gridFor(board);
  const gone=new Set(removed),next=[...board],drops=[];
  for(let col=0;col<COLS;col++){
    const survivors=[];
    for(let row=ROWS-1;row>=0;row--){const from=row*COLS+col;if(!gone.has(from))survivors.push({letter:board[from],from});}
    for(let row=ROWS-1;row>=0;row--){const to=row*COLS+col,item=survivors[ROWS-1-row],distance=item?(to-item.from)/COLS:ROWS-survivors.length;next[to]=item?.letter??null;drops.push({to,from:item?.from??(row-distance)*COLS+col,isNew:!item,distance});}
  }
  for(const drop of drops.filter(d=>d.isNew).sort((a,b)=>a.to-b.to))next[drop.to]=variedLetter(next,drop.to,rng);
  return {board:next,drops};
}
export function scoreMatches(matches,cascade=1){
  return matches.reduce((sum,{word})=>sum+[...word].reduce((n,l)=>n+letterValue(l),0)*20+Math.max(0,word.length-3)*60,0)*Math.min(5,cascade);
}
export function feedback(guess,secret){
  const result=Array(5).fill('absent'),remaining=[...secret];
  for(let i=0;i<5;i++)if(guess[i]===secret[i]){result[i]='correct';remaining[i]=null;}
  for(let i=0;i<5;i++)if(result[i]!=='correct'){const j=remaining.indexOf(guess[i]);if(j>=0){result[i]='present';remaining[j]=null;}}
  return result;
}
