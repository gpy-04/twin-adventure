import {W,FLOOR,levelsFor} from './levels.js?v=20261226-1';

const slab=(x,y,w,h=28)=>({x,y,w,h});
const twinChapters=[
 {id:'twins-secret-1',title:'镜面树根',unlock:{stars:6,through:10},stages:[
  {id:'twins-secret-1a',name:'倒影林洞',zone:'镜面树根 · 倒影林洞',a:'mirror-grotto',b:'mirror-canopy',route:'root',trick:'fireMirror',hue:'leaf',hint:'火弹要先撞地面的折光镜，再抬起打中树根上的门印。冻结浅潭可以安全绕回压板。'},
  {id:'twins-secret-1b',name:'镜面树冠',zone:'镜面树根 · 镜面树冠',a:'mirror-canopy',b:'root-vault',route:'canopy',trick:'iceMirror',hue:'prism',hint:'把冰弹折到上层冷晶。树冠两端的伙伴要互相照应，星座亮起后才能离开。'}
 ]},
 {id:'twins-secret-2',title:'云下旧灯塔',unlock:{stars:12,through:20},stages:[
  {id:'twins-secret-2a',name:'风洞蓄水层',zone:'云下旧灯塔 · 风洞蓄水层',a:'wind-cistern',b:'lighthouse-core',route:'tide',trick:'poweredLift',hue:'cloud',hint:'锅炉和轴承要一热一冷同时启动。乘上供能升降台，半途跳到旧灯室找记忆星。'},
  {id:'twins-secret-2b',name:'倒置灯塔',zone:'云下旧灯塔 · 倒置灯塔',a:'lighthouse-core',b:'storm-gallery',route:'tower',trick:'windBridge',hue:'wind',hint:'沿风柱升上灯塔，把两侧灯芯接通；伙伴要留在远端拉杆固定回旋桥。'}
 ]},
 {id:'twins-secret-3',title:'两颗星的回声',unlock:{stars:18,through:30},stages:[
  {id:'twins-secret-3a',name:'暗晶回廊',zone:'两颗星的回声 · 暗晶回廊',a:'crystal-hall',b:'prism-vault',route:'crystal',trick:'doubleSeal',hue:'prism',hint:'火与冰分别点亮上下晶印；再用镜面反射补上一束高处光，别急着冲向门。'},
  {id:'twins-secret-3b',name:'星桥背面',zone:'两颗星的回声 · 星桥背面',a:'prism-vault',b:'star-bridge',route:'bridge',trick:'duetBridge',hue:'star',hint:'桥头压板、桥中折返灯、桥尾双人星座是三段不同考验；可选星屑藏在桥下回环。'}
 ]}
];
const rabbitChapters=[
 {id:'rabbit-secret-1',title:'兔脚印邮局',unlock:{stars:3,through:5},stages:[
  {id:'rabbit-secret-1a',name:'根下信道',zone:'兔脚印邮局 · 根下信道',a:'root-mail',b:'mail-sorter',route:'post',trick:'tunnelCrate',hue:'leaf',hint:'把邮包推上重压板，变成小兔钻进根洞；另一边的兔脚印会记住这次接力。'},
  {id:'rabbit-secret-1b',name:'旋转信箱屋',zone:'兔脚印邮局 · 旋转信箱屋',a:'mail-sorter',b:'mailhouse-roof',route:'sorting',trick:'footprint',hue:'garden',hint:'上下两层邮槽会转向。脚印回路要用兔形踩住，人形把手才能把出口转回来。'}
 ]},
 {id:'rabbit-secret-2',title:'月花失重园',unlock:{stars:6,through:10},stages:[
  {id:'rabbit-secret-2a',name:'树洞门廊',zone:'月花失重园 · 树洞门廊',a:'treehollow-porch',b:'moon-elevator',route:'porch',trick:'leverLift',hue:'hollow',hint:'先在人形操作门廊把手，再换成兔形穿梭树洞；升降花台两头各有一枚星屑。'},
  {id:'rabbit-secret-2b',name:'倒悬月花圃',zone:'月花失重园 · 倒悬月花圃',a:'moon-elevator',b:'upside-moon',route:'moon',trick:'moonCircuit',hue:'moon',hint:'花台上下换位，兔形长跳穿过回环；落到月亮脚印后再恢复人形拉开出口。'}
 ]},
 {id:'rabbit-secret-3',title:'野餐星球',unlock:{stars:9,through:15},stages:[
  {id:'rabbit-secret-3a',name:'月池起点',zone:'野餐星球 · 月池起点',a:'moonpool-launch',b:'floating-garden',route:'pool',trick:'waterTunnel',hue:'moon',hint:'水池两侧都有安全落点。兔形穿洞先找星芽，记得回来用人形打开货门。'},
  {id:'rabbit-secret-3b',name:'星树顶端野餐',zone:'野餐星球 · 星树顶端野餐',a:'floating-garden',b:'star-picnic',route:'picnic',trick:'picnicLoop',hue:'star',hint:'星树菜园不是直线：上层拿食物徽记、下层踩兔脚印、最后回到宽台拉开野餐篮。'}
 ]}
];

