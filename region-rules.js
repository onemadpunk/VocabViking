export const REGION_RULES=[
  {id:'fjord',name:'Harbour salvage',short:'SALVAGE',icon:'⚓',description:'Clear words beneath treasure. Gravity brings each chest down to the harbour.',goal:'Land harbour treasure'},
  {id:'crystal',name:'Crystal echoes',short:'CRYSTALS',icon:'◆',description:'Spell through a glowing crystal. That word scores twice, and the crystal joins your collection. Powers can collect crystals too.',goal:'Collect echo crystals'},
  {id:'snow',name:'Packed snow',short:'SNOW',icon:'❄',description:'Snow seals have two ice layers. Make words on or beside a seal twice to uncover it. Powers crack one layer per strike.',goal:'Uncover snow seals'},
  {id:'volcano',name:'Cooling vents',short:'VENTS',icon:'♨',description:'Make a long word with your own swap to cool a lava vent. Each cooled vent bursts and clears the surrounding stones.',goal:'Cool lava vents'},
  {id:'aurora',name:'Aurora links',short:'LINKS',icon:'ᚱ',description:'Spell through a sky rune to awaken its linked partner. Both stones clear. Plan a word through the glowing runes.',goal:'Awaken sky runes'},
  {id:'lagoon',name:'Steam bursts',short:'STEAM',icon:'○',description:'Spell through a steam vent to release a column burst. Steam clears stones above and below, helping treasure fall.',goal:'Release steam vents'}
];
export function regionRuleFor(level){return REGION_RULES[Math.floor((level-1)/7)%REGION_RULES.length];}
export function regionalGoalLabel(game){const rule=REGION_RULES.find(r=>r.id===game.region?.kind);return rule?.goal||'Complete region challenge';}
