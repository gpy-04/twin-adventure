import {createWorld,step,jump,skill,switchPartner,moverAt,getSolids} from '../world.js';
import {levelsFor,FLOOR} from '../levels.js';
export function runRoute(mode,index,{perfect=false}={}){const g=createWorld(mode,index);let frames=0;const log=[];
 const result=()=>({mode,index:index+1,frames,recoveries:g.recoveries,collected:g.collected.filter(id=>g.level.items.find(s=>s.id===id)?.type!=='key').length,total:g.level.items.filter(s=>s.type!=='key').length,missing:g.level.items.filter(s=>!g.collected.includes(s.id)).map(s=>({id:s.id,type:s.type,x:s.x,y:s.y}))});
 const tick=(dir=0,n=1)=>{for(let i=0;i<n;i++){step(g,1/60,{left:dir<0,right:dir>0});frames++;g.events.length=0;if(g.respawn>0)throw Error(`recovery x=${g.players[g.active].x.toFixed(0)} ${log.slice(-5)}`);}};
 const settle=()=>{for(let i=0;i<240&&!g.players[g.active].ground;i++)tick();};
 const walk=(x,opt={})=>{log.push(`walk ${x}`);for(let n=0;n<1500;n++){
  const p=g.players[g.active];if(g.status==='complete'||Math.abs(p.x-x)<5&&p.ground)return;
  const dir=Math.sign(x-p.x),front=p.x+dir*22;
  if(opt.jump&&p.ground)jump(g);
  const enemy=g.enemies.find(e=>!e.dead&&!e.frozen&&Math.abs(p.y-e.y)<75&&(e.x-p.x)*dir>0&&(e.x-p.x)*dir<140);if(enemy&&p.ground){if(mode==='twins'&&!enemy.flying){tick(dir);skill(g);tick(0,20);}else jump(g);}
  const hazard=g.level.pools.find(s=>dir>0?front<s.x+s.w&&s.x-front<58&&s.x-front>-22:front>s.x&&front-(s.x+s.w)<58&&front-(s.x+s.w)>-22);
  if(hazard&&!(hazard.freezeTarget&&g.lit.includes(hazard.freezeTarget))&&(mode==='rabbit'||hazard.type==='toxic'||(hazard.type==='fire'?0:1)!==p.type)&&p.ground)jump(g);
  // Jump onto platforms only when requested; ground route stays readable.
  if(opt.platforms&&p.ground){const obstacle=g.level.platforms.find(s=>s.x-p.x<65&&s.x+s.w>p.x&&s.y<p.y&&p.y-s.y<(p.form==='bunny'?205:135));if(obstacle)jump(g);}
  const before=p.x;tick(dir);if(n>40&&Math.abs(p.x-before)<.01&&p.ground&&!opt.jump&&!opt.platforms)throw Error(`blocked at ${p.x.toFixed(0)},${p.y} ->${x} form=${p.form} latched=${g.latched} ${log.slice(-5)}`);
 }throw Error(`walk timeout ->${x}, ${JSON.stringify(g.players[g.active])}`);};
 const fire=(dir=1)=>{tick(dir);skill(g);tick(0,50);};
 const leap=(x,y)=>{settle();const p=g.players[g.active],dir=Math.sign(x-p.x),delay=p.form==='bunny'&&Math.abs(x-p.x)<140?11:p.form!=='bunny'&&p.y-y>150?20:1;if(p.form!=='bunny'&&p.y<FLOOR&&Math.abs(x-p.x)>200){const support=getSolids(g).find(s=>Math.abs(s.y-p.y)<1&&p.x+15>s.x&&p.x-15<s.x+s.w);if(support)walk(dir>0?support.x+support.w-12:support.x+12);}jump(g);tick(0,delay);walk(x);if(Math.abs(p.y-y)>3)throw Error(`leap missed ${x},${y} got ${p.x},${p.y}, form=${p.form}, latched=${g.latched}`);};
 const approach=first=>{const side=g.level.trail[1]?.x<first.x?1:-1;for(const dir of [side,-side])for(const gap of [115,145,175,205]){const x=first.x+dir*gap;if(!g.level.pools.some(s=>x>s.x-25&&x<s.x+s.w+25))return x;}throw Error('no safe launch');};
 const descend=()=>{const p=g.players[g.active];const tunnel=g.level.gates.find(s=>s.kind==='tunnel');const columns=Array.from({length:69},(_,i)=>30+i*20).filter(x=>(!tunnel||x>tunnel.x+tunnel.w+30)&&!g.enemies.some(e=>!e.dead&&x>e.min-45&&x<e.max+45)&&!g.level.platforms.some(s=>x>s.x-20&&x<s.x+s.w+20)&&!g.level.pools.some(s=>x>s.x-35&&x<s.x+s.w+35)&&!g.level.gates.some(s=>!s.target&&!g.latched.includes(s.latch)&&s.kind!=='tunnel'&&x>s.x-40));columns.sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x));for(const x of columns){walk(x);settle();if(p.y===FLOOR)return;}throw Error('cannot descend');};
 const choose=i=>{settle();if(g.active!==i){if(!switchPartner(g))throw Error('switch failed');tick();}};
 const passed=new Set();
 function advance(x){const p=g.players[g.active];const obstacles=g.level.gates.filter(s=>s.kind!=='tunnel'&&s.x>p.x&&s.x<x).sort((a,b)=>a.x-b.x);
  for(const s of obstacles){if(s.target&&!g.lit.includes(s.target)){
    const t=g.level.targets.find(t=>t.id===s.target);choose(t.element);walk(s.x-70);fire();if(!g.lit.includes(s.target))throw Error('target not lit '+s.target);if(g.active!==p.type)choose(p.type);
   }
   if(s.plate&&!passed.has(s.plate)){
    const plate=g.level.plates.find(p=>p.id===s.plate);if(plate.heavy){walk(plate.x-38);tick(0,2);if(!g.plateDown.includes(plate.id))throw Error('box not on plate');jump(g);tick(1,35);settle();walk(s.x+90);skill(g);tick(0,2);passed.add(s.plate);}
    else{const original=g.active;walk(plate.x);choose(1-original);passed.add(s.plate);advance(s.x+125);choose(original);}
   }
  }
  const bridge=g.level.bridges.find(b=>!g.latched.includes(b.latch)&&b.x>g.players[g.active].x&&b.x<x);
  if(bridge){const plate=g.level.plates.find(p=>p.id===bridge.plate),original=g.active;walk(plate.x);choose(1-original);walk(bridge.x+bridge.w+130);choose(original);}
  walk(x);
 }
 if(mode==='twins'){
  if(perfect&&index<2){const stones=g.level.platforms.map(s=>({x:s.x+s.w/2,y:s.y}));for(let i=0;i<2;i++){choose(i);advance(stones[0].x-100);for(const point of stones)leap(point.x,point.y);descend();}}
  for(const s of g.level.gates.filter(s=>s.target).sort((a,b)=>a.x-b.x)){const t=g.level.targets.find(t=>t.id===s.target);choose(t.element);advance(s.x-65);fire();}
  const pressure=g.level.gates.find(s=>s.plate);if(pressure){choose(0);advance(pressure.x+140);}
  const b=g.level.bridges[0];if(b){choose(0);advance(b.x+b.w+140);}
  const groundKey=g.level.items.find(i=>i.type==='key'&&i.id!==g.level.routeKey);if(groundKey){choose(1);advance(groundKey.x);}
  for(const t of g.level.targets.filter(t=>t.utility)){
   choose(t.element);
   if(t.sourcePerch!==undefined){const first=g.level.trail[0];advance(approach(first));for(const point of g.level.trail.slice(0,t.sourcePerch+1))leap(point.x,point.y);}
   else walk(t.x-65);
   fire();if(!g.lit.includes(t.id))throw Error('utility not lit '+t.id);
  }
  for(let i=0;i<2;i++){choose(i);const d=g.level.doors[i];const first=g.level.trail?.[0];advance(first?approach(first):1125);
   if(g.level.trail){for(const point of g.level.trail){if(point.mover){const m=g.level.movers.find(s=>s.id===point.mover);for(let n=0;n<480&&moverAt(m,g.time).y<m.y-35;n++)tick();jump(g);tick(0,1);walk(point.x);if(g.players[g.active].ride!==m.id)throw Error('missed lift');for(let n=0;n<480&&g.players[g.active].y>m.y-m.range+5;n++)tick();}else leap(point.x,point.y);}}
   else if(d.y<FLOOR){walk(990);leap(1090,540);walk(1145);leap(1225,430);}
   const goal=g.level.goal,top=g.level.trail?.at(-1);
   if(goal?.kind==='lever'){skill(g);tick();}
   if(['bell','mirror'].includes(goal?.kind)&&goal.element===i){walk(top.x-25);fire();if(!g.lit.includes(goal.id))throw Error('summit target failed '+goal.id);}
   if(goal?.kind==='duet'){walk(top.x+(i?32:-32));tick(0,45);}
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
  const tunnel=g.level.gates.find(s=>s.kind==='tunnel');walk(tunnel.x-45);skill(g);tick();walk(index===1?610:tunnel.x+tunnel.w+45);
  if(index===1){walk(625);if(g.players[0].form==='bunny'){skill(g);tick();}walk(660);jump(g);tick(1,35);settle();if(g.players[0].form==='human'){skill(g);tick();}}
  if(perfect&&index===0){const stones=g.level.platforms.map(s=>({x:s.x+s.w/2,y:s.y}));walk(stones[0].x-125);for(const point of stones)leap(point.x,point.y);descend();}
  if(g.level.trail){if(g.players[0].form!=='bunny'){skill(g);tick();}const first=g.level.trail[0];walk(first.x+(g.level.trail[1]?.x<first.x?125:-125));for(const point of g.level.trail)leap(point.x,point.y);
   if(g.level.goal?.kind==='burrow')tick(0,35);
   if(index>=10){if(g.players[0].form==='bunny'){skill(g);tick();}skill(g);tick();if(!g.latched.includes('high'))throw Error('high lever failed');if(g.level.finish==='high'){walk(g.level.doors[0].x);tick(0,2);if(g.status!=='complete')throw Error('summit exit failed');return result();}}
   descend();if(g.players[0].form==='human'){skill(g);tick();}walk(g.level.levers.find(v=>v.id==='l0')?.x??Math.min(1210,g.level.doors[0].x-70));if(g.players[0].form==='bunny'){skill(g);tick();}if(index<10){const lever=g.level.levers.find(v=>v.id==='l0');if(lever&&Math.abs(g.players[0].y-lever.y)>3){walk(lever.x+40);settle();walk(lever.x);}if(g.players[0].form==='bunny'){skill(g);tick();}skill(g);tick();if(!g.latched.includes('l0'))throw Error('exit lever failed');}
  }
  else if(index>=10){walk(700);leap(835,480);walk(938);leap(1095,365);skill(g);tick();if(g.players[0].form==='human'){skill(g);tick();}if(!g.latched.includes('high'))throw Error('high lever failed');walk(1235);settle();}
  else{walk(1210);skill(g);tick();skill(g);tick();if(!g.latched.includes('l0'))throw Error('exit lever failed');}
  walk(g.level.doors[0].x);
 }
 tick(0,2);if(g.status!=='complete')throw Error('incomplete '+JSON.stringify({players:g.players,lit:g.lit,latched:g.latched}));return result();
}
if(process.argv[1]?.endsWith('routes.mjs')){let failed=0;for(const m of ['twins','rabbit'])for(let i=0;i<levelsFor(m).length;i++)try{console.log('PASS',JSON.stringify(runRoute(m,i)));}catch(e){failed++;console.log('FAIL',m,i+1,e.message);}process.exitCode=failed?1:0;}
