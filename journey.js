import {LEVEL_COUNT} from './campaign.js';
export const CHAPTER_LENGTH = 7;
export const REGIONS = [
  { name: 'Dragonfall Fjord', colour: '#47f0eb', sky: 'none', rune: 'ᚠ', theme:'fjord', atmosphere:'YOUR NEXT GREAT ADVENTURE' },
  { name: 'Crystalwild Caverns', colour: '#d69aff', sky: 'hue-rotate(35deg)', rune: 'ᚢ', theme:'crystal', atmosphere:'BENEATH THE GLOWING MOUNTAIN' },
  { name: 'Stormbreak Ridge', colour: '#8fcaff', sky: 'hue-rotate(325deg) saturate(.8)', rune: 'ᚦ', theme:'snow', atmosphere:'SNOWFIELDS & FROZEN PASSES' },
  { name: 'Emberhold Ruins', colour: '#ffb269', sky: 'hue-rotate(145deg)', rune: 'ᚨ', theme:'volcano', atmosphere:'VOLCANIC TRAILS & ANCIENT RUINS' },
  { name: 'The Northern Lights', colour: '#8effb4', sky: 'hue-rotate(295deg)', rune: 'ᚱ', theme:'aurora', atmosphere:'FOLLOW THE DANCING SKY' },
  { name: 'Blue Lagoon', colour: '#8ffff2', sky: 'hue-rotate(330deg) saturate(.85) brightness(1.15)', rune:'ᛚ', theme:'lagoon', atmosphere:'STEAMING THERMAL POOLS & TURQUOISE WATER' }
];
export const SHIP_UPGRADES = [
  { name: 'A seaworthy beginning', part: 'The Wayfarer', detail: 'A weathered longship with a whole saga ahead of her.' },
  { name: 'Ironbound hull', part: 'Hull reinforced', detail: 'Iron bands and fresh timber strengthen your longship.' },
  { name: 'Stormweave sail', part: 'Sail restored', detail: 'A bright new sail carries your saga into the wind.' },
  { name: 'Dragonheart prow', part: 'Dragon prow restored', detail: 'A carved dragon now leads your ship into unknown waters.' },
  { name: 'Shieldwall of legends', part: 'Shieldwall restored', detail: 'Painted shields honour every chapter you have conquered.' },
  { name: 'The Northern Star', part: 'Rune core awakened', detail: 'Your restored longship shines with ancient navigation magic.' },
  {name:'Lanterns of home',part:'Deck lanterns fitted',detail:'Warm lanterns light your longship on dark voyages.'},
  {name:'A well-stocked hold',part:'Voyage supplies loaded',detail:'Barrels, provisions and a treasure coffer fill your ship for the journey ahead.'},
  {name:'Golden rigging',part:'Rigging reinforced',detail:'Gold-trimmed ropes frame your sail and honour your crew.'},
  {name:'The saga banner',part:'Captain’s banner raised',detail:'A sweeping rune banner carries your achievements into every harbour.'},
  {name:'The aurora keel',part:'Aurora wake awakened',detail:'Northern light ripples beneath the keel of your fully equipped longship.'}
];
export const OUTFITS = [
  { id:'raider', name:'Fjord Raider', quests:0, image:'./assets/skadi-outfits-v2.webp', colour:'#bc9665', detail:'Copper braids, asymmetric bronze armour and a saga waiting to happen.' },
  { id:'stormguard', name:'Stormguard', quests:3, image:'./assets/skadi-outfits-v2.webp', colour:'#6fe0e0', detail:'Teal cloak and silver-trimmed armour, earned through your first three victories.' },
  { id:'ember', name:'Ember Raider', quests:10, image:'./assets/skadi-outfits-v2.webp', colour:'#ffad71', detail:'Rust-red leather and hammered bronze for a seasoned rune warrior.' },
  { id:'winter', name:'Winter Huntress', arrivalLevel:15, region:'Stormbreak Ridge', image:'./assets/skadi-outfits-v2.webp', colour:'#d7e9f5', detail:'Mottled reindeer pelt, layered wool and fur-lined boots for the snowy mountain passes.' },
  { id:'ashrunner', name:'Ashrunner', arrivalLevel:22, region:'Emberhold Ruins', image:'./assets/skadi-outfits-v2.webp', colour:'#ffbd78', detail:'Light summer linen, bronze details and strapped sandals for the heat of the volcanic trails.' },
  { id:'lagoon', name:'Lagoon Wanderer', arrivalLevel:36, region:'Blue Lagoon', image:'./assets/skadi-outfits-v2.webp', colour:'#86f6ed', detail:'A turquoise Nordic swimming costume and sandals for a well-earned dip in the thermal pools.' }
];
export function questsCompleted(profile) {
  return Math.max(profile.unlocked-1,Object.keys(profile.completed||{}).filter(key=>Number.isSafeInteger(Number(key))&&Number(key)>=1&&Number(key)<=profile.unlocked&&profile.completed[key]>0).length);
}
export function outfitProgress(profile,outfit) {
  const regional=Number.isSafeInteger(outfit.arrivalLevel),current=regional?profile.unlocked:questsCompleted(profile),target=regional?outfit.arrivalLevel:outfit.quests;
  return {regional,current,target,unlocked:current>=target,requirement:regional?`Sail to ${outfit.region} · level ${target}`:`Win ${target} quests`,remaining:Math.max(0,target-current)};
}
export function availableOutfits(profile) { return OUTFITS.filter(outfit=>outfitProgress(profile,outfit).unlocked); }
export function equippedOutfit(profile) { return availableOutfits(profile).find(outfit=>outfit.id===profile.outfit)||OUTFITS[0]; }
export function equipOutfit(profile,id) {
  const outfit=availableOutfits(profile).find(outfit=>outfit.id===id);
  if(!outfit)return false;
  profile.outfit=id;return true;
}
export function chapterFor(level) {
  const index = Math.floor((level - 1) / CHAPTER_LENGTH);
  return { ...REGIONS[index % REGIONS.length], number: index + 1, first: index * CHAPTER_LENGTH + 1, last: (index + 1) * CHAPTER_LENGTH };
}
const natural = value => Number.isSafeInteger(value) && value >= 0;
export function prepareJourney(profile) {
  profile.completed ??= {};
  // Older saves already opened their next stop. Honour all those existing routes.
  if (profile.navigation?.version !== 1) {
    const travelled = Math.max(0, profile.unlocked - 1);
    profile.navigation = { version: 1, earned: travelled, used: travelled, pending: null };
  }
  const nav = profile.navigation;
  if (!natural(nav.used)) nav.used = Math.max(0, profile.unlocked - 1);
  if (!natural(nav.earned) || nav.earned < nav.used) nav.earned = nav.used;
  const pending = nav.pending;
  if (!(pending && pending.from === profile.unlocked && pending.to === profile.unlocked + 1 && profile.completed[pending.from] && nav.earned > nav.used)) nav.pending = null;
  return nav;
}
export function runeBalance(profile) {
  const nav = prepareJourney(profile);
  return nav.earned - nav.used;
}
export function completeQuest(profile, level, score) {
  const nav = prepareJourney(profile);
  if (!Number.isSafeInteger(level) || level < 1 || level > profile.unlocked || !Number.isFinite(score) || score <= 0) return { earned: false };
  const firstWin = !profile.completed[level],before=availableOutfits(profile).map(outfit=>outfit.id);
  profile.completed[level] = Math.max(profile.completed[level] || 0, score);
  if (firstWin && level === profile.unlocked) {
    if(level===LEVEL_COUNT){profile.campaignComplete=true;nav.pending=null;return {earned:false,finished:true};}
    nav.earned++;
    nav.pending = { from: level, to: level + 1 };
    return { earned: true, ...nav.pending, outfits:availableOutfits(profile).filter(outfit=>!before.includes(outfit.id)) };
  }
  return { earned: false };
}
export function shipProgress(profile) {
  const chapters = Math.floor((profile.unlocked - 1) / CHAPTER_LENGTH);
  const stage = Math.min(chapters, SHIP_UPGRADES.length - 1);
  const restored=SHIP_UPGRADES[stage],rank=chapters>SHIP_UPGRADES.length-1?chapters-(SHIP_UPGRADES.length-2):0;
  return { ...restored,...(rank?{name:`Voyager rank ${rank}`,part:`Northern Star · rank ${rank}`,detail:`Your restored longship has conquered ${chapters} chapters. A new region joins your saga.`}:{}),stage,chapters,next:SHIP_UPGRADES[stage+1]||null,questsRemaining:CHAPTER_LENGTH-((profile.unlocked-1)%CHAPTER_LENGTH) };
}
export function activateNavigation(profile) {
  const nav = prepareJourney(profile);
  if (!nav.pending || nav.pending.to>LEVEL_COUNT || runeBalance(profile) < 1) return null;
  const route = { ...nav.pending },before=availableOutfits(profile).map(outfit=>outfit.id);
  nav.used++;
  profile.unlocked = route.to;
  nav.pending = null;
  return { ...route, newChapter: route.from % CHAPTER_LENGTH === 0, region: chapterFor(route.to), ship: shipProgress(profile),outfits:availableOutfits(profile).filter(outfit=>!before.includes(outfit.id)) };
}