const profiles={
 root:[0,35,88,138,190,110,62,120,210,144,68,220],canopy:[0,80,136,85,174,235,155,80,146,224,150,205],
 tide:[0,50,114,166,84,144,225,160,95,185,243,170],tower:[0,70,155,222,144,88,170,250,195,115,182,240],
 crystal:[0,55,130,205,146,72,164,242,173,95,188,254],bridge:[0,95,155,72,175,250,178,104,205,264,180,238],
 post:[0,38,95,160,103,52,136,206,145,72,184,235],sorting:[0,90,152,220,150,82,178,248,175,98,202,260],
 porch:[0,48,112,178,121,64,144,212,151,83,180,245],moon:[0,75,145,214,142,78,166,250,184,95,212,268],
 pool:[0,58,124,190,126,66,152,219,146,82,198,252],picnic:[0,110,60,154,236,170,90,208,275,188,116,246]
};
const artNames={
 'mirror-grotto':'chapter-secret-mirror-grotto','mirror-canopy':'chapter-secret-mirror-canopy','root-vault':'chapter-secret-root-vault',
 'wind-cistern':'chapter-secret-wind-cistern','lighthouse-core':'chapter-secret-lighthouse-core','storm-gallery':'chapter-secret-storm-gallery',
 'crystal-hall':'chapter-secret-crystal-hall','prism-vault':'chapter-secret-prism-vault','star-bridge':'chapter-secret-star-bridge',
 'root-mail':'chapter-secret-root-mail','mail-sorter':'chapter-secret-mail-sorter','mailhouse-roof':'chapter-secret-mailhouse-roof',
 'treehollow-porch':'chapter-secret-treehollow-porch','moon-elevator':'chapter-secret-moon-elevator','upside-moon':'chapter-secret-upside-moon',
 'moonpool-launch':'chapter-secret-moonpool-launch','floating-garden':'chapter-secret-floating-garden','star-picnic':'chapter-secret-star-picnic'
};

