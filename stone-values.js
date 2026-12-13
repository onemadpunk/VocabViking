import {letterValue} from './swap-engine.js';

export const STONE_TIERS=[
  {colour:'sapphire',label:'Blue',points:'1 point'},
  {colour:'emerald',label:'Green',points:'2–3 points'},
  {colour:'amethyst',label:'Purple',points:'4–5 points'},
  {colour:'amber',label:'Amber',points:'8 points'},
  {colour:'ruby',label:'Red',points:'10 points'}
];
export function stoneTier(letter){
  const value=letterValue(letter);
  return value?STONE_TIERS[value===1?0:value<=3?1:value<=5?2:value<=8?3:4]:null;
}
