import {shipProgress} from './journey.js';
import {expeditionProgress} from './expedition.js';
import {firstVoyageProgress} from './first-voyage.js';
export const SAILS=[{id:'heritage',name:'Heritage sail',stage:0},{id:'crimson',name:'Crimson sail',stage:2},{id:'starlight',name:'Starlight sail',days:5}];
export const SHIELDS=[{id:'oak',name:'Oak shields',stage:0},{id:'coral',name:'Coral shields',stage:4},{id:'aurora',name:'Aurora shields',days:12}];
export function styleUnlocked(profile,style){return style.days?expeditionProgress(profile).completed>=style.days:shipProgress(profile).stage>=style.stage;}
export function equippedShipStyle(profile){
  return {sail:SAILS.find(s=>s.id===profile.shipStyle?.sail&&styleUnlocked(profile,s))?.id||'heritage',shields:SHIELDS.find(s=>s.id===profile.shipStyle?.shields&&styleUnlocked(profile,s))?.id||'oak'};
}
export function equipShipStyle(profile,part,id){
  const options=part==='sail'?SAILS:part==='shields'?SHIELDS:[];
  const style=options.find(item=>item.id===id);if(!style||!styleUnlocked(profile,style))return false;
  profile.shipStyle={...equippedShipStyle(profile),[part]:id};return true;
}
export function shipImage(profile,stage=shipProgress(profile).stage){
  const look=equippedShipStyle(profile);
  const voyage=firstVoyageProgress(profile);if(stage===0&&voyage.stage<5&&look.sail==='heritage'&&look.shields==='oak')return voyage.image;
  return `./assets/longship-${stage}-${look.sail}-${look.shields}.svg`;
}
