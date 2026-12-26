import {createWorld,step,jump,skill,switchPartner,moverAt,getSolids,gateOpen} from '../world.js';
import {levelsFor,FLOOR,W} from '../levels.js';
export function runRoute(mode,index){const g=createWorld(mode,index);let frames=0;const log=[];
 const result=()=>({mode,index:index+1,frames,recoveries:g.recoveries,collected:g.collected.filter(id=>g.level.items.find(s=>s.id===id)?.type!=='key').length,total:g.level.items.filter(s=>s.type!=='key').length,missing:g.level.items.filter(s=>!g.collected.includes(s.id)).map(s=>({id:s.id,type:s.type,x:s.x,y:s.y}))});
 const tick=(dir=0,n=1)=>{for(let i=0;i<n;i++){step(g,1/60,{left:dir<0,right:dir>0});frames++;const event=g.events.find(e=>e.kind==='recover');if(g.respawn>0)throw Error(`recovery ${JSON.stringify(event)} x=${g.players[g.active].x.toFixed(0)} y=${g.players[g.active].y} active=${g.active} type=${g.players[g.active].type} pools=${JSON.stringify(g.level.pools.map(p=>({x:p.x,w:p.w,freeze:p.freezeTarget,lit:g.lit.includes(p.freezeTarget)})))} lit=${JSON.stringify(g.lit)} ${log.slice(-6)}`);g.events.length=0;}};
 const settle=()=>{for(let i=0;i<240&&!g.players[g.active].ground;i++)tick();};
 const walk=(x,opt={})=>{if(g.level.hiddenId&&opt.viaTrail!==false&&x-g.players[g.active].x>260){const p=g.players[g.active],trail=g.level.trail||[];let start=0;for(let i=1;i<trail.length;i++)if(Math.abs(trail[i].x-p.x)<Math.abs(trail[start].x-p.x))start=i;for(let i=start+1;i<trail.length&&trail[i].x<x-110;i++)if(trail[i].x>g.players[g.active].x+38)leap(trail[i].x,trail[i].y);}log.push(`walk ${x}`);for(let n=0;n<1500;n++){
  const p=g.players[g.active];if(g.status==='complete'||Math.abs(p.x-x)<8&&p.ground)return;
  const dir=Math.sign(x-p.x),front=p.x+dir*22;
  if(opt.jump&&p.ground)jump(g);
  const enemy=g.enemies.find(e=>!e.dead&&Math.abs(p.y-e.y)<75&&(e.x-p.x)*dir>0&&(e.x-p.x)*dir<140);if(enemy&&p.ground){if(mode==='twins'&&!enemy.flying){skill(g);tick(0,16);}else jump(g);}
  const hazard=g.level.pools.find(s=>{const gap=dir>0?s.x-front:front-(s.x+s.w),reach=p.form==='bunny'?247:199,trigger=Math.max(8,reach-s.w-45);return dir>0?front<s.x+s.w&&gap>=0&&gap<trigger:front>s.x&&gap>=0&&gap<trigger;});
  if(hazard&&!(hazard.freezeTarget&&g.lit.includes(hazard.freezeTarget))&&(mode==='rabbit'||hazard.type==='toxic'||(hazard.type==='fire'?0:1)!==p.type)&&p.ground)jump(g);
  // Jump onto platforms only when requested; ground route stays readable.
  if(opt.platforms&&p.ground){const obstacle=g.level.platforms.find(s=>s.x-p.x<65&&s.x+s.w>p.x&&s.y<p.y&&p.y-s.y<(p.form==='bunny'?205:135));if(obstacle)jump(g);}
  const before=p.x;tick(dir);if(n>40&&Math.abs(p.x-before)<.01&&Math.abs(p.x-x)>=8&&p.ground&&!opt.jump&&!opt.platforms)throw Error(`blocked at ${p.x.toFixed(3)},${p.y.toFixed(3)} ->${x} form=${p.form} latched=${JSON.stringify(g.latched)} active=${g.active} plates=${JSON.stringify(g.plateDown)} gates=${JSON.stringify(g.level.gates.map(s=>({x:s.x,open:gateOpen(g,s),plate:s.plate,target:s.target})).filter(s=>!s.open))} solids=${JSON.stringify(getSolids(g).filter(s=>p.x+15>s.x-1&&p.x-15<s.x+s.w+1&&p.y>s.y-70&&p.y<s.y+s.h+5))} players=${JSON.stringify(g.players.map(p=>[p.x,p.y]))} ${log.slice(-5)}`);
 }throw Error(`walk timeout ->${x}, ${JSON.stringify(g.players[g.active])}`);};
 const fire=(dir=1)=>{tick(dir);skill(g);tick(0,50);};
 const shootFloorTarget=(target)=>{choose(target.element);const dir=Math.sign(target.x-g.players[g.active].x)||1;let aimX=target.x-dir*65;if(g.level.hiddenId&&!g.level.floor.some(s=>aimX>=s.x+40&&aimX<=s.x+s.w-40)){const choices=g.level.floor.map(s=>dir>0?Math.min(s.x+s.w-55,target.x-36):Math.max(s.x+55,target.x+36)).filter(x=>g.level.floor.some(s=>x>=s.x+40&&x<=s.x+s.w-40)).filter(x=>dir>0?x<target.x:x>target.x).filter(x=>Math.abs(target.x-x)<800);choices.sort((a,b)=>Math.abs(target.x-a)-Math.abs(target.x-b));if(choices.length)aimX=choices[0];}if(g.level.hiddenId)walk(aimX);if(g.players[g.active].y<FLOOR-5)descend();walk(aimX);fire(dir);};
 const leap=(x,y)=>{settle();const p=g.players[g.active],dir=Math.sign(x-p.x),delay=p.form==='bunny'&&Math.abs(x-p.x)<140?11:p.form!=='bunny'&&p.y-y>150?20:1;if(p.form!=='bunny'&&p.y<FLOOR&&Math.abs(x-p.x)>200){const support=getSolids(g).find(s=>Math.abs(s.y-p.y)<1&&p.x+15>s.x&&p.x-15<s.x+s.w);if(support)walk(dir>0?support.x+support.w-12:support.x+12,{viaTrail:false});}jump(g);tick(0,delay);walk(x,{viaTrail:false});const landed=getSolids(g).some(s=>p.ground&&Math.abs(p.y-s.y)<1&&p.x+15>s.x&&p.x-15<s.x+s.w);if(Math.abs(p.y-y)>3&&!landed)throw Error(`leap missed ${x},${y} got ${p.x},${p.y}, form=${p.form}, latched=${g.latched}`);};
 const approach=first=>{const side=g.level.trail[1]?.x<first.x?1:-1;for(const dir of [side,-side])for(const gap of [115,145,175,205]){const x=first.x+dir*gap;if(!g.level.pools.some(s=>x>s.x-25&&x<s.x+s.w+25))return x;}throw Error('no safe launch');};
 const descend=()=>{const p=g.players[g.active];if(p.y>=FLOOR-1)return;const tunnel=g.level.gates.find(s=>s.kind==='tunnel');const columns=Array.from({length:Math.ceil(W/20)},(_,i)=>30+i*20).filter(x=>(!g.level.hiddenId||g.level.floor.some(s=>s.y>=FLOOR-1&&x>s.x+45&&x<s.x+s.w-45))&&(!tunnel||x>tunnel.x+tunnel.w+30)&&!g.enemies.some(e=>!e.dead&&x>e.min-45&&x<e.max+45)&&!g.crates.some(c=>Math.abs(x-c.x)<c.w/2+30)&&!g.level.platforms.some(s=>x>s.x-20&&x<s.x+s.w+20)&&!g.level.pools.some(s=>x>s.x-35&&x<s.x+s.w+35)&&!g.level.gates.some(s=>!s.target&&!g.latched.includes(s.latch)&&s.kind!=='tunnel'&&x>s.x-40));columns.sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x));for(const x of columns){try{walk(x);settle();if(p.y>=FLOOR-1)return;}catch(e){if(p.y>=FLOOR-1)return;if(!String(e.message).startsWith('blocked at'))throw e;}}throw Error(`cannot descend from ${p.x},${p.y}; crates=${JSON.stringify(g.crates)} nearest=${columns.slice(0,8)} gates=${JSON.stringify(g.level.gates)} `);};
 const choose=i=>{settle();if(g.active!==i){if(!switchPartner(g))throw Error('switch failed');tick();}};
 const passed=new Set();
 function advance(x){const p=g.players[g.active];const obstacles=g.level.gates.filter(s=>s.kind!=='tunnel'&&s.x>p.x&&s.x<x).sort((a,b)=>a.x-b.x);
  for(const s of obstacles){if(s.target&&!g.lit.includes(s.target)){
    const t=g.level.targets.find(t=>t.id===s.target);choose(t.element);walk(s.x-70);fire();if(!g.lit.includes(s.target))throw Error('target not lit '+s.target);if(g.active!==p.type)choose(p.type);
   }
   if(s.plate&&!passed.has(s.plate)){
    const plate=g.level.plates.find(p=>p.id===s.plate),holder=g.active,lever=g.level.levers.find(v=>v.id===s.latch);if(plate.heavy||plate.crateOnly){walk(plate.x-38);tick(0,2);if(!g.plateDown.includes(plate.id))throw Error('box not on plate');jump(g);tick(1,35);settle();walk(lever?.x??s.x+110);if(lever&&!lever.auto)skill(g);tick(0,2);if(!g.latched.includes(s.latch)&&!gateOpen(g,s))throw Error('heavy gate did not latch '+s.latch);passed.add(s.plate);}
    else{walk(plate.x);choose(1-holder);const far=Math.max(s.x+s.w+48,lever?.x??s.x+140);walk(far);if(lever&&!lever.auto&&!g.latched.includes(lever.id))skill(g);tick(0,2);if(lever&&!g.latched.includes(lever.id)&&!gateOpen(g,s))throw Error('pressure gate did not latch '+s.latch);passed.add(s.plate);}
   }
  }
  const bridge=g.level.bridges.find(b=>!g.latched.includes(b.latch)&&b.x>g.players[g.active].x&&b.x<x);
  if(bridge){const plate=g.level.plates.find(p=>p.id===bridge.plate),holder=g.active,lever=g.level.levers.find(v=>v.id===bridge.latch);walk(plate.x);choose(1-holder);walk(Math.max(bridge.x+bridge.w+48,lever?.x??bridge.x+bridge.w+130));if(lever&&!lever.auto&&!g.latched.includes(lever.id))skill(g);tick(0,2);}
  walk(x);
 }
 if(mode==='twins'){
  const poolTargets=g.level.pools.filter(p=>p.freezeTarget).map(p=>g.level.targets.find(t=>t.id===p.freezeTarget)).filter(t=>t&&!Number.isInteger(t.sourcePerch)).map(t=>({kind:'pool',x:t.x,s:t}));
  const barriers=[...g.level.gates.filter(s=>s.target||s.plate).map(s=>({kind:'gate',x:s.x,s})),...g.level.bridges.map(s=>({kind:'bridge',x:s.x,s})),...poolTargets].sort((a,b)=>a.x-b.x);
  for(const barrier of barriers){const s=barrier.s;if(barrier.kind==='gate'&&s.target){const t=g.level.targets.find(t=>t.id===s.target);shootFloorTarget(t);if(!g.lit.includes(s.target))throw Error('target not lit '+s.target);}else if(barrier.kind==='pool'){if(!g.lit.includes(s.id))shootFloorTarget(s);if(!g.lit.includes(s.id))throw Error('pond did not freeze '+s.id);}else{choose(0);advance(s.x+(s.w||0)+140);}}
  for(const pool of g.level.pools.filter(p=>p.freezeTarget&&!g.lit.includes(p.freezeTarget))){const t=g.level.targets.find(t=>t.id===pool.freezeTarget);if(t&&!Number.isInteger(t.sourcePerch)){shootFloorTarget(t);if(!g.lit.includes(t.id))throw Error('pond did not freeze '+t.id);}}
  const groundKey=g.level.items.find(i=>i.type==='key'&&i.id!==g.level.routeKey);if(groundKey){choose(1);advance(groundKey.x);}
  for(const t of g.level.targets.filter(t=>t.utility)){
   choose(t.element);
   if(t.sourcePerch!==undefined){const first=g.level.trail[0];advance(approach(first));for(const point of g.level.trail.slice(0,t.sourcePerch+1))leap(point.x,point.y);}
   else walk(t.x-65);
   fire();if(!g.lit.includes(t.id))throw Error('utility not lit '+t.id);
  }
  for(let i=0;i<2;i++){choose(i);const d=g.level.doors[i];const first=g.level.trail?.[0];advance(first?approach(first):1125);
   if(g.level.trail){for(let j=0;j<g.level.trail.length;j++){const point=g.level.trail[j];if(point.mover){const m=g.level.movers.find(s=>s.id===point.mover),prev=g.level.trail[j-1],support=getSolids(g).find(s=>s.trail&&Math.abs(s.y-g.players[g.active].y)<1&&g.players[g.active].x+15>s.x&&g.players[g.active].x-15<s.x+s.w),dir=Math.sign(point.x-prev.x),p=g.players[g.active];for(let n=0;n<480&&moverAt(m,g.time,g).y>p.y+8;n++)tick();if(support)walk(dir>0?Math.min(support.x+support.w-12,m.x-22):Math.max(support.x+12,m.x+m.w+22),{viaTrail:false});jump(g);tick(0,1);walk(point.x,{viaTrail:false});if(g.players[g.active].ride!==m.id)throw Error(`missed lift x=${g.players[g.active].x} y=${g.players[g.active].y} ride=${g.players[g.active].ride} platformY=${moverAt(m,g.time,g).y} previous=${JSON.stringify(prev)}`);}else leap(point.x,point.y);}}
   else if(d.y<FLOOR){walk(990);leap(1090,540);walk(1145);leap(1225,430);}
   const goal=g.level.goal,top=g.level.trail?.at(-1);
   if(goal?.kind==='lever'){skill(g);tick();}
   if(['bell','mirror'].includes(goal?.kind)&&goal.element===i){walk(top.x-25);fire();if(!g.lit.includes(goal.id))throw Error('summit target failed '+goal.id);}
   if(goal?.kind==='duet'){const circuit=g.level.circuits.find(c=>c.id===goal.id);walk(circuit.anchors[i].x);tick(0,45);}
  }
  for(let i=0;i<2;i++){if(g.status==='complete')break;choose(i);const d=g.level.doors[i];
   if(d.y===FLOOR&&g.level.trail)descend();
   const t=g.level.targets.find(t=>t.id===d.target);
   if(t&&!g.lit.includes(t.id)){if(index===20){walk(t.x-65);fire();}else if(t.y<d.y-75){walk(d.x-85);jump(g);tick(1,8);skill(g);tick(0,55);}else{const dir=d.x<g.players[g.active].x?-1:1;walk(d.x-dir*25);fire(dir);}}
   walk(d.x);
  }
 }else{
  const heavy=g.level.gates.find(s=>s.plate);if(heavy){const plate=g.level.plates.find(s=>s.id===heavy.plate);walk(plate.x-38);tick(0,3);jump(g);tick(1,34);settle();walk(375);skill(g);tick();}
  const extra=g.level.levers.find(v=>v.id==='extra');if(extra){walk(extra.x);skill(g);tick();}
  const tunnel=g.level.gates.find(s=>s.kind==='tunnel');walk(tunnel.x-45);skill(g);tick();walk(tunnel.x+tunnel.w+45);
  if(index===1){if(g.players[0].form==='bunny'){skill(g);tick();}}
  if(g.level.trail){const first=g.level.trail[0],approachX=first.x+(g.level.trail[1]?.x<first.x?125:-125);if(g.players[0].form!=='bunny'&&g.crates.length&&index===1)walk(approachX);if(g.players[0].form!=='bunny'){skill(g);tick();}if(g.players[0].x!==approachX)walk(approachX);for(const point of g.level.trail)leap(point.x,point.y);
   if(g.level.goal?.kind==='burrow'){const anchor=g.level.circuits.find(c=>c.id===g.level.goal.id)?.anchors[0];if(anchor){walk(anchor.x);settle();tick(0,45);if(!g.latched.includes(g.level.goal.id))throw Error('rabbit perch failed '+JSON.stringify({player:g.players[0],anchor,charge:g.charges[g.level.goal.id],circuit:g.level.circuits.find(c=>c.id===g.level.goal.id)}));}}
   if(index>=10){if(g.players[0].form==='bunny'){skill(g);tick();}const summit=g.level.levers.find(v=>v.id==='high');walk(summit.x);skill(g);tick();if(!g.latched.includes('high'))throw Error('high lever failed '+JSON.stringify({player:g.players[0],lever:summit,latched:g.latched,form:g.players[0].form}));if(g.level.finish==='high'){walk(g.level.doors[0].x);tick(0,2);if(g.status!=='complete')throw Error('summit exit failed '+JSON.stringify({players:g.players,collected:g.collected,items:g.level.items,requiredItems:g.level.requiredItems,requiredTargets:g.level.requiredTargets,requiredLatches:g.level.requiredLatches,lit:g.lit,latched:g.latched}));return result();}}
   descend();if(g.players[0].form==='human'){skill(g);tick();}walk(g.level.levers.find(v=>v.id==='l0')?.x??Math.min(1210,g.level.doors[0].x-70));if(g.players[0].form==='bunny'){skill(g);tick();}if(index<10){const lever=g.level.levers.find(v=>v.id==='l0');if(lever&&Math.abs(g.players[0].y-lever.y)>3){walk(lever.x+40);settle();walk(lever.x);}if(g.players[0].form==='bunny'){skill(g);tick();}skill(g);tick();if(!g.latched.includes('l0'))throw Error('exit lever failed');}
  }
  else if(index>=10){walk(700);leap(835,480);walk(938);leap(1095,365);skill(g);tick();if(g.players[0].form==='human'){skill(g);tick();}if(!g.latched.includes('high'))throw Error('high lever failed');walk(1235);settle();}
  else{walk(1210);skill(g);tick();skill(g);tick();if(!g.latched.includes('l0'))throw Error('exit lever failed');}
  walk(g.level.doors[0].x);
 }
 tick(0,2);if(g.status!=='complete')throw Error('incomplete '+JSON.stringify({players:g.players,lit:g.lit,latched:g.latched,collected:g.collected,requiredItems:g.level.requiredItems,requiredKey:g.level.requiredKey,requiredTargets:g.level.requiredTargets,requiredLatches:g.level.requiredLatches,missing:g.level.items.filter(s=>s.type==='key'&&!g.collected.includes(s.id)).map(s=>s.id)}));return result();
}
if(process.argv[1]?.endsWith('routes.mjs')){let failed=0;for(const m of ['twins','rabbit'])for(let i=0;i<levelsFor(m).length;i++)try{console.log('PASS',JSON.stringify(runRoute(m,i)));}catch(e){failed++;console.log('FAIL',m,i+1,e.message);}process.exitCode=failed?1:0;}
