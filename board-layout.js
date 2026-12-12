export const BOARD_LAYOUTS=Object.freeze({classic:Object.freeze({id:'classic',columns:7,rows:8,cells:56}),compact:Object.freeze({id:'compact',columns:6,rows:6,cells:36})});
export function gridFor(value='classic'){
  if(typeof value==='string')return BOARD_LAYOUTS[value]||BOARD_LAYOUTS.classic;
  const board=Array.isArray(value)?value:value?.board;
  if(board)return board.length===36?BOARD_LAYOUTS.compact:BOARD_LAYOUTS.classic;
  return BOARD_LAYOUTS[value?.id||value?.layout]||BOARD_LAYOUTS.classic;
}
