import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,step,skill,snapshot,restoreWorld,moverAt,getSolids} from '../world.js';
import {W} from '../levels.js';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,1/60);};
function shotAt(g,t,{element=t.element,bounced=false}={}){g.shots=[{x:t.x-30,y:t.y,vx:650,vy:0,element,bounced,life:1,trail:[]}];tick(g,2);}
test('crystal summit rejects a direct shot but accepts a reflected shot',()=>{
 const g=createWorld('twins',21),t=g.level.targets.find(t=>t.bouncedOnly);g.enemies=[];
 shotAt(g,t);assert.ok(!g.lit.includes(t.id));shotAt(g,t,{bounced:true});assert.ok(g.lit.includes(t.id));
});
test('ordered creek devices cannot be activated backwards',()=>{
 const g=createWorld('twins',7);g.enemies=[];const a=g.level.targets.find(t=>t.requires),first=g.level.targets.find(t=>t.id===a.requires[0]);
 shotAt(g,a);assert.ok(!g.lit.includes(a.id));shotAt(g,first);shotAt(g,a);assert.ok(g.lit.includes(a.id));
});
test('constellation requires both matching partners grounded for its full dwell time',()=>{
 const g=createWorld('twins',25),c=g.level.circuits[0];g.enemies=[];if(g.level.stageShift)g.collected.push(g.level.stageShift.id);
 Object.assign(g.players[0],c.anchors[0]);tick(g,50);assert.ok(!g.latched.includes(c.id));
 Object.assign(g.players[1],c.anchors[1]);tick(g,20);assert.ok(!g.latched.includes(c.id));tick(g,21);assert.ok(g.latched.includes(c.id));
});
test('rabbit footprint rejects human form and accepts grounded bunny form',()=>{
 const g=createWorld('rabbit',5),c=g.level.circuits[0];g.enemies=[];if(g.level.stageShift)g.collected.push(g.level.stageShift.id);Object.assign(g.players[0],{x:c.anchors[0].x,y:c.anchors[0].y});tick(g,40);assert.ok(!g.latched.includes(c.id));skill(g);tick(g,30);assert.ok(g.latched.includes(c.id));
});
test('fire defeats, ice freezes temporarily, and defeated enemies persist in a save',()=>{
 for(const element of [0,1]){const g=createWorld('twins',2),e=g.enemies[0];e.speed=0;shotAt(g,{x:e.x,y:e.y-20,element});if(element===0){assert.ok(e.dead);assert.ok(restoreWorld(snapshot(g)).enemies[0].dead);}else{assert.ok(e.frozen>3.9);const x=e.x;e.speed=30;tick(g,60);assert.equal(e.x,x);tick(g,190);assert.ok(e.frozen===0);assert.notEqual(e.x,x);}}
});
test('stomping defeats a patrol enemy; side contact starts the death reaction',()=>{
 const g=createWorld('twins',2),e=g.enemies[0];e.speed=0;Object.assign(g.players[0],{x:e.x,y:e.y-32,vy:150,ground:false});tick(g);assert.ok(e.dead);assert.ok(g.players[0].vy<0);assert.equal(g.respawn,0);
 const h=createWorld('twins',2),f=h.enemies[0];Object.assign(h.players[0],{x:f.x,y:f.y});tick(h);assert.ok(h.death);assert.ok(h.respawn>0);
});
test('old layouts restart the current level at its authored safe spawn',()=>{
 const g=createWorld('twins',12),s=snapshot(g);s.layoutVersion=1;s.players[0].x=900;const restored=restoreWorld(s);assert.equal(restored.index,12);assert.equal(restored.players[0].x,100);assert.deepEqual(restored.latched,[]);
});
test('chapter objectives require different actions rather than interchangeable seals',()=>{
 assert.ok(createWorld('twins',10).level.movers.length);assert.ok(createWorld('twins',13).level.plates.every(p=>p.crateOnly));
 assert.equal(createWorld('twins',15).level.goal.kind,'bell');assert.equal(createWorld('twins',21).level.goal.kind,'mirror');assert.equal(createWorld('twins',25).level.goal.kind,'duet');
 assert.equal(createWorld('rabbit',5).level.goal.kind,'burrow');assert.equal(createWorld('rabbit',10).level.goal.kind,'lever');
});
test('both elements remain necessary in every twin level after the tutorials',()=>{
 for(let i=5;i<30;i++){const l=createWorld('twins',i).level;for(const element of [0,1])assert.ok(l.targets.some(t=>t.element===element&&l.requiredTargets.includes(t.id)),`level ${i+1}, element ${element}`);}
});
test('ordinary water can be frozen for the partner, and powered lifts wait for their input',()=>{
 const g=createWorld('twins',16),pond=g.level.pools.find(p=>p.type==='water');assert.ok(pond.freezeTarget);const t=g.level.targets.find(t=>t.id===pond.freezeTarget);g.enemies=[];shotAt(g,t);assert.ok(g.lit.includes(t.id));g.players[0].x=pond.x+30;tick(g);assert.equal(g.respawn,0);
 const liftWorld=createWorld('twins',10),m=liftWorld.level.movers[0];assert.equal(moverAt(m,3,liftWorld).y,m.y);liftWorld.lit.push(m.requires[0]);assert.equal(moverAt(m,3,liftWorld).y,m.y);liftWorld.lit.push(m.requires[1]);assert.ok(moverAt(m,3,liftWorld).y<m.y-70);
});

test('utility spells change traversal collision or power a real movement system',()=>{
 for(let i=5;i<30;i++){const g=createWorld('twins',i);for(const t of g.level.targets.filter(t=>t.utility)){
  assert.ok(['wind','lift','stair','bridge'].includes(t.effect),`level ${i+1}: ${t.id} has an in-world purpose`);
  if(t.destination){const p=g.level.platforms.find(p=>p.target===t.id);assert.ok(p);assert.ok(!getSolids(g).includes(p));g.lit.push(t.id);if(p.stageId){assert.ok(!getSolids(g).includes(p),'stage bridge must wait for the star sprout');g.collected.push(p.stageId);}assert.ok(getSolids(g).includes(p));g.lit.pop();if(p.stageId)g.collected.pop();}
 }}
});
test('finish landings provide space for the characters and keep distant ground exits close',()=>{
 for(let i=2;i<30;i++){const l=createWorld('twins',i).level,top=l.trail.at(-1);for(const d of l.doors){assert.ok(d.x>=40&&d.x<=W-40);const s=[...l.platforms,...l.floor].find(s=>Math.abs(s.y-d.y)<1&&d.x-25>=s.x&&d.x+25<=s.x+s.w);assert.ok(s,`level ${i+1} door has 50px landing`);}if(l.finish==='far')assert.ok(Math.abs(l.doors[0].x-top.x)<=350);}
 for(let i=10;i<15;i++){const l=createWorld('rabbit',i).level,d=l.doors[0];assert.ok(l.platforms.some(p=>p.y===d.y&&d.x-25>=p.x&&d.x+25<=p.x+p.w));assert.ok(Math.abs(d.x-l.levers.find(v=>v.id==='high').x)<90);}
});
