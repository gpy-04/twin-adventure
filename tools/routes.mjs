import {createWorld,step,jump,skill,switchPartner} from '../world.js';
import {levelsFor,FLOOR} from '../levels.js';
export function runRoute(mode,index){const g=createWorld(mode,index);let frames=0;const log=[];
 const tick=(dir=0,n=1)=>{for(let i=0;i<n;i++){step(g,1/60,{left:dir<0,right:dir>0});frames++;g.events.length=0;if(g.respawn>0)throw Error(`recovery x=${g.players[g.active].x.toFixed(0)} ${log.slice(-5)}`);}};
 const settle=()=>{for(let i=0;i<240&&!g.players[g.active].ground;i++)tick();};
 const walk=(x,opt={})=>{log.push(`walk ${x}`);for(let n=0;n<1500;n++){
  const p=g.players[g.active];if(g.status==='complete'||Math.abs(p.x-x)<5&&p.ground)return;
  const dir=Math.sign(x-p.x),front=p.x+dir*22;
  if(opt.jump&&p.ground)jump(g);
  const hazard=g.level.pools.find(s=>dir>0?front<s.x+s.w&&s.x-front<58&&s.x-front>-22:front>s.x&&front-(s.x+s.w)<58&&front-(s.x+s.w)>-22);
  if(hazard&&(mode==='rabbit'||hazard.type==='toxic'||(hazard.type==='fire'?0:1)!==p.type)&&p.ground)jump(g);
  // Jump onto platforms only when requested; ground route stays readable.
  if(opt.platforms&&p.ground){const obstacle=g.level.platforms.find(s=>s.x-p.x<65&&s.x+s.w>p.x&&s.y<p.y&&p.y-s.y<(p.form==='bunny'?205:135));if(obstacle)jump(g);}
  const before=p.x;tick(dir);if(n>40&&Math.abs(p.x-before)<.01&&p.ground&&!opt.jump&&!opt.platforms)throw Error(`blocked at ${p.x.toFixed(0)} ->${x} ${log.slice(-5)}`);
 }throw Error(`walk timeout ->${x}, ${JSON.stringify(g.players[g.active])}`);};
 const fire=()=>{tick(1);skill(g);tick(0,50);};
 const leap=(x,y)=>{settle();jump(g);tick(0,1);walk(x);const p=g.players[g.active];if(Math.abs(p.y-y)>3)throw Error(`leap missed ${x},${y} got ${p.x},${p.y}`);};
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
  for(const s of g.level.gates.filter(s=>s.target).sort((a,b)=>a.x-b.x)){const t=g.level.targets.find(t=>t.id===s.target);choose(t.element);advance(s.x-65);fire();}
  const pressure=g.level.gates.find(s=>s.plate);if(pressure){choose(0);advance(pressure.x+140);}
  const b=g.level.bridges[0];if(b){choose(0);advance(b.x+b.w+140);}
  if(g.level.requiredKey){choose(1);advance(g.level.items.find(i=>i.type==='key').x);}
  for(let i=0;i<2;i++){choose(i);const d=g.level.doors[i];advance(1125);
   if(d.y<FLOOR){walk(990);leap(1090,540);walk(1145);leap(1225,430);}
   const t=g.level.targets.find(t=>t.id===d.target);
   if(t&&!g.lit.includes(t.id)){if(index===20){walk(t.x-65);fire();}else if(t.y<d.y-75){walk(d.x-85);jump(g);tick(1,8);skill(g);tick(0,55);}else{walk(d.x-100);fire();}}
   walk(d.x);
  }
 }else{
  const heavy=g.level.gates.find(s=>s.plate);if(heavy){const plate=g.level.plates.find(s=>s.id===heavy.plate);walk(plate.x-38);tick(0,3);jump(g);tick(1,34);settle();walk(375);skill(g);tick();}
  const extra=g.level.levers.find(v=>v.id==='extra');if(extra){walk(extra.x);skill(g);tick();}
  const tunnel=g.level.gates.find(s=>s.kind==='tunnel');walk(tunnel.x-45);skill(g);tick();walk(index===1?610:tunnel.x+tunnel.w+45);
  if(index===1){walk(625);if(g.players[0].form==='bunny'){skill(g);tick();}walk(660);jump(g);tick(1,35);settle();if(g.players[0].form==='human'){skill(g);tick();}}
  if(index>=10){walk(700);leap(835,480);walk(938);leap(1095,365);skill(g);tick();if(g.players[0].form==='human'){skill(g);tick();}if(!g.latched.includes('high'))throw Error('high lever failed');walk(1235);settle();}
  else{walk(1210);skill(g);tick();skill(g);tick();if(!g.latched.includes('l0'))throw Error('exit lever failed');}
  walk(1380);
 }
 tick(0,2);if(g.status!=='complete')throw Error('incomplete '+JSON.stringify({players:g.players,lit:g.lit,latched:g.latched}));return {mode,index:index+1,frames,recoveries:g.recoveries};
}
if(process.argv[1]?.endsWith('routes.mjs')){let failed=0;for(const m of ['twins','rabbit'])for(let i=0;i<levelsFor(m).length;i++)try{console.log('PASS',JSON.stringify(runRoute(m,i)));}catch(e){failed++;console.log('FAIL',m,i+1,e.message);}process.exitCode=failed?1:0;}
