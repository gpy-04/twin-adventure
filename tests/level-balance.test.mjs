import test from 'node:test';
import assert from 'node:assert/strict';
import {levelsFor} from '../levels.js';

test('authored routes stay inside the readable jump budget',()=>{
  for(const mode of ['twins','rabbit'])for(const level of levelsFor(mode)){
    if(!level.trail?.length)continue;
    assert.ok(level.balance?.ok,`${level.id} exceeds the jump budget`);
    assert.ok(level.balance.maxRise<=(mode==='rabbit'?150:110),`${level.id} rise ${level.balance.maxRise}`);
    assert.ok(level.balance.maxGap<=(mode==='rabbit'?95:55),`${level.id} effective gap ${level.balance.maxGap}`);
    assert.ok(level.balance.maxCenterGap<=150,`${level.id} platform centers are ${level.balance.maxCenterGap}px apart`);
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

test('all 45 stages now have a substantial multi-leg climbing route',()=>{
  const twins=levelsFor('twins'),rabbit=levelsFor('rabbit');
  for(const level of twins){
    assert.ok(level.trail?.length,`${level.id} has no authored climb`);
    assert.ok(level.balance.routeLandings>=25,`${level.id} has only ${level.balance.routeLandings} landings`);
    assert.ok(level.balance.pathDistance>=2300,`${level.id} route is only ${Math.round(level.balance.pathDistance)}px`);
    assert.ok(level.stageShift&&level.requiredItems.includes(level.stageShift.id),`${level.id} has no required mid-route reveal`);
  }
  for(const level of rabbit){
    assert.ok(level.trail?.length,`${level.id} has no authored climb`);
    assert.ok(level.balance.routeLandings>=25,`${level.id} has only ${level.balance.routeLandings} landings`);
    assert.ok(level.balance.pathDistance>=1700,`${level.id} route is only ${Math.round(level.balance.pathDistance)}px`);
    assert.ok(level.stageShift&&level.requiredItems.includes(level.stageShift.id),`${level.id} has no required mid-route reveal`);
  }
});
