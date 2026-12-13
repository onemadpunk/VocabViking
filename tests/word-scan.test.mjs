import test from 'node:test';
import assert from 'node:assert/strict';
import {findWords,swap,adjacent} from '../swap-engine.js';
import {seededRandom} from '../campaign.js';
import {WORDS} from '../words.js';

// Keep the former exhaustive implementation as an independent regression
// oracle while the production scanner skips work and avoids allocations.
function exhaustiveWords(board,min){
  const columns=board.length===36?6:7,rows=board.length===36?6:8,matches=[];
  for(const direction of ['across','down']){
    const lines=direction==='across'?rows:columns,length=direction==='across'?columns:rows;
    for(let line=0;line<lines;line++){
      const cells=Array.from({length},(_,i)=>direction==='across'?line*columns+i:i*columns+line);
      for(let start=0;start<=length-min;start++)for(let end=Math.min(length,start+8);end>=start+min;end--){
        const indices=cells.slice(start,end),word=indices.map(i=>board[i]).join('');
        if(WORDS.has(word))matches.push({word,indices,direction});
      }
    }
  }
  return matches.filter(m=>!matches.some(other=>other!==m&&other.direction===m.direction&&other.indices.length>m.indices.length&&m.indices.every(i=>other.indices.includes(i))));
}

test('affected-line swap scans exactly match full scans on both board sizes',()=>{
  const rng=seededRandom(91427),bag='AAAAEEEEIIOOUNRSTLDMCP';
  for(const [columns,rows] of [[6,6],[7,8]])for(let sample=0;sample<16;sample++){
    const board=Array.from({length:columns*rows},()=>bag[Math.floor(rng()*bag.length)]);
    // Include real nested words, crossing possibilities and a non-letter chest.
    for(const [line,word] of [[0,'RIVERS'],[2,'STONE'],[4,'WATER']])
      for(let i=0;i<word.length;i++)board[line*columns+i]=word[i];
    if(sample%2)board[columns*3+1]='#';
    const original=[...board];
    for(let a=0;a<board.length;a++)for(const b of [a+1,a+columns])if(adjacent(a,b,board)){
      const switched=swap(board,a,b);
      for(const min of [3,4]){
        const all=exhaustiveWords(switched,min),expected=all.filter(m=>m.indices.includes(a)||m.indices.includes(b));
        assert.deepEqual(findWords(switched,min),all);
        assert.deepEqual(findWords(switched,min,[a,b]),expected,`${columns}x${rows} sample ${sample}, ${a}/${b}, ${min}+`);
      }
    }
    assert.deepEqual(board,original);
  }
});

test('a contained short word never replaces its longer owner during a targeted scan',()=>{
  const board=Array(36).fill('Q');[...'STONE'].forEach((letter,i)=>board[i]=letter);
  assert.deepEqual(findWords(board,3,[2]).map(m=>m.word),['STONE']);
  assert.deepEqual(findWords(board,3,[35]),[]);
});

test('cached dictionary spans cannot be poisoned by returned matches or changed letters',()=>{
  const board=Array(36).fill('Q');[...'CATS'].forEach((letter,i)=>board[i]=letter);
  const expected=findWords(board,3),first=findWords(board,3);
  first[0].word='WRONG';first[0].indices.fill(35);first.push({word:'FAKE',indices:[0],direction:'across'});
  assert.deepEqual(findWords(board,3),expected);
  assert.deepEqual(findWords(board,5),[]);
  board[0]='Q';assert.deepEqual(findWords(board,3),exhaustiveWords(board,3));
});
