export const W=6500,H=810,FLOOR=650;
const DESIGN_W=1440;
export const REGIONS=[['森林入口','#a8cf9b'],['溪谷灯塔','#90c9c8'],['树屋工坊','#c5b888'],['风铃云顶','#b7cbdc'],['星光洞穴','#b8b0d4'],['回家的星桥','#e5c38c']];
export const GARDENS=[['胡萝卜花园','#b4d4a3'],['树洞工坊','#ccba96'],['月光花园','#b9bed8']];
const twinNames=['森林里的第一次出发','红色与蓝色的小池塘','第一道冰火印记','你先过去，我等你','树屋前的约定','藏在冰里的路','冻住一小段瀑布','火炬会记得你','两条路，一个终点','森林的第一盏灯','会听话的升降台','给齿轮降降温','温暖的动力室','木箱里的小秘密','大树肚子里的机器','先看看风往哪吹','冰面上的慢动作','云上的摆渡船','藏起来的冰火印记','云端的双子风铃','洞穴会反射光','两块镜子的答案','花苞里的通路','水下藏着一把钥匙','星光温室','回家的路变了','这一次换我帮你','两把钥匙的距离','最后的星桥','天天和夏夏，一起回家'];
const rabbitNames=['兔耳朵，变出来！','高高的胡萝卜','小身体，大办法','脚印通向哪里','花园的第一道门','树洞里的把手','木箱要用两次','停下来的风车','上去以后别忘了','野餐篮去哪了','月光下的花瓣路','池塘边的小近路','让篮子先过去','通往树顶的星桥','送给天天和夏夏'];
const slab=(x,y,w,h=28)=>({x,y,w,h});
function base(mode,i){return {id:`${mode}-${i}`,layoutVersion:2,mode,index:i,title:(mode==='twins'?twinNames:rabbitNames)[i],region:Math.floor(i/5),floor:[slab(0,FLOOR,W,200)],platforms:[],pools:[],gates:[],plates:[],targets:[],crates:[],levers:[],bridges:[],movers:[],winds:[],ice:[],mirrors:[],items:[],doors:[],spawns:mode==='twins'?[{x:100,y:FLOOR,type:0},{x:166,y:FLOOR,type:1}]:[{x:100,y:FLOOR,type:2}],hint:'',mission:'两个人都走到自己的门前。',zone:mode==='twins'?REGIONS[Math.floor(i/5)][0]:GARDENS[Math.floor(i/5)][0]};}
function item(l,x,y,type,id){if(!id){let n=l.items.length;while(l.items.some(s=>s.id===`${l.id}-${n}`))n++;id=`${l.id}-${n}`;}l.items.push({x,y,type,id});}
function pool(l,x,w,type){l.pools.push({x,y:FLOOR,w,type});}
function target(l,x,y,element,kind='seal'){const id=`t${l.targets.length}`;l.targets.push({id,x,y,element,kind});return id;}
function elementGate(l,x,element,kind='crystal'){const id=target(l,x,FLOOR-40,element,kind);l.gates.push({x:x-16,y:250,w:32,h:400,target:id,element,kind});return id;}
function pressureGate(l,x,px,{crate=false,leverX=x+110,bridge=false}={}){const id=`p${l.plates.length}`;l.plates.push({id,x:px,y:FLOOR,w:64,heavy:crate});const latch=`l${l.levers.length}`;l.levers.push({id:latch,x:leverX,y:FLOOR,auto:!crate});if(bridge){l.floor=[slab(0,FLOOR,x,200),slab(x+280,FLOOR,DESIGN_W-x-280,200)];l.bridges.push({x,y:FLOOR,w:280,h:30,plate:id,latch});}else l.gates.push({x,y:240,w:32,h:410,plate:id,latch,kind:'wood'});if(crate)l.crates.push({id:`c${l.crates.length}`,x:px-105,y:FLOOR,w:46,h:46});return latch;}
function upperExit(l,y=430){l.platforms.push(slab(1020,540,150),slab(1170,y,270));l.doors.forEach(d=>d.y=y);}
function twinLevel(i){const l=base('twins',i);const phase=i%5;
 l.doors=[{x:1300,y:FLOOR,type:0},{x:1380,y:FLOOR,type:1}];
 l.platforms.push(slab(360+phase*19,535,138),slab(580+phase*15,425,145));
 item(l,420+phase*19,500,'gem0');item(l,645+phase*15,390,'gem1');item(l,1175,610,'star');
 if(i>=2){l.doors.forEach(d=>d.target=target(l,d.x,d.y-38,d.type));l.mission='用冰火技能点亮各自门上的印记，两个人一起到达出口。';}
 switch(i){
 case 0:l.hint='A/D 或方向键移动，空格跳跃，E 切换伙伴。手机使用下方按钮。';break;
 case 1:pool(l,365,90,'fire');pool(l,760,90,'water');l.hint='天天不怕火，夏夏不怕水。遇到另一种池塘，跳过去。';break;
 case 2:pool(l,740,80,'water');l.hint='J 或“技能”发射。面朝出口，天天点火印，夏夏点冰印。';break;
 case 3:pressureGate(l,620,310);l.hint='留一位伙伴在叶子压板上，另一位过门，走到灯旁永久开门。';break;
 case 4:pressureGate(l,650,290);pool(l,870,85,'fire');l.hint='一起通过木门，再用各自的冰火弹点亮出口。';break;
 case 5:elementGate(l,590,0,'ice');l.hint='天天用火焰融开蓝色冰障，让夏夏也能过去。';break;
 case 6:{const t=target(l,660,FLOOR-40,1,'waterfall');l.gates.push({x:645,y:240,w:30,h:410,target:t,element:1,kind:'waterfall'});l.platforms.push({...slab(810,530,145),target:t,kind:'frozen'});l.hint='夏夏用冰弹冻结水帘，水帘会收起，留下冰台阶。';break;}
 case 7:elementGate(l,430,0,'torch');elementGate(l,820,1,'crystal');l.hint='天天先点亮火炬，夏夏接力开启冰晶锁，机关会记住你们。';break;
 case 8:pressureGate(l,550,290);upperExit(l);l.hint='一人开门，一人先走。通过后在高低两条路上寻找宝石。';break;
 case 9:elementGate(l,400,0,'ice');elementGate(l,790,1,'waterfall');upperExit(l);l.hint='融冰、冻水，再登上灯塔。两个人都需要来到高处出口。';break;
 case 10:l.movers.push({id:'lift',x:720,y:555,w:145,h:26,axis:'y',range:130,speed:.8});upperExit(l);l.hint='站稳等升降台。升到合适高度再起跳，也可以沿台阶探索。';break;
 case 11:elementGate(l,670,1,'gear');l.hint='夏夏的冰弹能冷却过热齿轮，安全检修后两人继续前进。';break;
 case 12:elementGate(l,440,0,'boiler');elementGate(l,850,1,'gear');l.hint='天天点燃锅炉，夏夏冷却温控锁，一冷一热启动工坊。';break;
 case 13:pressureGate(l,620,330,{crate:true});l.hint='把木箱推到重型压板上。过门后靠近拉杆，按技能永久开门。';break;
 case 14:pressureGate(l,550,280,{crate:true});elementGate(l,900,1,'gear');upperExit(l);l.hint='箱子负责压住开关，夏夏冷却齿轮，一起登上工坊屋顶。';break;
 case 15:l.winds.push({x:730,y:400,w:135,h:250});pool(l,910,65,'toxic');l.hint='叶片标记处有上升气流，可以借风跳高；绿色泥潭两人都要避开。';break;
 case 16:l.ice.push({x:480,w:230});pool(l,820,80,'water');l.hint='冰面有些滑，提前松开方向。安全地面上再切换伙伴。';break;
 case 17:pressureGate(l,610,370,{bridge:true,leverX:1010});l.movers.push({id:'ferry',x:630,y:525,w:130,h:24,axis:'x',range:220,speed:.7});l.hint='一人踩压板展开桥，另一人先过去，走到桥后的灯旁固定它。';break;
 case 18:l.targets=[];l.doors.forEach(d=>d.target=target(l,d.x,d.y-130,d.type));l.hint='这次门印在高处。面朝出口，跳起来发射冰火弹。';break;
 case 19:l.winds.push({x:790,y:360,w:140,h:290});upperExit(l);elementGate(l,570,0,'torch');l.hint='点亮风铃火炬，借风上高台。两种元素一起唤醒云顶。';break;
 case 20:{l.targets=[];l.doors.forEach(d=>{const m={x:d.x-160,y:FLOOR-36,w:34,h:50,dir:-1};l.mirrors.push(m);d.target=target(l,m.x,FLOOR-165,d.type);});l.hint='朝菱形反射晶镜发射，弹道会折向上方，点亮高处的印记。';break;}
 case 21:l.mirrors.push({x:720,y:614,w:34,h:50,dir:-1});elementGate(l,510,0,'ice');pressureGate(l,930,800,{crate:true,leverX:1060});l.hint='先融开冰墙，再推箱压住晶门。门后拉杆可以把通路固定。';break;
 case 22:elementGate(l,460,0,'flower');elementGate(l,850,1,'flower');l.hint='火焰唤醒暖光花，冰晶凝成冰铃花，分别打开两处花门。';break;
 case 23:pool(l,620,105,'water');item(l,670,625,'key');l.requiredKey=true;elementGate(l,970,0,'ice');l.hint='让夏夏进入蓝色浅水取钥匙，天天融开后面的冰障。';break;
 case 24:elementGate(l,400,0,'flower');elementGate(l,780,1,'flower');upperExit(l);l.hint='两种花都要唤醒。再把冰火弹送到高处出口，点亮温室。';break;
 case 25:elementGate(l,420,0,'boiler');elementGate(l,800,1,'waterfall');pool(l,1020,65,'toxic');l.hint='熟悉的森林换了一条路。先启动锅炉，再冻结水帘。';break;
 case 26:pressureGate(l,490,260);elementGate(l,860,1,'gear');l.hint='天天先留在压板上等夏夏开门；过门后，夏夏再帮天天冷却齿轮。';break;
 case 27:item(l,620,610,'key');l.requiredKey=true;pressureGate(l,440,250);elementGate(l,900,0,'ice');l.hint='合作穿过木门找钥匙，再一起打开冰封的回家路。';break;
 case 28:pressureGate(l,610,360,{bridge:true,leverX:1010});elementGate(l,1060,0,'ice');l.hint='先给伙伴留一座桥，再用火焰融开最后的路障。';break;
 case 29:elementGate(l,380,0,'torch');elementGate(l,760,1,'flower');upperExit(l);l.winds.push({x:955,y:390,w:100,h:260});l.hint='点亮火炬、唤醒冰铃花，再一起登上星桥。回家的门就在前面。';break;
 }
 // Raised exits carry their matching seal with them.
 for(const d of l.doors){const t=l.targets.find(t=>t.id===d.target);if(t&&i!==18&&i!==20)t.y=d.y-38;}
 redesignTwins(l,i);designChallenge(l);refineSkillsAndExit(l);easeLandings(l);finalizeBrief(l);return l;
}
function rabbitLevel(i){const l=base('rabbit',i);l.mission='兔形钻洞和高跳，人形推箱和拉杆。到达花园出口。';
 const tunnelX=390+(i%3)*35;const tx=tunnelX+180;
 l.gates.push({x:tunnelX,y:335,w:180,h:275,kind:'tunnel'});
 l.platforms.push(slab(790,480,160),slab(1015,365,180));
 const lock=`l0`;l.levers.push({id:lock,x:1210,y:FLOOR,auto:false});l.gates.push({x:1280,y:260,w:30,h:390,latch:lock,kind:'wood'});l.doors=[{x:1380,y:FLOOR,type:2}];
 item(l,tx-35,625,'carrot');item(l,870,445,'carrot');item(l,1100,330,'carrot');
 const starts=[
 '按技能变成小兔，钻过树根洞。出来变回人形，靠近拉杆按技能开门。',
 '人形把木箱推到高台旁，再变成小兔登上花架。右侧拉杆需要人形。',
 '先人形推箱压下重型踏板，过门后变兔钻洞，最后恢复人形操作拉杆。',
 '看地上的兔脚印，矮洞只能兔形通过。高处的胡萝卜是额外奖励。',
 '推箱开门、变兔钻洞，再到出口前变回来拉动把手。',
 '树洞后面的把手有点高，要变回人形才能够到。',
 '先把箱子推到叶子印记上，门后拉杆会固定通路，再去探索高台。',
 '人形拉动风车刹车把手，变兔穿过检修洞，前方还有一个出口把手。',
 '先以人形操作升降台把手，变兔登高，收集后从右侧下去。',
 '把木箱送到压板上，修好工坊门。兔宝发现野餐篮去了月光花园。',
 '人形启动花瓣船，变兔钻洞、高跳。等平台停靠再起跳。',
 '兔洞是树根下的小近路。绕过池塘，变回来打开栈桥门。',
 '人形打开货运门，再变兔钻洞到另一端，拉杆前别忘了变回来。',
 '压住踏板、穿过兔洞、登上星桥。每一段通路都会记住你的帮助。',
 '兔宝最后一次变身接力！走过兔洞和花架，打开门，把野餐篮带回去。'
 ];l.hint=starts[i];
 if([2,4,6,9,13,14].includes(i))pressureGate(l,330,255,{crate:true,leverX:360});
 if(i===1)l.crates.push({id:'c0',x:660,y:FLOOR,w:48,h:48});
 if([5,7,8,12].includes(i)){l.levers.push({id:'extra',x:250,y:FLOOR,auto:false});l.gates.push({x:330,y:270,w:30,h:380,latch:'extra',kind:i===7?'gear':'wood'});}
 if([8,10,13,14].includes(i))l.movers.push({id:'petal',x:970,y:525,w:130,h:24,axis:'y',range:125,speed:.65});
 if([11,12,13,14].includes(i))pool(l,1030,70,'water');
 if(i>=10){l.levers.push({id:'high',x:1110,y:365,auto:false});l.gates.find(g=>g.latch==='l0').latch='high';l.levers=l.levers.filter(v=>v.id!=='l0');l.mission='登上右上花架，变回人形拉动把手，再去出口。';}
 redesignRabbit(l,i);designChallenge(l);refineSkillsAndExit(l);easeLandings(l);finalizeBrief(l);return l;}
