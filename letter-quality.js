import {gridFor} from './board-layout.js';
const FREQUENCY={A:10,E:12,I:7,O:7,U:4,R:6,S:6,T:7,L:5,N:5,D:4,G:3,B:2,C:2,M:2,P:2,F:2,H:2,V:2,W:2,Y:2,K:1,J:1,X:1,Q:1,Z:1};
const VOWELS=new Set('AEIOU');
export function letterClumps(board){
  const {columns,rows}=gridFor(board),groups=[];
  for(let r=0;r<rows;r++)for(let c=0;c<columns;c++){
    const i=r*columns+c,l=board[i];if(!/^[A-Z]$/.test(l||''))continue;
    if(c+2<columns&&board[i+1]===l&&board[i+2]===l)groups.push([i,i+1,i+2]);
    if(r+2<rows&&board[i+columns]===l&&board[i+2*columns]===l)groups.push([i,i+columns,i+2*columns]);
    if(c+1<columns&&r+1<rows&&[i+1,i+columns,i+columns+1].every(j=>board[j]===l))groups.push([i,i+1,i+columns,i+columns+1]);
  }
  return groups;
}
export function createsNewClumps(before,after){const key=(board,g)=>board[g[0]]+':'+g.join(',');const old=new Set(letterClumps(before).map(g=>key(before,g)));return letterClumps(after).some(g=>!old.has(key(after,g)));}
export function variedLetter(board,index,rng=Math.random){
  const {columns,rows,cells}=gridFor(board),r=Math.floor(index/columns),c=index%columns;
  const counts={};for(let i=0;i<board.length;i++)if(i!==index&&/^[A-Z]$/.test(board[i]||''))counts[board[i]]=(counts[board[i]]||0)+1;
  const at=(row,col,l)=>row<0||row>=rows||col<0||col>=columns?null:row*columns+col===index?l:board[row*columns+col];
  const choices=[];
  for(const [letter,frequency] of Object.entries(FREQUENCY)){
    let blocked=(counts[letter]||0)>=Math.ceil(cells*.16),near=0,vowelRun=0;
    for(const [dr,dc] of [[0,1],[1,0]])for(let offset=-2;offset<=0;offset++)if([0,1,2].every(k=>at(r+(offset+k)*dr,c+(offset+k)*dc,letter)===letter))blocked=true;
    for(let dr=-1;dr<=0;dr++)for(let dc=-1;dc<=0;dc++)if([[0,0],[0,1],[1,0],[1,1]].every(([y,x])=>at(r+dr+y,c+dc+x,letter)===letter))blocked=true;
    if(VOWELS.has(letter))for(const [dr,dc] of [[0,1],[1,0]])for(let offset=-3;offset<=0;offset++)if([0,1,2,3].every(k=>VOWELS.has(at(r+(offset+k)*dr,c+(offset+k)*dc,letter))))vowelRun++;
    for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&at(r+dr,c+dc,letter)===letter)near+=(dr&&dc)?0.5:1;
    if(!blocked&&!vowelRun)choices.push({letter,weight:frequency/(1+near*4+(counts[letter]||0)*.3)});
  }
  // The board has ample alternatives even with a constant deterministic test RNG.
  const pool=choices.length?choices:Object.keys(FREQUENCY).map(letter=>({letter,weight:1/(1+(counts[letter]||0))}));
  let pick=Math.max(0,Math.min(.999999999,rng()))*pool.reduce((n,p)=>n+p.weight,0);
  for(const entry of pool){pick-=entry.weight;if(pick<0)return entry.letter;}return pool.at(-1).letter;
}