function pathPads(profile,mode){
 const ctrl=profiles[profile],count=39,pads=[];
 for(let i=0;i<count;i++){const u=i/(count-1)*(ctrl.length-1),j=Math.min(ctrl.length-2,Math.floor(u)),f=u-j;const height=ctrl[j]*(1-f)+ctrl[j+1]*f;const x=145+i*164;const y=FLOOR-height;pads.push({x,y,perch:i});}
 return pads;
}
function floorSections(){return [[0,805],[1030,1930],[2160,3060],[3300,4880],[5110,5330],[5560,W]].map(([x,end])=>slab(x,FLOOR,end-x,180));}
function addTarget(l,id,x,y,element,extra={}){l.targets.push({id,x,y,element,...extra});return id;}
function addDirectGate(l,id,x,element,kind='seal',extra={}){const target=`${id}-seal`;addTarget(l,target,x-88,FLOOR-40,element,extra);l.gates.push({x,y:145,w:34,h:505,target,element,kind});l.requiredTargets.push(target);return target;}
function addMirrorGate(l,id,x,element){const mirrorX=x-115,mirrorY=FLOOR-38,target=`${id}-reflected`;l.mirrors.push({x:mirrorX,y:mirrorY,w:38,h:52,dir:-1});addTarget(l,target,mirrorX,FLOOR-192,element,{bouncedOnly:true,kind:'reflected-seal'});l.gates.push({x,y:145,w:34,h:505,target,element,kind:'prism'});l.requiredTargets.push(target);return target;}
function addDust(l,pads,perches,mode){for(const [n,k] of perches.entries()){const p=pads[k],x=p.x+(n%2?38:-38),y=p.y-(mode==='rabbit'?46:72);l.items.push({id:`${l.id}-stardust-${n+1}`,x,y,type:'stardust',optional:true});}}
function hiddenStage(chapter,stage,episodeOrder,stageOrder,mode){
 const isRabbit=mode==='rabbit',offset=levelsFor(mode).length+episodeOrder*2+stageOrder;
 const pads=pathPads(stage.route,mode),name=stage.id;
 const l={id:name,hiddenId:chapter.id,hiddenStage:stageOrder,mode,index:offset,layoutVersion:1,title:stage.name,zone:stage.zone,theme:stage.hue,
  floor:floorSections(),platforms:pads.map(p=>({...slab(p.x-(isRabbit?46:55),p.y,isRabbit?92:110,26),trail:true,perch:p.perch})),trail:pads,
  pools:[],gates:[],plates:[],targets:[],crates:[],levers:[],bridges:[],movers:[],winds:[],ice:[],mirrors:[],circuits:[],enemies:[],items:[],
  doors:isRabbit?[{x:6340,y:FLOOR,type:2}]:[{x:6298,y:FLOOR,type:0},{x:6355,y:FLOOR,type:1}],
  spawns:isRabbit?[{x:110,y:FLOOR,type:2}]:[{x:105,y:FLOOR,type:0},{x:171,y:FLOOR,type:1}],
  requiredKey:true,requiredTargets:[],requiredLatches:[],hint:stage.hint,mission:chapter.title+' · '+stage.name,routeName:stage.name,finish:'far'};
 const secondMapId=`${name}-starbud`,mid=pads[19];
 l.items.push({id:`${name}-trail-key`,x:6200,y:pads.at(-1).y-35,type:'key',required:true});
 addDust(l,pads,isRabbit?[8,21,32]:[9,22,33],mode);
 l.items.push({id:secondMapId,x:mid.x,y:mid.y-38,type:'starbud',required:true});
 l.requiredItems=[secondMapId];l.routeKey=`${name}-trail-key`;
 l.stageShift={id:secondMapId,kind:stage.hue,label:stageOrder?'秘境回响':'秘境展开',platforms:[
   {...slab(pads[22].x-52,pads[22].y-92,104,24),stageId:secondMapId,kind:'drawbridge'},
   {...slab(pads[24].x-50,pads[24].y-110,100,24),stageId:secondMapId,kind:'frozen'},
   {...slab(pads[26].x-55,pads[26].y-80,110,24),stageId:secondMapId,kind:'rail'}
  ]};l.platforms.push(...l.stageShift.platforms);
 const mapAt=mid.x/W;
 l.mapSegments=[{id:`${name}-map-a`,theme:stage.hue,label:stage.name+' · 前庭',landmark:stage.name+'入口',focus:stage.trick,art:artNames[stage.a]},
  {id:`${name}-map-b`,theme:stage.hue,label:stage.name+' · 内庭',landmark:stage.name+'深处',focus:stage.trick,art:artNames[stage.b],at:mapAt,transitionItemId:secondMapId}];

 if(mode==='twins'){
  const f=stage.trick;
  if(f==='fireMirror')addMirrorGate(l,'mirror-fire',1510,0);
  else if(f==='iceMirror'){addMirrorGate(l,'mirror-ice',1510,1);addDirectGate(l,'warm-gate',2200,0,'torch');}
  else addDirectGate(l,'warm-gate',1450,0,f==='doubleSeal'?'crystal':'seal');
  if(f==='doubleSeal'){addDirectGate(l,'cold-gate',2850,1,'crystal');}
  else addDirectGate(l,'cold-gate',2850,1,'waterfall');
  const plateId='pressure-star',gateX=4750,crateX=4160,plateX=4300,leverX=4820;
  l.plates.push({id:plateId,x:plateX,y:FLOOR,w:70,heavy:true,crateOnly:true});
  l.crates.push({id:'secret-crate',x:crateX,y:FLOOR,w:50,h:50});
  l.levers.push({id:'bridge-latch',x:leverX,y:FLOOR,auto:false});
  l.gates.push({x:gateX,y:145,w:36,h:505,plate:plateId,latch:'bridge-latch',kind:'rootwood'});
  l.bridges.push({x:4880,y:FLOOR,w:230,h:28,plate:plateId,latch:'bridge-latch'});
  l.requiredLatches.push('bridge-latch');
  const pondId='pond-ice';addTarget(l,pondId,3650,FLOOR-40,1,{kind:'pond',optional:false});l.pools.push({x:3550,y:FLOOR,w:210,type:'water',freezeTarget:pondId});l.requiredTargets.push(pondId);
  l.movers.push({id:'echo-lift',x:4850,y:320,w:136,h:24,axis:'y',range:92,speed:.42,requires:l.requiredTargets.slice(0,2)});
  l.winds.push({x:5200,y:380,w:150,h:270,target:l.requiredTargets[0],lift:1620});
  if(f==='duetBridge'||f==='doubleSeal'){const id='twin-echo';const top=pads.at(-1);l.circuits.push({id,kind:'duet',hold:.72,anchors:[{x:top.x-24,y:top.y,type:0,form:'human'},{x:top.x+24,y:top.y,type:1,form:'human'}]});l.requiredLatches.push(id);l.goal={kind:'duet',id};}
  if(f==='fireMirror'||f==='iceMirror')l.mission+=' · 镜面反射 / 双元素门 / 箱压桥板';
  const enemies=[{id:'grove-mite',kind:'sprout',x:2250,min:2100,max:2400,speed:60,flying:false},{id:'echo-mote',kind:'ghost',x:5450,min:5320,max:5600,speed:46,flying:true}];l.enemies=enemies;
 }else{
  // Rabbit secrets require both bodies: human-only latches/crates and bunny-only tunnels/footprint circuits.
  l.gates.push({x:1320,y:335,w:205,h:275,kind:'tunnel'});
  l.crates.push({id:'mail-crate',x:2180,y:FLOOR,w:48,h:48});
  l.plates.push({id:'mail-pressure',x:2310,y:FLOOR,w:68,heavy:true,crateOnly:true});
  l.gates.push({x:2470,y:145,w:34,h:505,plate:'mail-pressure',kind:'mail-shutter'});
  l.levers.push({id:'human-mail-latch',x:2740,y:FLOOR,auto:false});
  l.gates.push({x:2930,y:145,w:34,h:505,latch:'human-mail-latch',kind:'wood'});
  const footId='bunny-footprint',anchor=pads[25];l.circuits.push({id:footId,kind:'rabbit-footprint',hold:.58,anchors:[{x:anchor.x,y:anchor.y,type:2,form:'bunny'}]});l.requiredLatches.push(footId);
  l.movers.push({id:'moonlift',x:3670,y:590,w:138,h:24,axis:'y',range:150,speed:.66});
  l.crates.push({id:'final-postbag',x:4420,y:FLOOR,w:48,h:48});
  l.plates.push({id:'final-heavy',x:4580,y:FLOOR,w:70,heavy:true,crateOnly:true});
  l.levers.push({id:'final-latch',x:4815,y:FLOOR,auto:false});
  l.gates.push({x:4960,y:145,w:36,h:505,plate:'final-heavy',latch:'final-latch',kind:'moonwood'});
  l.requiredLatches.push('human-mail-latch','final-latch');
  l.pools.push({x:3350,y:FLOOR,w:190,type:'water'});
  l.winds.push({x:5350,y:370,w:145,h:280,lift:1570});
  l.enemies=[{id:'mail-beetle',kind:'sprout',x:1850,min:1710,max:1980,speed:55,flying:false},{id:'moon-ghost',kind:'ghost',x:5580,min:5480,max:5720,speed:45,flying:true}];
  const recipe=stage.trick;
  if(recipe==='footprint'){
   l.circuits[0].anchors[0]={x:pads[31].x,y:pads[31].y,type:2,form:'bunny'};
   l.levers.push({id:'sorting-crank',x:3515,y:FLOOR,auto:false});
   l.gates.push({x:3670,y:145,w:34,h:505,latch:'sorting-crank',kind:'sorting-shutter'});
   l.requiredLatches.push('sorting-crank');l.movers[0].requires=['sorting-crank'];
  }else if(recipe==='leverLift'){
   l.crates=[{id:'porch-postbox',x:2180,y:FLOOR,w:48,h:48}];
   l.plates=[{id:'porch-pressure',x:2310,y:FLOOR,w:68,heavy:true,crateOnly:true}];
   l.gates=l.gates.filter(g=>g.kind==='tunnel');
   l.levers=[{id:'human-mail-latch',x:2410,y:FLOOR,auto:false},{id:'final-latch',x:4815,y:FLOOR,auto:false}];
   l.gates.push({x:2570,y:145,w:34,h:505,plate:'porch-pressure',latch:'human-mail-latch',kind:'moon-door'});
   l.gates.push({x:4960,y:145,w:36,h:505,latch:'final-latch',kind:'moonwood'});
   l.requiredLatches=['bunny-footprint','human-mail-latch','final-latch'];l.movers[0].requires=['human-mail-latch'];
   l.hint='先用邮包压住门廊花蕊，再以人形拉下把手启动月花升降台；兔形穿过树洞后踩亮高处脚印，最后回到花台出口。';
  }else if(recipe==='moonCircuit'){
   l.circuits[0].id='moon-footprint';l.circuits[0].anchors[0]={x:pads[18].x,y:pads[18].y,type:2,form:'bunny'};
   l.circuits.push({id:'upside-footprint',kind:'rabbit-footprint',hold:.62,anchors:[{x:pads[33].x,y:pads[33].y,type:2,form:'bunny'}]});
   l.gates.push({x:5450,y:145,w:34,h:505,latch:'upside-footprint',kind:'moon-shutter'});
   l.requiredLatches.push('moon-footprint','upside-footprint');
  }else if(recipe==='waterTunnel'){
   l.gates.push({x:3415,y:335,w:210,h:275,kind:'tunnel'});
   l.pools.push({x:3300,y:FLOOR,w:180,type:'toxic'});
   l.circuits[0].anchors[0]={x:pads[29].x,y:pads[29].y,type:2,form:'bunny'};
   l.winds.push({x:3430,y:360,w:140,h:260,lift:1700});
   l.hint='月池不是直线：先从安全高台跨过池面，再落到低处钻第二个树洞；兔形脚印藏在洞外的回环台。';
  }else if(recipe==='picnicLoop'){
   l.circuits[0].anchors[0]={x:pads[16].x,y:pads[16].y,type:2,form:'bunny'};
   l.circuits.push({id:'picnic-footprint',kind:'rabbit-footprint',hold:.74,anchors:[{x:pads[34].x,y:pads[34].y,type:2,form:'bunny'}]});
   l.gates.push({x:5750,y:145,w:34,h:505,latch:'picnic-footprint',kind:'picnic-shutter'});
   l.requiredLatches.push('picnic-footprint');
   l.hint='野餐星树要走回环：先踩低处兔脚印打开货梯，再从树冠绕到第二个脚印，最后推箱压篮、拉开野餐门。';
  }
  l.mission+=' · '+({tunnelCrate:'人形推箱、兔形钻洞',footprint:'邮槽转向、双层脚印与分拣把手',leverLift:'拉杆供能、花台升降与兔洞接力',moonCircuit:'两段兔脚印、倒悬月门与回落路',waterTunnel:'双树洞、月池跨越与高低回环',picnicLoop:'野餐货篮压板、双脚印回环'}[recipe]||'形态切换与秘密机关');
 }
 const levelExitY=FLOOR;for(const d of l.doors)d.y=levelExitY;
 // Every required seal is a real interrupting gate, while dust stays optional.
 l.balance={routeLandings:pads.length,maxGap:164-(isRabbit?92:110),maxRise:Math.max(...pads.slice(1).map((p,i)=>pads[i].y-p.y)),mechanismCount:l.gates.length+l.plates.length+l.movers.length+l.winds.length+l.mirrors.length+l.circuits.length};
 l.balance.ok=l.balance.maxGap<(isRabbit?105:80)&&l.balance.maxRise<(isRabbit?85:75);
 return l;
}