// Authored routes: each entry is a different silhouette and required traversal.
// The key on the marked perch makes these routes part of completion, not scenery.
const TWIN_TRAILS=[
 ['草坡初遇',[[280,560],[430,520],[580,500],[730,455],[900,455]],'high'],
 ['池畔跳石',[[330,540],[490,500],[650,500],[810,450],[970,450],[1130,490]],'far'],
 ['印记树梢',[[360,540],[520,480],[680,480],[840,420]],'high'],
 ['树冠折返',[[1050,540],[880,455],[710,370],[530,285]],'return'],
 ['林间望台',[[320,540],[480,500],[640,500],[800,440],[960,440]],'high'],
 ['溪岸石阶',[[300,540],[460,490],[620,490],[780,430],[940,430]],'far'],
 ['瀑布回廊',[[1040,540],[880,490],[720,490],[560,430],[400,430]],'return'],
 ['灯塔长阶',[[340,540],[500,470],[660,470],[820,410],[980,410],[1140,470]],'high'],
 ['双岸接力',[[1080,540],[920,480],[760,480],[600,420],[440,420]],'return'],
 ['灯塔顶层',[[320,540],[480,480],[640,480],[800,420],[960,420]],'high'],
 ['工坊检修梯',[[360,540],[540,500],[720,500],[900,440],[1080,440]],'far'],
 ['齿轮折梯',[[1110,540],[940,440],[760,340],[580,240]],'high'],
 ['锅炉烟囱',[[360,540],[540,480],[720,480],[900,420],[1080,420]],'high'],
 ['货架取货',[[1040,540],[880,480],[720,480],[560,420],[400,420]],'return'],
 ['屋顶之路',[[360,540],[540,480],[720,480],[900,420],[1080,420],[1240,420]],'high'],
 ['风谷飞叶',[[320,500],[500,430],[680,430],[860,500],[1040,500]],'far'],
 ['冰川回旋',[[1130,540],[950,465],[770,390],[590,315]],'return'],
 ['云端桥头',[[360,540],[540,470],[720,470],[900,410],[1080,410]],'high'],
 ['铃铛寻踪',[[320,540],[500,480],[680,480],[860,420],[1040,420]],'far'],
 ['风铃穹顶',[[790,540],[970,450],[1150,360],[1320,270]],'high'],
 ['晶洞探顶',[[360,540],[520,480],[680,480],[840,420],[1000,420]],'far'],
 ['水晶折径',[[1040,540],[880,490],[720,490],[560,430],[400,430]],'return'],
 ['花苞阶庭',[[360,540],[540,480],[720,480],[900,420],[1080,420]],'high'],
 ['水下与树上',[[1080,540],[900,450],[720,360],[540,270]],'far'],
 ['温室穹顶',[[360,540],[540,480],[720,480],[900,420],[1080,420]],'high'],
 ['归途瞭望',[[350,540],[525,450],[700,360],[875,270]],'return'],
 ['接力回廊',[[360,540],[540,480],[720,480],[900,420],[1080,420]],'far'],
 ['双钥匙高台',[[1040,540],[880,480],[720,480],[560,420],[400,420]],'return'],
 ['星桥长阶',[[360,540],[540,470],[720,470],[900,410],[1080,410]],'high'],
 ['回家星台',[[360,540],[520,480],[680,480],[840,420],[1000,420]],'high']
];
function installTrail(l,definition,rabbit=false){
 const [name,points,finish]=definition;l.routeName=name;l.trail=points.map(([x,y])=>({x,y}));l.finish=finish;
 l.platforms=l.platforms.filter(p=>p.target||p.kind==='frozen');
 const trailWidth=rabbit?180:150;
 for(const [j,p]of l.trail.entries())l.platforms.push({...slab(p.x-trailWidth/2,p.y,trailWidth,32),trail:true,perch:j});
 const top=l.trail.at(-1);l.routeKey=`${l.id}-trail-key`;
 item(l,top.x,top.y-(rabbit?23:32),'key',l.routeKey);l.items.at(-1).trailPerch=l.trail.length-1;l.items.at(-1).trailDx=0;l.items.at(-1).trailDy=rabbit?-23:-32;l.requiredKey=true;
 // Gems follow the actual silhouette rather than repeating the same two positions.
 l.items=l.items.filter(s=>!['gem0','gem1','star','carrot'].includes(s.type));
 l.trail.forEach((p,j)=>{item(l,p.x+(j%2?25:-25),p.y-(rabbit?40:34),rabbit?'carrot':j%2?'gem1':'gem0');l.items.at(-1).trailPerch=j;l.items.at(-1).trailDx=j%2?25:-25;l.items.at(-1).trailDy=rabbit?-40:-34;});
 if(finish==='high'){
  l.platforms.at(-1).x=top.x-95;l.platforms.at(-1).w=190;
  l.doors.forEach((d,j)=>{d.x=top.x+(rabbit?0:j?38:-38);d.y=top.y;});
 }else if(finish==='return'){l.doors.forEach((d,j)=>{d.x=220+j*85;d.y=FLOOR;});}
 else l.doors.forEach((d,j)=>{d.x=rabbit?1380:1300+j*80;d.y=FLOOR;});
 if(!rabbit)for(const d of l.doors){const t=l.targets.find(t=>t.id===d.target);if(t){t.x=d.x;t.y=d.y-38;}}
 const direction=finish==='return'?'取到金钥匙后，回到左边的家门。':finish==='high'?'沿高低台阶上行，两人都要到达高处出口。':'先登高取到金钥匙，再去右侧出口。';
 l.hint+=` ${name}：${direction}`;
 l.mission=`${name} · ${direction}`;
}
function redesignTwins(l,i){
 // Teach movement and element pools during the opening climbs.
 if(i<2){installTrail(l,TWIN_TRAILS[i]);return;}
 const definition=TWIN_TRAILS[i];installTrail(l,definition);
 // The reflection puzzle keeps its floor-level mirrors and seals.
 if(i===20){l.mirrors=[];l.targets=[];for(const d of l.doors){const x=d.x-160;l.mirrors.push({x,y:614,w:34,h:50,dir:-1});d.target=target(l,x,485,d.type);}}
 if(i===18){for(const d of l.doors)l.targets.find(t=>t.id===d.target).y=d.y-130;}
}
const RABBIT_TRAILS=[
 ['花园初探',[[650,550],[790,500],[930,430],[1070,360],[1210,300]],'far'],
 ['胡萝卜花架',[[790,480],[900,410],[1020,340],[1120,400],[1230,470]],'far'],
 ['货箱后的枝丫',[[760,480],[850,410],[970,340],[1060,420],[1140,350]],'far'],
 ['脚印回环',[[1110,480],[1000,420],[890,340],[780,270],[670,200]],'far'],
 ['花园拱顶',[[800,480],[900,410],[1020,340],[1120,270],[1220,200]],'far'],
 ['树洞上层',[[780,480],[860,430],[1000,340],[1100,250],[1220,200]],'far'],
 ['木箱树冠',[[1120,480],[1020,420],[900,340],[800,270],[680,200]],'far'],
 ['风车检修道',[[850,480],[960,420],[1070,340],[1160,410],[1250,480]],'far'],
 ['升降台花廊',[[810,480],[900,400],[1030,340],[920,270],[810,200]],'far'],
 ['野餐篮线索',[[1100,480],[1000,420],[880,340],[780,270],[660,200]],'far'],
 ['月光花瓣',[[835,480],[960,420],[1095,365],[1190,300],[1300,270]],'high'],
 ['池畔月台',[[800,480],[900,410],[1020,340],[1120,270],[1220,200]],'high'],
 ['货运星塔',[[1100,480],[1020,420],[880,340],[780,270],[660,200]],'high'],
 ['月光折桥',[[780,480],[880,430],[1000,340],[1100,270],[1220,200]],'high'],
 ['树顶野餐',[[800,480],[920,420],[1040,340],[1140,270],[1240,200]],'high']
];
function redesignRabbit(l,i){
 const definition=RABBIT_TRAILS[i];
 if(i===0){installTrail(l,definition,true);return;}
 installTrail(l,definition,true);
 const tunnel=l.gates.find(g=>g.kind==='tunnel');
 // Preserve tutorial/test landmarks, vary the other burrows in position and length.
 if(i>2){tunnel.x=[410,470,535,390,445][i%5];tunnel.w=[130,190,150,210,165][i%5];}
 if(i>=10){const top=l.trail.at(-1),v=l.levers.find(v=>v.id==='high');v.x=top.x;v.y=top.y;
  // The human-sized lever is on the summit. Exit is back on the garden floor.
  l.doors[0]={x:1380,y:FLOOR,type:2};l.finish='far';l.hint+=' 到金钥匙旁变回人形拉动把手，再从高台下来去右边出口。';
 }
}
// Each chapter has its own completion grammar, as well as different terrain.
function designChallenge(l){
 const i=l.index,r=l.region,rabbit=l.mode==='rabbit';
 l.theme=(rabbit?['garden','hollow','moon']:['forest','creek','workshop','cloud','crystal','sunset'])[r];
 l.circuits=[];l.requiredTargets=[];l.requiredLatches=[];
 l.enemies=[];
 if(i>=2){const kinds=(rabbit?['slime','beetle','ghost']:['slime','slime','beetle','bee','ghost','beetle']);
  const candidates=[1180,960,720,560,390,1240,1080,850,650,450,250];const center=candidates.find(x=>!l.platforms.some(s=>s.y>490&&x>s.x-125&&x<s.x+s.w+125)&&!l.pools.some(s=>x>s.x-120&&x<s.x+s.w+120)&&!l.gates.some(s=>x>s.x-100&&x<s.x+s.w+100)&&!l.plates.some(s=>Math.abs(x-s.x)<90)&&!l.levers.some(s=>Math.abs(x-s.x)<100));
  const sprout=rabbit?(r===0&&i>=2&&i%2===0||r===1&&i%4===1):(r===0&&i>=2&&i%2===0||r===2&&i%5===2);
  if(center&&l.floor.some(s=>center-70>s.x&&center+70<s.x+s.w)&&!l.movers.some(s=>Math.abs(s.x+s.w/2-center)<180)){l.enemies.push({id:`${l.id}-e0`,kind:sprout?'sprout':kinds[r],x:center,y:FLOOR,min:center-42,max:center+42,speed:r===3?45:28+r*4,flying:r===3});l.hint+=' 小怪会巡逻：从上面踩中，或用火焰击退、冰晶冻住；兔宝可以跳踩。';}
 }
 if(!l.trail)return;
 const top=l.trail.at(-1);
 const removeTrailKey=()=>{l.items=l.items.filter(s=>s.id!==l.routeKey);l.requiredKey=l.items.some(s=>s.type==='key');l.routeKey=null;};
 const labelGoal=text=>{l.hint=l.hint.replace(/取到金钥匙/g,'完成高处机关').replace(/取到金钥匙/g,'完成高处机关').replace(/登高取到金钥匙/g,'登高完成机关').replace(/到金钥匙旁/g,'到高台机关旁');l.hint+=` ${text}`;l.mission=`${l.routeName} · ${text}`;};
 if(rabbit){
  if(r===1){removeTrailKey();const id='rabbit-perch';l.circuits.push({id,kind:'burrow',hold:.45,anchors:[{x:top.x,y:top.y,form:'bunny',type:2}]});l.requiredLatches.push(id);l.goal={kind:'burrow',id};labelGoal('小兔落在高处的兔脚印上，站稳点亮它；再变回人形拉动出口把手。');}
  if(r===2){removeTrailKey();l.requiredLatches.push('high');l.goal={kind:'lever',id:'high'};labelGoal('兔形登高，人形启动月光把手，再沿右边的安全落点下去。');}
  return;
 }
 // Door seals teach aim in level 3; elevated and reflected seals have their own later lessons.
 if(![2,18,20].includes(i)){const doorIds=new Set(l.doors.map(d=>d.target));l.targets=l.targets.filter(t=>!doorIds.has(t.id));for(const d of l.doors)delete d.target;}
 if(r===1){
  // A frozen pond changes collision safety, not just the gate's appearance.
  if(i===6){const t=l.targets.find(t=>t.kind==='waterfall');l.pools.push({x:845,y:FLOOR,w:115,type:'water',freezeTarget:t.id});labelGoal('夏夏冻结水帘后，池塘也会结成两人都能走的冰桥。');}
  if(i===7||i===9){const a=l.targets.filter(t=>!l.doors.some(d=>d.target===t.id));if(a[1])a[1].requires=[a[0].id];l.triggerOrder=a.map(t=>t.id);labelGoal('按地面上 1 → 2 的元素顺序启动装置，已经启动的装置会一直记住。');}
 }
 if(r===2){removeTrailKey();const id='roof-power';l.levers.push({id,x:top.x,y:top.y,auto:false});l.requiredLatches.push(id);l.goal={kind:'lever',id};labelGoal('登上检修平台，亲手拉下屋顶动力把手，再前往出口。');
  if(i===10){l.platforms=l.platforms.filter(p=>p.perch!==1);l.movers=[{id:'lift',x:465,y:540,w:150,h:26,axis:'y',range:110,speed:.9}];l.trail[1].mover='lift';labelGoal('中间一段没有固定台阶，等升降台下降，跳上去，再随它升到右侧货架。');}
  if(i===13||i===14){for(const p of l.plates)p.crateOnly=true;labelGoal('齿轮压板只接受木箱的重量，伙伴站上去不会开门。');}
  if(i===12){const a=l.targets.filter(t=>['boiler','gear'].includes(t.kind));if(a[1])a[1].requires=[a[0].id];}
 }
 if(r===3){removeTrailKey();const id='wind-bell',element=i%2;l.targets.push({id,x:top.x+40,y:top.y-38,element,kind:'bell'});l.requiredTargets.push(id);l.goal={kind:'bell',id,element};labelGoal(`到最后的平台，用${element===0?'天天的火焰':'夏夏的冰晶'}敲响风铃。`);
  if(i===15){l.winds=[{x:130,y:200,w:290,h:450}];labelGoal('第一块云台高过普通跳跃，要在上升气流里起跳。');}
  if(i===19){const t=l.targets.find(t=>t.kind==='torch');l.winds.forEach(w=>w.target=t.id);}
 }
 if(r===4){removeTrailKey();const id='prism-beam',element=i%2;l.mirrors.push({x:top.x+35,y:top.y-38,w:30,h:45,dir:-1});l.targets.push({id,x:top.x+35,y:top.y-170,element,kind:'prism',bouncedOnly:true});l.requiredTargets.push(id);l.goal={kind:'mirror',id,element};labelGoal(`在顶层向晶镜发射${element===0?'火焰':'冰晶'}，必须让反射的弹道点亮上方水晶。`);
  if(i===22){const a=l.targets.filter(t=>t.kind==='flower');if(a[1])a[1].requires=[a[0].id];}
 }
 if(r===5){removeTrailKey();const id='twin-resonance';l.circuits.push({id,kind:'duet',hold:.65,anchors:[{x:top.x-32,y:top.y,type:0,form:'human'},{x:top.x+32,y:top.y,type:1,form:'human'}]});l.requiredLatches.push(id);l.goal={kind:'duet',id};labelGoal('两位伙伴分别站在顶层的红蓝星座上，站稳片刻，一起点亮回家的路。');}
}
function refineSkillsAndExit(l){
 l.layoutVersion=4;
 const top=l.trail?.at(-1);
 // Finish on a generous landing, close to the final decision, not a long empty corridor.
 if(top&&l.finish==='far'&&l.mode==='twins'){
  const x=Math.min(1300,Math.max(850,top.x+240));
  if(l.mode==='twins'){l.doors.forEach((d,j)=>{const old=d.x;d.x=x+j*76;const t=l.targets.find(t=>t.id===d.target);if(t){t.x+=d.x-old;const mirror=l.mirrors.find(m=>Math.abs(m.x-(old-160))<2&&m.y>500);if(mirror){mirror.x+=d.x-old;t.x=mirror.x;}}});}
  else{l.doors[0].x=x;const gate=l.gates.find(g=>g.latch==='l0'||g.latch==='high');if(gate)gate.x=x-100;const lever=l.levers.find(v=>v.id==='l0');if(lever)lever.x=x-170;}
 }
 if(top&&l.finish==='return'&&l.mode==='twins')l.doors.forEach((d,j)=>d.x=Math.max(180,top.x-230)+j*85);
 // The last rabbit chapter ends at the summit: the final form switch is the payoff.
 if(l.mode==='rabbit'){
  if(top&&l.region===2){l.finish='high';l.doors[0]={x:top.x+58,y:top.y,type:2};const platform=l.platforms.find(p=>p.perch===l.trail.length-1);platform.x=top.x-95;platform.w=225;l.gates=l.gates.filter(g=>g.latch!=='high');}
  return;
 }
 l.enemies=l.enemies.filter(e=>l.doors.every(d=>d.y<FLOOR-100||Math.abs(e.x-d.x)>180));
 // Every late chapter keeps both elements useful, with consequences in the world.
 if(l.index>=5){
  const r=l.region;
  for(const element of [0,1])if(!l.targets.some(t=>t.element===element)){
   const id=`utility-${element}`,x=element===0?240:345,kind=element===0?'brazier':'condenser';
   l.targets.push({id,x,y:FLOOR-38,element,kind,utility:true});
   const device=l.targets.at(-1);
   // An elemental action must alter a usable route, not merely tick an exit box.
   if(element===0&&r===3&&l.winds.length){l.winds.forEach(w=>w.target=id);device.effect='wind';device.effectLabel='点燃风炉，启动上升气流';}
   else if(r===2&&l.trail.some(p=>p.mover)){
    l.movers.forEach(m=>m.requires=[...(m.requires||[]),id]);device.effect='lift';device.effectLabel=element===0?'点燃锅炉，给升降台供能':'冷却轴承，让升降台安全运行';
   }else{
    const used=new Set(l.targets.filter(t=>t.utility&&t.routePerch!==undefined).map(t=>t.routePerch));
    const perch=[1,2,0].find(j=>j<l.trail.length&&!used.has(j));
    const platform=l.platforms.find(p=>p.perch===perch);
    if(platform){platform.target=id;platform.kind=element===1?'frozen':'drawbridge';device.effect=element===1?'stair':'bridge';device.effectLabel=element===1?'凝出冰阶，补上登高路线':'启动绞盘，展开木桥';device.routePerch=perch;device.destination={x:platform.x+platform.w/2,y:platform.y};}
   }
   if(element===1){const p=l.pools.find(p=>p.type==='water');if(p&&!p.freezeTarget)p.freezeTarget=id;}
   l.requiredTargets.push(id);
  }
  // Existing obstacles cannot be bypassed by climbing around them without helping the partner.
  for(const t of l.targets)if(!l.requiredTargets.includes(t.id))l.requiredTargets.push(t.id);
 }
 // Every ordinary water pool supports a persistent ice bridge, usable throughout the game.
 l.pools.forEach((p,j)=>{if(p.type!=='water'||p.freezeTarget)return;const id=`pond-${j}`;l.targets.push({id,x:p.x+p.w/2,y:FLOOR-38,element:1,kind:'pond',optional:true});p.freezeTarget=id;});
}
function easeLandings(l){
 // Keep the authored route, controls and objectives. Lower elevations together
 // so pickups, levers, seals and exits stay attached to their landing surfaces.
 l.layoutVersion=5;
 if(l.mode==='twins'&&l.index===1){l.platforms[0].y=540;l.platforms.splice(1,0,slab(725,470,150,32));}
 if(l.mode==='rabbit'&&l.trail&&l.trail[1]?.x>l.trail[0].x){const first=l.platforms.find(s=>s.perch===0),tunnel=l.gates.find(s=>s.kind==='tunnel');if(first&&tunnel&&first.x<tunnel.x+tunnel.w+70){const dx=tunnel.x+tunnel.w+70-first.x;first.x+=dx;l.trail[0].x+=dx;for(const s of l.items)if(Math.abs(s.y-(first.y-25))<2)s.x+=dx;}}
 // Human routes must retain headroom to walk under the first landing. Lower
 // upper tiers around that landing rather than lowering the ceiling above the floor.
 const pondBelowFirst=l.mode==='rabbit'&&l.platforms.some(s=>s.y===480&&l.pools.some(p=>s.x<p.x+p.w&&s.x+s.w>p.x));
 const anchor=l.mode==='twins'?540:pondBelowFirst?480:FLOOR;
 // Foldback stairs need extra overhead room above the takeoff platform.
 const foldback=l.mode==='twins'&&l.trail?.some((p,i,a)=>i>1&&Math.abs(p.x-a[i-2].x)<50);
 const factor=foldback?1:.85;
 const y=value=>Math.round((value>=anchor?value:anchor-(anchor-value)*factor)*10)/10;
 for(const s of l.platforms)s.y=y(s.y);
 for(const name of ['trail','items','doors','targets','levers','mirrors'])for(const s of l[name]||[])if(s.y!==undefined)s.y=y(s.y);
 for(const c of l.circuits||[])for(const a of c.anchors)a.y=y(a.y);
 for(const t of l.targets)if(t.destination)t.destination.y=y(t.destination.y);
 for(const m of l.movers){const top=y(m.y-m.range);m.y=y(m.y);if(m.axis==='y')m.range=Math.round((m.y-top)*10)/10;}
 for(const w of l.winds){const bottom=y(w.y+w.h);w.y=y(w.y);w.h=Math.round((bottom-w.y)*10)/10;}
 const trail=l.trail||[],jumps=trail.slice(1).map((p,i)=>({gap:Math.abs(p.x-trail[i].x),rise:trail[i].y-p.y}));
 const maxRise=Math.max(0,...jumps.map(j=>j.rise)),maxCenterGap=Math.max(0,...jumps.map(j=>j.gap));
 const maxGap=Math.max(0,maxCenterGap-(l.mode==='rabbit'?180:150));
 const mechanismCount=l.gates.length+l.plates.length+l.movers.length+l.winds.length+l.mirrors.length+l.circuits.length;
 const chapterBand=l.mode==='rabbit'?Math.min(5,1+Math.floor(l.index/3)):Math.min(5,1+Math.floor(l.index/6));
 l.balance={maxRise,maxGap,maxCenterGap,mechanismCount,restPlatforms:trail.filter((p,i)=>i>0&&p.y>=trail[i-1].y-20).length,difficulty:chapterBand};
 // Budgets leave a visible margin under the authored jump arcs (human 132px,
 // bunny about 203px) while allowing enough vertical clearance to pass a
 // platform edge without colliding with its underside. Physical route tests
 // still verify every landing, mechanism and exit in the full level.
 l.balance.ok=maxRise<=(l.mode==='rabbit'?150:110)&&maxGap<=(l.mode==='rabbit'?95:55);
}
function finalizeBrief(l){
 const twins=[
 '先学移动、跳跃和切换，两位伙伴分别走到自己的门前。',
 '天天能走火池，夏夏能走水池；遇到另一种池塘就跳过去。',
 '天天、夏夏分别朝自己的门发射冰火弹，点亮门印。',
 '留一人踩叶子压板，让另一人过门点亮永久开门灯。',
 '一人守压板，一人点亮门后的灯；跳过火池后继续登高。',
 '天天融开蓝色冰障，两人沿溪岸石阶前进。',
 '夏夏冻结水帘，池塘会变成两人都能走的冰桥。',
 '按 1 → 2 顺序，天天先点火炬，夏夏再点冰晶锁。',
 '一人开门、一人先走，门后灯点亮后即可接回伙伴。',
 '先用火融冰，再用冰冻水；依次启动两处装置。',
 '等升降台下降后跳上去，随它升高，再跳到右边货架。',
 '夏夏冷却过热齿轮，两人沿折梯登上工坊。',
 '天天先点锅炉，夏夏再冷却齿轮，接通工坊动力。',
 '推木箱压住重型开关，过门后用技能拉动把手。',
 '用箱子压开重型门，夏夏冷却齿轮，再登上屋顶。',
 '第一块云台很高，要在叶片上升气流里起跳。',
 '冰面有些滑，提前松开方向键；天天要跳过水池。',
 '一人踩板展开桥，一人先过桥点亮固定灯；也可搭乘浮台。',
 '门印在高处，跳起来发射各自的冰火弹。',
 '天天点亮火炬才能启动风场，再借风登高。',
 '先用地面晶镜反射弹道，点亮两扇出口的高处门印。',
 '先融开冰障，再推箱开晶门，拉动门后把手固定通路。',
 '按顺序用火、冰唤醒两朵花，再沿花庭台阶登高。',
 '夏夏下水取金钥匙，天天融开后面的冰障。',
 '火焰唤醒暖光花，冰晶唤醒冰铃花，再登上温室穹顶。',
 '天天先启动锅炉，夏夏冻结水帘；两人跳过绿泥潭。',
 '一人守压板、一人开灯；夏夏再冷却齿轮，接回伙伴。',
 '先合作打开木门，取走低处钥匙，再融开冰封通路。',
 '先给伙伴留一座桥，再点亮桥后灯，融开最后的冰障。',
 '点亮火炬与冰铃花，借风登上最后的星台。'
 ];
 const rabbit=[
 '变成小兔钻洞和高跳，变回人形才能拉动出口把手。',
 '先变兔钻洞；洞后木箱挡路时，变回人形推开，再用兔形登高。',
 '人形推箱压住重型开关，再变小兔钻洞登高。',
 '用兔形钻过长洞，再沿回环枝丫高跳。',
 '先以人形推箱压下开关，再变小兔穿洞、登上花园拱顶。',
 '人形先拉开检修门，再变小兔穿洞登高。',
 '人形操作箱子开路，兔形连续跃上树冠。',
 '人形拉动风车刹车把手，再变小兔穿过检修洞、登高。',
 '人形开门，兔形穿洞，再沿花廊的折返路线登高。',
 '先推箱开门，再变小兔从右侧树枝折返上行。',
 '变小兔穿洞、跳上月台，站稳后再恢复人形。',
 '小兔穿过长洞，沿月光石阶连续高跳。',
 '人形先拉动货运把手，再变小兔沿星塔登顶。',
 '先以人形推箱开门，再变兔穿洞、沿月光折桥上行。',
 '先以人形推箱开门，再变兔穿洞、连续跃上树顶。'
 ];
 let goal='';
 if(l.routeKey)goal='登高取得金钥匙。';
 if(l.goal?.kind==='lever')goal=l.mode==='rabbit'?'到顶层变回人形，按技能拉动月光把手，再走进旁边的出口。':'到顶层按技能拉下动力把手。';
 if(l.goal?.kind==='bell')goal=`到末端平台，用${l.goal.element===0?'天天的火焰':'夏夏的冰晶'}敲响风铃。`;
 if(l.goal?.kind==='mirror')goal=`在顶层向晶镜发射${l.goal.element===0?'火焰':'冰晶'}，让折向上方的弹道点亮水晶。`;
 if(l.goal?.kind==='duet')goal='两人分别站在顶层红蓝星座上，站稳片刻。';
 if(l.goal?.kind==='burrow')goal='顶层脚印点亮后，人形拉动地面的出口把手。';
 const exit=l.trail?(l.finish==='return'?'完成后从安全落点下去，向左走到家门。':l.finish==='high'?'出口在最高平台。':'完成后从安全落点下去，前往右边出口。'):'';
 const utility=l.targets.filter(t=>t.utility).map(t=>`${t.element===0?'天天':'夏夏'}${t.effectLabel}。`).join(' ');
 l.hint=[(l.mode==='twins'?twins:rabbit)[l.index],utility,goal,exit].filter(Boolean).join(' ');
 l.mission=[l.routeName,goal,exit].filter(Boolean).join(' · ');
}
export const TWIN_LEVELS=twinNames.map((_,i)=>twinLevel(i));
export const RABBIT_LEVELS=rabbitNames.map((_,i)=>rabbitLevel(i));
function expandRoute(l){
 // Every authored level, including the opening tutorials, uses a real climb.
 if(!l.trail?.length){l.layoutVersion=8;return;}
 // Longer route envelope: stage geometry now spans several camera lengths
 // across a 6.5k world while retaining the original puzzle coordinates.
 const scale=5.2,anchor=360,stretch=x=>x<=anchor?x:anchor+(x-anchor)*scale;
 const scaleSpan=(list,scaleWidths=true)=>{for(const s of list||[]){const oldX=s.x,oldW=s.w;if(Number.isFinite(oldX)){s.x=stretch(oldX);if(scaleWidths&&Number.isFinite(oldW))s.w=stretch(oldX+oldW)-s.x;}}};
 // Keep water/fire gaps within a fair jump width; their positions still expand
 // with the longer course, while chapter-specific jumps remain about timing.
 scaleSpan(l.pools,false);
 for(const key of ['gates','plates','bridges','movers','winds','ice','mirrors'])scaleSpan(l[key]);
 scaleSpan(l.platforms,false);
 for(const s of l.items||[])s.x=stretch(s.x);
 for(const s of l.doors||[])s.x=stretch(s.x);
 for(const s of l.targets||[]){s.x=stretch(s.x);if(s.destination)s.destination.x=stretch(s.destination.x);}
 // Put each gate's small seal on the approach side. Scaling the gate width
 // creates a wider collision slab, so a seal left at its centre is occluded.
 for(const gate of l.gates||[])if(gate.target){const seal=l.targets.find(t=>t.id===gate.target);if(seal)seal.x=gate.x-20;}
 for(const s of l.levers||[])s.x=stretch(s.x);
 for(const s of l.crates||[])s.x=stretch(s.x);
 for(const s of l.trail||[])s.x=stretch(s.x);
 for(const s of l.circuits||[])for(const a of s.anchors||[])a.x=stretch(a.x);
 for(const s of l.enemies||[]){s.x=stretch(s.x);s.min=stretch(s.min);s.max=stretch(s.max);}
 for(const s of l.movers||[])if(s.axis==='x')s.range*=scale;
 for(const s of l.floor||[]){if(s.x===0&&s.w>=W){s.w=W;continue;}const oldX=s.x,oldEnd=s.x+s.w;s.x=stretch(oldX);s.w=oldEnd>=DESIGN_W-1?W-s.x:stretch(oldEnd)-s.x;}
 const trail=l.trail;
 const oldTrail=trail.map(p=>({...p})),oldPads=(l.platforms||[]).filter(p=>p.trail).sort((a,b)=>a.perch-b.perch);
 const landingWidth=l.mode==='rabbit'?72:96;
 for(const p of oldPads){p.w=landingWidth;p.x=oldTrail[p.perch].x-p.w/2;p.y=oldTrail[p.perch].y;}
 const originalToExpanded=new Map(),expanded=[],extraPlatforms=[];
 // Place the required star-sprout near the actual route midpoint instead of
 // halfway through the list of authored waypoints (which can be very uneven).
 const authoredDistance=oldTrail.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-oldTrail[i].x,p.y-oldTrail[i].y),0);
 let walked=0,trigger=1;
 for(let i=1;i<oldTrail.length-1;i++){walked+=Math.hypot(oldTrail[i].x-oldTrail[i-1].x,oldTrail[i].y-oldTrail[i-1].y);trigger=i;if(walked>=authoredDistance*.5)break;}
 trigger=Math.max(1,Math.min(oldTrail.length-2,trigger));
 const stageId=`${l.id}-star-sprout`,stageKind=(l.mode==='rabbit'?['leaf','gear','moon'][l.region]:['leaf','ice','gear','cloud','prism','star'][l.region]);
 for(let i=0;i<oldTrail.length;i++){
  originalToExpanded.set(i,expanded.length);expanded.push({...oldTrail[i],perch:expanded.length});
  if(i>=oldTrail.length-1)continue;
  const a=oldTrail[i],b=oldTrail[i+1];
  // Short legs per authored span turn a quick staircase into a readable
  // climb. Twin routes use a denser rhythm so even their compact tutorials
  // offer a full sequence of landings; rabbit routes retain their authored pace.
  const gap=Math.abs(b.x-a.x),cycles=1,pieces=Math.max(l.mode==='rabbit'?6:8,Math.ceil(gap/145)),amplitude=l.mode==='rabbit'?[31,34,35][l.region]:[28,30,32,34,31,28][l.region];
  const sign=(l.region===0||l.region===5?-1:1)*(i%2?-1:1);
  for(let n=1;n<pieces;n++){const portion=n/pieces,perch=expanded.length,stage=i>=trigger;const wave=Math.sin(Math.PI*cycles*portion)*amplitude*sign,padW=l.mode==='rabbit'?Math.max(64,Math.min(72,gap/pieces*.72)):96;const p={x:a.x+(b.x-a.x)*portion,y:a.y+(b.y-a.y)*portion+wave,stageId:stage?stageId:null,perch};expanded.push(p);extraPlatforms.push({x:p.x-padW/2,y:p.y,w:padW,h:32,trail:true,perch,stageId:stage?stageId:null,kind:stage?stageKind:'rail'});}
 }
 for(const p of oldPads){const oldPerch=p.perch;p.perch=originalToExpanded.get(oldPerch);p.x=expanded[p.perch].x-p.w/2;if(oldPerch>trigger){p.stageId=stageId;p.kind=stageKind;expanded[p.perch].stageId=stageId;}}
 for(const t of l.targets||[])if(Number.isInteger(t.sourcePerch))t.sourcePerch=originalToExpanded.get(t.sourcePerch);
 for(const s of l.items||[])if(Number.isInteger(s.trailPerch))s.trailPerch=originalToExpanded.get(s.trailPerch);
 l.platforms.push(...extraPlatforms);l.trail=expanded;
 // Re-anchor the A→B boundary to half of the *expanded* physical route.
 // Authored waypoints can fold back, so waypoint count is not a reliable
 // midpoint. Re-tag platforms after the final multi-leg geometry exists.
 let expandedDistance=0,transitionIndex=Math.max(1,expanded.length>>1);
 for(let i=1;i<expanded.length;i++)expandedDistance+=Math.hypot(expanded[i].x-expanded[i-1].x,expanded[i].y-expanded[i-1].y);
 const halfDistance=expandedDistance/2;let walkedDistance=0;
 for(let i=1;i<expanded.length;i++){walkedDistance+=Math.hypot(expanded[i].x-expanded[i-1].x,expanded[i].y-expanded[i-1].y);if(walkedDistance>=halfDistance){transitionIndex=i;break;}}
 for(const p of l.platforms){if(!p.trail)continue;const isSecond=p.perch>transitionIndex;p.stageId=isSecond?stageId:null;p.kind=isSecond?stageKind:(p.kind===stageKind?'rail':p.kind);}
 for(const p of expanded)p.stageId=p.perch>transitionIndex?stageId:null;
 // Both partners need a wide, readable landing at a shared summit.
 const lastPad=l.platforms.find(p=>p.trail&&p.perch===l.trail.length-1);if(lastPad){lastPad.w=l.mode==='rabbit'?100:112;lastPad.x=l.trail.at(-1).x-lastPad.w/2;}
 // Elemental distance scaling must not stretch a duet apart: both pads stay
 // within the shared summit landing so the actual two-character hold is fair.
 for(const circuit of l.circuits||[])if(circuit.kind==='duet'&&circuit.anchors.length===2&&lastPad){const top=l.trail.at(-1);circuit.anchors[0].x=top.x-48;circuit.anchors[1].x=top.x+48;circuit.anchors.forEach(a=>a.y=top.y);}
 if(lastPad&&l.mode==='twins'&&l.index===29){const summit=l.platforms.find(p=>p.trail&&p.perch===lastPad.perch);if(summit){summit.x=lastPad.x-130;summit.w=260;}l.winds=l.winds.map(w=>({...w,x:3340,w:195,y:370,h:270,lift:1120}));}
 if(l.finish==='high'&&lastPad){for(const [j,d]of l.doors.entries()){d.x=l.trail.at(-1).x+(l.mode==='rabbit'?0:(j?30:-30));d.y=l.trail.at(-1).y;const t=l.targets.find(t=>t.id===d.target);if(t){t.x=d.x;t.y=d.y-38;}}}
 if(l.mode==='rabbit'&&lastPad){const summit=l.trail.at(-1);l.platforms=l.platforms.filter(p=>p===lastPad||!p.trail||p.x>=lastPad.x+lastPad.w||p.x+p.w<=lastPad.x||p.y>=summit.y-3||p.y<summit.y-82);}
 if(l.mode==='rabbit'&&l.finish==='high'&&lastPad){lastPad.x=l.trail.at(-1).x-95;lastPad.w=280;const landingX=l.trail.at(-1).x+130;l.doors[0].x=landingX;const lever=l.levers.find(v=>v.id==='high');if(lever){lever.x=landingX;lever.y=lastPad.y;}}
 if(l.finish==='far'&&l.mode==='twins'){const x=Math.min(W-230,l.trail.at(-1).x+140);l.doors.forEach((d,j)=>{d.x=x+j*90;const t=l.targets.find(t=>t.id===d.target);if(t){t.x=d.x;t.y=d.y-38;}});}
 for(const s of l.items||[])if(Number.isInteger(s.trailPerch)){const p=expanded[s.trailPerch];s.x=p.x+(s.trailDx||0);s.y=p.y+(s.trailDy||0);}
 const at=expanded[transitionIndex],sprout={id:stageId,x:at.x,y:at.y-(l.mode==='rabbit'?18:38),type:'starbud'};
 l.items.push(sprout);l.requiredItems=[...(l.requiredItems||[]),stageId];
 const stagePlatforms=l.platforms.filter(p=>p.stageId===stageId);
 l.stageShift={id:stageId,kind:stageKind,label:({leaf:'藤蔓回廊',ice:'冰瀑回响',gear:'星轮升起',cloud:'云路翻涌',prism:'折光晶阶',star:'星桥苏醒',moon:'月花绽放'})[stageKind],platforms:stagePlatforms.map(({stageId:_id,...p})=>p)};
 l.hint+=' 中段拾取星芽后，奇迹路线会在眼前展开。';
 l.mission+=` · 星芽触发${l.stageShift.label}`;
 // Every ordinary level crosses a real, authored second play area at the
 // star-sprout checkpoint. Theme and landmark vary per level while the
 // existing collision route, pickups and mechanism coordinates stay intact.
 const twinPairs={
  forest:['creek','hollow','garden','moon','crystal'],
  creek:['forest','crystal','moon','sunset','hollow'],
  workshop:['creek','forest','crystal','hollow','garden'],
  cloud:['sunset','creek','forest','moon','crystal'],
  crystal:['moon','hollow','cloud','creek','sunset'],
  sunset:['forest','garden','creek','cloud','moon']
 };
 const rabbitPairs={
  garden:['forest','creek','hollow','cloud','moon'],
  hollow:['workshop','forest','crystal','sunset','creek'],
  moon:['crystal','cloud','garden','forest','sunset']
 };
 const landmarks={
  forest:['萤根入口','古树根道','青苔阶林','微光林桥','树影外庭'],
  creek:['悬瀑石阶','蓝潭栈道','溪心灯台','逆流岩廊','水帘边庭'],
  workshop:['苔木外廊','旧齿轮门','风箱平台','木梁货架','锅炉外环'],
  cloud:['云渡起点','风车云梯','浮岛连桥','云帆高台','风铃前庭'],
  crystal:['晶洞入口','折光侧廊','星晶断桥','暗厅石阶','镜面长廊'],
  sunset:['晚霞前庭','金穗栈桥','落日门廊','暮色石环','归家坡道'],
  garden:['胡萝卜花径','露珠菜畦','藤棚外环','花瓣小桥','野餐前庭'],
  hollow:['树洞门廊','根系仓道','蘑菇转角','树心石阶','旧木工台'],
  moon:['月池回廊','银叶树梯','夜花浮台','星露石桥','月光树庭']
 };
 const focus={
  forest:'火炬与根桥',creek:'冰封水面与瀑布灯',workshop:'木箱压板与冷热齿轮',
  cloud:'上升风场与高空风铃',crystal:'镜面反射与折光阶',sunset:'桥门接力与落点判断',
  garden:'形态切换与花架跳跃',hollow:'推箱、钻洞与把手',moon:'兔形高跳与月花落点'
 };
 const theme=l.theme||((l.mode==='rabbit'?['garden','hollow','moon']:['forest','creek','workshop','cloud','crystal','sunset'])[l.region]);
 const secondary=(l.mode==='rabbit'?rabbitPairs:twinPairs)[theme]?.[l.index%5]||'moon';
 let pathTotal=0,stageDistance=0;
 for(let i=1;i<expanded.length;i++){const leg=Math.hypot(expanded[i].x-expanded[i-1].x,expanded[i].y-expanded[i-1].y);pathTotal+=leg;if(i<=transitionIndex)stageDistance+=leg;}
 const stageAt=stageDistance/Math.max(1,pathTotal);
 const variant=l.index%5, firstLabel=(landmarks[theme]||landmarks.forest)[variant],secondLabel=(landmarks[secondary]||landmarks.moon)[(variant+2)%5];
 const artId=`map-${l.mode}-${String(l.index+1).padStart(2,'0')}`;
 l.mapSegments=[
  {id:`${l.id}-map-a`,theme,label:firstLabel,landmark:firstLabel,focus:focus[theme],art:`${artId}-a`},
  {id:`${l.id}-map-b`,theme:secondary,label:secondLabel,landmark:secondLabel,focus:focus[secondary],art:`${artId}-b`,at:stageAt,transitionItemId:stageId}
 ];
 const span=p=>{if(p.mover)return l.movers.find(m=>m.id===p.mover)?.w||0;return l.platforms.find(s=>s.trail&&s.perch===p.perch)?.w||0;};
 const jumps=l.trail.slice(1).map((p,i)=>({gap:Math.max(0,Math.abs(p.x-l.trail[i].x)-(span(p)+span(l.trail[i]))/2),rise:l.trail[i].y-p.y}));
 l.balance={...l.balance,maxRise:Math.max(0,...jumps.map(p=>p.rise)),maxGap:Math.max(0,...jumps.map(p=>p.gap)),maxCenterGap:Math.max(0,...l.trail.slice(1).map((p,i)=>Math.abs(p.x-l.trail[i].x))),routeLandings:l.trail.length,pathDistance:l.trail.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-l.trail[i].x,p.y-l.trail[i].y),0)};
 l.balance.ok=l.balance.maxRise<=(l.mode==='rabbit'?150:110)&&l.balance.maxGap<=(l.mode==='rabbit'?95:55);l.layoutVersion=11;
}
for(const l of [...TWIN_LEVELS,...RABBIT_LEVELS])expandRoute(l);
export const levelsFor=mode=>mode==='rabbit'?RABBIT_LEVELS:TWIN_LEVELS;
