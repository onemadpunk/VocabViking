import test from 'node:test';
import assert from 'node:assert/strict';
import {wordWave,raidSummary} from '../word-feedback.js';
import {scoreMatches} from '../swap-engine.js';

test('every word in a simultaneous match gets its own correct cascade score',()=>{
  const matches=['CAT','FROG','VIKING','SEA'].map(word=>({word}));
  const wave=wordWave(matches,3,scoreMatches(matches,3)+310);
  assert.deepEqual(wave.words.map(entry=>entry.word),['CAT','FROG','VIKING','SEA']);
  for(const entry of wave.words)assert.equal(entry.points,scoreMatches([{word:entry.word}],3));
  assert.equal(wave.multiplier,3);
  assert.equal(wave.bonus,310);
  assert.equal(wave.words.reduce((sum,entry)=>sum+entry.points,0)+wave.bonus,wave.points);
});

test('recap includes repeated words across cascades and caps the score multiplier at five',()=>{
  const waves=[1,2,7].map(chain=>wordWave([{word:'CAT'}],chain,scoreMatches([{word:'CAT'}],chain)));
  const recap=raidSummary(waves);
  assert.deepEqual(recap.words.map(entry=>entry.word),['CAT','CAT','CAT']);
  assert.equal(recap.multiplier,5);
  assert.equal(recap.points,scoreMatches([{word:'CAT'}])*8);
  assert.equal(waves[2].bonus,0);
});

test('a smash or power-only wave records bonus points without inventing words',()=>{
  const wave=wordWave([],1,400,'VIKING SMASH');
  assert.equal(wave.bonus,400);
  assert.deepEqual(wave.words,[]);
  assert.equal(wave.label,'VIKING SMASH');
  assert.deepEqual(raidSummary([wave]),{words:[],points:400,multiplier:1});
});
