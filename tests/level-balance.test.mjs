import test from 'node:test';
import assert from 'node:assert/strict';
import {levelsFor} from '../levels.js';

test('authored routes stay inside the readable jump budget',()=>{
  for(const mode of ['twins','rabbit'])for(const level of levelsFor(mode)){
    if(!level.trail?.length)continue;
    assert.ok(level.balance?.ok,`${level.id} exceeds the jump budget`);
    assert.ok(level.balance.maxRise<=(mode==='rabbit'?150:110),`${level.id} rise ${level.balance.maxRise}`);
    assert.ok(level.balance.maxGap<=(mode==='rabbit'?95:55),`${level.id} effective gap ${level.balance.maxGap}`);
  }
});

test('chapters introduce mechanics in bands and routes are authored distinctly',()=>{
  for(const mode of ['twins','rabbit']){
    const levels=levelsFor(mode),routes=levels.filter(level=>level.trail?.length);
    assert.equal(new Set(routes.map(level=>level.routeName)).size,routes.length);
    for(const level of levels)assert.ok(level.balance?.difficulty>=1&&level.balance.difficulty<=5,level.id);
    for(let i=1;i<levels.length;i++)assert.ok(levels[i].balance.difficulty>=levels[i-1].balance.difficulty,`${mode}-${i+1} difficulty regressed`);
  }
});