export const HIDDEN_CHAPTERS={twins:twinChapters,rabbit:rabbitChapters};
export const HIDDEN_LEVELS={
 twins:twinChapters.flatMap((episode,ei)=>episode.stages.map((stage,si)=>hiddenStage(episode,stage,ei,si,'twins'))),
 rabbit:rabbitChapters.flatMap((episode,ei)=>episode.stages.map((stage,si)=>hiddenStage(episode,stage,ei,si,'rabbit')))
};
export const hiddenLevelsFor=mode=>HIDDEN_LEVELS[mode]||[];
export const getHiddenLevelById=id=>[...HIDDEN_LEVELS.twins,...HIDDEN_LEVELS.rabbit].find(l=>l.id===id)||null;
export const getHiddenLevelByIndex=(mode,index)=>hiddenLevelsFor(mode).find(l=>l.index===index)||null;
export const hiddenChapterForStage=id=>Object.values(HIDDEN_CHAPTERS).flat().find(c=>c.stages.some(s=>s.id===id))||null;
export const hiddenNextStage=id=>{const c=hiddenChapterForStage(id);if(!c)return null;const i=c.stages.findIndex(s=>s.id===id);return c.stages[i+1]||null;};
export const memoryStars=(save,mode,through)=>Object.entries(save?.modes?.[mode]?.completed||{}).reduce((n,[i,v])=>n+(+i<through&&v&&v.total>0&&v.collected===v.total?1:0),0);
export const hiddenUnlocked=(save,mode,chapter)=>memoryStars(save,mode,chapter.unlock.through)>=chapter.unlock.stars;
