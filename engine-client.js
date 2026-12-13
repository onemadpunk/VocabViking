import {runEngineTask} from './engine-task.js';

export function createEngineClient({createWorker=()=>typeof Worker==='function'?new Worker(new URL('./engine-worker.js',import.meta.url),{type:'module'}):null,timeoutMs=20000,nextTurn=()=>new Promise(resolve=>setTimeout(resolve,0))}={}){
  let worker=null,disabled=false,sequence=0;
  const pending=new Map();
  async function local(task){await nextTurn();return runEngineTask(task);}
  function stop(){worker?.terminate();worker=null;disabled=true;}
  function recover(){
    stop();
    for(const entry of pending.values()){clearTimeout(entry.timer);local(entry.task).then(entry.resolve,entry.reject);}
    pending.clear();
  }
  function prepare(){
    if(worker||disabled)return;
    try{
      worker=createWorker();if(!worker){disabled=true;return;}
      worker.addEventListener('message',event=>{
        const {id,result,error}=event.data||{},entry=pending.get(id);if(!entry)return;
        if(error){recover();return;}
        pending.delete(id);clearTimeout(entry.timer);entry.resolve(result);
      });
      worker.addEventListener('error',event=>{event.preventDefault?.();recover();});
      worker.addEventListener('messageerror',recover);
    }catch{recover();}
  }
  function run(kind,game,payload={}){
    const task=structuredClone({...payload,kind,game});prepare();
    if(!worker)return local(task);
    return new Promise((resolve,reject)=>{
      const id=++sequence,timer=setTimeout(recover,timeoutMs);pending.set(id,{task,resolve,reject,timer});
      try{worker.postMessage({id,task});}catch{recover();}
    });
  }
  return {prepare,run,get mode(){return worker?'background':'local';}};
}
