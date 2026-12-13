import {runEngineTask} from './engine-task.js';

self.addEventListener('message',event=>{
  const {id,task}=event.data;
  try{self.postMessage({id,result:runEngineTask(task)});}
  catch(error){self.postMessage({id,error:error.message||'Puzzle task failed'});}
});
