import {W,H,FLOOR,levelsFor} from './levels.js?v=20261226-1';
import {getHiddenLevelById,getHiddenLevelByIndex} from './secret-levels.js?v=20261226-1';
export const HUMAN=66,RABBIT=30,HALF=15;
const clone=x=>JSON.parse(JSON.stringify(x));
export const heightOf=p=>p.form==='bunny'?RABBIT:HUMAN;
const overlap=(a,b)=>a.x+a.w>b.x&&a.x<b.x+b.w&&a.y+a.h>b.y&&a.y<b.y+b.h;
const rectOf=p=>({x:p.x-HALF,y:p.y-heightOf(p),w:HALF*2,h:heightOf(p)});
export function createWorld(mode='twins',index=0,overrideLevel=null){
 const l=overrideLevel||getHiddenLevelByIndex(mode,index)||levelsFor(mode)[index];if(!l||l.mode!==mode||l.index!==index)throw Error('关卡不存在');
 const g={mode,index,level:l,players:l.spawns.map(p=>({...p,vx:0,vy:0,ground:true,coyote:.1,face:1,form:'human',cooldown:0,cast:0,squash:0,ride:null})),active:0,crates:clone(l.crates).map(c=>({...c,vy:0})),lit:[],latched:[],collected:[],plateDown:[],shots:[],events:[],time:0,status:'playing',respawn:0,jumpBuffer:0,recoveries:0,dirty:false};
 g.death=null;g.charges={};g.enemies=clone(l.enemies||[]).map(e=>({...e,dir:-1,frozen:0,dead:false}));g.safe=snapshot(g);return g;
}
export function snapshot(g){return {layoutVersion:g.level.layoutVersion,levelId:g.level.hiddenId?g.level.id:null,mode:g.mode,index:g.index,enemies:g.enemies.filter(e=>e.dead).map(e=>e.id),players:g.players.map(p=>({x:p.x,y:p.y,type:p.type,face:p.face,form:p.form,vx:0,vy:0,ground:true,coyote:.1,cooldown:0,cast:0,squash:0,ride:null})),active:g.active,crates:clone(g.crates),lit:[...g.lit],latched:[...g.latched],collected:[...g.collected],time:g.time,recoveries:g.recoveries};}
export function restoreWorld(data){
 if(!data||!['twins','rabbit'].includes(data.mode)||!Number.isInteger(data.index))throw Error('存档格式错误');
 const hidden=data.levelId?getHiddenLevelById(data.levelId):getHiddenLevelByIndex(data.mode,data.index);
 if(data.levelId&&(!hidden||hidden.mode!==data.mode||hidden.index!==data.index))throw Error('隐藏关存档无效');
 const g=createWorld(data.mode,data.index,hidden);
 // A changed map restarts only the in-progress level; completed chapters remain in the UI save.
 if((data.layoutVersion||1)!==g.level.layoutVersion)return g;
 if(!Array.isArray(data.players)||data.players.length!==g.players.length)throw Error('存档角色错误');
 for(const [i,p] of data.players.entries()){if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>W||p.y<50||p.y>H||p.type!==g.players[i].type||![-1,1].includes(p.face)||!(data.mode==='rabbit'?['human','bunny']:['human']).includes(p.form))throw Error('存档位置错误');}
 if(!Number.isInteger(data.active)||data.active<0||data.active>=g.players.length)throw Error('存档角色错误');
 if(!Array.isArray(data.crates)||data.crates.length!==g.crates.length)throw Error('存档机关错误');
 for(const [i,c] of data.crates.entries())if(!c||c.id!==g.crates[i].id||!Number.isFinite(c.x)||!Number.isFinite(c.y)||c.x<0||c.x>W||c.y<0||c.y>H)throw Error('存档箱子错误');
 for(const k of ['lit','latched','collected'])if(!Array.isArray(data[k])||data[k].some(id=>typeof id!=='string'))throw Error('存档机关错误');
 for(const e of g.enemies)e.dead=Array.isArray(data.enemies)&&data.enemies.includes(e.id);
 // Restore only authored dimensions and stable physics, never arbitrary imported fields.
 Object.assign(g,{players:g.players.map((p,i)=>({...p,x:data.players[i].x,y:data.players[i].y,face:data.players[i].face,form:data.players[i].form})),active:data.active,crates:g.crates.map((c,i)=>({...c,x:data.crates[i].x,y:data.crates[i].y})),lit:[...new Set(data.lit)].filter(id=>g.level.targets.some(t=>t.id===id)),latched:[...new Set(data.latched)].filter(id=>g.level.levers.some(t=>t.id===id)||g.level.circuits?.some(t=>t.id===id)),collected:[...new Set(data.collected)].filter(id=>g.level.items.some(t=>t.id===id)),time:Number.isFinite(data.time)?Math.max(0,data.time):0,recoveries:Math.max(0,data.recoveries|0)});g.safe=snapshot(g);return g;
}
export const emit=(g,type,data={})=>g.events.push({kind:type,...data});
export function switchPartner(g){if(g.status!=='playing'||g.respawn>0||g.mode!=='twins')return false;const p=g.players[g.active];if(!p.ground){emit(g,'notice',{text:'先站稳，再换伙伴。'});return false;}p.vx=0;g.active=1-g.active;g.jumpBuffer=0;g.dirty=true;emit(g,'switch',{x:g.players[g.active].x,y:g.players[g.active].y});return true;}
export function jump(g){if(g.status==='playing'&&!g.respawn)g.jumpBuffer=.14;}
export function gateOpen(g,gate){return (gate.target&&g.lit.includes(gate.target))||(gate.latch&&g.latched.includes(gate.latch))||(gate.plate&&g.plateDown.includes(gate.plate));}
export function powered(g,device){return (!device.target||g.lit.includes(device.target))&&(!device.requires||device.requires.every(id=>g.lit.includes(id)));}
export function moverAt(m,time,g=null){const f=g&&!powered(g,m)?0:(1-Math.cos(time*m.speed))*0.5;return {...m,x:m.x+(m.axis==='x'?f*m.range:0),y:m.y-(m.axis==='y'?f*m.range:0)};}
export function getSolids(g){const l=g.level;return [...l.floor,...l.platforms.filter(s=>(!s.target||g.lit.includes(s.target))&&(!s.stageId||g.collected.includes(s.stageId))),...l.gates.filter(s=>!gateOpen(g,s)),...l.bridges.filter(s=>gateOpen(g,s)),...l.movers.map(m=>moverAt(m,g.time,g))];}
export function skill(g){if(g.status!=='playing'||g.respawn>0)return false;const p=g.players[g.active];
 const lever=g.level.levers.find(v=>!v.auto&&!g.latched.includes(v.id)&&p.form==='human'&&p.ground&&Math.abs(p.x-v.x)<48&&Math.abs(p.y-v.y)<8);
 if(lever){g.latched.push(lever.id);g.dirty=true;emit(g,'lever',{x:lever.x,y:lever.y-35});return true;}
 if(g.mode==='rabbit'){
  if(!p.ground){emit(g,'notice',{text:'落到地面，再变身。'});return false;}
  const next=p.form==='bunny'?'human':'bunny';const r={x:p.x-HALF,y:p.y-(next==='human'?HUMAN:RABBIT),w:HALF*2,h:next==='human'?HUMAN:RABBIT};
  if(next==='human'&&[...getSolids(g),...g.crates.map(c=>({x:c.x-c.w/2,y:c.y-c.h,w:c.w,h:c.h}))].some(s=>overlap(r,{...s,y:s.y+.5,h:s.h-.5}))){emit(g,'notice',{text:'这里有点挤，出去再变回来。'});return false;}
  p.form=next;p.squash=.15;g.dirty=true;emit(g,'transform',{x:p.x,y:p.y-25});return true;
 }
 if(p.cooldown>0)return false;p.cooldown=.4;p.cast=.22;g.dirty=true;
 const shot={x:p.x+p.face*23,y:p.y-38,vx:p.face*650,vy:0,element:p.type,life:2.2,trail:[],bounced:false};g.shots.push(shot);emit(g,'cast',{x:shot.x,y:shot.y,element:p.type,face:p.face});return true;
}
function recover(g,p){if(g.respawn>0)return;g.respawn=1.15;g.death={index:g.players.indexOf(p),x:p.x,y:Math.min(p.y,FLOOR+24),elapsed:0,duration:1.15};g.recoveries++;g.jumpBuffer=0;emit(g,'recover',{x:g.death.x,y:g.death.y-25,element:p.type});}
export function retry(g){const n=g.recoveries;const safe=clone(g.safe);const r=restoreWorld(safe);Object.assign(g,r,{recoveries:n,safe,dirty:true});emit(g,'respawn');}
export function step(g,dt,input={}){
 if(g.status!=='playing')return;dt=Math.min(dt,1/30);
 if(g.respawn>0){g.respawn-=dt;if(g.death)g.death.elapsed+=dt;if(g.respawn<=0)retry(g);return;}
 const oldTime=g.time;g.time+=dt;g.jumpBuffer=Math.max(0,g.jumpBuffer-dt);const l=g.level;
 g.plateDown=l.plates.filter(s=>(!s.crateOnly&&g.players.some(p=>p.ground&&p.form==='human'&&Math.abs(p.x-s.x)<s.w/2&&Math.abs(p.y-s.y)<5))||g.crates.some(c=>Math.abs(c.x-s.x)<s.w/2&&Math.abs(c.y-s.y)<5)).map(s=>s.id);
 const solids=getSolids(g);
 for(const e of g.enemies){if(e.dead)continue;e.frozen=Math.max(0,e.frozen-dt);if(!e.frozen){e.x+=e.dir*e.speed*dt;if(e.x<e.min){e.x=e.min;e.dir=1;}if(e.x>e.max){e.x=e.max;e.dir=-1;}}e.y=FLOOR-(e.flying?62+Math.sin(g.time*2.4)*12:0);}
 for(const c of g.crates){const oy=c.y;c.vy+=1800*dt;c.y+=c.vy*dt;for(const s of solids)if(c.x+c.w/2>s.x&&c.x-c.w/2<s.x+s.w&&c.vy>=0&&oy<=s.y+1&&c.y>=s.y){c.y=s.y;c.vy=0;}if(c.y>H+40){recover(g,g.players[g.active]);return;}}
 for(let i=0;i<g.players.length;i++){
  const p=g.players[i],ph=heightOf(p);p.cooldown=Math.max(0,p.cooldown-dt);p.cast=Math.max(0,p.cast-dt);p.squash*=Math.max(0,1-dt*13);
  const rider=l.movers.find(m=>m.id===p.ride);if(rider){const a=moverAt(rider,oldTime,g),b=moverAt(rider,g.time,g);p.x+=b.x-a.x;p.y+=b.y-a.y;}
  const dir=i===g.active?(+!!input.right-+!!input.left):0;
  const slippery=l.ice.some(s=>p.ground&&p.x>s.x&&p.x<s.x+s.w);const desired=dir*260;
  p.vx=slippery?p.vx+(desired-p.vx)*Math.min(1,dt*4):desired;if(dir)p.face=dir;
  if(p.ground)p.coyote=.10;else p.coyote=Math.max(0,p.coyote-dt);
  if(i===g.active&&g.jumpBuffer>0&&p.coyote>0){p.vy=p.form==='bunny'?-855:-690;p.ground=false;p.coyote=0;p.ride=null;g.jumpBuffer=0;p.squash=-.18;g.dirty=true;emit(g,'jump',{x:p.x,y:p.y,form:p.form});}
  if(Math.abs(p.vx)>1)g.dirty=true;
  const oldX=p.x;p.x+=p.vx*dt;
  for(const c of g.crates){const cr={x:c.x-c.w/2,y:c.y-c.h,w:c.w,h:c.h};if(overlap(rectOf(p),cr)){
    const dx=p.x-oldX;let can=p.form==='human'&&dx!==0;const nr={...cr,x:cr.x+dx};if(solids.some(s=>overlap(nr,{...s,y:s.y+1,h:s.h-1}))||g.crates.some(o=>o!==c&&overlap(nr,{x:o.x-o.w/2,y:o.y-o.h,w:o.w,h:o.h})))can=false;
    if(can){c.x+=dx;g.dirty=true;emit(g,'push',{x:c.x,y:c.y});}if(dx>0)p.x=c.x-c.w/2-HALF;else if(dx<0)p.x=c.x+c.w/2+HALF;
  }}
  // Adventure-route ledges are one-way landings: they never form invisible
  // side walls or block a character who needs to pass underneath them.
  for(const s of solids)if(!s.trail&&overlap(rectOf(p),s)&&p.y>s.y+2&&p.y-ph<s.y+s.h-2){if(p.vx>0)p.x=s.x-HALF;else if(p.vx<0)p.x=s.x+s.w+HALF;}
  p.x=Math.max(HALF,Math.min(W-HALF,p.x));const oy=p.y;
  let gravity=1800,lift=0;for(const wind of l.winds)if((!wind.target||g.lit.includes(wind.target))&&overlap(rectOf(p),wind)){gravity=Math.min(gravity,620);lift=Math.max(lift,wind.lift??1450);}
  p.vy+=(gravity-lift)*dt;p.y+=p.vy*dt;p.ground=false;p.ride=null;
  const landSolids=[...solids,...g.crates.map(c=>({x:c.x-c.w/2,y:c.y-c.h,w:c.w,h:c.h,crate:true}))];
  for(const s of landSolids)if(p.x+HALF>s.x+.5&&p.x-HALF<s.x+s.w-.5){
   if(p.vy>=0&&oy<=s.y+1&&p.y>=s.y){const impact=p.vy;p.y=s.y;p.vy=0;p.ground=true;p.ride=s.id||null;if(impact>180){p.squash=Math.min(.2,.1+impact/1800);emit(g,'land',{x:p.x,y:p.y,strength:Math.min(1,impact/850)});}}
   else if(!s.trail&&p.vy<0&&oy-ph>=s.y+s.h-1&&p.y-ph<=s.y+s.h){p.y=s.y+s.h+ph;p.vy=0;}
  }
  for(const s of l.pools)if(!(s.freezeTarget&&g.lit.includes(s.freezeTarget))&&p.x+9>s.x&&p.x-9<s.x+s.w&&p.y>FLOOR-8&&p.y<FLOOR+30&&(g.mode==='rabbit'||s.type==='toxic'||(s.type==='fire'?0:1)!==p.type)){recover(g,p);return;}
  if(p.y>H+65){recover(g,p);return;}
  if(i===g.active)for(const e of g.enemies){if(e.dead)continue;const top=e.y-31;if(Math.abs(p.x-e.x)<29&&p.y>top&&p.y-ph<e.y){if(p.vy>=0&&oy<=top+10){e.dead=true;p.y=top;p.vy=p.form==='bunny'?-490:-380;p.ground=false;g.dirty=true;emit(g,'stomp',{x:e.x,y:top,element:p.type});}else if(!e.frozen){recover(g,p);return;}}}
  if(i===g.active)for(const s of l.items)if(!g.collected.includes(s.id)&&Math.hypot(p.x-s.x,p.y-ph*.5-s.y)<46){if(s.type==='gem0'&&p.type!==0||s.type==='gem1'&&p.type!==1)continue;g.collected.push(s.id);g.dirty=true;emit(g,'collect',{x:s.x,y:s.y,item:s.type});if(s.type==='starbud')emit(g,'wonder',{x:s.x,y:s.y,stage:l.stageShift?.kind});}
  for(const v of l.levers)if(v.auto&&!g.latched.includes(v.id)&&p.ground&&Math.abs(p.x-v.x)<36&&Math.abs(p.y-v.y)<6){g.latched.push(v.id);g.dirty=true;emit(g,'lever',{x:v.x,y:v.y-30});}
 }
 for(const s of g.shots){s.trail.unshift({x:s.x,y:s.y});s.trail.length=Math.min(11,s.trail.length);const ox=s.x,oy=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
  for(const m of l.mirrors)if(!s.bounced&&Math.abs(s.y-m.y)<30&&Math.min(ox,s.x)-8<=m.x&&Math.max(ox,s.x)+8>=m.x){s.x=m.x;s.vx=0;s.vy=-650;s.bounced=true;emit(g,'impact',{x:s.x,y:s.y,element:s.element});}
  for(const e of g.enemies)if(!e.dead&&s.life>0&&Math.abs(s.y-(e.y-20))<29&&Math.min(ox,s.x)-20<=e.x&&Math.max(ox,s.x)+20>=e.x){if(s.element===0)e.dead=true;else e.frozen=4;s.life=0;g.dirty=true;emit(g,'enemyHit',{x:e.x,y:e.y-20,element:s.element,lethal:s.element===0});break;}
  if(s.life<=0)continue;
  for(const t of l.targets)if(!g.lit.includes(t.id)&&s.element===t.element&&(!t.bouncedOnly||s.bounced)&&(!t.requires||t.requires.every(id=>g.lit.includes(id)))){const crossed=Math.abs(s.y-t.y)<25&&Math.min(ox,s.x)-16<=t.x&&Math.max(ox,s.x)+16>=t.x||Math.abs(s.x-t.x)<25&&Math.min(oy,s.y)-16<=t.y&&Math.max(oy,s.y)+16>=t.y;
   if(crossed){g.lit.push(t.id);g.dirty=true;s.life=0;emit(g,'activate',{x:t.x,y:t.y,element:t.element});if(t.destination)emit(g,'activate',{x:t.destination.x,y:t.destination.y,element:t.element});break;}}
  if(s.life>0&&solids.some(r=>s.x>r.x&&s.x<r.x+r.w&&s.y>r.y&&s.y<r.y+r.h)){s.life=0;emit(g,'impact',{x:s.x,y:s.y,element:s.element});}
 }
 g.shots=g.shots.filter(s=>s.life>0&&s.x>-40&&s.x<W+40&&s.y>70);
 for(const circuit of l.circuits||[]){if(g.latched.includes(circuit.id))continue;const ready=circuit.anchors.every(a=>g.players.some(p=>p.type===a.type&&p.form===a.form&&p.ground&&Math.abs(p.x-a.x)<23&&Math.abs(p.y-a.y)<6));g.charges[circuit.id]=ready?(g.charges[circuit.id]||0)+dt:0;if(g.charges[circuit.id]>=circuit.hold){g.latched.push(circuit.id);g.dirty=true;emit(g,'activate',{x:circuit.anchors[0].x,y:circuit.anchors[0].y-15});}}
 // A safe snapshot restores the entire puzzle, never just one character.
 const stable=g.players.every(p=>p.ground&&!p.ride&&p.y<=FLOOR+1)&&g.crates.every(c=>Math.abs(c.vy)<1);
 if(stable)g.safe=snapshot(g);
 const hasKey=(!l.requiredKey||l.items.filter(s=>s.type==='key').every(s=>g.collected.includes(s.id)))&&(l.requiredItems||[]).every(id=>g.collected.includes(id))&&(l.requiredTargets||[]).every(id=>g.lit.includes(id))&&(l.requiredLatches||[]).every(id=>g.latched.includes(id));
 const allReady=g.players.every((p,i)=>{const d=l.doors[i];return p.ground&&Math.abs(p.x-d.x)<28&&Math.abs(p.y-d.y)<6&&(!d.target||g.lit.includes(d.target))&&hasKey;});
 if(allReady){g.status='complete';g.dirty=true;emit(g,'complete');}
}
