import {validSave,MODES} from './gameplay.js';
import {LEVEL_COUNT} from './campaign.js';

export const BACKUP_LIMIT=4*1024*1024;
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const natural=v=>Number.isSafeInteger(v)&&v>=0;
function reject(message){throw new Error(message);}
function safeTree(value,depth=0){
  if(depth>30)reject('This backup is too deeply nested.');
  if(typeof value==='number'&&!Number.isFinite(value))reject('This backup contains an invalid number.');
  if(value&&typeof value==='object')for(const [key,item] of Object.entries(value)){
    if(['__proto__','prototype','constructor'].includes(key))reject('This backup contains an unsafe field.');
    safeTree(item,depth+1);
  }
}
function checkRun(run,mode,daily=false){
  if(!object(run)||!validSave(run)||run.mode!==mode||run.level>LEVEL_COUNT||!!run.daily!==daily)reject('A saved quest in this file is invalid.');
  if(run.found.length>10000||run.found.some(w=>w.length>16))reject('The saved word history is invalid.');
  for(const key of ['score','target','bestCascade'])if(!natural(run[key]))reject('A saved quest has invalid score counters.');
  for(const key of ['moves','charge','hints','shuffles','smashes'])if(!natural(run[key])||run[key]>100000)reject('A saved quest has invalid counters.');
  if(run.version===3&&(!natural(run.specialsTriggered)||run.objectives.some(o=>!natural(o.goal))||Object.values(run.progress).some(v=>!natural(v))))reject('A saved quest has invalid goal counters.');
}
function checkRecords(records,max,label){
  if(!object(records)||Object.entries(records).some(([key,v])=>!/^\d+$/.test(key)||Number(key)<1||Number(key)>LEVEL_COUNT||!natural(v)||v>max))reject(`The saved ${label} are invalid.`);
}
export function validateAdventure(data){
  if(!object(data)||!Object.hasOwn(MODES,data.mode)||!object(data.profiles))reject('This is not a VocabViking adventure.');
  safeTree(data);
  for(const key of ['sound','scout','treasureExplained'])if(data[key]!==undefined&&typeof data[key]!=='boolean')reject('A saved preference is invalid.');
  if(data.boardSize!==undefined&&!['auto','compact','classic'].includes(data.boardSize)||data.cascadeSpeed!==undefined&&!['quick','read'].includes(data.cascadeSpeed))reject('A saved display preference is invalid.');
  if(data.flowVersion!==undefined&&!natural(data.flowVersion))reject('The saved preference version is invalid.');
  if(data.regionLessons!==undefined&&(!object(data.regionLessons)||Object.values(data.regionLessons).some(v=>typeof v!=='boolean')))reject('The saved region lessons are invalid.');
  if(Object.keys(data.profiles).some(mode=>!Object.hasOwn(MODES,mode)))reject('This backup has an unknown difficulty.');
  for(const [mode,p] of Object.entries(data.profiles)){
    if(!object(p)||!Number.isInteger(p.unlocked)||p.unlocked<1||p.unlocked>LEVEL_COUNT)reject('The saved campaign level is invalid.');
    checkRecords(p.completed||{},Number.MAX_SAFE_INTEGER,'scores');
    checkRecords(p.stars||{},3,'stars');
    if(p.reward!==undefined&&!natural(p.reward))reject('The saved reward count is invalid.');
    if(p.firstHammerStarted!==undefined&&typeof p.firstHammerStarted!=='boolean')reject('The saved first hammer reward is invalid.');
    if(p.campaignComplete!==undefined&&typeof p.campaignComplete!=='boolean'||p.outfit!==undefined&&(typeof p.outfit!=='string'||!/^[a-z-]{1,40}$/.test(p.outfit)))reject('The saved campaign rewards are invalid.');
    if(p.shipStyle!==undefined&&(!object(p.shipStyle)||p.shipStyle.sail!==undefined&&!['heritage','crimson','starlight'].includes(p.shipStyle.sail)||p.shipStyle.shields!==undefined&&!['oak','coral','aurora'].includes(p.shipStyle.shields)))reject('The saved ship style is invalid.');
    if(p.run!==undefined)checkRun(p.run,mode);
    if(p.bonuses!==undefined){
      if(!object(p.bonuses)||Object.entries(p.bonuses).some(([key,v])=>!/^\d+$/.test(key)||Number(key)>67||!object(v)||typeof v.solved!=='boolean'||!Array.isArray(v.guesses)||v.guesses.length>6||v.guesses.some(w=>!/^\w{5}$/.test(w)||!/^[A-Z]+$/.test(w))))reject('The saved rune riddles are invalid.');
    }
    if(p.navigation!==undefined){const n=p.navigation;if(!object(n)||n.version!==1||!natural(n.earned)||!natural(n.used)||n.used>n.earned||n.earned>LEVEL_COUNT||n.pending!==null&&(!object(n.pending)||n.pending.from!==p.unlocked||n.pending.to!==p.unlocked+1||n.pending.to>LEVEL_COUNT||!p.completed?.[p.unlocked]||n.earned<=n.used))reject('The saved navigation is invalid.');}
    if(p.expeditions!==undefined){
      const e=p.expeditions;if(!object(e)||e.days!==undefined&&!object(e.days))reject('The daily collection is invalid.');
      for(const [date,v] of Object.entries(e.days||{}))if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||!object(v)||!natural(v.score)||!natural(v.stars)||v.stars>3||typeof v.challenge!=='boolean')reject('A daily result is invalid.');
      if(e.run!==undefined)checkRun(e.run,mode,true);
    }
  }
  if(!data.profiles[data.mode])reject('The active difficulty is missing from this backup.');
  return data;
}
export function createBackup(data,date=new Date()){
  validateAdventure(data);
  const text=JSON.stringify({format:'VocabViking adventure',version:1,savedAt:date.toISOString(),data},null,2);
  if(text.length>BACKUP_LIMIT)reject('This adventure is too large to export.');
  return text;
}
export function readBackup(text){
  if(typeof text!=='string'||text.length>BACKUP_LIMIT)reject('Choose a VocabViking backup smaller than 4 MB.');
  let file;try{file=JSON.parse(text);}catch{reject('This file is not readable JSON. Choose an exported adventure backup.');}
  if(!object(file)||file.format!=='VocabViking adventure'||file.version!==1||typeof file.savedAt!=='string'||!Number.isFinite(Date.parse(file.savedAt)))reject('This is not a supported VocabViking backup.');
  validateAdventure(file.data);return file;
}
export function backupSummary(data){
  return Object.entries(data.profiles).map(([mode,p])=>({mode,name:MODES[mode].name,level:p.unlocked,wins:Object.keys(p.completed||{}).length,stars:Object.values(p.stars||{}).reduce((a,b)=>a+b,0)}));
}
export function restoreBackup(storage,key,text){
  const file=readBackup(text),previous=storage.getItem(key);
  // Write the recovery copy first. If either write fails, the old adventure is
  // still available and the caller must not reload or replace in-memory play.
  storage.setItem(key+'-before-restore',previous===null?'null':JSON.stringify(previous));
  storage.setItem(key,JSON.stringify(file.data));return file;
}
export function undoRestore(storage,key){
  const recovery=storage.getItem(key+'-before-restore');if(recovery===null)reject('There is no earlier adventure to restore.');
  const previous=JSON.parse(recovery);
  if(previous===null)storage.removeItem(key);else{validateAdventure(JSON.parse(previous));storage.setItem(key,previous);}
  storage.removeItem(key+'-before-restore');
}
