import test from 'node:test';
import assert from 'node:assert/strict';
import {startGameUpdates,APP_VERSION} from '../app-updates.js';

function setup({controlled=true,registerFails=false,offline=false}={}){
  const sw=new EventTarget(),win=new EventTarget(),doc=new EventTarget(),timers=new Map(),calls=[];
  sw.controller=controlled?{}:null;doc.visibilityState='visible';
  let safe=true,savable=true,nextTimer=0;
  const reg={update:async()=>{calls.push('check');if(offline)throw Error('offline');}};
  sw.register=async(url,options)=>{calls.push({url,options});if(registerFails)throw Error('unavailable');return reg;};
  const updates=startGameUpdates({serviceWorker:sw,windowTarget:win,documentTarget:doc,canReload:()=>safe,beforeReload:()=>{calls.push('save');return savable;},reload:()=>calls.push('reload'),onStatus:text=>calls.push(text),every:(fn,delay)=>{timers.set(++nextTimer,{fn,delay});return nextTimer;},cancel:id=>timers.delete(id)});
  return {sw,win,doc,calls,updates,tick:delay=>[...timers.values()].filter(t=>t.delay===delay).forEach(t=>t.fn()),setSafe:value=>safe=value,setSavable:value=>savable=value};
}
test('registration bypasses the worker HTTP cache and first installation does not reload',async()=>{
  const s=setup({controlled:false});await s.updates.check();
  assert.deepEqual(s.calls.find(c=>c.url),{url:'./sw.js',options:{updateViaCache:'none'}});
  s.sw.dispatchEvent(new Event('controllerchange'));assert.equal(s.calls.includes('reload'),false);
  assert.ok(s.calls.some(c=>typeof c==='string'&&c.startsWith(`Version ${APP_VERSION}`)));
});
test('an installed update waits for the move, selection or panel to finish and saves before one reload',async()=>{
  const s=setup();await s.updates.check();s.setSafe(false);s.sw.dispatchEvent(new Event('controllerchange'));s.tick(1000);
  assert.equal(s.calls.includes('save'),false);assert.equal(s.calls.includes('reload'),false);
  s.setSafe(true);s.tick(1000);s.sw.dispatchEvent(new Event('controllerchange'));s.tick(1000);
  assert.equal(s.calls.filter(c=>c==='reload').length,1);assert.ok(s.calls.indexOf('save')<s.calls.indexOf('reload'));
});
test('a hidden game waits until foregrounded before saving and loading the update',async()=>{
  const s=setup();await s.updates.check();s.doc.visibilityState='hidden';s.sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(s.calls.includes('reload'),false);s.doc.visibilityState='visible';s.doc.dispatchEvent(new Event('visibilitychange'));await s.updates.check();
  assert.equal(s.calls.filter(c=>c==='reload').length,1);
});
test('failed saving postpones reload rather than losing the current quest',async()=>{
  const s=setup();await s.updates.check();s.setSavable(false);s.sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(s.calls.includes('reload'),false);assert.ok(s.calls.some(c=>String(c).includes('Could not save')));
  s.setSavable(true);s.tick(1000);assert.equal(s.calls.filter(c=>c==='reload').length,1);
});
test('returning online, foregrounding and the visible five-minute timer check for updates',async()=>{
  const s=setup();await s.updates.check();let count=s.calls.filter(c=>c==='check').length;
  s.win.dispatchEvent(new Event('online'));await s.updates.check();assert.equal(s.calls.filter(c=>c==='check').length,++count);
  s.doc.dispatchEvent(new Event('visibilitychange'));await s.updates.check();assert.equal(s.calls.filter(c=>c==='check').length,++count);
  s.tick(300000);await s.updates.check();assert.equal(s.calls.filter(c=>c==='check').length,++count);
  s.doc.visibilityState='hidden';s.tick(300000);assert.equal(s.calls.filter(c=>c==='check').length,count);
});
test('offline checking leaves play intact and reports that checking was unavailable',async()=>{
  const s=setup({offline:true});assert.equal(await s.updates.check(),false);assert.equal(s.calls.includes('reload'),false);
  assert.ok(s.calls.some(c=>String(c).includes('Cannot check now')));
});
test('manual reload still saves the current adventure when automatic updates are unavailable',async()=>{
  const s=setup({registerFails:true});await s.updates.check();s.updates.reloadGame();
  assert.ok(s.calls.includes('save'));assert.ok(s.calls.includes('reload'));
});
