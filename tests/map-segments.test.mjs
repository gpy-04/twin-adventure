import test from 'node:test';
import assert from 'node:assert/strict';
import {levelsFor} from '../levels.js';

test('all 45 ordinary levels define two distinct authored map regions',()=>{
 for(const mode of ['twins','rabbit'])for(const level of levelsFor(mode)){
  const [first,second]=level.mapSegments||[];
  assert.equal(level.mapSegments?.length,2,`${level.id} must cross exactly two maps`);
  assert.ok(first.id&&second.id&&first.id!==second.id,`${level.id} needs distinct map ids`);
  assert.ok(first.theme&&second.theme&&first.theme!==second.theme,`${level.id} needs a visibly different second theme`);
  assert.ok(first.label&&second.label&&first.landmark&&second.landmark,`${level.id} needs landmarks for both areas`);
  assert.ok(first.focus&&second.focus&&first.focus!==second.focus,`${level.id} needs a gameplay focus for each area`);
  assert.ok(second.at>=0.42&&second.at<=0.62,`${level.id} transition should happen around the middle`);
  assert.equal(second.transitionItemId,level.stageShift?.id,`${level.id} should transition at its required star sprout`);
  assert.ok(level.trail?.length>=13,`${level.id} still needs a substantial physical route`);
 }
});

test('the second map theme is authored within the game world theme set',()=>{
 const themes=new Set(['forest','creek','workshop','cloud','crystal','sunset','garden','hollow','moon']);
 for(const mode of ['twins','rabbit'])for(const level of levelsFor(mode))for(const area of level.mapSegments){
  assert.ok(themes.has(area.theme),`${level.id}: unknown map theme ${area.theme}`);
 }
});
