import {gridFor} from './board-layout.js';
export const LEVEL_COUNT = 200;
import {OPENING_LEVELS} from './opening-levels.js';
export const CAMPAIGN_VERSION = 4;
const TITLES = ['First Light','Frozen Footsteps','Rune Gatherer','Sunken Treasure','A Longer Spell','Two Paths','The Chapter Gate'];
const PATTERNS = ['diagonal','islands','cross','river','corners','stairs','ring','scatter'];
// Seven authored lesson slots, varied by chapter, layout and seeded opening.
// Early chapters introduce one rule at a time; later chapters combine those rules.
export function levelDefinition(number) {
  const level=Math.max(1,Math.min(LEVEL_COUNT,Math.trunc(number)||1)),chapter=Math.floor((level-1)/7),slot=(level-1)%7,tier=Math.min(10,Math.floor(chapter/3));
  let kind=['score','ice','runes','relics','long','mixed','mixed'][slot];
  if(level===3)kind='score';
  if(level===6)kind='score';
  if(level===7)kind='ice';
  if(chapter>0&&slot===0)kind=['score','runes','ice'][chapter%3];
  if(chapter>2&&slot===5)kind=['relics','mixed','long'][chapter%3];
  const finale=slot===6||level===LEVEL_COUNT,recovery=slot===0||slot===5;
  const count=kind==='ice'?(chapter===0?5:10+tier)+(finale?3:0):kind==='runes'?(chapter===0?4:6+Math.floor(tier*.8)):kind==='relics'?Math.min(3,1+Math.floor(chapter/4)):kind==='long'?2+Math.floor(tier/4):0;
  const objective=kind==='score'?{kind,goal:2500+tier*350+(finale?700:0)}:
    kind==='long'?{kind,goal:count,minLength:chapter<3?4:5}:
    kind==='mixed'?{kind,ice:10+tier,runes:5+Math.floor(tier/2)}:{kind,goal:count};
  return {id:level,title:level===200?'The Viking Legend':TITLES[slot],kind,objective,chapter:chapter+1,slot:slot+1,pattern:PATTERNS[(chapter*3+slot)%PATTERNS.length],seed:(0x51A6A+level*7919)>>>0,moves:(recovery?22:finale?24:21)-Math.floor(tier/4),maxWordLength:6,finale,recovery,...OPENING_LEVELS[level-1]};
}
export const LEVELS=Object.freeze(Array.from({length:LEVEL_COUNT},(_,i)=>Object.freeze(levelDefinition(i+1))));
export function seededRandom(seed){let state=seed>>>0;return()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};}
export function layoutCells(definition,count,shape='classic') {
  const {columns,rows,cells}=gridFor(shape),random=seededRandom(definition.seed^0xB01D);
  const scored=Array.from({length:cells},(_,i)=>{
    const r=Math.floor(i/columns),c=i%columns,cx=(columns-1)/2,cy=(rows-1)/2;
    const affinity={diagonal:Math.abs(c-r%columns),islands:Math.min(Math.abs(c-1)+Math.abs(r-2),Math.abs(c-(columns-2))+Math.abs(r-(rows-3))),cross:Math.min(Math.abs(c-Math.floor(cx)),Math.abs(r-Math.floor(cy))),river:Math.abs(c-(cx+Math.round(Math.sin(r)*2))),corners:Math.min(r,rows-1-r)+Math.min(c,columns-1-c),stairs:Math.abs(c-Math.floor(r*.8)),ring:Math.abs(Math.max(Math.abs(c-cx),Math.abs(r-cy))-2),scatter:random()*4}[definition.pattern];
    return {i,rank:affinity+random()*2.2};
  });
  return scored.sort((a,b)=>a.rank-b.rank).slice(0,count).map(entry=>entry.i);
}
