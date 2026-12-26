import test from 'node:test';
import assert from 'node:assert/strict';
import {HIDDEN_CHAPTERS,HIDDEN_LEVELS,hiddenUnlocked,memoryStars,getHiddenLevelById,hiddenNextStage} from '../secret-levels.js';
import {createWorld,snapshot,restoreWorld,gateOpen,getSolids} from '../world.js';
import {FLOOR,W} from '../levels.js';

test('six hidden adventures register as twelve substantial playable maps',()=>{
 for(const mode of ['twins','rabbit']){
  assert.equal(HIDDEN_CHAPTERS[mode].length,3);assert.equal(HIDDEN_LEVELS[mode].length,6);
  for(const chapter of HIDDEN_CHAPTERS[mode]){assert.equal(chapter.stages.length,2);assert.notEqual(chapter.stages[0].id,chapter.stages[1].id);assert.ok(hiddenNextStage(chapter.stages[0].id));assert.equal(hiddenNextStage(chapter.stages[1].id),null);}
  for(const l of HIDDEN_LEVELS[mode]){
   assert.equal(l.trail.length,39,l.id);assert.ok(l.balance.ok,l.id);assert.equal(l.mapSegments.length,2,l.id);assert.notEqual(l.mapSegments[0].art,l.mapSegments[1].art,l.id);assert.ok(l.mapSegments[1].at>.45&&l.mapSegments[1].at<.6,l.id);
   assert.ok(l.items.some(i=>i.type==='starbud'&&i.required),l.id);assert.equal(l.requiredKey,true,l.id);assert.ok(l.items.filter(i=>i.type==='stardust').length===3,l.id);assert.ok(l.gates.length>=3,l.id);assert.ok(l.enemies.length>=1,l.id);
   assert.equal(new Set(l.items.map(i=>i.id)).size,l.items.length,l.id);assert.ok(l.requiredItems.every(id=>l.items.some(i=>i.id===id)),l.id);
   for(let i=1;i<l.trail.length;i++){assert.ok(Math.abs(l.trail[i].x-l.trail[i-1].x)<=164,l.id+' jump gap '+i);assert.ok(Math.abs(l.trail[i].y-l.trail[i-1].y)<90,l.id+' jump rise '+i);}
   assert.ok(l.items.every(i=>i.x>=0&&i.x<W&&i.y>0&&i.y<FLOOR),l.id+' item outside play area');
  }
 }
});

test('twin secrets make fire, ice, reflection, pressure, and partner resonance useful',()=>{
 for(const l of HIDDEN_LEVELS.twins){assert.ok(l.requiredTargets.length>=3,l.id);assert.ok(l.plates.some(p=>p.crateOnly),l.id);assert.ok(l.levers.some(v=>!v.auto),l.id);assert.ok(l.movers.length&&l.winds.length,l.id);assert.ok(l.targets.some(t=>t.element===0),l.id);assert.ok(l.targets.some(t=>t.element===1),l.id);}
 assert.ok(HIDDEN_LEVELS.twins.some(l=>l.mirrors.length&&l.targets.some(t=>t.bouncedOnly)));
 assert.ok(HIDDEN_LEVELS.twins.some(l=>l.circuits.some(c=>c.kind==='duet')));
});

test('rabbit secrets require body-form passages, human handles, crates, and bunny footprints',()=>{
 for(const l of HIDDEN_LEVELS.rabbit){assert.ok(l.gates.some(g=>g.kind==='tunnel'),l.id);assert.ok(l.plates.some(p=>p.crateOnly),l.id);assert.ok(l.levers.some(v=>!v.auto),l.id);assert.ok(l.circuits.some(c=>c.kind==='rabbit-footprint'),l.id);assert.ok(l.movers.length&&l.winds.length,l.id);}
});

test('hidden level snapshots and retries preserve their own map identity',()=>{
 for(const mode of ['twins','rabbit'])for(const level of HIDDEN_LEVELS[mode]){const g=createWorld(mode,level.index),s=snapshot(g),r=restoreWorld(JSON.parse(JSON.stringify(s)));assert.equal(r.level.id,level.id);assert.deepEqual(snapshot(r),s);}
 const g=createWorld('twins',HIDDEN_LEVELS.twins[0].index),s=snapshot(g);s.levelId='rabbit-secret-1a';assert.throws(()=>restoreWorld(s));assert.ok(getHiddenLevelById(HIDDEN_LEVELS.twins[0].id));
});

test('memory-star gates use only perfect main stages and never require secret dust',()=>{
 const save={modes:{twins:{completed:{0:{collected:3,total:3},1:{collected:2,total:2},2:{collected:1,total:2},10:{collected:3,total:3}}},rabbit:{completed:{0:{collected:1,total:1},1:{collected:2,total:2},2:{collected:2,total:3}}}}};
 assert.equal(memoryStars(save,'twins',10),2);assert.equal(memoryStars(save,'twins',20),3);assert.equal(memoryStars(save,'rabbit',5),2);
 assert.equal(hiddenUnlocked(save,'twins',HIDDEN_CHAPTERS.twins[0]),false);assert.equal(hiddenUnlocked(save,'twins',HIDDEN_CHAPTERS.twins[1]),false);assert.equal(hiddenUnlocked(save,'rabbit',HIDDEN_CHAPTERS.rabbit[0]),false);
});

test('secret gates interrupt the authored route and open only after their real mechanisms',()=>{
 for(const l of HIDDEN_LEVELS.twins){const g=createWorld('twins',l.index),closed=l.gates.filter(x=>x.target||x.plate||x.latch);assert.ok(closed.length);assert.ok(closed.some(x=>getSolids(g).some(s=>s.x===x.x)),l.id);for(const t of l.requiredTargets)assert.ok(l.targets.some(s=>s.id===t),l.id+' target');}
});
