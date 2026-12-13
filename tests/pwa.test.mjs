import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {OUTFITS} from '../journey.js';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);

test('fresh shell requests revalidate HTTP caches and failed navigation falls back offline',async()=>{
  const source=await readFile(new URL('sw.js',root),'utf8'),listeners={},requests=[];
  let online=true,answer;
  const cached=new Response('saved offline game');
  const cache={put:async()=>{},match:async()=>cached};
  vm.runInNewContext(source,{URL,Request,Response,self:{location:{href:'https://example.test/VocabViking/sw.js'},addEventListener:(name,fn)=>listeners[name]=fn},caches:{open:async()=>cache,match:async()=>cached},fetch:async(request,options)=>{requests.push(options);if(!online)throw Error('offline');return new Response('current game');}});
  const request={method:'GET',url:'https://example.test/VocabViking/index.html',mode:'navigate'};
  listeners.fetch({request,respondWith:promise=>answer=promise,waitUntil:()=>{}});
  assert.equal(await (await answer).text(),'current game');assert.equal(requests[0].cache,'no-cache');
  online=false;listeners.fetch({request,respondWith:promise=>answer=promise,waitUntil:()=>{}});
  assert.equal(await (await answer).text(),'saved offline game');
});
test('the complete runtime module graph and stylesheets are included offline',async()=>{
  const service=await readFile(new URL('sw.js',root),'utf8');
  const files=new Set([...service.match(/const FILES=\[(.*?)\]/s)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]));
  const visited=new Set(),pending=['./game.js','./engine-worker.js'];
  while(pending.length){
    const file=pending.pop();if(visited.has(file))continue;visited.add(file);assert.ok(files.has(file),`offline module: ${file}`);
    const source=await readFile(new URL(file,root),'utf8');for(const match of source.matchAll(/from\s+['"](\.\/[^'"]+\.js)['"]/g))pending.push(match[1]);
  }
  const html=await readFile(new URL('index.html',root),'utf8');
  for(const match of html.matchAll(/href="(\.\/[^" ]+\.css)"/g))assert.ok(files.has(match[1]),`offline stylesheet: ${match[1]}`);
  assert.ok(visited.size>=14);
});
test('every offline app-shell resource exists and is nonempty',async()=>{
  const source=await readFile(new URL('sw.js',root),'utf8');
  const files=[...source.match(/const FILES=\[(.*?)\]/s)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
  assert.ok(files.length>=15);
  for(const file of files){const path=file==='./'?'index.html':file;assert.ok((await stat(new URL(path,root))).size>0,file);}
});
test('install manifest stays relative for GitHub project subdirectories',async()=>{
  const manifest=JSON.parse(await readFile(new URL('manifest.webmanifest',root),'utf8'));
  assert.equal(manifest.name,'VocabViking');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
  for(const icon of manifest.icons){assert.ok(icon.src.startsWith('./'));assert.ok((await stat(new URL(icon.src,root))).size>0);}
});
test('every wardrobe outfit has a real asset included in the offline game',async()=>{
  const source=await readFile(new URL('sw.js',root),'utf8');
  for(const outfit of OUTFITS){
    assert.ok((await stat(new URL(outfit.image,root))).size>0,outfit.id);
    assert.ok(source.includes(`'${outfit.image}'`),`${outfit.id} must work offline`);
  }
});
