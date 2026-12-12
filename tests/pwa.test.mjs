import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {OUTFITS} from '../journey.js';
const root=new URL('../',import.meta.url);
test('the complete runtime module graph and stylesheets are included offline',async()=>{
  const service=await readFile(new URL('sw.js',root),'utf8');
  const files=new Set([...service.match(/const FILES=\[(.*?)\]/s)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]));
  const visited=new Set(),pending=['./game.js'];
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
