import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const plan = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'hidden-levels.plan.json'), 'utf8'));

test('hidden-level plan contains six two-stage optional routes', () => {
  assert.equal(plan.status, 'design-only');
  assert.equal(plan.levels.length, 6);
  assert.equal(plan.levels.filter(route => route.mode === 'twins').length, 3);
  assert.equal(plan.levels.filter(route => route.mode === 'rabbit').length, 3);
  for (const route of plan.levels) {
    assert.match(route.id, /^(twins|rabbit)-secret-/);
    assert.equal(route.stages.length, 2);
    assert.notEqual(route.stages[0].id, route.stages[1].id);
    assert.ok(route.stages.every(stage => stage.name && stage.routePurpose && stage.transitionTrigger));
    assert.ok(route.stages.every(stage => stage.mechanisms.length && stage.skillUse));
    assert.ok(route.stages.every(stage => stage.optionalCollectible));
    assert.ok(route.exitCondition && route.return && route.estimatedMinutes >= 5);
  }
});

test('hidden-star unlocks are progressive and never block main completion', () => {
  assert.deepEqual(plan.unlock.twins.cumulativeThresholdsByLevelBand.map(x => x.stars), [6, 12, 18]);
  assert.deepEqual(plan.unlock.rabbit.cumulativeThresholdsByLevelBand.map(x => x.stars), [3, 6, 9]);
  assert.ok(plan.unlock.memoryStarSource.includes('completed[index].collected === total'));
  assert.deepEqual(plan.levels.filter(x => x.mode === 'twins').map(x => x.unlocksAt.memoryStars), [6, 12, 18]);
  assert.deepEqual(plan.levels.filter(x => x.mode === 'rabbit').map(x => x.unlocksAt.memoryStars), [3, 6, 9]);
  assert.equal(plan.optionalScore.maxPerLevel, 3);
  assert.equal(plan.optionalScore.blocksMainCompletion, false);
});
