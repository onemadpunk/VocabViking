import {applyClear,refreshBoard} from './gameplay.js';
import {runRandom} from './expedition.js';

// A private snapshot makes retrying a failed worker safe: it cannot spend the
// live quest's random sequence or alter its board before a result is accepted.
export function runEngineTask(task){
  const game=structuredClone(task.game);
  if(task.kind==='clear')return applyClear(game,task.matches,task.chain,runRandom(game),task.options);
  if(task.kind==='refresh')return refreshBoard(game,runRandom(game));
  throw Error('Unknown puzzle task');
}
