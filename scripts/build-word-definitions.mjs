// Rebuild only from the pinned official archive. No runtime network lookup.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {WORDS} from '../words.js';
import {GUIDE_WORDS} from '../familiar-words.js';
import {GLOSSES} from '../wordbook.js';
import {REVIEWED_FORMS} from '../reviewed-word-forms.js';
const root=new URL('../',import.meta.url),dir=new URL('tmp/wordnet/WordNet-3.0/',root);
const sha='640db279c949a88f61f851dd54ebbb22d003f8b90b85267042ef85a3781d3a52';
if(createHash('sha256').update(await readFile(new URL('tmp/wordnet/WordNet-3.0.tar.gz',root))).digest('hex')!==sha)throw Error('WordNet archive checksum mismatch');
// Conservative sense filter. This selects definitions, never accepted game words.
// Original, child-readable glosses always take priority over imported senses.
const blocked=/\b(sex\w*|erotic\w*|porn\w*|genital\w*|penis|penises|vagina\w*|vulva\w*|testicl\w*|scrot\w*|orgasm\w*|intercourse|prostitut\w*|masturb\w*|ejaculat\w*|semen|sperm\w*|nipple\w*|breasts?|buttocks?|anus|anal|rectum|feces|faeces|excrement|urine|urinat\w*|obscene|vulgar|offensive|derogatory|pejorative|slur|racial|racist|slaves?|slavery|suicid\w*|rape\w*|raping|murder\w*|tortur\w*|cocaine|heroin|opium|marijuana|cannabis|narcotic\w*|alcohol\w*|drunk\w*|intoxicat\w*|demon\w*|satan\w*|hell|damn\w*|fuck\w*|shit\w*|bitch\w*|bastard\w*)\b/i;
const senses=new Map();
for(const line of (await readFile(new URL('dict/index.sense',dir),'utf8')).split('\n')){
  const [key,offset,rank,count]=line.split(' ');if(!key||!offset)continue;
  const [lemma,type]=key.split('%'),pos=type?.[0];if(!/^[a-z]{3,16}$/.test(lemma)||!WORDS.has(lemma.toUpperCase()))continue;
  const id=`${pos==='5'?'3':pos}:${offset}`;
  const list=senses.get(lemma.toUpperCase())||[];list.push({id,rank:Number(rank),count:Number(count)});senses.set(lemma.toUpperCase(),list);
}
const glosses=new Map();
for(const [file,pos] of [['noun','1'],['verb','2'],['adj','3'],['adv','4']]){
  for(const line of (await readFile(new URL(`dict/data.${file}`,dir),'utf8')).split('\n')){
    if(!/^\d/.test(line))continue;
    const [data,raw]=line.split(' | ');if(!raw)continue;
    // Exclude example sentences and mature senses; retain the original definition.
    const gloss=raw.split(/;\s*"/)[0].trim();
    if(!gloss||gloss.length>330||blocked.test(gloss))continue;
    glosses.set(`${pos}:${data.split(' ')[0]}`,gloss[0].toUpperCase()+gloss.slice(1)+(/[.!?]$/.test(gloss)?'':'.'));
  }
}
const definitions={};
for(const [word,list] of senses){
  const sense=list.sort((a,b)=>b.count-a.count||a.rank-b.rank).find(s=>glosses.has(s.id));
  if(sense)definitions[word]=glosses.get(sense.id);
}
// Only explicit WordNet exceptions are linked. Never guess endings or turn a
// spelling match (e.g. NEWS -> NEW) into an asserted definition.
const forms={};
const posId={noun:'1',verb:'2',adj:'3',adv:'4',n:'1',v:'2',a:'3'};
function addForm(form,base,file){
  if(!WORDS.has(form)||definitions[form]||GLOSSES[form]||forms[form])return;
  const sense=(senses.get(base)||[]).filter(s=>s.id.startsWith(posId[file]+':')).sort((a,b)=>b.count-a.count||a.rank-b.rank).find(s=>glosses.has(s.id));
  const meaning=GLOSSES[base]||glosses.get(sense?.id);if(!meaning)return;
  forms[form]={base,kind:posId[file]==='1'?'Plural':posId[file]==='2'?'Verb form':'Adjective form',meaning};
}
for(const file of ['noun','verb','adj','adv'])for(const line of (await readFile(new URL(`dict/${file}.exc`,dir),'utf8')).trim().split('\n')){
  const [form,...bases]=line.trim().toUpperCase().split(/\s+/);
  if(!WORDS.has(form)||definitions[form]||GLOSSES[form])continue;
  for(const base of bases){addForm(form,base,file);if(forms[form])break;}
}
for(const [form,base,pos] of REVIEWED_FORMS)addForm(form,base,pos);
// WordNet's documented Morphy detachment rules, applied ONLY to words already
// accepted by our independent SCOWL lexicon, and with POS-validated base senses.
// These provide labelled word-form meanings, never add accepted game words.
const rules={noun:[['S',''],['SES','S'],['XES','X'],['ZES','Z'],['CHES','CH'],['SHES','SH'],['MEN','MAN'],['IES','Y']],verb:[['S',''],['IES','Y'],['ES','E'],['ES',''],['ED','E'],['ED',''],['ING','E'],['ING','']],adj:[['ER',''],['EST',''],['ER','E'],['EST','E']]};
let regularForms=0;
for(const word of WORDS){
  if(definitions[word]||GLOSSES[word]||forms[word])continue;
  for(const [pos,patterns] of Object.entries(rules)){
    for(const [suffix,ending] of patterns)if(word.endsWith(suffix)){
      const base=word.slice(0,-suffix.length)+ending;addForm(word,base,pos);if(forms[word]){regularForms++;break;}
    }
    if(forms[word])break;
  }
}
const sorted=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
const meanings=[],meaningIds=new Map();
function meaningId(text){if(!meaningIds.has(text)){meaningIds.set(text,meanings.length);meanings.push(text);}return meaningIds.get(text);}
const directData=Object.fromEntries(Object.entries(sorted(definitions)).map(([w,text])=>[w,meaningId(text)]));
const formData=Object.fromEntries(Object.entries(sorted(forms)).map(([w,f])=>[w,[f.base,f.kind==='Plural'?0:f.kind==='Verb form'?1:2,meaningId(f.meaning)]]));
await writeFile(new URL('word-definitions.js',root),'// Derived from Princeton WordNet 3.0. Copyright 2006 Princeton University.\n// Full licence and disclaimer: assets/dictionary/WordNet-LICENSE.txt.\nconst MEANINGS='+JSON.stringify(meanings)+';\nexport const DEFINITIONS=Object.fromEntries(Object.entries('+JSON.stringify(directData)+').map(([w,id])=>[w,MEANINGS[id]]));\nexport const WORD_FORMS=Object.fromEntries(Object.entries('+JSON.stringify(formData)+').map(([w,[base,kind,id]])=>[w,{base,kind:["Plural","Verb form","Adjective form"][kind],meaning:MEANINGS[id]}]));\n');
await mkdir(new URL('assets/dictionary/',root),{recursive:true});
await writeFile(new URL('assets/dictionary/WordNet-LICENSE.txt',root),(await readFile(new URL('COPYING',dir),'utf8')).replace(/[ \t]+$/gm,''));
const missing=[...GUIDE_WORDS].filter(w=>!GLOSSES[w]&&!definitions[w]&&!forms[w]).sort();
await writeFile(new URL('assets/dictionary/definitions-source.json',root),JSON.stringify({source:'https://wordnet.princeton.edu/',archive:'https://wordnetcode.princeton.edu/3.0/WordNet-3.0.tar.gz',sha256:sha,citation:'Princeton University. WordNet: An Electronic Lexical Database. Version 3.0 (2006).',licence:'WordNet',directDefinitions:Object.keys(definitions).length,wordForms:Object.keys(forms).length,regularForms,morphology:'https://wordnet.princeton.edu/documentation/morphy7wn',selection:'Accepted VocabViking words only; highest tagged sense available after conservative family-content filtering. No example sentences. Original reviewed glosses take priority. Exact WordNet exceptions and reviewed forms take priority over documented, POS-validated Morphy rules. Word forms are labelled and do not extend the accepted lexicon.',guideMissing:missing},null,2)+'\n');
console.log(JSON.stringify({direct:Object.keys(definitions).length,forms:Object.keys(forms).length,guideMissing:missing.length,missing}));
